import type { APIRoute } from 'astro';
import { verifyToken } from '../../../lib/auth';

export const GET: APIRoute = async ({ cookies }) => {
  const token = cookies.get('admin_token')?.value;

  if (!token) {
    return new Response(JSON.stringify({ user: null }), { status: 401 });
  }

  const payload = await verifyToken(token);
  if (!payload) {
    return new Response(JSON.stringify({ user: null }), { status: 401 });
  }

  return new Response(JSON.stringify({ user: payload }), { status: 200 });
};
