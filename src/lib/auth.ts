import { cfg } from './db';
/** HTTP Basic auth against the ADMIN_PASSWORD secret. Returns a 401 Response if not authorised. */
export function requireAdmin(request: Request): Response | null {
  const pw = cfg().ADMIN_PASSWORD;
  if (!pw) return new Response('ADMIN_PASSWORD secret is not set.', { status: 503 });
  const h = request.headers.get('authorization') || '';
  if (h.startsWith('Basic ')) {
    const [, p = ''] = atob(h.slice(6)).split(':');
    if (p === pw) return null;
  }
  return new Response('Authentication required', { status: 401, headers: { 'www-authenticate': 'Basic realm="Showroom admin"' } });
}
