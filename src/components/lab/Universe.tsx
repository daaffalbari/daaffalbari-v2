"use client";

import { useRef, useState, type PointerEvent } from "react";
import { mapProjects, sharedLinks, tracePath } from "@/lib/universe.mjs";

type Star = ReturnType<typeof mapProjects>[number];
type Position = { x: number; y: number };
type Node = Star & Position;
const facets = ["Topics", "Tools", "Teams", "Problems", "Work type"] as const;
type Facet = (typeof facets)[number];
function values(star: Star, facet: Facet): string[] {
  switch (facet) {
    case "Topics":
      return [star.topic];
    case "Tools":
      return star.tools;
    case "Teams":
      return [star.company];
    case "Problems":
      return star.problems;
    case "Work type":
      return [star.kind];
  }
}

// Keep the same coordinates when filtering so landmarks don't jump around.
function layout(stars: Star[]) {
  const hubs = [...new Set(stars.map((s) => s.hub))]
    .flatMap((hub) => {
      const group = stars.filter((s) => s.hub === hub);
      return Array.from({ length: Math.ceil(group.length / 7) }, (_, i) => ({
        hub,
        group: group.slice(7 * i, 7 * i + 7),
      }));
    })
    .map(({ hub, group }, i) => {
      const x = 220 + 440 * (i % 2);
      const y = 147 + 302 * Math.floor(i / 2);
      const nodes = group.map((s, j) => {
        const angle =
          (2 * Math.PI * j) / group.length - Math.PI / 2 + (group.length === 4 ? Math.PI / 4 : 0);
        return {
          ...s,
          x: Math.round(x + 147 * Math.cos(angle)),
          y: Math.round(y + 105 * Math.sin(angle)),
        };
      });
      return { hub, x, y, nodes };
    });
  return {
    hubs,
    nodes: hubs.flatMap((h) => h.nodes),
    height: Math.max(1, Math.ceil(hubs.length / 2)) * 302,
  };
}

function Sky({ height }: { height: number }) {
  return (
    <g aria-hidden="true">
      <defs>
        <pattern id="atlas-grid" width="44" height="44" patternUnits="userSpaceOnUse">
          <path d="M44 0H0V44" stroke="#93aaff" strokeWidth=".65" opacity=".16" fill="none" />
          <path d="M0 3V0H3" stroke="#b4bfff" opacity=".34" />
        </pattern>
        <pattern id="stardust" width="307" height="253" patternUnits="userSpaceOnUse">
          {Array.from({ length: 76 }, (_, i) => (
            <circle
              key={i}
              cx={(i * i * 29 + 13) % 307}
              cy={(i * 37 + 11) % 253}
              r={i % 6 === 0 ? 1.2 : 0.75}
              opacity={((i % 7) + 2) / 12}
              fill="#d8e1ff"
            />
          ))}
          <path d="M145 170l2 6 6 2-6 1-2 7-1-7-6-1 6-2z" fill="white" />
        </pattern>
      </defs>
      <rect width="880" height={height} fill="url(#atlas-grid)" />
      <rect width="880" height={height} fill="url(#stardust)" />
      <g fill="none" stroke="#8194e8" strokeWidth=".8" opacity=".35">
        <circle cx="440" cy="302" r="250" strokeDasharray="1 8" />
        <circle cx="440" cy="302" r="245" />
        <ellipse cx="440" cy="302" rx="520" ry="170" transform="rotate(-32 440 302)" />
        <path d="M440 0V604M0 302H880" strokeDasharray="8 6" />
      </g>
    </g>
  );
}

function routeLine(a: Position, b: Position) {
  const bend = Math.min(90, Math.abs(b.x - a.x) * 0.28);
  return `M${a.x} ${a.y} Q${(a.x + b.x) / 2 + (b.y - a.y) * 0.14} ${(a.y + b.y) / 2 - bend} ${b.x} ${b.y}`;
}

type Filter = { facet: Facet; value: string };
export function Universe({
  stars,
  staticSite = false,
  embedded = false,
}: {
  stars: Star[];
  staticSite?: boolean;
  embedded?: boolean;
}) {
  const Container = embedded ? "div" : "main";
  const { hubs, nodes, height } = layout(stars);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter | null>(null);
  const [selected, setSelected] = useState("");
  const [target, setTarget] = useState("");
  const [tracing, setTracing] = useState(false);
  const guide = useRef<HTMLElement>(null);
  const [zoom, setZoom] = useState(1);
  const [hover, setHover] = useState("");
  const viewport = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; y: number; left: number; top: number; moved: boolean } | null>(null);
  const origin = nodes.find((n) => n.slug === selected);
  const destination = nodes.find((n) => n.slug === target);
  const path = origin && destination ? tracePath(nodes, origin, destination) : [];
  const search = query.trim().toLowerCase();
  const results = nodes.filter(
    (n) =>
      (!filter || values(n, filter.facet).includes(filter.value)) &&
      (!search ||
        [n.title, n.name, n.company, n.year, n.topic, n.kind, ...n.problems, ...n.tools].some((v) =>
          v.toLowerCase().includes(search),
        )),
  );
  const focus = tracing ? origin : (nodes.find((n) => n.slug === hover) ?? origin);
  const connections = focus
    ? nodes.filter((n) => n !== focus && results.includes(n) && sharedLinks(focus, n).length)
    : [];
  const prefix = staticSite ? (embedded ? "" : "../") : "/";
  const end = staticSite ? "/index.html" : "";
  function changeZoom(scale: number, center?: Position) {
    const el = viewport.current;
    if (!el) return;
    const fx = center ? center.x / 880 : (el.scrollLeft + el.clientWidth / 2) / el.scrollWidth;
    const fy = center ? center.y / height : (el.scrollTop + el.clientHeight / 2) / el.scrollHeight;
    setZoom(Math.min(3, Math.max(1, scale)));
    requestAnimationFrame(() => {
      el.scrollLeft = fx * el.scrollWidth - el.clientWidth / 2;
      el.scrollTop = fy * el.scrollHeight - el.clientHeight / 2;
    });
  }
  function revealGuide() {
    requestAnimationFrame(() => {
      const sidebar = guide.current;
      if (!sidebar) return;
      sidebar.scrollTop = 0;
      if (sidebar.getBoundingClientRect().top > innerHeight - 270) {
        viewport.current?.parentElement?.scrollIntoView({ block: "start" });
      }
    });
  }
  function clearFocus() {
    if (guide.current) guide.current.scrollTop = 0;
    setTracing(false);
    setSelected("");
    setTarget("");
    setHover("");
  }
  function show(facet?: Facet, value?: string) {
    setFilter(facet && value ? { facet, value } : null);
    clearFocus();
    setQuery("");
    changeZoom(1);
  }
  function connect(slug: string) {
    setTarget(slug);
    setTracing(false);
    setHover("");
    changeZoom(1);
    revealGuide();
  }
  function pick(n: Node) {
    if (tracing && selected !== n.slug) {
      connect(n.slug);
      return;
    }
    setTracing(false);
    revealGuide();
    if (!results.includes(n)) {
      setQuery("");
      setFilter(null);
    }
    setSelected(n.slug);
    setTarget("");
    setHover("");
    if (zoom > 1) changeZoom(zoom, n);
  }
  function beginDrag(e: PointerEvent<HTMLDivElement>) {
    if (e.pointerType !== "mouse" || e.button !== 0 || zoom === 1) return;
    const el = e.currentTarget;
    drag.current = { x: e.clientX, y: e.clientY, left: el.scrollLeft, top: el.scrollTop, moved: false };
  }
  function move(e: PointerEvent<HTMLDivElement>) {
    const d = drag.current;
    if (!d || !e.buttons) return;
    const dx = e.clientX - d.x,
      dy = e.clientY - d.y;
    if (!d.moved && Math.abs(dx) + Math.abs(dy) < 6) return;
    d.moved = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    e.currentTarget.scrollLeft = d.left - dx;
    e.currentTarget.scrollTop = d.top - dy;
  }
  return (
    <Container className="experience universe">
      {!embedded && (
        <>
          <div className="lab-top">
            <a href={staticSite ? "../index.html#work" : "/#work"}>← notebook</a>
            <a href={prefix + "break-my-ai" + end}>play Break My AI ↗</a>
          </div>
          <header className="experience-head">
            <div>
              <h1>
                Engineering <em>Universe.</em>
              </h1>
              <p>Pick a star to open a project. Trace a path between any two.</p>
            </div>
            <a className="hand-link" href={prefix + "work" + end}>
              browse by topic →
            </a>
          </header>
        </>
      )}
      <div className="atlas-bar">
        <input
          type="search"
          aria-label="Search projects, tools and teams"
          placeholder="Search projects, tools, teams…"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            clearFocus();
            changeZoom(1);
          }}
        />
        <select
          aria-label="Filter connections"
          value={filter ? JSON.stringify(filter) : ""}
          onChange={(e) => {
            const next: Filter | null = e.target.value ? JSON.parse(e.target.value) : null;
            show(next?.facet, next?.value);
          }}
        >
          <option value="">All connections</option>
          {facets.map((f) => (
            <optgroup key={f} label={f}>
              {[...new Set(nodes.flatMap((n) => values(n, f)))]
                .filter(Boolean)
                .sort()
                .map((v) => (
                  <option key={v} value={JSON.stringify({ facet: f, value: v })}>
                    {v}
                  </option>
                ))}
            </optgroup>
          ))}
        </select>
        {["RAG", "Python", "Android"].map((tool) => (
          <button
            key={tool}
            aria-pressed={filter?.value === tool}
            onClick={() => (filter?.value === tool ? show() : show("Tools", tool))}
          >
            {tool}
          </button>
        ))}
        <button onClick={() => show()}>Reset ↺</button>
      </div>
      <div
        className="atlas"
        onKeyDown={(event) => {
          if (event.key === "Escape") {
            setTracing(false);
            setTarget("");
          }
        }}
      >
        <section className="sky" aria-label="Interactive project map">
          <div
            className="sky-viewport"
            ref={viewport}
            data-zoomed={zoom > 1}
            onPointerDown={beginDrag}
            onPointerMove={move}
            onPointerUp={() => {
              drag.current = null;
            }}
            onPointerCancel={() => {
              drag.current = null;
            }}
          >
            <svg
              viewBox={`0 0 880 ${height}`}
              width={zoom * 100 + "%"}
              className="star-chart"
              style={{ width: zoom * 100 + "%", maxWidth: "none" }}
              aria-label="Project constellations"
            >
              <Sky height={height} />
              {hubs.map(({ hub, x, y, nodes: group }) => {
                const active = group.some((n) => results.includes(n));
                return (
                  <g key={hub + y + x} transform={`translate(${x} ${y})`}>
                    <ellipse
                      rx="147"
                      ry="105"
                      fill="none"
                      stroke="#93a5ef"
                      strokeDasharray="2 6"
                      opacity=".55"
                    />
                    {group.map((n) => (
                      <path
                        key={n.slug}
                        d={`M0 0L${n.x - x} ${n.y - y}`}
                        stroke="#93a5ef"
                        opacity={results.includes(n) ? 0.55 : 0.13}
                      />
                    ))}
                    <g
                      className="hub"
                      role="button"
                      tabIndex={0}
                      aria-label={`Filter by ${group[0].topic}`}
                      opacity={active ? 1 : 0.42}
                      onClick={() => show("Topics", group[0].topic)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          show("Topics", group[0].topic);
                        }
                      }}
                    >
                      <circle
                        r="39"
                        fill="#0d1431"
                        stroke="#abbaff"
                        strokeDasharray="1 5"
                        strokeWidth="3"
                      />
                      <circle r="30" fill="#2035ff" stroke="white" strokeWidth="1.7" />
                      <ellipse
                        rx="48"
                        ry="12"
                        transform="rotate(-20)"
                        stroke="white"
                        strokeWidth="1.6"
                        fill="none"
                      />
                      <path d="M-21-12Q-8-28 11-22" stroke="white" strokeWidth="2.2" fill="none" />
                      <text y="59">{hub}</text>
                    </g>
                  </g>
                );
              })}
              <g fill="none" stroke="#b7cbff" pointerEvents="none">
                {path.length
                  ? path
                      .slice(1)
                      .map((n, i) => <path className="flight" key={n.slug} d={routeLine(path[i], n)} />)
                  : focus
                    ? connections.map((n) => (
                        <path key={n.slug} d={routeLine(focus, n)} opacity=".65" strokeWidth="1.4" />
                      ))
                    : (filter || search) && results.length > 1 && results.length < 10
                      ? results
                          .slice(1)
                          .map((n, i) => (
                            <path key={n.slug} className="flight" d={routeLine(results[i], n)} />
                          ))
                      : null}
              </g>
              {nodes.map((n) => {
                const hot = path.length ? path.includes(n) : n === focus || n === origin;
                const lit =
                  tracing ||
                  hot ||
                  (!path.length && results.includes(n) && (!focus || connections.includes(n)));
                return (
                  <g
                    key={n.slug}
                    transform={`translate(${n.x} ${n.y})`}
                    role="button"
                    tabIndex={0}
                    aria-label={n.title}
                    aria-pressed={origin === n}
                    className={`star ${hot ? "hot" : lit ? "" : "dim"}`}
                    onClick={() => pick(n)}
                    onMouseEnter={() => setHover(n.slug)}
                    onMouseLeave={() => setHover("")}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        pick(n);
                      }
                    }}
                  >
                    <circle r="25" fill="transparent" />
                    <circle r={hot ? 16 : 11} className="star-halo" fill="#131d4f" stroke="#a7b8ff" />
                    <path d="M0-14Q1-1 14 0Q1 1 0 14Q-1 1-14 0Q-1-1 0-14" fill="white" />
                    <text y="29">{n.name}</text>
                  </g>
                );
              })}
            </svg>
          </div>
          <div className="sky-foot">
            <span aria-live="polite">
              {tracing
                ? "Pick a second star"
                : path.length
                  ? `${path.length - 1} connection${path.length === 2 ? "" : "s"}`
                  : hover
                    ? nodes.find((n) => n.slug === hover)?.name
                    : origin
                      ? origin.name
                      : `${results.length} / ${nodes.length} projects`}
            </span>
            <div>
              <button aria-label="Zoom out" disabled={zoom === 1} onClick={() => changeZoom(zoom - 0.5)}>
                −
              </button>
              <button aria-label="Fit map" onClick={() => changeZoom(1)}>
                {zoom * 100}%
              </button>
              <button
                aria-label="Zoom in"
                disabled={zoom === 3}
                onClick={() => changeZoom(zoom + 0.5, origin)}
              >
                +
              </button>
            </div>
          </div>
        </section>
        <aside ref={guide} className="star-guide" aria-label="Map details">
          {origin ? (
            <>
              <button className="atlas-back" onClick={clearFocus}>
                ← {results.length} projects
              </button>
              <h2>{origin.title}</h2>
              <p className="details-meta">
                {origin.company} · {origin.year}
              </p>
              <a className="lnk" href={prefix + "work/" + origin.slug + end}>
                read the field note ↗
              </a>
              <button
                className="map-pick"
                aria-pressed={tracing}
                onClick={() => {
                  setTracing(!tracing);
                  setTarget("");
                  changeZoom(1);
                  if (!tracing) viewport.current?.parentElement?.scrollIntoView({ block: "nearest" });
                }}
              >
                {tracing ? "cancel selection ×" : "pick a second star ↗"}
              </button>
              <label className="route-to">
                Trace a path to
                <select value={target} onChange={(e) => connect(e.target.value)}>
                  <option value="">Choose another project</option>
                  {nodes
                    .filter((n) => n !== origin)
                    .map((n) => (
                      <option key={n.slug} value={n.slug}>
                        {n.title}
                      </option>
                    ))}
                </select>
              </label>
              {destination ? (
                <div aria-live="polite">
                  {path.length ? (
                    <ol className="project-path">
                      {path.map((n, i) => (
                        <li key={n.slug}>
                          {i > 0 && <span>↓ {sharedLinks(path[i - 1], n)[0]}</span>}
                          <button onClick={() => pick(n)}>{n.title}</button>
                        </li>
                      ))}
                    </ol>
                  ) : (
                    <p>No shared path in the current notes.</p>
                  )}
                </div>
              ) : (
                <>
                  <p>{origin.description}</p>
                  {facets.slice(0, 4).map((f) => (
                    <div className="star-tags" key={f}>
                      <h3>{f}</h3>
                      {values(origin, f).map((v) => (
                        <button key={v} onClick={() => show(f, v)}>
                          {v}
                        </button>
                      ))}
                    </div>
                  ))}
                </>
              )}
            </>
          ) : (
            <>
              <h2>{filter?.value ?? (query ? "Search results" : "Project index")}</h2>
              {results.length ? (
                <ul>
                  {results.map((n) => (
                    <li key={n.slug}>
                      <button
                        onClick={() => pick(n)}
                        onMouseEnter={() => setHover(n.slug)}
                        onMouseLeave={() => setHover("")}
                        onFocus={() => setHover(n.slug)}
                        onBlur={() => setHover("")}
                      >
                        {n.title}
                        <span>↗</span>
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                <p>
                  No projects match.{" "}
                  <button className="lnk" onClick={() => show()}>
                    Show all projects
                  </button>
                </p>
              )}
            </>
          )}
        </aside>
      </div>
      <p className="lab-fine">
        Planets group projects by topic. Select a project to see shared tools, teams and problems. Zoom
        in and drag to pan.
      </p>
    </Container>
  );
}
