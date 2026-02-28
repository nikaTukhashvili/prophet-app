"use client";

import { useState } from "react";
import useSWR from "swr";
import { CommentForm } from "./CommentForm";
import { CommentThread, type CommentWithReplies } from "./CommentThread";

const fetcher = (url: string) => fetch(url).then((r) => r.json());

function buildTree(comments: CommentWithReplies[]): CommentWithReplies[] {
  const byId = new Map<string, CommentWithReplies>();
  for (const c of comments) {
    byId.set(c.id, { ...c, replies: [] });
  }
  const roots: CommentWithReplies[] = [];
  for (const c of comments) {
    const node = byId.get(c.id)!;
    if (!c.parentId) {
      roots.push(node);
    } else {
      const parent = byId.get(c.parentId);
      if (parent) parent.replies!.push(node);
    }
  }
  const sortNewest = (a: CommentWithReplies, b: CommentWithReplies) =>
    new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  roots.sort(sortNewest);
  function sortReplies(nodes: CommentWithReplies[]) {
    nodes.sort(sortNewest);
    nodes.forEach((n) => n.replies?.length && sortReplies(n.replies));
  }
  sortReplies(roots);
  return roots;
}

type CommentSectionProps = {
  eventId: string;
  currentUserId?: string | null;
  isAdmin?: boolean;
};

export function CommentSection({
  eventId,
  currentUserId,
  isAdmin,
}: CommentSectionProps) {
  const [sort, setSort] = useState<"newest" | "oldest">("newest");
  const { data: comments, mutate } = useSWR<CommentWithReplies[]>(
    `/api/events/${eventId}/comments?sort=${sort === "oldest" ? "oldest" : ""}`,
    fetcher
  );

  const tree = comments ? buildTree(comments) : [];
  const isLoading = comments === undefined;

  return (
    <div className="rounded-lg border border-slate-700 bg-slate-800/50 p-4">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="font-medium text-slate-200">Comments</h3>
        <div className="flex gap-2 text-sm">
          <button
            type="button"
            onClick={() => setSort("newest")}
            className={sort === "newest" ? "text-slate-200" : "text-slate-500 hover:text-slate-300"}
          >
            Newest
          </button>
          <span className="text-slate-600">|</span>
          <button
            type="button"
            onClick={() => setSort("oldest")}
            className={sort === "oldest" ? "text-slate-200" : "text-slate-500 hover:text-slate-300"}
          >
            Oldest
          </button>
        </div>
      </div>
      {currentUserId ? (
        <CommentForm
          eventId={eventId}
          onSuccess={() => mutate()}
          placeholder="Add a comment..."
        />
      ) : (
        <p className="rounded border border-slate-700 bg-slate-900/50 p-3 text-sm text-slate-500">
          Sign in to comment.
        </p>
      )}
      <div className="mt-6 border-t border-slate-700 pt-4">
        {isLoading ? (
          <p className="text-sm text-slate-500">Loading comments...</p>
        ) : tree.length === 0 ? (
          <p className="text-sm text-slate-500">No comments yet.</p>
        ) : (
          tree.map((comment) => (
            <CommentThread
              key={comment.id}
              comment={comment}
              depth={0}
              eventId={eventId}
              currentUserId={currentUserId}
              isAdmin={isAdmin}
              onRefresh={() => mutate()}
            />
          ))
        )}
      </div>
    </div>
  );
}
