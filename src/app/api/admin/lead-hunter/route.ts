import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAdminSession } from "@/lib/admin/auth";

export const runtime = "nodejs";

export async function GET(request: Request) {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const filter = searchParams.get("filter") || "all";
    const source = searchParams.get("source") || "all";
    const category = searchParams.get("category") || "all";
    const search = (searchParams.get("search") || "").trim();
    const limit = Math.min(Number(searchParams.get("limit") || 100), 250);

    const where: Record<string, unknown> = {};

    if (filter === "with_email") {
      where.contactEmail = { not: null };
    } else if (filter !== "all") {
      where.status = filter;
    }

    if (source !== "all") {
      where.source = source;
    }

    if (category === "relevant") {
      where.isRelevant = true;
    } else if (category === "local") {
      where.source = { startsWith: "Local Business" };
    } else if (category === "no_website") {
      where.location = { not: null };
      where.website = null;
    }

    if (search) {
      where.OR = [
        { title: { contains: search } },
        { summary: { contains: search } },
        { contactEmail: { contains: search } },
        { phone: { contains: search } },
        { location: { contains: search } },
        { source: { contains: search } },
      ];
    }

    const [leads, totalCount, withEmailCount, emailedCount, convertedCount, recentLogs, sourceGroups] =
      await Promise.all([
        prisma.externalLead.findMany({
          where,
          orderBy: [{ contactEmail: "desc" }, { createdAt: "desc" }],
          take: limit,
        }),
        prisma.externalLead.count(),
        prisma.externalLead.count({ where: { contactEmail: { not: null } } }),
        prisma.externalLead.count({ where: { status: "emailed" } }),
        prisma.externalLead.count({ where: { status: "converted" } }),
        prisma.leadSourceLog.findMany({
          orderBy: { createdAt: "desc" },
          take: 14,
        }),
        prisma.externalLead.groupBy({
          by: ["source"],
          _count: { source: true },
        }),
      ]);

    const smtpConfigured = Boolean(
      (process.env.SMTP_USER || process.env.GMAIL_USER) &&
        (process.env.SMTP_PASS || process.env.GMAIL_APP_PASSWORD || process.env.SMTP_PASSWORD)
    );

    return NextResponse.json({
      leads,
      metrics: {
        total: totalCount,
        withEmail: withEmailCount,
        emailed: emailedCount,
        converted: convertedCount,
      },
      sources: sourceGroups.map((g) => ({ name: g.source, count: g._count.source })),
      logs: recentLogs,
      smtpConfigured,
    });
  } catch (error) {
    console.error("[Lead Hunter GET]", error);
    return NextResponse.json({ error: "Failed to load leads." }, { status: 500 });
  }
}
