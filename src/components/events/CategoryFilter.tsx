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
    <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-thin">
      <Link
        href={pathname}
        className={cn(
          "shrink-0 rounded-lg px-4 py-2 font-display text-sm font-medium transition-all",
          !currentCategory
            ? "bg-accent/15 text-accent"
            : "bg-surface-3 text-ink-secondary hover:bg-surface-4 hover:text-ink"
        )}
      >
        All
      </Link>
      {categories.map((cat) => (
        <Link
          key={cat.id}
          href={`${pathname}?categoryId=${cat.id}`}
          className={cn(
            "shrink-0 rounded-lg px-4 py-2 font-display text-sm font-medium transition-all",
            currentCategory === cat.id
              ? "bg-accent/15 text-accent"
              : "bg-surface-3 text-ink-secondary hover:bg-surface-4 hover:text-ink"
          )}
        >
          {cat.icon && <span className="mr-1.5">{cat.icon}</span>}
          {cat.name}
        </Link>
      ))}
    </div>
  );
}
