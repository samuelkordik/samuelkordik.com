import { existsSync, readFileSync } from 'node:fs';
import { defineHastPlugin } from 'satteri';
import rehypeCitation from 'rehype-citation';

// Astro 7's default Markdown/MDX processor is Sätteri. Adding legacy `rehypePlugins` silently
// switches the whole site to the unified/remark pipeline, whose smartypants turns an opening
// quote after an inline JSX element (`<dt>SSH</dt><dd>"Secure Shell"...`) into a closing one.
// So citations run as a Sätteri hast plugin that hands the candidate text to rehype-citation.

const GLOBAL_BIB = 'src/data/references.bib'; // relative to the project root (cwd of build and Vitest)
const SKIP = new Set(['code', 'pre', 'script', 'style']);

function collectTextNodes(node, out) {
  for (const child of node.children ?? []) {
    if (child.type === 'text') {
      if (child.value.includes('@')) out.push(child);
    } else if (child.type === 'element' && SKIP.has(child.tagName)) {
      continue;
    } else {
      collectTextNodes(child, out);
    }
  }
}

// rehype-citation gives up on a paragraph's narrative `@key` citations once it meets an `@handle`
// that is not a key. Keep such handles out of its sight by splitting the text around them.
const bibKeys = (files) => {
  const keys = new Set();
  for (const f of files) {
    for (const m of readFileSync(f, 'utf8').matchAll(/@\w+\s*\{\s*([^,\s]+)\s*,/g)) keys.add(m[1]);
  }
  return keys;
};
const HANDLE = /(?<![\w@])@[\w:.-]*\w/g;
function splitAtUnknownHandles(value, keys) {
  const parts = [];
  let last = 0;
  for (const m of value.matchAll(HANDLE)) {
    const inBracket = value[m.index - 1] === '[' || value[m.index - 1] === ';' || value[m.index - 1] === ' ' && /\[[^\]]*$/.test(value.slice(0, m.index));
    if (keys.has(m[0].slice(1)) || inBracket) continue;
    if (m.index > last) parts.push({ cite: value.slice(last, m.index) });
    parts.push({ literal: m[0] });
    last = m.index + m[0].length;
  }
  if (last < value.length) parts.push({ cite: value.slice(last) });
  return parts;
}

// Long URLs/DOIs otherwise break wherever the line ends (leaving a lone last digit). Offer
// break points after "/" and "." inside URLs instead.
function addUrlBreaks(node) {
  node.children = (node.children ?? []).flatMap((child) => {
    if (child.type === 'element') { addUrlBreaks(child); return [child]; }
    if (child.type !== 'text' || !/https?:\/\//.test(child.value)) return [child];
    return child.value.split(/(https?:\/\/\S+)/).flatMap((part) => {
      if (!/^https?:\/\//.test(part)) return part ? [{ type: 'text', value: part }] : [];
      return part.split(/(?<=[/.])/).flatMap((seg, i, a) => [
        { type: 'text', value: seg },
        ...(i < a.length - 1 ? [{ type: 'element', tagName: 'wbr', properties: {}, children: [] }] : []),
      ]);
    });
  });
}

export const citations = defineHastPlugin({
  name: 'site-citations',
  async after(root, ctx) {
    const nodes = [];
    collectTextNodes(root, nodes);
    if (!nodes.length) return;

    // NOTE: depends on Sätteri's internal `ctx.data.astro.frontmatter` (set by @astrojs/markdown-satteri);
    // tests/pipeline.test.ts fails if an Astro/Sätteri upgrade moves it.
    const extra = ctx.data?.astro?.frontmatter?.bibliography;
    // A missing file (e.g. a post whose `bibliography:` points nowhere yet) is skipped, not fatal:
    // a post that cites nothing must still build, and a cited key it would have held stays plain text.
    const bibFiles = [GLOBAL_BIB, ...(extra ? (Array.isArray(extra) ? extra : [extra]) : [])].filter((f) => existsSync(f));
    const keys = bibKeys(bibFiles);

    // One synthetic tree (a <p> per piece of candidate text) so the bibliography is built once.
    const plans = nodes.map((n) => splitAtUnknownHandles(n.value, keys));
    const pieces = [];
    for (const parts of plans) for (const part of parts) if ('cite' in part) { part.p = pieces.length; pieces.push(part.cite); }
    const synthetic = {
      type: 'root',
      children: pieces.map((v) => ({ type: 'element', tagName: 'p', properties: {}, children: [{ type: 'text', value: v }] })),
    };
    const file = { cwd: process.cwd(), data: {} };
    await rehypeCitation({ bibliography: bibFiles, csl: 'apa', linkCitations: true })(synthetic, file);

    const paragraphs = synthetic.children.filter((c) => c.type === 'element' && c.tagName === 'p');
    const refs = synthetic.children.find((c) => c.type === 'element' && c.properties?.id === 'refs');
    if (!refs) return; // nothing was cited: leave every text node untouched
    nodes.forEach((n, i) => {
      const kids = plans[i].flatMap((part) =>
        'literal' in part ? [{ type: 'text', value: part.literal }] : (paragraphs[part.p]?.children ?? []),
      );
      const same = kids.length > 0 && kids.every((k) => k.type === 'text') && kids.map((k) => k.value).join('') === n.value;
      if (!same) ctx.replaceNode(n, kids);
    });
    addUrlBreaks(refs);
    ctx.appendChild(root, refs);
  },
});
