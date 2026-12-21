/**
 * Build a vanilla, dependency-free static mirror into docs/ for GitHub Pages.
 *
 * Run after `next build` (or use `npm run build:pages`). It reuses the compiled
 * journal stylesheet + self-hosted font files from .next, reads the same
 * src/lib/data.ts + src/content/*.mdoc sources as the live app, and writes
 * plain HTML + one small progressive-enhancement script. No React, no Next
 * runtime, and all links/assets are relative so it works under a repo subpath.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import yaml from "yaml";
import Markdoc from "@markdoc/markdoc";
import ts from "typescript";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { bindWalkthroughs, trackReading } from "../src/lib/notebook-motion.mjs";
import { researchVisualConfig } from "../src/lib/research-visuals.mjs";
import { getProjectStartingPoints, groupProjectsByTopic } from "../src/lib/project-topics.mjs";

const ROOT = path.resolve(fileURLToPath(new URL("..", import.meta.url)));
const DOCS = path.join(ROOT, "docs");
const NEXT = path.join(ROOT, ".next");

if (!fs.existsSync(NEXT)) {
  console.error("Missing .next build output. Run `npm run build` first.");
  process.exit(1);
}

/* ──── tiny helpers ─────────────────────────────────────────────────── */

const esc = (value = "") =>
  String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

const decodeEntities = (s = "") =>
  s
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCharCode(parseInt(n, 16)))
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'");

const formatDate = (date) =>
  date
    ? new Date(date).toLocaleDateString("en-GB", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "";

function rmrf(dir) {
  if (fs.existsSync(dir)) fs.rmSync(dir, { recursive: true, force: true });
}

function mkdir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

function writeFile(rel, content) {
  const full = path.join(DOCS, rel);
  mkdir(path.dirname(full));
  fs.writeFileSync(full, content);
}

function copyDir(from, to) {
  if (!fs.existsSync(from)) return;
  mkdir(to);
  for (const entry of fs.readdirSync(from, { withFileTypes: true })) {
    const src = path.join(from, entry.name);
    const dest = path.join(to, entry.name);
    if (entry.isDirectory()) copyDir(src, dest);
    else fs.copyFileSync(src, dest);
  }
}

function relUrl(url, root) {
  if (!url) return "";
  if (/^(https?:|mailto:|#)/.test(url)) return url;
  return root + String(url).replace(/^\//, "");
}

/* ──── read data.ts through the TypeScript compiler ─────────────────── */

function loadSource(fileName) {
  const src = fs.readFileSync(path.join(ROOT, fileName), "utf8");
  const js = ts.transpileModule(src, {
    fileName,
    compilerOptions: {
      jsx: ts.JsxEmit.React,
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2020,
    },
  }).outputText;
  const mod = { exports: {} };
  new Function("exports", "module", "React", js)(mod.exports, mod, React);
  return mod.exports;
}

const data = loadSource("src/lib/data.ts");
const notebook = loadSource("src/components/Notebook.tsx");
const render = (Component, props) => renderToStaticMarkup(React.createElement(Component, props));

/* ──── read .mdoc content ───────────────────────────────────────────── */

function parseMdoc(file) {
  const raw = fs.readFileSync(file, "utf8");
  const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!m) return { fm: {}, body: raw };
  return { fm: yaml.parse(m[1]) ?? {}, body: m[2] ?? "" };
}

function renderMarkdoc(md) {
  const ast = Markdoc.parse(md);
  const content = Markdoc.transform(ast, researchVisualConfig);
  return Markdoc.renderers.html(content).replace(/^<article>/, "").replace(/<\/article>$/, "");
}

function readProjects() {
  const dir = path.join(ROOT, "src/content/projects");
  const list = fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".mdoc"))
    .map((file) => {
      const slug = file.replace(/\.mdoc$/, "");
      const { fm, body } = parseMdoc(path.join(dir, file));
      const cover = fm.coverImage
        ? String(fm.coverImage).startsWith("/") || String(fm.coverImage).startsWith("http")
          ? fm.coverImage
          : `/images/projects/${fm.coverImage}`
        : null;
      return {
        slug,
        title: fm.title ?? slug,
        kind: fm.kind ?? "product",
        year: fm.year ?? "",
        company: fm.company ?? "",
        category: fm.category ?? "",
        featured: Boolean(fm.featured),
        order: Number(fm.order ?? 0),
        description: fm.description ?? "",
        lede: fm.lede ?? "",
        role: fm.role ?? "",
        timeline: fm.timeline ?? "",
        team: fm.team ?? "",
        stack: Array.isArray(fm.stack) ? fm.stack.map(String) : [],
        coverImage: cover,
        coverAlt: fm.coverAlt ?? fm.title ?? "",
        coverCaption: fm.coverCaption ?? "",
        metrics: Array.isArray(fm.metrics)
          ? fm.metrics.map((m) => ({
              figure: String(m.figure ?? ""),
              label: String(m.label ?? ""),
              accent: Boolean(m.accent),
            }))
          : [],
        achievements: Array.isArray(fm.achievements) ? fm.achievements.map(String) : [],
        links: {
          live: fm.links?.live ?? null,
          github: fm.links?.github ?? null,
          video: fm.links?.video ?? null,
          paper: fm.links?.paper ?? null,
        },
        bodyHtml: renderMarkdoc(body),
      };
    });

  return list.sort(
    (a, b) =>
      Number(b.featured) - Number(a.featured) ||
      a.order - b.order ||
      a.title.localeCompare(b.title)
  );
}

function readPosts() {
  const dir = path.join(ROOT, "src/content/posts");
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".mdoc"))
    .map((file) => {
      const slug = file.replace(/\.mdoc$/, "");
      const { fm, body } = parseMdoc(path.join(dir, file));
      if (fm.draft) return null;
      const words = body.replace(/[#>*`\-_[\]()]/g, " ").split(/\s+/).filter(Boolean).length;
      const cover = fm.coverImage
        ? String(fm.coverImage).startsWith("/") || String(fm.coverImage).startsWith("http")
          ? fm.coverImage
          : `/images/blog/${fm.coverImage}`
        : null;
      return {
        slug,
        title: fm.title ?? slug,
        date: String(fm.publishedAt ?? ""),
        excerpt: fm.excerpt ?? "",
        coverImage: cover,
        coverAlt: fm.coverAlt ?? fm.title ?? "",
        tags: Array.isArray(fm.tags) ? fm.tags.map(String) : [],
        readTime: `${Math.max(1, Math.round(words / 200))} min read`,
        bodyHtml: renderMarkdoc(body),
      };
    })
    .filter(Boolean)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}

async function fetchMediumPosts() {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 6000);
    const res = await fetch("https://medium.com/feed/@daffabercerita", {
      signal: controller.signal,
      headers: { "user-agent": "Mozilla/5.0 (compatible; portfolio-build)" },
    });
    clearTimeout(timer);
    if (!res.ok) return [];
    const xml = await res.text();
    const items = [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].slice(0, 6);
    const pick = (item, tag) => {
      const m = item.match(new RegExp(`<${tag}>([\\s\\S]*?)<\\/${tag}>`));
      if (!m) return "";
      return decodeEntities(
        m[1]
          .replace(/^<!\[CDATA\[/, "")
          .replace(/\]\]>$/, "")
          .trim()
      );
    };
    return items
      .map((m) => {
        const item = m[1];
        const link = pick(item, "link");
        const pub = pick(item, "pubDate");
        return {
          title: pick(item, "title"),
          href: link,
          date: pub ? new Date(pub).toISOString() : "",
          readTime: "medium",
          external: true,
        };
      })
      .filter((p) => p.title && p.href);
  } catch {
    return [];
  }
}

/* ──── copy compiled journal CSS + fonts from Next build ────────────── */

function copyRuntimeAssets() {
  const chunksDir = path.join(NEXT, "static/chunks");
  const cssFiles = fs
    .readdirSync(chunksDir)
    .filter((f) => f.endsWith(".css"))
    .map((f) => path.join(chunksDir, f))
    .sort((a, b) => fs.statSync(b).size - fs.statSync(a).size);
  if (!cssFiles.length) throw new Error("No compiled CSS found in .next/static/chunks");

  writeFile("assets/journal.css", fs.readFileSync(cssFiles[0]));

  const mediaDir = path.join(NEXT, "static/media");
  if (fs.existsSync(mediaDir)) copyDir(mediaDir, path.join(DOCS, "media"));

  // Public images (projects, profile, og-image) for relative use in docs/.
  copyDir(path.join(ROOT, "public/images"), path.join(DOCS, "images"));
  copyDir(path.join(ROOT, "public/research"), path.join(DOCS, "research"));
  for (const file of ["og-image.png"]) {
    const src = path.join(ROOT, "public", file);
    if (fs.existsSync(src)) fs.copyFileSync(src, path.join(DOCS, file));
  }
  const favicon = path.join(ROOT, "src/app/favicon.ico");
  if (fs.existsSync(favicon)) fs.copyFileSync(favicon, path.join(DOCS, "favicon.ico"));
}

function getNextFontClass() {
  const builtIndex = path.join(NEXT, "server/app/index.html");
  if (fs.existsSync(builtIndex)) {
    const html = fs.readFileSync(builtIndex, "utf8");
    const match = html.match(/<html[^>]*class="([^"]+)"/);
    if (match) return match[1];
  }
  return "";
}

/* ──── hand-drawn doodles (mirrors src/components/Doodles.tsx) ──────── */

const svgBase = `fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"`;

const underline = (cls = "") => `<svg viewBox="0 0 240 16" preserveAspectRatio="none" class="scribble ${cls}">
  <path class="scribble-path" pathLength="1" d="M4 9.5C39 5.4 75 8 112 7.2c35-.7 66 1.6 105-2.3 7-.7 12 .8 19 1.6" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" fill="none"/>
  <path class="scribble-path scribble-path--soft" pathLength="1" d="M11 12.5c42-1.4 86-.2 128-1.1 25-.6 49 .5 72-1.3" stroke="currentColor" stroke-width="1.1" stroke-linecap="round" fill="none" opacity="0.65"/>
</svg>`;

const star = (cls = "", parallax = "") => `<svg viewBox="0 0 32 32" class="${cls}" ${svgBase}${parallax ? ` data-parallax="${parallax}"` : ""}><path d="M16 3.5l3.4 8.2 8.8.8-6.7 5.8 2 8.6L16 22.2l-7.4 4.7 1.9-8.6-6.6-5.9 8.8-.7z" stroke-width="1.6"/></svg>`;
const spark = (cls = "", parallax = "") => `<svg viewBox="0 0 32 32" class="${cls}" ${svgBase}${parallax ? ` data-parallax="${parallax}"` : ""}><path d="M16 4v24M5.5 9.5l21 13M26.5 9.5l-21 13" stroke-width="1.6"/></svg>`;
const squiggle = (cls = "") => `<svg viewBox="0 0 180 18" preserveAspectRatio="none" class="${cls}" ${svgBase}><path d="M3 10c12-9 22 7 34-1s19-7 31 1 22 7 34-1 19-7 31 1 22 8 44 0" stroke-width="1.6"/></svg>`;
const spiral = (cls = "", parallax = "") => `<svg viewBox="0 0 64 64" class="${cls}" ${svgBase}${parallax ? ` data-parallax="${parallax}"` : ""}><path d="M33 31c0-4-5-5-8-2-4 4-2 11 4 13 7 2 13-3 14-10 1-9-8-16-17-14-10 2-16 12-13 22 3 9 12 14 22 12" stroke-width="1.5"/></svg>`;
const coffee = (cls = "", parallax = "") => `<svg viewBox="0 0 72 64" class="${cls}" ${svgBase}${parallax ? ` data-parallax="${parallax}"` : ""}><path d="M16 27h34v15c0 7-6 11-14 11h-6c-8 0-14-4-14-11z" stroke-width="1.7"/><path d="M50 31h5c6 0 8 4 8 8s-3 8-9 8h-4" stroke-width="1.7"/><path d="M12 57h44M25 19c-3-4 2-6 0-10M36 19c-3-4 2-6 0-10M46 19c-2-4 2-6 1-10" stroke-width="1.4" opacity="0.75"/></svg>`;
const clip = (cls = "") => `<svg viewBox="0 0 32 72" class="${cls}" ${svgBase}><path d="M21 17v35c0 7-5 11-10 10-6-1-7-7-7-13V13C4 6 11 3 17 6c3 2 4 5 4 9v37c0 4-3 7-7 7s-6-4-6-8V18" stroke-width="1.5"/></svg>`;
const curlArrow = (cls = "", parallax = "") => `<svg viewBox="0 0 120 48" class="${cls}" ${svgBase}${parallax ? ` data-parallax="${parallax}"` : ""}><path d="M4 12c18-10 42-8 58 5 8 6 13 14 22 20" stroke-width="1.6"/><path d="M69 37c6-1 11-1 16-1M78 28c3 3 5 6 7 9" stroke-width="1.6"/></svg>`;
const heart = (cls = "") => `<svg viewBox="0 0 32 32" class="${cls}" ${svgBase}><path d="M16 27C7 21 3 16 4 10c1-6 7-7 11-2 1 1 2 3 2 5 0-2 1-4 3-5 5-3 10 0 10 5 0 6-7 11-14 14z" stroke-width="1.5"/></svg>`;

const artBase = `${svgBase} class="milestone-doodle"`;

const labBoardDoodle = `<svg viewBox="0 0 220 164" ${artBase}>
  <path class="art-soft" d="M34 20c49-3 104-3 154-1 3 33 4 65 1 98-51 3-105 3-157 1-2-32-2-65 2-98z" stroke-width="2"/>
  <path d="M72 119l-10 23M146 119l10 22M78 117h66" stroke-width="1.8"/>
  <g stroke-width="1.8">
    <circle class="art-paper" cx="66" cy="62" r="8"/><circle class="art-paper" cx="108" cy="44" r="8"/><circle class="art-paper" cx="160" cy="58" r="8"/><circle class="art-paper" cx="96" cy="88" r="8"/><circle class="art-paper" cx="150" cy="92" r="8"/>
    <path d="M73 58l28-10M114 48l39 8M74 66l15 17M112 52l30 33M162 66l-7 19M102 83l41 8"/>
  </g>
  <text x="92" y="154" text-anchor="middle" font-size="13" font-style="italic" fill="currentColor" stroke="none" font-family="var(--font-editorial)">AI 101</text>
</svg>`;

const petPhoneDoodle = `<svg viewBox="0 0 220 160" ${artBase}>
  <rect class="art-soft" x="42" y="12" width="94" height="136" rx="16" stroke-width="2"/>
  <path d="M72 23h34" stroke-width="1.6"/>
  <ellipse class="art-paper" cx="89" cy="88" rx="16" ry="13" stroke-width="1.8"/>
  <circle class="art-paper" cx="72" cy="69" r="6" stroke-width="1.8"/><circle class="art-paper" cx="85" cy="62" r="6" stroke-width="1.8"/><circle class="art-paper" cx="99" cy="62" r="6" stroke-width="1.8"/><circle class="art-paper" cx="111" cy="69" r="6" stroke-width="1.8"/>
  <path d="M72 42l3 6M89 38l-2 7M101 43l4 5" stroke-width="1.5"/>
  <circle class="art-paper" cx="154" cy="82" r="21" stroke-width="2"/>
  <path d="M169 97l22 21" stroke-width="2.4"/>
  <path d="M145 81c4-6 10-6 14-1" stroke-width="1.5" opacity="0.7"/>
</svg>`;

const eyeScanDoodle = `<svg viewBox="0 0 220 160" ${artBase}>
  <rect class="art-soft" x="48" y="14" width="96" height="132" rx="16" stroke-width="2"/>
  <path d="M70 26h22" stroke-width="1.5"/>
  <path class="art-paper" d="M66 78c14-24 46-24 60 0-14 23-46 23-60 0z" stroke-width="2"/>
  <circle class="art-paper" cx="96" cy="78" r="13" stroke-width="1.8"/>
  <circle cx="96" cy="78" r="5" fill="currentColor" stroke="none"/>
  <path d="M96 58v-6M96 104v-6M77 78h-6M121 78h-6" stroke-width="1.4"/>
  <path d="M156 42l5 11 12 1-9 8 3 12-11-6-11 6 3-12-9-8 12-1z" stroke-width="1.7"/>
  <path d="M154 112c7 4 14 4 21 0M160 122c4 2 8 2 12 0" stroke-width="1.6"/>
</svg>`;

const agentStackDoodle = `<svg viewBox="0 0 220 160" ${artBase}>
  <rect class="art-soft" x="28" y="28" width="164" height="94" rx="14" stroke-width="2"/>
  <path d="M28 50h164" stroke-width="1.8"/>
  <circle cx="41" cy="39" r="3" fill="currentColor" stroke="none"/><circle cx="52" cy="39" r="3" fill="currentColor" stroke="none"/><circle cx="63" cy="39" r="3" fill="currentColor" stroke="none"/>
  <g stroke-width="1.8">
    <rect class="art-paper" x="44" y="66" width="36" height="24" rx="7"/>
    <rect class="art-paper" x="92" y="63" width="36" height="28" rx="7"/>
    <rect class="art-paper" x="140" y="66" width="36" height="24" rx="7"/>
    <path d="M80 78h12M128 78h12M110 63V55M110 91v12"/>
  </g>
  <circle cx="110" cy="51" r="4" fill="currentColor" stroke="none"/>
  <path class="art-paper" d="M40 124h140l-10 14H50z" stroke-width="2"/>
</svg>`;

const milestoneArt = {
  lab: labBoardDoodle,
  pet: petPhoneDoodle,
  eye: eyeScanDoodle,
  stack: agentStackDoodle,
};

/* ──── shared chrome ────────────────────────────────────────────────── */

const themeScript = `(function(){try{var stored=localStorage.getItem('theme');var theme=stored||(window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light');document.documentElement.setAttribute('data-theme',theme);document.documentElement.classList.add('js');}catch(e){document.documentElement.setAttribute('data-theme','light');}})();`;

function header(root, isHome = false) {
  const nav = [
    ["work", "work"],
    ["playground", "playground"],
    ["story", "the story"],
    ["notes", "notes"],
    ["contact", "say hi"],
  ];
  const href = (id) => (isHome ? `#${id}` : `${root}index.html#${id}`);
  return `<a href="#main-content" class="skip-link">Skip to the page</a>
<header class="masthead">
  <nav class="page masthead__inner" aria-label="Main navigation">
    <a href="${root}index.html" class="masthead__brand" aria-label="Daffa Albari — home">
      <span class="masthead__name">Daffa Albari</span>
      ${underline("masthead__scribble")}
    </a>
    <div class="masthead__links">
      ${nav
        .map(([id, label]) => `<a href="${href(id)}" class="masthead__link">${label}</a>`)
        .join("\n      ")}
    </div>
    <div class="masthead__controls">
      <div class="masthead__toggles">
        <button type="button" role="switch" aria-checked="false" aria-label="Night mode" class="journal-switch" data-theme-toggle>
          <span class="journal-switch__label" aria-hidden="true">night</span>
          <span class="journal-switch__track" aria-hidden="true"><span class="journal-switch__thumb"></span></span>
        </button>
      </div>
      <button type="button" class="masthead__menu" aria-label="Open menu" aria-expanded="false" aria-controls="mobile-journal-menu" data-menu-toggle>
        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true">
          <path d="M4 7.2c5.3-.5 10.6-.2 16-.7"/><path d="M4 12.2c4.2.5 11.4-.3 16-.1"/><path d="M4 17.3c5.8-.7 10.2.2 16-.5"/>
        </svg>
      </button>
    </div>
  </nav>
</header>
<div id="mobile-journal-menu" class="mobile-menu" hidden>
  <div class="page mobile-menu__inner">
    <p class="eyebrow">flip to</p>
    <ul class="mobile-menu__list">
      ${nav
        .map(
          ([id, label]) =>
            `<li><a href="${href(id)}" class="mobile-menu__link" data-menu-link>${label}<span aria-hidden="true">→</span></a></li>`
        )
        .join("\n      ")}
    </ul>
    <p class="mobile-menu__note">night flips the paper.</p>
  </div>
</div>`;
}

function footer() {
  const year = new Date().getFullYear();
  const revised = new Date().toLocaleDateString("en-GB", {
    month: "long",
    year: "numeric",
  });
  const socials = data.socialLinks
    .map(
      (link) =>
        `<li><a href="${esc(link.url)}" target="_blank" rel="noopener noreferrer" class="lnk">${esc(link.name)}</a></li>`
    )
    .join("\n            ");
  return `<footer class="journal-footer">
  <div class="page journal-footer__inner">
    <div class="journal-footer__letter">
      ${squiggle("journal-footer__squiggle")}
      <p class="journal-footer__signoff">thanks for reading. if anything here was useful — or you just want to build something together — write to me.</p>
      <a href="mailto:${esc(data.personalInfo.email)}" class="hand-link journal-footer__email">${esc(data.personalInfo.email)} →</a>
      <p class="journal-footer__sign">— Daffa</p>
    </div>
    <div class="journal-footer__colophon">
      <p class="eyebrow">colophon</p>
      <p>Set in Inter, Bodoni Moda, and IBM Plex Mono. Written and shipped from Bandung, Indonesia. Last revised ${revised}.</p>
      <ul class="journal-footer__links">
            ${socials}
      </ul>
      <p class="journal-footer__copy">© ${year} Daffa Albari ${heart("journal-footer__heart")}</p>
    </div>
  </div>
</footer>`;
}

function page({ title, description, body, root = "", isHome = false, fontClass = "" }) {
  return `<!DOCTYPE html>
<html lang="en" class="${fontClass}" data-theme="light">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}" />
  <meta name="theme-color" content="#FFFFFF" media="(prefers-color-scheme: light)" />
  <meta name="theme-color" content="#0B0E1A" media="(prefers-color-scheme: dark)" />
  <link rel="icon" href="${root}favicon.ico" />
  <link rel="stylesheet" href="${root}assets/journal.css" />
  <link rel="stylesheet" href="${root}assets/static.css" />
  <script>${themeScript}</script>
</head>
<body class="antialiased">
  ${header(root, isHome)}
  <div id="main-content">
${body}
  </div>
  ${footer()}
  <script src="${root}assets/journal.js" defer></script>
</body>
</html>
`;
}

/* ──── home page ────────────────────────────────────────────────────── */

const KIND_LABEL = { product: "product", research: "research" };

const milestones = [
  {
    id: "unikom",
    year: "2021",
    period: "Jul 2021 — Oct 2024",
    tag: "#ML",
    tone: "violet",
    kicker: "UNIKOM CODELABS · DATA SCIENTIST",
    headline: "My first real lab for shipping ML beyond the notebook.",
    accent: "shipping ML beyond the notebook",
    story:
      "I worked on social analytics, crop disease detection, and a poultry barn monitor — three very different problems that taught me the same lesson: a model is only useful if someone can actually use it in the field.",
    projectSlugs: ["agrimate", "mainchick", "socialabs"],
    art: "lab",
  },
  {
    id: "bangkit",
    year: "2023",
    period: "Feb 2023 — Jul 2023",
    tag: "#ML",
    tone: "amber",
    kicker: "BANGKIT ACADEMY · MACHINE LEARNING ENGINEER",
    headline:
      "Built OPet — an adoption app that matches pets to your actual lifestyle, not just the cutest photo.",
    accent: "OPet",
    story:
      "A competitive program run with mentors from Google, Tokopedia, and Gojek. I joined a cross-functional team, shipped a production-minded Android + ML project, and got TensorFlow Developer Certified — with a breed classifier that hit 98% accuracy.",
    projectSlugs: ["opet"],
    art: "pet",
  },
  {
    id: "openeye",
    year: "2024",
    period: "2024 · project chapter",
    tag: "#HEALTH",
    tone: "rose",
    kicker: "OPENEYE · AI/ML ENGINEER",
    headline:
      "A phone-camera screening flow that flags early signs of diabetic eye disease.",
    accent: "early signs of diabetic eye disease",
    story:
      "Not everyone can reach an eye specialist. With the OpenEye team I worked on Peaky Blinder — and a plain-language chatbot to help people understand what the result means and what to do next. It earned Runner-up and Audience Award at COMPFEST AI Innovation Challenge 2024 and reached the Gemastik national finals.",
    projectSlugs: ["peaky-blinder"],
    art: "eye",
  },
  {
    id: "indicator",
    year: "2025",
    period: "Jan 2025 — present",
    tag: "#LLM",
    tone: "blue",
    kicker: "PT. INDONESIA INDICATOR · AI ENGINEER / RESEARCHER",
    headline:
      "Building the platforms that turn model output into products teams can actually use.",
    accent: "products teams can actually use",
    story:
      "I work across agent runtimes, generation services, knowledge systems, and document pipelines — giving teams places to plan, produce, edit, and ship real artifacts instead of stopping at a chat reply.",
    stats: [
      { value: "7+", label: "creation surfaces in one agent workspace" },
      { value: "10+", label: "visual formats in one content API" },
    ],
    projectSlugs: [
      "prompt-to-product-agent-platform",
      "ai-book-production-pipeline",
      "visual-content-agent-api",
      "feasibility-study-generator",
    ],
    art: "stack",
    current: true,
  },
];

function renderMilestoneHeadline(headline, accent) {
  const index = headline.indexOf(accent);
  if (index === -1) return esc(headline);
  return `${esc(headline.slice(0, index))}<span class="milestone__mark">${esc(accent)}</span>${esc(headline.slice(index + accent.length))}`;
}

function projectCardHtml(p, index, linkPrefix = "work/") {
  const href = `${linkPrefix}${p.slug}/index.html`;
  return `<article class="project-note note-card reveal project-note--${index % 4}" style="transition-delay:${Math.min(index * 60, 240)}ms">
        <span class="tape tape--top" aria-hidden="true"></span>
        <div class="project-note__top">
          <p class="project-note__meta"><span>${KIND_LABEL[p.kind]}</span><span aria-hidden="true">·</span><span>${esc(p.year)}</span>${
            p.company ? `<span aria-hidden="true">·</span><span>${esc(p.company)}</span>` : ""
          }</p>
          <span class="project-note__category">${esc(p.category)}</span>
        </div>
        <div class="project-note__main">
          <div class="project-note__copy">
            <h3 class="project-note__title"><a href="${href}">${esc(p.title)}</a></h3>
            <p class="project-note__lede">${esc(p.lede)}</p>
            <p class="project-note__desc">${esc(p.description)}</p>
          </div>
          ${
            p.metrics.length
              ? `<dl class="project-note__metrics">${p.metrics
                  .map(
                    (m) => `<div><dt class="${m.accent ? "project-note__figure project-note__figure--accent" : "project-note__figure"}">${esc(m.figure)}</dt><dd>${esc(m.label)}</dd></div>`
                  )
                  .join("")}</dl>`
              : ""
          }
        </div>
        <div class="project-note__footer">
          <a href="${href}" class="hand-link project-note__link">read the field note <span aria-hidden="true">→</span></a>
        </div>
        ${star("doodle-pop project-note__star")}
        ${index === 1 ? spark("doodle project-note__spark", "0.04") : ""}
      </article>`;
}

function renderHome(projects, posts, mediumPosts) {
  const bySlug = new Map(projects.map((p) => [p.slug, p]));

  const hero = `<section id="top" class="cover">
  <div class="page cover__grid">
    <div class="cover__copy">
      <p class="eyebrow reveal">field notebook · vol. 02 · Bandung, Indonesia</p>
      <h1 class="cover__title reveal" style="transition-delay:70ms">
        <span class="cover__hello">Hi, I&apos;m Daffa.</span>
        <span class="cover__line">I build AI</span>
        <span class="cover__line">that people</span>
        <span class="cover__line marker">actually use.</span>
        ${underline("cover__underline")}
      </h1>
      <p class="cover__lede reveal" style="transition-delay:140ms">
        I’m an AI engineer at <strong>PT. Indonesia Indicator</strong>. I build tools that turn a brief into an app and help people trace an answer back to its sources.
      </p>
      <div class="cover__actions reveal" style="transition-delay:210ms">
        <a href="#work" class="journal-btn">explore my work <span aria-hidden="true">↓</span></a>
        <a href="#contact" class="hand-link cover__main-link">say hi <span aria-hidden="true">→</span></a>
      </div>
      <div class="cover__meta reveal" style="transition-delay:280ms">
        <span>find me:</span>
        ${data.socialLinks
          .map(
            (link, i) =>
              `<span class="cover__meta-item"><a href="${esc(link.url)}" target="_blank" rel="noopener noreferrer" class="lnk">${esc(link.name)}</a>${
                i < data.socialLinks.length - 1 ? `<span class="cover__dot" aria-hidden="true">·</span>` : ""
              }</span>`
          )
          .join("\n        ")}
      </div>
    </div>
    <div class="cover__visual reveal" style="transition-delay:120ms">
      <figure class="taped-photo">
        <span class="tape tape--photo" data-parallax="0.035" aria-hidden="true"></span>
        <div class="taped-photo__frame">
          <img src="images/profile/daffa_portrait.jpg" alt="Daffa Albari and his cat, illustrated in blue halftone" class="taped-photo__img" />
        </div>
        ${render(notebook.PortraitInk)}
        <figcaption class="taped-photo__caption">${clip("taped-photo__clip")} me, probably overthinking a prompt</figcaption>
        ${spark("doodle taped-photo__spark")}
      </figure>
      ${render(notebook.CoverNote)}
      ${star("doodle cover__star", "0.09")}
      ${spiral("doodle cover__spiral", "0.045")}
      ${spark("doodle cover__spark", "0.06")}
      ${coffee("doodle cover__coffee", "0.035")}
    </div>
  </div>
  <div class="page cover__foot">
    <span class="cover__margin-note"><span aria-hidden="true">↳</span> every good project starts as a messy note.</span>
  </div>
</section>`;

  const about = `<section id="about" class="chapter chapter--about">
  <div class="page">
    <header class="section-head reveal">
      <p class="eyebrow">03 · before the timeline</p>
      <h2 class="section-title">A short page about the person <em>holding the pen</em>.${underline("section-title__underline")}</h2>
    </header>
    <div class="about__grid">
      <div class="about__copy reveal">
        <p class="lede">I build AI that earns its keep — observable, debuggable, and cheap enough to leave running. The interesting work is rarely the model; it&apos;s the plumbing around it, the failure modes, and the question of what should happen at 3 a.m. when something upstream changes.</p>
        <p>Right now that means LLM frameworks the whole team builds on, cost-tuned inference pipelines, and knowledge-graph stacks where hallucination is a regulatory problem, not a UX one. I&apos;m happiest when the work disappears into the product — when a teammate stops thinking about &ldquo;the AI&rdquo; and just uses it.</p>
        <p>Outside that, I&apos;ll cheerfully ship a clean React app, a mobile build, or a half-baked pixel-art weekend project. The breadth keeps the depth honest.</p>
        ${squiggle("about__squiggle")}
      </div>
      <aside class="about__card note-card reveal" style="transition-delay:80ms">
        <span class="tape tape--left" aria-hidden="true"></span>
        <p class="eyebrow">the index card</p>
        <dl class="about__facts">
          <div><dt>based</dt><dd>Bandung, Indonesia · remote-friendly</dd></div>
          <div><dt>currently</dt><dd>AI Engineer / Researcher · PT. Indonesia Indicator</dd></div>
          <div><dt>studied</dt><dd>${esc(data.education.institution)}<span class="about__sub">${esc(data.education.degree)} · GPA ${esc(data.education.gpa)}</span></dd></div>
        </dl>
        ${spark("doodle-pop about__spark")}
      </aside>
    </div>
    <div class="about__toolbox reveal">
      <div class="about__toolbox-head">
        <p class="eyebrow">things in my pencil case</p>
        <p class="about__toolbox-note">no skill bars here — just the tools I reach for.</p>
      </div>
      <div class="about__skill-groups">
        ${Object.entries(data.skills)
          .map(
            ([category, list]) => `<div class="about__skill-group">
          <h3>${esc(category)}</h3>
          <ul>${list.map((skill) => `<li>${esc(skill)}</li>`).join("")}</ul>
        </div>`
          )
          .join("\n        ")}
      </div>
    </div>
  </div>
</section>`;

  const timeline = `<section id="story" class="chapter chapter--story">
  <div class="page">
    <header class="section-head section-head--story reveal">
      <p class="eyebrow">04 · the journey, one page at a time</p>
      <div class="story-head">
        <h2 class="section-title story-title">How I got <em>here</em>.${underline("section-title__underline")}</h2>
        <p class="story-head__note">psst! I was doing AI before it was cool${curlArrow("story-head__arrow")}</p>
      </div>
    </header>
    <ol class="timeline">
      <svg class="timeline__line" viewBox="0 0 24 1000" preserveAspectRatio="none" aria-hidden="true">
        <path d="M12 0 C 3 150, 21 280, 12 420 C 4 570, 20 700, 12 840 C 7 910, 13 960, 12 1000" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" vector-effect="non-scaling-stroke"/>
      </svg>
      ${milestones
        .map((m) => {
          const linked = m.projectSlugs.map((s) => bySlug.get(s)).filter(Boolean);
          return `<li id="${m.id}" class="milestone milestone--${m.tone} reveal">
        <div class="milestone__rail">
          <span class="milestone__dot" aria-hidden="true"></span>
          <span class="milestone__year">${esc(m.year)}</span>
          <span class="milestone__period">${esc(m.period)}</span>
          <span class="milestone__tag">${esc(m.tag)}</span>
          ${m.current ? `<span class="milestone__current">currently</span>` : ""}
        </div>
        <div class="milestone__content">
          <p class="milestone__kicker">${esc(m.kicker)}</p>
          <h3 class="milestone__title">${renderMilestoneHeadline(m.headline, m.accent)}</h3>
          <p class="milestone__story">${esc(m.story)}</p>
          ${
            m.stats
              ? `<dl class="milestone__stats">${m.stats
                  .map(
                    (stat) =>
                      `<div><dt class="milestone__stat-value">${esc(stat.value)}</dt><dd class="milestone__stat-label">${esc(stat.label)}</dd></div>`
                  )
                  .join("")}</dl>`
              : ""
          }
          ${
            linked.length
              ? `<div class="milestone__links">${linked
                  .map(
                    (p) =>
                      `<a href="work/${p.slug}/index.html" class="milestone__link">Read ${esc(p.title)} <span aria-hidden="true">↗</span></a>`
                  )
                  .join("")}${
                  m.id === "indicator"
                    ? `<a href="work/index.html" class="milestone__link">Browse all projects by topic <span aria-hidden="true">→</span></a>`
                    : ""
                }</div>`
              : ""
          }
        </div>
        <details class="milestone__art" data-parallax="0.02">
          <summary>${milestoneArt[m.art]}<span>margin note</span></summary>
          <p>${esc(notebook.artNotes[m.art])}</p>
        </details>
      </li>`;
        })
        .join("\n      ")}
    </ol>
  </div>
</section>`;

  const featured = getProjectStartingPoints(projects);
  const projectsSection = render(notebook.FeaturedWork, { featured, count: projects.length, root: "" });
  const playground = render(notebook.Playground, { root: "", searchProjects: projects });

  const achievements = `<section id="achievements" class="chapter chapter--stamps">
  <div class="page">
    <header class="section-head reveal">
      <p class="eyebrow">05 · margin notes</p>
      <h2 class="section-title">A few <em>stamps</em> in the notebook.${underline("section-title__underline")}</h2>
      <p class="standfirst section-head__standfirst">Competitions and certifications that taught me to ship under pressure — and to explain my choices without hiding behind jargon.</p>
    </header>
    <div class="stamps__grid">
      <ol class="stamp-list">
        ${data.achievements
          .map(
            (item, index) => `<li class="stamp reveal" style="transition-delay:${index * 50}ms">
          <span class="stamp__year">${esc(item.year)}</span>
          <div class="stamp__body"><h3 class="stamp__title">${esc(item.title)}</h3><p class="stamp__org">${esc(item.organization)}</p></div>
          ${star("doodle-pop stamp__star")}
        </li>`
          )
          .join("\n        ")}
      </ol>
      <aside class="stamps__card note-card reveal" style="transition-delay:120ms">
        <span class="tape tape--left" aria-hidden="true"></span>
        <p class="eyebrow">also on this page</p>
        <h3 class="stamps__card-title">the degree</h3>
        <p class="stamps__degree">${esc(data.education.institution)}<span>${esc(data.education.degree)} · ${esc(data.education.period)}</span><span>GPA ${esc(data.education.gpa)}</span></p>
        <div class="stamps__coursework">
          <p class="eyebrow">notable coursework</p>
          <ul>${data.education.coursework.map((c) => `<li>${esc(c)}</li>`).join("")}</ul>
        </div>
        ${spark("doodle stamps__spark", "0.05")}
        <p class="stamps__aside">&ldquo;the model is the easy part&rdquo; — a note I keep re-learning.</p>
      </aside>
    </div>
  </div>
</section>`;

  const allPosts = [
    ...posts.map((p) => ({
      title: p.title,
      href: `blog/${p.slug}/index.html`,
      date: p.date,
      readTime: p.readTime,
      external: false,
    })),
    ...mediumPosts,
  ].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const notes = `<section id="notes" class="chapter chapter--notes">
  <div class="page">
    <header class="section-head reveal">
      <p class="eyebrow">06 · notes from the desk</p>
      <h2 class="section-title">Things I learned <em>the hard way</em>.${underline("section-title__underline")}</h2>
      <p class="standfirst section-head__standfirst">Field notes from shipping models, agents, and the messy infrastructure underneath — written here, some cross-posted from Medium.</p>
    </header>
    ${render(notebook.Lessons)}
    ${spiral("doodle notes__doodle", "0.04")}
    ${
      allPosts.length
        ? `<ol class="post-list">
      ${allPosts
        .map(
          (post, index) => `<li class="reveal" style="transition-delay:${Math.min(index * 50, 250)}ms">
        <a href="${post.external ? esc(post.href) : post.href}"${
            post.external ? ` target="_blank" rel="noopener noreferrer"` : ""
          } class="post-row">
          <span class="post-row__date">${esc(formatDate(post.date))}</span>
          <span class="post-row__title">${esc(post.title)}</span>
          <span class="post-row__read">${esc(post.readTime)}</span>
          <span class="post-row__arrow" aria-hidden="true">→</span>
        </a>
      </li>`
        )
        .join("\n      ")}
    </ol>`
        : `<p class="chapter-footnote">Nothing here yet. Read everything on <a href="https://medium.com/@daffabercerita" target="_blank" rel="noopener noreferrer" class="lnk">Medium →</a></p>`
    }
    <p class="chapter-footnote">the full archive lives on <a href="https://medium.com/@daffabercerita" target="_blank" rel="noopener noreferrer" class="lnk">Medium →</a></p>
  </div>
</section>`;

  const contact = `<section id="contact" class="chapter chapter--contact">
  <div class="page">
    <div class="closing-note note-card reveal">
      <span class="tape tape--top" aria-hidden="true"></span>
      <p class="eyebrow">07 · the last page (for now)</p>
      <h2 class="closing-note__title">Write to me — <em>I read everything</em>.${underline("closing-note__underline")}</h2>
      <p class="closing-note__lede">I&apos;m up for full-time roles, contract work, advisory, or a good long conversation about where AI is going wrong. Email is the fastest path to my inbox.</p>
      <div class="closing-note__email-row">
        <a href="mailto:${esc(data.personalInfo.email)}" class="closing-note__email">${esc(data.personalInfo.email)}</a>
        ${curlArrow("doodle closing-note__arrow", "0.05")}
      </div>
      <div class="closing-note__footer">
        <div><p class="eyebrow">based</p><p class="closing-note__value">${esc(data.personalInfo.location)}</p></div>
        <div><p class="eyebrow">elsewhere</p><ul class="closing-note__links">${data.socialLinks
          .map(
            (link) =>
              `<li><a href="${esc(link.url)}" target="_blank" rel="noopener noreferrer" class="lnk">${esc(link.name)} →</a></li>`
          )
          .join("")}</ul></div>
      </div>
      <p class="closing-note__sign">— Daffa</p>
      ${spark("doodle-pop closing-note__spark")}
    </div>
  </div>
</section>`;

  return [hero, projectsSection, playground, about, timeline, render(notebook.PullQuote), achievements, notes, contact].join("\n");
}

/* ──── work case study pages ────────────────────────────────────────── */

function renderWorkIndex(projects, fontClass) {
  const groups = groupProjectsByTopic(projects);
  const body = `<main class="work-index">
  <div class="page">
    <div class="case-back reveal"><a href="../index.html#work" class="lnk">← back to the notebook</a></div>
    <header class="work-index__head reveal">
      <p class="eyebrow">all field notes · ${projects.length} projects</p>
      <h1 class="work-index__title">Explore work <em>by topic</em>.${underline("work-index__underline")}</h1>
    </header>
    <nav id="work-pt-indonesia-indicator" aria-label="Project topics" class="work-topics">
      <ul>
        ${groups.map(({ id, label, featured, compact }) =>
          `<li><a href="#${id}">${esc(label)}<span> ${featured.length + compact.length} projects</span></a></li>`
        ).join("\n        ")}
      </ul>
    </nav>
    <div class="work-groups">
      ${groups
        .map(({ id, label, note, featured, compact }) => {
          return `<section id="${id}" class="work-group reveal" aria-labelledby="${id}-title">
        <header class="work-group__head">
          <h2 id="${id}-title" class="work-group__title">${esc(label)}</h2>
          ${note ? `<p class="work-group__note">${esc(note)}</p>` : ""}
        </header>
        ${
          featured.length
            ? `<div class="projects-stack">${featured.map((p, index) => projectCardHtml(p, index, "")).join("\n          ")}</div>`
            : ""
        }
        ${
          compact.length
            ? `<div class="work-compact">
          <ul class="work-compact__list">
            ${compact
              .map(
                (p) => `<li>
              <a href="${p.slug}/index.html" class="work-compact__row">
                <span class="work-compact__title">${esc(p.title)}</span>
                <span class="work-compact__desc">${esc(p.description)}</span>
                <span class="work-compact__meta">${esc([p.company, p.year].filter(Boolean).join(" · "))}<span aria-hidden="true">→</span></span>
              </a>
            </li>`
              )
              .join("\n            ")}
          </ul>
        </div>`
            : ""
        }
      </section>`;
        })
        .join("\n      ")}
    </div>
    <p class="chapter-footnote reveal">more experiments and half-finished ideas live on <a href="https://github.com/daaffalbari" target="_blank" rel="noopener noreferrer" class="lnk">GitHub →</a></p>
  </div>
</main>`;
  return page({
    title: "All work — Daffa Albari",
    description:
      "Selected field notes from Daffa Albari: LLM platforms, knowledge graphs, agents, and ML products — grouped by topic.",
    body,
    root: "../",
    fontClass,
  });
}

function renderWork(project, next, fontClass) {
  const root = "../../";
  const eyebrow = ["field note", KIND_LABEL[project.kind], project.year, project.company || null]
    .filter(Boolean)
    .join(" · ");
  const metaRows = [
    project.role && { label: "role", value: project.role },
    project.timeline && { label: "timeline", value: project.timeline },
    project.team && { label: "team", value: project.team },
    project.category && { label: "category", value: project.category },
  ].filter(Boolean);
  const links = [
    project.links.live && { href: project.links.live, label: "visit project →" },
    project.links.paper && { href: project.links.paper, label: "read the write-up →" },
    project.links.github && { href: project.links.github, label: "source →" },
    project.links.video && { href: project.links.video, label: "watch demo →" },
  ].filter(Boolean);

  const body = `<article class="case-page">
  <div class="page">
    <div class="case-back reveal"><a href="${root}index.html#work" class="lnk">← back to the notebook</a></div>
    <header class="case-masthead reveal">
      <p class="eyebrow">${esc(eyebrow)}</p>
      <h1 class="case-title">${esc(project.title)}${underline("case-title__underline")}</h1>
      ${project.lede ? `<p class="lede lede--dropcap case-lede">${esc(project.lede)}</p>` : ""}
      ${star("doodle case-star", "0.05")}
    </header>
    ${
      metaRows.length
        ? `<dl class="case-meta note-card reveal">
      <span class="tape tape--top" aria-hidden="true"></span>
      ${metaRows.map((row) => `<div><dt class="eyebrow">${esc(row.label)}</dt><dd>${esc(row.value)}</dd></div>`).join("")}
    </dl>`
        : ""
    }
    ${
      project.coverImage
        ? `<figure class="case-plate reveal">
      <span class="tape tape--photo" aria-hidden="true"></span>
      <div class="case-plate__frame"><img src="${esc(relUrl(project.coverImage, root))}" alt="${esc(project.coverAlt)}" /></div>
      ${project.coverCaption ? `<figcaption>${esc(project.coverCaption)}</figcaption>` : ""}
    </figure>`
        : ""
    }
    ${project.slug === "prompt-to-product-agent-platform" ? render(notebook.Architecture) : ""}
    <div class="case-body reveal"><div class="prose">${project.bodyHtml}</div></div>
    ${
      project.metrics.length
        ? `<section aria-label="Key results" class="case-metrics reveal">
      <p class="eyebrow">what changed</p>
      <div class="case-metrics__grid">
        ${project.metrics
          .map(
            (m) => `<div class="case-metric">
          <div class="${m.accent ? "case-metric__figure case-metric__figure--accent" : "case-metric__figure"}">${esc(m.figure)}</div>
          ${m.label ? `<div class="case-metric__label">${esc(m.label)}</div>` : ""}
        </div>`
          )
          .join("\n        ")}
      </div>
    </section>`
        : ""
    }
    ${
      project.achievements.length
        ? `<section class="case-recognition reveal">
      <h2 class="eyebrow">recognition</h2>
      <ul class="margin-list">${project.achievements.map((a) => `<li>${esc(a)}</li>`).join("")}</ul>
      ${spark("doodle case-recognition__spark")}
    </section>`
        : ""
    }
    ${
      links.length
        ? `<section class="case-links reveal">
      <div class="case-links__row">
        ${links
          .map(
            (link) =>
              `<a href="${esc(link.href)}" target="_blank" rel="noopener noreferrer" class="hand-link">${esc(link.label)}</a>`
          )
          .join("\n        ")}
      </div>
    </section>`
        : ""
    }
    ${render(notebook.Signature)}
    ${
      next
        ? `<a href="../${next.slug}/index.html" class="case-next reveal">
      <span class="eyebrow">next field note →</span>
      <span class="case-next__title">${esc(next.title)}</span>
    </a>`
        : ""
    }
  </div>
</article>`;

  return page({
    title: `${project.title} | Daffa Albari`,
    description: project.description,
    body,
    root,
    fontClass,
  });
}

/* ──── blog post pages ──────────────────────────────────────────────── */

function renderPost(post, fontClass) {
  const root = "../../";
  const body = `<article class="case-page note-page">
  <div class="page">
    <div class="case-back">
      <a href="${root}index.html#notes" class="lnk">← back to the notes</a>
    </div>
    <header class="note-head">
      ${post.tags.length ? `<p class="eyebrow">note · ${esc(post.tags.slice(0, 3).join(" · "))}</p>` : ""}
      <h1 class="note-title">${esc(post.title)}</h1>
      <p class="note-meta">${esc(formatDate(post.date))} · ${esc(post.readTime)}</p>
    </header>
    ${
      post.coverImage
        ? `<figure class="case-plate note-plate">
      <span class="tape tape--photo" aria-hidden="true"></span>
      <div class="case-plate__frame note-plate__frame"><img src="${esc(relUrl(post.coverImage, root))}" alt="${esc(post.coverAlt)}" /></div>
    </figure>`
        : ""
    }
    <div class="note-body">
      <div class="prose">${post.bodyHtml}</div>
      ${render(notebook.Signature)}
      <hr class="note-rule" />
      <div class="note-back"><a href="${root}index.html#notes" class="hand-link">← back to all notes</a></div>
    </div>
  </div>
</article>`;
  return page({
    title: `${post.title} | Daffa Albari`,
    description: post.excerpt,
    body,
    root,
    fontClass,
  });
}

function render404(fontClass) {
  const body = `<main class="utility-page">
  <div class="page">
    <p class="eyebrow">№ 404 · lost the thread</p>
    <h1 class="display" style="margin-top:var(--space-md)">That page isn&apos;t here.${underline("section-title__underline")}</h1>
    <p class="lede" style="margin-top:var(--space-lg);max-width:var(--measure-narrow)">A link broke, or the URL was retired, or you arrived a little ahead of schedule. In any case — the home page is one click away, and so am I.</p>
    <div style="margin-top:var(--space-xl);display:flex;flex-wrap:wrap;align-items:center;gap:var(--space-lg)">
      <a href="index.html" class="journal-btn">return home <span aria-hidden="true">→</span></a>
      <a href="mailto:${esc(data.personalInfo.email)}" class="hand-link">tell me what you were looking for <span aria-hidden="true">→</span></a>
    </div>
    <p class="chapter-footnote">— Daffa</p>
  </div>
</main>`;
  return page({
    title: "Page not found — Daffa Albari",
    description: "That page isn't here.",
    body,
    root: "",
    fontClass,
  });
}

/* ──── static CSS additions + JS ────────────────────────────────────── */

const staticCss = `
/* static-output helpers layered over the compiled journal stylesheet */
[hidden] { display: none !important; }

/* static profile portrait positioning */
.taped-photo__img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.note-plate__frame img { max-width: 100%; height: auto; object-fit: contain; }
`;

// Pages has no chat endpoint. Match words in public project notes locally.
function bindProjectSearch() {
  const form = document.querySelector(".project-search");
  if (!form) return;
  const input = form.querySelector("input");
  const status = form.querySelector('[role="status"]');
  const words = text => text.toLowerCase().match(/[a-z0-9]+/g) || [];
  const skip = new Set(words("a an and about are can daffa did do does for from has have he his in is me my of on project projects show tell that the to use used uses using what where which with work you your"));
  const index = Array.from(form.querySelectorAll("li"), item => ({
    item,
    title: new Set(words(item.querySelector("a").textContent)),
    terms: new Set(words(item.dataset.keywords + " " + item.textContent)),
  }));
  form.hidden = false;
  function clear() {
    index.forEach(({ item }) => { item.hidden = true; });
    status.textContent = "";
  }
  input.addEventListener("input", clear);
  form.addEventListener("submit", event => {
    event.preventDefault();
    clear();
    const query = [...new Set(words(input.value).filter(word => !skip.has(word)))];
    const matches = index.map(({ item, title, terms }) => ({
      item,
      score: query.reduce((sum, word) => sum + (title.has(word) ? 3 : terms.has(word) ? 1 : 0), 0),
    })).filter(match => match.score).sort((a, b) => b.score - a.score).slice(0, 3);
    status.textContent = matches.length ? "Closest project notes" : "No match. Try a tool, a topic or a project name.";
    for (const { item } of matches) {
      item.hidden = false;
      item.parentElement.append(item);
    }
  });
}

const staticJs = `(function () {
  var doc = document.documentElement;
  function safeSet(key, value) { try { localStorage.setItem(key, value); } catch {} }

  // Sync the switch with the state set before paint by the inline head script.
  var themeBtn = document.querySelector('[data-theme-toggle]');
  function syncToggles() {
    if (themeBtn) themeBtn.setAttribute('aria-checked', String(doc.getAttribute('data-theme') === 'dark'));
  }
  syncToggles();

  if (themeBtn) themeBtn.addEventListener('click', function () {
    var next = doc.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    doc.setAttribute('data-theme', next);
    safeSet('theme', next);
    syncToggles();
  });

  // Mobile menu
  var menuBtn = document.querySelector('[data-menu-toggle]');
  var menu = document.getElementById('mobile-journal-menu');
  function setMenu(open) {
    if (!menu || !menuBtn) return;
    menu.hidden = !open;
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    document.body.style.overflow = open ? 'hidden' : '';
  }
  if (menuBtn) menuBtn.addEventListener('click', function () { setMenu(menu.hidden); });
  if (menu) menu.querySelectorAll('[data-menu-link]').forEach(function (link) {
    link.addEventListener('click', function () { setMenu(false); });
  });

  // Reveal on scroll
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var reveals = Array.prototype.slice.call(document.querySelectorAll('.reveal'));
  if (reduce || !('IntersectionObserver' in window)) {
    reveals.forEach(function (el) { el.classList.add('is-visible'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -7% 0px' });
    reveals.forEach(function (el) { io.observe(el); });
  }

  // Tiny parallax on decorative bits only
  if (!reduce) {
    var items = Array.prototype.slice.call(document.querySelectorAll('[data-parallax]'));
    var raf = 0;
    function update() {
      raf = 0;
      var vh = window.innerHeight || 800;
      items.forEach(function (el) {
        var rect = el.getBoundingClientRect();
        if (rect.bottom < -200 || rect.top > vh + 200) return;
        var speed = parseFloat(el.getAttribute('data-parallax') || '0.05');
        var center = rect.top + rect.height / 2 - vh / 2;
        var y = Math.max(-14, Math.min(14, -center * speed));
        el.style.setProperty('--parallax-y', y.toFixed(2) + 'px');
      });
    }
    function schedule() { if (!raf) raf = requestAnimationFrame(update); }
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    update();
  }
})();
`;

/* ──── build ────────────────────────────────────────────────────────── */

async function main() {
  mkdir(DOCS);

  rmrf(path.join(DOCS, "assets"));
  rmrf(path.join(DOCS, "media"));
  rmrf(path.join(DOCS, "images"));
  rmrf(path.join(DOCS, "work"));
  rmrf(path.join(DOCS, "blog"));

  copyRuntimeAssets();
  writeFile("assets/static.css", staticCss);
  writeFile("assets/journal.js", staticJs + `\n(${trackReading})();\n(${bindWalkthroughs})();\n(${bindProjectSearch})();\n`);

  const fontClass = getNextFontClass();
  const projects = readProjects();
  const posts = readPosts();
  const mediumPosts = await fetchMediumPosts();

  writeFile(
    "index.html",
    page({
      title: "Daffa Albari — AI Engineer",
      description:
        "A field notebook from an AI engineer who ships systems people actually use — LLM frameworks, RAG, knowledge graphs, and the boring infrastructure that keeps it all running.",
      body: renderHome(projects, posts, mediumPosts),
      root: "",
      isHome: true,
      fontClass,
    })
  );

  writeFile("work/index.html", renderWorkIndex(projects, fontClass));

  projects.forEach((project, i) => {
    const next = projects[(i + 1) % projects.length];
    writeFile(`work/${project.slug}/index.html`, renderWork(project, projects.length > 1 ? next : null, fontClass));
  });

  posts.forEach((post) => {
    writeFile(`blog/${post.slug}/index.html`, renderPost(post, fontClass));
  });

  writeFile("404.html", render404(fontClass));

  console.log(
    `GitHub Pages static output written to docs/ (${projects.length} work pages + work index, ${posts.length} CMS posts${mediumPosts.length ? `, ${mediumPosts.length} Medium links` : ""}).`
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
