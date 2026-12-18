// Renders the social-share card (assets/og-v2.jpg, 1200x630) to match the live
// hero: warm paper, the lecture-hall photograph fading in from the right,
// name with the crimson italic surname. Uses system fonts (Georgia, Segoe UI)
// because sharp rasterizes SVG with whatever the OS has installed.
//
// Run from repo root:  node tools/build-og.mjs   (or: npm run og)

import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const sharp = require("sharp");

const W = 1200, H = 630;
const paper = "#F7F4F1", ink = "#1C1A1B", soft = "#5E5658", crimson = "#A10F26";

// Photograph: cover-fit, lifted and muted so the dark corners do not read as grey on paper.
const photo = await sharp("assets/img/hero-hall.jpg")
  .resize(W, H, { fit: "cover", position: "right" })
  .modulate({ brightness: 1.35 })
  .toBuffer();

const overlay = `
<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="scrim" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0"    stop-color="${paper}" stop-opacity="1"/>
      <stop offset="0.48" stop-color="${paper}" stop-opacity="0.96"/>
      <stop offset="1"    stop-color="${paper}" stop-opacity="0.38"/>
    </linearGradient>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#scrim)"/>

  <text x="80" y="176" font-family="Segoe UI, Arial, sans-serif" font-size="19" font-weight="600"
        letter-spacing="3" fill="${crimson}">RESEARCH &#183; TEACHING &#183; INDUSTRIAL &amp; PRODUCTION ENGINEERING</text>

  <text x="76" y="290" font-family="Georgia, serif" font-size="84" fill="${ink}">Mostofa Habib
    <tspan font-style="italic" fill="${crimson}">Fardin</tspan></text>

  <text x="80" y="356" font-family="Segoe UI, Arial, sans-serif" font-size="32" font-weight="500"
        fill="${ink}">Lecturer &amp; Researcher, BUET</text>
  <text x="80" y="400" font-family="Segoe UI, Arial, sans-serif" font-size="23"
        fill="${soft}">Supply-chain resilience &#183; ML demand forecasting &#183; Quality control</text>

  <line x1="80" y1="512" x2="140" y2="512" stroke="${crimson}" stroke-width="3"/>
  <text x="80" y="556" font-family="Segoe UI, Arial, sans-serif" font-size="21"
        fill="${soft}">Department of Industrial and Production Engineering, BUET, Dhaka</text>
</svg>`;

await sharp({ create: { width: W, height: H, channels: 3, background: paper } })
  .composite([
    { input: await sharp(photo).ensureAlpha(0.5).toBuffer(), blend: "over" },
    { input: Buffer.from(overlay) },
  ])
  .jpeg({ quality: 86, mozjpeg: true })
  .toFile("assets/og-v2.jpg");

const meta = await sharp("assets/og-v2.jpg").metadata();
console.log(`og.jpg written: ${meta.width}x${meta.height}`);
