# API Reference

## Installation

```bash
pnpm add @blueheartsworkshop/canvas-mask-brush
```

## Core Types

### `MaskBounds`

```ts
export interface MaskBounds {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
}
```

Describes the bounding rectangle of a mask. `maxX < minX` or `maxY < minY` indicates an empty bounds (see `isEmptyBounds`).

### `BinaryMaskData`

```ts
export interface BinaryMaskData {
  data: Uint8Array;
  width: number;
  height: number;
  bounds: MaskBounds;
}
```

An 8-bit binary (0 or 1) mask structurally identical to `@blueheartsworkshop/canvas-magic-wand` `MaskData`.

### `SoftMaskData`

```ts
export interface SoftMaskData {
  data: Uint8Array;
  width: number;
  height: number;
}
```

An 8-bit alpha mask (0–255 per pixel) for smooth brush painting and erasing.

### `BrushMode`

```ts
export type BrushMode = 'paint' | 'erase';
```

### `BrushSettings`

```ts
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
```

### `StrokePoint`

```ts
export interface StrokePoint {
  x: number;
  y: number;
  pressure?: number;
}
```

A single point in a stroke, optionally with pressure.

### `StrokeRecord`

```ts
export interface StrokeRecord extends BrushSettings {
  points: StrokePoint[];
}
```

A complete stroke record containing settings and all recorded points.

### `StrokeResult`

```ts
export interface StrokeResult {
  stroke: StrokeRecord;
  dirtyBounds: MaskBounds;
  beforePatch: Uint8Array;
  afterPatch: Uint8Array;
}
```

Returned by `MaskBrushEngine.endStroke()`. Contains the stroke record, the bounds that changed, and the before/after alpha mask patches.

---

## Constants & Helpers

### `EMPTY_BOUNDS`

```ts
export const EMPTY_BOUNDS: MaskBounds = {
  minX: 0,
  minY: 0,
  maxX: -1,
  maxY: -1,
};
```

Represents an empty bounding rectangle.

### `isEmptyBounds(bounds: MaskBounds): boolean`

Returns `true` if the bounds are empty (i.e. `maxX < minX` or `maxY < minY`).

### `unionBounds(a: MaskBounds, b: MaskBounds): MaskBounds`

Returns the union of two bounds. If one is empty, returns the other.

### `createAlphaMask(width: number, height: number): SoftMaskData`

Creates a new blank (all-zero) alpha mask of the given dimensions.

### `cloneAlphaMask(mask: SoftMaskData): SoftMaskData`

Shallow-clones a `SoftMaskData` (creates a new `Uint8Array` copy).

### `computeBinaryBounds(data: Uint8Array, width: number, height: number): MaskBounds`

Scans the binary data and returns the tightest bounds covering all non-zero pixels. Returns `EMPTY_BOUNDS` if all pixels are zero.

### `alphaMaskToBinaryMask(alphaMask: SoftMaskData, threshold = 128): BinaryMaskData`

Converts a soft alpha mask to a binary mask using the given threshold (0–255, default 128).

### `binaryMaskToAlphaMask(binaryMask: BinaryMaskData): SoftMaskData`

Converts a binary mask back to a soft alpha mask (0 or 255 per pixel).

### `interpolateStrokePoints(from: StrokePoint, to: StrokePoint, spacingPx: number): StrokePoint[]`

Generates evenly spaced interpolated points between two stroke points. `spacingPx` is the maximum step distance in pixels.

### `stampBrushDab(alphaMask: SoftMaskData, centerX: number, centerY: number, settings: BrushSettings, pressure?: number): MaskBounds`

Applies a single brush dab at the given center coordinates using the provided settings. Returns the dirty (changed) bounds.

### `applyStroke(alphaMask: SoftMaskData, stroke: StrokeRecord): MaskBounds`

Applies a full stroke (sequence of points) to the alpha mask, returning the overall dirty bounds.

---

## `MaskBrushEngine`

The main class for managing stroke state and applying brush dabs.

### `new MaskBrushEngine(width: number, height: number, initialBinaryMask?: BinaryMaskData)`

Constructs an engine with the given canvas size. If `initialBinaryMask` is provided, it is converted to a soft alpha mask internally.

#### Properties

- `mask: SoftMaskData` — the current alpha mask.
- `width: number` — mask width.
- `height: number` — mask height.
- `isStroking: boolean` — whether a stroke is in progress.

#### Methods

##### `beginStroke(point: StrokePoint, settings: BrushSettings): MaskBounds`

Starts a new stroke at `point` with the given `settings`. Saves a snapshot of the mask before modification. Returns the dirty bounds of the first dab.

##### `moveStroke(point: StrokePoint): MaskBounds`

Continues the stroke by adding interpolated dabs from the last point to `point`. Appends `point` to the internal point list. Returns the accumulated dirty bounds.

##### `endStroke(): StrokeResult | null`

Finalizes the stroke. Returns a `StrokeResult` containing the stroke record, dirty bounds, and before/after patches. Returns `null` if no stroke is in progress.

##### `applyPatch(bounds: MaskBounds, patch: Uint8Array): void`

Writes a previously extracted patch back into the mask at the given bounds. Useful for implementing undo/redo or external mask modification.

##### `toBinaryMask(threshold = 128): BinaryMaskData`

Converts the internal soft alpha mask to a binary mask using the given threshold.

##### `loadBinaryMask(binaryMask: BinaryMaskData): void`

Replaces the internal alpha mask with the alpha-decode of the given binary mask. Throws if dimensions do not match.

##### `clear(): void`

Fills the internal alpha mask with zeros (black).

##### `renderPreview(ctx: CanvasRenderingContext2D, tint: [number, number, number] = [255, 64, 128], opacity = 0.45): void`

Renders a preview overlay on the given canvas context. Paints each non-zero pixel with the specified `tint` RGB color and `opacity` alpha. Useful for UI debugging.

### Usage Example

```ts
import { MaskBrushEngine, type SoftMaskData } from '@blueheartsworkshop/canvas-mask-brush';
import { createCanvas, loadImage } from '@canvas/image';

const engine = new MaskBrushEngine(512, 512);

// Start a paint stroke
const startPoint = { x: 100, y: 100 };
const settings = {
  mode: 'paint',
  radius: 20,
  hardness: 0.5,
  opacity: 0.8,
  spacing: 0.25,
};
engine.beginStroke(startPoint, settings);

// Move the stroke
const movePoint = { x: 400, y: 400 };
engine.moveStroke(movePoint);

// End the stroke and get results
const result = engine.endStroke();
if (result) {
  console.log('Dirty bounds:', result.dirtyBounds);
  console.log('Before patch length:', result.beforePatch.length);
  console.log('After patch length:', result.afterPatch.length);
}

// Export as binary mask for saving/inpainting
const binary = engine.toBinaryMask(128);
```
