import React from 'react';

interface CompanyLogoProps {
  className?: string;
  size?: number | string;
  variant?: 'full' | 'icon' | 'badge';
  withGlow?: boolean;
}

const RAW_LOGO_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="500" height="500" viewBox="-12 -12 524 524">
  <defs>
    <linearGradient id="g1" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#fff4b8"/>
      <stop offset="35%" stop-color="#f2c44c"/>
      <stop offset="72%" stop-color="#c9931b"/>
      <stop offset="100%" stop-color="#825b0b"/>
    </linearGradient>
    <linearGradient id="g2" x1="15%" y1="0%" x2="85%" y2="100%">
      <stop offset="0%" stop-color="#fff1a6"/>
      <stop offset="28%" stop-color="#f5c644"/>
      <stop offset="62%" stop-color="#d1991c"/>
      <stop offset="88%" stop-color="#94670e"/>
      <stop offset="100%" stop-color="#634205"/>
    </linearGradient>
    <radialGradient id="gg" cx="42%" cy="34%" r="65%">
      <stop offset="0%" stop-color="#fff8d4"/>
      <stop offset="40%" stop-color="#f5cd63"/>
      <stop offset="75%" stop-color="#cf9621"/>
      <stop offset="100%" stop-color="#855b0b"/>
    </radialGradient>
    <linearGradient id="ba" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#38bdf8"/>
      <stop offset="35%" stop-color="#0284c7"/>
      <stop offset="78%" stop-color="#0b4a8f"/>
      <stop offset="100%" stop-color="#062754"/>
    </linearGradient>
    <linearGradient id="bl" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#0f5ea8"/>
      <stop offset="55%" stop-color="#083d78"/>
      <stop offset="100%" stop-color="#04244d"/>
    </linearGradient>
    <radialGradient id="gs" cx="36%" cy="28%" r="58%">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.45"/>
      <stop offset="45%" stop-color="#ffffff" stop-opacity="0.06"/>
      <stop offset="75%" stop-color="#000000" stop-opacity="0"/>
      <stop offset="100%" stop-color="#000000" stop-opacity="0.22"/>
    </radialGradient>
  </defs>
  <circle cx="250" cy="250" r="256" fill="#ffffff"/>
  <g>
    <path d="M 170 434 A 210 210 0 0 1 282 40" fill="none" stroke="url(#ba)" stroke-width="5" stroke-linecap="round"/>
    <path d="M 332 58 A 210 210 0 0 1 430 162" fill="none" stroke="url(#ba)" stroke-width="4.5" stroke-linecap="round"/>
    <path d="M 448 238 A 210 210 0 0 1 334 434" fill="none" stroke="url(#g1)" stroke-width="4.5" stroke-linecap="round"/>
    <path d="M 166 434 A 210 210 0 0 1 54 275" fill="none" stroke="url(#g1)" stroke-width="4.5" stroke-linecap="round"/>
    <path d="M 76 226 C 72 132, 152 62, 286 58 L 288 94 C 188 98, 120 150, 114 226 C 102 214, 88 214, 76 226 Z" fill="url(#g1)" stroke="#825b0b" stroke-width="2.5" stroke-linejoin="round"/>
    <polygon points="278,38 336,84 276,118 289,80" fill="url(#g1)" stroke="#825b0b" stroke-width="2.5" stroke-linejoin="round"/>
    <path d="M 342 104 C 388 130, 418 176, 424 232 L 388 236 C 384 190, 358 154, 318 132 C 332 126, 338 118, 342 104 Z" fill="url(#ba)" stroke="#062754" stroke-width="2.5" stroke-linejoin="round"/>
    <polygon points="440,174 416,244 366,204 404,208" fill="url(#ba)" stroke="#062754" stroke-width="2.5" stroke-linejoin="round"/>
    <g>
      <circle cx="250" cy="236" r="102" fill="url(#gg)" stroke="#855b0b" stroke-width="2.5"/>
      <path d="M 226 146 C 240 142, 256 148, 254 160 C 250 174, 236 178, 226 168 C 220 158, 218 150, 226 146 Z" fill="url(#bl)"/>
      <path d="M 164 188 C 176 168, 200 158, 216 168 C 224 176, 216 194, 204 202 C 190 210, 180 224, 188 238 C 180 246, 168 238, 162 222 C 156 208, 158 196, 164 188 Z" fill="url(#bl)"/>
      <path d="M 192 246 C 208 244, 226 260, 230 276 C 234 294, 220 318, 208 324 C 200 326, 196 314, 196 300 C 194 284, 184 268, 186 254 Z" fill="url(#bl)"/>
      <path d="M 278 156 C 296 150, 320 158, 330 176 C 334 188, 322 200, 308 198 C 292 196, 280 188, 276 176 C 272 166, 272 160, 278 156 Z" fill="url(#bl)"/>
      <path d="M 272 208 C 292 202, 318 208, 332 224 C 340 236, 332 266, 318 286 C 306 304, 296 314, 288 308 C 280 300, 282 282, 278 266 C 272 252, 260 240, 262 224 C 264 214, 266 210, 272 208 Z" fill="url(#bl)"/>
      <path d="M 326 190 C 336 188, 346 204, 342 226 C 338 240, 330 242, 326 228 C 322 214, 320 198, 326 190 Z" fill="url(#bl)"/>
      <circle cx="250" cy="236" r="102" fill="url(#gs)" stroke="#855b0b" stroke-width="2"/>
    </g>
    <g>
      <path d="M 192 444 C 184 406, 152 372, 130 340 C 110 310, 92 276, 84 240 C 82 230, 88 224, 96 228 C 106 236, 114 268, 124 294 C 118 266, 108 242, 102 222 C 100 214, 107 210, 114 214 C 124 226, 136 264, 144 292 C 142 266, 134 244, 130 226 C 128 218, 135 215, 141 220 C 152 234, 162 274, 168 304 C 176 334, 206 364, 236 392 C 242 406, 240 434, 232 448 C 216 450, 202 448, 192 444 Z" fill="url(#g2)" stroke="#785208" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M 134 328 C 154 358, 184 384, 214 402" fill="none" stroke="#6b4705" stroke-width="3.2" opacity="0.45" stroke-linecap="round"/>
      <path d="M 164 316 C 178 334, 194 352, 204 366" fill="none" stroke="#fff4b8" stroke-width="2.8" opacity="0.72" stroke-linecap="round"/>
    </g>
    <g>
      <path d="M 308 444 C 316 406, 348 372, 370 340 C 390 310, 408 276, 416 240 C 418 230, 412 224, 404 228 C 394 236, 386 268, 376 294 C 382 266, 392 242, 398 222 C 400 214, 393 210, 386 214 C 376 226, 364 264, 356 292 C 358 266, 366 244, 370 226 C 372 218, 365 215, 359 220 C 348 234, 338 274, 332 304 C 324 334, 294 364, 264 392 C 258 406, 260 434, 268 448 C 284 450, 298 448, 308 444 Z" fill="url(#g2)" stroke="#785208" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M 366 328 C 346 358, 316 384, 286 402" fill="none" stroke="#6b4705" stroke-width="3.2" opacity="0.45" stroke-linecap="round"/>
      <path d="M 336 316 C 322 334, 306 352, 296 366" fill="none" stroke="#fff4b8" stroke-width="2.8" opacity="0.72" stroke-linecap="round"/>
    </g>
  </g>
</svg>`;

const LOGO_DATA_URI = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(RAW_LOGO_SVG)}`;

export const CompanyLogo: React.FC<CompanyLogoProps> = ({
  className = 'w-12 h-12',
  size,
  withGlow = false
}) => {
  const inlineStyle = size ? { width: size, height: size } : undefined;

  return (
    <div
      className={`relative inline-flex items-center justify-center shrink-0 rounded-full overflow-hidden bg-white shadow-lg ring-2 ring-sky-400/50 ${className}`}
      style={{
        ...inlineStyle,
        WebkitPrintColorAdjust: 'exact',
        printColorAdjust: 'exact',
      }}
    >
      {withGlow && (
        <div className="absolute -inset-1 rounded-full bg-sky-400/35 blur-md pointer-events-none print:hidden" />
      )}
      <img
        src={LOGO_DATA_URI}
        alt="Global Care Link Services LLP Official Logo"
        draggable={false}
        className="relative z-10 w-full h-full object-contain block select-none pointer-events-none"
        style={{ display: 'block', width: '100%', height: '100%' }}
      />
    </div>
  );
};
