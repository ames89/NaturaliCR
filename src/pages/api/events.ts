import type { APIRoute } from 'astro';
import { connectToDatabase } from '../../lib/mongodb';
import { verifyToken } from '../../lib/auth';

export const GET: APIRoute = async () => {
  try {
    const { db } = await connectToDatabase();
    const events = await db.collection('timeline_events').find().sort({ start_year: 1 }).toArray();
    return new Response(JSON.stringify(events), { status: 200 });
  } catch (error: any) {
    return new Response(JSON.stringify({ error: error.message }), { status: 500 });
  }
};

export const POST: APIRoute = async ({ request, cookies }) => {
  const token = cookies.get('admin_token')?.value;
  if (!token || !(await verifyToken(token))) {
    return new Response(JSON.stringify({ error: 'No autorizado' }), { status: 401 });
  }

  try {
    const body = await request.json();
    const { db } = await connectToDatabase();
    
    await db.collection('timeline_events').insertOne(body);

    return new Response(JSON.stringify({ success: true }), { status: 200 });
  } catch (error: any) {
    return new Response(JSON.stringify({ error: error.message }), { status: 500 });
  }
};
