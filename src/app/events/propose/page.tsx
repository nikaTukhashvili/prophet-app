"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Header } from "@/components/layout/Header";
import useSWR from "swr";

const fetcher = (url: string) => fetch(url).then((r) => r.json());

export default function ProposeEventPage() {
  const router = useRouter();
  const { data: categories } = useSWR("/api/categories", fetcher);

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
        ? form.options
            .filter((o) => o.label.trim())
            .map((o, i) => ({ label: o.label.trim(), sortOrder: i }))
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
      resolvesAt: form.resolvesAt
        ? new Date(form.resolvesAt).toISOString()
        : undefined,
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
      <main className="mx-auto min-w-0 max-w-2xl px-4 py-8 sm:px-6">
        <h1 className="page-title mb-2">Propose Event</h1>
        <p className="mb-8 text-sm text-ink-secondary">
          Create a new prediction market for your friends
        </p>

        <form onSubmit={handleSubmit} className="space-y-5">
          {error && (
            <div className="rounded-lg bg-danger/10 px-4 py-3 text-sm text-danger">
              {error}
            </div>
          )}

          <div>
            <label className="mb-1.5 block font-display text-xs font-semibold uppercase tracking-wider text-ink-muted">
              Title
            </label>
            <input
              required
              value={form.title}
              onChange={(e) =>
                setForm((f) => ({ ...f, title: e.target.value }))
              }
              className="input-field"
              placeholder="Will Bitcoin hit $100K by March?"
            />
          </div>

          <div>
            <label className="mb-1.5 block font-display text-xs font-semibold uppercase tracking-wider text-ink-muted">
              Description <span className="font-normal normal-case tracking-normal text-ink-faint">(optional)</span>
            </label>
            <textarea
              value={form.description}
              onChange={(e) =>
                setForm((f) => ({ ...f, description: e.target.value }))
              }
              className="input-field resize-y"
              rows={3}
            />
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block font-display text-xs font-semibold uppercase tracking-wider text-ink-muted">
                Category
              </label>
              <select
                required
                value={form.categoryId}
                onChange={(e) =>
                  setForm((f) => ({ ...f, categoryId: e.target.value }))
                }
                className="input-field"
              >
                <option value="">Select...</option>
                {categories?.map((c: { id: string; name: string }) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block font-display text-xs font-semibold uppercase tracking-wider text-ink-muted">
                Type
              </label>
              <select
                value={form.type}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    type: e.target.value as "BINARY" | "MULTI" | "RANGE",
                    options:
                      e.target.value === "BINARY"
                        ? [{ label: "", sortOrder: 0 }]
                        : f.options,
                  }))
                }
                className="input-field"
              >
                <option value="BINARY">Binary (Yes/No)</option>
                <option value="MULTI">Multiple choice</option>
                <option value="RANGE">Numeric range</option>
              </select>
            </div>
          </div>

          {form.type !== "BINARY" && (
            <div>
              <label className="mb-1.5 block font-display text-xs font-semibold uppercase tracking-wider text-ink-muted">
                Options <span className="font-normal normal-case tracking-normal text-ink-faint">(2-10)</span>
              </label>
              <div className="space-y-2">
                {form.options.map((o, i) => (
                  <div key={i} className="flex gap-2">
                    <input
                      value={o.label}
                      onChange={(e) => updateOption(i, e.target.value)}
                      className="input-field flex-1"
                      placeholder={`Option ${i + 1}`}
                    />
                    <button
                      type="button"
                      onClick={() => removeOption(i)}
                      disabled={form.options.length <= 2}
                      className="btn-secondary px-3 disabled:opacity-30"
                    >
                      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>
                ))}
              </div>
              {form.options.length < 10 && (
                <button
                  type="button"
                  onClick={addOption}
                  className="mt-2 text-sm font-medium text-accent hover:text-accent/80"
                >
                  + Add option
                </button>
              )}
            </div>
          )}

          <div>
            <label className="mb-1.5 block font-display text-xs font-semibold uppercase tracking-wider text-ink-muted">
              Resolution criteria
            </label>
            <textarea
              required
              value={form.resolutionCriteria}
              onChange={(e) =>
                setForm((f) => ({
                  ...f,
                  resolutionCriteria: e.target.value,
                }))
              }
              className="input-field resize-y"
              rows={2}
              placeholder="Resolved YES if Bitcoin price on CoinGecko exceeds $100,000 before March 31, 2026 23:59 UTC."
            />
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block font-display text-xs font-semibold uppercase tracking-wider text-ink-muted">
                Closes at
              </label>
              <input
                required
                type="datetime-local"
                value={form.closesAt}
                onChange={(e) =>
                  setForm((f) => ({ ...f, closesAt: e.target.value }))
                }
                min={minCloses.toISOString().slice(0, 16)}
                className="input-field"
              />
            </div>

            <div>
              <label className="mb-1.5 block font-display text-xs font-semibold uppercase tracking-wider text-ink-muted">
                Resolves at <span className="font-normal normal-case tracking-normal text-ink-faint">(optional)</span>
              </label>
              <input
                type="datetime-local"
                value={form.resolvesAt}
                onChange={(e) =>
                  setForm((f) => ({ ...f, resolvesAt: e.target.value }))
                }
                className="input-field"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn-primary w-full"
          >
            {loading ? "Submitting..." : "Propose event"}
          </button>
        </form>
      </main>
    </div>
  );
}
