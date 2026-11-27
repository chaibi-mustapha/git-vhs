# GitVHS - Technical Architecture & Design

## Monorepo Layout
- `packages/core` (`@git-vhs/core`): Zero-dependency TypeScript engine containing `.gitvhs.json` schemas, GitHub REST API importer with session caching, 4-track heuristic & regex scanner, ghost-secret correlation, remediation script generator, and 3 offline reference cassettes.
- `packages/mcp` (`@git-vhs/mcp`): Node.js CLI (`git-vhs`) and stdio MCP server exposing local `git log` recording and cassette forensics to Kiro IDE and Kiro Crew.
- `apps/web` (`@git-vhs/web`): React + Vite photorealistic 1986 broadcast studio featuring a curved PVM CRT monitor (RGB / P1 Green / P3 Amber phosphor modes + `<canvas>` RF tracking static) and the `NV-G1986` 4-head VCR deck (SVG toothed reels, dynamic oxide tape packs, VFD tube, piano keys, and rotary Jog/Shuttle wheel).

## Data Flow
```mermaid
flowchart LR
  GH["GitHub REST API (CORS)"] --> CORE["@git-vhs/core Recorder & 4-Track Scanner"]
  LOCAL["Local git log --numstat -p"] --> MCP["@git-vhs/mcp CLI & MCP Server"]
  MCP --> CORE
  CORE --> UI["@git-vhs/web CRT + VCR Hardware Deck"]
  CORE --> KIRO["Kiro IDE Hooks & Kiro Crew Tools"]
```
