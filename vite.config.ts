import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { fileURLToPath } from 'url';
import { defineConfig, type Plugin } from 'vite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Standard HEX palette lookup used to resolve color-mix(in oklab, var(--color-...) X%, transparent)
// into universal rgba() for older browsers (e.g., Windows 7 / Chrome 109).
const TAILWIND_HEX_MAP: Record<string, string> = {
  '--color-white': '#ffffff',
  '--color-black': '#000000',
  '--color-slate-50': '#f8fafc',
  '--color-slate-100': '#f1f5f9',
  '--color-slate-200': '#e2e8f0',
  '--color-slate-300': '#cbd5e1',
  '--color-slate-400': '#94a3b8',
  '--color-slate-500': '#64748b',
  '--color-slate-600': '#475569',
  '--color-slate-700': '#334155',
  '--color-slate-800': '#1e293b',
  '--color-slate-900': '#0f172a',
  '--color-slate-950': '#020617',
  '--color-gray-50': '#f9fafb',
  '--color-gray-100': '#f3f4f6',
  '--color-gray-200': '#e5e7eb',
  '--color-gray-300': '#d1d5db',
  '--color-gray-400': '#9ca3af',
  '--color-gray-500': '#6b7280',
  '--color-gray-600': '#4b5563',
  '--color-gray-700': '#374151',
  '--color-gray-800': '#1f2937',
  '--color-gray-900': '#111827',
  '--color-gray-950': '#030712',
  '--color-sky-50': '#f0f9ff',
  '--color-sky-100': '#e0f2fe',
  '--color-sky-200': '#bae6fd',
  '--color-sky-300': '#7dd3fc',
  '--color-sky-400': '#38bdf8',
  '--color-sky-500': '#0ea5e9',
  '--color-sky-600': '#0284c7',
  '--color-sky-700': '#0369a1',
  '--color-sky-800': '#075985',
  '--color-sky-900': '#0c4a6e',
  '--color-sky-950': '#082f49',
  '--color-cyan-50': '#ecfeff',
  '--color-cyan-100': '#cffafe',
  '--color-cyan-200': '#a5f3fc',
  '--color-cyan-300': '#67e8f9',
  '--color-cyan-400': '#22d3ee',
  '--color-cyan-500': '#06b6d4',
  '--color-cyan-600': '#0891b2',
  '--color-cyan-700': '#0e7490',
  '--color-cyan-800': '#155e75',
  '--color-cyan-900': '#164e63',
  '--color-cyan-950': '#083344',
  '--color-blue-50': '#eff6ff',
  '--color-blue-100': '#dbeafe',
  '--color-blue-200': '#bfdbfe',
  '--color-blue-300': '#93c5fd',
  '--color-blue-400': '#60a5fa',
  '--color-blue-500': '#3b82f6',
  '--color-blue-600': '#2563eb',
  '--color-blue-700': '#1d4ed8',
  '--color-blue-800': '#1e40af',
  '--color-blue-900': '#1e3a8a',
  '--color-blue-950': '#172554',
  '--color-amber-50': '#fffbeb',
  '--color-amber-100': '#fef3c7',
  '--color-amber-200': '#fde68a',
  '--color-amber-300': '#fcd34d',
  '--color-amber-400': '#fbbf24',
  '--color-amber-500': '#f59e0b',
  '--color-amber-600': '#d97706',
  '--color-amber-700': '#b45309',
  '--color-amber-800': '#92400e',
  '--color-amber-900': '#78350f',
  '--color-amber-950': '#451a03',
  '--color-emerald-50': '#ecfdf5',
  '--color-emerald-100': '#d1fae5',
  '--color-emerald-200': '#a7f3d0',
  '--color-emerald-300': '#6ee7b7',
  '--color-emerald-400': '#34d399',
  '--color-emerald-500': '#10b981',
  '--color-emerald-600': '#059669',
  '--color-emerald-700': '#047857',
  '--color-emerald-800': '#065f46',
  '--color-emerald-900': '#064e3b',
  '--color-emerald-950': '#022c22',
  '--color-rose-50': '#fff1f2',
  '--color-rose-100': '#ffe4e6',
  '--color-rose-200': '#fecdd3',
  '--color-rose-300': '#fda4af',
  '--color-rose-400': '#fb7185',
  '--color-rose-500': '#f43f5e',
  '--color-rose-600': '#e11d48',
  '--color-rose-700': '#be123c',
  '--color-rose-800': '#9f1239',
  '--color-rose-900': '#881337',
  '--color-rose-950': '#4c0519',
  '--color-red-50': '#fef2f2',
  '--color-red-100': '#fee2e2',
  '--color-red-200': '#fecaca',
  '--color-red-300': '#fca5a5',
  '--color-red-400': '#f87171',
  '--color-red-500': '#ef4444',
  '--color-red-600': '#dc2626',
  '--color-red-700': '#b91c1c',
  '--color-red-800': '#991b1b',
  '--color-red-900': '#7f1d1d',
  '--color-red-950': '#450a0a',
  '--color-green-50': '#f0fdf4',
  '--color-green-100': '#dcfce7',
  '--color-green-200': '#bbf7d0',
  '--color-green-300': '#86efac',
  '--color-green-400': '#4ade80',
  '--color-green-500': '#22c55e',
  '--color-green-600': '#16a34a',
  '--color-green-700': '#15803d',
  '--color-green-800': '#166534',
  '--color-green-900': '#14532d',
  '--color-green-950': '#052e16',
  '--color-yellow-50': '#fefce8',
  '--color-yellow-100': '#fef9c3',
  '--color-yellow-200': '#fef08a',
  '--color-yellow-300': '#fde047',
  '--color-yellow-400': '#facc15',
  '--color-yellow-500': '#eab308',
  '--color-yellow-600': '#ca8a04',
  '--color-yellow-700': '#a16207',
  '--color-yellow-800': '#854d0e',
  '--color-yellow-900': '#713f12',
  '--color-yellow-950': '#422006',
  '--color-indigo-50': '#eef2ff',
  '--color-indigo-100': '#e0e7ff',
  '--color-indigo-200': '#c7d2fe',
  '--color-indigo-300': '#a5b4fc',
  '--color-indigo-400': '#818cf8',
  '--color-indigo-500': '#6366f1',
  '--color-indigo-600': '#4f46e5',
  '--color-indigo-700': '#4338ca',
  '--color-indigo-800': '#3730a3',
  '--color-indigo-900': '#312e81',
  '--color-indigo-950': '#1e1b4b',
};

function hexToRgb(hex: string): [number, number, number] | null {
  const clean = hex.trim().replace('#', '');
  if (clean.length === 3) {
    const r = parseInt(clean[0] + clean[0], 16);
    const g = parseInt(clean[1] + clean[1], 16);
    const b = parseInt(clean[2] + clean[2], 16);
    return [r, g, b];
  }
  if (clean.length === 6) {
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    return [r, g, b];
  }
  return null;
}

function oklabToRgb(L: number, a: number, b: number): [number, number, number] {
  const l_ = L + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = L - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = L - 0.0894841775 * a - 1.2914855480 * b;

  const l = l_ * l_ * l_;
  const m = m_ * m_ * m_;
  const s = s_ * s_ * s_;

  const rLin = +4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s;
  const gLin = -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s;
  const bLin = -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s;

  const toSrgb = (v: number) => {
    const clamped = Math.max(0, Math.min(1, v));
    const encoded = clamped <= 0.0031308 ? 12.92 * clamped : 1.055 * Math.pow(clamped, 1 / 2.4) - 0.055;
    return Math.round(Math.max(0, Math.min(255, encoded * 255)));
  };

  return [toSrgb(rLin), toSrgb(gLin), toSrgb(bLin)];
}

function oklchToRgb(L: number, C: number, Hdeg: number): [number, number, number] {
  const H = (Hdeg * Math.PI) / 180;
  return oklabToRgb(L, C * Math.cos(H), C * Math.sin(H));
}

function transformCssForLegacyBrowsers(css: string): string {
  let out = css;

  // 1a. Convert any oklch(L C H [/ A]) to standard rgb()/rgba()
  out = out.replace(
    /oklch\(\s*([\d.]+%?)\s+([\d.]+)\s+([\d.]+)(?:deg)?(?:\s*\/\s*([\d.]+%?))?\s*\)/gi,
    (_m, lRaw, cRaw, hRaw, aRaw) => {
      const L = lRaw.endsWith('%') ? parseFloat(lRaw) / 100 : parseFloat(lRaw);
      const C = parseFloat(cRaw);
      const H = parseFloat(hRaw);
      const [r, g, b] = oklchToRgb(L, C, H);
      if (aRaw !== undefined) {
        const alpha = aRaw.endsWith('%') ? parseFloat(aRaw) / 100 : parseFloat(aRaw);
        return `rgba(${r}, ${g}, ${b}, ${Number(alpha.toFixed(4))})`;
      }
      return `rgb(${r}, ${g}, ${b})`;
    }
  );

  // 1b. Convert any oklab(L a b [/ A]) to standard rgb()/rgba()
  out = out.replace(
    /oklab\(\s*([\d.]+%?)\s+([+-]?[\d.]+)\s+([+-]?[\d.]+)(?:\s*\/\s*([\d.]+%?))?\s*\)/gi,
    (_m, lRaw, aRaw, bRaw, alphaRaw) => {
      const L = lRaw.endsWith('%') ? parseFloat(lRaw) / 100 : parseFloat(lRaw);
      const a = parseFloat(aRaw);
      const b = parseFloat(bRaw);
      const [r, g, bl] = oklabToRgb(L, a, b);
      if (alphaRaw !== undefined) {
        const alpha = alphaRaw.endsWith('%') ? parseFloat(alphaRaw) / 100 : parseFloat(alphaRaw);
        return `rgba(${r}, ${g}, ${bl}, ${Number(alpha.toFixed(4))})`;
      }
      return `rgb(${r}, ${g}, ${bl})`;
    }
  );

  // 2. Strip Tailwind v4 gradient color-space interpolation ("in oklab", "in oklch", "in srgb")
  out = out.replace(/\s+in\s+(?:oklab|oklch|srgb(?:-linear)?|lab|lch|hsl|hwb)\b/gi, '');

  // 3a. Resolve color-mix(in oklab, <color> <pct>%, transparent) to universal rgba()
  out = out.replace(
    /color-mix\(\s*in\s+(?:oklab|oklch|srgb|lab)\s*,\s*(var\((--[a-z0-9-]+)\)|#[0-9a-f]{3,6}|rgba?\([^)]+\)|white|black)\s+([\d.]+)%\s*,\s*transparent\s*\)/gi,
    (match, colorExpr, varName, pctStr) => {
      const alpha = Number((parseFloat(pctStr) / 100).toFixed(4));
      let rgb: [number, number, number] | null = null;

      if (varName && TAILWIND_HEX_MAP[varName]) {
        rgb = hexToRgb(TAILWIND_HEX_MAP[varName]);
      } else if (colorExpr.startsWith('#')) {
        rgb = hexToRgb(colorExpr);
      } else if (colorExpr.toLowerCase() === 'white') {
        rgb = [255, 255, 255];
      } else if (colorExpr.toLowerCase() === 'black') {
        rgb = [0, 0, 0];
      } else {
        const rgbMatch = colorExpr.match(/rgba?\(\s*(\d+)[\s,]+(\d+)[\s,]+(\d+)/i);
        if (rgbMatch) {
          rgb = [parseInt(rgbMatch[1], 10), parseInt(rgbMatch[2], 10), parseInt(rgbMatch[3], 10)];
        }
      }

      if (rgb) {
        return `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${alpha})`;
      }
      return match;
    }
  );

  // 3b. Resolve shadow color-mix(in oklab, rgba(...) var(--tw-shadow-alpha), transparent) -> rgba(...)
  out = out.replace(
    /color-mix\(\s*in\s+(?:oklab|oklch|srgb|lab)\s*,\s*(rgba?\([^)]+\))\s+var\(--tw-shadow-alpha\)\s*,\s*transparent\s*\)/gi,
    '$1'
  );

  // 3c. Resolve color-mix(in oklab, currentcolor 50%, transparent) -> rgba(148, 163, 184, 0.75) (placeholder fallback)
  out = out.replace(
    /color-mix\(\s*in\s+(?:oklab|oklch|srgb|lab)\s*,\s*currentcolor\s+[\d.]+%\s*,\s*transparent\s*\)/gi,
    'rgba(148, 163, 184, 0.75)'
  );

  // 4. Unwrap @supports (color: color-mix(...)) guard blocks
  out = out.replace(/@supports\s*\(\s*color\s*:\s*color-mix\([^)]*\)\s*\)\s*\{/gi, '@supports (color: rgb(0, 0, 0)) {');

  return out;
}

function legacyBrowserCssCompat(): Plugin {
  return {
    name: 'legacy-browser-css-compat',
    enforce: 'post',
    transform(code, id) {
      if (id.includes('.css')) {
        const transformed = transformCssForLegacyBrowsers(code);
        if (transformed !== code) {
          return { code: transformed, map: null };
        }
      }
      return null;
    },
    generateBundle(_options, bundle) {
      for (const item of Object.values(bundle)) {
        if (item.type === 'asset' && item.fileName.endsWith('.css') && typeof item.source === 'string') {
          item.source = transformCssForLegacyBrowsers(item.source);
        }
      }
    },
  };
}

export default defineConfig(() => {
  return {
    plugins: [react(), tailwindcss(), legacyBrowserCssCompat()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    build: {
      outDir: 'dist',
      sourcemap: false,
      target: 'chrome87',
      cssTarget: 'chrome87',
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
