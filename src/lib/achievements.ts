/**
 * Phase 6: Achievement engine
 * Computes which achievements a user newly qualifies for and grants them with notifications.
 * See prophet-mvp-architecture.md Section 6.6.
 */

import { PrismaClient, Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";

export type AchievementContext =
  | { trigger: "first_bet" }
  | {
      trigger: "bet_resolved";
      /** Max single-bet payout for this user on this event (for High Roller / Whale) */
      betPayout: number;
      categorySlug: string;
      wasSoleWinner: boolean;
      eventId: string;
    };

const CATEGORY_ACHIEVEMENTS: Record<string, string> = {
  sports: "sports_guru",
  politics: "political_analyst",
  "tech-science": "tech_oracle",
};

/** Returns achievement keys the user newly qualifies for (excluding already unlocked). */
export async function computeNewAchievements(
  userId: string,
  context: AchievementContext,
  tx: PrismaClient = prisma
): Promise<string[]> {
  const [settledBets, existingKeys] = await Promise.all([
    tx.bet.findMany({
      where: { userId, result: { in: ["WON", "LOST"] } },
      include: { event: { include: { category: true } } },
      orderBy: { createdAt: "asc" },
    }),
    tx.userAchievement.findMany({
      where: { userId },
      include: { achievement: true },
    }).then((list) => list.map((ua) => ua.achievement.key)),
  ]);

  const wonBets = settledBets.filter((b) => b.result === "WON");
  const newKeys: string[] = [];

  // --- First Blood: only on first_bet trigger ---
  if (context.trigger === "first_bet") {
    if (!existingKeys.includes("first_blood")) newKeys.push("first_blood");
    return newKeys;
  }

  // --- Bet-resolved-only achievements ---
  if (context.trigger === "bet_resolved") {
    const { betPayout, categorySlug, wasSoleWinner } = context;

    if (betPayout >= 1000 && !existingKeys.includes("whale")) newKeys.push("whale");
    if (betPayout >= 500 && !existingKeys.includes("high_roller")) newKeys.push("high_roller");
    if (wasSoleWinner && !existingKeys.includes("underdog")) newKeys.push("underdog");
  }

  // --- Streak: consecutive WON from most recent backward ---
  if (settledBets.length > 0) {
    let streak = 0;
    for (let i = settledBets.length - 1; i >= 0; i--) {
      if (settledBets[i].result !== "WON") break;
      streak++;
    }
    if (streak >= 3 && !existingKeys.includes("hot_streak_3")) newKeys.push("hot_streak_3");
    if (streak >= 5 && !existingKeys.includes("on_fire_5")) newKeys.push("on_fire_5");
    if (streak >= 10 && !existingKeys.includes("unstoppable_10")) newKeys.push("unstoppable_10");
  }

  // --- Category wins (10+ in one category) ---
  const winsByCategory: Record<string, number> = {};
  for (const b of wonBets) {
    const slug = b.event.category.slug;
    winsByCategory[slug] = (winsByCategory[slug] ?? 0) + 1;
  }
  for (const [slug, key] of Object.entries(CATEGORY_ACHIEVEMENTS)) {
    if ((winsByCategory[slug] ?? 0) >= 10 && !existingKeys.includes(key)) newKeys.push(key);
  }

  // --- Renaissance Prophet: 5+ wins in 3+ categories ---
  const categoriesWith5 = Object.entries(winsByCategory).filter(([, n]) => n >= 5);
  if (categoriesWith5.length >= 3 && !existingKeys.includes("renaissance_prophet")) {
    newKeys.push("renaissance_prophet");
  }

  // --- Underdog count for Lone Wolf: wins where user was sole winner on that option ---
  const underdogCount = await countUnderdogWins(userId, tx);
  if (underdogCount >= 3 && !existingKeys.includes("lone_wolf")) newKeys.push("lone_wolf");

  // --- Prophet: 50 total correct ---
  if (wonBets.length >= 50 && !existingKeys.includes("prophet")) newKeys.push("prophet");

  // --- Perfect Month: 100% accuracy in a month with min 5 bets (grant once) ---
  const byMonth: Record<string, { won: number; total: number }> = {};
  for (const b of settledBets) {
    const monthKey = `${b.createdAt.getUTCFullYear()}-${String(b.createdAt.getUTCMonth() + 1).padStart(2, "0")}`;
    if (!byMonth[monthKey]) byMonth[monthKey] = { won: 0, total: 0 };
    byMonth[monthKey].total++;
    if (b.result === "WON") byMonth[monthKey].won++;
  }
  const hasPerfectMonth = Object.values(byMonth).some(
    (v) => v.total >= 5 && v.won === v.total
  );
  if (hasPerfectMonth && !existingKeys.includes("perfect_month")) newKeys.push("perfect_month");

  return Array.from(new Set(newKeys));
}

async function countUnderdogWins(userId: string, tx: PrismaClient): Promise<number> {
  const wonBets = await tx.bet.findMany({
    where: { userId, result: "WON" },
    select: { eventId: true, optionId: true },
  });
  let count = 0;
  for (const b of wonBets) {
    const winningCount = await tx.bet.count({
      where: { eventId: b.eventId, optionId: b.optionId, result: "WON" },
    });
    if (winningCount === 1) count++;
  }
  return count;
}

/** Grant achievements by key and create ACHIEVEMENT notifications. */
export async function grantNewAchievements(
  userId: string,
  achievementKeys: string[],
  options?: { metadata?: Record<string, unknown> },
  tx: PrismaClient = prisma
): Promise<void> {
  if (achievementKeys.length === 0) return;

  const achievements = await tx.achievement.findMany({
    where: { key: { in: achievementKeys } },
  });
  const byKey = new Map(achievements.map((a) => [a.key, a]));

  for (const key of achievementKeys) {
    const achievement = byKey.get(key);
    if (!achievement) continue;

    const metadata = options?.metadata;

    try {
      await tx.userAchievement.create({
        data: {
          userId,
          achievementId: achievement.id,
          ...(metadata && { metadata: metadata as Prisma.InputJsonValue }),
        },
      });
    } catch (e) {
      // Unique constraint: already unlocked, skip
      const err = e as { code?: string };
      if (err.code !== "P2002") throw e;
    }

    await tx.notification.create({
      data: {
        userId,
        type: "ACHIEVEMENT",
        title: "Achievement unlocked",
        body: `You earned the "${achievement.name}" badge!`,
        link: "/achievements",
      },
    });
  }
}
