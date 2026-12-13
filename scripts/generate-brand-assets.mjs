import fs from 'fs';
import path from 'path';
import { Resvg } from '@resvg/resvg-js';
import { execSync } from 'child_process';

const publicDir = path.resolve('public');
const svgPath = path.join(publicDir, 'favicon.svg');
const svgContent = fs.readFileSync(svgPath, 'utf8');

// 1. Generate icon-512.png
console.log('Generating icon-512.png...');
const resvg512 = new Resvg(svgContent, { fitTo: { mode: 'width', value: 512 } });
const png512 = resvg512.render().asPng();
fs.writeFileSync(path.join(publicDir, 'icon-512.png'), png512);
fs.writeFileSync(path.join(publicDir, 'logo.png'), png512);

// 2. Generate icon-192.png
console.log('Generating icon-192.png...');
const resvg192 = new Resvg(svgContent, { fitTo: { mode: 'width', value: 192 } });
const png192 = resvg192.render().asPng();
fs.writeFileSync(path.join(publicDir, 'icon-192.png'), png192);

// 3. Generate apple-touch-icon.png (180x180)
console.log('Generating apple-touch-icon.png...');
const resvg180 = new Resvg(svgContent, { fitTo: { mode: 'width', value: 180 } });
const png180 = resvg180.render().asPng();
fs.writeFileSync(path.join(publicDir, 'apple-touch-icon.png'), png180);

// 4. Generate favicon.ico (using ffmpeg or 64x64 png as ico)
console.log('Generating favicon.ico...');
const resvg64 = new Resvg(svgContent, { fitTo: { mode: 'width', value: 64 } });
const png64 = resvg64.render().asPng();
const tempPng64 = path.join(publicDir, 'temp-64.png');
fs.writeFileSync(tempPng64, png64);
try {
  execSync(`ffmpeg -y -i ${tempPng64} ${path.join(publicDir, 'favicon.ico')}`, { stdio: 'ignore' });
  fs.unlinkSync(tempPng64);
} catch (e) {
  // If ffmpeg fails, write png64 as favicon.ico fallback
  fs.writeFileSync(path.join(publicDir, 'favicon.ico'), png64);
}

// 5. Generate high-res OG Banner (1200x630) for social shares and publish previews
console.log('Generating og-preview.jpg and og-image.jpg...');
const bannerSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630" width="1200" height="630">
  <defs>
    <linearGradient id="bgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#020617" />
      <stop offset="40%" stop-color="#090d1f" />
      <stop offset="100%" stop-color="#180e29" />
    </linearGradient>
    <radialGradient id="cyanGlow" cx="25%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#06b6d4" stop-opacity="0.35" />
      <stop offset="100%" stop-color="#020617" stop-opacity="0" />
    </radialGradient>
    <radialGradient id="pinkGlow" cx="80%" cy="30%" r="45%">
      <stop offset="0%" stop-color="#ec4899" stop-opacity="0.25" />
      <stop offset="100%" stop-color="#020617" stop-opacity="0" />
    </radialGradient>
    <linearGradient id="textGrad" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#ffffff" />
      <stop offset="60%" stop-color="#e0e7ff" />
      <stop offset="100%" stop-color="#38bdf8" />
    </linearGradient>
    <linearGradient id="neonGrad" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#38bdf8" />
      <stop offset="50%" stop-color="#818cf8" />
      <stop offset="100%" stop-color="#f43f5e" />
    </linearGradient>
    <linearGradient id="lensRim" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#38bdf8" />
      <stop offset="45%" stop-color="#6366f1" />
      <stop offset="100%" stop-color="#ec4899" />
    </linearGradient>
    <linearGradient id="animeIris" x1="20%" y1="10%" x2="80%" y2="90%">
      <stop offset="0%" stop-color="#06b6d4" />
      <stop offset="40%" stop-color="#4f46e5" />
      <stop offset="100%" stop-color="#a855f7" />
    </linearGradient>
    <linearGradient id="handleGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#4f46e5" />
      <stop offset="100%" stop-color="#06b6d4" />
    </linearGradient>
  </defs>

  <rect width="1200" height="630" fill="url(#bgGrad)" />
  <rect width="1200" height="630" fill="url(#cyanGlow)" />
  <rect width="1200" height="630" fill="url(#pinkGlow)" />

  <!-- Outer frame border with glowing accent -->
  <rect x="24" y="24" width="1152" height="582" rx="28" fill="none" stroke="#38bdf8" stroke-width="2" stroke-opacity="0.3" />

  <!-- Center Logo Emblem (scaled up) -->
  <g transform="translate(140, 165) scale(4.7)">
    <!-- Squircle badge container -->
    <rect width="64" height="64" rx="16" fill="#0f172a" fill-opacity="0.9" stroke="#38bdf8" stroke-width="1.5" stroke-opacity="0.6" />

    <!-- Magnifying Glass Handle -->
    <path d="M38 38 L51 51" stroke="url(#handleGrad)" stroke-width="5" stroke-linecap="round" />
    <circle cx="51" cy="51" r="2.5" fill="#38bdf8" />

    <!-- Lens Rim -->
    <circle cx="27" cy="27" r="19" stroke="url(#lensRim)" stroke-width="3.5" />
    <circle cx="27" cy="27" r="17" fill="#0c1222" fill-opacity="0.95" />

    <!-- Anime Eye -->
    <path d="M14 26 C17 17, 26 14, 39 19 C41 20, 42 22, 39 23 C32 20.5, 23 20.5, 17 26.5 Z" fill="#ffffff" />
    <path d="M18 31 C23 34.5, 31 34.5, 36 29" stroke="#818cf8" stroke-width="1.8" stroke-linecap="round" opacity="0.85" />
    <ellipse cx="27" cy="25" rx="8" ry="9.5" fill="url(#animeIris)" />
    <ellipse cx="27" cy="25" rx="4.2" ry="5.2" fill="#05070e" />
    <path d="M25 19.5 L26 22 L28.5 23 L26 24 L25 26.5 L24 24 L21.5 23 L24 22 Z" fill="#ffffff" />
    <circle cx="30" cy="22" r="1.6" fill="#ffffff" />
    <circle cx="24" cy="28.5" r="1.1" fill="#67e8f9" />
  </g>

  <!-- Typography Block -->
  <g transform="translate(500, 230)">
    <!-- Katakana Accent -->
    <text x="0" y="24" font-family="system-ui, -apple-system, sans-serif" font-size="20" font-weight="700" fill="#38bdf8" letter-spacing="6">アニメ ファインダー</text>

    <!-- Main Title -->
    <text x="0" y="90" font-family="system-ui, -apple-system, sans-serif" font-size="76" font-weight="900" fill="url(#textGrad)" letter-spacing="-1">Anime Finder</text>

    <!-- Tagline -->
    <text x="0" y="150" font-family="system-ui, -apple-system, sans-serif" font-size="30" font-weight="600" fill="#94a3b8">Discover Your Next Anime</text>

    <!-- Badges -->
    <g transform="translate(0, 185)">
      <rect width="180" height="40" rx="10" fill="#1e1b4b" stroke="#6366f1" stroke-width="1.5" />
      <text x="90" y="26" font-family="system-ui, -apple-system, sans-serif" font-size="16" font-weight="700" fill="#a5b4fc" text-anchor="middle">✨ Smart Search</text>

      <rect x="195" y="0" width="195" height="40" rx="10" fill="#083344" stroke="#06b6d4" stroke-width="1.5" />
      <text x="292" y="26" font-family="system-ui, -apple-system, sans-serif" font-size="16" font-weight="700" fill="#67e8f9" text-anchor="middle">🔥 Live Verification</text>

      <rect x="405" y="0" width="185" height="40" rx="10" fill="#2e1065" stroke="#a855f7" stroke-width="1.5" />
      <text x="497" y="26" font-family="system-ui, -apple-system, sans-serif" font-size="16" font-weight="700" fill="#d8b4fe" text-anchor="middle">⚡ Full Seasons</text>
    </g>
  </g>
</svg>`;

const resvgBanner = new Resvg(bannerSvg, { fitTo: { mode: 'width', value: 1200 } });
const bannerPng = resvgBanner.render().asPng();
const tempBannerPng = path.join(publicDir, 'temp-banner.png');
fs.writeFileSync(tempBannerPng, bannerPng);

try {
  execSync(`ffmpeg -y -i ${tempBannerPng} -q:v 2 ${path.join(publicDir, 'og-preview.jpg')}`, { stdio: 'ignore' });
  execSync(`ffmpeg -y -i ${tempBannerPng} -q:v 2 ${path.join(publicDir, 'og-image.jpg')}`, { stdio: 'ignore' });
  fs.unlinkSync(tempBannerPng);
} catch (e) {
  fs.writeFileSync(path.join(publicDir, 'og-preview.jpg'), bannerPng);
  fs.writeFileSync(path.join(publicDir, 'og-image.jpg'), bannerPng);
}

console.log('Brand assets generation complete!');
