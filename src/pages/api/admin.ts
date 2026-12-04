import type { APIRoute } from 'astro';
import { BUCKET, run } from '../../lib/db';
import { requireAdmin } from '../../lib/auth';
import { json, clip } from '../../lib/http';
export const prerender = false;
export const POST: APIRoute = async ({ request, redirect }) => {
  const denied = requireAdmin(request); if (denied) return denied;
  const f = await request.formData();
  const action = clip(f.get('action'), 30);
  const id = parseInt(clip(f.get('id'), 12));
  if (action === 'review-approve') await run(`UPDATE reviews SET status='approved' WHERE id=?`, id);
  else if (action === 'review-reject') await run(`UPDATE reviews SET status='rejected' WHERE id=?`, id);
  else if (action === 'review-verify') await run(`UPDATE reviews SET verified_owner=1 WHERE id=?`, id);
  else if (action === 'td-done') await run(`UPDATE test_drives SET status='done' WHERE id=?`, id);
  else if (action === 'feature-save' || action === 'feature-delete') {
    const carId = parseInt(clip(f.get('car_id'), 12));
    if (!carId) return json({ message: 'Missing car' }, 400);
    if (action === 'feature-delete') await run('DELETE FROM car_features WHERE id=? AND car_id=?', id, carId);
    else {
      const category = clip(f.get('category'), 30), name = clip(f.get('name'), 80);
      if (!['Exterior', 'Interior', 'Technology'].includes(category) || !name) return json({ message: 'Category and name are required' }, 400);
      const zone = clip(f.get('zone'), 12);
      const percent = (key: string) => { const v = clip(f.get(key), 8), n = Number(v); return v !== '' && n >= 0 && n <= 100 ? n : null; };
      let x = percent('hot_x'), y = percent('hot_y');
      if (x === null || y === null) x = y = null;
      const values = [category, name, clip(f.get('description'), 500) || null, clip(f.get('benefit'), 200) || null,
        ['front', 'side', 'rear', 'roof', 'wheels', 'interior', 'engine'].includes(zone) ? zone : 'front',
        x, y, f.get('verified') ? 1 : 0, parseInt(clip(f.get('sort'), 6)) || 0];
      if (id) await run('UPDATE car_features SET category=?, name=?, description=?, benefit=?, zone=?, hot_x=?, hot_y=?, verified=?, sort=? WHERE id=? AND car_id=?', ...values, id, carId);
      else await run('INSERT INTO car_features(category,name,description,benefit,zone,hot_x,hot_y,verified,sort,car_id) VALUES(?,?,?,?,?,?,?,?,?,?)', ...values, carId);
    }
    return redirect(`/admin/features?car=${carId}&saved=1`, 303);
  }
  else if (action === 'upload') {
    const file = f.get('file');
    if (!(file instanceof File) || !file.size) return json({ message: 'No file' }, 400);
    const name = file.name.replace(/[^a-zA-Z0-9._-]/g, '-').toLowerCase();
    const key = `${clip(f.get('folder'), 40).replace(/[^a-z0-9/_-]/gi, '') || 'uploads'}/${name}`;
    await BUCKET().put(key, await file.arrayBuffer(), { httpMetadata: { contentType: file.type || 'application/octet-stream' } });
    return redirect(`/admin?uploaded=${encodeURIComponent(key)}`, 303);
  } else return json({ message: 'Unknown action' }, 400);
  return redirect('/admin', 303);
};
