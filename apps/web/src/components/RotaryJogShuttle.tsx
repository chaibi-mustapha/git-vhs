import React, { useRef, useState } from 'react';

interface RotaryJogShuttleProps {
  frameIndex: number;
  totalFrames: number;
  onStep: (delta: -1 | 1) => void;
}

export const RotaryJogShuttle: React.FC<RotaryJogShuttleProps> = ({
  frameIndex,
  totalFrames,
  onStep
}) => {
  const wheelRef = useRef<HTMLDivElement | null>(null);
  const lastAngleRef = useRef<number | null>(null);
  const accumDegRef = useRef<number>(0);
  const [visualAngle, setVisualAngle] = useState<number>(0);
  const [isGrabbing, setIsGrabbing] = useState<boolean>(false);

  const computePointerAngle = (clientX: number, clientY: number): number => {
    const el = wheelRef.current;
    if (!el) return 0;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    return (Math.atan2(clientY - cy, clientX - cx) * 180) / Math.PI;
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    lastAngleRef.current = computePointerAngle(e.clientX, e.clientY);
    accumDegRef.current = 0;
    setIsGrabbing(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isGrabbing || lastAngleRef.current === null) return;
    const nextAngle = computePointerAngle(e.clientX, e.clientY);
    let delta = nextAngle - lastAngleRef.current;
    if (delta > 180) delta -= 360;
    if (delta < -180) delta += 360;
    lastAngleRef.current = nextAngle;

    setVisualAngle((prev) => prev + delta);
    accumDegRef.current += delta;

    const threshold = 24;
    while (accumDegRef.current >= threshold) {
      accumDegRef.current -= threshold;
      onStep(1);
    }
    while (accumDegRef.current <= -threshold) {
      accumDegRef.current += threshold;
      onStep(-1);
    }
  };

  const handlePointerUp = () => {
    lastAngleRef.current = null;
    setIsGrabbing(false);
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    e.preventDefault();
    const dir: -1 | 1 = e.deltaY > 0 ? 1 : -1;
    setVisualAngle((prev) => prev + dir * 28);
    onStep(dir);
  };

  const displayAngle = visualAngle + frameIndex * 26;

  return (
    <div className="jog-shuttle-module">
      <div className="jog-ring-labels">
        <span>◄◄ SHUTTLE</span>
        <span className="jog-center-tag">JOG / EDIT</span>
        <span>SHUTTLE ►►</span>
      </div>

      <div className="jog-assembly-row">
        <button
          type="button"
          className="jog-nudge-btn"
          onClick={() => {
            setVisualAngle((v) => v - 28);
            onStep(-1);
          }}
          disabled={frameIndex <= 0}
          title="Step 1 commit backward"
        >
          -1F
        </button>

        <div
          ref={wheelRef}
          className={`jog-outer-shuttle ${isGrabbing ? 'grabbing' : ''}`}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onWheel={handleWheel}
          role="slider"
          aria-label="Rotary Jog Shuttle Commit Wheel"
          aria-valuemin={1}
          aria-valuemax={totalFrames}
          aria-valuenow={frameIndex + 1}
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'ArrowLeft') onStep(-1);
            if (e.key === 'ArrowRight') onStep(1);
          }}
        >
          {/* Spun aluminum inner platter */}
          <div
            className="jog-aluminum-platter"
            style={{ transform: `rotate(${displayAngle}deg)` }}
          >
            <div className="jog-finger-dimple" />
          </div>
          {/* Specular stationary light sheen across spun metal */}
          <div className="jog-metal-sheen" aria-hidden="true" />
        </div>

        <button
          type="button"
          className="jog-nudge-btn"
          onClick={() => {
            setVisualAngle((v) => v + 28);
            onStep(1);
          }}
          disabled={frameIndex >= totalFrames - 1}
          title="Step 1 commit forward"
        >
          +1F
        </button>
      </div>
      <div className="jog-caption">DRAG OR SCROLL WHEEL</div>
    </div>
  );
};
