import { groupProjectsByTopic } from "./project-topics.mjs";

// Short labels and shared engineering problems are editorial annotations.
// RAG also appears in the AgentOS and WhatsApp case studies' implementation notes.
/** @type {Record<string, string[]>} */
const annotations = {
  "prompt-to-product-agent-platform": ["App builder", "Session recovery", "Content generation"],
  "agent-runtime-agentos": ["AgentOS", "Session recovery", "Agent orchestration"],
  "whatsapp-multi-agent-service": ["WhatsApp", "Agent orchestration", "Messaging"],
  "configuration-sub-agent-services": ["Sub-agents", "Agent orchestration"],
  "research-harness-sso-session-continuity": ["Research SSO", "Session recovery", "Access control"],
  "api-key-management-platform": ["API keys", "Access control"],
  "ai-book-production-pipeline": ["Book pipeline", "Content generation", "Publishing"],
  "visual-content-agent-api": ["Visual API", "Content generation", "Publishing"],
  "report-automation-studio": ["Report studio", "Publishing", "Data visualization"],
  "collaborative-ai-document-workspace": ["Shared docs", "Access control", "Messaging"],
  socialabs: ["SociaLabs", "Data visualization", "Evidence retrieval"],
  "feasibility-study-generator": ["Feasibility", "Agent orchestration", "Publishing"],
  "geospatial-intelligence-dashboards": ["Geospatial", "Mapping", "Data visualization"],
  "knowledge-graph-reasoning": ["Graph queries", "Evidence retrieval", "Knowledge modeling"],
  "ontology-framework-builder": ["Ontology", "Knowledge modeling", "Agent orchestration"],
  "visual-report-graph-services": ["Visual reports", "Data visualization", "Mapping"],
  "field-monitoring-mobile-app": ["Field monitor", "Mapping", "Field monitoring"],
  agrimate: ["Agrimate", "Image classification", "Field monitoring"],
  mainchick: ["MainChick", "Field monitoring"],
  "peaky-blinder": ["Peaky Blinder", "Health guidance"],
  opet: ["OPet", "Image classification", "Mapping"],
  aidscare: ["Aidscare", "Health guidance"],
};

/** @type {Record<string, string>} */
const hubNames = {
  "ai-platforms": "Agents",
  "content-automation": "Publishing",
  "data-research": "Research",
  "applied-ml": "Applied ML",
};

/** @param {{slug:string, stack:string[]}} project */
function technologies(project) {
  const tools = project.stack
    .flatMap((entry) => entry.split(/\s+[/+]\s+/))
    .map((name) =>
      name
        .replace(/^(Python|React|Next\.js|Pydantic|Expo|React Native) v?\d.*$/, "$1")
        .replace(/^Mapbox GL( JS)?$/, "Mapbox")
        .replace(/^Android Gradle$/, "Android")
        .replace(/^Agent SDK .*/, "Agent SDK")
        .replace(/^SQLAlchemy .*/, "SQLAlchemy"),
    );
  if (["agent-runtime-agentos", "whatsapp-multi-agent-service"].includes(project.slug))
    tools.push("RAG");
  return [...new Set(tools)];
}

/** @param {Array<import("./projects").ProjectMeta>} projects */
export function mapProjects(projects) {
  return groupProjectsByTopic(projects).flatMap(({ id, label, featured, compact }) =>
    [...featured, ...compact].map(({ slug, title, description, year, company, kind, stack }) => {
      const [name, ...problems] = annotations[slug] ?? [title.slice(0, 13)];
      return {
        slug,
        title,
        description,
        year,
        company,
        kind,
        name,
        problems,
        topic: label,
        hub: hubNames[id] ?? label,
        tools: technologies({ slug, stack }),
      };
    }),
  );
}

/** @typedef {ReturnType<typeof mapProjects>[number]} Star */
/** @param {Star} a @param {Star} b */
export function sharedLinks(a, b) {
  return [
    ...a.problems.filter((p) => b.problems.includes(p)),
    ...a.tools.filter((t) => b.tools.includes(t)),
    ...(a.topic === b.topic ? [a.topic] : []),
    ...(a.company && a.company === b.company ? [a.company] : []),
  ];
}

/** Shortest path in the undirected graph of shared project attributes.
 * @template {Star} T
 * @param {T[]} stars @param {T} start @param {T} end
 * @returns {T[]} */
export function tracePath(stars, start, end) {
  const queue = [[start]];
  const visited = new Set([start.slug]);
  for (const path of queue) {
    const last = path[path.length - 1];
    if (last.slug === end.slug) return path;
    for (const candidate of stars) {
      if (visited.has(candidate.slug) || !sharedLinks(last, candidate).length) continue;
      visited.add(candidate.slug);
      queue.push([...path, candidate]);
    }
  }
  return [];
}
