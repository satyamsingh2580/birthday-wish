import React, { useEffect, useId, useRef, useState } from 'react';

const HOLD_DURATION_MS = 700;
const UNFOLD_DURATION_MS = 3400;

const clamp = (val, min, max) => Math.min(max, Math.max(min, val));
const easeOutCubic = (t) => 1 - Math.pow(1 - clamp(t, 0, 1), 3);

// 4 horizontal/diagonal hinged paper zones from top (0%) to bottom (100%)
const FOLD_ZONES = [
  {
    id: 'z1',
    top: '0%',
    height: '27%',
    center: 0.135,
    rx: 14,
    ry: -8,
    tz: 16,
    ridgeGradient:
      'linear-gradient(155deg, rgba(255,255,255,0.42) 0%, rgba(255,255,255,0.08) 45%, rgba(0,0,0,0) 100%)',
    valleyGradient:
      'linear-gradient(172deg, rgba(0,0,0,0.08) 0%, rgba(0,0,0,0.34) 72%, rgba(0,0,0,0.48) 100%)',
    creaseLine: 'M0,88 Q180,66 400,96',
  },
  {
    id: 'z2',
    top: '25%',
    height: '27%',
    center: 0.385,
    rx: -16,
    ry: 10,
    tz: 22,
    ridgeGradient:
      'linear-gradient(205deg, rgba(255,255,255,0.46) 0%, rgba(255,255,255,0.05) 55%, rgba(0,0,0,0) 100%)',
    valleyGradient:
      'linear-gradient(185deg, rgba(0,0,0,0.38) 0%, rgba(0,0,0,0.12) 48%, rgba(0,0,0,0.36) 100%)',
    creaseLine: 'M0,96 L190,68 L400,90',
  },
  {
    id: 'z3',
    top: '50%',
    height: '27%',
    center: 0.635,
    rx: 15,
    ry: -11,
    tz: 18,
    ridgeGradient:
      'linear-gradient(148deg, rgba(255,255,255,0.40) 0%, rgba(255,255,255,0.06) 52%, rgba(0,0,0,0) 100%)',
    valleyGradient:
      'linear-gradient(176deg, rgba(0,0,0,0.32) 0%, rgba(0,0,0,0.10) 55%, rgba(0,0,0,0.42) 100%)',
    creaseLine: 'M0,78 L215,98 L400,72',
  },
  {
    id: 'z4',
    top: '75%',
    height: '25%',
    center: 0.875,
    rx: -13,
    ry: 7,
    tz: 12,
    ridgeGradient:
      'linear-gradient(195deg, rgba(255,255,255,0.38) 0%, rgba(255,255,255,0.04) 55%, rgba(0,0,0,0) 100%)',
    valleyGradient:
      'linear-gradient(182deg, rgba(0,0,0,0.36) 0%, rgba(0,0,0,0.14) 60%, rgba(0,0,0,0.22) 100%)',
    creaseLine: 'M0,18 L210,36 L400,12',
  },
];

export default function CrumpledPaperReveal({
  replayKey = 0,
  onComplete,
  children,
}) {
  const rawFilterId = useId().replace(/:/g, '');
  const filterId = `paper-crumple-warp-${rawFilterId}`;

  // progress: 0 (fully crumpled) -> 1 (100% ironed flat)
  const [progress, setProgress] = useState(0);
  const [isFlat, setIsFlat] = useState(false);
  const rafRef = useRef(null);
  const holdTimerRef = useRef(null);

  useEffect(() => {
    setProgress(0);
    setIsFlat(false);

    if (holdTimerRef.current) clearTimeout(holdTimerRef.current);
    if (rafRef.current) cancelAnimationFrame(rafRef.current);

    holdTimerRef.current = setTimeout(() => {
      const startTime = performance.now();

      const tick = (now) => {
        const elapsed = now - startTime;
        const rawT = clamp(elapsed / UNFOLD_DURATION_MS, 0, 1);
        const eased = easeOutCubic(rawT);
        setProgress(eased);

        if (rawT < 1) {
          rafRef.current = requestAnimationFrame(tick);
        } else {
          setProgress(1);
          setIsFlat(true);
          onComplete?.();
        }
      };

      rafRef.current = requestAnimationFrame(tick);
    }, HOLD_DURATION_MS);

    return () => {
      if (holdTimerRef.current) clearTimeout(holdTimerRef.current);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [replayKey]);

  // Sweep front moves from -0.10 (above top) to 1.15 (past bottom)
  const sweepY = -0.1 + progress * 1.25;
  const globalCrumple = 1 - progress;

  // SVG displacementMap scale: 18 when crumpled -> 0 when flat
  const displacementScale = isFlat ? 0 : Number((18 * globalCrumple).toFixed(2));

  // Overall sheet 3D lift & contact shadow transition
  const overallScale = 0.91 + 0.09 * progress;
  const overallRotateX = (7.5 * globalCrumple).toFixed(2);
  const overallRotateY = (-5.5 * globalCrumple).toFixed(2);
  const overallTranslateY = (14 * globalCrumple).toFixed(1);

  // Progressive edge straightening driven by sweepY at each vertical level
  const zoneCrumpleAt = (yNorm) =>
    1 - clamp((sweepY - (yNorm - 0.16)) / 0.26, 0, 1);

  const cTop = zoneCrumpleAt(0.05);
  const cUpper = zoneCrumpleAt(0.32);
  const cMid = zoneCrumpleAt(0.58);
  const cLower = zoneCrumpleAt(0.84);
  const cBot = zoneCrumpleAt(0.98);

  const clipPolygon = isFlat
    ? undefined
    : `polygon(
        ${(2.6 * cTop).toFixed(2)}% ${(2.2 * cTop).toFixed(2)}%,
        50% ${(3.2 * cTop).toFixed(2)}%,
        ${(100 - 2.4 * cTop).toFixed(2)}% ${(1.8 * cTop).toFixed(2)}%,
        ${(100 - 0.8 * cUpper).toFixed(2)}% 32%,
        ${(100 - 2.8 * cMid).toFixed(2)}% 58%,
        ${(100 - 1.2 * cLower).toFixed(2)}% 84%,
        ${(100 - 2.6 * cBot).toFixed(2)}% ${(100 - 2.0 * cBot).toFixed(2)}%,
        52% ${(100 - 3.0 * cBot).toFixed(2)}%,
        ${(2.4 * cBot).toFixed(2)}% ${(100 - 1.8 * cBot).toFixed(2)}%,
        ${(1.2 * cLower).toFixed(2)}% 84%,
        ${(2.9 * cMid).toFixed(2)}% 58%,
        ${(0.9 * cUpper).toFixed(2)}% 32%
      )`;

  const sweepTopPercent = clamp(sweepY * 100, -8, 108);
  const sweepOpacity =
    !isFlat && progress > 0.01 && progress < 0.99
      ? Math.sin(clamp(progress, 0, 1) * Math.PI) * 0.95
      : 0;

  return (
    <div className="relative w-full" style={{ perspective: '1400px' }}>
      {/* Inline SVG Displacement Filter for real paper & ink crease distortion */}
      {!isFlat && (
        <svg className="pointer-events-none absolute h-0 w-0" aria-hidden="true">
          <defs>
            <filter id={filterId} x="-8%" y="-8%" width="116%" height="116%">
              <feTurbulence
                type="fractalNoise"
                baseFrequency="0.016 0.024"
                numOctaves="3"
                seed="7"
                result="crumpleNoise"
              />
              <feDisplacementMap
                in="SourceGraphic"
                in2="crumpleNoise"
                scale={displacementScale}
                xChannelSelector="R"
                yChannelSelector="G"
              />
            </filter>
          </defs>
        </svg>
      )}

      {/* Crimson Backlight Bloom */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-6 rounded-3xl blur-3xl transition-opacity duration-700"
        style={{
          backgroundColor: 'rgba(225, 29, 72, 0.30)',
          opacity: 0.55 + 0.3 * progress,
        }}
      />

      {/* Lifted -> Contact Shadow & 3D Sheet Container */}
      <div
        style={{
          transformStyle: 'preserve-3d',
          transform: isFlat
            ? 'none'
            : `translate3d(0, ${overallTranslateY}px, 0) scale(${overallScale.toFixed(4)}) rotateX(${overallRotateX}deg) rotateY(${overallRotateY}deg)`,
          clipPath: clipPolygon,
          boxShadow: isFlat
            ? '0 22px 50px rgba(0, 0, 0, 0.55)'
            : `0 ${(28 * globalCrumple + 22).toFixed(0)}px ${(65 * globalCrumple + 45).toFixed(0)}px rgba(0, 0, 0, ${(0.72 - 0.17 * progress).toFixed(2)})`,
        }}
        className="relative rounded-2xl"
      >
        {/* Physical Ink & Paper Warp applied to the card while crumpled */}
        <div
          style={{
            filter: !isFlat && displacementScale > 0.08 ? `url(#${filterId})` : 'none',
          }}
        >
          {children}
        </div>

        {/* 4 Hinged 3D Paper Zones (overhead ridge highlights & dark valley crease shadows) */}
        {!isFlat && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-30 overflow-hidden rounded-2xl"
            style={{ transformStyle: 'preserve-3d' }}
          >
            {FOLD_ZONES.map((zone) => {
              const zCrumple = zoneCrumpleAt(zone.center);
              if (zCrumple <= 0.005) return null;

              return (
                <div
                  key={zone.id}
                  style={{
                    top: zone.top,
                    height: zone.height,
                    opacity: zCrumple,
                    transform: `perspective(1400px) rotateX(${(zone.rx * zCrumple).toFixed(2)}deg) rotateY(${(zone.ry * zCrumple).toFixed(2)}deg) translateZ(${(zone.tz * zCrumple).toFixed(1)}px)`,
                  }}
                  className="absolute inset-x-0"
                >
                  {/* Valley shadow (dark crease) */}
                  <div
                    className="absolute inset-0 mix-blend-multiply"
                    style={{ background: zone.valleyGradient }}
                  />
                  {/* Ridge highlight (overhead light catching fold) */}
                  <div
                    className="absolute inset-0 mix-blend-soft-light"
                    style={{ background: zone.ridgeGradient }}
                  />
                  {/* Sharp fold line */}
                  <svg
                    viewBox="0 0 400 100"
                    preserveAspectRatio="none"
                    className="absolute inset-0 h-full w-full"
                  >
                    <path
                      d={zone.creaseLine}
                      stroke="rgba(0, 0, 0, 0.28)"
                      strokeWidth="1.3"
                      fill="none"
                    />
                    <path
                      d={zone.creaseLine}
                      stroke="rgba(255, 255, 255, 0.24)"
                      strokeWidth="0.9"
                      transform="translate(0, 1.5)"
                      fill="none"
                    />
                  </svg>
                </div>
              );
            })}

            {/* Diagonal cross-creases that fade progressively */}
            <svg
              viewBox="0 0 400 500"
              preserveAspectRatio="none"
              className="absolute inset-0 h-full w-full"
              style={{ opacity: globalCrumple * 0.85 }}
            >
              <line
                x1="15"
                y1="0"
                x2="240"
                y2="500"
                stroke="rgba(0,0,0,0.22)"
                strokeWidth="1.2"
              />
              <line
                x1="365"
                y1="0"
                x2="155"
                y2="500"
                stroke="rgba(0,0,0,0.2)"
                strokeWidth="1.1"
              />
            </svg>
          </div>
        )}

        {/* Active Top-to-Bottom Pressing Highlight Band */}
        {sweepOpacity > 0.01 && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 z-40 h-20 -translate-y-1/2"
            style={{
              top: `${sweepTopPercent.toFixed(2)}%`,
              opacity: sweepOpacity,
              background:
                'linear-gradient(180deg, rgba(255,244,246,0) 0%, rgba(255,241,242,0.44) 46%, rgba(253,164,175,0.20) 64%, rgba(255,244,246,0) 100%)',
              boxShadow: '0 0 26px rgba(255, 241, 242, 0.35)',
            }}
          />
        )}
      </div>
    </div>
  );
}
