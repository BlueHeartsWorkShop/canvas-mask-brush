export interface MaskBounds {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
}

/** Structurally identical to `@blueheartsworkshop/canvas-magic-wand` `MaskData`. */
export interface BinaryMaskData {
  data: Uint8Array;
  width: number;
  height: number;
  bounds: MaskBounds;
}

/** 8-bit alpha mask (0..255 per pixel) for smooth brush painting and erasing. */
export interface SoftMaskData {
  data: Uint8Array;
  width: number;
  height: number;
}

export type BrushMode = 'paint' | 'erase';

export interface BrushSettings {
  mode: BrushMode;
  /** Brush radius in pixels (>= 0.5). */
  radius: number;
  /** Edge hardness in [0, 1] (1 = hard edge, 0 = soft linear/smoothstep falloff). */
  hardness: number;
  /** Dab opacity in [0, 1]. */
  opacity: number;
  /** Distance between interpolated dabs as a fraction of radius (e.g. 0.25). */
  spacing: number;
  /** Multiply opacity by pointer pressure when true. */
  pressureSensitivity?: boolean;
}

export interface StrokePoint {
  x: number;
  y: number;
  pressure?: number;
}

export interface StrokeRecord extends BrushSettings {
  points: StrokePoint[];
}

export interface StrokeResult {
  stroke: StrokeRecord;
  dirtyBounds: MaskBounds;
  beforePatch: Uint8Array;
  afterPatch: Uint8Array;
}

export const EMPTY_BOUNDS: MaskBounds = {
  minX: 0,
  minY: 0,
  maxX: -1,
  maxY: -1,
};

export function isEmptyBounds(bounds: MaskBounds): boolean {
  return bounds.maxX < bounds.minX || bounds.maxY < bounds.minY;
}

export function unionBounds(a: MaskBounds, b: MaskBounds): MaskBounds {
  if (isEmptyBounds(a)) return { ...b };
  if (isEmptyBounds(b)) return { ...a };
  return {
    minX: Math.min(a.minX, b.minX),
    minY: Math.min(a.minY, b.minY),
    maxX: Math.max(a.maxX, b.maxX),
    maxY: Math.max(a.maxY, b.maxY),
  };
}

function clamp01(value: number, fallback: number): number {
  if (!Number.isFinite(value)) return fallback;
  return Math.max(0, Math.min(1, value));
}

export function createAlphaMask(width: number, height: number): SoftMaskData {
  const w = Math.max(1, Math.trunc(width));
  const h = Math.max(1, Math.trunc(height));
  return {
    data: new Uint8Array(w * h),
    width: w,
    height: h,
  };
}

export function cloneAlphaMask(mask: SoftMaskData): SoftMaskData {
  return {
    data: new Uint8Array(mask.data),
    width: mask.width,
    height: mask.height,
  };
}

export function computeBinaryBounds(data: Uint8Array, width: number, height: number): MaskBounds {
  let minX = width;
  let minY = height;
  let maxX = -1;
  let maxY = -1;
  for (let y = 0; y < height; y++) {
    const row = y * width;
    for (let x = 0; x < width; x++) {
      if ((data[row + x] ?? 0) !== 0) {
        if (x < minX) minX = x;
        if (y < minY) minY = y;
        if (x > maxX) maxX = x;
        if (y > maxY) maxY = y;
      }
    }
  }
  return maxX < minX ? { ...EMPTY_BOUNDS } : { minX, minY, maxX, maxY };
}

export function alphaMaskToBinaryMask(alphaMask: SoftMaskData, threshold = 128): BinaryMaskData {
  const { width, height, data } = alphaMask;
  const out = new Uint8Array(width * height);
  const cutoff = Math.max(0, Math.min(255, Math.round(threshold)));
  for (let i = 0; i < out.length; i++) {
    out[i] = (data[i] ?? 0) >= cutoff ? 1 : 0;
  }
  return {
    data: out,
    width,
    height,
    bounds: computeBinaryBounds(out, width, height),
  };
}

export function binaryMaskToAlphaMask(binaryMask: BinaryMaskData): SoftMaskData {
  const { width, height, data } = binaryMask;
  const out = new Uint8Array(width * height);
  for (let i = 0; i < out.length; i++) {
    out[i] = (data[i] ?? 0) !== 0 ? 255 : 0;
  }
  return {
    data: out,
    width,
    height,
  };
}

export function interpolateStrokePoints(from: StrokePoint, to: StrokePoint, spacingPx: number): StrokePoint[] {
  const step = Math.max(0.5, Number.isFinite(spacingPx) ? spacingPx : 1);
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const dist = Math.hypot(dx, dy);
  if (dist < step) return [{ ...to }];

  const p0 = clamp01(from.pressure ?? 1, 1);
  const p1 = clamp01(to.pressure ?? 1, 1);
  const count = Math.ceil(dist / step);
  const points: StrokePoint[] = [];
  for (let i = 1; i <= count; i++) {
    const t = i / count;
    points.push({
      x: from.x + dx * t,
      y: from.y + dy * t,
      pressure: p0 + (p1 - p0) * t,
    });
  }
  return points;
}

export function stampBrushDab(
  alphaMask: SoftMaskData,
  centerX: number,
  centerY: number,
  settings: BrushSettings,
  pressure = 1,
): MaskBounds {
  const { width, height, data } = alphaMask;
  const radius = Math.max(0.5, Number.isFinite(settings.radius) ? settings.radius : 1);
  const hardness = clamp01(settings.hardness, 1);
  const opacity = clamp01(settings.opacity, 1);
  const effectivePressure = settings.pressureSensitivity ? clamp01(pressure, 1) : 1;
  const strength = opacity * effectivePressure;
  if (strength <= 0) return { ...EMPTY_BOUNDS };

  const minX = Math.max(0, Math.floor(centerX - radius));
  const minY = Math.max(0, Math.floor(centerY - radius));
  const maxX = Math.min(width - 1, Math.ceil(centerX + radius));
  const maxY = Math.min(height - 1, Math.ceil(centerY + radius));
  if (maxX < minX || maxY < minY) return { ...EMPTY_BOUNDS };

  const innerRadius = radius * hardness;
  const featherWidth = Math.max(1e-6, radius - innerRadius);
  const isErase = settings.mode === 'erase';

  let dirty: MaskBounds = { ...EMPTY_BOUNDS };
  for (let y = minY; y <= maxY; y++) {
    const dy = y - centerY;
    const row = y * width;
    for (let x = minX; x <= maxX; x++) {
      const dx = x - centerX;
      const dist = Math.hypot(dx, dy);
      if (dist > radius) continue;

      let falloff = 1;
      if (hardness < 1 && dist > innerRadius) {
        const t = Math.max(0, Math.min(1, (radius - dist) / featherWidth));
        falloff = t * t * (3 - 2 * t);
      }

      const dabAlpha = strength * falloff;
      if (dabAlpha <= 0) continue;

      const idx = row + x;
      const current = (data[idx] ?? 0) / 255;
      const next = isErase ? current * (1 - dabAlpha) : current + (1 - current) * dabAlpha;
      const byte = Math.max(0, Math.min(255, Math.round(next * 255)));
      if (byte !== (data[idx] ?? 0)) {
        data[idx] = byte;
        dirty = unionBounds(dirty, { minX: x, minY: y, maxX: x, maxY: y });
      }
    }
  }
  return dirty;
}

export function applyStroke(alphaMask: SoftMaskData, stroke: StrokeRecord): MaskBounds {
  if (stroke.points.length === 0) return { ...EMPTY_BOUNDS };
  const spacingPx = Math.max(0.5, stroke.radius * Math.max(0.05, stroke.spacing));
  let dirty: MaskBounds = { ...EMPTY_BOUNDS };

  const first = stroke.points[0];
  if (!first) return dirty;
  dirty = unionBounds(dirty, stampBrushDab(alphaMask, first.x, first.y, stroke, first.pressure ?? 1));

  let prev = first;
  for (let i = 1; i < stroke.points.length; i++) {
    const next = stroke.points[i];
    if (!next) continue;
    const samples = interpolateStrokePoints(prev, next, spacingPx);
    for (const pt of samples) {
      dirty = unionBounds(dirty, stampBrushDab(alphaMask, pt.x, pt.y, stroke, pt.pressure ?? 1));
    }
    prev = next;
  }
  return dirty;
}

function extractPatch(mask: SoftMaskData, bounds: MaskBounds): Uint8Array {
  if (isEmptyBounds(bounds)) return new Uint8Array(0);
  const w = bounds.maxX - bounds.minX + 1;
  const h = bounds.maxY - bounds.minY + 1;
  const patch = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) {
    const srcStart = (bounds.minY + y) * mask.width + bounds.minX;
    patch.set(mask.data.subarray(srcStart, srcStart + w), y * w);
  }
  return patch;
}

function writePatch(mask: SoftMaskData, bounds: MaskBounds, patch: Uint8Array): void {
  if (isEmptyBounds(bounds)) return;
  const w = bounds.maxX - bounds.minX + 1;
  const h = bounds.maxY - bounds.minY + 1;
  if (patch.length !== w * h) {
    throw new RangeError(`Patch length ${patch.length} does not match bounds size ${w}x${h}`);
  }
  for (let y = 0; y < h; y++) {
    const dstStart = (bounds.minY + y) * mask.width + bounds.minX;
    mask.data.set(patch.subarray(y * w, (y + 1) * w), dstStart);
  }
}

export class MaskBrushEngine {
  private readonly mask: SoftMaskData;
  private activeStroke: StrokeRecord | null = null;
  private activeSnapshot: Uint8Array | null = null;
  private activeDirty: MaskBounds = { ...EMPTY_BOUNDS };
  private lastPoint: StrokePoint | null = null;

  constructor(width: number, height: number, initialBinaryMask?: BinaryMaskData) {
    this.mask = initialBinaryMask ? binaryMaskToAlphaMask(initialBinaryMask) : createAlphaMask(width, height);
  }

  get width(): number {
    return this.mask.width;
  }

  get height(): number {
    return this.mask.height;
  }

  get isStroking(): boolean {
    return this.activeStroke !== null;
  }

  getAlphaMask(): SoftMaskData {
    return this.mask;
  }

  toBinaryMask(threshold = 128): BinaryMaskData {
    return alphaMaskToBinaryMask(this.mask, threshold);
  }

  loadBinaryMask(binaryMask: BinaryMaskData): void {
    if (binaryMask.width !== this.mask.width || binaryMask.height !== this.mask.height) {
      throw new RangeError('Binary mask dimensions do not match engine dimensions');
    }
    const next = binaryMaskToAlphaMask(binaryMask);
    this.mask.data.set(next.data);
  }

  clear(): void {
    this.mask.data.fill(0);
  }

  beginStroke(point: StrokePoint, settings: BrushSettings): MaskBounds {
    if (this.activeStroke) {
      this.endStroke();
    }
    this.activeSnapshot = new Uint8Array(this.mask.data);
    this.activeStroke = {
      ...settings,
      points: [{ ...point }],
    };
    this.lastPoint = { ...point };
    const dirty = stampBrushDab(this.mask, point.x, point.y, settings, point.pressure ?? 1);
    this.activeDirty = dirty;
    return dirty;
  }

  moveStroke(point: StrokePoint): MaskBounds {
    if (!this.activeStroke || !this.lastPoint) return { ...EMPTY_BOUNDS };
    const spacingPx = Math.max(0.5, this.activeStroke.radius * Math.max(0.05, this.activeStroke.spacing));
    const samples = interpolateStrokePoints(this.lastPoint, point, spacingPx);
    let dirty: MaskBounds = { ...EMPTY_BOUNDS };
    for (const pt of samples) {
      dirty = unionBounds(dirty, stampBrushDab(this.mask, pt.x, pt.y, this.activeStroke, pt.pressure ?? 1));
    }
    this.activeStroke.points.push({ ...point });
    this.lastPoint = { ...point };
    this.activeDirty = unionBounds(this.activeDirty, dirty);
    return dirty;
  }

  endStroke(): StrokeResult | null {
    if (!this.activeStroke || !this.activeSnapshot) return null;
    const stroke = this.activeStroke;
    const dirtyBounds = this.activeDirty;
    const beforeMask: SoftMaskData = {
      data: this.activeSnapshot,
      width: this.mask.width,
      height: this.mask.height,
    };
    const beforePatch = extractPatch(beforeMask, dirtyBounds);
    const afterPatch = extractPatch(this.mask, dirtyBounds);

    this.activeStroke = null;
    this.activeSnapshot = null;
    this.activeDirty = { ...EMPTY_BOUNDS };
    this.lastPoint = null;

    return {
      stroke,
      dirtyBounds,
      beforePatch,
      afterPatch,
    };
  }

  applyPatch(bounds: MaskBounds, patch: Uint8Array): void {
    writePatch(this.mask, bounds, patch);
  }

  renderPreview(ctx: CanvasRenderingContext2D, tint: [number, number, number] = [255, 64, 128], opacity = 0.45): void {
    const { width, height, data } = this.mask;
    const imgData = ctx.createImageData(width, height);
    const out = imgData.data;
    const alphaScale = clamp01(opacity, 0.45);
    const [r, g, b] = tint;
    for (let i = 0; i < data.length; i++) {
      const a = data[i] ?? 0;
      const o = i * 4;
      out[o] = r;
      out[o + 1] = g;
      out[o + 2] = b;
      out[o + 3] = Math.round(a * alphaScale);
    }
    ctx.putImageData(imgData, 0, 0);
  }
}
