import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { purchasePointsSchema } from "@/lib/validators";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const parsed = purchasePointsSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.message }, { status: 400 });
  }

  const userId = (session.user as { id: string }).id;
  const amount = parsed.data.amount;

  const user = await prisma.user.update({
    where: { id: userId },
    data: {
      points: { increment: amount },
      purchasedPoints: { increment: amount },
    },
  });

  return NextResponse.json({
    points: user.points,
    purchasedPoints: user.purchasedPoints,
  });
}
