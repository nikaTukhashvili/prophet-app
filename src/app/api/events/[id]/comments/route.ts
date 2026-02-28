import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { createCommentSchema } from "@/lib/validators";

export const dynamic = "force-dynamic";

const MAX_DEPTH = 3;

async function getCommentDepth(commentId: string): Promise<number> {
  let depth = 0;
  let current = await prisma.comment.findUnique({
    where: { id: commentId },
    select: { parentId: true },
  });
  while (current?.parentId) {
    depth++;
    current = await prisma.comment.findUnique({
      where: { id: current.parentId },
      select: { parentId: true },
    });
  }
  return depth;
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id: eventId } = await params;

  const event = await prisma.event.findUnique({
    where: { id: eventId },
    select: { id: true },
  });
  if (!event) {
    return NextResponse.json({ error: "Event not found" }, { status: 404 });
  }

  const comments = await prisma.comment.findMany({
    where: { eventId },
    include: {
      user: { select: { id: true, displayName: true, avatarUrl: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  const sort = new URL(_request.url).searchParams.get("sort");
  if (sort === "oldest") {
    comments.reverse();
  }

  return NextResponse.json(comments);
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id: eventId } = await params;

  const parsed = createCommentSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.message }, { status: 400 });
  }

  const { content, parentId } = parsed.data;

  const event = await prisma.event.findUnique({
    where: { id: eventId },
    select: { id: true },
  });
  if (!event) {
    return NextResponse.json({ error: "Event not found" }, { status: 404 });
  }

  let parentUserId: string | null = null;
  let eventTitle: string | null = null;

  if (parentId) {
    const parent = await prisma.comment.findUnique({
      where: { id: parentId },
      include: { event: { select: { title: true } } },
    });
    if (!parent || parent.eventId !== eventId) {
      return NextResponse.json({ error: "Parent comment not found" }, { status: 400 });
    }
    const parentDepth = await getCommentDepth(parentId);
    if (parentDepth >= MAX_DEPTH - 1) {
      return NextResponse.json(
        { error: "Maximum reply depth reached" },
        { status: 400 }
      );
    }
    parentUserId = parent.userId;
    eventTitle = parent.event.title;
  }

  const userId = (session.user as { id: string }).id;
  const displayName = session.user?.name ?? "Someone";

  const comment = await prisma.comment.create({
    data: {
      eventId,
      userId,
      parentId: parentId ?? null,
      content,
    },
    include: {
      user: { select: { id: true, displayName: true, avatarUrl: true } },
    },
  });

  if (parentUserId && parentUserId !== userId && eventTitle) {
    await prisma.notification.create({
      data: {
        userId: parentUserId,
        type: "COMMENT_REPLY",
        title: `${displayName} replied to your comment`,
        body: `On "${eventTitle}"`,
        link: `/events/${eventId}`,
      },
    });
  }

  return NextResponse.json(comment, { status: 201 });
}
