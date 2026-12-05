import { env } from 'cloudflare:workers';

const e = env as any;
export const DB = () => e.DB as D1Database;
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
  return DB().prepare(sql).bind(...binds).run();
}

export async function getSettings(): Promise<Record<string, string>> {
  try {
    const rows = await all<{ key: string; value: string }>('SELECT key,value FROM settings');
    return Object.fromEntries(rows.map((r) => [r.key, r.value ?? '']));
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
