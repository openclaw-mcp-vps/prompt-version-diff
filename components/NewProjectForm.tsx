"use client";

import { useState } from "react";

export function NewProjectForm() {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, description })
      });

      const data = (await response.json()) as { error?: string; project?: { id: string } };

      if (!response.ok || !data.project) {
        throw new Error(data.error ?? "Failed to create project.");
      }

      window.location.assign(`/projects/${data.project.id}`);
    } catch (submitError) {
      const message = submitError instanceof Error ? submitError.message : "Project creation failed.";
      setError(message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="card space-y-4 p-5">
      <h2 className="text-lg font-semibold">Create a prompt project</h2>
      <div className="space-y-2">
        <label htmlFor="project-name" className="text-sm text-[#8b949e]">
          Project name
        </label>
        <input
          id="project-name"
          required
          minLength={3}
          value={name}
          onChange={(event) => setName(event.target.value)}
          className="w-full rounded-lg border border-[#30363d] bg-[#0d1117] px-3 py-2 text-sm outline-none ring-[#2f81f7] transition focus:ring-2"
          placeholder="Support Escalation Assistant"
        />
      </div>
      <div className="space-y-2">
        <label htmlFor="project-description" className="text-sm text-[#8b949e]">
          What does this prompt power?
        </label>
        <textarea
          id="project-description"
          required
          minLength={10}
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          className="h-28 w-full resize-y rounded-lg border border-[#30363d] bg-[#0d1117] px-3 py-2 text-sm outline-none ring-[#2f81f7] transition focus:ring-2"
          placeholder="It generates customer-ready troubleshooting responses from support tickets while enforcing policy tone and safety constraints."
        />
      </div>
      <button
        type="submit"
        disabled={loading}
        className="rounded-lg bg-[#2f81f7] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#1f6feb] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {loading ? "Creating..." : "Create project"}
      </button>
      {error ? <p className="text-sm text-[#f85149]">{error}</p> : null}
    </form>
  );
}
