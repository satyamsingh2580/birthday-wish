export const CARD_THEMES = {
  parchment: {
    id: 'parchment',
    name: 'Warm Parchment',
    subtitle: 'Antique Gold',
    isDark: false,
    swatch: '#FBF6EC',
    swatchAccent: '#C59B4E',
    // Deep dark-vignette + blended inner-glow colors
    vignetteBg:
      'radial-gradient(ellipse 70% 62% at 50% 45%, rgba(168, 124, 62, 0.42) 0%, rgba(74, 52, 26, 0.32) 38%, rgba(13, 10, 8, 0.92) 74%, #05060a 100%)',
    bloomColor: 'rgba(226, 182, 102, 0.32)',
    particleColor: '#F3D28B',
    // Inner card stationery
    cardBg: 'bg-gradient-to-br from-[#FDF9F1] via-[#FAF4E8] to-[#F4EBD9]',
    cardBorder: 'border-[#DFCFAF]',
    outerFrame: 'border-[#C59B4E]/55',
    innerFrame: 'border-[#C59B4E]/28',
    metallicHex: '#B68D40',
    eyebrowText: 'text-[#8C6A32]',
    headingText: 'text-[#2A2118]',
    bodyText: 'text-[#433629]',
    signatureText: 'text-[#735629]',
    accentLine: 'bg-[#C59B4E]/55',
    envelopeOuter: '#EFE2CB',
    envelopeFlap: '#E4D2B4',
    envelopeInner: '#FAF5EA',
    sealBg: '#9B3B34',
    sealBorder: '#D4A85C',
  },
  starlit: {
    id: 'starlit',
    name: 'Starlit Velvet',
    subtitle: 'Champagne Gold',
    isDark: true,
    swatch: '#1B1528',
    swatchAccent: '#E2C37D',
    vignetteBg:
      'radial-gradient(ellipse 70% 62% at 50% 45%, rgba(126, 88, 178, 0.38) 0%, rgba(56, 38, 88, 0.32) 38%, rgba(11, 8, 18, 0.94) 74%, #05060a 100%)',
    bloomColor: 'rgba(186, 148, 232, 0.28)',
    particleColor: '#F2DA9C',
    cardBg: 'bg-gradient-to-br from-[#231B38] via-[#1B152B] to-[#130E20]',
    cardBorder: 'border-[#4D3D6E]',
    outerFrame: 'border-[#E2C37D]/55',
    innerFrame: 'border-[#E2C37D]/25',
    metallicHex: '#E2C37D',
    eyebrowText: 'text-[#E2C37D]',
    headingText: 'text-[#FAF5EC]',
    bodyText: 'text-[#E5DFEE]',
    signatureText: 'text-[#E8CE91]',
    accentLine: 'bg-[#E2C37D]/50',
    envelopeOuter: '#271F3C',
    envelopeFlap: '#31274A',
    envelopeInner: '#1B152B',
    sealBg: '#B89143',
    sealBorder: '#F2DA9C',
  },
  sage: {
    id: 'sage',
    name: 'Botanical Sage',
    subtitle: 'Pressed Cream',
    isDark: false,
    swatch: '#EEF3EA',
    swatchAccent: '#7C9876',
    vignetteBg:
      'radial-gradient(ellipse 70% 62% at 50% 45%, rgba(108, 146, 98, 0.38) 0%, rgba(44, 64, 41, 0.32) 38%, rgba(8, 12, 9, 0.93) 74%, #05060a 100%)',
    bloomColor: 'rgba(154, 194, 142, 0.28)',
    particleColor: '#DCEBD4',
    cardBg: 'bg-gradient-to-br from-[#F7FAF4] via-[#F1F5EC] to-[#E7EFE2]',
    cardBorder: 'border-[#C2D2BC]',
    outerFrame: 'border-[#7C9876]/55',
    innerFrame: 'border-[#7C9876]/28',
    metallicHex: '#63805D',
    eyebrowText: 'text-[#4C6B47]',
    headingText: 'text-[#1F2C1E]',
    bodyText: 'text-[#334531]',
    signatureText: 'text-[#4A6845]',
    accentLine: 'bg-[#7C9876]/55',
    envelopeOuter: '#DAE5D4',
    envelopeFlap: '#CCDAC4',
    envelopeInner: '#F4F8F1',
    sealBg: '#4C6B47',
    sealBorder: '#A9C4A2',
  },
  rosewater: {
    id: 'rosewater',
    name: 'Rosewater Silk',
    subtitle: 'Copper Foil',
    isDark: false,
    swatch: '#FDF1F3',
    swatchAccent: '#C47B68',
    vignetteBg:
      'radial-gradient(ellipse 70% 62% at 50% 45%, rgba(182, 102, 114, 0.4) 0%, rgba(82, 38, 46, 0.32) 38%, rgba(13, 8, 10, 0.93) 74%, #05060a 100%)',
    bloomColor: 'rgba(232, 152, 166, 0.3)',
    particleColor: '#F6D0C5',
    cardBg: 'bg-gradient-to-br from-[#FFF8F9] via-[#FDF0F3] to-[#F8E4E8]',
    cardBorder: 'border-[#E7C2CA]',
    outerFrame: 'border-[#C47B68]/50',
    innerFrame: 'border-[#C47B68]/25',
    metallicHex: '#B86E5B',
    eyebrowText: 'text-[#9F5549]',
    headingText: 'text-[#3A1F25]',
    bodyText: 'text-[#56323B]',
    signatureText: 'text-[#944D42]',
    accentLine: 'bg-[#C47B68]/50',
    envelopeOuter: '#F3D8DE',
    envelopeFlap: '#EAC7CF',
    envelopeInner: '#FEF6F7',
    sealBg: '#A64B43',
    sealBorder: '#E5A495',
  },
  midnight: {
    id: 'midnight',
    name: 'Midnight Amber',
    subtitle: 'Luminous Amber',
    isDark: true,
    swatch: '#131B2E',
    swatchAccent: '#E7A95B',
    vignetteBg:
      'radial-gradient(ellipse 70% 62% at 50% 45%, rgba(182, 122, 48, 0.38) 0%, rgba(28, 44, 78, 0.38) 38%, rgba(7, 10, 18, 0.94) 74%, #05060a 100%)',
    bloomColor: 'rgba(235, 174, 92, 0.28)',
    particleColor: '#F5C77E',
    cardBg: 'bg-gradient-to-br from-[#19243E] via-[#131C31] to-[#0E1526]',
    cardBorder: 'border-[#2D3E63]',
    outerFrame: 'border-[#E7A95B]/55',
    innerFrame: 'border-[#E7A95B]/25',
    metallicHex: '#E7A95B',
    eyebrowText: 'text-[#E7A95B]',
    headingText: 'text-[#FAF5EA]',
    bodyText: 'text-[#E0E4EE]',
    signatureText: 'text-[#F0BE78]',
    accentLine: 'bg-[#E7A95B]/50',
    envelopeOuter: '#1D2945',
    envelopeFlap: '#253457',
    envelopeInner: '#131C31',
    sealBg: '#C48135',
    sealBorder: '#F5C77E',
  },
  sunset: {
    id: 'sunset',
    name: 'Sunset Copper',
    subtitle: 'Terracotta Rose',
    isDark: false,
    swatch: '#FFF2EA',
    swatchAccent: '#C96A53',
    vignetteBg:
      'radial-gradient(ellipse 70% 62% at 50% 45%, rgba(198, 104, 68, 0.42) 0%, rgba(92, 42, 30, 0.32) 38%, rgba(13, 8, 8, 0.93) 74%, #05060a 100%)',
    bloomColor: 'rgba(242, 146, 108, 0.3)',
    particleColor: '#FAD1B8',
    cardBg: 'bg-gradient-to-br from-[#FFF9F5] via-[#FFF1E9] to-[#FCE5D9]',
    cardBorder: 'border-[#EAC4B3]',
    outerFrame: 'border-[#C96A53]/50',
    innerFrame: 'border-[#C96A53]/25',
    metallicHex: '#BE614B',
    eyebrowText: 'text-[#A84F3B]',
    headingText: 'text-[#3B211A]',
    bodyText: 'text-[#5A372E]',
    signatureText: 'text-[#9B4836]',
    accentLine: 'bg-[#C96A53]/50',
    envelopeOuter: '#F7D9CA',
    envelopeFlap: '#F0C7B5',
    envelopeInner: '#FFF7F2',
    sealBg: '#B84E3B',
    sealBorder: '#E59B88',
  },
  obsidian: {
    id: 'obsidian',
    name: 'Obsidian Matte',
    subtitle: 'Crisp Ivory Ink',
    isDark: true,
    swatch: '#0e0e11',
    swatchAccent: '#d4d4d8',
    edgeColor: '#27272a',
    vignetteBg:
      'radial-gradient(ellipse 70% 62% at 50% 45%, rgba(166, 27, 50, 0.36) 0%, rgba(36, 6, 11, 0.72) 55%, #030203 100%)',
    bloomColor: 'rgba(225, 29, 72, 0.3)',
    particleColor: '#7f1d1d',
    cardBg: 'bg-[#0e0e11]',
    cardBorder: 'border-[#27272a]',
    outerFrame: 'border-white/[0.14]',
    innerFrame: 'border-white/[0.14]',
    metallicHex: '#d4d4d8',
    eyebrowText: 'text-[#f3f4f6]/90',
    headingText: 'text-[#f3f4f6]',
    bodyText: 'text-[#e5e7eb]',
    signatureText: 'text-[#d1d5db]',
    accentLine: 'bg-white/20',
    envelopeOuter: '#141418',
    envelopeFlap: '#1c1c22',
    envelopeInner: '#0e0e11',
    sealBg: '#7f1d1d',
    sealBorder: '#991b1b',
  },
};

const LEGACY_THEME_MAP = {
  cream: 'parchment',
  blush: 'rosewater',
};

export function getTheme(themeId) {
  const mappedId = LEGACY_THEME_MAP[themeId] || themeId;
  return CARD_THEMES[mappedId] || CARD_THEMES.parchment;
}

export const THEME_LIST = Object.values(CARD_THEMES);

export const CARD_FONTS = {
  editorial: {
    id: 'editorial',
    label: 'Editorial Serif',
    headingClass: 'font-playfair font-semibold tracking-tight',
    bodyClass: 'font-lora leading-relaxed',
    signatureClass: 'font-playfair italic',
    previewClass: 'font-playfair',
  },
  handwritten: {
    id: 'handwritten',
    label: 'Handwritten Script',
    headingClass: 'font-caveat font-bold tracking-wide',
    bodyClass: 'font-caveat leading-snug',
    signatureClass: 'font-caveat font-semibold',
    previewClass: 'font-caveat text-base',
  },
  typewriter: {
    id: 'typewriter',
    label: 'Vintage Typewriter',
    headingClass: 'font-courier font-bold tracking-tight',
    bodyClass: 'font-courier leading-relaxed',
    signatureClass: 'font-courier italic',
    previewClass: 'font-courier',
  },
  calligraphy: {
    id: 'calligraphy',
    label: 'Poetic Calligraphy',
    headingClass: 'font-cormorant font-semibold italic tracking-wide',
    bodyClass: 'font-cormorant font-medium leading-relaxed',
    signatureClass: 'font-cormorant italic font-semibold',
    previewClass: 'font-cormorant italic text-base',
  },
  modern: {
    id: 'modern',
    label: 'Modern Clean',
    headingClass: 'font-jakarta font-semibold tracking-tight',
    bodyClass: 'font-jakarta leading-relaxed',
    signatureClass: 'font-jakarta font-medium',
    previewClass: 'font-jakarta',
  },
};

export const FONT_LIST = Object.values(CARD_FONTS);

export const CARD_TEXT_SIZES = {
  cozy: {
    id: 'cozy',
    label: 'Cozy',
    headingSize: 'text-xl sm:text-2xl',
    bodySize: 'text-[15px] sm:text-[17px]',
    handwrittenBodySize: 'text-xl sm:text-2xl',
  },
  standard: {
    id: 'standard',
    label: 'Standard',
    headingSize: 'text-2xl sm:text-3xl',
    bodySize: 'text-[17px] sm:text-[20px]',
    handwrittenBodySize: 'text-2xl sm:text-[28px]',
  },
  large: {
    id: 'large',
    label: 'Large',
    headingSize: 'text-[26px] sm:text-[34px]',
    bodySize: 'text-[19px] sm:text-[23px]',
    handwrittenBodySize: 'text-[26px] sm:text-[32px]',
  },
};

export const TEXT_SIZE_LIST = Object.values(CARD_TEXT_SIZES);

export function parseFontSelection(rawFont) {
  if (!rawFont || typeof rawFont !== 'string') {
    return { fontId: 'editorial', sizeId: 'standard' };
  }
  const [fontPart, sizePart] = rawFont.split(':');
  const fontId = CARD_FONTS[fontPart] ? fontPart : 'editorial';
  const sizeId = CARD_TEXT_SIZES[sizePart] ? sizePart : 'standard';
  return { fontId, sizeId };
}

export function encodeFontSelection(fontId, sizeId) {
  const safeFont = CARD_FONTS[fontId] ? fontId : 'editorial';
  const safeSize = CARD_TEXT_SIZES[sizeId] ? sizeId : 'standard';
  return safeSize === 'standard' ? safeFont : `${safeFont}:${safeSize}`;
}

export const STICKER_PALETTE = [
  { id: 'cake', label: 'Birthday Cake', content: '🎂' },
  { id: 'confetti', label: 'Celebration', content: '🎉' },
  { id: 'party', label: 'Party Face', content: '🥳' },
  { id: 'crown', label: 'Crown', content: '👑' },
  { id: 'fire', label: 'Fire', content: '🔥' },
  { id: 'cheers', label: 'Toast', content: '🥂' },
  { id: 'trophy', label: 'Trophy', content: '🏆' },
  { id: 'guitar', label: 'Guitar', content: '🎸' },
  { id: 'camera', label: 'Snapshot', content: '📸' },
  { id: 'bolt', label: 'Energy', content: '⚡' },
  { id: 'balloon', label: 'Balloon', content: '🎈' },
  { id: 'cool', label: 'Cool', content: '😎' },
];
