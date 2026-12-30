import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import { NextResponse } from "next/server";

export const USER_SESSION_COOKIE = "epic_user_token";
const USER_JWT_SECRET =
  process.env.USER_JWT_SECRET ||
  process.env.ADMIN_JWT_SECRET ||
  "epic-studio-user-jwt-secret-2026-production";

export interface PublicUserPayload {
  sub: string;
  name: string;
  email: string;
  phone: string;
}

export function createUserSessionToken(user: PublicUserPayload): string {
  return jwt.sign(
    {
      sub: user.sub,
      name: user.name,
      email: user.email,
      phone: user.phone,
    },
    USER_JWT_SECRET,
    { expiresIn: "180d" }
  );
}

export function verifyUserSessionToken(token: string): PublicUserPayload | null {
  try {
    return jwt.verify(token, USER_JWT_SECRET) as PublicUserPayload;
  } catch {
    return null;
  }
}

export function attachUserSessionCookie(
  response: NextResponse,
  token: string,
  isHttps: boolean
) {
  response.cookies.set(USER_SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: isHttps,
    path: "/",
    maxAge: 60 * 60 * 24 * 180, // 180 days persistent browser login
  });
}

export function clearUserSessionCookie(response: NextResponse) {
  response.cookies.set(USER_SESSION_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
}

export async function getAuthenticatedUserCookie(): Promise<PublicUserPayload | null> {
  try {
    const store = await cookies();
    const token = store.get(USER_SESSION_COOKIE)?.value;
    if (!token) return null;
    return verifyUserSessionToken(token);
  } catch {
    return null;
  }
}
