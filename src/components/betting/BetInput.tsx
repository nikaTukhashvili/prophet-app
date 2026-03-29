"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type Option = { id: string; label: string };

export function BetInput({
  eventId,
  options,
  userPoints,
  minBet = 10,
}: {
  eventId: string;
  options: Option[];
  userPoints: number;
  minBet?: number;
}) {
  const router = useRouter();
  const [optionId, setOptionId] = useState<string>("");
  const [amount, setAmount] = useState(minBet);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!optionId) {
      setError("Select an outcome");
      return;
    }
    if (amount < minBet) {
      setError(`Minimum bet is ${minBet} points`);
      return;
    }
    if (amount > userPoints) {
      setError("Insufficient points");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/bets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ eventId, optionId, amount }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Failed to place bet");
        return;
      }
      router.refresh();
      setOptionId("");
      setAmount(minBet);
    } finally {
      setLoading(false);
    }
  }

  const presets = [10, 25, 50, 100, 250, 500, 1000].filter(
    (p) => p <= userPoints
  );

  return (
    <form onSubmit={handleSubmit} className="card p-5">
      <h4 className="font-display text-sm font-semibold uppercase tracking-wider text-ink-muted">
        Place a bet
      </h4>
      <div className="mt-1 flex items-baseline gap-1.5">
        <span className="text-sm text-ink-secondary">Balance:</span>
        <span className="font-display text-sm font-bold text-ink">
          {userPoints.toLocaleString()} pts
        </span>
      </div>

      <div className="mt-4">
        <label className="mb-1.5 block font-display text-xs font-semibold uppercase tracking-wider text-ink-muted">
          Outcome
        </label>
        <select
          value={optionId}
          onChange={(e) => setOptionId(e.target.value)}
          className="input-field"
        >
          <option value="">Select...</option>
          {options.map((o) => (
            <option key={o.id} value={o.id}>
              {o.label}
            </option>
          ))}
        </select>
      </div>

      <div className="mt-4">
        <label className="mb-1.5 block font-display text-xs font-semibold uppercase tracking-wider text-ink-muted">
          Amount
        </label>
        <input
          type="number"
          min={minBet}
          max={userPoints}
          value={amount}
          onChange={(e) => setAmount(Number(e.target.value) || minBet)}
          className="input-field"
        />
        <div className="mt-2 flex flex-wrap gap-1.5">
          {presets.map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setAmount(p)}
              className="rounded-md border border-edge bg-surface-3 px-2.5 py-1 font-display text-xs font-medium text-ink-secondary transition-colors hover:border-edge-light hover:text-ink"
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="mt-3 rounded-lg bg-danger/10 px-3 py-2 text-sm text-danger">
          {error}
        </div>
      )}

      <button type="submit" disabled={loading} className="btn-primary mt-5 w-full">
        {loading ? "Placing..." : "Place bet"}
      </button>
    </form>
  );
}
