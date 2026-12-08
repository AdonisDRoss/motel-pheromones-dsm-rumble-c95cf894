

const cache = /* @__PURE__ */ new Map();

const pending = /* @__PURE__ */ new Map();

const processedCache = /* @__PURE__ */ new Map();

const processing = /* @__PURE__ */ new Map();

function loadImage(url) {
  const hit = cache.get(url);
  if (hit) {
    return Promise.resolve(hit);
  }
  const inflight = pending.get(url);
  if (inflight) {
    return inflight;
  }
  const p = new Promise((resolve, reject) => {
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

export function loadKeyedSprite(url, threshold = 240) {
  const hit = processedCache.get(url);
  if (hit) {
    return Promise.resolve(hit);
  }
  const inflight = processing.get(url);
  if (inflight) {
    return inflight;
  }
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
    let data;
    try {
      data = ctx.getImageData(0, 0, w, h);
    }
    catch {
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

export function getKeyedSprite(url) {
  return processedCache.get(url) ?? null;
}
