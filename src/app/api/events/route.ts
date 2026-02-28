import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";

export const dynamic = "force-dynamic";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { proposeEventSchema, eventListQuerySchema } from "@/lib/validators";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const parsed = eventListQuerySchema.safeParse({
    status: searchParams.get("status") ?? undefined,
    categoryId: searchParams.get("categoryId") ?? undefined,
    type: searchParams.get("type") ?? undefined,
  });

  const where: Record<string, unknown> = {};
  if (parsed.success) {
    if (parsed.data.status) where.status = parsed.data.status;
    if (parsed.data.categoryId) where.categoryId = parsed.data.categoryId;
    if (parsed.data.type) where.type = parsed.data.type;
  }

  const events = await prisma.event.findMany({
    where,
    include: {
      category: true,
      options: { orderBy: { sortOrder: "asc" } },
      bets: { select: { amount: true } },
    },
    orderBy: { closesAt: "asc" },
  });

  const eventsWithPool = events.map((e) => {
    const totalPool = e.bets.reduce((sum, b) => sum + b.amount, 0);
    const { bets, ...rest } = e;
    return { ...rest, totalPool, betCount: bets.length };
  });

  return NextResponse.json(eventsWithPool);
}

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const parsed = proposeEventSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.message }, { status: 400 });
  }

  const { title, description, imageUrl, categoryId, type, resolutionCriteria, closesAt, resolvesAt, options } =
    parsed.data;

  const closesAtDate = new Date(closesAt);
  if (closesAtDate <= new Date()) {
    return NextResponse.json({ error: "closesAt must be in the future" }, { status: 400 });
  }

  const category = await prisma.category.findUnique({ where: { id: categoryId } });
  if (!category) {
    return NextResponse.json({ error: "Category not found" }, { status: 404 });
  }

  let optionData: { label: string; sortOrder: number }[];

  if (type === "BINARY") {
    optionData = [
      { label: "Yes", sortOrder: 0 },
      { label: "No", sortOrder: 1 },
    ];
  } else if (options && options.length >= 2) {
    optionData = options;
  } else {
    return NextResponse.json(
      { error: "MULTI and RANGE events require 2-10 options" },
      { status: 400 }
    );
  }

  const event = await prisma.event.create({
    data: {
      title,
      description: description ?? null,
      imageUrl: imageUrl || null,
      categoryId,
      type,
      status: "PROPOSED",
      resolutionCriteria,
      closesAt: closesAtDate,
      resolvesAt: resolvesAt ? new Date(resolvesAt) : null,
      createdById: session.user.id,
      options: {
        create: optionData.map((o) => ({ label: o.label, sortOrder: o.sortOrder })),
      },
    },
    include: {
      category: true,
      options: { orderBy: { sortOrder: "asc" } },
    },
  });

  return NextResponse.json(event, { status: 201 });
}
