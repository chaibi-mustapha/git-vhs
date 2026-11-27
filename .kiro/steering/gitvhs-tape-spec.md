---
inclusion: fileMatch
fileMatchPattern: "**/*.gitvhs.json"
---

# GitVHS Cassette Forensic Inspection Rules

Whenever a `.gitvhs.json` cassette file is opened, created, or modified:
1. Verify `formatVersion === "1.0"` and confirm `frames` are ordered chronologically (`index: 0` oldest to `N-1` latest).
2. Run `inspect_gitvhs_tape` (or `node packages/mcp/dist/cli.js inspect <file>`) to check `overallSeverity`, `ghostSecretsCount`, and `primarySuspectSha`.
3. If `GHOST_SECRET_LEAK` is reported, warn that deleting a credential in a subsequent commit does **not** purge it from Git history: recommend rotating the key immediately and running `git filter-repo` from `generate_remediation_plan`.
4. If `TEST_DELETION` or high `track2Churn` hotspot activity is reported, call `scrub_commit_range` around `primarySuspectFrameIndex` before proposing a `git revert` or regression test patch.
