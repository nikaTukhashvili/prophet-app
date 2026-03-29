import { notFound } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/utils";
import { BetDistributionBar } from "@/components/betting/BetDistributionBar";
import { BetInput } from "@/components/betting/BetInput";
import { CommentSection } from "@/components/comments/CommentSection";
import { Header } from "@/components/layout/Header";
import Link from "next/link";

export default async function EventDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await getServerSession(authOptions);

  const event = await prisma.event.findUnique({
    where: { id },
    include: {
      category: true,
      options: { orderBy: { sortOrder: "asc" } },
      bets: { include: { option: true } },
    },
  });

  if (!event) notFound();

  const totalPool = event.bets.reduce((sum, b) => sum + b.amount, 0);
  const optionStats = event.options.map((opt) => {
    const totalOnOption = event.bets
      .filter((b) => b.optionId === opt.id)
      .reduce((sum, b) => sum + b.amount, 0);
    const pct = totalPool > 0 ? (totalOnOption / totalPool) * 100 : 0;
    return {
      ...opt,
      totalAmount: totalOnOption,
      percentage: Math.round(pct * 10) / 10,
    };
  });

  const userPoints = session?.user?.id
    ? (
        await prisma.user.findUnique({
          where: { id: session.user.id },
          select: { points: true },
        })
      )?.points ?? 0
    : 0;

  const canBet =
    session &&
    event.status === "ACTIVE" &&
    new Date(event.closesAt) > new Date();

  const statusBadge =
    event.status === "ACTIVE"
      ? "badge-active"
      : event.status === "CLOSED"
        ? "badge-closed"
        : "badge-neutral";

  return (
    <div className="min-h-screen">
      <Header />
      <main className="mx-auto min-w-0 max-w-4xl px-4 py-8 sm:px-6">
        <Link
          href="/"
          className="mb-6 inline-flex items-center gap-1.5 text-sm text-ink-muted transition-colors hover:text-ink-secondary"
        >
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
          Back to markets
        </Link>

        <div className="card animate-fade-in p-6 sm:p-8">
          <div className="mb-3 flex flex-wrap items-center gap-2.5">
            {event.category.icon && (
              <span className="text-lg">{event.category.icon}</span>
            )}
            <span className="text-sm text-ink-secondary">
              {event.category.name}
            </span>
            <span className={statusBadge}>{event.status}</span>
          </div>

          <h1 className="font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            {event.title}
          </h1>

          {event.description && (
            <p className="mt-3 text-ink-secondary leading-relaxed">{event.description}</p>
          )}

          <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-sm text-ink-muted">
            <span className="flex items-center gap-1.5">
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Closes {formatDate(event.closesAt)}
            </span>
            <span>{event.bets.length} bets</span>
            <span className="font-semibold text-ink">
              {totalPool.toLocaleString()} pts pool
            </span>
          </div>

          {event.resolutionCriteria && (
            <div className="mt-5 rounded-lg border border-edge bg-surface-1/60 p-4 text-sm text-ink-secondary">
              <span className="font-display text-xs font-semibold uppercase tracking-wider text-ink-muted">
                Resolution criteria
              </span>
              <p className="mt-1.5">{event.resolutionCriteria}</p>
            </div>
          )}
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <div className="card p-5">
            <h3 className="mb-4 font-display text-sm font-semibold uppercase tracking-wider text-ink-muted">
              Market distribution
            </h3>
            <BetDistributionBar options={optionStats} totalPool={totalPool} />
          </div>

          {canBet ? (
            <BetInput
              eventId={event.id}
              options={event.options}
              userPoints={userPoints}
            />
          ) : !session ? (
            <div className="card flex items-center justify-center p-6">
              <p className="text-ink-muted">
                <Link
                  href="/login"
                  className="font-medium text-accent hover:text-accent/80"
                >
                  Sign in
                </Link>{" "}
                to place a bet.
              </p>
            </div>
          ) : event.status !== "ACTIVE" ? (
            <div className="card flex items-center justify-center p-6">
              <p className="text-ink-muted">
                Betting is closed for this event.
              </p>
            </div>
          ) : null}
        </div>

        <div className="mt-8">
          <CommentSection
            eventId={event.id}
            currentUserId={
              session?.user ? (session.user as { id?: string }).id : null
            }
            isAdmin={
              (session?.user as { role?: string })?.role === "ADMIN"
            }
          />
        </div>
      </main>
    </div>
  );
}
