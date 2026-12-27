// Draws the app icons (web/icons/*.png) from one SVG: the brand orb rising over a calm, dark sea.
// Full-bleed and opaque (iPhone fills see-through corners with black; Android masks may crop to a circle,
// so the orb stays inside the middle 80%).  node tools/make_icons.mjs
import { chromium } from 'playwright';
import path from 'path';
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <defs>
    <radialGradient id="sky" cx=".5" cy=".38" r=".75"><stop offset="0" stop-color="#1a1424"/><stop offset=".55" stop-color="#0c0d14"/><stop offset="1" stop-color="#06070b"/></radialGradient>
    <radialGradient id="violet" cx=".18" cy=".12" r=".55"><stop offset="0" stop-color="#6b5cff" stop-opacity=".34"/><stop offset="1" stop-color="#6b5cff" stop-opacity="0"/></radialGradient>
    <radialGradient id="teal" cx=".9" cy=".95" r=".6"><stop offset="0" stop-color="#22c3ae" stop-opacity=".24"/><stop offset="1" stop-color="#22c3ae" stop-opacity="0"/></radialGradient>
    <radialGradient id="glow" cx=".5" cy=".44" r=".36"><stop offset="0" stop-color="#e5383b" stop-opacity=".42"/><stop offset="1" stop-color="#e5383b" stop-opacity="0"/></radialGradient>
    <radialGradient id="orb" cx=".33" cy=".3" r=".78"><stop offset="0" stop-color="#fff"/><stop offset=".08" stop-color="#fff"/><stop offset=".22" stop-color="#f6c4c4"/><stop offset=".54" stop-color="#e5383b"/><stop offset=".94" stop-color="#7d0915"/></radialGradient>
    <linearGradient id="sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0d0e16"/><stop offset="1" stop-color="#05060a"/></linearGradient>
    <linearGradient id="shine" gradientUnits="userSpaceOnUse" x1="120" y1="0" x2="392" y2="0"><stop offset="0" stop-color="#f08a8c" stop-opacity="0"/><stop offset=".5" stop-color="#f08a8c" stop-opacity=".75"/><stop offset="1" stop-color="#f08a8c" stop-opacity="0"/></linearGradient>
    <linearGradient id="haze" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e5383b" stop-opacity=".18"/><stop offset="1" stop-color="#e5383b" stop-opacity="0"/></linearGradient>
  </defs>
  <rect width="512" height="512" fill="url(#sky)"/>
  <rect width="512" height="512" fill="url(#violet)"/>
  <rect width="512" height="512" fill="url(#teal)"/>
  <rect width="512" height="512" fill="url(#glow)"/>
  <circle cx="256" cy="262" r="124" fill="url(#orb)"/>
  <rect y="318" width="512" height="194" fill="url(#sea)"/>
  <rect y="318" width="512" height="70" fill="url(#haze)"/>
  <path d="M0 318 H512" stroke="#f6c4c4" stroke-opacity=".22" stroke-width="1.5"/>
  <g fill="none" stroke-linecap="round" stroke="url(#shine)">
    <path d="M150 340 H362" stroke-width="6"/>
    <path d="M182 364 H330" stroke-width="5" opacity=".75"/>
    <path d="M210 386 H302" stroke-width="4" opacity=".55"/>
    <path d="M232 406 H280" stroke-width="3" opacity=".4"/>
  </g>
</svg>`;
const sizes = [['icon-512.png', 512], ['icon-192.png', 192], ['apple-touch-icon.png', 180]];
const b = await chromium.launch();
for (const [name, s] of sizes) {
  const p = await b.newPage({ viewport: { width: s, height: s } });
  await p.setContent(`<html><body style="margin:0;background:#000">${svg.replace('<svg ', `<svg width="${s}" height="${s}" `)}</body></html>`);
  await p.screenshot({ path: path.resolve('web/icons', name), omitBackground: false });
  await p.close();
}
await b.close();
console.log('icons written to web/icons');
