import { notFound, redirect } from "next/navigation";

import { TestRunner } from "@/components/TestRunner";
import { getProject, listProjectVersions, listPromptTests } from "@/lib/git-operations";
import { hasAccessCookie } from "@/lib/paywall";

export const dynamic = "force-dynamic";

interface ProjectTestPageProps {
  params: Promise<{ id: string }>;
}

export default async function ProjectTestPage({ params }: ProjectTestPageProps) {
  const canAccess = await hasAccessCookie();
  if (!canAccess) {
    redirect("/dashboard");
  }

  const { id } = await params;
  const project = await getProject(id);

  if (!project) {
    notFound();
  }

  const versions = await listProjectVersions(id);
  const tests = await listPromptTests(id);

  return (
    <main className="mx-auto w-full max-w-6xl space-y-6 px-4 py-10 sm:px-6">
      <section className="card p-6">
        <h1 className="text-3xl font-bold">Prompt A/B Testing</h1>
        <p className="mt-2 text-sm text-[#8b949e]">
          Project: {project.name}. Compare two committed prompt versions against the same input and
          track quality score and latency impact.
        </p>
      </section>

      <TestRunner projectId={id} versions={versions} initialTests={tests} />
    </main>
  );
}
