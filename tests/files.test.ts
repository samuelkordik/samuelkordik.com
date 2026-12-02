import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, expect, test } from 'vitest';
import Audio from '../src/components/Audio.astro';
import PdfEmbed from '../src/components/PdfEmbed.astro';
import { publicFileSize, sizeLabel } from '../src/lib/files';

const startCwd = process.cwd();
let tmp: string;
beforeEach(() => {
  tmp = mkdtempSync(join(tmpdir(), 'files-test-'));
  mkdirSync(join(tmp, 'public/files/test/my-post'), { recursive: true });
  writeFileSync(join(tmp, 'public/files/test/my-post/talk.mp3'), Buffer.alloc(2_411_724));
  writeFileSync(join(tmp, 'public/files/test/my-post/doc.pdf'), Buffer.alloc(348_160));
  writeFileSync(join(tmp, 'package.json'), '{}');
  process.chdir(tmp);
});
afterEach(() => {
  process.chdir(startCwd);
  rmSync(tmp, { recursive: true, force: true });
});

const MP3 = '/files/test/my-post/talk.mp3';
const PDF = '/files/test/my-post/doc.pdf';

test('sizeLabel', () => {
  expect(sizeLabel(348_160)).toBe('340 KB');
  expect(sizeLabel(2_411_724)).toBe('2.3 MB');
  expect(sizeLabel(512)).toBe('1 KB');
});

test('publicFileSize', () => {
  expect(publicFileSize(MP3)).toBe(2_411_724);
  expect(() => publicFileSize('/files/../package.json')).toThrow();
  expect(() => publicFileSize('/files/test/../../package.json')).toThrow();
  expect(() => publicFileSize('/images/x.png')).toThrow();
  expect(() => publicFileSize('/files/test/my-post/missing.mp3')).toThrow(/not found in public\//);
});

async function render(C: any, props: Record<string, unknown>, slots?: Record<string, string>) {
  const container = await AstroContainer.create();
  return container.renderToString(C, { props, slots });
}

test('Audio', async () => {
  const html = await render(Audio, { src: MP3, title: 'The talk' });
  expect(html).toContain('<figure class="audio">');
  expect(html).toMatch(/<audio[^>]*controls/);
  expect(html).toMatch(/<audio[^>]*preload="none"/);
  expect(html).toContain(`src="${MP3}"`);
  expect(html).toMatch(/class="audio-title"[^>]*>\s*The talk/);
  expect(html).toMatch(/<a[^>]*href="\/files\/test\/my-post\/talk.mp3"[^>]*download[^>]*>\s*Download \(2\.3 MB\)/);
  expect(html).not.toContain('<figcaption');
  const withCap = await render(Audio, { src: MP3, title: 'The talk' }, { default: 'Recorded live.' });
  expect(withCap).toMatch(/<figcaption[^>]*>[^]*Recorded live\.[^]*<\/figcaption>/);
});

test('Audio requires title and file', async () => {
  await expect(render(Audio, { src: MP3 })).rejects.toThrow();
  await expect(render(Audio, { src: MP3, title: '  ' })).rejects.toThrow();
  await expect(render(Audio, { src: '/files/test/my-post/no.mp3', title: 'x' })).rejects.toThrow(/not found/);
});

test('PdfEmbed', async () => {
  const html = await render(PdfEmbed, { src: PDF, title: 'The paper' });
  expect(html).toMatch(/<a[^>]*href="\/files\/test\/my-post\/doc.pdf"[^>]*>\s*Open PDF/);
  expect(html).not.toMatch(/<a[^>]*target=/);
  expect(html).toMatch(/<a[^>]*download[^>]*>\s*Download \(340 KB\)/);
  expect(html).toMatch(/<iframe[^>]*class="pdf-frame"/);
  expect(html).toMatch(/<iframe[^>]*loading="lazy"/);
  expect(html).toMatch(/<iframe[^>]*title="The paper"/);
  expect(html).toContain(`src="${PDF}"`);
});

test('PdfEmbed requires title and file', async () => {
  await expect(render(PdfEmbed, { src: PDF })).rejects.toThrow();
  await expect(render(PdfEmbed, { src: '/files/test/my-post/no.pdf', title: 'x' })).rejects.toThrow(/not found/);
});
