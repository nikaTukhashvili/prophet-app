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
      <div className="flex gap-2">
        {periodTabs.map((tab) => {
          const params = new URLSearchParams(searchParams);
          params.set("period", tab.value);
          if (categoryId) params.set("categoryId", categoryId);
          return (
            <Link
              key={tab.value}
              href={`${base}?${params.toString()}`}
              className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
                period === tab.value
                  ? "bg-blue-600 text-white"
                  : "bg-slate-800 text-slate-400 hover:bg-slate-700 hover:text-slate-200"
              }`}
            >
              {tab.label}
            </Link>
          );
        })}
      </div>
      <div className="flex flex-wrap gap-2">
        <span className="text-sm text-slate-500">Category:</span>
        <Link
          href={`${base}?period=${period}`}
          className={`rounded-full px-3 py-1 text-sm ${
            !categoryId
              ? "bg-slate-600 text-slate-100"
              : "bg-slate-800 text-slate-400 hover:bg-slate-700"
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
              className={`rounded-full px-3 py-1 text-sm ${
                categoryId === c.id
                  ? "bg-slate-600 text-slate-100"
                  : "bg-slate-800 text-slate-400 hover:bg-slate-700"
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
