import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import prisma from "@/lib/prisma";
import {
  attachUserSessionCookie,
  createUserSessionToken,
} from "@/lib/user-auth";
import {
  checkRateLimit,
  extractGeoFromHeaders,
  getClientIp,
  isValidVisitorId,
} from "@/lib/tracking-server";

export const runtime = "nodejs";

interface LoginBody {
  email?: string;
  password?: string;
  vid?: string;
}

export async function POST(request: NextRequest) {
  try {
    const clientIp = getClientIp(request) || "local";
    const rate = checkRateLimit(`login:${clientIp}`, 30, 60_000);
    if (!rate.allowed) {
      return NextResponse.json(
        { error: "Too many login attempts. Please wait a minute." },
        { status: 429 }
      );
    }

    const body = (await request.json().catch(() => ({}))) as LoginBody;
    const email = body.email?.trim().toLowerCase();
    const password = body.password || "";
    const vid = isValidVisitorId(body.vid) ? body.vid.trim() : null;

    if (!email || !password) {
      return NextResponse.json(
        { error: "Email and password are required." },
        { status: 400 }
      );
    }

    const account = await prisma.userAccount.findUnique({ where: { email } });
    if (!account) {
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 }
      );
    }

    const valid = await bcrypt.compare(password, account.passwordHash);
    if (!valid) {
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 }
      );
    }

    const now = new Date();
    const updated = await prisma.userAccount.update({
      where: { id: account.id },
      data: {
        lastLoginAt: now,
        loginCount: { increment: 1 },
        ...(vid ? { vid } : {}),
      },
    });

    if (vid) {
      const geo = extractGeoFromHeaders(request);
      const existingVisitor = await prisma.visitor.findUnique({
        where: { vid },
        select: { optedOutAt: true },
      });
      if (!existingVisitor?.optedOutAt) {
        await prisma.visitor.upsert({
          where: { vid },
          create: {
            vid,
            userId: updated.id,
            name: updated.name,
            email: updated.email,
            country: geo.country,
            city: geo.city,
            consentStatus: "pending",
            firstSeenAt: now,
            lastSeenAt: now,
          },
          update: {
            userId: updated.id,
            name: updated.name,
            email: updated.email,
            lastSeenAt: now,
          },
        });
      }
    }

    const token = createUserSessionToken({
      sub: updated.id,
      name: updated.name,
      email: updated.email,
      phone: updated.phone,
    });

    const response = NextResponse.json({
      success: true,
      user: {
        id: updated.id,
        name: updated.name,
        email: updated.email,
        phone: updated.phone,
        loginCount: updated.loginCount,
      },
    });

    const isHttps =
      request.url.startsWith("https://") ||
      request.headers.get("x-forwarded-proto") === "https";
    attachUserSessionCookie(response, token, isHttps);

    return response;
  } catch (error) {
    console.error("[API /api/auth/login POST Error]", error);
    return NextResponse.json(
      { error: "Unable to sign in right now." },
      { status: 500 }
    );
  }
}
