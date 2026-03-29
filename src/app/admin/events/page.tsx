import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/utils";
import { AdminEventActions } from "./AdminEventActions";

export default async function AdminEventsPage() {
  const [proposed, active, closed] = await Promise.all([
    prisma.event.findMany({
      where: { status: "PROPOSED" },
      include: {
        category: true,
        createdBy: { select: { displayName: true } },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.event.findMany({
      where: { status: "ACTIVE" },
      include: {
        category: true,
        options: true,
        bets: { select: { amount: true } },
      },
      orderBy: { closesAt: "asc" },
    }),
    prisma.event.findMany({
      where: { status: "CLOSED" },
      include: {
        category: true,
        options: true,
        bets: { select: { amount: true } },
      },
      orderBy: { closesAt: "desc" },
      take: 20,
    }),
  ]);

  return (
    <div>
      <h1 className="page-title mb-8">Events</h1>

      <section className="mb-10">
        <h2 className="section-title mb-4">
          Proposed
          {proposed.length > 0 && (
            <span className="ml-2 badge-pending">{proposed.length}</span>
          )}
        </h2>
        {proposed.length === 0 ? (
          <p className="text-ink-muted">No proposed events.</p>
        ) : (
          <div className="space-y-3">
            {proposed.map((e) => (
              <div key={e.id} className="card p-5">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <Link
                      href={`/events/${e.id}`}
                      className="font-display font-semibold text-ink hover:text-accent transition-colors"
                    >
                      {e.title}
                    </Link>
                    <p className="mt-1 text-sm text-ink-muted">
                      by {e.createdBy.displayName} · {e.category.name}
                    </p>
                    <p className="mt-0.5 text-xs text-ink-faint">
                      {formatDate(e.createdAt)}
                    </p>
                  </div>
                  <AdminEventActions eventId={e.id} status="PROPOSED" />
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="mb-10">
        <h2 className="section-title mb-4">Active</h2>
        {active.length === 0 ? (
          <p className="text-ink-muted">No active events.</p>
        ) : (
          <div className="space-y-3">
            {active.map((e) => {
              const totalPool = e.bets.reduce((s, b) => s + b.amount, 0);
              return (
                <div key={e.id} className="card p-5">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <Link
                        href={`/events/${e.id}`}
                        className="font-display font-semibold text-ink hover:text-accent transition-colors"
                      >
                        {e.title}
                      </Link>
                      <p className="mt-1 text-sm text-ink-muted">
                        {e.category.name} · {e.bets.length} bets · {totalPool}{" "}
                        pts
                      </p>
                      <p className="mt-0.5 text-xs text-ink-faint">
                        Closes {formatDate(e.closesAt)}
                      </p>
                    </div>
                    <AdminEventActions
                      eventId={e.id}
                      status="ACTIVE"
                      options={e.options}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <section>
        <h2 className="section-title mb-4">Closed (awaiting resolution)</h2>
        {closed.length === 0 ? (
          <p className="text-ink-muted">No closed events.</p>
        ) : (
          <div className="space-y-3">
            {closed.map((e) => {
              const totalPool = e.bets.reduce((s, b) => s + b.amount, 0);
              return (
                <div key={e.id} className="card p-5">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <Link
                        href={`/events/${e.id}`}
                        className="font-display font-semibold text-ink hover:text-accent transition-colors"
                      >
                        {e.title}
                      </Link>
                      <p className="mt-1 text-sm text-ink-muted">
                        {e.category.name} · {e.bets.length} bets · {totalPool}{" "}
                        pts
                      </p>
                    </div>
                    <AdminEventActions
                      eventId={e.id}
                      status="CLOSED"
                      options={e.options}
                    />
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
