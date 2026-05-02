export interface DiffStats {
  totalLinesFrom: number;
  totalLinesTo: number;
  addedLines: number;
  removedLines: number;
  changedLines: number;
  unchangedLines: number;
  similarity: number;
}

function tokenizeLines(input: string): string[] {
  return input.replace(/\r\n/g, "\n").split("\n");
}

function lcsLength(a: string[], b: string[]): number {
  const dp = Array.from({ length: a.length + 1 }, () =>
    new Array<number>(b.length + 1).fill(0)
  );

  for (let i = 1; i <= a.length; i += 1) {
    for (let j = 1; j <= b.length; j += 1) {
      if (a[i - 1] === b[j - 1]) {
        dp[i][j] = dp[i - 1][j - 1] + 1;
      } else {
        dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]);
      }
    }
  }

  return dp[a.length][b.length];
}

export function calculateDiffStats(fromText: string, toText: string): DiffStats {
  const fromLines = tokenizeLines(fromText);
  const toLines = tokenizeLines(toText);
  const lcs = lcsLength(fromLines, toLines);

  const removedLines = fromLines.length - lcs;
  const addedLines = toLines.length - lcs;
  const changedLines = Math.min(addedLines, removedLines);
  const unchangedLines = lcs;

  const maxLines = Math.max(fromLines.length, toLines.length, 1);
  const similarity = Math.max(0, Math.min(100, Math.round((unchangedLines / maxLines) * 100)));

  return {
    totalLinesFrom: fromLines.length,
    totalLinesTo: toLines.length,
    addedLines,
    removedLines,
    changedLines,
    unchangedLines,
    similarity
  };
}
