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
    <tr className="border-b border-slate-700/50">
      <td className="px-4 py-3 text-slate-100">{user.displayName}</td>
      <td className="px-4 py-3 text-slate-400">{user.email}</td>
      <td className="px-4 py-3">
        <span className={`rounded px-2 py-0.5 text-xs ${user.role === "ADMIN" ? "bg-amber-900/50 text-amber-400" : "bg-slate-700 text-slate-400"}`}>
          {user.role}
        </span>
      </td>
      <td className="px-4 py-3 text-slate-300">{points}</td>
      <td className="px-4 py-3 text-slate-500">
        {new Date(user.createdAt).toLocaleDateString()}
      </td>
      <td className="px-4 py-3">
        <div className="flex items-center gap-2">
          <input
            type="number"
            value={adjustAmount}
            onChange={(e) => setAdjustAmount(e.target.value)}
            placeholder="±pts"
            className="w-20 rounded border border-slate-600 bg-slate-900 px-2 py-1 text-slate-100"
          />
          <button
            onClick={() => adjustPoints(Number(adjustAmount) || 0)}
            disabled={loading}
            className="rounded bg-slate-600 px-2 py-1 text-xs text-slate-100 hover:bg-slate-500 disabled:opacity-50"
          >
            Adjust
          </button>
          <button
            onClick={changeRole}
            disabled={loading}
            className="rounded bg-slate-600 px-2 py-1 text-xs text-slate-100 hover:bg-slate-500 disabled:opacity-50"
          >
            {user.role === "ADMIN" ? "Demote" : "Promote"}
          </button>
        </div>
      </td>
    </tr>
  );
}
