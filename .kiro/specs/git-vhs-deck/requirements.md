# GitVHS (`NV-G1986`) - Requirements Specification (EARS Notation)

## Overview
I designed GitVHS to resurrect a 1986 4-head magnetic VCR and broadcast CRT monitor as an interactive Git/GitHub history time-machine, ghost-secret detector, and Kiro MCP forensic deck.

## Functional Requirements

### REQ-1: Repository-to-Cassette Recording (GitHub & Local Git)
- **WHEN** a user enters a valid public GitHub repository identifier (`owner/repo` or `https://github.com/owner/repo`) in the web deck, **THE SYSTEM SHALL** fetch chronological commit history and file patches from the GitHub REST API and assemble a normalized `.gitvhs.json` cassette.
- **WHEN** a user or Kiro agent invokes `record_local_git_repo` or `git-vhs record <repoPath>`, **THE SYSTEM SHALL** read local Git history via `git log` without requiring network access and output a valid `.gitvhs.json` cassette.
- **IF** the GitHub REST API returns an HTTP 403/429 rate-limit error, **THEN THE SYSTEM SHALL** display a clear analog OSD diagnostic offering an optional GitHub Personal Access Token field while keeping all built-in offline incident cassettes playable.

### REQ-2: 4-Track Magnetic Commit Synchronization
- **WHEN** a cassette is loaded into the deck, **THE SYSTEM SHALL** align every commit chronologically (`frameIndex` `0` = oldest captured commit to `N-1` = latest commit) across four tracks:
  1. `Track 1 (Diff Stream)`: file patches, `+additions`, and `-deletions`.
  2. `Track 2 (Hotspot Churn)`: cumulative modification count per file path across the cassette window.
  3. `Track 3 (Config & Dependencies)`: structural modifications to manifests, lockfiles, `.env` templates, CI pipelines, Dockerfiles, and SQL schemas.
  4. `Track 4 (Anomalies & Secrets)`: leaked tokens/keys, ghost secrets removed in later commits, deleted test assertions, security anti-patterns, and unguarded mega-commits.

### REQ-3: Ghost-Secret & Regression Forensics
- **WHEN** a commit introduces a credential pattern (`sk_live_`, `AKIA`, `ghp_`, private keys, hardcoded JWT secrets) and a subsequent commit removes that line, **THE SYSTEM SHALL** flag the cassette with a `GHOST_SECRET_IN_HISTORY` anomaly pointing to the exact origin commit SHA and frame index.
- **WHEN** a user clicks `JUMP TO SUSPECT`, **THE SYSTEM SHALL** position the VCR playhead directly on the highest-severity commit frame and generate actionable Git remediation commands (`git revert`, `git bisect`, or `git filter-repo` secret purge).

### REQ-4: Tactile Hardware Simulation & Kiro Automation
- **WHILE** the user scrubs commits via transport keys or the rotary Jog/Shuttle dial, **THE SYSTEM SHALL** update reel hub rotation, dynamic magnetic tape spool radii, VFD segment readouts, and CRT phosphor rendering in real time.
- **WHEN** a `.gitvhs.json` file is saved inside Kiro IDE, **THE SYSTEM SHALL** trigger the `PostFileSave` hook to validate cassette integrity and print the forensic commit summary.
