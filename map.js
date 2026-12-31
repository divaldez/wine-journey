'use strict';
const MAP_W = 327, MAP_H = 226;
function regionMap(key, color) {
  const p = PLACES[key], [lon0, lat0, span] = viewOf(key), k = MAP_H / span, squash = Math.cos(lat0 * Math.PI / 180);
  const px = lon => MAP_W / 2 + (lon - lon0) * squash * k, py = lat => MAP_H / 2 - (lat - lat0) * k;
  const shape = rings => rings.map(r => {
    const n = r.split(' '); let x = 0, y = 0, d = '', x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (let i = 0; i < n.length; i += 2) {
      x += +n[i]; y += +n[i + 1]; const a = px(x / 50), b = py(y / 50);
      x0 = Math.min(x0, a); x1 = Math.max(x1, a); y0 = Math.min(y0, b); y1 = Math.max(y1, b);
      d += `${i ? 'L' : 'M'}${a.toFixed(1)} ${b.toFixed(1)}`;
    }
    return x1 < 0 || x0 > MAP_W || y1 < 0 || y0 > MAP_H ? '' : d + 'z';
  }).join('');
  const others = Object.entries(LAND).filter(([id]) => id !== p.code).map(([, rings]) => shape(rings)).join('');
  const x = px(p.lon), y = py(p.lat);
  const el = svg(`0 0 ${MAP_W} ${MAP_H}`, `<path class="land" d="${others}"/><path class="home" d="${shape(LAND[p.code] || [])}"/>
    <circle class="halo" cx="${x}" cy="${y}" r="17"/><circle class="spot" cx="${x}" cy="${y}" r="6.500"/>`, 'map');
  el.style.setProperty('--c', color);
  el.removeAttribute('aria-hidden'); el.setAttribute('role', 'img'); el.setAttribute('aria-label', `Map of ${p.country} with ${p.name} marked`);
  return el;
}
// A wine you typed in yourself gets a map when its region mentions a place the app knows.
function placesFor(w) {
  if (GROWN[w.id]) return GROWN[w.id];
  const from = plain(w.from || '');
  return from ? Object.keys(PLACES).filter(k => from.includes(plain(PLACES[k].name.split(',')[0]))).slice(0, 1) : [];
}
function whereSection(w) {
  const keys = placesFor(w); if (!keys.length) return null;
  const view = h('div', { class: 'view' }), choices = h('div', { class: 'seg places' });
  let at = 0;
  const show = key => {
    if (view.firstChild && keys[at] === key) return;
    const p = PLACES[key];
    const old = view.lastElementChild, next = h('div', {}, regionMap(key, w.color), h('p', { class: 'place' }, keys.length > 1 ? h('span', { class: 'soft' }, p.climate) : [p.name.includes(p.country) ? p.name : `${p.name}, ${p.country}`, h('span', { class: 'soft' }, p.climate)]));
    // The new map slides open over the old one, so the space is never blank and the two never mix.
    view.replaceChildren(...[old, next].filter(Boolean));
    if (old) { old.className = 'under'; old.inert = true; 
      const right = keys.indexOf(key) > at;
      if (!calm()) next.animate?.([{ clipPath: right ? 'inset(0 0 0 100%)' : 'inset(0 100% 0 0)' }, { clipPath: 'inset(0)' }], { duration: 380, easing: 'cubic-bezier(.3, .7, .2, 1)' });
      setTimeout(() => old.remove(), calm() ? 0 : 400);
    }
    at = keys.indexOf(key);
    if (keys.length > 1) choices.replaceChildren(...keys.map(k => h('button', { 'aria-pressed': String(k === key), onclick: () => { show(k); choices.children[keys.indexOf(k)].focus({ preventScroll: true }); } }, h('span', {}, PLACES[k].name.split(',')[0]), h('small', {}, PLACES[k].code === '840' ? PLACES[k].name.split(', ')[1] : PLACES[k].country))));
  };
  show(keys[0]);
  return h('section', { class: 'where', 'aria-label': 'Where it grows' }, h('h2', {}, 'Where it grows'), keys.length > 1 ? choices : null, view);
}
