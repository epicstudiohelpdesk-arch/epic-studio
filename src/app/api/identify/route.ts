import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import {
  checkRateLimit,
  extractGeoFromHeaders,
  getClientIp,
  isValidVisitorId,
} from "@/lib/tracking-server";

export const runtime = "nodejs";

interface IdentifyPayload {
  vid?: string;
  userId?: string;
  name?: string;
  email?: string;
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json().catch(() => ({}))) as IdentifyPayload;
    const vid = body.vid?.trim();
    const userId = body.userId?.trim().slice(0, 120);

    if (!isValidVisitorId(vid) || !userId) {
      return NextResponse.json(
        { error: "Valid vid and userId are required." },
        { status: 400 }
      );
    }

    const clientIp = getClientIp(request) || "local";
    const rate = checkRateLimit(`identify:${clientIp}:${vid}`, 20, 60_000);
    if (!rate.allowed) {
      return NextResponse.json({ error: "Rate limit exceeded." }, { status: 429 });
    }

    const existing = await prisma.visitor.findUnique({
      where: { vid },
      select: { id: true, optedOutAt: true },
    });

    if (existing?.optedOutAt) {
      return NextResponse.json(
        { identified: false, reason: "opted_out" },
        { status: 202 }
      );
    }

    const normalizedEmail = body.email?.trim().toLowerCase().slice(0, 160) || null;
    const sanitizedName = body.name?.trim().slice(0, 120) || null;
    const geo = extractGeoFromHeaders(request);
    const now = new Date();

    const visitor = await prisma.visitor.upsert({
      where: { vid },
      create: {
        vid,
        userId,
        name: sanitizedName,
        email: normalizedEmail,
        country: geo.country,
        city: geo.city,
        consentStatus: "pending",
        totalVisits: 1,
        firstSeenAt: now,
        lastSeenAt: now,
      },
      update: {
        userId,
        ...(sanitizedName ? { name: sanitizedName } : {}),
        ...(normalizedEmail ? { email: normalizedEmail } : {}),
        lastSeenAt: now,
      },
    });

    return NextResponse.json({
      identified: true,
      vid: visitor.vid,
      userId: visitor.userId,
    });
  } catch (error) {
    console.error("[API /api/identify POST Error]", error);
    return NextResponse.json(
      { error: "Failed to identify visitor." },
      { status: 500 }
    );
  }
}
