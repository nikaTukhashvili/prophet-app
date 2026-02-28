import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { z } from "zod";
import { authOptions } from "@/lib/auth";
import { requireAdmin } from "@/lib/admin";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

const schema = z.object({
  reason: z.string().max(500).optional(),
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

  const body = await request.json().catch(() => ({}));
  const parsed = schema.safeParse(body);
  const reason = parsed.success ? parsed.data.reason : undefined;

  const event = await prisma.event.findUnique({
    where: { id },
    select: { id: true, status: true, createdById: true, title: true },
  });
  if (!event) {
    return NextResponse.json({ error: "Event not found" }, { status: 404 });
  }
  if (event.status !== "PROPOSED") {
    return NextResponse.json({ error: "Event is not proposed" }, { status: 400 });
  }

  await prisma.$transaction([
    prisma.event.update({
      where: { id },
      data: { status: "CANCELLED" },
    }),
    prisma.notification.create({
      data: {
        userId: event.createdById,
        type: "EVENT_REJECTED",
        title: "Your proposed event was not approved",
        body: reason
          ? `Reason: ${reason}`
          : "Your proposed event was not approved.",
        link: "/",
      },
    }),
  ]);

  return NextResponse.json({ ok: true });
}
