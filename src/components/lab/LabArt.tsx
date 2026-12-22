// Also rendered to static HTML by the Pages exporter.
export function ConsoleArt({ state = "ready" }: { state?: "ready" | "fault" | "clear" }) {
  const faultFace =
    "M153 129l22 22m0-22-22 22m72-22 22 22m0-22-22 22M173 184l10-10 11 10 11-10 11 10 11-10";
  const fault = state === "fault";
  const clear = state === "clear";
  return (
    <svg
      className={`machine machine--${state}`}
      viewBox="0 0 440 328"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <defs>
        <pattern
          id="engrave"
          width="5"
          height="5"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(24)"
        >
          <path d="M1 0V5" strokeWidth="1.5" />
        </pattern>
        <pattern id="scan-lines" width="4" height="4" patternUnits="userSpaceOnUse">
          <path d="M0 1h4" stroke="white" opacity=".12" strokeWidth="1" />
        </pattern>
      </defs>
      <g stroke="white">
        <path
          d="M135 269C60 319 13 266 42 245S81 293 27 298M349 222C435 187 413 310 333 287"
          strokeWidth="6"
        />
        <path d="M130 304H326M101 311H291M320 311h26" strokeWidth="1.5" />
        <path
          className="machine-sparks"
          d="M56 101l-25-19m31 5L49 59m25 27-3-21M375 111l20-25m-15 41 35-10M67 192l-8 14-15 3 14 5 7 17 5-16 13-4-13-5zM312 29v21m-10-11h20"
        />
      </g>
      <g fill="#101633">
        <path d="M118 260h210v29q0 9-9 9H126q-8 0-8-9z" />
        <path d="M103 69l65-21h159q21 0 23 22l8 165q1 16-11 22l-51 24H112z" fill="#c4ceff" />
        <path d="M305 70l41-12 10 183-8 12-49 24z" fill="url(#engrave)" />
        <rect x="88" y="64" width="224" height="216" rx="18" fill="#faf9f3" />
        <rect x="96" y="72" width="208" height="199" rx="12" strokeWidth="1.4" />
        <path
          d="M112 98q0-9 12-11 73-7 149 0 13 1 13 13l1 99q0 11-13 13-74 6-147 0-15-1-15-14z"
          fill="#b4c1f9"
        />
        <rect x="120" y="93" width="160" height="114" rx="16" />
        <rect x="120" y="93" width="160" height="114" rx="16" fill="url(#scan-lines)" />
        <path d="M130 119q0-16 16-16" stroke="white" opacity=".45" />
        {Array.from({ length: 9 }, (_, i) => (
          <path key={i} d={`M${118 + i * 6} 234v17`} />
        ))}
        <rect x="188" y="238" width="53" height="6" rx="3" />
        <circle cx="269" cy="241" r="13" fill="#2035ff" />
        <path d="M269 231v7" stroke="white" />
        {Array.from({ length: 7 }, (_, i) => (
          <path key={i} d={`M${320 + i * 4} ${95 - i * 1.5}l2 39`} />
        ))}
        <path d="M167 63l-8-22 15-4 7 25M221 60l6-29 14 4-5 26" fill="#eef1ff" />
        <circle cx="166" cy="35" r="11" fill="#faf9f3" />
        <circle cx="236" cy="28" r="11" fill="#faf9f3" />
      </g>
      <g className="machine-face" stroke="white" strokeWidth="7">
        {fault ? (
          <path d={faultFace} />
        ) : (
          <>
            <g className="machine-eyes">
              {clear ? (
                <path d="M151 144q14-27 28 0m42 0q14-27 28 0" />
              ) : (
                <path strokeWidth="13" d="M166 128v15m68-15v15" />
              )}
            </g>
            <path d={clear ? "M177 164q23 43 46 0z" : "M181 169q19 19 38 0"} />
          </>
        )}
      </g>
      {!fault && <path className="crashed-face" stroke="white" strokeWidth="7" d={faultFace} />}
      {clear && (
        <g stroke="white" className="machine-sparks">
          <path d="M32 157l13 15 34-45m285 51 13 12 30-43M269 11v23m-11-11h22" />
        </g>
      )}
    </svg>
  );
}

export function Challenge({ root = "/" }: { root?: string }) {
  return (
    <a className="challenge" href={root ? "/break-my-ai" : "break-my-ai/index.html"}>
      <ConsoleArt />
      <span>
        Think you can
        <br /> break my AI?<strong>Try it →</strong>
      </span>
    </a>
  );
}
