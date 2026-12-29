/* Coca-Cola vs Pepsi in Nigeria — Recut-style motion explainer.
 * Every phrase, card and wipe is timed from the narration itself: media/words.json holds
 * the word-level timestamps written by tools/make_voice.py. Change the script, re-run the
 * voice workflow, and the film re-times itself.
 */
(() => {
  'use strict';

  const cv = document.querySelector('canvas');
  const c = cv.getContext('2d');
  const $ = id => document.getElementById(id);
  const W = 1920, H = 1080;
  const INK = '#241f45';

  // ---------------------------------------------------------------- images
  const SRC = {
    coke: 'media/coke.png', pepsi: 'media/pepsi.webp', table: 'media/table.jpg',
    street: 'media/street-delivery.jpg', hawker: 'media/hawker.jpg',
    plant: 'media/coke-plant.jpg', truck: 'media/coke-truck.jpg', shop: 'media/provision-shop.jpg',
    bigcola: 'media/bigcola.jpg', moimoi: 'media/moimoi.jpg', puff: 'media/puffpuff.jpg',
    logocoke: 'media/logo-coke.png', logo7up: 'media/logo-7up.png', logobigcola: 'media/logo-bigcola.png',
    flag: 'media/nigeria-flag.png', map: 'media/nigeria-map.png'
  };
  const I = {};
  for (const k in SRC) { const im = new Image(); im.src = SRC[k]; I[k] = im; }

  // ---------------------------------------------------------------- maths
  const clamp = x => Math.max(0, Math.min(1, x));
  const ease = x => 1 - Math.pow(1 - clamp(x), 3);
  const io = x => { x = clamp(x); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
  const back = x => { x = clamp(x); const s = 1.70158; return 1 + (s + 1) * Math.pow(x - 1, 3) + s * Math.pow(x - 1, 2); };
  const seg = (t, a, d = .45) => ease((t - a) / d);
  const pop = (t, a, d = .55) => (t <= a ? 0 : back((t - a) / d));
  const bob = (t, k = 1) => Math.sin(t * 1.7 * k) * 1;

  // ---------------------------------------------------------------- drawing kit
  function rr(d, x, y, w, h, r) {
    const rad = Math.max(0, Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2));
    d.beginPath(); d.roundRect(x - w / 2, y - h / 2, w, h, rad);
  }
  function group(x, y, rot, scale, fn) {
    c.save(); c.translate(x, y); if (rot) c.rotate(rot); c.scale(scale, scale); fn(); c.restore();
  }
  function box(x, y, w, h, r, color = '#fff', shadow = 0) {
    c.save();
    if (shadow) { c.shadowColor = 'rgba(26,14,48,.28)'; c.shadowBlur = shadow; c.shadowOffsetY = shadow * .45; }
    c.fillStyle = color; rr(c, x, y, w, h, r); c.fill(); c.restore();
  }
  function font(size, weight = 600) { c.font = `${weight} ${size}px Poppins, system-ui, sans-serif`; c.textBaseline = 'middle'; }
  function measure(str, size, weight = 600) {
    c.save(); font(size, weight); c.textAlign = 'center'; const w = c.measureText(str).width; c.restore(); return w;
  }
  function txt(str, x, y, size, color = INK, weight = 600, align = 'center') {
    c.save(); font(size, weight); c.fillStyle = color; c.textAlign = align; c.fillText(str, x, y); c.restore();
  }
  function cover(d, img, cx, cy, w, h, zoom = 1, fx = .5, fy = .5) {
    if (!img || !img.naturalWidth) return;
    const s = Math.max(w / img.naturalWidth, h / img.naturalHeight) * zoom;
    const dw = img.naturalWidth * s, dh = img.naturalHeight * s;
    d.drawImage(img, cx - dw * fx, cy - dh * fy, dw, dh);
  }
  function contain(d, img, cx, cy, w, h) {
    if (!img || !img.naturalWidth) return;
    const s = Math.min(w / img.naturalWidth, h / img.naturalHeight);
    d.drawImage(img, cx - img.naturalWidth * s / 2, cy - img.naturalHeight * s / 2, img.naturalWidth * s, img.naturalHeight * s);
  }
  function imgFit(img, x, y, w, h) { contain(c, img, x, y, w, h); }

  // Perspective-projected card face: the reference turns its panels in 3D.
  const surf = document.createElement('canvas'); surf.width = 1040; surf.height = 1080;
  const sg = surf.getContext('2d');
  function face(x, y, w, h, angle, yaw, paint) {
    if (w < 8 || h < 8) return;
    sg.clearRect(0, 0, 1040, 1080);
    sg.save(); sg.translate(520, 540); paint(sg); sg.restore();
    group(x, y, angle, 1, () => {
      const sn = Math.sin(yaw), cs = Math.cos(yaw);
      const proj = a => { const z = 1650 / (1650 + a * sn); return [a * cs * z, h * z]; };
      const [l, lh] = proj(-w / 2), [r, rh] = proj(w / 2);
      c.save();
      c.shadowColor = 'rgba(22,10,40,.30)'; c.shadowBlur = 46; c.shadowOffsetY = 26; c.fillStyle = 'rgba(20,10,40,.9)';
      c.beginPath();
      c.moveTo(l + 20, -lh * .42); c.lineTo(r - 20, -rh * .42); c.lineTo(r - 20, rh * .46); c.lineTo(l + 20, lh * .46);
      c.closePath(); c.fill(); c.restore();
      for (let a = -w / 2; a < w / 2; a += 8) {
        const b = Math.min(a + 8, w / 2);
        const [x1, h1] = proj(a), [x2] = proj(b);
        c.drawImage(surf, 520 + a, 540 - h / 2, b - a, h, x1, -h1 / 2, x2 - x1 + .7, h1);
      }
    });
  }
  // Perspective photo card, centred on the current origin.
  function photo(key, w, h, yaw = 0, zoom = 1, fx = .5, fy = .5, bg = '#f3efe9') {
    if (w < 6 || h < 6) return;
    const r = Math.min(w, h) * .075;
    face(0, 0, w, h, 0, yaw, d => {
      d.save(); rr(d, 0, 0, w, h, r); d.clip();
      d.fillStyle = bg; d.fillRect(-w / 2, -h / 2, w, h);
      cover(d, I[key], 0, 0, w, h, zoom, fx, fy);
      d.restore();
    });
  }
  function photoAt(key, x, y, w, h, rot, yaw, sc, zoom, fx, fy) {
    if (sc <= 0) return;
    group(x, y, rot, sc, () => photo(key, w, h, yaw, zoom, fx, fy));
  }
  function logoCard(key, w, h, yaw = 0, bg = '#fff') {
    const r = Math.min(w, h) * .14;
    face(0, 0, w, h, 0, yaw, d => {
      d.save(); rr(d, 0, 0, w, h, r); d.clip();
      d.fillStyle = bg; d.fillRect(-w / 2, -h / 2, w, h);
      contain(d, I[key], 0, 0, w * .78, h * .6);
      d.restore();
    });
  }
  function logoAt(key, x, y, w, h, rot, yaw, sc, bg) {
    if (sc <= 0) return;
    group(x, y, rot, sc, () => logoCard(key, w, h, yaw, bg));
  }
  // Crisp flat card with a paint callback.
  function flat(x, y, w, h, r, bg, rot, paint, shadow = 32) {
    c.save(); c.translate(x, y); if (rot) c.rotate(rot);
    box(0, 0, w, h, r, bg, shadow);
    c.save(); rr(c, 0, 0, w, h, Math.min(r, w / 2, h / 2)); c.clip(); if (paint) paint(w, h); c.restore();
    c.restore();
  }
  function discAt(x, y, r, key, mode = 'cover', sc = 1) {
    if (sc <= 0) return;
    c.save(); c.translate(x, y); c.scale(sc, sc);
    c.save(); c.shadowColor = 'rgba(24,12,44,.30)'; c.shadowBlur = 46; c.shadowOffsetY = 24;
    c.fillStyle = '#fff'; c.beginPath(); c.arc(0, 0, r, 0, Math.PI * 2); c.fill(); c.restore();
    c.save(); c.beginPath(); c.arc(0, 0, r - 12, 0, Math.PI * 2); c.clip();
    c.fillStyle = '#fff'; c.fillRect(-r, -r, r * 2, r * 2);
    if (mode === 'contain') contain(c, I[key], 0, 0, (r - 12) * 1.55, (r - 12) * 1.3);
    else cover(c, I[key], 0, 0, (r - 12) * 2, (r - 12) * 2, 1);
    c.restore(); c.restore();
  }
  function column(x, base, w, h, fill, stroke) {
    if (h < 6) return;
    c.save();
    c.fillStyle = fill; c.beginPath(); c.roundRect(x - w / 2, base - h, w, h, Math.min(w / 2, 36)); c.fill();
    c.strokeStyle = stroke; c.lineWidth = 6; c.stroke();
    c.restore();
  }
  function arrow(x1, y1, x2, y2, p, color, w) {
    if (p <= 0) return;
    c.save(); c.strokeStyle = color; c.fillStyle = color; c.lineWidth = w; c.lineCap = 'round';
    const ex = x1 + (x2 - x1) * p, ey = y1 + (y2 - y1) * p;
    c.beginPath(); c.moveTo(x1, y1); c.lineTo(ex, ey); c.stroke();
    if (p > .55) {
      const a = Math.atan2(y2 - y1, x2 - x1);
      c.save(); c.translate(ex, ey); c.rotate(a);
      c.beginPath(); c.moveTo(w * .5, 0); c.lineTo(-w * 1.5, -w * 1.15); c.lineTo(-w * 1.5, w * 1.15); c.closePath(); c.fill();
      c.restore();
    }
    c.restore();
  }
  function chip(x, y, label, bg, fg, p = 1, size = 40) {
    if (p <= .02) return;
    c.save(); c.translate(x, y); const s = .82 + .18 * Math.min(1, p); c.scale(s, s); c.globalAlpha = clamp(p * 1.4);
    const w = measure(label, size, 600) + 72, h = size * 1.85;
    box(0, 0, w, h, h / 2, bg, 20);
    txt(label, 0, size * .05, size, fg, 600);
    c.restore();
  }
  function hatch(x, y, w, h, alpha = .16) {
    c.save(); rr(c, x, y, w, h, 0); c.clip();
    c.strokeStyle = 'rgba(255,255,255,' + alpha + ')'; c.lineWidth = 18;
    for (let i = -w - h; i < w + h; i += 54) { c.beginPath(); c.moveTo(x - w / 2 + i, y - h / 2); c.lineTo(x - w / 2 + i + h, y + h / 2); c.stroke(); }
    c.restore();
  }
  // A drawn PET bottle: x centre, baseY the bottom, h the height in pixels.
  function petBottle(x, baseY, w, h, fill, label) {
    if (h < 20) return;
    c.save(); c.translate(x, baseY);
    c.save(); c.fillStyle = 'rgba(20,10,40,.16)'; c.beginPath(); c.ellipse(0, 8, w * .56, w * .11, 0, 0, 7); c.fill(); c.restore();
    const nw = w * .42, nh = Math.min(h * .16, 54), sh = Math.min(h * .1, 42);
    c.beginPath();
    c.moveTo(-w / 2, 0);
    c.lineTo(-w / 2, -h + nh + sh);
    c.quadraticCurveTo(-w / 2, -h + nh + sh * .25, -nw / 2, -h + nh);
    c.lineTo(-nw / 2, -h);
    c.lineTo(nw / 2, -h);
    c.lineTo(nw / 2, -h + nh);
    c.quadraticCurveTo(w / 2, -h + nh + sh * .25, w / 2, -h + nh + sh);
    c.lineTo(w / 2, 0);
    c.closePath();
    const g = c.createLinearGradient(-w / 2, 0, w / 2, 0);
    g.addColorStop(0, 'rgba(255,255,255,.92)'); g.addColorStop(.3, fill); g.addColorStop(.78, fill); g.addColorStop(1, 'rgba(255,255,255,.72)');
    c.fillStyle = g; c.fill();
    c.strokeStyle = 'rgba(24,18,60,.28)'; c.lineWidth = 5; c.stroke();
    if (label && h > 120) {
      const lh = Math.min(h * .26, w * .9);
      c.fillStyle = 'rgba(255,255,255,.92)';
      c.fillRect(-w / 2 + 4, -h * .62, w - 8, lh);
      txt(label, 0, -h * .62 + lh / 2, Math.min(w * .3, 34), INK, 700);
    }
    c.fillStyle = 'rgba(255,255,255,.85)';
    c.fillRect(-nw / 2, -h - 4, nw, 12);
    // glass sheen
    c.fillStyle = 'rgba(255,255,255,.36)';
    c.fillRect(-w / 2 + w * .13, -h * .8, w * .08, h * .62);
    c.restore();
  }
  function halo(x, y, r, color = 'rgba(255,255,255,.16)') {
    c.save(); c.fillStyle = color; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill(); c.restore();
  }

  // ---------------------------------------------------------------- the narration, phrase by phrase
  // say = spoken words (must match work/voice/script.txt); cap = what the viewer reads.
  const NARR = [
    { say: 'Coca-Cola versus Pepsi.', cap: ['coca-cola', '× pepsi'] },
    { say: 'Two cola giants,', cap: ['two cola giants,'] },
    { say: 'one Nigerian shelf,', cap: ['one nigerian shelf,'] },
    { say: 'and a fight that has never stopped.', cap: ['and a fight that', 'never stopped.'] },

    { say: 'But if you only know the headline,', cap: ['but if you only', 'know the headline,'] },
    { say: 'you are missing the real story.', cap: ['you’re missing', 'the real story.'] },
    { say: 'This was never a popularity contest.', cap: ['this was never', 'a popularity contest.'] },
    { say: 'It is a price war,', cap: ['it’s a price war,'] },
    { say: 'fought bottle by bottle, naira by naira,', cap: ['bottle by bottle,', 'naira by naira,'] },
    { say: 'for every fridge in Nigeria.', cap: ['for every fridge', 'in nigeria.'] },

    { say: 'Coca-Cola got here first.', cap: ['coca-cola', 'got here first.'] },
    { say: 'In nineteen fifty-one, the Nigerian Bottling Company began filling Coke bottles in Nigeria.', cap: ['1951: nbc starts', 'bottling coke', 'in nigeria.'] },
    { say: 'Pepsi arrived nine years later, in nineteen sixty, through Seven-Up.', cap: ['1960: pepsi arrives', 'nine years later,', 'through 7up.'] },

    { say: 'So how does a newcomer break in?', cap: ['so how does', 'a newcomer', 'break in?'] },
    { say: 'You hit the price point shoppers actually buy.', cap: ['you hit the price', 'point shoppers', 'actually buy.'] },
    { say: 'That is the pattern this whole war follows:', cap: ['that’s the pattern', 'this whole war', 'follows:'] },
    { say: 'one company moves, and the other answers.', cap: ['one company moves,', 'the other answers.'] },

    { say: 'In July, twenty seventeen, Pepsi cut its fifty centilitre bottle', cap: ['july 2017:', 'pepsi cuts 50 cl'] },
    { say: 'from a hundred and twenty naira to a hundred.', cap: ['₦120 → ₦100'] },
    { say: 'Coca-Cola did not cut its price.', cap: ['coke doesn’t', 'cut the price.'] },
    { say: 'It cut the bottle:', cap: ['it cuts', 'the bottle:'] },
    { say: 'thirty five centilitres, for the same hundred naira.', cap: ['35 cl', 'for the same ₦100.'] },

    { say: 'By September, twenty nineteen, Coca-Cola moved the other way,', cap: ['september 2019:', 'coke moves', 'the other way,'] },
    { say: 'fifty centilitres for a hundred naira.', cap: ['50 cl', 'for ₦100.'] },
    { say: 'And in twenty twenty, Pepsi matched it,', cap: ['2020: pepsi', 'matches it,'] },
    { say: 'sixty centilitres down to fifty.', cap: ['60 cl → 50 cl.'] },

    { say: 'Look at what a hundred naira actually buys.', cap: ['look at what', '₦100 actually buys.'] },
    { say: 'Fifty centilitres is two hundred naira a litre.', cap: ['50 cl =', '₦200 a litre.'] },
    { say: 'Sixty centilitres is about a hundred and sixty seven naira a litre.', cap: ['60 cl ≈', '₦167 a litre.'] },
    { say: 'Whoever gives you more liquid for that one coin wins the shelf.', cap: ['more liquid,', 'same coin —', 'wins the shelf.'] },

    { say: 'And while the two giants watched each other,', cap: ['and while the', 'giants watched', 'each other,'] },
    { say: 'a new war opened from below.', cap: ['a new war', 'opened from below.'] },
    { say: 'Biggie and Big Cola pushed bigger bottles at lower prices.', cap: ['bigi & big cola:', 'bigger bottles,', 'lower prices.'] },
    { say: "By twenty nineteen, Pepsi's own boss was warning staff about the challenger brands.", cap: ['by 2019, pepsi’s', 'own boss warned', 'staff about the', '“b” brands.'] },
    { say: 'The fight moved from brand to value.', cap: ['the fight moved', 'from brand', 'to value.'] },

    { say: 'Then the regulator stepped in.', cap: ['then the regulator', 'steps in.'] },
    { say: "In July, twenty twenty-four, Nigeria's Federal Competition and Consumer Protection Commission ruled", cap: ['july 2024:', 'the fccpc ruled'] },
    { say: "that Coca-Cola's Less Sugar label misled shoppers,", cap: ['coke’s “less sugar”', 'label misled', 'shoppers,'] },
    { say: 'and fined N B C a hundred and ninety million naira.', cap: ['fined nbc', '₦190 million.'] },
    { say: 'In twenty twenty-five, the tribunal upheld it.', cap: ['2025: upheld.'] },

    { say: 'So who actually wins?', cap: ['so, who', 'actually wins?'] },
    { say: 'Euromonitor names Coca-Cola Nigeria as the leading company.', cap: ['euromonitor:', 'coca-cola leads.'] },
    { say: 'But no public data gives the exact Coke versus Pepsi split.', cap: ['but no public data', 'gives the exact split.'] },
    { say: 'One research estimate puts Coca-Cola, Fanta and Pepsi together at about seventy percent of demand.', cap: ['one estimate:', 'coke + fanta + pepsi', '≈ 70% of demand.'] },
    { say: 'That is three brands, not two.', cap: ['three brands,', 'not two.'] },
    { say: 'And Pepsi never left.', cap: ['and pepsi', 'never left.'] },
    { say: 'The war did not end.', cap: ['the war', 'never ended.'] },
    { say: 'It just moved to the shelf.', cap: ['it just moved', 'to the shelf.'] }
  ];

  // ---------------------------------------------------------------- timeline
  const norm = s => s.toLowerCase().replace(/[^a-z0-9]/g, '');
  let P = [], TOTAL = 0, END_T = 0;

  function finish(lastSpeechEnd) {
    for (let i = 0; i < P.length; i++) P[i].e = (i + 1 < P.length) ? P[i + 1].t : lastSpeechEnd;
    END_T = lastSpeechEnd + .5;
    TOTAL = END_T + 3.7;
    SECTIONS.forEach(s => { s.t = P[s.p] ? P[s.p].t : 0; });
    if (bar) { bar.max = TOTAL.toFixed(2); bar.step = .01; }
  }

  function estimateTimeline() {
    let acc = .12;
    P = NARR.map(ph => {
      const d = Math.max(.7, ph.say.replace(/[^a-zA-Z ]/g, '').length / 15.5);
      const p = { t: acc, e: acc + d, cap: ph.cap, wt: null };
      acc += d; return p;
    });
    finish(acc);
  }

  function buildFromWords(words) {
    const mine = [];
    NARR.forEach((ph, pi) => ph.say.split(/\s+/).forEach(raw => { const w = norm(raw); if (w) mine.push({ w, pi }); }));
    const tts = (words || []).map(([a, b, w]) => ({ a, b, w: norm(String(w)) })).filter(x => x.w);
    const times = new Array(mine.length).fill(null);
    let j = 0;
    for (let i = 0; i < mine.length; i++) {
      const target = mine[i].w;
      let found = -1, fend = -1;
      for (let k = j; k < Math.min(tts.length, j + 10); k++) {
        let acc = '';
        for (let m = k; m < Math.min(tts.length, k + 5); m++) {
          acc += tts[m].w;
          if (acc === target) { found = k; fend = m; break; }
          if (acc.length > target.length) break;
        }
        if (found >= 0) break;
      }
      if (found >= 0) { times[i] = tts[found].a; j = fend + 1; }
    }
    const known = times.map((v, i) => v === null ? -1 : i).filter(i => i >= 0);
    if (known.length < mine.length * .5) return false;
    for (let i = 0; i < times.length; i++) {
      if (times[i] !== null) continue;
      let lo = -1, hi = -1;
      for (let k = i - 1; k >= 0; k--) if (times[k] !== null) { lo = k; break; }
      for (let k = i + 1; k < times.length; k++) if (times[k] !== null) { hi = k; break; }
      if (lo >= 0 && hi >= 0) times[i] = times[lo] + (times[hi] - times[lo]) * (i - lo) / (hi - lo);
      else if (lo >= 0) times[i] = times[lo];
      else times[i] = times[hi];
    }
    let wi = 0, prev = .05;
    P = NARR.map((ph, i) => {
      const n = ph.say.split(/\s+/).map(norm).filter(Boolean).length;
      const wt = times.slice(wi, wi + n);
      wi += n;
      const st = Math.max(prev + .12, wt[0] === null || wt[0] === undefined ? prev + .3 : wt[0]);
      prev = st;
      return { t: st, e: st + 1, cap: ph.cap, wt };
    });
    const lastWordEnd = tts[tts.length - 1].b || (P[P.length - 1].t + 1);
    finish(lastWordEnd);
    return true;
  }

  // ---------------------------------------------------------------- sections & acts
  const SECTIONS = [
    { p: 0, bg: '#f8ca9d', fg: INK, act: actHook },
    { p: 4, bg: '#3f39bd', fg: '#ffffff', act: actPremise },
    { p: 10, bg: '#f5c965', fg: INK, act: actOrigin },
    { p: 13, bg: '#2b2670', fg: '#ffffff', act: actPattern },
    { p: 17, bg: '#e76232', fg: '#ffffff', act: actCut },
    { p: 19, bg: '#2f2a79', fg: '#ffffff', act: actAnswer },
    { p: 22, bg: '#a9dcc8', fg: '#1d3a30', act: actMatch },
    { p: 26, bg: '#413bbb', fg: '#ffffff', act: actValue },
    { p: 30, bg: '#b3d1e3', fg: '#1c2a46', act: actBelow },
    { p: 33, bg: '#f5c965', fg: INK, act: actBrands },
    { p: 35, bg: '#201b55', fg: '#ffffff', act: actRegulator },
    { p: 40, bg: '#e76232', fg: '#ffffff', act: actVerdict },
    { p: 43, bg: '#b3d1e3', fg: '#1c2a46', act: actData },
    { p: 45, bg: '#f8ca9d', fg: INK, act: actClose }
  ];

  // --- 0 · hook: the fight on the shelf, out on the Nigerian street
  function actHook(t, s) {
    const a = n => P[s.p + n].t;
    const a0 = a(0), a1 = a(1), a2 = a(2), a3 = a(3);
    halo(1430, 520, 430, 'rgba(255,255,255,.22)');
    const s0 = .78 + .22 * back((t - a0 + .1) / .85);
    photoAt('street', 1450, 560 + bob(t) * 2, 590, 810, -.05,
      -.6 * (1 - seg(t, a0, 1.1)) + .05 * Math.sin(t * .8), s0, 1.06, .5, .42);
    if (t > a1) {
      const s1 = .7 + .3 * back((t - a1) / .6);
      photoAt('hawker', 1070, 660 + bob(t, 1.3) * 3, 350, 470, .08,
        .55 * (1 - seg(t, a1, 1)) - .04 * Math.sin(t * .9), s1, 1.04, .5, .45);
    }
    if (t > a2) {
      const s2 = .7 + .3 * back((t - a2) / .6);
      photoAt('shop', 1730, 790 + bob(t, .8) * 2, 300, 400, .06,
        -.5 * (1 - seg(t, a2, 1)) + .04 * Math.sin(t), s2, 1.12, .42, .45);
    }
    const d0 = pop(t, a0 + .3);
    if (d0 > 0) discAt(1050, 322 + bob(t, 1.1) * 4, 124, 'coke', 'contain', d0);
    const d1 = pop(t, a0 + .55);
    if (d1 > 0) discAt(1752, 300 + bob(t, .9) * 4, 118, 'pepsi', 'cover', d1);
    const f = pop(t, a2 + .15);
    if (f > 0) {
      const w = 250;
      group(1410, 946 + 60 * (1 - f), -.03, 1, () => {
        box(0, 0, w, 92, 46, '#fff', 26);
        imgFit(I.flag, -w / 2 + 66, 0, 84, 56);
        txt('nigeria', 34, 2, 38, INK, 600);
      });
    }
    if (t > a3) {
      // the fight keeps going — a fast repeat arrow pulse between the two discs
      const p = seg(t, a3, .5);
      c.save(); c.globalAlpha = .8 * p; c.strokeStyle = '#e76232'; c.lineWidth = 12; c.lineCap = 'round';
      const a0x = 1180, a1x = 1620, yy = 470;
      c.beginPath(); c.moveTo(a0x, yy); c.quadraticCurveTo(1400, yy - 130, a1x, yy); c.stroke();
      c.restore();
    }
  }

  // --- 1 · premise: not a popularity contest — a price war
  function actPremise(t, s) {
    const a = n => P[s.p + n].t;
    const a4 = a(0), a5 = a(1), a6 = a(2), a7 = a(3), a8 = a(4), a9 = a(5);
    halo(1420, 520, 420, 'rgba(255,255,255,.14)');
    const out = seg(t, a8 - .1, .45);
    if (out < 1) {
      const pin = .78 + .22 * back((t - a4) / .6);
      group(1410 - 420 * out, 520, -.03 - .12 * out, pin, () => flat(0, 0, 660, 470, 44, '#ffffff', 0, (w, h) => {
        box(0, -h / 2 + 62, 250, 58, 29, '#ece8f8', 0);
        txt('headline · the news', 0, -h / 2 + 64, 30, '#6b638c', 600);
        txt('COKE or PEPSI?', 0, -78, 78, INK, 700);
        txt('who really rules the fridge?', 0, -14, 32, '#8b83a8', 500);
        for (let i = 0; i < 4; i++) box(-40, 62 + i * 42, 500 - (i % 3) * 96, 22, 11, '#e4def4', 0);
        const cross = seg(t, a6, .4);
        if (cross > 0) {
          c.save(); c.globalAlpha = cross; c.strokeStyle = '#e76232'; c.lineWidth = 18; c.lineCap = 'round';
          c.beginPath(); c.moveTo(-300, -78); c.lineTo(-300 + 600 * cross, -78); c.stroke(); c.restore();
          chip(0, 120, 'not a popularity contest', '#f5c965', INK, cross, 36);
        }
        if (t > a5) chip(0, h / 2 - 62, 'the real story', '#3f39bd', '#fff', seg(t, a5, .35), 36);
        if (t > a7) chip(0, h / 2 - 62, 'it’s a price war', '#e76232', '#fff', seg(t, a7, .35), 38);
      }));
    }
    const pin2 = pop(t, a8);
    const tagOut = 1 - seg(t, a9 - .15, .3);
    if (pin2 > 0 && tagOut > 0) {
      const tags = [
        [1140, 330, '-.09', '₦120', '#ffffff', INK],
        [1500, 280, '.07', '₦100', '#f5c965', INK],
        [1300, 620, '.05', '₦150', '#ffffff', INK],
        [1660, 600, '-.08', '₦100', '#e76232', '#fff']
      ];
      tags.forEach(([x, y, r, label, bg, fg], i) => {
        const sc = pop(t, a8 + i * .11) * tagOut;
        if (sc > 0.02) group(x, y + bob(t, 1 + i * .2) * 6, r, sc, () => tagShape(label, bg, fg, 300, 150));
      });
    }
    const sp = pop(t, a9);
    if (sp > 0) {
      halo(1410, 520, 330, 'rgba(255,255,255,.16)');
      photoAt('shop', 1410, 530 + bob(t) * 2, 560, 730, -.02, .07 * Math.sin(t * 1.1), .8 + .2 * sp, 1.15, .4, .42);
      chip(1410, 952, 'every fridge in nigeria', '#ffffff', INK, seg(t, a9 + .25, .4), 38);
    }
  }

  function tagShape(label, bg, fg, w, h) {
    c.save();
    c.beginPath();
    c.moveTo(-w / 2 + 30, -h / 2); c.lineTo(w / 2 - 46, -h / 2);
    c.lineTo(w / 2, 0); c.lineTo(w / 2 - 46, h / 2); c.lineTo(-w / 2 + 30, h / 2);
    c.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - 30);
    c.lineTo(-w / 2, -h / 2 + 30); c.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + 30, -h / 2);
    c.closePath();
    c.fillStyle = bg; c.fill();
    c.strokeStyle = 'rgba(20,10,40,.12)'; c.lineWidth = 6; c.stroke();
    c.fillStyle = 'rgba(20,10,40,.22)'; c.beginPath(); c.arc(w / 2 - 76, 0, 16, 0, 7); c.fill();
    txt(label, -22, 4, Math.min(h * .62, w * .34), fg, 700);
    c.restore();
  }

  // --- 2 · origin: 1951, then 1960 through Seven-Up
  function actOrigin(t, s) {
    const a = n => P[s.p + n].t;
    const a10 = a(0), a11 = a(1), a12 = a(2);
    halo(1410, 520, 430, 'rgba(255,255,255,.24)');
    const rp = seg(t, a10, .7);
    if (rp > 0) {
      c.save(); c.strokeStyle = INK; c.lineWidth = 16; c.lineCap = 'round';
      c.beginPath(); c.moveTo(1040, 892); c.lineTo(1040 + 760 * rp, 892); c.stroke(); c.restore();
    }
    const p1 = pop(t, a10 + .05);
    if (p1 > 0) {
      photoAt('plant', 1250, 520 + bob(t) * 2, 470, 560, -.04, .06 * Math.sin(t), .78 + .22 * p1, 1.06);
      if (t > a11) {
        group(1250, 560, 0, 1, () => {
          box(0, 0, 330, 96, 48, '#ffffff', 30);
          txt('1951 · nbc begins', 0, 2, 34, INK, 600);
        });
      }
      c.fillStyle = INK; c.beginPath(); c.arc(1250, 892, 26 * Math.min(1, p1), 0, 7); c.fill();
      txt('1951', 1250, 966, 54, INK, 700);
    }
    if (t > a12) {
      const p2 = pop(t, a12);
      group(1640, 400, .03, p2, () => logoCard('logo7up', 250, 250, .1 * Math.sin(t)));
      discAt(1680, 660, 118, 'pepsi', 'cover', p2);
      c.fillStyle = INK; c.beginPath(); c.arc(1680, 892, 26, 0, 7); c.fill();
      txt('1960', 1680, 966, 54, INK, 700);
      chip(1450, 780, 'nine years later', INK, '#fff', seg(t, a12 + .15, .4), 34);
    }
    const mp = pop(t, a10 + .3);
    if (mp > 0) {
      group(1720, 214, 0, mp * .9, () => {
        c.save(); c.shadowColor = 'rgba(20,10,40,.2)'; c.shadowBlur = 30; c.shadowOffsetY = 14;
        c.fillStyle = '#ffffff'; c.beginPath(); c.arc(0, 0, 112, 0, Math.PI * 2); c.fill(); c.restore();
        c.save(); c.beginPath(); c.arc(0, 0, 102, 0, Math.PI * 2); c.clip();
        contain(c, I.map, 0, -26, 290, 290); c.restore();
        txt('nigeria', 0, 82, 30, INK, 700);
      });
    }
  }

  // --- 3 · the pattern: hit the price point, then move and answer
  function actPattern(t, s) {
    const a = n => P[s.p + n].t;
    const a13 = a(0), a14 = a(1), a15 = a(2), a16 = a(3);
    halo(1410, 500, 420, 'rgba(255,255,255,.12)');
    // phase 1: the shelf and the newcomer who wants a place on it
    const out1 = 1 - seg(t, a14 - .15, .35);
    if (out1 > 0) {
      const pin = seg(t, a13, .6) * out1;
      c.save(); c.globalAlpha = .55 * pin; c.strokeStyle = '#ffffff'; c.lineWidth = 10; c.lineCap = 'round';
      c.beginPath(); c.moveTo(1040, 800); c.lineTo(1820, 800); c.stroke();
      for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(1090 + i * 200, 800); c.lineTo(1090 + i * 200, 880); c.stroke(); }
      c.restore();
      const np = pop(t, a13) * out1;
      if (np > 0) {
        const rise = ease((t - a14) / .7);
        group(1400, 720 - 240 * rise, -.03, (.8 + .2 * np) * Math.max(.5, out1), () => {
          flat(0, 0, 340, 200, 34, '#ffffff', 0, () => {
            txt('new brand', 0, -30, 46, INK, 700);
            txt('wants this shelf', 0, 32, 30, '#7b739b', 500);
          });
        });
      }
    }
    // phase 2: the price point is the door in
    const out2 = 1 - seg(t, a15 - .15, .35);
    const hp = pop(t, a14);
    if (hp > 0 && out2 > 0) {
      halo(1420, 430, 150 + 30 * Math.sin(t * 3), 'rgba(255,255,255,.14)');
      group(1420, 430, 0, hp * out2, () => {
        c.save(); c.strokeStyle = '#f5c965'; c.lineWidth = 12; c.beginPath(); c.arc(0, 0, 150, 0, 7); c.stroke();
        c.beginPath(); c.arc(0, 0, 104, 0, 7); c.stroke(); c.restore();
        txt('₦100', 0, 4, 104, '#ffffff', 700);
      });
      chip(1420, 630, 'the price point', '#f5c965', INK, seg(t, a14 + .3, .4) * out2, 40);
      arrow(1060, 430, 1230, 430, seg(t, a14 + .2, .5) * out2, '#f5c965', 14);
    }
    // phase 3: and then the war is move, answer, move, answer
    if (t > a15) {
      const w = pop(t, a15);
      discAt(1230, 430, 122, 'logocoke', 'contain', .8 + .2 * w);
      discAt(1620, 430, 122, 'pepsi', 'cover', .8 + .2 * w);
      const p = seg(t, a16, .5);
      arrow(1385, 384, 1470, 384, p, '#f5c965', 14);
      arrow(1470, 478, 1385, 478, seg(t, a16 + .35, .5), '#a9dcc8', 14);
      chip(1426, 322, 'move', '#f5c965', INK, seg(t, a16 + .1, .4), 36);
      chip(1426, 546, 'answer', '#a9dcc8', INK, seg(t, a16 + .45, .4), 36);
    }
  }

  // --- 4 · July 2017: Pepsi cuts the price
  function actCut(t, s) {
    const a = n => P[s.p + n].t;
    const a17 = a(0), a18 = a(1);
    halo(1410, 520, 430, 'rgba(255,255,255,.14)');
    const pin = .78 + .22 * pop(t, a17);
    group(1400, 540, -.04, pin, () => flat(0, 0, 700, 590, 56, '#ffffff', 0, (w, h) => {
      box(0, -h / 2 + 76, 420, 84, 42, '#2f2a79', 0);
      txt('pepsi · 50 cl', 0, -h / 2 + 78, 40, '#ffffff', 600);
      txt('₦120', -170, 10, 122, '#b6afc9', 700);
      txt('₦100', 176, 10, 122, '#d9432a', 700);
      const sp = seg(t, a18, .55);
      if (sp > 0) {
        c.save(); c.strokeStyle = '#d9432a'; c.lineWidth = 15; c.lineCap = 'round';
        c.beginPath(); c.moveTo(-340, 8); c.lineTo(-340 + 330 * sp, 8); c.stroke(); c.restore();
      }
      txt('july 2017', 0, 216, 44, '#8a83a3', 600);
    }));
    discAt(1740, 232, 104, 'pepsi', 'cover', pop(t, a17 + .3));
  }

  // --- 5 · Coke's answer: the price stays, the bottle shrinks
  function actAnswer(t, s) {
    const a = n => P[s.p + n].t;
    const a19 = a(0), a20 = a(1), a21 = a(2);
    halo(1410, 520, 430, 'rgba(255,255,255,.14)');
    const pin = .78 + .22 * pop(t, a19);
    group(1120, 270, -.03, pin, () => flat(0, 0, 330, 160, 42, '#ffffff', 0, () => {
      txt('price stays', 0, -26, 34, '#8a83a3', 600);
      txt('₦100', 0, 30, 78, '#d9432a', 700);
    }));
    // the bottle: 50 cl shrinks to 35 cl when Coke answers
    const show = pop(t, a20);
    if (show > 0) {
      const shrink = ease((t - a20 - .35) / .9);
      const cl = 50 - 15 * shrink;
      const hpx = cl * 11.5 * Math.min(1, show);
      // ghost of the old 50 cl bottle beside the shrinking one
      c.save(); c.globalAlpha = .45 * Math.min(1, show);
      petBottle(1210, 880, 190, 50 * 11.5, 'rgba(255,255,255,.95)', '');
      c.restore();
      c.save(); c.globalAlpha = .28; c.strokeStyle = '#ffffff'; c.lineWidth = 8;
      c.setLineDash([16, 16]);
      c.beginPath(); c.moveTo(1330, 880 - 50 * 11.5); c.lineTo(1640, 880 - 50 * 11.5); c.stroke(); c.restore();
      petBottle(1490, 880, 220, hpx, 'rgba(255,255,255,.95)', '');
      txt(Math.round(cl) + ' cl', 1490, 880 - hpx - 62, 82, '#ffffff', 700);
      chip(1400, 962, 'for the same ₦100', '#f5c965', INK, seg(t, a21, .4), 38);
    }
  }

  // --- 6 · 2019–2020: Coke moves up, Pepsi matches by shrinking back
  function actMatch(t, s) {
    const a = n => P[s.p + n].t;
    const a22 = a(0), a23 = a(1), a24 = a(2), a25 = a(3);
    const base = 830, per = 9;
    c.save(); c.setLineDash([16, 16]); c.strokeStyle = 'rgba(29,58,48,.35)'; c.lineWidth = 5;
    c.beginPath(); c.moveTo(1040, base - 60 * per); c.lineTo(1820, base - 60 * per); c.stroke(); c.restore();
    txt('60 cl', 1030, base - 60 * per, 36, 'rgba(29,58,48,.62)', 600, 'right');

    const g1 = pop(t, a22);
    if (g1 > 0) {
      const grow = ease((t - a22 - .2) / .8);
      const cl = 35 + 15 * grow;
      const hC = cl * per * .92 * Math.min(1, g1);
      column(1190, base, 190, hC, 'rgba(255,255,255,.82)', '#1d3a30');
      txt(Math.round(cl) + ' cl', 1190, base - hC - 48, 56, '#1d3a30', 700);
      chip(1150, base + 74, 'coke · sept 2019', '#ffffff', '#1d3a30', g1, 32);
    }
    const g2 = pop(t, a24);
    if (g2 > 0) {
      const shrink = ease((t - a24 - .25) / .9);
      const cl = 60 - 10 * shrink;
      const hP = cl * per * .92 * Math.min(1, g2);
      column(1610, base, 190, hP, 'rgba(255,255,255,.82)', '#1d3a30');
      txt(Math.round(cl) + ' cl', 1610, base - hP - 48, 56, '#1d3a30', 700);
      chip(1660, base + 74, 'pepsi · 2020', '#ffffff', '#1d3a30', g2, 32);
    }
    if (t > a25) chip(1400, 196, 'both settle at 50 cl for ₦100', '#1d3a30', '#ffffff', seg(t, a25 + .1, .4), 36);
  }

  // --- 7 · what ₦100 actually buys: price per litre
  function actValue(t, s) {
    const a = n => P[s.p + n].t;
    const a26 = a(0), a27 = a(1), a28 = a(2), a29 = a(3);
    halo(1410, 500, 430, 'rgba(255,255,255,.12)');
    const cp = pop(t, a26);
    if (cp > 0) {
      group(1410, 220, -.02, cp, () => flat(0, 0, 380, 150, 42, '#ffffff', 0, () => {
        txt('one coin · ₦100', 0, 4, 50, INK, 700);
      }));
    }
    const p1 = pop(t, a27);
    if (p1 > 0) {
      group(1210, 610, -.02, .8 + .2 * p1, () => flat(0, 0, 400, 470, 44, '#ffffff', 0, (w, h) => {
        petBottle(-88, 56, 122, 250, 'rgba(86,66,200,.85)', '50 cl');
        petBottle(88, 56, 122, 250, 'rgba(86,66,200,.85)', '50 cl');
        txt('= 1 litre', 0, 112, 34, '#8b83a8', 600);
        txt('₦200 / L', 0, 178, 58, INK, 700);
      }));
    }
    const p2 = pop(t, a28);
    if (p2 > 0) {
      const hi = seg(t, a29, .45);
      group(1640, 610, .02, .8 + .2 * p2, () => flat(0, 0, 400, 470, 44, hi > .5 ? '#f5c965' : '#ffffff', 0, (w, h) => {
        petBottle(0, 56, 138, 290, 'rgba(86,66,200,.85)', '60 cl');
        txt('100 ÷ 0.6 litres', 0, 112, 30, '#6b638c', 600);
        txt('₦167 / L', 0, 178, 58, INK, 700);
      }));
    }
    if (t > a29) chip(1410, 966, 'more liquid for the same coin wins the shelf', '#f5c965', INK, seg(t, a29 + .2, .4), 36);
  }

  // --- 8 · attack from below: Bigi and Big Cola
  function actBelow(t, s) {
    const a = n => P[s.p + n].t;
    const a30 = a(0), a31 = a(1), a32 = a(2);
    halo(1410, 500, 430, 'rgba(255,255,255,.3)');
    const g = pop(t, a30);
    if (g > 0) {
      discAt(1230, 280, 112, 'logocoke', 'contain', .82 + .18 * g);
      discAt(1600, 280, 112, 'pepsi', 'cover', .82 + .18 * g);
      arrow(1360, 260, 1470, 260, seg(t, a31, .5), INK, 12);
      arrow(1470, 320, 1360, 320, seg(t, a31 + .25, .5), INK, 12);
    }
    if (t > a31) {
      const r = pop(t, a31);
      const lay = seg(t, a32, .45);          // the value brands push the giants to the sides
      const hx = 1180 - 130 * lay, sx = 1700 + 90 * lay, sy = 700 + 40 * lay;
      group(hx, 700 + 250 * (1 - r) + 40 * lay, -.045, 1 - .2 * lay, () => photo('hawker', 330, 450, .3 * Math.sin(t * 1.2), 1.05, .5, .45));
      group(sx, 700 + 250 * (1 - r) + 40 * lay, .04, 1 - .22 * lay, () => photo('shop', 280, 380, -.3 * Math.sin(t * 1.2), 1.1, .42, .45));
    }
    const p = pop(t, a32);
    if (p > 0) {
      group(1420, 520, -.02, .8 + .2 * p, () => photo('bigcola', 500, 340, .08 * Math.sin(t * 1.1), 1.05));
      chip(1420, 760, 'bigi & big cola: bigger, cheaper', '#ffffff', INK, seg(t, a32 + .2, .4), 34);
    }
  }

  // --- 9 · the warning shot and the move from brand to value
  function actBrands(t, s) {
    const a = n => P[s.p + n].t;
    const a33 = a(0), a34 = a(1);
    halo(1410, 480, 420, 'rgba(255,255,255,.3)');
    const pin = .78 + .22 * pop(t, a33);
    group(1410, 450, -.03, pin, () => flat(0, 0, 700, 500, 44, '#ffffff', 0, (w, h) => {
      box(0, -h / 2 + 62, 300, 56, 28, '#f0ead8', 0);
      txt('businessday · nov 2019', 0, -h / 2 + 64, 28, '#7b739b', 600);
      txt('“pepsi’s own boss', 0, -78, 50, INK, 700);
      txt('warned staff', 0, -14, 50, INK, 700);
      txt('about the “b” brands”', 0, 52, 50, '#d9432a', 700);
      box(-120, 150, 380, 22, 11, '#e4def4', 0);
      box(-60, 192, 260, 22, 11, '#e4def4', 0);
    }));
    const p = pop(t, a34);
    if (p > 0) {
      group(1410, 920, 0, .86 + .14 * p, () => {
        box(0, 0, 600, 116, 58, INK, 28);
        txt('brand', -200, 4, 48, '#ffffff', 600);
        txt('→', -24, 0, 56, '#f5c965', 700);
        txt('value', 190, 4, 48, '#f5c965', 700);
      });
    }
  }

  // --- 10 · the regulator: FCCPC order, ₦190m, upheld 2025
  function actRegulator(t, s) {
    const a = n => P[s.p + n].t;
    const a35 = a(0), a36 = a(1), a37 = a(2), a38 = a(3), a39 = a(4);
    halo(1410, 512, 430, 'rgba(255,255,255,.1)');
    const pin = .88 + .12 * pop(t, a35);
    if (t < a35) return;
    group(1340, 512, .012 * Math.sin(t * 1.2), pin, () => flat(0, 0, 640, 800, 42, '#ffffff', 0, (w, h) => {
      c.fillStyle = '#201b55'; c.fillRect(-w / 2, -h / 2, w, 156);
      imgFit(I.flag, -w / 2 + 86, -h / 2 + 78, 88, 58);
      txt('FCCPC · FINAL ORDER', 34, -h / 2 + 80, 38, '#ffffff', 600);
      box(0, -h / 2 + 214, 330, 74, 37, '#ece8fa', 0);
      txt('29 july 2024', 0, -h / 2 + 218, 36, INK, 600);
      for (let i = 0; i < 5; i++) box(-56 + (i % 2) * 34, -78 + i * 66, 470 - (i % 3) * 84, 26, 13, '#e0daf0', 0);
      const ls = seg(t, a37, .4);
      if (ls > 0) {
        box(-20, 250, 420, 96, 26, '#fdece7', 0);
        txt('“less sugar”', 0, 250, 46, '#d9432a', 700);
        c.save(); c.globalAlpha = ls; c.strokeStyle = '#d9432a'; c.lineWidth = 12; c.lineCap = 'round';
        c.beginPath(); c.moveTo(-190, 250); c.lineTo(-190 + 380 * ls, 250); c.stroke(); c.restore();
      }
      txt('NBC', -196, 330, 40, '#d9432a', 700);
      txt('Ltd', -196, 372, 30, '#d9432a', 600);
    }));
    const sp = pop(t, a38);
    if (sp > 0) {
      group(1650, 640, -.14, sp, () => {
        c.save(); c.strokeStyle = '#d9432a'; c.lineWidth = 16; c.beginPath(); c.arc(0, 0, 190, 0, Math.PI * 2); c.stroke();
        c.fillStyle = 'rgba(32,27,85,.9)'; c.beginPath(); c.arc(0, 0, 172, 0, 7); c.fill(); c.restore();
        txt('₦190m', 0, -12, 84, '#ffffff', 700); txt('fine', 0, 80, 44, '#f5c965', 600);
      });
    }
    const up = pop(t, a39);
    if (up > 0) chip(1330, 972, 'upheld on appeal · 2025', '#1f8f5f', '#ffffff', up, 38);
  }

  // --- 11 · the verdict: Coke leads, no public split
  function actVerdict(t, s) {
    const a = n => P[s.p + n].t;
    const a40 = a(0), a41 = a(1), a42 = a(2);
    halo(1410, 512, 430, 'rgba(255,255,255,.14)');
    if (t < a41) {
      const q = pop(t, a40);
      if (q > 0) group(1410, 512, 0, .8 + .2 * q, () => flat(0, 0, 360, 420, 52, '#2f2a79', 0, () => {
        txt('?', 0, 6, 250, '#ffffff', 700);
      }));
      return;
    }
    const t1 = pop(t, a41);
    if (t1 > 0) {
      group(1210, 490, -.04, .78 + .22 * t1, () => logoCard('logocoke', 300, 360));
      chip(1210, 716, 'leads', '#f5c965', INK, (t1 - .4) / .6, 42);
    }
    const t2 = pop(t, a42);
    if (t2 > 0) {
      group(1620, 490, 0, .78 + .22 * t2, () => flat(0, 0, 300, 360, 48, '#2f2a79', 0, (w, h) => {
        hatch(0, 0, w - 10, h - 10);
        txt('?', 0, 2, 200, '#ffffff', 700);
      }));
      chip(1620, 716, 'exact split?', '#ffffff', INK, (t2 - .4) / .6, 38);
    }
    chip(1415, 190, 'euromonitor · public summary', '#ffffff', INK, seg(t, a41 + .5, .4), 32);
  }

  // --- 12 · what the data shows: three brands, not two
  function actData(t, s) {
    const a = n => P[s.p + n].t;
    const a43 = a(0), a44 = a(1);
    halo(1410, 520, 430, 'rgba(255,255,255,.3)');
    const pin = .82 + .18 * pop(t, a43);
    if (pin > 0) {
      const barW = 640, barH = 120, bx = 1410, by = 470;
      const grow = ease((t - a43) / .8);
      c.save(); c.translate(bx, by); c.scale(pin, pin);
      box(0, 0, barW, barH, 30, 'rgba(255,255,255,.75)', 26);
      c.save(); rr(c, 0, 0, barW, barH, 30); c.clip();
      c.fillStyle = '#2f2a79'; c.fillRect(-barW / 2, -barH / 2, barW * .7 * grow, barH);
      c.restore();
      c.restore();
      if (grow > .35) group(bx, by, 0, 1, () => {
        txt('≈ 70%', -barW * .15, 4, 64, '#ffffff', 700);
      });
      chip(bx, by - 130, 'coke + fanta + pepsi · of 2024 demand', '#ffffff', INK, seg(t, a43 + .5, .4), 32);
      chip(bx, by + 130, 'one estimate · not a two-brand split', '#f5c965', INK, seg(t, a43 + .8, .4), 30);
    }
    const p2 = pop(t, a44);
    if (p2 > 0) {
      discAt(1210, 760, 96, 'coke', 'contain', .8 + .2 * p2);
      discAt(1440, 760, 96, 'pepsi', 'cover', .8 + .2 * p2);
      const fp = pop(t, a44 + .25);
      if (fp > 0) group(1670, 760, 0, .8 + .2 * fp, () => {
        c.save(); c.fillStyle = '#f28c28'; c.beginPath(); c.arc(0, 0, 96, 0, 7); c.fill();
        c.strokeStyle = '#ffffff'; c.lineWidth = 10; c.stroke(); c.restore();
        txt('fanta', 0, 4, 42, '#ffffff', 700);
      });
      chip(1410, 920, 'three brands, not two', '#ffffff', INK, (p2 - .3) / .6, 38);
    }
  }

  // --- 13 · close and end card
  function actClose(t, s) {
    const a = n => P[s.p + n].t;
    const a45 = a(0), a46 = a(1), a47 = a(2);
    if (t < END_T) {
      halo(1410, 512, 430, 'rgba(255,255,255,.3)');
      const p = pop(t, a45);
      if (p > 0) {
        photoAt('table', 1250, 520 + bob(t) * 2, 460, 420, -.03, .07 * Math.sin(t), .8 + .2 * p, 1.05);
        photoAt('shop', 1660, 560 + bob(t, 1.1) * 2, 330, 440, .04, -.07 * Math.sin(t), .8 + .2 * p, 1.12, .42, .45);
        chip(1420, 930, 'pepsi never left', '#ffffff', INK, seg(t, a45 + .3, .4), 40);
      }
      if (t > a46) {
        const k = seg(t, a46, 1.2);
        c.save(); c.globalAlpha = .45 * k; c.strokeStyle = '#ffffff'; c.lineWidth = 10;
        for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(1420, 470, 140 + i * 120 + 50 * k, 0, Math.PI * 2); c.stroke(); }
        c.restore();
        if (t > a47) chip(1420, 940, 'the war just moved to the shelf', '#e76232', '#ffffff', seg(t, a47, .4), 38);
      }
      return;
    }
    const k = ease((t - END_T) / .6);
    c.save(); c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 8;
    for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(960, 330, 190 + i * 150 + 70 * (t - END_T), 0, Math.PI * 2); c.stroke(); }
    c.restore();
    group(960, 330, 0, .82 + .18 * k, () => {
      box(0, 0, 250, 250, 62, '#e76232', 42);
      txt('vs', 0, 4, 140, '#ffffff', 700);
    });
    c.save(); c.globalAlpha = k;
    txt('coca-cola vs pepsi: nigeria', 960, 600, 74, INK, 700);
    txt('the war never ended — it just moved to the shelf.', 960, 700, 44, '#4a4363', 500);
    txt('sources: fccpc · businessday · the nation · the guardian · nairametrics · euromonitor · nbc · seven-up', 960, 944, 26, '#6a6285', 500);
    c.restore();
  }

  // ---------------------------------------------------------------- captions & pill
  function drawCaption(t, sec) {
    if (t >= END_T - .1) return;
    let i = -1;
    for (let k = 0; k < P.length; k++) { if (P[k].t <= t) i = k; else break; }
    if (i < 0) return;
    const ph = P[i], dur = Math.max(.3, ph.e - ph.t), lines = ph.cap;
    c.save();
    let size = 112;
    font(size, 600); c.textAlign = 'left';
    let wmax = 0; for (const ln of lines) wmax = Math.max(wmax, c.measureText(ln).width);
    const maxW = 720;
    if (wmax > maxW) { size = Math.max(56, size * maxW / wmax); font(size, 600); }
    const nWords = lines.reduce((s, ln) => s + ln.split(' ').length, 0);
    const wt = ph.wt || null;
    const nSpoken = wt ? wt.length : 0;
    let k = 0;
    c.fillStyle = sec.fg;
    lines.forEach((ln, row) => {
      let x = 132;
      const y = 520 + (row - (lines.length - 1) / 2) * size * 1.12;
      for (const w of ln.split(' ')) {
        const idx = nSpoken ? Math.min(nSpoken - 1, Math.floor(k * nSpoken / nWords)) : 0;
        const at = nSpoken && wt[idx] != null ? wt[idx] : ph.t + (k / nWords) * dur * .78;
        const p = ease((t - at) / .2);
        k++;
        if (p > 0) {
          c.globalAlpha = p;
          c.fillText(w, x + 40 * (1 - p), y + 16 * (1 - p));
        }
        x += c.measureText(w + ' ').width;
      }
    });
    c.restore();
  }

  function drawPill(t, sec) {
    if (t >= END_T) return;
    const a = t * 1.9;
    const x = 1384 + 430 * Math.cos(a), y = 548 + 340 * Math.sin(a * 1.06);
    c.save(); c.translate(x, y); c.rotate(a * .8); c.globalAlpha = .92;
    c.shadowColor = 'rgba(20,10,40,.25)'; c.shadowBlur = 20; c.shadowOffsetY = 10;
    c.fillStyle = '#e76232'; c.beginPath(); c.roundRect(-23, -43, 46, 86, 23); c.fill();
    c.restore();
  }

  // ---------------------------------------------------------------- frame
  function frame(t) {
    if (!P.length) { c.fillStyle = '#f8ca9d'; c.fillRect(0, 0, W, H); return; }
    c.save();
    c.fillStyle = SECTIONS[0].bg; c.fillRect(0, 0, W, H);
    for (let i = 1; i < SECTIONS.length; i++) {
      const s = SECTIONS[i], p = io((t - (s.t - .46)) / .6);
      if (p <= 0) break;
      if (p >= 1) { c.fillStyle = s.bg; c.fillRect(0, 0, W, H); continue; }
      c.beginPath(); c.arc(1450, 520, p * 1560, 0, Math.PI * 2);
      c.fillStyle = s.bg; c.fill();
      c.strokeStyle = 'rgba(255,255,255,.32)'; c.lineWidth = 62; c.stroke();
    }
    let sec = SECTIONS[0];
    for (const s of SECTIONS) if (s.t - .46 <= t) sec = s;
    // a small camera punch on every phrase so the frame never sits completely still
    let punch = 0;
    for (let k = 0; k < P.length; k++) {
      const d = (t - P[k].t) / .32;
      if (d >= 0 && d < 1) punch = Math.max(punch, 1 - d);
    }
    const z = 1 + .022 * ease(punch) + .004 * Math.sin(t * 1.6);
    c.save(); c.translate(960, 540); c.scale(z, z); c.translate(-960, -540);
    if (sec.act) sec.act(t, sec);
    drawCaption(t, sec);
    drawPill(t, sec);
    c.restore();
    c.restore();
  }

  // ---------------------------------------------------------------- sound: bed, whooshes, ticks under the voice
  let actx = null, master = null, bus = null, voiceBus = null, sfxBus = null;
  let voiceBuf = null, voiceNode = null, sfxBuf = null, sfxNode = null;
  let encodedVoice = null, audioPromise = null;

  function buildSfx() {
    const sr = actx.sampleRate, len = Math.ceil((TOTAL + .8) * sr);
    const buf = actx.createBuffer(1, len, sr), d = buf.getChannelData(0);
    const whoosh = (at, dur, amp, bright) => {
      const i0 = Math.floor(at * sr), n = Math.floor(dur * sr);
      let v = 0;
      for (let j = 0; j < n; j++) {
        const idx = i0 + j; if (idx < 0 || idx >= len) continue;
        const p = j / n, env = Math.pow(Math.sin(Math.PI * p), 2.2);
        v += (Math.random() * 2 - 1 - v) * (.03 + .24 * env * bright);
        d[idx] += v * env * amp;
      }
    };
    // a quiet pulse bed so the film never falls silent between words
    {
      const beat = 60 / 104;
      let k = 0;
      for (let t = 0; t < TOTAL - .4; t += beat) {
        const i0 = Math.floor(t * sr), kn = Math.floor(.15 * sr);
        const strong = k % 4 === 0 ? 1 : .62;
        for (let j = 0; j < kn; j++) {
          const idx = i0 + j; if (idx < 0 || idx >= len) break;
          const p = j / kn;
          const f = 44 + 34 * Math.exp(-p * 3.2);
          d[idx] += Math.sin(j / sr * f * 6.283) * Math.exp(-p * 5.5) * .05 * strong;
        }
        const h0 = Math.floor((t + beat / 2) * sr), hn = Math.floor(.045 * sr);
        let lp = 0;
        for (let j = 0; j < hn; j++) {
          const idx = h0 + j; if (idx >= len) break;
          const p = j / hn, n = Math.random() * 2 - 1;
          lp += (n - lp) * .4;
          d[idx] += (n - lp) * Math.pow(1 - p, 3) * .014;
        }
        k++;
      }
    }
    // soft ticks on each word group so speech never sits in silence
    P.forEach((ph, i) => {
      if (i % 2 === 0) {
        const i0 = Math.floor(ph.t * sr), n = Math.floor(.03 * sr);
        let v = 0;
        for (let j = 0; j < n; j++) {
          const idx = i0 + j; if (idx < 0 || idx >= len) continue;
          const p = j / n; v += (Math.random() * 2 - 1 - v) * .6;
          d[idx] += v * Math.pow(Math.sin(Math.PI * p), 2) * .03;
        }
      }
    });
    const riser = (at, dur, amp) => {
      const i0 = Math.floor(at * sr), n = Math.floor(dur * sr);
      for (let j = 0; j < n; j++) {
        const idx = i0 + j; if (idx < 0 || idx >= len) continue;
        const p = j / n, env = Math.pow(Math.sin(Math.PI * p), 2) * p;
        d[idx] += Math.sin(j / sr * (150 + 620 * p * p) * 6.283) * env * amp;
      }
    };
    const click = (at, amp) => {
      const i0 = Math.floor(at * sr), n = Math.floor(.045 * sr);
      let v = 0;
      for (let j = 0; j < n; j++) {
        const idx = i0 + j; if (idx < 0 || idx >= len) continue;
        const p = j / n; v += (Math.random() * 2 - 1 - v) * .5;
        d[idx] += v * Math.pow(Math.sin(Math.PI * p), 4) * amp;
      }
    };
    SECTIONS.forEach((s, i) => { if (i > 0) whoosh(s.t - .48, .62, .21, 1 + i * .04); });
    [17, 19, 26, 33, 35, 38, 41].forEach((pi, n) => { if (P[pi]) whoosh(P[pi].t - .12, .32, .12, 1 + n * .05); });
    if (P[19]) riser(P[19].t - .8, .8, .09);
    if (P[38]) click(P[38].t + .06, .24);
    if (P[44]) click(P[44].t + .05, .18);
    whoosh(END_T - .15, .7, .18, 1.2);
    // fade the bed in and out
    const fin = Math.floor(.45 * sr), fout = Math.floor(1.6 * sr);
    for (let i = 0; i < fin && i < len; i++) d[i] *= i / fin;
    for (let i = 0; i < fout && i < len; i++) d[len - 1 - i] *= i / fout;
    return buf;
  }

  function ensureAudio() {
    if (actx) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) throw new Error('This browser does not support Web Audio.');
    actx = new AC();
    // No compressor or limiter: conservative bus gains preserve the narration exactly.
    master = actx.createGain(); master.gain.value = .85;
    voiceBus = actx.createGain(); voiceBus.gain.value = .96;
    sfxBus = actx.createGain(); sfxBus.gain.value = .5;
    voiceBus.connect(master); sfxBus.connect(master);
    master.connect(actx.destination);
    bus = actx.createMediaStreamDestination(); master.connect(bus);
    actx.onstatechange = () => {
      if (actx.state === 'running' || starting || !playing) return;
      // Mobile browsers may interrupt audio. Never leave a frozen canvas labelled Pause.
      playing = false; cancelAnimationFrame(raf); stopSfx(); stopVoice();
      playBtn.textContent = 'Play';
      if (statusEl) statusEl.textContent = 'Your browser paused the audio. Tap Play to resume.';
      if (rec && rec.state === 'recording') rec.stop();
    };
  }

  async function prefetchVoice() {
    if (encodedVoice) return;
    if (audioPromise) return audioPromise;
    audioPromise = fetch('media/voice.mp3', { cache: 'no-store' })
      .then(res => {
        if (!res.ok) throw new Error('Narration request failed (' + res.status + ').');
        return res.arrayBuffer();
      })
      .then(data => { encodedVoice = data; })
      .catch(e => { audioPromise = null; throw e; });
    return audioPromise;
  }

  async function prepareAudio() {
    ensureAudio();
    if (voiceBuf && sfxBuf) return;
    await prefetchVoice();
    // decodeAudioData detaches its input, so retain a pristine copy for retries/exports.
    voiceBuf = await new Promise((resolve, reject) => actx.decodeAudioData(encodedVoice.slice(0), resolve, reject));
    sfxBuf = buildSfx();
  }

  function stopSfx() {
    if (sfxNode) { try { sfxNode.stop(); } catch (e) {} sfxNode = null; }
  }
  function stopVoice() {
    if (voiceNode) { try { voiceNode.stop(); } catch (e) {} voiceNode = null; }
  }

  // ---------------------------------------------------------------- player
  const playBtn = $('play'), bar = $('bar'), saveBtn = $('save'), clockEl = $('clock'), statusEl = $('status'), dl = $('link');
  let playing = false, starting = false, offset = 0, origin = 0, raf = 0, rec = null, chunks = [], mime = null;

  const fmt = t => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0');
  function show(t) { frame(t); if (bar) bar.value = t; if (clockEl) clockEl.value = fmt(t); }

  async function start() {
    if (playing || starting) return;
    starting = true;
    try {
      if (offset >= TOTAL - .05) offset = 0;
      ensureAudio();
      if (actx.state !== 'running') await actx.resume();
      await prepareAudio();
      if (actx.state !== 'running') throw new Error('Your browser blocked the audio. Tap Play again.');
      stopSfx(); stopVoice();
      playing = true; playBtn.textContent = 'Pause';
      if (statusEl && (!rec || rec.state !== 'recording')) statusEl.textContent = '';
      // The audio clock drives the pictures; the voice is never sought to correct drift.
      origin = actx.currentTime - offset;
      if (sfxBuf) {
        sfxNode = actx.createBufferSource(); sfxNode.buffer = sfxBuf; sfxNode.connect(sfxBus);
        sfxNode.start(0, Math.min(offset, Math.max(0, sfxBuf.duration - .02)));
      }
      if (voiceBuf && offset < voiceBuf.duration - .02) {
        voiceNode = actx.createBufferSource(); voiceNode.buffer = voiceBuf; voiceNode.connect(voiceBus);
        voiceNode.start(0, offset);
      }
      tick();
    } catch (e) {
      playing = false; playBtn.textContent = 'Play';
      if (statusEl) statusEl.textContent = actx.state !== 'running'
        ? 'Your browser blocked the audio. Tap Play again.'
        : 'Narration could not be loaded. Check your connection and try again.';
      throw e;
    } finally {
      starting = false;
    }
  }
  function stop() {
    if (!playing) return;
    playing = false; cancelAnimationFrame(raf); stopSfx(); stopVoice();
    playBtn.textContent = offset >= TOTAL - .05 ? 'Replay' : 'Play';
    if (rec && rec.state === 'recording') rec.stop();
  }
  function tick() {
    if (!playing) return;
    const now = actx ? actx.currentTime : performance.now() / 1000;
    offset = Math.min(TOTAL, now - origin);
    show(offset);
    if (offset >= TOTAL) { stop(); return; }
    raf = requestAnimationFrame(tick);
  }

  playBtn.onclick = () => { if (playing) stop(); else start().catch(() => {}); };
  bar.oninput = () => {
    const was = playing;
    if (was) { playing = false; cancelAnimationFrame(raf); stopSfx(); stopVoice(); }
    offset = +bar.value; show(offset);
    if (was) start().catch(() => {});
  };
  const exportMime = window.MediaRecorder && cv.captureStream
    ? ['video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'video/mp4', 'video/webm']
      .find(m => MediaRecorder.isTypeSupported(m)) : null;
  if (saveBtn) saveBtn.hidden = !exportMime;
  if (saveBtn) saveBtn.onclick = async () => {
    if (!exportMime || starting) return;
    stop(); offset = 0; show(0);
    playBtn.disabled = bar.disabled = saveBtn.disabled = true;
    try {
      ensureAudio();
      if (actx.state !== 'running') await actx.resume();
      await prepareAudio();
      const stream = cv.captureStream(30);
      stream.addTrack(bus.stream.getAudioTracks()[0]);
      chunks = [];
      rec = new MediaRecorder(stream, { mimeType: exportMime, videoBitsPerSecond: 9000000, audioBitsPerSecond: 192000 });
      rec.ondataavailable = e => { if (e.data && e.data.size) chunks.push(e.data); };
      rec.onstop = () => {
        stream.getTracks().forEach(t => t.stop());
        playBtn.disabled = bar.disabled = saveBtn.disabled = false;
        if (statusEl) statusEl.textContent = '';
        if (dl) {
          if (dl.href) URL.revokeObjectURL(dl.href);
          dl.href = URL.createObjectURL(new Blob(chunks, { type: exportMime }));
          dl.download = 'coca-cola-vs-pepsi-nigeria.' + (exportMime.includes('mp4') ? 'mp4' : 'webm');
          dl.hidden = false;
        }
      };
      rec.start();
      if (statusEl) statusEl.textContent = 'Recording · keep this screen open for ' + Math.round(TOTAL) + ' seconds';
      await start();
    } catch (e) {
      if (rec && rec.state === 'recording') rec.stop();
      playBtn.disabled = bar.disabled = saveBtn.disabled = false;
    }
  };

  // ---------------------------------------------------------------- boot
  async function boot() {
    if (playBtn) playBtn.disabled = true;
    try {
      await Promise.all([document.fonts.load('500 40px Poppins'), document.fonts.load('600 40px Poppins'), document.fonts.load('700 40px Poppins')]);
    } catch (e) { /* fall back to system font */ }
    let ok = false;
    try {
      const res = await fetch('media/words.json', { cache: 'no-store' });
      const data = await res.json();
      ok = buildFromWords(data.words || []);
    } catch (e) { ok = false; }
    if (!ok) estimateTimeline();
    await Promise.all(Object.values(I).map(im => im.decode ? im.decode().catch(() => {}) : Promise.resolve()));
    show(Math.max(0, P[0].t));
    if (statusEl) statusEl.textContent = 'Loading narration…';
    try {
      await prefetchVoice();
      if (statusEl) statusEl.textContent = '';
    } catch (e) {
      if (statusEl) statusEl.textContent = 'Narration could not be loaded. Check your connection and try again.';
    }
    if (playBtn) playBtn.disabled = false;
    if (saveBtn) saveBtn.disabled = !exportMime;
  }

  window.sceneFrame = frame;
  window.sceneInfo = () => ({
    phrases: P.length,
    matched: P.filter(p => p.wt && p.wt[0] != null).length,
    total: +TOTAL.toFixed(2),
    speechEnd: +END_T.toFixed(2),
    sections: SECTIONS.map(s => [+s.p, +s.t.toFixed(1)]),
    starts: P.map(p => +p.t.toFixed(1))
  });
  boot();
})();
