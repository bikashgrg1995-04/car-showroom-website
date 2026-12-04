import type { APIRoute } from 'astro';
import { run } from '../../lib/db';
import { json, clip } from '../../lib/http';
import { SUBJECTS } from '../../lib/contact';
export const prerender = false;
export const POST: APIRoute = async ({ request }) => {
  const f = await request.formData();
  const name = clip(f.get('name'), 80), email = clip(f.get('email'), 120), phone = clip(f.get('phone'), 30);
  const subject = clip(f.get('subject'), 40), text = clip(f.get('message'), 1900);
  if (!name || !text) return json({ message: 'Name and message are required.' }, 400);
  if (!email && !phone) return json({ message: 'Add an email or phone number so we can reply.' }, 400);
  const message = SUBJECTS.includes(subject) ? `[${subject}] ${text}` : text;
  await run('INSERT INTO contacts(name,email,phone,message) VALUES(?,?,?,?)', name, email, phone, message);
  return json({ message: 'Message sent. We will get back to you soon.' });
};
