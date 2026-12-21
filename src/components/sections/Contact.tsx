import { personalInfo, socialLinks } from "@/lib/data";
import { CurlArrow, SparkDoodle, Underline } from "@/components/Doodles";

export function Contact() {
  return (
    <section id="contact" className="chapter chapter--contact">
      <div className="page">
        <div className="closing-note note-card reveal">
          <span className="tape tape--top" aria-hidden />
          <p className="eyebrow">07 · the last page (for now)</p>
          <h2 className="closing-note__title">
            Write to me — <em>I read everything</em>.
            <Underline className="closing-note__underline" />
          </h2>
          <p className="closing-note__lede">
            I&apos;m up for full-time roles, contract work, advisory, or a good
            long conversation about where AI is going wrong. Email is the
            fastest path to my inbox.
          </p>

          <div className="closing-note__email-row">
            <a
              href={`mailto:${personalInfo.email}`}
              className="closing-note__email"
            >
              {personalInfo.email}
            </a>
            <CurlArrow className="doodle closing-note__arrow" data-parallax="0.05" />
          </div>

          <div className="closing-note__footer">
            <div>
              <p className="eyebrow">based</p>
              <p className="closing-note__value">{personalInfo.location}</p>
            </div>
            <div>
              <p className="eyebrow">elsewhere</p>
              <ul className="closing-note__links">
                {socialLinks.map((link) => (
                  <li key={link.name}>
                    <a
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="lnk"
                    >
                      {link.name} →
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <p className="closing-note__sign">— Daffa</p>
          <SparkDoodle className="doodle-pop closing-note__spark" />
        </div>
      </div>
    </section>
  );
}
