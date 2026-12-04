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
