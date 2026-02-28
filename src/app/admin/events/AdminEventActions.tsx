"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type Option = { id: string; label: string };

export function AdminEventActions({
  eventId,
  status,
  options,
}: {
  eventId: string;
  status: string;
  options?: Option[];
}) {
  const router = useRouter();
  const [loading, setLoading] = useState<string | null>(null);
  const [resolveOption, setResolveOption] = useState("");

  async function action(action: "approve" | "reject" | "resolve" | "cancel") {
    setLoading(action);
    try {
      const body = action === "resolve" && resolveOption
        ? { optionId: resolveOption }
        : undefined;
      const res = await fetch(`/api/events/${eventId}/${action}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: body ? JSON.stringify(body) : undefined,
      });
      if (!res.ok) {
        const data = await res.json();
        alert(data.error ?? "Failed");
        return;
      }
      router.refresh();
    } finally {
      setLoading(null);
    }
  }

  if (status === "PROPOSED") {
    return (
      <div className="flex gap-2">
        <button
          onClick={() => action("approve")}
          disabled={!!loading}
          className="rounded bg-emerald-600 px-3 py-1.5 text-sm text-white hover:bg-emerald-700 disabled:opacity-50"
        >
          {loading === "approve" ? "..." : "Approve"}
        </button>
        <button
          onClick={() => action("reject")}
          disabled={!!loading}
          className="rounded bg-red-600 px-3 py-1.5 text-sm text-white hover:bg-red-700 disabled:opacity-50"
        >
          {loading === "reject" ? "..." : "Reject"}
        </button>
      </div>
    );
  }

  if (status === "ACTIVE" || status === "CLOSED") {
    return (
      <div className="flex flex-col items-end gap-2">
        {options && options.length > 0 && (
          <div className="flex items-center gap-2">
            <select
              value={resolveOption}
              onChange={(e) => setResolveOption(e.target.value)}
              className="rounded border border-slate-600 bg-slate-900 px-2 py-1 text-sm text-slate-100"
            >
              <option value="">Select outcome...</option>
              {options.map((o) => (
                <option key={o.id} value={o.id}>{o.label}</option>
              ))}
            </select>
            <button
              onClick={() => action("resolve")}
              disabled={!!loading || !resolveOption}
              className="rounded bg-emerald-600 px-3 py-1.5 text-sm text-white hover:bg-emerald-700 disabled:opacity-50"
            >
              {loading === "resolve" ? "..." : "Resolve"}
            </button>
          </div>
        )}
        <button
          onClick={() => action("cancel")}
          disabled={!!loading}
          className="rounded bg-slate-600 px-3 py-1.5 text-sm text-slate-100 hover:bg-slate-500 disabled:opacity-50"
        >
          {loading === "cancel" ? "..." : "Cancel"}
        </button>
      </div>
    );
  }

  return null;
}
