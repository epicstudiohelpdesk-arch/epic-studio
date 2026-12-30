import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAdminSession } from "@/lib/admin/auth";

export const runtime = "nodejs";

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ vid: string }> }
) {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized access" }, { status: 401 });
    }

    const { vid } = await context.params;
    const mode = new URL(request.url).searchParams.get("mode") || "delete";

    const visitor = await prisma.visitor.findUnique({ where: { vid } });
    if (!visitor) {
      return NextResponse.json({ error: "Visitor not found" }, { status: 404 });
    }

    if (mode === "opt_out") {
      const now = new Date();
      await prisma.$transaction([
        prisma.visitorEvent.deleteMany({ where: { visitorId: visitor.id } }),
        prisma.visitor.update({
          where: { id: visitor.id },
          data: {
            userId: null,
            name: null,
            email: null,
            utmSource: null,
            utmMedium: null,
            utmCampaign: null,
            initialReferrer: null,
            consentStatus: "opted_out",
            analyticsConsent: false,
            marketingConsent: false,
            optedOutAt: now,
          },
        }),
        prisma.consentLog.create({
          data: {
            visitorId: visitor.id,
            vid: visitor.vid,
            necessary: true,
            analytics: false,
            preferences: false,
            marketing: false,
            policyVersion: visitor.policyVersion || "2026-12-30",
            action: "opt_out",
            userAgent: "admin-compliance-action",
          },
        }),
      ]);

      return NextResponse.json({
        success: true,
        mode: "opt_out",
        vid: visitor.vid,
      });
    }

    await prisma.visitor.delete({ where: { id: visitor.id } });
    return NextResponse.json({
      success: true,
      mode: "delete",
      vid: visitor.vid,
    });
  } catch (error) {
    console.error("[Admin Visitor DELETE Error]", error);
    return NextResponse.json(
      { error: "Failed to process visitor compliance request" },
      { status: 500 }
    );
  }
}
