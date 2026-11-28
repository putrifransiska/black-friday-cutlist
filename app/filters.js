// Search, filters and sort over the deal list. Pure functions: the page state lives in app.js.

import { score } from './score.js';

// The verdict filter names the one fact a shopper is screening for, so each option is a test over
// the card's own fields rather than a copy of the label.
const VERDICTS = {
  deep: (d) => d.off >= 40,
  solid: (d) => d.off >= 25 && d.off < 40,
  thin: (d) => d.off < 25,
  msrp: (d) => d.basis === 'list price' && d.cond === 'New',
  code: (d) => d.cond === 'New' && Boolean(d.note),
  notnew: (d) => d.cond !== 'New',
};

export const VERDICT_OPTIONS = [
  ['', 'Any verdict'],
  ['deep', 'Deep cut, 40%+'],
  ['solid', 'Solid cut, 25-39%'],
  ['thin', 'Thin cut, under 25%'],
  ['msrp', 'Rests on list price'],
  ['code', 'Needs a code'],
  ['notnew', 'Not a new unit'],
];

export function matches(deal, state) {
  if (state.cat && deal.cat !== state.cat) return false;
  if (state.store && deal.store !== state.store) return false;
  if (deal.off < state.minoff) return false;
  if (state.verdict && !(VERDICTS[state.verdict] ?? (() => true))(deal)) return false;
  if (!state.q) return true;
  const hay = `${deal.name} ${deal.store} ${deal.cat} ${deal.cond}`.toLowerCase();
  return state.q.split(/\s+/).every((word) => hay.includes(word));
}

const orders = {
  score: (a, b) => score(b) - score(a) || a.sale - b.sale,
  off: (a, b) => b.off - a.off || a.sale - b.sale,
  save: (a, b) => b.usual - b.sale - (a.usual - a.sale),
  price: (a, b) => a.sale - b.sale,
  store: (a, b) => a.store.localeCompare(b.store) || b.off - a.off,
};

export function select(deals, state) {
  return deals.filter((deal) => matches(deal, state)).sort(orders[state.sort] ?? orders.score);
}

export function summary(deals, groups) {
  const offs = deals.map((d) => d.off).sort((a, b) => a - b);
  const median = offs.length ? offs[Math.floor(offs.length / 2)] : 0;
  const saving = deals.reduce((sum, d) => sum + (d.usual - d.sale), 0);
  return {
    count: deals.length,
    median,
    saving: Math.round(saving),
    stores: new Set(deals.map((d) => d.store)).size,
    cats: new Set(deals.map((d) => d.cat)).size,
    notNew: deals.filter((d) => d.cond !== 'New').length,
    coded: deals.filter((d) => d.cond === 'New' && d.note).length,
    msrp: deals.filter((d) => d.cond === 'New' && !d.note && d.basis === 'list price').length,
    deep: deals.filter((d) => d.cond === 'New' && !d.note && d.off >= 40).length,
    groups,
  };
}

export function facet(deals, key) {
  return [...new Set(deals.map((d) => d[key]))].sort((a, b) => a.localeCompare(b));
}

// The cheapest offer in each category, cheapest first: the answer to "what is the least I can
// pay for a TV / a vacuum / a laptop", which is the question a shopper actually arrives with.
export function bestPerCategory(deals) {
  const best = new Map();
  for (const deal of deals) {
    const seen = best.get(deal.cat);
    if (!seen || deal.sale < seen.sale) best.set(deal.cat, deal);
  }
  return [...best.values()].sort((a, b) => a.sale - b.sale);
}
