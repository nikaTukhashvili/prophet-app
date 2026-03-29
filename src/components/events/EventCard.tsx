import Link from "next/link";
import { formatRelativeTime } from "@/lib/utils";

type EventCardProps = {
  id: string;
  title: string;
  category: { name: string; icon?: string | null };
  closesAt: Date | string;
  totalPool: number;
  betCount: number;
  status: string;
};

function StatusBadge({ status }: { status: string }) {
  const cls =
    status === "ACTIVE"
      ? "badge-active"
      : status === "CLOSED"
        ? "badge-closed"
        : status === "RESOLVED"
          ? "badge-neutral"
          : "badge-neutral";
  return <span className={cls}>{status}</span>;
}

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
    <Link href={`/events/${id}`} className="card-hover group block p-5">
      <div className="flex items-start justify-between gap-3">
        <h3 className="font-display text-[15px] font-semibold leading-snug text-ink line-clamp-2 group-hover:text-accent transition-colors">
          {title}
        </h3>
        <StatusBadge status={status} />
      </div>

      <div className="mt-3 flex items-center gap-2 text-xs text-ink-muted">
        {category.icon && <span>{category.icon}</span>}
        <span>{category.name}</span>
        <span className="text-ink-faint">|</span>
        <span>Closes {formatRelativeTime(closesAt)}</span>
      </div>

      <div className="mt-4 flex items-center gap-4 border-t border-edge/50 pt-3">
        <div className="flex items-center gap-1.5">
          <svg className="h-3.5 w-3.5 text-ink-muted" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
          <span className="text-xs text-ink-secondary">{betCount}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <svg className="h-3.5 w-3.5 text-accent" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <span className="text-xs font-semibold text-ink">{totalPool.toLocaleString()} pts</span>
        </div>
      </div>
    </Link>
  );
}
