import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { Header } from "@/components/layout/Header";
import { AchievementBadge } from "@/components/achievements/AchievementBadge";
import { prisma } from "@/lib/prisma";

export default async function AchievementsPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    redirect("/login");
  }

  const [achievements, userAchievements] = await Promise.all([
    prisma.achievement.findMany({ orderBy: { key: "asc" } }),
    prisma.userAchievement.findMany({
      where: { userId: (session.user as { id: string }).id },
      include: { achievement: true },
    }),
  ]);

  const unlockedByKey = new Map(
    userAchievements.map((ua) => [
      ua.achievement.key,
      { unlockedAt: ua.unlockedAt.toISOString() },
    ])
  );

  const unlockedCount = userAchievements.length;

  return (
    <div className="min-h-screen">
      <Header />
      <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
        <div className="mb-8">
          <h1 className="page-title">Achievements</h1>
          <p className="mt-1.5 text-sm text-ink-secondary">
            Unlock badges by winning bets, building streaks, and mastering
            categories.
          </p>
          {achievements.length > 0 && (
            <div className="mt-3 flex items-center gap-2">
              <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-surface-4">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-gold to-amber-400 transition-all duration-500"
                  style={{
                    width: `${(unlockedCount / achievements.length) * 100}%`,
                  }}
                />
              </div>
              <span className="font-display text-xs font-semibold text-ink-muted">
                {unlockedCount}/{achievements.length}
              </span>
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
          {achievements.map((a, i) => {
            const u = unlockedByKey.get(a.key);
            return (
              <div
                key={a.id}
                className="animate-slide-up"
                style={{
                  animationDelay: `${i * 40}ms`,
                  animationFillMode: "both",
                }}
              >
                <AchievementBadge
                  name={a.name}
                  description={a.description}
                  icon={a.icon}
                  tier={a.tier}
                  unlocked={!!u}
                  unlockedAt={u?.unlockedAt ?? null}
                />
              </div>
            );
          })}
        </div>
      </main>
    </div>
  );
}
