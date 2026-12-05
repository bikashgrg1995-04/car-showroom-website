import type { APIRoute } from 'astro';
import { BUCKET, one, run } from '../../lib/db';
import { json, clip } from '../../lib/http';
export const prerender = false;
export const POST: APIRoute = async ({ request }) => {
  const f = await request.formData();
  const rating = parseInt(clip(f.get('rating'), 2));
  const name = clip(f.get('name'), 60), title = clip(f.get('title'), 120), body = clip(f.get('body'), 2000);
  if (!(rating >= 1 && rating <= 5) || !name || !title || !body) return json({ message: 'Please complete all required fields and choose a rating.' }, 400);
  const car = await one<{ id: number }>('SELECT id FROM cars WHERE slug=?', clip(f.get('car'), 80));
  if (!car) return json({ message: 'Vehicle not found.' }, 404);
  let imageKey: string | null = null;
  const photo = f.get('photo');
  if (photo instanceof File && photo.size > 0) {
    const ok = ['image/jpeg', 'image/png', 'image/webp'];
    if (!ok.includes(photo.type) || photo.size > 4 * 1024 * 1024) return json({ message: 'Photo must be JPG/PNG/WebP under 4 MB.' }, 400);
    if (!BUCKET()) return json({ message: 'Photo upload is not available yet. Please send the review without a photo.' }, 503);
    imageKey = `reviews/${crypto.randomUUID()}.${photo.type.split('/')[1]}`;
    await BUCKET().put(imageKey, await photo.arrayBuffer(), { httpMetadata: { contentType: photo.type } });
  }
  // verified_owner is NEVER set from public input; only an admin can verify.
  await run(`INSERT INTO reviews(car_id,display_name,rating,title,body,ownership,image_key,status) VALUES(?,?,?,?,?,?,?, 'pending')`,
    car.id, name, rating, title, body, clip(f.get('ownership'), 40), imageKey);
  return json({ message: 'Thank you! Your review will appear after moderation.' });
};
