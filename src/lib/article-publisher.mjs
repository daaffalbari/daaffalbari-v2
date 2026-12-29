import { createHash, timingSafeEqual } from "node:crypto";
import Markdoc from "@markdoc/markdoc";
import { z } from "zod";
import { researchVisualConfig } from "./research-visuals.mjs";

const line = (max) => z.string().trim().min(1).max(max).regex(/^[^\r\n]+$/);
export const articleSchema = z.strictObject({
  slug: z.string().trim().max(100).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).describe("Permanent URL slug. Reuse this slug on retries."),
  title: line(160),
  excerpt: line(500),
  body: z.string().trim().min(1).max(100000).describe("Markdown body without front matter. Start sections with ##. Use absolute HTTPS image URLs."),
  tags: z.array(line(40)).max(10).default([]),
  publish: z.boolean().default(false).describe("Only true creates a public article. Otherwise validate without saving."),
});

const api = "https://api.github.com/repos/daaffalbari/daaffalbari-v2/contents/src/content/posts";
const maxBytes = 512 * 1024;

function json(status, data) {
  return Response.json(data, { status, headers: { "Cache-Control": "no-store" } });
}

export function authorize(request, hash) {
  if (!/^[a-f0-9]{64}$/.test(hash ?? "")) {
    return json(503, { error: "Article authentication is not configured." });
  }
  const match = /^Bearer ([a-zA-Z0-9_-]+)$/i.exec(request.headers.get("authorization") ?? "");
  if (!match || !timingSafeEqual(createHash("sha256").update(match[1]).digest(), Buffer.from(hash, "hex"))) {
    return json(401, { error: "A valid article API key is required." });
  }
}

function validateBody(body) {
  const doc = Markdoc.parse(body);
  if ("frontmatter" in doc.attributes) return "Send Markdown without front matter.";
  const issue = Markdoc.validate(doc, researchVisualConfig).find(
    ({ error }) => ["critical", "error"].includes(error.level)
  );
  if (issue) return issue.error.message;
  for (const node of doc.walk()) {
    if (node.tag && node.tag !== "researchVisual") return "Unsupported Markdoc tag.";
    if (Object.values(node.attributes).some((value) => value && typeof value === "object")) {
      return "Markdoc expressions are not supported.";
    }
    const link = node.attributes.href ?? node.attributes.src;
    if (link !== undefined) {
      try {
        const url = new URL(link, "https://www.daaffalbari.tech/");
        if (!["https:", "http:", "mailto:"].includes(url.protocol)) return "Unsupported link scheme.";
      } catch {
        return "Invalid link or image URL.";
      }
    }
  }
}

function serialize({ title, excerpt, tags, body }, publishedAt) {
  const fields = { title, publishedAt, draft: false, excerpt, coverAlt: "", tags };
  // Quoted scalars and arrays keep Markdown and user text out of YAML structure.
  const metadata = Object.entries(fields).map(([key, value]) => key + ": " + JSON.stringify(value));
  return ["---", ...metadata, "---", body, ""].join("\n");
}

export async function createArticle(request, { hash, token, send = fetch }) {
  const denied = authorize(request, hash);
  if (denied) return denied;
  if (request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json") {
    return json(415, { error: "Expected application/json." });
  }

  let input;
  try {
    const chunks = [];
    let size = 0;
    for await (const chunk of request.body ?? []) {
      size += chunk.byteLength;
      if (size > maxBytes) return json(413, { error: "Limit the request to 512 KiB." });
      chunks.push(chunk);
    }
    input = JSON.parse(Buffer.concat(chunks).toString("utf8"));
  } catch {
    return json(400, { error: "Invalid JSON." });
  }
  const parsed = articleSchema.safeParse(input);
  if (!parsed.success) {
    return json(422, { error: "Invalid article.", fields: parsed.error.flatten() });
  }
  const article = parsed.data;
  const issue = validateBody(article.body);
  if (issue) return json(422, { error: issue });
  const { slug } = article;
  const url = "https://www.daaffalbari.tech/blog/" + slug;
  const publishedAt = new Date().toISOString().slice(0, 10);
  const info = { slug, url, title: article.title, publishedAt };
  if (!article.publish) {
    return json(200, { ...info, status: "validated", publishingConfigured: Boolean(token) });
  }
  if (!token) return json(503, { error: "The server needs its repository publishing token." });

  const headers = { Authorization: "Bearer " + token, "Content-Type": "application/json" };
  const endpoint = api + "/" + slug + ".mdoc";
  const conflict = () => json(409, { error: "This slug is taken. No article was changed.", slug, url });
  try {
    const existing = await send(endpoint + "?ref=main", {
      headers, redirect: "error", cache: "no-store", signal: AbortSignal.timeout(8000),
    });
    if (existing.ok) return conflict();
    if (existing.status !== 404) return json(502, { error: "Could not check repository access." });

    // GitHub requires a file SHA to replace an existing file. Always omit it.
    const result = await send(endpoint, {
      method: "PUT", headers, redirect: "error", signal: AbortSignal.timeout(12000),
      body: JSON.stringify({
        branch: "main",
        message: "docs(blog): publish " + slug,
        content: Buffer.from(serialize(article, publishedAt)).toString("base64"),
      }),
    });
    if (result.status === 409 || result.status === 422) {
      return json(409, { error: "Repository conflict. Check this slug before retrying.", slug, url });
    }
    if (result.status !== 201) return json(502, { error: "GitHub refused the article. Check repository permissions." });
    const { commit } = await result.json();
    return json(201, { ...info, status: "committed", commit: commit.sha,
      medium: "https://www.daaffalbari.tech/keystatic/medium?post=" + slug });
  } catch {
    return json(502, { error: "Could not confirm the commit. Check the same slug before retrying.", slug, url });
  }
}
