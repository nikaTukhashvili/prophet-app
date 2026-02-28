import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { z } from "zod";
import { authOptions } from "@/lib/auth";
import { requireAdmin } from "@/lib/admin";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const event = await prisma.event.findUnique({
    where: { id },
    include: {
      category: true,
      options: { orderBy: { sortOrder: "asc" } },
      bets: {
        include: { option: true },
      },
    },
  });

  if (!event) {
    return NextResponse.json({ error: "Event not found" }, { status: 404 });
  }

  const totalPool = event.bets.reduce((sum, b) => sum + b.amount, 0);

  const optionStats = event.options.map((opt) => {
    const totalOnOption = event.bets
      .filter((b) => b.optionId === opt.id)
      .reduce((sum, b) => sum + b.amount, 0);
    const pct = totalPool > 0 ? (totalOnOption / totalPool) * 100 : 0;
    return {
      ...opt,
      totalAmount: totalOnOption,
      percentage: Math.round(pct * 10) / 10,
    };
  });

  return NextResponse.json({
    ...event,
    totalPool,
    optionStats,
    betCount: event.bets.length,
  });
}

const updateSchema = z.object({
  title: z.string().min(1).max(255).optional(),
  description: z.string().optional(),
  resolutionCriteria: z.string().optional(),
  closesAt: z.string().datetime().optional(),
  status: z.enum(["PROPOSED", "ACTIVE", "CLOSED"]).optional(),
});

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!requireAdmin(session)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await params;

  const parsed = updateSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.message }, { status: 400 });
  }

  const data: Record<string, unknown> = {};
  if (parsed.data.title !== undefined) data.title = parsed.data.title;
  if (parsed.data.description !== undefined) data.description = parsed.data.description;
  if (parsed.data.resolutionCriteria !== undefined) data.resolutionCriteria = parsed.data.resolutionCriteria;
  if (parsed.data.closesAt !== undefined) data.closesAt = new Date(parsed.data.closesAt);
  if (parsed.data.status !== undefined) data.status = parsed.data.status;

  const event = await prisma.event.update({
    where: { id },
    data,
  });

  return NextResponse.json(event);
}
