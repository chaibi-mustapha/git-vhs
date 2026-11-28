# GitVHS (`NV-G1986`)

**1986 4-Head Broadcast VHS VCR & Sony-Style Trinitron CRT Resurrected as a GitHub Repository Time-Machine, Ghost-Secret Detector & Kiro MCP Bisect Deck**

I built **GitVHS** solo for **Kiroween 2026** (*Resurrection* category + *Best Kiro Crew App* bonus).

**Live Demo:** https://git-vhs.onrender.com/

## Why I Built It
Git is literally a time machine, yet investigating when a bug, security regression, or leaked secret entered a repository still means squinting at flat `git log` walls. Worse, when someone commits an API key in commit `#04` and deletes it in commit `#05`, the current `HEAD` looks clean while the secret stays readable forever in the commit history.

I wanted to resurrect the tactile clarity of a **1986 4-Head Hi-Fi Broadcast VCR (`NV-G1986`)** paired with a **curved-glass CRT monitor**:
- **1 VHS Cassette = 1 GitHub or Local Git Repository**
- **1 Magnetic Frame = 1 Chronological Commit**
- Scrubbing the machined aluminum **Jog/Shuttle wheel** rewinds code diffs frame-by-frame across **4 synchronized magnetic tracks** with analog VHS RF static snow, mechanical cassette clunks, and a one-click **`JUMP TO SUSPECT`** forensic head.

## Key Features (Zero Mandatory API Keys)
- **Live GitHub Slot-In Cassette Loader**: Paste any public GitHub repository URL (`owner/repo` or full URL, e.g. `expressjs/express` or `vitejs/vite`) directly into the VCR slot. GitVHS streams real commits and file patches from the GitHub REST API into a 4-track `.gitvhs.json` cassette.
- **Photorealistic 1986 Hardware Workbench**:
  - **Curved-Glass PVM CRT Monitor** with selectable **Green (P1)**, **Amber (P3)**, or **Broadcast RGB** phosphor modes, glass reflections, aperture-grille scanlines, and HTML5 `<canvas>` VHS tracking snow on rewind.
  - **Smoked Acrylic Cassette Window** with toothed 6-spoke reels and dynamic magnetic oxide tape packs that physically transfer from the supply spool to the take-up spool as you scrub toward `HEAD`.
  - **Vacuum Fluorescent Display (VFD)**, latched 3D piano-key transport controls, and an interactive rotary **Jog/Shuttle dial** (drag or mouse-wheel scrub).
- **4 Synchronized Magnetic Tracks**:
  1. `TRK 1 · CODE DIFF`: Additions, deletions, touched file tree, and unified patches on the CRT screen.
  2. `TRK 2 · FILE CHURN`: Detects high-churn hotspot files repeatedly rewritten across commits.
  3. `TRK 3 · DEPS & CONFIG`: Flags sensitive changes to `package.json`, `.env*`, SQL migrations, Docker, and CI workflows.
  4. `TRK 4 · FAULTS & GHOST SECRETS`: Pinpoints leaked credentials (even "deleted" ghost secrets buried in past frames), deleted tests, unsafe SQL/CORS/eval patterns, and unguarded mega-commits.
- **Native Kiro Integration (`.kiro/` + `@git-vhs/mcp`)**:
  - Local CLI & MCP server can record **any local Git folder** via `git log` without network calls or rate limits.
  - Includes EARS specs, steering docs, `PostFileSave` hooks on `*.gitvhs.json`, and a Kiro Power (`powers/git-vhs/POWER.md`) for **Kiro IDE** and **Kiro Crew**.

## Quick Start

```bash
npm install
npm run build
npm test

# Launch the interactive CRT + VCR Workbench locally
npm run dev

# Inspect a built-in incident cassette from the CLI (used by Kiro hooks)
node packages/mcp/dist/cli.js inspect stripe-checkout-leak

# Record any local Git repository on disk into a .gitvhs.json cassette
node packages/mcp/dist/cli.js record . --limit 20 --out examples/tapes/self-repo.gitvhs.json
```

## License
MIT
