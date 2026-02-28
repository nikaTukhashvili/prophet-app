import { Header } from "@/components/layout/Header";

export default function Loading() {
  return (
    <div className="min-h-screen">
      <Header />
      <main className="mx-auto max-w-4xl px-4 py-6">
        <div className="flex gap-4 rounded-lg border border-slate-700 bg-slate-800/50 p-6">
          <div className="h-16 w-16 animate-pulse rounded-full bg-slate-700" />
          <div className="flex-1">
            <div className="mb-2 h-6 w-32 animate-pulse rounded bg-slate-700" />
            <div className="h-4 w-48 animate-pulse rounded bg-slate-800" />
          </div>
        </div>
        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-20 animate-pulse rounded bg-slate-800/50" />
          ))}
        </div>
      </main>
    </div>
  );
}
