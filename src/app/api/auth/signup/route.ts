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

interface SignupBody {
  name?: string;
  email?: string;
  phone?: string;
  password?: string;
  vid?: string;
}

export async function POST(request: NextRequest) {
  try {
    const clientIp = getClientIp(request) || "local";
    const rate = checkRateLimit(`signup:${clientIp}`, 20, 60_000);
    if (!rate.allowed) {
      return NextResponse.json(
        { error: "Too many signup attempts. Please wait a minute." },
        { status: 429 }
      );
    }

    const body = (await request.json().catch(() => ({}))) as SignupBody;
    const name = body.name?.trim();
    const email = body.email?.trim().toLowerCase();
    const phone = body.phone?.trim();
    const password = body.password || "";
    const vid = isValidVisitorId(body.vid) ? body.vid.trim() : null;

    if (!name || name.length < 2) {
      return NextResponse.json(
        { error: "Full name is required." },
        { status: 400 }
      );
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: "A valid email address is required." },
        { status: 400 }
      );
    }
    const phoneDigits = (phone || "").replace(/\D/g, "");
    if (!phone || phoneDigits.length < 7 || phoneDigits.length > 16) {
      return NextResponse.json(
        { error: "A valid phone number is required." },
        { status: 400 }
      );
    }
    if (password.length < 6) {
      return NextResponse.json(
        { error: "Password must be at least 6 characters." },
        { status: 400 }
      );
    }

    const existing = await prisma.userAccount.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json(
        { error: "An account with this email already exists. Please sign in." },
        { status: 409 }
      );
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const now = new Date();

    const account = await prisma.userAccount.create({
      data: {
        name: name.slice(0, 120),
        email: email.slice(0, 160),
        phone: phone.slice(0, 40),
        passwordHash,
        vid,
        loginCount: 1,
        lastLoginAt: now,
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
            userId: account.id,
            name: account.name,
            email: account.email,
            country: geo.country,
            city: geo.city,
            consentStatus: "pending",
            firstSeenAt: now,
            lastSeenAt: now,
          },
          update: {
            userId: account.id,
            name: account.name,
            email: account.email,
            lastSeenAt: now,
          },
        });
      }
    }

    const token = createUserSessionToken({
      sub: account.id,
      name: account.name,
      email: account.email,
      phone: account.phone,
    });

    const response = NextResponse.json({
      success: true,
      user: {
        id: account.id,
        name: account.name,
        email: account.email,
        phone: account.phone,
        loginCount: account.loginCount,
      },
    });

    const isHttps =
      request.url.startsWith("https://") ||
      request.headers.get("x-forwarded-proto") === "https";
    attachUserSessionCookie(response, token, isHttps);

    return response;
  } catch (error) {
    console.error("[API /api/auth/signup POST Error]", error);
    return NextResponse.json(
      { error: "Unable to create account right now." },
      { status: 500 }
    );
  }
}
