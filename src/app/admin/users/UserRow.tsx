"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type User = {
  id: string;
  email: string;
  displayName: string;
  role: string;
  points: number;
  createdAt: Date;
};

export function UserRow({ user }: { user: User }) {
  const router = useRouter();
  const [points, setPoints] = useState(user.points);
  const [adjustAmount, setAdjustAmount] = useState("");
  const [loading, setLoading] = useState(false);

  async function adjustPoints(delta: number) {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/users/${user.id}/adjust-points`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount: delta }),
      });
      const data = await res.json();
      if (res.ok) {
        setPoints(data.points);
        setAdjustAmount("");
        router.refresh();
      } else {
        alert(data.error ?? "Failed");
      }
    } finally {
      setLoading(false);
    }
  }

  async function changeRole() {
    const newRole = user.role === "ADMIN" ? "USER" : "ADMIN";
    if (!confirm(`Change ${user.displayName} to ${newRole}?`)) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/users/${user.id}/role`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role: newRole }),
      });
      if (res.ok) router.refresh();
      else {
        const data = await res.json();
        alert(data.error ?? "Failed");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <tr className="border-b border-edge/50 transition-colors hover:bg-surface-2/50">
      <td className="px-4 py-3.5 font-medium text-ink">{user.displayName}</td>
      <td className="px-4 py-3.5 text-ink-secondary">{user.email}</td>
      <td className="px-4 py-3.5">
        <span
          className={
            user.role === "ADMIN"
              ? "badge bg-gold/15 text-gold"
              : "badge-neutral"
          }
        >
          {user.role}
        </span>
      </td>
      <td className="px-4 py-3.5 font-display font-medium text-ink">
        {points.toLocaleString()}
      </td>
      <td className="px-4 py-3.5 text-ink-muted">
        {new Date(user.createdAt).toLocaleDateString()}
      </td>
      <td className="px-4 py-3.5">
        <div className="flex items-center gap-2">
          <input
            type="number"
            value={adjustAmount}
            onChange={(e) => setAdjustAmount(e.target.value)}
            placeholder="±pts"
            className="input-field w-20 py-1.5 text-xs"
          />
          <button
            onClick={() => adjustPoints(Number(adjustAmount) || 0)}
            disabled={loading}
            className="btn-secondary px-2.5 py-1.5 text-xs"
          >
            Adjust
          </button>
          <button
            onClick={changeRole}
            disabled={loading}
            className="btn-secondary px-2.5 py-1.5 text-xs"
          >
            {user.role === "ADMIN" ? "Demote" : "Promote"}
          </button>
        </div>
      </td>
    </tr>
  );
}
