import type { CommitFileChange, CommitFrame, FileChangeStatus, GitVHSTape } from './types.js';

export interface ParsedGitHubTarget {
  owner: string;
  repo: string;
  branch?: string;
}

export class GitHubRateLimitError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'GitHubRateLimitError';
  }
}

export function parseGitHubRepoInput(rawInput: string): ParsedGitHubTarget {
  const cleaned = rawInput.trim().replace(/\.git$/i, '').replace(/\/+$/, '');
  if (!cleaned) {
    throw new Error('Enter a GitHub repository such as "expressjs/express" or "https://github.com/vitejs/vite".');
  }

  // Full URL: https://github.com/owner/repo or https://github.com/owner/repo/tree/branch
  const urlMatch = cleaned.match(
    /^(?:https?:\/\/)?(?:www\.)?github\.com\/([A-Za-z0-9_.-]+)\/([A-Za-z0-9_.-]+)(?:\/tree\/([^/?#]+))?/i
  );
  if (urlMatch) {
    return {
      owner: urlMatch[1],
      repo: urlMatch[2],
      branch: urlMatch[3] ? decodeURIComponent(urlMatch[3]) : undefined
    };
  }

  // Shorthand: owner/repo or owner/repo@branch
  const shortMatch = cleaned.match(/^([A-Za-z0-9_.-]+)\/([A-Za-z0-9_.-]+)(?:@([^\s]+))?$/);
  if (shortMatch) {
    return {
      owner: shortMatch[1],
      repo: shortMatch[2],
      branch: shortMatch[3]
    };
  }

  throw new Error(
    `Could not parse "${rawInput}". Use "owner/repo" (e.g. vitejs/vite) or a full https://github.com/owner/repo URL.`
  );
}

interface GitHubCommitListItem {
  sha: string;
  commit: {
    message: string;
    author?: {
      name?: string;
      date?: string;
    };
  };
  author?: {
    login?: string;
  } | null;
}

interface GitHubCommitDetail extends GitHubCommitListItem {
  stats?: {
    additions?: number;
    deletions?: number;
    total?: number;
  };
  files?: Array<{
    filename: string;
    status?: string;
    additions?: number;
    deletions?: number;
    patch?: string;
  }>;
}

const memoryTapeCache = new Map<string, GitVHSTape>();

function normalizeStatus(status: string | undefined): FileChangeStatus {
  if (status === 'added') return 'added';
  if (status === 'removed' || status === 'deleted') return 'deleted';
  if (status === 'renamed') return 'renamed';
  return 'modified';
}

export interface FetchGitHubOptions {
  limit?: number;
  token?: string;
  onProgress?: (statusText: string) => void;
}

export async function fetchGitHubRepoTape(
  repoInput: string,
  options: FetchGitHubOptions = {}
): Promise<GitVHSTape> {
  const { owner, repo, branch } = parseGitHubRepoInput(repoInput);
  const limit = Math.min(24, Math.max(4, options.limit ?? 12));
  const cacheKey = `${owner.toLowerCase()}/${repo.toLowerCase()}@${branch ?? 'HEAD'}:${limit}`;

  if (memoryTapeCache.has(cacheKey)) {
    options.onProgress?.(`Loaded cached cassette for ${owner}/${repo}`);
    return memoryTapeCache.get(cacheKey)!;
  }

  const headers: Record<string, string> = {
    Accept: 'application/vnd.github+json'
  };
  if (options.token?.trim()) {
    headers.Authorization = `Bearer ${options.token.trim()}`;
  }

  options.onProgress?.(`Contacting GitHub deck for ${owner}/${repo}...`);

  let resolvedBranch = branch ?? 'main';
  if (!branch) {
    const repoResp = await fetch(`https://api.github.com/repos/${owner}/${repo}`, { headers });
    if (repoResp.status === 403 || repoResp.status === 429) {
      throw new GitHubRateLimitError(
        'GitHub anonymous API limit (60 req/hr) reached for this IP. Paste an optional GitHub token or play any built-in cassette.'
      );
    }
    if (repoResp.status === 404) {
      throw new Error(`Repository "${owner}/${repo}" was not found or is private.`);
    }
    if (repoResp.ok) {
      const meta = (await repoResp.json()) as { default_branch?: string };
      if (meta.default_branch) {
        resolvedBranch = meta.default_branch;
      }
    }
  }

  const listUrl = new URL(`https://api.github.com/repos/${owner}/${repo}/commits`);
  listUrl.searchParams.set('per_page', String(limit));
  if (branch) {
    listUrl.searchParams.set('sha', branch);
  }

  const listResp = await fetch(listUrl.toString(), { headers });
  if (listResp.status === 403 || listResp.status === 429) {
    throw new GitHubRateLimitError(
      'GitHub anonymous API limit reached. Add an optional Personal Access Token or select an offline preset cassette.'
    );
  }
  if (!listResp.ok) {
    throw new Error(`GitHub API error (${listResp.status}) loading commits for ${owner}/${repo}.`);
  }

  const rawList = (await listResp.json()) as GitHubCommitListItem[];
  if (!Array.isArray(rawList) || rawList.length === 0) {
    throw new Error(`No commits returned for ${owner}/${repo}.`);
  }

  // Reverse so Frame 0 = oldest commit in window and last Frame = latest HEAD
  const chronological = [...rawList].reverse();
  const details: GitHubCommitDetail[] = new Array(chronological.length);

  // Fetch commit patches in batches of 4 for crisp speed & gentle API usage
  const batchSize = 4;
  for (let start = 0; start < chronological.length; start += batchSize) {
    const slice = chronological.slice(start, start + batchSize);
    options.onProgress?.(
      `Recording magnetic tracks: frames ${start + 1}-${Math.min(chronological.length, start + batchSize)} of ${chronological.length}...`
    );

    await Promise.all(
      slice.map(async (item, offset) => {
        const idx = start + offset;
        try {
          const detailResp = await fetch(
            `https://api.github.com/repos/${owner}/${repo}/commits/${item.sha}`,
            { headers }
          );
          if (detailResp.ok) {
            details[idx] = (await detailResp.json()) as GitHubCommitDetail;
            return;
          }
        } catch {
          // Graceful fallback to commit summary if a single detail request fails
        }
        details[idx] = item;
      })
    );
  }

  const frames: CommitFrame[] = details.map((d, idx) => {
    const rawMessage = d.commit?.message ?? 'Commit';
    const [headline, ...restLines] = rawMessage.split('\n');
    const body = restLines.join('\n').trim();

    const files: CommitFileChange[] = (d.files ?? []).slice(0, 25).map((f) => ({
      path: f.filename,
      status: normalizeStatus(f.status),
      additions: f.additions ?? 0,
      deletions: f.deletions ?? 0,
      patch: f.patch ? f.patch.slice(0, 3200) : undefined
    }));

    const additions =
      d.stats?.additions ?? files.reduce((acc, f) => acc + f.additions, 0);
    const deletions =
      d.stats?.deletions ?? files.reduce((acc, f) => acc + f.deletions, 0);

    return {
      index: idx,
      sha: d.sha,
      shortSha: d.sha.slice(0, 7),
      author: d.commit?.author?.name ?? d.author?.login ?? 'unknown',
      authorHandle: d.author?.login ?? (d.commit?.author?.name ?? 'dev').toLowerCase().replace(/\s+/g, ''),
      committedAtIso: d.commit?.author?.date ?? new Date().toISOString(),
      message: headline.trim(),
      body: body || undefined,
      files,
      stats: {
        additions,
        deletions,
        filesChanged: d.files ? d.files.length : files.length
      }
    };
  });

  const tape: GitVHSTape = {
    formatVersion: '1.0',
    header: {
      tapeId: `gh-${owner}-${repo}`.toLowerCase().replace(/[^a-z0-9-]+/g, '-'),
      repoSlug: `${owner}/${repo}`,
      repoUrl: `https://github.com/${owner}/${repo}`,
      branch: resolvedBranch,
      recordedAtIso: new Date().toISOString(),
      cassetteTitle: `${owner}/${repo}`,
      subtitle: `Live GitHub Tape · ${frames.length} commits on ${resolvedBranch}`,
      tapeGrade: 'PRO-HI-FI',
      accentStripe: 'cobalt'
    },
    frames
  };

  memoryTapeCache.set(cacheKey, tape);
  return tape;
}
