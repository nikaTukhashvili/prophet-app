"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";

type Category = { id: string; name: string; slug: string };

export function LeaderboardTabs({
  period,
  categoryId,
  categories,
}: {
  period: string;
  categoryId?: string;
  categories: Category[];
}) {
  const searchParams = useSearchParams();
  const base = "/leaderboard";

  const periodTabs = [
    { value: "all", label: "All-Time" },
    { value: "monthly", label: "Monthly" },
    { value: "weekly", label: "Weekly" },
  ];

  return (
    <div className="space-y-4">
      <div className="flex gap-1.5">
        {periodTabs.map((tab) => {
          const params = new URLSearchParams(searchParams);
          params.set("period", tab.value);
          if (categoryId) params.set("categoryId", categoryId);
          return (
            <Link
              key={tab.value}
              href={`${base}?${params.toString()}`}
              className={`rounded-lg px-4 py-2 font-display text-sm font-medium transition-all ${
                period === tab.value
                  ? "bg-accent/15 text-accent"
                  : "bg-surface-3 text-ink-secondary hover:bg-surface-4 hover:text-ink"
              }`}
            >
              {tab.label}
            </Link>
          );
        })}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-display text-xs font-semibold uppercase tracking-wider text-ink-muted">
          Category:
        </span>
        <Link
          href={`${base}?period=${period}`}
          className={`rounded-md px-3 py-1 text-sm transition-all ${
            !categoryId
              ? "bg-surface-4 font-medium text-ink"
              : "text-ink-muted hover:bg-surface-3 hover:text-ink-secondary"
          }`}
        >
          All
        </Link>
        {categories.map((c) => {
          const params = new URLSearchParams(searchParams);
          params.set("categoryId", c.id);
          return (
            <Link
              key={c.id}
              href={`${base}?${params.toString()}`}
              className={`rounded-md px-3 py-1 text-sm transition-all ${
                categoryId === c.id
                  ? "bg-surface-4 font-medium text-ink"
                  : "text-ink-muted hover:bg-surface-3 hover:text-ink-secondary"
              }`}
            >
              {c.name}
            </Link>
          );
        })}
      </div>
    </div>
  );
}
