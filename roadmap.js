// A beginner's route through the list, set out as a five-course menu: [course, what it teaches, [[wine id, why it is here]]].
const COURSES = [
  ['Easy to like', 'Soft, friendly wines. Just notice what you enjoy.', [
    ['pinot-grigio', 'Light and simple. Everything after this gets compared to it.'],
    ['riesling-sweet', 'A touch of sweetness, kept fresh by acidity.'],
    ['gamay', 'A first red that is all juicy fruit and very little grip.'],
    ['merlot', 'Rounder and darker, but still smooth.']]],
  ['Learn the feel', 'Each of these shows off one sensation clearly.', [
    ['sauvignon-blanc', 'Acidity. Notice how your mouth waters.'],
    ['chardonnay-oaked', 'Body and oak. Rich, with vanilla and butter.'],
    ['pinot-noir', 'A light body can still have plenty to say.'],
    ['cabernet-sauvignon', 'Tannin. That dry grip on your gums.']]],
  ['Beyond the fruit', 'Now look for flowers, herbs, spice and salt.', [
    ['albarino', 'Peach, with a pinch of sea salt.'],
    ['gewurztraminer', 'Perfume. Lychee and roses before you even sip.'],
    ['sangiovese', 'Sour cherry and dried herbs. Pour it with pizza.'],
    ['syrah', 'Black pepper and something savory.']]],
  ['Turn it up', 'Bigger, bolder glasses. Food helps.', [
    ['viognier', 'A full white that smells of ripe apricot.'],
    ['tempranillo', 'What time in oak does to a red.'],
    ['zinfandel', 'Jammy, spicy and warm.'],
    ['malbec', 'Dark, plush and generous.']]],
  ['Worth the wait', 'Subtle or demanding. You are ready for them now.', [
    ['chablis', 'Chardonnay with no oak. Compare it with the one you had earlier.'],
    ['chenin-blanc', 'Quince, honey and sharp acidity, all at once.'],
    ['cabernet-franc', 'Raspberry next to green pepper. An acquired taste.'],
    ['nebbiolo', 'Pale, perfumed and fiercely grippy. The grand finale.']]],
];

function roadmapView() {
  // Wines removed from the list are left off the route.
  const courses = COURSES.map(([name, about, stops]) => [name, about, stops.map(([id, why]) => ({ w: wineById(id), why })).filter(s => s.w && state.ids.includes(s.w.id))]).filter(c => c[2].length);
  const stops = courses.flatMap(c => c[2]), next = stops.find(s => !isTasted(s.w)), done = stops.filter(s => isTasted(s.w)).length;
  const link = w => `#/wine/${encodeURIComponent(w.id)}`;

  let top = h('p', { class: 'center' }, stops.length ? 'You finished the whole route. Cheers!' : 'None of these wines are on your list right now.');
  if (next) {
    const pour = bigGlass(shapeOf(next.w), next.w.color, 0);
    requestAnimationFrame(() => requestAnimationFrame(() => pour.set(next.w.color, levelOf(next.w))));
    top = h('section', { class: 'nextup' }, pour.el, h('span', { class: 'soft' }, done ? 'Your next glass' : 'Start here'), h('a', { href: link(next.w) }, next.w.name), h('p', {}, next.why));
  }
  const stop = ({ w, why }, i, list) => {
    const side = i % 2, last = i === list.length - 1, [a, b] = side ? [70, 26] : [26, 70];
    const road = !last && svg('0 0 96 100', `<path d="M${a} 0C${a} 55 ${b} 45 ${b} 100"/>`, 'road');
    if (road) road.setAttribute('preserveAspectRatio', 'none');
    return h('li', { class: `stop${side ? ' right' : ''}${isTasted(w) ? ' done' : ''}` },
      road,
      h('a', { href: link(w) }, h('span', { class: 'at' }, glass(w)),
        h('span', { class: 'words' }, h('span', { class: 'name' }, w.name), h('small', {}, why),
          w === next?.w ? h('span', { class: 'flag' }, 'Try this next') : isTasted(w) && h('span', { class: 'sr' }, 'Tasted'))));
  };
  return [h('header', { class: 'masthead' }, h('h1', {}, 'The Roadmap'), h('span', { class: 'soft' }, `${done} of ${stops.length} tasted`)), top,
    courses.map(([name, about, list], i) => h('section', { class: 'course' },
      h('span', { class: 'soft' }, `Course ${i + 1}`), h('h2', {}, name), h('p', { class: 'soft' }, about), h('ol', {}, list.map(stop)))),
    h('p', { class: 'soft center' }, 'It’s a suggestion, not a rule. Skip around whenever you like.')];
}
