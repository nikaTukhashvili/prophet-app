"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import useSWR from "swr";
import { formatDate } from "@/lib/utils";

const fetcher = (url: string) => fetch(url).then((r) => r.json());

type Notification = {
  id: string;
  type: string;
  title: string;
  body: string | null;
  link: string | null;
  isRead: boolean;
  createdAt: string;
};

export function NotificationBell() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const router = useRouter();

  const { data: countData, mutate: mutateCount } = useSWR<{ count: number }>(
    "/api/notifications/unread-count",
    fetcher,
    { refreshInterval: 30000 }
  );
  const { data: listData, mutate: mutateList } = useSWR<{
    notifications: Notification[];
    nextCursor: string | null;
    hasMore: boolean;
  }>(open ? "/api/notifications?limit=10" : null, fetcher);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node))
        setOpen(false);
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  async function markAsRead(ids: string[]) {
    await fetch("/api/notifications/read", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ids }),
    });
    mutateCount();
    mutateList();
  }

  function handleNotificationClick(n: Notification) {
    if (!n.isRead) markAsRead([n.id]);
    setOpen(false);
    if (n.link) router.push(n.link);
  }

  const count = countData?.count ?? 0;
  const notifications = listData?.notifications ?? [];

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="relative rounded-lg p-2 text-ink-muted transition-colors hover:bg-surface-3 hover:text-ink-secondary"
        aria-label="Notifications"
      >
        <svg
          className="h-5 w-5"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
          />
        </svg>
        {count > 0 && (
          <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-accent px-1 font-display text-[10px] font-bold text-surface-0">
            {count > 99 ? "99+" : count}
          </span>
        )}
      </button>

      {open && (
        <div className="animate-slide-down absolute right-0 top-full z-50 mt-2 w-80 overflow-hidden rounded-xl border border-edge bg-surface-2 shadow-2xl shadow-black/40">
          <div className="flex items-center justify-between border-b border-edge px-4 py-3">
            <span className="font-display text-sm font-semibold text-ink">
              Notifications
            </span>
            {notifications.length > 0 && (
              <Link
                href="/notifications"
                className="text-xs font-medium text-accent hover:text-accent/80"
                onClick={() => setOpen(false)}
              >
                View all
              </Link>
            )}
          </div>
          <div className="max-h-96 overflow-y-auto">
            {notifications.length === 0 ? (
              <p className="px-4 py-8 text-center text-sm text-ink-muted">
                No notifications
              </p>
            ) : (
              notifications.map((n) => (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => handleNotificationClick(n)}
                  className={`w-full px-4 py-3 text-left text-sm transition-colors hover:bg-surface-3 ${
                    n.isRead
                      ? "text-ink-muted"
                      : "border-l-2 border-l-accent bg-accent/5 text-ink"
                  }`}
                >
                  <p className="font-medium">{n.title}</p>
                  {n.body && (
                    <p className="mt-0.5 truncate text-xs text-ink-muted">
                      {n.body}
                    </p>
                  )}
                  <p className="mt-1 text-xs text-ink-faint">
                    {formatDate(n.createdAt)}
                  </p>
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
