import { env } from 'cloudflare:workers';

const e = env as any;
// batch() is how the admin pages write, so it also clears the short-lived cache below
export const DB = () => new Proxy(e.DB as D1Database, {
  get(t: any, k) {
    if (k === 'batch') return (...a: any[]) => { cache.clear(); return t.batch(...a); };
    const v = t[k]; return typeof v === 'function' ? v.bind(t) : v;
  },
}) as D1Database;
export const BUCKET = () => e.IMAGES as R2Bucket;
export const cfg = () => e as { ADMIN_PASSWORD?: string; IMAGE_TRANSFORM?: string };

export async function all<T = any>(sql: string, ...binds: unknown[]): Promise<T[]> {
  const r = await DB().prepare(sql).bind(...binds).all<T>();
  return r.results ?? [];
}
export async function one<T = any>(sql: string, ...binds: unknown[]): Promise<T | null> {
  return (await DB().prepare(sql).bind(...binds).first<T>()) ?? null;
}
export async function run(sql: string, ...binds: unknown[]) {
  cache.clear(); // any write makes cached public data stale in this isolate
  return DB().prepare(sql).bind(...binds).run();
}

// Short-lived cache for data every page needs (settings, car list in the booking popup).
// It removes repeated D1 round trips; admin writes clear it immediately, other isolates catch up within the TTL.
const cache = new Map<string, { t: number; v: unknown }>();
export async function cached<T>(key: string, ttlMs: number, fn: () => Promise<T>): Promise<T> {
  const hit = cache.get(key);
  if (hit && Date.now() - hit.t < ttlMs) return hit.v as T;
  const v = await fn();
  cache.set(key, { t: Date.now(), v });
  return v;
}

export async function getSettings(): Promise<Record<string, string>> {
  try {
    return await cached('settings', 15000, async () => {
      const rows = await all<{ key: string; value: string }>('SELECT key,value FROM settings');
      return Object.fromEntries(rows.map((r) => [r.key, r.value ?? '']));
    });
  } catch { return {}; }
}

/** Image URL for an R2 key. Optionally routed through Cloudflare Image Transformations. */
export function img(key?: string | null, width?: number): string | null {
  if (!key) return null;
  if (key.startsWith('https://')) return key; // external image link
  const base = `/media/${key}`;
  if (width && cfg().IMAGE_TRANSFORM === 'true') return `/cdn-cgi/image/width=${width},quality=82,format=auto${base}`;
  return base;
}
/** The car shown by the bundled photos in public/hero/. Other cars need their own "Main photo". */
export const BUNDLED_PHOTO_SLUG = 'land-cruiser-300';
export const money = (n?: number | null) => (n == null ? '—' : '$' + n.toLocaleString('en-US'));
export const val = (v: unknown) => (v === null || v === undefined || v === '' ? '—' : String(v));

export const TABS = ['overview', 'specifications', 'features', 'gallery', 'safety', 'reviews'] as const;
export type Tab = (typeof TABS)[number];
