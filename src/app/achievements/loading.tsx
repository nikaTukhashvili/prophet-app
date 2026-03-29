import { Header } from "@/components/layout/Header";

export default function Loading() {
  return (
    <div className="min-h-screen">
      <Header />
      <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
        <div className="mb-3 h-8 w-36 animate-pulse rounded-lg bg-surface-3" />
        <div className="mb-8 h-4 w-full max-w-md animate-pulse rounded bg-surface-3" />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
            <div
              key={i}
              className="h-28 animate-pulse rounded-xl border border-edge bg-surface-2/80"
              style={{ animationDelay: `${i * 50}ms` }}
            />
          ))}
        </div>
      </main>
    </div>
  );
}
