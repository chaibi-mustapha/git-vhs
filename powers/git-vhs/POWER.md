---
name: git-vhs
displayName: GitVHS Commit Time-Machine & Secret Bisect Deck
description: Gives Kiro IDE and Kiro Crew a 4-track VCR read head to record local Git or GitHub history into .gitvhs.json cassettes, pinpoint ghost secrets and high-churn regressions, and compile Git remediation playbooks.
keywords:
  - git
  - github
  - security
  - git-bisect
  - vhs
  - forensics
---

# GitVHS Power for Kiro IDE & Kiro Crew

I built this Kiro Power so coding agents can rewind repository history across 4 synchronized tracks instead of guessing which commit introduced a secret leak, deleted test, or config drift.

## Available MCP Tools
1. **`record_local_git_repo`**: Records any local Git directory (`repoPath`, `limit`) via `git log` into a `.gitvhs.json` cassette and returns the 4-track forensic diagnosis.
2. **`inspect_gitvhs_tape`**: Loads a `.gitvhs.json` path, preset ID, or raw JSON cassette and returns hotspot churn, sensitive infra edits, ghost secrets, and primary suspect commit.
3. **`scrub_commit_range`**: Scrubs the VCR read head across commit frames `[fromIndex, toIndex]` to inspect diffs and per-track signals.
4. **`generate_remediation_plan`**: Compiles actionable `git revert`, `git bisect`, or `git filter-repo` remediation commands plus a Markdown audit report.
5. **`list_preset_tapes`**: Lists built-in reference incident cassettes.
