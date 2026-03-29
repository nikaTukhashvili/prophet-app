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
  const totalEarnings = settled
    .filter((b) => b.result === "WON")
    .reduce((s, b) => s + b.payout, 0);
  const profit = totalEarnings - totalWagered;
  const correctCount = settled.filter((b) => b.result === "WON").length;
  const accuracy =
    settled.length > 0 ? (correctCount / settled.length) * 100 : 0;

  const isOwnProfile =
    session?.user && (session.user as { id?: string }).id === id;

  return (
    <div className="min-h-screen">
      <Header />
      <main className="mx-auto min-w-0 max-w-4xl px-4 py-8 sm:px-6">
        {/* Profile Header */}
        <div className="card animate-fade-in p-6 sm:p-8">
          <div className="flex items-center gap-5">
            {user.avatarUrl ? (
              <img
                src={user.avatarUrl}
                alt=""
                className="h-18 w-18 rounded-2xl sm:h-20 sm:w-20"
              />
            ) : (
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-accent/20 to-accent/5 font-display text-2xl font-bold text-accent sm:h-20 sm:w-20 sm:text-3xl">
                {user.displayName.slice(0, 2).toUpperCase()}
              </div>
            )}
            <div>
              <h1 className="font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
                {user.displayName}
              </h1>
              <p className="mt-1 text-sm text-ink-muted">
                {settled.length} settled bets · Joined{" "}
                {formatDate(user.createdAt)}
              </p>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="stat-card">
              <p className="font-display text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                Points
              </p>
              <p className="mt-1 font-display text-2xl font-bold text-ink">
                {user.points.toLocaleString()}
              </p>
            </div>
            {user.purchasedPoints > 0 && (
              <div className="stat-card">
                <p className="font-display text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                  Purchased
                </p>
                <p className="mt-1 font-display text-2xl font-bold text-ink-secondary">
                  {user.purchasedPoints.toLocaleString()}
                </p>
              </div>
            )}
            <div className="stat-card">
              <p className="font-display text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                Profit
              </p>
              <p
                className={`mt-1 font-display text-2xl font-bold ${
                  profit >= 0 ? "text-accent" : "text-danger"
                }`}
              >
                {profit >= 0 ? "+" : ""}
                {profit} pts
              </p>
            </div>
            <div className="stat-card">
              <p className="font-display text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                Accuracy
              </p>
              <p className="mt-1 font-display text-2xl font-bold text-ink">
                {Math.round(accuracy * 10) / 10}%
              </p>
            </div>
            <div className="stat-card">
              <p className="font-display text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                Total Bets
              </p>
              <p className="mt-1 font-display text-2xl font-bold text-ink">
                {bets.length}
              </p>
            </div>
          </div>
        </div>

        {isOwnProfile && (
          <div className="mt-6">
            <PurchasePoints />
          </div>
        )}

        {/* Achievements */}
        <div className="mt-8 flex items-center justify-between">
          <h2 className="section-title">Achievements</h2>
          <Link
            href="/achievements"
            className="text-sm font-medium text-accent hover:text-accent/80"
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
          <p className="mt-4 text-sm text-ink-muted">
            No badges yet. Place bets and win to unlock achievements.
          </p>
        )}

        {/* Recent Bets */}
        <h2 className="section-title mb-4 mt-8">Recent bets</h2>
        {bets.length === 0 ? (
          <p className="text-ink-muted">
            No bets yet.
            {isOwnProfile && (
              <>
                {" "}
                <Link
                  href="/"
                  className="font-medium text-accent hover:text-accent/80"
                >
                  Browse markets
                </Link>
              </>
            )}
          </p>
        ) : (
          <div className="space-y-2">
            {bets.map((bet) => {
              const badgeCls =
                bet.result === "PENDING"
                  ? "badge-pending"
                  : bet.result === "WON"
                    ? "badge-won"
                    : bet.result === "LOST"
                      ? "badge-lost"
                      : "badge-neutral";
              return (
                <Link
                  key={bet.id}
                  href={`/events/${bet.eventId}`}
                  className="card-hover block p-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-display text-sm font-semibold text-ink">
                        {bet.event.title}
                      </p>
                      <p className="mt-1 text-sm text-ink-muted">
                        {bet.option.label} · {bet.amount} pts
                      </p>
                      <p className="mt-0.5 text-xs text-ink-faint">
                        {formatDate(bet.createdAt)}
                      </p>
                    </div>
                    <span className={badgeCls}>
                      {bet.result}
                      {bet.result === "WON" &&
                        bet.payout > 0 &&
                        ` +${bet.payout}`}
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
