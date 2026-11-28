// Wires the controls to the deal list: reads the filters, redraws the grid and the totals.

import { deals } from './deals.js';
import { select, summary, facet, bestPerCategory } from './filters.js';
import { card } from './cards.js';

const el = (id) => document.getElementById(id);
const grid = el('grid');
const countLine = el('count');
const empty = el('empty');
const stats = el('stats');
const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });

const state = { q: '', cat: '', store: '', minoff: 0, sort: 'off' };

// Every deal carries its read time; the stats line says the window they fall in, so the
// page states how fresh the whole list is instead of picking one card's time.
const times = deals.map((d) => (d.read_at.match(/\d{2}:\d{2}/) || [''])[0]).filter(Boolean).sort();
const readWindow = times.length ? `${times[0]} to ${times[times.length - 1]} UTC` : 'earlier today';

// A filtered view keeps its own address, so it can be linked and photographed with the filters filled in.
const fromHash = new URLSearchParams(location.hash.slice(1));
for (const key of ['q', 'cat', 'store', 'sort']) if (fromHash.get(key)) state[key] = fromHash.get(key);
if (fromHash.get('minoff')) state.minoff = Number(fromHash.get('minoff'));

function fill(selectEl, values, first) {
  for (const value of values) {
    const option = document.createElement('option');
    option.value = value;
    option.textContent = value;
    selectEl.append(option);
  }
  if (first) selectEl.firstElementChild.textContent = first;
}

function paintStats(list) {
  const s = summary(list);
  stats.textContent = '';
  const items = [
    [`${s.count} deals shown`, `read at the source, ${readWindow}`],
    [`${s.median}% median cut`, 'the middle deal of what you are looking at'],
    [`${s.stores} stores, ${s.cats} categories`, `${s.notNew} not-new units marked, ${s.coded} need a code`],
    [`${s.msrp} list-price cuts`, 'measured against the maker list price, not a price a store charged'],
  ];
  for (const [big, small] of items) {
    const box = document.createElement('div');
    box.className = 'stat';
    const b = document.createElement('strong');
    b.textContent = big;
    const p = document.createElement('span');
    p.textContent = small;
    box.append(b, p);
    stats.append(box);
  }
}

function paint() {
  const list = select(deals, state);
  grid.textContent = '';
  for (const deal of list) grid.append(card(deal));
  countLine.textContent = list.length === deals.length
    ? `All ${deals.length} deals, biggest cut first`
    : `${list.length} of ${deals.length} deals match`;
  empty.hidden = list.length > 0;
  paintStats(list);
}

// Cheapest in each category, drawn once from the whole list; a chip filters to that category by price.
function paintRail() {
  const rail = el('rail');
  const lead = document.createElement('p');
  lead.className = 'rail-lead';
  lead.textContent = 'Cheapest in each category';
  rail.append(lead);
  for (const deal of bestPerCategory(deals).slice(0, 6)) {
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'rail-chip';
    chip.append(document.createTextNode(deal.cat + ' '), Object.assign(document.createElement('strong'), { textContent: money.format(deal.sale) }));
    chip.addEventListener('click', () => {
      state.cat = deal.cat;
      state.sort = 'price';
      state.minoff = 0;
      state.q = '';
      for (const key of ['q', 'cat', 'sort', 'minoff']) el(key).value = String(state[key]);
      paint();
    });
    rail.append(chip);
  }
}

fill(el('cat'), facet(deals, 'cat'));
fill(el('store'), facet(deals, 'store'));

for (const key of ['q', 'cat', 'store', 'minoff', 'sort']) el(key).value = String(state[key]);

for (const [id, key, parse] of [['q', 'q', String], ['cat', 'cat', String], ['store', 'store', String], ['minoff', 'minoff', Number], ['sort', 'sort', String]]) {
  el(id).addEventListener('input', (event) => {
    state[key] = parse(event.target.value);
    paint();
  });
}

paintRail();
el('lede-count').textContent = String(deals.length);
el('checked-at').textContent = readWindow;
paint();
window.__shotReady = true;
