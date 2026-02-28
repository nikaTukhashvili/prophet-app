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
      <main className="mx-auto min-w-0 max-w-6xl px-3 py-6 sm:px-4">
        <h1 className="mb-4 text-2xl font-bold text-slate-100">Active Markets</h1>
        <Suspense fallback={<div className="h-10 animate-pulse rounded bg-slate-800" />}>
          <CategoryFilter categories={categories} />
        </Suspense>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {eventsWithPool.length === 0 ? (
            <p className="col-span-full py-12 text-center text-slate-500">
              No active markets.{" "}
              <a href="/events/propose" className="text-blue-400 hover:underline">
                Propose one
              </a>
            </p>
          ) : (
            eventsWithPool.map((event) => (
              <EventCard
                key={event.id}
                id={event.id}
                title={event.title}
                category={event.category}
                closesAt={event.closesAt}
                totalPool={event.totalPool}
                betCount={event.betCount}
                status={event.status}
              />
            ))
          )}
        </div>
      </main>
    </div>
  );
}
