import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  FastForward,
  FileJson,
  Github,
  KeyRound,
  Pause,
  Play,
  Rewind,
  ShieldAlert,
  Sparkles,
  Terminal,
  Upload,
  Volume2,
  VolumeX
} from 'lucide-react';
import {
  GitHubRateLimitError,
  PRESET_GIT_TAPES,
  analyzeGitVHSTape,
  fetchGitHubRepoTape,
  parseGitVHSTapeJson,
  type GitVHSTape
} from '@git-vhs/core';
import { BroadcastCRTMonitor } from './components/BroadcastCRTMonitor';
import { RotaryJogShuttle } from './components/RotaryJogShuttle';
import { VHSCassetteWindow, type TransportStatus } from './components/VHSCassetteWindow';
import {
  playCassetteInsertSound,
  playJogDetentTick,
  playPianoKeyClick,
  playTapeWhirSound
} from './vhsSound';

type DeckDrawerTab = 'autopsy' | 'remediation' | 'audit-md' | 'kiro-mcp';

const LIVE_GITHUB_SUGGESTIONS = [
  'vitejs/vite',
  'honojs/hono',
  'colinhacks/zod'
];

export function App() {
  const [activeTape, setActiveTape] = useState<GitVHSTape>(PRESET_GIT_TAPES[0]);
  const [frameIndex, setFrameIndex] = useState<number>(2); // Lands on Ghost Secret frame initially
  const [transport, setTransport] = useState<TransportStatus>('PAUSED');
  const [drawerTab, setDrawerTab] = useState<DeckDrawerTab>('autopsy');
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);

  // Live GitHub Slot-In Cassette Loader state
  const [repoInput, setRepoInput] = useState<string>('vitejs/vite');
  const [githubToken, setGithubToken] = useState<string>('');
  const [showTokenDrawer, setShowTokenDrawer] = useState<boolean>(false);
  const [isLoadingRepo, setIsLoadingRepo] = useState<boolean>(false);
  const [loadingMsg, setLoadingMsg] = useState<string>('');
  const [loaderError, setLoaderError] = useState<string | null>(null);
  const [isDraggingFile, setIsDraggingFile] = useState<boolean>(false);
  const [copiedText, setCopiedText] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const report = useMemo(() => analyzeGitVHSTape(activeTape), [activeTape]);

  const hotspotMap = useMemo(() => {
    const map = new Map<string, number>();
    for (const f of activeTape.frames) {
      for (const file of f.files) {
        map.set(file.path, (map.get(file.path) ?? 0) + 1);
      }
    }
    return map;
  }, [activeTape]);

  const clampedIndex = Math.min(
    Math.max(0, frameIndex),
    Math.max(0, activeTape.frames.length - 1)
  );
  const currentFrame = activeTape.frames[clampedIndex] ?? activeTape.frames[0];
  const currentTelemetry = report.frameSignals[clampedIndex] ?? report.frameSignals[0];

  // VCR Play / Rewind / Fast-Forward Frame Stepping Timer
  useEffect(() => {
    if (transport === 'PAUSED' || isLoadingRepo) return;

    const intervalMs = transport === 'PLAYING' ? 950 : 210;
    const timer = window.setInterval(() => {
      setFrameIndex((prev) => {
        if (transport === 'PLAYING' || transport === 'FAST_FORWARD') {
          if (prev >= activeTape.frames.length - 1) {
            setTransport('PAUSED');
            return activeTape.frames.length - 1;
          }
          return prev + 1;
        } else {
          if (prev <= 0) {
            setTransport('PAUSED');
            return 0;
          }
          return prev - 1;
        }
      });
    }, intervalMs);

    return () => window.clearInterval(timer);
  }, [transport, isLoadingRepo, activeTape.frames.length]);

  const loadCassetteIntoDeck = useCallback(
    (tape: GitVHSTape, jumpToSuspect = true) => {
      const nextReport = analyzeGitVHSTape(tape);
      setTransport('PAUSED');
      setLoaderError(null);
      setActiveTape(tape);
      if (jumpToSuspect && nextReport.primarySuspectFrameIndex !== null) {
        setFrameIndex(nextReport.primarySuspectFrameIndex);
      } else {
        setFrameIndex(Math.max(0, tape.frames.length - 1));
      }
      if (soundEnabled) playCassetteInsertSound();
    },
    [soundEnabled]
  );

  const handleFetchGitHubRepo = async (overrideSlug?: string) => {
    const target = (overrideSlug ?? repoInput).trim();
    if (!target) return;
    if (overrideSlug) setRepoInput(overrideSlug);

    setLoaderError(null);
    setTransport('PAUSED');
    setIsLoadingRepo(true);
    setLoadingMsg(`Connecting to api.github.com (${target})...`);
    if (soundEnabled) playCassetteInsertSound();

    try {
      const fetchedTape = await fetchGitHubRepoTape(target, {
        limit: 12,
        token: githubToken,
        onProgress: (msg) => setLoadingMsg(msg)
      });
      setIsLoadingRepo(false);
      loadCassetteIntoDeck(fetchedTape, true);
    } catch (err) {
      setIsLoadingRepo(false);
      if (err instanceof GitHubRateLimitError) {
        setShowTokenDrawer(true);
      }
      setLoaderError(err instanceof Error ? err.message : 'Failed to load GitHub repository.');
    }
  };

  const handleStepCommit = useCallback(
    (delta: -1 | 1, fromJog = false) => {
      setTransport('PAUSED');
      setFrameIndex((prev) => {
        const next = Math.min(activeTape.frames.length - 1, Math.max(0, prev + delta));
        if (next !== prev && soundEnabled) {
          if (fromJog) playJogDetentTick();
          else playPianoKeyClick();
        }
        return next;
      });
    },
    [activeTape.frames.length, soundEnabled]
  );

  const handlePlayToggle = () => {
    if (soundEnabled) playPianoKeyClick();
    if (transport === 'PLAYING') {
      setTransport('PAUSED');
      return;
    }
    if (clampedIndex >= activeTape.frames.length - 1) {
      setFrameIndex(0);
    }
    setTransport('PLAYING');
  };

  const handleRewind = () => {
    if (soundEnabled) playTapeWhirSound();
    if (clampedIndex <= 0) {
      setFrameIndex(activeTape.frames.length - 1);
    }
    setTransport('REWINDING');
  };

  const handleFastForward = () => {
    if (soundEnabled) playTapeWhirSound();
    if (clampedIndex >= activeTape.frames.length - 1) {
      setFrameIndex(0);
    }
    setTransport('FAST_FORWARD');
  };

  const handleJumpToSuspect = () => {
    setTransport('PAUSED');
    if (soundEnabled) playPianoKeyClick();
    const suspectFrames = report.frameSignals
      .filter((sig) => sig.track4Anomalies.length > 0)
      .map((sig) => sig.frameIndex);

    if (suspectFrames.length > 0) {
      const currentPos = suspectFrames.indexOf(clampedIndex);
      if (currentPos >= 0) {
        setFrameIndex(suspectFrames[(currentPos + 1) % suspectFrames.length]);
      } else if (
        report.primarySuspectFrameIndex !== null &&
        suspectFrames.includes(report.primarySuspectFrameIndex)
      ) {
        setFrameIndex(report.primarySuspectFrameIndex);
      } else {
        setFrameIndex(suspectFrames[0]);
      }
      return;
    }

    if (report.primarySuspectFrameIndex !== null) {
      setFrameIndex(report.primarySuspectFrameIndex);
    }
  };

  const handleExportCassette = () => {
    const blob = new Blob([JSON.stringify(activeTape, null, 2)], {
      type: 'application/json'
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activeTape.header.tapeId}.gitvhs.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportCassetteFile = async (file: File) => {
    try {
      const raw = await file.text();
      const parsed = parseGitVHSTapeJson(raw);
      loadCassetteIntoDeck(parsed, true);
    } catch (err) {
      setLoaderError(err instanceof Error ? err.message : 'Invalid .gitvhs.json file.');
    }
  };

  const copyToClipboard = async (key: string, value: string) => {
    await navigator.clipboard.writeText(value);
    setCopiedText(key);
    setTimeout(() => setCopiedText(null), 1800);
  };

  return (
    <div
      className={`studio-bench ${isDraggingFile ? 'dragging-cassette' : ''}`}
      onDragOver={(e) => {
        e.preventDefault();
        setIsDraggingFile(true);
      }}
      onDragLeave={() => setIsDraggingFile(false)}
      onDrop={(e) => {
        e.preventDefault();
        setIsDraggingFile(false);
        const f = e.dataTransfer.files?.[0];
        if (f) void handleImportCassetteFile(f);
      }}
    >
      {/* RACK-MOUNTED BROADCAST HEADER: BRAND + 3-BAY VHS CASSETTE RACK + GITHUB SLOT LOADER */}
      <header className="rack-header-unit">
        <div className="rack-ear left" aria-hidden="true">
          <span className="rack-bolt" />
          <span className="rack-bolt" />
        </div>

        <div className="rack-header-inner">
          <div className="brand-nameplate">
            <div className="vhs-emblem">
              <span>VHS</span>
              <small>HI-FI</small>
            </div>
            <div className="brand-stack">
              <h1 className="deck-brand-title">
                GIT<span>VHS</span>
              </h1>
              <span className="deck-serial-plate">NV-G1986 · 4-HEAD</span>
            </div>
          </div>

          {/* 3 Pre-Recorded VHS Cassettes Mounted Directly Inside the Top Rack */}
          <nav className="vhs-rack-shelf" aria-label="Pre-Recorded Cassettes">
            {PRESET_GIT_TAPES.map((tape, idx) => {
              const isLoaded = activeTape.header.tapeId === tape.header.tapeId;
              const isLab = Boolean(tape.header.isSimulatedLab);
              const displayTitle = isLab
                ? tape.header.cassetteTitle.split('/')[1] ?? tape.header.cassetteTitle
                : tape.header.repoSlug;
              return (
                <button
                  key={tape.header.tapeId}
                  type="button"
                  className={`vhs-physical-spine accent-${tape.header.accentStripe} ${
                    isLoaded ? 'in-deck' : ''
                  }`}
                  onClick={() => loadCassetteIntoDeck(tape, true)}
                  title={`${tape.header.cassetteTitle} — ${tape.header.subtitle}`}
                >
                  <div className="spine-color-bars" aria-hidden="true">
                    <span />
                    <span />
                    <span />
                  </div>
                  <div className="spine-paper-sticker">
                    <div className="spine-sticker-top">
                      <span className="spine-vhs-box">
                        {isLab ? `LAB-0${idx + 1}` : `GH-0${idx + 1}`}
                      </span>
                      <span className={`spine-deck-led ${isLoaded ? 'lit' : ''}`}>
                        {isLoaded ? '● IN DECK' : isLab ? 'DEMO LAB' : 'REAL REPO'}
                      </span>
                    </div>
                    <div className="spine-repo-name">{displayTitle}</div>
                    <div className="spine-repo-note">{tape.header.subtitle}</div>
                  </div>
                </button>
              );
            })}
          </nav>

          {/* Motorized Slot-In GitHub URL Loader */}
          <form
            className="cassette-slot-form"
            onSubmit={(e) => {
              e.preventDefault();
              void handleFetchGitHubRepo();
            }}
          >
            <div className="slot-flap-label">
              <span>GITHUB SLOT</span>
              <div className="quick-repo-pills">
                {LIVE_GITHUB_SUGGESTIONS.map((slug) => (
                  <button
                    key={slug}
                    type="button"
                    className="quick-repo-chip"
                    onClick={() => void handleFetchGitHubRepo(slug)}
                    disabled={isLoadingRepo}
                  >
                    {slug}
                  </button>
                ))}
              </div>
            </div>

            <div className="slot-mouth-row">
              <div className="slot-mouth-input-wrap">
                <Github size={13} className="slot-gh-icon" />
                <input
                  type="text"
                  value={repoInput}
                  onChange={(e) => setRepoInput(e.target.value)}
                  placeholder="owner/repo or GitHub URL"
                  aria-label="GitHub repository URL or owner/repo"
                  className="slot-url-input"
                />
              </div>

              <button
                type="submit"
                className="metal-push-btn primary-load"
                disabled={isLoadingRepo}
              >
                {isLoadingRepo ? 'LOAD...' : 'INSERT ⏎'}
              </button>

              <button
                type="button"
                className={`metal-push-btn icon-only ${showTokenDrawer ? 'latched' : ''}`}
                onClick={() => setShowTokenDrawer((v) => !v)}
                title="Optional GitHub Personal Access Token (for private repos or higher rate limits)"
              >
                <KeyRound size={13} />
              </button>

              <input
                ref={fileInputRef}
                type="file"
                accept=".json,.gitvhs.json"
                style={{ display: 'none' }}
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) void handleImportCassetteFile(f);
                  e.target.value = '';
                }}
              />

              <button
                type="button"
                className="metal-push-btn"
                onClick={() => fileInputRef.current?.click()}
                title="Load a .gitvhs.json cassette from disk"
              >
                <Upload size={12} /> .vhs
              </button>

              <button
                type="button"
                className="metal-push-btn icon-only"
                onClick={handleExportCassette}
                title="Export current repository tape as .gitvhs.json"
              >
                <Download size={13} />
              </button>

              <button
                type="button"
                className="metal-push-btn icon-only"
                onClick={() => setSoundEnabled((v) => !v)}
                aria-label={soundEnabled ? 'Mute mechanical VCR audio' : 'Unmute mechanical VCR audio'}
                title={soundEnabled ? 'Mechanical Audio: ON' : 'Mechanical Audio: MUTED'}
              >
                {soundEnabled ? <Volume2 size={14} /> : <VolumeX size={14} />}
              </button>
            </div>

            {showTokenDrawer && (
              <div className="token-drawer-row">
                <KeyRound size={13} />
                <input
                  type="password"
                  value={githubToken}
                  onChange={(e) => setGithubToken(e.target.value)}
                  placeholder="Optional GitHub token (ghp_...) — stays in browser memory (5,000 req/hr)"
                  className="token-input"
                />
              </div>
            )}

            {loaderError && (
              <div className="slot-error-strip" role="alert">
                <AlertTriangle size={14} />
                <span>{loaderError}</span>
              </div>
            )}
          </form>
        </div>

        <div className="rack-ear right" aria-hidden="true">
          <span className="rack-bolt" />
          <span className="rack-bolt" />
        </div>
      </header>

      {/* MAIN HARDWARE WORKBENCH: LEFT = TRINITRON PVM CRT · RIGHT = NV-G1986 4-HEAD VCR DECK */}
      <main className="hardware-workbench-grid">
        {/* LEFT: Broadcast CRT Monitor */}
        <BroadcastCRTMonitor
          repoSlug={activeTape.header.repoSlug}
          repoUrl={activeTape.header.repoUrl}
          branch={activeTape.header.branch}
          isSimulatedLab={Boolean(activeTape.header.isSimulatedLab)}
          frame={currentFrame}
          telemetry={currentTelemetry}
          totalFrames={activeTape.frames.length}
          status={transport}
          isLoadingRepo={isLoadingRepo}
          loadingMessage={loadingMsg}
          hotspotMap={hotspotMap}
        />

        {/* RIGHT: 1986 Panasonic / JVC Pro Style 4-Head VCR Deck */}
        <section className="vcr-pro-chassis" aria-label="NV-G1986 4-Head VCR Deck">
          <div className="wood-side-cheek left" aria-hidden="true" />

          <div className="vcr-brushed-faceplate">
            {/* Top Deck Faceplate Silk-Screened Markings */}
            <div className="vcr-silk-header">
              <span className="silk-brand">NV-G1986 · QUARTZ D.D. 4-HEAD HELICAL GIT RECORDER</span>
              <span className="silk-hi-fi">HI-FI STEREO · DIGITAL AUTO-BISECT</span>
            </div>

            {/* Upper Bay: Smoked VHS Cassette Window + Recessed VFD Vacuum Fluorescent Tube */}
            <div className="vcr-upper-bay">
              <VHSCassetteWindow
                repoSlug={activeTape.header.repoSlug}
                branch={activeTape.header.branch}
                tapeGrade={activeTape.header.tapeGrade}
                accent={activeTape.header.accentStripe}
                frameIndex={clampedIndex}
                totalFrames={activeTape.frames.length}
                status={transport}
                isLoadingRepo={isLoadingRepo}
              />

              {/* Authentic Glass Vacuum Fluorescent Display (VFD) */}
              <div className="vfd-glass-display">
                <div className="vfd-honeycomb-mesh" aria-hidden="true" />

                <div className="vfd-status-row">
                  <span className="vfd-pill cyan">SP · 4-HEAD</span>
                  <span
                    className={`vfd-pill ${
                      report.overallSeverity === 'CRITICAL'
                        ? 'crimson-blink'
                        : report.overallSeverity === 'WARNING'
                          ? 'amber'
                          : 'emerald'
                    }`}
                  >
                    {report.overallSeverity === 'CRITICAL'
                      ? `GHOST SECRET (${report.ghostSecretsCount})`
                      : report.overallSeverity === 'WARNING'
                        ? `ANOMALIES (${report.totalAnomaliesCount})`
                        : 'TAPE CLEAN'}
                  </span>
                </div>

                <div className="vfd-digits-row">
                  <div className="vfd-main-counter">
                    <small>COMMIT</small>
                    <span>
                      {String(clampedIndex + 1).padStart(2, '0')}
                      <em>/{String(activeTape.frames.length).padStart(2, '0')}</em>
                    </span>
                  </div>
                  <div className="vfd-sha-readout">
                    <small>HEAD SHA</small>
                    <span>{currentFrame.shortSha}</span>
                  </div>
                </div>

                {/* VFD Peak Level Bar Meters for Risk & Churn */}
                <div className="vfd-vu-meters">
                  <div className="vu-row">
                    <span className="vu-label">CHURN</span>
                    <div className="vu-segments">
                      {Array.from({ length: 12 }).map((_, sIdx) => {
                        const lit = currentTelemetry.track2Churn.churnScore >= (sIdx + 1) * 8;
                        return (
                          <i
                            key={sIdx}
                            className={`vu-seg ${lit ? (sIdx >= 9 ? 'hot' : 'on') : ''}`}
                          />
                        );
                      })}
                    </div>
                  </div>
                  <div className="vu-row">
                    <span className="vu-label">RISK </span>
                    <div className="vu-segments">
                      {Array.from({ length: 12 }).map((_, sIdx) => {
                        const lit = currentTelemetry.riskScore >= (sIdx + 1) * 8;
                        return (
                          <i
                            key={sIdx}
                            className={`vu-seg ${lit ? (sIdx >= 8 ? 'hot' : 'on') : ''}`}
                          />
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Middle Bay: 3D Mechanical Piano-Key Transport + Machined Spun-Aluminum Jog/Shuttle */}
            <div className="vcr-controls-bay">
              <div className="piano-key-bed" role="group" aria-label="VCR Transport Keys">
                <button
                  type="button"
                  className={`piano-key ${transport === 'REWINDING' ? 'depressed' : ''}`}
                  onClick={handleRewind}
                  title="High-speed rewind toward oldest commit"
                >
                  <span className={`key-tally ${transport === 'REWINDING' ? 'amber' : ''}`} />
                  <Rewind size={15} />
                  <span>REW</span>
                </button>

                <button
                  type="button"
                  className="piano-key"
                  onClick={() => handleStepCommit(-1)}
                  disabled={clampedIndex <= 0}
                  title="Step 1 commit backward"
                >
                  <span className="key-tally" />
                  <ChevronLeft size={15} />
                  <span>STEP-</span>
                </button>

                <button
                  type="button"
                  className={`piano-key play-key ${transport === 'PLAYING' ? 'depressed' : ''}`}
                  onClick={handlePlayToggle}
                  title="Play or Pause chronological commit evolution"
                >
                  <span className={`key-tally ${transport === 'PLAYING' ? 'emerald' : ''}`} />
                  {transport === 'PLAYING' ? <Pause size={15} /> : <Play size={15} />}
                  <span>{transport === 'PLAYING' ? 'PAUSE' : 'PLAY'}</span>
                </button>

                <button
                  type="button"
                  className="piano-key"
                  onClick={() => handleStepCommit(1)}
                  disabled={clampedIndex >= activeTape.frames.length - 1}
                  title="Step 1 commit forward"
                >
                  <span className="key-tally" />
                  <ChevronRight size={15} />
                  <span>STEP+</span>
                </button>

                <button
                  type="button"
                  className={`piano-key ${transport === 'FAST_FORWARD' ? 'depressed' : ''}`}
                  onClick={handleFastForward}
                  title="Fast-forward toward latest HEAD commit"
                >
                  <span className={`key-tally ${transport === 'FAST_FORWARD' ? 'amber' : ''}`} />
                  <FastForward size={15} />
                  <span>FF</span>
                </button>

                <button
                  type="button"
                  className="piano-key suspect-key"
                  onClick={handleJumpToSuspect}
                  title="Auto-bisect jump directly to highest-risk commit frame"
                >
                  <span className="key-tally crimson" />
                  <ShieldAlert size={15} />
                  <span>SUSPECT</span>
                </button>
              </div>

              <RotaryJogShuttle
                frameIndex={clampedIndex}
                totalFrames={activeTape.frames.length}
                onStep={(delta) => handleStepCommit(delta, true)}
              />
            </div>

            {/* 4-TRACK SYNCHRONIZED MAGNETIC COMMIT TIMELINE */}
            <div className="four-track-matrix">
              <div className="matrix-header">
                <span>4-HEAD SYNCHRONIZED MAGNETIC TRACKS (CLICK ANY COMMIT FRAME TO SCRUB)</span>
                <span>
                  HEAD POS: #{String(clampedIndex + 1).padStart(2, '0')} ({currentFrame.shortSha})
                </span>
              </div>

              {/* Track Rows */}
              {[
                {
                  id: 'trk1',
                  code: 'TRK 1',
                  name: 'CODE DIFF',
                  renderCell: (sig: (typeof report.frameSignals)[number]) => (
                    <span
                      className="trk-bar diff"
                      style={{ height: `${Math.max(18, sig.track1Diff.magnitudeScore)}%` }}
                    />
                  )
                },
                {
                  id: 'trk2',
                  code: 'TRK 2',
                  name: 'HOT CHURN',
                  renderCell: (sig: (typeof report.frameSignals)[number]) => (
                    <span
                      className={`trk-bar churn ${sig.track2Churn.churnScore >= 50 ? 'hot' : ''}`}
                      style={{ height: `${Math.max(14, sig.track2Churn.churnScore)}%` }}
                    />
                  )
                },
                {
                  id: 'trk3',
                  code: 'TRK 3',
                  name: 'INFRA/CFG',
                  renderCell: (sig: (typeof report.frameSignals)[number]) =>
                    sig.track3Infra.categories.length > 0 ? (
                      <span className="trk-chip infra">{sig.track3Infra.categories[0]}</span>
                    ) : (
                      <span className="trk-dot-idle" />
                    )
                },
                {
                  id: 'trk4',
                  code: 'TRK 4',
                  name: 'ANOMALIES',
                  renderCell: (sig: (typeof report.frameSignals)[number]) =>
                    sig.track4Anomalies.length > 0 ? (
                      <span
                        className={`trk-chip fault ${
                          sig.track4Anomalies.some((a) => a.severity === 'CRITICAL')
                            ? 'crit'
                            : 'warn'
                        }`}
                      >
                        {sig.track4Anomalies.some((a) => a.type.includes('SECRET'))
                          ? 'KEY!'
                          : 'RISK'}
                      </span>
                    ) : (
                      <span className="trk-dot-idle" />
                    )
                }
              ].map((track) => (
                <div key={track.id} className="matrix-track-row">
                  <div className="matrix-track-label">
                    <strong>{track.code}</strong>
                    <span>{track.name}</span>
                  </div>
                  <div
                    className="matrix-cells-grid"
                    style={{
                      gridTemplateColumns: `repeat(${activeTape.frames.length}, minmax(0, 1fr))`
                    }}
                  >
                    {report.frameSignals.map((sig) => {
                      const selected = sig.frameIndex === clampedIndex;
                      return (
                        <button
                          key={`${track.id}-${sig.shortSha}-${sig.frameIndex}`}
                          type="button"
                          className={`matrix-cell ${selected ? 'playhead-here' : ''}`}
                          onClick={() => {
                            setTransport('PAUSED');
                            if (soundEnabled) playJogDetentTick();
                            setFrameIndex(sig.frameIndex);
                          }}
                          title={`Frame #${sig.frameIndex + 1} (${sig.shortSha}) · Risk ${sig.riskScore}/100`}
                        >
                          {track.renderCell(sig)}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            {/* Bottom Forensic & Remediation Bay */}
            <div className="forensic-drawer">
              <div className="drawer-tabs">
                <button
                  type="button"
                  className={`drawer-tab ${drawerTab === 'autopsy' ? 'active' : ''}`}
                  onClick={() => setDrawerTab('autopsy')}
                >
                  <Sparkles size={13} /> 4-Track Autopsy
                </button>
                <button
                  type="button"
                  className={`drawer-tab ${drawerTab === 'remediation' ? 'active' : ''}`}
                  onClick={() => setDrawerTab('remediation')}
                >
                  <Terminal size={13} /> Git Bisect / Purge CLI
                </button>
                <button
                  type="button"
                  className={`drawer-tab ${drawerTab === 'audit-md' ? 'active' : ''}`}
                  onClick={() => setDrawerTab('audit-md')}
                >
                  <FileJson size={13} /> PR Audit Markdown
                </button>
                <button
                  type="button"
                  className={`drawer-tab ${drawerTab === 'kiro-mcp' ? 'active' : ''}`}
                  onClick={() => setDrawerTab('kiro-mcp')}
                >
                  Kiro IDE &amp; MCP
                </button>
              </div>

              {drawerTab === 'autopsy' && (
                <div className="drawer-body">
                  <div className="autopsy-verdict-line">
                    <span className={`verdict-tag ${report.overallSeverity.toLowerCase()}`}>
                      {report.overallSeverity}
                    </span>
                    <strong>{report.headline}</strong>
                  </div>
                  <p className="autopsy-prose">{report.plainExplanation}</p>

                  <div className="autopsy-cards-row">
                    <div className="mini-stat-box">
                      <span className="mini-stat-title">TOP CHURN HOTSPOTS (TRACK 2)</span>
                      {report.topHotspotFiles.slice(0, 3).map((h) => (
                        <div key={h.path} className="mini-stat-item">
                          <code>{h.path}</code>
                          <span>{h.touches} {h.touches === 1 ? 'commit' : 'commits'}</span>
                        </div>
                      ))}
                    </div>

                    <div className="mini-stat-box">
                      <span className="mini-stat-title">
                        FRAME #{String(clampedIndex + 1).padStart(2, '0')} SIGNALS
                      </span>
                      <div className="mini-stat-item">
                        <span>Risk Score</span>
                        <strong>{currentTelemetry.riskScore} / 100</strong>
                      </div>
                      <div className="mini-stat-item">
                        <span>Infra Categories</span>
                        <strong>
                          {currentTelemetry.track3Infra.categories.join(', ') || 'App Code Only'}
                        </strong>
                      </div>
                      <div className="mini-stat-item">
                        <span>Anomalies on Frame</span>
                        <strong>{currentTelemetry.track4Anomalies.length}</strong>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {drawerTab === 'remediation' && (
                <div className="drawer-body">
                  <div className="code-toolbar">
                    <span>Generated Git Remediation / Bisect Script</span>
                    <button
                      type="button"
                      className="mini-copy-btn"
                      onClick={() => void copyToClipboard('cmd', report.remediationCommands)}
                    >
                      {copiedText === 'cmd' ? <Check size={12} /> : <Copy size={12} />}
                      {copiedText === 'cmd' ? 'Copied' : 'Copy Commands'}
                    </button>
                  </div>
                  <pre className="hardware-code-pre">{report.remediationCommands}</pre>
                </div>
              )}

              {drawerTab === 'audit-md' && (
                <div className="drawer-body">
                  <div className="code-toolbar">
                    <span>GitHub Pull Request / Security Advisory Report</span>
                    <button
                      type="button"
                      className="mini-copy-btn"
                      onClick={() => void copyToClipboard('md', report.markdownAuditReport)}
                    >
                      {copiedText === 'md' ? <Check size={12} /> : <Copy size={12} />}
                      {copiedText === 'md' ? 'Copied' : 'Copy Markdown'}
                    </button>
                  </div>
                  <pre className="hardware-code-pre">{report.markdownAuditReport}</pre>
                </div>
              )}

              {drawerTab === 'kiro-mcp' && (
                <div className="drawer-body">
                  <p className="autopsy-prose">
                    <strong>Native Kiro IDE + Kiro Crew Integration:</strong> In local repositories,
                    <code> @git-vhs/mcp</code> records <code>git log</code> directly off disk with
                    zero API rate limits and triggers automatically via{' '}
                    <code>.kiro/hooks/gitvhs-tape-autopsy-guard.json</code>.
                  </p>
                  <pre className="hardware-code-pre">{`# Record any local Git repo on disk into a 4-track VHS cassette:
node packages/mcp/dist/cli.js record . --limit 20 --out repo.gitvhs.json

# MCP Tools exposed to Kiro IDE & Kiro Crew (.kiro/settings/mcp.json):
- record_local_git_repo(repoPath, limit)
- inspect_gitvhs_tape(tape)
- scrub_commit_range(tape, fromIndex, toIndex)
- generate_remediation_plan(tape)`}</pre>
                </div>
              )}
            </div>
          </div>

          <div className="wood-side-cheek right" aria-hidden="true" />
        </section>
      </main>
    </div>
  );
}
