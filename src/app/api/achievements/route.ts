import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const userId = (session.user as { id: string }).id;
  const [achievements, userAchievements] = await Promise.all([
    prisma.achievement.findMany({ orderBy: { key: "asc" } }),
    prisma.userAchievement.findMany({
      where: { userId },
      include: { achievement: true },
    }),
  ]);

  const unlockedByKey = new Map(
    userAchievements.map((ua) => [ua.achievement.key, ua.unlockedAt.toISOString()])
  );

  const list = achievements.map((a) => ({
    id: a.id,
    key: a.key,
    name: a.name,
    description: a.description,
    icon: a.icon,
    tier: a.tier,
    unlockedAt: unlockedByKey.get(a.key) ?? null,
  }));

  return NextResponse.json(list);
}
