"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Check, Link2, Linkedin, Twitter } from "lucide-react";
import { MediumPost } from "@/lib/medium";

interface BlogPostContentProps {
  post: MediumPost;
  readTime: string;
}

export function BlogPostContent({ post, readTime }: BlogPostContentProps) {
  const [progress, setProgress] = useState(0);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      const total = document.documentElement.scrollHeight - window.innerHeight;
      const p = total > 0 ? (window.scrollY / total) * 100 : 0;
      setProgress(p);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const formatDate = (date: string) =>
    new Date(date).toLocaleDateString("en-GB", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });

  const shareUrl = typeof window !== "undefined" ? window.location.href : "";

  const copyLink = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareUrl);
      } else {
        const t = document.createElement("textarea");
        t.value = shareUrl;
        t.style.position = "fixed";
        t.style.left = "-9999px";
        document.body.appendChild(t);
        t.select();
        document.execCommand("copy");
        document.body.removeChild(t);
      }
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* silent */
    }
  };

  const tweet = () =>
    window.open(
      `https://twitter.com/intent/tweet?text=${encodeURIComponent(
        post.title
      )}&url=${encodeURIComponent(shareUrl)}`,
      "_blank"
    );

  const linkedin = () =>
    window.open(
      `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`,
      "_blank"
    );

  return (
    <>
      <div
        aria-hidden
        className="fixed inset-x-0 top-0 z-50 h-[2px] bg-transparent"
      >
        <div
          className="h-full bg-[var(--color-accent)]"
          style={{
            width: `${progress}%`,
            transition: "width 60ms linear",
          }}
        />
      </div>

      <article className="case-page note-page">
        <div className="page">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="case-back"
          >
            <Link href="/#notes" className="lnk">
              ← back to the notes
            </Link>
          </motion.div>

          <motion.header
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.05, ease: [0.16, 1, 0.3, 1] }}
            className="note-head"
          >
            {post.categories.length > 0 && (
              <p className="eyebrow">
                note · {post.categories.slice(0, 3).join(" · ")}
              </p>
            )}

            <h1 className="note-title">{post.title}</h1>

            <p className="note-meta">
              by {post.author} · {formatDate(post.pubDate)} · {readTime}
            </p>
          </motion.header>

          {post.thumbnail && (
            <motion.figure
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
              className="case-plate note-plate"
            >
              <span className="tape tape--photo" aria-hidden />
              <div className="case-plate__frame note-plate__frame">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={post.thumbnail} alt={post.title} />
              </div>
            </motion.figure>
          )}

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
            className="note-body"
          >
            <div
              className="prose"
              dangerouslySetInnerHTML={{ __html: post.content }}
            />

            <hr className="note-rule" />

            <div className="note-share">
              <p className="eyebrow">share this piece</p>
              <div className="note-share__actions">
                <button onClick={tweet} aria-label="Share on Twitter" className="lnk">
                  <Twitter className="h-3.5 w-3.5" strokeWidth={1.5} />
                  twitter
                </button>
                <button onClick={linkedin} aria-label="Share on LinkedIn" className="lnk">
                  <Linkedin className="h-3.5 w-3.5" strokeWidth={1.5} />
                  linkedin
                </button>
                <button onClick={copyLink} aria-label="Copy link" className="lnk">
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5" strokeWidth={1.5} />
                      copied
                    </>
                  ) : (
                    <>
                      <Link2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                      copy link
                    </>
                  )}
                </button>
              </div>
            </div>

            <p className="chapter-footnote note-origin">
              originally published on Medium.{" "}
              <a
                href={post.link}
                target="_blank"
                rel="noopener noreferrer"
                className="lnk"
              >
                read the original →
              </a>
            </p>

            <div className="note-back">
              <Link href="/#notes" className="hand-link">
                ← back to all notes
              </Link>
            </div>
          </motion.div>
        </div>
      </article>
    </>
  );
}
