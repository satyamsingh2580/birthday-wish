import React from 'react';

const EMBER_PARTICLES = [
  { id: 1, left: '12%', top: '18%', size: 4, dur: '7.5s', delay: '0s', dx: '12px', dy: '-22px', color: 'rgba(225, 29, 72, 0.42)' },
  { id: 2, left: '22%', top: '68%', size: 5, dur: '9s', delay: '1.1s', dx: '-10px', dy: '-16px', color: 'rgba(159, 18, 57, 0.35)' },
  { id: 3, left: '36%', top: '26%', size: 3, dur: '6.8s', delay: '2.2s', dx: '14px', dy: '-20px', color: 'rgba(251, 113, 133, 0.32)' },
  { id: 4, left: '48%', top: '14%', size: 4, dur: '8.2s', delay: '0.5s', dx: '-8px', dy: '-14px', color: 'rgba(225, 29, 72, 0.36)' },
  { id: 5, left: '64%', top: '74%', size: 5, dur: '9.4s', delay: '1.7s', dx: '10px', dy: '-24px', color: 'rgba(159, 18, 57, 0.32)' },
  { id: 6, left: '78%', top: '28%', size: 4, dur: '7.2s', delay: '0.8s', dx: '-12px', dy: '-18px', color: 'rgba(225, 29, 72, 0.38)' },
  { id: 7, left: '88%', top: '60%', size: 3, dur: '6.4s', delay: '2.7s', dx: '8px', dy: '-15px', color: 'rgba(251, 113, 133, 0.3)' },
  { id: 8, left: '42%', top: '84%', size: 4.5, dur: '8.6s', delay: '1.4s', dx: '-14px', dy: '-20px', color: 'rgba(225, 29, 72, 0.35)' },
  { id: 9, left: '16%', top: '46%', size: 3, dur: '6.2s', delay: '3.2s', dx: '9px', dy: '-12px', color: 'rgba(159, 18, 57, 0.3)' },
  { id: 10, left: '72%', top: '48%', size: 4, dur: '7.8s', delay: '2.1s', dx: '-9px', dy: '-19px', color: 'rgba(225, 29, 72, 0.38)' },
];

const CRIMSON_VIGNETTE_BG =
  'radial-gradient(ellipse 72% 65% at 50% 45%, #a61b32 0%, #8c1428 18%, #590d1a 38%, #24060b 58%, #090305 78%, #030203 100%)';

export default function AtmosphericBackdrop({ children }) {
  return (
    <div className="relative min-h-screen w-full overflow-x-hidden bg-[#030203]">
      {/* Velvety Black-Edge to Crimson-Red Center Radial Vignette */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div
          className="absolute inset-0"
          style={{ background: CRIMSON_VIGNETTE_BG }}
        />

        {/* Soft Crimson-Rose Ambient Glow */}
        <div
          className="animate-glow-pulse absolute left-1/2 top-[44%] h-[500px] w-[500px] -translate-x-1/2 -translate-y-1/2 rounded-full blur-[120px]"
          style={{ backgroundColor: 'rgba(225, 29, 72, 0.35)' }}
        />
        <div
          className="absolute left-1/2 top-[48%] h-[680px] w-[680px] -translate-x-1/2 -translate-y-1/2 rounded-full blur-[150px]"
          style={{ backgroundColor: 'rgba(159, 18, 57, 0.25)' }}
        />

        {/* Round Crimson-Rose Ember / Bokeh Particles */}
        {EMBER_PARTICLES.map((p) => (
          <span
            key={p.id}
            style={{
              left: p.left,
              top: p.top,
              width: `${p.size}px`,
              height: `${p.size}px`,
              backgroundColor: p.color,
              boxShadow: `0 0 10px ${p.color}`,
              '--dur': p.dur,
              '--delay': p.delay,
              '--dx': p.dx,
              '--dy': p.dy,
            }}
            className="animate-dust absolute rounded-full"
          />
        ))}

        {/* Faint Paper-Grain Texture Overlay */}
        <svg
          className="absolute inset-0 h-full w-full opacity-[0.035] mix-blend-screen"
          xmlns="http://www.w3.org/2000/svg"
        >
          <filter id="crimson-grain-noise">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.85"
              numOctaves="3"
              stitchTiles="stitch"
            />
          </filter>
          <rect width="100%" height="100%" filter="url(#crimson-grain-noise)" />
        </svg>
      </div>

      <div className="relative z-10">{children}</div>
    </div>
  );
}
