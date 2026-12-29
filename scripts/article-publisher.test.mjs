import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import Markdoc from "@markdoc/markdoc";
import yaml from "yaml";
import { createArticle } from "../src/lib/article-publisher.mjs";
import { mediumStory } from "../src/lib/medium-story.mjs";

const hash = createHash("sha256").update("test-key").digest("hex");
const sample = {
  slug: "attention-in-chat",
  title: 'A "quote": Lessons from chat',
  tags: ["React", "yes", "2026"],
  excerpt: "From text to diagrams.",
  body: "## Example\n\nTry this.\n\n{% researchVisual visual=\"attention-heads\" /%}",
};

function submit(input, options = {}) {
  const request = new Request("https://www.daaffalbari.tech/api/articles", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: "Bearer test-key", ...options.headers },
    body: typeof input === "string" ? input : JSON.stringify(input),
  });
  return createArticle(request, { hash, token: "test-only", send: assert.fail, ...options });
}

test("fails closed before reading credentials or saving anything", async () => {
  const post = { ...sample, publish: true };
  assert.equal((await submit(post, { hash: undefined })).status, 503);
  assert.equal((await submit(post, { headers: { Authorization: "Bearer wrong" } })).status, 401);
  assert.equal((await submit(post, { token: undefined })).status, 503);
  assert.equal((await submit(post, { headers: { "Content-Type": "text/plain" } })).status, 415);
  assert.equal((await submit("{")).status, 400);
  assert.equal((await submit("x".repeat(524289))).status, 413);
});

test("validation is the default and leaves all existing article formats readable", async () => {
  const result = await submit(sample);
  assert.equal(result.status, 200);
  assert.equal((await result.json()).status, "validated");
  const body = readFileSync("src/content/posts/interactive-chat-replies-with-openui.mdoc", "utf8")
    .replace(/^---\n[\s\S]*?\n---\n/, "");
  assert.equal((await submit({ ...sample, body })).status, 200);
});

test("rejects path traversal, metadata injection, invalid Markdown extensions and ambiguous flags", async () => {
  for (const invalid of [
    { slug: "../file" }, { slug: "file.mdoc" }, { slug: "foo/bar" },
    { publish: "false" }, { draft: true }, { title: "Post\ndraft: true" },
    { body: "  " }, { body: "---\ndraft: true\n---\nBody" },
    { body: '{% researchVisual visual="unknown" /%}' }, { body: "{% $name %}" },
    { body: "[link](ftp://example.org/test)" }, { tags: [42] },
  ]) {
    assert.equal((await submit({ ...sample, ...invalid })).status, 422, JSON.stringify(invalid));
  }
});

test("writes a single fixed main-branch post that the Medium workflow can parse", async () => {
  const calls = [];
  const send = async (url, options) => {
    calls.push([url, options]);
    return options.method === "PUT" ? Response.json({ commit: { sha: "abc" } }, { status: 201 })
      : new Response(null, { status: 404 });
  };
  const result = await submit({ ...sample, publish: true }, { send });
  assert.equal(result.status, 201);
  const data = await result.json();
  assert.equal(data.status, "committed");
  assert.equal(data.commit, "abc");
  assert.equal(calls.length, 2);
  const [url, options] = calls[1];
  assert.equal(url, "https://api.github.com/repos/daaffalbari/daaffalbari-v2/contents/src/content/posts/attention-in-chat.mdoc");
  assert.equal(calls[0][0], url + "?ref=main");
  assert.equal(options.redirect, "error");
  assert.equal(options.headers.Authorization, "Bearer test-only");
  const payload = JSON.parse(options.body);
  assert.equal(payload.branch, "main");
  assert.ok(!("sha" in payload));
  const file = Buffer.from(payload.content, "base64").toString();
  const [, raw, body] = file.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  const meta = yaml.parse(raw);
  assert.equal(meta.title, sample.title);
  assert.equal(meta.draft, false);
  assert.deepEqual(meta.tags, sample.tags);
  assert.equal(meta.publishedAt, data.publishedAt);
  assert.equal(body.trim(), sample.body);
  const medium = mediumStory({ ...meta, slug: data.slug }, Markdoc.parse(body), "https://daaffalbari.tech");
  assert.match(medium.content, /research\/attention-heads.html/);
});

test("retries, concurrent creations and upstream failures never cause an overwrite", async () => {
  const post = { ...sample, publish: true };
  for (const [statuses, expected] of [[[200],409], [[404,422],409], [[404,409],409], [[403],502], [[404,403],502]]) {
    const send = async () => new Response("sensitive information", { status: statuses.shift() });
    const response = await submit(post, { send });
    assert.equal(response.status, expected);
    assert.doesNotMatch(await response.text(), /sensitive|test-only/);
    assert.equal(statuses.length, 0);
  }
  const result = await submit(post, { send: async () => { throw Error("secret"); } });
  assert.equal(result.status, 502);
  assert.doesNotMatch(await result.text(), /secret/);
});
