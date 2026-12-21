import { PortraitInk } from "./Notebook";
import Image from "next/image";
import { ClipDoodle, SparkDoodle } from "./Doodles";

export function ProfileAvatar() {
  return (
    <figure className="taped-photo">
      <span className="tape tape--photo" data-parallax="0.035" aria-hidden />
      <div className="taped-photo__frame">
        <Image
          src="/images/profile/daffa_portrait.jpg"
          alt="Daffa Albari and his cat, illustrated in blue halftone"
          fill
          className="taped-photo__img"
          sizes="(min-width: 768px) 320px, 78vw"
          priority
        />
      </div>
      <PortraitInk />
      <figcaption className="taped-photo__caption">
        <ClipDoodle className="taped-photo__clip" />
        me, probably overthinking a prompt
      </figcaption>
      <SparkDoodle className="doodle taped-photo__spark" />
    </figure>
  );
}
