import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { requireAdmin } from "@/lib/admin";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!requireAdmin(session)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await params;

  const event = await prisma.event.findUnique({
    where: { id },
    include: { bets: true },
  });

  if (!event) {
    return NextResponse.json({ error: "Event not found" }, { status: 404 });
  }
  if (event.status === "RESOLVED" || event.status === "CANCELLED") {
    return NextResponse.json({ error: "Event already resolved or cancelled" }, { status: 400 });
  }

  await prisma.$transaction(async (tx) => {
    for (const bet of event.bets) {
      await tx.bet.update({
        where: { id: bet.id },
        data: { result: "CANCELLED", payout: 0 },
      });
      await tx.user.update({
        where: { id: bet.userId },
        data: { points: { increment: bet.amount } },
      });
    }

    await tx.event.update({
      where: { id },
      data: { status: "CANCELLED" },
    });
  });

  return NextResponse.json({ ok: true });
}
