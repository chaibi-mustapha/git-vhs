# Tech & Structure Steering - GitVHS

- **Monorepo**: npm workspaces (`packages/core`, `packages/mcp`, `apps/web`).
- **Core (`@git-vhs/core`)**: Pure TypeScript (`ES2022`), zero Node-only imports so it runs identically in Vite browsers and Node.js MCP servers.
- **MCP (`@git-vhs/mcp`)**: Uses `@modelcontextprotocol/sdk` over stdio + `node:child_process` (`execFile`) with strict argument arrays (never shell string interpolation) when reading local `git log`.
- **Web (`@git-vhs/web`)**: React 18 + Vite 6 + Web Audio API mechanical sound synthesis + HTML5 `<canvas>` VHS RF static snow + precision SVG hardware components.
