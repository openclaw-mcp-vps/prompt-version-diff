import Link from "next/link";

import type { PromptVersion } from "@/lib/types";

interface VersionHistoryProps {
  projectId: string;
  versions: PromptVersion[];
}

export function VersionHistory({ projectId, versions }: VersionHistoryProps) {
  if (versions.length === 0) {
    return (
      <div className="card p-5">
        <h2 className="text-lg font-semibold">Version History</h2>
        <p className="mt-2 text-sm text-[#8b949e]">
          No versions yet. Commit your first prompt iteration to start tracking changes.
        </p>
      </div>
    );
  }

  return (
    <div className="card p-5">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-lg font-semibold">Version History</h2>
        <Link
          href={`/projects/${projectId}/versions`}
          className="text-sm text-[#58a6ff] transition hover:text-[#79c0ff]"
        >
          View full history
        </Link>
      </div>
      <ul className="mt-4 space-y-3">
        {versions.slice(0, 8).map((version, index) => {
          const previous = versions[index + 1];

          return (
            <li key={version.id} className="rounded-lg border border-[#30363d] bg-[#111827]/45 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-medium text-[#f0f6fc]">{version.message}</p>
                <p className="font-mono text-xs text-[#8b949e]">{new Date(version.createdAt).toLocaleString()}</p>
              </div>
              <p className="mt-2 text-xs uppercase tracking-[0.15em] text-[#8b949e]">
                {version.model} • temp {version.temperature} • {version.author}
              </p>
              {previous ? (
                <Link
                  href={`/projects/${projectId}/diff/${previous.id}/${version.id}`}
                  className="mt-3 inline-flex text-sm text-[#58a6ff] transition hover:text-[#79c0ff]"
                >
                  Compare with previous version
                </Link>
              ) : null}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
