import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { expect, test } from 'vitest';
import Callout from '../src/components/Callout.astro';

async function render(props: Record<string, unknown>, body = 'Body text') {
  const container = await AstroContainer.create();
  return container.renderToString(Callout, { props, slots: { default: body } });
}

test('renders note by default', async () => {
  const html = await render({});
  expect(html).toContain('class="callout"');
  expect(html).toContain('data-type="note"');
  expect(html).toMatch(/visually-hidden[^>]*>\s*Note:/);
  expect(html).toContain('<svg');
  expect(html).toContain('aria-hidden="true"');
  expect(html).toContain('Body text');
});

test('tip and warning', async () => {
  const tip = await render({ type: 'tip' });
  expect(tip).toContain('data-type="tip"');
  expect(tip).toContain('Tip:');
  const warn = await render({ type: 'warning' });
  expect(warn).toContain('data-type="warning"');
  expect(warn).toContain('Warning:');
});

test('title', async () => {
  const html = await render({ title: 'Ask the crew first' });
  expect(html).toMatch(/<p class="callout-title"[^>]*>[^]*?Ask the crew first<\/p>/);
  expect(html).not.toMatch(/<h[1-6]/);
});

test('unknown type fails', async () => {
  await expect(render({ type: 'danger' })).rejects.toThrow();
});
