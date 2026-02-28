import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/utils";
import { Header } from "@/components/layout/Header";
import Link from "next/link";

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
      <main className="mx-auto max-w-4xl px-4 py-6">
        <h1 className="mb-6 text-2xl font-bold text-slate-100">My Bets</h1>

        {bets.length === 0 ? (
          <p className="text-slate-500">
            No bets yet.{" "}
            <Link href="/" className="text-blue-400 hover:underline">
              Browse markets
            </Link>
          </p>
        ) : (
          <div className="space-y-4">
            {bets.map((bet) => (
              <Link
                key={bet.id}
                href={`/events/${bet.eventId}`}
                className="block rounded-lg border border-slate-700 bg-slate-800/50 p-4 transition hover:border-slate-600"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-medium text-slate-100">{bet.event.title}</h3>
                    <p className="mt-1 text-sm text-slate-500">
                      {bet.option.label} • {bet.amount} pts
                    </p>
                    <p className="text-xs text-slate-600">{formatDate(bet.createdAt)}</p>
                  </div>
                  <span
                    className={`rounded px-2 py-0.5 text-xs font-medium ${
                      bet.result === "PENDING"
                        ? "bg-amber-900/50 text-amber-400"
                        : bet.result === "WON"
                          ? "bg-emerald-900/50 text-emerald-400"
                          : bet.result === "LOST"
                            ? "bg-red-900/50 text-red-400"
                            : "bg-slate-600 text-slate-400"
                    }`}
                  >
                    {bet.result}
                    {bet.result === "WON" && bet.payout > 0 && ` +${bet.payout}`}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
