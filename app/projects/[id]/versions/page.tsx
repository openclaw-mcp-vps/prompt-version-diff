import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import { getProject, listProjectVersions } from "@/lib/git-operations";
import { hasAccessCookie } from "@/lib/paywall";

export const dynamic = "force-dynamic";

interface ProjectVersionsPageProps {
  params: Promise<{ id: string }>;
}

export default async function ProjectVersionsPage({ params }: ProjectVersionsPageProps) {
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

  return (
    <main className="mx-auto w-full max-w-5xl space-y-5 px-4 py-10 sm:px-6">
      <section className="card p-6">
        <h1 className="text-2xl font-bold">{project.name} - Version History</h1>
        <p className="mt-2 text-sm text-[#8b949e]">
          Review prompt evolution over time, then compare versions before shipping to production.
        </p>
      </section>

      {versions.length === 0 ? (
        <section className="card p-6 text-sm text-[#8b949e]">
          No versions yet. Go back to the project page and commit your first prompt.
        </section>
      ) : (
        <section className="space-y-3">
          {versions.map((version, index) => {
            const previous = versions[index + 1];

            return (
              <article key={version.id} className="card p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="font-semibold text-[#f0f6fc]">{version.message}</h2>
                    <p className="mt-1 text-xs uppercase tracking-[0.15em] text-[#8b949e]">
                      {version.model} • temp {version.temperature} • {version.author}
                    </p>
                  </div>
                  <p className="font-mono text-xs text-[#8b949e]">{new Date(version.createdAt).toLocaleString()}</p>
                </div>

                <pre className="mt-4 max-h-64 overflow-auto rounded-lg border border-[#30363d] bg-[#0d1117] p-3 text-xs text-[#c9d1d9]">
                  {version.prompt}
                </pre>

                <div className="mt-4 flex flex-wrap gap-3 text-sm">
                  {previous ? (
                    <Link
                      href={`/projects/${project.id}/diff/${previous.id}/${version.id}`}
                      className="text-[#58a6ff] hover:text-[#79c0ff]"
                    >
                      Compare with previous
                    </Link>
                  ) : null}
                  <Link
                    href={`/projects/${project.id}/test`}
                    className="text-[#58a6ff] hover:text-[#79c0ff]"
                  >
                    Test this version
                  </Link>
                </div>
              </article>
            );
          })}
        </section>
      )}
    </main>
  );
}
