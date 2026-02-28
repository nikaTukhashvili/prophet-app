import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

function getPeriodBounds(period: string): { start: Date } | null {
  if (period === "all") return null;
  const now = new Date();
  if (period === "monthly") {
    const start = new Date(now.getFullYear(), now.getMonth(), 1);
    return { start };
  }
  if (period === "weekly") {
    const day = now.getDay();
    const monday = new Date(now);
    monday.setDate(now.getDate() - (day === 0 ? 6 : day - 1));
    monday.setHours(0, 0, 0, 0);
    return { start: monday };
  }
  return null;
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const period = searchParams.get("period") ?? "all";
  const categoryId = searchParams.get("categoryId") ?? undefined;

  const bounds = getPeriodBounds(period);

  const settledResults = await prisma.bet.findMany({
    where: {
      result: { in: ["WON", "LOST"] },
      ...(bounds && { createdAt: { gte: bounds.start } }),
      ...(categoryId && { event: { categoryId } }),
    },
    include: {
      user: { select: { id: true, displayName: true, avatarUrl: true, purchasedPoints: true } },
    },
  });

  const byUser = new Map<
    string,
    { user: { id: string; displayName: string; avatarUrl: string | null; purchasedPoints: number }; totalWagered: number; totalEarnings: number; correctCount: number; totalBets: number }
  >();

  for (const bet of settledResults) {
    const u = bet.user;
    let row = byUser.get(u.id);
    if (!row) {
      row = {
        user: { id: u.id, displayName: u.displayName, avatarUrl: u.avatarUrl, purchasedPoints: u.purchasedPoints },
        totalWagered: 0,
        totalEarnings: 0,
        correctCount: 0,
        totalBets: 0,
      };
      byUser.set(u.id, row);
    }
    row.totalWagered += bet.amount;
    row.totalEarnings += bet.result === "WON" ? bet.payout : 0;
    if (bet.result === "WON") row.correctCount++;
    row.totalBets++;
  }

  const rows = Array.from(byUser.values()).map((row) => {
    const profit = row.totalEarnings - row.totalWagered;
    const denominator = Math.max(1, row.totalWagered - row.user.purchasedPoints);
    const rating = row.totalWagered > 0 ? row.totalEarnings / denominator : 0;
    const accuracy = row.totalBets > 0 ? (row.correctCount / row.totalBets) * 100 : 0;
    return {
      userId: row.user.id,
      displayName: row.user.displayName,
      avatarUrl: row.user.avatarUrl,
      profit,
      accuracy: Math.round(accuracy * 10) / 10,
      totalBets: row.totalBets,
      rating: Math.round(rating * 100) / 100,
    };
  });

  rows.sort((a, b) => b.profit - a.profit);

  return NextResponse.json(
    rows.map((r, i) => ({ ...r, rank: i + 1 }))
  );
}
