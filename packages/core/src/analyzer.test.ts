import { describe, expect, it } from 'vitest';
import {
  PRESET_GIT_TAPES,
  analyzeGitVHSTape,
  parseGitHubRepoInput,
  parseGitVHSTapeJson,
  scrubCommitRange
} from './index.js';

describe('@git-vhs/core 4-track forensic analyzer', () => {
  it('detects Ghost Secrets committed in an early frame and deleted in a later frame', () => {
    const stripeTape = PRESET_GIT_TAPES[0];
    const report = analyzeGitVHSTape(stripeTape);

    expect(report.overallSeverity).toBe('CRITICAL');
    expect(report.ghostSecretsCount).toBe(1);
    expect(report.primarySuspectFrameIndex).toBe(2);
    expect(report.primarySuspectSha).toBe('9c33e2f');

    const frame2Anomalies = report.frameSignals[2].track4Anomalies;
    expect(frame2Anomalies.some((a) => a.type === 'GHOST_SECRET_LEAK')).toBe(true);
    expect(frame2Anomalies[0].removedInLaterSha).toBe('ad44f30');
    expect(report.remediationCommands).toContain('git filter-repo');
  });

  it('detects deleted concurrency regression tests and file churn hotspots', () => {
    const ledgerTape = PRESET_GIT_TAPES[1];
    const report = analyzeGitVHSTape(ledgerTape);

    expect(report.overallSeverity).toBe('WARNING');
    expect(report.topHotspotFiles[0]).toEqual({
      path: 'src/ledger/transfer.ts',
      touches: 5
    });

    const suspectAnomalies = report.frameSignals[2].track4Anomalies;
    expect(suspectAnomalies.some((a) => a.type === 'TEST_DELETION')).toBe(true);
    expect(report.frameSignals[4].track4Anomalies.some((a) => a.type === 'EMERGENCY_REVERT_OR_HOTFIX')).toBe(true);
  });

  it('detects SQL injection interpolation, eval(), and untested mega-commits', () => {
    const gatewayTape = PRESET_GIT_TAPES[2];
    const report = analyzeGitVHSTape(gatewayTape);

    const frame2 = report.frameSignals[2];
    expect(frame2.track4Anomalies.some((a) => a.type === 'DANGEROUS_CODE_PATTERN')).toBe(true);
    expect(frame2.track4Anomalies.some((a) => a.type === 'UNLINTED_MEGA_COMMIT')).toBe(true);
    expect(frame2.track3Infra.categories).toContain('SQL');
    expect(frame2.track3Infra.categories).toContain('AUTH');
  });

  it('parses shorthand and full GitHub URLs with optional branches', () => {
    expect(parseGitHubRepoInput('expressjs/express')).toEqual({
      owner: 'expressjs',
      repo: 'express',
      branch: undefined
    });

    expect(parseGitHubRepoInput('https://github.com/vitejs/vite/tree/main/')).toEqual({
      owner: 'vitejs',
      repo: 'vite',
      branch: 'main'
    });
  });

  it('round-trips JSON cassettes and scrubs commit ranges', () => {
    const serialized = JSON.stringify(PRESET_GIT_TAPES[0]);
    const parsed = parseGitVHSTapeJson(serialized);
    const slice = scrubCommitRange(parsed, 1, 3);
    expect(slice.items).toHaveLength(3);
    expect(slice.items[1].frame.shortSha).toBe('9c33e2f');
  });
});
