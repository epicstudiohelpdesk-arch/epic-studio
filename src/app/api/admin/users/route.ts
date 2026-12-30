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
    const search = searchParams.get("search")?.trim() || "";

    const where = search
      ? {
          OR: [
            { name: { contains: search } },
            { email: { contains: search } },
            { phone: { contains: search } },
            { vid: { contains: search } },
          ],
        }
      : {};

    const [users, total, totalUsers] = await Promise.all([
      prisma.userAccount.findMany({
        where,
        orderBy: { lastLoginAt: "desc" },
        skip,
        take: limit,
        select: {
          id: true,
          name: true,
          email: true,
          phone: true,
          vid: true,
          loginCount: true,
          lastLoginAt: true,
          createdAt: true,
        },
      }),
      prisma.userAccount.count({ where }),
      prisma.userAccount.count(),
    ]);

    return NextResponse.json({
      users,
      totalUsers,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    });
  } catch (error) {
    console.error("[Admin Users GET Error]", error);
    return NextResponse.json(
      { error: "Failed to retrieve user accounts" },
      { status: 500 }
    );
  }
}
