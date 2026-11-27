---
inclusion: always
---

# Repository Structure Steering - GitVHS

- `.kiro/specs/git-vhs-deck/`: EARS requirements, system architecture design, and implementation tasks.
- `.kiro/steering/`: `always` and `fileMatch` steering rules guiding Kiro IDE and Kiro Crew.
- `.kiro/hooks/`: `PostFileSave` automations running Vitest on core edits and CLI forensics on `*.gitvhs.json` saves.
- `.kiro/settings/mcp.json`: Registers the `git-vhs` stdio MCP server.
- `powers/git-vhs/POWER.md`: Kiro Power definition documenting the 5 MCP forensic tools for Kiro Crew workflows.
- `packages/core/`: Shared `.gitvhs.json` schema, 4-track analyzer, GitHub REST API importer, presets, and Vitest suite.
- `packages/mcp/`: CLI (`git-vhs inspect` / `git-vhs record`) and MCP server (`@git-vhs/mcp`).
- `apps/web/`: React 18 + Vite 6 single-viewport CRT & 4-head VCR hardware studio.
