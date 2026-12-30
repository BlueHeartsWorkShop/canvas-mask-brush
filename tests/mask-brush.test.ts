import { describe, expect, it } from 'vitest';
import {
  alphaMaskToBinaryMask,
  applyStroke,
  binaryMaskToAlphaMask,
  createAlphaMask,
  interpolateStrokePoints,
  isEmptyBounds,
  MaskBrushEngine,
  stampBrushDab,
} from '../src/index';

describe('canvas-mask-brush', () => {
  it('paints and erases with hardness falloff and computes dirty bounds', () => {
    const mask = createAlphaMask(64, 64);
    const dirty = stampBrushDab(mask, 32, 32, {
      mode: 'paint',
      radius: 8,
      hardness: 0.5,
      opacity: 1,
      spacing: 0.25,
    });

    expect(isEmptyBounds(dirty)).toBe(false);
    expect(mask.data[32 * 64 + 32]).toBe(255);
    // Soft edge should be strictly between 0 and 255
    const edgeVal = mask.data[32 * 64 + 38] ?? 0;
    expect(edgeVal).toBeGreaterThan(0);
    expect(edgeVal).toBeLessThan(255);

    stampBrushDab(mask, 32, 32, {
      mode: 'erase',
      radius: 4,
      hardness: 1,
      opacity: 1,
      spacing: 0.25,
    });
    expect(mask.data[32 * 64 + 32]).toBe(0);
  });

  it('interpolates stroke points according to spacing', () => {
    const pts = interpolateStrokePoints({ x: 0, y: 0, pressure: 0.2 }, { x: 20, y: 0, pressure: 1 }, 5);
    expect(pts).toHaveLength(4);
    expect(pts[0]?.x).toBe(5);
    expect(pts[3]?.x).toBe(20);
    expect(pts[3]?.pressure).toBeCloseTo(1);
  });

  it('supports undo/redo patch round-trip and magic-wand BinaryMaskData compatibility', () => {
    const engine = new MaskBrushEngine(40, 40);
    engine.beginStroke({ x: 10, y: 10 }, { mode: 'paint', radius: 5, hardness: 1, opacity: 1, spacing: 0.25 });
    engine.moveStroke({ x: 25, y: 10 });
    const result = engine.endStroke();

    expect(result).not.toBeNull();
    if (!result) return;
    expect(isEmptyBounds(result.dirtyBounds)).toBe(false);

    const binary = engine.toBinaryMask(128);
    expect(binary.width).toBe(40);
    expect(binary.height).toBe(40);
    expect(binary.data[10 * 40 + 17]).toBe(1);
    expect(isEmptyBounds(binary.bounds)).toBe(false);

    // Undo via beforePatch
    engine.applyPatch(result.dirtyBounds, result.beforePatch);
    expect(engine.getAlphaMask().data[10 * 40 + 17]).toBe(0);

    // Redo via afterPatch
    engine.applyPatch(result.dirtyBounds, result.afterPatch);
    expect(engine.getAlphaMask().data[10 * 40 + 17]).toBe(255);

    // Round-trip binary <-> alpha mask
    const alpha2 = binaryMaskToAlphaMask(binary);
    const binary2 = alphaMaskToBinaryMask(alpha2);
    expect(binary2).toEqual(binary);

    // Deterministic replay via applyStroke
    const replay = createAlphaMask(40, 40);
    applyStroke(replay, result.stroke);
    expect(replay.data).toEqual(engine.getAlphaMask().data);
  });
});
