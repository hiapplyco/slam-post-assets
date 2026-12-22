// node render.js preview <out-prefix> t1,t2,...   |   node render.js video <out.mp4> [workers]
const fs = require('fs'), path = require('path'), { spawn } = require('child_process'), { chromium } = require('playwright');
const [mode, out, arg] = process.argv.slice(2), FPS = 30, W = 1080, H = 1350;
const FONTS = process.env.FONTS || path.join(__dirname, 'fonts');
const font = (n) => 'data:font/woff2;base64,' + fs.readFileSync(path.join(FONTS, n)).toString('base64');
const copy = JSON.parse(fs.readFileSync(path.join(__dirname, 'copy.json'), 'utf8'));
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const html = `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{font-family:Fraunces;src:url(${font('Fraunces-wght-latin.woff2')}) format('woff2');font-weight:600}
@font-face{font-family:Inter;src:url(${font('Inter-wght-latin.woff2')}) format('woff2');font-weight:100 900}
html,body{margin:0;background:#FAF7F2}svg{display:block}.t{font-family:Fraunces;font-weight:600}.p{font-family:Inter;font-weight:500}.b{font-family:Inter;font-weight:750}#capK text,#capD text{paint-order:stroke;stroke-width:7px;stroke-linejoin:round}</style></head><body>
<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><defs>
<linearGradient id="skyD" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#CBE6E6"/><stop offset=".55" stop-color="#EAF4F0"/><stop offset=".8" stop-color="#FBEBD8"/></linearGradient>
<linearGradient id="skyK" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4C7F92"/><stop offset=".45" stop-color="#C79A8E"/><stop offset=".78" stop-color="#F2A878"/></linearGradient>
<linearGradient id="skyNg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0C2029"/><stop offset=".8" stop-color="#1D4757"/></linearGradient>
<radialGradient id="sunGlow"><stop offset="0" stop-color="#F6B98A" stop-opacity=".75"/><stop offset="1" stop-color="#F6B98A" stop-opacity="0"/></radialGradient>
<radialGradient id="bulb"><stop offset="0" stop-color="#FFD08A" stop-opacity=".8"/><stop offset="1" stop-color="#FFD08A" stop-opacity="0"/></radialGradient>
<linearGradient id="beamF" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFB37A" stop-opacity=".5"/><stop offset=".6" stop-color="#FF8A5B" stop-opacity=".05"/></linearGradient>
<filter id="heat" x="-60%" y="-60%" width="220%" height="220%"><feMorphology in="SourceAlpha" operator="dilate" radius="3" result="d"/><feGaussianBlur in="d" stdDeviation="9" result="b"/><feFlood flood-color="#FF5B1F"/><feComposite in2="b" operator="in" result="g"/><feFlood flood-color="#FFC23A"/><feComposite in2="SourceAlpha" operator="in" result="body"/><feMorphology in="SourceAlpha" operator="erode" radius="4" result="e"/><feGaussianBlur in="e" stdDeviation="2.4" result="eb"/><feFlood flood-color="#FFFBE0"/><feComposite in2="eb" operator="in" result="core"/><feMerge><feMergeNode in="g"/><feMergeNode in="g"/><feMergeNode in="body"/><feMergeNode in="core"/></feMerge></filter>
<clipPath id="band"><rect x="14" y="262" width="1066" height="988"/></clipPath><clipPath id="beamC"><path id="beamP"/></clipPath></defs>
<rect width="${W}" height="${H}" fill="#FAF7F2"/><g clip-path="url(#band)"><g id="art"></g></g>
<rect width="14" height="${H}" fill="#156F75"/>
<rect x="84" y="50" width="383" height="41" rx="4" fill="#156F75"/><text x="100" y="79" class="b" font-size="24" letter-spacing="2.88" fill="#fff" textLength="350">${esc(copy.chip)}</text>
<text x="84" y="142" class="b" font-size="27" letter-spacing="3.1" fill="#156F75">${esc(copy.kicker.toUpperCase())}</text>
<text id="hl" x="82" y="212" class="t" font-size="54" fill="#1E3A45">${esc(copy.headline)}</text>
<text x="84" y="1306" class="p" font-size="24" fill="#435B66" style="font-weight:450">${esc(copy.source)}</text><text x="996" y="1306" class="b" font-size="21" letter-spacing="1.6" text-anchor="end" fill="#435B66">${esc(copy.date)}</text>
</svg><script>${fs.readFileSync(path.join(__dirname, 'scene.js'), 'utf8')}</script></body></html>`;
async function open(b) { const p = await b.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 }); p.on('pageerror', (e) => console.error('PAGE', e.message)); await p.setContent(html, { waitUntil: 'load' }); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(250); return p; }
(async () => {
  const b = await chromium.launch();
  if (mode === 'preview') { const p = await open(b); console.log('headline right edge', await p.evaluate(() => { const r = document.getElementById('hl').getBBox(); return r.x + r.width; }));
    for (const t of arg.split(',').map(Number)) { await p.evaluate((x) => window.frame(x), t); await p.screenshot({ path: `${out}_${t}.png` }); } await b.close(); return; }
  const N = +(arg || 4), t0 = Date.now(), dir = fs.mkdtempSync('/tmp/frames-'); let total;
  await Promise.all(Array.from({ length: N }, async (_, w) => { const p = await open(b); total = Math.round((await p.evaluate(() => window.LOOP)) * FPS);
    for (let i = w; i < total; i += N) { await p.evaluate((t) => window.frame(t), i / FPS); await p.screenshot({ path: `${dir}/${String(i).padStart(4, '0')}.png` }); } }));
  await b.close();
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', `${dir}/%04d.png`, '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '17', '-preset', 'slow', '-movflags', '+faststart', out], { stdio: 'inherit' });
  await new Promise((r, j) => ff.on('close', (c) => (c ? j(new Error('ffmpeg ' + c)) : r()))); fs.rmSync(dir, { recursive: true });
  console.log(JSON.stringify({ frames: total, render_s: (Date.now() - t0) / 1000 }));
})().catch((e) => { console.error(e); process.exit(1); });
