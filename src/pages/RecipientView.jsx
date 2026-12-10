import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, MailOpen, RotateCcw, X } from 'lucide-react';
import AtmosphericBackdrop from '../components/AtmosphericBackdrop';
import ImageLetterViewer from '../components/ImageLetterViewer';
import PdfLetterViewer from '../components/PdfLetterViewer';
import ThreePaperCard from '../components/ThreePaperCard';
import { isSupabaseConfigured, supabase } from '../lib/supabase';

export default function RecipientView() {
  const { id } = useParams();
  const [wish, setWish] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [replayKey, setReplayKey] = useState(0);
  const [isFlat, setIsFlat] = useState(false);
  const [letterModalOpen, setLetterModalOpen] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function fetchWish() {
      if (!id || !isSupabaseConfigured || !supabase) {
        setNotFound(true);
        setLoading(false);
        return;
      }

      setLoading(true);
      setNotFound(false);

      const { data, error } = await supabase
        .from('wishes')
        .select(
          'id, recipient_name, sender_name, message, theme, font, letter_url, letter_urls, letter_type, stickers, created_at'
        )
        .eq('id', id)
        .maybeSingle();

      if (cancelled) return;

      if (error || !data) {
        setNotFound(true);
      } else {
        setWish(data);
        setIsFlat(false);
      }
      setLoading(false);
    }

    fetchWish();

    return () => {
      cancelled = true;
    };
  }, [id]);

  const resolvedLetterUrls = useMemo(() => {
    if (!wish) return [];
    if (Array.isArray(wish.letter_urls) && wish.letter_urls.length > 0) {
      return wish.letter_urls;
    }
    if (wish.letter_url) {
      return [wish.letter_url];
    }
    return [];
  }, [wish]);

  const handleReplay = () => {
    setLetterModalOpen(false);
    setIsFlat(false);
    setReplayKey((k) => k + 1);
  };

  if (loading) {
    return (
      <AtmosphericBackdrop>
        <div className="flex min-h-screen items-center justify-center px-4">
          <div className="h-7 w-7 animate-spin rounded-full border-2 border-[#fda4af]/35 border-t-[#fb7185]" />
        </div>
      </AtmosphericBackdrop>
    );
  }

  if (notFound || !wish) {
    return (
      <AtmosphericBackdrop>
        <div className="flex min-h-screen items-center justify-center px-6 text-center">
          <p className="font-cormorant text-2xl text-[#F5E6E8]">
            This birthday letter could not be found.
          </p>
        </div>
      </AtmosphericBackdrop>
    );
  }

  const hasLetter = resolvedLetterUrls.length > 0;

  return (
    <AtmosphericBackdrop>
      <div className="min-h-screen px-3.5 py-6 sm:px-6 sm:py-10 flex flex-col items-center justify-center">
        <div className="w-full max-w-[390px] sm:max-w-[460px]">
          <ThreePaperCard
            recipientName={wish.recipient_name}
            senderName={wish.sender_name}
            message={wish.message}
            themeId={wish.theme}
            font={wish.font}
            stickers={Array.isArray(wish.stickers) ? wish.stickers : []}
            replayKey={replayKey}
            onIronComplete={() => setIsFlat(true)}
          />

          {/* Balanced action row directly beneath the unfolded 3D card */}
          {isFlat && (
            <div
              className={`mt-2 flex flex-wrap items-center gap-2.5 ${
                hasLetter ? 'justify-between' : 'justify-end'
              }`}
            >
              {hasLetter && (
                <button
                  type="button"
                  onClick={() => setLetterModalOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#fda4af]/30 bg-white/10 px-3.5 py-1.5 text-xs font-medium text-[#fff1f2] backdrop-blur-md transition hover:border-[#fda4af]/55 hover:bg-white/15 active:scale-95"
                >
                  <MailOpen className="h-3.5 w-3.5 text-[#fda4af]" />
                  Open Handwritten Letter
                </button>
              )}

              <button
                type="button"
                onClick={handleReplay}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/30 px-3 py-1.5 text-xs font-medium text-[#F5E6E8]/80 backdrop-blur-sm transition hover:border-white/30 hover:text-white active:scale-95"
              >
                <RotateCcw className="h-3 w-3" />
                Fold &amp; Replay
              </button>
            </div>
          )}

          {isFlat && (
            <div className="mt-4 text-center">
              <Link
                to="/"
                className="text-xs tracking-wide text-stone-400/75 hover:text-stone-200 transition-colors"
              >
                Create your own →
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* In-App Handwritten Letter Viewer Modal */}
      {letterModalOpen && hasLetter && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-3 sm:p-6 backdrop-blur-sm"
          onClick={() => setLetterModalOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="animate-modal-spring relative max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-white/15 bg-[#160b0e]/95 p-4 sm:p-6 shadow-[0_30px_80px_rgba(0,0,0,0.8)]"
          >
            <div className="mb-4 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setLetterModalOpen(false)}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-xs font-medium text-[#fff1f2] transition hover:bg-white/20"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Back to Card
              </button>

              <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#fda4af]/85">
                Handwritten Letter
              </span>

              <button
                type="button"
                onClick={() => setLetterModalOpen(false)}
                className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-white/80 transition hover:bg-white/20"
                aria-label="Close letter"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {wish.letter_type === 'pdf' ? (
              <PdfLetterViewer url={resolvedLetterUrls[0]} />
            ) : (
              <ImageLetterViewer urls={resolvedLetterUrls} />
            )}
          </div>
        </div>
      )}
    </AtmosphericBackdrop>
  );
}
