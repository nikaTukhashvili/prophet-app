import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { requireAdmin } from "@/lib/admin";
import { prisma } from "@/lib/prisma";
import { updateCommentSchema } from "@/lib/validators";

export const dynamic = "force-dynamic";

const EDIT_WINDOW_MS = 15 * 60 * 1000;

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;

  const parsed = updateCommentSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.message }, { status: 400 });
  }

  const comment = await prisma.comment.findUnique({
    where: { id },
    select: { id: true, userId: true, createdAt: true },
  });
  if (!comment) {
    return NextResponse.json({ error: "Comment not found" }, { status: 404 });
  }

  if (comment.userId !== (session.user as { id: string }).id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const age = Date.now() - comment.createdAt.getTime();
  if (age > EDIT_WINDOW_MS) {
    return NextResponse.json(
      { error: "Comments can only be edited within 15 minutes" },
      { status: 400 }
    );
  }

  const updated = await prisma.comment.update({
    where: { id },
    data: { content: parsed.data.content },
    include: {
      user: { select: { id: true, displayName: true, avatarUrl: true } },
    },
  });

  return NextResponse.json(updated);
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const isAdmin = requireAdmin(session);

  const comment = await prisma.comment.findUnique({
    where: { id },
    select: { id: true, userId: true },
  });
  if (!comment) {
    return NextResponse.json({ error: "Comment not found" }, { status: 404 });
  }

  const isOwn = comment.userId === (session.user as { id: string }).id;
  if (!isOwn && !isAdmin) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  await prisma.comment.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
