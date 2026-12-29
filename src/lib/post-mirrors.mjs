// Medium generates its own slug. Prefer the portfolio article when titles match.
function titleKey(title) {
  return title.normalize("NFKC").toLowerCase().replace(/[‘’]/g, "'").replace(/\s+/g, " ").trim();
}

/** @param {{slug: string, title: string}[]} cms
 * @param {{slug?: string, title: string}} post */
export function isMirror(cms, post) {
  return cms.some((entry) =>
    (post.slug && entry.slug === post.slug) || titleKey(entry.title) === titleKey(post.title)
  );
}
