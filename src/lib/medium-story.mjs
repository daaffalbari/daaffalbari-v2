import Markdoc from "@markdoc/markdoc";
import { researchVisualConfig } from "./research-visuals.mjs";

function absolute(value, base) {
  const url = new URL(value, base);
  if (!["http:", "https:", "mailto:"].includes(url.protocol)) {
    throw new Error("Unsupported URL in article");
  }
  return url.href;
}

export function mediumStory(meta, node, origin) {
  const canonicalUrl = new URL("/blog/" + meta.slug, origin).href;
  const doc = Markdoc.transform(node, researchVisualConfig);
  const tag = (name, attrs, children = []) => new Markdoc.Tag(name, attrs, children);
  const parts = [tag("h1", {}, [meta.title])];
  if (meta.coverImage) {
    const src = absolute(meta.coverImage, new URL("/images/blog/", origin));
    parts.push(tag("img", { src, alt: meta.coverAlt || meta.title }));
  }

  function convert(item) {
    if (!Markdoc.Tag.isTag(item)) return item;
    const attrs = { ...item.attributes };
    if (item.name === "iframe") {
      return tag("p", {}, [
        tag("a", { href: absolute(attrs.src, canonicalUrl) }, [attrs.title + " (interactive demo)"]),
      ]);
    }
    if (attrs.href) attrs.href = absolute(attrs.href, canonicalUrl);
    if (attrs.src) attrs.src = absolute(attrs.src, canonicalUrl);
    return tag(item.name, attrs, item.children.map(convert));
  }

  parts.push(...doc.children.map(convert));
  parts.push(tag("p", {}, [tag("a", { href: canonicalUrl }, ["Read the original article on my website."])]));
  return {
    title: meta.title,
    canonicalUrl,
    contentFormat: "html",
    content: Markdoc.renderers.html(parts),
    tags: [...new Set(meta.tags || [])].filter((t) => t && t.length <= 25).slice(0, 3),
    publishStatus: "public",
    notifyFollowers: false,
  };
}
