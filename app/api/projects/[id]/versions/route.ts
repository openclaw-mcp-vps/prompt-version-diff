import { NextResponse } from "next/server";
import { z } from "zod";

import {
  commitPromptVersion,
  getProject,
  listProjectVersions
} from "@/lib/git-operations";

const commitVersionSchema = z.object({
  prompt: z.string().min(10).max(20000),
  message: z.string().min(5).max(240),
  model: z.string().min(2).max(100),
  temperature: z.number().min(0).max(2),
  author: z.string().min(1).max(60).optional()
});

interface Context {
  params: Promise<{ id: string }>;
}

export async function GET(_request: Request, context: Context) {
  try {
    const { id } = await context.params;
    const project = await getProject(id);

    if (!project) {
      return NextResponse.json({ error: "Project not found." }, { status: 404 });
    }

    const versions = await listProjectVersions(id);
    return NextResponse.json({ project, versions });
  } catch {
    return NextResponse.json({ error: "Failed to fetch versions." }, { status: 500 });
  }
}

export async function POST(request: Request, context: Context) {
  try {
    const { id } = await context.params;
    const project = await getProject(id);

    if (!project) {
      return NextResponse.json({ error: "Project not found." }, { status: 404 });
    }

    const payload = commitVersionSchema.parse(await request.json());

    const version = await commitPromptVersion({
      projectId: id,
      prompt: payload.prompt,
      message: payload.message,
      model: payload.model,
      temperature: payload.temperature,
      author: payload.author
    });

    return NextResponse.json({ version }, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Invalid version payload.", details: error.flatten() },
        { status: 400 }
      );
    }

    return NextResponse.json({ error: "Failed to commit version." }, { status: 500 });
  }
}
