# Contributing

Thank you for considering contributing to @blueheartsworkshop/canvas-mask-brush! This project follows the same conventions as @blueheartsworkshop/canvas-magic-wand.

## Code of Conduct

Please read and follow the [GitHub Community Guidelines](https://docs.github.com/en/site-policy/community-standards/code-of-conduct).

## Getting Started

### Node & Tooling

- **Node version**: `>=20`
- **Package manager**: `pnpm` (v10+)

### Setup

```bash
pnpm install --frozen-lockfile
```

### Available Scripts

| Script | Description |
|---|---|
| `pnpm typecheck` | Run type checking with `tsc --noEmit` |
| `pnpm test` | Run tests with `vitest run` |
| `pnpm build` | Build with `tsup` |
| `pnpm check:pack` | Validate packaging with `publint` and `attw` |

### Workflow

1. Fork the repo and clone locally.
2. Create a branch: `git checkout -b feature/foo`.
3. Make your changes. Keep changes focused and ensure all checks pass:
   ```bash
   pnpm typecheck && pnpm test && pnpm build
   ```
4. Commit with a clear message.
5. Push and open a Pull Request.

### PR Checklist

- [ ] Tests added/updated for new functionality.
- [ ] `pnpm typecheck` passes.
- [ ] `pnpm test` passes.
- [ ] `pnpm build` succeeds.
- [ ] Documentation (if applicable) is updated.
- [ ] No new `sideEffects` in `package.json`.
- [ ] Linked issue reference (e.g., `Fixes #42`).

### CI

This project uses GitHub Actions. The CI config is at `.github/workflows/ci.yml`. It runs on every push and pull request to `main`, executing `pnpm install --frozen-lockfile`, typecheck, test, build, and check:pack.

Please ensure all CI checks pass before requesting a merge.

---

Bilingual / 양어국:

| 한국어 | English |
|---|---|
| 기여해 주셔서 감사합니다! `@blueheartsworkshop/canvas-mask-brush`에 기여해 주셔서 감사합니다. 이 프로젝트는 `@blueheartsworkshop/canvas-magic-wand`와 동일한 컨벤션을 따릅니다. | Thank you for considering contributing to @blueheartsworkshop/canvas-mask-brush! This project follows the same conventions as @blueheartsworkshop/canvas-magic-wand. |
| **코드 오브 콘덕트** | **Code of Conduct** |
| [GitHub Community Guidelines](https://docs.github.com/en/site-policy/community-standards/code-of-conduct)를 읽고 따르세요. | Please read and follow the [GitHub Community Guidelines](https://docs.github.com/en/site-policy/community-standards/code-of-conduct). |
| **Node 및 툴링** | **Node & Tooling** |
| `>=20` 버전의 Node.js | Node version `>=20` |
| `pnpm` (v10+) | Package manager `pnpm` (v10+) |
| **설정** | **Setup** |
| ```bash | ```bash |
| pnpm install --frozen-lockfile | pnpm install --frozen-lockfile |
| ``` | ``` |
| **사용 가능한 스크립트** | **Available Scripts** |
| 스크립트 | 설명 |
| `pnpm typecheck` | `tsc --noEmit`으로 타입 체크 |
| `pnpm test` | `vitest run`으로 테스트 실행 |
| `pnpm build` | `tsup`으로 빌드 |
| `pnpm check:pack` | `publint` 및 `attw`로 패키징 검증 |
| **워크플로우** | **Workflow** |
| 1. 포크 후 로컬로 클론합니다. | 1. Fork the repo and clone locally. |
| 2. 브랜치를 생성합니다: `git checkout -b feature/foo`. | 2. Create a branch: `git checkout -b feature/foo`. |
| 3. 변경을 진행합니다. 변경 사항은 집중적으로 유지하고 모든 체크가 통과하는지 확인합니다. | 3. Make your changes. Keep changes focused and ensure all checks pass: |
| ```bash | ```bash |
| pnpm typecheck && pnpm test && pnpm build | pnpm typecheck && pnpm test && pnpm build |
| ``` | ``` |
| 4. 커밋 메시지를 명확히 씁니다. | 4. Commit with a clear message. |
| 5. 푸시하고 Pull Request를 엽니다. | 5. Push and open a Pull Request. |
| **PR 체크리스트** | **PR Checklist** |
| [ ] 새로운 기능에 대한 테스트 추가/업데이트 | [ ] Tests added/updated for new functionality. |
| [ ] `pnpm typecheck`가 통과하는지 확인 | [ ] `pnpm typecheck` passes. |
| [ ] `pnpm test`가 통과하는지 확인 | [ ] `pnpm test` passes. |
| [ ] `pnpm build`가 성공하는지 확인 | [ ] `pnpm build` succeeds. |
| [ ] 문서가 업데이트되어야 한다면 추가 | [ ] Documentation (if applicable) is updated. |
| [ ] `package.json`에 새로운 `sideEffects` 없음 | [ ] No new `sideEffects` in `package.json`. |
| [ ] 이슈 참조 포함 (예: `Fixes #42`) | [ ] Linked issue reference (e.g., `Fixes #42`). |
| **CI** | **CI** |
| 이 프로젝트는 GitHub Actions를 사용합니다. CI 설정은 `.github/workflows/ci.yml`에 있습니다. `main`에 푸시하거나 pull request가 들어오면 실행되며, `pnpm install --frozen-lockfile`, 타입 체크, 테스트, 빌드, check:pack을 실행합니다. | This project uses GitHub Actions. The CI config is at `.github/workflows/ci.yml`. It runs on every push and pull request to `main`, executing `pnpm install --frozen-lockfile`, typecheck, test, build, and check:pack. |
| PR을 요청하기 전 모든 CI 체크가 통과하는지 확인해 주세요. | Please ensure all CI checks pass before requesting a merge. |
