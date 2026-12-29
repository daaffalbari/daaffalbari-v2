import { execFileSync } from "node:child_process";
import { appendFileSync } from "node:fs";
import { setTimeout as sleep } from "node:timers/promises";
import { pathToFileURL } from "node:url";
import Markdoc from "@markdoc/markdoc";
import yaml from "yaml";
import { mediumStory } from "../src/lib/medium-story.mjs";

const origin = "https://daaffalbari.tech";
const account = "daffabercerita";
const git = (...args) => execFileSync("git", args, { encoding: "utf8" });

function readPost(rev, file) {
  const raw = git("show", rev + ":" + file);
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!match) throw new Error("Missing article metadata in " + file);
  const meta = yaml.parse(match[1]);
  if (!meta?.title || (meta.draft !== undefined && typeof meta.draft !== "boolean")) {
    throw new Error("Invalid article metadata in " + file);
  }
  return { meta, body: match[2] };
}

export function newStories(before, after) {
  if (![before, after].every((sha) => /^[0-9a-f]{40}$/.test(sha) && !/^0+$/.test(sha))) {
    throw new Error("Missing push history. Refusing to publish the archive.");
  }
  const changed = git("diff", "--find-renames", "--name-status", "--diff-filter=AM",
    "-z", before, after, "--", "src/content/posts").split("\0");
  const stories = [];
  for (let i = 0; i < changed.length - 1; i += 2) {
    const file = changed[i + 1];
    const slug = /^src\/content\/posts\/([a-z0-9][a-z0-9_-]*)\.mdoc$/.exec(file)?.[1];
    if (!slug) continue;
    const { meta, body } = readPost(after, file);
    if (meta.draft || !body.trim()) continue;
    if (changed[i] === "M" && !readPost(before, file).meta.draft) continue;
    stories.push(mediumStory({ ...meta, slug }, Markdoc.parse(body), origin));
  }
  return stories;
}

async function request(url, token, body) {
  const response = await fetch(url, {
    method: body ? "POST" : "GET",
    headers: { Authorization: "Bearer " + token, "Content-Type": "application/json" },
    body: body && JSON.stringify(body),
    signal: AbortSignal.timeout(25000),
    redirect: "error",
  });
  if (!response.ok) throw new Error(new URL(url).host + " returned HTTP " + response.status);
  return response.json();
}

async function waitForSite(url) {
  // A Next.js not-found page can also return HTTP 200.
  for (let attempt = 0; attempt < 30; attempt++) {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(8000), cache: "no-store" });
      if (res.ok && (await res.text()).includes('rel="canonical" href="' + url + '"')) return;
    } catch {
      // Deployment may still be in progress.
    }
    await sleep(10000);
  }
  throw new Error("The original article is not live yet. Check the website and rerun this job.");
}

async function reserve(slug) {
  const api = "https://api.github.com/repos/" + process.env.GITHUB_REPOSITORY + "/git/";
  const ref = "tags/medium/" + slug;
  const token = process.env.GH_TOKEN;
  const response = await fetch(api + "ref/" + ref, {
    headers: { Authorization: "Bearer " + token }, redirect: "error", signal: AbortSignal.timeout(15000),
  });
  if (response.ok) return false;
  if (response.status !== 404) throw new Error("Cannot check previous Medium attempts");
  // Creation is atomic. If Medium times out after accepting a post, do not retry blindly.
  await request(api + "refs", token, { ref: "refs/" + ref, sha: process.env.GITHUB_SHA });
  return true;
}

export async function publish(story, { token, send = request, live = waitForSite, claim = reserve }) {
  const slug = new URL(story.canonicalUrl).pathname.split("/").pop();
  const desk = origin + "/keystatic/medium?post=" + slug;
  if (!token) return "Manual publish required. [Prepare " + slug + " for Medium](" + desk + ")";
  const { data: user } = await send("https://api.medium.com/v1/me", token);
  if (user?.username !== account || !user.id) throw new Error("Expected Medium account @" + account);
  await live(story.canonicalUrl);
  if (!await claim(slug)) return "Already attempted " + slug + ". Check Medium before retrying.";
  const api = "https://api.medium.com/v1/users/" + encodeURIComponent(user.id) + "/posts";
  const { data } = await send(api, token, story);
  if (data?.publishStatus !== "public" || !data.url) throw new Error("Medium did not confirm publication");
  return "Published [" + slug + "](" + data.url + ")";
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const env = process.env;
  if (env.GITHUB_EVENT_NAME !== "push" || env.GITHUB_REF !== "refs/heads/main") {
    throw new Error("Only a push to main can publish to Medium");
  }
  const stories = newStories(env.BEFORE_SHA, env.GITHUB_SHA);
  if (!stories.length) console.log("No newly published posts.");
  for (const story of stories) {
    try {
      const message = await publish(story, { token: env.MEDIUM_INTEGRATION_TOKEN });
      console.log(message);
      appendFileSync(env.GITHUB_STEP_SUMMARY, message + "\n\n");
    } catch (error) {
      console.error(story.canonicalUrl, error.message);
      process.exitCode = 1;
    }
  }
}
