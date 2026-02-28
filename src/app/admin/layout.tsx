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
      <nav className="border-b border-slate-800 bg-slate-900 px-4 py-3">
        <div className="mx-auto flex max-w-6xl items-center gap-6">
          <Link href="/admin" className="font-bold text-slate-100">
            Admin
          </Link>
          <Link href="/admin/events" className="text-sm text-slate-400 hover:text-slate-100">
            Events
          </Link>
          <Link href="/admin/users" className="text-sm text-slate-400 hover:text-slate-100">
            Users
          </Link>
          <Link href="/admin/categories" className="text-sm text-slate-400 hover:text-slate-100">
            Categories
          </Link>
          <Link href="/" className="ml-auto text-sm text-slate-500 hover:text-slate-300">
            ← Back
          </Link>
        </div>
      </nav>
      <main className="mx-auto max-w-6xl px-4 py-6">{children}</main>
    </div>
  );
}
