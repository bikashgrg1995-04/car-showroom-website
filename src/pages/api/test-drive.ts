import type { APIRoute } from 'astro';
import { one, run } from '../../lib/db';
import { json, clip } from '../../lib/http';
export const prerender = false;
export const POST: APIRoute = async ({ request }) => {
  const f = await request.formData();
  const name = clip(f.get('name'), 80), phone = clip(f.get('phone'), 30);
  if (!name || !phone) return json({ message: 'Name and phone are required.' }, 400);
  const car = await one<{ id: number }>('SELECT id FROM cars WHERE slug=?', clip(f.get('car'), 80));
  await run('INSERT INTO test_drives(car_id,name,email,phone,preferred_date,preferred_time,notes) VALUES(?,?,?,?,?,?,?)',
    car?.id ?? null, name, clip(f.get('email'), 120), phone, clip(f.get('date'), 20), clip(f.get('time'), 20), clip(f.get('notes'), 500));
  return json({ message: 'Thank you! We will contact you shortly to confirm your test drive.' });
};
