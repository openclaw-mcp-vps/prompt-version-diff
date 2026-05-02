"use client";

import dynamic from "next/dynamic";
import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";

const MonacoEditor = dynamic(() => import("@monaco-editor/react"), {
  ssr: false,
  loading: () => (
    <div className="h-[360px] animate-pulse rounded-lg border border-[#30363d] bg-[#111827]/70" />
  )
});

interface PromptEditorForm {
  prompt: string;
  message: string;
  model: string;
  temperature: number;
  author: string;
}

interface PromptEditorProps {
  projectId: string;
  initialPrompt: string;
  defaultModel: string;
  defaultTemperature: number;
}

export function PromptEditor({
  projectId,
  initialPrompt,
  defaultModel,
  defaultTemperature
}: PromptEditorProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors }
  } = useForm<PromptEditorForm>({
    defaultValues: {
      prompt: initialPrompt,
      message: "Refine prompt behavior",
      model: defaultModel,
      temperature: defaultTemperature,
      author: "Owner"
    }
  });

  const prompt = watch("prompt");

  const stats = useMemo(() => {
    const words = prompt.trim().length ? prompt.trim().split(/\s+/).length : 0;
    const lines = prompt.length ? prompt.split(/\r?\n/).length : 0;
    return { words, lines, chars: prompt.length };
  }, [prompt]);

  async function onSubmit(data: PromptEditorForm) {
    setIsSubmitting(true);
    setApiError(null);

    try {
      const response = await fetch(`/api/projects/${projectId}/versions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: data.prompt,
          message: data.message,
          model: data.model,
          temperature: Number(data.temperature),
          author: data.author
        })
      });

      const payload = (await response.json()) as { error?: string };

      if (!response.ok) {
        throw new Error(payload.error ?? "Commit failed.");
      }

      window.location.assign(`/projects/${projectId}/versions`);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Commit failed.";
      setApiError(message);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="card space-y-5 p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-semibold">Prompt Editor</h2>
        <div className="flex gap-2 text-xs text-[#8b949e]">
          <span className="rounded-md border border-[#30363d] px-2 py-1">{stats.words} words</span>
          <span className="rounded-md border border-[#30363d] px-2 py-1">{stats.lines} lines</span>
          <span className="rounded-md border border-[#30363d] px-2 py-1">{stats.chars} chars</span>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="space-y-2 text-sm">
          <span className="text-[#8b949e]">Commit message</span>
          <input
            {...register("message", { required: true, minLength: 5 })}
            className="w-full rounded-lg border border-[#30363d] bg-[#0d1117] px-3 py-2 outline-none ring-[#2f81f7] transition focus:ring-2"
          />
          {errors.message ? <span className="text-xs text-[#f85149]">Add a clearer commit message.</span> : null}
        </label>

        <label className="space-y-2 text-sm">
          <span className="text-[#8b949e]">Author</span>
          <input
            {...register("author", { required: true, minLength: 1 })}
            className="w-full rounded-lg border border-[#30363d] bg-[#0d1117] px-3 py-2 outline-none ring-[#2f81f7] transition focus:ring-2"
          />
        </label>

        <label className="space-y-2 text-sm">
          <span className="text-[#8b949e]">Model</span>
          <input
            {...register("model", { required: true })}
            className="w-full rounded-lg border border-[#30363d] bg-[#0d1117] px-3 py-2 outline-none ring-[#2f81f7] transition focus:ring-2"
          />
        </label>

        <label className="space-y-2 text-sm">
          <span className="text-[#8b949e]">Temperature</span>
          <input
            type="number"
            min={0}
            max={2}
            step={0.1}
            {...register("temperature", { required: true, valueAsNumber: true, min: 0, max: 2 })}
            className="w-full rounded-lg border border-[#30363d] bg-[#0d1117] px-3 py-2 outline-none ring-[#2f81f7] transition focus:ring-2"
          />
        </label>
      </div>

      <div className="rounded-lg border border-[#30363d] bg-[#0d1117] p-2">
        <MonacoEditor
          height="360px"
          defaultLanguage="markdown"
          value={prompt}
          theme="vs-dark"
          onChange={(value) => setValue("prompt", value ?? "")}
          options={{
            minimap: { enabled: false },
            fontSize: 14,
            lineNumbersMinChars: 3,
            wordWrap: "on",
            scrollBeyondLastLine: false,
            quickSuggestions: true
          }}
        />
      </div>

      <button
        disabled={isSubmitting}
        type="submit"
        className="rounded-lg bg-[#2f81f7] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#1f6feb] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isSubmitting ? "Committing..." : "Commit Prompt Version"}
      </button>

      {apiError ? <p className="text-sm text-[#f85149]">{apiError}</p> : null}
    </form>
  );
}
