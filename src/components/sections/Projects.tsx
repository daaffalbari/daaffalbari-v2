import type { ProjectMeta } from "@/lib/projects";
import { getProjectStartingPoints } from "@/lib/project-topics.mjs";
import { FeaturedWork } from "../Notebook";

export function Projects({ projects }: { projects: ProjectMeta[] }) {
  const featured = getProjectStartingPoints(projects);

  return <FeaturedWork featured={featured} count={projects.length} />;
}
