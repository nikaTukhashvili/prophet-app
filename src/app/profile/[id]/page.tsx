import { notFound } from "next/navigation";
import Link from "next/link";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/utils";
import { Header } from "@/components/layout/Header";
import { AchievementBadge } from "@/components/achievements/AchievementBadge";
import { PurchasePoints } from "@/components/profile/PurchasePoints";

export default async function ProfilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await getServerSession(authOptions);

  const user = await prisma.user.findUnique({
    where: { id },
    select: {
      id: true,
      displayName: true,
      avatarUrl: true,
      points: true,
      purchasedPoints: true,
      createdAt: true,
    },
  });

  if (!user) notFound();

  const [bets, userAchievements] = await Promise.all([
    prisma.bet.findMany({
      where: { userId: id },
      include: {
        event: { include: { category: true } },
        option: true,
      },
      orderBy: { createdAt: "desc" },
      take: 50,
    }),
    prisma.userAchievement.findMany({
      where: { userId: id },
      include: { achievement: true },
      orderBy: { unlockedAt: "desc" },
    }),
  ]);

  const settled = bets.filter((b) => b.result !== "PENDING");
  const totalWagered = settled.reduce((s, b) => s + b.amount, 0);
  const totalEarnings = settled.filter((b) => b.result === "WON").reduce((s, b) => s + b.payout, 0);
  const profit = totalEarnings - totalWagered;
  const correctCount = settled.filter((b) => b.result === "WON").length;
  const accuracy = settled.length > 0 ? (correctCount / settled.length) * 100 : 0;

  const isOwnProfile = session?.user && (session.user as { id?: string }).id === id;

  return (
    <div className="min-h-screen">
      <Header />
      <main className="mx-auto min-w-0 max-w-4xl px-3 py-6 sm:px-4">
        <div className="rounded-lg border border-slate-700 bg-slate-800/50 p-6">
          <div className="flex items-center gap-4">
            {user.avatarUrl ? (
              <img
                src={user.avatarUrl}
                alt=""
                className="h-16 w-16 rounded-full"
              />
            ) : (
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-slate-600 text-2xl font-medium text-slate-300">
                {user.displayName.slice(0, 2).toUpperCase()}
              </div>
            )}
            <div>
              <h1 className="text-2xl font-bold text-slate-100">{user.displayName}</h1>
              <p className="text-slate-500">
                {settled.length} settled bets • Joined {formatDate(user.createdAt)}
              </p>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div className="rounded bg-slate-900/50 p-3">
              <p className="text-sm text-slate-500">Points</p>
              <p className="text-xl font-bold text-slate-100">{user.points}</p>
            </div>
            {user.purchasedPoints > 0 && (
              <div className="rounded bg-slate-900/50 p-3">
                <p className="text-sm text-slate-500">Purchased</p>
                <p className="text-xl font-bold text-slate-400">{user.purchasedPoints}</p>
              </div>
            )}
            <div className="rounded bg-slate-900/50 p-3">
              <p className="text-sm text-slate-500">Profit</p>
              <p
                className={`text-xl font-bold ${
                  profit >= 0 ? "text-emerald-400" : "text-red-400"
                }`}
              >
                {profit >= 0 ? "+" : ""}
                {profit} pts
              </p>
            </div>
            <div className="rounded bg-slate-900/50 p-3">
              <p className="text-sm text-slate-500">Accuracy</p>
              <p className="text-xl font-bold text-slate-100">
                {Math.round(accuracy * 10) / 10}%
              </p>
            </div>
            <div className="rounded bg-slate-900/50 p-3">
              <p className="text-sm text-slate-500">Bets</p>
              <p className="text-xl font-bold text-slate-100">{bets.length}</p>
            </div>
          </div>
        </div>

        {isOwnProfile && (
          <div className="mt-6">
            <PurchasePoints />
          </div>
        )}

        <div className="mt-8 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-100">Achievements</h2>
          <Link
            href="/achievements"
            className="text-sm text-blue-400 hover:underline"
          >
            View all
          </Link>
        </div>
        {userAchievements.length > 0 ? (
          <div className="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-6">
            {userAchievements.slice(0, 12).map((ua) => (
              <AchievementBadge
                key={ua.id}
                name={ua.achievement.name}
                description={ua.achievement.description}
                icon={ua.achievement.icon}
                tier={ua.achievement.tier}
                unlocked
                unlockedAt={ua.unlockedAt.toISOString()}
              />
            ))}
          </div>
        ) : (
          <p className="mt-4 text-sm text-slate-500">
            No badges yet. Place bets and win to unlock achievements.
          </p>
        )}

        <h2 className="mt-8 mb-4 text-lg font-semibold text-slate-100">Recent bets</h2>
        {bets.length === 0 ? (
          <p className="text-slate-500">
            No bets yet.
            {isOwnProfile && (
              <>
                {" "}
                <Link href="/" className="text-blue-400 hover:underline">
                  Browse markets
                </Link>
              </>
            )}
          </p>
        ) : (
          <div className="space-y-3">
            {bets.map((bet) => (
              <Link
                key={bet.id}
                href={`/events/${bet.eventId}`}
                className="block rounded-lg border border-slate-700 bg-slate-800/50 p-4 transition hover:border-slate-600"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <p className="font-medium text-slate-100">{bet.event.title}</p>
                    <p className="text-sm text-slate-500">
                      {bet.option.label} • {bet.amount} pts
                    </p>
                    <p className="text-xs text-slate-600">{formatDate(bet.createdAt)}</p>
                  </div>
                  <span
                    className={`rounded px-2 py-0.5 text-xs font-medium ${
                      bet.result === "PENDING"
                        ? "bg-amber-900/50 text-amber-400"
                        : bet.result === "WON"
                          ? "bg-emerald-900/50 text-emerald-400"
                          : bet.result === "LOST"
                            ? "bg-red-900/50 text-red-400"
                            : "bg-slate-600 text-slate-400"
                    }`}
                  >
                    {bet.result}
                    {bet.result === "WON" && bet.payout > 0 && ` +${bet.payout}`}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
