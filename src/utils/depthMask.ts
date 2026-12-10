export type DepthSegmentationMode = 'auto-subject' | 'dark-silhouette' | 'light-subject';

export interface DepthMaskOptions {
  imageUrl: string;
  mode: DepthSegmentationMode;
  sensitivity: number; // 20..180
  topCutoffFraction: number; // 0..0.65
}

export interface ExtractedWallpaperPalette {
  accentColor: string;
  clockColor: string;
  secondaryColor: string;
  specularColor: string;
  swatches: string[];
}

export interface WallpaperAnalysisResult {
  maskUrl: string | null;
  blurredUrl: string | null;
  topLuminance: number; // 0..1 (Status bar zone)
  clockLuminance: number; // 0..1 (Clock & Date zone)
  widgetLuminance: number; // 0..1 (Layer 4 widget zone)
  palette: ExtractedWallpaperPalette;
}

interface CachedDecodedImage {
  width: number;
  height: number;
  pixels: Uint8ClampedArray;
  blurredUrl: string | null;
  topLuminance: number;
  clockLuminance: number;
  widgetLuminance: number;
  meanR: number;
  meanG: number;
  meanB: number;
  palette: ExtractedWallpaperPalette;
}

const decodedImageCache = new Map<string, CachedDecodedImage>();
let cachedGrainUrl: string | null = null;
let scratchCanvas: HTMLCanvasElement | null = null;

function toHex(r: number, g: number, b: number): string {
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
  return (
    '#' +
    [clamp(r), clamp(g), clamp(b)]
      .map((v) => v.toString(16).padStart(2, '0'))
      .join('')
      .toUpperCase()
  );
}

function rgbSaturation(r: number, g: number, b: number): number {
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  return max === 0 ? 0 : (max - min) / max;
}

function extractPaletteFromPixels(
  data: Uint8ClampedArray,
  targetW: number,
  targetH: number,
  clockLum: number
): ExtractedWallpaperPalette {
  const buckets = new Map<number, { r: number; g: number; b: number; count: number; sat: number }>();

  for (let y = 0; y < targetH; y += 4) {
    for (let x = 0; x < targetW; x += 4) {
      const idx = (y * targetW + x) * 4;
      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];
      // Quantize to 5-bit buckets
      const qr = r >> 5;
      const qg = g >> 5;
      const qb = b >> 5;
      const key = (qr << 6) | (qg << 3) | qb;
      const sat = rgbSaturation(r, g, b);
      const entry = buckets.get(key);
      if (entry) {
        entry.r += r;
        entry.g += g;
        entry.b += b;
        entry.count += 1;
        entry.sat += sat;
      } else {
        buckets.set(key, { r, g, b, count: 1, sat });
      }
    }
  }

  const ranked = Array.from(buckets.values())
    .map((b) => {
      const avgR = b.r / b.count;
      const avgG = b.g / b.count;
      const avgB = b.b / b.count;
      const avgSat = b.sat / b.count;
      const lum = (0.299 * avgR + 0.587 * avgG + 0.114 * avgB) / 255;
      // Prefer visually interesting, non-black/non-blownout swatches
      const balanceBonus = lum > 0.14 && lum < 0.88 ? 1.5 : 0.6;
      const score = b.count * (0.45 + avgSat * 2.4) * balanceBonus;
      return { r: avgR, g: avgG, b: avgB, lum, sat: avgSat, score };
    })
    .sort((a, b) => b.score - a.score);

  const picked: Array<{ r: number; g: number; b: number }> = [];
  for (const cand of ranked) {
    const farEnough = picked.every((p) => {
      const d = Math.hypot(p.r - cand.r, p.g - cand.g, p.b - cand.b);
      return d > 44;
    });
    if (farEnough) {
      picked.push({ r: cand.r, g: cand.g, b: cand.b });
    }
    if (picked.length >= 3) break;
  }

  const p0 = picked[0] ?? { r: 224, g: 142, b: 69 };
  const p1 = picked[1] ?? { r: 148, g: 180, b: 212 };
  const p2 = picked[2] ?? { r: 187, g: 224, b: 203 };

  // Lift accent brightness so it stays crisp on dark glass widgets
  const liftColor = (c: { r: number; g: number; b: number }, minLum: number) => {
    const lum = (0.299 * c.r + 0.587 * c.g + 0.114 * c.b) / 255;
    if (lum >= minLum) return c;
    const boost = minLum / Math.max(0.08, lum);
    return {
      r: Math.min(250, c.r * boost),
      g: Math.min(250, c.g * boost),
      b: Math.min(250, c.b * boost),
    };
  };

  const accentRgb = liftColor(p0, 0.56);
  const secondaryRgb = liftColor(p1, 0.52);

  // Clock tint: crisp near-white tinted gently with accent on dark bg, or deep slate tint on very bright bg
  const clockRgb =
    clockLum > 0.62
      ? {
          r: Math.max(15, p0.r * 0.16),
          g: Math.max(23, p0.g * 0.18),
          b: Math.max(36, p0.b * 0.22),
        }
      : {
          r: 235 + (accentRgb.r - 235) * 0.24,
          g: 238 + (accentRgb.g - 238) * 0.24,
          b: 244 + (accentRgb.b - 244) * 0.24,
        };

  return {
    accentColor: toHex(accentRgb.r, accentRgb.g, accentRgb.b),
    clockColor: toHex(clockRgb.r, clockRgb.g, clockRgb.b),
    secondaryColor: toHex(secondaryRgb.r, secondaryRgb.g, secondaryRgb.b),
    specularColor: `rgba(${Math.round(accentRgb.r)}, ${Math.round(accentRgb.g)}, ${Math.round(accentRgb.b)}, 0.34)`,
    swatches: [
      toHex(accentRgb.r, accentRgb.g, accentRgb.b),
      toHex(secondaryRgb.r, secondaryRgb.g, secondaryRgb.b),
      toHex(p2.r, p2.g, p2.b),
    ],
  };
}

function getScratchCanvas(w: number, h: number): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  if (!scratchCanvas) {
    scratchCanvas = document.createElement('canvas');
  }
  scratchCanvas.width = w;
  scratchCanvas.height = h;
  return scratchCanvas;
}

/**
 * Generates a lightweight 64x64 monochrome noise tile once and caches it.
 */
export function getMicroGrainDataUrl(): string {
  if (cachedGrainUrl) return cachedGrainUrl;
  if (typeof document === 'undefined') return '';

  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  const img = ctx.createImageData(size, size);
  const d = img.data;
  let seed = 1337;
  for (let i = 0; i < d.length; i += 4) {
    seed = (seed * 16807) % 2147483647;
    const v = seed % 255;
    d[i] = v;
    d[i + 1] = v;
    d[i + 2] = v;
    d[i + 3] = 22;
  }
  ctx.putImageData(img, 0, 0);
  cachedGrainUrl = canvas.toDataURL('image/png');
  return cachedGrainUrl;
}

async function loadAndCachePixels(imageUrl: string): Promise<CachedDecodedImage | null> {
  const existing = decodedImageCache.get(imageUrl);
  if (existing) return existing;

  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const targetW = 280;
        const targetH = Math.round((img.naturalHeight / img.naturalWidth) * targetW) || 498;
        const canvas = getScratchCanvas(targetW, targetH);
        const ctx = canvas?.getContext('2d', { willReadFrequently: true });
        if (!canvas || !ctx) {
          resolve(null);
          return;
        }

        ctx.drawImage(img, 0, 0, targetW, targetH);
        const frame = ctx.getImageData(0, 0, targetW, targetH);
        const data = frame.data;

        let topSum = 0;
        let topCount = 0;
        let clockSum = 0;
        let clockCount = 0;
        let widgetSum = 0;
        let widgetCount = 0;

        for (let y = 0; y < targetH; y += 2) {
          const yNorm = y / targetH;
          for (let x = 0; x < targetW; x += 3) {
            const idx = (y * targetW + x) * 4;
            const lumNorm = (0.299 * data[idx] + 0.587 * data[idx + 1] + 0.114 * data[idx + 2]) / 255;
            if (yNorm < 0.09) {
              topSum += lumNorm;
              topCount++;
            } else if (yNorm >= 0.1 && yNorm <= 0.38 && x > targetW * 0.18 && x < targetW * 0.82) {
              clockSum += lumNorm;
              clockCount++;
            } else if (yNorm >= 0.4 && yNorm <= 0.65) {
              widgetSum += lumNorm;
              widgetCount++;
            }
          }
        }

        let bgR = 0;
        let bgG = 0;
        let bgB = 0;
        let bgSamples = 0;
        const sampleRows = Math.max(8, Math.floor(targetH * 0.14));
        for (let y = 2; y < sampleRows; y += 2) {
          for (let x = 2; x < targetW - 2; x += 4) {
            const idx = (y * targetW + x) * 4;
            bgR += data[idx];
            bgG += data[idx + 1];
            bgB += data[idx + 2];
            bgSamples++;
          }
        }
        for (let y = sampleRows; y < Math.floor(targetH * 0.38); y += 3) {
          for (const x of [4, 12, targetW - 12, targetW - 4]) {
            const idx = (y * targetW + x) * 4;
            bgR += data[idx];
            bgG += data[idx + 1];
            bgB += data[idx + 2];
            bgSamples++;
          }
        }

        const clockLuminance = clockCount > 0 ? clockSum / clockCount : 0.35;
        const palette = extractPaletteFromPixels(data, targetW, targetH, clockLuminance);

        // Pre-bake a compact compressed blurred copy once (replaces live backdrop-blur)
        let blurredUrl: string | null = null;
        try {
          const blurW = 128;
          const blurH = Math.max(128, Math.round((targetH / targetW) * blurW));
          const blurCanvas = document.createElement('canvas');
          blurCanvas.width = blurW;
          blurCanvas.height = blurH;
          const bCtx = blurCanvas.getContext('2d');
          if (bCtx) {
            if ('filter' in bCtx) {
              bCtx.filter = 'blur(9px)';
            }
            bCtx.drawImage(img, -10, -10, blurW + 20, blurH + 20);
            blurredUrl = blurCanvas.toDataURL('image/jpeg', 0.72);
          }
        } catch {
          blurredUrl = null;
        }

        const cached: CachedDecodedImage = {
          width: targetW,
          height: targetH,
          pixels: new Uint8ClampedArray(data),
          blurredUrl,
          topLuminance: topCount > 0 ? topSum / topCount : 0.3,
          clockLuminance,
          widgetLuminance: widgetCount > 0 ? widgetSum / widgetCount : 0.25,
          meanR: bgSamples > 0 ? bgR / bgSamples : 180,
          meanG: bgSamples > 0 ? bgG / bgSamples : 185,
          meanB: bgSamples > 0 ? bgB / bgSamples : 195,
          palette,
        };

        // Keep cache bounded
        if (decodedImageCache.size > 8) {
          const oldest = decodedImageCache.keys().next().value;
          if (oldest) decodedImageCache.delete(oldest);
        }
        decodedImageCache.set(imageUrl, cached);
        resolve(cached);
      } catch {
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = imageUrl;
  });
}

const DEFAULT_FALLBACK_PALETTE: ExtractedWallpaperPalette = {
  accentColor: '#E08E45',
  clockColor: '#F4F7FB',
  secondaryColor: '#94B4D4',
  specularColor: 'rgba(224, 142, 69, 0.34)',
  swatches: ['#E08E45', '#94B4D4', '#BBE0CB'],
};

/**
 * Computes a cached RGBA foreground cutout PNG from cached decoded pixel buffers.
 * Re-thresholding slider adjustments run in ~1ms without re-decoding the image.
 */
export async function analyzeAndMaskWallpaper({
  imageUrl,
  mode,
  sensitivity,
  topCutoffFraction,
}: DepthMaskOptions): Promise<WallpaperAnalysisResult> {
  const cached = await loadAndCachePixels(imageUrl);
  if (!cached) {
    return {
      maskUrl: null,
      blurredUrl: null,
      topLuminance: 0.25,
      clockLuminance: 0.3,
      widgetLuminance: 0.25,
      palette: DEFAULT_FALLBACK_PALETTE,
    };
  }

  const { width: targetW, height: targetH, pixels, meanR, meanG, meanB } = cached;
  const canvas = getScratchCanvas(targetW, targetH);
  const ctx = canvas?.getContext('2d');
  if (!canvas || !ctx) {
    return {
      maskUrl: null,
      blurredUrl: cached.blurredUrl,
      topLuminance: cached.topLuminance,
      clockLuminance: cached.clockLuminance,
      widgetLuminance: cached.widgetLuminance,
      palette: cached.palette,
    };
  }

  const outData = new Uint8ClampedArray(pixels);
  const cutoffY = Math.floor(targetH * topCutoffFraction);
  const softYBand = 16;
  const feather = 30;

  for (let y = 0; y < targetH; y++) {
    if (y < cutoffY) {
      for (let x = 0; x < targetW; x++) {
        outData[(y * targetW + x) * 4 + 3] = 0;
      }
      continue;
    }

    const yFactor = y < cutoffY + softYBand ? (y - cutoffY) / softYBand : 1;

    for (let x = 0; x < targetW; x++) {
      const idx = (y * targetW + x) * 4;
      const r = outData[idx];
      const g = outData[idx + 1];
      const b = outData[idx + 2];

      let alpha = 0;

      if (mode === 'auto-subject') {
        const dr = r - meanR;
        const dg = g - meanG;
        const db = b - meanB;
        const dist = Math.sqrt(dr * dr * 0.35 + dg * dg * 0.4 + db * db * 0.25) * 1.75;
        const centerBias = 1 - Math.abs(x / targetW - 0.5) * 0.32;
        const score = dist * centerBias;

        if (score >= sensitivity + feather * 0.5) {
          alpha = 255;
        } else if (score > sensitivity - feather * 0.5) {
          const t = (score - (sensitivity - feather * 0.5)) / feather;
          alpha = Math.round(t * t * (3 - 2 * t) * 255);
        }
      } else if (mode === 'dark-silhouette') {
        const lum = 0.299 * r + 0.587 * g + 0.114 * b;
        if (lum <= sensitivity - feather * 0.5) {
          alpha = 255;
        } else if (lum < sensitivity + feather * 0.5) {
          const t = 1 - (lum - (sensitivity - feather * 0.5)) / feather;
          alpha = Math.round(t * t * (3 - 2 * t) * 255);
        }
      } else {
        const lum = 0.299 * r + 0.587 * g + 0.114 * b;
        const lightThresh = 255 - sensitivity;
        if (lum >= lightThresh + feather * 0.5) {
          alpha = 255;
        } else if (lum > lightThresh - feather * 0.5) {
          const t = (lum - (lightThresh - feather * 0.5)) / feather;
          alpha = Math.round(t * t * (3 - 2 * t) * 255);
        }
      }

      const bottomFade =
        y > targetH * 0.54
          ? Math.max(0, 1 - (y - targetH * 0.54) / (targetH * 0.08))
          : 1;

      outData[idx + 3] = Math.round(alpha * yFactor * bottomFade);
    }
  }

  ctx.putImageData(new ImageData(outData, targetW, targetH), 0, 0);
  return {
    maskUrl: canvas.toDataURL('image/png'),
    blurredUrl: cached.blurredUrl,
    topLuminance: cached.topLuminance,
    clockLuminance: cached.clockLuminance,
    widgetLuminance: cached.widgetLuminance,
    palette: cached.palette,
  };
}
