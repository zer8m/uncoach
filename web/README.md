# 언코 — 풀스택 (Next.js + Postgres + Claude)

커스텀 DSL 프로토타입(`../index.html`)을 **Next.js 16 App Router** 풀스택으로 재구현한 버전.

- **프론트**: React 19 (App Router) + Tailwind v4
- **백엔드**: Route Handlers (`/api/score`, `/api/state`), Node 런타임
- **DB**: Postgres (Neon 등) — 기기별 상태 blob 저장
- **채점**: Claude(`claude-opus-4-8`) structured outputs, per-situation 루브릭 주입, 1~3 척도

## 구조

```
src/
  app/
    api/score/route.ts     채점 (Claude)
    api/state/route.ts     상태 로드/저장 (Postgres)
    page.tsx / layout.tsx  진입점
  components/
    AppShell.tsx           화면 라우팅 + 하단 탭바
    screens/               Onboarding·Home·Picker·Train·Trajectory
  lib/
    domain/                69개 상황 + 3축·루브릭·페르소나 (프로토타입 이식)
    scoring/               채점 프롬프트·스키마·Claude 호출
    db/                    postgres client·repo·schema
    server/device.ts       device_id 쿠키
    client/                store(상태) · api(fetch)
scripts/migrate.mjs        DB 스키마 적용
```

## 셋업

1. **환경변수**: `.env.local.example` → `.env.local` 복사 후 채우기
   - `DATABASE_URL` — Neon(neon.tech, 무료) pooled 연결 문자열 (`...-pooler...?sslmode=require`)
   - `ANTHROPIC_API_KEY` — console.anthropic.com
2. **의존성**: `npm install`
3. **DB 마이그레이션**: `npm run migrate` (스키마 멱등 적용)
4. **개발 서버**: `npm run dev` → http://localhost:3000

> 키·DB 없이도 부팅됩니다. DB 없으면 상태는 localStorage 폴백, 키 없으면 채점만 503 안내.

## 명령

| 명령 | 설명 |
|---|---|
| `npm run dev` | 개발 서버 |
| `npm run build` | 프로덕션 빌드 |
| `npm run typecheck` | 타입 검사 |
| `npm run migrate` | DB 스키마 적용 |

## 배포 (예정)

Vercel에 이 `web/` 디렉터리를 Root로 연결 → 환경변수(`DATABASE_URL`, `ANTHROPIC_API_KEY`) 설정 → 배포.
