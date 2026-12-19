/**
 * ============================================================================
 *  JobForge CRM — Proprietary Software
 *  Copyright (c) 2026 NTB Development / NTB Enterprise LLC. All Rights Reserved.
 *
 *  This source code, architecture, UI design, and workflow logic are the
 *  exclusive intellectual property of NTB Development (NTB Enterprise LLC).
 *  Unauthorized copying, redistribution, resale, or modification—in whole or
 *  in part—is strictly prohibited without prior written permission.
 * ============================================================================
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

export function resolveColorMode(colorMode = 'dark') {
  if (colorMode === 'system') {
    if (typeof window !== 'undefined' && window.matchMedia) {
      return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
    }
    return 'dark';
  }
  return colorMode === 'light' ? 'light' : 'dark';
}

export function applyThemeToDocument(branding) {
  const root = document.documentElement;
  const mode = resolveColorMode(branding.colorMode || 'dark');
  const isLight = mode === 'light';

  const bgColor = isLight ? '#F1F5F9' : branding.bgColor || '#090B0E';
  const primaryColor = isLight ? '#FFFFFF' : branding.primaryColor || '#11141B';
  const cardColor = isLight ? '#FFFFFF' : branding.cardColor || '#181D27';
  const accentColor = branding.accentColor || '#FFA500';
  const secondaryColor = branding.secondaryColor || '#E10600';
  const accentTextColor = getContrastTextColor(accentColor);

  root.style.setProperty('--jf-bg', bgColor);
  root.style.setProperty('--jf-surface', primaryColor);
  root.style.setProperty('--jf-card', cardColor);
  root.style.setProperty('--jf-accent', accentColor);
  root.style.setProperty('--jf-secondary', secondaryColor);
  root.style.setProperty('--jf-accent-text', accentTextColor);

  if (isLight) {
    root.classList.remove('dark');
    root.classList.add('light-mode');
  } else {
    root.classList.add('dark');
    root.classList.remove('light-mode');
  }

  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) {
    metaTheme.setAttribute('content', primaryColor);
  }
}

export const THEME_PRESETS = [
  {
    id: 'amber-crimson-obsidian',
    name: 'Amber Gold & Crimson',
    bgColor: '#090B0E',
    primaryColor: '#11141B',
    cardColor: '#181D27',
    accentColor: '#FFA500',
    secondaryColor: '#E10600',
  },
  {
    id: 'ntb-development',
    name: 'NTB Development',
    bgColor: '#070F1B',
    primaryColor: '#0B1626',
    cardColor: '#0F1E33',
    accentColor: '#00B4D8',
    secondaryColor: '#38BDF8',
  },
  {
    id: 'cyber-slate',
    name: 'Cyber Slate & Magma',
    bgColor: '#0A0D12',
    primaryColor: '#11161F',
    cardColor: '#171E2B',
    accentColor: '#FF6B00',
    secondaryColor: '#00F2FE',
  },
  {
    id: 'highland-timber',
    name: 'Highland Timber & Cedar',
    bgColor: '#08140E',
    primaryColor: '#0E2419',
    cardColor: '#143324',
    accentColor: '#F59E0B',
    secondaryColor: '#10B981',
  },
  {
    id: 'sovereign-copper',
    name: 'Sovereign Navy & Copper',
    bgColor: '#081221',
    primaryColor: '#102A43',
    cardColor: '#183A5A',
    accentColor: '#F59E0B',
    secondaryColor: '#3B82F6',
  },
  {
    id: 'high-vis-volt',
    name: 'Asphalt & High-Vis Volt',
    bgColor: '#090C10',
    primaryColor: '#111827',
    cardColor: '#1F2937',
    accentColor: '#84CC16',
    secondaryColor: '#06B6D4',
  },
];
