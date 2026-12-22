// node render.js <card.png> <out.mp4> <poster.png> [posterT] [previewOnly]
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');
const { chromium } = require('playwright');

const [card, outMp4, poster, posterT = '2.0', previewOnly = ''] = process.argv.slice(2);
const FPS = 30;
const W = 1080, H = 1350;
const CARD = { x: 151.2, y: 128, w: 777.6, h: 972 };

const cardUri = 'data:image/png;base64,' + fs.readFileSync(card).toString('base64');
const scene = fs.readFileSync(path.join(__dirname, 'scene.js'), 'utf8');
const html = `<!doctype html><html><head><meta charset="utf-8"><style>html,body{margin:0;padding:0;background:#C2E1E0}svg{display:block}</style></head><body>
<svg id="s" xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
 <defs>
  <filter id="cardShadow" x="-8%" y="-6%" width="116%" height="116%"><feDropShadow dx="0" dy="12" stdDeviation="16" flood-color="#132B35" flood-opacity="0.20"/></filter>
  <radialGradient id="glowT"><stop offset="0" stop-color="#D97757" stop-opacity="0.65"/><stop offset="1" stop-color="#D97757" stop-opacity="0"/></radialGradient>
 </defs>
 <rect width="${W}" height="${H}" fill="#C2E1E0"/>
 <rect x="30" y="28" width="1020" height="1294" rx="64" fill="#E9F5F5" stroke="#5EAAA8" stroke-width="4"/>
 <image href="${cardUri}" x="${CARD.x}" y="${CARD.y}" width="${CARD.w}" height="${CARD.h}" filter="url(#cardShadow)"/>
 <g id="cast"></g>
</svg>
<script>${scene}</script></body></html>`;

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
  await page.setContent(html, { waitUntil: 'load' });
  await page.waitForTimeout(300);
  const LOOP = await page.evaluate(() => window.LOOP);

  await page.evaluate((t) => window.frame(t), parseFloat(posterT));
  await page.screenshot({ path: poster, clip: { x: 0, y: 0, width: W, height: H } });
  if (previewOnly) {
    const ts = previewOnly.split(',').map(Number);
    for (const t of ts) {
      await page.evaluate((x) => window.frame(x), t);
      await page.screenshot({ path: poster.replace(/\.png$/, `_t${t}.png`), clip: { x: 0, y: 0, width: W, height: H } });
    }
    await browser.close();
    return;
  }

  const n = Math.round(LOOP * FPS);
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'png', '-i', '-',
    '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', '-preset', 'medium', '-movflags', '+faststart', outMp4], { stdio: ['pipe', 'inherit', 'inherit'] });
  const t0 = Date.now();
  for (let i = 0; i < n; i++) {
    await page.evaluate((t) => window.frame(t), i / FPS);
    const buf = await page.screenshot({ type: 'png', clip: { x: 0, y: 0, width: W, height: H } });
    if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once('drain', r));
  }
  ff.stdin.end();
  await new Promise((r, j) => ff.on('close', (c) => (c === 0 ? r() : j(new Error('ffmpeg exit ' + c)))));
  await browser.close();
  console.log(JSON.stringify({ frames: n, seconds: LOOP, render_s: (Date.now() - t0) / 1000, out: outMp4 }));
})().catch((e) => { console.error(e); process.exit(1); });
