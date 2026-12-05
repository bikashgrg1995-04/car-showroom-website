import type { APIContext } from 'astro';
import { DB, one, run } from './db';

export type Role = 'superadmin' | 'owner' | 'admin';
export interface User { id: number; username: string; name: string; role: Role; must_change: number }
/** account: own password · content: cars, features, offers, reviews, enquiries · settings: showroom details · users: accounts */
export type Perm = 'account' | 'content' | 'settings' | 'users';
// The superadmin is the software provider: it only gives access. Showroom data belongs to the showroom's own users.
const PERMS: Record<Role, Perm[]> = {
  superadmin: ['account', 'users'],
  owner: ['account', 'content', 'settings'],
  admin: ['account', 'content'],
};
export const homeOf = (user: User) => (can(user, 'content') ? '/admin' : '/admin/users');
export const can = (user: User, perm: Perm) => PERMS[user.role]?.includes(perm) ?? false;

const COOKIE = 'sid';
const SESSION_SECONDS = 60 * 60 * 24 * 7;
const ITERATIONS = 100_000; // highest PBKDF2 count Cloudflare Workers allows
export const MIN_PASSWORD = 10;

const hex = (b: ArrayBuffer | Uint8Array) => [...new Uint8Array(b as ArrayBuffer)].map((x) => x.toString(16).padStart(2, '0')).join('');
const randomHex = (bytes: number) => hex(crypto.getRandomValues(new Uint8Array(bytes)));
const sha256 = async (text: string) => hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)));
async function derive(password: string, salt: string) {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits']);
  return hex(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: new TextEncoder().encode(salt), iterations: ITERATIONS }, key, 256));
}
const equal = (a: string, b: string) => {
  let diff = a.length ^ b.length;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i % b.length);
  return diff === 0;
};
/** Compares two secrets without leaking where they differ. */
export const sameSecret = async (a: string, b: string) => equal(await sha256(a), await sha256(b));

export async function hashPassword(password: string) {
  const salt = randomHex(16);
  return { salt, hash: await derive(password, salt) };
}
export async function checkPassword(password: string, salt: string, hash: string) {
  return equal(await derive(password, salt), hash);
}
export function passwordProblem(password: string): string | null {
  if (password.length < MIN_PASSWORD) return `Password must be at least ${MIN_PASSWORD} characters.`;
  if (password.length > 200) return 'Password is too long.';
  return null;
}
export const temporaryPassword = () => {
  const chars = 'abcdefghjkmnpqrstuvwxyzABCDEFGHJKMNPQRSTUVWXYZ23456789';
  return [...crypto.getRandomValues(new Uint32Array(14))].map((n) => chars[n % chars.length]).join('');
};

// ---- lockout ----
const WINDOW = 15 * 60;
const now = () => Math.floor(Date.now() / 1000);
export const clientIp = (request: Request) => request.headers.get('cf-connecting-ip') || 'local';
/** Counts an attempt and returns false once more than `limit` were made in 15 minutes. */
export async function allowAttempt(key: string, limit: number) {
  const t = now();
  const row = await DB().prepare(
    `INSERT INTO login_attempts(key,count,reset_at) VALUES(?1,1,?2)
     ON CONFLICT(key) DO UPDATE SET count = CASE WHEN reset_at < ?3 THEN 1 ELSE count + 1 END,
       reset_at = CASE WHEN reset_at < ?3 THEN ?2 ELSE reset_at END
     RETURNING count`).bind(key, t + WINDOW, t).first<{ count: number }>();
  return (row?.count ?? 1) <= limit;
}
export const clearAttempts = (key: string) => run('DELETE FROM login_attempts WHERE key=?', key);

// ---- sessions ----
type Ctx = Pick<APIContext, 'request' | 'cookies' | 'url' | 'redirect'> & { response?: { headers: Headers } };

export async function startSession(ctx: Ctx, userId: number) {
  const token = randomHex(32);
  await run('DELETE FROM sessions WHERE expires_at < ?', now());
  await run('INSERT INTO sessions(token_hash,user_id,expires_at) VALUES(?,?,?)', await sha256(token), userId, now() + SESSION_SECONDS);
  await run(`UPDATE users SET last_login=datetime('now') WHERE id=?`, userId);
  ctx.cookies.set(COOKIE, token, { path: '/', httpOnly: true, sameSite: 'lax', secure: ctx.url.protocol === 'https:', maxAge: SESSION_SECONDS });
}
export async function currentUser(ctx: Ctx): Promise<User | null> {
  const token = ctx.cookies.get(COOKIE)?.value;
  if (!token) return null;
  return one<User>(`SELECT u.id,u.username,u.name,u.role,u.must_change FROM sessions s JOIN users u ON u.id=s.user_id
    WHERE s.token_hash=? AND s.expires_at>? AND u.active=1`, await sha256(token), now());
}
export async function endSession(ctx: Ctx) {
  const token = ctx.cookies.get(COOKIE)?.value;
  if (token) await run('DELETE FROM sessions WHERE token_hash=?', await sha256(token));
  ctx.cookies.delete(COOKIE, { path: '/' });
}
export const endAllSessions = (userId: number) => run('DELETE FROM sessions WHERE user_id=?', userId);

/** Every admin page and API calls this first. Returns the user, or the response to send instead. */
export async function guard(ctx: Ctx, perm: Perm = 'content', opts: { allowTemporary?: boolean } = {}): Promise<User | Response> {
  ctx.response?.headers.set('cache-control', 'no-store');
  ctx.response?.headers.set('x-frame-options', 'DENY');
  const user = await currentUser(ctx);
  if (!user) return ctx.redirect('/admin/login', 303);
  if (user.must_change && !opts.allowTemporary) return ctx.redirect('/admin/password', 303);
  if (!can(user, perm)) return new Response('You do not have access to this page.', { status: 403 });
  return user;
}
export const hasSuperadmin = async () => !!(await one(`SELECT 1 AS x FROM users WHERE role='superadmin'`));
