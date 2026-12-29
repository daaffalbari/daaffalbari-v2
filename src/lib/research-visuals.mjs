import Markdoc from "@markdoc/markdoc";

export const researchVisuals = [
  { label: "Compare two attention heads for the word “its”", value: "attention-heads", height: 348 },
  { label: "Topic coherence comparison", value: "topic-coherence" },
  { label: "Community network explorer", value: "community-network" },
  { label: "OPet breed classifier walkthrough", value: "opet-breed-classifier", height: 510 },
  { label: "Agent run walkthrough", value: "agent-run-walkthrough", height: 510 },
];

export const researchVisualConfig = {
  tags: {
    researchVisual: {
      selfClosing: true,
      attributes: {
        visual: {
          type: String,
          required: true,
          matches: researchVisuals.map(({ value }) => value),
        },
      },
      transform(node) {
        const visual = researchVisuals.find(({ value }) => value === node.attributes.visual);
        if (!visual) return null;

        return new Markdoc.Tag("iframe", {
          src: `../../research/${visual.value}.html`,
          title: visual.label,
          width: "100%",
          height: visual.height ?? 450,
          loading: "lazy",
          sandbox: "",
        });
      },
    },
  },
};
