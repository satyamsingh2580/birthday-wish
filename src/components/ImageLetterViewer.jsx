import React, { useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, RotateCcw, ZoomIn } from 'lucide-react';

const clamp = (v, min, max) => Math.min(max, Math.max(min, v));

export default function ImageLetterViewer({ urls = [] }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [scale, setScale] = useState(1);
  const [translate, setTranslate] = useState({ x: 0, y: 0 });

  const containerRef = useRef(null);
  const gestureRef = useRef({
    mode: null, // 'pan' | 'pinch'
    startX: 0,
    startY: 0,
    origTx: 0,
    origTy: 0,
    startDist: 0,
    origScale: 1,
    lastTap: 0,
  });

  if (!urls || urls.length === 0) return null;

  const currentUrl = urls[activeIndex] || urls[0];

  const resetZoom = () => {
    setScale(1);
    setTranslate({ x: 0, y: 0 });
  };

  const handleTouchStart = (e) => {
    if (e.touches.length === 2) {
      const t1 = e.touches[0];
      const t2 = e.touches[1];
      const dist = Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY);
      gestureRef.current = {
        ...gestureRef.current,
        mode: 'pinch',
        startDist: Math.max(dist, 10),
        origScale: scale,
        origTx: translate.x,
        origTy: translate.y,
      };
    } else if (e.touches.length === 1) {
      const now = Date.now();
      if (now - gestureRef.current.lastTap < 280) {
        // Double-tap toggle 1x <-> 2.2x
        if (scale > 1.1) {
          resetZoom();
        } else {
          setScale(2.2);
          setTranslate({ x: 0, y: 0 });
        }
        gestureRef.current.lastTap = 0;
        return;
      }
      gestureRef.current.lastTap = now;
      gestureRef.current.mode = 'pan';
      gestureRef.current.startX = e.touches[0].clientX;
      gestureRef.current.startY = e.touches[0].clientY;
      gestureRef.current.origTx = translate.x;
      gestureRef.current.origTy = translate.y;
    }
  };

  const handleTouchMove = (e) => {
    const g = gestureRef.current;
    if (g.mode === 'pinch' && e.touches.length === 2) {
      const t1 = e.touches[0];
      const t2 = e.touches[1];
      const dist = Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY);
      const nextScale = clamp(g.origScale * (dist / g.startDist), 1, 4);
      setScale(Number(nextScale.toFixed(2)));
      if (nextScale <= 1.02) {
        setTranslate({ x: 0, y: 0 });
      }
    } else if (g.mode === 'pan' && e.touches.length === 1 && scale > 1) {
      const dx = e.touches[0].clientX - g.startX;
      const dy = e.touches[0].clientY - g.startY;
      const maxPan = 220 * scale;
      setTranslate({
        x: clamp(g.origTx + dx, -maxPan, maxPan),
        y: clamp(g.origTy + dy, -maxPan, maxPan),
      });
    }
  };

  const handleTouchEnd = () => {
    gestureRef.current.mode = null;
  };

  const handleMouseDown = (e) => {
    if (scale <= 1) return;
    gestureRef.current.mode = 'pan';
    gestureRef.current.startX = e.clientX;
    gestureRef.current.startY = e.clientY;
    gestureRef.current.origTx = translate.x;
    gestureRef.current.origTy = translate.y;
  };

  const handleMouseMove = (e) => {
    const g = gestureRef.current;
    if (g.mode !== 'pan' || scale <= 1) return;
    const dx = e.clientX - g.startX;
    const dy = e.clientY - g.startY;
    const maxPan = 220 * scale;
    setTranslate({
      x: clamp(g.origTx + dx, -maxPan, maxPan),
      y: clamp(g.origTy + dy, -maxPan, maxPan),
    });
  };

  const handleMouseUp = () => {
    gestureRef.current.mode = null;
  };

  const handleDoubleClick = () => {
    if (scale > 1.1) {
      resetZoom();
    } else {
      setScale(2.2);
      setTranslate({ x: 0, y: 0 });
    }
  };

  return (
    <div className="w-full select-none">
      {/* Page & Zoom Controls */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs text-[#F5E6E8]">
        {urls.length > 1 ? (
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={activeIndex === 0}
              onClick={() => {
                setActiveIndex((i) => Math.max(0, i - 1));
                resetZoom();
              }}
              className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-white/15 bg-white/10 transition hover:bg-white/20 disabled:opacity-35"
              aria-label="Previous page"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="font-medium">
              Page {activeIndex + 1} of {urls.length}
            </span>
            <button
              type="button"
              disabled={activeIndex === urls.length - 1}
              onClick={() => {
                setActiveIndex((i) => Math.min(urls.length - 1, i + 1));
                resetZoom();
              }}
              className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-white/15 bg-white/10 transition hover:bg-white/20 disabled:opacity-35"
              aria-label="Next page"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        ) : (
          <span className="text-[11px] text-[#F5E6E8]/70">
            Pinch or double-tap to zoom
          </span>
        )}

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() =>
              scale > 1.1 ? resetZoom() : setScale(2.2)
            }
            className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-white/10 px-2.5 py-1 text-[11px] font-medium transition hover:bg-white/20"
          >
            <ZoomIn className="h-3.5 w-3.5" />
            {Math.round(scale * 100)}%
          </button>
          {scale > 1.05 && (
            <button
              type="button"
              onClick={resetZoom}
              className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-white/15 bg-white/10 transition hover:bg-white/20"
              aria-label="Reset zoom"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Pinch-to-Zoom & Drag-to-Pan Stationery Container (touch-action: none) */}
      <div
        ref={containerRef}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onTouchCancel={handleTouchEnd}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onDoubleClick={handleDoubleClick}
        style={{ touchAction: 'none' }}
        className={`relative overflow-hidden rounded-2xl border border-[#E2D8C9]/30 bg-[#F5EFE6] p-3 sm:p-4 shadow-inner ${
          scale > 1 ? 'cursor-grab active:cursor-grabbing' : 'cursor-zoom-in'
        }`}
      >
        <div
          style={{
            transform: `translate3d(${translate.x}px, ${translate.y}px, 0) scale(${scale})`,
            transformOrigin: 'center center',
            transition: gestureRef.current.mode ? 'none' : 'transform 0.18s ease-out',
          }}
          className="flex items-center justify-center"
        >
          <img
            src={currentUrl}
            alt={`Handwritten letter page ${activeIndex + 1}`}
            draggable={false}
            className="max-h-[68vh] w-auto rounded-lg bg-white object-contain shadow-md"
          />
        </div>
      </div>

      {/* Thumbnail strip for multi-page letters */}
      {urls.length > 1 && (
        <div className="mt-3 flex justify-center gap-2 overflow-x-auto py-1">
          {urls.map((u, idx) => (
            <button
              key={u}
              type="button"
              onClick={() => {
                setActiveIndex(idx);
                resetZoom();
              }}
              className={`h-14 w-11 shrink-0 overflow-hidden rounded-md border-2 transition ${
                idx === activeIndex
                  ? 'border-[#fda4af] ring-2 ring-[#fda4af]/30'
                  : 'border-white/20 opacity-65 hover:opacity-100'
              }`}
            >
              <img
                src={u}
                alt={`Page ${idx + 1}`}
                className="h-full w-full object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
