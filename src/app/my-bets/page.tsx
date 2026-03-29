import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/utils";
import { Header } from "@/components/layout/Header";
import Link from "next/link";

function BetResultBadge({ result, payout }: { result: string; payout: number }) {
  const cls =
    result === "PENDING"
      ? "badge-pending"
      : result === "WON"
        ? "badge-won"
        : result === "LOST"
          ? "badge-lost"
          : "badge-neutral";
  return (
    <span className={cls}>
      {result}
      {result === "WON" && payout > 0 && ` +${payout}`}
    </span>
  );
}

export default async function MyBetsPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) redirect("/login");

  const bets = await prisma.bet.findMany({
    where: { userId: session.user.id },
    include: {
      event: { include: { category: true } },
      option: true,
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="min-h-screen">
      <Header />
      <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
        <h1 className="page-title mb-2">My Bets</h1>
        <p className="mb-8 text-sm text-ink-secondary">
          Track your predictions and results
        </p>

        {bets.length === 0 ? (
          <div className="card flex flex-col items-center py-16 text-center">
            <p className="text-ink-muted">No bets yet</p>
            <Link href="/" className="btn-primary mt-4">
              Browse markets
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {bets.map((bet, i) => (
              <Link
                key={bet.id}
                href={`/events/${bet.eventId}`}
                className="card-hover block animate-slide-up p-4 sm:p-5"
                style={{
                  animationDelay: `${i * 30}ms`,
                  animationFillMode: "both",
                }}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="font-display text-[15px] font-semibold text-ink">
                      {bet.event.title}
                    </h3>
                    <p className="mt-1.5 text-sm text-ink-muted">
                      <span className="text-ink-secondary">{bet.option.label}</span>
                      <span className="mx-1.5 text-ink-faint">·</span>
                      <span className="font-medium">{bet.amount} pts</span>
                    </p>
                    <p className="mt-1 text-xs text-ink-faint">
                      {formatDate(bet.createdAt)}
                    </p>
                  </div>
                  <BetResultBadge result={bet.result} payout={bet.payout} />
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
