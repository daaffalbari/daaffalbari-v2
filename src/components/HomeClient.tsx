"use client";

import { useEffect, useState } from "react";
import { CommandPalette } from "@/components/CommandPalette";
import { Chatbot } from "@/components/Chatbot";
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
  const [isChatOpen, setIsChatOpen] = useState(false);

  useEffect(() => {
    const openPalette = () => setIsCommandPaletteOpen(true);
    window.addEventListener("open-command-palette", openPalette);
    return () => window.removeEventListener("open-command-palette", openPalette);
  }, []);

  return (
    <>
      <CommandPalette
        isOpen={isCommandPaletteOpen}
        onClose={() => setIsCommandPaletteOpen(false)}
      />

      <main>
        <Hero onOpenChat={() => setIsChatOpen(true)} />
        <About />
        <JournalTimeline projects={projects} />
        <Projects projects={projects} />
        <Achievements />
        <Blog cmsPosts={cmsPosts} />
        <Contact />
      </main>

      <Chatbot externalOpen={isChatOpen} onExternalOpenChange={setIsChatOpen} />
    </>
  );
}
