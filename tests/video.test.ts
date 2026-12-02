import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { afterEach, expect, test, vi } from 'vitest';
import Video from '../src/components/Video.astro';
import { embedUrl, parseVideoUrl, watchUrl } from '../src/lib/video';

afterEach(() => vi.unstubAllGlobals());

const ID = 'Zh00VsnzREE';

test('parseVideoUrl shapes', () => {
  const yt = { provider: 'youtube', id: ID };
  expect(parseVideoUrl(`https://www.youtube.com/watch?v=${ID}&list=x&si=y`)).toEqual(yt);
  expect(parseVideoUrl(`https://m.youtube.com/watch?v=${ID}`)).toEqual(yt);
  expect(parseVideoUrl(`https://youtu.be/${ID}?t=42`)).toEqual({ ...yt, start: 42 });
  expect(parseVideoUrl(`https://www.youtube.com/shorts/${ID}`)).toEqual(yt);
  expect(parseVideoUrl(`https://www.youtube.com/embed/${ID}`)).toEqual(yt);
  expect(parseVideoUrl(`https://www.youtube-nocookie.com/embed/${ID}`)).toEqual(yt);
  expect(parseVideoUrl('https://vimeo.com/76979871')).toEqual({ provider: 'vimeo', id: '76979871' });
  expect(parseVideoUrl('https://vimeo.com/76979871/abc123def')).toEqual({ provider: 'vimeo', id: '76979871', hash: 'abc123def' });
  expect(parseVideoUrl('https://player.vimeo.com/video/76979871')).toEqual({ provider: 'vimeo', id: '76979871' });
  expect(() => parseVideoUrl('https://example.com/v.mp4')).toThrow(/Video: can't read the URL/);
  expect(() => parseVideoUrl('')).toThrow(/Video: can't read the URL/);
});

test('embedUrl uses nocookie and dnt', () => {
  expect(embedUrl({ provider: 'youtube', id: ID })).toBe(`https://www.youtube-nocookie.com/embed/${ID}?autoplay=1`);
  expect(embedUrl({ provider: 'youtube', id: ID, start: 42 })).toBe(`https://www.youtube-nocookie.com/embed/${ID}?autoplay=1&start=42`);
  expect(embedUrl({ provider: 'vimeo', id: '76979871' })).toBe('https://player.vimeo.com/video/76979871?autoplay=1&dnt=1');
  expect(embedUrl({ provider: 'vimeo', id: '76979871', hash: 'abc' })).toBe('https://player.vimeo.com/video/76979871?autoplay=1&dnt=1&h=abc');
  expect(watchUrl({ provider: 'youtube', id: ID })).toContain(ID);
});

// A 1x1 PNG
const PNG = Uint8Array.from(atob('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg=='), (c) => c.charCodeAt(0));

async function render(props: Record<string, unknown>) {
  const container = await AstroContainer.create();
  return container.renderToString(Video, { props });
}

test('renders click-to-load', async () => {
  vi.stubGlobal('fetch', vi.fn(async () => new Response(PNG, { headers: { 'content-type': 'image/png' } })));
  const url = `https://youtu.be/${ID}`;
  const html = await render({ url, title: 'My talk' });
  expect(html).toMatch(/<button[^>]*>[^]*Play: My talk[^]*<\/button>/);
  expect(html).toMatch(/<img[^>]*src="(?!https?:\/\/i\.ytimg\.com)[^"]+"/);
  expect(html).not.toContain('<iframe');
  expect(html).toContain(`data-embed="${embedUrl(parseVideoUrl(url)).replace(/&/g, '&#38;')}"`.replace('&#38;', '&amp;'));
  expect(html).toMatch(new RegExp(`<a[^>]*href="${watchUrl(parseVideoUrl(url)).replace(/[.?]/g, '\\$&')}"[^>]*>\\s*Watch on YouTube`));
});

test('renders without thumbnail when fetch fails', async () => {
  vi.stubGlobal('fetch', vi.fn(async () => { throw new Error('offline'); }));
  const html = await render({ url: `https://youtu.be/${ID}`, title: 'My talk' });
  expect(html).not.toContain('<img');
  expect(html).not.toContain('<iframe');
  expect(html).toMatch(/<button[^>]*>[^]*Play: My talk/);
  expect(html).toContain('Watch on YouTube');
});

test('title is required', async () => {
  vi.stubGlobal('fetch', vi.fn(async () => { throw new Error('offline'); }));
  await expect(render({ url: `https://youtu.be/${ID}` })).rejects.toThrow();
});
