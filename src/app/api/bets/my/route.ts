import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";

export const dynamic = "force-dynamic";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const status = searchParams.get("result");

  const bets = await prisma.bet.findMany({
    where: {
      userId: session.user.id,
      ...(status && { result: status as "PENDING" | "WON" | "LOST" | "CANCELLED" }),
    },
    include: {
      event: { include: { category: true } },
      option: true,
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json(bets);
}
