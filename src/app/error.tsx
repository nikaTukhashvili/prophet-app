"use client";

import { useEffect } from "react";
import Link from "next/link";
import { Header } from "@/components/layout/Header";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="min-h-screen">
      <Header />
      <main className="mx-auto flex max-w-2xl flex-col items-center justify-center px-4 py-16">
        <h1 className="text-xl font-bold text-slate-100">Something went wrong</h1>
        <p className="mt-2 text-center text-slate-400">
          We couldn’t complete your request. Please try again.
        </p>
        <div className="mt-6 flex gap-3">
          <button
            type="button"
            onClick={reset}
            className="rounded bg-slate-600 px-4 py-2 text-sm font-medium text-slate-200 hover:bg-slate-500"
          >
            Try again
          </button>
          <Link
            href="/"
            className="rounded border border-slate-600 px-4 py-2 text-sm font-medium text-slate-300 hover:bg-slate-800"
          >
            Back to markets
          </Link>
        </div>
      </main>
    </div>
  );
}
