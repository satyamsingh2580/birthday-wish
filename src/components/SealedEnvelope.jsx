import React, { useMemo, useState } from 'react';
import { getTheme } from '../constants/themes';

const RIBBON_CONFETTI = [
  '#be123c',
  '#e11d48',
  '#fb7185',
  '#fda4af',
  '#fff1f2',
  '#9f1239',
];

export default function SealedEnvelope({
  recipientName,
  themeId = 'parchment',
  onOpenComplete,
}) {
  const [opening, setOpening] = useState(false);
  const theme = getTheme(themeId);

  const confettiPieces = useMemo(
    () =>
      Array.from({ length: 32 }, (_, i) => {
        const angle = (i / 32) * Math.PI * 2;
        const distance = 95 + (i % 5) * 44;
        return {
          id: i,
          tx: `${Math.round(Math.cos(angle) * distance)}px`,
          ty: `${Math.round(Math.sin(angle) * distance - 36)}px`,
          rot: `${(i % 2 === 0 ? 1 : -1) * (180 + ((i * 29) % 240))}deg`,
          delay: `${(i % 5) * 0.035}s`,
          duration: `${1.0 + (i % 4) * 0.16}s`,
          color: RIBBON_CONFETTI[i % RIBBON_CONFETTI.length],
          size: 6 + (i % 4) * 2,
          isCircle: i % 3 === 0,
        };
      }),
    []
  );

  const handleOpen = () => {
    if (opening) return;
    setOpening(true);
    setTimeout(() => {
      onOpenComplete?.();
    }, 950);
  };

  return (
    <div className="relative flex min-h-[82vh] w-full flex-col items-center justify-center px-4 py-10">
      {/* Crimson light pulse & classic paper confetti ribbons */}
      {opening && (
        <div className="pointer-events-none fixed inset-0 z-40 flex items-center justify-center overflow-hidden">
          <div
            className="absolute h-48 w-48 rounded-full blur-2xl transition-all duration-700"
            style={{
              backgroundColor: 'rgba(225, 29, 72, 0.35)',
              transform: 'scale(2.4)',
              opacity: 0.9,
            }}
          />
          <div className="relative h-4 w-4">
            {confettiPieces.map((piece) => (
              <span
                key={piece.id}
                style={{
                  width: `${piece.size}px`,
                  height: piece.isCircle ? `${piece.size}px` : `${piece.size * 0.55}px`,
                  backgroundColor: piece.color,
                  borderRadius: piece.isCircle ? '9999px' : '2px',
                  boxShadow: `0 0 8px ${piece.color}88`,
                  '--tx': piece.tx,
                  '--ty': piece.ty,
                  '--rot': piece.rot,
                  animation: `confettiBurst ${piece.duration} cubic-bezier(0.16, 1, 0.3, 1) ${piece.delay} forwards`,
                }}
                className="absolute left-0 top-0 opacity-0"
              />
            ))}
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={handleOpen}
        aria-label={`Open birthday letter for ${recipientName}`}
        className={`group relative w-full max-w-[390px] aspect-[4/3] perspective-1000 focus:outline-none ${
          opening ? 'scale-[1.03] transition-transform duration-500' : 'animate-float-slow cursor-pointer'
        }`}
      >
        {/* Crimson Backlight Halo behind floating envelope */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-6 rounded-full blur-3xl opacity-75 transition-opacity duration-500 group-hover:opacity-95"
          style={{ backgroundColor: 'rgba(225, 29, 72, 0.35)' }}
        />

        {/* Envelope Body */}
        <div
          style={{ backgroundColor: theme.envelopeOuter }}
          className="relative h-full w-full rounded-2xl shadow-[0_32px_80px_rgba(0,0,0,0.68)] transition-transform duration-300 group-hover:scale-[1.02] overflow-hidden border border-white/15"
        >
          {/* Inner liner */}
          <div
            style={{ backgroundColor: theme.envelopeInner }}
            className="absolute inset-x-3 top-2 bottom-3 rounded-xl opacity-90"
          />

          {/* Inner card rising smoothly as flap opens */}
          <div
            className="absolute inset-x-6 top-4 bottom-6 rounded-lg bg-white/95 shadow-md transition-transform duration-700 ease-out"
            style={{
              transform: opening ? 'translateY(-36px) scale(1.03)' : 'translateY(10px)',
            }}
          />

          {/* Bottom & Side folds */}
          <svg
            viewBox="0 0 400 300"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 h-full w-full"
          >
            <polygon
              points="0,300 200,155 400,300"
              fill={theme.envelopeOuter}
              stroke="rgba(0,0,0,0.08)"
              strokeWidth="1"
            />
            <polygon
              points="0,0 200,155 0,300"
              fill={theme.envelopeFlap}
              opacity="0.78"
            />
            <polygon
              points="400,0 200,155 400,300"
              fill={theme.envelopeFlap}
              opacity="0.78"
            />
          </svg>

          {/* 3D Top Flap */}
          <div
            style={{
              transformOrigin: 'top center',
              transform: opening ? 'rotateX(175deg)' : 'rotateX(0deg)',
              transition: 'transform 0.65s cubic-bezier(0.4, 0, 0.2, 1)',
            }}
            className="absolute inset-x-0 top-0 h-[56%] z-20 preserve-3d"
          >
            <svg
              viewBox="0 0 400 170"
              preserveAspectRatio="none"
              className="h-full w-full drop-shadow-md"
            >
              <polygon
                points="0,0 400,0 200,165"
                fill={theme.envelopeFlap}
                stroke="rgba(0,0,0,0.1)"
                strokeWidth="1"
              />
            </svg>
          </div>

          {/* Plain Solid Dark-Red Wax Dot (no star, heart, or initial) */}
          <div
            style={{
              background:
                'radial-gradient(circle at 32% 30%, #991b1b 0%, #881313 45%, #7f1d1d 75%, #450a0a 100%)',
              transform: opening
                ? 'translate(-50%, -50%) scale(1.25)'
                : 'translate(-50%, -50%) scale(1)',
              opacity: opening ? 0 : 1,
            }}
            className={`absolute left-1/2 top-[52%] z-30 h-14 w-14 rounded-full border-2 border-[#5c1111]/80 ring-2 ring-white/15 transition-all duration-300 group-hover:scale-110 ${
              opening ? '' : 'animate-seal-pulse'
            }`}
          />

          {/* Addressee */}
          <div className="absolute inset-x-6 bottom-5 z-20 text-center">
            <p
              className={`text-[10px] uppercase tracking-[0.28em] font-semibold ${
                theme.isDark ? 'text-[#E5D5D8]' : 'text-[#7A6857]'
              }`}
            >
              A letter for
            </p>
            <p
              className={`mt-1 font-playfair text-xl sm:text-2xl font-semibold truncate ${
                theme.isDark ? 'text-[#FAF5EC]' : 'text-[#2B2623]'
              }`}
            >
              {recipientName}
            </p>
          </div>
        </div>
      </button>

      <p
        className={`mt-8 text-xs font-medium tracking-[0.18em] uppercase text-[#F5E6E8]/85 transition-opacity duration-300 ${
          opening ? 'opacity-0' : 'opacity-90'
        }`}
      >
        Tap the Seal to Open
      </p>
    </div>
  );
}
