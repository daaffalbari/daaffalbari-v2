import type { Metadata } from "next";
import Link from "next/link";
import { getAllProjects } from "@/lib/projects";
import { groupProjectsByTopic } from "@/lib/project-topics.mjs";
import { ProjectNote } from "@/components/ProjectNote";
import { Underline } from "@/components/Doodles";

export const metadata: Metadata = {
  title: "All work — Daffa Albari",
  description:
    "Selected field notes from Daffa Albari: LLM platforms, knowledge graphs, agents, and ML products — grouped by topic.",
};

export default async function WorkIndexPage() {
  const projects = await getAllProjects();
  const groups = groupProjectsByTopic(projects);

  return (
    <main className="work-index">
      <div className="page">
        <div className="case-back reveal">
          <Link href="/#work" className="lnk">
            ← back to the notebook
          </Link>
        </div>

        <header className="work-index__head reveal">
          <p className="eyebrow">all field notes · {projects.length} projects</p>
          <h1 className="work-index__title">
            Explore work <em>by topic</em>.
            <Underline className="work-index__underline" />
          </h1>
          <Link className="hand-link universe-link" href="/universe">explore the interactive map ↗</Link>
        </header>

        <nav id="work-pt-indonesia-indicator" aria-label="Project topics" className="work-topics">
          <ul>
            {groups.map(({ id, label, featured, compact }) => (
              <li key={id}>
                <a href={`#${id}`}>
                  {label}
                  <span>{featured.length + compact.length} projects</span>
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="work-groups">
          {groups.map(({ id, label, note, featured, compact }) => {
            return (
              <section
                key={id}
                className="work-group reveal"
                id={id}
                aria-labelledby={`${id}-title`}
              >
                <header className="work-group__head">
                  <h2 id={`${id}-title`} className="work-group__title">
                    {label}
                  </h2>
                  {note && <p className="work-group__note">{note}</p>}
                </header>

                {featured.length > 0 && (
                  <div className="projects-stack">
                    {featured.map((project, index) => (
                      <ProjectNote
                        key={project.slug}
                        project={project}
                        index={index}
                        headingLevel="h3"
                      />
                    ))}
                  </div>
                )}

                {compact.length > 0 && (
                  <div className="work-compact">
                    <ul className="work-compact__list">
                      {compact.map((project) => (
                        <li key={project.slug}>
                          <Link
                            href={`/work/${project.slug}`}
                            className="work-compact__row"
                          >
                            <span className="work-compact__title">
                              {project.title}
                            </span>
                            <span className="work-compact__desc">
                              {project.description}
                            </span>
                            <span className="work-compact__meta">
                              {[project.company, project.year].filter(Boolean).join(" · ")}
                              <span aria-hidden>→</span>
                            </span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </section>
            );
          })}
        </div>

        <p className="chapter-footnote reveal">
          more experiments and half-finished ideas live on{" "}
          <a
            href="https://github.com/daaffalbari"
            target="_blank"
            rel="noopener noreferrer"
            className="lnk"
          >
            GitHub →
          </a>
        </p>
      </div>
    </main>
  );
}
