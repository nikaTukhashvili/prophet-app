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
      <p className="rounded-lg border border-slate-700 bg-slate-800/50 p-6 text-center text-slate-500">
        No notifications yet.
      </p>
    );
  }

  return (
    <div className="space-y-1">
      {unreadCount > 0 && (
        <div className="mb-4 flex justify-end">
          <button
            type="button"
            onClick={markAllRead}
            className="text-sm text-blue-400 hover:underline"
          >
            Mark all as read
          </button>
        </div>
      )}
      {initialNotifications.map((n) => {
        const content = (
          <>
            <p className="font-medium">{n.title}</p>
            {n.body && <p className="mt-1 text-sm text-slate-500">{n.body}</p>}
            <p className="mt-1 text-xs text-slate-600">
              {formatDate(n.createdAt)}
            </p>
          </>
        );
        const className = `block rounded-lg border p-4 transition ${
          n.isRead
            ? "border-slate-700 bg-slate-800/50 text-slate-400"
            : "border-slate-600 bg-slate-700/30 text-slate-200"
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
            onKeyDown={(e) => e.key === "Enter" && !n.isRead && markAsRead(n.id)}
            className={className}
          >
            {content}
          </div>
        );
      })}
    </div>
  );
}
