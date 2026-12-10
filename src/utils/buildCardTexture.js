import * as THREE from 'three';
import { getTheme, parseFontSelection } from '../constants/themes';
import { formatCardDate } from './formatCardDate';

const CARD_PALETTES = {
  parchment: {
    bgTop: '#FDF9F1',
    bgMid: '#FAF4E8',
    bgBot: '#F4EBD9',
    outerBorder: 'rgba(197, 155, 78, 0.55)',
    innerBorder: 'rgba(197, 155, 78, 0.28)',
    metallic: '#B68D40',
    eyebrow: '#8C6A32',
    heading: '#2A2118',
    body: '#433629',
    signature: '#735629',
    isDark: false,
  },
  starlit: {
    bgTop: '#231B38',
    bgMid: '#1B152B',
    bgBot: '#130E20',
    outerBorder: 'rgba(226, 195, 125, 0.55)',
    innerBorder: 'rgba(226, 195, 125, 0.25)',
    metallic: '#E2C37D',
    eyebrow: '#E2C37D',
    heading: '#FAF5EC',
    body: '#E5DFEE',
    signature: '#E8CE91',
    isDark: true,
  },
  sage: {
    bgTop: '#F7FAF4',
    bgMid: '#F1F5EC',
    bgBot: '#E7EFE2',
    outerBorder: 'rgba(124, 152, 118, 0.55)',
    innerBorder: 'rgba(124, 152, 118, 0.28)',
    metallic: '#63805D',
    eyebrow: '#4C6B47',
    heading: '#1F2C1E',
    body: '#334531',
    signature: '#4A6845',
    isDark: false,
  },
  rosewater: {
    bgTop: '#FFF8F9',
    bgMid: '#FDF0F3',
    bgBot: '#F8E4E8',
    outerBorder: 'rgba(196, 123, 104, 0.50)',
    innerBorder: 'rgba(196, 123, 104, 0.25)',
    metallic: '#B86E5B',
    eyebrow: '#9F5549',
    heading: '#3A1F25',
    body: '#56323B',
    signature: '#944D42',
    isDark: false,
  },
  midnight: {
    bgTop: '#19243E',
    bgMid: '#131C31',
    bgBot: '#0E1526',
    outerBorder: 'rgba(231, 169, 91, 0.55)',
    innerBorder: 'rgba(231, 169, 91, 0.25)',
    metallic: '#E7A95B',
    eyebrow: '#E7A95B',
    heading: '#FAF5EA',
    body: '#E0E4EE',
    signature: '#F0BE78',
    isDark: true,
  },
  sunset: {
    bgTop: '#FFF9F5',
    bgMid: '#FFF1E9',
    bgBot: '#FCE5D9',
    outerBorder: 'rgba(201, 106, 83, 0.50)',
    innerBorder: 'rgba(201, 106, 83, 0.25)',
    metallic: '#BE614B',
    eyebrow: '#A84F3B',
    heading: '#3B211A',
    body: '#5A372E',
    signature: '#9B4836',
    isDark: false,
  },
  obsidian: {
    bgTop: '#121216',
    bgMid: '#0e0e11',
    bgBot: '#09090b',
    outerBorder: 'rgba(255, 255, 255, 0.14)',
    innerBorder: 'rgba(255, 255, 255, 0.14)',
    metallic: '#d4d4d8',
    eyebrow: 'rgba(243, 244, 246, 0.9)',
    heading: '#f3f4f6',
    body: '#e5e7eb',
    signature: '#d1d5db',
    isDark: true,
  },
};

const FONT_FAMILIES = {
  editorial: {
    heading: '"Playfair Display", Georgia, serif',
    body: '"Lora", Georgia, serif',
    signature: '"Playfair Display", Georgia, serif',
    headingWeight: '600',
    headingStyle: 'normal',
    sigStyle: 'italic',
  },
  handwritten: {
    heading: '"Caveat", cursive',
    body: '"Caveat", cursive',
    signature: '"Caveat", cursive',
    headingWeight: '700',
    headingStyle: 'normal',
    sigStyle: 'normal',
  },
  typewriter: {
    heading: '"Courier Prime", monospace',
    body: '"Courier Prime", monospace',
    signature: '"Courier Prime", monospace',
    headingWeight: '700',
    headingStyle: 'normal',
    sigStyle: 'italic',
  },
  calligraphy: {
    heading: '"Cormorant Garamond", Georgia, serif',
    body: '"Cormorant Garamond", Georgia, serif',
    signature: '"Cormorant Garamond", Georgia, serif',
    headingWeight: '600',
    headingStyle: 'italic',
    sigStyle: 'italic',
  },
  modern: {
    heading: '"Plus Jakarta Sans", system-ui, sans-serif',
    body: '"Plus Jakarta Sans", system-ui, sans-serif',
    signature: '"Plus Jakarta Sans", system-ui, sans-serif',
    headingWeight: '600',
    headingStyle: 'normal',
    sigStyle: 'normal',
  },
};

const SIZE_METRICS = {
  cozy: { headingPx: 58, bodyPx: 38, handwrittenBodyPx: 52, lineHeight: 1.48 },
  standard: { headingPx: 68, bodyPx: 44, handwrittenBodyPx: 60, lineHeight: 1.46 },
  large: { headingPx: 76, bodyPx: 50, handwrittenBodyPx: 68, lineHeight: 1.42 },
};

function wrapLines(ctx, text, maxWidth) {
  const paragraphs = String(text || '').split('\n');
  const lines = [];
  for (const para of paragraphs) {
    if (!para.trim()) {
      lines.push('');
      continue;
    }
    const words = para.split(/\s+/);
    let current = '';
    for (const word of words) {
      const test = current ? `${current} ${word}` : word;
      if (ctx.measureText(test).width > maxWidth && current) {
        lines.push(current);
        current = word;
      } else {
        current = test;
      }
    }
    if (current) lines.push(current);
  }
  return lines;
}

function drawRoundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

/**
 * Generates high-DPI 1200x1600 color & cotton-paper bump textures for Three.js.
 */
export async function buildCardTexture({
  recipientName = '',
  senderName = '',
  message = '',
  themeId = 'parchment',
  font = 'editorial',
  createdAt,
  stickers = [],
  maxAnisotropy = 8,
}) {
  if (document.fonts?.ready) {
    await document.fonts.ready;
  }

  const width = 1200;
  const height = 1600;
  const theme = getTheme(themeId);
  const palette = CARD_PALETTES[theme.id] || CARD_PALETTES.parchment;
  const { fontId, sizeId } = parseFontSelection(font);
  const fontSpec = FONT_FAMILIES[fontId] || FONT_FAMILIES.editorial;
  const metrics = SIZE_METRICS[sizeId] || SIZE_METRICS.standard;

  // 1. Color Canvas
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  // 2. Grayscale Cotton-Paper Bump / Roughness Canvas
  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = width;
  bumpCanvas.height = height;
  const bCtx = bumpCanvas.getContext('2d');

  // Base gradient
  const grad = ctx.createLinearGradient(0, 0, width, height);
  grad.addColorStop(0, palette.bgTop);
  grad.addColorStop(0.5, palette.bgMid);
  grad.addColorStop(1, palette.bgBot);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, width, height);

  // Cotton-paper fiber grain (deterministic PRNG)
  let seed = 1337;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let i = 0; i < 6500; i += 1) {
    const x = rand() * width;
    const y = rand() * height;
    const r = 0.6 + rand() * 1.6;
    const bright = rand() > 0.5;
    ctx.fillStyle = bright
      ? palette.isDark
        ? 'rgba(255,255,255,0.03)'
        : 'rgba(255,255,255,0.22)'
      : palette.isDark
        ? 'rgba(0,0,0,0.08)'
        : 'rgba(90,70,45,0.032)';
    ctx.fillRect(x, y, r, r);

    bCtx.fillStyle = bright ? 'rgba(215,215,215,0.35)' : 'rgba(55,55,55,0.35)';
    bCtx.fillRect(x, y, r * 1.2, r * 1.2);
  }

  // Subtle cotton micro-fibers
  bCtx.lineWidth = 0.8;
  for (let i = 0; i < 420; i += 1) {
    const x = rand() * width;
    const y = rand() * height;
    const len = 8 + rand() * 18;
    const ang = rand() * Math.PI * 2;
    bCtx.strokeStyle =
      rand() > 0.5 ? 'rgba(200,200,200,0.2)' : 'rgba(70,70,70,0.2)';
    bCtx.beginPath();
    bCtx.moveTo(x, y);
    bCtx.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
    bCtx.stroke();
  }

  // Subtle inset hairline frame (~14px scaled to 1200px canvas) + debossed inner border
  ctx.strokeStyle = palette.outerBorder;
  ctx.lineWidth = 2;
  drawRoundedRect(ctx, 42, 42, width - 84, height - 84, 24);
  ctx.stroke();

  // Debossed inner highlight & shadow
  ctx.strokeStyle = palette.isDark ? 'rgba(0,0,0,0.5)' : 'rgba(0,0,0,0.09)';
  ctx.lineWidth = 1.5;
  drawRoundedRect(ctx, 56, 56, width - 112, height - 112, 18);
  ctx.stroke();

  ctx.strokeStyle = palette.innerBorder;
  ctx.lineWidth = 1.5;
  drawRoundedRect(ctx, 57, 57, width - 114, height - 114, 18);
  ctx.stroke();

  // Top-right monospace date stamp (~13-14px equivalent on 1200px canvas)
  ctx.save();
  ctx.font = '500 34px "Courier Prime", monospace';
  ctx.fillStyle = palette.eyebrow;
  ctx.globalAlpha = 0.8;
  ctx.textAlign = 'right';
  ctx.textBaseline = 'top';
  ctx.fillText(formatCardDate(createdAt), width - 86, 82);
  ctx.restore();

  // Header divider (— • —) with clean spacing below date stamp
  ctx.strokeStyle = palette.metallic;
  ctx.globalAlpha = 0.75;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(width / 2 - 120, 162);
  ctx.lineTo(width / 2 - 22, 162);
  ctx.moveTo(width / 2 + 22, 162);
  ctx.lineTo(width / 2 + 120, 162);
  ctx.stroke();

  ctx.fillStyle = palette.metallic;
  ctx.beginPath();
  ctx.arc(width / 2, 162, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;

  // Letterpress ink depth helper
  const applyLetterpress = () => {
    ctx.shadowColor = palette.isDark
      ? 'rgba(0, 0, 0, 0.7)'
      : 'rgba(255, 255, 255, 0.8)';
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 1.5;
    ctx.shadowBlur = 1;
  };
  const clearLetterpress = () => {
    ctx.shadowColor = 'transparent';
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 0;
    ctx.shadowBlur = 0;
  };

  // All-caps BIRTHDAY HAPPY HAPPY (~15-17px equivalent, ~90% contrast)
  applyLetterpress();
  ctx.save();
  ctx.font = '600 40px "Plus Jakarta Sans", sans-serif';
  ctx.fillStyle = palette.eyebrow;
  ctx.globalAlpha = 0.9;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.fillText('BIRTHDAY   HAPPY   HAPPY', width / 2, 194);
  ctx.restore();

  // Recipient Name: Dear [Recipient Name]
  const trimmedRecipient = recipientName?.trim() || '';
  const formattedRecipient = trimmedRecipient
    ? /^dear\b/i.test(trimmedRecipient)
      ? trimmedRecipient
      : `Dear ${trimmedRecipient}`
    : '';

  if (formattedRecipient) {
    ctx.font = `${fontSpec.headingStyle} ${fontSpec.headingWeight} ${metrics.headingPx}px ${fontSpec.heading}`;
    ctx.fillStyle = palette.heading;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText(formattedRecipient, width / 2, 260, width - 220);
  }
  clearLetterpress();

  // Accent hairline
  ctx.fillStyle = palette.outerBorder;
  ctx.fillRect(width / 2 - 60, 356, 120, 2);

  // Message body with letterpress depth
  applyLetterpress();
  const bodyPx = fontId === 'handwritten' ? metrics.handwrittenBodyPx : metrics.bodyPx;
  ctx.font = `400 ${bodyPx}px ${fontSpec.body}`;
  ctx.fillStyle = palette.body;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const maxTextWidth = width - 220;
  const lines = wrapLines(ctx, message, maxTextWidth);
  const lineH = bodyPx * metrics.lineHeight;
  const totalTextHeight = lines.length * lineH;
  const messageZoneCenterY = 830;
  let startY = messageZoneCenterY - totalTextHeight / 2 + lineH / 2;
  startY = Math.max(410, startY);

  for (const line of lines) {
    if (startY > 1250) break;
    if (line) {
      ctx.fillText(line, width / 2, startY);
    }
    startY += lineH;
  }
  clearLetterpress();

  // Bottom accent hairline & sign-off: Yours only, [Sender Name]
  ctx.fillStyle = palette.outerBorder;
  ctx.fillRect(width / 2 - 50, 1320, 100, 2);

  if (senderName?.trim()) {
    ctx.font = `${fontSpec.sigStyle} 500 36px ${fontSpec.signature}`;
    ctx.fillStyle = palette.signature;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText(`Yours only, ${senderName.trim()}`, width / 2, 1346, width - 220);
  }

  // Placed stickers
  if (Array.isArray(stickers)) {
    for (const sticker of stickers) {
      const sx = ((sticker.xPercent ?? 50) / 100) * width;
      const sy = ((sticker.yPercent ?? 50) / 100) * height;
      const scale = sticker.scale ?? 1;
      const rot = ((sticker.rotation ?? 0) * Math.PI) / 180;

      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(rot);
      ctx.scale(scale, scale);
      ctx.font = '112px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(sticker.content || '', 0, 0);
      ctx.restore();
    }
  }

  const colorTexture = new THREE.CanvasTexture(canvas);
  colorTexture.colorSpace = THREE.SRGBColorSpace;
  colorTexture.anisotropy = maxAnisotropy;
  colorTexture.needsUpdate = true;

  const bumpTexture = new THREE.CanvasTexture(bumpCanvas);
  bumpTexture.anisotropy = maxAnisotropy;
  bumpTexture.needsUpdate = true;

  return { colorTexture, bumpTexture, canvas };
}

/**
 * Exports a clean high-resolution PNG data URL of the unfolded card
 * including the plain solid #7f1d1d wax dot at bottom center.
 */
export async function exportCardAsPngDataUrl(options) {
  const { colorTexture, bumpTexture, canvas } = await buildCardTexture(options);
  colorTexture.dispose();
  bumpTexture.dispose();

  const ctx = canvas.getContext('2d');
  const cx = canvas.width / 2;
  const cy = 1445;
  const r = 38;

  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.36)';
  ctx.shadowBlur = 14;
  ctx.shadowOffsetY = 5;

  const waxGrad = ctx.createRadialGradient(cx - 10, cy - 12, 4, cx, cy, r);
  waxGrad.addColorStop(0, '#991b1b');
  waxGrad.addColorStop(0.5, '#881313');
  waxGrad.addColorStop(0.82, '#7f1d1d');
  waxGrad.addColorStop(1, '#450a0a');

  ctx.fillStyle = waxGrad;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  return canvas.toDataURL('image/png');
}
