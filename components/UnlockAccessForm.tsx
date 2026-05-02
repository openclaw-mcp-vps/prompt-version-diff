"use client";

import { useState } from "react";

export function UnlockAccessForm() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSuccess(null);
    setLoading(true);

    try {
      const response = await fetch("/api/paywall/unlock", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email })
      });

      const data = (await response.json()) as { error?: string };

      if (!response.ok) {
        throw new Error(data.error ?? "Unable to unlock access.");
      }

      setSuccess("Access granted. Reloading your dashboard...");
      setTimeout(() => {
        window.location.assign("/dashboard");
      }, 600);
    } catch (submitError) {
      const message = submitError instanceof Error ? submitError.message : "Unlock failed.";
      setError(message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="card mt-6 max-w-lg space-y-4 p-5">
      <h3 className="text-lg font-semibold">Unlock your paid workspace</h3>
      <p className="text-sm text-[#8b949e]">
        Enter the same email used during Stripe checkout. We will verify purchase status and set
        your access cookie.
      </p>
      <input
        required
        type="email"
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        placeholder="you@company.com"
        className="w-full rounded-lg border border-[#30363d] bg-[#0d1117] px-3 py-2 text-sm outline-none ring-[#2f81f7] transition focus:ring-2"
      />
      <button
        disabled={loading}
        type="submit"
        className="rounded-lg bg-[#2f81f7] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#1f6feb] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {loading ? "Verifying..." : "Unlock Access"}
      </button>
      {error ? <p className="text-sm text-[#f85149]">{error}</p> : null}
      {success ? <p className="text-sm text-[#3fb950]">{success}</p> : null}
    </form>
  );
}
