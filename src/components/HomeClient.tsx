"use client";

import { useEffect, useState } from "react";
import { Playground } from "./Notebook";
import { CommandPalette } from "@/components/CommandPalette";
import {
  Hero,
  About,
  JournalTimeline,
  Projects,
  Achievements,
  Blog,
  Contact,
} from "@/components/sections";
import type { ProjectMeta } from "@/lib/projects";
import type { PostListItem } from "@/lib/blog";

export function HomeClient({
  projects,
  cmsPosts,
}: {
  projects: ProjectMeta[];
  cmsPosts: PostListItem[];
}) {
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);

  useEffect(() => {
    const openPalette = () => setIsCommandPaletteOpen(true);
    window.addEventListener("open-command-palette", openPalette);
    return () => window.removeEventListener("open-command-palette", openPalette);
  }, []);

  return (
    <>
      <CommandPalette isOpen={isCommandPaletteOpen} onClose={() => setIsCommandPaletteOpen(false)} />

      <main>
        <Hero />
        <Projects projects={projects} />
        <Playground />
        <About />
        <JournalTimeline projects={projects} />
        <Achievements />
        <Blog cmsPosts={cmsPosts} />
        <Contact />
      </main>
    </>
  );
}
