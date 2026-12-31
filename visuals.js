'use strict';
// All drawings live here. The markup is built only from the constants in this file and colors from data.js.
const svg = (box, inner, cls = '') => { const t = document.createElement('template'); t.innerHTML = `<svg viewBox="${box}" class="${cls}" aria-hidden="true">${inner}</svg>`; return t.content.firstChild; };

/* ---------- flavor drawings: [color, shapes]. class f = the part that takes the color ---------- */
const ICONS = {
  citrus: ['#f0cf45', '<circle class="f" cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="6.6"/><path d="M12 5.4v13.2M6.3 8.7l11.4 6.6M17.7 8.7L6.3 15.3"/>'],
  orchard: ['#a9c65a', '<path class="f" d="M12 8c-2-1.6-8-1.400-8 4.600C4 17 7 21 9.500 21c1 0 1.500-.5 2.500-.5s1.500.5 2.500.5C17 21 20 17 20 12.600 20 6.600 14 6.400 12 8z"/><path d="M12 8c0-2 .5-3.500 2-5"/>'],
  stone: ['#f2a36b', '<circle class="f" cx="12" cy="13.500" r="7.800"/><path d="M12 5.700c-3 4-3 10 .5 15.600"/><path class="g" d="M12 5.700c1-2.700 4-3.700 7-3-1 2.700-4 4-7 3z"/>'],
  tropical: ['#f0b93a', '<ellipse class="f" cx="12" cy="15" rx="5.500" ry="7"/><path d="M8 10.500l7.500 9M7 15l5 6.500M16 10.500l-7.500 9M17 15l-5 6.500"/><path class="g" d="M12 8.500C9 7.500 7.500 5.500 7 3c2 .5 3 1.500 3.700 2.700L12 1.500l1.300 4.200C14 4.500 15 3.500 17 3c-.5 2.500-2 4.500-5 5.500z"/>'],
  red: ['#d43a4a', '<circle class="f" cx="7" cy="17" r="4.500"/><circle class="f" cx="17" cy="16" r="4.500"/><path d="M7.500 12.500C9 8 12 5 16 3c-.8 3-.5 6 .8 8.500"/>'],
  black: ['#4b3468', '<circle class="f" cx="8" cy="9" r="3.300"/><circle class="f" cx="16" cy="9" r="3.300"/><circle class="f" cx="12" cy="8.500" r="3.300"/><circle class="f" cx="9.500" cy="14" r="3.300"/><circle class="f" cx="14.500" cy="14" r="3.300"/><circle class="f" cx="12" cy="18.700" r="3.300"/><path class="g" d="M12 5.500C10 5.500 8.500 4.500 8 2.500c2 0 3 .5 4 1.500 1-1 2-1.500 4-1.500-.5 2-2 3-4 3z"/>'],
  dried: ['#8a5872', '<path class="f" d="M12 3c.5 4 7.500 7 7.500 12.500a7.500 6 0 0 1-15 0C4.500 10 11.500 7 12 3z"/><path d="M9.500 11c-1.500 3-1.500 6 0 9M14.500 11c1.500 3 1.500 6 0 9M12 9.500V21"/>'],
  floral: ['#eba3bd', '<circle class="f" cx="12" cy="6.500" r="3.700"/><circle class="f" cx="17.300" cy="10.300" r="3.700"/><circle class="f" cx="15.300" cy="16.500" r="3.700"/><circle class="f" cx="8.700" cy="16.500" r="3.700"/><circle class="f" cx="6.700" cy="10.300" r="3.700"/><circle cx="12" cy="12" r="2.600" fill="#f8fafc"/>'],
  green: ['#7fae62', '<path class="f" d="M4 20C2.500 10 9 3.500 20.500 3.500 21 15 14 21.500 4 20z"/><path d="M4 20L15 9M8.500 15.500V10M12 12h-4M8.500 15.500H14"/>'],
  spice: ['#b5673a', '<path class="f" d="M8.500 9h7l1.500 12H7z"/><path class="f" d="M7.500 9c0-3 2-4.500 4.500-4.500S16.500 6 16.500 9z"/><circle cx="12" cy="3" r="1.500"/><path d="M8 13.500h8"/>'],
  oak: ['#c39059', '<path class="f" d="M7 3h10c2.500 5 2.500 13 0 18H7C4.500 16 4.500 8 7 3z"/><path d="M5.700 7.500h12.600M5.700 16.500h12.600M10.500 3c-1 6-1 12 0 18M13.500 3c1 6 1 12 0 18"/>'],
  creamy: ['#ecd3a0', '<path class="f" d="M5 11C2 10 2.500 5 7 5h10c4.500 0 5 5 2 6v8.500H5z"/><path d="M9 8.500l1.500 2.500M13 8.500l1.500 2.500"/>'],
  sweet: ['#e9ad35', '<path class="f" d="M12 2.500l4 2.300v4.600l-4 2.300-4-2.300V4.800z"/><path class="f" d="M8 9.400l4 2.300v4.600l-4 2.300-4-2.300v-4.600z"/><path class="f" d="M16 9.400l4 2.300v4.600l-4 2.300-4-2.300v-4.600z"/>'],
  mineral: ['#a9b9c6', '<path class="f" d="M3 19.500L6 11l5-6 6 3 4 11.500z"/><path d="M11 5l1 7-9 7.500M12 12l5-4M12 12l3 7.500"/>'],
  earth: ['#b48a6a', '<path class="f" d="M2.500 12.500C2.500 7 7 3.500 12 3.500s9.500 3.500 9.500 9z"/><path d="M9 12.500c.5 3 .3 5.500-.5 8h7c-.8-2.500-1-5-.5-8"/><circle cx="9" cy="8.500" r="1"/><circle cx="14.500" cy="7.500" r="1"/>'],
};
const icon = (group, on) => { const el = svg('0 0 24 24', ICONS[group][1], `icon ${on ? 'on' : ''}`); el.style.setProperty('--f', ICONS[group][0]); return el; };

/* ---------- glasses ---------- */
const SHAPES = { // bowl outline, rim half-width, top, bottom
  red: ['M28 12C14 50 12 100 60 114 108 100 106 50 92 12', 32, 12, 114],
  white: ['M36 14C27 50 26 98 60 112 94 98 93 50 84 14', 24, 14, 112],
  flute: ['M44 8C39 50 40 104 60 118 80 104 81 50 76 8', 16, 8, 118],
};
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const fadeIn = el => { if (!calm()) el.animate?.([{ opacity: 0 }, { opacity: 1 }], { duration: 280, easing: 'ease-out' }); };
const shapeOf = w => w.type === 'red' ? 'red' : w.type === 'sparkling' ? 'flute' : 'white';
const levelOf = w => .26 + .1 * w.body; // fuller wines fill the glass further
let glassCount = 0;
const outline = shape => { const [bowl, ...rest] = SHAPES[shape]; return [...bowl.match(/\d+/g).map(Number), ...rest]; };
function bigGlass(shape, color, level) {
  const id = `bowl${++glassCount}`;
  const el = svg('0 0 120 190', `<defs><clipPath id="${id}"><path class="bowl"/></clipPath></defs>
    <path class="bowl" fill="#fff"/><g clip-path="url(#${id})"><g class="liquid"><rect x="-90" width="300" height="220"/><rect x="-90" width="300" height="5" fill="#fff" opacity=".28"/></g></g>
    <path class="edge"/><ellipse cx="60" ry="4" class="edge"/>
    <path class="shine" stroke="#fff" stroke-width="3.500" stroke-linecap="round" fill="none" opacity=".65"/>`, 'bigglass');
  const liquid = el.querySelector('.liquid'), bowls = el.querySelectorAll('.bowl'), edge = el.querySelector('path.edge'), lip = el.querySelector('ellipse'), shine = el.querySelector('.shine');
  let now = outline(shape), goal = now, frame;
  const draw = v => {
    now = v; const [x, y, ...curve] = v.slice(0, 14), [rim, top, bottom] = v.slice(14), bowl = `M${x} ${y}C${curve.join(' ')}`;
    bowls.forEach(b => b.setAttribute('d', bowl + 'z')); edge.setAttribute('d', `${bowl}M60 ${bottom}V176M32 180c8-5 48-5 56 0z`);
    lip.setAttribute('cy', top); lip.setAttribute('rx', rim); shine.setAttribute('d', `M${60 - rim * .92} 44c-3 16-2 28 3 38`);
  };
  // Reshapes this glass into another one, such as a white wine glass into a red one.
  const morph = to => {
    cancelAnimationFrame(frame); goal = outline(to); if (calm()) return draw(goal);
    const from = now, t0 = performance.now();
    const step = t => { const p = Math.min(1, Math.max(0, (t - t0) / 380)), e = 1 - (1 - p) ** 3; draw(from.map((a, i) => a + (goal[i] - a) * e)); if (p < 1) frame = requestAnimationFrame(step); };
    frame = requestAnimationFrame(step);
  };
  const set = (c, l, tilt = 0) => { const [top, bottom] = goal.slice(15); liquid.style.fill = c; liquid.style.transform = `translateY(${l ? bottom - l * (bottom - top) : bottom + 12}px) rotate(${tilt}deg)`; };
  draw(now); set(color, level);
  return { el, set, morph };
}
const MINI = { red: ['M5 2C2.500 9 3 16.500 11 18 19 16.500 19.500 9 17 2z', 'M3.800 8.500C3.600 13.500 5.500 17 11 18 16.500 17 18.400 13.500 18.200 8.500z', 18], white: ['M6.500 2C4.500 9 5 16.500 11 18 17 16.500 17.500 9 15.500 2z', 'M5.300 8.500C5.200 13.500 6.500 17 11 18 15.500 17 16.800 13.500 16.700 8.500z', 18], flute: ['M8 1C7 9 7 17 11 19 15 17 15 9 14 1z', 'M7.400 7C7.200 13 7.800 17.500 11 19 14.200 17.500 14.800 13 14.600 7z', 19] };
function miniGlass(w, full) {
  const [bowl, wine, bottom] = MINI[shapeOf(w)];
  const el = svg('0 0 22 30', `<path d="${bowl}" fill="#fff"/>${full ? `<path d="${wine}" class="wine-fill"/>` : ''}<path d="${bowl}M11 ${bottom}V28M6.500 28.500h9" class="edge"/>`, 'mini');
  el.style.setProperty('--c', w.color);
  return el;
}

/* ---------- light to full scale ---------- */
function bodyScale(wines, start, onpick) {
  const n = wines.length, at = i => `${(i + .5) / n * 100}%`;
  const marker = h('span', { class: 'marker' });
  const track = h('div', { class: 'track', ...(onpick ? { role: 'slider', tabindex: '0', 'aria-label': 'Explore wines from light to full bodied', 'aria-valuemin': '1', 'aria-valuemax': String(n) } : {}) },
    h('span', { class: 'wedge', style: `background:linear-gradient(90deg, ${wines.map((w, i) => `${w.color} ${at(i)}`).join(', ')})` }), marker);
  const dots = wines.map((w, i) => h('i', { class: isTasted(w) ? 'full' : '', color: w.color, style: `left:${at(i)}` }));
  let now = -1;
  const go = (i, quiet) => {
    i = Math.max(0, Math.min(n - 1, i)); if (i === now) return;
    const from = now; now = i;
    marker.style.left = at(i); marker.style.setProperty('--c', wines[i].color);
    dots.forEach((d, k) => d.classList.toggle('now', k === i));
    if (onpick) { track.setAttribute('aria-valuenow', String(i + 1)); track.setAttribute('aria-valuetext', wines[i].name); if (!quiet) onpick(wines[i], from); }
  };
  if (onpick) {
    const move = e => { const r = track.getBoundingClientRect(); go(Math.floor((e.clientX - r.left) / r.width * n)); };
    track.addEventListener('pointerdown', e => { track.setPointerCapture(e.pointerId); move(e); });
    track.addEventListener('pointermove', e => { if (track.hasPointerCapture(e.pointerId)) move(e); });
    track.addEventListener('keydown', e => {
      const to = { ArrowRight: now + 1, ArrowUp: now + 1, ArrowLeft: now - 1, ArrowDown: now - 1, Home: 0, End: n - 1 }[e.key];
      if (to !== undefined) { e.preventDefault(); go(to); }
    });
  }
  go(start, true);
  const zones = BANDS.map(([name, lo, hi]) => [name.split(' ')[0], wines.filter(w => w.body >= lo && w.body < hi).length]).filter(z => z[1]);
  return h('div', { class: 'bodyscale' }, track, h('div', { class: 'ticks', 'aria-hidden': 'true' }, dots),
    h('div', { class: 'zones', 'aria-hidden': 'true' }, zones.map(([name, count]) => h('span', { style: `flex:${count} 1 0` }, name))));
}
const FEEL = [['Light bodied', 'light on the tongue, like skim milk'], ['Medium bodied', 'rounder, like whole milk'], ['Full bodied', 'rich and heavy, like cream']];
const picked = {}; let lastGlass = null, lastShape = null;
function explorer(wines, key) {
  let i = wines.findIndex(w => w.id === picked[key]);
  if (i < 0) i = Math.max(0, wines.findIndex(w => !isTasted(w)));
  const holder = h('div', { class: 'holder' }), label = h('div', { class: 'caption' });
  let glassNow, settle;
  const show = (w, tilt = 0) => {
    picked[key] = w.id;
    const shape = shapeOf(w);
    if (!glassNow) { glassNow = bigGlass(lastShape || shape, ...(lastGlass || [w.color, 0])); holder.append(glassNow.el); }
    if ((lastShape || shape) !== shape) glassNow.morph(shape);
    lastShape = shape;
    const g = glassNow; lastGlass = [w.color, levelOf(w)];
    // Let the starting level paint first, so the wine visibly rises or falls to its new level.
    requestAnimationFrame(() => requestAnimationFrame(() => { g.set(...lastGlass, tilt); clearTimeout(settle); settle = setTimeout(() => g.set(...lastGlass), 160); }));
    const feel = FEEL[BANDS.findIndex(b => w.body < b[2])];
    label.replaceChildren(h('a', { href: `#/wine/${encodeURIComponent(w.id)}` }, w.name), h('span', { class: 'soft' }, `${feel[0]}: ${feel[1]}`));
  };
  show(wines[i]);
  const scale = bodyScale(wines, i, (w, from) => show(w, wines.indexOf(w) > from ? -7 : 7));
  return h('section', { class: 'explorer', 'aria-label': 'Body scale' }, holder, label, scale);
}
