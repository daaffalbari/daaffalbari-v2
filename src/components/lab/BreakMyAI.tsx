"use client";

import { useRef, useState } from "react";
import { ConsoleArt } from "./LabArt";
import { incidents } from "./incidents";

type Round = {
  phase: "ready" | "fault" | "clear";
  logs: number[];
  failed: number[];
};

const fresh = (): Round => ({ phase: "ready", logs: [], failed: [] });
const points = (round: Round) => (round.phase === "clear" ? 100 - round.failed.length * 20 : 0);

function chime(notes: number[]) {
  if (typeof AudioContext === "undefined") return;
  const audio = new AudioContext();
  notes.forEach((hz, i) => {
    const oscillator = audio.createOscillator();
    const gain = audio.createGain();
    const t = audio.currentTime + i * 0.09;
    oscillator.type = "triangle";
    oscillator.frequency.value = hz;
    gain.gain.setValueAtTime(0.08, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
    oscillator.connect(gain).connect(audio.destination);
    oscillator.start(t);
    oscillator.stop(t + 0.2);
    if (i === notes.length - 1)
      oscillator.onended = () => {
        void audio.close();
      };
  });
}

export function BreakMyAI({ staticSite = false }: { staticSite?: boolean }) {
  const [rounds, setRounds] = useState(() => incidents.map(fresh));
  const [index, setIndex] = useState(0);
  const [sound, setSound] = useState(false);
  const [report, setReport] = useState(false);
  const panel = useRef<HTMLHeadingElement>(null);
  const scene = incidents[index];
  const round = rounds[index];
  const failed = round.failed.at(-1);
  const currentLog = round.logs.at(-1);
  const cleared = rounds.filter((r) => r.phase === "clear").length;
  const total = rounds.reduce((sum, r) => sum + points(r), 0);
  const prefix = staticSite ? "../" : "/";
  const end = staticSite ? "/index.html" : "";
  const complete = cleared === rounds.length;
  const phase = report ? "clear" : round.phase;
  const play = (...notes: number[]) => {
    if (sound) chime(notes);
  };
  function advance() {
    requestAnimationFrame(() => {
      panel.current?.focus({ preventScroll: true });
      panel.current?.closest(".repair-bench")?.scrollIntoView({ block: "nearest" });
    });
  }
  function select(i: number) {
    setIndex(i);
    setReport(false);
    play(480);
    advance();
  }
  function update(patch: Partial<Round>) {
    setRounds(rounds.map((r, i) => (i === index ? { ...r, ...patch } : r)));
  }
  function repair(i: number) {
    if (scene.fixes[i][1] === null) {
      if (cleared === rounds.length - 1)
        document.dispatchEvent(new CustomEvent("notebook-game", { detail: "finish" }));
      update({ phase: "clear" });
      play(440, 554, 659, 880);
      advance();
    } else {
      update({ failed: [...round.failed, i] });
      play(220, 147);
      requestAnimationFrame(() =>
        panel.current?.parentElement?.querySelector(".failed-fix")?.scrollIntoView({ block: "nearest" }),
      );
    }
  }

  return (
    <main
      className="experience repair-room"
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse" || phase !== "ready") return;
        const face = e.currentTarget.querySelector<SVGElement>(".machine-eyes");
        if (!face) return;
        const { left, top, width, height } = face.getBoundingClientRect();
        const bound = (v: number) => Math.max(-5, Math.min(5, v));
        face.style.setProperty("--look-x", bound((e.clientX - left - width / 2) / 30) + "px");
        face.style.setProperty("--look-y", bound((e.clientY - top - height / 2) / 35) + "px");
      }}
    >
      <div className="lab-top">
        <a href={staticSite ? "../index.html#experiments" : "/#experiments"}>← notebook</a>
        <a href={prefix + "universe" + end}>engineering universe ↗</a>
      </div>
      <header className="experience-head">
        <div>
          <h1>
            Break my <em>AI.</em>
          </h1>
          <p>Trigger a failure. Read the logs. Get the system back online.</p>
        </div>
        <div className="score-strip">
          <button
            className="audio-switch"
            aria-pressed={sound}
            onClick={() => {
              setSound(!sound);
              if (!sound) chime([440, 660]);
            }}
          >
            sound {sound ? "on" : "off"}
          </button>
          <span>
            {cleared}/{rounds.length} fixed
          </span>
          <strong aria-live="polite">{total} pts</strong>
        </div>
      </header>
      <nav className="incident-picks" aria-label="Choose an incident">
        {incidents.map((s, i) => (
          <button key={s.name} aria-pressed={!report && index === i} onClick={() => select(i)}>
            <span>
              {rounds[i].phase === "clear" ? "✓" : rounds[i].phase === "fault" ? "!" : "0" + (i + 1)}
            </span>
            {s.name}
          </button>
        ))}
      </nav>
      <div className="repair-bench">
        <section className="instrument" data-phase={phase} aria-label="System monitor">
          <div className="meter-top">
            <span>DA–04 / Simulator</span>
            <b>{phase === "ready" ? "Online" : phase === "fault" ? "Fault detected" : "Restored"}</b>
          </div>
          <ConsoleArt state={phase} />
          <div className="meter-base">
            <div>
              <span>{report ? "Final score" : scene.metric}</span>
              <strong>
                {report
                  ? total + " / 400"
                  : scene.readings[phase === "ready" ? 0 : phase === "fault" ? 1 : 2]}
              </strong>
            </div>
            <svg viewBox="0 0 175 52" aria-hidden="true" fill="none">
              <path d="M0 12H175M0 26H175M0 40H175" stroke="currentColor" opacity=".25" />
              <path
                key={phase}
                className="signal"
                stroke="currentColor"
                strokeWidth="2.5"
                pathLength="1"
                d={
                  phase === "fault"
                    ? "M0 27H12L16 6 21 43 31 17 40 23 45 4 52 48 57 9 69 24 82 18 87 48 97 12 103 26 114 2 125 48 139 21 146 32 155 4 162 44 175 20"
                    : "M0 27H18L23 22 28 31 35 4 42 46 48 27H73L78 22 83 31 90 4 97 46 103 27H128L133 22 138 31 145 4 152 46 158 27H175"
                }
              />
            </svg>
          </div>
        </section>
        <section className="incident-sheet">
          <div className="lab-label">
            {report
              ? "Shift report"
              : `Incident 0${index + 1} / 04 · ${phase === "ready" ? "standby" : phase === "fault" ? "investigate" : "resolved"}`}
          </div>
          <h2 ref={panel} tabIndex={-1}>
            {report ? "All systems online." : phase === "clear" ? "Back online." : scene.title}
          </h2>
          {report ? (
            <>
              <p>You repaired all four systems. Here’s your run.</p>
              <ol className="run-report">
                {incidents.map((s, i) => (
                  <li key={s.name}>
                    <button onClick={() => select(i)}>{s.name} ↗</button>
                    <b>{points(rounds[i])} pts</b>
                  </li>
                ))}
              </ol>
              <button
                className="journal-btn"
                onClick={() => {
                  setRounds(incidents.map(fresh));
                  select(0);
                }}
              >
                play again ↻
              </button>
            </>
          ) : phase === "ready" ? (
            <>
              <p>{scene.briefing}</p>
              <button
                className="journal-btn trigger"
                onClick={() => {
                  if (rounds.every((r) => r.phase === "ready"))
                    document.dispatchEvent(new CustomEvent("notebook-game", { detail: "start" }));
                  update({ phase: "fault" });
                  play(420, 280, 120);
                  advance();
                }}
              >
                {scene.trigger} <span>↯</span>
              </button>
              <p className="rule-note">
                100 points per repair. Each unsuccessful fix costs 20. Inspect as many logs as you like.
              </p>
            </>
          ) : phase === "fault" ? (
            <>
              <p>{scene.symptom}</p>
              <div className="log-picks" role="group" aria-label="Inspect logs">
                {scene.logs.map(([name], i) => (
                  <button
                    key={name}
                    aria-pressed={currentLog === i}
                    onClick={() => {
                      update({ logs: [...round.logs.filter((n) => n !== i), i] });
                      play(620);
                      if (currentLog === undefined)
                        requestAnimationFrame(() =>
                          panel.current?.parentElement
                            ?.querySelector(".fixes")
                            ?.scrollIntoView({ block: "nearest" }),
                        );
                    }}
                  >
                    {round.logs.includes(i) ? "✓ " : "+ "}
                    {name}
                  </button>
                ))}
              </div>
              <p className="evidence" aria-live="polite">
                {currentLog === undefined
                  ? "Open a log above to investigate."
                  : scene.logs[currentLog][1]}
              </p>
              {currentLog !== undefined && (
                <div className="fixes">
                  <p className="lab-label">Try a repair · {100 - round.failed.length * 20} pts left</p>
                  {scene.fixes.map(([name], i) => (
                    <button key={name} disabled={round.failed.includes(i)} onClick={() => repair(i)}>
                      <span>{round.failed.includes(i) ? "×" : String.fromCharCode(65 + i)}</span>
                      {name}
                    </button>
                  ))}
                  <div role="status">
                    {failed !== undefined && (
                      <p className="failed-fix">
                        <b>−20 pts.</b> {scene.fixes[failed][1]}
                      </p>
                    )}
                  </div>
                </div>
              )}
            </>
          ) : (
            <>
              <div className="stamp-score">+{points(round)} pts</div>
              <p>{scene.result}</p>
              <p className="repair-lesson">{scene.lesson}</p>
              <a className="lnk" href={prefix + "work/" + scene.project + end}>
                Related project · {scene.fieldNote} ↗
              </a>
              <button
                className="journal-btn"
                onClick={() => {
                  if (complete) {
                    setReport(true);
                    advance();
                    play(523, 659, 784, 1046);
                  } else select(rounds.findIndex((r) => r.phase !== "clear"));
                }}
              >
                {complete ? "view shift report" : "next incident"} →
              </button>
            </>
          )}
        </section>
      </div>
      <p className="lab-fine">
        Practice scenarios with simulated readings. No live systems or API calls.
      </p>
    </main>
  );
}
