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

  return (
    <div className="min-h-screen">
      <Header />
      <main className="mx-auto max-w-4xl px-4 py-6">
        <h1 className="mb-6 text-2xl font-bold text-slate-100">Achievements</h1>
        <p className="mb-8 text-slate-400">
          Unlock badges by winning bets, building streaks, and mastering categories.
        </p>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
          {achievements.map((a) => {
            const u = unlockedByKey.get(a.key);
            return (
              <AchievementBadge
                key={a.id}
                name={a.name}
                description={a.description}
                icon={a.icon}
                tier={a.tier}
                unlocked={!!u}
                unlockedAt={u?.unlockedAt ?? null}
              />
            );
          })}
        </div>
      </main>
    </div>
  );
}
