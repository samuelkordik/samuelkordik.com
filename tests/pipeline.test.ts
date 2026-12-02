import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { expect, test } from 'vitest';
import config from '../astro.config.mjs';
import mdxRenderer from '@astrojs/mdx/server.js';
import Cite from './fixtures/cite.mdx';

test('config uses the Satteri processor and no legacy plugin lists', () => {
  // markdown.rehypePlugins/remarkPlugins silently switch Astro 7 to the unified pipeline,
  // which mis-curls quotes after inline JSX (the "Secure Shell" regression).
  const md = config.markdown as Record<string, any>;
  expect(md.processor?.name).toBe('satteri');
  expect(md.rehypePlugins).toBeUndefined();
  expect(md.remarkPlugins).toBeUndefined();
});

test('MDX through the real pipeline: quotes, citations, per-post bibliography', async () => {
  const container = await AstroContainer.create();
  container.addServerRenderer({ name: '@astrojs/mdx', renderer: mdxRenderer });
  const html = await container.renderToString(Cite);
  expect(html).toContain('<dd>“Secure Shell”: a way.</dd>');
  expect(html).toContain('Follow @samuelkordik.');
  // the .mdx frontmatter `bibliography:` is picked up (relies on satteri's ctx.data.astro.frontmatter)
  expect(html).toContain('A Fixture Book');
  expect(html).toContain('Predictors of Survival');
  expect(html).toContain('id="refs"');
});
