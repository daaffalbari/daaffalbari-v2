import { education, skills } from "@/lib/data";
import { SparkDoodle, Squiggle, Underline } from "@/components/Doodles";

export function About() {
  return (
    <section id="about" className="chapter chapter--about">
      <div className="page">
        <header className="section-head reveal">
          <p className="eyebrow">03 · before the timeline</p>
          <h2 className="section-title">
            A short page about the person <em>holding the pen</em>.
            <Underline className="section-title__underline" />
          </h2>
        </header>

        <div className="about__grid">
          <div className="about__copy reveal">
            <p className="lede">
              I build AI that earns its keep — observable, debuggable, and
              cheap enough to leave running. The interesting work is rarely
              the model; it&apos;s the plumbing around it, the failure modes,
              and the question of what should happen at 3 a.m. when something
              upstream changes.
            </p>

            <p>
              Right now that means LLM frameworks the whole team builds on,
              cost-tuned inference pipelines, and knowledge-graph stacks where
              hallucination is a regulatory problem, not a UX one. I&apos;m
              happiest when the work disappears into the product — when a
              teammate stops thinking about &ldquo;the AI&rdquo; and just uses
              it.
            </p>

            <p>
              Outside that, I&apos;ll cheerfully ship a clean React app, a
              mobile build, or a half-baked pixel-art weekend project. The
              breadth keeps the depth honest.
            </p>

            <Squiggle className="about__squiggle" />
          </div>

          <aside className="about__card note-card reveal" style={{ transitionDelay: "80ms" }}>
            <span className="tape tape--left" aria-hidden />
            <p className="eyebrow">the index card</p>
            <dl className="about__facts">
              <div>
                <dt>based</dt>
                <dd>Bandung, Indonesia · remote-friendly</dd>
              </div>
              <div>
                <dt>currently</dt>
                <dd>AI Engineer / Researcher · PT. Indonesia Indicator</dd>
              </div>
              <div>
                <dt>studied</dt>
                <dd>
                  {education.institution}
                  <span className="about__sub">
                    {education.degree} · GPA {education.gpa}
                  </span>
                </dd>
              </div>
            </dl>
            <SparkDoodle className="doodle-pop about__spark" />
          </aside>
        </div>

        <div className="about__toolbox reveal">
          <div className="about__toolbox-head">
            <p className="eyebrow">things in my pencil case</p>
            <p className="about__toolbox-note">
              no skill bars here — just the tools I reach for.
            </p>
          </div>
          <div className="about__skill-groups">
            {Object.entries(skills).map(([category, list]) => (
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
        </div>
      </div>
    </section>
  );
}
