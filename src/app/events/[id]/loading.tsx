import { Header } from "@/components/layout/Header";

export default function Loading() {
  return (
    <div className="min-h-screen">
      <Header />
      <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
        <div className="mb-6 h-4 w-24 animate-pulse rounded bg-surface-3" />
        <div className="animate-pulse rounded-xl border border-edge bg-surface-2/80 p-6 sm:p-8">
          <div className="h-4 w-24 rounded bg-surface-4" />
          <div className="mt-4 h-8 w-3/4 rounded bg-surface-4" />
          <div className="mt-3 h-4 w-full rounded bg-surface-4" />
          <div className="mt-5 flex gap-4">
            <div className="h-4 w-20 rounded bg-surface-4" />
            <div className="h-4 w-16 rounded bg-surface-4" />
          </div>
        </div>
        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <div className="h-32 animate-pulse rounded-xl border border-edge bg-surface-2/80" />
          <div className="h-32 animate-pulse rounded-xl border border-edge bg-surface-2/80" />
        </div>
      </main>
    </div>
  );
}
