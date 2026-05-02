"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";

import type { PromptTest } from "@/lib/types";

interface TestResultsProps {
  tests: PromptTest[];
}

export function TestResults({ tests }: TestResultsProps) {
  if (tests.length === 0) {
    return (
      <div className="card p-5">
        <h2 className="text-lg font-semibold">A/B Test History</h2>
        <p className="mt-2 text-sm text-[#8b949e]">
          No tests yet. Run an A/B test to compare prompt performance and latency trends.
        </p>
      </div>
    );
  }

  const data = tests
    .slice(0, 10)
    .reverse()
    .map((test, index) => ({
      name: `Run ${index + 1}`,
      fromScore: test.aggregate.fromAvgScore,
      toScore: test.aggregate.toAvgScore,
      fromLatency: test.aggregate.fromAvgLatency,
      toLatency: test.aggregate.toAvgLatency
    }));

  return (
    <div className="card p-5">
      <h2 className="text-lg font-semibold">A/B Test History</h2>
      <div className="mt-5 h-[320px] w-full">
        <ResponsiveContainer>
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#30363d" />
            <XAxis dataKey="name" stroke="#8b949e" />
            <YAxis stroke="#8b949e" />
            <Tooltip
              contentStyle={{
                background: "#161b22",
                border: "1px solid #30363d",
                borderRadius: "10px",
                color: "#f0f6fc"
              }}
            />
            <Legend />
            <Bar dataKey="fromScore" name="From score" fill="#f85149" radius={[4, 4, 0, 0]} />
            <Bar dataKey="toScore" name="To score" fill="#3fb950" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <ul className="mt-6 space-y-3">
        {tests.slice(0, 5).map((test) => (
          <li key={test.id} className="rounded-lg border border-[#30363d] bg-[#111827]/40 p-3 text-sm">
            <p className="font-medium">
              Winner: {test.aggregate.winner === "from" ? "From version" : test.aggregate.winner === "to" ? "To version" : "Tie"}
            </p>
            <p className="mt-1 text-[#8b949e]">Input: {test.input.slice(0, 120)}{test.input.length > 120 ? "..." : ""}</p>
            <p className="mt-1 text-[#8b949e]">
              Scores {test.aggregate.fromAvgScore} vs {test.aggregate.toAvgScore} • Latency {test.aggregate.fromAvgLatency}ms vs {test.aggregate.toAvgLatency}ms
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}
