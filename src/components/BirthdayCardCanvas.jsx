import React, { useRef, useState } from 'react';
import { X, RotateCw } from 'lucide-react';
import {
  CARD_FONTS,
  CARD_TEXT_SIZES,
  getTheme,
} from '../constants/themes';
import { formatCardDate } from '../utils/formatCardDate';

const clamp = (val, min, max) => Math.min(max, Math.max(min, val));

const MINI_BOKEH = [
  { tx: '-22px', ty: '-24px' },
  { tx: '22px', ty: '-22px' },
  { tx: '-26px', ty: '14px' },
  { tx: '24px', ty: '18px' },
  { tx: '0px', ty: '-30px' },
];

/**
 * Shared 4:5 birthday card canvas used in both Creator Studio (editable)
 * and Recipient View (read-only with 3D tilt, metallic sheen & interactive stickers).
 */
export default function BirthdayCardCanvas({
  recipientName = '',
  senderName = '',
  message = '',
  themeId = 'parchment',
  fontId = 'editorial',
  sizeId = 'standard',
  createdAt,
  stickers = [],
  editable = false,
  interactiveTilt = false,
  selectedStickerId = null,
  onSelectSticker,
  onUpdateSticker,
  onDeleteSticker,
}) {
  const containerRef = useRef(null);
  const [dragState, setDragState] = useState(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, sx: 50, sy: 50, active: false });
  const [bouncingStickerId, setBouncingStickerId] = useState(null);

  const theme = getTheme(themeId);
  const font = CARD_FONTS[fontId] || CARD_FONTS.editorial;
  const textSize = CARD_TEXT_SIZES[sizeId] || CARD_TEXT_SIZES.standard;

  const bodySizeClass =
    font.id === 'handwritten' ? textSize.handwrittenBodySize : textSize.bodySize;

  const handleCardPointerMove = (e) => {
    if (editable && dragState) {
      if (dragState.mode === 'move') {
        const dx = e.clientX - dragState.startX;
        const dy = e.clientY - dragState.startY;
        const nextX = clamp(
          dragState.origXPercent + (dx / dragState.rectWidth) * 100,
          4,
          96
        );
        const nextY = clamp(
          dragState.origYPercent + (dy / dragState.rectHeight) * 100,
          4,
          96
        );
        onUpdateSticker?.(dragState.stickerId, {
          xPercent: Number(nextX.toFixed(2)),
          yPercent: Number(nextY.toFixed(2)),
        });
      } else if (dragState.mode === 'transform') {
        const currentAngle = Math.atan2(
          e.clientY - dragState.centerY,
          e.clientX - dragState.centerX
        );
        const currentDist = Math.hypot(
          e.clientX - dragState.centerX,
          e.clientY - dragState.centerY
        );
        const angleDiffDeg =
          ((currentAngle - dragState.startAngle) * 180) / Math.PI;
        const scaleRatio = currentDist / dragState.startDist;

        onUpdateSticker?.(dragState.stickerId, {
          scale: Number(
            clamp(dragState.origScale * scaleRatio, 0.5, 2.4).toFixed(2)
          ),
          rotation: Math.round(dragState.origRotation + angleDiffDeg),
        });
      }
      return;
    }

    if (interactiveTilt && containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      const nx = clamp((e.clientX - rect.left) / rect.width, 0, 1);
      const ny = clamp((e.clientY - rect.top) / rect.height, 0, 1);
      setTilt({
        rx: Number(((0.5 - ny) * 10).toFixed(2)),
        ry: Number(((nx - 0.5) * 10).toFixed(2)),
        sx: Math.round(nx * 100),
        sy: Math.round(ny * 100),
        active: true,
      });
    }
  };

  const handleCardPointerLeave = () => {
    if (interactiveTilt) {
      setTilt({ rx: 0, ry: 0, sx: 50, sy: 50, active: false });
    }
  };

  const handleStickerPointerDown = (e, sticker) => {
    if (!editable) return;
    e.stopPropagation();
    onSelectSticker?.(sticker.id);

    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;

    e.currentTarget.setPointerCapture(e.pointerId);
    setDragState({
      mode: 'move',
      stickerId: sticker.id,
      startX: e.clientX,
      startY: e.clientY,
      origXPercent: sticker.xPercent,
      origYPercent: sticker.yPercent,
      rectWidth: rect.width,
      rectHeight: rect.height,
    });
  };

  const handleTransformPointerDown = (e, sticker) => {
    if (!editable) return;
    e.stopPropagation();

    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;

    const centerX = rect.left + (sticker.xPercent / 100) * rect.width;
    const centerY = rect.top + (sticker.yPercent / 100) * rect.height;
    const startAngle = Math.atan2(e.clientY - centerY, e.clientX - centerX);
    const startDist = Math.hypot(e.clientX - centerX, e.clientY - centerY);

    e.currentTarget.setPointerCapture(e.pointerId);
    setDragState({
      mode: 'transform',
      stickerId: sticker.id,
      centerX,
      centerY,
      startAngle,
      startDist: Math.max(startDist, 12),
      origScale: sticker.scale ?? 1,
      origRotation: sticker.rotation ?? 0,
    });
  };

  const handlePointerUp = () => {
    if (dragState) {
      setDragState(null);
    }
  };

  const handleInteractiveStickerTap = (e, stickerId) => {
    if (editable) {
      e.stopPropagation();
      return;
    }
    e.stopPropagation();
    setBouncingStickerId(null);
    requestAnimationFrame(() => {
      setBouncingStickerId(stickerId);
    });
    setTimeout(() => {
      setBouncingStickerId((prev) => (prev === stickerId ? null : prev));
    }, 650);
  };

  const trimmedRecipient = recipientName?.trim() || '';
  const formattedRecipient = trimmedRecipient
    ? /^dear\b/i.test(trimmedRecipient)
      ? trimmedRecipient
      : `Dear ${trimmedRecipient}`
    : '';
  const displayRecipient = editable
    ? formattedRecipient || 'Dear Friend'
    : formattedRecipient;
  const displayMessage = editable
    ? message || 'Write your birthday wish here...'
    : message;
  const displaySender = editable ? senderName || 'Your Name' : senderName;

  return (
    <div
      className="relative"
      style={
        interactiveTilt
          ? {
              transform: `perspective(1100px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
              transition: tilt.active
                ? 'transform 0.08s ease-out'
                : 'transform 0.55s cubic-bezier(0.22, 1, 0.36, 1)',
            }
          : undefined
      }
    >
      {/* Subtle layered stationery backing sheet */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 translate-x-1.5 translate-y-2 rounded-2xl border opacity-45 ${theme.cardBg} ${theme.cardBorder}`}
      />

      <div
        ref={containerRef}
        onClick={() => editable && onSelectSticker?.(null)}
        onPointerMove={handleCardPointerMove}
        onPointerLeave={handleCardPointerLeave}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className={`relative w-full aspect-[4/5] rounded-2xl border shadow-[0_32px_80px_rgba(0,0,0,0.55)] overflow-hidden select-none transition-colors duration-300 ${theme.cardBg} ${theme.cardBorder}`}
        style={{ containerType: 'inline-size' }}
      >
        {/* Fine-grain matte cardstock texture overlay */}
        <svg
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 h-full w-full ${
            theme.isDark
              ? 'opacity-[0.06] mix-blend-soft-light'
              : 'opacity-[0.045] mix-blend-multiply'
          }`}
          xmlns="http://www.w3.org/2000/svg"
        >
          <filter id="cardstock-matte-grain">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.92"
              numOctaves="3"
              stitchTiles="stitch"
            />
          </filter>
          <rect width="100%" height="100%" filter="url(#cardstock-matte-grain)" />
        </svg>

        {/* Soft Metallic Light Sheen across card surface */}
        {interactiveTilt && (
          <div
            className="pointer-events-none absolute inset-0 z-30 transition-opacity duration-300"
            style={{
              opacity: tilt.active ? 1 : 0,
              background: `radial-gradient(circle 220px at ${tilt.sx}% ${tilt.sy}%, rgba(255, 248, 225, 0.18), transparent 70%)`,
            }}
          />
        )}

        {/* Double-line ornamental stationery frame with debossed inner highlight */}
        <div
          className={`pointer-events-none absolute inset-3 sm:inset-4 rounded-xl border ${theme.outerFrame}`}
        />
        <div
          className={`pointer-events-none absolute inset-[17px] sm:inset-[22px] rounded-lg border ${theme.innerFrame}`}
          style={{
            boxShadow: theme.isDark
              ? 'inset 0 1px 1px rgba(0, 0, 0, 0.45), 0 1px 0 rgba(255, 255, 255, 0.06)'
              : 'inset 0 1px 1px rgba(0, 0, 0, 0.08), 0 1px 0 rgba(255, 255, 255, 0.78)',
          }}
        />

        {/* Minimalist Corner Date Stamp */}
        <span
          className={`pointer-events-none absolute top-[22px] right-6 sm:top-[28px] sm:right-8 z-10 font-courier text-[13px] sm:text-[14px] font-medium tabular-nums tracking-widest opacity-80 ${theme.eyebrowText}`}
        >
          {formatCardDate(createdAt)}
        </span>

        {/* Card Typography Content */}
        <div className="relative z-10 flex h-full flex-col justify-between px-7 pt-11 pb-7 sm:px-10 sm:pt-12 sm:pb-9 pointer-events-none">
          <div className="text-center">
            <svg
              viewBox="0 0 120 12"
              className="mx-auto mb-2.5 h-2.5 w-24 opacity-75"
              fill="none"
            >
              <path
                d="M4 6H48M72 6H116"
                stroke={theme.metallicHex}
                strokeWidth="0.9"
                strokeLinecap="round"
              />
              <circle
                cx="60"
                cy="6"
                r="2.2"
                fill={theme.metallicHex}
              />
            </svg>

            <p
              style={{
                textShadow: theme.isDark
                  ? '0 1px 1px rgba(0,0,0,0.65)'
                  : '0 1px 0 rgba(255,255,255,0.72)',
              }}
              className={`text-[15px] sm:text-[17px] uppercase tracking-[0.22em] font-semibold opacity-90 ${theme.eyebrowText}`}
            >
              BIRTHDAY HAPPY HAPPY
            </p>

            {displayRecipient && (
              <h2
                style={{
                  textShadow: theme.isDark
                    ? '0 1px 1px rgba(0,0,0,0.65)'
                    : '0 1px 0 rgba(255,255,255,0.72)',
                }}
                className={`mt-2 ${font.headingClass} ${textSize.headingSize} break-words ${
                  theme.headingText
                } ${editable && !recipientName ? 'opacity-40' : ''}`}
              >
                {displayRecipient}
              </h2>
            )}

            <div className={`mx-auto mt-3 h-px w-12 ${theme.accentLine}`} />
          </div>

          <div className="my-auto py-3 text-center overflow-hidden">
            <p
              style={{
                textShadow: theme.isDark
                  ? '0 1px 1px rgba(0,0,0,0.55)'
                  : '0 1px 0 rgba(255,255,255,0.65)',
              }}
              className={`${font.bodyClass} ${bodySizeClass} whitespace-pre-wrap break-words ${
                theme.bodyText
              } ${editable && !message ? 'opacity-40 italic' : ''}`}
            >
              {displayMessage}
            </p>
          </div>

          <div className="text-center">
            <div className={`mx-auto mb-2.5 h-px w-10 ${theme.accentLine}`} />
            {displaySender && (
              <p
                className={`${font.signatureClass} text-sm sm:text-base ${
                  theme.signatureText
                } ${editable && !senderName ? 'opacity-40' : ''}`}
              >
                Yours only, {displaySender}
              </p>
            )}

            {/* Plain Solid Dark-Red Wax Dot (organic rim, fixed across all themes & fonts) */}
            <div className="mt-3 flex justify-center">
              <div
                style={{
                  borderRadius: '48% 52% 50% 50% / 50% 48% 52% 50%',
                  background:
                    'radial-gradient(circle at 34% 30%, #991b1b 0%, #881313 46%, #7f1d1d 78%, #450a0a 100%)',
                  boxShadow:
                    'inset 0 2px 4px rgba(255, 200, 200, 0.22), inset 0 -3px 5px rgba(35, 5, 5, 0.7), 0 3px 8px rgba(0, 0, 0, 0.38), 0 0 0 1.5px rgba(69, 10, 10, 0.55)',
                }}
                className="h-7 w-7"
              />
            </div>
          </div>
        </div>

        {/* Sticker Layer */}
        <div className="absolute inset-0 z-20 pointer-events-none">
          {stickers.map((sticker) => {
            const isSelected = editable && selectedStickerId === sticker.id;
            const isBouncing = !editable && bouncingStickerId === sticker.id;
            return (
              <div
                key={sticker.id}
                onPointerDown={(e) => handleStickerPointerDown(e, sticker)}
                onClick={(e) => handleInteractiveStickerTap(e, sticker.id)}
                style={{
                  left: `${sticker.xPercent}%`,
                  top: `${sticker.yPercent}%`,
                  '--rot': `${sticker.rotation || 0}deg`,
                  '--scl': sticker.scale || 1,
                  transform: `translate(-50%, -50%) rotate(${sticker.rotation || 0}deg) scale(${sticker.scale || 1})`,
                  fontSize: 'clamp(28px, 9.5cqw, 46px)',
                  touchAction: editable ? 'none' : 'manipulation',
                }}
                className={`absolute leading-none pointer-events-auto transition-shadow ${
                  editable
                    ? 'cursor-grab active:cursor-grabbing'
                    : 'cursor-pointer hover:brightness-110'
                } ${isBouncing ? 'animate-sticker-spring' : ''} ${
                  isSelected
                    ? 'ring-2 ring-amber-500/90 ring-offset-2 ring-offset-transparent rounded-lg p-1 bg-white/15 backdrop-blur-[1px]'
                    : ''
                }`}
              >
                <span className="block drop-shadow-sm">{sticker.content}</span>

                {/* Round bokeh burst on recipient tap */}
                {isBouncing && (
                  <span className="pointer-events-none absolute inset-0 flex items-center justify-center">
                    {MINI_BOKEH.map((sp, i) => (
                      <span
                        key={i}
                        style={{
                          '--tx': sp.tx,
                          '--ty': sp.ty,
                          '--rot': '90deg',
                          animation:
                            'confettiBurst 0.55s cubic-bezier(0.16, 1, 0.3, 1) forwards',
                        }}
                        className="absolute h-1.5 w-1.5 rounded-full bg-[#fda4af] shadow-[0_0_6px_rgba(225,29,72,0.75)]"
                      />
                    ))}
                  </span>
                )}

                {isSelected && (
                  <>
                    <button
                      type="button"
                      aria-label="Delete sticker"
                      onPointerDown={(e) => e.stopPropagation()}
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteSticker?.(sticker.id);
                      }}
                      className="absolute -top-2.5 -right-2.5 flex h-5 w-5 items-center justify-center rounded-full bg-rose-600 text-white shadow hover:bg-rose-700"
                      style={{
                        transform: `scale(${1 / (sticker.scale || 1)})`,
                      }}
                    >
                      <X className="h-3 w-3" />
                    </button>

                    <button
                      type="button"
                      aria-label="Resize and rotate sticker"
                      onPointerDown={(e) => handleTransformPointerDown(e, sticker)}
                      className="absolute -bottom-2.5 -right-2.5 flex h-5 w-5 cursor-nwse-resize items-center justify-center rounded-full bg-amber-700 text-white shadow hover:bg-amber-800"
                      style={{
                        transform: `scale(${1 / (sticker.scale || 1)})`,
                      }}
                    >
                      <RotateCw className="h-3 w-3" />
                    </button>
                  </>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
