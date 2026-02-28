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

  const presets = [10, 25, 50, 100, 250, 500, 1000].filter((p) => p <= userPoints);

  return (
    <form onSubmit={handleSubmit} className="rounded-lg border border-slate-700 bg-slate-800/50 p-4">
      <h4 className="mb-3 font-medium text-slate-200">Place a bet</h4>
      <p className="mb-3 text-sm text-slate-500">Balance: {userPoints} pts</p>

      <div className="mb-3">
        <label className="mb-1 block text-sm text-slate-400">Outcome</label>
        <select
          value={optionId}
          onChange={(e) => setOptionId(e.target.value)}
          className="w-full rounded border border-slate-600 bg-slate-900 px-3 py-2 text-slate-100"
        >
          <option value="">Select...</option>
          {options.map((o) => (
            <option key={o.id} value={o.id}>
              {o.label}
            </option>
          ))}
        </select>
      </div>

      <div className="mb-3">
        <label className="mb-1 block text-sm text-slate-400">Amount</label>
        <input
          type="number"
          min={minBet}
          max={userPoints}
          value={amount}
          onChange={(e) => setAmount(Number(e.target.value) || minBet)}
          className="w-full rounded border border-slate-600 bg-slate-900 px-3 py-2 text-slate-100"
        />
        <div className="mt-1 flex flex-wrap gap-1">
          {presets.map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setAmount(p)}
              className="rounded bg-slate-700 px-2 py-1 text-xs text-slate-300 hover:bg-slate-600"
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      {error && <p className="mb-2 text-sm text-red-400">{error}</p>}

      <button
        type="submit"
        disabled={loading}
        className="w-full rounded bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700 disabled:opacity-50"
      >
        {loading ? "Placing..." : "Place bet"}
      </button>
    </form>
  );
}
