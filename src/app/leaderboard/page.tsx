import { Suspense } from "react";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { Header } from "@/components/layout/Header";
import { LeaderboardTable } from "@/components/leaderboard/LeaderboardTable";
import { LeaderboardTabs } from "@/components/leaderboard/LeaderboardTabs";
import { prisma } from "@/lib/prisma";

async function getLeaderboard(period: string, categoryId?: string) {
  const bounds =
    period === "monthly"
      ? { start: new Date(new Date().getFullYear(), new Date().getMonth(), 1) }
      : period === "weekly"
        ? (() => {
            const now = new Date();
            const day = now.getDay();
            const monday = new Date(now);
            monday.setDate(now.getDate() - (day === 0 ? 6 : day - 1));
            monday.setHours(0, 0, 0, 0);
            return { start: monday };
          })()
        : null;

  const settledResults = await prisma.bet.findMany({
    where: {
      result: { in: ["WON", "LOST"] },
      ...(bounds && { createdAt: { gte: bounds.start } }),
      ...(categoryId && { event: { categoryId } }),
    },
    include: {
      user: {
        select: {
          id: true,
          displayName: true,
          avatarUrl: true,
          purchasedPoints: true,
        },
      },
    },
  });

  const byUser = new Map<
    string,
    {
      user: {
        id: string;
        displayName: string;
        avatarUrl: string | null;
        purchasedPoints: number;
      };
      totalWagered: number;
      totalEarnings: number;
      correctCount: number;
      totalBets: number;
    }
  >();

  for (const bet of settledResults) {
    const u = bet.user;
    let row = byUser.get(u.id);
    if (!row) {
      row = {
        user: {
          id: u.id,
          displayName: u.displayName,
          avatarUrl: u.avatarUrl,
          purchasedPoints: u.purchasedPoints,
        },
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

  const rows = Array.from(byUser.values())
    .map((row) => {
      const profit = row.totalEarnings - row.totalWagered;
      const denominator = Math.max(
        1,
        row.totalWagered - row.user.purchasedPoints
      );
      const rating =
        row.totalWagered > 0 ? row.totalEarnings / denominator : 0;
      const accuracy =
        row.totalBets > 0 ? (row.correctCount / row.totalBets) * 100 : 0;
      return {
        userId: row.user.id,
        displayName: row.user.displayName,
        avatarUrl: row.user.avatarUrl,
        profit,
        accuracy: Math.round(accuracy * 10) / 10,
        totalBets: row.totalBets,
        rating: Math.round(rating * 100) / 100,
      };
    })
    .sort((a, b) => b.profit - a.profit)
    .map((r, i) => ({ ...r, rank: i + 1 }));

  return rows;
}

export default async function LeaderboardPage({
  searchParams,
}: {
  searchParams: Promise<{ period?: string; categoryId?: string }>;
}) {
  const session = await getServerSession(authOptions);
  const { period = "all", categoryId } = await searchParams;

  const [rows, categories] = await Promise.all([
    getLeaderboard(period, categoryId),
    prisma.category.findMany({ orderBy: { name: "asc" } }),
  ]);

  return (
    <div className="min-h-screen">
      <Header />
      <main className="mx-auto min-w-0 max-w-4xl px-4 py-8 sm:px-6">
        <h1 className="page-title mb-2">Leaderboard</h1>
        <p className="mb-8 text-sm text-ink-secondary">
          Top predictors ranked by profit
        </p>

        <Suspense
          fallback={
            <div className="h-10 animate-pulse rounded-lg bg-surface-3" />
          }
        >
          <LeaderboardTabs
            period={period}
            categoryId={categoryId}
            categories={categories}
          />
        </Suspense>
        <div className="mt-6">
          <LeaderboardTable
            rows={rows}
            currentUserId={
              session?.user ? (session.user as { id?: string }).id : null
            }
          />
        </div>
      </main>
    </div>
  );
}
