const topics = [
  {
    id: "ai-platforms",
    label: "AI Agents & Platforms",
    note: "Agent workspaces, runtime infrastructure, and integrations.",
    slugs: [
      "prompt-to-product-agent-platform",
      "agent-runtime-agentos",
      "whatsapp-multi-agent-service",
      "configuration-sub-agent-services",
      "research-harness-sso-session-continuity",
      "api-key-management-platform",
    ],
  },
  {
    id: "content-automation",
    label: "Documents & Content Automation",
    note: "Systems for creating, editing, and delivering documents and visuals.",
    slugs: [
      "ai-book-production-pipeline",
      "visual-content-agent-api",
      "report-automation-studio",
      "collaborative-ai-document-workspace",
    ],
  },
  {
    id: "data-research",
    label: "Data, Research & Decision Tools",
    note: "Research, knowledge graphs, dashboards, and field data.",
    slugs: [
      "socialabs",
      "feasibility-study-generator",
      "geospatial-intelligence-dashboards",
      "knowledge-graph-reasoning",
      "ontology-framework-builder",
      "visual-report-graph-services",
      "field-monitoring-mobile-app",
    ],
  },
  {
    id: "applied-ml",
    label: "Applied ML & Mobile Apps",
    note: "Mobile prototypes for agriculture, healthcare, and pet adoption.",
    slugs: ["agrimate", "mainchick", "peaky-blinder", "opet", "aidscare"],
  },
];

const startingPoints = [
  {
    slug: "prompt-to-product-agent-platform",
    lede: "An agent workspace that turns a brief into an editable app, document, or other artifact.",
    description: "I contributed to the backend, agent runtime, and live updates that carry a build from plan to preview.",
  },
  {
    slug: "socialabs",
    lede: "A social analytics workspace for exploring topics, sentiment, and conversations.",
    description: "I worked on the AI layer and co-authored research on retrieval-backed answers.",
  },
  {
    slug: "agrimate",
    lede: "A farming assistant for checking crops, planning watering, and tracking market prices.",
    description: "I focused on the models for crop disease, planting recommendations, and price prediction.",
  },
];

/** @template {{ slug: string }} Project @param {Project[]} projects */
export function groupProjectsByTopic(projects) {
  const bySlug = new Map(projects.map((project) => [project.slug, project]));
  const groups = topics.flatMap(({ id, label, note, slugs }) => {
    const [lead, ...rest] = slugs.flatMap((slug) => {
      const project = bySlug.get(slug);
      return project ? [project] : [];
    });
    return lead ? [{ id, label, note, featured: [lead], compact: rest }] : [];
  });
  const assigned = new Set(topics.flatMap((topic) => topic.slugs));
  const other = projects.filter((project) => !assigned.has(project.slug));
  if (other.length) {
    groups.push({ id: "other-work", label: "Other Work", note: "", featured: [], compact: other });
  }
  return groups;
}

/** @template {{ slug: string; featured: boolean }} Project @param {Project[]} projects */
export function getProjectStartingPoints(projects) {
  const bySlug = new Map(projects.map((project) => [project.slug, project]));
  const selected = startingPoints.flatMap(({ slug, lede, description }) => {
    const project = bySlug.get(slug);
    return project ? [{ ...project, lede, description }] : [];
  });
  const selectedSlugs = new Set(selected.map((project) => project.slug));
  const fallback = projects.filter((project) => project.featured && !selectedSlugs.has(project.slug));
  return [...selected, ...fallback].slice(0, startingPoints.length).map((project) => ({ ...project, metrics: [] }));
}

export const projectSlugs = topics.flatMap(topic => topic.slugs);
