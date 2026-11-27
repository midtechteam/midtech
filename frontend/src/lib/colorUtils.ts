/**
 * Utility functions for color calculations, WCAG 2.1 luminance,
 * contrast ratios, and accessible typography color suggestions.
 */

export interface RGB {
  r: number;
  g: number;
  b: number;
}

/**
 * Normalizes any hex string (#fff, #ffffff, fff, ffffff) into 6-digit hex format (#ffffff).
 */
export function normalizeHex(hex?: string | null): string | null {
  if (!hex) return null;
  let clean = hex.trim().replace(/^#/, '');
  if (clean.length === 3) {
    clean = clean
      .split('')
      .map((c) => c + c)
      .join('');
  }
  if (clean.length !== 6 || !/^[0-9a-fA-F]{6}$/.test(clean)) {
    return null;
  }
  return `#${clean.toUpperCase()}`;
}

/**
 * Converts a hex color string to RGB.
 */
export function hexToRgb(hex: string): RGB | null {
  const normalized = normalizeHex(hex);
  if (!normalized) return null;
  const num = parseInt(normalized.slice(1), 16);
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  };
}

/**
 * Calculates sRGB relative luminance according to WCAG 2.1 specs:
 * L = 0.2126 * R + 0.7152 * G + 0.0722 * B
 * with gamma correction.
 */
export function getRelativeLuminance(rgb: RGB): number {
  const linearize = (val: number) => {
    const s = val / 255;
    return s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };

  const r = linearize(rgb.r);
  const g = linearize(rgb.g);
  const b = linearize(rgb.b);

  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/**
 * Computes contrast ratio between two colors (range 1:1 to 21:1).
 */
export function getContrastRatio(color1Hex: string, color2Hex: string): number {
  const rgb1 = hexToRgb(color1Hex);
  const rgb2 = hexToRgb(color2Hex);

  if (!rgb1 || !rgb2) return 1;

  const lum1 = getRelativeLuminance(rgb1);
  const lum2 = getRelativeLuminance(rgb2);

  const brighter = Math.max(lum1, lum2);
  const darker = Math.min(lum1, lum2);

  return (brighter + 0.05) / (darker + 0.05);
}

export type WcagRating = 'AAA' | 'AA' | 'Fail';

/**
 * Evaluates WCAG compliance:
 * Normal text: AA requires 4.5:1, AAA requires 7:1
 * Large text (>=18pt or >=14pt bold): AA requires 3:1, AAA requires 4.5:1
 */
export function getWcagRating(
  contrastRatio: number,
  isLargeText: boolean = false,
): { level: WcagRating; passes: boolean; description: string } {
  if (isLargeText) {
    if (contrastRatio >= 4.5) return { level: 'AAA', passes: true, description: 'Passes WCAG AAA (Large)' };
    if (contrastRatio >= 3.0) return { level: 'AA', passes: true, description: 'Passes WCAG AA (Large)' };
    return { level: 'Fail', passes: false, description: 'Fails WCAG AA (Large < 3:1)' };
  } else {
    if (contrastRatio >= 7.0) return { level: 'AAA', passes: true, description: 'Passes WCAG AAA' };
    if (contrastRatio >= 4.5) return { level: 'AA', passes: true, description: 'Passes WCAG AA' };
    return { level: 'Fail', passes: false, description: 'Fails WCAG AA (Normal < 4.5:1)' };
  }
}

/**
 * Returns suggested accessible typography colors based on the section's background color.
 */
export function getSuggestedTypographyColors(bgHex?: string | null, isTransparent: boolean = false) {
  // If transparent or empty, assume light corporate white/off-white background
  const effectiveBg = isTransparent || !bgHex ? '#FFFFFF' : bgHex;
  const rgb = hexToRgb(effectiveBg) || { r: 255, g: 255, b: 255 };
  const lum = getRelativeLuminance(rgb);

  // Dark background (lum < 0.25) -> Suggest bright light colors
  if (lum < 0.25) {
    return {
      isDarkBg: true,
      heading: '#FFFFFF',
      subheading: '#93C5FD', // soft light blue
      body: '#E2E8F0',       // slate-200
      supporting: '#94A3B8', // slate-400
      button: '#38BDF8',     // sky-400
    };
  }

  // Light background (lum >= 0.25) -> Suggest high-contrast dark navy/slate colors
  return {
    isDarkBg: false,
    heading: '#0B1D3A',    // dark mid-navy
    subheading: '#1E3A8A', // deep blue
    body: '#334155',       // slate-700
    supporting: '#64748B', // slate-500
    button: '#0284C7',     // primary corporate blue
  };
}
