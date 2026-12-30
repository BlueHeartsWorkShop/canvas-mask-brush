# @blueheartsworkshop/canvas-mask-brush

Zero-dependency pure Canvas/Uint8Array manual mask brush and eraser stroke engine compatible with @blueheartsworkshop/canvas-magic-wand.

## Install

```bash
pnpm add @blueheartsworkshop/canvas-mask-brush
```

## Quick Start

```ts
import { MaskBrushEngine } from '@blueheartsworkshop/canvas-mask-brush';

const engine = new MaskBrushEngine(512, 512);

// Start a paint stroke
engine.beginStroke({ x: 100, y: 100 }, {
  mode: 'paint',
  radius: 20,
  hardness: 0.5,
  opacity: 0.8,
  spacing: 0.25,
});

// Move the stroke
engine.moveStroke({ x: 400, y: 400 });

// End stroke and get result
const result = engine.endStroke();
if (result) {
  console.log('Dirty bounds:', result.dirtyBounds);
  // result.beforePatch / result.afterPatch can be saved/inpainted
}

// Export binary mask
const binary = engine.toBinaryMask(128);
```

## Features

- **Zero-dependency**: Only uses browser Canvas `Uint8Array` APIs.
- **Compatible** with @blueheartsworkshop/canvas-magic-wand binary mask formats.
- **Full stroke pipeline**: `beginStroke` → `moveStroke` → `endStroke` with before/after patches.
- **Brush settings**: radius, hardness, opacity, spacing, pressure sensitivity.
- **Erase mode**: supported via `BrushMode`.
- **Preview rendering**: `renderPreview` for UI debugging.
- **Bilingual docs**: English at `docs/api.md`, Korean at `docs/api.ko.md`.

## Documentation

- **API Reference** (English): <https://github.com/BlueHeartsWorkShop/canvas-mask-brush/blob/main/docs/api.md>
- **API Reference** (Korean): <https://github.com/BlueHeartsWorkShop/canvas-mask-brush/blob/main/docs/api.ko.md>
- **Contributing**: <https://github.com/BlueHeartsWorkShop/canvas-mask-brush/blob/main/CONTRIBUTING.md>
- **Security**: <https://github.com/BlueHeartsWorkShop/canvas-mask-brush/blob/main/SECURITY.md>

## License

MIT
