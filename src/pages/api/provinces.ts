import type { APIRoute } from 'astro';
import { connectToDatabase } from '../../lib/mongodb';
import { verifyToken } from '../../lib/auth';
import { z } from 'zod';

const provinceSchema = z.object({
  id: z.string(),
  name: z.string(),
  limits_text: z.string(),
  cantons_list: z.array(z.string()),
});

export const GET: APIRoute = async ({ request }) => {
  try {
    const url = new URL(request.url);
    const id = url.searchParams.get('id');
    const { db } = await connectToDatabase();

    if (id) {
      const province = await db.collection('provinces').findOne({ id });
      return new Response(JSON.stringify(province || null), { status: 200 });
    }

    const provinces = await db.collection('provinces').find().toArray();
    return new Response(JSON.stringify(provinces), { status: 200 });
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
    const rawBody = await request.json();
    const validationResult = provinceSchema.safeParse(rawBody);

    if (!validationResult.success) {
      return new Response(JSON.stringify({ error: 'Invalid input' }), { status: 400 });
    }

    const { id, ...updateData } = validationResult.data;
    const { db } = await connectToDatabase();

    // Upsert equivalent based on ID
    await db.collection('provinces').updateOne({ id }, { $set: updateData }, { upsert: true });

    return new Response(JSON.stringify({ success: true }), { status: 200 });
  } catch (error: any) {
    return new Response(JSON.stringify({ error: error.message }), { status: 500 });
  }
};
