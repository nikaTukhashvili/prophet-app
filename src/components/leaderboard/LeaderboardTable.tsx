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

export function LeaderboardTable({
  rows,
  currentUserId,
}: {
  rows: LeaderboardRow[];
  currentUserId?: string | null;
}) {
  return (
    <div className="overflow-x-auto rounded-lg border border-slate-700">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-slate-700 bg-slate-800/50">
          <tr>
            <th className="px-4 py-3 text-slate-400">#</th>
            <th className="px-4 py-3 text-slate-400">Name</th>
            <th className="px-4 py-3 text-slate-400">Profit</th>
            <th className="px-4 py-3 text-slate-400">Accuracy</th>
            <th className="px-4 py-3 text-slate-400">Bets</th>
            <th className="px-4 py-3 text-slate-400">Rating</th>
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr>
              <td colSpan={6} className="px-4 py-8 text-center text-slate-500">
                No data for this period.
              </td>
            </tr>
          ) : (
            rows.map((r) => (
              <tr
                key={r.userId}
                className={`border-b border-slate-700/50 ${
                  currentUserId === r.userId ? "bg-slate-800/80" : ""
                }`}
              >
                <td className="px-4 py-3 font-medium text-slate-400">{r.rank}</td>
                <td className="px-4 py-3">
                  <Link
                    href={`/profile/${r.userId}`}
                    className="font-medium text-slate-100 hover:underline"
                  >
                    {r.avatarUrl ? (
                      <span className="flex items-center gap-2">
                        <img
                          src={r.avatarUrl}
                          alt=""
                          className="h-6 w-6 rounded-full"
                        />
                        {r.displayName}
                      </span>
                    ) : (
                      <span className="flex items-center gap-2">
                        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-slate-600 text-xs text-slate-300">
                          {r.displayName.slice(0, 2).toUpperCase()}
                        </span>
                        {r.displayName}
                      </span>
                    )}
                  </Link>
                </td>
                <td
                  className={`px-4 py-3 font-medium ${
                    r.profit >= 0 ? "text-emerald-400" : "text-red-400"
                  }`}
                >
                  {r.profit >= 0 ? "+" : ""}
                  {r.profit} pts
                </td>
                <td className="px-4 py-3 text-slate-300">{r.accuracy}%</td>
                <td className="px-4 py-3 text-slate-400">{r.totalBets}</td>
                <td className="px-4 py-3 text-slate-400">{r.rating.toFixed(2)}</td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
