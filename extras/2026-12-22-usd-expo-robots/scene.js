// University of San Diego engineering expo: one landscape, three student projects acting themselves out.
// Pure code-drawn SVG. window.frame(t) poses everything for second t; the loop is LOOP seconds and seamless.
(function () {
  const LOOP = 19;
  const INK = '#132B35', SLATE = '#1E3A45', MUTED = '#435B66', TEAL = '#156F75', SEA = '#5EAAA8', MIST = '#E9F5F5',
    SWELL = '#C2E1E0', SAND = '#FAF7F2', TERRA = '#D97757', RUST = '#A64728', WARM = '#FFD9A0';
  const AT = 262, AB = 1250; // the artwork band
  const $ = (id) => document.getElementById(id);
  const set = (id, a) => { const e = $(id); for (const k in a) e.setAttribute(k, a[k]); };
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const ss = (t, a, b) => { const u = clamp((t - a) / (b - a)); return u * u * (3 - 2 * u); };
  const mj = (u) => u * u * u * (10 - 15 * u + 6 * u * u);
  const lerp = (a, b, u) => a + (b - a) * u;
  const hexs = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const mix = (a, b, u) => { const A = hexs(a), B = hexs(b); return `rgb(${A.map((v, i) => Math.round(lerp(v, B[i], u))).join(',')})`; };
  const osc = (n, t, ph = 0) => Math.sin((2 * Math.PI * n * t) / LOOP + ph); // n whole cycles per loop
  const rnd = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
  const f = (v) => (+v).toFixed(2);

  // ---------- terrain ----------
  const hillPts = [[372, 736], [430, 704], [500, 668], [575, 640], [660, 632], [740, 618], [830, 594], [905, 566], [965, 556], [1030, 578], [1090, 600]];
  function smoothPath(p) {
    let d = `M ${p[0][0]} ${p[0][1]}`;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      d += ` C ${f(b[0] + (c[0] - a[0]) / 6)} ${f(b[1] + (c[1] - a[1]) / 6)} ${f(c[0] - (e[0] - b[0]) / 6)} ${f(c[1] - (e[1] - b[1]) / 6)} ${c[0]} ${c[1]}`;
    }
    return d;
  }
  const ridge = (x) => { for (let i = 0; i < hillPts.length - 1; i++) { const a = hillPts[i], b = hillPts[i + 1]; if (x <= b[0]) return lerp(a[1], b[1], clamp((x - a[0]) / (b[0] - a[0]))); } return 600; };
  const trailY = (x) => ridge(x) + 26 + 8 * Math.sin(x / 60); // where feet stand, just below the ridge line
  const HILL = smoothPath(hillPts) + ` L 1090 ${790} L 420 ${790} Q 380 770 372 736 Z`;

  // ---------- the taped course ----------
  const C = [];
  const add = (x, y) => C.push([x, y]);
  for (let x = 462; x <= 925; x += 6) add(x, 1192);
  for (let a = 90; a >= -90; a -= 2) add(925 + 102 * Math.cos(a * Math.PI / 180), 1021 + 171 * Math.sin(a * Math.PI / 180));
  for (let x = 920; x >= 165; x -= 6) add(x, 850);
  for (let a = 90; a <= 270; a += 4) add(165 + 82 * Math.cos(a * Math.PI / 180), 784 + 66 * Math.sin(a * Math.PI / 180));
  for (let x = 170; x <= 660; x += 6) add(x, 718 - 16 * ss(x, 380, 660));
  const S = [0];
  for (let i = 1; i < C.length; i++) S.push(S[i - 1] + Math.hypot(C[i][0] - C[i - 1][0], C[i][1] - C[i - 1][1]));
  const TOTAL = S[S.length - 1];
  const depth = (y) => clamp((y - 700) / 492);
  const hw = (y) => lerp(17, 45, depth(y));
  function at(s) {
    s = clamp(s, 0, TOTAL); let i = 1; while (i < S.length - 1 && S[i] < s) i++;
    const u = (s - S[i - 1]) / (S[i] - S[i - 1] || 1);
    return { x: lerp(C[i - 1][0], C[i][0], u), y: lerp(C[i - 1][1], C[i][1], u), dx: C[i][0] - C[i - 1][0], dy: C[i][1] - C[i - 1][1] };
  }
  const EL = [], ER = [];
  for (let i = 0; i < C.length; i++) {
    const a = C[Math.max(0, i - 1)], b = C[Math.min(C.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l, w = hw(C[i][1]);
    EL.push([C[i][0] - nx * w * 0.9, C[i][1] - ny * w * 0.72]); ER.push([C[i][0] + nx * w * 0.9, C[i][1] + ny * w * 0.72]);
  }
  const ROAD = 'M ' + EL.map((p) => p.map(f).join(' ')).join(' L ') + ' L ' + ER.slice().reverse().map((p) => p.map(f).join(' ')).join(' L ') + ' Z';
  // tape: short strips along each edge, thinner with distance
  function tape(E) {
    let out = '', s = 0, on = null, k = 0;
    const strips = [];
    for (let i = 1; i < E.length; i++) {
      const d = depth(C[i][1]), len = lerp(15, 30, d), gap = lerp(9, 17, d);
      if (!on) on = [E[i - 1]], k = 0;
      on.push(E[i]); k += S[i] - S[i - 1];
      if (k >= len) { strips.push([on, lerp(3, 7, d)]); on = null; let g = 0; while (i < E.length - 1 && g < gap) { i++; g += S[i] - S[i - 1]; } }
    }
    for (const [p, w] of strips) out += `<path d="M ${p.map((q) => q.map(f).join(' ')).join(' L ')}" stroke-width="${f(w)}"/>`;
    return out;
  }
  const seg = (E, s0, s1) => { const p = []; for (let i = 0; i < E.length; i++) if (S[i] >= s0 && S[i] <= s1) p.push(E[i].map(f).join(' ')); return p.length > 1 ? 'M ' + p.join(' L ') : 'M 0 0'; };

  // ---------- pieces ----------
  const sage = (x, y, s, c, c2) => `<g transform="translate(${x},${y}) scale(${s})"><ellipse cx="0" cy="-9" rx="20" ry="12" fill="${c}"/><ellipse cx="-13" cy="-6" rx="12" ry="9" fill="${c2}"/><ellipse cx="14" cy="-5" rx="11" ry="8" fill="${c2}"/><ellipse cx="3" cy="-14" rx="10" ry="7" fill="${c2}"/></g>`;
  const agave = (x, y, s, c, c2) => `<g transform="translate(${x},${y}) scale(${s})">` + [-68, -46, -24, 0, 24, 46, 68].map((a, i) => `<path d="M -5 0 Q -6 -22 0 -40 Q 6 -22 5 0 Z" fill="${i % 2 ? c : c2}" transform="rotate(${a})"/>`).join('') + '</g>';
  const pine = (c, c2, tr) => `<path d="M 1012 604 Q 1000 560 1020 520 Q 1030 500 1022 476" stroke="${tr}" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M 1017 535 Q 1040 520 1052 500" stroke="${tr}" stroke-width="6" fill="none" stroke-linecap="round"/>
    <ellipse cx="1016" cy="470" rx="38" ry="15" fill="${c}"/><ellipse cx="994" cy="484" rx="24" ry="10" fill="${c2}"/><ellipse cx="1036" cy="460" rx="24" ry="11" fill="${c2}"/><ellipse cx="1056" cy="497" rx="24" ry="10" fill="${c}"/>`;
  const boulder = (a, b, c) => `<path d="M 912 640 Q 902 590 926 556 Q 950 520 985 532 Q 1018 540 1026 584 Q 1034 620 1026 644 Z" fill="${a}"/><path d="M 926 556 Q 950 520 985 532 Q 972 560 940 572 Q 922 580 910 612 Q 908 580 926 556 Z" fill="${b}"/><path d="M 985 580 Q 996 600 990 632" stroke="${c}" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M 1006 646 Q 1004 618 1028 612 Q 1056 610 1060 648 Z" fill="${b}"/>`;
  const land = (p) => `
    <path d="M 0 664 Q 200 648 420 690 T 1090 730 L 1090 1260 L 0 1260 Z" fill="${p.ground}"/>
    <path d="M 0 905 Q 300 876 620 930 T 1090 900 L 1090 1260 L 0 1260 Z" fill="${p.ground2}"/>
    <path d="${HILL}" fill="${p.hill}"/>
    <path d="M 640 705 Q 740 660 850 640 Q 960 640 1090 690 L 1090 830 L 520 830 Q 560 740 640 705 Z" fill="${p.hill2}"/>
    <path d="M 340 728 Q 560 744 760 748 T 1090 742 L 1090 830 L 340 830 Z" fill="${p.ground}"/>
    <path d="M ${Array.from({ length: 24 }, (_, i) => 520 + i * 18).map((x) => `${x} ${f(trailY(x) + 2)}`).join(' L ')}" stroke="${p.trail}" stroke-width="9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    ${sage(480, 700, 0.8, p.sage, p.sage2)}${sage(690, 742, 1.15, p.sage, p.sage2)}${sage(868, 712, 1.1, p.sage, p.sage2)}${sage(668, 662, 0.75, p.sage, p.sage2)}${sage(1040, 720, 1.2, p.sage, p.sage2)}
    ${agave(790, 742, 0.85, p.ag, p.ag2)}`;
  const DAY = { ground: '#F1E6D2', ground2: '#F6EEDF', hill: '#A9CFC6', hill2: '#BFDCD2', trail: '#EADBBF', sage: '#7FB0A2', sage2: '#97C1B2', ag: '#4E9490', ag2: '#6BAAA3' };
  const NIGHT = { ground: '#1A3A47', ground2: '#1F4250', hill: '#143440', hill2: '#183B48', trail: '#2C5260', sage: '#0F2D38', sage2: '#17404C', ag: '#0E2A35', ag2: '#184350' };
  const HOT = { ground: '#3A1457', ground2: '#3A1457', hill: '#4B1766', hill2: '#5A1B70', trail: '#7A2679', sage: '#33104F', sage2: '#431560', ag: '#2D0D48', ag2: '#3D1259' };

  const campus = (w, r, d, m, win) => `<path d="M 0 690 L 0 588 Q 60 566 150 566 L 300 566 Q 344 572 372 620 Q 392 660 430 700 Z" fill="${m}"/>
    <rect x="56" y="520" width="120" height="48" fill="${w}"/><polygon points="48,522 184,522 170,504 62,504" fill="${r}"/>
    <rect x="176" y="508" width="74" height="60" fill="${w}"/><polygon points="170,510 256,510 244,490 182,490" fill="${r}"/>
    <rect x="112" y="430" width="30" height="92" fill="${w}"/><rect x="108" y="452" width="38" height="5" fill="${r}"/><path d="M 112 430 Q 113 409 127 406 Q 141 409 142 430 Z" fill="${d}"/><line x1="127" y1="406" x2="127" y2="390" stroke="${d}" stroke-width="3"/>
    <path d="M 186 490 Q 188 454 213 452 Q 238 454 240 490 Z" fill="${d}"/><rect x="209" y="440" width="8" height="14" fill="${w}"/>
    ${[68, 88, 150].map((x) => `<path d="M ${x} 556 v -16 q 6 -8 12 0 v 16 Z" fill="${win}"/>`).join('')}${[188, 208, 228].map((x) => `<path d="M ${x} 556 v -20 q 6 -9 12 0 v 20 Z" fill="${win}"/>`).join('')}<path d="M 122 446 v -8 q 5 -7 10 0 v 8 Z" fill="${win}"/>
    ${[[34, 568, 0.9], [262, 566, 0.85]].map(([x, y, s]) => `<g transform="translate(${x},${y}) scale(${s})"><path d="M 0 0 Q 4 -26 0 -52" stroke="${d}" stroke-width="4" fill="none"/>${[-160, -125, -90, -55, -20].map((a) => `<path d="M 0 -52 q 14 -8 24 6" stroke="${d}" stroke-width="4" fill="none" stroke-linecap="round" transform="rotate(${a + 60} 0 -52)"/>`).join('')}</g>`).join('')}`;

  const CUP = `<path d="M 11 -8 q 11 0 9 9 q -2 6 -11 5" stroke="${INK}" stroke-width="3" fill="none"/><path d="M -13 -12 L 13 -12 L 10 9 Q 9 12 5 12 L -5 12 Q -9 12 -10 9 Z" fill="#fff" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/><path id="ID-fill" d="M -11 -9 L 11 -9 L 10.6 -5 L -10.6 -5 Z" fill="#6B3E26"/><rect x="-7" y="0" width="14" height="4" rx="2" fill="${TERRA}"/>`;
  const steam = (id) => `<g id="${id}" fill="none" stroke-linecap="round" stroke-width="3.4"><path id="${id}1"/><path id="${id}2"/></g>`;

  const awn = Array.from({ length: 10 }, (_, i) => { const x = 40 + i * 40; return `<path d="M ${x} 912 h 40 v 34 a 20 15 0 0 1 -40 0 Z" fill="${i % 2 ? SAND : TERRA}" stroke="${INK}" stroke-width="2.5"/>`; }).join('');
  const bulbs = Array.from({ length: 9 }, (_, i) => [62 + i * 45, 976 + 9 * Math.sin(Math.PI * ((i % 4) / 4))]);
  const CAFE = `
    <rect x="50" y="930" width="8" height="300" fill="${SLATE}"/><rect x="422" y="930" width="8" height="300" fill="${SLATE}"/>
    <path d="M 58 962 ${bulbs.map((b) => `L ${b[0]} ${f(b[1] - 7)}`).join(' ')} L 424 962" stroke="${MUTED}" stroke-width="2" fill="none"/>
    ${bulbs.map((b) => `<circle cx="${b[0]}" cy="${f(b[1])}" r="5" fill="${WARM}" stroke="${INK}" stroke-width="1.6"/>`).join('')}
    ${awn}<rect x="34" y="902" width="412" height="14" rx="6" fill="${INK}"/>
    <g><rect x="74" y="1010" width="92" height="96" rx="9" fill="${SLATE}" stroke="${INK}" stroke-width="3"/><rect x="66" y="996" width="142" height="40" rx="10" fill="${TEAL}" stroke="${INK}" stroke-width="3"/>
      <circle cx="92" cy="1016" r="9" fill="${MIST}" stroke="${INK}" stroke-width="2.5"/><line id="gauge" x1="92" y1="1016" x2="92" y2="1009" stroke="${RUST}" stroke-width="2.6" stroke-linecap="round"/>
      <circle id="mled" cx="118" cy="1016" r="5" fill="${TERRA}" stroke="${INK}" stroke-width="2"/>
      <rect x="138" y="1010" width="40" height="6" rx="3" fill="${SEA}"/><rect x="138" y="1021" width="28" height="5" rx="2.5" fill="${SEA}" opacity=".6"/>
      <rect x="168" y="1034" width="34" height="12" rx="4" fill="${MUTED}" stroke="${INK}" stroke-width="2.5"/><rect x="180" y="1045" width="10" height="8" rx="3" fill="${INK}"/>
      <g id="switch" transform="translate(208,1014)"><rect x="-2" y="-4" width="8" height="8" rx="2" fill="${INK}"/><line id="lever" x1="4" y1="0" x2="18" y2="-9" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><circle id="leverk" cx="18" cy="-9" r="5.5" fill="${TERRA}" stroke="${INK}" stroke-width="2.2"/></g>
      <rect x="150" y="1096" width="72" height="10" rx="4" fill="${MUTED}" stroke="${INK}" stroke-width="2.5"/></g>
    <rect id="pour" x="182.6" y="1053" width="4.8" height="0" rx="2.4" fill="#6B3E26"/>
    <rect x="240" y="1099" width="50" height="7" rx="3" fill="${SEA}" stroke="${INK}" stroke-width="2.2"/>
    <g id="tablet" transform="translate(398,1106)"><path d="M -10 0 L 10 0 L 6 -12 L -6 -12 Z" fill="${INK}"/><rect x="-27" y="-60" width="54" height="50" rx="7" fill="${INK}"/><rect x="-22.5" y="-55.5" width="45" height="41" rx="4" fill="${MIST}"/>
      <rect id="b1" x="-19" y="-51" width="17.5" height="32" rx="4" fill="#fff" stroke="${SEA}" stroke-width="1.6"/><rect id="b2" x="1.5" y="-51" width="17.5" height="32" rx="4" fill="#fff" stroke="${SEA}" stroke-width="1.6"/>
      <text x="-10.2" y="-30" class="b" font-size="15" text-anchor="middle" fill="${INK}">1</text><text id="b2t" x="10.2" y="-30" class="b" font-size="15" text-anchor="middle" fill="${INK}">2</text>
      <circle id="rip" cx="10.2" cy="-35" r="4" fill="none" stroke="${TERRA}" stroke-width="3" opacity="0"/></g>
    <rect x="40" y="1106" width="400" height="134" fill="${TEAL}" stroke="${INK}" stroke-width="3"/><rect x="28" y="1104" width="424" height="15" rx="5" fill="#C98F5F" stroke="${INK}" stroke-width="3"/>`;

  const ARM = `<g id="armg"><rect x="290" y="1090" width="58" height="15" rx="5" fill="${SLATE}" stroke="${INK}" stroke-width="3"/><rect x="302" y="1062" width="34" height="32" rx="7" fill="${MIST}" stroke="${INK}" stroke-width="3"/>
    <line id="l1o" stroke="${INK}" stroke-width="29" stroke-linecap="round"/><line id="l1i" stroke="${MIST}" stroke-width="23" stroke-linecap="round"/>
    <line id="l2o" stroke="${INK}" stroke-width="24" stroke-linecap="round"/><line id="l2i" stroke="${MIST}" stroke-width="18" stroke-linecap="round"/>
    <g id="j0"><circle r="16" fill="${TEAL}" stroke="${INK}" stroke-width="3"/><circle r="5" fill="${MIST}"/></g><g id="j1"><circle r="14.5" fill="${TEAL}" stroke="${INK}" stroke-width="3"/><circle r="4.5" fill="${MIST}"/></g>
    <g id="grip"><rect x="-8" y="-9" width="18" height="18" rx="5" fill="${TEAL}" stroke="${INK}" stroke-width="3"/><circle cx="1" cy="0" r="3" fill="${TERRA}"/><g id="fa"><path d="M 9 -4 L 17 -15 L 34 -15" stroke="${INK}" stroke-width="6.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g><g id="fb"><path d="M 9 4 L 17 15 L 34 15" stroke="${INK}" stroke-width="6.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g></g></g>`;

  // kart: facing +x, wheels on y = 0, nobody in the seat
  const wheel = (id, x) => `<g id="${id}" transform="translate(${x},-14)"><circle r="15.5" fill="${INK}"/><circle r="8" fill="${MIST}"/><path d="M -8 0 H 8 M 0 -8 V 8" stroke="${INK}" stroke-width="2.6"/></g>`;
  const KART = `<ellipse cx="0" cy="1" rx="66" ry="7" fill="${INK}" opacity=".16"/>
    <line x1="-46" y1="-24" x2="-40" y2="-78" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><line x1="-24" y1="-26" x2="-38" y2="-74" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
    <path d="M -58 -14 L -58 -26 Q -56 -33 -44 -33 L 6 -30 L 30 -31 Q 58 -28 66 -13 L 66 -10 L -58 -10 Z" fill="${TERRA}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M -30 -31 L -36 -58 Q -36 -63 -30 -62 L -25 -36 L -2 -34 Q 2 -31 -2 -29 Z" fill="${SLATE}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
    <line x1="28" y1="-30" x2="17" y2="-46" stroke="${INK}" stroke-width="4" stroke-linecap="round"/><line id="kwheel" x1="11" y1="-41" x2="23" y2="-52" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
    <rect x="-6" y="-26" width="28" height="10" rx="4" fill="${SAND}"/><circle cx="60" cy="-18" r="4.5" fill="${WARM}" stroke="${INK}" stroke-width="2"/>
    ${wheel('kw1', -38)}${wheel('kw2', 40)}
    <g><rect x="-52" y="-92" width="31" height="19" rx="5" fill="${TEAL}" stroke="${INK}" stroke-width="3"/><circle cx="-22" cy="-82.5" r="7.5" fill="${INK}"/><circle cx="-21" cy="-83.5" r="3.4" fill="${SEA}"/><circle id="kled" cx="-45" cy="-82.5" r="3" fill="${TERRA}"/></g>`;

  // drone: a fixed wing, as the students designed it (not a quadcopter)
  const DRONE = `<path d="M 6 -5 L -8 -5 L -30 -26 L -20 -26 Z" fill="${SEA}" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
    <path d="M -42 -3 L -62 -24 L -52 -25 L -30 -5 Z" fill="${TEAL}" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
    <ellipse id="prop" cx="-62" cy="0" rx="3" ry="19" fill="${MUTED}" opacity=".5"/>
    <path d="M -60 0 Q -56 -8 -30 -9 L 18 -11 Q 44 -10 56 1 Q 44 9 18 9 L -30 7 Q -54 6 -60 0 Z" fill="${MIST}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M 26 -9 Q 40 -8 48 -2 L 28 -1 Z" fill="${SLATE}"/><rect x="-26" y="-3" width="34" height="4.5" rx="2" fill="${TERRA}"/>
    <path d="M 16 3 L -4 3 L -40 40 L -24 40 Z" fill="${TEAL}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
    <circle cx="28" cy="13" r="8.5" fill="${INK}"/><circle cx="30" cy="15" r="4" fill="${TERRA}"/><circle id="dled" cx="-32" cy="39" r="3.6" fill="${TERRA}"/>`;

  // hiker: feet at y = 0, facing +x
  const HIKER = `<g id="hlB"><path d="M 0 -34 L -1 -17 L 0 -3" stroke="#2F4C57" stroke-width="10" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M -4 -1 h 12" stroke="${INK}" stroke-width="7" stroke-linecap="round"/></g>
    <g id="hlF"><path d="M 0 -34 L 1 -17 L 0 -3" stroke="${MUTED}" stroke-width="10" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M -4 -1 h 12" stroke="${INK}" stroke-width="7" stroke-linecap="round"/></g>
    <rect x="-23" y="-68" width="18" height="33" rx="7" fill="${TEAL}" stroke="${INK}" stroke-width="2.6"/><rect x="-22" y="-75" width="16" height="9" rx="4.5" fill="${SAND}" stroke="${INK}" stroke-width="2.2"/>
    <g id="haB"><path d="M 2 -62 L 9 -46 L 14 -36" stroke="${RUST}" stroke-width="7.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/><circle cx="14.5" cy="-34" r="4" fill="#C98B5F"/></g>
    <rect x="-10" y="-69" width="20" height="37" rx="9" fill="${TERRA}" stroke="${INK}" stroke-width="2.6"/>
    <g id="hh"><circle cx="2" cy="-80" r="11" fill="#C98B5F" stroke="${INK}" stroke-width="2.4"/><ellipse cx="2" cy="-86" rx="19" ry="4.6" fill="${SAND}" stroke="${INK}" stroke-width="2.4"/><path d="M -8 -87 Q -7 -99 2 -99 Q 11 -99 12 -87 Z" fill="${SAND}" stroke="${INK}" stroke-width="2.4"/><circle cx="7" cy="-79" r="1.7" fill="${INK}"/><path id="hm" d="M 4 -74 q 3 2 6 0" stroke="${INK}" stroke-width="1.8" fill="none" stroke-linecap="round"/></g>
    <g id="haF"><path d="M 0 -62 L 5 -47 L 13 -38" stroke="${RUST}" stroke-width="7.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/><circle cx="14" cy="-37" r="4.2" fill="#C98B5F"/></g>`;
  const COYOTE = `<g id="ctail"><path d="M -24 -24 Q -44 -26 -48 -6 Q -36 -10 -24 -16 Z" fill="#8F6A45" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/></g>
    ${[[-18, 0], [-10, 0], [12, 0], [19, 0]].map(([x]) => `<line x1="${x}" y1="-14" x2="${x}" y2="-1" stroke="${INK}" stroke-width="7" stroke-linecap="round"/><line x1="${x}" y1="-14" x2="${x}" y2="-2" stroke="#B98A5A" stroke-width="3.6" stroke-linecap="round"/>`).join('')}
    <path d="M -28 -24 Q -20 -33 0 -31 Q 18 -32 24 -24 Q 24 -12 12 -12 L -18 -12 Q -30 -13 -28 -24 Z" fill="#B98A5A" stroke="${INK}" stroke-width="2.4"/>
    <g id="chead"><path d="M 16 -26 Q 18 -42 28 -44 L 27 -55 L 34 -47 L 39 -54 L 41 -44 L 55 -36 Q 55 -31 48 -31 L 36 -30 Q 28 -20 18 -20 Z" fill="#B98A5A" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/><circle id="ceye" cx="38" cy="-40" r="1.9" fill="${INK}"/><circle cx="54" cy="-35" r="2" fill="${INK}"/></g>`;

  const stars = Array.from({ length: 64 }, (_, i) => { let x, y; do { x = 20 + rnd() * 1050; y = AT + 8 + rnd() * 235; } while ((x > 590 && x < 910 && y < 398) || Math.hypot(x - 440, y - 344) < 40); const r = 0.9 + rnd() * 1.9; return `<circle class="st" data-n="${5 + Math.floor(rnd() * 14)}" data-p="${f(rnd() * 6.28)}" cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="#fff"/>`; }).join('');

  $('art').innerHTML = `
    <rect x="0" y="${AT}" width="1080" height="420" fill="url(#skyD)"/><rect id="dusk" x="0" y="${AT}" width="1080" height="420" fill="url(#skyK)"/><rect id="skyN" x="0" y="${AT}" width="1080" height="420" fill="url(#skyNg)"/>
    <g id="stars">${stars}</g>
    <circle id="sunG" cx="470" r="92" fill="url(#sunGlow)"/><circle id="sun" cx="470" r="33" fill="#F0A875"/>
    <g id="moon"><circle cx="0" cy="0" r="25" fill="#F6EFD9"/><circle cx="-8" cy="-6" r="5" fill="#E4DAC0"/><circle cx="8" cy="5" r="7" fill="#E4DAC0"/><circle cx="-5" cy="11" r="3" fill="#E4DAC0"/></g>
    <rect x="0" y="584" width="1080" height="130" fill="#8CC5C4"/><rect id="seaN" x="0" y="584" width="1080" height="130" fill="#0F3A4A"/>
    <g id="glint" stroke-linecap="round" stroke-width="4"><path id="g1" d="M 440 598 h 60"/><path id="g2" d="M 452 612 h 40"/><path id="g3" d="M 430 628 h 74"/><path id="g4" d="M 446 645 h 48"/></g>
    <g class="day">${campus('#FBF3E4', TERRA, TEAL, '#CFE3D6', SEA)}</g><g id="campN">${campus('#2B5060', '#4A3B44', '#1C5A66', '#14323E', '#FFD08A')}</g>
    <g class="day">${land(DAY)}</g><g id="landN">${land(NIGHT)}</g>
    <g id="wild"><g id="coyote">${COYOTE}</g><g id="hiker">${HIKER}</g></g>
    <g class="day">${boulder('#D8C3A0', '#E8D7B9', '#B79F7A')}${pine('#4E9490', '#6BAAA3', '#8A6A4C')}</g><g id="pineN">${boulder('#25495A', '#30586A', '#1A3745')}${pine('#0E2E39', '#164450', '#1D2F38')}</g>
    <g id="beamG"><g clip-path="url(#beamC)"><rect x="0" y="${AT}" width="1080" height="560" fill="#2A0D45"/>${land(HOT)}
        <use href="#coyote" filter="url(#heat)"/><use href="#hiker" filter="url(#heat)"/>
        <g opacity=".16" stroke="#fff" stroke-width="1">${Array.from({ length: 60 }, (_, i) => `<path d="M 0 ${440 + i * 6} H 1080"/>`).join('')}</g></g>
      <path id="beamL" fill="url(#beamF)" stroke="#FFB37A" stroke-width="2.5" stroke-opacity=".75" stroke-linejoin="round"/></g>
    <g id="tagA"><g fill="none" stroke="#CFE3E3" stroke-width="3.4" stroke-linecap="round" id="brA"></g><rect x="-47" y="-34" width="94" height="28" rx="6" fill="#27424E"/><text x="0" y="-14" class="b" font-size="17" letter-spacing="1.6" text-anchor="middle" fill="#DCEBEB">ANIMAL</text></g>
    <g id="ping" fill="none" stroke="${TERRA}"><circle id="p1"/><circle id="p2"/></g>
    <g id="tagP"><g fill="none" stroke="#FFB37A" stroke-width="4.6" stroke-linecap="round" id="brP"></g><rect x="-53" y="-38" width="106" height="32" rx="7" fill="${TERRA}"/><text x="0" y="-15.5" class="b" font-size="19" letter-spacing="1.8" text-anchor="middle" fill="#fff">PERSON</text></g>
    <g id="huh"><circle cx="0" cy="0" r="17" fill="${SAND}" stroke="${INK}" stroke-width="2.6"/><path d="M -7 14 L -3 25 L 4 16" fill="${SAND}" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/><rect x="-7" y="11" width="13" height="5" fill="${SAND}"/><text y="7.5" class="b" font-size="21" text-anchor="middle" fill="${RUST}">?</text></g>
    <path class="day" id="roadD" d="${ROAD}" fill="#FFFDF8"/><path id="roadN" d="${ROAD}" fill="#2A5160"/>
    <g fill="none" stroke="${TERRA}" stroke-linecap="butt" stroke-linejoin="round">${tape(EL)}${tape(ER)}</g>
    <g id="startline">${Array.from({ length: 16 }, (_, i) => `<rect x="${636 + (i % 2) * 9}" y="${f(1163 + Math.floor(i / 2) * 7.3)}" width="9" height="7.3" fill="${(i + Math.floor(i / 2)) % 2 ? INK : '#fff'}"/>`).join('')}</g><g id="lit" fill="none" stroke-linecap="round"><path id="lA" stroke="#fff"/><path id="lB" stroke="#fff"/><path id="lC"/><path id="lD"/></g>
    <g class="day">${agave(1040, 1238, 1.25, '#4E9490', '#6BAAA3')}${sage(905, 1010, 1.2, '#8DBBAA', '#A5CDBC')}${agave(478, 926, 0.8, '#4E9490', '#6BAAA3')}</g>
    <g id="plN">${agave(1040, 1238, 1.25, '#123743', '#1D4B57')}${sage(905, 1010, 1.2, '#143C48', '#1D4B57')}${agave(478, 926, 0.8, '#123743', '#1D4B57')}</g>
    <rect id="gold" x="0" y="560" width="1080" height="690" fill="#F0834A" style="mix-blend-mode:soft-light"/><rect id="gold2" x="0" y="${AT}" width="1080" height="988" fill="#E8793F"/><g id="capK"><text x="510" y="972" class="t" font-size="33">The self-driving go-kart</text><text x="510" y="1005" class="p" font-size="24.5">Built to steer itself</text><text x="510" y="1037" class="p" font-size="24.5">by reading tape lines</text></g>
    <path id="cone" /><g id="cafe">${CAFE}</g><g id="glow" opacity="0">${bulbs.map((b) => `<circle cx="${b[0]}" cy="${f(b[1])}" r="26" fill="url(#bulb)"/><circle cx="${b[0]}" cy="${f(b[1])}" r="4.5" fill="#FFF3D6"/>`).join('')}<ellipse cx="240" cy="1050" rx="215" ry="105" fill="url(#bulb)" opacity=".42"/></g>
    <text x="66" y="1158" class="t" font-size="33" fill="#fff">The robot barista</text><text x="66" y="1190" class="p" font-size="24.5" fill="#E3F2F1">A robotic arm makes</text><text x="66" y="1221" class="p" font-size="24.5" fill="#E3F2F1">espresso on command</text>
    <g id="kart">${KART}</g>
    ${steam('stm')}<g id="cup">${CUP.replace(/ID/g, 'cup')}</g><g id="cup2">${CUP.replace(/ID/g, 'cup2')}</g><g id="dim">${ARM}</g>
    <g id="bub"><rect x="-74" y="-52" width="148" height="38" rx="12" fill="${SAND}" stroke="${INK}" stroke-width="2.8"/><path d="M -8 -15 L 2 -2 L 9 -15" fill="${SAND}" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/><rect x="-7" y="-19" width="15" height="5" fill="${SAND}"/><text x="0" y="-26" class="b" font-size="20" text-anchor="middle" fill="${INK}">Double shot</text></g>
    <g id="heart"><path d="M 0 9 C -16 -5 -14 -20 0 -11 C 14 -20 16 -5 0 9 Z" fill="${TERRA}" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/></g>
    <g id="capD"><text x="604" y="318" class="t" font-size="33">The search drone</text><text x="604" y="351" class="p" font-size="24.5">AI plus a thermal camera</text><text x="604" y="382" class="p" font-size="24.5">to find lost hikers</text></g>
    <g id="drone">${DRONE}</g>`;
  $('brP').innerHTML = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => `<path d="M ${a * 44} ${58 + b * 58 - b * 20} V ${58 + b * 58} H ${a * 24}"/>`).join('');
  $('brA').innerHTML = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => `<path d="M ${a * 50} ${32 + b * 32 - b * 14} V ${32 + b * 32} H ${a * 34}"/>`).join('');
  const dayEls = [...document.querySelectorAll('.day')];
  const starEls = [...document.querySelectorAll('.st')];

  // ---------- timings ----------
  const GO = 6.0, ARR = 12.9, BACK0 = 14.3, BACK1 = 18.3; // kart
  const SEAT = { x: -13, y: -47 };
  const kScale = (y) => lerp(0.66, 1.2, depth(y));
  const HOME_S = 62;
  function kart(t) {
    let s, dir = 1, v = 0;
    if (t < GO) s = HOME_S;
    else if (t < ARR) { const u = (t - GO) / (ARR - GO), e = u - 0.5 * Math.sin(2 * Math.PI * u) / (2 * Math.PI); s = lerp(HOME_S, TOTAL - 14, e); v = 1; }
    else if (t < BACK0) s = TOTAL - 14;
    else if (t < BACK1) { const u = (t - BACK0) / (BACK1 - BACK0), e = u - 0.6 * Math.sin(2 * Math.PI * u) / (2 * Math.PI); s = lerp(TOTAL - 14, HOME_S, e); dir = -1; v = 1; }
    else s = HOME_S;
    const p = at(s), l = Math.hypot(p.dx, p.dy) || 1;
    let face = clamp((p.dx / l) * 2.4, -1, 1) * dir;
    if (t >= BACK0 - 0.35 && t < BACK0) face = lerp(1, -1, ss(t, BACK0 - 0.35, BACK0));
    if (t >= BACK1) face = lerp(-1, 1, ss(t, BACK1, BACK1 + 0.4));
    if (Math.abs(face) < 0.16) face = 0.16 * (face < 0 ? -1 : 1);
    return { s, dir, v, x: p.x, y: p.y, k: kScale(p.y), face };
  }
  const kh = kart(0), KSEAT = { x: kh.x + SEAT.x * kh.k, y: kh.y + SEAT.y * kh.k };

  // arm keys: t, x, y (where the gripper holds), angle (90 = pointing down, 180 = pointing left), open
  const PY = 1086, SPX = 185;
  const A = [[0, 268, 1010, 112, 0], [0.75, 268, 1010, 112, 1], [1.3, 268, 1050, 96, 1], [1.6, 265, PY, 96, 1], [1.8, 265, PY, 96, 0], [2.15, 262, 1052, 130, 0], [2.65, 222, 1082, 178, 0], [2.95, SPX, 1083, 180, 0], [3.1, SPX, 1083, 180, 1], [3.35, 226, 1080, 180, 1],
    [3.65, 238, 1006, 180, 0], [3.8, 226, 1006, 180, 0], [3.95, 226, 1016, 180, 0], [4.15, 246, 1016, 172, 0], [4.45, 240, 1048, 172, 1], [4.85, 226, 1080, 180, 1], [5.0, SPX, 1083, 180, 1], [5.12, SPX, 1083, 180, 0], [5.32, 236, 1076, 170, 0],
    [5.62, 380, 1030, 92, 0], [5.86, KSEAT.x, KSEAT.y, 90, 0], [5.98, KSEAT.x, KSEAT.y, 90, 1], [6.25, KSEAT.x - 26, 1064, 80, 1], [6.8, 408, 1004, -40, 0.6], [8.2, 408, 1004, -40, 0.6], [9.0, 268, 1010, 112, 0], [LOOP, 268, 1010, 112, 0]];
  function armPose(t) {
    let i = 0; while (i < A.length - 2 && A[i + 1][0] <= t) i++;
    const a = A[i], b = A[i + 1], u = mj(clamp((t - a[0]) / (b[0] - a[0])));
    let [x, y, g, o] = [1, 2, 3, 4].map((k) => lerp(a[k], b[k], u));
    if (t > 6.8 && t < 8.2) g += 26 * Math.sin(((t - 6.8) / 1.4) * Math.PI * 6) * Math.sin(((t - 6.8) / 1.4) * Math.PI);
    if (t > 9 || t < 0.75) { const w = t > 9 ? ss(t, 9, 10) : 1; y += 5 * osc(6, t) * w; }
    return { x, y, g, o };
  }
  const SH = { x: 319, y: 1062 }, L1 = 112, L2 = 104, GL = 29;

  // hiker and coyote
  const HX = 786, HID = 968;
  function hikerX(t) { if (t < 1) return HID; if (t < 6) return lerp(HID, HX, (t - 1) / 5); if (t < 16) return HX; if (t < 18.8) return lerp(HX, HID, (t - 16) / 2.8); return HID; }
  // drone keys: t, x, y
  const DH = [334, 556];
  const D = [[7.0, ...DH], [7.6, 330, 520], [8.4, 420, 440], [9.3, 545, 432], [10.0, 592, 434], [10.9, 716, 436], [12.2, 792, 436], [12.8, 930, 424], [13.4, 1170, 384]];
  const D2 = [[15.6, -90, 352], [16.3, 70, 338], [16.9, 220, 352], [17.5, 312, 450], [18.05, ...DH]];
  function spline(K, t) {
    if (t <= K[0][0]) return { x: K[0][1], y: K[0][2] }; const n = K.length; if (t >= K[n - 1][0]) return { x: K[n - 1][1], y: K[n - 1][2] };
    let i = 0; while (K[i + 1][0] <= t) i++;
    const h = K[i + 1][0] - K[i][0], u = (t - K[i][0]) / h;
    const m = (j, c) => (j === 0 || j === n - 1 ? 0.0 : (K[j + 1][c] - K[j - 1][c]) / (K[j + 1][0] - K[j - 1][0]));
    const H = (c) => { const u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * K[i][c] + (u3 - 2 * u2 + u) * h * m(i, c) + (-2 * u3 + 3 * u2) * K[i + 1][c] + (u3 - u2) * h * m(i + 1, c); };
    return { x: H(1), y: H(2) };
  }
  const drone = (t) => (t < 14.5 ? spline(D, t) : spline(D2, t));
  const CX = 540;
  const sm = (id, x, y, a, t, col) => { for (let k = 0; k < 2; k++) { const w = osc(19, t, k * 2.2) * 5, xx = x + (k ? 6 : -5); $(id + (k + 1)).setAttribute('d', `M ${f(xx)} ${f(y)} q ${f(w)} -8 0 -15 q ${f(-w)} -8 ${f(w / 2)} -16`); } set(id, { opacity: f(a), stroke: col }); };

  window.frame = function (tAbs) {
    const t = ((tAbs % LOOP) + LOOP) % LOOP;
    const n = ss(t, 7.4, 9.0) * (1 - ss(t, 14.2, 16.0)); // night
    const dk = Math.max(0, 1 - Math.abs(n - 0.45) / 0.45); // dusk and dawn
    for (const id of ['skyN', 'seaN', 'campN', 'landN', 'pineN', 'roadN', 'plN']) set(id, { opacity: f(n) });
    for (const e of dayEls) e.setAttribute('opacity', n > 0.995 ? 0 : 1); set('dusk', { opacity: f(dk * 0.95) }); set('stars', { opacity: f(n) });
    if (n > 0) for (const e of starEls) e.setAttribute('opacity', f(0.62 + 0.38 * osc(+e.dataset.n, t, +e.dataset.p)));
    const sy = lerp(452, 640, ss(n, 0, 0.8)); set('sun', { cy: f(sy), fill: mix('#F3B58A', '#E0653F', ss(n, 0, 0.5)) }); set('sunG', { cy: f(sy), opacity: f(0.55 + 0.4 * dk) });
    set('moon', { transform: `translate(440,${f(lerp(410, 344, ss(n, 0.6, 1)))})`, opacity: f(ss(n, 0.7, 1)) });
    ['g1', 'g2', 'g3', 'g4'].forEach((id, i) => set(id, { transform: `translate(${f(7 * osc(4 + i, t, i))},0)`, stroke: mix('#FFE9D2', '#DCE9E4', n), opacity: f(0.55 + 0.3 * osc(7 + i, t, i * 2)) }));
    const dimF = `brightness(${f(1 - 0.36 * n)}) saturate(${f(1 - 0.2 * n)})`;
    $('wild').style.filter = n > 0.01 ? dimF : 'none'; $('cafe').style.filter = n > 0.01 ? `brightness(${f(1 - 0.22 * n)})` : 'none';
    set('glow', { opacity: f(n * (0.93 + 0.07 * osc(23, t))) });
    set('gold', { opacity: f(0.9 * dk) }); set('gold2', { opacity: f(0.13 * dk) });
    // captions flip from ink to light at the moment the ground behind them passes mid-tone, with a soft halo while it does
    for (const [g, nc, lo, hi] of [['capK', 0.5, '#F6E4CC', '#1D3E4B'], ['capD', 0.22, '#F3E3D6', '#24505F']]) {
      const u = ss(n, nc - 0.02, nc + 0.02), halo = Math.max(0, 1 - Math.abs(n - nc) / 0.32);
      [...$(g).children].forEach((e, i) => { e.setAttribute('fill', mix(i && halo < 0.05 ? MUTED : INK, i ? '#D6E7E7' : '#FFFFFF', u)); e.setAttribute('stroke', mix(lo, hi, u)); e.setAttribute('stroke-opacity', f(0.85 * halo)); });
    }

    // ---- barista ----
    const a = armPose(t), gr = (a.g * Math.PI) / 180, wx = a.x - GL * Math.cos(gr), wy = a.y - GL * Math.sin(gr);
    let dx = wx - SH.x, dy = wy - SH.y, dd = Math.min(Math.hypot(dx, dy), L1 + L2 - 1), base = Math.atan2(dy, dx);
    const ca = Math.acos(clamp((L1 * L1 + dd * dd - L2 * L2) / (2 * L1 * dd), -1, 1));
    // elbow always on the upper side
    const e1 = [SH.x + L1 * Math.cos(base - ca), SH.y + L1 * Math.sin(base - ca)], e2 = [SH.x + L1 * Math.cos(base + ca), SH.y + L1 * Math.sin(base + ca)];
    const w = ss(dx, -30, 30), eu = dx < 0 ? e2 : e1, el = eu[1] < (dx < 0 ? e1 : e2)[1] ? eu : (dx < 0 ? e1 : e2);
    for (const k of ['o', 'i']) { set('l1' + k, { x1: SH.x, y1: SH.y, x2: f(el[0]), y2: f(el[1]) }); set('l2' + k, { x1: f(el[0]), y1: f(el[1]), x2: f(wx), y2: f(wy) }); }
    set('j0', { transform: `translate(${SH.x},${SH.y})` }); set('j1', { transform: `translate(${f(el[0])},${f(el[1])})` });
    set('grip', { transform: `translate(${f(wx)},${f(wy)}) rotate(${f(a.g)})` });
    set('fa', { transform: `translate(0,${f(-5 * a.o)})` }); set('fb', { transform: `translate(0,${f(5 * a.o)})` });
    $('dim').style.filter = n > 0.01 ? `brightness(${f(1 - 0.16 * n)})` : 'none';
    const flick = ss(t, 3.8, 3.95) * (1 - ss(t, 4.95, 5.1)); set('lever', { transform: `rotate(${f(58 * flick)} 4 0)` }); set('leverk', { transform: `rotate(${f(58 * flick)} 4 0)` });
    const pr = ss(t, 4.0, 4.12), pe = ss(t, 4.8, 4.92); set('pour', { y: f(1053 + 26 * pe), height: f(26 * (pr - pe)) });
    set('gauge', { transform: `rotate(${f(-50 + 105 * flick + 3 * osc(38, t) * flick)} 92 1016)` }); set('mled', { fill: flick > 0.5 ? '#8BE0C4' : TERRA });
    const press = t >= 0.35 && t < 5.9; set('b2', { fill: press ? TEAL : '#fff' }); set('b2t', { fill: press ? '#fff' : INK });
    const ru = (t - 0.3) / 0.6; set('rip', { opacity: ru > 0 && ru < 1 ? f(1 - ru) : 0, r: f(4 + 20 * clamp(ru)) });
    const bu = ss(t, 0.4, 0.62) * (1 - ss(t, 1.75, 1.95)); set('bub', { opacity: f(bu), transform: `translate(398,1040) scale(${f(0.6 + 0.4 * bu)})` });

    // ---- kart ----
    const k = kart(t), km = `translate(${f(k.x)},${f(k.y - (k.v ? 1.2 * Math.abs(Math.sin(k.s / 9)) : 0))}) scale(${f(k.k * k.face)},${f(k.k)})`;
    set('kart', { transform: km }); for (const [id, x] of [['kw1', -38], ['kw2', 40]]) set(id, { transform: `translate(${x},-14) rotate(${f((k.s * k.dir / (15.5 * k.k)) * 57.3)})` });
    set('kled', { opacity: k.v ? f(0.55 + 0.45 * Math.sin(t * 16)) : 0.4 });
    const run = k.v ? Math.min(1, ss(t, GO, GO + 0.5) * (t < ARR + 1 ? 1 - ss(t, ARR - 0.5, ARR) : 1), t > BACK0 - 0.1 ? 1 - ss(t, BACK1 - 0.5, BACK1) : 1) : 0;
    const s0 = k.dir > 0 ? k.s + 46 * k.k : k.s - 200 * k.k, s1 = k.dir > 0 ? k.s + 200 * k.k : k.s - 46 * k.k, lw = lerp(4, 9, depth(k.y));
    set('lA', { d: seg(EL, s0, s1), 'stroke-width': f(lw + 6) }); set('lB', { d: seg(ER, s0, s1), 'stroke-width': f(lw + 6) });
    set('lC', { d: seg(EL, s0, s1), 'stroke-width': f(lw), stroke: n > 0.5 ? '#7FF0DC' : '#1BA39C' }); set('lD', { d: seg(ER, s0, s1), 'stroke-width': f(lw), stroke: n > 0.5 ? '#7FF0DC' : '#1BA39C' });
    set('lit', { opacity: f(run) }); $('lA').setAttribute('opacity', f(0.8 - 0.65 * n)); $('lB').setAttribute('opacity', f(0.8 - 0.65 * n));
    const fx = k.face, cx0 = k.x - 21 * k.k * fx, cy0 = k.y - 83 * k.k;
    set('cone', { d: `M ${f(cx0)} ${f(cy0)} L ${f(k.x + 196 * k.k * fx)} ${f(k.y - 14 * k.k)} L ${f(k.x + 92 * k.k * fx)} ${f(k.y + 14 * k.k)} Z`, fill: mix('#2FB5AC', '#A9FFF0', n), opacity: f(run * (0.2 + 0.1 * n) * clamp(Math.abs(fx) * 1.3 - 0.3)) });

    // ---- hiker ----
    const hx = hikerX(t), hy = trailY(hx), walking = (t >= 1 && t < 6) || (t >= 16 && t < 18.8), ph = (hx / 15) * Math.PI;
    const lost = t >= 6 && t < 11.0, look = lost ? (osc(10, t) > 0 ? 1 : -1) : 1;
    let hf = t < 6 ? -1 : lost ? look : t < 16 ? -1 : 1;
    const hop = t >= 11.05 && t < 12.7 ? 10 * Math.abs(Math.sin((t - 11.05) * Math.PI * 2.42)) : walking ? 2 * Math.abs(Math.sin(ph)) : 0;
    set('hiker', { transform: `translate(${f(hx)},${f(hy - hop)}) scale(${hf * 1.04},1.04)`, opacity: t < 1 || t >= 18.8 ? 0 : 1 });
    set('hlF', { transform: `rotate(${f(walking ? 24 * Math.sin(ph) : 0)} 0 -34)` }); set('hlB', { transform: `rotate(${f(walking ? -24 * Math.sin(ph) : 0)} 0 -34)` });
    const wave = ss(t, 11.0, 11.25) * (1 - ss(t, 12.7, 12.95)), catchA = ss(t, 12.95, 13.2), sip = ss(t, 13.75, 14.0) * (1 - ss(t, 14.7, 14.95)) + ss(t, 15.2, 15.4) * (1 - ss(t, 15.75, 15.95));
    const hold = catchA * (t < 18.8 ? 1 : 0);
    const af = walking && !hold ? -20 * Math.sin(ph) : -150 * wave * (1 + 0.14 * Math.sin(t * 21)) - (38 + 46 * sip) * hold;
    const ab = walking ? 20 * Math.sin(ph) : -140 * wave * (1 - 0.14 * Math.sin(t * 21));
    set('haF', { transform: `rotate(${f(af)} 0 -61)` }); set('haB', { transform: `rotate(${f(ab)} 2 -61)` });
    set('hh', { transform: `rotate(${f(-9 * sip + (lost ? 3 * osc(19, t) : 0))} 2 -72)` });
    set('hm', { d: t > 11 && t < 18.8 ? 'M 3 -75 q 4 4.5 8 0' : 'M 4 -73 h 5' });
    const q = ss(t, 6.6, 6.9) * (1 - ss(t, 10.75, 10.95)); set('huh', { opacity: f(q), transform: `translate(${f(hx + 34)},${f(hy - 122 + 4 * osc(14, t))}) scale(${f(0.6 + 0.4 * q)})` });

    // ---- coyote ----
    const cy = trailY(CX); set('coyote', { transform: `translate(${CX},${f(cy + 3)}) rotate(-9) scale(1.1)` }); set('ctail', { transform: `rotate(${f(9 * osc(16, t))} -24 -20)` });
    const up = ss(t, 9.6, 9.9) * (1 - ss(t, 11.2, 11.6)); set('chead', { transform: `rotate(${f(-20 * up + 4 * osc(5, t))} 20 -26)` }); set('ceye', { fill: n > 0.5 ? '#FFE9A8' : INK });

    // ---- drone and its thermal camera ----
    const d = drone(t), d1 = drone(t + 0.04), flying = (t > 7.0 && t < 13.4) || (t > 15.6 && t < 18.05);
    let da = flying ? (Math.atan2(d1.y - d.y, Math.max(6, d1.x - d.x)) * 180) / Math.PI : 0; da = clamp(da, -38, 38) * (t > 17.4 ? 1 - ss(t, 17.6, 18) : ss(t, 7.0, 7.5));
    const ds = lerp(0.72, 1.16, t < 14 ? ss(t, 7.2, 8.7) : 1 - ss(t, 16.7, 17.9)), bob = flying ? 3 * osc(22, t) : 0;
    set('drone', { transform: `translate(${f(d.x)},${f(d.y + bob)}) rotate(${f(da)}) scale(${f(ds)})`, opacity: t >= 13.4 && t < 15.6 ? 0 : 1 });
    set('prop', { ry: flying ? f(19 * Math.abs(Math.cos(t * 47)) + 3) : 19 }); set('dled', { opacity: f(0.5 + 0.5 * osc(28, t)) });
    const bo = ss(t, 9.0, 9.25) * (1 - ss(t, 12.35, 12.65));
    let gx = lerp(470, CX + 6, ss(t, 9.0, 9.75)); if (t > 10.2) gx = lerp(CX + 6, HX, ss(t, 10.2, 11.0));
    const lens = [d.x + 30 * ds, d.y + bob + 15 * ds], half = lerp(92, 112, ss(t, 10.2, 11)), gy = trailY(clamp(gx, 430, 1000)) + 24;
    const bp = `M ${f(lens[0])} ${f(lens[1])} L ${f(gx - half)} ${f(gy)} Q ${f(gx)} ${f(gy + 30)} ${f(gx + half)} ${f(gy)} Z`;
    $('beamP').setAttribute('d', bp); set('beamL', { d: bp }); set('beamG', { opacity: f(bo) });
    const ta = ss(t, 9.7, 9.85) * (1 - ss(t, 10.3, 10.5)); set('tagA', { opacity: f(ta), transform: `translate(${CX + 4},${f(cy - 62)}) scale(${f(1.25 - 0.25 * ta)})` });
    const tp = ss(t, 10.95, 11.12) * (1 - ss(t, 12.75, 12.95)); set('tagP', { opacity: f(tp), transform: `translate(${HX},${f(trailY(HX) - 112)}) scale(${f(1.35 - 0.35 * tp)})` });
    ['p1', 'p2'].forEach((id, i) => { const pu = ((t - 11.0 - i * 0.45) % 0.9) / 0.9, onp = t > 11.0 + i * 0.45 && t < 12.6; set(id, { cx: HX, cy: f(trailY(HX) - 50), r: f(56 + 74 * clamp(pu)), 'stroke-width': f(5 * (1 - clamp(pu)) + 0.5), opacity: onp ? f(0.8 * (1 - pu)) : 0 }); });

    // ---- the cup: counter, arm, spout, arm, kart seat, a hop to the hiker ----
    const hand = () => { const r = (af * Math.PI) / 180, px = 14, py = 24, X = px * Math.cos(r) - py * Math.sin(r), Y = px * Math.sin(r) + py * Math.cos(r); return { x: hx + (X + 6) * hf * 1.04, y: hy - hop + (Y - 61 - 4) * 1.04 }; };
    let c, cs = 1.18;
    if (t < 1.7) c = { x: 265, y: PY }; else if (t < 3.02) c = { x: a.x, y: a.y }; else if (t < 5.06) c = { x: SPX, y: 1083 }; else if (t < 5.92) c = { x: a.x, y: a.y };
    else if (t < ARR + 0.1) c = { x: k.x + SEAT.x * k.k * k.face, y: k.y + SEAT.y * k.k - (k.v ? 1.4 * Math.abs(Math.sin(k.s / 9 + 0.8)) : 0) };
    else if (t < 13.5) { const u = (t - ARR - 0.1) / (13.5 - ARR - 0.1), h = hand(), sx = k.x + SEAT.x * k.k, syy = k.y + SEAT.y * k.k; c = { x: lerp(sx, h.x, u), y: lerp(syy, h.y, u) - 62 * 4 * u * (1 - u) }; }
    else c = hand();
    cs = t < 5.9 ? 1.18 : t < ARR + 0.1 ? 1.18 * (k.k / kh.k) : lerp(1.18 * (k.k / kh.k), 0.86, ss(t, ARR + 0.1, 13.5));
    const show = t < 18.75 && !(t >= 18.75);
    set('cup', { transform: `translate(${f(c.x)},${f(c.y)}) rotate(${f(t >= 13.5 ? -hf * 20 * sip * -1 : 0)}) scale(${f(cs)})`, opacity: show ? 1 : 0 }); set('cup-fill', { opacity: t < 4.15 ? 0 : 1 });
    const pop = ss(t, 17.6, 18.0); set('cup2', { opacity: pop > 0 ? 1 : 0, transform: `translate(265,${f(PY + 8 * (1 - pop))}) scale(${f(1.18 * pop)})` }); set('cup2-fill', { opacity: 0 });
    sm('stm', c.x, c.y - 17 * cs, (t > 4.3 && t < 18.3 ? 0.85 : 0) * ss(t, 4.3, 4.7) * (1 - ss(t, 17.6, 18.2)) * (k.v && t < ARR ? 0.55 : 1), t, mix('#A89885', '#EAF3F2', n));
    const hu = (t - 13.85) / 1.5; set('heart', { opacity: hu > 0 && hu < 1 ? f(hu < 0.65 ? 1 : 1 - (hu - 0.65) / 0.35) : 0, transform: `translate(${f(hx + 40)},${f(hy - 104 - 40 * hu)}) scale(${f(1.25 * Math.min(1, clamp(hu) / 0.16))})` });
  };
  window.LOOP = LOOP;
})();
