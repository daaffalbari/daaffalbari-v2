import { CareerContact } from "../JournalPages";
import { artNotes } from "../Notebook";
import Link from "next/link";
import type { ProjectMeta } from "@/lib/projects";
import {
  AgentStackDoodle,
  CurlArrow,
  EyeScanDoodle,
  LabBoardDoodle,
  PetPhoneDoodle,
  Underline,
} from "@/components/Doodles";

interface JournalTimelineProps {
  projects: ProjectMeta[];
}

type MilestoneArt = "lab" | "pet" | "eye" | "stack";

interface MilestoneStat {
  value: string;
  label: string;
}

interface Milestone {
  id: string;
  year: string;
  period: string;
  tag: string;
  tone: "violet" | "amber" | "rose" | "blue";
  kicker: string;
  headline: string;
  accent: string;
  story: string;
  stats?: MilestoneStat[];
  projectSlugs: string[];
  art: MilestoneArt;
  current?: boolean;
}

const milestones: Milestone[] = [
  {
    id: "unikom",
    year: "2021",
    period: "Jul 2021 — Oct 2024",
    tag: "#ML",
    tone: "violet",
    kicker: "UNIKOM CODELABS · DATA SCIENTIST",
    headline: "My first real lab for shipping ML beyond the notebook.",
    accent: "shipping ML beyond the notebook",
    story:
      "I worked on social analytics, crop disease detection, and a poultry barn monitor — three very different problems that taught me the same lesson: a model is only useful if someone can actually use it in the field.",
    projectSlugs: ["agrimate", "mainchick", "socialabs"],
    art: "lab",
  },
  {
    id: "bangkit",
    year: "2023",
    period: "Feb 2023 — Jul 2023",
    tag: "#ML",
    tone: "amber",
    kicker: "BANGKIT ACADEMY · MACHINE LEARNING ENGINEER",
    headline:
      "Built OPet — an adoption app that matches pets to your actual lifestyle, not just the cutest photo.",
    accent: "OPet",
    story:
      "A competitive program run with mentors from Google, Tokopedia, and Gojek. I joined a cross-functional team, shipped a production-minded Android + ML project, and got TensorFlow Developer Certified — with a breed classifier that hit 98% accuracy.",
    projectSlugs: ["opet"],
    art: "pet",
  },
  {
    id: "openeye",
    year: "2024",
    period: "2024 · project chapter",
    tag: "#HEALTH",
    tone: "rose",
    kicker: "OPENEYE · AI/ML ENGINEER",
    headline: "A phone-camera screening flow that flags early signs of diabetic eye disease.",
    accent: "early signs of diabetic eye disease",
    story:
      "Not everyone can reach an eye specialist. With the OpenEye team I worked on Peaky Blinder — and a plain-language chatbot to help people understand what the result means and what to do next. It earned Runner-up and Audience Award at COMPFEST AI Innovation Challenge 2024 and reached the Gemastik national finals.",
    projectSlugs: ["peaky-blinder"],
    art: "eye",
  },
  {
    id: "indicator",
    year: "2025",
    period: "Jan 2025 — present",
    tag: "#LLM",
    tone: "blue",
    kicker: "PT. INDONESIA INDICATOR · AI ENGINEER / RESEARCHER",
    headline: "Building the platforms that turn model output into products teams can actually use.",
    accent: "products teams can actually use",
    story:
      "I work across agent runtimes, generation services, knowledge systems, and document pipelines — giving teams places to plan, produce, edit, and ship real artifacts instead of stopping at a chat reply.",
    stats: [
      { value: "7+", label: "creation surfaces in one agent workspace" },
      { value: "10+", label: "visual formats in one content API" },
    ],
    projectSlugs: [
      "prompt-to-product-agent-platform",
      "ai-book-production-pipeline",
      "visual-content-agent-api",
      "feasibility-study-generator",
    ],
    art: "stack",
    current: true,
  },
];

const ART: Record<MilestoneArt, typeof LabBoardDoodle> = {
  lab: LabBoardDoodle,
  pet: PetPhoneDoodle,
  eye: EyeScanDoodle,
  stack: AgentStackDoodle,
};

function renderHeadline(headline: string, accent: string) {
  const index = headline.indexOf(accent);
  if (index === -1) return headline;
  return (
    <>
      {headline.slice(0, index)}
      <span className="milestone__mark">{accent}</span>
      {headline.slice(index + accent.length)}
    </>
  );
}

export function JournalTimeline({ projects }: JournalTimelineProps) {
  const bySlug = new Map(projects.map((project) => [project.slug, project]));

  return (
    <section id="story" className="chapter chapter--story">
      <div className="page">
        <header className="section-head section-head--story reveal">
          <p className="eyebrow">04 · the journey, one page at a time</p>
          <div className="story-head">
            <h2 className="section-title story-title">
              How I got <em>here</em>.
              <Underline className="section-title__underline" />
            </h2>
            <p className="story-head__note">
              psst! I was doing AI before it was cool
              <CurlArrow className="story-head__arrow" />
            </p>
          </div>
        </header>

        <ol className="timeline">
          <svg className="timeline__line" viewBox="0 0 24 1000" preserveAspectRatio="none" aria-hidden>
            <path
              d="M12 0 C 3 150, 21 280, 12 420 C 4 570, 20 700, 12 840 C 7 910, 13 960, 12 1000"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
            />
          </svg>

          {milestones.map((milestone) => {
            const linked = milestone.projectSlugs
              .map((slug) => bySlug.get(slug))
              .filter((project): project is ProjectMeta => Boolean(project));
            const Art = ART[milestone.art];

            return (
              <li
                key={milestone.id}
                id={milestone.id}
                className={`milestone milestone--${milestone.tone} reveal`}
              >
                <div className="milestone__rail">
                  <span className="milestone__dot" aria-hidden />
                  <span className="milestone__year">{milestone.year}</span>
                  <span className="milestone__period">{milestone.period}</span>
                  <span className="milestone__tag">{milestone.tag}</span>
                  {milestone.current && <span className="milestone__current">currently</span>}
                </div>

                <div className="milestone__content">
                  <p className="milestone__kicker">{milestone.kicker}</p>
                  <h3 className="milestone__title">
                    {renderHeadline(milestone.headline, milestone.accent)}
                  </h3>
                  <details className="fold">
                    <summary>Story and projects</summary>
                    <p className="milestone__story">{milestone.story}</p>

                    {milestone.stats && (
                      <dl className="milestone__stats">
                        {milestone.stats.map((stat) => (
                          <div key={stat.label}>
                            <dt className="milestone__stat-value">{stat.value}</dt>
                            <dd className="milestone__stat-label">{stat.label}</dd>
                          </div>
                        ))}
                      </dl>
                    )}

                    {linked.length > 0 && (
                      <div className="milestone__links">
                        {linked.map((project) => (
                          <Link
                            key={project.slug}
                            href={`/work/${project.slug}`}
                            className="milestone__link"
                          >
                            Read {project.title}
                            <span aria-hidden>↗</span>
                          </Link>
                        ))}
                        {milestone.id === "indicator" && (
                          <Link href="/work" className="milestone__link">
                            Browse all projects by topic
                            <span aria-hidden>→</span>
                          </Link>
                        )}
                      </div>
                    )}
                  </details>
                </div>

                <details className="milestone__art" data-parallax="0.02">
                  <summary>
                    <Art />
                    <span>margin note</span>
                  </summary>
                  <p>{artNotes[milestone.art]}</p>
                </details>
              </li>
            );
          })}
        </ol>
        <CareerContact />
      </div>
    </section>
  );
}
