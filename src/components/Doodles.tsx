import type { SVGProps } from "react";

type DoodleProps = SVGProps<SVGSVGElement>;

const base = {
  fill: "none",
  stroke: "currentColor",
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
};

/** Hand-drawn double underline that draws itself in on reveal. */
export function Underline({ className, ...props }: DoodleProps) {
  return (
    <svg
      viewBox="0 0 240 16"
      preserveAspectRatio="none"
      className={`scribble ${className ?? ""}`}
      {...props}
    >
      <path
        className="scribble-path"
        pathLength={1}
        d="M4 9.5C39 5.4 75 8 112 7.2c35-.7 66 1.6 105-2.3 7-.7 12 .8 19 1.6"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        fill="none"
      />
      <path
        className="scribble-path scribble-path--soft"
        pathLength={1}
        d="M11 12.5c42-1.4 86-.2 128-1.1 25-.6 49 .5 72-1.3"
        stroke="currentColor"
        strokeWidth="1.1"
        strokeLinecap="round"
        fill="none"
        opacity="0.65"
      />
    </svg>
  );
}

/** Curved arrow pointing down/right. */
export function ArrowDoodle({ className, ...props }: DoodleProps) {
  return (
    <svg viewBox="0 0 96 56" className={className} {...base} {...props}>
      <path
        d="M5 8c18 3 33 11 47 22 7 6 12 13 18 20"
        strokeWidth="1.7"
      />
      <path d="M52 49c7-2 15-4 22-5M66 34c3 5 5 10 8 15" strokeWidth="1.7" />
    </svg>
  );
}

/** Little five-point star with wobble. */
export function StarDoodle({ className, ...props }: DoodleProps) {
  return (
    <svg viewBox="0 0 32 32" className={className} {...base} {...props}>
      <path
        d="M16 3.5l3.4 8.2 8.8.8-6.7 5.8 2 8.6L16 22.2l-7.4 4.7 1.9-8.6-6.6-5.9 8.8-.7z"
        strokeWidth="1.6"
      />
    </svg>
  );
}

/** Loose spiral / scribble. */
export function SpiralDoodle({ className, ...props }: DoodleProps) {
  return (
    <svg viewBox="0 0 64 64" className={className} {...base} {...props}>
      <path
        d="M33 31c0-4-5-5-8-2-4 4-2 11 4 13 7 2 13-3 14-10 1-9-8-16-17-14-10 2-16 12-13 22 3 9 12 14 22 12"
        strokeWidth="1.5"
      />
    </svg>
  );
}

/** Loose squiggle line. */
export function Squiggle({ className, ...props }: DoodleProps) {
  return (
    <svg viewBox="0 0 180 18" preserveAspectRatio="none" className={className} {...base} {...props}>
      <path
        d="M3 10c12-9 22 7 34-1s19-7 31 1 22 7 34-1 19-7 31 1 22 8 44 0"
        strokeWidth="1.6"
      />
    </svg>
  );
}

/** Asterisk / sparkle. */
export function SparkDoodle({ className, ...props }: DoodleProps) {
  return (
    <svg viewBox="0 0 32 32" className={className} {...base} {...props}>
      <path d="M16 4v24M5.5 9.5l21 13M26.5 9.5l-21 13" strokeWidth="1.6" />
    </svg>
  );
}

/** A tiny cup of coffee for the margin. */
export function CoffeeDoodle({ className, ...props }: DoodleProps) {
  return (
    <svg viewBox="0 0 72 64" className={className} {...base} {...props}>
      <path d="M16 27h34v15c0 7-6 11-14 11h-6c-8 0-14-4-14-11z" strokeWidth="1.7" />
      <path d="M50 31h5c6 0 8 4 8 8s-3 8-9 8h-4" strokeWidth="1.7" />
      <path d="M12 57h44M25 19c-3-4 2-6 0-10M36 19c-3-4 2-6 0-10M46 19c-2-4 2-6 1-10" strokeWidth="1.4" opacity="0.75" />
    </svg>
  );
}

/** Hand-drawn paperclip / binder mark. */
export function ClipDoodle({ className, ...props }: DoodleProps) {
  return (
    <svg viewBox="0 0 32 72" className={className} {...base} {...props}>
      <path
        d="M21 17v35c0 7-5 11-10 10-6-1-7-7-7-13V13C4 6 11 3 17 6c3 2 4 5 4 9v37c0 4-3 7-7 7s-6-4-6-8V18"
        strokeWidth="1.5"
      />
    </svg>
  );
}

/** Curly little arrow for the "say hi" closing. */
export function CurlArrow({ className, ...props }: DoodleProps) {
  return (
    <svg viewBox="0 0 120 48" className={className} {...base} {...props}>
      <path d="M4 12c18-10 42-8 58 5 8 6 13 14 22 20" strokeWidth="1.6" />
      <path d="M69 37c6-1 11-1 16-1M78 28c3 3 5 6 7 9" strokeWidth="1.6" />
    </svg>
  );
}

/** Small hand-drawn heart. */
export function HeartDoodle({ className, ...props }: DoodleProps) {
  return (
    <svg viewBox="0 0 32 32" className={className} {...base} {...props}>
      <path
        d="M16 27C7 21 3 16 4 10c1-6 7-7 11-2 1 1 2 3 2 5 0-2 1-4 3-5 5-3 10 0 10 5 0 6-7 11-14 14z"
        strokeWidth="1.5"
      />
    </svg>
  );
}

/** Easel whiteboard with a little neural network — UNIKOM CODELABS. */
export function LabBoardDoodle({ className, ...props }: DoodleProps) {
  return (
    <svg viewBox="0 0 220 164" className={className} {...base} {...props}>
      <path
        className="art-soft"
        d="M34 20c49-3 104-3 154-1 3 33 4 65 1 98-51 3-105 3-157 1-2-32-2-65 2-98z"
        strokeWidth="2"
      />
      <path d="M72 119l-10 23M146 119l10 22M78 117h66" strokeWidth="1.8" />
      <g strokeWidth="1.8">
        <circle className="art-paper" cx="66" cy="62" r="8" />
        <circle className="art-paper" cx="108" cy="44" r="8" />
        <circle className="art-paper" cx="160" cy="58" r="8" />
        <circle className="art-paper" cx="96" cy="88" r="8" />
        <circle className="art-paper" cx="150" cy="92" r="8" />
        <path d="M73 58l28-10M114 48l39 8M74 66l15 17M112 52l30 33M162 66l-7 19M102 83l41 8" />
      </g>
      <text
        x="92"
        y="154"
        textAnchor="middle"
        fontSize="13"
        fontStyle="italic"
        fill="currentColor"
        stroke="none"
        style={{ fontFamily: "var(--font-editorial)" }}
      >
        AI 101
      </text>
    </svg>
  );
}

/** Phone with a paw print and magnifier — OPet / Bangkit. */
export function PetPhoneDoodle({ className, ...props }: DoodleProps) {
  return (
    <svg viewBox="0 0 220 160" className={className} {...base} {...props}>
      <rect
        className="art-soft"
        x="42"
        y="12"
        width="94"
        height="136"
        rx="16"
        strokeWidth="2"
      />
      <path d="M72 23h34" strokeWidth="1.6" />
      <ellipse
        className="art-paper"
        cx="89"
        cy="88"
        rx="16"
        ry="13"
        strokeWidth="1.8"
      />
      <circle className="art-paper" cx="72" cy="69" r="6" strokeWidth="1.8" />
      <circle className="art-paper" cx="85" cy="62" r="6" strokeWidth="1.8" />
      <circle className="art-paper" cx="99" cy="62" r="6" strokeWidth="1.8" />
      <circle className="art-paper" cx="111" cy="69" r="6" strokeWidth="1.8" />
      <path d="M72 42l3 6M89 38l-2 7M101 43l4 5" strokeWidth="1.5" />
      <circle className="art-paper" cx="154" cy="82" r="21" strokeWidth="2" />
      <path d="M169 97l22 21" strokeWidth="2.4" />
      <path d="M145 81c4-6 10-6 14-1" strokeWidth="1.5" opacity="0.7" />
    </svg>
  );
}

/** Phone camera with an eye/retina scan — Peaky Blinder / OpenEye. */
export function EyeScanDoodle({ className, ...props }: DoodleProps) {
  return (
    <svg viewBox="0 0 220 160" className={className} {...base} {...props}>
      <rect
        className="art-soft"
        x="48"
        y="14"
        width="96"
        height="132"
        rx="16"
        strokeWidth="2"
      />
      <path d="M70 26h22" strokeWidth="1.5" />
      <path
        className="art-paper"
        d="M66 78c14-24 46-24 60 0-14 23-46 23-60 0z"
        strokeWidth="2"
      />
      <circle className="art-paper" cx="96" cy="78" r="13" strokeWidth="1.8" />
      <circle cx="96" cy="78" r="5" fill="currentColor" stroke="none" />
      <path d="M96 58v-6M96 104v-6M77 78h-6M121 78h-6" strokeWidth="1.4" />
      <path
        d="M156 42l5 11 12 1-9 8 3 12-11-6-11 6 3-12-9-8 12-1z"
        strokeWidth="1.7"
      />
      <path d="M154 112c7 4 14 4 21 0M160 122c4 2 8 2 12 0" strokeWidth="1.6" />
    </svg>
  );
}

/** Laptop with connected agent boxes — Indonesia Indicator. */
export function AgentStackDoodle({ className, ...props }: DoodleProps) {
  return (
    <svg viewBox="0 0 220 160" className={className} {...base} {...props}>
      <rect
        className="art-soft"
        x="28"
        y="28"
        width="164"
        height="94"
        rx="14"
        strokeWidth="2"
      />
      <path d="M28 50h164" strokeWidth="1.8" />
      <circle cx="41" cy="39" r="3" fill="currentColor" stroke="none" />
      <circle cx="52" cy="39" r="3" fill="currentColor" stroke="none" />
      <circle cx="63" cy="39" r="3" fill="currentColor" stroke="none" />
      <g strokeWidth="1.8">
        <rect className="art-paper" x="44" y="66" width="36" height="24" rx="7" />
        <rect className="art-paper" x="92" y="63" width="36" height="28" rx="7" />
        <rect className="art-paper" x="140" y="66" width="36" height="24" rx="7" />
        <path d="M80 78h12M128 78h12M110 63V55M110 91v12" />
      </g>
      <circle cx="110" cy="51" r="4" fill="currentColor" stroke="none" />
      <path
        className="art-paper"
        d="M40 124h140l-10 14H50z"
        strokeWidth="2"
      />
    </svg>
  );
}
