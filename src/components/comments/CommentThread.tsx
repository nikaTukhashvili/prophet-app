"use client";

import { useState } from "react";
import { CommentForm } from "./CommentForm";
import { formatDate } from "@/lib/utils";

export type CommentWithReplies = {
  id: string;
  eventId: string;
  userId: string;
  parentId: string | null;
  content: string;
  createdAt: string;
  updatedAt: string;
  user: { id: string; displayName: string; avatarUrl: string | null };
  replies?: CommentWithReplies[];
};

const EDIT_WINDOW_MS = 15 * 60 * 1000;

function canEdit(createdAt: string): boolean {
  return Date.now() - new Date(createdAt).getTime() <= EDIT_WINDOW_MS;
}

type CommentThreadProps = {
  comment: CommentWithReplies;
  depth: number;
  eventId: string;
  currentUserId?: string | null;
  isAdmin?: boolean;
  onRefresh: () => void;
};

export function CommentThread({
  comment,
  depth,
  eventId,
  currentUserId,
  isAdmin,
  onRefresh,
}: CommentThreadProps) {
  const [showReply, setShowReply] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editContent, setEditContent] = useState(comment.content);

  const isOwn = currentUserId === comment.userId;
  const allowEdit = isOwn && canEdit(comment.createdAt);
  const allowDelete = isOwn || isAdmin;
  const canReply = depth < 3 && currentUserId;

  async function handleEdit() {
    if (editContent.trim() === comment.content) {
      setEditing(false);
      return;
    }
    try {
      const res = await fetch(`/api/comments/${comment.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: editContent.trim() }),
      });
      if (!res.ok) throw new Error("Failed to update");
      onRefresh();
      setEditing(false);
    } catch {
      // ignore
    }
  }

  async function handleDelete() {
    if (!confirm("Delete this comment?")) return;
    try {
      const res = await fetch(`/api/comments/${comment.id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Failed to delete");
      onRefresh();
    } catch {
      // ignore
    }
  }

  return (
    <div
      className={depth > 0 ? "ml-5 border-l-2 border-edge/50 pl-4" : ""}
    >
      <div className="flex gap-3 py-3">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-surface-4 font-display text-xs font-semibold text-ink-secondary">
          {comment.user.avatarUrl ? (
            <img
              src={comment.user.avatarUrl}
              alt=""
              className="h-8 w-8 rounded-full object-cover"
            />
          ) : (
            comment.user.displayName.slice(0, 2).toUpperCase()
          )}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <span className="font-display font-semibold text-ink">
              {comment.user.displayName}
            </span>
            <span className="text-xs text-ink-faint">
              {formatDate(comment.createdAt)}
            </span>
          </div>
          {editing ? (
            <div className="mt-2">
              <textarea
                value={editContent}
                onChange={(e) => setEditContent(e.target.value)}
                rows={2}
                className="input-field resize-y"
              />
              <div className="mt-1.5 flex gap-2">
                <button
                  type="button"
                  onClick={handleEdit}
                  className="text-sm font-medium text-accent hover:text-accent/80"
                >
                  Save
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setEditing(false);
                    setEditContent(comment.content);
                  }}
                  className="text-sm text-ink-muted hover:text-ink-secondary"
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <p className="mt-1 whitespace-pre-wrap text-sm leading-relaxed text-ink-secondary">
              {comment.content}
            </p>
          )}
          {!editing && (allowEdit || allowDelete || canReply) && (
            <div className="mt-1.5 flex gap-3 text-xs text-ink-muted">
              {canReply && (
                <button
                  type="button"
                  onClick={() => setShowReply((s) => !s)}
                  className="font-medium hover:text-ink-secondary"
                >
                  Reply
                </button>
              )}
              {allowEdit && (
                <button
                  type="button"
                  onClick={() => setEditing(true)}
                  className="hover:text-ink-secondary"
                >
                  Edit
                </button>
              )}
              {allowDelete && (
                <button
                  type="button"
                  onClick={handleDelete}
                  className="hover:text-danger"
                >
                  Delete
                </button>
              )}
            </div>
          )}
          {showReply && canReply && (
            <CommentForm
              eventId={eventId}
              parentId={comment.id}
              onSuccess={() => {
                setShowReply(false);
                onRefresh();
              }}
              onCancel={() => setShowReply(false)}
              placeholder="Write a reply..."
            />
          )}
        </div>
      </div>
      {comment.replies?.length
        ? comment.replies.map((reply) => (
            <CommentThread
              key={reply.id}
              comment={reply}
              depth={depth + 1}
              eventId={eventId}
              currentUserId={currentUserId}
              isAdmin={isAdmin}
              onRefresh={onRefresh}
            />
          ))
        : null}
    </div>
  );
}
