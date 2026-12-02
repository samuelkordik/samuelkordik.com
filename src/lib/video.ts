// Video URL parsing and helpers for the Video component.
// Embeds use youtube-nocookie / Vimeo dnt; nothing third-party loads until a reader clicks.
export type VideoInfo = { provider: 'youtube' | 'vimeo'; id: string; start?: number; hash?: string };

const YT_ID = /^[A-Za-z0-9_-]{6,20}$/;

function bad(url: string): never {
  throw new Error(`Video: can't read the URL "${url}" (use a YouTube or Vimeo link)`);
}

function seconds(t: string | null): number | undefined {
  if (!t) return undefined;
  if (/^\d+s?$/.test(t)) return parseInt(t, 10);
  const m = /^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s)?$/.exec(t);
  if (!m || !(m[1] || m[2] || m[3])) return undefined;
  return (+(m[1] ?? 0)) * 3600 + (+(m[2] ?? 0)) * 60 + +(m[3] ?? 0);
}

export function parseVideoUrl(url: string): VideoInfo {
  let u: URL;
  try {
    u = new URL(url.trim());
  } catch {
    return bad(url);
  }
  const host = u.hostname.toLowerCase().replace(/^(www|m)\./, '');
  const parts = u.pathname.split('/').filter(Boolean);
  const yt = (id: string | undefined): VideoInfo => {
    if (!id || !YT_ID.test(id)) return bad(url);
    const start = seconds(u.searchParams.get('t') ?? u.searchParams.get('start'));
    return start ? { provider: 'youtube', id, start } : { provider: 'youtube', id };
  };
  if (host === 'youtu.be') return yt(parts[0]);
  if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
    if (parts[0] === 'watch') return yt(u.searchParams.get('v') ?? undefined);
    if (parts[0] === 'shorts' || parts[0] === 'embed' || parts[0] === 'live') return yt(parts[1]);
    return bad(url);
  }
  if (host === 'vimeo.com' || host === 'player.vimeo.com') {
    const i = host === 'player.vimeo.com' ? (parts[0] === 'video' ? 1 : -1) : 0;
    const id = i < 0 ? undefined : parts[i];
    if (!id || !/^\d+$/.test(id)) return bad(url);
    const hash = parts[i + 1] ?? u.searchParams.get('h') ?? undefined;
    return hash && /^[A-Za-z0-9]+$/.test(hash) ? { provider: 'vimeo', id, hash } : { provider: 'vimeo', id };
  }
  return bad(url);
}

export function embedUrl(v: VideoInfo): string {
  if (v.provider === 'youtube') {
    return `https://www.youtube-nocookie.com/embed/${v.id}?autoplay=1${v.start ? `&start=${v.start}` : ''}`;
  }
  return `https://player.vimeo.com/video/${v.id}?autoplay=1&dnt=1${v.hash ? `&h=${v.hash}` : ''}`;
}

export function watchUrl(v: VideoInfo): string {
  if (v.provider === 'youtube') return `https://www.youtube.com/watch?v=${v.id}${v.start ? `&t=${v.start}s` : ''}`;
  return `https://vimeo.com/${v.id}${v.hash ? `/${v.hash}` : ''}`;
}

export function providerName(v: VideoInfo): 'YouTube' | 'Vimeo' {
  return v.provider === 'youtube' ? 'YouTube' : 'Vimeo';
}

/** Poster image to be downloaded at build time (never hot-linked). Any failure → null. */
export async function thumbnailFor(v: VideoInfo): Promise<{ src: string; width: number; height: number } | null> {
  try {
    if (v.provider === 'youtube') {
      return { src: `https://i.ytimg.com/vi/${v.id}/hqdefault.jpg`, width: 480, height: 360 };
    }
    const res = await fetch(`https://vimeo.com/api/oembed.json?url=${encodeURIComponent(watchUrl(v))}`, {
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) return null;
    const d = await res.json();
    if (!d?.thumbnail_url || !d.thumbnail_width || !d.thumbnail_height) return null;
    return { src: d.thumbnail_url, width: d.thumbnail_width, height: d.thumbnail_height };
  } catch {
    return null;
  }
}
