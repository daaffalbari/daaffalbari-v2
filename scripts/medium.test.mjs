import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import Markdoc from "@markdoc/markdoc";
import { mediumStory } from "../src/lib/medium-story.mjs";
import { isMirror } from "../src/lib/post-mirrors.mjs";
import { newStories, publish } from "./publish-medium.mjs";

const story = mediumStory({
  title: "Chips & salsa", slug: "test", coverImage: "bowl.jpg",
  tags: ["Food", "Food", "Kitchen", "Cooking", "Extra"],
}, Markdoc.parse(`[Photo](../../images/post.jpg)

![Alt text](/images/photo.jpg)

{% researchVisual visual="attention-heads" /%}

\`\`\`ts
const result = a < b
\`\`\``), "https://daaffalbari.tech");

test("story keeps code and images and replaces interactive embeds with absolute links", () => {
  assert.equal(story.canonicalUrl, "https://daaffalbari.tech/blog/test");
  assert.deepEqual(story.tags, ["Food", "Kitchen", "Cooking"]);
  assert.match(story.content, /^<h1>Chips &amp; salsa<\/h1>/);
  for (const path of ["images/blog/bowl.jpg", "images/post.jpg", "images/photo.jpg", "research/attention-heads.html"]) {
    assert.ok(story.content.includes("https://daaffalbari.tech/" + path));
  }
  assert.match(story.content, /a &lt; b/);
  assert.doesNotMatch(story.content, /<iframe/);
});

test("only additions and draft transitions qualify across a multi-commit push", () => {
  const dir = mkdtempSync(join(tmpdir(), "medium-test-"));
  const previous = process.cwd();
  const git = (...args) => execFileSync("git", args, { encoding: "utf8" }).trim();
  const write = (slug, draft, text = slug) => writeFileSync("src/content/posts/" + slug + ".mdoc",
    "---\ntitle: " + slug + "\ndraft: " + draft + "\n---\n" + text);
  const commit = () => {
    git("add", ".");
    git("-c", "user.name=Test", "-c", "user.email=test@example.org", "commit", "-qm", "test");
    return git("rev-parse", "HEAD");
  };
  try {
    process.chdir(dir);
    git("init", "-q");
    mkdirSync("src/content/posts", { recursive: true });
    write("draft", true);
    write("edit", false);
    write("rename", false);
    const before = commit();
    write("new", false);
    write("private", true);
    write("empty", false, " ");
    git("mv", "src/content/posts/rename.mdoc", "src/content/posts/renamed.mdoc");
    commit();
    write("edit", false, "a minor edit");
    write("draft", false);
    const after = commit();
    assert.deepEqual(newStories(before, after).map((s) => s.title), ["draft", "new"]);
    assert.throws(() => newStories("0".repeat(40), after), /archive/);
  } finally {
    process.chdir(previous);
    rmSync(dir, { recursive: true, force: true });
  }
});

test("no token produces a direct review link with no external request", async () => {
  assert.match(await publish(story, { send: assert.fail, live: assert.fail, claim: assert.fail }),
    /keystatic\/medium\?post=test/);
});

test("wrong account and unavailable origin both block publishing before reservation", async () => {
  const options = { token: "test", send: async () => ({ data: { id: "1", username: "another" } }), claim: assert.fail };
  await assert.rejects(publish(story, options), /account/);
  options.send = async () => ({ data: { id: "1", username: "daffabercerita" } });
  await assert.rejects(publish(story, { ...options, live: async () => { throw Error("offline"); } }), /offline/);
});

test("retries cannot post twice, even if the first response is lost", async () => {
  for (const lost of [true, false]) {
    const claimed = new Set();
    let count = 0;
    const options = {
      token: "test",
      live: (url) => assert.equal(url, story.canonicalUrl),
      claim: (slug) => !claimed.has(slug) && claimed.add(slug),
      send: async (url, token, body) => {
        assert.equal(token, "test");
        if (url === "https://api.medium.com/v1/me") return { data: { username: "daffabercerita", id: "1" } };
        assert.equal(url, "https://api.medium.com/v1/users/1/posts");
        assert.equal(body.publishStatus, "public");
        count++;
        if (lost) throw Error("timeout");
        return { data: { publishStatus: "public", url: "https://medium.com/example" } };
      },
    };
    if (lost) await assert.rejects(publish(story, options), /timeout/);
    else assert.match(await publish(story, options), /Published/);
    assert.match(await publish(story, options), /Already attempted/);
    assert.equal(count, 1);
  }
});

test("CMS stories win when Medium generates a different URL", () => {
  const posts = [{ title: "Daffa’s Post", slug: "test" }];
  assert.ok(isMirror(posts, { title: "DAFFA'S  POST", slug: "daffa-s-post" }));
  assert.ok(isMirror(posts, { title: "Different", slug: "test" }));
  assert.ok(!isMirror(posts, { title: "Different" }));
});
