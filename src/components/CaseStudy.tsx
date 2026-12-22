import { ProjectDemo, ProjectContact, Signature } from "./Notebook";
import Link from "next/link";
import type { ProjectMeta } from "@/lib/projects";
import type { MarkdocStoryParts } from "@/lib/markdoc";
import { youtubeEmbedUrl } from "@/lib/video";
import { SparkDoodle, StarDoodle, Underline } from "./Doodles";

interface CaseStudyProps {
  meta: ProjectMeta;
  next: { slug: string; title: string } | null;
  story: MarkdocStoryParts; // Markdoc body, optionally split around the film plate
}

const KIND_LABEL: Record<ProjectMeta["kind"], string> = {
  product: "Product",
  research: "Research",
};

export function CaseStudy({ meta, next, story }: CaseStudyProps) {
  const eyebrow = [
    "field note",
    KIND_LABEL[meta.kind],
    meta.year,
    meta.company || null,
  ]
    .filter(Boolean)
    .join(" · ");

  const metaRows = [
    meta.role && { label: "role", value: meta.role },
    meta.timeline && { label: "timeline", value: meta.timeline },
    meta.team && { label: "team", value: meta.team },
    meta.category && { label: "category", value: meta.category },
  ].filter(Boolean) as { label: string; value: string }[];

  const links = [
    meta.links.live && { href: meta.links.live, label: "visit project →" },
    meta.links.paper && { href: meta.links.paper, label: "read the write-up →" },
    meta.links.github && { href: meta.links.github, label: "source →" },
    meta.links.video && { href: meta.links.video, label: "watch demo →" },
  ].filter(Boolean) as { href: string; label: string }[];

  const embedUrl = youtubeEmbedUrl(meta.links.video);
  const filmTitle = meta.links.videoTitle || `${meta.title} — demo`;

  return (
    <article className="case-page">
      <div className="page">
        <div className="case-back reveal">
          <Link href="/#work" className="lnk">
            ← back to the notebook
          </Link>
        </div>

        <header className="case-masthead reveal">
          <p className="eyebrow">{eyebrow}</p>
          <h1 className="case-title">
            {meta.title}
            <Underline className="case-title__underline" />
          </h1>
          {meta.lede && (
            <p className="lede lede--dropcap case-lede">{meta.lede}</p>
          )}
          <StarDoodle className="doodle case-star" data-parallax="0.05" />
        </header>

        <div className="case-story">
          <aside className="case-rail reveal" aria-label="Project details">
            {metaRows.length > 0 && (
              <dl className="case-meta note-card">
                <span className="tape tape--top" aria-hidden />
                {metaRows.map((row) => (
                  <div key={row.label} className="case-meta__row">
                    <dt className="eyebrow">{row.label}</dt>
                    <dd>{row.value}</dd>
                  </div>
                ))}
              </dl>
            )}

            {links.length > 0 && (
              <div className="case-links">
                <p className="eyebrow">links</p>
                <div className="case-links__row">
                  {links.map((link) => (
                    <a
                      key={link.href}
                      href={link.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hand-link"
                    >
                      {link.label}
                    </a>
                  ))}
                </div>
              </div>
            )}
          </aside>

          <div className="case-flow">
            {meta.coverImage && (
              <figure className="case-plate reveal">
                <span className="tape tape--photo" aria-hidden />
                <div className="case-plate__frame">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={meta.coverImage}
                    alt={meta.coverAlt || meta.title}
                  />
                </div>
                {meta.coverCaption && (
                  <figcaption>{meta.coverCaption}</figcaption>
                )}
              </figure>
            )}

            <ProjectDemo slug={meta.slug}/>
            <div className="case-body reveal">
              <div className="prose case-prose">{story.before}</div>
            </div>

            {embedUrl && (
              <figure className="case-film reveal">
                <span className="tape tape--photo" aria-hidden />
                <div className="case-film__frame">
                  <iframe
                    src={embedUrl}
                    title={filmTitle}
                    loading="lazy"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    referrerPolicy="strict-origin-when-cross-origin"
                    allowFullScreen
                  />
                </div>
                <figcaption>film · {filmTitle}</figcaption>
              </figure>
            )}

            {story.after && (
              <div className="case-body reveal">
                <div
                  className="prose case-prose"
                  style={
                    story.afterChapterStart > 0
                      ? { counterReset: `chapter ${story.afterChapterStart}` }
                      : undefined
                  }
                >
                  {story.after}
                </div>
              </div>
            )}

            {meta.metrics.length > 0 && (
              <section aria-label="Key results" className="case-metrics reveal">
                <p className="eyebrow">what changed</p>
                <div className="case-metrics__grid">
                  {meta.metrics.map((m, i) => (
                    <div key={`${m.figure}-${i}`} className="case-metric">
                      <div
                        className={
                          m.accent
                            ? "case-metric__figure case-metric__figure--accent"
                            : "case-metric__figure"
                        }
                      >
                        {m.figure}
                      </div>
                      {m.label && (
                        <div className="case-metric__label">{m.label}</div>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            )}

            {meta.achievements.length > 0 && (
              <section className="case-recognition reveal">
                <h2 className="eyebrow">recognition</h2>
                <ul className="margin-list">
                  {meta.achievements.map((a) => (
                    <li key={a}>{a}</li>
                  ))}
                </ul>
                <SparkDoodle className="doodle case-recognition__spark" />
              </section>
            )}

            <ProjectContact title={meta.title}/>
            <Signature />
            {next && (
              <Link href={`/work/${next.slug}`} className="case-next reveal">
                <span className="eyebrow">next field note →</span>
                <span className="case-next__title">{next.title}</span>
              </Link>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
