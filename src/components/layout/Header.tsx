"use client";

import Link from "next/link";
import { useSession } from "next-auth/react";
import { NotificationBell } from "@/components/notifications/NotificationBell";

export function Header() {
  const { data: session, status } = useSession();

  return (
    <header className="sticky top-0 z-50 border-b border-slate-800 bg-slate-900/95 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-2 px-3 sm:px-4">
        <Link href="/" className="shrink-0 text-lg font-bold text-slate-100 hover:text-white">
          [pro]phet
        </Link>
        <nav className="flex min-w-0 flex-1 flex-wrap items-center justify-end gap-2 overflow-x-auto py-1 sm:gap-4">
          <Link
            href="/"
            className="text-sm text-slate-400 hover:text-slate-100"
          >
            Markets
          </Link>
          <Link
            href="/leaderboard"
            className="text-sm text-slate-400 hover:text-slate-100"
          >
            Leaderboard
          </Link>
          <Link
            href="/achievements"
            className="text-sm text-slate-400 hover:text-slate-100"
          >
            Achievements
          </Link>
          {status === "loading" ? (
            <span className="text-sm text-slate-500">...</span>
          ) : session ? (
            <>
              <NotificationBell />
              <Link
                href="/notifications"
                className="text-sm text-slate-400 hover:text-slate-100"
              >
                Notifications
              </Link>
              <Link
                href="/events/propose"
                className="text-sm text-slate-400 hover:text-slate-100"
              >
                Propose
              </Link>
              <Link
                href="/my-bets"
                className="text-sm text-slate-400 hover:text-slate-100"
              >
                My Bets
              </Link>
              {(session.user as { role?: string }).role === "ADMIN" && (
                <Link
                  href="/admin"
                  className="text-sm text-amber-400 hover:text-amber-300"
                >
                  Admin
                </Link>
              )}
              {(session.user as { id?: string })?.id ? (
                <Link
                  href={`/profile/${(session.user as { id: string }).id}`}
                  className="text-sm text-slate-500 hover:text-slate-300"
                >
                  {session.user?.name}
                </Link>
              ) : (
                <span className="text-sm text-slate-500">{session.user?.name}</span>
              )}
              <Link
                href="/api/auth/signout"
                className="text-sm text-slate-500 hover:text-slate-300"
              >
                Sign out
              </Link>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="rounded bg-slate-700 px-3 py-1.5 text-sm text-slate-100 hover:bg-slate-600"
              >
                Sign in
              </Link>
              <Link
                href="/register"
                className="rounded bg-blue-600 px-3 py-1.5 text-sm text-white hover:bg-blue-700"
              >
                Register
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
