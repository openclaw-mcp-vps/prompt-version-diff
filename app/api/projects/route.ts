import { NextResponse } from "next/server";
import { z } from "zod";

import { createProject, listProjects } from "@/lib/git-operations";

const createProjectSchema = z.object({
  name: z.string().min(3).max(80),
  description: z.string().min(10).max(320)
});

export async function GET() {
  const projects = await listProjects();
  return NextResponse.json({ projects });
}

export async function POST(request: Request) {
  try {
    const payload = createProjectSchema.parse(await request.json());
    const project = await createProject(payload);
    return NextResponse.json({ project }, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Invalid project data.", details: error.flatten() },
        { status: 400 }
      );
    }

    return NextResponse.json({ error: "Failed to create project." }, { status: 500 });
  }
}
