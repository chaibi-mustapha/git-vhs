import React from 'react';
import type { CassetteAccent, TapeGrade } from '@git-vhs/core';

export type TransportStatus = 'PAUSED' | 'PLAYING' | 'REWINDING' | 'FAST_FORWARD';

interface VHSCassetteWindowProps {
  repoSlug: string;
  branch: string;
  tapeGrade: TapeGrade;
  accent: CassetteAccent;
  frameIndex: number;
  totalFrames: number;
  status: TransportStatus;
  isLoadingRepo: boolean;
}

const STRIPE_COLORS: Record<CassetteAccent, [string, string, string]> = {
  crimson: ['#dc2626', '#ea580c', '#f59e0b'],
  amber: ['#d97706', '#f59e0b', '#fbbf24'],
  emerald: ['#059669', '#10b981', '#34d399'],
  cobalt: ['#2563eb', '#0284c7', '#38bdf8']
};

function ToothedReelHub({
  cx,
  cy,
  tapePackRadius,
  spinClass,
  stepAngleDeg
}: {
  cx: number;
  cy: number;
  tapePackRadius: number;
  spinClass: string;
  stepAngleDeg: number;
}) {
  const spokeAngles = [0, 60, 120, 180, 240, 300];
  const teethAngles = Array.from({ length: 12 }, (_, i) => i * 30);

  return (
    <g transform={`translate(${cx}, ${cy})`}>
      {/* Wound dark magnetic oxide Mylar tape pack with concentric specular rings */}
      <circle
        r={tapePackRadius}
        fill="url(#magneticOxideGrad)"
        stroke="#0b0908"
        strokeWidth="1.4"
      />
      <circle
        r={Math.max(26, tapePackRadius * 0.82)}
        fill="none"
        stroke="rgba(255,255,255,0.06)"
        strokeWidth="0.9"
      />
      <circle
        r={Math.max(25, tapePackRadius * 0.64)}
        fill="none"
        stroke="rgba(255,255,255,0.04)"
        strokeWidth="0.7"
      />

      {/* Rotating cream-white 6-spoke toothed VHS reel hub */}
      <g className={spinClass} style={spinClass ? undefined : { transform: `rotate(${stepAngleDeg}deg)`, transition: 'transform 0.24s cubic-bezier(0.22, 1, 0.36, 1)' }}>
        <circle r="24.5" fill="url(#reelPlasticGrad)" stroke="#9ca3af" strokeWidth="1" />
        <circle r="21" fill="#d6d3d1" stroke="#a8a29e" strokeWidth="0.6" />

        {/* 6 dark window cutouts showing cassette floor */}
        {spokeAngles.map((deg) => (
          <path
            key={deg}
            d="M -3.5 -10 L -6.5 -18.5 A 19 19 0 0 1 6.5 -18.5 L 3.5 -10 Z"
            fill="#171412"
            transform={`rotate(${deg})`}
          />
        ))}

        {/* Inner drive ring + 12 VHS spindle teeth */}
        <circle r="10.2" fill="#e7e5e4" stroke="#78716c" strokeWidth="0.9" />
        <circle r="7.4" fill="#18181b" />
        {teethAngles.map((deg) => (
          <rect
            key={deg}
            x="-0.9"
            y="-8.1"
            width="1.8"
            height="2.4"
            rx="0.4"
            fill="#f5f5f4"
            transform={`rotate(${deg})`}
          />
        ))}

        {/* Brushed steel deck drive spindle post */}
        <circle r="3.6" fill="url(#spindleSteelGrad)" stroke="#52525b" strokeWidth="0.6" />
      </g>
    </g>
  );
}

export const VHSCassetteWindow: React.FC<VHSCassetteWindowProps> = ({
  repoSlug,
  branch,
  tapeGrade,
  accent,
  frameIndex,
  totalFrames,
  status,
  isLoadingRepo
}) => {
  const progress =
    totalFrames <= 1 ? 0.5 : Math.min(1, Math.max(0, frameIndex / (totalFrames - 1)));

  // Supply reel shrinks from 58 -> 30; Take-up reel grows from 30 -> 58
  const leftRadius = 58 - progress * 28;
  const rightRadius = 30 + progress * 28;
  const stepAngleDeg = frameIndex * 44;

  const spinClass = isLoadingRepo
    ? 'svg-reel-ff'
    : status === 'PLAYING'
      ? 'svg-reel-play'
      : status === 'REWINDING'
        ? 'svg-reel-rew'
        : status === 'FAST_FORWARD'
          ? 'svg-reel-ff'
          : '';

  const [c1, c2, c3] = STRIPE_COLORS[accent];

  return (
    <div className="vhs-bay-bezel">
      <div className="vhs-bay-screw tl" />
      <div className="vhs-bay-screw tr" />
      <div className="vhs-bay-screw bl" />
      <div className="vhs-bay-screw br" />

      <div className="vhs-smoked-window">
        <svg
          viewBox="0 0 420 154"
          className="vhs-cassette-svg"
          role="img"
          aria-label={`VHS Cassette loaded with ${repoSlug}`}
        >
          <defs>
            {/* Warm internal incandescent cassette bay lamp */}
            <radialGradient id="bayLampGlow" cx="50%" cy="18%" r="65%">
              <stop offset="0%" stopColor="rgba(251, 191, 36, 0.22)" />
              <stop offset="55%" stopColor="rgba(217, 119, 6, 0.06)" />
              <stop offset="100%" stopColor="rgba(0, 0, 0, 0)" />
            </radialGradient>

            {/* Molded ABS dark charcoal VHS shell */}
            <linearGradient id="vhsShellPlastic" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#2b2d35" />
              <stop offset="14%" stopColor="#1e2028" />
              <stop offset="88%" stopColor="#14151b" />
              <stop offset="100%" stopColor="#0c0d11" />
            </linearGradient>

            {/* Dark brown-black ferric magnetic oxide tape sheen */}
            <radialGradient id="magneticOxideGrad" cx="38%" cy="32%" r="68%">
              <stop offset="0%" stopColor="#322621" />
              <stop offset="45%" stopColor="#1d1614" />
              <stop offset="85%" stopColor="#120d0c" />
              <stop offset="100%" stopColor="#090706" />
            </radialGradient>

            {/* Cream-white molded hub plastic */}
            <linearGradient id="reelPlasticGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fafaf9" />
              <stop offset="60%" stopColor="#e7e5e4" />
              <stop offset="100%" stopColor="#a8a29e" />
            </linearGradient>

            {/* Steel spindle */}
            <linearGradient id="spindleSteelGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#f4f4f5" />
              <stop offset="50%" stopColor="#71717a" />
              <stop offset="100%" stopColor="#27272a" />
            </linearGradient>

            {/* Vintage cream paper sticker */}
            <linearGradient id="labelPaperGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#f8f2e4" />
              <stop offset="100%" stopColor="#eadec5" />
            </linearGradient>
          </defs>

          {/* Recessed bay floor */}
          <rect x="0" y="0" width="420" height="154" rx="8" fill="#07080b" />
          <rect x="0" y="0" width="420" height="154" rx="8" fill="url(#bayLampGlow)" />

          {/* Physical VHS T-120 Cassette Body */}
          <rect
            x="8"
            y="8"
            width="404"
            height="138"
            rx="7"
            fill="url(#vhsShellPlastic)"
            stroke="#383c4a"
            strokeWidth="1.2"
          />

          {/* Top hinged tape-guard flap groove */}
          <line x1="16" y1="20" x2="404" y2="20" stroke="#0d0e13" strokeWidth="2" />
          <line x1="16" y1="21.5" x2="404" y2="21.5" stroke="rgba(255,255,255,0.08)" strokeWidth="0.8" />

          {/* Magnetic oxide ribbon pulled across stainless guide rollers */}
          <circle cx="40" cy="34" r="4.2" fill="url(#spindleSteelGrad)" />
          <circle cx="380" cy="34" r="4.2" fill="url(#spindleSteelGrad)" />
          <path
            d={`M ${98 - leftRadius * 0.45} ${83 - leftRadius * 0.72} L 40 31 L 380 31 L ${322 + rightRadius * 0.45} ${83 - rightRadius * 0.72}`}
            fill="none"
            stroke="#2a1d17"
            strokeWidth="2.4"
          />

          {/* Left transparent reel window cutout */}
          <rect
            x="24"
            y="26"
            width="144"
            height="110"
            rx="52"
            fill="#0a0b0f"
            stroke="#2e323f"
            strokeWidth="1.4"
          />
          {/* Right transparent reel window cutout */}
          <rect
            x="252"
            y="26"
            width="144"
            height="110"
            rx="52"
            fill="#0a0b0f"
            stroke="#2e323f"
            strokeWidth="1.4"
          />

          {/* Left Supply Reel & Right Take-Up Reel */}
          <ToothedReelHub
            cx={96}
            cy={81}
            tapePackRadius={leftRadius}
            spinClass={spinClass}
            stepAngleDeg={stepAngleDeg}
          />
          <ToothedReelHub
            cx={324}
            cy={81}
            tapePackRadius={rightRadius}
            spinClass={spinClass}
            stepAngleDeg={stepAngleDeg}
          />

          {/* Center 1986 Striped VHS Paper Face Sticker */}
          <g transform="translate(151, 30)">
            <rect
              x="0"
              y="0"
              width="118"
              height="102"
              rx="4"
              fill="url(#labelPaperGrad)"
              stroke="#78716c"
              strokeWidth="0.9"
            />
            {/* Iconic 3-band 1980s VHS stripes */}
            <rect x="0" y="0" width="118" height="7" fill={c1} />
            <rect x="0" y="7" width="118" height="5" fill={c2} />
            <rect x="0" y="12" width="118" height="4" fill={c3} />

            {/* VHS Mark & Grade */}
            <rect x="7" y="21" width="28" height="12" rx="1.5" fill="#18181b" />
            <text
              x="21"
              y="30"
              textAnchor="middle"
              fill="#fafaf9"
              fontSize="8.5"
              fontWeight="800"
              fontFamily="Oswald, sans-serif"
              letterSpacing="0.8"
            >
              VHS
            </text>
            <text
              x="111"
              y="30"
              textAnchor="end"
              fill="#44403c"
              fontSize="7.5"
              fontWeight="800"
              fontFamily="JetBrains Mono, monospace"
            >
              {tapeGrade}
            </text>

            {/* Handwritten / Typewriter Repo Label Lines */}
            <line x1="7" y1="49" x2="111" y2="49" stroke="#d6cbb5" strokeWidth="0.8" />
            <line x1="7" y1="66" x2="111" y2="66" stroke="#d6cbb5" strokeWidth="0.8" />
            <line x1="7" y1="83" x2="111" y2="83" stroke="#d6cbb5" strokeWidth="0.8" />

            <text
              x="59"
              y="46"
              textAnchor="middle"
              fill="#1c1917"
              fontSize="8.2"
              fontWeight="800"
              fontFamily="JetBrains Mono, monospace"
            >
              {repoSlug.split('/')[0]?.slice(0, 16)}
            </text>
            <text
              x="59"
              y="62"
              textAnchor="middle"
              fill="#0f172a"
              fontSize="8.8"
              fontWeight="800"
              fontFamily="JetBrains Mono, monospace"
            >
              /{repoSlug.split('/')[1]?.slice(0, 15) ?? repoSlug.slice(0, 15)}
            </text>
            <text
              x="59"
              y="79"
              textAnchor="middle"
              fill="#57534e"
              fontSize="7.2"
              fontWeight="700"
              fontFamily="JetBrains Mono, monospace"
            >
              BR:{branch.slice(0, 11)} · {totalFrames}F
            </text>

            <text
              x="59"
              y="95"
              textAnchor="middle"
              fill="#78716c"
              fontSize="6.4"
              fontWeight="700"
              fontFamily="Inter, sans-serif"
              letterSpacing="0.6"
            >
              4-TRACK HI-FI GIT ARCHIVE
            </text>
          </g>

          {/* Smoked acrylic diagonal glass glare */}
          <polygon
            points="0,0 165,0 92,154 0,154"
            fill="rgba(255,255,255,0.045)"
          />
          <polygon
            points="182,0 205,0 132,154 112,154"
            fill="rgba(255,255,255,0.025)"
          />
        </svg>
      </div>
    </div>
  );
};
