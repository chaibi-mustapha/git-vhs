#!/usr/bin/env node
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { z } from 'zod';
import {
  PRESET_GIT_TAPES,
  analyzeGitVHSTape,
  parseGitVHSTapeJson,
  scrubCommitRange,
  type GitVHSTape
} from '@git-vhs/core';
import { recordLocalGitRepository } from './localGitRecorder.js';

async function resolveTape(input: string): Promise<GitVHSTape> {
  const preset = PRESET_GIT_TAPES.find((t) => t.header.tapeId === input);
  if (preset) return preset;
  const trimmed = input.trim();
  if (trimmed.startsWith('{')) {
    return parseGitVHSTapeJson(trimmed);
  }
  const raw = await readFile(resolve(process.cwd(), trimmed), 'utf8');
  return parseGitVHSTapeJson(raw);
}

const server = new McpServer({
  name: 'git-vhs-mcp',
  version: '1.0.0'
});

server.tool(
  'list_preset_tapes',
  'Lists built-in .gitvhs.json incident cassettes available for testing and forensic comparison.',
  {},
  async () => ({
    content: [
      {
        type: 'text',
        text: JSON.stringify(
          PRESET_GIT_TAPES.map((t) => ({
            tapeId: t.header.tapeId,
            repoSlug: t.header.repoSlug,
            subtitle: t.header.subtitle,
            frames: t.frames.length
          })),
          null,
          2
        )
      }
    ]
  })
);

server.tool(
  'record_local_git_repo',
  'Records a local Git repository directory via git log into a 4-track GitVHS cassette and returns full ghost-secret & churn forensics.',
  {
    repoPath: z.string().describe('Path to local Git repository directory'),
    limit: z.number().optional().describe('Number of recent commits to record (default 15, max 40)')
  },
  async ({ repoPath, limit }) => {
    const tape = await recordLocalGitRepository(repoPath, limit ?? 15);
    const report = analyzeGitVHSTape(tape);
    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify({ header: tape.header, report }, null, 2)
        }
      ]
    };
  }
);

server.tool(
  'inspect_gitvhs_tape',
  'Loads a .gitvhs.json file path, preset tapeId, or raw JSON cassette and returns 4-track commit telemetry and primary suspect commit.',
  {
    tape: z.string().describe('Path to .gitvhs.json file, preset tapeId, or raw JSON string')
  },
  async ({ tape }) => {
    const loaded = await resolveTape(tape);
    const report = analyzeGitVHSTape(loaded);
    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify({ header: loaded.header, report }, null, 2)
        }
      ]
    };
  }
);

server.tool(
  'scrub_commit_range',
  'Scrubs the VCR read head across commit frame indices [fromIndex, toIndex] to inspect diffs and 4-track risk telemetry.',
  {
    tape: z.string().describe('Path to .gitvhs.json file, preset tapeId, or raw JSON string'),
    fromIndex: z.number().describe('Start frame index (0-based)'),
    toIndex: z.number().describe('End frame index (0-based)')
  },
  async ({ tape, fromIndex, toIndex }) => {
    const loaded = await resolveTape(tape);
    const slice = scrubCommitRange(loaded, fromIndex, toIndex);
    return {
      content: [{ type: 'text', text: JSON.stringify(slice, null, 2) }]
    };
  }
);

server.tool(
  'generate_remediation_plan',
  'Generates actionable git filter-repo / git bisect / git revert remediation commands and a Markdown audit report.',
  {
    tape: z.string().describe('Path to .gitvhs.json file, preset tapeId, or raw JSON string')
  },
  async ({ tape }) => {
    const loaded = await resolveTape(tape);
    const report = analyzeGitVHSTape(loaded);
    return {
      content: [{ type: 'text', text: report.markdownAuditReport }]
    };
  }
);

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

main().catch((err) => {
  console.error('[git-vhs-mcp] Fatal error:', err);
  process.exit(1);
});
