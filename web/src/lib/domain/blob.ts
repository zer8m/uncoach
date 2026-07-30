// 경계 검증 — PUT /api/state로 들어오는 신뢰불가 입력을 유효한 AppStateBlob으로 정규화.
// 스펙(SDD): profile은 평범한 객체면 유지·아니면 null, history/assets/customSits는 배열이면 유지·아니면 [].
// 알 수 없는 키는 버린다. 레코드 내부 필드 深검증은 범위 밖(출처가 자체 클라이언트 — 컨테이너 타입만 보증).
// ponytail: 필요해지면 레코드 단위 검증(zod 등)으로 확장.
import type { AppStateBlob, Profile, SessionRecord } from './types';

function isPlainObject(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

const arr = <T>(v: unknown): T[] => (Array.isArray(v) ? (v as T[]) : []);

export function sanitizeBlob(raw: unknown): AppStateBlob {
  const o = isPlainObject(raw) ? raw : {};
  return {
    profile: isPlainObject(o.profile) ? (o.profile as unknown as Profile) : null,
    history: arr(o.history),
    assets: arr(o.assets),
    customSits: arr(o.customSits),
  };
}

/**
 * 다기기 병합 — 저장 전 기존 서버 상태와 합친다. 기기 A가 옛 스냅샷 위에서 PUT할 때
 * 기기 B가 만든 기록이 통째로 덮여 사라지던 문제(last-write-wins)를 막는다.
 * - history: append-only라 sid+ts로 union(레벨·스트릭·통계가 여기서 파생돼 유실이 치명적).
 * - profile/assets/customSits: 삭제(remove*) 의미를 보존하려면 union이 삭제를 되살리므로 incoming 우선(LWW).
 * ponytail: PUT의 read-modify-write라 완전 동시 쓰기엔 레이스가 남음(클라 400ms 디바운스로 실사용 희박).
 *           assets 유실이 문제되면 그때 삭제 tombstone과 함께 union으로 확장.
 */
export function mergeBlob(existing: AppStateBlob, incoming: AppStateBlob): AppStateBlob {
  const key = (h: SessionRecord) => `${h.sid}|${h.ts ?? ''}`;
  const seen = new Set(existing.history.map(key));
  const history = [...existing.history, ...incoming.history.filter((h) => !seen.has(key(h)))];
  return {
    profile: incoming.profile ?? existing.profile,
    history,
    assets: incoming.assets,
    customSits: incoming.customSits,
  };
}
