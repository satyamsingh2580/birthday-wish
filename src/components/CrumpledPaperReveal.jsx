import React, { useEffect, useRef } from 'react';
import { getTheme } from '../constants/themes';

const BALL_PALETTES = {
  parchment: {
    base: '#F3E7D2',
    light: '#FDF8EE',
    mid: '#E6D4B7',
    shadow: '#CBB38E',
    deep: '#AD9168',
    crease: 'rgba(92, 68, 38, 0.34)',
  },
  starlit: {
    base: '#241C38',
    light: '#362B52',
    mid: '#1D162E',
    shadow: '#150F23',
    deep: '#0D0917',
    crease: 'rgba(226, 195, 125, 0.24)',
  },
  sage: {
    base: '#E3ECD9',
    light: '#F3F7EE',
    mid: '#CFDDC4',
    shadow: '#B2C5A5',
    deep: '#8FA681',
    crease: 'rgba(54, 78, 50, 0.28)',
  },
  rosewater: {
    base: '#F7DFE4',
    light: '#FFF4F6',
    mid: '#ECC7CF',
    shadow: '#D5A4B0',
    deep: '#BA808E',
    crease: 'rgba(110, 48, 58, 0.28)',
  },
  midnight: {
    base: '#1A2540',
    light: '#28385E',
    mid: '#141D33',
    shadow: '#0E1526',
    deep: '#080D18',
    crease: 'rgba(231, 169, 91, 0.24)',
  },
  sunset: {
    base: '#FCE1D2',
    light: '#FFF4ED',
    mid: '#F2C9B5',
    shadow: '#DBA58C',
    deep: '#BE8167',
    crease: 'rgba(122, 54, 38, 0.28)',
  },
};

export default function CrumpledPaperReveal({
  phase,
  recipientName,
  themeId = 'parchment',
  onUnfoldStart,
  onPhaseChange,
  children,
}) {
  const timersRef = useRef([]);
  const theme = getTheme(themeId);
  const palette = BALL_PALETTES[theme.id] || BALL_PALETTES.parchment;

  useEffect(() => {
    return () => {
      timersRef.current.forEach((t) => clearTimeout(t));
    };
  }, []);

  const handleTapBall = () => {
    if (phase !== 'crumpled') return;
    timersRef.current.forEach((t) => clearTimeout(t));
    timersRef.current = [];

    onUnfoldStart?.();
    onPhaseChange?.('unfolding');

    const t1 = setTimeout(() => {
      onPhaseChange?.('ironing');
    }, 680);

    const t2 = setTimeout(() => {
      onPhaseChange?.('flat');
    }, 1580);

    timersRef.current = [t1, t2];
  };

  if (phase === 'crumpled') {
    return (
      <div className="relative flex min-h-[78vh] w-full flex-col items-center justify-center px-4 py-10">
        {recipientName && (
          <p className="mb-6 text-[11px] font-medium uppercase tracking-[0.26em] text-[#F5E6E8]/75">
            For {recipientName}
          </p>
        )}

        <button
          type="button"
          onClick={handleTapBall}
          aria-label={`Tap to unfold birthday letter for ${recipientName || 'you'}`}
          className="group relative flex items-center justify-center focus:outline-none animate-float-slow cursor-pointer"
        >
          {/* Crimson Backlight Halo */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-8 rounded-full blur-3xl opacity-80 transition-opacity duration-500 group-hover:opacity-100"
            style={{ backgroundColor: 'rgba(225, 29, 72, 0.35)' }}
          />

          {/* Sculpted Irregular Polygon-Faceted Crumpled Paper Ball */}
          <div className="relative h-60 w-60 sm:h-68 sm:w-68 transition-transform duration-300 group-hover:scale-[1.04] active:scale-95">
            <svg
              viewBox="0 0 280 280"
              className="h-full w-full drop-shadow-[0_28px_45px_rgba(0,0,0,0.75)]"
            >
              {/* Outer irregular silhouette */}
              <polygon
                points="142,20 198,36 244,76 258,136 242,198 196,246 138,260 76,244 34,196 22,134 42,74 88,32"
                fill={palette.base}
              />

              {/* Faceted crumpled polygons (highlights, midtones, deep folds) */}
              <polygon points="142,20 198,36 154,96 102,78" fill={palette.light} />
              <polygon points="88,32 142,20 102,78 62,92" fill={palette.mid} />
              <polygon points="198,36 244,76 196,112 154,96" fill={palette.shadow} />
              <polygon points="42,74 88,32 62,92 38,128" fill={palette.light} />
              <polygon points="244,76 258,136 208,148 196,112" fill={palette.mid} />
              <polygon points="102,78 154,96 138,144 86,126" fill={palette.base} />
              <polygon points="154,96 196,112 184,162 138,144" fill={palette.light} />
              <polygon points="62,92 102,78 86,126 48,146" fill={palette.shadow} />
              <polygon points="22,134 42,74 38,128 48,146" fill={palette.deep} />
              <polygon points="196,112 208,148 242,198 184,162" fill={palette.deep} />
              <polygon points="258,136 242,198 208,148" fill={palette.shadow} />
              <polygon points="86,126 138,144 118,196 68,184" fill={palette.mid} />
              <polygon points="138,144 184,162 168,212 118,196" fill={palette.shadow} />
              <polygon points="22,134 48,146 68,184 34,196" fill={palette.mid} />
              <polygon points="184,162 242,198 196,246 168,212" fill={palette.light} />
              <polygon points="34,196 68,184 118,196 76,244" fill={palette.shadow} />
              <polygon points="118,196 168,212 138,260 76,244" fill={palette.base} />
              <polygon points="168,212 196,246 138,260" fill={palette.deep} />

              {/* Crisp angular crease lines */}
              <g stroke={palette.crease} strokeWidth="1.35" strokeLinejoin="round" fill="none">
                <polyline points="142,20 102,78 154,96 198,36" />
                <polyline points="88,32 62,92 102,78 138,144 154,96 196,112 244,76" />
                <polyline points="42,74 62,92 86,126 138,144 184,162 208,148 258,136" />
                <polyline points="22,134 48,146 86,126 68,184 118,196 168,212 184,162 242,198" />
                <polyline points="34,196 68,184 76,244 118,196 138,260 168,212 196,246" />
              </g>
            </svg>

            {/* Plain Solid Dark-Red Wax Dot in the center */}
            <div
              style={{
                borderRadius: '48% 52% 50% 50% / 50% 48% 52% 50%',
                background:
                  'radial-gradient(circle at 34% 30%, #991b1b 0%, #881313 48%, #7f1d1d 78%, #450a0a 100%)',
                boxShadow:
                  'inset 0 2px 5px rgba(255, 200, 200, 0.22), inset 0 -3px 6px rgba(35, 5, 5, 0.72), 0 6px 16px rgba(0, 0, 0, 0.55), 0 0 0 2px rgba(69, 10, 10, 0.6)',
              }}
              className="animate-seal-pulse absolute left-1/2 top-1/2 h-12 w-12 -translate-x-1/2 -translate-y-1/2 transition-transform duration-300 group-hover:scale-110"
            />
          </div>
        </button>

        <p className="mt-6 text-xs font-medium uppercase tracking-[0.22em] text-[#F5E6E8]/85">
          Tap to Unfold
        </p>
      </div>
    );
  }

  const isUnfolding = phase === 'unfolding';
  const isIroning = phase === 'ironing';
  const isFlat = phase === 'flat';

  return (
    <div className="relative w-full">
      {/* Crimson Backlight Bloom */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-6 rounded-3xl blur-3xl opacity-80 transition-opacity duration-500"
        style={{ backgroundColor: 'rgba(225, 29, 72, 0.32)' }}
      />

      {/* Stage 2: Unfolding & Top-to-Bottom Ironing Wrapper */}
      <div
        className={`relative transition-[clip-path] duration-700 ease-out ${
          isUnfolding ? 'animate-unfold-ball' : ''
        } ${isIroning ? 'animate-iron-flatten' : ''}`}
        style={
          isUnfolding
            ? {
                clipPath:
                  'polygon(2% 1%, 48% 0%, 98% 2%, 100% 34%, 97% 68%, 99% 98%, 54% 100%, 2% 98%, 0% 62%, 3% 28%)',
              }
            : {
                clipPath: 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)',
              }
        }
      >
        {children}

        {/* Heavy SVG Crease-Shadow Overlay (fades out as iron passes) */}
        {!isFlat && (
          <svg
            viewBox="0 0 400 500"
            preserveAspectRatio="none"
            className={`pointer-events-none absolute inset-0 z-30 h-full w-full rounded-2xl ${
              isIroning ? 'animate-crease-fade' : 'opacity-85'
            }`}
          >
            {/* Subtle fold facet shadows */}
            <polygon points="0,0 210,165 0,240" fill="rgba(0,0,0,0.12)" />
            <polygon points="400,0 210,165 400,260" fill="rgba(255,255,255,0.08)" />
            <polygon points="0,240 210,165 180,355 0,500" fill="rgba(0,0,0,0.09)" />
            <polygon points="400,260 180,355 400,500" fill="rgba(0,0,0,0.14)" />

            {/* Angular crease lines */}
            <g
              stroke="rgba(0,0,0,0.28)"
              strokeWidth="1.4"
              fill="none"
            >
              <line x1="0" y1="120" x2="400" y2="190" />
              <line x1="0" y1="310" x2="400" y2="255" />
              <line x1="195" y1="0" x2="175" y2="500" />
              <polyline points="0,0 210,165 400,40" />
              <polyline points="0,460 180,355 400,500" />
            </g>
            <g
              stroke="rgba(255,255,255,0.22)"
              strokeWidth="1"
              fill="none"
            >
              <line x1="0" y1="122" x2="400" y2="192" />
              <line x1="0" y1="312" x2="400" y2="257" />
              <line x1="197" y1="0" x2="177" y2="500" />
            </g>
          </svg>
        )}

        {/* Warm Light-Bar "Ironing" Sweep */}
        {isIroning && (
          <div className="pointer-events-none absolute inset-0 z-40 overflow-hidden rounded-2xl">
            <div
              className="animate-iron-sweep absolute inset-x-0 h-16"
              style={{
                background:
                  'linear-gradient(180deg, rgba(255,244,246,0) 0%, rgba(255,241,242,0.55) 48%, rgba(253,164,175,0.28) 65%, rgba(255,244,246,0) 100%)',
                boxShadow: '0 0 28px rgba(255, 241, 242, 0.45)',
              }}
            />
          </div>
        )}
      </div>
    </div>
  );
}
