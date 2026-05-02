export type LLMProvider = "openai" | "anthropic" | "mock";

export interface PromptVersion {
  id: string;
  prompt: string;
  message: string;
  model: string;
  temperature: number;
  author: string;
  createdAt: string;
}

export interface PromptTestRun {
  run: number;
  versionId: string;
  output: string;
  latencyMs: number;
  tokens: number;
  score: number;
  provider: LLMProvider;
  model: string;
}

export interface PromptTest {
  id: string;
  projectId: string;
  input: string;
  fromVersionId: string;
  toVersionId: string;
  createdAt: string;
  runs: number;
  fromResults: PromptTestRun[];
  toResults: PromptTestRun[];
  aggregate: {
    fromAvgScore: number;
    toAvgScore: number;
    fromAvgLatency: number;
    toAvgLatency: number;
    winner: "from" | "to" | "tie";
  };
}

export interface Project {
  id: string;
  name: string;
  description: string;
  createdAt: string;
  updatedAt: string;
  versions: PromptVersion[];
  tests: PromptTest[];
}

export interface PurchaseRecord {
  id: string;
  email: string;
  source: "stripe" | "manual";
  status: "active" | "refunded";
  createdAt: string;
}

export interface StoreData {
  projects: Project[];
  purchases: PurchaseRecord[];
}
