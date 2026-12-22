# Portfolio event counts

The Next site writes one allowlisted event name per line to its server log. To summarize a log export, run `node scripts/metrics.mjs < server.log`. Use a fresh log segment after deployment to separate visitors from development tests.

GitHub Pages runs without a server. To collect counts across visitors, set the repository Actions variable `NEXT_PUBLIC_METRICS_ENDPOINT` to the full HTTPS URL of a hosted collector such as the Next site's `/api/metrics`, then rebuild Pages. This URL is public. Leave it empty for browser-only counts. Inspect those totals in the browser console with `JSON.parse(localStorage.getItem("notebook.counts"))`.

| Event | Meaning |
| --- | --- |
| home.open | Homepage loaded |
| depth.25 through depth.100 | First scroll past that percentage during a page visit |
| view.map, view.directory, view.featured | Explicit changes of project view. The initial Featured view is excluded. |
| project.* | Link opened to a project by slug |
| invite.top, invite.playground | Game link activated in the hero or Playground |
| game.start, game.finish | First incident triggered and final incident repaired in each run |
| resume.*, contact.*, email.* | PDF, contact section or email link activated by section |

These are interaction counts. Repeat visits and replays count again. A mail link click cannot confirm a sent message. The browser skips counts when Global Privacy Control or Do Not Track is enabled. Events contain no chat content, search terms, cookies or visitor IDs. Hosting services may keep their own HTTP access logs.
