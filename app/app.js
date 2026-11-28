// Wires the controls to the deal list: reads the filters, redraws the grid and the totals.

import { deals } from './deals.js';
import { select, summary, facet, bestPerCategory, VERDICT_OPTIONS } from './filters.js';
import { otherStores, categoryMedians } from './compare.js';
import { card } from './cards.js';

const el = (id) => document.getElementById(id);
const grid = el('grid');
const countLine = el('count');
const empty = el('empty');
const stats = el('stats');
const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });

const state = { q: '', cat: '', store: '', minoff: 0, verdict: '', sort: 'score' };

// Every deal carries its read time; the stats line says the window they fall in, so the
// page states how fresh the whole list is instead of picking one card's time.
const times = deals.map((d) => (d.read_at.match(/\d{2}:\d{2}/) || [''])[0]).filter(Boolean).sort();
const readWindow = times.length ? `${times[0]} to ${times[times.length - 1]} UTC` : 'earlier today';

const { found, groups } = otherStores(deals);
const ctx = { others: found, medians: categoryMedians(deals) };

// A filtered view keeps its own address, so it can be linked and photographed with the filters filled in.
const fromHash = new URLSearchParams(location.hash.slice(1));
for (const key of ['q', 'cat', 'store', 'sort', 'verdict']) if (fromHash.get(key)) state[key] = fromHash.get(key);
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
  const s = summary(list, groups);
  stats.textContent = '';
  const items = [
    [`${s.count} deals shown`, `read at the source, ${readWindow}`],
    [`${s.stores} stores, ${s.cats} categories`, `${s.groups} products priced at 2 stores in this list`],
    [`${s.median}% median cut`, `${money.format(s.saving)} off the usual price across the list`],
    [`${s.deep} cuts of 40% or more`, `${s.msrp} measured against a list price, ${s.coded} need a code, ${s.notNew} not new`],
  ];
  for (const [big, small] of items) {
    const box = document.createElement('div');
    box.className = 'stat';
    box.append(Object.assign(document.createElement('strong'), { textContent: big }), Object.assign(document.createElement('span'), { textContent: small }));
    stats.append(box);
  }
}

function paint() {
  const list = select(deals, state);
  grid.textContent = '';
  for (const deal of list) grid.append(card(deal, ctx));
  countLine.textContent = list.length === deals.length
    ? `All ${deals.length} deals, best score first`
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
  for (const deal of bestPerCategory(deals).slice(0, 7)) {
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'rail-chip';
    chip.append(document.createTextNode(deal.cat + ' '), Object.assign(document.createElement('strong'), { textContent: money.format(deal.sale) }));
    chip.addEventListener('click', () => {
      state.cat = deal.cat;
      state.sort = 'price';
      state.minoff = 0;
      state.q = '';
      state.verdict = '';
      for (const key of ['q', 'cat', 'sort', 'minoff', 'verdict']) el(key).value = String(state[key]);
      paint();
    });
    rail.append(chip);
  }
}

fill(el('cat'), facet(deals, 'cat'));
fill(el('store'), facet(deals, 'store'));
for (const [value, label] of VERDICT_OPTIONS) el('verdict').append(Object.assign(document.createElement('option'), { value, textContent: label }));

for (const key of ['q', 'cat', 'store', 'minoff', 'sort', 'verdict']) el(key).value = String(state[key]);

for (const [id, key, parse] of [['q', 'q', String], ['cat', 'cat', String], ['store', 'store', String], ['minoff', 'minoff', Number], ['sort', 'sort', String], ['verdict', 'verdict', String]]) {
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
