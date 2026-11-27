#!/usr/bin/env node
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import {
  PRESET_GIT_TAPES,
  analyzeGitVHSTape,
  parseGitVHSTapeJson
} from '@git-vhs/core';
import { recordLocalGitRepository } from './localGitRecorder.js';

async function main() {
  const args = process.argv.slice(2);
  const cmd = args[0];

  if (!cmd || cmd === '--help' || cmd === '-h') {
    console.log(`GitVHS CLI (NV-G1986 · Kiro PostFileSave Hook & Local Git Recorder)
Usage:
  git-vhs inspect <file.gitvhs.json | preset-id>
  git-vhs record <local-repo-dir> [--limit 15] [--out cassette.gitvhs.json]`);
    process.exit(0);
  }

  if (cmd === 'record') {
    const repoDir = args[1] ?? '.';
    const limitIdx = args.indexOf('--limit');
    const outIdx = args.indexOf('--out');
    const limit = limitIdx !== -1 ? Number.parseInt(args[limitIdx + 1] ?? '15', 10) : 15;
    const tape = await recordLocalGitRepository(repoDir, limit);

    if (outIdx !== -1 && args[outIdx + 1]) {
      const outPath = resolve(process.cwd(), args[outIdx + 1]);
      await mkdir(dirname(outPath), { recursive: true });
      await writeFile(outPath, JSON.stringify(tape, null, 2), 'utf8');
      console.log(`[git-vhs] Recorded ${tape.frames.length} commit frames -> ${outPath}`);
    }

    const report = analyzeGitVHSTape(tape);
    printForensicSummary(tape.header.cassetteTitle, tape.header.branch, tape.frames.length, report);
    return;
  }

  if (cmd === 'inspect') {
    const target = args[1];
    if (!target) {
      console.error('Missing target. Usage: git-vhs inspect <file.gitvhs.json | preset-id>');
      process.exit(2);
    }

    const preset = PRESET_GIT_TAPES.find((t) => t.header.tapeId === target);
    const tape =
      preset ?? parseGitVHSTapeJson(await readFile(resolve(process.cwd(), target), 'utf8'));
    const report = analyzeGitVHSTape(tape);
    printForensicSummary(tape.header.cassetteTitle, tape.header.branch, tape.frames.length, report);
    return;
  }

  console.error(`Unknown command "${cmd}". Use "inspect" or "record".`);
  process.exit(2);
}

function printForensicSummary(
  title: string,
  branch: string,
  frameCount: number,
  report: ReturnType<typeof analyzeGitVHSTape>
) {
  console.log(`\n======================================================================`);
  console.log(` GIT-VHS NV-G1986 · 4-TRACK MAGNETIC REPOSITORY AUTOPSY`);
  console.log(` Cassette : ${title} [${branch}] (${frameCount} commit frames)`);
  console.log(`======================================================================`);
  console.log(`Verdict         : ${report.overallSeverity}`);
  console.log(`Primary Suspect : ${report.primarySuspectSha ?? 'None'} (Frame #${(report.primarySuspectFrameIndex ?? 0) + 1})`);
  console.log(`Ghost Secrets   : ${report.ghostSecretsCount} | Total Anomalies: ${report.totalAnomaliesCount}`);
  console.log(`Headline        : ${report.headline}`);
  console.log(`\nForensic Diagnosis:\n  ${report.plainExplanation}`);
  if (report.topHotspotFiles.length > 0) {
    console.log(
      `\nTop Churn Hotspots (Track 2):\n  ` +
        report.topHotspotFiles.map((h) => `${h.path} (${h.touches}x)`).join(', ')
    );
  }
  console.log(`\nRemediation Playbook:`);
  console.log(`----------------------------------------------------------------------`);
  console.log(report.remediationCommands);
  console.log(`----------------------------------------------------------------------\n`);
}

main().catch((err) => {
  console.error('[git-vhs] CLI error:', err instanceof Error ? err.message : err);
  process.exit(1);
});
