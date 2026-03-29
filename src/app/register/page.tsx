"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function RegisterPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, displayName }),
      });
      const responseText = await res.text();
      let data: { error?: string } | null = null;

      if (responseText) {
        try {
          data = JSON.parse(responseText) as { error?: string };
        } catch {
          data = null;
        }
      }

      if (!res.ok) {
        setError(data?.error ?? "Registration failed");
        return;
      }
      router.push("/login?registered=true");
      router.refresh();
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-6">
      <div className="w-full max-w-sm">
        <Link
          href="/"
          className="mb-8 block text-center font-display text-2xl font-bold tracking-tight"
        >
          <span className="text-ink-muted">[</span>
          <span className="text-accent">pro</span>
          <span className="text-ink-muted">]</span>
          <span className="text-ink">phet</span>
        </Link>

        <div className="card p-6">
          <h1 className="font-display text-xl font-bold text-ink">
            Create account
          </h1>
          <p className="mt-1 text-sm text-ink-secondary">
            Join the prediction market
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {error && (
              <div className="rounded-lg bg-danger/10 px-3 py-2.5 text-sm text-danger">
                {error}
              </div>
            )}
            <div>
              <label
                htmlFor="displayName"
                className="mb-1.5 block font-display text-xs font-semibold uppercase tracking-wider text-ink-muted"
              >
                Display name
              </label>
              <input
                id="displayName"
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                required
                maxLength={50}
                className="input-field"
                placeholder="Your name"
              />
            </div>
            <div>
              <label
                htmlFor="email"
                className="mb-1.5 block font-display text-xs font-semibold uppercase tracking-wider text-ink-muted"
              >
                Email
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="input-field"
                placeholder="you@example.com"
              />
            </div>
            <div>
              <label
                htmlFor="password"
                className="mb-1.5 block font-display text-xs font-semibold uppercase tracking-wider text-ink-muted"
              >
                Password
              </label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={8}
                className="input-field"
                placeholder="Min 8 characters"
              />
            </div>
            <button type="submit" disabled={loading} className="btn-primary w-full">
              {loading ? "Creating account..." : "Register"}
            </button>
          </form>
        </div>

        <p className="mt-5 text-center text-sm text-ink-muted">
          Already have an account?{" "}
          <Link
            href="/login"
            className="font-medium text-accent hover:text-accent/80"
          >
            Sign in
          </Link>
        </p>
      </div>
    </main>
  );
}
