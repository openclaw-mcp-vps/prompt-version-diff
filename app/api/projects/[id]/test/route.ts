import { randomUUID } from "node:crypto";

import { NextResponse } from "next/server";
import { z } from "zod";

import {
  getProject,
  getVersion,
  listPromptTests,
  savePromptTest
} from "@/lib/git-operations";
import { runPrompt } from "@/lib/llm-client";
import type { LLMProvider, PromptTest, PromptTestRun } from "@/lib/types";

const runTestSchema = z.object({
  fromVersionId: z.string().min(1),
  toVersionId: z.string().min(1),
  input: z.string().min(5).max(8000),
  provider: z.enum(["openai", "anthropic", "mock"]).default("mock"),
  model: z.string().min(2).max(80).default("gpt-4.1-mini"),
  runs: z.number().int().min(1).max(10).default(3)
});

interface Context {
  params: Promise<{ id: string }>;
}

function scoreOutput(input: string, output: string): number {
  const normalize = (value: string) =>
    value
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, " ")
      .split(/\s+/)
      .filter((token) => token.length > 3);

  const inputTerms = new Set(normalize(input));
  const outputTerms = new Set(normalize(output));

  const overlapCount = [...inputTerms].filter((token) => outputTerms.has(token)).length;
  const overlapScore = inputTerms.size > 0 ? overlapCount / inputTerms.size : 0;

  const sentenceCount = output.split(/[.!?]/).filter((part) => part.trim().length > 0).length;
  const structureScore = Math.min(sentenceCount / 4, 1);

  const idealLength = 700;
  const lengthDistance = Math.abs(output.length - idealLength);
  const lengthScore = Math.max(0, 1 - lengthDistance / idealLength);

  const total = overlapScore * 50 + structureScore * 25 + lengthScore * 25;
  return Math.round(Math.min(100, Math.max(1, total)));
}

function average(values: number[]) {
  if (values.length === 0) return 0;
  return Number((values.reduce((sum, value) => sum + value, 0) / values.length).toFixed(2));
}

export async function GET(_request: Request, context: Context) {
  try {
    const { id } = await context.params;
    const project = await getProject(id);

    if (!project) {
      return NextResponse.json({ error: "Project not found." }, { status: 404 });
    }

    const tests = await listPromptTests(id);
    return NextResponse.json({ tests });
  } catch {
    return NextResponse.json({ error: "Failed to load test results." }, { status: 500 });
  }
}

export async function POST(request: Request, context: Context) {
  try {
    const { id } = await context.params;
    const project = await getProject(id);

    if (!project) {
      return NextResponse.json({ error: "Project not found." }, { status: 404 });
    }

    const payload = runTestSchema.parse(await request.json());

    const fromVersion = await getVersion(id, payload.fromVersionId);
    const toVersion = await getVersion(id, payload.toVersionId);

    if (!fromVersion || !toVersion) {
      return NextResponse.json({ error: "One or both versions were not found." }, { status: 404 });
    }

    const provider = payload.provider as LLMProvider;

    const fromResults: PromptTestRun[] = [];
    const toResults: PromptTestRun[] = [];

    for (let run = 1; run <= payload.runs; run += 1) {
      const [fromRun, toRun] = await Promise.all([
        runPrompt({
          provider,
          model: payload.model,
          prompt: fromVersion.prompt,
          input: payload.input,
          temperature: fromVersion.temperature
        }),
        runPrompt({
          provider,
          model: payload.model,
          prompt: toVersion.prompt,
          input: payload.input,
          temperature: toVersion.temperature
        })
      ]);

      fromResults.push({
        run,
        versionId: fromVersion.id,
        output: fromRun.output,
        latencyMs: fromRun.latencyMs,
        tokens: fromRun.tokens,
        score: scoreOutput(payload.input, fromRun.output),
        provider: fromRun.provider,
        model: fromRun.model
      });

      toResults.push({
        run,
        versionId: toVersion.id,
        output: toRun.output,
        latencyMs: toRun.latencyMs,
        tokens: toRun.tokens,
        score: scoreOutput(payload.input, toRun.output),
        provider: toRun.provider,
        model: toRun.model
      });
    }

    const fromAvgScore = average(fromResults.map((result) => result.score));
    const toAvgScore = average(toResults.map((result) => result.score));
    const fromAvgLatency = average(fromResults.map((result) => result.latencyMs));
    const toAvgLatency = average(toResults.map((result) => result.latencyMs));

    const test: PromptTest = {
      id: randomUUID(),
      projectId: id,
      input: payload.input,
      fromVersionId: fromVersion.id,
      toVersionId: toVersion.id,
      createdAt: new Date().toISOString(),
      runs: payload.runs,
      fromResults,
      toResults,
      aggregate: {
        fromAvgScore,
        toAvgScore,
        fromAvgLatency,
        toAvgLatency,
        winner:
          toAvgScore > fromAvgScore
            ? "to"
            : toAvgScore < fromAvgScore
              ? "from"
              : "tie"
      }
    };

    await savePromptTest(id, test);

    return NextResponse.json({ test }, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Invalid test payload.", details: error.flatten() },
        { status: 400 }
      );
    }

    return NextResponse.json({ error: "Failed to run A/B test." }, { status: 500 });
  }
}
