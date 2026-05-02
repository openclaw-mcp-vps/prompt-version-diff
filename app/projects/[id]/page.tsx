import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import { PromptEditor } from "@/components/PromptEditor";
import { VersionHistory } from "@/components/VersionHistory";
import { getProject } from "@/lib/git-operations";
import { hasAccessCookie } from "@/lib/paywall";

export const dynamic = "force-dynamic";

interface ProjectPageProps {
  params: Promise<{ id: string }>;
}

const defaultPrompt = `You are a senior AI assistant supporting customer operations.

Goals:
1. Resolve the user's request accurately.
2. Keep response concise and friendly.
3. State assumptions and next actions explicitly.

Constraints:
- Do not invent policy details.
- Ask one clarifying question when critical context is missing.
- End with a short bullet list of next steps.`;

export default async function ProjectPage({ params }: ProjectPageProps) {
  const canAccess = await hasAccessCookie();
  if (!canAccess) {
    redirect("/dashboard");
  }

  const { id } = await params;
  const project = await getProject(id);

  if (!project) {
    notFound();
  }

  const latestVersion = project.versions[0];

  return (
    <main className="mx-auto w-full max-w-6xl space-y-6 px-4 py-10 sm:px-6">
      <section className="card p-6 sm:p-7">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold">{project.name}</h1>
            <p className="mt-2 max-w-3xl text-sm text-[#8b949e]">{project.description}</p>
          </div>
          <div className="flex flex-wrap gap-2 text-sm">
            <Link
              href={`/projects/${project.id}/versions`}
              className="rounded-md border border-[#30363d] px-3 py-1.5 text-[#c9d1d9] hover:border-[#58a6ff] hover:text-[#58a6ff]"
            >
              Versions
            </Link>
            <Link
              href={`/projects/${project.id}/test`}
              className="rounded-md border border-[#30363d] px-3 py-1.5 text-[#c9d1d9] hover:border-[#58a6ff] hover:text-[#58a6ff]"
            >
              A/B Test
            </Link>
          </div>
        </div>
        {latestVersion ? (
          <div className="mt-5 grid gap-3 sm:grid-cols-3">
            <div className="metric">
              <p className="text-xs uppercase tracking-[0.14em] text-[#8b949e]">Latest commit</p>
              <p className="mt-1 text-sm font-semibold">{latestVersion.message}</p>
            </div>
            <div className="metric">
              <p className="text-xs uppercase tracking-[0.14em] text-[#8b949e]">Model</p>
              <p className="mt-1 text-sm font-semibold">{latestVersion.model}</p>
            </div>
            <div className="metric">
              <p className="text-xs uppercase tracking-[0.14em] text-[#8b949e]">Total versions</p>
              <p className="mt-1 text-sm font-semibold">{project.versions.length}</p>
            </div>
          </div>
        ) : null}
      </section>

      <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
        <PromptEditor
          projectId={project.id}
          initialPrompt={latestVersion?.prompt ?? defaultPrompt}
          defaultModel={latestVersion?.model ?? "gpt-4.1-mini"}
          defaultTemperature={latestVersion?.temperature ?? 0.4}
        />
        <VersionHistory projectId={project.id} versions={project.versions} />
      </div>
    </main>
  );
}
