# Design — Daffa Albari

A locked design system for this portfolio. Every page reads this file before
emitting code. Do not regenerate per page — extend or amend this file when the
system needs to grow.

Re-established by Hallmark on 2026-12-17. Journal genre, hiring-led portfolio.
The original journal system (Kalam + Work Sans, warm cream paper) has been
adapted to the **Milar design system** — electric blue, paper/ink, heavy
grotesk display, italic editorial accents, pill controls and tilted tags —
while keeping the notebook storytelling, timeline, modes and static GitHub
Pages output.

## Genre

Hand-drawn journal / paper notebook meets Swiss-editorial Milar. Editorial
bones, playful surface, professional restraint. The page should feel like a
working notebook that happens to tell a clear career story — not a résumé and
not a landing page.

## Macrostructure family

- **Home page** — Vertical Timeline. A single hand-drawn spine down the left
  with a coloured dot per milestone, a dated rail (year, period, tag), an
  open notebook entry (kicker, highlighted headline, story, links/stats) and a
  hand-drawn doodle on the right. Opening cover page, then the story, then
  notes + contact.
- **Case study pages** — Field-note story. Full-width masthead, then a sticky
  left rail (meta note-card + links) beside a narrative column: hero plate,
  chapter-numbered prose (01 / Background, 02 / Description, 03 / Process,
  04 / Impact), film plate (YouTube embed, slotted before the Impact chapter
  when present), metric band, recognition, next case.
- **Blog detail** — Field-note prose. Drop-cap lede, editorial italic
  blockquotes.
- **404** — A lost page in the notebook, signed.

## Theme — Milar palette, journal adaptations

Core Milar palette (locked). Do not substitute a second accent hue.

```
--palette-blue   #2035FF   /* primary blue · feature panels · links */
--palette-paper  #FFFFFF   /* page canvas in light mode */
--palette-ink    #000000   /* primary text and 1px rules */
--palette-muted  #68686A   /* secondary text, metadata */
--palette-frame  #7E7B8C   /* strong rules, frame strokes, focus support */
```

Derived portfolio surfaces and aliases (all built from the palette above):
paper-2 `#F5F5F8`, paper-3 `#EAE9F0`, ink-2 `#2B2B32`, rule `#D9D8E2`,
rule-soft `#ECEBF2`, accent-soft `#E4E7FF`, tape `#D9DDFF`.

Night mode (`[data-theme="dark"]` or system preference before the toggle is
used): canvas `#0B0E1A`, raised surfaces `#121628` / `#1B2038`, ink `#F7F7FA`,
secondary `#A0A0B5`, rule `#2A2F4A`, accent `#8E9BFF` with dark ink text.
Blue remains the only accent in both modes.

Background: paper surface with a quiet 22px dot grid in rule-strong at low
opacity. No gradient fills on cards or type, no second accent, no glow.

## Typography

Loaded via `next/font/google` in `layout.tsx` (self-hosted at build time — no
runtime Google CDN requests) and copied into `docs/` by the static generator.

- **Display / headings:** `Inter` (variable), weight **900**, tight tracking
  (−0.045em to −0.052em), line-height 0.92–0.96. Uppercase reserved for the
  wordmark and small labels.
- **Editorial accent / italic serif:** `Bodoni Moda` italic — intro line,
  drop caps, emphasized words inside section titles, sign-offs, pull quotes.
- **Tags:** narrow editorial serif (`Bodoni Moda`, Times fallback) inside a
  1px outlined pill (`-4deg`/`2deg` tilt).
- **Body:** `Inter` 400/500, 1.62–1.72 line-height, max measure ~40rem.
- **Mono / outlier:** `IBM Plex Mono` — metadata, technical labels, code.
- **Milar reference scale adapted fluidly:** hero display `clamp(3rem, 7.2vw,
  6rem)`, section title `clamp(2.4rem, 5.4vw, 4rem)`, labels 10–11px/700
  uppercase tracked, action 14px/700.

## Layout

Milar reference proportions live in `tokens.css`:

- page max-width `987px`, gutter `60px` (fluid down to `1.15rem` on mobile)
- header height `80px` (70px tablet, 62px phone)
- section reference `589px`, portrait reference `510px` (rendered up to
  `19.5rem` in the two-column cover)
- spacing on the 4-point Milar scale (`4/8/12/16/24/32/40/52/60/72px`)
- pill radius `9999px`, 1px strokes, primary blue pill height `52px`

Use named tokens (`var(--space-md)`) or the semantic journal classes — never
raw pixel values in new components.

## Motion

- **Easings:** `--ease-out` `cubic-bezier(0.16, 1, 0.3, 1)`, `--ease-in-out`
  `cubic-bezier(0.65, 0, 0.35, 1)`.
- **Durations:** `--dur-short` 200ms, `--dur-base` 320ms, `--dur-long` 640ms.
- **Reveal pattern:** subtle fade + 14px slide per milestone, once, triggered by
  IntersectionObserver. Hand-drawn underline strokes draw in on first reveal.
- **Parallax:** small movements (≤ 14px) on decorative doodles and tape only, via
  CSS custom property in a rAF loop. Never on text blocks.
- **Hover easter eggs:** small hand-drawn doodles fade in on milestone / project
  hover.
- **Reduced-motion fallback:** reveals instant, parallax off, scribbles drawn,
  transitions ≤ 150ms or none.

## Mode toggle

- **Night mode** — swaps paper/ink tokens via `[data-theme="dark"]`. Persisted in
  `localStorage.theme`; respects `prefers-color-scheme` on first visit.
- Rendered as a real `role="switch"` button with `aria-checked`, styled as a
  Milar outlined 30px mode pill with an ink/blue track and thumb. Silent state
  change, no toast.

## Controls & microinteractions stance

- **Primary CTA:** Milar blue pill (`#2035FF`, 52px tall, white 14px/700 text).
  Hover flips to ink/paper. Used for the main contact action.
- **Secondary CTA / tags / back links:** 1px outlined pill on paper, hover
  fills ink with paper text. Tilted tags use `--tilt-left -15deg`,
  `--tilt-slight -4deg`, `--tilt-right 18deg` sparingly.
- **Hover:** ink-to-accent colour shift on links, 200ms; underline thickens.
- **Focus-visible:** 2px solid `var(--color-focus)` outline, 3px offset. Never
  animated.
- **No stock icons** in the journal surface — doodles are original inline SVG,
  strokes wobble slightly. No gradient fills, no glow, no magnetic buttons.

## CTA voice

- Primary: blue pill with verb-led label and arrow — `say hi →`, `return home →`.
- Secondary: outlined pill or underlined inline link — `read the field note →`.
- Copy pattern: lowercase, human, verb-led. Never "Click here", never emoji.

## Per-page allowances

- **Home page** MAY use the taped portrait, original SVG doodles, tape strips,
  dot-grid paper texture, the timeline spine, and the blue closing-note panel.
- **Case study / blog** use the same paper, type, pills and sketchy notes; no
  parallax or timeline spine.
- **404** is text-only, signed.

## What pages MUST share

- The uppercase Inter-900 wordmark with blue period and blue-pen accent.
- The Inter + Bodoni Moda + IBM Plex Mono pairing.
- The Milar palette (blue `#2035FF`, paper, ink, muted, frame), paper surfaces,
  1px strokes, pill controls, and the tilted tag treatment.
- The CTA voice and focus-visible ring.

## What pages MAY differ on

- Timeline milestones vary in paper note rotation and doodle placement.
- Content pages omit the journal spine and hero portrait.
- Footer composition (home: closing letter; blog: short colophon).

## Component archetypes

- **Nav** — notebook masthead: uppercase wordmark left, lowercase text links
  right, Night mode pill at the far right. Solid paper surface, 1px ink
  bottom rule; no backdrop blur, no pill nav background.
- **Footer** — letter close: italic serif sign-off, one blue pill email link,
  one line of socials, mono colophon.

## Banned patterns

Hard prohibitions inside this design system.

- Hero with three stat counters / skills bars / equal project card grids.
- Gradient cards, gradient text, glassmorphism, neon glow.
- Stock icon rows or stock illustration / emoji-suffixed buttons.
- Long job descriptions pasted as résumé bullets; keep milestones story-first.
- A second accent hue; heavy dark shadows; replacing Milar's core blue.
- Redrawn browser / terminal chrome, floating pixel pets, cursor trails.
- Typewriter effects, bounce/spring easing, parallax on body copy.
