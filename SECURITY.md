
# Security

## Supported Versions

If you discover a security vulnerability, please report it as described below.

| Version | Status |
|---|---|
| `0.x` (current) | :white_check_mark: Supported |
| `0.0.x` prior | :x: Unsupported |

## Reporting Security Vulnerabilities

Please report security issues via the [GitHub Security Advisories](https://github.com/BlueHeartsWorkShop/canvas-mask-brush/security/advisories) page for this repository, or send a private email to security@bluehearts.workshop.

We will acknowledge receipt within 48 hours and will triage the issue. For more information, see the [GitHub Security Bug Bounty program](https://github.com/features/security-bug-bounty).

## Best Practices

- Keep dependencies at their latest patch version.
- Run `pnpm typecheck` and `pnpm test` before publishing changes.
- The library is **zero-dependency** and operates on `Uint8Array`; avoid passing untrusted external `ArrayBuffer` data without validation.

---

Bilingual / 양어국:

## 지원되는 버전

보안 취약점을 발견하셨다면 아래에 설명된 방법으로 보고해 주세요.

| 버전 | 상태 |
|---|---|
| `0.x` (current) | :white_check_mark: 지원됨 |
| `0.0.x` 이전 | :x: 지원되지 않음 |

## 보안 취약점 보고

GitHub Security Advisories 페이지 https://github.com/BlueHeartsWorkShop/canvas-mask-brush/security/advisories 또는 security@bluehearts.workshop로 이메일을 보내 보안을 보고해 주세요.

접수 후 48시간 내에 응답하며, 이슈를 triage합니다. 보다 자세한 내용은 [GitHub Security Bug Bounty 프로그램](https://github.com/features/security-bug-bounty)을 참조하세요.

## 모범 사례

- 의존성을 최신 패치 버전으로 유지합니다.
- 변경 사항을 게시하기 전 `pnpm typecheck` 및 `pnpm test`를 실행합니다.
- 이 라이브러리는 **0 의존성**이며 `Uint8Array`를 기반으로 연산합니다. 검증되지 않은 외부 `ArrayBuffer` 데이터는 전달하지 마세요.
