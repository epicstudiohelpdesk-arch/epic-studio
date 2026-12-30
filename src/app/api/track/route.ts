import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import {
  checkRateLimit,
  extractGeoFromHeaders,
  getClientIp,
  isValidVisitorId,
  safeMetadataJson,
} from "@/lib/tracking-server";

export const runtime = "nodejs";

interface TrackPayload {
  vid?: string;
  sessionId?: string;
  eventName?: string;
  url?: string;
  path?: string;
  referrer?: string;
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  deviceType?: string;
  browser?: string;
  consentVersion?: string;
  analyticsConsented?: boolean;
  marketingConsented?: boolean;
  metadata?: Record<string, unknown>;
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json().catch(() => ({}))) as TrackPayload;
    const vid = body.vid?.trim();
    const sessionId = body.sessionId?.trim();
    const eventName = (body.eventName || "page_view").trim().slice(0, 64);

    if (!isValidVisitorId(vid) || !sessionId || sessionId.length > 80) {
      return NextResponse.json(
        { tracked: false, error: "Valid vid and sessionId are required." },
        { status: 400 }
      );
    }

    // 1. Sliding-window rate limit per IP + vid to mitigate spam/flooding
    const clientIp = getClientIp(request) || "local";
    const rate = checkRateLimit(`track:${clientIp}:${vid}`, 60, 60_000);
    if (!rate.allowed) {
      return NextResponse.json(
        { tracked: false, error: "Rate limit exceeded." },
        { status: 429 }
      );
    }

    // 2. Consent validation & Opt-out enforcement
    const existingVisitor = await prisma.visitor.findUnique({
      where: { vid },
      select: {
        id: true,
        analyticsConsent: true,
        marketingConsent: true,
        optedOutAt: true,
        utmSource: true,
        utmMedium: true,
        utmCampaign: true,
        initialReferrer: true,
        lastSeenAt: true,
      },
    });

    if (existingVisitor?.optedOutAt) {
      return NextResponse.json(
        { tracked: false, reason: "opted_out" },
        { status: 202 }
      );
    }

    const hasServerConsent = Boolean(existingVisitor?.analyticsConsent);
    const hasPayloadConsent = Boolean(body.analyticsConsented);

    if (!hasServerConsent && !hasPayloadConsent) {
      return NextResponse.json(
        { tracked: false, reason: "consent_required" },
        { status: 202 }
      );
    }

    // 3. Extract coarse geo from request headers (never store sensitive PII in cookies)
    const geo = extractGeoFromHeaders(request);
    const url = (body.url || body.path || "/").slice(0, 512);
    const path = (body.path || "/").slice(0, 256);
    const referrer = (body.referrer || "").slice(0, 512) || null;
    const utmSource = body.utm_source?.trim().slice(0, 120) || null;
    const utmMedium = body.utm_medium?.trim().slice(0, 120) || null;
    const utmCampaign = body.utm_campaign?.trim().slice(0, 120) || null;
    const deviceType = body.deviceType?.trim().slice(0, 40) || null;
    const browser = body.browser?.trim().slice(0, 60) || null;

    // 4. Determine whether this counts as a new session/visit (> 30 min gap or first visit)
    const now = new Date();
    const isNewSessionVisit =
      !existingVisitor ||
      (eventName === "page_view" &&
        now.getTime() - existingVisitor.lastSeenAt.getTime() > 30 * 60 * 1000);

    const visitor = await prisma.visitor.upsert({
      where: { vid },
      create: {
        vid,
        utmSource,
        utmMedium,
        utmCampaign,
        initialReferrer: referrer,
        country: geo.country,
        city: geo.city,
        deviceType,
        browser,
        consentStatus: body.marketingConsented ? "accepted_all" : "custom",
        analyticsConsent: true,
        marketingConsent: Boolean(body.marketingConsented),
        policyVersion: body.consentVersion?.slice(0, 32) || "2026-12-30",
        totalVisits: 1,
        firstSeenAt: now,
        lastSeenAt: now,
      },
      update: {
        lastSeenAt: now,
        ...(isNewSessionVisit ? { totalVisits: { increment: 1 } } : {}),
        ...(geo.country ? { country: geo.country } : {}),
        ...(geo.city ? { city: geo.city } : {}),
        ...(deviceType ? { deviceType } : {}),
        ...(browser ? { browser } : {}),
        // Preserve first-touch attribution unless not yet recorded
        ...(!existingVisitor?.utmSource && utmSource ? { utmSource } : {}),
        ...(!existingVisitor?.utmMedium && utmMedium ? { utmMedium } : {}),
        ...(!existingVisitor?.utmCampaign && utmCampaign ? { utmCampaign } : {}),
        ...(!existingVisitor?.initialReferrer && referrer ? { initialReferrer: referrer } : {}),
      },
    });

    await prisma.visitorEvent.create({
      data: {
        visitorId: visitor.id,
        vid,
        sessionId,
        eventName,
        url,
        path,
        referrer,
        utmSource,
        utmMedium,
        utmCampaign,
        deviceType,
        browser,
        country: geo.country,
        city: geo.city,
        metadata: safeMetadataJson(body.metadata),
      },
    });

    return NextResponse.json({ tracked: true, vid });
  } catch (error) {
    console.error("[API /api/track POST Error]", error);
    return NextResponse.json(
      { tracked: false, error: "Failed to record event." },
      { status: 500 }
    );
  }
}
