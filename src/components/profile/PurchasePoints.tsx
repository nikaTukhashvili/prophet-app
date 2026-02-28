"use client";

import { useState } from "react";

const PACKS = [
  { amount: 500, label: "500 pts" },
  { amount: 1000, label: "1,000 pts" },
  { amount: 2500, label: "2,500 pts" },
  { amount: 5000, label: "5,000 pts" },
];

export function PurchasePoints({ onSuccess }: { onSuccess?: () => void }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  async function handlePurchase(amount: number) {
    setLoading(true);
    setError(null);
    setSuccess(false);
    try {
      const res = await fetch("/api/users/purchase-points", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Purchase failed");
        return;
      }
      setSuccess(true);
      onSuccess?.();
    } catch {
      setError("Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="rounded-lg border border-slate-700 bg-slate-800/50 p-4">
      <h3 className="font-medium text-slate-200">Buy points</h3>
      <p className="mt-1 text-sm text-slate-500">
        Purchased points are tracked separately and reduce your leaderboard rating
        (rating = earnings ÷ wagered, with purchased points subtracted from wagered).
        Use them to play more without affecting your &quot;organic&quot; rank.
      </p>
      {error && <p className="mt-2 text-sm text-red-400">{error}</p>}
      {success && (
        <p className="mt-2 text-sm text-emerald-400">Points added to your balance.</p>
      )}
      <div className="mt-4 flex flex-wrap gap-2">
        {PACKS.map((pack) => (
          <button
            key={pack.amount}
            type="button"
            onClick={() => handlePurchase(pack.amount)}
            disabled={loading}
            className="rounded bg-slate-600 px-4 py-2 text-sm font-medium text-slate-200 hover:bg-slate-500 disabled:opacity-50"
          >
            {pack.label}
          </button>
        ))}
      </div>
    </div>
  );
}
