// 데이터 접근 계층 — 앱 상태 blob(app_state) + 세분 테이블(sessions/assets)
import { db } from './client';
import type { AppStateBlob, Scores } from '../domain/types';

const md = (ts: string | Date) => {
  const d = new Date(ts);
  return `${d.getMonth() + 1}.${d.getDate()}`;
};

/** 기기 레코드 보장 (FK 참조 전 호출) */
export async function ensureDevice(id: string): Promise<void> {
  const sql = db();
  await sql`insert into profiles (device_id) values (${id}) on conflict (device_id) do nothing`;
}

// ── 앱 상태 blob (프로토타입 호환 저장 단위) ──────────────────────────────
export async function getBlob(id: string): Promise<AppStateBlob | null> {
  const sql = db();
  const rows = await sql`select data from app_state where device_id = ${id}`;
  return rows.length ? (rows[0].data as AppStateBlob) : null;
}

export async function saveBlob(id: string, data: AppStateBlob): Promise<void> {
  const sql = db();
  await sql`
    insert into app_state (device_id, data, updated_at)
    values (${id}, ${sql.json(data as unknown as Parameters<typeof sql.json>[0])}, now())
    on conflict (device_id) do update set data = excluded.data, updated_at = now()`;
}

// ── 세분 테이블 (궤적 통계·쿼리용, 옵션) ──────────────────────────────────
export async function addSession(
  id: string,
  { situationId, scores, total }: { situationId: string; scores: Scores; total: number },
): Promise<{ id: string; d: string }> {
  const sql = db();
  await ensureDevice(id);
  const rows = await sql`
    insert into sessions (device_id, situation_id, context, register, strategy, total)
    values (${id}, ${situationId}, ${scores.context ?? null}, ${scores.register ?? null}, ${scores.strategy ?? null}, ${total ?? null})
    returning id, created_at`;
  return { id: String(rows[0].id), d: md(rows[0].created_at) };
}

export async function upsertProfile(
  id: string,
  { role, goal }: { role?: string | null; goal?: string | null },
): Promise<void> {
  const sql = db();
  await sql`
    insert into profiles (device_id, role, goal, updated_at)
    values (${id}, ${role ?? null}, ${goal ?? null}, now())
    on conflict (device_id) do update set role = excluded.role, goal = excluded.goal, updated_at = now()`;
}
