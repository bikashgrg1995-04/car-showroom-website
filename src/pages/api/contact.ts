import type { APIRoute } from 'astro';
import { run } from '../../lib/db';
import { json, clip } from '../../lib/http';
export const prerender = false;
export const POST: APIRoute = async ({ request }) => {
  const f = await request.formData();
  const name = clip(f.get('name'), 80), message = clip(f.get('message'), 2000);
  if (!name || !message) return json({ message: 'Name and message are required.' }, 400);
  await run('INSERT INTO contacts(name,email,phone,message) VALUES(?,?,?,?)', name, clip(f.get('email'), 120), clip(f.get('phone'), 30), message);
  return json({ message: 'Message sent. We will get back to you soon.' });
};
