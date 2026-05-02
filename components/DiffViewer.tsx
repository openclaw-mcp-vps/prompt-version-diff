"use client";

import ReactDiffViewer from "react-diff-viewer-continued";

interface DiffViewerProps {
  oldText: string;
  newText: string;
}

export function DiffViewer({ oldText, newText }: DiffViewerProps) {
  return (
    <div className="overflow-x-auto rounded-xl border border-[#30363d] bg-[#0d1117] p-3">
      <ReactDiffViewer
        oldValue={oldText}
        newValue={newText}
        splitView
        useDarkTheme
        showDiffOnly={false}
        leftTitle="From"
        rightTitle="To"
      />
    </div>
  );
}
