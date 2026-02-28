import { Header } from "@/components/layout/Header";

export default function Loading() {
  return (
    <div className="min-h-screen">
      <Header />
      <main className="mx-auto max-w-4xl px-4 py-6">
        <div className="mb-6 h-8 w-40 animate-pulse rounded bg-slate-800" />
        <div className="h-10 w-full animate-pulse rounded bg-slate-800" />
        <div className="mt-6 overflow-hidden rounded-lg border border-slate-700">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div
              key={i}
              className="h-14 border-b border-slate-700 bg-slate-800/30 last:border-0"
            />
          ))}
        </div>
      </main>
    </div>
  );
}
