# @blueheartsworkshop/canvas-mask-brush

@blueheartsworkshop/canvas-magic-wand와 100% 호환되는 의존성 0개 순수 Canvas/Uint8Array 수동 마스크 브러시·지우개 스트로크 엔진입니다.

## 설치

```bash
pnpm add @blueheartsworkshop/canvas-mask-brush
```

## 빠른 시작

```ts
import { MaskBrushEngine } from '@blueheartsworkshop/canvas-mask-brush';

const engine = new MaskBrushEngine(512, 512);

// 페인트 스트로크 시작
engine.beginStroke({ x: 100, y: 100 }, {
  mode: 'paint',
  radius: 20,
  hardness: 0.5,
  opacity: 0.8,
  spacing: 0.25,
});

// 스트로크 이동
engine.moveStroke({ x: 400, y: 400 });

// 스트로크 종료 및 결과 얻기
const result = engine.endStroke();
if (result) {
  console.log('Dirty bounds:', result.dirtyBounds);
  // result.beforePatch / result.afterPatch를 활용하여 언두/리두 구현 가능
}

// 바이너리 마스크 내보내기
const binary = engine.toBinaryMask(128);
```

## 주요 기능

- **의존성 0개**: 브라우저 Canvas 및 `Uint8Array` API만 사용합니다.
- **호환성**: @blueheartsworkshop/canvas-magic-wand 바이너리 마스크 포맷과 호환됩니다.
- **스트로크 파이프라인**: before/after 패치를 포함한 `beginStroke` → `moveStroke` → `endStroke`.
- **브러시 설정**: 반경, 하드니스, 불투명도, 간격, 압력 감지.
- **지우개 모드**: `BrushMode`를 통한 지우개 지원.
- **미리보기 렌더링**: UI 디버깅을 위한 `renderPreview`.
- **다국어 문서**: 영어 `docs/api.md`, 한국어 `docs/api.ko.md`.

## 문서

- **API 참조 (영어)**: <https://github.com/BlueHeartsWorkShop/canvas-mask-brush/blob/main/docs/api.md>
- **API 참조 (한국어)**: <https://github.com/BlueHeartsWorkShop/canvas-mask-brush/blob/main/docs/api.ko.md>
- **기여 가이드**: <https://github.com/BlueHeartsWorkShop/canvas-mask-brush/blob/main/CONTRIBUTING.md>
- **보안 정책**: <https://github.com/BlueHeartsWorkShop/canvas-mask-brush/blob/main/SECURITY.md>

## 라이선스

MIT
