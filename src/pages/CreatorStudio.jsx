import React, { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  Copy,
  ExternalLink,
  FileText,
  Image as ImageIcon,
  Link2,
  Loader2,
  Mail,
  MessageCircle,
  Minus,
  Plus,
  RotateCcw,
  RotateCw,
  Trash2,
  Upload,
} from 'lucide-react';
import AtmosphericBackdrop from '../components/AtmosphericBackdrop';
import BirthdayCardCanvas from '../components/BirthdayCardCanvas';
import {
  encodeFontSelection,
  FONT_LIST,
  getTheme,
  STICKER_PALETTE,
  TEXT_SIZE_LIST,
  THEME_LIST,
} from '../constants/themes';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { generateShortId } from '../utils/idGenerator';
import { compressLetterImage } from '../utils/imageCompression';

const MAX_TOTAL_BYTES = 15 * 1024 * 1024; // 15MB
const MAX_IMAGE_PAGES = 6;
const ACCEPTED_IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/webp'];

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function CreatorStudio() {
  const [recipientName, setRecipientName] = useState('');
  const [senderName, setSenderName] = useState('');
  const [message, setMessage] = useState('');
  const [themeId, setThemeId] = useState('parchment');
  const [fontId, setFontId] = useState('editorial');
  const [sizeId, setSizeId] = useState('standard');
  const [stickers, setStickers] = useState([]);
  const [selectedStickerId, setSelectedStickerId] = useState(null);

  const [letterType, setLetterType] = useState(null);
  const [letterFiles, setLetterFiles] = useState([]);
  const [compressing, setCompressing] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [statusText, setStatusText] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [shareUrl, setShareUrl] = useState('');
  const [copied, setCopied] = useState(false);

  const activeTheme = getTheme(themeId);

  const totalSizeBytes = useMemo(
    () => letterFiles.reduce((sum, f) => sum + f.size, 0),
    [letterFiles]
  );

  const selectedSticker = useMemo(
    () => stickers.find((s) => s.id === selectedStickerId) || null,
    [stickers, selectedStickerId]
  );

  const handleAddSticker = (content) => {
    const id = `stk_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    const offset = ((stickers.length % 5) - 2) * 5;
    const nextSticker = {
      id,
      content,
      xPercent: 50 + offset,
      yPercent: 26 + (stickers.length % 3) * 8,
      scale: 1,
      rotation: 0,
    };
    setStickers((prev) => [...prev, nextSticker]);
    setSelectedStickerId(id);
  };

  const handleUpdateSticker = (id, patch) => {
    setStickers((prev) =>
      prev.map((s) => (s.id === id ? { ...s, ...patch } : s))
    );
  };

  const handleDeleteSticker = (id) => {
    setStickers((prev) => prev.filter((s) => s.id !== id));
    if (selectedStickerId === id) {
      setSelectedStickerId(null);
    }
  };

  const handleFileSelection = async (e) => {
    const picked = Array.from(e.target.files || []);
    e.target.value = '';
    if (picked.length === 0) return;

    setErrorMsg('');

    const hasPdf = picked.some((f) => f.type === 'application/pdf');
    const hasImages = picked.some((f) => ACCEPTED_IMAGE_TYPES.includes(f.type));

    if (hasPdf && hasImages) {
      setErrorMsg('Please upload either one PDF or up to 6 images, not both.');
      return;
    }

    if (hasPdf) {
      if (picked.length > 1) {
        setErrorMsg('Only one multi-page PDF can be attached per letter.');
        return;
      }
      const pdfFile = picked[0];
      if (pdfFile.size > MAX_TOTAL_BYTES) {
        setErrorMsg(
          `PDF exceeds the 15MB limit (${formatBytes(pdfFile.size)}). Please compress or choose a smaller file.`
        );
        return;
      }
      setLetterType('pdf');
      setLetterFiles([pdfFile]);
      return;
    }

    const invalidFile = picked.find((f) => !ACCEPTED_IMAGE_TYPES.includes(f.type));
    if (invalidFile) {
      setErrorMsg(
        `Unsupported file "${invalidFile.name}". Please upload a PDF or PNG/JPG/WEBP images.`
      );
      return;
    }

    const existingImages = letterType === 'image' ? letterFiles : [];
    if (existingImages.length + picked.length > MAX_IMAGE_PAGES) {
      setErrorMsg(`You can attach up to ${MAX_IMAGE_PAGES} handwritten letter pages.`);
      return;
    }

    setCompressing(true);
    try {
      const compressed = await Promise.all(picked.map((f) => compressLetterImage(f)));
      const combined = [...existingImages, ...compressed];
      const combinedBytes = combined.reduce((sum, f) => sum + f.size, 0);

      if (combinedBytes > MAX_TOTAL_BYTES) {
        setErrorMsg(
          `Total upload size (${formatBytes(combinedBytes)}) exceeds the 15MB limit.`
        );
        return;
      }

      setLetterType('image');
      setLetterFiles(combined);
    } catch (err) {
      setErrorMsg(err.message || 'Could not process the selected images.');
    } finally {
      setCompressing(false);
    }
  };

  const moveImagePage = (index, direction) => {
    const target = index + direction;
    if (target < 0 || target >= letterFiles.length) return;
    setLetterFiles((prev) => {
      const next = [...prev];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  };

  const removeLetterFile = (index) => {
    setLetterFiles((prev) => {
      const next = prev.filter((_, i) => i !== index);
      if (next.length === 0) setLetterType(null);
      return next;
    });
  };

  const handleGenerateLink = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!recipientName.trim() || !senderName.trim() || !message.trim()) {
      setErrorMsg('Please fill in the recipient name, your name, and a birthday wish.');
      return;
    }

    if (!isSupabaseConfigured || !supabase) {
      setErrorMsg(
        'Supabase is not configured yet. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your .env file.'
      );
      return;
    }

    if (totalSizeBytes > MAX_TOTAL_BYTES) {
      setErrorMsg('Total attachment size exceeds the 15MB limit.');
      return;
    }

    setSubmitting(true);
    setShareUrl('');

    try {
      const id = generateShortId(8);
      const uploadedUrls = [];

      if (letterFiles.length > 0) {
        for (let i = 0; i < letterFiles.length; i += 1) {
          const file = letterFiles[i];
          setStatusText(
            letterFiles.length > 1
              ? `Uploading page ${i + 1} of ${letterFiles.length}…`
              : 'Uploading handwritten letter…'
          );

          const ext =
            file.name.split('.').pop()?.toLowerCase() ||
            (letterType === 'pdf' ? 'pdf' : 'webp');
          const storagePath = `${id}/page-${i + 1}-${Date.now()}.${ext}`;

          const { error: uploadError } = await supabase.storage
            .from('letters')
            .upload(storagePath, file, {
              contentType: file.type,
              cacheControl: '31536000',
              upsert: false,
            });

          if (uploadError) {
            throw new Error(`Upload failed: ${uploadError.message}`);
          }

          const { data: publicData } = supabase.storage
            .from('letters')
            .getPublicUrl(storagePath);

          uploadedUrls.push(publicData.publicUrl);
        }
      }

      setStatusText('Saving your birthday card…');

      const { error: insertError } = await supabase.from('wishes').insert({
        id,
        recipient_name: recipientName.trim(),
        sender_name: senderName.trim(),
        message: message.trim(),
        theme: themeId,
        font: encodeFontSelection(fontId, sizeId),
        letter_url: uploadedUrls[0] || null,
        letter_urls: uploadedUrls,
        letter_type: uploadedUrls.length > 0 ? letterType : null,
        stickers,
      });

      if (insertError) {
        throw new Error(`Could not save wish: ${insertError.message}`);
      }

      const generated = `${window.location.origin}/wish/${id}`;
      setShareUrl(generated);
      setCopied(false);
    } catch (err) {
      console.error(err);
      setErrorMsg(
        err.message || 'Something went wrong while creating your share link.'
      );
    } finally {
      setSubmitting(false);
      setStatusText('');
    }
  };

  const handleCopyLink = async () => {
    if (!shareUrl) return;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const panelClass =
    'rounded-2xl border border-white/15 bg-[#FAF7F2]/95 backdrop-blur-md p-5 sm:p-6 shadow-[0_18px_50px_rgba(0,0,0,0.45)] text-[#2B2623]';

  return (
    <AtmosphericBackdrop themeId={themeId}>
      {/* Studio Header */}
      <header className="border-b border-white/10 bg-black/30 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#9f1239] text-[#fff1f2] shadow-sm">
              <Mail className="h-4 w-4" />
            </span>
            <div>
              <h1 className="font-playfair text-lg sm:text-xl font-semibold leading-tight text-[#FAF5EC]">
                Birthday Letter Studio
              </h1>
              <p className="text-xs text-[#BFB6A8]">
                Craft a keepsake card &amp; attach a handwritten letter
              </p>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-10">
        {!isSupabaseConfigured && (
          <div className="mb-6 rounded-xl border border-amber-300 bg-amber-50/95 px-4 py-3 text-xs sm:text-sm text-amber-900">
            <strong>Setup required to publish:</strong> Add{' '}
            <code className="rounded bg-amber-100 px-1 py-0.5">VITE_SUPABASE_URL</code>{' '}
            and{' '}
            <code className="rounded bg-amber-100 px-1 py-0.5">VITE_SUPABASE_ANON_KEY</code>{' '}
            in <code className="rounded bg-amber-100 px-1 py-0.5">.env</code> and run{' '}
            <code className="rounded bg-amber-100 px-1 py-0.5">supabase_setup.sql</code>.
          </div>
        )}

        <form
          onSubmit={handleGenerateLink}
          className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start"
        >
          {/* Left Column: Controls */}
          <div className="space-y-6 lg:col-span-6">
            {/* 1. Write Your Wish + Compact Font Pill Row */}
            <section className={`${panelClass} space-y-4`}>
              <h2 className="font-playfair text-lg font-semibold">
                1. Write Your Wish
              </h2>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[#5C5046]">
                    Recipient Name *
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={60}
                    value={recipientName}
                    onChange={(e) => setRecipientName(e.target.value)}
                    placeholder="e.g. Maya"
                    className="w-full rounded-xl border border-[#DFD5C7] bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-[#8C6D46] focus:ring-2 focus:ring-[#8C6D46]/15"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[#5C5046]">
                    Your Name *
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={60}
                    value={senderName}
                    onChange={(e) => setSenderName(e.target.value)}
                    placeholder="e.g. Aarav"
                    className="w-full rounded-xl border border-[#DFD5C7] bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-[#8C6D46] focus:ring-2 focus:ring-[#8C6D46]/15"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#5C5046]">
                  Birthday Message *
                </label>
                <textarea
                  required
                  rows={4}
                  maxLength={500}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Write a warm birthday note for the front of the card…"
                  className="w-full resize-none rounded-xl border border-[#DFD5C7] bg-white px-3.5 py-2.5 text-sm leading-relaxed outline-none transition focus:border-[#8C6D46] focus:ring-2 focus:ring-[#8C6D46]/15"
                />
                <div className="mt-1 text-right text-[11px] text-[#8D7F70]">
                  {message.length}/500
                </div>
              </div>

              {/* Compact Choose Font Pill Row + Size Toggle */}
              <div className="border-t border-[#E6DDD0] pt-3.5 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-medium text-[#5C5046]">
                    Choose Font
                  </span>
                  <div className="inline-flex rounded-lg border border-[#DFD5C7] bg-white p-0.5">
                    {TEXT_SIZE_LIST.map((sz) => {
                      const active = sizeId === sz.id;
                      return (
                        <button
                          key={sz.id}
                          type="button"
                          onClick={() => setSizeId(sz.id)}
                          className={`rounded-md px-2 py-0.5 text-[11px] font-medium transition ${
                            active
                              ? 'bg-[#2B2623] text-[#FAF7F2]'
                              : 'text-[#6B5E53] hover:text-[#2B2623]'
                          }`}
                        >
                          {sz.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {FONT_LIST.map((font) => {
                    const active = fontId === font.id;
                    return (
                      <button
                        key={font.id}
                        type="button"
                        onClick={() => setFontId(font.id)}
                        className={`rounded-full border px-3 py-1 text-xs transition ${
                          font.previewClass
                        } ${
                          active
                            ? 'border-[#8C6D46] bg-[#2B2623] text-[#FAF7F2] shadow-sm'
                            : 'border-[#DFD5C7] bg-white text-[#3B332D] hover:border-[#B69A74]'
                        }`}
                      >
                        {font.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </section>

            {/* 2. Choose Card Theme */}
            <section className={`${panelClass} space-y-3.5`}>
              <h2 className="font-playfair text-lg font-semibold">
                2. Choose Card Theme
              </h2>
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                {THEME_LIST.map((theme) => {
                  const active = themeId === theme.id;
                  return (
                    <button
                      key={theme.id}
                      type="button"
                      onClick={() => setThemeId(theme.id)}
                      className={`flex items-center gap-2.5 rounded-xl border p-2.5 text-left transition ${
                        active
                          ? 'border-[#8C6D46] bg-white ring-2 ring-[#8C6D46]/25'
                          : 'border-[#E6DDD0] bg-white/70 hover:border-[#C9B393]'
                      }`}
                    >
                      <span
                        className="relative h-8 w-8 shrink-0 rounded-full border shadow-inner"
                        style={{
                          backgroundColor: theme.swatch,
                          borderColor: theme.swatchAccent,
                        }}
                      >
                        <span
                          className="absolute bottom-0 right-0 h-3 w-3 rounded-full border border-white"
                          style={{ backgroundColor: theme.swatchAccent }}
                        />
                      </span>
                      <div className="min-w-0">
                        <span className="block truncate text-xs font-semibold text-[#2B2623]">
                          {theme.name}
                        </span>
                        <span className="block truncate text-[10px] text-[#7A6C5E]">
                          {theme.subtitle}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* 3. Decorate with Stickers */}
            <section className={`${panelClass} space-y-3.5`}>
              <div className="flex items-center justify-between">
                <h2 className="font-playfair text-lg font-semibold">
                  3. Decorate with Stickers
                </h2>
                <span className="text-xs text-[#7A6C5E]">
                  Tap to add, drag on card
                </span>
              </div>

              <div className="grid grid-cols-6 gap-2">
                {STICKER_PALETTE.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    title={item.label}
                    onClick={() => handleAddSticker(item.content)}
                    className="flex h-11 items-center justify-center rounded-xl border border-[#EAE2D6] bg-white text-xl transition hover:scale-105 hover:border-[#C9B393] hover:bg-[#FAF5ED] active:scale-95"
                  >
                    {item.content}
                  </button>
                ))}
              </div>

              {selectedSticker && (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#E6DDD0] bg-white px-3.5 py-2.5">
                  <span className="text-xs font-medium text-[#5C5046]">
                    Selected:{' '}
                    <span className="text-base">{selectedSticker.content}</span>
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      title="Shrink"
                      onClick={() =>
                        handleUpdateSticker(selectedSticker.id, {
                          scale: Math.max(
                            0.5,
                            Number(((selectedSticker.scale || 1) - 0.15).toFixed(2))
                          ),
                        })
                      }
                      className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-[#DFD5C7] bg-white text-[#3B332D] hover:bg-[#F5EFE6]"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      title="Enlarge"
                      onClick={() =>
                        handleUpdateSticker(selectedSticker.id, {
                          scale: Math.min(
                            2.4,
                            Number(((selectedSticker.scale || 1) + 0.15).toFixed(2))
                          ),
                        })
                      }
                      className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-[#DFD5C7] bg-white text-[#3B332D] hover:bg-[#F5EFE6]"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      title="Rotate left"
                      onClick={() =>
                        handleUpdateSticker(selectedSticker.id, {
                          rotation: (selectedSticker.rotation || 0) - 15,
                        })
                      }
                      className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-[#DFD5C7] bg-white text-[#3B332D] hover:bg-[#F5EFE6]"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      title="Rotate right"
                      onClick={() =>
                        handleUpdateSticker(selectedSticker.id, {
                          rotation: (selectedSticker.rotation || 0) + 15,
                        })
                      }
                      className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-[#DFD5C7] bg-white text-[#3B332D] hover:bg-[#F5EFE6]"
                    >
                      <RotateCw className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      title="Remove sticker"
                      onClick={() => handleDeleteSticker(selectedSticker.id)}
                      className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-rose-200 bg-rose-50 text-rose-600 hover:bg-rose-100"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              )}
            </section>

            {/* 4. Handwritten Letter Uploader */}
            <section className={`${panelClass} space-y-3.5`}>
              <div className="flex items-center justify-between">
                <h2 className="font-playfair text-lg font-semibold">
                  4. Attach Handwritten Letter
                </h2>
                <span className="text-xs text-[#7A6C5E]">Optional · Max 15MB</span>
              </div>

              <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-[#D8CCB9] bg-white/80 px-4 py-6 text-center transition hover:border-[#8C6D46] hover:bg-white">
                <Upload className="mb-2 h-5 w-5 text-[#8C6D46]" />
                <span className="text-sm font-medium text-[#3B332D]">
                  {compressing
                    ? 'Optimizing handwritten scan…'
                    : 'Upload a PDF or up to 6 letter photos'}
                </span>
                <span className="mt-1 text-xs text-[#7A6C5E]">
                  PDF (multi-page) or PNG, JPG, WEBP — images are compressed for mobile
                </span>
                <input
                  type="file"
                  multiple
                  accept=".pdf,application/pdf,image/png,image/jpeg,image/webp"
                  onChange={handleFileSelection}
                  disabled={compressing || submitting}
                  className="hidden"
                />
              </label>

              {letterFiles.length > 0 && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs text-[#6B5E53]">
                    <span>
                      {letterType === 'pdf'
                        ? 'PDF Letter attached'
                        : `${letterFiles.length} of ${MAX_IMAGE_PAGES} image pages`}
                    </span>
                    <span>Total: {formatBytes(totalSizeBytes)} / 15 MB</span>
                  </div>

                  <ul className="space-y-2">
                    {letterFiles.map((file, idx) => (
                      <li
                        key={`${file.name}-${idx}`}
                        className="flex items-center justify-between gap-2 rounded-xl border border-[#EAE2D6] bg-white px-3 py-2 text-xs"
                      >
                        <div className="flex min-w-0 items-center gap-2">
                          {letterType === 'pdf' ? (
                            <FileText className="h-4 w-4 shrink-0 text-[#8C6D46]" />
                          ) : (
                            <ImageIcon className="h-4 w-4 shrink-0 text-[#8C6D46]" />
                          )}
                          <span className="truncate font-medium text-[#2B2623]">
                            {letterType === 'image' ? `Page ${idx + 1}: ` : ''}
                            {file.name}
                          </span>
                          <span className="shrink-0 text-[#7A6C5E]">
                            ({formatBytes(file.size)})
                          </span>
                        </div>

                        <div className="flex shrink-0 items-center gap-1">
                          {letterType === 'image' && letterFiles.length > 1 && (
                            <>
                              <button
                                type="button"
                                disabled={idx === 0}
                                onClick={() => moveImagePage(idx, -1)}
                                className="rounded p-1 hover:bg-[#FAF7F2] disabled:opacity-30"
                                aria-label="Move page up"
                              >
                                <ArrowUp className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                disabled={idx === letterFiles.length - 1}
                                onClick={() => moveImagePage(idx, 1)}
                                className="rounded p-1 hover:bg-[#FAF7F2] disabled:opacity-30"
                                aria-label="Move page down"
                              >
                                <ArrowDown className="h-3.5 w-3.5" />
                              </button>
                            </>
                          )}
                          <button
                            type="button"
                            onClick={() => removeLetterFile(idx)}
                            className="rounded p-1 text-rose-600 hover:bg-rose-50"
                            aria-label="Remove file"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </section>
          </div>

          {/* Right Column: Sticky Live Preview + Share Action */}
          <div className="lg:col-span-6 lg:sticky lg:top-8 space-y-5">
            <div className="relative rounded-2xl border border-white/15 bg-black/25 backdrop-blur-md p-4 sm:p-6 shadow-[0_24px_60px_rgba(0,0,0,0.45)]">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute left-1/2 top-1/2 h-64 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl opacity-65"
                style={{ backgroundColor: 'rgba(225, 29, 72, 0.30)' }}
              />
              <div className="relative z-10 mb-3.5 flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#F4ECE0]">
                  Live Card Preview
                </span>
                <span className="text-[11px] text-[#BFB6A8]">
                  Drag stickers · Corner handle resizes
                </span>
              </div>

              <div className="relative z-10 mx-auto max-w-[420px]">
                <BirthdayCardCanvas
                  recipientName={recipientName}
                  senderName={senderName}
                  message={message}
                  themeId={themeId}
                  fontId={fontId}
                  sizeId={sizeId}
                  stickers={stickers}
                  editable
                  selectedStickerId={selectedStickerId}
                  onSelectSticker={setSelectedStickerId}
                  onUpdateSticker={handleUpdateSticker}
                  onDeleteSticker={handleDeleteSticker}
                />
              </div>
            </div>

            {errorMsg && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                {errorMsg}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting || compressing}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#be123c] px-5 py-3.5 text-sm font-semibold text-white shadow-lg transition hover:bg-[#9f1239] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-65"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  {statusText || 'Generating Share Link…'}
                </>
              ) : (
                <>
                  <Link2 className="h-4 w-4" />
                  Generate Share Link
                </>
              )}
            </button>

            {shareUrl && (
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center gap-2 rounded-2xl sm:rounded-full border border-[#fda4af]/25 bg-[#1b060b]/90 p-2 pl-4 shadow-xl backdrop-blur-md">
                  <input
                    type="text"
                    readOnly
                    value={shareUrl}
                    aria-label="Shareable wish link"
                    className="min-w-0 flex-1 bg-transparent text-xs sm:text-sm text-[#fff1f2] outline-none selection:bg-[#be123c]"
                  />
                  <div className="flex shrink-0 items-center gap-1.5">
                    <button
                      type="button"
                      onClick={handleCopyLink}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#be123c] px-3.5 py-2 text-xs sm:text-sm font-medium text-white transition hover:bg-[#9f1239] active:scale-95"
                    >
                      {copied ? (
                        <>
                          <Check className="h-3.5 w-3.5" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          Copy Link
                        </>
                      )}
                    </button>

                    <a
                      href={`https://wa.me/?text=${encodeURIComponent(shareUrl)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/35 bg-emerald-600/90 px-3.5 py-2 text-xs sm:text-sm font-medium text-white transition hover:bg-emerald-600 active:scale-95"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      WhatsApp
                    </a>
                  </div>
                </div>

                <div className="text-center">
                  <a
                    href={shareUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#F5E6E8]/80 underline-offset-4 transition hover:text-white hover:underline"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    Preview as Friend
                  </a>
                </div>
              </div>
            )}
          </div>
        </form>
      </main>
    </AtmosphericBackdrop>
  );
}
