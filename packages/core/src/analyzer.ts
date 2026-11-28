import type {
  CommitAnomaly,
  CommitFrame,
  FrameTrackTelemetry,
  GitVHSForensicReport,
  GitVHSTape,
  InfraCategory
} from './types.js';

interface SecretPattern {
  label: string;
  regex: RegExp;
}

const SECRET_PATTERNS: SecretPattern[] = [
  { label: 'Stripe Live Secret Key', regex: /sk_live_[0-9a-zA-Z]{10,}/ },
  { label: 'AWS Access Key ID', regex: /AKIA[0-9A-Z]{16}/ },
  { label: 'GitHub Personal Access Token', regex: /gh[pousr]_[0-9a-zA-Z]{20,}/ },
  { label: 'PEM Private Key Block', regex: /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/ },
  {
    label: 'Hardcoded Production Secret / Password',
    regex: /(?:JWT_SECRET|DATABASE_URL|API_SECRET|PRIVATE_KEY|WEBHOOK_SECRET)\s*[:=]\s*['"`][^'"`\s]{10,}['"`]/i
  }
];

interface DangerousCodePattern {
  label: string;
  detail: string;
  regex: RegExp;
}

const DANGEROUS_PATTERNS: DangerousCodePattern[] = [
  {
    label: 'SQL String Interpolation Risk',
    detail: 'Raw template-literal interpolation inside SQL query opens SQL injection surface.',
    regex: /(?:SELECT|DELETE|UPDATE|INSERT)\s+[\s\S]{0,60}\$\{/i
  },
  {
    label: 'TLS / Webhook Signature Verification Disabled',
    detail: 'Security verification flag explicitly bypassed in code.',
    regex: /(?:rejectUnauthorized\s*:\s*false|verifySignature\s*[:=]\s*false|skipSignatureCheck\s*[:=]\s*true)/i
  },
  {
    label: 'Wildcard CORS with Credentials / Prod Config',
    detail: 'Permissive wildcard origin (*) exposed on sensitive API or production config.',
    regex: /(?:Access-Control-Allow-Origin['"`]?\s*[:=]\s*['"`]\*|CORS_ORIGIN\s*=\s*\*)/i
  },
  {
    label: 'Dynamic Code Execution (eval)',
    detail: 'Direct eval() invocation detected in added lines.',
    regex: /\beval\s*\(/
  }
];

function classifyInfraPath(path: string): InfraCategory[] {
  const lower = path.toLowerCase();
  const cats: InfraCategory[] = [];
  if (
    lower.endsWith('package.json') ||
    lower.endsWith('package-lock.json') ||
    lower.endsWith('pnpm-lock.yaml') ||
    lower.endsWith('yarn.lock') ||
    lower.endsWith('requirements.txt') ||
    lower.endsWith('cargo.toml') ||
    lower.endsWith('go.mod')
  ) {
    cats.push('DEPS');
  }
  if (lower.includes('.env') || lower.includes('config/prod') || lower.endsWith('.tfvars')) {
    cats.push('ENV');
  }
  if (lower.includes('dockerfile') || lower.includes('docker-compose') || lower.endsWith('.k8s.yaml')) {
    cats.push('DOCKER');
  }
  if (lower.startsWith('.github/workflows/') || lower.includes('.gitlab-ci')) {
    cats.push('CI');
  }
  if (lower.endsWith('.sql') || lower.includes('migrations/') || lower.includes('schema.prisma')) {
    cats.push('SQL');
  }
  if (
    lower.includes('auth') ||
    lower.includes('webhook') ||
    lower.includes('security') ||
    lower.includes('permission')
  ) {
    cats.push('AUTH');
  }
  return cats;
}

function isTestFile(path: string): boolean {
  const lower = path.toLowerCase();
  return (
    lower.includes('.test.') ||
    lower.includes('.spec.') ||
    lower.includes('__tests__/') ||
    lower.startsWith('test/') ||
    lower.startsWith('tests/')
  );
}

function extractAddedLines(patch: string | undefined): string[] {
  if (!patch) return [];
  return patch
    .split('\n')
    .filter((line) => line.startsWith('+') && !line.startsWith('+++'))
    .map((line) => line.slice(1));
}

function extractRemovedLines(patch: string | undefined): string[] {
  if (!patch) return [];
  return patch
    .split('\n')
    .filter((line) => line.startsWith('-') && !line.startsWith('---'))
    .map((line) => line.slice(1));
}

function maskSecretLine(line: string): string {
  return line
    .trim()
    .replace(/(sk_live_[0-9a-zA-Z]{4})[0-9a-zA-Z]+/g, '$1••••••••••••')
    .replace(/(AKIA[0-9A-Z]{4})[0-9A-Z]+/g, '$1••••••••••••')
    .replace(/(gh[pousr]_[0-9a-zA-Z]{4})[0-9a-zA-Z]+/g, '$1••••••••••••')
    .slice(0, 96);
}

export function analyzeGitVHSTape(tape: GitVHSTape): GitVHSForensicReport {
  const frames = tape.frames;
  const touchCounts = new Map<string, number>();
  const totalTouches = new Map<string, number>();

  for (const frame of frames) {
    for (const f of frame.files) {
      totalTouches.set(f.path, (totalTouches.get(f.path) ?? 0) + 1);
    }
  }

  let ghostSecretsCount = 0;
  let totalAnomaliesCount = 0;

  const frameSignals: FrameTrackTelemetry[] = frames.map((frame, idx) => {
    // Track 1: Diff magnitude
    const totalLines = frame.stats.additions + frame.stats.deletions;
    const magnitudeScore = Math.min(100, Math.round(Math.log2(totalLines + 1) * 12));

    // Track 2: Cumulative File Churn
    let maxTouchesSoFar = 1;
    const hotFilesInCommit: string[] = [];
    for (const file of frame.files) {
      const nextCount = (touchCounts.get(file.path) ?? 0) + 1;
      touchCounts.set(file.path, nextCount);
      if (nextCount > maxTouchesSoFar) {
        maxTouchesSoFar = nextCount;
      }
      if (nextCount >= 3) {
        hotFilesInCommit.push(file.path);
      }
    }
    const churnScore = Math.min(
      100,
      Math.round((maxTouchesSoFar - 1) * 26 + hotFilesInCommit.length * 14)
    );

    // Track 3: Infra / Deps / Sensitive Config
    const sensitiveFiles: string[] = [];
    const categorySet = new Set<InfraCategory>();
    for (const file of frame.files) {
      const cats = classifyInfraPath(file.path);
      if (cats.length > 0) {
        sensitiveFiles.push(file.path);
        for (const c of cats) categorySet.add(c);
      }
    }
    const categories = Array.from(categorySet);
    const infraScore = Math.min(100, categories.length * 28 + sensitiveFiles.length * 12);

    // Track 4: Anomalies & Secrets
    const anomalies: CommitAnomaly[] = [];

    for (const file of frame.files) {
      const addedLines = extractAddedLines(file.patch);
      const removedLines = extractRemovedLines(file.patch);

      // 4A. Check hardcoded secrets & whether later commits tried to "erase" them
      for (const line of addedLines) {
        for (const sp of SECRET_PATTERNS) {
          const match = line.match(sp.regex);
          if (match) {
            const tokenSnippet = match[0];
            let removedInLaterSha: string | undefined;
            for (let j = idx + 1; j < frames.length; j++) {
              const laterFrame = frames[j];
              const matchingFile = laterFrame.files.find((lf) => lf.path === file.path);
              if (!matchingFile) continue;
              if (
                matchingFile.status === 'deleted' ||
                extractRemovedLines(matchingFile.patch).some((rem) => rem.includes(tokenSnippet))
              ) {
                removedInLaterSha = laterFrame.shortSha;
                break;
              }
            }

            if (removedInLaterSha) {
              ghostSecretsCount += 1;
              anomalies.push({
                type: 'GHOST_SECRET_LEAK',
                severity: 'CRITICAL',
                title: `Ghost Secret in History (${sp.label})`,
                detail: `Committed in ${frame.shortSha} and later deleted in ${removedInLaterSha}, but remains permanently exposed in Git history!`,
                filePath: file.path,
                evidenceLine: maskSecretLine(line),
                removedInLaterSha
              });
            } else {
              anomalies.push({
                type: 'ACTIVE_SECRET_LEAK',
                severity: 'CRITICAL',
                title: `Exposed Credential (${sp.label})`,
                detail: `Hardcoded secret added in ${file.path} and never rotated or purged from HEAD.`,
                filePath: file.path,
                evidenceLine: maskSecretLine(line)
              });
            }
          }
        }

        // 4B. Check dangerous security patterns
        if (!isTestFile(file.path)) {
          for (const dp of DANGEROUS_PATTERNS) {
            if (dp.regex.test(line)) {
              anomalies.push({
                type: 'DANGEROUS_CODE_PATTERN',
                severity: 'HIGH',
                title: dp.label,
                detail: dp.detail,
                filePath: file.path,
                evidenceLine: line.trim().slice(0, 96)
              });
            }
          }
        }
      }

      // 4C. Check test deletion / disabled assertions
      if (isTestFile(file.path)) {
        const removedAssertions = removedLines.filter((l) =>
          /\b(?:test|it|expect|assert)\s*\(/.test(l)
        ).length;
        const addedAssertions = addedLines.filter((l) =>
          /\b(?:test|it|expect|assert)\s*\(/.test(l)
        ).length;

        if (file.status === 'deleted' || (file.deletions >= 12 && file.additions === 0) || removedAssertions > addedAssertions + 1) {
          anomalies.push({
            type: 'TEST_DELETION',
            severity: 'HIGH',
            title: 'Regression Test Coverage Deleted',
            detail: `Test suite ${file.path} lost assertions (-${file.deletions} / +${file.additions} lines) without replacement.`,
            filePath: file.path
          });
        }
      }
    }

    // 4D. Un-tested mega-commit
    const touchedAnyTests = frame.files.some((f) => isTestFile(f.path));
    if (
      !touchedAnyTests &&
      frame.stats.additions + frame.stats.deletions >= 220 &&
      frame.stats.filesChanged >= 4
    ) {
      anomalies.push({
        type: 'UNLINTED_MEGA_COMMIT',
        severity: 'MEDIUM',
        title: 'Large Commit Without Test Updates',
        detail: `${frame.stats.additions + frame.stats.deletions} lines changed across ${frame.stats.filesChanged} files with zero test modifications.`
      });
    }

    // 4E. Emergency revert / hotfix / CVE signal in commit message
    if (/\b(?:revert|hotfix|emergency|cve-\d+|security fix|rollback)\b/i.test(frame.message)) {
      anomalies.push({
        type: 'EMERGENCY_REVERT_OR_HOTFIX',
        severity: 'MEDIUM',
        title: 'Emergency Hotfix / Revert Marker',
        detail: `Commit message indicates incident recovery or rollback: "${frame.message}".`
      });
    }

    totalAnomaliesCount += anomalies.length;

    let anomalyPoints = 0;
    for (const a of anomalies) {
      anomalyPoints += a.severity === 'CRITICAL' ? 88 : a.severity === 'HIGH' ? 42 : 22;
    }

    const riskScore = Math.min(
      100,
      Math.round(anomalyPoints + churnScore * 0.16 + infraScore * 0.18 + magnitudeScore * 0.1)
    );

    return {
      frameIndex: idx,
      shortSha: frame.shortSha,
      track1Diff: {
        additions: frame.stats.additions,
        deletions: frame.stats.deletions,
        filesChanged: frame.stats.filesChanged,
        magnitudeScore
      },
      track2Churn: {
        maxTouchesSoFar,
        hotFilesInCommit: hotFilesInCommit,
        churnScore
      },
      track3Infra: {
        sensitiveFiles,
        categories,
        infraScore
      },
      track4Anomalies: anomalies,
      riskScore
    };
  });

  // Find Primary Suspect Frame (prioritizing CRITICAL severity first, then riskScore)
  const severityRank = (sig: FrameTrackTelemetry): number => {
    if (sig.track4Anomalies.some((a) => a.severity === 'CRITICAL')) return 3;
    if (sig.track4Anomalies.some((a) => a.severity === 'HIGH')) return 2;
    if (sig.track4Anomalies.length > 0) return 1;
    return 0;
  };

  let primarySuspectFrameIndex: number | null = null;
  let bestRank = -1;
  let highestScore = -1;
  for (const sig of frameSignals) {
    const rank = severityRank(sig);
    if (
      (rank > bestRank || (rank === bestRank && sig.riskScore > highestScore)) &&
      (rank > 0 || sig.riskScore >= 25)
    ) {
      bestRank = rank;
      highestScore = sig.riskScore;
      primarySuspectFrameIndex = sig.frameIndex;
    }
  }
  if (primarySuspectFrameIndex === null && frames.length > 0) {
    // Fallback to highest diff/infra frame so JUMP TO SUSPECT always lands on the most eventful commit
    let bestIdx = 0;
    for (const sig of frameSignals) {
      if (sig.riskScore >= frameSignals[bestIdx].riskScore) {
        bestIdx = sig.frameIndex;
      }
    }
    primarySuspectFrameIndex = bestIdx;
  }

  const suspectFrame: CommitFrame | null =
    primarySuspectFrameIndex !== null ? frames[primarySuspectFrameIndex] : null;
  const suspectSignal: FrameTrackTelemetry | null =
    primarySuspectFrameIndex !== null ? frameSignals[primarySuspectFrameIndex] : null;

  const hasCritical = frameSignals.some((s) =>
    s.track4Anomalies.some((a) => a.severity === 'CRITICAL')
  );
  const hasHighOrMed = frameSignals.some((s) => s.track4Anomalies.length > 0);

  const overallSeverity: 'CRITICAL' | 'WARNING' | 'CLEAN' = hasCritical
    ? 'CRITICAL'
    : hasHighOrMed
      ? 'WARNING'
      : 'CLEAN';

  const topHotspotFiles = Array.from(totalTouches.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([path, touches]) => ({ path, touches }));

  let headline = `Clean commit tape across ${frames.length} recorded frames.`;
  let plainExplanation =
    'No leaked credentials or deleted regression suites were detected in this cassette window. Review Track 2 & Track 3 to inspect architectural hotspots and config changes.';

  if (suspectFrame && suspectSignal && suspectSignal.track4Anomalies.length > 0) {
    const topAnomaly = suspectSignal.track4Anomalies[0];
    headline = `Frame #${String(suspectFrame.index + 1).padStart(2, '0')} (${suspectFrame.shortSha}): ${topAnomaly.title}`;
    plainExplanation = `${topAnomaly.detail} Author "${suspectFrame.author}" committed "${suspectFrame.message}" touching ${suspectFrame.stats.filesChanged} file(s).`;
  } else if (suspectFrame && suspectSignal) {
    headline = `Highest activity at Frame #${String(suspectFrame.index + 1).padStart(2, '0')} (${suspectFrame.shortSha}) — Risk ${suspectSignal.riskScore}/100`;
    plainExplanation = `No critical security anomalies detected. Frame ${suspectFrame.shortSha} ("${suspectFrame.message}") had the largest combined diff/config footprint (+${suspectFrame.stats.additions} / -${suspectFrame.stats.deletions}).`;
  }

  const remediationCommands = buildRemediationCommands(tape, suspectFrame, suspectSignal);
  const markdownAuditReport = buildMarkdownAuditReport(
    tape,
    overallSeverity,
    headline,
    plainExplanation,
    topHotspotFiles,
    remediationCommands
  );

  return {
    overallSeverity,
    primarySuspectFrameIndex,
    primarySuspectSha: suspectFrame?.shortSha ?? null,
    headline,
    plainExplanation,
    ghostSecretsCount,
    totalAnomaliesCount,
    topHotspotFiles,
    frameSignals,
    remediationCommands,
    markdownAuditReport
  };
}

function buildRemediationCommands(
  tape: GitVHSTape,
  suspectFrame: CommitFrame | null,
  suspectSignal: FrameTrackTelemetry | null
): string {
  if (!suspectFrame || !suspectSignal) {
    return `# Repository ${tape.header.repoSlug} has no recorded frames.`;
  }

  const lines: string[] = [
    `# GitVHS Remediation Playbook — ${tape.header.repoSlug} (${tape.header.branch})`,
    `# Primary Suspect: Frame #${String(suspectFrame.index + 1).padStart(2, '0')} · Commit ${suspectFrame.sha}`,
    ``
  ];

  const secretAnomaly = suspectSignal.track4Anomalies.find(
    (a) => a.type === 'GHOST_SECRET_LEAK' || a.type === 'ACTIVE_SECRET_LEAK'
  );

  if (secretAnomaly) {
    lines.push(
      `# 1. IMMEDIATELY rotate the leaked credential in your cloud provider dashboard!`,
      `#    Deleting a secret in a new commit (${secretAnomaly.removedInLaterSha ?? 'HEAD'}) does NOT erase it from git packfiles.`,
      ``,
      `# 2. Inspect exact historical exposure:`,
      `git show ${suspectFrame.sha} -- "${secretAnomaly.filePath ?? '.'}"`,
      ``,
      `# 3. Purge the file/token from entire Git history using git-filter-repo:`,
      `git filter-repo --invert-paths --path "${secretAnomaly.filePath ?? '.env'}"`,
      `git push origin --force --all`
    );
    return lines.join('\n');
  }

  const firstFrame = tape.frames[0];
  const latestFrame = tape.frames[tape.frames.length - 1];

  lines.push(
    `# 1. Inspect the suspect diff in isolation:`,
    `git show --stat --patch ${suspectFrame.sha}`,
    ``,
    `# 2. Verify regression boundary automatically with git bisect:`,
    `git bisect start ${latestFrame.shortSha} ${firstFrame.shortSha}`,
    `git bisect run npm test`,
    ``,
    `# 3. Safe non-destructive rollback commit if confirmed faulty:`,
    `git revert --no-edit ${suspectFrame.sha}`
  );

  return lines.join('\n');
}

function buildMarkdownAuditReport(
  tape: GitVHSTape,
  severity: string,
  headline: string,
  explanation: string,
  hotspots: Array<{ path: string; touches: number }>,
  commands: string
): string {
  const hotspotBullets =
    hotspots.length > 0
      ? hotspots
          .map((h) => `- \`${h.path}\` (${h.touches} ${h.touches === 1 ? 'commit' : 'commits'} in window)`)
          .join('\n')
      : '- None';

  return [
    `## GitVHS 4-Track Forensic Audit: \`${tape.header.repoSlug}\``,
    `- **Verdict:** \`${severity}\``,
    `- **Summary:** ${headline}`,
    `- **Details:** ${explanation}`,
    ``,
    `### Top Churn Hotspots (Track 2)`,
    hotspotBullets,
    ``,
    `### Recommended Git Remediation`,
    '```bash',
    commands,
    '```'
  ].join('\n');
}

export function parseGitVHSTapeJson(raw: string): GitVHSTape {
  const parsed = JSON.parse(raw) as Partial<GitVHSTape>;
  if (
    !parsed ||
    parsed.formatVersion !== '1.0' ||
    !parsed.header ||
    typeof parsed.header.repoSlug !== 'string' ||
    !Array.isArray(parsed.frames)
  ) {
    throw new Error('Invalid .gitvhs.json cassette: missing formatVersion 1.0, header, or frames.');
  }
  return parsed as GitVHSTape;
}
