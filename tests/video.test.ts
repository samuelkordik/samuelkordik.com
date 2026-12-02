import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import sharp from 'sharp';
import { afterEach, beforeAll, expect, test, vi } from 'vitest';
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

let PNG: Buffer;
beforeAll(async () => {
  PNG = await sharp({ create: { width: 800, height: 450, channels: 3, background: '#335577' } }).png().toBuffer();
});
const img = (b: Uint8Array = PNG) => new Response(new Uint8Array(b), { headers: { 'content-type': 'image/png' } });

async function render(props: Record<string, unknown>) {
  const container = await AstroContainer.create();
  return container.renderToString(Video, { props });
}
const noImg = (html: string) => {
  expect(html).not.toContain('<img');
  expect(html).not.toContain('<iframe');
  expect(html).toMatch(/<button[^>]*>[^]*Play: My talk/);
  expect(html).toContain('Watch on');
};

test('renders click-to-load', async () => {
  const f = vi.fn(async () => img());
  vi.stubGlobal('fetch', f);
  const url = `https://youtu.be/${ID}`;
  const html = await render({ url, title: 'My talk' });
  expect(f).toHaveBeenCalledTimes(1);
  expect(html).toMatch(/<button[^>]*>[^]*Play: My talk[^]*<\/button>/);
  expect(html).toMatch(/<img[^>]*src="data:image\/webp;base64,/);
  expect(html).not.toMatch(/i\.ytimg\.com|vimeocdn/);
  expect(html).not.toContain('<iframe');
  expect(html).toContain(`data-embed="${embedUrl(parseVideoUrl(url))}"`);
  expect(html).toMatch(new RegExp(`<a[^>]*href="${watchUrl(parseVideoUrl(url)).replace(/[.?]/g, '\\$&')}"[^>]*>\\s*Watch on YouTube`));
});

test('renders without thumbnail when fetch fails', async () => {
  vi.stubGlobal('fetch', vi.fn(async () => { throw new Error('offline'); }));
  noImg(await render({ url: `https://youtu.be/${ID}`, title: 'My talk' }));
});

test('renders without thumbnail on HTTP error or invalid image bytes', async () => {
  vi.stubGlobal('fetch', vi.fn(async () => new Response('nope', { status: 404 })));
  noImg(await render({ url: `https://youtu.be/${ID}`, title: 'My talk' }));
  vi.stubGlobal('fetch', vi.fn(async () => img(Buffer.from('not an image'))));
  noImg(await render({ url: `https://youtu.be/${ID}`, title: 'My talk' }));
});

test('vimeo: oEmbed then image', async () => {
  const f = vi.fn(async (u: string) =>
    String(u).includes('oembed') ? Response.json({ thumbnail_url: 'https://i.vimeocdn.com/video/1.jpg', thumbnail_width: 640, thumbnail_height: 360 }) : img(),
  );
  vi.stubGlobal('fetch', f);
  const html = await render({ url: 'https://vimeo.com/76979871', title: 'My talk' });
  expect(f).toHaveBeenCalledTimes(2);
  expect(html).toMatch(/<img[^>]*src="data:image\/webp/);
  expect(html).toContain('Watch on Vimeo');
});

test('vimeo: failed oEmbed gives no image', async () => {
  vi.stubGlobal('fetch', vi.fn(async () => new Response('', { status: 403 })));
  noImg(await render({ url: 'https://vimeo.com/76979871', title: 'My talk' }));
});

test('title is required', async () => {
  vi.stubGlobal('fetch', vi.fn(async () => { throw new Error('offline'); }));
  await expect(render({ url: `https://youtu.be/${ID}` })).rejects.toThrow();
  await expect(render({ url: `https://youtu.be/${ID}`, title: '   ' })).rejects.toThrow();
});
