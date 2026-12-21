"use client";

import { ProfileAvatar } from "@/components/ProfileAvatar";
import { socialLinks } from "@/lib/data";
import {
  CoffeeDoodle,
  SparkDoodle,
  SpiralDoodle,
  StarDoodle,
  Underline,
} from "@/components/Doodles";

import { CoverNote } from "../Notebook";

export function Hero() {
  return (
    <section id="top" className="cover">
      <div className="page cover__grid">
        <div className="cover__copy">
          <p className="eyebrow reveal">
            field notebook · vol. 02 · Bandung, Indonesia
          </p>

          <h1 className="cover__title reveal" style={{ transitionDelay: "70ms" }}>
            <span className="cover__hello">Hi, I&apos;m Daffa.</span>
            <span className="cover__line">I build AI</span>
            <span className="cover__line">that people</span>
            <span className="cover__line marker">actually use.</span>
            <Underline className="cover__underline" />
          </h1>

          <p className="cover__lede reveal" style={{ transitionDelay: "140ms" }}>
            I’m an AI engineer at <strong>PT. Indonesia Indicator</strong>.
            I build tools that turn a brief into an app and help people trace
            an answer back to its sources.
          </p>

          <div
            className="cover__actions reveal"
            style={{ transitionDelay: "210ms" }}
          >
            <a href="#work" className="journal-btn">
              explore my work <span aria-hidden>↓</span>
            </a>
            <a href="#contact" className="hand-link cover__main-link">
              say hi <span aria-hidden>→</span>
            </a>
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

          <CoverNote />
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
