// Two sentences per card: how strong the cut is, and what the number it is measured against
// actually was. A cut read against a maker's list price is weaker than one read against a price
// the store was charging, so that caveat travels with the card instead of hiding in a footnote.

const PHRASE = {
  'list price': "the maker's list price",
  'coupon saving': "the source's coupon saving",
  'usual price': 'the price the store was charging',
};

export function verdict(deal) {
  const basis = PHRASE[deal.basis] ?? `the ${deal.basis}`;
  const strength = deal.off >= 40
    ? { label: 'Deep cut', tone: 'good' }
    : deal.off >= 25
      ? { label: 'Solid cut', tone: 'good' }
      : { label: 'Thin cut', tone: 'meh' };
  return { ...strength, evidence: `${deal.off}% under ${basis}.` };
}

export function caveat(deal) {
  if (deal.cond !== 'New') return `Not a new unit (${deal.cond.toLowerCase()}): weigh it against the price of a new one.`;
  if (deal.note) return `${deal.note} at checkout, and a code can lapse.`;
  return '';
}

export function saving(deal) {
  return Math.round((deal.usual - deal.sale) * 100) / 100;
}
