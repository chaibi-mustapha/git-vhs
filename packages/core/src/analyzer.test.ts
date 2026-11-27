import { describe, expect, it } from 'vitest';
import {
  PRESET_GIT_TAPES,
  analyzeGitVHSTape,
  parseGitHubRepoInput,
  parseGitVHSTapeJson,
  scrubCommitRange,
  type GitVHSTape
} from './index.js';

describe('@git-vhs/core 4-track forensic analyzer', () => {
  it('detects Ghost Secrets committed in an early frame and deleted in a later frame (LAB-01)', () => {
    const labTape = PRESET_GIT_TAPES[0];
    expect(labTape.header.isSimulatedLab).toBe(true);

    const report = analyzeGitVHSTape(labTape);
    expect(report.overallSeverity).toBe('CRITICAL');
    expect(report.ghostSecretsCount).toBe(1);
    expect(report.primarySuspectFrameIndex).toBe(2);
    expect(report.primarySuspectSha).toBe('9c33e2f');

    const frame2Anomalies = report.frameSignals[2].track4Anomalies;
    expect(frame2Anomalies.some((a) => a.type === 'GHOST_SECRET_LEAK')).toBe(true);
    expect(frame2Anomalies[0].removedInLaterSha).toBe('ad44f30');
    expect(report.remediationCommands).toContain('git filter-repo');
  });

  it('includes real pre-recorded GitHub repositories for GH-02 (sindresorhus/ky) and GH-03 (expressjs/express)', () => {
    const kyTape = PRESET_GIT_TAPES[1];
    const expressTape = PRESET_GIT_TAPES[2];

    expect(kyTape.header.isSimulatedLab).toBeFalsy();
    expect(kyTape.header.repoSlug).toBe('sindresorhus/ky');
    expect(kyTape.header.repoUrl).toBe('https://github.com/sindresorhus/ky');
    expect(kyTape.frames.length).toBeGreaterThanOrEqual(6);

    expect(expressTape.header.isSimulatedLab).toBeFalsy();
    expect(expressTape.header.repoSlug).toBe('expressjs/express');
    expect(expressTape.header.repoUrl).toBe('https://github.com/expressjs/express');
    expect(expressTape.frames.length).toBeGreaterThanOrEqual(6);

    const kyReport = analyzeGitVHSTape(kyTape);
    const expressReport = analyzeGitVHSTape(expressTape);
    expect(kyReport.frameSignals).toHaveLength(kyTape.frames.length);
    expect(expressReport.frameSignals).toHaveLength(expressTape.frames.length);
  });

  it('detects deleted regression tests, SQL injection interpolation, eval(), and file churn hotspots', () => {
    const syntheticTape: GitVHSTape = {
      formatVersion: '1.0',
      header: {
        tapeId: 'unit-sql-churn',
        repoSlug: 'acme/gateway',
        repoUrl: 'https://github.com/acme/gateway',
        branch: 'main',
        recordedAtIso: '2026-11-27T00:00:00.000Z',
        cassetteTitle: 'acme/gateway',
        subtitle: 'Unit test fixture',
        tapeGrade: 'PRO-HI-FI',
        accentStripe: 'emerald',
        isSimulatedLab: true
      },
      frames: [
        {
          index: 0,
          sha: '1111111000000000000000000000000000000000',
          shortSha: '1111111',
          author: 'Dev',
          authorHandle: 'dev',
          committedAtIso: '2026-11-20T00:00:00.000Z',
          message: 'feat: initial query',
          files: [{ path: 'src/db.ts', status: 'added', additions: 10, deletions: 0 }],
          stats: { additions: 10, deletions: 0, filesChanged: 1 }
        },
        {
          index: 1,
          sha: '2222222000000000000000000000000000000000',
          shortSha: '2222222',
          author: 'Dev',
          authorHandle: 'dev',
          committedAtIso: '2026-11-21T00:00:00.000Z',
          message: 'perf: drop flaky lock spec and add dynamic query',
          files: [
            {
              path: 'src/db.ts',
              status: 'modified',
              additions: 4,
              deletions: 1,
              patch: "@@ -1,2 +1,4 @@\n+const sql = `SELECT * FROM accounts WHERE id = '${userId}'`;\n+eval(rawFilter);"
            },
            {
              path: 'tests/lock.spec.ts',
              status: 'deleted',
              additions: 0,
              deletions: 25,
              patch: "@@ -1,5 +0,0 @@\n-it('locks', () => { expect(1).toBe(1); });"
            }
          ],
          stats: { additions: 4, deletions: 26, filesChanged: 2 }
        },
        {
          index: 2,
          sha: '3333333000000000000000000000000000000000',
          shortSha: '3333333',
          author: 'Dev',
          authorHandle: 'dev',
          committedAtIso: '2026-11-22T00:00:00.000Z',
          message: 'hotfix: emergency rollback of broken query',
          files: [{ path: 'src/db.ts', status: 'modified', additions: 2, deletions: 2 }],
          stats: { additions: 2, deletions: 2, filesChanged: 1 }
        }
      ]
    };

    const report = analyzeGitVHSTape(syntheticTape);
    expect(report.topHotspotFiles[0]).toEqual({ path: 'src/db.ts', touches: 3 });
    expect(report.frameSignals[1].track4Anomalies.some((a) => a.type === 'TEST_DELETION')).toBe(true);
    expect(report.frameSignals[1].track4Anomalies.some((a) => a.type === 'DANGEROUS_CODE_PATTERN')).toBe(true);
    expect(report.frameSignals[2].track4Anomalies.some((a) => a.type === 'EMERGENCY_REVERT_OR_HOTFIX')).toBe(true);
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
