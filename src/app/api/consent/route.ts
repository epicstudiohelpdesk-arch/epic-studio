import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import {
  checkRateLimit,
  computeConsentStatus,
  extractGeoFromHeaders,
  getClientIp,
  isValidVisitorId,
} from "@/lib/tracking-server";

export const runtime = "nodejs";

interface ConsentPayload {
  vid?: string;
  necessary?: boolean;
  analytics?: boolean;
  preferences?: boolean;
  marketing?: boolean;
  policyVersion?: string;
  action?: "accept_all" | "reject_non_essential" | "save_preferences" | "opt_out";
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json().catch(() => ({}))) as ConsentPayload;
    const vid = body.vid?.trim();

    if (!isValidVisitorId(vid)) {
      return NextResponse.json(
        { error: "Valid first-party visitor ID (vid) is required." },
        { status: 400 }
      );
    }

    const clientIp = getClientIp(request) || "local";
    const rate = checkRateLimit(`consent:${clientIp}:${vid}`, 30, 60_000);
    if (!rate.allowed) {
      return NextResponse.json({ error: "Rate limit exceeded." }, { status: 429 });
    }

    const analytics = Boolean(body.analytics);
    const preferences = Boolean(body.preferences);
    const marketing = Boolean(body.marketing);
    const policyVersion = (body.policyVersion || "2026-12-30").slice(0, 32);
    const action = body.action || "save_preferences";
    const consentStatus = computeConsentStatus({
      analytics,
      preferences,
      marketing,
      action,
    });
    const geo = extractGeoFromHeaders(request);
    const userAgent = request.headers.get("user-agent")?.slice(0, 300) || null;
    const now = new Date();

    const visitor = await prisma.visitor.upsert({
      where: { vid },
      create: {
        vid,
        country: geo.country,
        city: geo.city,
        consentStatus,
        analyticsConsent: analytics,
        marketingConsent: marketing,
        policyVersion,
        totalVisits: 1,
        firstSeenAt: now,
        lastSeenAt: now,
        optedOutAt: action === "opt_out" ? now : null,
      },
      update: {
        consentStatus,
        analyticsConsent: analytics,
        marketingConsent: marketing,
        policyVersion,
        lastSeenAt: now,
        optedOutAt: action === "opt_out" ? now : null,
        ...(geo.country ? { country: geo.country } : {}),
        ...(geo.city ? { city: geo.city } : {}),
      },
    });

    const log = await prisma.consentLog.create({
      data: {
        visitorId: visitor.id,
        vid,
        necessary: true,
        analytics,
        preferences,
        marketing,
        policyVersion,
        action,
        userAgent,
      },
    });

    return NextResponse.json({
      success: true,
      logId: log.id,
      consentStatus,
      recordedAt: log.createdAt.toISOString(),
    });
  } catch (error) {
    console.error("[API /api/consent POST Error]", error);
    return NextResponse.json(
      { error: "Failed to persist consent log." },
      { status: 500 }
    );
  }
}
