import { execFile } from 'node:child_process';
import { basename, resolve } from 'node:path';
import { promisify } from 'node:util';
import type { CommitFileChange, CommitFrame, FileChangeStatus, GitVHSTape } from '@git-vhs/core';

const execFileAsync = promisify(execFile);

async function runGit(repoDir: string, args: string[]): Promise<string> {
  const { stdout } = await execFileAsync('git', ['-C', repoDir, ...args], {
    maxBuffer: 12 * 1024 * 1024
  });
  return stdout;
}

function parsePatchByFile(diffText: string): Map<string, string> {
  const map = new Map<string, string>();
  const chunks = diffText.split(/^diff --git /m).slice(1);
  for (const chunk of chunks) {
    const headerLine = chunk.split('\n', 1)[0] ?? '';
    const bMatch = headerLine.match(/\sb\/(.+)$/);
    if (!bMatch) continue;
    const filePath = bMatch[1].trim();
    const hunkIdx = chunk.indexOf('@@');
    if (hunkIdx !== -1) {
      map.set(filePath, chunk.slice(hunkIdx, hunkIdx + 3000).trimEnd());
    }
  }
  return map;
}

export async function recordLocalGitRepository(
  targetDir: string,
  maxCommits = 15
): Promise<GitVHSTape> {
  const absDir = resolve(process.cwd(), targetDir);
  const clampedLimit = Math.min(40, Math.max(1, maxCommits));

  let branch = 'main';
  try {
    branch = (await runGit(absDir, ['rev-parse', '--abbrev-ref', 'HEAD'])).trim() || 'main';
  } catch {
    throw new Error(`Directory "${absDir}" is not a valid Git repository.`);
  }

  let repoUrl = `local://${basename(absDir)}`;
  let repoSlug = `local/${basename(absDir)}`;
  try {
    const remote = (await runGit(absDir, ['config', '--get', 'remote.origin.url'])).trim();
    if (remote) {
      repoUrl = remote;
      const slugMatch = remote.match(/[:/]([A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+?)(?:\.git)?$/);
      if (slugMatch) {
        repoSlug = slugMatch[1];
      }
    }
  } catch {
    // Local repo without origin remote is completely valid
  }

  const rawLog = await runGit(absDir, [
    'log',
    '-n',
    String(clampedLimit),
    '--reverse',
    '--date=iso-strict',
    '--format=__COMMIT__%n%H%n%h%n%an%n%ae%n%cI%n%s'
  ]);

  const entries = rawLog
    .split('__COMMIT__\n')
    .map((s) => s.trim())
    .filter(Boolean);

  const frames: CommitFrame[] = [];

  for (let idx = 0; idx < entries.length; idx++) {
    const lines = entries[idx].split('\n');
    const [sha = '', shortSha = '', author = 'dev', email = 'dev@local', committedAtIso = '', message = 'commit'] = lines;

    const statusOut = await runGit(absDir, ['show', '--name-status', '--format=', sha]);
    const numstatOut = await runGit(absDir, ['show', '--numstat', '--format=', sha]);
    const patchOut = await runGit(absDir, ['show', '--unified=2', '--format=', sha]);

    const statusMap = new Map<string, FileChangeStatus>();
    for (const row of statusOut.split('\n')) {
      const parts = row.trim().split('\t');
      if (parts.length < 2) continue;
      const code = parts[0][0];
      const filePath = parts[parts.length - 1];
      const st: FileChangeStatus =
        code === 'A' ? 'added' : code === 'D' ? 'deleted' : code === 'R' ? 'renamed' : 'modified';
      statusMap.set(filePath, st);
    }

    const patchMap = parsePatchByFile(patchOut);
    const files: CommitFileChange[] = [];
    let totalAdd = 0;
    let totalDel = 0;

    for (const row of numstatOut.split('\n')) {
      const parts = row.trim().split('\t');
      if (parts.length < 3) continue;
      const add = parts[0] === '-' ? 0 : Number.parseInt(parts[0], 10) || 0;
      const del = parts[1] === '-' ? 0 : Number.parseInt(parts[1], 10) || 0;
      const filePath = parts.slice(2).join('\t');
      totalAdd += add;
      totalDel += del;
      files.push({
        path: filePath,
        status: statusMap.get(filePath) ?? 'modified',
        additions: add,
        deletions: del,
        patch: patchMap.get(filePath)
      });
    }

    frames.push({
      index: idx,
      sha,
      shortSha,
      author,
      authorHandle: email.split('@')[0] || author.toLowerCase().replace(/\s+/g, ''),
      committedAtIso: committedAtIso || new Date().toISOString(),
      message,
      files,
      stats: {
        additions: totalAdd,
        deletions: totalDel,
        filesChanged: files.length
      }
    });
  }

  return {
    formatVersion: '1.0',
    header: {
      tapeId: `local-${basename(absDir).toLowerCase().replace(/[^a-z0-9-]+/g, '-')}`,
      repoSlug,
      repoUrl,
      branch,
      recordedAtIso: new Date().toISOString(),
      cassetteTitle: repoSlug,
      subtitle: `Local Git Tape · ${frames.length} commits on ${branch}`,
      tapeGrade: 'T-120 PRO',
      accentStripe: 'amber'
    },
    frames
  };
}
