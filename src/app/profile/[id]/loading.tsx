import { Header } from "@/components/layout/Header";

export default function Loading() {
  return (
    <div className="min-h-screen">
      <Header />
      <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
        <div className="flex gap-5 rounded-xl border border-edge bg-surface-2/80 p-6 sm:p-8">
          <div className="h-16 w-16 animate-pulse rounded-2xl bg-surface-4 sm:h-20 sm:w-20" />
          <div className="flex-1">
            <div className="mb-2 h-7 w-40 animate-pulse rounded bg-surface-4" />
            <div className="h-4 w-56 animate-pulse rounded bg-surface-3" />
          </div>
        </div>
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="h-20 animate-pulse rounded-xl border border-edge bg-surface-1/60"
              style={{ animationDelay: `${i * 80}ms` }}
            />
          ))}
        </div>
      </main>
    </div>
  );
}
