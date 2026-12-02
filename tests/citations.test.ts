import { createMarkdownProcessor } from '@astrojs/markdown-remark';
import { expect, test, vi } from 'vitest';
import { rehypePlugins } from '../markdown.config.mjs';

async function render(md: string, frontmatter: Record<string, unknown> = {}) {
  const processor = await createMarkdownProcessor({ rehypePlugins, gfm: true });
  return (await processor.render(md, { frontmatter })).code;
}

const text = (html: string) => html.replace(/<[^>]+>/g, '');

test('parenthetical', async () => {
  const html = await render('Survival varies [@sasson2010].');
  expect(text(html)).toContain('(Sasson et al., 2010)');
  expect(html).toMatch(/<a href="#[^"]*sasson2010[^"]*"/);
  expect(html).toMatch(/id="refs"/);
  expect(html).toContain('Predictors of Survival From Out-of-Hospital Cardiac Arrest');
  expect(html.indexOf('id="refs"')).toBeGreaterThan(html.indexOf('Survival varies'));
});

test('locator', async () => {
  const html = await render('See [@sasson2010, p. 4].');
  expect(text(html)).toContain('(Sasson et al., 2010, p. 4)');
});

test('narrative', async () => {
  const html = await render('As @sasson2010 showed, it varies.');
  expect(text(html)).toContain('Sasson et al. (2010)');
});

test('with footnotes', async () => {
  const html = await render('A claim[^1] and a source [@sasson2010].\n\n[^1]: A note.');
  expect(html).toContain('class="footnotes"');
  expect(html).toContain('id="refs"');
  expect(html.indexOf('id="refs"')).toBeGreaterThan(html.indexOf('class="footnotes"'));
});

test('leaves @handles and emails alone', async () => {
  const warn = vi.spyOn(console, 'warn');
  const err = vi.spyOn(console, 'error');
  const html = await render('follow @samuelkordik or write to mail@example.com');
  expect(text(html)).toContain('follow @samuelkordik or write to mail@example.com');
  expect(html).not.toContain('id="refs"');
  expect(warn).not.toHaveBeenCalled();
  expect(err).not.toHaveBeenCalled();
});

test('unknown key is left as text without warning', async () => {
  const warn = vi.spyOn(console, 'warn');
  const html = await render('Cited [@nobody1999] here.');
  expect(text(html)).toContain('[@nobody1999]');
  expect(html).not.toContain('id="refs"');
  expect(warn).not.toHaveBeenCalled();
});

test('no citations, no section', async () => {
  const html = await render('Plain text.');
  expect(html).not.toContain('id="refs"');
  expect(html).not.toContain('references');
});

test('per-post bibliography frontmatter adds to the global file', async () => {
  const html = await render('Both [@sasson2010; @doe2020].', { bibliography: 'tests/fixtures/extra.bib' });
  const t = text(html);
  expect(t).toContain('A Fixture Book');
  expect(t).toContain('Predictors of Survival');
});
