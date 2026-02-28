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
    ? (await prisma.user.findUnique({
        where: { id: session.user.id },
        select: { points: true },
      }))?.points ?? 0
    : 0;

  const canBet =
    session &&
    event.status === "ACTIVE" &&
    new Date(event.closesAt) > new Date();

  return (
    <div className="min-h-screen">
      <Header />
      <main className="mx-auto min-w-0 max-w-4xl px-3 py-6 sm:px-4">
        <Link href="/" className="mb-4 inline-block text-sm text-slate-500 hover:text-slate-300">
          ← Back to markets
        </Link>

        <div className="rounded-lg border border-slate-700 bg-slate-800/50 p-6">
          <div className="mb-2 flex items-center gap-2">
            <span className="text-slate-500">{event.category.icon}</span>
            <span className="text-sm text-slate-500">{event.category.name}</span>
            <span
              className={`rounded px-2 py-0.5 text-xs font-medium ${
                event.status === "ACTIVE"
                  ? "bg-emerald-900/50 text-emerald-400"
                  : "bg-slate-600 text-slate-300"
              }`}
            >
              {event.status}
            </span>
          </div>
          <h1 className="text-2xl font-bold text-slate-100">{event.title}</h1>
          {event.description && (
            <p className="mt-2 text-slate-400">{event.description}</p>
          )}
          <div className="mt-4 flex gap-4 text-sm text-slate-500">
            <span>Closes {formatDate(event.closesAt)}</span>
            <span>{event.bets.length} bets</span>
            <span className="font-medium text-slate-300">{totalPool} pts pool</span>
          </div>
          {event.resolutionCriteria && (
            <div className="mt-4 rounded bg-slate-900/50 p-3 text-sm text-slate-400">
              <strong className="text-slate-300">Resolution criteria:</strong>{" "}
              {event.resolutionCriteria}
            </div>
          )}
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <div>
            <h3 className="mb-3 font-medium text-slate-200">Market distribution</h3>
            <BetDistributionBar options={optionStats} totalPool={totalPool} />
          </div>
          {canBet ? (
            <BetInput
              eventId={event.id}
              options={event.options}
              userPoints={userPoints}
            />
          ) : !session ? (
            <div className="rounded-lg border border-slate-700 bg-slate-800/50 p-4">
              <p className="text-slate-500">
                <Link href="/login" className="text-blue-400 hover:underline">
                  Sign in
                </Link>{" "}
                to place a bet.
              </p>
            </div>
          ) : event.status !== "ACTIVE" ? (
            <div className="rounded-lg border border-slate-700 bg-slate-800/50 p-4">
              <p className="text-slate-500">Betting is closed for this event.</p>
            </div>
          ) : null}
        </div>

        <div className="mt-8">
          <CommentSection
            eventId={event.id}
            currentUserId={session?.user ? (session.user as { id?: string }).id : null}
            isAdmin={(session?.user as { role?: string })?.role === "ADMIN"}
          />
        </div>
      </main>
    </div>
  );
}
