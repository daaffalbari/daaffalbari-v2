"use client";

import { useEffect } from "react";
import { bindVisitors } from "@/lib/visitor.mjs";
import { Chatbot } from "./Chatbot";
import { usePathname } from "next/navigation";
import { bindWalkthroughs, trackReading } from "@/lib/notebook-motion.mjs";

/**
 * Page-wide journal behaviour, kept tiny and vanilla:
 *  1. reveal-on-scroll for `.reveal` elements (including async-loaded ones)
 *  2. very small scroll parallax on `[data-parallax]` decorative bits only
 * Both are skipped entirely under prefers-reduced-motion.
 */
export function JournalRuntime() {
  const pathname = usePathname();
  useEffect(() => bindVisitors("/api/metrics"), [pathname]);
  useEffect(trackReading, [pathname]);
  useEffect(bindWalkthroughs, [pathname]);

  // Reveal on scroll — opacity + 14px slide, once.
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const els = Array.from(document.querySelectorAll<HTMLElement>(".reveal"));

    if (reduce || !("IntersectionObserver" in window)) {
      els.forEach((el) => el.classList.add("is-visible"));
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: "0px 0px -7% 0px" },
    );

    const track = (el: Element) => {
      if (el instanceof HTMLElement && el.classList.contains("reveal")) {
        if (!el.classList.contains("is-visible")) io.observe(el);
      }
    };

    els.forEach(track);

    // Blog posts arrive after a client fetch — pick up newly mounted reveals.
    const mo = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        mutation.addedNodes.forEach((node) => {
          if (!(node instanceof HTMLElement)) return;
          track(node);
          node.querySelectorAll?.(".reveal").forEach(track);
        });
      });
    });
    mo.observe(document.body, { childList: true, subtree: true });

    return () => {
      io.disconnect();
      mo.disconnect();
    };
  }, [pathname]);

  // Subtle scroll parallax — decorative doodles and tape strips only.
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;

    const items = Array.from(document.querySelectorAll<HTMLElement>("[data-parallax]"));
    if (items.length === 0) return;

    let raf = 0;
    const update = () => {
      raf = 0;
      const vh = window.innerHeight || 800;
      items.forEach((el) => {
        const rect = el.getBoundingClientRect();
        // Skip work when well off-screen.
        if (rect.bottom < -200 || rect.top > vh + 200) return;
        const speed = parseFloat(el.dataset.parallax || "0.05");
        const center = rect.top + rect.height / 2 - vh / 2;
        const y = Math.max(-14, Math.min(14, -center * speed));
        el.style.setProperty("--parallax-y", `${y.toFixed(2)}px`);
      });
    };

    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);

    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [pathname]);

  return pathname === "/" || pathname.startsWith("/work") || pathname.startsWith("/blog/") ? (
    <Chatbot key={pathname} />
  ) : null;
}
