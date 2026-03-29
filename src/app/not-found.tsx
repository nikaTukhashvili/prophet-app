import Link from "next/link";
import { Header } from "@/components/layout/Header";

export default function NotFound() {
  return (
    <div className="min-h-screen">
      <Header />
      <main className="mx-auto flex max-w-2xl flex-col items-center justify-center px-4 py-20">
        <span className="font-display text-7xl font-bold text-surface-4">
          404
        </span>
        <p className="mt-3 text-ink-secondary">This page could not be found.</p>
        <Link href="/" className="btn-primary mt-6">
          Back to markets
        </Link>
      </main>
    </div>
  );
}
