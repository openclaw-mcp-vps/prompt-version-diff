import Anthropic from "@anthropic-ai/sdk";
import OpenAI from "openai";

import type { LLMProvider } from "@/lib/types";

interface RunPromptArgs {
  provider: LLMProvider;
  model: string;
  prompt: string;
  input: string;
  temperature?: number;
}

export interface RunPromptResult {
  output: string;
  latencyMs: number;
  tokens: number;
  provider: LLMProvider;
  model: string;
}

function sanitizeOutput(output: string): string {
  return output.trim() || "(No output returned by provider)";
}

function estimateTokens(text: string): number {
  return Math.ceil(text.length / 4);
}

function mockResponse(prompt: string, input: string, model: string): string {
  const head = prompt.split("\n").slice(0, 2).join(" ").slice(0, 140);
  return [
    "Mock provider output (configure OPENAI_API_KEY or ANTHROPIC_API_KEY for live calls).",
    `Model hint: ${model}`,
    `Prompt summary: ${head}`,
    `Input: ${input}`,
    "Response: The revised prompt improves structure, clarifies constraints, and adds measurable success criteria."
  ].join("\n\n");
}

export async function runPrompt({
  provider,
  model,
  prompt,
  input,
  temperature = 0.4
}: RunPromptArgs): Promise<RunPromptResult> {
  const start = Date.now();

  try {
    if (provider === "openai" && process.env.OPENAI_API_KEY) {
      const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
      const response = await client.responses.create({
        model,
        temperature,
        input: [
          {
            role: "system",
            content: [{ type: "input_text", text: prompt }]
          },
          {
            role: "user",
            content: [{ type: "input_text", text: input }]
          }
        ]
      });

      const output = sanitizeOutput(response.output_text ?? "");
      const tokens = response.usage?.total_tokens ?? estimateTokens(output);

      return {
        output,
        latencyMs: Date.now() - start,
        tokens,
        provider,
        model
      };
    }

    if (provider === "anthropic" && process.env.ANTHROPIC_API_KEY) {
      const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
      const response = await client.messages.create({
        model,
        temperature,
        max_tokens: 1024,
        system: prompt,
        messages: [{ role: "user", content: input }]
      });

      const textOutput = response.content
        .map((block) => ("text" in block ? block.text : ""))
        .join("\n")
        .trim();

      const output = sanitizeOutput(textOutput);
      const tokens = response.usage.input_tokens + response.usage.output_tokens;

      return {
        output,
        latencyMs: Date.now() - start,
        tokens,
        provider,
        model
      };
    }

    const fallbackOutput = mockResponse(prompt, input, model);
    return {
      output: fallbackOutput,
      latencyMs: Date.now() - start,
      tokens: estimateTokens(fallbackOutput),
      provider: "mock",
      model
    };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : "Unknown provider error";
    const fallbackOutput = [
      "Provider call failed; fallback output used.",
      `Error: ${errorMessage}`,
      mockResponse(prompt, input, model)
    ].join("\n\n");

    return {
      output: fallbackOutput,
      latencyMs: Date.now() - start,
      tokens: estimateTokens(fallbackOutput),
      provider: "mock",
      model
    };
  }
}
