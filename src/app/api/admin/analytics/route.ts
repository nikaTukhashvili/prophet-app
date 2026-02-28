import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { requireAdmin } from "@/lib/admin";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!requireAdmin(session)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const [userCount, activeEvents, totalBets, pointsResult] = await Promise.all([
    prisma.user.count(),
    prisma.event.count({ where: { status: "ACTIVE" } }),
    prisma.bet.count(),
    prisma.user.aggregate({ _sum: { points: true } }),
  ]);

  const pointsInCirculation = pointsResult._sum.points ?? 0;

  return NextResponse.json({
    userCount,
    activeEvents,
    totalBets,
    pointsInCirculation,
  });
}
