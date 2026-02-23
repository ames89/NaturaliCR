import type { APIRoute } from 'astro';
import { connectToDatabase } from '../../lib/mongodb';
import { verifyToken } from '../../lib/auth';
import { z } from 'zod';

const eventSchema = z.object({
  title: z.string(),
  start_year: z.number(),
  end_year: z.number().nullable(),
  category: z.string(),
  description: z.string(),
  achievements: z.array(z.string()),
  image_url: z.string().nullable(),
});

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
    const rawBody = await request.json();
    const validationResult = eventSchema.safeParse(rawBody);

    if (!validationResult.success) {
      return new Response(JSON.stringify({ error: 'Invalid input' }), { status: 400 });
    }

    const { db } = await connectToDatabase();
    
    await db.collection('timeline_events').insertOne(validationResult.data);

    return new Response(JSON.stringify({ success: true }), { status: 200 });
  } catch (error: any) {
    return new Response(JSON.stringify({ error: error.message }), { status: 500 });
  }
};
