import { prisma } from "@/lib/prisma";
import { CategoryForm } from "./CategoryForm";

export default async function AdminCategoriesPage() {
  const categories = await prisma.category.findMany({
    orderBy: { name: "asc" },
  });

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold text-slate-100">Categories</h1>

      <div className="mb-8">
        <h2 className="mb-4 text-lg font-medium text-slate-300">Add category</h2>
        <CategoryForm />
      </div>

      <div>
        <h2 className="mb-4 text-lg font-medium text-slate-300">Existing</h2>
        <div className="space-y-2">
          {categories.map((c) => (
            <div
              key={c.id}
              className="flex items-center justify-between rounded-lg border border-slate-700 bg-slate-800/50 px-4 py-3"
            >
              <span>
                {c.icon && <span className="mr-2">{c.icon}</span>}
                {c.name}
                <span className="ml-2 text-sm text-slate-500">({c.slug})</span>
              </span>
              {c.isDefault && (
                <span className="rounded bg-slate-700 px-2 py-0.5 text-xs text-slate-400">
                  Default
                </span>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
