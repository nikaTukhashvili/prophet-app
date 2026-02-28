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
      const res = await fetch(`/api/comments/${comment.id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete");
      onRefresh();
    } catch {
      // ignore
    }
  }

  return (
    <div className={depth > 0 ? "ml-6 border-l-2 border-slate-700 pl-4" : ""}>
      <div className="flex gap-3 py-3">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-600 text-sm font-medium text-slate-300">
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
            <span className="font-medium text-slate-200">
              {comment.user.displayName}
            </span>
            <span className="text-slate-500">{formatDate(comment.createdAt)}</span>
          </div>
          {editing ? (
            <div className="mt-1">
              <textarea
                value={editContent}
                onChange={(e) => setEditContent(e.target.value)}
                rows={2}
                className="w-full resize-y rounded border border-slate-600 bg-slate-800 px-2 py-1 text-sm text-slate-100"
              />
              <div className="mt-1 flex gap-2">
                <button
                  type="button"
                  onClick={handleEdit}
                  className="text-sm text-blue-400 hover:underline"
                >
                  Save
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setEditing(false);
                    setEditContent(comment.content);
                  }}
                  className="text-sm text-slate-500 hover:underline"
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <p className="mt-0.5 whitespace-pre-wrap text-sm text-slate-300">
              {comment.content}
            </p>
          )}
          {!editing && (allowEdit || allowDelete || canReply) && (
            <div className="mt-1 flex gap-3 text-xs text-slate-500">
              {canReply && (
                <button
                  type="button"
                  onClick={() => setShowReply((s) => !s)}
                  className="hover:text-slate-300"
                >
                  Reply
                </button>
              )}
              {allowEdit && (
                <button
                  type="button"
                  onClick={() => setEditing(true)}
                  className="hover:text-slate-300"
                >
                  Edit
                </button>
              )}
              {allowDelete && (
                <button
                  type="button"
                  onClick={handleDelete}
                  className="hover:text-red-400"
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
