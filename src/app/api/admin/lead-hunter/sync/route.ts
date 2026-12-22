import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/admin/auth";
import { syncAllLeadSources } from "@/lib/lead-engine";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json().catch(() => ({}));
    const autoOutreach = Boolean(body?.autoOutreach);

    const summary = await syncAllLeadSources({ autoOutreach });
    return NextResponse.json(summary);
  } catch (error) {
    console.error("[Lead Hunter Sync]", error);
    return NextResponse.json({ error: "Lead sync failed." }, { status: 500 });
  }
}
