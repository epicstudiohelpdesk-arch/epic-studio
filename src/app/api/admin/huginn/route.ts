import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/admin/auth";
import { getHuginnSnapshot } from "@/lib/huginn-bridge";

export const runtime = "nodejs";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const snapshot = await getHuginnSnapshot();
  return NextResponse.json(snapshot);
}
