// Helpers for Audio and PdfEmbed: files live in public/files/<collection>/<slug>/<name>.
import { statSync } from 'node:fs';
import { join, resolve, sep } from 'node:path';

/** Byte size of a file under public/, given its site path (must start with /files/). Throws if unsafe or missing. */
export function publicFileSize(src: string): number {
  if (!src.startsWith('/files/') || src.split('/').includes('..')) {
    throw new Error(`${src} must be a /files/ path without ..`);
  }
  const root = resolve(process.cwd(), 'public');
  const path = resolve(join(root, src));
  if (!path.startsWith(root + sep)) throw new Error(`${src} must be a /files/ path without ..`);
  try {
    const st = statSync(path);
    if (!st.isFile()) throw new Error('not a file');
    return st.size;
  } catch {
    throw new Error(`${src} not found in public/`);
  }
}

/** "2.3 MB" (one decimal from 1 MB up) or "340 KB". */
export function sizeLabel(bytes: number): string {
  if (bytes >= 1024 * 1024) return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

export const baseName = (src: string): string => src.slice(src.lastIndexOf('/') + 1);
