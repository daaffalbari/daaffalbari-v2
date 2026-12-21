import Link from "next/link";
import type { ProjectMeta } from "@/lib/projects";
import { SparkDoodle, StarDoodle } from "./Doodles";

const KIND_LABEL: Record<ProjectMeta["kind"], string> = {
  product: "product",
  research: "research",
};

interface ProjectNoteProps {
  project: ProjectMeta;
  index: number;
  headingLevel?: "h2" | "h3";
}

export function ProjectNote({
  project,
  index,
  headingLevel = "h3",
}: ProjectNoteProps) {
  const Heading = headingLevel;

  return (
    <article
      className={`project-note note-card reveal project-note--${index % 4}`}
      style={{ transitionDelay: `${Math.min(index * 60, 240)}ms` }}
    >
      <span className="tape tape--top" aria-hidden />

      <div className="project-note__top">
        <p className="project-note__meta">
          <span>{KIND_LABEL[project.kind]}</span>
          <span aria-hidden>·</span>
          <span>{project.year}</span>
          {project.company && (
            <>
              <span aria-hidden>·</span>
              <span>{project.company}</span>
            </>
          )}
        </p>
        <span className="project-note__category">{project.category}</span>
      </div>

      <div className="project-note__main">
        <div className="project-note__copy">
          <Heading className="project-note__title">
            <Link href={`/work/${project.slug}`}>{project.title}</Link>
          </Heading>
          <p className="project-note__lede">{project.lede}</p>
          <p className="project-note__desc">{project.description}</p>
        </div>

        {project.metrics.length > 0 && (
          <dl className="project-note__metrics">
            {project.metrics.map((metric, i) => (
              <div key={`${metric.figure}-${i}`}>
                <dt
                  className={
                    metric.accent
                      ? "project-note__figure project-note__figure--accent"
                      : "project-note__figure"
                  }
                >
                  {metric.figure}
                </dt>
                <dd>{metric.label}</dd>
              </div>
            ))}
          </dl>
        )}
      </div>

      <div className="project-note__footer">
        <Link
          href={`/work/${project.slug}`}
          className="hand-link project-note__link"
        >
          read the field note <span aria-hidden>→</span>
        </Link>
      </div>

      <StarDoodle className="doodle-pop project-note__star" />
      {index === 1 && (
        <SparkDoodle
          className="doodle project-note__spark"
          data-parallax="0.04"
        />
      )}
    </article>
  );
}
