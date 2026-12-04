import type { APIRoute } from 'astro';
import { run } from '../../lib/db';
import { json } from '../../lib/http';
export const prerender = false;
export const POST: APIRoute = async ({ request }) => {
  const id = parseInt(String((await request.formData()).get('id') ?? ''));
  if (!id) return json({ message: 'Bad request' }, 400);
  await run(`UPDATE reviews SET helpful=helpful+1 WHERE id=? AND status='approved'`, id);
  return json({ ok: true });
};
