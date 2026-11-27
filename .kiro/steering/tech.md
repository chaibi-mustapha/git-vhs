---
inclusion: always
---

# Tech Stack Steering - GitVHS

- **Workspace**: npm workspaces (`packages/core`, `packages/mcp`, `apps/web`) targeting TypeScript 5.7 (`ES2022`, `strict: true`).
- **Browser/Node Portability (`@git-vhs/core`)**: Keep `@git-vhs/core` 100% free of `node:*` imports so the exact same 4-track forensic analyzer runs in both browser tabs and the Node.js MCP server.
- **Safe Git Subprocesses (`@git-vhs/mcp`)**: Always invoke `git` via `node:child_process` `execFile('git', argsArray)` — never interpolate user paths or commit SHAs into a shell command string.
- **Honest External Links (`@git-vhs/web`)**: Never render a `github.com` link on simulated offline lab cassettes (`isSimulatedLab: true`); render `SIMULATED LAB` instead, and reserve `GitHub ↗` links for verified real GitHub repositories.
