"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ThemeToggle } from "./ThemeToggle";
import { Underline } from "./Doodles";

const navLinks = [
  { href: "/#work", label: "work" },
  { href: "/#playground", label: "playground" },
  { href: "/#story", label: "the story" },
  { href: "/#notes", label: "notes" },
  { href: "/#contact", label: "say hi" },
];

function openCommandPalette() {
  window.dispatchEvent(new CustomEvent("open-command-palette"));
}

export function Navigation() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (!isHome) return;
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        openCommandPalette();
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [isHome]);

  useEffect(() => {
    document.body.style.overflow = isMobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [isMobileOpen]);

  return (
    <>
      <header className="masthead">
        <nav
          className="page masthead__inner"
          aria-label="Main navigation"
        >
          <Link
            href="/"
            className="masthead__brand"
            aria-label="Daffa Albari — home"
          >
            <span className="masthead__name">Daffa Albari</span>
            <Underline className="masthead__scribble" />
          </Link>

          <div className="masthead__links">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="masthead__link"
              >
                {link.label}
              </a>
            ))}
            {isHome && (
              <button
                type="button"
                onClick={openCommandPalette}
                className="masthead__kbd"
                aria-label="Open command palette (Command or Control K)"
              >
                ⌘K
              </button>
            )}
          </div>

          <div className="masthead__controls">
            <div className="masthead__toggles">
              <ThemeToggle />
            </div>
            <button
              type="button"
              onClick={() => setIsMobileOpen((open) => !open)}
              className="masthead__menu"
              aria-label={isMobileOpen ? "Close menu" : "Open menu"}
              aria-expanded={isMobileOpen}
              aria-controls="mobile-journal-menu"
            >
              <svg
                viewBox="0 0 24 24"
                width="22"
                height="22"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                aria-hidden
              >
                {isMobileOpen ? (
                  <>
                    <path d="M5 5.5c4.6 4.3 9.2 8.8 14 13" />
                    <path d="M19 5.5c-4.6 4.3-9.2 8.8-14 13" />
                  </>
                ) : (
                  <>
                    <path d="M4 7.2c5.3-.5 10.6-.2 16-.7" />
                    <path d="M4 12.2c4.2.5 11.4-.3 16-.1" />
                    <path d="M4 17.3c5.8-.7 10.2.2 16-.5" />
                  </>
                )}
              </svg>
            </button>
          </div>
        </nav>
      </header>

      {isMobileOpen && (
        <div id="mobile-journal-menu" className="mobile-menu">
          <div className="page mobile-menu__inner">
            <p className="eyebrow">flip to</p>
            <ul className="mobile-menu__list">
              {navLinks.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    onClick={() => setIsMobileOpen(false)}
                    className="mobile-menu__link"
                  >
                    {link.label}
                    <span aria-hidden>→</span>
                  </a>
                </li>
              ))}
            </ul>
            {isHome && (
              <button
                type="button"
                onClick={() => {
                  setIsMobileOpen(false);
                  openCommandPalette();
                }}
                className="mobile-menu__palette"
              >
                ⌘K — command palette
              </button>
            )}
            <p className="mobile-menu__note">
              night flips the paper.
            </p>
          </div>
        </div>
      )}
    </>
  );
}
