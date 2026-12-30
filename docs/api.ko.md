# API 참조

## 설치

```bash
pnpm add @blueheartsworkshop/canvas-mask-brush
```

## 핵심 타입

### `MaskBounds`

```ts
export interface MaskBounds {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
}
```

마스크의 경계 사각형을 설명합니다. `maxX < minX` 또는 `maxY < minY`인 경우 공(empty) 바운드임을 `isEmptyBounds`로 확인할 수 있습니다.

### `BinaryMaskData`

```ts
export interface BinaryMaskData {
  data: Uint8Array;
  width: number;
  height: number;
  bounds: MaskBounds;
}
```

`@blueheartsworkshop/canvas-magic-wand`의 `MaskData`와 구조가 동일한 0/1 이진 마스크입니다.

### `SoftMaskData`

```ts
export interface SoftMaskData {
  data: Uint8Array;
  width: number;
  height: number;
}
```

 smooth brush painting 및 erasing을 위한 8비트 알파 마스크(픽셀당 0~255).

### `BrushMode`

```ts
export type BrushMode = 'paint' | 'erase';
```

### `BrushSettings`

```ts
export interface BrushSettings {
  mode: BrushMode;
  /** 픽셀 단위 브러시 반경 (>= 0.5). */
  radius: number;
  /** 가장자리 하드니스 [0, 1] (1 = 하드 엣지, 0 = 소프트 선형/smoothstep falloff). */
  hardness: number;
  /** 돕 불투명도 [0, 1]. */
  opacity: number;
  /** 반점 간 간격은 반경의 분수 (예: 0.25). */
  spacing: number;
  /** 포인터 압력에 불투명도를 곱할지 여부. */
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

스트로크의 단일 포인트. 선택적으로 압력 값을 가질 수 있습니다.

### `StrokeRecord`

```ts
export interface StrokeRecord extends BrushSettings {
  points: StrokePoint[];
}
```

설정과 모든 기록된 포인트를 포함한 완전한 스트로크 기록.

### `StrokeResult`

```ts
export interface StrokeResult {
  stroke: StrokeRecord;
  dirtyBounds: MaskBounds;
  beforePatch: Uint8Array;
  afterPatch: Uint8Array;
}
```

`MaskBrushEngine.endStroke()`가 반환합니다. 스트로크 기록, 변경된 바운즈, before/after 알파 마스크 패치를 포함합니다.

---

## 상수 및 헬퍼

### `EMPTY_BOUNDS`

```ts
export const EMPTY_BOUNDS: MaskBounds = {
  minX: 0,
  minY: 0,
  maxX: -1,
  maxY: -1,
};
```

공(empty) 바운드를 나타냅니다.

### `isEmptyBounds(bounds: MaskBounds): boolean`

바운드가 비어있는지(`maxX < minX` 또는 `maxY < minY`) 확인합니다.

### `unionBounds(a: MaskBounds, b: MaskBounds): MaskBounds`

두 바운드의 합집합을 반환합니다. 하나는 비어있으면 다른 하나를 반환합니다.

### `createAlphaMask(width: number, height: number): SoftMaskData`

지정된 크기의 새 공(blank, 모두 0) 알파 마스크를 생성합니다.

### `cloneAlphaMask(mask: SoftMaskData): SoftMaskData`

`SoftMaskData`를 얕은 복사(새 `Uint8Array` 생성)합니다.

### `computeBinaryBounds(data: Uint8Array, width: number, height: number): MaskBounds`

이진 데이터를 스캔하여 모든 비-zero 픽셀을 감싸는 가장 타이트한 바운드를 반환합니다. 모든 픽셀이 0이면 `EMPTY_BOUNDS`를 반환합니다.

### `alphaMaskToBinaryMask(alphaMask: SoftMaskData, threshold = 128): BinaryMaskData`

지정된 임계값(0~255, 기본 128)을 사용하여 소프트 알파 마스크를 바이너리 마스크로 변환합니다.

### `binaryMaskToAlphaMask(binaryMask: BinaryMaskData): SoftMaskData`

바이너리 마스크를 다시 소프트 알파 마스크로 변환(픽셀당 0 또는 255).

### `interpolateStrokePoints(from: StrokePoint, to: StrokePoint, spacingPx: number): StrokePoint[]`

두 스트로크 포인트 사이의 균등 간격 보간점을 생성합니다. `spacingPx`는 픽셀 단위 최대 단계 거리입니다.

### `stampBrushDab(alphaMask: SoftMaskData, centerX: number, centerY: number, settings: BrushSettings, pressure?: number): MaskBounds`

지정된 중심 좌표에서 제공된 설정으로 단일 브러시 돕을 적용합니다. 변 dirty(변경된) 바운드를 반환합니다.

### `applyStroke(alphaMask: SoftMaskData, stroke: StrokeRecord): MaskBounds`

전체 스트로크(포인트 시퀀스)를 알파 마스크에 적용하고 전체 dirty bounds를 반환합니다.

---

## `MaskBrushEngine`

스트로크 상태를 관리하고 브러시 돕을 적용하는 주 클래스.

### `new MaskBrushEngine(width: number, height: number, initialBinaryMask?: BinaryMaskData)`

지정된 캔버스 크기로 엔진을 생성합니다. `initialBinaryMask`가 제공되면 내부적으로 소프트 알파 마스크로 변환됩니다.

#### 프로퍼티

- `mask: SoftMaskData` — 현재 알파 마스크.
- `width: number` — 마스크 너비.
- `height: number` — 마스크 높이.
- `isStroking: boolean` — 스트로크가 진행 중인지 여부.

#### 메서드

##### `beginStroke(point: StrokePoint, settings: BrushSettings): MaskBounds`

`point`에서 `settings`로 새로운 스트로크를 시작합니다. 마스크의 수정을 전 snapshot을 저장합니다. 첫 번째 돕의 dirty bounds를 반환합니다.

##### `moveStroke(point: StrokePoint): MaskBounds`

마지막 포인트에서 `point`까지 보간된 돕을 추가하여 스트로크를 계속합니다. 내부 포인트 리스트에 `point`를 추가합니다. 누적된 dirty bounds를 반환합니다.

##### `endStroke(): StrokeResult | null`

스트로크를 최종화합니다. `StrokeResult`를 반환합니다. 스트로크가 진행 중이 아니면 `null`을 반환합니다.

##### `applyPatch(bounds: MaskBounds, patch: Uint8Array): void`

지정된 바운즈에 previously extracted patch를 마스크에 씁니다. 언두/리두 또는 외부 마스크 수정에 유용합니다.

##### `toBinaryMask(threshold = 128): BinaryMaskData`

내부 소프트 알파 마스크를 주어진 임계값으로 바이너리 마스크로 변환합니다.

##### `loadBinaryMask(binaryMask: BinaryMaskData): void`

주어진 바이너리 마스크의 알파 디코드로 내부 알파 마스크를 교체합니다. 차원 mismatch 시 에러를 던집니다.

##### `clear(): void`

내부 알파 마스크를 0(검정)으로 채웁니다.

##### `renderPreview(ctx: CanvasRenderingContext2D, tint: [number, number, number] = [255, 64, 128], opacity = 0.45): void`

지정된 캔버스 컨텍스트에 미리보기 오버레이를 렌더링합니다. 각 비-zero 픽셀을 지정된 `tint` RGB 색상과 `opacity` 알파로 그립니다. UI 디버깅에 유용합니다.

### 사용 예시

```ts
import { MaskBrushEngine, type SoftMaskData } from '@blueheartsworkshop/canvas-mask-brush';
import { createCanvas, loadImage } from '@canvas/image';

const engine = new MaskBrushEngine(512, 512);

// 페인트 스트로크 시작
const startPoint = { x: 100, y: 100 };
const settings = {
  mode: 'paint',
  radius: 20,
  hardness: 0.5,
  opacity: 0.8,
  spacing: 0.25,
};
engine.beginStroke(startPoint, settings);

// 스트로크 이동
const movePoint = { x: 400, y: 400 };
engine.moveStroke(movePoint);

// 스트로크 종료 및 결과 얻기
const result = engine.endStroke();
if (result) {
  console.log('Dirty bounds:', result.dirtyBounds);
  console.log('Before patch length:', result.beforePatch.length);
  console.log('After patch length:', result.afterPatch.length);
}

// 저장/인페인팅을 위한 바이너리 마스크로 내보내기
const binary = engine.toBinaryMask(128);
```
