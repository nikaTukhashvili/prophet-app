import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { z } from "zod";
import { authOptions } from "@/lib/auth";
import { requireAdmin } from "@/lib/admin";
import { prisma } from "@/lib/prisma";
import { calculatePayouts } from "@/lib/payout";
import { computeNewAchievements, grantNewAchievements } from "@/lib/achievements";

export const dynamic = "force-dynamic";

const schema = z.object({
  optionId: z.string().uuid(),
  resolvedOutcome: z.string().optional(),
});

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!requireAdmin(session)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await params;

  const parsed = schema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.message }, { status: 400 });
  }

  const { optionId, resolvedOutcome } = parsed.data;

  const event = await prisma.event.findUnique({
    where: { id },
    include: { options: true, bets: true, category: true },
  });

  if (!event) {
    return NextResponse.json({ error: "Event not found" }, { status: 404 });
  }
  if (event.status !== "ACTIVE" && event.status !== "CLOSED") {
    return NextResponse.json({ error: "Event cannot be resolved" }, { status: 400 });
  }

  const option = event.options.find((o) => o.id === optionId);
  if (!option) {
    return NextResponse.json({ error: "Option not found" }, { status: 400 });
  }

  const totalPool = event.bets.reduce((sum, b) => sum + b.amount, 0);
  const winningBets = event.bets
    .filter((b) => b.optionId === optionId)
    .map((b) => ({ betId: b.id, userId: b.userId, amount: b.amount }));

  const { userPayouts, betPayouts } = calculatePayouts(winningBets, totalPool);

  await prisma.$transaction(async (tx) => {
    for (const bet of event.bets) {
      const betPayout = betPayouts.get(bet.id);
      if (betPayout !== undefined) {
        await tx.bet.update({
          where: { id: bet.id },
          data: { result: "WON", payout: betPayout },
        });
      } else {
        await tx.bet.update({
          where: { id: bet.id },
          data: { result: "LOST", payout: 0 },
        });
      }
    }

    for (const [userId, payout] of Array.from(userPayouts.entries())) {
      if (payout > 0) {
        await tx.user.update({
          where: { id: userId },
          data: { points: { increment: payout } },
        });
      }
    }

    await tx.eventOption.update({
      where: { id: optionId },
      data: { isCorrect: true },
    });

    await tx.event.update({
      where: { id },
      data: {
        status: "RESOLVED",
        resolvedOutcome: resolvedOutcome ?? option.label,
        resolvedById: session!.user!.id,
      },
    });
  });

  // Phase 7: BET_RESOLVED notifications for all bettors
  const eventTitle = event.title;
  const eventLink = `/events/${id}`;
  for (const bet of event.bets) {
    const payout = betPayouts.get(bet.id);
    const isWin = payout !== undefined && payout > 0;
    await prisma.notification.create({
      data: {
        userId: bet.userId,
        type: "BET_RESOLVED",
        title: isWin
          ? `You won ${payout} pts on "${eventTitle}"`
          : `Your bet on "${eventTitle}" was resolved`,
        body: isWin ? undefined : "Better luck next time!",
        link: eventLink,
      },
    });
  }

  // Phase 6: achievement checks for each winner (after transaction so bets are WON/LOST)
  const winnerUserIds = Array.from(new Set(winningBets.map((b) => b.userId)));
  for (const userId of winnerUserIds) {
    const userWinningBets = winningBets.filter((b) => b.userId === userId);
    const maxBetPayout =
      userWinningBets.length > 0
        ? Math.max(
            ...userWinningBets.map((b) => betPayouts.get(b.betId) ?? 0)
          )
        : 0;
    const wasSoleWinner = winningBets.length === 1 && winningBets[0].userId === userId;

    const context = {
      trigger: "bet_resolved" as const,
      betPayout: maxBetPayout,
      categorySlug: event.category.slug,
      wasSoleWinner,
      eventId: id,
    };
    const newKeys = await computeNewAchievements(userId, context);
    if (newKeys.length > 0) {
      await grantNewAchievements(userId, newKeys);
    }
  }

  return NextResponse.json({ ok: true });
}
