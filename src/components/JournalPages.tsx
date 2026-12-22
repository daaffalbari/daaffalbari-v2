// Shared markup for the live notebook and the Pages export.
import type { achievements, education, skills } from "@/lib/data";

export function Profile({ tools }: { tools: typeof skills }) {
  return (
    <section id="about" className="chapter chapter--about">
      <div className="page">
        <header className="section-head reveal">
          <p className="eyebrow">03 · about me</p>
          <h2 className="section-title">
            Behind <em>the notebook.</em>
          </h2>
        </header>
        <div className="about__grid">
          <div className="about__copy">
            <p className="lede">
              I’m happiest when a teammate stops thinking about the AI and just uses the product.
            </p>
            <p>
              That’s why I spend so much time on what happens when a model gets an answer wrong, a
              connection drops, or a tool runs twice.
            </p>
          </div>
          <aside className="about__card note-card">
            <span className="tape tape--left" aria-hidden />
            <p className="eyebrow">in the margins</p>
            <p>
              Based in Bandung, Indonesia. Remote-friendly. On weekends I swap agent runtimes for tiny
              pixel art projects.
            </p>
            <a className="lnk" href="https://github.com/daaffalbari">
              my experiments on GitHub ↗
            </a>
          </aside>
        </div>
        <details className="fold">
          <summary>My engineering toolkit</summary>
          <p>
            I work on shared LLM frameworks, inference costs and knowledge graphs. I trace each run so
            the team can see where a request got stuck and what it cost.
          </p>
          <div className="about__skill-groups">
            {Object.entries(tools).map(([category, list]) => (
              <div key={category} className="about__skill-group">
                <h3>{category}</h3>
                <ul>
                  {list.map((skill) => (
                    <li key={skill}>{skill}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </details>
      </div>
    </section>
  );
}

export function Recognition({
  awards,
  degree,
}: {
  awards: typeof achievements;
  degree: typeof education;
}) {
  const list = (items: typeof awards) => (
    <ol className="stamp-list">
      {items.map((item) => (
        <li key={item.id} className="stamp">
          <span className="stamp__year">{item.year}</span>
          <div className="stamp__body">
            <h3 className="stamp__title">{item.title}</h3>
            <p className="stamp__org">{item.organization}</p>
          </div>
          <span className="award-star" aria-hidden>
            ✧
          </span>
        </li>
      ))}
    </ol>
  );
  return (
    <section id="achievements" className="chapter chapter--stamps">
      <div className="page">
        <header className="section-head reveal">
          <p className="eyebrow">05 · recognition</p>
          <h2 className="section-title">
            A few <em>stamps.</em>
          </h2>
        </header>
        {list(awards.slice(0, 3))}
        <details className="fold">
          <summary>More awards, certification and education</summary>
          {list(awards.slice(3))}
          <h3>{degree.institution}</h3>
          <p>
            {degree.degree} · {degree.period} · GPA {degree.gpa}
          </p>
          <p>{degree.coursework.join(" · ")}</p>
        </details>
      </div>
    </section>
  );
}

type Post = {
  title: string;
  date: string;
  href: string;
  readTime: string;
  external?: boolean;
  source?: string;
};
export function ReadingList({ posts }: { posts: Post[] }) {
  const picks = [
    "from-social-media-noise-to-evidence",
    "cutting-our-llm-bill-75-percent",
    "social-network-analysis-socialabs",
  ];
  const selected = picks.flatMap((slug) => posts.find((p) => p.href.split("/").includes(slug)) ?? []);
  const first = [...new Set([...selected, ...posts])].slice(0, 3);
  const rest = posts.filter((post) => !first.includes(post));
  const list = (rows: Post[]) => (
    <ol className="post-list">
      {rows.map((post) => (
        <li key={post.href}>
          <a
            href={post.href}
            className="post-row"
            target={post.external ? "_blank" : undefined}
            rel={post.external ? "noopener noreferrer" : undefined}
          >
            <span className="post-row__date">
              {post.date &&
                new Date(post.date).toLocaleDateString("en-GB", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                  timeZone: "UTC",
                })}
            </span>
            <span className="post-row__title">{post.title}</span>
            <span className="post-row__read">
              {post.readTime}
              {post.source === "medium" ? " · medium" : ""}
            </span>
            <span className="post-row__arrow" aria-hidden>
              {post.external ? "↗" : "→"}
            </span>
          </a>
        </li>
      ))}
    </ol>
  );
  return (
    <>
      {list(first)}
      {rest.length > 0 && (
        <details className="fold">
          <summary>Show {rest.length} more articles</summary>
          {list(rest)}
        </details>
      )}
    </>
  );
}

export function CareerContact({ root = "/" }: { root?: string }) {
  return (
    <div className="career-contact">
      <a className="hand-link" href="mailto:daffaa.albari@gmail.com?subject=Engineering%20role">
        Hiring an AI engineer? Get in touch →
      </a>
      <a className="lnk" href={root + "daffa-albari-resume.pdf"}>
        résumé (PDF) ↗
      </a>
    </div>
  );
}
