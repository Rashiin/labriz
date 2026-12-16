import { DEMO, BRANDS, BRAND, DRINKS, REWARDS, WORDS } from './config.js';
const $ = (id) => document.getElementById(id), q = new URLSearchParams(location.search), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const mk = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
const btn = (c, x, f) => { const b = mk('button', c, x); b.type = 'button'; b.onclick = f; return b; };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), own = (o, k) => Object.hasOwn(o, k || '');

/* ---------- brand ---------- */
let lang = own(WORDS, q.get('lang')) ? q.get('lang') : 'en';
const hex = (s) => (/^#?[0-9a-f]{6}$/i.test(s || '') ? `#${s.replace('#', '').toLowerCase()}` : null);
const B = { name: null, bg: BRANDS[BRAND].bg, drink: BRANDS[BRAND].drink, key: BRAND };
if (q.get('for')) { B.name = q.get('for').slice(0, 28); B.key = null; } if (hex(q.get('c'))) B.bg = hex(q.get('c')); if (own(DRINKS, q.get('drink'))) B.drink = q.get('drink');
const beat = clamp(parseInt(q.get('beat'), 10) || 0, 0, 500);
const w = () => WORDS[lang], num = (n) => new Intl.NumberFormat(lang === 'fa' ? 'fa-IR' : 'en').format(n), bname = () => B.name || BRANDS[B.key || BRAND].name[lang];
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), lum = (c) => { const [r, g, b] = c.map((v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); }, toHex = (c) => `#${c.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')}`;
/* ink keeps the hue of the brand colour and always reads at 7:1, or as close as the colour allows */
function inkFor(bg) { const c = rgb(bg), mx = Math.max(...c), mn = Math.min(...c), d = mx - mn, h = !d ? 0 : mx === c[0] ? ((c[1] - c[2]) / d + 6) % 6 : mx === c[1] ? (c[2] - c[0]) / d + 2 : (c[0] - c[1]) / d + 4, sat = d < 12 ? 0 : 0.85, dark = lum(c) > 0.18; let out = dark ? [0, 0, 0] : [255, 255, 255];
  for (let k = 0; k <= 0.5; k += 0.02) { const l = dark ? 0.26 - k : 0.8 + k; if (l < 0 || l > 1) break; const a = sat * Math.min(l, 1 - l), t = [0, 8, 4].map((n) => { const v = (n + h * 2) % 12; return (l - a * Math.max(-1, Math.min(v - 3, 9 - v, 1))) * 255; }); if (ratio(t, c) >= 7) { out = t; break; } } return toHex(out); }
let D = DRINKS[B.drink], ink = inkFor(B.bg);
function paint() { D = DRINKS[B.drink]; ink = inkFor(B.bg); const r = document.documentElement.style; r.setProperty('--bg', B.bg); r.setProperty('--ink', ink); r.setProperty('--on', D.on); r.setProperty('--drink', D.low); r.setProperty('--off', toHex(rgb(D.on).map((v, i) => v * 0 + (lum(rgb(D.on)) > 0.5 ? rgb(D.low)[i] * 0.55 : 255)))); document.querySelector('meta[name=theme-color]').content = S.mode === 'end' ? D.top : B.bg; }

/* ---------- glasses: half width from bottom (0) to rim (1), as a share of the glass height ---------- */
const sm = (a, b, t) => { t = clamp((t - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const GLASS = [
  { f: (t) => 0.235 + 0.055 * t, h: 1, stem: 0, time: 3, line: [0.58, 0.82] },
  { f: (t) => 0.26 + 0.09 * Math.cos(t * 6.1), h: 1, stem: 0, time: 3.6, line: [0.5, 0.84] },
  { f: (t) => 0.05 + 0.29 * Math.sin(Math.PI * (0.02 + 0.7 * t)) ** 0.62, h: 0.66, stem: 0.34, time: 3, line: [0.45, 0.78] },
  { f: (t) => 0.035 + 0.36 * t, h: 0.56, stem: 0.44, time: 2.8, line: [0.55, 0.86] },
  { f: (t) => 0.31 * sm(-0.12, 0.1, t) - 0.175 * sm(0.42, 0.72, t) + 0.015 * sm(0.9, 1, t), h: 1, stem: 0, time: 5.2, line: [0.6, 0.86] },
];
for (const g of GLASS) { let v = 0; for (let i = 0; i < 100; i++) v += g.f((i + 0.5) / 100) ** 2 / 100; g.q = v / g.time; }
const FALL = 5.2; // stream speed, in glass heights a second

/* ---------- state ---------- */
const S = { mode: 'play', n: 0, lv: 0, time: 0, line: 0.7, hold: false, poured: false, stream: null, flow: 0, wait: 0, gx: 0, gv: 0, out: 0, res: [], fill: 0, fillT: 0, spill: 0, puddle: 0, said: true, t: 0 };
const N = 36, hgt = new Float32Array(N), vel = new Float32Array(N); let drops = [], bubs = [], W = 1, H = 1, gh = 300, cx = 0, by = 0, top = 0;
const G = () => GLASS[S.n], pickLine = () => { const [a, b] = G().line; S.line = a + Math.random() * (b - a); };
const sum = () => S.res.reduce((a, r) => a + r.p, 0);

function press() { if (S.mode !== 'play' || S.hold || S.poured || S.wait || Math.abs(S.gx) > W * 0.06) return; S.hold = true; if (!S.stream) S.stream = { head: 0, tail: 0, open: true }; else { S.stream.open = true; S.stream.tail = 0; } if (!S.started) { S.started = true; } say('', ''); sound(true); }
function release() { if (!S.hold) return; S.hold = false; if (S.stream) S.stream.open = false; sound(false); }
/* the glass is judged once the last of the stream has landed; a slip of the finger, under a third of a second of pouring, does not count */
function judge() {
  S.poured = true; const g = G(), err = (S.lv - S.line) * g.h, a = Math.abs(err), sp = S.spill > 0; let p = sp ? 0 : a < 0.013 ? 100 : clamp(Math.round(99 - (a - 0.013) * 480), 0, 99);
  const k = sp ? 'spill' : p === 100 ? 'perfect' : p >= 80 ? 'close' : p >= 50 ? 'good' : err < 0 ? 'short' : 'over';
  S.res.push({ p, lv: Math.min(S.lv, 1), line: S.line }); S.word = k; say(w()[k], w().pts(num(p))); $('live').textContent = `${w()[k]}. ${w().pts(num(p))}.`; row(); S.wait = 1.25; S.pop = 1;
  if (k === 'perfect') { chime(); for (let i = 0; i < (calm ? 0 : 34); i++) drops.push({ x: cx + (Math.random() - 0.5) * gh * 0.5, y: yOf(S.lv), vx: (Math.random() - 0.5) * gh * 2, vy: -gh * (1 + Math.random() * 1.6), r: gh * (0.008 + Math.random() * 0.022) }); navigator.vibrate?.([18, 40, 18]); } else navigator.vibrate?.(sp ? 120 : 14);
}
function next() { if (S.res.length === 5) return finish(); S.n++; S.lv = S.time = 0; S.poured = false; S.spill = 0; S.puddle = 0; S.stream = null; hgt.fill(0); vel.fill(0); bubs = []; pickLine(); row(); S.gx = calm ? 0 : W * 0.75; S.gv = 0; say(w().glass(num(S.n + 1)), ''); $('live').textContent = w().glass(num(S.n + 1)); }
function finish() { S.mode = 'end'; S.fillT = 1; if (calm) S.fill = 1; paint(); end(); document.body.classList.add('ended'); if (document.body.classList.contains('keys')) setTimeout(() => $('end').querySelector('.full').focus({ preventScroll: true }), 60); }
function start() { Object.assign(S, { mode: 'play', n: 0, lv: 0, time: 0, hold: false, poured: false, stream: null, wait: 0, gx: calm ? 0 : W * 0.75, gv: 0, res: [], fillT: 0, spill: 0, puddle: 0 }); if (calm) S.fill = 0; hgt.fill(0); vel.fill(0); drops = []; bubs = []; document.body.classList.remove('ended'); $('end').hidden = true; pickLine(); paint(); intro(); row(); $('game').focus({ preventScroll: true }); }

/* ---------- words on screen ---------- */
let said = ['', '']; function say(a, b) { said = [a, b]; $('title').textContent = a; $('how').textContent = b; fit(); $('say').classList.toggle('gone', !a); $('say').classList.toggle('word', S.poured && !!a); }
function intro() { S.intro = true; say(w().title, `${beat ? `${w().beat(num(beat))} ` : ''}${w().how}`); $('how').append(' ', mk('b', '', w().prize(num(REWARDS[0].off)))); size(); }
let low0 = 0; function setBrand() { const b = $('brand'); b.textContent = bname(); b.style.fontSize = b.style.whiteSpace = ''; const s = parseFloat(getComputedStyle(b).fontSize); if (b.scrollWidth > b.clientWidth) { const n = Math.floor(s * b.clientWidth / b.scrollWidth); b.style.fontSize = `${Math.max(14, n)}px`; b.style.whiteSpace = n < 14 ? 'normal' : ''; } }
function fit() { const t = $('title'); t.style.fontSize = ''; const max = $('say').clientWidth, s = parseFloat(getComputedStyle(t).fontSize); if (t.scrollWidth > max + 1) t.style.fontSize = `${Math.floor(s * max / t.scrollWidth)}px`; }
function ui() {
  const r = document.documentElement; r.lang = lang; r.dir = lang === 'fa' ? 'rtl' : 'ltr'; setBrand(); $('lang').textContent = w().other; $('make').textContent = w().make; $('make').hidden = !DEMO; $('game').setAttribute('aria-label', w().aria); sndLabel(); row();
  if (S.mode === 'end') end(); else if (S.poured) say(w()[S.word], w().pts(num(S.res.at(-1).p))); else if (S.n === 0) intro(); else say(w().glass(num(S.n + 1)), '');
}
function outline(g, n = 90) { const L = [], R = []; for (let i = 0; i <= n; i++) { const t = i / n, x = g.f(t), y = 1 - (g.stem + g.h * t); L.push([-x, y]); R.push([x, y]); } return [...L.reverse(), ...R]; }
function mini(i) {
  const g = GLASS[i], r = S.res[i], pts = outline(g, 60).map((p) => p.map((v) => (v * 100).toFixed(1)).join(' ')).join('L'), li = mk('li', i === S.n && S.mode === 'play' ? 'now' : ''), y = (t) => (1 - g.stem - g.h * t) * 100, id = `m${i}${S.mode}`;
  li.innerHTML = `<svg viewBox="-44 -5 88 110" aria-hidden="true"><clipPath id="${id}"><path d="M${pts}Z"/></clipPath>${r ? `<rect x="-44" y="${y(r.lv)}" width="88" height="120" fill="var(--mini)" clip-path="url(#${id})"/>` : ''}<path d="M${pts}" fill="none" stroke="currentColor" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/>${g.stem ? `<path d="M0 ${(1 - g.stem) * 100}V100M-20 100H20" stroke="currentColor" stroke-width="5" stroke-linecap="round"/>` : ''}</svg>`;
  li.append(mk('span', '', r ? num(r.p) : '')); li.setAttribute('aria-label', `${w().glass(num(i + 1))}${r ? `, ${w().pts(num(r.p))}` : ''}`); return li;
}
function row() { $('row').replaceChildren(...GLASS.map((_, i) => mini(i))); }
const flash = (b, t) => { const o = b.textContent; b.textContent = t; $('live').textContent = t; setTimeout(() => { if (b.isConnected) b.textContent = o; }, 1600); };
async function copy(t) { try { await navigator.clipboard.writeText(t); return true; } catch { const a = mk('textarea'); a.value = t; a.style.cssText = 'position:fixed;opacity:0'; (($('sheet').open && $('sheet')) || document.body).append(a); a.select(); const ok = document.execCommand('copy'); a.remove(); return ok; } }
function address(extra = {}) { const u = new URL(location.pathname, location.href), p = u.searchParams; if (B.name) p.set('for', B.name); if (!B.key || B.key !== BRAND) { p.set('c', B.bg.slice(1)); p.set('drink', B.drink); if (!B.name) p.set('for', bname()); } if (lang !== 'en') p.set('lang', lang); for (const k in extra) p.set(k, extra[k]); return u.href; }
function end() {
  const T = sum(), i = REWARDS.findIndex((r) => T >= r.from), R = REWARDS[i], E = $('end'), tk = mk('div', 'ticket'), act = mk('div', 'act'), ol = mk('ol');
  const c = btn('', w().copy, async () => { if (await copy(R.code)) flash(c, w().copied); }); tk.append(mk('p', '', w().yours(num(R.off))), mk('code', '', R.code), c); tk.querySelector('code').dir = 'ltr';
  const d = btn('line', w().dare, async () => { const text = w().dareText(bname(), num(T)), url = address({ beat: T }); if (navigator.share && matchMedia('(pointer:coarse)').matches) { try { await navigator.share({ text, url }); } catch { /* closed by the player */ } } else if (await copy(`${text} ${url}`)) flash(d, w().link); });
  act.append(btn('full', w().again, start), d); ol.append(...GLASS.map((_, k) => mini(k)));
  E.replaceChildren(mk('h2', '', w().end[Math.min(i, 2)]), mk('p', 'total', num(T)), mk('p', 'of', w().of), ol, tk, act); if (DEMO) E.append(mk('p', 'note', w().note), btn('link', w().make, studio)); E.hidden = false;
  $('live').textContent = `${num(T)} ${w().of}. ${w().yours(num(R.off))}.`;
}
/* ---------- the panel that shows a client their own version ---------- */
function studio() {
  const d = $('sheet'), f = mk('form'); f.onsubmit = (e) => { e.preventDefault(); d.close(); start(); }; const hd = mk('div', 'hd'); hd.append(mk('h2', '', w().make), btn('link', w().close_, () => d.close())); f.append(hd);
  const L = (t, i) => { const l = mk('label', 'fld'); l.append(mk('span', '', t), i); return l; }, n = mk('input'); n.type = 'text'; n.maxLength = 28; n.value = bname(); n.autocomplete = 'organization'; n.oninput = () => { B.name = n.value.trim() || null; if (B.name) B.key = null; setBrand(); };
  const c = mk('input'); c.type = 'color'; c.value = B.bg; c.oninput = () => { B.bg = c.value; if (!B.name) B.name = bname(); B.key = null; paint(); }; f.append(L(w().mName, n), L(w().mColor, c));
  const fs = mk('fieldset'); fs.append(mk('legend', '', w().mDrink)); for (const k in DRINKS) { const l = mk('label', 'chip'), r = mk('input'); r.type = 'radio'; r.name = 'drink'; r.checked = k === B.drink; r.onchange = () => { B.drink = k; if (!B.name) B.name = bname(); B.key = null; paint(); row(); }; l.style.setProperty('--k', DRINKS[k].low); l.append(r, mk('i'), mk('span', '', DRINKS[k].name[lang])); fs.append(l); } f.append(fs);
  const a = mk('div', 'act'), go = mk('button', 'full', w().mDone), cp = btn('line', w().mCopy, async () => { if (await copy(address())) flash(cp, w().link); }); a.append(go, cp); f.append(a);
  const s = mk('fieldset', 'smp'); s.append(mk('legend', '', w().mTry)); for (const k in BRANDS) { const b = btn('', BRANDS[k].name[lang], () => { Object.assign(B, { name: null, key: k, bg: BRANDS[k].bg, drink: BRANDS[k].drink }); d.close(); setBrand(); start(); }); b.style.cssText = `background:${BRANDS[k].bg};color:${inkFor(BRANDS[k].bg)}`; s.append(b); } f.append(s);
  d.replaceChildren(f); d.setAttribute('aria-label', w().make); release(); d.showModal();
}

/* ---------- sound: filtered noise whose pitch climbs as the glass fills ---------- */
let ac, gain, band, snd = true; const sndLabel = () => { $('sound').textContent = `${w().sound} ${snd ? w().on : w().off}`; $('sound').setAttribute('aria-pressed', snd); };
function audio() { if (ac || !snd) return; const A = window.AudioContext || window.webkitAudioContext; if (!A) return; ac = new A(); const b = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate), d = b.getChannelData(0); let l = 0; for (let i = 0; i < d.length; i++) { l = l * 0.82 + (Math.random() * 2 - 1) * 0.5; d[i] = l; } const s = ac.createBufferSource(); s.buffer = b; s.loop = true; band = ac.createBiquadFilter(); band.type = 'bandpass'; band.Q.value = 3.2; gain = ac.createGain(); gain.gain.value = 0; s.connect(band).connect(gain).connect(ac.destination); s.start(); }
function sound(on) { if (!snd) { gain?.gain.setTargetAtTime(0, ac.currentTime, 0.05); return; } audio(); if (!ac) return; ac.resume(); gain.gain.setTargetAtTime(on ? 0.5 : 0, ac.currentTime + (on ? 0.12 : 0.1), on ? 0.05 : 0.07); }
function chime() { if (!ac || !snd) return; [784, 1175, 1568].forEach((f, i) => { const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + i * 0.07; o.type = 'sine'; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.14, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0008, t + 0.7); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + 0.75); }); }

/* ---------- physics, in fixed steps so every phone pours at the same speed ---------- */
const yOf = (lv) => by - gh * (G().stem + G().h * lv), wOf = (t) => gh * G().f(clamp(t, 0, 1));
function step(dt) {
  S.t += dt; S.fill += clamp((S.fillT - S.fill), -dt * 1.5, dt * 1.25); if (S.pop) S.pop = Math.max(0, S.pop - dt * 2.2);
  const leaving = S.wait > 0 && S.wait < 0.35 && S.res.length < 5 && !calm;
  if (leaving) { S.gv -= W * 14 * dt; S.gx += S.gv * dt; } else if (S.gx || S.gv) { const a = -S.gx * 90 - S.gv * 15; S.gv += a * dt; S.gx += S.gv * dt; for (let i = 0; i < N; i++) vel[i] += (i / (N - 1) - 0.5) * a * dt * 0.16; if (Math.abs(S.gx) < 0.3 && Math.abs(S.gv) < 2) S.gx = S.gv = 0; }
  if (S.wait > 0) { S.wait -= dt; if (S.wait <= 0) { S.wait = 0; next(); } }
  const s = S.stream, g = G(); let hit = false;
  if (s) { s.head += FALL * gh * dt; if (!s.open) s.tail += FALL * gh * dt; const dist = yOf(Math.min(S.lv, 1)) - top; hit = s.head >= dist && s.tail < dist; if (s.tail >= dist && !s.open) { S.stream = null; if (!S.poured && S.mode === 'play') { if (S.time > 0.35) S.settle = 0.22; } } }
  if (S.settle > 0 && !S.hold) { S.settle -= dt; if (S.settle <= 0) judge(); } else if (S.hold) S.settle = 0;
  S.flow += ((hit ? 1 : 0) - S.flow) * Math.min(1, dt * 14);
  if (hit) {
    S.time += dt;
    const a = g.f(clamp(S.lv, 0, 1)) ** 2; if (S.lv < 1) S.lv = Math.min(1, S.lv + g.q / a * dt);
    if (S.lv >= 1) { S.spill += dt; S.puddle = Math.min(1, S.puddle + dt * 0.9); if (!calm || Math.random() < 0.3) for (const d of [-1, 1]) if (Math.random() < 0.5) drops.push({ x: cx + S.gx + d * wOf(1), y: yOf(1), vx: d * gh * (0.02 + Math.random() * 0.16), vy: -gh * Math.random() * 0.4, r: gh * (0.01 + Math.random() * 0.018) }); if (S.spill > 0.7) release(); }
    for (let i = 0; i < N; i++) vel[i] += (Math.random() - 0.35) * 260 * dt * Math.exp(-((i - N / 2) ** 2) / 12) * 14;
    if (!calm && Math.random() < 0.3) drops.push({ x: cx + (Math.random() - 0.5) * 10, y: yOf(S.lv), vx: (Math.random() - 0.5) * gh * 0.7, vy: -gh * (0.3 + Math.random() * 0.7), r: gh * (0.004 + Math.random() * 0.01) });
    if (Math.random() < 0.35) bubs.push({ x: (Math.random() - 0.5) * 0.2, t: S.lv * (0.1 + Math.random() * 0.7), r: 0.005 + Math.random() * 0.011 });
  }
  if (band) band.frequency.setTargetAtTime(380 + 1500 * clamp(S.lv, 0, 1) ** 1.6, ac.currentTime, 0.03);
  if (Math.random() < dt * D.fizz * 9 * S.lv && bubs.length < 60) bubs.push({ x: (Math.random() - 0.5) * 1.6, t: 0.02, r: 0.004 + Math.random() * 0.008 });
  bubs = bubs.filter((b) => { b.t += dt * (0.22 + b.r * 18) / g.h; return b.t < S.lv; });
  for (let i = 0; i < N; i++) { const l = hgt[Math.max(0, i - 1)], r = hgt[Math.min(N - 1, i + 1)]; vel[i] += ((l + r - 2 * hgt[i]) * 900 - hgt[i] * 110) * dt; vel[i] *= 1 - 2.6 * dt; } let m = 0; for (let i = 0; i < N; i++) { hgt[i] = clamp(hgt[i] + vel[i] * dt, -gh * 0.05, gh * 0.05); m += hgt[i] / N; } for (let i = 0; i < N; i++) hgt[i] -= m;
  drops = drops.filter((d) => { d.vy += gh * 5.5 * dt; d.x += d.vx * dt; d.y += d.vy * dt; return d.y < by + gh * 0.02 && drops.length < 260; });
}

/* ---------- drawing ---------- */
const cv = $('c'), x = cv.getContext('2d'); let dpr = 1;
function size() { const r = $('game').getBoundingClientRect(); W = r.width; H = r.height; dpr = Math.min(2.5, devicePixelRatio || 1); cv.width = W * dpr; cv.height = H * dpr; const wide = matchMedia('(min-width:900px),(orientation:landscape) and (min-width:560px)').matches, low = H < 500, ft = low ? 8 : wide ? 90 : 128; gh = Math.min(low ? H * 0.76 : wide ? H * 0.62 : H * 0.43, 560, wide ? W * 0.5 : W * 1.05); cx = wide ? W * 0.71 : W / 2; by = H - ft - (wide ? 34 : 16); top = -10; fit(); if (S.intro && !S.res.length) low0 = $('say').getBoundingClientRect().bottom - r.top; if (!wide) gh = clamp(by - low0 - 18, 120, gh); }
const rr = (c, a) => { const [r, g, b] = rgb(c); return `rgba(${r},${g},${b},${a})`; };
function path(g, pts) { pts.forEach(([a, b], i) => x[i ? 'lineTo' : 'moveTo'](cx + S.gx + a * gh, by - gh + b * gh)); }
const OUT = GLASS.map((g) => outline(g));
function draw() {
  x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, W, H); const g = G(), pts = OUT[S.n], gx = cx + S.gx, lw = clamp(gh * 0.02, 5, 10); x.lineJoin = x.lineCap = 'round';
  if (S.fill < 1) {
    x.fillStyle = rr(ink, 0.14); x.beginPath(); x.ellipse(gx, by + lw * 0.6, gh * (g.stem ? 0.24 : g.f(0) + 0.07), gh * 0.018, 0, 0, 7); x.fill();
    if (S.puddle) { x.fillStyle = D.top; x.beginPath(); x.ellipse(gx, by + lw * 0.5, gh * (0.2 + 0.3 * S.puddle), gh * 0.03 * S.puddle, 0, 0, 7); x.fill(); }
    /* back of the glass */
    x.beginPath(); path(g, pts); x.closePath(); x.fillStyle = 'rgba(255,255,255,.42)'; x.fill();
    const s = S.stream, sy = yOf(Math.min(S.lv, 1)), sw = gh * 0.028;
    const ribbon = (a, b) => { if (b <= a) return; x.fillStyle = D.top; x.beginPath(); const n = 14, wob = (k) => (calm ? 0 : Math.sin(k * 5 - S.t * 22) * sw * 0.16); for (let i = 0; i <= n; i++) { const k = i / n, y = a + (b - a) * k; x.lineTo(cx - sw * (1 - 0.25 * k) + wob(k), y); } x.arc(cx, b, sw * 0.8, Math.PI, 0, true); for (let i = n; i >= 0; i--) { const k = i / n, y = a + (b - a) * k; x.lineTo(cx + sw * (1 - 0.25 * k) + wob(k + 0.3), y); } x.fill(); x.fillStyle = rr('#ffffff', 0.35); x.fillRect(cx - sw * 0.45, a, sw * 0.28, Math.max(0, b - a)); };
    if (S.lv > 0) {
      x.save(); x.beginPath(); path(g, pts); x.closePath(); x.clip(); const hw = Math.max(...[0, 0.02, -0.02].map((d) => wOf(S.lv + d))) + 8, bottom = by - gh * g.stem + 4, gr = x.createLinearGradient(0, yOf(1), 0, bottom); gr.addColorStop(0, D.top); gr.addColorStop(1, D.low);
      const damp = clamp(S.lv * 8, 0, 1), L = (i) => [gx - hw + (2 * hw * i) / (N - 1), sy + hgt[i] * damp]; const body = (dy) => { x.beginPath(); for (let i = 0; i < N; i++) x.lineTo(...L(i).map((v, k) => v + k * dy)); x.lineTo(gx + gh, sy + dy); x.lineTo(gx + gh, bottom); x.lineTo(gx - gh, bottom); x.lineTo(gx - gh, sy + dy); x.closePath(); };
      body(0); x.fillStyle = D.foam; x.fill(); body(gh * 0.018 * damp); x.fillStyle = gr; x.fill();
      if (s && S.flow > 0.05) { x.fillStyle = rr(D.foam, 0.4 * S.flow); x.beginPath(); x.ellipse(cx, sy + gh * 0.05, sw * 1.9, gh * 0.075, 0, 0, 7); x.fill(); }
      x.fillStyle = rr(D.foam, 0.75); for (const b of bubs) { const bw = b.x * g.f(clamp(b.t, 0, 1)) * 0.5; x.beginPath(); x.arc(gx + bw * gh * 1.1, yOf(b.t), b.r * gh, 0, 7); x.fill(); } x.restore();
    }
    if (s) ribbon(top + s.tail, Math.min(top + s.head, sy + gh * 0.01));
    /* shine, outline, stem */
    x.save(); x.beginPath(); path(g, pts); x.closePath(); x.clip(); x.strokeStyle = 'rgba(255,255,255,.55)'; x.lineWidth = gh * 0.022; x.beginPath(); for (let t = 0.14; t <= 0.9; t += 0.04) x.lineTo(gx - wOf(t) + gh * 0.045, yOf(t)); x.stroke(); x.restore();
    x.strokeStyle = ink; x.lineWidth = lw; x.beginPath(); path(g, pts); x.stroke(); if (g.stem) { x.beginPath(); x.moveTo(gx, by - gh * g.stem); x.lineTo(gx, by); x.moveTo(gx - gh * 0.17, by); x.lineTo(gx + gh * 0.17, by); x.stroke(); }
    /* the line to pour to */
    const ly = yOf(S.line), lw2 = wOf(S.line), r = gh * 0.1; x.setLineDash([lw * 1.7, lw * 1.6]); x.beginPath(); x.moveTo(gx - lw2 + lw, ly); x.lineTo(gx + lw2 - lw * 0.5, ly); if (S.lv > S.line - 0.03) { x.strokeStyle = lum(rgb(ink)) > 0.3 ? 'rgba(0,0,0,.75)' : 'rgba(255,255,255,.92)'; x.lineWidth = lw * 1.25; x.stroke(); } x.strokeStyle = ink; x.lineWidth = lw * 0.72; x.stroke(); x.setLineDash([]); x.fillStyle = ink; for (const d of [-1, 1]) { const a = gx + d * (lw2 + lw * 1.4); x.beginPath(); x.moveTo(a, ly); x.lineTo(a + d * r * 0.8, ly - r * 0.46); x.lineTo(a + d * r * 0.8, ly + r * 0.46); x.closePath(); x.fill(); x.lineWidth = lw * 0.5; x.stroke(); }
    x.fillStyle = D.top; for (const d of drops) { x.beginPath(); x.arc(d.x, d.y, d.r, 0, 7); x.fill(); }
  }
  /* at the end the drink rises over the whole screen */
  if (S.fill > 0) { const e = S.fill * S.fill * (3 - 2 * S.fill), y0 = H * 1.06 - e * H * 1.14, gr = x.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, D.top); gr.addColorStop(1, D.low); for (const [dy, c] of [[-16, D.foam], [0, gr]]) { x.fillStyle = c; x.beginPath(); x.moveTo(0, H + 2); for (let i = 0; i <= 40; i++) x.lineTo(W * i / 40, y0 + dy + Math.sin(i * 0.32 + S.t * 5) * 12 * (1 - e * 0.6) + Math.sin(i * 0.75 - S.t * 7) * 5); x.lineTo(W, H + 2); x.fill(); } }
}
const DT = 1 / 120; let last = 0, acc = 0; function frame(t) { const d = Math.min(0.05, (t - last) / 1000 || 0); last = t; acc += d; while (acc >= DT) { step(DT); acc -= DT; } draw(); requestAnimationFrame(frame); }

/* ---------- input ---------- */
const g0 = $('game'); g0.addEventListener('pointerdown', (e) => { if (e.button || e.target.closest('button,a,#end')) return; e.preventDefault(); g0.focus({ preventScroll: true }); try { g0.setPointerCapture(e.pointerId); } catch { /* pointer already gone */ } press(); }); for (const e of ['pointerup', 'pointercancel', 'lostpointercapture']) g0.addEventListener(e, release); addEventListener('blur', release); document.addEventListener('visibilitychange', () => { if (document.hidden) { release(); if (gain) gain.gain.value = 0; } }); g0.addEventListener('contextmenu', (e) => e.preventDefault());
g0.addEventListener('keydown', (e) => { if (e.target === g0 && (e.key === ' ' || e.key === 'Enter')) { e.preventDefault(); if (!e.repeat) press(); } }); g0.addEventListener('keyup', (e) => { if (e.key === ' ' || e.key === 'Enter') release(); });
$('lang').onclick = () => { lang = lang === 'en' ? 'fa' : 'en'; ui(); document.fonts.ready.then(() => { size(); setBrand(); }); }; $('sound').onclick = () => { snd = !snd; sndLabel(); if (!snd) sound(false); }; $('make').onclick = studio; $('sheet').onclick = (e) => { if (e.target === $('sheet')) $('sheet').close(); };
addEventListener('resize', () => { size(); setBrand(); }); addEventListener('keydown', () => document.body.classList.add('keys')); addEventListener('pointerdown', () => document.body.classList.remove('keys'), true); paint(); pickLine(); ui(); size(); document.fonts.ready.then(() => { size(); setBrand(); }); requestAnimationFrame(frame);
