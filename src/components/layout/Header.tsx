"use client";

import Link from "next/link";
import { useSession } from "next-auth/react";
import { usePathname } from "next/navigation";
import { NotificationBell } from "@/components/notifications/NotificationBell";
import { cn } from "@/lib/utils";

export function Header() {
  const { data: session, status } = useSession();
  const pathname = usePathname();

  function isActive(href: string) {
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href);
  }

  return (
    <header className="sticky top-0 z-50 border-b border-edge bg-surface-0/90 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
        <Link
          href="/"
          className="group flex shrink-0 items-center gap-1 font-display text-lg font-bold tracking-tight"
        >
          <span className="text-ink-muted transition-colors group-hover:text-ink-secondary">
            [
          </span>
          <span className="text-accent">pro</span>
          <span className="text-ink-muted transition-colors group-hover:text-ink-secondary">
            ]
          </span>
          <span className="text-ink">phet</span>
        </Link>

        <nav className="flex min-w-0 flex-1 items-center justify-end gap-1 overflow-x-auto overflow-y-visible py-1 md:overflow-visible">
          <Link
            href="/"
            className={cn(
              "btn-ghost whitespace-nowrap",
              isActive("/") && "bg-surface-3 text-ink"
            )}
          >
            Markets
          </Link>
          <Link
            href="/leaderboard"
            className={cn(
              "btn-ghost whitespace-nowrap",
              isActive("/leaderboard") && "bg-surface-3 text-ink"
            )}
          >
            Leaderboard
          </Link>
          <Link
            href="/achievements"
            className={cn(
              "btn-ghost whitespace-nowrap",
              isActive("/achievements") && "bg-surface-3 text-ink"
            )}
          >
            Achievements
          </Link>

          {status === "loading" ? (
            <div className="ml-2 h-8 w-20 animate-pulse rounded-lg bg-surface-3" />
          ) : session ? (
            <>
              <div className="mx-1 hidden h-5 w-px bg-edge sm:block" />

              <Link
                href="/events/propose"
                className={cn(
                  "btn-ghost whitespace-nowrap",
                  isActive("/events/propose") && "bg-surface-3 text-ink"
                )}
              >
                Propose
              </Link>
              <Link
                href="/my-bets"
                className={cn(
                  "btn-ghost whitespace-nowrap",
                  isActive("/my-bets") && "bg-surface-3 text-ink"
                )}
              >
                My Bets
              </Link>

              <div className="shrink-0">
                <NotificationBell />
              </div>

              {(session.user as { role?: string }).role === "ADMIN" && (
                <Link
                  href="/admin"
                  className={cn(
                    "btn-ghost whitespace-nowrap text-gold",
                    isActive("/admin") && "bg-gold/10"
                  )}
                >
                  Admin
                </Link>
              )}

              <div className="mx-1 hidden h-5 w-px bg-edge sm:block" />

              {(session.user as { id?: string })?.id ? (
                <Link
                  href={`/profile/${(session.user as { id: string }).id}`}
                  className="btn-ghost whitespace-nowrap font-medium"
                >
                  {session.user?.name}
                </Link>
              ) : (
                <span className="px-2 text-sm text-ink-muted">
                  {session.user?.name}
                </span>
              )}
              <Link
                href="/api/auth/signout"
                className="btn-ghost whitespace-nowrap text-ink-muted hover:text-danger"
              >
                Sign out
              </Link>
            </>
          ) : (
            <>
              <div className="mx-1 h-5 w-px bg-edge" />
              <Link href="/login" className="btn-ghost">
                Sign in
              </Link>
              <Link href="/register" className="btn-primary ml-1">
                Register
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
