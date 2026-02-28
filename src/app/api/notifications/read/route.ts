import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { z } from "zod";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

const schema = z.object({
  ids: z.array(z.string().uuid()).optional(),
  markAll: z.boolean().optional(),
});

export async function PATCH(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const parsed = schema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.message }, { status: 400 });
  }

  const userId = (session.user as { id: string }).id;
  const where = { userId };

  if (parsed.data.markAll) {
    await prisma.notification.updateMany({
      where,
      data: { isRead: true },
    });
    return NextResponse.json({ ok: true });
  }

  if (parsed.data.ids?.length) {
    await prisma.notification.updateMany({
      where: { id: { in: parsed.data.ids }, userId },
      data: { isRead: true },
    });
  }

  return NextResponse.json({ ok: true });
}
