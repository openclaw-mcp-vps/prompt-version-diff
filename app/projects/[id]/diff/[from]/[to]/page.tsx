import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import { DiffViewer } from "@/components/DiffViewer";
import { calculateDiffStats } from "@/lib/diff-engine";
import { getProject, getVersion } from "@/lib/git-operations";
import { hasAccessCookie } from "@/lib/paywall";

export const dynamic = "force-dynamic";

interface DiffPageProps {
  params: Promise<{ id: string; from: string; to: string }>;
}

export default async function ProjectDiffPage({ params }: DiffPageProps) {
  const canAccess = await hasAccessCookie();
  if (!canAccess) {
    redirect("/dashboard");
  }

  const { id, from, to } = await params;

  const project = await getProject(id);
  if (!project) {
    notFound();
  }

  const fromVersion = await getVersion(id, from);
  const toVersion = await getVersion(id, to);

  if (!fromVersion || !toVersion) {
    notFound();
  }

  const stats = calculateDiffStats(fromVersion.prompt, toVersion.prompt);

  return (
    <main className="mx-auto w-full max-w-6xl space-y-6 px-4 py-10 sm:px-6">
      <section className="card p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold">Prompt Diff</h1>
            <p className="mt-2 text-sm text-[#8b949e]">{project.name}</p>
          </div>
          <Link
            href={`/projects/${id}/versions`}
            className="rounded-md border border-[#30363d] px-3 py-1.5 text-sm text-[#c9d1d9] hover:border-[#58a6ff] hover:text-[#58a6ff]"
          >
            Back to versions
          </Link>
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-5">
          <div className="metric">
            <p className="text-xs uppercase tracking-[0.14em] text-[#8b949e]">Similarity</p>
            <p className="mt-1 text-lg font-semibold">{stats.similarity}%</p>
          </div>
          <div className="metric">
            <p className="text-xs uppercase tracking-[0.14em] text-[#8b949e]">Added</p>
            <p className="mt-1 text-lg font-semibold text-[#3fb950]">+{stats.addedLines}</p>
          </div>
          <div className="metric">
            <p className="text-xs uppercase tracking-[0.14em] text-[#8b949e]">Removed</p>
            <p className="mt-1 text-lg font-semibold text-[#f85149]">-{stats.removedLines}</p>
          </div>
          <div className="metric">
            <p className="text-xs uppercase tracking-[0.14em] text-[#8b949e]">From lines</p>
            <p className="mt-1 text-lg font-semibold">{stats.totalLinesFrom}</p>
          </div>
          <div className="metric">
            <p className="text-xs uppercase tracking-[0.14em] text-[#8b949e]">To lines</p>
            <p className="mt-1 text-lg font-semibold">{stats.totalLinesTo}</p>
          </div>
        </div>
      </section>

      <section className="card p-5">
        <div className="mb-4 grid gap-3 sm:grid-cols-2">
          <div className="rounded-lg border border-[#30363d] bg-[#111827]/40 p-3 text-sm">
            <p className="text-xs uppercase tracking-[0.14em] text-[#8b949e]">From</p>
            <p className="mt-1 font-semibold">{fromVersion.message}</p>
          </div>
          <div className="rounded-lg border border-[#30363d] bg-[#111827]/40 p-3 text-sm">
            <p className="text-xs uppercase tracking-[0.14em] text-[#8b949e]">To</p>
            <p className="mt-1 font-semibold">{toVersion.message}</p>
          </div>
        </div>
        <DiffViewer oldText={fromVersion.prompt} newText={toVersion.prompt} />
      </section>
    </main>
  );
}
