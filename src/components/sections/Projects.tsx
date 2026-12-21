import Link from "next/link";
import type { ProjectMeta } from "@/lib/projects";
import { getProjectStartingPoints } from "@/lib/project-topics.mjs";
import { Underline } from "@/components/Doodles";
import { ProjectNote } from "@/components/ProjectNote";

export function Projects({ projects }: { projects: ProjectMeta[] }) {
  const featured = getProjectStartingPoints(projects);

  return (
    <section id="work" className="chapter chapter--work">
      <div className="page">
        <header className="section-head reveal">
          <p className="eyebrow">03 · selected field notes</p>
          <h2 className="section-title">
            Projects, with the <em>messy parts</em> left in.
            <Underline className="section-title__underline" />
          </h2>
          <p className="standfirst section-head__standfirst">
            Three case studies across agent systems, social media research, and applied ML.
          </p>
        </header>

        <div className="projects-stack">
          {featured.map((project, index) => (
            <ProjectNote key={project.slug} project={project} index={index} />
          ))}
        </div>

        <div className="projects-foot reveal">
          <Link href="/work" className="hand-link project-note__link">
            browse all {projects.length} projects by topic <span aria-hidden>→</span>
          </Link>
          <p className="chapter-footnote">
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
      </div>
    </section>
  );
}
