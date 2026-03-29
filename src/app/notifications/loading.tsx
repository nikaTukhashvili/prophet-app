import { Header } from "@/components/layout/Header";

export default function Loading() {
  return (
    <div className="min-h-screen">
      <Header />
      <main className="mx-auto max-w-2xl px-4 py-8 sm:px-6">
        <div className="mb-8 h-8 w-40 animate-pulse rounded-lg bg-surface-3" />
        <div className="space-y-2">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-20 animate-pulse rounded-xl border border-edge bg-surface-2/80"
              style={{ animationDelay: `${i * 80}ms` }}
            />
          ))}
        </div>
      </main>
    </div>
  );
}
