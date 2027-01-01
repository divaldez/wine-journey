'use strict';
const app = document.getElementById('app');
const SCALES = {
  sweetness: ['Sweetness', 'Bone dry', 'Very sweet'], acidity: ['Acidity (mouth-watering)', 'Soft', 'Zingy'],
  tannin: ['Tannin (mouth-drying)', 'Silky', 'Grippy'], body: ['Body', 'Light, like water', 'Full, like cream'],
  finish: ['Finish', 'Gone quickly', 'Lingers'], complexity: ['Complexity', 'Simple', 'Many layers'],
};
const VERDICTS = ['Tap a star to rate it', 'Not for me', 'Just okay', 'I liked it', 'Really good', 'A favorite'];
const BANDS = [['Light bodied', 0, 2.3], ['Medium bodied', 2.3, 3.7], ['Full bodied', 3.7, 9]];

/* ---------- storage ---------- */
let db;
const state = { ids: [], custom: [], notes: {}, lastBackup: 0 };
const openDb = () => new Promise((ok, no) => {
  const r = indexedDB.open('wine-journey', 1);
  r.onupgradeneeded = () => { for (const s of ['notes', 'photos', 'wines', 'settings']) r.result.createObjectStore(s, { keyPath: 'id' }); };
  r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error);
});
// Runs fn(tx) and resolves only when everything in it is safely on disk.
const write = (stores, fn) => new Promise((ok, no) => {
  const tx = db.transaction(stores, 'readwrite');
  tx.oncomplete = ok; tx.onerror = tx.onabort = () => no(tx.error);
  fn(tx);
});
const all = store => new Promise((ok, no) => { const r = db.transaction(store).objectStore(store).getAll(); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
const getPhoto = id => new Promise((ok, no) => { const r = db.transaction('photos').objectStore('photos').get(id); r.onsuccess = () => ok(r.result?.data); r.onerror = () => no(r.error); });
async function load() {
  const [notes, wines, settings] = await Promise.all([all('notes'), all('wines'), all('settings')]);
  const set = Object.fromEntries(settings.map(s => [s.id, s.value]));
  state.notes = Object.fromEntries(notes.map(n => [n.id, n]));
  state.custom = wines; state.ids = set.list || [...STARTER]; state.lastBackup = set.lastBackup || 0;
}
const saveSetting = (id, value) => write(['settings'], t => t.objectStore('settings').put({ id, value }));
const failed = e => { console.error(e); toast('That did not save. Your phone may be low on storage.'); };

let pending = null, timer;
function flush() {
  clearTimeout(timer);
  if (!pending) return Promise.resolve();
  const n = pending; pending = null;
  return write(['notes'], t => t.objectStore('notes').put(n)).catch(failed);
}
function change(note, fields, tasting) {
  Object.assign(note, fields, { updated: Date.now() });
  if (tasting && note.tasted === undefined) setTasted(note, true);
  state.notes[note.id] = note;
  if (pending && pending !== note) flush();
  pending = note; clearTimeout(timer); timer = setTimeout(flush, 250);
}
const today = () => { const d = new Date(); return new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); };
function setTasted(note, on) { note.tasted = on; if (on && !note.date) note.date = today(); }
addEventListener('pagehide', flush);
document.addEventListener('visibilitychange', () => { if (document.hidden) flush(); });

/* ---------- helpers ---------- */
function h(tag, props = {}, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (v === undefined || v === null || v === false) continue;
    if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k === 'value') el.value = v;
    else if (k === 'color') el.style.setProperty('--c', v);
    else el.setAttribute(k, v === true ? '' : v);
  }
  el.append(...kids.flat().filter(k => k !== null && k !== undefined && k !== false));
  return el;
}
let toastTimer;
function toast(msg) { const t = document.getElementById('toast'); t.textContent = msg; t.className = 'show'; clearTimeout(toastTimer); toastTimer = setTimeout(() => t.className = '', 3200); }
const wineById = id => state.custom.find(w => w.id === id) || LIBRARY.find(w => w.id === id);
const myWines = () => state.ids.map(wineById).filter(Boolean).sort((a, b) => a.body - b.body);
const isTasted = w => !!state.notes[w.id]?.tasted;
const glass = w => miniGlass(w, isTasted(w));
const flavorName = key => { const [g, item] = key.split('.'); return item || FLAVORS[g]?.[0] || g; };
const stars = n => '★'.repeat(n);
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
const day = d => new Date(d + 'T12:00').toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
const back = (href = '#/') => h('a', { class: 'back', href }, '‹ Back');
const installed = () => navigator.standalone || matchMedia('(display-mode: standalone)').matches;
const unsaved = () => Object.values(state.notes).filter(n => n.updated > state.lastBackup).length;

/* ---------- list ---------- */
let tab = sessionStorage.tab || 'white';
const tabOf = w => w.type === 'white' || w.type === 'red' ? w.type : 'other';
function listView() {
  const wines = myWines(), done = wines.filter(isTasted);
  const tabs = [['white', 'White'], ['red', 'Red'], ...(wines.some(w => tabOf(w) === 'other') ? [['other', 'Other']] : [])];
  if (!tabs.some(t => t[0] === tab)) tab = 'white';
  const wineList = () => {
    const shown = wines.filter(w => tabOf(w) === tab);
    return h('div', {}, shown.length > 0 && explorer(shown, tab),
      BANDS.map(([name, lo, hi]) => {
        const rows = shown.filter(w => w.body >= lo && w.body < hi);
        return rows.length ? [h('h2', { class: 'band' }, name), rows.map(wineRow)] : [];
      }).flat(2),
      !shown.length && h('p', { class: 'soft card' }, 'No wines here yet. Add one to get going.'));
  };
  // Only the wines change between tabs. The title and tabs stay put while one list melts into the other.
  let current = wineList();
  const lists = h('div', { class: 'lists' }, current);
  const buttons = tabs.map(([id, name]) => h('button', { 'aria-pressed': String(tab === id), onclick: () => {
    if (tab === id) return;
    tab = sessionStorage.tab = id;
    buttons.forEach((b, i) => b.setAttribute('aria-pressed', String(tabs[i][0] === id)));
    const old = current; current = wineList();
    if (calm() || !old.animate) return lists.replaceChildren(current);
    lists.replaceChildren(old, current);
    old.className = 'leaving'; old.inert = true;
    // One glass reshapes and the color scale blends. Words leave before the new ones arrive, so they never overlap.
    const words = '.caption, .marker, .zones, .band, .wine, .card', fade = (el, from, to, duration, delay = 0) => el.animate([{ opacity: from }, { opacity: to }], { duration, delay, easing: 'ease-out', fill: 'both' });
    old.querySelector('.holder')?.replaceChildren(); // its space stays, so nothing below it moves
    old.querySelectorAll(words).forEach(el => fade(el, 1, 0, 110));
    current.querySelectorAll(words).forEach(el => fade(el, 0, 1, 220, 100));
    current.querySelectorAll('.wedge, .ticks').forEach(el => fade(el, 0, 1, 320));
    setTimeout(() => old.remove(), 330);
  } }, name));
  return [
    h('header', { class: 'masthead home' }, h('h1', {}, 'Wine Journey'), h('span', { class: 'soft' }, `${done.length} of ${wines.length} tasted`), reminder()),
    h('div', { class: 'seg' }, buttons), lists, h('p', { class: 'foot' }, h('a', { class: 'link', href: '#/backup' }, 'Backup and restore')),
  ];
}
// At most one quiet line under the title: a backup when one is due, otherwise how to install.
function reminder() {
  const due = unsaved() >= 5, canInstall = !installed() && matchMedia('(pointer: coarse)').matches;
  if (due) return h('a', { class: 'link', href: '#/backup' }, `${plural(unsaved(), 'page')} to back up ›`);
  return canInstall && h('details', {}, h('summary', {}, 'Install this on your phone'),
    h('p', { class: 'soft' }, 'On iPhone: tap Share in Safari, then Add to Home Screen. On Android: open the browser menu, then Install app. Do this before writing notes: on iPhone, notes written in Safari do not move to the installed app by themselves.'));
}
// The bar at the bottom of the main pages. It stays put while the pages change behind it.
const NAV = [['', '#/', 'Wines', '<path d="M8 3.500h8c1.200 5-.2 9-4 9s-5.200-4-4-9zM12 12.500V20M8.500 20.500h7"/>'], ['journal', '#/journal', 'Journal', '<path d="M7 3.500h11.500v17H7a2 2 0 0 1-2-2v-13a2 2 0 0 1 2-2zM8.500 3.500v17M11.500 8.500h4M11.500 12h4"/>'], ['roadmap', '#/roadmap', 'Roadmap', '<circle cx="6" cy="19" r="2"/><circle cx="18" cy="5" r="2"/><path d="M8 19h7.500a3.500 3.500 0 0 0 0-7h-7a3.500 3.500 0 0 1 0-7H16"/>'], ['add', '#/add', 'Add a wine', '<path d="M12 5v14M5 12h14"/>']];
const navBar = document.getElementById('nav');
navBar.append(h('div', {}, NAV.map(([, href, name, art]) => h('a', { href, onclick: () => { if ((location.hash || '#/') === href) scrollTo({ top: 0, behavior: calm() ? 'auto' : 'smooth' }); } }, svg('0 0 24 24', art), name))));
function drawNav(page) {
  const at = NAV.findIndex(n => n[0] === page);
  document.body.classList.toggle('has-nav', at >= 0);
  [...navBar.firstChild.children].forEach((a, i) => i === at ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
}
function wineRow(w) {
  const n = state.notes[w.id];
  return h('a', { class: 'wine', href: `#/wine/${encodeURIComponent(w.id)}` }, menuLine(w,
    n?.rating ? h('span', { class: 'stars', role: 'img', 'aria-label': plural(n.rating, 'star') }, stars(n.rating)) : null, glass(w), isTasted(w) && h('span', { class: 'sr' }, 'Tasted')),
    h('small', {}, n?.producer || (w.flavors || []).slice(0, 3).map(flavorName).join(', ') || w.from || TYPES[w.type][0]));
}
const menuLine = (w, ...end) => h('span', { class: 'line' }, h('span', { class: 'name' }, w.name), h('span', { class: 'dots', 'aria-hidden': 'true' }), ...end);

/* ---------- wine page ---------- */
let sense = 'smell';
function wineView(id) {
  const w = wineById(id);
  if (!w) return [back(), h('p', {}, 'That wine is not in your journal.')];
  const n = state.notes[id] || { id };

  const pour = bigGlass(shapeOf(w), w.color, 0), fill = tilt => pour.set(w.color, levelOf(w), tilt);
  requestAnimationFrame(() => requestAnimationFrame(() => fill())); // paint empty first, so the wine pours in
  const peers = [...new Set([...myWines().filter(p => tabOf(p) === tabOf(w)), w])].sort((a, b) => a.body - b.body);
  const head = h('header', { class: 'center winehead' }, pour.el, h('h1', {}, w.name),
    h('span', { class: 'soft' }, `${TYPES[w.type][0]}, ${BANDS.find(b => w.body < b[2])[0].toLowerCase()}`), bodyScale(peers, peers.indexOf(w)));
  const mark = h('button', { class: 'btn wide', onclick: () => {
    setTasted(n, !n.tasted); change(n, {}); refresh(); dateInput.value = n.date || ''; drawSums();
  } });
  const sums = [], drawSums = () => sums.forEach(f => f());
  const drawMark = () => { mark.textContent = n.tasted ? '✓ Tasted' : 'Mark as tasted'; mark.classList.toggle('primary', !n.tasted); mark.setAttribute('aria-pressed', String(!!n.tasted)); };
  drawMark();
  const refresh = () => {
    drawMark();
    if (!n.tasted) return;
    fill(-9); setTimeout(() => fill(8), 200); setTimeout(() => fill(), 400); // a little swirl
    toast(`Cheers! ${plural(myWines().filter(isTasted).length, 'wine')} tasted`);
  };
  const edit = (fields) => { const before = n.tasted; change(n, fields, true); if (n.tasted !== before) { refresh(); dateInput.value = n.date || ''; drawSums(); } };

  // The list is built once and updated in place, so opening and closing can glide.
  const flavorList = () => {
    const paints = [], paint = () => paints.forEach(p => p(n[sense] || []));
    const button = (key, cls, ...kids) => {
      const el = h('button', { class: cls, onclick: () => {
        const picked = n[sense] || [], g = key.split('.')[0];
        edit({ [sense]: picked.includes(key) ? picked.filter(k => k !== key && !k.startsWith(key + '.')) : [...new Set([...picked, g, key])] }); paint();
      } }, ...kids);
      paints.push(picked => el.setAttribute('aria-pressed', String(picked.includes(key))));
      return el;
    };
    const groups = h('div', { style: 'margin-top:12px' }, Object.entries(FLAVORS).map(([g, [name, items]]) => {
      const pic = icon(g, false), group = h('div', { class: 'group' },
        button(g, '', h('span', { class: 'box', 'aria-hidden': 'true' }, '✓'), pic, name, (w.flavors || []).some(f => f.split('.')[0] === g) && h('span', { class: 'typical' }, 'typical')),
        h('div', { class: 'drop' }, h('div', {}, h('div', { class: 'chips' }, items.map(i => button(`${g}.${i}`, 'chip', i))))));
      paints.push(picked => { const on = picked.includes(g); group.classList.toggle('open', on); pic.classList.toggle('on', on); });
      return group;
    }));
    const tabs = [['smell', 'Smell'], ['taste', 'Taste']].map(([s, name]) => {
      const el = h('button', { onclick: () => { if (sense === s) return; sense = s; paint(); } });
      paints.push(() => { const c = (n[s] || []).filter(k => !k.includes('.')).length; el.textContent = name + (c ? ` (${c})` : ''); el.setAttribute('aria-pressed', String(sense === s)); });
      return el;
    });
    paint();
    return h('div', {}, h('div', { class: 'seg' }, tabs), groups);
  };

  const scale = key => {
    const [name, lo, hi] = SCALES[key], usual = ['finish', 'complexity'].includes(key) ? 0 : Math.round(w[key] || 0);
    const disc = h('span', { class: 'disc', 'aria-hidden': 'true' });
    const steps = [1, 2, 3, 4, 5].map(v => h('button', { class: usual === v ? 'usual' : '', 'aria-label': `${name} ${v} of 5${usual === v ? ', typical' : ''}`, onclick: () => { edit({ [key]: n[key] === v ? undefined : v }); draw(); } }, String(v)));
    // One disc glides from number to number. The first time, it grows in place instead.
    const draw = () => {
      const v = n[key];
      steps.forEach((b, i) => b.setAttribute('aria-pressed', String(i + 1 === v)));
      if (v) { disc.style.left = `calc((100% - 46px) * ${(v - 1) / 4})`; void disc.offsetWidth; }
      disc.classList.toggle('on', !!v);
    };
    draw();
    return h('fieldset', { class: 'scale' }, h('legend', {}, name), h('div', { class: 'steps' }, disc, steps),
      h('div', { class: 'ends', 'aria-hidden': 'true' }, h('span', {}, lo), h('span', {}, hi)));
  };
  const rating = () => {
    let was = n.rating || 0;
    const all = [1, 2, 3, 4, 5].map(v => h('button', { 'aria-label': plural(v, 'star'), onclick: () => { edit({ rating: n.rating === v ? undefined : v }); draw(); } }, '☆', h('span', { 'aria-hidden': 'true' }, '★')));
    // Stars fill one after another from the old rating to the new one, and empty in reverse.
    const draw = () => {
      const now = n.rating || 0;
      all.forEach((b, i) => {
        b.style.setProperty('--d', `${Math.max(0, now > was ? i - was : was - 1 - i) * 45}ms`);
        b.classList.toggle('on', i < now); b.setAttribute('aria-pressed', String(now === i + 1));
      });
      was = now;
    };
    draw();
    return h('div', { class: 'rate' }, all);
  };
  const pick = (key, options) => {
    const all = options.map(o => h('button', { class: 'chip', onclick: () => { change(n, { [key]: n[key] === o ? undefined : o }); draw(); } }, o));
    const draw = () => all.forEach((b, i) => b.setAttribute('aria-pressed', String(n[key] === options[i])));
    draw();
    return h('div', { class: 'chips', style: 'margin-bottom:14px' }, all);
  };
  const field = (key, label, props = {}) => h('label', { class: 'field' }, label, h(props.area ? 'textarea' : 'input', { value: n[key] || '', autocomplete: 'off', ...props, area: null, oninput: e => change(n, { [key]: e.target.value }) }));
  const dateField = field('date', 'Date', { type: 'date' }), dateInput = dateField.querySelector('input');
  const producerField = field('producer', 'Producer or name');

  const photoBox = h('div', {});
  const drawPhoto = data => photoBox.replaceChildren(...[data && h('img', { class: 'photo', src: data, alt: `Label of your ${w.name}` }),
    h('div', { class: 'row wrap' }, h('label', { class: 'btn file' }, data ? 'Replace photo' : 'Add a label photo', h('input', { type: 'file', accept: 'image/*', 'aria-label': 'Label photo', onchange: async e => {
      const f = e.target.files[0]; if (!f) return;
      let small; try { small = await shrink(f); } catch { return toast('That photo could not be opened. Try another one.'); }
      try { await write(['photos'], t => t.objectStore('photos').put({ id, data: small })); change(n, { hasPhoto: true }); drawPhoto(small); } catch (err) { failed(err); }
    } })), data && h('button', { class: 'link danger', onclick: async () => {
      if (!confirm('Delete this photo? This cannot be undone.')) return;
      try { await write(['photos'], t => t.objectStore('photos').delete(id)); change(n, { hasPhoto: false }); drawPhoto(); } catch (err) { failed(err); }
    } }, 'Delete photo'))].filter(Boolean));
  // A folded section: its title, what is already filled in, and the fields behind a tap.
  const fold = (title, hint, filled, ...body) => {
    const sum = h('span', { class: 'sum' }), box = h('div', { class: 'fold' }), drop = h('div', { class: 'drop' }, h('div', {}, h('div', { class: 'inside' }, body)));
    const head = h('button', { 'aria-expanded': 'false', onclick: () => head.setAttribute('aria-expanded', String(box.classList.toggle('open'))) }, h('span', { class: 'words' }, h('span', { class: 'name' }, title), sum), h('span', { class: 'sign', 'aria-hidden': 'true' }));
    const draw = () => { const t = filled().filter(Boolean).join(', '); sum.textContent = t || hint; sum.classList.toggle('has', !!t); };
    sums.push(draw); draw();
    for (const e of ['input', 'click', 'change']) box.addEventListener(e, () => setTimeout(draw));
    box.append(head, drop);
    return box;
  };
  drawPhoto(); if (n.hasPhoto) getPhoto(id).then(drawPhoto).catch(console.error);

  const facts = [[placesFor(w).length ? '' : 'Famous from', w.from], ['Serve at', w.serve], ['Eat with', w.food]].filter(f => f[0] && f[1]);
  const about = h('div', { class: 'panel' }, sommNote(w), (w.flavors || []).length > 0 && h('ul', { class: 'expect', 'aria-label': 'Typical flavors' }, w.flavors.map(f => h('li', {}, icon(f.split('.')[0], true), flavorName(f)))),
    facts.length > 0 && h('section', { class: 'card', 'aria-label': 'What to expect' }, h('dl', {}, facts.flatMap(([a, b]) => [h('dt', {}, a), h('dd', {}, b)]))),
    whereSection(w), bottleSection(w, n, producerField.querySelector('input')));
  // Stars with their meaning, buy again, and a journal box that grows with the note.
  const verdict = () => {
    const means = h('p', { class: 'means', 'aria-live': 'polite' });
    const answers = ['Yes', 'Maybe', 'No'].map(a => h('button', { onclick: () => change(n, { again: n.again === a ? undefined : a }) }, a));
    const area = h('textarea', { value: n.notes || '', autocomplete: 'off', oninput: () => { change(n, { notes: area.value }); draw(); } });
    const draft = h('button', { class: 'link draft', onclick: () => { area.value = noticed(); change(n, { notes: area.value }); draw(); area.focus(); } });
    // A first line made from the ticked flavors. A group is only named when nothing inside it was ticked.
    const noticed = () => {
      const keys = [...new Set([...(n.smell || []), ...(n.taste || [])])];
      const names = keys.filter(k => k.includes('.') || !keys.some(o => o.startsWith(k + '.'))).slice(0, 4).map(k => flavorName(k).toLowerCase().replace(' and ', ' & '));
      return names.length ? `I noticed ${names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}` : names[0]}. ` : '';
    };
    const grow = () => { if (area.offsetParent) { area.style.height = 'auto'; area.style.height = `${area.scrollHeight + 2}px`; } };
    const draw = () => {
      const r = n.rating || 0, text = noticed();
      means.textContent = VERDICTS[r]; means.classList.toggle('none', !r);
      answers.forEach(b => b.setAttribute('aria-pressed', String(n.again === b.textContent)));
      area.placeholder = !r ? 'What stood out?' : r < 3 ? 'What put you off?' : r === 3 ? 'What did you like? What was missing?' : 'What made it so good?';
      draft.hidden = !text || !!area.value.trim(); draft.textContent = `Start with “${text.trim()}”`;
      grow();
    };
    const el = h('div', { class: 'card verdict' }, rating(), means,
      h('fieldset', { class: 'again' }, h('legend', {}, 'Would you buy it again?'), h('div', {}, answers)),
      h('label', { class: 'journal' }, 'In your own words', area), draft);
    draw();
    new ResizeObserver(() => requestAnimationFrame(grow)).observe(area); // also runs when My notes is first shown
    // Ticking a flavor higher up the page updates the suggested first line.
    queueMicrotask(() => { draw(); el.closest('.panel')?.addEventListener('click', draw); });
    return el;
  };
  const details = [
    fold('The bottle', 'Producer, vintage, price, photo', () => [n.producer, n.vintage, n.price, n.region, n.hasPhoto && 'photo'], producerField, h('div', { class: 'two' }, field('vintage', 'Vintage', { inputmode: 'numeric' }), field('price', 'Price', { inputmode: 'decimal' })), field('region', 'Region'), photoBox),
    fold('Food', 'What you ate, and did it work', () => [n.food, n.pairing], field('food', 'What you ate with it'), h('p', { class: 'ask' }, 'Did they work together?'), pick('pairing', ['Great match', 'Fine', 'Clashed'])),
    fold('The moment', 'When, where, with whom', () => [n.date && day(n.date), n.place, n.company], dateField, field('place', 'Where'), field('company', 'With whom'))];
  const notes = h('div', { class: 'panel' },
    h('h2', {}, 'What do you notice?'), h('p', { class: 'soft center' }, 'Tick a group to see specific flavors.'), flavorList(),
    h('h2', {}, 'How does it feel?'), w.body && !w.isCustom ? h('p', { class: 'soft center' }, 'The small underline marks what is typical for this wine.') : null,
    h('div', { class: 'card' }, ['sweetness', 'acidity', ...(w.tannin || ['red', 'orange'].includes(w.type) ? ['tannin'] : []), 'body', 'finish', 'complexity'].map(scale)),
    h('h2', {}, 'Your verdict'), verdict(),
    h('h2', {}, 'Keep the details'),
    h('div', { class: 'details' }, details));

  // Learning and writing are separate tabs. A wine you have tasted, or opened from the journal, opens on your notes.
  const panels = [about, notes]; let at = n.tasted || cameFrom === '#/journal' ? 1 : 0;
  notes.hidden = at === 0; about.hidden = at === 1;
  const holder = h('div', { class: 'lists' }, panels);
  const draw = () => tabs.forEach((b, i) => b.setAttribute('aria-pressed', String(i === at)));
  const tabs = ['About', 'My notes'].map((name, i) => h('button', { onclick: () => {
    if (at === i) return;
    const old = panels[at], now = panels[i]; at = i; draw();
    const top = holder.getBoundingClientRect().top + scrollY - bar.offsetHeight;
    [old, now].forEach(p => p.getAnimations?.().forEach(a => a.cancel()));
    now.hidden = false; now.inert = false; now.classList.remove('leaving');
    if (scrollY > top) scrollTo(0, top);
    if (calm() || !old.animate) { old.hidden = true; return; }
    old.classList.add('leaving'); old.inert = true;
    old.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 110, easing: 'ease-out', fill: 'forwards' }).onfinish = () => { old.hidden = true; old.inert = false; old.classList.remove('leaving'); old.getAnimations().forEach(a => a.cancel()); };
    now.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 220, delay: 90, easing: 'ease-out', fill: 'backwards' });
  } }, name));
  draw();
  const bar = h('div', { class: 'seg pagetabs' }, tabs);
  return [back(cameFrom), head, h('div', { style: 'margin-top:22px' }, mark), bar, holder,
    h('button', { class: 'link danger', onclick: () => removeWine(w) }, w.isCustom ? 'Delete this wine' : 'Remove from my list')];
}
async function removeWine(w) {
  if (!confirm(w.isCustom ? `Delete ${w.name} and all its notes? This cannot be undone.` : `Remove ${w.name} from your list? Your notes are kept and come back if you add it again.`)) return;
  await flush();
  const ids = state.ids.filter(i => i !== w.id);
  try {
    await write(['settings', 'notes', 'photos', 'wines'], t => {
      t.objectStore('settings').put({ id: 'list', value: ids });
      if (w.isCustom) for (const s of ['notes', 'photos', 'wines']) t.objectStore(s).delete(w.id);
    });
  } catch (e) { return failed(e); }
  state.ids = ids;
  if (w.isCustom) { state.custom = state.custom.filter(c => c.id !== w.id); delete state.notes[w.id]; }
  location.hash = '#/';
}
async function shrink(file) {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image(); img.src = url; await img.decode();
    const k = Math.min(1, 1200 / Math.max(img.naturalWidth, img.naturalHeight));
    const c = h('canvas', { width: Math.round(img.naturalWidth * k), height: Math.round(img.naturalHeight * k) });
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    const out = c.toDataURL('image/jpeg', .78);
    if (!out.startsWith('data:image/jpeg')) throw new Error('Could not convert photo');
    return out;
  } finally { URL.revokeObjectURL(url); }
}

/* ---------- journal ---------- */
// Everything you can fill in, apart from the date, which the app sets by itself.
const FILLED = ['tasted', 'rating', 'again', 'notes', 'producer', 'vintage', 'price', 'region', 'food', 'pairing', 'place', 'company', 'hasPhoto', ...Object.keys(SCALES)];
const hasNotes = n => FILLED.some(k => typeof n[k] === 'string' ? n[k].trim() : n[k]) || ['smell', 'taste'].some(k => n[k]?.length);
function journalView() {
  // Wines taken off the list keep their notes, so they are shown here too.
  const pages = Object.values(state.notes).filter(hasNotes).map(n => ({ n, w: wineById(n.id) })).filter(p => p.w).sort((a, b) => b.n.updated - a.n.updated);
  const tasted = pages.filter(p => p.n.tasted).length;
  return [h('header', { class: 'masthead' }, h('h1', {}, 'Journal'), pages.length > 0 && h('span', { class: 'soft' }, `${plural(pages.length, 'wine')}, ${tasted} tasted`)),
    pages.length ? [h('p', { class: 'soft center swipehint' }, 'Swipe a wine left to remove it.'), h('div', { class: 'entries' }, pages.map(entry))] : h('p', { class: 'soft center' }, 'Nothing here yet. Taste a wine or write a note about one, and it will show up here.')];
}
function entry({ n, w }) {
  const picked = new Set([...(n.smell || []), ...(n.taste || [])]);
  const flavors = [...picked].filter(k => k.includes('.') || ![...picked].some(o => o.startsWith(k + '.'))).length;
  const facts = [n.tasted ? (n.date ? day(n.date) : 'Tasted') : 'Not tasted yet', n.producer?.trim(), flavors && plural(flavors, 'flavor'), n.again && `buy again: ${n.again.toLowerCase()}`, !state.ids.includes(w.id) && 'not on your list'].filter(Boolean);
  // Each row scrolls sideways to uncover Remove. Only one is open at a time, and tapping an open row closes it.
  const close = el => el.scrollTo({ left: 0, behavior: calm() ? 'auto' : 'smooth' }), isOpen = el => el.scrollLeft > 10;
  const row = h('div', { class: 'entry', ontouchstart: () => row.parentNode.querySelectorAll('.entry').forEach(o => { if (o !== row && isOpen(o)) close(o); }) },
    h('a', { class: 'wine', href: `#/wine/${encodeURIComponent(w.id)}`, onclick: e => { if (isOpen(row)) { e.preventDefault(); close(row); } } }, menuLine(w,
      n.rating ? h('span', { class: 'stars', role: 'img', 'aria-label': plural(n.rating, 'star') }, stars(n.rating)) : null, glass(w)),
      h('small', {}, facts.join(', ')), n.notes?.trim() && h('small', { class: 'quote' }, `“${n.notes.trim()}”`)),
    h('button', { class: 'remove', 'aria-label': `Remove ${w.name} from your journal`, onclick: () => eraseNotes(w) }, 'Remove'));
  return row;
}
// Erases what you wrote about one wine. The wine itself stays where it is.
async function eraseNotes(w) {
  if (!confirm(`Remove ${w.name} from your journal? Your rating, flavors, notes and photo for this wine will be erased. This cannot be undone.`)) return;
  await flush();
  try { await write(['notes', 'photos'], t => { for (const s of ['notes', 'photos']) t.objectStore(s).delete(w.id); }); } catch (e) { return failed(e); }
  delete state.notes[w.id];
  render(true); toast(`${w.name} removed from your journal`);
}

/* ---------- add a wine ---------- */
const plain = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/’/g, "'").toLowerCase();
async function addToList(id, wine) {
  const ids = [...new Set([...state.ids, id])];
  await write(['settings', 'wines'], t => { t.objectStore('settings').put({ id: 'list', value: ids }); if (wine) t.objectStore('wines').put(wine); });
  state.ids = ids; if (wine) state.custom.push(wine);
}
function addView() {
  const results = h('div', {});
  const search = h('input', { class: 'search', type: 'search', placeholder: 'Search by name, flavor or region', 'aria-label': 'Search wines', autocomplete: 'off', oninput: () => draw() });
  const draw = () => {
    const q = plain(search.value.trim());
    const found = LIBRARY.filter(w => !state.ids.includes(w.id) && plain([w.name, w.from, TYPES[w.type][0], ...w.flavors.map(flavorName)].join(' ')).includes(q));
    const already = q ? myWines().filter(w => plain(w.name).includes(q)) : [];
    results.replaceChildren(...found.map(w => h('button', { class: 'wine', onclick: async () => {
      try { await addToList(w.id); tab = sessionStorage.tab = tabOf(w); toast(`${w.name} added`); draw(); } catch (e) { failed(e); }
    } }, menuLine(w, h('span', { class: 'do' }, 'Add')), h('small', {}, `${TYPES[w.type][0]}. ${w.from}`))),
      ...already.map(wineRow), ...(!found.length && !already.length ? [h('p', { class: 'soft' }, 'Not in the library. You can add it yourself below.')] : []),
      h('a', { class: 'btn wide primary', style: 'display:block;text-align:center;text-decoration:none;margin-top:18px', href: '#/new', onclick: () => { newName = search.value.trim(); } }, 'Enter a wine myself'));
  };
  draw();
  return [h('header', { class: 'masthead' }, h('h1', {}, 'Add a wine')), search, results];
}
let newName = '';
function newView() {
  let type = 'white', body = 3;
  const name = h('input', { value: newName, required: true, maxlength: 80, autocomplete: 'off' }), from = h('input', { autocomplete: 'off', maxlength: 120 });
  newName = '';
  const choose = (options, get, set) => { const box = h('div', { class: 'chips', style: 'margin:6px 0 18px' }); const draw = () => box.replaceChildren(...options.map(([v, label]) => h('button', { type: 'button', class: 'chip', 'aria-pressed': String(get() === v), onclick: () => { set(v); draw(); } }, label))); draw(); return box; };
  return [back('#/add'), h('h1', { style: 'margin-bottom:16px' }, 'Your own wine'), h('form', { class: 'card', onsubmit: async e => {
    e.preventDefault();
    const label = name.value.trim(); if (!label) return name.focus();
    const wine = { id: `my-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`, isCustom: true, name: label, type, body, color: TYPES[type][1], from: from.value.trim(), flavors: [] };
    try { await addToList(wine.id, wine); tab = sessionStorage.tab = tabOf(wine); location.replace(`#/wine/${wine.id}`); } catch (err) { failed(err); }
  } }, h('label', { class: 'field' }, 'Wine or grape name', name), h('b', {}, 'Type'), choose(Object.entries(TYPES).map(([k, v]) => [k, v[0]]), () => type, v => type = v),
    h('b', {}, 'Body'), choose([[1, 'Light'], [2, 'Light to medium'], [3, 'Medium'], [4, 'Medium to full'], [5, 'Full']], () => body, v => body = v),
    h('label', { class: 'field' }, 'Region (optional)', from), h('button', { class: 'btn wide primary' }, 'Add to my list'))];
}

/* ---------- backup ---------- */
function backupView() {
  const last = state.lastBackup ? new Date(state.lastBackup).toLocaleDateString(undefined, { dateStyle: 'long' }) : 'never';
  return [back(), h('h1', {}, 'Backup'), h('div', { class: 'card' }, h('p', {}, 'Your notes and photos are stored only on this device. Save a backup file somewhere safe, such as iCloud Drive or Google Drive.'),
    h('p', { class: 'soft' }, `Last backup: ${last}. ${plural(unsaved(), 'page')} changed since.`), h('button', { class: 'btn wide primary', onclick: exportBackup }, 'Save a backup')),
  h('div', { class: 'card' }, h('p', {}, 'Restoring adds the file to what is here. If a page exists in both, the newer one is kept.'),
    h('label', { class: 'btn file' }, 'Restore from a file', h('input', { type: 'file', accept: '.json,application/json', 'aria-label': 'Backup file', onchange: async e => { const f = e.target.files[0]; e.target.value = ''; if (f) await importBackup(f); } })))];
}
async function exportBackup() {
  try {
    await flush();
    const at = Date.now();
    const data = { app: 'wine-journey', version: 1, saved: at, list: state.ids, wines: state.custom, notes: Object.values(state.notes), photos: await all('photos') };
    const file = new File([JSON.stringify(data)], `wine-journey-${today()}.json`, { type: 'application/json' });
    let shared = false;
    if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [file] })) {
      try { await navigator.share({ files: [file] }); shared = true; } catch (e) { if (e.name === 'AbortError') return; }
    }
    if (!shared) {
      const url = URL.createObjectURL(file), a = h('a', { href: url, download: file.name });
      document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 60000);
    }
    await saveSetting('lastBackup', at); state.lastBackup = at; render(true); toast('Backup file created');
  } catch (e) { console.error(e); toast('The backup could not be created. Please try again.'); }
}
async function importBackup(file) {
  let d;
  const str = v => typeof v === 'string', list = v => Array.isArray(v) ? v : [];
  try { d = JSON.parse(await file.text()); if (d.app !== 'wine-journey' || d.version !== 1 || !Array.isArray(d.notes)) throw 0; }
  catch { return toast('That is not a Wine Journey backup file.'); }
  await flush();
  const wines = list(d.wines).filter(w => w && str(w.id) && w.id.startsWith('my-') && str(w.name) && TYPES[w.type] && w.body >= 1 && w.body <= 5)
    .map(w => ({ id: w.id, isCustom: true, name: w.name, type: w.type, body: +w.body, color: TYPES[w.type][1], from: str(w.from) ? w.from : '', flavors: [] }));
  const known = new Set([...LIBRARY, ...state.custom, ...wines].map(w => w.id));
  const notes = d.notes.filter(n => n && known.has(n.id) && Number.isFinite(n.updated) && n.updated > (state.notes[n.id]?.updated || 0)).map(n => {
    const c = { ...n };
    for (const k of ['smell', 'taste']) c[k] = list(n[k]).filter(str);
    for (const k of ['rating', ...Object.keys(SCALES)]) if (!(Number.isInteger(n[k]) && n[k] >= 1 && n[k] <= 5)) delete c[k];
    for (const k of ['notes', 'producer', 'vintage', 'price', 'region', 'food', 'date', 'place', 'company']) if (!str(n[k])) delete c[k];
    return c;
  });
  const photos = Object.fromEntries(list(d.photos).filter(p => p && str(p.data) && p.data.startsWith('data:image/jpeg;base64,')).map(p => [p.id, p.data]));
  const ids = [...new Set([...state.ids, ...list(d.list).filter(i => known.has(i))])];
  try {
    await write(['settings', 'notes', 'photos', 'wines'], t => {
      t.objectStore('settings').put({ id: 'list', value: ids });
      for (const w of wines) t.objectStore('wines').put(w);
      for (const n of notes) {
        n.hasPhoto = !!photos[n.id]; t.objectStore('notes').put(n);
        if (n.hasPhoto) t.objectStore('photos').put({ id: n.id, data: photos[n.id] }); else t.objectStore('photos').delete(n.id);
      }
    });
    await load(); render(); toast(`${plural(notes.length, 'page')} restored`);
  } catch (e) { failed(e); }
}

/* ---------- start ---------- */
const KEEPS = ['roadmap', 'journal'];
let listScroll = 0, pageScroll = 0, onList = false, cameFrom = '#/', lastPage = '';
function render(keepScroll) {
  const [, page, id] = location.hash.split('/');
  const y = scrollY;
  const views = { wine: () => wineView(decodeURIComponent(id || '')), add: addView, new: newView, backup: backupView, roadmap: roadmapView, journal: journalView };
  const kept = KEEPS.includes(page); // pages that remember their place while you look at a wine
  if (!views[page] || kept) { if (kept && lastPage !== 'wine') pageScroll = 0; cameFrom = kept ? `#/${page}` : '#/'; }
  lastPage = page;
  app.replaceChildren(...(views[page] || listView)().flat().filter(Boolean));
  onList = !views[page]; drawNav(onList ? '' : page);
  scrollTo(0, keepScroll === true ? y : onList ? listScroll : kept ? pageScroll : 0);
}
// Fades from one page to the next. Older phones fade the new page in instead.
function glide() {
  if (calm()) return render();
  if (!document.startViewTransition) { render(); return fadeIn(app); }
  const t = document.startViewTransition(() => render());
  t.ready.catch(() => {}); // skipped when another page opens first, which is fine
}
history.scrollRestoration = 'manual';
addEventListener('scroll', () => { if (onList && !location.hash.slice(2)) listScroll = scrollY; else if (KEEPS.includes(lastPage) && location.hash === `#/${lastPage}`) pageScroll = scrollY; }, { passive: true });
addEventListener('hashchange', () => { flush(); glide(); });
(async () => {
  try { db = await openDb(); await load(); }
  catch (e) { console.error(e); app.append(h('h1', {}, 'Your journal could not open'), h('p', {}, 'This browser is blocking storage, which often happens in private browsing. Open it in a normal window.')); return; }
  render();
  navigator.storage?.persist?.().catch(() => {});
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(console.error);
})();
