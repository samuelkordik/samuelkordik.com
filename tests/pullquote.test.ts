import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { expect, test } from 'vitest';
import PullQuote from '../src/components/PullQuote.astro';

async function render(props: Record<string, unknown>) {
  const container = await AstroContainer.create();
  return container.renderToString(PullQuote, { props, slots: { default: 'Quoted words' } });
}

test('no cite is hidden from screen readers', async () => {
  const html = await render({});
  expect(html).toContain('<aside class="pullquote" aria-hidden="true">');
  expect(html).toContain('Quoted words');
  expect(html).not.toContain('<cite>');
});

test('cite is read aloud', async () => {
  const html = await render({ cite: 'Jane Doe' });
  expect(html).not.toContain('aria-hidden');
  expect(html).toContain('<figure');
  expect(html).toContain('<blockquote');
  expect(html).toMatch(/<figcaption[^>]*>[\s\S]*<cite>Jane Doe<\/cite>/);
});
