"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Header } from "@/components/layout/Header";
import useSWR from "swr";

const fetcher = (url: string) => fetch(url).then((r) => r.json());

export default function ProposeEventPage() {
  const router = useRouter();
  const { data: categories } = useSWR("/api/categories", fetcher);

  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    title: "",
    description: "",
    categoryId: "",
    type: "BINARY" as "BINARY" | "MULTI" | "RANGE",
    resolutionCriteria: "",
    closesAt: "",
    resolvesAt: "",
    options: [{ label: "", sortOrder: 0 }],
  });

  function addOption() {
    setForm((f) => ({
      ...f,
      options: [...f.options, { label: "", sortOrder: f.options.length }],
    }));
  }

  function updateOption(i: number, label: string) {
    setForm((f) => ({
      ...f,
      options: f.options.map((o, j) => (j === i ? { ...o, label } : o)),
    }));
  }

  function removeOption(i: number) {
    setForm((f) => ({
      ...f,
      options: f.options.filter((_, j) => j !== i),
    }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const options =
      form.type !== "BINARY"
        ? form.options.filter((o) => o.label.trim()).map((o, i) => ({ label: o.label.trim(), sortOrder: i }))
        : undefined;

    if (form.type !== "BINARY" && (!options || options.length < 2)) {
      setError("MULTI and RANGE events need at least 2 options");
      setLoading(false);
      return;
    }

    const payload = {
      title: form.title,
      description: form.description || undefined,
      categoryId: form.categoryId,
      type: form.type,
      resolutionCriteria: form.resolutionCriteria,
      closesAt: new Date(form.closesAt).toISOString(),
      resolvesAt: form.resolvesAt ? new Date(form.resolvesAt).toISOString() : undefined,
      options,
    };

    try {
      const res = await fetch("/api/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Failed to propose event");
        return;
      }
      router.push(`/events/${data.id}`);
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  const minCloses = new Date();
  minCloses.setHours(minCloses.getHours() + 1);

  return (
    <div className="min-h-screen">
      <Header />
      <main className="mx-auto min-w-0 max-w-2xl px-3 py-6 sm:px-4">
        <h1 className="mb-6 text-2xl font-bold text-slate-100">Propose Event</h1>

        <form onSubmit={handleSubmit} className="space-y-6">
          {error && <p className="text-red-400">{error}</p>}

          <div>
            <label className="mb-1 block text-sm text-slate-400">Title</label>
            <input
              required
              value={form.title}
              onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
              className="w-full rounded border border-slate-600 bg-slate-900 px-3 py-2 text-slate-100"
              placeholder="Will Bitcoin hit $100K by March?"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm text-slate-400">Description (optional)</label>
            <textarea
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              className="w-full rounded border border-slate-600 bg-slate-900 px-3 py-2 text-slate-100"
              rows={3}
            />
          </div>

          <div>
            <label className="mb-1 block text-sm text-slate-400">Category</label>
            <select
              required
              value={form.categoryId}
              onChange={(e) => setForm((f) => ({ ...f, categoryId: e.target.value }))}
              className="w-full rounded border border-slate-600 bg-slate-900 px-3 py-2 text-slate-100"
            >
              <option value="">Select...</option>
              {categories?.map((c: { id: string; name: string }) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-sm text-slate-400">Type</label>
            <select
              value={form.type}
              onChange={(e) =>
                setForm((f) => ({
                  ...f,
                  type: e.target.value as "BINARY" | "MULTI" | "RANGE",
                  options: e.target.value === "BINARY" ? [{ label: "", sortOrder: 0 }] : f.options,
                }))
              }
              className="w-full rounded border border-slate-600 bg-slate-900 px-3 py-2 text-slate-100"
            >
              <option value="BINARY">Binary (Yes/No)</option>
              <option value="MULTI">Multiple choice</option>
              <option value="RANGE">Numeric range</option>
            </select>
          </div>

          {form.type !== "BINARY" && (
            <div>
              <label className="mb-1 block text-sm text-slate-400">Options (2-10)</label>
              {form.options.map((o, i) => (
                <div key={i} className="mb-2 flex gap-2">
                  <input
                    value={o.label}
                    onChange={(e) => updateOption(i, e.target.value)}
                    className="flex-1 rounded border border-slate-600 bg-slate-900 px-3 py-2 text-slate-100"
                    placeholder={`Option ${i + 1}`}
                  />
                  <button
                    type="button"
                    onClick={() => removeOption(i)}
                    disabled={form.options.length <= 2}
                    className="rounded bg-slate-700 px-3 text-slate-400 hover:bg-slate-600 disabled:opacity-50"
                  >
                    Remove
                  </button>
                </div>
              ))}
              {form.options.length < 10 && (
                <button
                  type="button"
                  onClick={addOption}
                  className="text-sm text-blue-400 hover:underline"
                >
                  + Add option
                </button>
              )}
            </div>
          )}

          <div>
            <label className="mb-1 block text-sm text-slate-400">Resolution criteria</label>
            <textarea
              required
              value={form.resolutionCriteria}
              onChange={(e) => setForm((f) => ({ ...f, resolutionCriteria: e.target.value }))}
              className="w-full rounded border border-slate-600 bg-slate-900 px-3 py-2 text-slate-100"
              rows={2}
              placeholder="Resolved YES if Bitcoin price on CoinGecko exceeds $100,000 before March 31, 2026 23:59 UTC."
            />
          </div>

          <div>
            <label className="mb-1 block text-sm text-slate-400">Closes at</label>
            <input
              required
              type="datetime-local"
              value={form.closesAt}
              onChange={(e) => setForm((f) => ({ ...f, closesAt: e.target.value }))}
              min={minCloses.toISOString().slice(0, 16)}
              className="w-full rounded border border-slate-600 bg-slate-900 px-3 py-2 text-slate-100"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm text-slate-400">Resolves at (optional)</label>
            <input
              type="datetime-local"
              value={form.resolvesAt}
              onChange={(e) => setForm((f) => ({ ...f, resolvesAt: e.target.value }))}
              className="w-full rounded border border-slate-600 bg-slate-900 px-3 py-2 text-slate-100"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700 disabled:opacity-50"
          >
            {loading ? "Submitting..." : "Propose event"}
          </button>
        </form>
      </main>
    </div>
  );
}
