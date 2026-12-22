import { strict as assert } from "node:assert";
import { test } from "node:test";
import { readdirSync, readFileSync } from "node:fs";
import yaml from "yaml";
import { mapProjects, sharedLinks, tracePath } from "../src/lib/universe.mjs";

const dir = new URL("../src/content/projects/", import.meta.url);
const projects = readdirSync(dir)
  .filter((f) => f.endsWith(".mdoc"))
  .map((file) => ({
    ...yaml.parse(readFileSync(new URL(file, dir), "utf8").split(/^---\s*$/m)[1]),
    slug: file.replace(/\.mdoc$/, ""),
  }));
const stars = mapProjects(projects);

test("every CMS project appears once, including a new uncategorized project", () => {
  const added = { ...projects[0], slug: "new-project", title: "New project" };
  const mapped = mapProjects([...projects, added]);
  assert.deepEqual(mapped.map((n) => n.slug).sort(), [...projects, added].map((n) => n.slug).sort());
  assert.equal(mapped.at(-1).topic, "Other Work");
});

test("RAG includes projects documented in the body as well as in the stack", () => {
  assert.deepEqual(
    stars
      .filter((n) => n.tools.includes("RAG"))
      .map((n) => n.slug)
      .sort(),
    ["agent-runtime-agentos", "socialabs", "whatsapp-multi-agent-service"],
  );
});

test("all project pairs connect through real shared attributes", () => {
  for (const a of stars)
    for (const b of stars) {
      const route = tracePath(stars, a, b);
      assert.equal(route[0], a);
      assert.equal(route.at(-1), b);
      if (a !== b && sharedLinks(a, b).length) assert.equal(route.length, 2);
      assert.equal(new Set(route).size, route.length);
      for (let i = 1; i < route.length; i++) assert.ok(sharedLinks(route[i - 1], route[i]).length);
    }
});

test("path search takes a shorter branch and handles disconnected data", () => {
  const make = (slug, tools) => ({ slug, tools, problems: [], topic: slug });
  const a = make("A", ["aa", "dd"]),
    b = make("B", ["aa", "bb"]),
    c = make("C", ["bb", "cc"]);
  const d = make("D", ["dd", "ee"]),
    e = make("E", ["cc", "ee"]);
  assert.deepEqual(tracePath([a, b, c, d, e], a, e), [a, d, e]);
  assert.deepEqual(tracePath([a, b, e], a, e), []);
});
