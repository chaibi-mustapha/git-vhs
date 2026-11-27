import React, { useEffect, useMemo, useRef, useState } from 'react';
import type { CommitFrame, FrameTrackTelemetry } from '@git-vhs/core';
import type { TransportStatus } from './VHSCassetteWindow';

export type PhosphorMode = 'rgb' | 'green' | 'amber';

interface BroadcastCRTMonitorProps {
  repoSlug: string;
  repoUrl: string;
  branch: string;
  isSimulatedLab?: boolean;
  frame: CommitFrame;
  telemetry: FrameTrackTelemetry;
  totalFrames: number;
  status: TransportStatus;
  isLoadingRepo: boolean;
  loadingMessage: string;
  hotspotMap: Map<string, number>;
}

export const BroadcastCRTMonitor: React.FC<BroadcastCRTMonitorProps> = ({
  repoSlug,
  repoUrl,
  branch,
  isSimulatedLab,
  frame,
  telemetry,
  totalFrames,
  status,
  isLoadingRepo,
  loadingMessage,
  hotspotMap
}) => {
  const [phosphor, setPhosphor] = useState<PhosphorMode>('rgb');
  const [trackingNoise, setTrackingNoise] = useState<number>(12);
  const [selectedFileIndex, setSelectedFileIndex] = useState<number>(0);
  const snowCanvasRef = useRef<HTMLCanvasElement | null>(null);

  // Reset selected file to most anomalous or first file when frame changes
  useEffect(() => {
    const anomalyPath = telemetry.track4Anomalies[0]?.filePath;
    if (anomalyPath) {
      const idx = frame.files.findIndex((f) => f.path === anomalyPath);
      if (idx !== -1) {
        setSelectedFileIndex(idx);
        return;
      }
    }
    setSelectedFileIndex(0);
  }, [frame.sha, frame.files, telemetry.track4Anomalies]);

  // Real HTML5 Canvas VHS RF Static Snow & Horizontal Tracking Bar Renderer
  const heavyStatic =
    isLoadingRepo || status === 'REWINDING' || status === 'FAST_FORWARD';

  useEffect(() => {
    const canvas = snowCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let tick = 0;

    const renderSnow = () => {
      tick += 1;
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      const baseAlpha = heavyStatic ? 0.34 : trackingNoise / 650;
      if (baseAlpha > 0.004) {
        const img = ctx.createImageData(w, h);
        const data = img.data;
        const density = heavyStatic ? 0.42 : 0.08;
        for (let i = 0; i < data.length; i += 4) {
          if (Math.random() < density) {
            const lum = 150 + Math.floor(Math.random() * 105);
            data[i] = lum;
            data[i + 1] = lum;
            data[i + 2] = lum;
            data[i + 3] = Math.floor(baseAlpha * 255 * Math.random());
          }
        }
        ctx.putImageData(img, 0, 0);
      }

      // Horizontal VHS head-switching / tracking tear bands during Rewind/FF/Load
      if (heavyStatic) {
        const barY1 = ((tick * 7) % (h + 30)) - 15;
        const barY2 = ((h - ((tick * 5) % h)) + h) % h;
        ctx.fillStyle = 'rgba(255, 255, 255, 0.24)';
        ctx.fillRect(0, barY1, w, 9);
        ctx.fillStyle = 'rgba(56, 189, 248, 0.16)';
        ctx.fillRect(0, barY2, w, 5);
      }

      rafId = window.requestAnimationFrame(renderSnow);
    };

    rafId = window.requestAnimationFrame(renderSnow);
    return () => window.cancelAnimationFrame(rafId);
  }, [heavyStatic, trackingNoise]);

  const activeFile = frame.files[selectedFileIndex] ?? frame.files[0] ?? null;

  const formattedDate = useMemo(() => {
    const d = new Date(frame.committedAtIso);
    if (Number.isNaN(d.getTime())) return frame.committedAtIso;
    return d.toISOString().replace('T', ' ').slice(0, 16) + ' UTC';
  }, [frame.committedAtIso]);

  const hasCriticalAnomaly = telemetry.track4Anomalies.some((a) => a.severity === 'CRITICAL');
  const hasAnyAnomaly = telemetry.track4Anomalies.length > 0;

  const osdTransportText = isLoadingRepo
    ? '● LOADING CASSETTE'
    : status === 'REWINDING'
      ? '◄◄ REW  HI-SPEED'
      : status === 'FAST_FORWARD'
        ? '►► FF   HI-SPEED'
        : status === 'PLAYING'
          ? '► PLAY  SP HI-FI'
          : '❚❚ STILL  FRAME';

  return (
    <section className="pvm-cabinet" aria-label="Broadcast Trinitron CRT Monitor">
      {/* Top Broadcast Monitor Molding + Tally Lamp */}
      <div className="pvm-top-bezel">
        <div className="pvm-vent-grill" aria-hidden="true">
          {Array.from({ length: 14 }).map((_, i) => (
            <span key={i} />
          ))}
        </div>

        <div className={`pvm-tally-lamp ${hasCriticalAnomaly ? 'critical' : hasAnyAnomaly ? 'warn' : ''}`}>
          <span className="tally-bulb" />
          <span className="tally-label">
            {hasCriticalAnomaly ? 'TALLY · SECRET / CRITICAL' : hasAnyAnomaly ? 'TALLY · ANOMALY' : 'TALLY · CLEAN'}
          </span>
        </div>

        <div className="pvm-metal-badge">
          <span className="pvm-maker">TRINITRON</span>
          <span className="pvm-model">PVM-1986G · HR APERTURE GRILLE</span>
        </div>
      </div>

      {/* Deep Recessed Molded Bezel Around Curved Glass Tube */}
      <div className="pvm-tube-recess">
        <div
          className={`crt-curved-glass phosphor-${phosphor} ${
            heavyStatic ? 'vhs-skew-glitch' : ''
          }`}
        >
          {/* Real-time HTML5 VHS RF Snow Canvas */}
          <canvas
            ref={snowCanvasRef}
            width={260}
            height={180}
            className="crt-snow-canvas"
            aria-hidden="true"
          />

          {/* Aperture Grille Scanlines + Curved Glass Specular Reflection */}
          <div className="crt-aperture-scanlines" aria-hidden="true" />
          <div className="crt-glass-glare" aria-hidden="true" />
          <div className="crt-tube-vignette" aria-hidden="true" />

          {/* Authentic 1986 Green/Amber VT323 VCR On-Screen Display */}
          <div className="crt-osd-bar">
            <span className="osd-left">{osdTransportText}</span>
            <span className="osd-center">
              {repoSlug} [{branch}]
            </span>
            <span className="osd-right">
              FRM {String(frame.index + 1).padStart(2, '0')}/{String(totalFrames).padStart(2, '0')} · {frame.shortSha}
            </span>
          </div>

          {isLoadingRepo ? (
            <div className="crt-loading-screen">
              <div className="crt-loading-box">
                <div className="crt-loading-title">INSERTING GITHUB CASSETTE...</div>
                <div className="crt-loading-sub">{loadingMessage}</div>
                <div className="crt-loading-hint">
                  THREADING MAGNETIC TAPE AROUND 4-HEAD HELICAL DRUM
                </div>
              </div>
            </div>
          ) : (
            <div className="crt-content-viewport">
              {/* Commit Frame Header Strip */}
              <div className="crt-commit-banner">
                <div className="crt-commit-main">
                  <span className="crt-sha-pill">{frame.shortSha}</span>
                  <h2 className="crt-commit-title" title={frame.message}>
                    {frame.message}
                  </h2>
                </div>
                <div className="crt-commit-meta">
                  <span>@{frame.authorHandle} ({frame.author})</span>
                  <span>{formattedDate}</span>
                  <span className="diff-add">+{frame.stats.additions}</span>
                  <span className="diff-del">-{frame.stats.deletions}</span>
                  {isSimulatedLab ? (
                    <span
                      className="crt-lab-badge"
                      title="Simulated security incident lab cassette (runs 100% offline)"
                    >
                      SIMULATED LAB
                    </span>
                  ) : (
                    <a
                      href={`${repoUrl}/commit/${frame.sha}`}
                      target="_blank"
                      rel="noreferrer"
                      className="crt-gh-link"
                    >
                      GitHub ↗
                    </a>
                  )}
                </div>
              </div>

              {/* Flashing Track-4 Alert Strip if this Commit Frame has Anomalies */}
              {telemetry.track4Anomalies.length > 0 && (
                <div
                  className={`crt-anomaly-alert ${
                    hasCriticalAnomaly ? 'critical' : 'warning'
                  }`}
                >
                  <div className="anomaly-badge">
                    {telemetry.track4Anomalies[0].severity} · TRACK 4
                  </div>
                  <div className="anomaly-copy">
                    <strong>{telemetry.track4Anomalies[0].title}:</strong>{' '}
                    {telemetry.track4Anomalies[0].detail}
                  </div>
                </div>
              )}

              {/* Split File Tree + Unified Diff Phosphor Screen */}
              <div className="crt-split-code">
                <aside className="crt-file-list" aria-label="Modified files in commit">
                  <div className="crt-pane-heading">
                    FILES ({frame.files.length})
                  </div>
                  <div className="crt-file-scroll">
                    {frame.files.length === 0 ? (
                      <div className="crt-empty-note">Merge / metadata commit (no file patches)</div>
                    ) : (
                      frame.files.map((f, idx) => {
                        const touches = hotspotMap.get(f.path) ?? 1;
                        const fileHasAnomaly = telemetry.track4Anomalies.some(
                          (a) => a.filePath === f.path
                        );
                        return (
                          <button
                            key={`${f.path}-${idx}`}
                            type="button"
                            className={`crt-file-item ${idx === selectedFileIndex ? 'active' : ''} ${
                              fileHasAnomaly ? 'flagged' : ''
                            }`}
                            onClick={() => setSelectedFileIndex(idx)}
                          >
                            <span className={`file-status-tag st-${f.status[0]}`}>
                              {f.status[0].toUpperCase()}
                            </span>
                            <span className="file-path-text" title={f.path}>
                              {f.path}
                            </span>
                            {touches >= 3 && (
                              <span className="churn-chip" title={`Modified ${touches} times on this tape`}>
                                {touches}x
                              </span>
                            )}
                          </button>
                        );
                      })
                    )}
                  </div>
                </aside>

                <div className="crt-diff-pane">
                  <div className="crt-pane-heading">
                    <span>{activeFile ? activeFile.path : 'NO PATCH'}</span>
                    {activeFile && (
                      <span>
                        <em className="diff-add">+{activeFile.additions}</em>{' '}
                        <em className="diff-del">-{activeFile.deletions}</em>
                      </span>
                    )}
                  </div>

                  <div className="crt-diff-scroll">
                    {activeFile?.patch ? (
                      activeFile.patch.split('\n').map((line, lIdx) => {
                        const isAdd = line.startsWith('+') && !line.startsWith('+++');
                        const isDel = line.startsWith('-') && !line.startsWith('---');
                        const isHunk = line.startsWith('@@');
                        const isSuspectLine =
                          isAdd &&
                          /(?:sk_live_|AKIA|gh[pousr]_|PRIVATE KEY|verifySignature\s*=\s*false|Access-Control-Allow-Origin.*\*|\beval\s*\(|SELECT\s+.*\$\{)/i.test(
                            line
                          );

                        return (
                          <div
                            key={lIdx}
                            className={`crt-diff-line ${
                              isSuspectLine
                                ? 'line-suspect'
                                : isAdd
                                  ? 'line-add'
                                  : isDel
                                    ? 'line-del'
                                    : isHunk
                                      ? 'line-hunk'
                                      : ''
                            }`}
                          >
                            <span className="line-num">{String(lIdx + 1).padStart(2, '0')}</span>
                            <span className="line-code">{line}</span>
                          </div>
                        );
                      })
                    ) : (
                      <div className="crt-empty-note">
                        Binary or large file change (+{activeFile?.additions ?? 0} / -
                        {activeFile?.deletions ?? 0} lines). Open commit on GitHub for full blob.
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Broadcast Monitor Hardware Control Strip (Phosphor Switches + Tracking Potentiometer + Power Rocker) */}
      <div className="pvm-bottom-controls">
        <div className="pvm-control-group">
          <span className="pvm-ctrl-label">CRT PHOSPHOR</span>
          <div className="pvm-push-bank">
            {(['rgb', 'green', 'amber'] as PhosphorMode[]).map((mode) => (
              <button
                key={mode}
                type="button"
                className={`pvm-bezel-switch ${phosphor === mode ? 'latched' : ''}`}
                onClick={() => setPhosphor(mode)}
              >
                <span className={`switch-led led-${mode}`} />
                {mode === 'rgb' ? 'RGB' : mode === 'green' ? 'P1 GRN' : 'P3 AMB'}
              </button>
            ))}
          </div>
        </div>

        <div className="pvm-control-group">
          <label htmlFor="vhs-tracking-slider" className="pvm-ctrl-label">
            RF TRACKING
          </label>
          <input
            id="vhs-tracking-slider"
            type="range"
            min={0}
            max={100}
            value={trackingNoise}
            onChange={(e) => setTrackingNoise(Number(e.target.value))}
            className="pvm-trim-slider"
          />
        </div>

        <div className="pvm-power-cluster">
          <span className="power-pilot-led" />
          <span className="pvm-ctrl-label">POWER ON</span>
        </div>
      </div>
    </section>
  );
};
