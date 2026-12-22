"use client";

import { useEffect, useState } from "react";
import { Lessons } from "../Notebook";
import { ReadingList } from "../JournalPages";
import { getMediumPosts, calculateReadTime, MEDIUM_PROFILE_URL } from "@/lib/medium";
import { mergeAndSortPosts, type PostListItem } from "@/lib/blog";
import { Underline, SpiralDoodle } from "@/components/Doodles";

export function Blog({ cmsPosts }: { cmsPosts: PostListItem[] }) {
  const [mediumPosts, setMediumPosts] = useState<PostListItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const medium = await getMediumPosts(6);
      if (cancelled) return;
      setMediumPosts(
        medium.map((p) => ({
          slug: p.slug,
          title: p.title,
          date: p.pubDate,
          readTime: calculateReadTime(p.content),
          source: "medium" as const,
          href: `/blog/${p.slug}`,
        })),
      );
      setIsLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const posts = mergeAndSortPosts(cmsPosts, mediumPosts);

  return (
    <section id="notes" className="chapter chapter--notes">
      <div className="page">
        <header className="section-head reveal">
          <p className="eyebrow">06 · notes from the desk</p>
          <h2 className="section-title">
            Things I learned <em>the hard way</em>.
            <Underline className="section-title__underline" />
          </h2>
        </header>

        <Lessons />
        <SpiralDoodle className="doodle notes__doodle" data-parallax="0.04" />

        {isLoading && posts.length === 0 ? (
          <ul className="post-list">
            {Array.from({ length: 3 }).map((_, i) => (
              <li key={i} className="post-row post-row--loading">
                <span className="post-row__date">—</span>
                <span className="post-row__skeleton" />
                <span className="post-row__read">…</span>
              </li>
            ))}
          </ul>
        ) : posts.length === 0 ? (
          <p className="chapter-footnote">
            Nothing here yet. Read everything on{" "}
            <a href={MEDIUM_PROFILE_URL} target="_blank" rel="noopener noreferrer" className="lnk">
              Medium →
            </a>
          </p>
        ) : (
          <ReadingList posts={posts} />
        )}

        <p className="chapter-footnote">
          the full archive lives on{" "}
          <a href={MEDIUM_PROFILE_URL} target="_blank" rel="noopener noreferrer" className="lnk">
            Medium →
          </a>
        </p>
      </div>
    </section>
  );
}
