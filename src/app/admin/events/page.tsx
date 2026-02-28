import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/utils";
import { AdminEventActions } from "./AdminEventActions";

export default async function AdminEventsPage() {
  const [proposed, active, closed] = await Promise.all([
    prisma.event.findMany({
      where: { status: "PROPOSED" },
      include: { category: true, createdBy: { select: { displayName: true } } },
      orderBy: { createdAt: "desc" },
    }),
    prisma.event.findMany({
      where: { status: "ACTIVE" },
      include: { category: true, options: true, bets: { select: { amount: true } } },
      orderBy: { closesAt: "asc" },
    }),
    prisma.event.findMany({
      where: { status: "CLOSED" },
      include: { category: true, options: true, bets: { select: { amount: true } } },
      orderBy: { closesAt: "desc" },
      take: 20,
    }),
  ]);

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold text-slate-100">Admin Events</h1>

      <section className="mb-8">
        <h2 className="mb-4 text-lg font-medium text-slate-300">Proposed (approval queue)</h2>
        {proposed.length === 0 ? (
          <p className="text-slate-500">No proposed events.</p>
        ) : (
          <div className="space-y-4">
            {proposed.map((e) => (
              <div
                key={e.id}
                className="rounded-lg border border-slate-700 bg-slate-800/50 p-4"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <Link href={`/events/${e.id}`} className="font-medium text-slate-100 hover:underline">
                      {e.title}
                    </Link>
                    <p className="mt-1 text-sm text-slate-500">
                      by {e.createdBy.displayName} • {e.category.name}
                    </p>
                    <p className="text-xs text-slate-600">{formatDate(e.createdAt)}</p>
                  </div>
                  <AdminEventActions eventId={e.id} status="PROPOSED" />
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="mb-8">
        <h2 className="mb-4 text-lg font-medium text-slate-300">Active</h2>
        {active.length === 0 ? (
          <p className="text-slate-500">No active events.</p>
        ) : (
          <div className="space-y-4">
            {active.map((e) => {
              const totalPool = e.bets.reduce((s, b) => s + b.amount, 0);
              return (
                <div
                  key={e.id}
                  className="rounded-lg border border-slate-700 bg-slate-800/50 p-4"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <Link href={`/events/${e.id}`} className="font-medium text-slate-100 hover:underline">
                        {e.title}
                      </Link>
                      <p className="mt-1 text-sm text-slate-500">
                        {e.category.name} • {e.bets.length} bets • {totalPool} pts
                      </p>
                      <p className="text-xs text-slate-600">Closes {formatDate(e.closesAt)}</p>
                    </div>
                    <AdminEventActions eventId={e.id} status="ACTIVE" options={e.options} />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <section>
        <h2 className="mb-4 text-lg font-medium text-slate-300">Closed (awaiting resolution)</h2>
        {closed.length === 0 ? (
          <p className="text-slate-500">No closed events.</p>
        ) : (
          <div className="space-y-4">
            {closed.map((e) => {
              const totalPool = e.bets.reduce((s, b) => s + b.amount, 0);
              return (
                <div
                  key={e.id}
                  className="rounded-lg border border-slate-700 bg-slate-800/50 p-4"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <Link href={`/events/${e.id}`} className="font-medium text-slate-100 hover:underline">
                        {e.title}
                      </Link>
                      <p className="mt-1 text-sm text-slate-500">
                        {e.category.name} • {e.bets.length} bets • {totalPool} pts
                      </p>
                    </div>
                    <AdminEventActions eventId={e.id} status="CLOSED" options={e.options} />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
