import { socialLinks } from "@/lib/data";
import { HeartDoodle, Squiggle } from "./Doodles";

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="journal-footer">
      <div className="page journal-footer__inner">
        <div className="journal-footer__letter">
          <Squiggle className="journal-footer__squiggle" />
          <p className="journal-footer__signoff">
            thanks for reading. if anything here was useful — or you just want
            to build something together — write to me.
          </p>
          <a
            href="mailto:daffaa.albari@gmail.com"
            className="hand-link journal-footer__email"
          >
            daffaa.albari@gmail.com →
          </a>
          <p className="journal-footer__sign">— Daffa</p>
        </div>

        <div className="journal-footer__colophon">
          <p className="eyebrow">colophon</p>
          <p>
            Set in Inter, Bodoni Moda, and IBM Plex Mono. Written and shipped
            from Bandung, Indonesia. Last revised{" "}
            {new Date().toLocaleDateString("en-GB", {
              month: "long",
              year: "numeric",
            })}
            .
          </p>
          <ul className="journal-footer__links">
            {socialLinks.map((link) => (
              <li key={link.name}>
                <a
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="lnk"
                >
                  {link.name}
                </a>
              </li>
            ))}
          </ul>
          <p className="journal-footer__copy">
            © {year} Daffa Albari <HeartDoodle className="journal-footer__heart" />
          </p>
        </div>
      </div>
    </footer>
  );
}
