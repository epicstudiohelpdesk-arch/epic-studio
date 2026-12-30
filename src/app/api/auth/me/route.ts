import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAuthenticatedUserCookie } from "@/lib/user-auth";

export const runtime = "nodejs";

export async function GET() {
  try {
    const payload = await getAuthenticatedUserCookie();
    if (!payload) {
      return NextResponse.json({ authenticated: false, user: null });
    }

    const account = await prisma.userAccount.findUnique({
      where: { id: payload.sub },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        loginCount: true,
        lastLoginAt: true,
      },
    });

    if (!account) {
      return NextResponse.json({ authenticated: false, user: null });
    }

    return NextResponse.json({ authenticated: true, user: account });
  } catch {
    return NextResponse.json({ authenticated: false, user: null });
  }
}
