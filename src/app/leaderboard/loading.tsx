import { Header } from "@/components/layout/Header";

export default function Loading() {
  return (
    <div className="min-h-screen">
      <Header />
      <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
        <div className="mb-8 h-8 w-40 animate-pulse rounded-lg bg-surface-3" />
        <div className="h-10 w-full animate-pulse rounded-lg bg-surface-3" />
        <div className="mt-6 overflow-hidden rounded-xl border border-edge">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div
              key={i}
              className="h-14 animate-pulse border-b border-edge/50 bg-surface-2/30 last:border-0"
              style={{ animationDelay: `${i * 80}ms` }}
            />
          ))}
        </div>
      </main>
    </div>
  );
}
