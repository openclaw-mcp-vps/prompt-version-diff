"use client";

import { useMemo, useState } from "react";

import type { PromptTest, PromptVersion } from "@/lib/types";
import { TestResults } from "@/components/TestResults";

interface TestRunnerProps {
  projectId: string;
  versions: PromptVersion[];
  initialTests: PromptTest[];
}

const providerModels = {
  openai: "gpt-4.1-mini",
  anthropic: "claude-3-5-sonnet-latest",
  mock: "mock-evaluator-v1"
};

export function TestRunner({ projectId, versions, initialTests }: TestRunnerProps) {
  const [tests, setTests] = useState(initialTests);
  const [fromVersionId, setFromVersionId] = useState(versions[1]?.id ?? versions[0]?.id ?? "");
  const [toVersionId, setToVersionId] = useState(versions[0]?.id ?? "");
  const [provider, setProvider] = useState<"openai" | "anthropic" | "mock">("mock");
  const [model, setModel] = useState(providerModels.mock);
  const [runs, setRuns] = useState(3);
  const [input, setInput] = useState(
    "Customer issue: I was charged twice for my annual plan. Please resolve this politely and include next steps."
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const canRunTest = versions.length >= 2;

  const candidateVersions = useMemo(
    () => versions.map((version) => ({ id: version.id, label: `${version.message} (${new Date(version.createdAt).toLocaleDateString()})` })),
    [versions]
  );

  async function onRunTest(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!fromVersionId || !toVersionId || fromVersionId === toVersionId) {
      setError("Choose two different versions to run a meaningful A/B test.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`/api/projects/${projectId}/test`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fromVersionId,
          toVersionId,
          input,
          provider,
          model,
          runs
        })
      });

      const payload = (await response.json()) as { error?: string; test?: PromptTest };

      if (!response.ok || !payload.test) {
        throw new Error(payload.error ?? "A/B test failed.");
      }

      setTests((previous) => [payload.test!, ...previous]);
    } catch (submitError) {
      const message = submitError instanceof Error ? submitError.message : "A/B test failed.";
      setError(message);
    } finally {
      setLoading(false);
    }
  }

  if (!canRunTest) {
    return (
      <div className="card p-5">
        <h2 className="text-lg font-semibold">A/B Testing</h2>
        <p className="mt-3 text-sm text-[#8b949e]">
          You need at least two committed versions before running an A/B test.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <form onSubmit={onRunTest} className="card space-y-4 p-5">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-lg font-semibold">Run Prompt A/B Test</h2>
          <span className="rounded-md border border-[#30363d] px-2 py-1 text-xs text-[#8b949e]">
            {versions.length} versions available
          </span>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <label className="space-y-2 text-sm">
            <span className="text-[#8b949e]">From version</span>
            <select
              value={fromVersionId}
              onChange={(event) => setFromVersionId(event.target.value)}
              className="w-full rounded-lg border border-[#30363d] bg-[#0d1117] px-3 py-2"
            >
              {candidateVersions.map((version) => (
                <option key={version.id} value={version.id}>
                  {version.label}
                </option>
              ))}
            </select>
          </label>

          <label className="space-y-2 text-sm">
            <span className="text-[#8b949e]">To version</span>
            <select
              value={toVersionId}
              onChange={(event) => setToVersionId(event.target.value)}
              className="w-full rounded-lg border border-[#30363d] bg-[#0d1117] px-3 py-2"
            >
              {candidateVersions.map((version) => (
                <option key={version.id} value={version.id}>
                  {version.label}
                </option>
              ))}
            </select>
          </label>

          <label className="space-y-2 text-sm">
            <span className="text-[#8b949e]">Provider</span>
            <select
              value={provider}
              onChange={(event) => {
                const selected = event.target.value as "openai" | "anthropic" | "mock";
                setProvider(selected);
                setModel(providerModels[selected]);
              }}
              className="w-full rounded-lg border border-[#30363d] bg-[#0d1117] px-3 py-2"
            >
              <option value="mock">Mock (local mode)</option>
              <option value="openai">OpenAI</option>
              <option value="anthropic">Anthropic</option>
            </select>
          </label>

          <label className="space-y-2 text-sm">
            <span className="text-[#8b949e]">Model</span>
            <input
              value={model}
              onChange={(event) => setModel(event.target.value)}
              className="w-full rounded-lg border border-[#30363d] bg-[#0d1117] px-3 py-2"
            />
          </label>

          <label className="space-y-2 text-sm">
            <span className="text-[#8b949e]">Runs per version</span>
            <input
              type="number"
              min={1}
              max={10}
              value={runs}
              onChange={(event) => setRuns(Number(event.target.value))}
              className="w-full rounded-lg border border-[#30363d] bg-[#0d1117] px-3 py-2"
            />
          </label>
        </div>

        <label className="space-y-2 text-sm">
          <span className="text-[#8b949e]">Evaluation input</span>
          <textarea
            required
            minLength={5}
            value={input}
            onChange={(event) => setInput(event.target.value)}
            className="h-32 w-full rounded-lg border border-[#30363d] bg-[#0d1117] px-3 py-2"
          />
        </label>

        <button
          disabled={loading}
          type="submit"
          className="rounded-lg bg-[#2f81f7] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#1f6feb] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? "Running test..." : "Run A/B test"}
        </button>

        {error ? <p className="text-sm text-[#f85149]">{error}</p> : null}
      </form>

      <TestResults tests={tests} />
    </div>
  );
}
