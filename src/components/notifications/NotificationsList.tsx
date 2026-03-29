"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { formatDate } from "@/lib/utils";

export type NotificationItem = {
  id: string;
  type: string;
  title: string;
  body: string | null;
  link: string | null;
  isRead: boolean;
  createdAt: Date;
};

type NotificationsListProps = {
  initialNotifications: NotificationItem[];
  currentUserId: string;
};

export function NotificationsList({
  initialNotifications,
}: NotificationsListProps) {
  const router = useRouter();

  async function markAllRead() {
    await fetch("/api/notifications/read", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ markAll: true }),
    });
    router.refresh();
  }

  async function markAsRead(id: string) {
    await fetch("/api/notifications/read", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ids: [id] }),
    });
    router.refresh();
  }

  const unreadCount = initialNotifications.filter((n) => !n.isRead).length;

  if (initialNotifications.length === 0) {
    return (
      <div className="card flex flex-col items-center py-16 text-center">
        <svg className="mb-3 h-8 w-8 text-ink-faint" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
        </svg>
        <p className="text-ink-muted">No notifications yet.</p>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {unreadCount > 0 && (
        <div className="mb-4 flex justify-end">
          <button
            type="button"
            onClick={markAllRead}
            className="text-sm font-medium text-accent hover:text-accent/80"
          >
            Mark all as read
          </button>
        </div>
      )}
      {initialNotifications.map((n) => {
        const content = (
          <>
            <p className="font-display text-sm font-medium">{n.title}</p>
            {n.body && (
              <p className="mt-1 text-sm text-ink-muted">{n.body}</p>
            )}
            <p className="mt-1.5 text-xs text-ink-faint">
              {formatDate(n.createdAt)}
            </p>
          </>
        );
        const className = `card-hover block p-4 ${
          n.isRead
            ? "text-ink-secondary"
            : "border-l-2 !border-l-accent bg-accent/5 text-ink"
        }`;
        if (n.link) {
          return (
            <Link
              key={n.id}
              href={n.link}
              onClick={() => !n.isRead && markAsRead(n.id)}
              className={className}
            >
              {content}
            </Link>
          );
        }
        return (
          <div
            key={n.id}
            role="button"
            tabIndex={0}
            onClick={() => !n.isRead && markAsRead(n.id)}
            onKeyDown={(e) =>
              e.key === "Enter" && !n.isRead && markAsRead(n.id)
            }
            className={className}
          >
            {content}
          </div>
        );
      })}
    </div>
  );
}
