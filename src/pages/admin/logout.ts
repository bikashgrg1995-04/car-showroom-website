import type { APIRoute } from 'astro';
import { endSession } from '../../lib/auth';
export const prerender = false;
export const POST: APIRoute = async (ctx) => { await endSession(ctx); return ctx.redirect('/admin/login', 303); };
