import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { z } from "zod";
import { authOptions } from "@/lib/auth";
import { requireAdmin } from "@/lib/admin";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

const schema = z.object({
  amount: z.number().int(),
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

  const user = await prisma.user.findUnique({ where: { id } });
  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  const newPoints = Math.max(0, user.points + parsed.data.amount);
  const delta = parsed.data.amount;

  await prisma.$transaction([
    prisma.user.update({
      where: { id },
      data: { points: newPoints },
    }),
    ...(delta > 0
      ? [
          prisma.notification.create({
            data: {
              userId: id,
              type: "POINTS_ADDED",
              title: "Points added",
              body: `Admin added ${delta} points to your balance.`,
              link: "/profile/" + id,
            },
          }),
        ]
      : []),
  ]);

  return NextResponse.json({ points: newPoints });
}
