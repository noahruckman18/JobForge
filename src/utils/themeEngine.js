/**
 * Computes perceived luminance (0..255) from a hex color to choose
 * high-contrast button text (#090B0E vs #FFFFFF) automatically.
 */
export function getContrastTextColor(hex) {
  if (!hex || typeof hex !== 'string') return '#090B0E';
  const clean = hex.replace('#', '');
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean.padEnd(6, '0');
  const r = parseInt(full.slice(0, 2), 16) || 0;
  const g = parseInt(full.slice(2, 4), 16) || 0;
  const b = parseInt(full.slice(4, 6), 16) || 0;
  const yiq = (r * 299 + g * 587 + b * 114) / 1000;
  return yiq >= 145 ? '#090B0E' : '#FFFFFF';
}

export function applyThemeToDocument(branding) {
  const root = document.documentElement;
  const bgColor = branding.bgColor || '#090B0E';
  const primaryColor = branding.primaryColor || '#11141B';
  const cardColor = branding.cardColor || '#181D27';
  const accentColor = branding.accentColor || '#FFA500';
  const secondaryColor = branding.secondaryColor || '#E10600';
  const accentTextColor = getContrastTextColor(accentColor);

  root.style.setProperty('--jf-bg', bgColor);
  root.style.setProperty('--jf-surface', primaryColor);
  root.style.setProperty('--jf-card', cardColor);
  root.style.setProperty('--jf-accent', accentColor);
  root.style.setProperty('--jf-secondary', secondaryColor);
  root.style.setProperty('--jf-accent-text', accentTextColor);

  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) {
    metaTheme.setAttribute('content', primaryColor);
  }
}

export const THEME_PRESETS = [
  {
    id: 'velox-gold-crimson',
    name: 'Velox Cheetah Gold & Crimson (Default)',
    bgColor: '#090B0E',
    primaryColor: '#11141B',
    cardColor: '#181D27',
    accentColor: '#FFA500',
    secondaryColor: '#E10600',
  },
  {
    id: 'ocean-crest',
    name: 'Ocean Crest Navy & Cyan',
    bgColor: '#070F1B',
    primaryColor: '#0B1626',
    cardColor: '#0F1E33',
    accentColor: '#00B4D8',
    secondaryColor: '#38BDF8',
  },
  {
    id: 'cyber-slate',
    name: 'Cyber Slate & Electric Orange',
    bgColor: '#0A0D12',
    primaryColor: '#11161F',
    cardColor: '#171E2B',
    accentColor: '#FF6B00',
    secondaryColor: '#00F2FE',
  },
  {
    id: 'highland-forest',
    name: 'Highland Forest & Cedar',
    bgColor: '#08140E',
    primaryColor: '#0E2419',
    cardColor: '#143324',
    accentColor: '#F59E0B',
    secondaryColor: '#10B981',
  },
  {
    id: 'royal-roofer',
    name: 'Royal Navy & Copper Gold',
    bgColor: '#081221',
    primaryColor: '#102A43',
    cardColor: '#183A5A',
    accentColor: '#F59E0B',
    secondaryColor: '#3B82F6',
  },
  {
    id: 'neon-pitch',
    name: 'Asphalt Black & High-Vis Volt',
    bgColor: '#090C10',
    primaryColor: '#111827',
    cardColor: '#1F2937',
    accentColor: '#84CC16',
    secondaryColor: '#06B6D4',
  },
];
