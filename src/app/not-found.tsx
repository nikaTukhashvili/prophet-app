import Link from "next/link";
import { Header } from "@/components/layout/Header";

export default function NotFound() {
  return (
    <div className="min-h-screen">
      <Header />
      <main className="mx-auto flex max-w-2xl flex-col items-center justify-center px-4 py-16">
        <h1 className="text-4xl font-bold text-slate-100">404</h1>
        <p className="mt-2 text-slate-400">This page could not be found.</p>
        <Link
          href="/"
          className="mt-6 rounded bg-slate-600 px-4 py-2 text-sm font-medium text-slate-200 hover:bg-slate-500"
        >
          Back to markets
        </Link>
      </main>
    </div>
  );
}
