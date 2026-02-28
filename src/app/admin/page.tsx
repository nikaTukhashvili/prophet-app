import Link from "next/link";
import { prisma } from "@/lib/prisma";

export default async function AdminDashboardPage() {
  const [userCount, activeEvents, totalBets, pointsResult] = await Promise.all([
    prisma.user.count(),
    prisma.event.count({ where: { status: "ACTIVE" } }),
    prisma.bet.count(),
    prisma.user.aggregate({ _sum: { points: true } }),
  ]);

  const stats = [
    { label: "Total Users", value: userCount, href: "/admin/users" },
    { label: "Active Events", value: activeEvents, href: "/admin/events" },
    { label: "Total Bets", value: totalBets },
    { label: "Points in Circulation", value: (pointsResult._sum.points ?? 0).toLocaleString() },
  ];

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold text-slate-100">Admin Dashboard</h1>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s) => (
          <div
            key={s.label}
            className="rounded-lg border border-slate-700 bg-slate-800/50 p-4"
          >
            <p className="text-sm text-slate-500">{s.label}</p>
            <p className="mt-1 text-2xl font-bold text-slate-100">{s.value}</p>
            {s.href && (
              <Link href={s.href} className="mt-2 inline-block text-sm text-blue-400 hover:underline">
                View →
              </Link>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
