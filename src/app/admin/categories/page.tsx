import { prisma } from "@/lib/prisma";
import { CategoryForm } from "./CategoryForm";

export default async function AdminCategoriesPage() {
  const categories = await prisma.category.findMany({
    orderBy: { name: "asc" },
  });

  return (
    <div>
      <h1 className="page-title mb-8">Categories</h1>

      <div className="mb-10">
        <h2 className="section-title mb-4">Add category</h2>
        <CategoryForm />
      </div>

      <div>
        <h2 className="section-title mb-4">Existing</h2>
        <div className="space-y-2">
          {categories.map((c) => (
            <div
              key={c.id}
              className="card flex items-center justify-between px-5 py-3.5"
            >
              <span className="flex items-center gap-2 font-medium text-ink">
                {c.icon && <span className="text-lg">{c.icon}</span>}
                {c.name}
                <span className="text-sm text-ink-muted">({c.slug})</span>
              </span>
              {c.isDefault && <span className="badge-neutral">Default</span>}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
