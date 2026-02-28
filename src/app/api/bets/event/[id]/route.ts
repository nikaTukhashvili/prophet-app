import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { requireAdmin } from "@/lib/admin";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!requireAdmin(session)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await params;

  const bets = await prisma.bet.findMany({
    where: { eventId: id },
    include: {
      user: { select: { id: true, displayName: true, email: true } },
      option: true,
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json(bets);
}
