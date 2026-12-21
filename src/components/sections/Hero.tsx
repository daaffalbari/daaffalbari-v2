"use client";

import { ProfileAvatar } from "@/components/ProfileAvatar";
import { socialLinks } from "@/lib/data";
import {
  ArrowDoodle,
  CoffeeDoodle,
  SparkDoodle,
  SpiralDoodle,
  StarDoodle,
  Underline,
} from "@/components/Doodles";

interface HeroProps {
  onOpenChat?: () => void;
}

export function Hero({ onOpenChat }: HeroProps) {
  return (
    <section id="top" className="cover">
      <div className="page cover__grid">
        <div className="cover__copy">
          <p className="eyebrow reveal">
            field notebook · vol. 02 · Bandung, Indonesia
          </p>

          <h1 className="cover__title reveal" style={{ transitionDelay: "70ms" }}>
            <span className="cover__hello">Hi, I&apos;m Daffa.</span>
            <span className="cover__line">
              I make AI feel less like{" "}
              <span className="marker">magic</span>,
            </span>
            <span className="cover__line">
              more like a{" "}
              <span className="marker marker--blue">helpful friend</span>.
            </span>
            <Underline className="cover__underline" />
          </h1>

          <p className="cover__lede reveal" style={{ transitionDelay: "140ms" }}>
            AI engineer &amp; LLM specialist. I build the frameworks, RAG
            pipelines, and quiet infrastructure teams actually rely on —
            currently with <strong>PT. Indonesia Indicator</strong>.
          </p>

          <div
            className="cover__actions reveal"
            style={{ transitionDelay: "210ms" }}
          >
            <a href="#story" className="hand-link cover__main-link">
              read the story
              <span aria-hidden>↓</span>
            </a>
            <a href="#contact" className="journal-btn">
              say hi <span aria-hidden>→</span>
            </a>
            {onOpenChat && (
              <button
                type="button"
                onClick={onOpenChat}
                className="hand-link cover__chat"
              >
                ask my agent <span aria-hidden>→</span>
              </button>
            )}
          </div>

          <div
            className="cover__meta reveal"
            style={{ transitionDelay: "280ms" }}
          >
            <span>find me:</span>
            {socialLinks.map((link, i) => (
              <span key={link.name} className="cover__meta-item">
                <a
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="lnk"
                >
                  {link.name}
                </a>
                {i < socialLinks.length - 1 && (
                  <span className="cover__dot" aria-hidden>
                    ·
                  </span>
                )}
              </span>
            ))}
          </div>
        </div>

        <div
          className="cover__visual reveal"
          style={{ transitionDelay: "120ms" }}
        >
          <ProfileAvatar />

          <div className="sticky-note cover__note" data-parallax="0.075">
            <span className="tape tape--note" aria-hidden />
            <p>currently:</p>
            <p>
              making AI <span className="scribble-word">cheaper</span> and a
              little more reliable.
            </p>
          </div>

          <ArrowDoodle className="doodle cover__arrow" data-parallax="0.05" />
          <StarDoodle className="doodle cover__star" data-parallax="0.09" />
          <SpiralDoodle
            className="doodle cover__spiral"
            data-parallax="0.045"
          />
          <SparkDoodle
            className="doodle cover__spark"
            data-parallax="0.06"
          />
          <CoffeeDoodle
            className="doodle cover__coffee"
            data-parallax="0.035"
          />
        </div>
      </div>

      <div className="page cover__foot">
        <span className="cover__margin-note">
          <span aria-hidden>↳</span> every good project starts as a messy note.
        </span>
      </div>
    </section>
  );
}
