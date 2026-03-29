"use client";

import { useState } from "react";

type CommentFormProps = {
  eventId: string;
  parentId?: string | null;
  onSuccess: () => void;
  onCancel?: () => void;
  placeholder?: string;
};

export function CommentForm({
  eventId,
  parentId,
  onSuccess,
  onCancel,
  placeholder = "Add a comment...",
}: CommentFormProps) {
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!content.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/events/${eventId}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          content: content.trim(),
          ...(parentId && { parentId }),
        }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error ?? "Failed to post");
      }
      setContent("");
      onSuccess();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to post");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mt-2">
      <textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        placeholder={placeholder}
        rows={2}
        className="input-field resize-y"
        disabled={loading}
      />
      {error && (
        <p className="mt-1 text-sm text-danger">{error}</p>
      )}
      <div className="mt-2 flex gap-2">
        <button
          type="submit"
          disabled={loading || !content.trim()}
          className="btn-secondary text-xs"
        >
          {loading ? "Posting..." : parentId ? "Reply" : "Post"}
        </button>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="btn-ghost text-xs text-ink-muted"
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
