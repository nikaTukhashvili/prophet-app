import Link from "next/link";
import { formatDate, formatRelativeTime } from "@/lib/utils";

type EventCardProps = {
  id: string;
  title: string;
  category: { name: string; icon?: string | null };
  closesAt: Date | string;
  totalPool: number;
  betCount: number;
  status: string;
};

export function EventCard({
  id,
  title,
  category,
  closesAt,
  totalPool,
  betCount,
  status,
}: EventCardProps) {
  return (
    <Link
      href={`/events/${id}`}
      className="block rounded-lg border border-slate-700 bg-slate-800/50 p-4 transition hover:border-slate-600 hover:bg-slate-800"
    >
      <div className="flex items-start justify-between gap-2">
        <h3 className="font-medium text-slate-100 line-clamp-2">{title}</h3>
        <span
          className={`shrink-0 rounded px-2 py-0.5 text-xs font-medium ${
            status === "ACTIVE"
              ? "bg-emerald-900/50 text-emerald-400"
              : status === "CLOSED"
                ? "bg-amber-900/50 text-amber-400"
                : status === "RESOLVED"
                  ? "bg-slate-600 text-slate-300"
                  : "bg-slate-700 text-slate-400"
          }`}
        >
          {status}
        </span>
      </div>
      <div className="mt-3 flex items-center gap-3 text-sm text-slate-500">
        <span>
          {category.icon && <span className="mr-1">{category.icon}</span>}
          {category.name}
        </span>
        <span>•</span>
        <span>Closes {formatRelativeTime(closesAt)}</span>
      </div>
      <div className="mt-2 flex gap-4 text-sm">
        <span className="text-slate-400">{betCount} bets</span>
        <span className="font-medium text-slate-300">{totalPool} pts</span>
      </div>
    </Link>
  );
}
