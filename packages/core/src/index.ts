import { analyzeGitVHSTape } from './analyzer.js';
import type { CommitFrame, FrameTrackTelemetry, GitVHSTape } from './types.js';

export * from './types.js';
export * from './analyzer.js';
export * from './githubImporter.js';
export * from './presets.js';

export interface ScrubbedCommitSlice {
  fromIndex: number;
  toIndex: number;
  items: Array<{
    frame: CommitFrame;
    telemetry: FrameTrackTelemetry;
  }>;
}

export function scrubCommitRange(
  tape: GitVHSTape,
  fromIndex: number,
  toIndex: number
): ScrubbedCommitSlice {
  const report = analyzeGitVHSTape(tape);
  const lo = Math.max(0, Math.min(fromIndex, toIndex));
  const hi = Math.min(tape.frames.length - 1, Math.max(fromIndex, toIndex));
  const items = [];
  for (let i = lo; i <= hi; i++) {
    items.push({
      frame: tape.frames[i],
      telemetry: report.frameSignals[i]
    });
  }
  return { fromIndex: lo, toIndex: hi, items };
}
