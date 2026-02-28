import { Header } from "@/components/layout/Header";

export default function Loading() {
  return (
    <div className="min-h-screen">
      <Header />
      <main className="mx-auto max-w-4xl px-4 py-6">
        <div className="mb-6 h-8 w-28 animate-pulse rounded bg-slate-800" />
        <div className="space-y-3">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="h-20 animate-pulse rounded-lg border border-slate-700 bg-slate-800/50"
            />
          ))}
        </div>
      </main>
    </div>
  );
}
