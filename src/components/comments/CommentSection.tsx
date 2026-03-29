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
    <div className="card p-5 sm:p-6">
      <div className="mb-5 flex items-center justify-between">
        <h3 className="font-display text-sm font-semibold uppercase tracking-wider text-ink-muted">
          Comments
        </h3>
        <div className="flex gap-1">
          <button
            type="button"
            onClick={() => setSort("newest")}
            className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
              sort === "newest"
                ? "bg-surface-4 text-ink"
                : "text-ink-muted hover:text-ink-secondary"
            }`}
          >
            Newest
          </button>
          <button
            type="button"
            onClick={() => setSort("oldest")}
            className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
              sort === "oldest"
                ? "bg-surface-4 text-ink"
                : "text-ink-muted hover:text-ink-secondary"
            }`}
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
        <p className="rounded-lg border border-edge bg-surface-1/60 p-3 text-sm text-ink-muted">
          Sign in to comment.
        </p>
      )}

      <div className="mt-6 border-t border-edge pt-5">
        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex gap-3">
                <div className="h-8 w-8 animate-pulse rounded-full bg-surface-4" />
                <div className="flex-1 space-y-2">
                  <div className="h-3 w-24 animate-pulse rounded bg-surface-4" />
                  <div className="h-3 w-full animate-pulse rounded bg-surface-4" />
                </div>
              </div>
            ))}
          </div>
        ) : tree.length === 0 ? (
          <p className="py-4 text-center text-sm text-ink-muted">
            No comments yet. Be the first.
          </p>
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
