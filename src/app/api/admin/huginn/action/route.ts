import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/admin/auth";
import { runHuginnAgent, toggleHuginnAgent, syncHuginnLeadsToPrisma } from "@/lib/huginn-bridge";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json().catch(() => ({}));
    const action = body?.action;

    if (action === "run_agent" && typeof body?.agentId === "number") {
      const result = await runHuginnAgent(body.agentId);
      return NextResponse.json(result);
    }

    if (action === "toggle_agent" && typeof body?.agentId === "number") {
      const result = await toggleHuginnAgent(body.agentId, Boolean(body?.disabled));
      return NextResponse.json(result);
    }

    if (action === "sync_to_db") {
      const result = await syncHuginnLeadsToPrisma();
      return NextResponse.json(result);
    }

    return NextResponse.json({ error: "Invalid action." }, { status: 400 });
  } catch (error) {
    console.error("[Huginn Action Error]", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Huginn action failed." },
      { status: 500 }
    );
  }
}
