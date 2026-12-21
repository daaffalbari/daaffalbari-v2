"use client";

import { useEffect, useState } from "react";
import { Lessons } from "../Notebook";
import Link from "next/link";
import {
  getMediumPosts,
  calculateReadTime,
  MEDIUM_PROFILE_URL,
} from "@/lib/medium";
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
        }))
      );
      setIsLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const posts = mergeAndSortPosts(cmsPosts, mediumPosts).slice(0, 6);

  const formatDate = (dateString: string) =>
    dateString
      ? new Date(dateString).toLocaleDateString("en-GB", {
          day: "numeric",
          month: "long",
          year: "numeric",
        })
      : "";

  return (
    <section id="notes" className="chapter chapter--notes">
      <div className="page">
        <header className="section-head reveal">
          <p className="eyebrow">06 · notes from the desk</p>
          <h2 className="section-title">
            Things I learned <em>the hard way</em>.
            <Underline className="section-title__underline" />
          </h2>
          <p className="standfirst section-head__standfirst">
            Field notes from shipping models, agents, and the messy
            infrastructure underneath — written here, some cross-posted from
            Medium.
          </p>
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
            <a
              href={MEDIUM_PROFILE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="lnk"
            >
              Medium →
            </a>
          </p>
        ) : (
          <ol className="post-list">
            {posts.map((post, index) => (
              <li
                key={`${post.source}-${post.slug}`}
                className="reveal"
                style={{ transitionDelay: `${Math.min(index * 50, 250)}ms` }}
              >
                <Link href={post.href} className="post-row">
                  <span className="post-row__date">{formatDate(post.date)}</span>
                  <span className="post-row__title">{post.title}</span>
                  <span className="post-row__read">
                    {post.readTime}
                    {post.source === "medium" ? " · medium" : ""}
                  </span>
                  <span className="post-row__arrow" aria-hidden>
                    →
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        )}

        <p className="chapter-footnote">
          the full archive lives on{" "}
          <a
            href={MEDIUM_PROFILE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="lnk"
          >
            Medium →
          </a>
        </p>
      </div>
    </section>
  );
}
