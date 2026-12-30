import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAdminSession } from "@/lib/admin/auth";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized access" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10));
    const limit = Math.min(100, Math.max(5, parseInt(searchParams.get("limit") || "25", 10)));
    const skip = (page - 1) * limit;

    const identity = searchParams.get("identity") || "all"; // all | identified | anonymous
    const utm = searchParams.get("utm")?.trim() || "";
    const search = searchParams.get("search")?.trim() || "";
    const from = searchParams.get("from")?.trim() || "";
    const to = searchParams.get("to")?.trim() || "";

    const where: Record<string, any> = {};

    if (identity === "identified") {
      where.OR = [{ userId: { not: null } }, { email: { not: null } }];
    } else if (identity === "anonymous") {
      where.AND = [{ userId: null }, { email: null }];
    }

    if (utm && utm !== "all") {
      where.utmSource = { contains: utm };
    }

    if (from || to) {
      where.lastSeenAt = {};
      if (from) where.lastSeenAt.gte = new Date(`${from}T00:00:00.000Z`);
      if (to) where.lastSeenAt.lte = new Date(`${to}T23:59:59.999Z`);
    }

    if (search) {
      const searchConditions = [
        { vid: { contains: search } },
        { userId: { contains: search } },
        { name: { contains: search } },
        { email: { contains: search } },
        { utmSource: { contains: search } },
        { utmCampaign: { contains: search } },
        { city: { contains: search } },
        { country: { contains: search } },
      ];
      if (where.OR) {
        where.AND = [...(where.AND || []), { OR: where.OR }, { OR: searchConditions }];
        delete where.OR;
      } else {
        where.OR = searchConditions;
      }
    }

    const [
      visitors,
      total,
      totalAll,
      identifiedCount,
      analyticsConsentedCount,
      optedOutCount,
      utmRows,
    ] = await Promise.all([
      prisma.visitor.findMany({
        where,
        orderBy: { lastSeenAt: "desc" },
        skip,
        take: limit,
        include: {
          events: {
            orderBy: { createdAt: "desc" },
            take: 40,
          },
          consentLogs: {
            orderBy: { createdAt: "desc" },
            take: 15,
          },
        },
      }),
      prisma.visitor.count({ where }),
      prisma.visitor.count(),
      prisma.visitor.count({
        where: { OR: [{ userId: { not: null } }, { email: { not: null } }] },
      }),
      prisma.visitor.count({
        where: { analyticsConsent: true, optedOutAt: null },
      }),
      prisma.visitor.count({
        where: { optedOutAt: { not: null } },
      }),
      prisma.visitor.findMany({
        where: { utmSource: { not: null } },
        select: { utmSource: true },
        distinct: ["utmSource"],
        take: 50,
      }),
    ]);

    return NextResponse.json({
      visitors,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
      summary: {
        total: totalAll,
        identified: identifiedCount,
        anonymous: Math.max(0, totalAll - identifiedCount),
        analyticsConsented: analyticsConsentedCount,
        optedOut: optedOutCount,
      },
      utmSources: utmRows
        .map((r) => r.utmSource)
        .filter((v): v is string => Boolean(v)),
    });
  } catch (error) {
    console.error("[Admin Visitors GET Error]", error);
    return NextResponse.json(
      { error: "Failed to retrieve visitors" },
      { status: 500 }
    );
  }
}
