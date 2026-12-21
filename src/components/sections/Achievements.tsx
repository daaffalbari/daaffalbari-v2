import { achievements, education } from "@/lib/data";
import { SparkDoodle, StarDoodle, Underline } from "@/components/Doodles";

export function Achievements() {
  return (
    <section id="achievements" className="chapter chapter--stamps">
      <div className="page">
        <header className="section-head reveal">
          <p className="eyebrow">04 · margin notes</p>
          <h2 className="section-title">
            A few <em>stamps</em> in the notebook.
            <Underline className="section-title__underline" />
          </h2>
          <p className="standfirst section-head__standfirst">
            Competitions and certifications that taught me to ship under
            pressure — and to explain my choices without hiding behind jargon.
          </p>
        </header>

        <div className="stamps__grid">
          <ol className="stamp-list">
            {achievements.map((item, index) => (
              <li
                key={item.id}
                className="stamp reveal"
                style={{ transitionDelay: `${index * 50}ms` }}
              >
                <span className="stamp__year">{item.year}</span>
                <div className="stamp__body">
                  <h3 className="stamp__title">{item.title}</h3>
                  <p className="stamp__org">{item.organization}</p>
                </div>
                <StarDoodle className="doodle-pop stamp__star" />
              </li>
            ))}
          </ol>

          <aside className="stamps__card note-card reveal" style={{ transitionDelay: "120ms" }}>
            <span className="tape tape--left" aria-hidden />
            <p className="eyebrow">also on this page</p>
            <h3 className="stamps__card-title">the degree</h3>
            <p className="stamps__degree">
              {education.institution}
              <span>
                {education.degree} · {education.period}
              </span>
              <span>GPA {education.gpa}</span>
            </p>
            <div className="stamps__coursework">
              <p className="eyebrow">notable coursework</p>
              <ul>
                {education.coursework.map((course) => (
                  <li key={course}>{course}</li>
                ))}
              </ul>
            </div>
            <SparkDoodle className="doodle stamps__spark" data-parallax="0.05" />
            <p className="stamps__aside">
              &ldquo;the model is the easy part&rdquo; — a note I keep
              re-learning.
            </p>
          </aside>
        </div>
      </div>
    </section>
  );
}
