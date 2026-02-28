import { Header } from "@/components/layout/Header";

export default function Loading() {
  return (
    <div className="min-h-screen">
      <Header />
      <main className="mx-auto max-w-2xl px-4 py-6">
        <div className="mb-6 h-8 w-40 animate-pulse rounded bg-slate-800" />
        <div className="space-y-2">
          {[1, 2, 3].map((i) => (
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
