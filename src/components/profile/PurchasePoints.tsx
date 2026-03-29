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
    <div className="card p-5">
      <h3 className="font-display text-sm font-semibold uppercase tracking-wider text-ink-muted">
        Buy points
      </h3>
      <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">
        Purchased points are tracked separately and reduce your leaderboard
        rating. Use them to play more without affecting your organic rank.
      </p>
      {error && (
        <div className="mt-3 rounded-lg bg-danger/10 px-3 py-2 text-sm text-danger">
          {error}
        </div>
      )}
      {success && (
        <div className="mt-3 rounded-lg bg-accent/10 px-3 py-2 text-sm text-accent">
          Points added to your balance.
        </div>
      )}
      <div className="mt-4 flex flex-wrap gap-2">
        {PACKS.map((pack) => (
          <button
            key={pack.amount}
            type="button"
            onClick={() => handlePurchase(pack.amount)}
            disabled={loading}
            className="btn-secondary"
          >
            {pack.label}
          </button>
        ))}
      </div>
    </div>
  );
}
