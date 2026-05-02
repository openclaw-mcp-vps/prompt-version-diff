import { randomUUID } from "node:crypto";

import type { Project, PromptTest, PromptVersion } from "@/lib/types";
import { updateStore, readStore } from "@/lib/store";

interface CreateProjectInput {
  name: string;
  description: string;
}

interface CommitPromptInput {
  projectId: string;
  prompt: string;
  message: string;
  model: string;
  temperature: number;
  author?: string;
}

function nowIso() {
  return new Date().toISOString();
}

function requireProject(project: Project | undefined): Project {
  if (!project) {
    throw new Error("Project not found.");
  }
  return project;
}

export async function listProjects() {
  const store = await readStore();
  return store.projects.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export async function getProject(projectId: string) {
  const store = await readStore();
  return store.projects.find((project) => project.id === projectId) ?? null;
}

export async function createProject(input: CreateProjectInput) {
  return updateStore((store) => {
    const createdAt = nowIso();
    const project: Project = {
      id: randomUUID(),
      name: input.name,
      description: input.description,
      createdAt,
      updatedAt: createdAt,
      versions: [],
      tests: []
    };

    store.projects.push(project);
    return project;
  });
}

export async function commitPromptVersion(input: CommitPromptInput) {
  return updateStore((store) => {
    const project = requireProject(store.projects.find((item) => item.id === input.projectId));

    const version: PromptVersion = {
      id: randomUUID(),
      prompt: input.prompt,
      message: input.message,
      model: input.model,
      temperature: input.temperature,
      author: input.author ?? "Owner",
      createdAt: nowIso()
    };

    project.versions.unshift(version);
    project.updatedAt = nowIso();

    return version;
  });
}

export async function listProjectVersions(projectId: string) {
  const project = await getProject(projectId);
  if (!project) {
    throw new Error("Project not found.");
  }

  return project.versions.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function getVersion(projectId: string, versionId: string) {
  const project = await getProject(projectId);
  if (!project) {
    return null;
  }

  return project.versions.find((version) => version.id === versionId) ?? null;
}

export async function savePromptTest(projectId: string, test: PromptTest) {
  return updateStore((store) => {
    const project = requireProject(store.projects.find((item) => item.id === projectId));
    project.tests.unshift(test);
    project.updatedAt = nowIso();
    return test;
  });
}

export async function listPromptTests(projectId: string) {
  const project = await getProject(projectId);
  if (!project) {
    throw new Error("Project not found.");
  }

  return project.tests.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}
