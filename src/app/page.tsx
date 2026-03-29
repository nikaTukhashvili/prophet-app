import { Suspense } from "react";
import { Header } from "@/components/layout/Header";
import { CategoryFilter } from "@/components/events/CategoryFilter";
import { EventCard } from "@/components/events/EventCard";
import { prisma } from "@/lib/prisma";

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ categoryId?: string }>;
}) {
  const { categoryId } = await searchParams;

  const [events, categories] = await Promise.all([
    prisma.event.findMany({
      where: {
        status: "ACTIVE",
        ...(categoryId && { categoryId }),
      },
      include: {
        category: true,
        options: { orderBy: { sortOrder: "asc" } },
        bets: { select: { amount: true } },
      },
      orderBy: { closesAt: "asc" },
    }),
    prisma.category.findMany({ orderBy: { name: "asc" } }),
  ]);

  const eventsWithPool = events.map((e) => {
    const totalPool = e.bets.reduce((sum, b) => sum + b.amount, 0);
    const { bets, ...rest } = e;
    return { ...rest, totalPool, betCount: bets.length };
  });

  return (
    <div className="min-h-screen">
      <Header />
      <main className="mx-auto min-w-0 max-w-6xl px-4 py-8 sm:px-6">
        <div className="mb-8">
          <h1 className="page-title">Active Markets</h1>
          <p className="mt-1.5 text-sm text-ink-secondary">
            Browse open predictions and place your bets
          </p>
        </div>

        <Suspense
          fallback={
            <div className="h-10 animate-pulse rounded-lg bg-surface-3" />
          }
        >
          <CategoryFilter categories={categories} />
        </Suspense>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {eventsWithPool.length === 0 ? (
            <div className="col-span-full flex flex-col items-center py-20 text-center">
              <div className="mb-4 rounded-2xl bg-surface-3 p-4">
                <svg className="h-8 w-8 text-ink-muted" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
                </svg>
              </div>
              <p className="text-ink-secondary">No active markets yet</p>
              <a
                href="/events/propose"
                className="btn-primary mt-4"
              >
                Propose one
              </a>
            </div>
          ) : (
            eventsWithPool.map((event, i) => (
              <div
                key={event.id}
                className="animate-slide-up"
                style={{ animationDelay: `${i * 50}ms`, animationFillMode: "both" }}
              >
                <EventCard
                  id={event.id}
                  title={event.title}
                  category={event.category}
                  closesAt={event.closesAt}
                  totalPool={event.totalPool}
                  betCount={event.betCount}
                  status={event.status}
                />
              </div>
            ))
          )}
        </div>
      </main>
    </div>
  );
}
