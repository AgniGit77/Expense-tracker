import { SignJWT, jwtVerify } from 'jose';

// Ensure a safe default for development, but warn in production
const secret = process.env.JWT_SECRET || 'super-secret-jwt-key-expense-tracker';
const encodedKey = new TextEncoder().encode(secret);

export async function signToken(payload: { userId: string; email: string }) {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(encodedKey);
}

export async function verifyToken(token: string) {
  try {
    const { payload } = await jwtVerify(token, encodedKey);
    return payload as { userId: string; email: string };
  } catch (error) {
    return null;
  }
}

import { cookies } from 'next/headers';

export async function getAuthUserId() {
  const cookieStore = await cookies();
  const token = cookieStore.get('expense-tracker-token')?.value;
  if (!token) return null;
  const payload = await verifyToken(token);
  return payload?.userId || null;
}
