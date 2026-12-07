import type { APIRoute } from 'astro';
import { all, money } from '../../lib/db';
import { cardPhoto } from '../../lib/photos';
import { json } from '../../lib/http';
export const prerender = false;
export const GET: APIRoute = async ({ url }) => {
  const q = (url.searchParams.get('q') || '').trim().slice(0, 40);
  if (!q) return json({ q, results: [] });
  const like = `%${q.replace(/[%_]/g, '')}%`;
  const rows = await all(
    `SELECT c.*, b.name AS brand_name FROM cars c JOIN brands b ON b.id=c.brand_id
     WHERE c.published=1 AND (c.name LIKE ? OR b.name LIKE ? OR c.category LIKE ? OR c.fuel LIKE ?)
     ORDER BY (c.name LIKE ?) DESC, c.featured DESC, c.id LIMIT 6`,
    like, like, like, like, `${q.replace(/[%_]/g, '')}%`,
  );
  return json({
    q,
    results: rows.map((c: any) => ({
      name: c.name, href: `/cars/${c.slug}/overview`, brand: c.brand_name, category: c.category || '',
      price: c.price != null ? money(c.price) : '', photo: cardPhoto(c, 160),
    })),
  });
};
