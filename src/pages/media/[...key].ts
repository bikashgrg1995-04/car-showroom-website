import type { APIRoute } from 'astro';
import { BUCKET } from '../../lib/db';

export const GET: APIRoute = async ({ params, request }) => {
  const key = params.key;
  if (!key || !BUCKET()) return new Response('Not found', { status: 404 });
  const obj = await BUCKET().get(key);
  if (!obj) return new Response('Not found', { status: 404 });
  const h = new Headers();
  obj.writeHttpMetadata(h);
  h.set('etag', obj.httpEtag);
  h.set('cache-control', 'public, max-age=31536000, immutable');
  if (request.headers.get('if-none-match') === obj.httpEtag) return new Response(null, { status: 304, headers: h });
  return new Response(obj.body, { headers: h });
};
