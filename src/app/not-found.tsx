import Link from "next/link";
import { Metadata } from "next";
import { Underline } from "@/components/Doodles";

export const metadata: Metadata = {
  title: "Page not found — Daffa Albari",
  robots: {
    index: false,
    follow: false,
  },
};

export default function NotFound() {
  return (
    <main className="utility-page">
      <div className="page">
        <p className="eyebrow">№ 404 · lost the thread</p>

        <h1 className="display mt-[var(--space-md)]">
          That page isn&apos;t here.
          <Underline className="section-title__underline" />
        </h1>

        <p className="lede mt-[var(--space-lg)]" style={{ maxWidth: "var(--measure-narrow)" }}>
          A link broke, or the URL was retired, or you arrived a little ahead of
          schedule. In any case — the home page is one click away, and so am I.
        </p>

        <div className="mt-[var(--space-xl)] flex flex-wrap items-center gap-[var(--space-lg)]">
          <Link href="/" className="journal-btn">
            return home <span aria-hidden>→</span>
          </Link>
          <a href="mailto:daffaa.albari@gmail.com" className="hand-link">
            tell me what you were looking for <span aria-hidden>→</span>
          </a>
        </div>

        <p className="chapter-footnote">— Daffa</p>
      </div>
    </main>
  );
}
