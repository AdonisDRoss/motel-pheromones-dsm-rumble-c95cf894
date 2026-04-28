// Async PNG loader with a small in-memory cache.
const cache = new Map<string, HTMLImageElement>();
const pending = new Map<string, Promise<HTMLImageElement>>();

export function loadImage(url: string): Promise<HTMLImageElement> {
  const hit = cache.get(url);
  if (hit) return Promise.resolve(hit);
  const inflight = pending.get(url);
  if (inflight) return inflight;
  const p = new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      cache.set(url, img);
      pending.delete(url);
      resolve(img);
    };
    img.onerror = (e) => {
      pending.delete(url);
      reject(e);
    };
    img.src = url;
  });
  pending.set(url, p);
  return p;
}

export function getImage(url: string): HTMLImageElement | null {
  return cache.get(url) ?? null;
}

export function preloadAll(urls: string[]): Promise<void> {
  return Promise.all(urls.map((u) => loadImage(u).catch(() => null))).then(() => {});
}