import Markdoc, { Tag, type Node, type RenderableTreeNode } from "@markdoc/markdoc";
import React from "react";
import { researchVisualConfig } from "./research-visuals.mjs";

/**
 * Markdoc transforms a document into a root <article> Tag. Unwrap its children
 * so they sit directly inside `.prose` — the editorial styles rely on direct
 * children (`> * + *`, `> p:first-of-type` drop cap).
 */
function renderChildren(children: RenderableTreeNode[]): React.ReactNode {
  return Markdoc.renderers.react(children, React);
}

/**
 * Renders a Keystatic Markdoc field (returned as `{ node }` from the reader)
 * into React. Wrap the output in a `.prose` container to pick up the editorial
 * blog styling defined in globals.css.
 */
export function renderMarkdoc(node: Node): React.ReactNode {
  const renderable = Markdoc.transform(node, researchVisualConfig);
  return renderChildren(Tag.isTag(renderable) ? renderable.children : [renderable]);
}

export interface MarkdocStoryParts {
  before: React.ReactNode;
  after: React.ReactNode | null;
  /** Number of chapters before the split, so the after part keeps counting. */
  afterChapterStart: number;
}

function plainText(node: unknown): string {
  if (typeof node === "string") return node;
  if (Array.isArray(node)) return node.map(plainText).join("");
  if (node && typeof node === "object" && "children" in node) {
    return plainText((node as { children?: unknown }).children ?? []);
  }
  return "";
}

/**
 * Case-study variant of `renderMarkdoc`: optionally splits the document before
 * a top-level H2 so the page can slot the film plate between two chapters
 * (e.g. after "Process", before "Impact"). If the heading is absent the whole
 * body renders in `before` and `after` is null.
 */
export function renderMarkdocStory(
  node: Node,
  splitHeading?: string
): MarkdocStoryParts {
  const renderable = Markdoc.transform(node, researchVisualConfig);

  if (!splitHeading || !Tag.isTag(renderable)) {
    return {
      before: renderChildren(Tag.isTag(renderable) ? renderable.children : [renderable]),
      after: null,
      afterChapterStart: 0,
    };
  }

  const children = renderable.children;
  const isChapter = (child: unknown) =>
    Tag.isTag(child) && child.name === "h2";
  const splitAt = children.findIndex(
    (child) =>
      isChapter(child) &&
      plainText(child).trim().toLowerCase() === splitHeading.toLowerCase()
  );

  if (splitAt <= 0) {
    return {
      before: renderChildren(children),
      after: null,
      afterChapterStart: 0,
    };
  }

  return {
    before: renderChildren(children.slice(0, splitAt)),
    after: renderChildren(children.slice(splitAt)),
    afterChapterStart: children.slice(0, splitAt).filter(isChapter).length,
  };
}
