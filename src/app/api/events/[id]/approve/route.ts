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
      data: { status: "ACTIVE" },
    }),
    prisma.notification.create({
      data: {
        userId: event.createdById,
        type: "EVENT_APPROVED",
        title: "Your proposed event is now live!",
        body: `"${event.title}" is now open for betting.`,
        link: `/events/${id}`,
      },
    }),
  ]);

  return NextResponse.json({ ok: true });
}
