export function videoSource(value?: string): { type: 'youtube'|'file'; url: string } | null {
 if (!value) return null;
 try {
  const url = new URL(value);
  if (url.protocol !== 'https:') return null;
  const host = url.hostname.toLowerCase();
  const id = host === 'youtu.be' ? url.pathname.slice(1) :
    ['youtube.com','www.youtube.com','m.youtube.com','www.youtube-nocookie.com'].includes(host) ?
      (url.searchParams.get('v') || /^\/(?:embed|shorts|live)\/([^/?]+)/.exec(url.pathname)?.[1]) : null;
  if (id && /^[\w-]{11}$/.test(id)) return {type:'youtube',url:`https://www.youtube-nocookie.com/embed/${id}`};
  if (['youtube.com','www.youtube.com','m.youtube.com','youtu.be','www.youtube-nocookie.com'].includes(host)) return null;
  if (/\.(mp4|webm)(?:\?|$)/i.test(value) || host.endsWith('.firebasestorage.app') || host === 'firebasestorage.googleapis.com') return {type:'file',url:value};
 } catch { /* invalid URL */ }
 return null;
}
