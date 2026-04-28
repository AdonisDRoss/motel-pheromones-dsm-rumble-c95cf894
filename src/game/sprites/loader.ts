// Async PNG loader with a small in-memory cache.
const cache = new Map<string, HTMLImageElement>();
const pending = new Map<string, Promise<HTMLImageElement>>();

// Separate cache for keyed (transparency-processed) images. The processed
// result is rendered to an offscreen canvas; we expose it via a CanvasImageSource.
const processedCache = new Map<string, HTMLCanvasElement>();
const processing = new Map<string, Promise<HTMLCanvasElement>>();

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

/**
 * Load a sprite strip and remove its near-white background by setting alpha=0
 * on every pixel with R/G/B > THRESHOLD. Returns an offscreen canvas that can
 * be passed straight to ctx.drawImage().
 *
 * Only meant for AI-generated sprite strips that ship with a solid white
 * background. Do NOT pipe UI, card, stage, or faction art through this.
 */
export function loadKeyedSprite(url: string, threshold = 240): Promise<HTMLCanvasElement> {
  const hit = processedCache.get(url);
  if (hit) return Promise.resolve(hit);
  const inflight = processing.get(url);
  if (inflight) return inflight;

  const p = loadImage(url).then((img) => {
    const w = img.naturalWidth;
    const h = img.naturalHeight;
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    const ctx = c.getContext("2d", { willReadFrequently: true });
    if (!ctx) {
      processing.delete(url);
      throw new Error("2d context unavailable");
    }
    ctx.drawImage(img, 0, 0);
    let data: ImageData;
    try {
      data = ctx.getImageData(0, 0, w, h);
    } catch {
      // Tainted canvas (cross-origin) — return as-is, capsule fallback will
      // not kick in but we at least don't crash.
      processedCache.set(url, c);
      processing.delete(url);
      return c;
    }
    const px = data.data;
    for (let i = 0; i < px.length; i += 4) {
      const r = px[i];
      const g = px[i + 1];
      const b = px[i + 2];
      if (r > threshold && g > threshold && b > threshold) {
        px[i + 3] = 0;
      }
    }
    ctx.putImageData(data, 0, 0);
    processedCache.set(url, c);
    processing.delete(url);
    return c;
  });
  processing.set(url, p);
  return p;
}

export function getKeyedSprite(url: string): HTMLCanvasElement | null {
  return processedCache.get(url) ?? null;
}