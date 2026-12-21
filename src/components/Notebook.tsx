// Shared by Next and the standalone Pages renderer. Native form controls keep
// every walkthrough usable without hydrating the static export.
import type { ReactNode } from "react";
import type { ProjectMeta } from "@/lib/projects";

export const artNotes = {
  lab: "A crop photo in the field looks different from a clean training image. Testing with farmers mattered.",
  pet: "A photo can suggest a breed. A family’s routine matters when finding a match.",
  eye: "The prototype paired screening with a plain-language explanation of what to do next.",
  stack:
    "A tool can finish while the browser is offline. The saved run history tells the workspace what happened.",
};

export function PortraitInk() {
  return (
    <>
      <span className="cat-note">
        my code reviewer
        <svg aria-hidden="true" viewBox="0 0 84 60">
          <path d="M4 9Q50 -2 38 17C26 35 13 7 46 11Q72 14 76 52L66 42M76 52L81 38" />
        </svg>
      </span>
      <svg className="portrait-ink" aria-hidden="true" viewBox="0 0 310 310">
        <path
          pathLength="1"
          d="M4 35 Q0 183 5 307 Q155 304 306 308 Q302 167 308 4 Q174 7 3 3 L2 56"
        />
      </svg>
    </>
  );
}

export function CoverNote() {
  return (
    <details className="sticky-note cover__note">
      <summary>
        <span className="tape tape--note" aria-hidden="true" />
        What if the Wi-Fi drops?
      </summary>
      <p>
        On a long build, I want to reopen the project and see which files were saved. Reconnecting
        should never launch a second build.
      </p>
    </details>
  );
}

export function Signature() {
  return (
    <svg className="ink-signature" role="img" aria-label="Daffa" viewBox="0 0 160 66">
      <path d="M10 45Q27 38 33 9L16 45C80 29 56 -9 13 15Q-3 23 14 23M61 32C52 22 38 53 57 38L63 28Q52 53 73 32C104 -7 79 -5 73 32Q63 73 58 57L95 22C111 0 94 -4 86 36Q78 74 72 56L107 29M61 28L104 24M116 32C107 20 91 58 111 37L118 27Q106 52 132 32L145 22M18 56Q68 46 154 48" />
    </svg>
  );
}

type Choice = [label: string, panel: ReactNode];

function Switcher({
  name,
  legend,
  choices,
  style = "",
}: {
  name: string;
  legend: string;
  choices: Choice[];
  style?: string;
}) {
  return (
    <fieldset className={`switcher ${style}`}>
      <legend className="sr-only">{legend}</legend>
      <div className="switcher-row">
        {choices.map(([label, panel], index) => (
          <div key={label} className="choice">
            <label>
              <input
                type="radio"
                aria-controls={`${name}-panel-${index}`}
                name={name}
                defaultChecked={index === 0}
                value={label}
              />
              {label}
            </label>
            <div id={`${name}-panel-${index}`} className="choice-body">
              {panel}
            </div>
          </div>
        ))}
      </div>
    </fieldset>
  );
}

function PlaySteps() {
  return (
    <button type="button" hidden className="play-steps">
      play demo ▷
    </button>
  );
}

function BriefDemo() {
  return (
    <div className="brief-demo">
      <div className="demo-top">
        <p className="plate-label">01 / 03 · Sketch</p>
        <PlaySteps />
      </div>
      <Switcher
        name="brief"
        legend="Follow the build"
        style="build-steps"
        choices={[
          [
            "Prompt",
            <div key="prompt" className="brief-copy">
              “Build a signup page for a <em>reading room.</em>”
            </div>,
          ],
          [
            "Plan",
            <ol key="plan" className="build-list">
              <li>Give the room a name.</li>
              <li>Add a place to enter an email.</li>
              <li>Preview the signup page.</li>
            </ol>,
          ],
          [
            "Preview",
            <div key="preview" className="mini-page">
              <label>
                Preview · edit the title
                <input
                  aria-label="Reading room title"
                  maxLength={32}
                  defaultValue="The Reading Room"
                />
              </label>
              <p>A quiet hour with a book, every Sunday.</p>
              <span>
                your email <b>join the list ↗</b>
              </span>
            </div>,
          ],
        ]}
      />
    </div>
  );
}

const clusters = [
  [
    84,
    77,
    "News",
    "A few accounts attract a lot of replies. Select the bridge to see how a post can reach another group.",
  ],
  [
    200,
    133,
    "Bridge",
    "One account replies in both groups. It connects discussions that would otherwise stay apart.",
  ],
  [
    316,
    80,
    "Shoppers",
    "People compare food prices here. A reply to a news account links those stories to a wider conversation.",
  ],
] as const;

function CommunityDemo() {
  return (
    <div className="community-demo">
      <p className="plate-label">02 / 03 &nbsp; · &nbsp; Sample network</p>
      <div className="network">
        <svg aria-hidden="true" viewBox="0 0 400 207">
          <path d="M84 77L200 133L316 80" fill="none" stroke="currentColor" strokeDasharray="4 4" />
          {clusters.map(([x, y, label], group) => (
            <g key={label} transform={`translate(${x} ${y})`}>
              {Array.from({ length: group === 1 ? 9 : 24 }, (_, i) => {
                const angle = i * 2.4;
                const radius = (group === 1 ? 30 : 36) + ((i * 13) % 37);
                const cx = Math.round(Math.cos(angle) * radius);
                const cy = Math.round(Math.sin(angle) * radius);
                return (
                  <g key={i}>
                    <path
                      d={`M0 0L${cx} ${cy}l${-cy / 3} ${cx / 3}Z`}
                      fill="none"
                      stroke="currentColor"
                      opacity=".25"
                    />
                    <circle cx={cx} cy={cy} r={2 + (i % 5)} fill="currentColor" />
                  </g>
                );
              })}
            </g>
          ))}
        </svg>
        <Switcher
          name="network"
          legend="Explore a community"
          style="node-map"
          choices={clusters.map(([, , label, copy]) => [label, <p key={label}>{copy}</p>])}
        />
      </div>
    </div>
  );
}

function CropDemo({ root }: { root: string }) {
  return (
    <div className="crop-demo">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        loading="lazy"
        src={root + "images/projects/agrimate-field-hero.webp"}
        alt="A farmer photographs a discolored chili leaf."
      />
      <div className="crop-phone">
        <p className="plate-label">03 / 03 · Demo</p>
        <Switcher
          name="crop"
          legend="Inspect an example crop photo"
          style="crop-steps"
          choices={[
            [
              "Camera",
              <div
                key="camera"
                className="viewfinder"
                style={{
                  backgroundImage: `url("${root}images/projects/agrimate-field-hero.webp")`,
                }}
              >
                <span>Frame the leaf</span>
              </div>,
            ],
            [
              "Scan leaf",
              <div key="result" className="crop-result">
                <small>Sample result</small>
                <b>Possible leaf spot</b>
                <span>Check nearby leaves for similar marks.</span>
              </div>,
            ],
          ]}
        />
      </div>
    </div>
  );
}

export function FeaturedWork({
  featured,
  count,
  root = "/",
}: {
  featured: ProjectMeta[];
  count: number;
  root?: string;
}) {
  const work = (slug = "") =>
    root ? "/work" + (slug ? "/" + slug : "") : "work/" + (slug ? slug + "/" : "") + "index.html";
  return (
    <section id="work" className="chapter chapter--work">
      <div className="page">
        <header className="section-head reveal">
          <p className="eyebrow">01 · selected projects</p>
          <h2 className="section-title">
            Three things <em>I helped build.</em>
          </h2>
        </header>
        {featured.map((p) => (
          <article key={p.slug} className="spread reveal">
            <div className="spread-text">
              <p className="plate-label">
                {p.company} · {p.year}
              </p>
              <h3>
                <a href={work(p.slug)}>{p.title}</a>
              </h3>
              <p>{p.lede}</p>
              <p>{p.description}</p>
              <a href={work(p.slug)} className="hand-link">
                read the field note →
              </a>
            </div>
            <div className="spread-plate">
              {p.slug === "prompt-to-product-agent-platform" ? (
                <BriefDemo />
              ) : p.slug === "socialabs" ? (
                <CommunityDemo />
              ) : p.slug === "agrimate" ? (
                <CropDemo root={root} />
              ) : (
                <em>{p.category}</em>
              )}
            </div>
          </article>
        ))}
        <div className="projects-foot reveal">
          <a className="hand-link" href={work()}>
            browse all {count} projects by topic →
          </a>
          <a className="lnk" href="https://github.com/daaffalbari">
            more experiments on GitHub ↗
          </a>
        </div>
      </div>
    </section>
  );
}

export function Architecture() {
  return (
    <div className="architecture">
      <div className="demo-top">
        <p className="plate-label">Inside a build</p>
        <PlaySteps />
      </div>
      <Switcher
        name="architecture"
        legend="Explore the agent platform"
        style="wiring"
        choices={[
          [
            "Agent",
            "Reads the brief and plans the next step. For the reading room, that means deciding what belongs on the signup page.",
          ],
          [
            "Tools",
            <div key="tools">
              The agent writes the page and runs it in an isolated environment to check the result.
              <code className="run-tool">write_file(&quot;index.html&quot;) → start_preview()</code>
            </div>,
          ],
          [
            "Storage",
            <div key="store">
              The workspace saves the page and records which steps finished.
              <code className="run-tool">index.html saved · checkpoint 01</code>
            </div>,
          ],
          [
            "Preview",
            <div key="artifact">
              The workspace opens the saved page. After a disconnect it can recover the latest state
              without running the tools again.
              <div className="run-result">
                <small>Page preview</small>
                <b>The Reading Room</b>
                <span>A quiet hour with a book, every Sunday.</span>
              </div>
            </div>,
          ],
        ]}
      />
    </div>
  );
}

const retrieval = [
  [
    "Farming",
    "Where did farmers test Agrimate?",
    "Agrimate · Impact",
    "Tested with more than 120 farmers in Garut district",
    "The team tested it in Garut district.",
    "agrimate",
  ],
  [
    "Networks",
    "How many groups did the network study find?",
    "SociaLabs · Social network analysis",
    "It identified 22 communities",
    "The study found 22 groups in the economic discussion network.",
    "socialabs",
  ],
  [
    "Missing evidence",
    "Was Agrimate tested in every province?",
    "Agrimate · Impact",
    "Tested with more than 120 farmers in Garut district",
    "The source mentions Garut only. It doesn’t establish nationwide testing.",
    "agrimate",
  ],
];

function Retrieval({ root }: { root: string }) {
  return (
    <Switcher
      name="retrieval"
      legend="Choose a sample question"
      choices={retrieval.map(([topic, question, source, excerpt, answer, slug]) => [
        topic,
        <div key={topic} className="retrieval">
          <h3>{question}</h3>
          <div>
            <p className="plate-label">Retrieved passage</p>
            <blockquote>“{excerpt}”</blockquote>
            <a className="lnk" href={root + "work/" + slug + (root ? "" : "/index.html")}>
              {source} ↗
            </a>
          </div>
          <div>
            <p className="plate-label">Answer from that passage</p>
            <p>{answer}</p>
          </div>
        </div>,
      ])}
    />
  );
}

function KnowledgeMap() {
  return (
    <div className="knowledge">
      <p>Follow the connections between a person, a project and a place.</p>
      <Switcher
        name="entities"
        legend="Select an entity"
        style="entity-map"
        choices={[
          [
            "Daffa",
            "I worked on the models for crop disease detection, planting advice and price prediction.",
          ],
          [
            "Agrimate",
            "The farming app combines image classification with planting and irrigation tools. Farmers in Garut tested it.",
          ],
          ["Garut", "The district where more than 120 farmers tested Agrimate."],
          [
            "CNN",
            "A convolutional neural network learns visual patterns that help classify crop photos.",
          ],
        ]}
      />
    </div>
  );
}

function ProjectSearch({ projects }: { projects: ProjectMeta[] }) {
  return (
    <form className="project-search" role="search" hidden>
      <label htmlFor="field-question">Search project notes on this device</label>
      <div>
        <input
          id="field-question"
          type="search"
          placeholder="Which projects use Python?"
          maxLength={150}
          required
        />
        <button className="hand-link" type="submit">
          find notes →
        </button>
      </div>
      <p role="status" />
      <ul>
        {projects.map(({ slug, title, category, company, stack, description, role }) => (
          <li hidden key={slug} data-keywords={[company, category, ...stack].join(" ")}>
            <a className="lnk" href={`work/${slug}/index.html`}>
              {title} ↗
            </a>
            <p>
              {role} · {description}
            </p>
          </li>
        ))}
      </ul>
    </form>
  );
}

export function Playground({
  onOpenChat,
  root = "/",
  searchProjects,
}: {
  onOpenChat?: () => void;
  root?: string;
  searchProjects?: ProjectMeta[];
}) {
  return (
    <section className="chapter lab" id="playground">
      <div className="page">
        <header className="section-head">
          <p className="eyebrow">02 · AI playground</p>
          <h2 className="section-title">
            Under <em>the hood.</em>
          </h2>
          <p>Try a few interactive examples. These use prepared data and run in your browser.</p>
        </header>
        <Switcher
          name="lab"
          legend="Choose a demonstration"
          style="lab-tabs"
          choices={[
            [
              "Explore RAG",
              <div key="rag">
                <p className="lab-intro">
                  Retrieval-augmented generation (RAG) starts with a question, looks up a relevant
                  passage and uses it to answer. Pick an example.
                </p>
                <Retrieval root={root} />
              </div>,
            ],
            [
              "Agent run",
              <div key="agent">
                <h3>Build a reading room signup page.</h3>
                <Architecture />
              </div>,
            ],
            ["Knowledge graph", <KnowledgeMap key="graph" />],
            [
              "Ask my agent",
              <div key="ask" className="ask-demo">
                <h3>What would you like to know?</h3>
                <Switcher
                  name="questions"
                  legend="Prepared answers about Daffa"
                  choices={[
                    [
                      "Current role",
                      "I’m an AI engineer and researcher at PT. Indonesia Indicator. I work on agent runtimes and the infrastructure behind them.",
                    ],
                    [
                      "Research",
                      "I co-authored research on how retrieved evidence can help a model answer questions about election discussions. Read the SociaLabs field note for the details.",
                    ],
                    [
                      "Early work",
                      "At UNIKOM CODELABS I worked on social analytics, crop disease detection and a poultry barn monitor.",
                    ],
                  ]}
                />
                {searchProjects && <ProjectSearch projects={searchProjects} />}
                {onOpenChat ? (
                  <button type="button" className="hand-link" onClick={onOpenChat}>
                    open live chat →
                  </button>
                ) : (
                  <a className="hand-link" href="#contact">
                    ask Daffa another question →
                  </a>
                )}
              </div>,
            ],
          ]}
        />
      </div>
    </section>
  );
}

export function Lessons() {
  return (
    <div className="lessons">
      <details>
        <summary>A frozen preview can hide a finished build.</summary>
        <p>
          When the connection drops, I check the saved files and the last completed step before
          retrying a tool. Otherwise the same edit can run twice.
        </p>
      </details>
      <details>
        <summary>A confident answer can outrun its sources.</summary>
        <p>
          In the SociaLabs research, we narrowed each question, retrieved passages and asked the
          model to flag gaps. A topic label alone can’t tell you what people said.
        </p>
      </details>
    </div>
  );
}

export function PullQuote() {
  return (
    <figure className="pull-quote">
      <div className="page">
        <blockquote>
          “A model is only useful if someone can actually use it <em>in the field.</em>”
        </blockquote>
        <figcaption>From my first lab · UNIKOM CODELABS</figcaption>
      </div>
    </figure>
  );
}
