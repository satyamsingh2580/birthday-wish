import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, X, ZoomIn, ZoomOut } from 'lucide-react';

export default function ImageLetterViewer({ urls = [] }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [zoomed, setZoomed] = useState(false);

  if (!urls || urls.length === 0) return null;

  const currentUrl = urls[activeIndex] || urls[0];

  return (
    <div className="w-full">
      {urls.length > 1 && (
        <div className="mb-4 flex items-center justify-between rounded-xl border border-[#E6DDD0] bg-white/90 px-4 py-2.5 shadow-sm">
          <button
            type="button"
            disabled={activeIndex === 0}
            onClick={() => setActiveIndex((i) => Math.max(0, i - 1))}
            className="inline-flex items-center gap-1 rounded-lg border border-[#E6DDD0] px-2.5 py-1.5 text-xs font-medium text-[#3B332D] transition hover:bg-[#FAF7F2] disabled:opacity-40"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            Prev
          </button>
          <span className="text-xs font-medium text-[#5C5046]">
            Page {activeIndex + 1} of {urls.length}
          </span>
          <button
            type="button"
            disabled={activeIndex === urls.length - 1}
            onClick={() => setActiveIndex((i) => Math.min(urls.length - 1, i + 1))}
            className="inline-flex items-center gap-1 rounded-lg border border-[#E6DDD0] px-2.5 py-1.5 text-xs font-medium text-[#3B332D] transition hover:bg-[#FAF7F2] disabled:opacity-40"
          >
            Next
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Paper-framed image */}
      <button
        type="button"
        onClick={() => {
          setZoomed(false);
          setLightboxOpen(true);
        }}
        className="group relative block w-full overflow-hidden rounded-2xl border border-[#E2D8C9] bg-[#F5EFE6] p-3 sm:p-5 shadow-[0_14px_40px_rgba(32,24,18,0.08)] transition hover:shadow-[0_18px_46px_rgba(32,24,18,0.12)] focus:outline-none"
      >
        <div className="relative overflow-hidden rounded-lg bg-white shadow-sm">
          <img
            src={currentUrl}
            alt={`Handwritten letter page ${activeIndex + 1}`}
            className="mx-auto max-h-[75vh] w-auto object-contain"
          />
          <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full bg-[#2B2623]/75 px-3 py-1.5 text-xs font-medium text-white backdrop-blur-sm transition group-hover:bg-[#2B2623]">
            <ZoomIn className="h-3.5 w-3.5" />
            Tap to zoom
          </span>
        </div>
      </button>

      {/* Thumbnail strip for multi-page letters */}
      {urls.length > 1 && (
        <div className="mt-3 flex justify-center gap-2 overflow-x-auto py-1">
          {urls.map((u, idx) => (
            <button
              key={u}
              type="button"
              onClick={() => setActiveIndex(idx)}
              className={`h-14 w-11 shrink-0 overflow-hidden rounded-md border-2 transition ${
                idx === activeIndex
                  ? 'border-[#8C6D46] ring-2 ring-[#8C6D46]/25'
                  : 'border-[#E2D8C9] opacity-70 hover:opacity-100'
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

      {/* Tap/Click-to-zoom Lightbox */}
      {lightboxOpen && (
        <div
          className="fixed inset-0 z-50 flex flex-col bg-black/90 backdrop-blur-sm"
          onClick={() => setLightboxOpen(false)}
        >
          <div
            className="flex items-center justify-between px-4 py-3 text-white"
            onClick={(e) => e.stopPropagation()}
          >
            <span className="text-xs font-medium text-white/80">
              {urls.length > 1
                ? `Page ${activeIndex + 1} of ${urls.length}`
                : 'Handwritten Letter'}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setZoomed((z) => !z)}
                className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1.5 text-xs font-medium text-white hover:bg-white/25"
              >
                {zoomed ? (
                  <>
                    <ZoomOut className="h-3.5 w-3.5" /> Fit screen
                  </>
                ) : (
                  <>
                    <ZoomIn className="h-3.5 w-3.5" /> Zoom 2x
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => setLightboxOpen(false)}
                className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25"
                aria-label="Close zoom view"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div
            className="flex-1 overflow-auto p-4 flex items-center justify-center"
            onClick={() => setLightboxOpen(false)}
          >
            <img
              src={currentUrl}
              alt={`Handwritten letter page ${activeIndex + 1}`}
              onClick={(e) => {
                e.stopPropagation();
                setZoomed((z) => !z);
              }}
              className={`rounded shadow-2xl transition-transform duration-200 ${
                zoomed
                  ? 'max-w-none w-[160vw] sm:w-[1100px] cursor-zoom-out'
                  : 'max-h-[86vh] max-w-full object-contain cursor-zoom-in'
              }`}
            />
          </div>
        </div>
      )}
    </div>
  );
}
