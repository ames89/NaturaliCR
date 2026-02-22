import { SignJWT, jwtVerify } from 'jose';

const secretStr = import.meta.env.JWT_SECRET || process.env.JWT_SECRET || 'super-secret-key-123';
const ENCODED_SECRET = new TextEncoder().encode(secretStr);

export async function signToken(payload: any) {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256' })
    .setExpirationTime('24h')
    .sign(ENCODED_SECRET);
}

export async function verifyToken(token: string) {
  try {
    const { payload } = await jwtVerify(token, ENCODED_SECRET);
    return payload;
  } catch (error) {
    return null;
  }
}
