import type { APIRoute } from 'astro';
import { connectToDatabase } from '../../../lib/mongodb';
import { signToken } from '../../../lib/auth';
import bcrypt from 'bcryptjs';

export const POST: APIRoute = async ({ request, cookies }) => {
  try {
    const body = await request.json();
    const { email, password } = body;

    if (!email || !password) {
      return new Response(JSON.stringify({ error: 'Email y contraseña son requeridos' }), {
        status: 400,
      });
    }

    const { db } = await connectToDatabase();

    // Auto-crear el primer usuario si no existe ninguno
    const usersCount = await db.collection('users').countDocuments();
    if (usersCount === 0) {
      const hashedPassword = await bcrypt.hash(password, 10);
      await db.collection('users').insertOne({ email, password: hashedPassword });
    }

    const user = await db.collection('users').findOne({ email });
    if (!user) {
      return new Response(JSON.stringify({ error: 'Credenciales inválidas' }), { status: 401 });
    }

    const isValid = await bcrypt.compare(password, user.password);
    if (!isValid) {
      return new Response(JSON.stringify({ error: 'Credenciales inválidas' }), { status: 401 });
    }

    const token = await signToken({ email: user.email, id: user._id.toString() });

    // Guardar token en cookie
    cookies.set('admin_token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: 60 * 60 * 24, // 1 dia
    });

    return new Response(JSON.stringify({ success: true, user: { email: user.email } }), {
      status: 200,
    });
  } catch (error) {
    console.error('Login API error:', error);
    return new Response(JSON.stringify({ error: 'An internal server error occurred' }), {
      status: 500,
    });
  }
};
