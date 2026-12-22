import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAdminSession } from "@/lib/admin/auth";
import { sendPitchToLead } from "@/lib/lead-engine";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json().catch(() => ({}));
    const leadId = typeof body?.leadId === "string" ? body.leadId : null;

    if (leadId) {
      const result = await sendPitchToLead(leadId);
      if (!result.sent) {
        return NextResponse.json({ error: result.error || "Failed to send pitch." }, { status: 400 });
      }
      return NextResponse.json({ sent: 1, failed: 0 });
    }

    // Batch mode: send to up to 10 un-emailed relevant leads that have a direct email
    const pendingLeads = await prisma.externalLead.findMany({
      where: {
        status: "new",
        isRelevant: true,
        contactEmail: { not: null },
      },
      orderBy: { createdAt: "desc" },
      take: 10,
    });

    let sent = 0;
    let failed = 0;
    let lastError: string | undefined;

    for (const lead of pendingLeads) {
      const res = await sendPitchToLead(lead.id);
      if (res.sent) {
        sent++;
      } else {
        failed++;
        lastError = res.error;
        if (res.error?.includes("SMTP is not configured")) break;
      }
    }

    if (sent === 0 && lastError) {
      return NextResponse.json({ error: lastError, sent, failed }, { status: 400 });
    }

    return NextResponse.json({ sent, failed, totalAttempted: pendingLeads.length });
  } catch (error) {
    console.error("[Lead Hunter Outreach]", error);
    return NextResponse.json({ error: "Outreach failed." }, { status: 500 });
  }
}
