"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function CategoryForm() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [icon, setIcon] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function handleNameChange(v: string) {
    setName(v);
    if (!slug || slug === name.toLowerCase().replace(/\s+/g, "-")) {
      setSlug(v.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, ""));
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/admin/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, slug: slug || name.toLowerCase().replace(/\s+/g, "-"), icon: icon || undefined }),
      });
      const data = await res.json();
      if (res.ok) {
        setName("");
        setSlug("");
        setIcon("");
        router.refresh();
      } else {
        setError(data.error ?? "Failed");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-wrap items-end gap-4">
      <div>
        <label className="mb-1 block text-sm text-slate-400">Name</label>
        <input
          value={name}
          onChange={(e) => handleNameChange(e.target.value)}
          className="rounded border border-slate-600 bg-slate-900 px-3 py-2 text-slate-100"
          required
        />
      </div>
      <div>
        <label className="mb-1 block text-sm text-slate-400">Slug</label>
        <input
          value={slug}
          onChange={(e) => setSlug(e.target.value)}
          className="rounded border border-slate-600 bg-slate-900 px-3 py-2 text-slate-100"
          placeholder="url-friendly"
        />
      </div>
      <div>
        <label className="mb-1 block text-sm text-slate-400">Icon (emoji)</label>
        <input
          value={icon}
          onChange={(e) => setIcon(e.target.value)}
          className="w-16 rounded border border-slate-600 bg-slate-900 px-3 py-2 text-slate-100"
          placeholder="⚽"
        />
      </div>
      <button
        type="submit"
        disabled={loading}
        className="rounded bg-blue-600 px-4 py-2 text-sm text-white hover:bg-blue-700 disabled:opacity-50"
      >
        {loading ? "..." : "Add"}
      </button>
      {error && <p className="text-red-400">{error}</p>}
    </form>
  );
}
