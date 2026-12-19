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
function rgbToHex(r, g, b) {
  return (
    '#' +
    [r, g, b]
      .map((x) => {
        const hex = Math.max(0, Math.min(255, Math.round(x))).toString(16);
        return hex.length === 1 ? '0' + hex : hex;
      })
      .join('')
      .toUpperCase()
  );
}

function getSaturation(r, g, b) {
  const max = Math.max(r, g, b) / 255;
  const min = Math.min(r, g, b) / 255;
  if (max === min) return 0;
  const l = (max + min) / 2;
  const d = max - min;
  return l > 0.5 ? d / (2 - max - min) : d / (max + min);
}

function colorDistance(c1, c2) {
  return Math.sqrt(
    Math.pow(c1.r - c2.r, 2) + Math.pow(c1.g - c2.g, 2) + Math.pow(c1.b - c2.b, 2)
  );
}

export function extractColorsFromLogo(dataUrl) {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'Anonymous';
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        const maxDim = 96;
        const scale = Math.min(maxDim / img.width, maxDim / img.height, 1);
        canvas.width = Math.max(1, Math.floor(img.width * scale));
        canvas.height = Math.max(1, Math.floor(img.height * scale));
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

        const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const buckets = new Map();

        for (let i = 0; i < data.length; i += 4) {
          const r = data[i];
          const g = data[i + 1];
          const b = data[i + 2];
          const a = data[i + 3];

          if (a < 140) continue;
          if (r > 240 && g > 240 && b > 240) continue;

          const qr = Math.round(r / 24) * 24;
          const qg = Math.round(g / 24) * 24;
          const qb = Math.round(b / 24) * 24;
          const key = `${qr},${qg},${qb}`;

          const sat = getSaturation(r, g, b);
          const weight = 1 + sat * 3;

          if (!buckets.has(key)) {
            buckets.set(key, { r: qr, g: qg, b: qb, count: 0, sat });
          }
          buckets.get(key).count += weight;
        }

        const sorted = Array.from(buckets.values()).sort((a, b) => b.count - a.count);
        const distinct = [];

        for (const candidate of sorted) {
          if (distinct.every((existing) => colorDistance(existing, candidate) > 55)) {
            distinct.push(candidate);
          }
          if (distinct.length >= 6) break;
        }

        const swatches = distinct.map((c) => rgbToHex(c.r, c.g, c.b));
        const vibrantSwatches = distinct
          .filter((c) => c.sat > 0.25 && c.r + c.g + c.b > 90)
          .map((c) => rgbToHex(c.r, c.g, c.b));

        resolve({
          swatches: swatches.length > 0 ? swatches : ['#FFA500', '#E10600', '#11141B'],
          suggestedAccent: vibrantSwatches[0] || swatches[0] || '#FFA500',
          suggestedSecondary: vibrantSwatches[1] || swatches[1] || vibrantSwatches[0] || '#E10600',
        });
      } catch (err) {
        console.error('Color extraction fallback:', err);
        resolve({
          swatches: ['#FFA500', '#E10600', '#11141B'],
          suggestedAccent: '#FFA500',
          suggestedSecondary: '#E10600',
        });
      }
    };
    img.onerror = () =>
      resolve({
        swatches: ['#FFA500', '#E10600', '#11141B'],
        suggestedAccent: '#FFA500',
        suggestedSecondary: '#E10600',
      });
    img.src = dataUrl;
  });
}
