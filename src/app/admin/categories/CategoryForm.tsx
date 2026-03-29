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
      setSlug(
        v
          .toLowerCase()
          .replace(/\s+/g, "-")
          .replace(/[^a-z0-9-]/g, "")
      );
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
        body: JSON.stringify({
          name,
          slug: slug || name.toLowerCase().replace(/\s+/g, "-"),
          icon: icon || undefined,
        }),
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
    <form
      onSubmit={handleSubmit}
      className="card flex flex-wrap items-end gap-4 p-5"
    >
      <div>
        <label className="mb-1.5 block font-display text-xs font-semibold uppercase tracking-wider text-ink-muted">
          Name
        </label>
        <input
          value={name}
          onChange={(e) => handleNameChange(e.target.value)}
          className="input-field"
          required
        />
      </div>
      <div>
        <label className="mb-1.5 block font-display text-xs font-semibold uppercase tracking-wider text-ink-muted">
          Slug
        </label>
        <input
          value={slug}
          onChange={(e) => setSlug(e.target.value)}
          className="input-field"
          placeholder="url-friendly"
        />
      </div>
      <div>
        <label className="mb-1.5 block font-display text-xs font-semibold uppercase tracking-wider text-ink-muted">
          Icon
        </label>
        <input
          value={icon}
          onChange={(e) => setIcon(e.target.value)}
          className="input-field w-16"
          placeholder="⚽"
        />
      </div>
      <button type="submit" disabled={loading} className="btn-primary">
        {loading ? "..." : "Add"}
      </button>
      {error && (
        <p className="w-full text-sm text-danger">{error}</p>
      )}
    </form>
  );
}
