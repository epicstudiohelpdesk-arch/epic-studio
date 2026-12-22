import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/admin/auth";
import { searchLocalBusinesses } from "@/lib/lead-engine";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json().catch(() => ({}));
    const query = typeof body?.query === "string" ? body.query.trim() : "";
    const city = typeof body?.city === "string" ? body.city.trim() : "";

    if (!query || !city) {
      return NextResponse.json(
        { error: "Both business category (query) and city are required." },
        { status: 400 }
      );
    }

    const result = await searchLocalBusinesses({ query, city });
    return NextResponse.json(result);
  } catch (error) {
    console.error("[Lead Hunter Local Search]", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Local business search failed." },
      { status: 500 }
    );
  }
}
