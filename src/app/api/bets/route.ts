import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";

export const dynamic = "force-dynamic";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { placeBetSchema } from "@/lib/validators";
import { computeNewAchievements, grantNewAchievements } from "@/lib/achievements";

const MIN_BET = 10;

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const parsed = placeBetSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.message }, { status: 400 });
  }

  const { eventId, optionId, amount } = parsed.data;

  if (amount < MIN_BET) {
    return NextResponse.json({ error: `Minimum bet is ${MIN_BET} points` }, { status: 400 });
  }

  const [event, user, option] = await Promise.all([
    prisma.event.findUnique({
      where: { id: eventId },
      include: { options: true },
    }),
    prisma.user.findUnique({ where: { id: session.user.id } }),
    prisma.eventOption.findFirst({
      where: { id: optionId, eventId },
    }),
  ]);

  if (!event) {
    return NextResponse.json({ error: "Event not found" }, { status: 404 });
  }
  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }
  if (!option) {
    return NextResponse.json({ error: "Option not found for this event" }, { status: 400 });
  }

  if (event.status !== "ACTIVE") {
    return NextResponse.json({ error: "Event is not open for betting" }, { status: 400 });
  }

  if (new Date(event.closesAt) <= new Date()) {
    return NextResponse.json({ error: "Betting has closed" }, { status: 400 });
  }

  if (user.points < amount) {
    return NextResponse.json({ error: "Insufficient points" }, { status: 400 });
  }

  const userId = session.user.id;
  const bet = await prisma.$transaction(async (tx) => {
    const b = await tx.bet.create({
      data: { userId, eventId, optionId, amount },
    });
    await tx.user.update({
      where: { id: userId },
      data: { points: { decrement: amount } },
    });
    return b;
  });

  // Phase 6: First Blood on first bet
  const betCount = await prisma.bet.count({ where: { userId } });
  if (betCount === 1) {
    const newKeys = await computeNewAchievements(userId, { trigger: "first_bet" });
    if (newKeys.length > 0) await grantNewAchievements(userId, newKeys);
  }

  return NextResponse.json(bet, { status: 201 });
}
