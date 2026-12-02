import rehypeCitation from 'rehype-citation';

// rehype-citation inserts the References block before the footnotes section.
// Move it to the very end so the order is body, footnotes, References.
function rehypeRefsLast() {
  return (tree) => {
    const i = tree.children.findIndex((n) => n.type === 'element' && n.properties?.id === 'refs');
    if (i !== -1 && i !== tree.children.length - 1) {
      tree.children.push(...tree.children.splice(i, 1));
    }
  };
}

const GLOBAL_BIB = 'src/data/references.bib';

// rehype-citation lets `options.bibliography` win over a post's `bibliography:` frontmatter.
// Merge instead: the global file plus any extra file(s) named in the post's frontmatter.
function rehypeCitationWithPostBib(options) {
  const base = rehypeCitation(options);
  return (tree, file) => {
    const extra = file.data?.astro?.frontmatter?.bibliography ?? file.data?.frontmatter?.bibliography;
    if (!extra) return base(tree, file);
    const bibliography = [GLOBAL_BIB, ...(Array.isArray(extra) ? extra : [extra])];
    return rehypeCitation({ ...options, bibliography })(tree, file);
  };
}

// Paths are relative to the project root (the cwd for `astro build` and Vitest).
export const rehypePlugins = [
  [rehypeCitationWithPostBib, { bibliography: GLOBAL_BIB, csl: 'apa', linkCitations: true }],
  rehypeRefsLast,
];
