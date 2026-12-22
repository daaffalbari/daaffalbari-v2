import { projectSlugs } from "@/lib/project-topics.mjs";

const events = new Set([
  "home.open",
  "game.start",
  "game.finish",
  "invite.top",
  "invite.playground",
  "view.featured",
  "view.directory",
  "view.map",
  ...[25, 50, 75, 100].map((n) => "depth." + n),
  ...projectSlugs.map((slug) => "project." + slug),
  ...["resume", "email", "contact"].flatMap((action) =>
    ["top", "nav", "work", "case", "story", "contact", "footer"].map((source) => action + "." + source),
  ),
]);

export async function POST(request: Request) {
  if (Number(request.headers.get("content-length")) > 96) return new Response(null, { status: 413 });
  const event = await request.text();
  if (!events.has(event)) return new Response(null, { status: 400 });
  // Hosting logs retain the counters across serverless invocations.
  console.info("[notebook-count]", event);
  return new Response(null, { status: 204 });
}
