import Link from "next/link";

import { NewProjectForm } from "@/components/NewProjectForm";
import { UnlockAccessForm } from "@/components/UnlockAccessForm";
import { listProjects } from "@/lib/git-operations";
import { hasAccessCookie } from "@/lib/paywall";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const hasAccess = await hasAccessCookie();
  const buyHref = process.env.NEXT_PUBLIC_STRIPE_PAYMENT_LINK ?? "";

  if (!hasAccess) {
    return (
      <main className="mx-auto w-full max-w-5xl px-4 py-12 sm:px-6">
        <section className="card p-8">
          <h1 className="text-3xl font-bold">Your Prompt Workspace Is Locked</h1>
          <p className="mt-4 max-w-2xl text-[#c9d1d9]">
            Prompt Version Diff is a paid tool. Complete checkout, then unlock access with your
            purchase email to enable project creation, prompt commits, visual diffs, and A/B tests.
          </p>
          <a
            href={buyHref}
            className="mt-6 inline-flex rounded-lg bg-[#2f81f7] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#1f6feb]"
          >
            Buy Access - $25/mo
          </a>
          <UnlockAccessForm />
        </section>
      </main>
    );
  }

  const projects = await listProjects();
  const totals = projects.reduce(
    (acc, project) => {
      acc.versions += project.versions.length;
      acc.tests += project.tests.length;
      return acc;
    },
    { versions: 0, tests: 0 }
  );

  return (
    <main className="mx-auto w-full max-w-6xl space-y-8 px-4 py-10 sm:px-6">
      <section className="card p-6 sm:p-8">
        <h1 className="text-3xl font-bold">Prompt Engineering Dashboard</h1>
        <p className="mt-2 text-sm text-[#8b949e]">
          Track changes like code: commit prompts, compare diffs, and validate improvements with
          controlled A/B evaluations.
        </p>
        <div className="mt-6 grid gap-3 sm:grid-cols-3">
          <div className="metric">
            <p className="text-xs uppercase tracking-[0.14em] text-[#8b949e]">Projects</p>
            <p className="mt-1 text-2xl font-semibold">{projects.length}</p>
          </div>
          <div className="metric">
            <p className="text-xs uppercase tracking-[0.14em] text-[#8b949e]">Prompt versions</p>
            <p className="mt-1 text-2xl font-semibold">{totals.versions}</p>
          </div>
          <div className="metric">
            <p className="text-xs uppercase tracking-[0.14em] text-[#8b949e]">A/B tests</p>
            <p className="mt-1 text-2xl font-semibold">{totals.tests}</p>
          </div>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-[1.1fr_1fr]">
        <NewProjectForm />
        <section className="card p-5">
          <h2 className="text-lg font-semibold">Recent projects</h2>
          {projects.length === 0 ? (
            <p className="mt-3 text-sm text-[#8b949e]">
              Start with your highest-volume prompt workflow. The first project should target a use
              case where small wording changes have measurable user impact.
            </p>
          ) : (
            <ul className="mt-4 space-y-3">
              {projects.map((project) => (
                <li key={project.id} className="rounded-lg border border-[#30363d] bg-[#111827]/45 p-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h3 className="font-semibold text-[#f0f6fc]">{project.name}</h3>
                      <p className="mt-1 text-sm text-[#8b949e]">{project.description}</p>
                    </div>
                    <span className="rounded-md border border-[#30363d] px-2 py-1 text-xs text-[#8b949e]">
                      {project.versions.length} versions
                    </span>
                  </div>
                  <div className="mt-4 flex flex-wrap gap-3 text-sm">
                    <Link href={`/projects/${project.id}`} className="text-[#58a6ff] hover:text-[#79c0ff]">
                      Open project
                    </Link>
                    <Link
                      href={`/projects/${project.id}/versions`}
                      className="text-[#58a6ff] hover:text-[#79c0ff]"
                    >
                      Version history
                    </Link>
                    <Link href={`/projects/${project.id}/test`} className="text-[#58a6ff] hover:text-[#79c0ff]">
                      Run test
                    </Link>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </main>
  );
}
