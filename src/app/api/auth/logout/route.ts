import { NextResponse } from "next/server";
import { clearUserSessionCookie } from "@/lib/user-auth";

export const runtime = "nodejs";

export async function POST() {
  const response = NextResponse.json({ success: true });
  clearUserSessionCookie(response);
  return response;
}
