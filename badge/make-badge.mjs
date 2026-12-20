import { writeFileSync, readFileSync } from "node:fs";
import { chromium } from "../fb-automation/node_modules/playwright/index.mjs";

const NAME = process.env.NAME || "Your Name";
const BLUE = "#0866FF";

function sealPath(cx, cy, rIn, rOut, lobes = 12) {
  const pts = [];
  const step = (Math.PI * 2) / lobes;
  for (let i = 0; i <= lobes; i++) {
    const a = i * step - Math.PI / 2;
    pts.push([cx + Math.cos(a) * rIn, cy + Math.sin(a) * rIn]);
  }
  let d = `M ${pts[0][0].toFixed(2)} ${pts[0][1].toFixed(2)}`;
  for (let i = 0; i < lobes; i++) {
    const a0 = i * step - Math.PI / 2;
    const c1 = [cx + Math.cos(a0 + step * 0.34) * rOut, cy + Math.sin(a0 + step * 0.34) * rOut];
    const c2 = [cx + Math.cos(a0 + step * 0.66) * rOut, cy + Math.sin(a0 + step * 0.66) * rOut];
    const p = pts[i + 1];
    d += ` C ${c1[0].toFixed(2)} ${c1[1].toFixed(2)}, ${c2[0].toFixed(2)} ${c2[1].toFixed(2)}, ${p[0].toFixed(2)} ${p[1].toFixed(2)}`;
  }
  return d + " Z";
}

const seal = sealPath(50, 50, 43, 54);
const check = "M 31.5 51.5 L 44.5 64.5 L 70 37";

const badgeSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="1024" height="1024">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#1C8CFF"/>
      <stop offset="1" stop-color="${BLUE}"/>
    </linearGradient>
    <filter id="s" x="-10%" y="-10%" width="120%" height="120%">
      <feDropShadow dx="0" dy="1.6" stdDeviation="1.6" flood-color="#000" flood-opacity="0.22"/>
    </filter>
  </defs>
  <path d="${seal}" fill="url(#g)" filter="url(#s)"/>
  <path d="${check}" fill="none" stroke="#fff" stroke-width="8.5" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`;

const lockupSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 320" width="1200" height="320">
  <g transform="translate(300, 60) scale(2.0)">
    <path d="${seal}" fill="url(#g2)" filter="url(#s2)"/>
    <path d="${check}" fill="none" stroke="#fff" stroke-width="8.5" stroke-linecap="round" stroke-linejoin="round"/>
  </g>
  <defs>
    <linearGradient id="g2" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#1C8CFF"/>
      <stop offset="1" stop-color="${BLUE}"/>
    </linearGradient>
    <filter id="s2" x="-10%" y="-10%" width="120%" height="120%">
      <feDropShadow dx="0" dy="1.6" stdDeviation="1.6" flood-color="#000" flood-opacity="0.22"/>
    </filter>
  </defs>
  <text x="525" y="185" font-family="-apple-system, 'SF Pro Display', 'Helvetica Neue', Arial, sans-serif" font-size="92" font-weight="700" fill="#050505" letter-spacing="-1.5">${NAME}</text>
</svg>`;

writeFileSync("badge.svg", badgeSvg);
writeFileSync("lockup.svg", lockupSvg);

const browser = await chromium.launch();
const page = await browser.newPage({ deviceScaleFactor: 1 });

const render = async (file, w, h, out, transparent = true) => {
  await page.setViewportSize({ width: w, height: h });
  await page.setContent(`<html><body style="margin:0;${transparent ? "background:transparent;" : "background:#fff;"}">${readFileSync(file, "utf8")}</body></html>`);
  await page.screenshot({ path: out, omitBackground: true, clip: { x: 0, y: 0, width: w, height: h } });
};

await render("badge.svg", 1024, 1024, "badge.png");
await render("lockup.svg", 1200, 320, "lockup.png");
await render("lockup.svg", 1200, 320, "lockup-white.png", false);

await browser.close();
console.log("wrote badge.svg badge.png lockup.svg lockup.png lockup-white.png");
