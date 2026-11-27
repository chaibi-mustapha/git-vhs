export type FileChangeStatus = 'added' | 'modified' | 'deleted' | 'renamed';

export interface CommitFileChange {
  path: string;
  status: FileChangeStatus;
  additions: number;
  deletions: number;
  patch?: string;
}

export interface CommitFrame {
  index: number;
  sha: string;
  shortSha: string;
  author: string;
  authorHandle: string;
  committedAtIso: string;
  message: string;
  body?: string;
  files: CommitFileChange[];
  stats: {
    additions: number;
    deletions: number;
    filesChanged: number;
  };
}

export type TapeGrade = 'T-120 PRO' | 'E-180 HG' | 'PRO-HI-FI';
export type CassetteAccent = 'amber' | 'crimson' | 'emerald' | 'cobalt';

export interface GitVHSTapeHeader {
  tapeId: string;
  repoSlug: string;
  repoUrl: string;
  branch: string;
  recordedAtIso: string;
  cassetteTitle: string;
  subtitle: string;
  tapeGrade: TapeGrade;
  accentStripe: CassetteAccent;
  isSimulatedLab?: boolean;
}

export interface GitVHSTape {
  formatVersion: '1.0';
  header: GitVHSTapeHeader;
  frames: CommitFrame[];
}

export type InfraCategory = 'DEPS' | 'ENV' | 'DOCKER' | 'CI' | 'SQL' | 'AUTH';

export type AnomalyType =
  | 'GHOST_SECRET_LEAK'
  | 'ACTIVE_SECRET_LEAK'
  | 'TEST_DELETION'
  | 'DANGEROUS_CODE_PATTERN'
  | 'UNLINTED_MEGA_COMMIT'
  | 'EMERGENCY_REVERT_OR_HOTFIX';

export type AnomalySeverity = 'CRITICAL' | 'HIGH' | 'MEDIUM';

export interface CommitAnomaly {
  type: AnomalyType;
  severity: AnomalySeverity;
  title: string;
  detail: string;
  filePath?: string;
  evidenceLine?: string;
  removedInLaterSha?: string;
}

export interface FrameTrackTelemetry {
  frameIndex: number;
  shortSha: string;
  track1Diff: {
    additions: number;
    deletions: number;
    filesChanged: number;
    magnitudeScore: number; // 0..100
  };
  track2Churn: {
    maxTouchesSoFar: number;
    hotFilesInCommit: string[];
    churnScore: number; // 0..100
  };
  track3Infra: {
    sensitiveFiles: string[];
    categories: InfraCategory[];
    infraScore: number; // 0..100
  };
  track4Anomalies: CommitAnomaly[];
  riskScore: number; // 0..100
}

export interface GitVHSForensicReport {
  overallSeverity: 'CRITICAL' | 'WARNING' | 'CLEAN';
  primarySuspectFrameIndex: number | null;
  primarySuspectSha: string | null;
  headline: string;
  plainExplanation: string;
  ghostSecretsCount: number;
  totalAnomaliesCount: number;
  topHotspotFiles: Array<{ path: string; touches: number }>;
  frameSignals: FrameTrackTelemetry[];
  remediationCommands: string;
  markdownAuditReport: string;
}
