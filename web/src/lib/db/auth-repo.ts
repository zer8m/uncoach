// 계정·세션 데이터 접근 계층
import { db } from "./client";

export interface UserRow {
  id: string;
  email: string;
  pass_hash: string;
}

export async function findUserByEmail(email: string): Promise<UserRow | null> {
  const sql = db();
  const rows = await sql`select id, email, pass_hash from users where email = ${email.toLowerCase()}`;
  return rows.length ? (rows[0] as UserRow) : null;
}

export async function createUser(id: string, email: string, passHash: string): Promise<void> {
  const sql = db();
  await sql`insert into users (id, email, pass_hash) values (${id}, ${email.toLowerCase()}, ${passHash})`;
}

export async function insertSession(token: string, userId: string, expiresAt: Date): Promise<void> {
  const sql = db();
  await sql`insert into auth_sessions (token, user_id, expires_at) values (${token}, ${userId}, ${expiresAt})`;
}

export async function findSessionUser(token: string): Promise<{ id: string; email: string } | null> {
  const sql = db();
  const rows = await sql`
    select u.id, u.email
    from auth_sessions s join users u on u.id = s.user_id
    where s.token = ${token} and s.expires_at > now()`;
  return rows.length ? (rows[0] as { id: string; email: string }) : null;
}

export async function deleteSession(token: string): Promise<void> {
  const sql = db();
  await sql`delete from auth_sessions where token = ${token}`;
}

// ── 비밀번호 재설정 ──────────────────────────────────────────────────────

export async function createPasswordReset(token: string, userId: string, expiresAt: Date): Promise<void> {
  const sql = db();
  await sql`insert into password_resets (token, user_id, expires_at) values (${token}, ${userId}, ${expiresAt})`;
}

/** 유효한(미사용·미만료) 재설정 토큰이면 user_id 반환, 아니면 null. */
export async function findValidReset(token: string): Promise<string | null> {
  const sql = db();
  const rows = await sql`
    select user_id from password_resets
    where token = ${token} and used_at is null and expires_at > now()`;
  return rows.length ? (rows[0].user_id as string) : null;
}

export async function markResetUsed(token: string): Promise<void> {
  const sql = db();
  await sql`update password_resets set used_at = now() where token = ${token}`;
}

/** 비밀번호 변경 + 이 계정의 모든 세션 무효화(다른 기기 강제 로그아웃). */
export async function updateUserPassword(userId: string, passHash: string): Promise<void> {
  const sql = db();
  await sql`update users set pass_hash = ${passHash} where id = ${userId}`;
  await sql`delete from auth_sessions where user_id = ${userId}`;
}
