"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { cn } from "@/lib/utils";

type Category = { id: string; name: string; slug: string; icon?: string | null };

export function CategoryFilter({ categories }: { categories: Category[] }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const currentCategory = searchParams.get("categoryId");

  return (
    <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-thin">
      <Link
        href={pathname}
        className={cn(
          "shrink-0 rounded-full px-4 py-2 text-sm font-medium transition",
          !currentCategory
            ? "bg-blue-600 text-white"
            : "bg-slate-800 text-slate-400 hover:bg-slate-700 hover:text-slate-200"
        )}
      >
        All
      </Link>
      {categories.map((cat) => (
        <Link
          key={cat.id}
          href={`${pathname}?categoryId=${cat.id}`}
          className={cn(
            "shrink-0 rounded-full px-4 py-2 text-sm font-medium transition",
            currentCategory === cat.id
              ? "bg-blue-600 text-white"
              : "bg-slate-800 text-slate-400 hover:bg-slate-700 hover:text-slate-200"
          )}
        >
          {cat.icon && <span className="mr-1">{cat.icon}</span>}
          {cat.name}
        </Link>
      ))}
    </div>
  );
}
