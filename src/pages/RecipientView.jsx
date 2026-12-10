import React, { useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import { RotateCcw } from 'lucide-react';
import AtmosphericBackdrop from '../components/AtmosphericBackdrop';
import BirthdayCardCanvas from '../components/BirthdayCardCanvas';
import CrumpledPaperReveal from '../components/CrumpledPaperReveal';
import ImageLetterViewer from '../components/ImageLetterViewer';
import PdfLetterViewer from '../components/PdfLetterViewer';
import { parseFontSelection } from '../constants/themes';
import { isSupabaseConfigured, supabase } from '../lib/supabase';

export default function RecipientView() {
  const { id } = useParams();
  const [wish, setWish] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [revealPhase, setRevealPhase] = useState('crumpled');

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

  const { fontId, sizeId } = useMemo(
    () => parseFontSelection(wish?.font),
    [wish?.font]
  );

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

  const isFlat = revealPhase === 'flat';

  return (
    <AtmosphericBackdrop>
      <div className="min-h-screen px-4 py-8 sm:px-6 sm:py-12 flex flex-col items-center justify-center">
        <div className="w-full max-w-[440px]">
          <CrumpledPaperReveal
            phase={revealPhase}
            recipientName={wish.recipient_name}
            themeId={wish.theme}
            onPhaseChange={setRevealPhase}
          >
            <BirthdayCardCanvas
              recipientName={wish.recipient_name}
              senderName={wish.sender_name}
              message={wish.message}
              themeId={wish.theme}
              fontId={fontId}
              sizeId={sizeId}
              stickers={Array.isArray(wish.stickers) ? wish.stickers : []}
              editable={false}
              interactiveTilt={isFlat}
            />
          </CrumpledPaperReveal>

          {/* Discreet Fold & Replay button near bottom-right corner */}
          {isFlat && (
            <div className="mt-3 flex justify-end">
              <button
                type="button"
                onClick={() => setRevealPhase('crumpled')}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/30 px-3 py-1.5 text-[11px] font-medium text-[#F5E6E8]/75 backdrop-blur-sm transition hover:border-white/30 hover:text-white"
              >
                <RotateCcw className="h-3 w-3" />
                Fold &amp; Replay
              </button>
            </div>
          )}
        </div>

        {/* Separate Handwritten Letter Attachment (appears cleanly once card finishes ironing out) */}
        {isFlat && resolvedLetterUrls.length > 0 && (
          <section className="mt-10 w-full max-w-2xl space-y-4 pb-8 animate-modal-spring">
            <div className="text-center">
              <p className="text-[11px] uppercase tracking-[0.26em] font-semibold text-[#F5E6E8]/75">
                Handwritten Letter
              </p>
            </div>

            {wish.letter_type === 'pdf' ? (
              <PdfLetterViewer url={resolvedLetterUrls[0]} />
            ) : (
              <ImageLetterViewer urls={resolvedLetterUrls} />
            )}
          </section>
        )}
      </div>
    </AtmosphericBackdrop>
  );
}
