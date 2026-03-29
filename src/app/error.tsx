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
      <main className="mx-auto flex max-w-2xl flex-col items-center justify-center px-4 py-20">
        <div className="mb-4 rounded-2xl bg-danger/10 p-4">
          <svg className="h-8 w-8 text-danger" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
          </svg>
        </div>
        <h1 className="font-display text-xl font-bold text-ink">
          Something went wrong
        </h1>
        <p className="mt-2 text-center text-sm text-ink-secondary">
          We couldn&apos;t complete your request. Please try again.
        </p>
        <div className="mt-6 flex gap-3">
          <button type="button" onClick={reset} className="btn-primary">
            Try again
          </button>
          <Link href="/" className="btn-secondary">
            Back to markets
          </Link>
        </div>
      </main>
    </div>
  );
}
