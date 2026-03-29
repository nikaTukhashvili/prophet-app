import Link from "next/link";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession(authOptions);
  if ((session?.user as { role?: string })?.role !== "ADMIN") {
    redirect("/");
  }

  return (
    <div className="min-h-screen">
      <nav className="border-b border-edge bg-surface-1 px-4 py-3">
        <div className="mx-auto flex max-w-6xl items-center gap-5">
          <Link
            href="/admin"
            className="font-display text-sm font-bold text-gold"
          >
            Admin
          </Link>
          <Link href="/admin/events" className="nav-link">
            Events
          </Link>
          <Link href="/admin/users" className="nav-link">
            Users
          </Link>
          <Link href="/admin/categories" className="nav-link">
            Categories
          </Link>
          <Link
            href="/"
            className="ml-auto flex items-center gap-1 text-sm text-ink-muted transition-colors hover:text-ink-secondary"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
            Back
          </Link>
        </div>
      </nav>
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">{children}</main>
    </div>
  );
}
