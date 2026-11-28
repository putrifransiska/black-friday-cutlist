// One number per deal, built only from facts on the card, so a shopper can sort by "best" without
// trusting a hidden ranking. Every term is visible: cut, dollars saved, and the three things that
// make a cut weaker (a list-price basis, a code, a unit that is not new).

export const FORMULA =
  'score = 40 + cut × 0.5 + dollars saved ÷ 25 (max 15) − 8 when the cut rests on the list price − 5 when a code is needed − 6 when the unit is not new';

export function score(deal) {
  const saved = deal.usual - deal.sale;
  let value = 40 + deal.off * 0.5 + Math.min(15, saved / 25);
  if (deal.basis === 'list price') value -= 8;
  if (deal.note) value -= 5;
  if (deal.cond !== 'New') value -= 6;
  return Math.max(1, Math.min(99, Math.round(value)));
}
