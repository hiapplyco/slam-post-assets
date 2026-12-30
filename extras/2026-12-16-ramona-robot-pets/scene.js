// Robot pets playing around the static Ramona card. Pure code-drawn SVG, stepped frame by frame.
// window.frame(t) poses everything for time t (seconds); the loop is LOOP seconds and seamless.
(function () {
  const NS = 'http://www.w3.org/2000/svg';
  const L = 30, R = 1050, T = 28, B = 1322, RR = 64; // the track the feet walk on (inside the frame edge)
  const LOOP = 15.5;
  const INK = '#132B35', SLATE = '#1E3A45', MUTED = '#435B66', TEAL = '#156F75', SEA = '#5EAAA8',
    MIST = '#E9F5F5', SWELL = '#C2E1E0', SAND = '#FAF7F2', TERRA = '#D97757';

  // ---------- track (rounded rect, floor -> right wall up -> ceiling left -> left wall down) ----------
  const segs = [];
  const fl = R - L - 2 * RR, wl = B - T - 2 * RR, al = Math.PI * RR / 2;
  segs.push({ k: 'l', x0: L + RR, y0: B, dx: 1, dy: 0, len: fl, floor: true });
  segs.push({ k: 'a', cx: R - RR, cy: B - RR, a0: Math.PI / 2, a1: 0, len: al });
  segs.push({ k: 'l', x0: R, y0: B - RR, dx: 0, dy: -1, len: wl });
  segs.push({ k: 'a', cx: R - RR, cy: T + RR, a0: 0, a1: -Math.PI / 2, len: al });
  segs.push({ k: 'l', x0: R - RR, y0: T, dx: -1, dy: 0, len: fl });
  segs.push({ k: 'a', cx: L + RR, cy: T + RR, a0: -Math.PI / 2, a1: -Math.PI, len: al });
  segs.push({ k: 'l', x0: L, y0: T + RR, dx: 0, dy: 1, len: wl });
  segs.push({ k: 'a', cx: L + RR, cy: B - RR, a0: Math.PI, a1: Math.PI / 2, len: al });
  const P = segs.reduce((a, s) => a + s.len, 0);
  const STRIDE = P / 32; // whole leg cycles per lap, so the gait ends where it began
  function track(s) {
    s = ((s % P) + P) % P;
    for (const g of segs) {
      if (s <= g.len) {
        if (g.k === 'l') return { x: g.x0 + g.dx * s, y: g.y0 + g.dy * s, ang: Math.atan2(g.dy, g.dx) * 180 / Math.PI, floor: !!g.floor };
        const a = g.a0 + (g.a1 - g.a0) * (s / g.len), sg = Math.sign(g.a1 - g.a0);
        return { x: g.cx + RR * Math.cos(a), y: g.cy + RR * Math.sin(a), ang: Math.atan2(Math.cos(a) * sg, -Math.sin(a) * sg) * 180 / Math.PI, floor: false };
      }
      s -= g.len;
    }
    return track(0);
  }

  // ---------- helpers ----------
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const bump = (x, w) => { const u = Math.abs(x) / w; return u >= 1 ? 0 : 0.5 + 0.5 * Math.cos(Math.PI * u); };
  const wrap = (t) => ((t % LOOP) + LOOP) % LOOP;
  const per = (n) => (2 * Math.PI * n) / LOOP; // angular freq with n whole cycles per loop
  const $ = (id) => document.getElementById(id);
  const set = (id, attrs) => { const e = $(id); for (const k in attrs) e.setAttribute(k, attrs[k]); };

  // ---------- the cast (local coords: facing +x, feet at y=0) ----------
  const leg = (id, hx, hy, h, w, fill, paw) =>
    `<g id="${id}" transform="translate(${hx},${hy})"><rect x="${-w / 2}" y="-2" width="${w}" height="${h}" rx="${w / 2}" fill="${fill}" stroke="${INK}" stroke-width="2.5"/>` +
    `<rect x="${-w / 2 - 2.5}" y="${h - 6}" width="${w + 5}" height="8" rx="4" fill="${paw}"/></g>`;

  const DOG = `
  <g id="dog-tail"><path d="M -44 -52 Q -60 -62 -66 -80" stroke="${INK}" stroke-width="10" stroke-linecap="round" fill="none"/>
    <path d="M -44 -52 Q -60 -62 -66 -80" stroke="${TEAL}" stroke-width="4.5" stroke-linecap="round" fill="none"/>
    <circle cx="-67" cy="-83" r="5.5" fill="${TERRA}" stroke="${INK}" stroke-width="2.5"/></g>
  ${leg('dog-lBF', -30, -28, 26, 10, MUTED, INK)}${leg('dog-lFF', 28, -28, 26, 10, MUTED, INK)}
  <rect x="-48" y="-66" width="96" height="42" rx="17" fill="${TEAL}" stroke="${INK}" stroke-width="3"/>
  <rect x="-30" y="-52" width="46" height="13" rx="6.5" fill="${SEA}"/>
  <circle cx="-38" cy="-56" r="2.6" fill="${MIST}"/><circle cx="24" cy="-58" r="2.6" fill="${MIST}"/><circle cx="34" cy="-40" r="2.6" fill="${MIST}"/>
  ${leg('dog-lBN', -22, -28, 26, 10, SLATE, INK)}${leg('dog-lFN', 36, -28, 26, 10, SLATE, INK)}
  <g id="dog-head" transform="translate(42,-58)">
    <g id="dog-ear"><path d="M 4 -38 L -15 -12 L 10 -24 Z" fill="${SLATE}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/></g>
    <line x1="24" y1="-41" x2="24" y2="-58" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>
    <circle id="dog-glow" cx="24" cy="-62" r="13" fill="url(#glowT)"/>
    <circle cx="24" cy="-62" r="5.5" fill="${TERRA}" stroke="${INK}" stroke-width="2.5"/>
    <rect x="-4" y="-42" width="52" height="42" rx="13" fill="${TEAL}" stroke="${INK}" stroke-width="3"/>
    <rect x="4" y="-34" width="36" height="24" rx="8" fill="${INK}"/>
    <g id="dog-eyes"><ellipse cx="15" cy="-22" rx="3.6" ry="5.2" fill="${MIST}"/><ellipse cx="30" cy="-22" rx="3.6" ry="5.2" fill="${MIST}"/></g>
    <g id="dog-happy" opacity="0"><path d="M 11 -20 Q 15 -28 19 -20" stroke="${MIST}" stroke-width="3" fill="none" stroke-linecap="round"/>
      <path d="M 26 -20 Q 30 -28 34 -20" stroke="${MIST}" stroke-width="3" fill="none" stroke-linecap="round"/></g>
    <rect x="46" y="-17" width="8" height="9" rx="3.5" fill="${SLATE}" stroke="${INK}" stroke-width="2"/>
  </g>`;

  const CAT = `
  <path id="cat-tail-o" stroke="${INK}" stroke-width="11" stroke-linecap="round" fill="none"/>
  <path id="cat-tail-i" stroke="${TERRA}" stroke-width="5.5" stroke-linecap="round" fill="none"/>
  ${leg('cat-lBF', -24, -26, 24, 8, '#B9603F', INK)}${leg('cat-lFF', 22, -26, 24, 8, '#B9603F', INK)}
  <rect x="-40" y="-60" width="80" height="36" rx="18" fill="${TERRA}" stroke="${INK}" stroke-width="3"/>
  <rect x="-20" y="-58" width="5" height="15" rx="2.5" fill="${SAND}" opacity="0.8"/><rect x="-8" y="-58" width="5" height="15" rx="2.5" fill="${SAND}" opacity="0.8"/>
  <rect x="4" y="-58" width="5" height="15" rx="2.5" fill="${SAND}" opacity="0.8"/>
  ${leg('cat-lBN', -16, -26, 24, 8, '#C96A47', INK)}${leg('cat-lFN', 30, -26, 24, 8, '#C96A47', INK)}
  <g id="cat-head" transform="translate(36,-56)">
    <polygon points="-15,-30 -10,-55 5,-38" fill="${TERRA}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
    <polygon points="-11,-34 -9,-47 0,-38" fill="${SAND}"/>
    <polygon points="8,-41 23,-57 27,-31" fill="${TERRA}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
    <polygon points="12,-40 21,-51 23,-35" fill="${SAND}"/>
    <circle cx="6" cy="-22" r="25" fill="${TERRA}" stroke="${INK}" stroke-width="3"/>
    <rect x="-10" y="-33" width="34" height="21" rx="9" fill="${INK}"/>
    <g id="cat-eyes"><ellipse cx="0" cy="-22.5" rx="3" ry="5.2" fill="${SEA}"/><ellipse cx="14" cy="-22.5" rx="3" ry="5.2" fill="${SEA}"/></g>
    <g id="cat-happy" opacity="0"><path d="M -4 -20 Q 0 -27 4 -20" stroke="${SEA}" stroke-width="3" fill="none" stroke-linecap="round"/>
      <path d="M 10 -20 Q 14 -27 18 -20" stroke="${SEA}" stroke-width="3" fill="none" stroke-linecap="round"/></g>
    <line x1="27" y1="-15" x2="41" y2="-18" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>
    <line x1="27" y1="-10" x2="41" y2="-9" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>
  </g>`;

  const ROL = `
  <g id="rol-armL"><line x1="-22" y1="-46" x2="-40" y2="-60" stroke="${INK}" stroke-width="4" stroke-linecap="round"/><circle cx="-41" cy="-61" r="4.5" fill="${SEA}" stroke="${INK}" stroke-width="2"/></g>
  <g id="rol-armR"><line x1="22" y1="-46" x2="40" y2="-60" stroke="${INK}" stroke-width="4" stroke-linecap="round"/><circle cx="41" cy="-61" r="4.5" fill="${SEA}" stroke="${INK}" stroke-width="2"/></g>
  <g id="rol-wheel" transform="translate(0,-15)"><circle r="15" fill="${INK}"/><line x1="-11" y1="0" x2="11" y2="0" stroke="${MUTED}" stroke-width="3"/>
    <line x1="0" y1="-11" x2="0" y2="11" stroke="${MUTED}" stroke-width="3"/><circle r="5.5" fill="${SEA}"/></g>
  <line x1="14" y1="-64" x2="25" y2="-80" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>
  <circle id="rol-bulb" cx="27" cy="-83" r="5" fill="${SEA}" stroke="${INK}" stroke-width="2.5"/>
  <ellipse cx="0" cy="-46" rx="27" ry="25" fill="${SLATE}" stroke="${INK}" stroke-width="3"/>
  <ellipse cx="0" cy="-33" rx="15" ry="6" fill="${MUTED}"/>
  <circle cx="0" cy="-50" r="12.5" fill="${MIST}" stroke="${INK}" stroke-width="2.5"/>
  <g id="rol-pupil"><circle r="5.8" fill="${TEAL}"/><circle cx="-1.8" cy="-2" r="1.8" fill="${MIST}"/></g>`;

  const BALL = `<circle r="14" fill="${SEA}" stroke="${INK}" stroke-width="3"/>
    <path d="M -13 -3 Q 0 -10 13 -3" stroke="${SAND}" stroke-width="3.2" fill="none" stroke-linecap="round"/>
    <path d="M -10 7 Q 0 2 10 7" stroke="${SAND}" stroke-width="3.2" fill="none" stroke-linecap="round"/>`;

  const HEART = `<path d="M 0 7 C -13 -4 -11 -17 0 -9 C 11 -17 13 -4 0 7 Z" fill="${TERRA}" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>`;

  const layer = $('cast');
  layer.innerHTML = `
    <ellipse id="sh-rol" cx="0" cy="${B + 2}" rx="26" ry="5" fill="${INK}" opacity="0.13"/>
    <ellipse id="sh-ball" cx="0" cy="${B + 2}" rx="13" ry="4" fill="${INK}" opacity="0.13"/>
    <ellipse id="sh-cat" cx="0" cy="${B + 2}" rx="36" ry="5" fill="${INK}" opacity="0.13"/>
    <ellipse id="sh-dog" cx="0" cy="${B + 2}" rx="42" ry="5.5" fill="${INK}" opacity="0.13"/>
    <g id="rol">${ROL}</g>
    <g id="ball">${BALL}</g>
    <g id="cat">${CAT}</g>
    <g id="dog">${DOG}</g>
    <g id="heart1" opacity="0">${HEART}</g><g id="heart2" opacity="0">${HEART}</g>`;

  // ---------- choreography ----------
  const SC = { dog: 0.9, cat: 0.9, rol: 1.0 };
  const DOGX = 300, CATX = 780, DOGBALL = 358, CATBALL = 728, FLOOR = B - 14, HEAD = B - 85, MID = 540;
  const ballKeys = [ // [t0, t1, fn(u) -> {x,y}]
    [0.0, 0.2, () => ({ x: DOGBALL, y: FLOOR })],
    [0.2, 1.2, (u) => arc(DOGBALL, FLOOR, CATBALL, FLOOR, 170, u)],
    [1.2, 1.45, () => ({ x: CATBALL, y: FLOOR })],
    [1.45, 2.45, (u) => arc(CATBALL, FLOOR, DOGBALL, FLOOR, 170, u)],
    [2.45, 2.7, () => ({ x: DOGBALL, y: FLOOR })],
    [2.7, 3.7, (u) => arc(DOGBALL, FLOOR, CATBALL, FLOOR, 170, u)],
    [3.7, 3.95, () => ({ x: CATBALL, y: FLOOR })],
    [3.95, 4.95, (u) => arc(CATBALL, FLOOR, DOGBALL, FLOOR, 170, u)],
    [4.95, 5.6, () => ({ x: DOGBALL, y: FLOOR })],
    [5.6, 6.6, (u) => ({ x: DOGBALL + (MID - DOGBALL) * (1 - (1 - u) * (1 - u)), y: FLOOR - 10 * Math.abs(Math.sin(u * Math.PI * 2)) * (1 - u) })],
    [6.6, 7.0, (u) => arc(MID, FLOOR, MID, HEAD, 70, u)],
    [7.0, 14.0, (u) => { const f = ((u * 7.0) / 0.7) % 1; return { x: MID, y: HEAD - 72 * Math.sin(Math.PI * f) }; }],
    [14.0, 15.0, (u) => arc(MID, HEAD, DOGBALL, FLOOR, 120, u)],
    [15.0, 15.5, () => ({ x: DOGBALL, y: FLOOR })],
  ];
  function arc(x0, y0, x1, y1, h, u) { return { x: x0 + (x1 - x0) * u, y: y0 + (y1 - y0) * u - h * 4 * u * (1 - u) }; }
  function ball(t) {
    t = wrap(t);
    for (const [a, b, fn] of ballKeys) if (t >= a && t < b) return fn((t - a) / (b - a));
    return { x: DOGBALL, y: FLOOR };
  }

  // a runner: idle at home on the floor, laps the room once between t0 and t1
  function runner(t, home, t0, t1) {
    const s0 = home - (L + RR);
    if (t >= t0 && t < t1) {
      const u = (t - t0) / (t1 - t0);
      const e = u - 0.6 * Math.sin(2 * Math.PI * u) / (2 * Math.PI);
      const s = s0 + P * e, p = track(s);
      return { ...p, run: true, d: s - s0 };
    }
    return { x: home, y: B, ang: 0, floor: true, run: false, d: 0 };
  }

  function poseLegs(pfx, run, d, kick) {
    const a = run ? 38 * Math.sin((2 * Math.PI * d) / STRIDE) : 0;
    set(pfx + '-lFN', { transform: `translate(${pfx === 'dog' ? 36 : 30},${pfx === 'dog' ? -28 : -26}) rotate(${a - kick})` });
    set(pfx + '-lBF', { transform: `translate(${pfx === 'dog' ? -30 : -24},${pfx === 'dog' ? -28 : -26}) rotate(${a})` });
    set(pfx + '-lFF', { transform: `translate(${pfx === 'dog' ? 28 : 22},${pfx === 'dog' ? -28 : -26}) rotate(${-a})` });
    set(pfx + '-lBN', { transform: `translate(${pfx === 'dog' ? -22 : -16},${pfx === 'dog' ? -28 : -26}) rotate(${-a})` });
  }

  function place(id, st, face, lift, sc) {
    set(id, { transform: `translate(${st.x.toFixed(2)},${st.y.toFixed(2)}) rotate(${st.ang.toFixed(2)}) translate(0,${(-lift).toFixed(2)}) scale(${face * sc},${sc})` });
  }
  function shadow(id, st, lift, rx) {
    const on = st.floor ? Math.max(0, 1 - lift / 70) : 0;
    set(id, { cx: st.x.toFixed(2), rx: (rx * (0.6 + 0.4 * on)).toFixed(2), opacity: (0.13 * on).toFixed(3) });
  }

  window.frame = function (tAbs) {
    const t = wrap(tAbs);

    // ---- ball ----
    const b = ball(t);
    set('ball', { transform: `translate(${b.x.toFixed(2)},${b.y.toFixed(2)}) rotate(${(b.x * 4.1 + (t > 7 && t < 14 ? (t - 7) * 120 : 0)).toFixed(1)})` });
    const bh = FLOOR - b.y;
    set('sh-ball', { cx: b.x.toFixed(2), rx: (13 * Math.max(0.35, 1 - bh / 260)).toFixed(2), opacity: (0.14 * Math.max(0.25, 1 - bh / 260)).toFixed(3) });

    // ---- roller: chases the ball along the floor, juggles it mid-loop ----
    const rx = clamp(ball(t - 0.3).x, 470, 620);
    const juggling = t >= 7.0 && t < 14.0;
    let rl = 0;
    if (juggling) { const f = ((t - 7.0) / 0.7) % 1; rl = 6 * Math.max(bump(f, 0.12), bump(f - 1, 0.12)); }
    for (const kt of [1.2, 2.45, 3.7, 4.95]) rl = Math.max(rl, 10 * bump(t - kt + 0.1, 0.18)); // little hops as the ball lands nearby
    set('rol', { transform: `translate(${rx.toFixed(2)},${(B - rl).toFixed(2)}) scale(${SC.rol})` });
    set('rol-wheel', { transform: `translate(0,-15) rotate(${((rx / 15) * 57.3).toFixed(1)})` });
    const wave = juggling ? 22 * Math.sin(per(40) * t) : 6 * Math.sin(per(16) * t);
    set('rol-armL', { transform: `rotate(${wave} -22 -46)` });
    set('rol-armR', { transform: `rotate(${-wave} 22 -46)` });
    const ex = b.x - rx, ey = (b.y) - (B - rl - 50 * SC.rol), en = Math.hypot(ex, ey) || 1;
    set('rol-pupil', { transform: `translate(${(4.5 * ex / en).toFixed(2)},${(-50 + 4.5 * ey / en).toFixed(2)})` });
    set('rol-bulb', { opacity: (0.6 + 0.4 * Math.sin(per(31) * t)).toFixed(2) });
    set('sh-rol', { cx: rx.toFixed(2), opacity: (0.13 * (1 - rl / 30)).toFixed(3) });

    // ---- cat: plays catch, startles at 5.3, laps the room 5.5-13.0, turns back to face the dog ----
    const c = runner(t, CATX, 5.5, 13.0);
    let catFace = -1, catLift = 0;
    if (c.run) { catFace = 1; catLift = 4 * Math.abs(Math.sin((2 * Math.PI * c.d) / STRIDE)); }
    if (t >= 5.25 && t < 5.5) { const u = (t - 5.25) / 0.25; catLift = 22 * Math.sin(Math.PI * u); catFace = u < 0.5 ? -1 : 1; }
    if (t >= 13.0 && t < 13.3) { const u = (t - 13.0) / 0.3; catLift = 18 * Math.sin(Math.PI * u); catFace = u < 0.5 ? 1 : -1; }
    const catKick = 40 * Math.max(bump(t - 1.45, 0.16), bump(t - 3.95, 0.16));
    poseLegs('cat', c.run, c.d, catKick);
    place('cat', c, catFace, catLift, SC.cat);
    shadow('sh-cat', c, catLift, 34);
    const sway = Math.sin(per(12) * t), sway2 = Math.sin(per(12) * t + 1.1);
    const tail = `M -36 -46 Q ${(-68 + 8 * sway).toFixed(1)} ${(-50 + 4 * sway2).toFixed(1)} ${(-62 + 12 * sway2).toFixed(1)} ${(-88 + 4 * sway).toFixed(1)}`;
    set('cat-tail-o', { d: tail }); set('cat-tail-i', { d: tail });
    const catHappy = [1.2, 3.7].some((k) => t >= k && t < k + 0.4) || (t >= 13.3 && t < 14.6);
    const catBlink = ((t + 1.3) % (LOOP / 4)) < 0.12;
    set('cat-eyes', { opacity: catHappy ? 0 : 1, transform: catBlink ? 'translate(0,-22.5) scale(1,0.15) translate(0,22.5)' : '' });
    set('cat-happy', { opacity: catHappy ? 1 : 0 });
    set('cat-head', { transform: `translate(36,-56) rotate(${(c.run ? 0 : 3 * Math.sin(per(16) * t + 2)).toFixed(2)})` });

    // ---- dog: plays catch, notices at 5.5, chases 5.9-13.6 ----
    const d = runner(t, DOGX, 5.9, 13.6);
    let dogLift = d.run ? 4 * Math.abs(Math.sin((2 * Math.PI * d.d) / STRIDE)) : 0;
    if (t >= 5.6 && t < 5.85) dogLift = 10 * Math.sin(Math.PI * (t - 5.6) / 0.25);
    const dogKick = 45 * Math.max(bump(t - 0.2, 0.16), bump(t - 2.7, 0.16));
    poseLegs('dog', d.run, d.d, dogKick);
    place('dog', d, 1, dogLift, SC.dog);
    shadow('sh-dog', d, dogLift, 40);
    const wagHz = d.run ? 62 : 46; // whole cycles per loop
    set('dog-tail', { transform: `rotate(${(14 + 20 * Math.sin(per(wagHz) * t)).toFixed(2)} -44 -52)` });
    const notice = t >= 5.45 && t < 5.95;
    set('dog-ear', { transform: `rotate(${notice ? 22 : 4 * Math.sin(per(16) * t)} 4 -36)` });
    set('dog-head', { transform: `translate(42,-58) rotate(${(d.run ? -3 : notice ? -8 : 3 * Math.sin(per(16) * t)).toFixed(2)})` });
    const dogHappy = [2.45, 4.95].some((k) => t >= k && t < k + 0.4) || (t >= 13.6 && t < 14.6) || (t >= 15.0 && t < 15.4);
    const dogBlink = (t % (LOOP / 5)) < 0.12;
    const eyeScale = notice ? 'translate(22.5,-22) scale(1.25,1.35) translate(-22.5,22)' : dogBlink ? 'translate(0,-22) scale(1,0.15) translate(0,22)' : '';
    set('dog-eyes', { opacity: dogHappy ? 0 : 1, transform: eyeScale });
    set('dog-happy', { opacity: dogHappy ? 1 : 0 });
    set('dog-glow', { opacity: (0.35 + 0.65 * (0.5 + 0.5 * Math.sin(per(31) * t))).toFixed(2) });

    // ---- hearts at the reunion ----
    const hu = (t - 13.7) / 1.0;
    for (const [id, x] of [['heart1', DOGX + 30], ['heart2', CATX - 30]]) {
      if (hu >= 0 && hu < 1) {
        const s = 1.4 * Math.min(1, hu / 0.2);
        set(id, { opacity: (hu < 0.6 ? 1 : 1 - (hu - 0.6) / 0.4).toFixed(2), transform: `translate(${x},${(B - 128 - 60 * hu).toFixed(1)}) scale(${s.toFixed(2)})` });
      } else set(id, { opacity: 0 });
    }
  };
  window.LOOP = LOOP;
})();
