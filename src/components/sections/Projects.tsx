"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import type { ProjectMeta } from "@/lib/projects";
import { getProjectStartingPoints, groupProjectsByTopic } from "@/lib/project-topics.mjs";
import { mapProjects } from "@/lib/universe.mjs";
import { FeaturedWork } from "../Notebook";

const Universe = dynamic(() => import("../lab/Universe").then((module) => module.Universe), {
  loading: () => <p role="status">Drawing the map…</p>,
});

export function Projects({ projects }: { projects: ProjectMeta[] }) {
  const [loaded, setLoaded] = useState(false);
  // Keep the map mounted after the first visit so a filter survives switching views.
  useEffect(() => {
    const map = document.querySelector<HTMLInputElement>('input[aria-controls="project-view-panel-1"]');
    const activate = () => {
      if (map?.checked) setLoaded(true);
    };
    activate();
    map?.addEventListener("change", activate);
    return () => map?.removeEventListener("change", activate);
  }, []);
  return (
    <FeaturedWork
      featured={getProjectStartingPoints(projects)}
      count={projects.length}
      groups={groupProjectsByTopic(projects)}
      mapSlot={loaded ? <Universe embedded stars={mapProjects(projects)} /> : null}
    />
  );
}
