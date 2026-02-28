import { Header } from "@/components/layout/Header";

export default function Loading() {
  return (
    <div className="min-h-screen">
      <Header />
      <main className="mx-auto max-w-4xl px-4 py-6">
        <div className="mb-6 h-8 w-36 animate-pulse rounded bg-slate-800" />
        <div className="mb-8 h-4 w-full max-w-md animate-pulse rounded bg-slate-800" />
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
            <div
              key={i}
              className="h-24 animate-pulse rounded-lg border border-slate-700 bg-slate-800/50"
            />
          ))}
        </div>
      </main>
    </div>
  );
}
