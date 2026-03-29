import Link from "next/link";

export type LeaderboardRow = {
  rank: number;
  userId: string;
  displayName: string;
  avatarUrl: string | null;
  profit: number;
  accuracy: number;
  totalBets: number;
  rating: number;
};

function RankBadge({ rank }: { rank: number }) {
  if (rank === 1)
    return (
      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gold/20 font-display text-sm font-bold text-gold">
        1
      </span>
    );
  if (rank === 2)
    return (
      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-surface-4 font-display text-sm font-bold text-ink-secondary">
        2
      </span>
    );
  if (rank === 3)
    return (
      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-amber-900/20 font-display text-sm font-bold text-amber-600">
        3
      </span>
    );
  return (
    <span className="flex h-7 w-7 items-center justify-center font-display text-sm text-ink-muted">
      {rank}
    </span>
  );
}

export function LeaderboardTable({
  rows,
  currentUserId,
}: {
  rows: LeaderboardRow[];
  currentUserId?: string | null;
}) {
  return (
    <div className="overflow-x-auto rounded-xl border border-edge">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-edge bg-surface-2">
          <tr>
            <th className="table-header w-14">#</th>
            <th className="table-header">Name</th>
            <th className="table-header">Profit</th>
            <th className="table-header">Accuracy</th>
            <th className="table-header">Bets</th>
            <th className="table-header">Rating</th>
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr>
              <td
                colSpan={6}
                className="px-4 py-12 text-center text-ink-muted"
              >
                No data for this period.
              </td>
            </tr>
          ) : (
            rows.map((r) => (
              <tr
                key={r.userId}
                className={`border-b border-edge/50 transition-colors hover:bg-surface-2/50 ${
                  currentUserId === r.userId
                    ? "bg-accent/5"
                    : ""
                }`}
              >
                <td className="px-4 py-3.5">
                  <RankBadge rank={r.rank} />
                </td>
                <td className="px-4 py-3.5">
                  <Link
                    href={`/profile/${r.userId}`}
                    className="flex items-center gap-2.5 font-medium text-ink hover:text-accent transition-colors"
                  >
                    {r.avatarUrl ? (
                      <img
                        src={r.avatarUrl}
                        alt=""
                        className="h-7 w-7 rounded-full"
                      />
                    ) : (
                      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-surface-4 font-display text-xs font-semibold text-ink-secondary">
                        {r.displayName.slice(0, 2).toUpperCase()}
                      </span>
                    )}
                    {r.displayName}
                  </Link>
                </td>
                <td className="px-4 py-3.5">
                  <span
                    className={`font-display font-semibold ${
                      r.profit >= 0 ? "text-accent" : "text-danger"
                    }`}
                  >
                    {r.profit >= 0 ? "+" : ""}
                    {r.profit} pts
                  </span>
                </td>
                <td className="px-4 py-3.5 text-ink-secondary">
                  {r.accuracy}%
                </td>
                <td className="px-4 py-3.5 text-ink-muted">{r.totalBets}</td>
                <td className="px-4 py-3.5 text-ink-muted">
                  {r.rating.toFixed(2)}
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
