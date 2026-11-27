// What each card tells a shopper about the discount, and on what the number rests.
// A cut is only worth believing if the price it is measured against is one the store charged,
// so list-price cuts, code-dependent cuts and non-new units each say so on the card.

const PHRASE = {
  'list price': "the maker's list price",
  'coupon saving': "the source's coupon saving",
  'usual price': 'the usual price',
};

export function verdict(deal) {
  const basis = PHRASE[deal.basis] ?? `the ${deal.basis}`;
  if (deal.cond !== 'New') {
    return { label: 'Not new', tone: 'warn', evidence: `${deal.off}% under ${basis}, but not a new unit: weigh it against the new price.` };
  }
  if (deal.note) {
    return { label: 'Code needed', tone: 'warn', evidence: `${deal.off}% under ${basis}; the code can lapse.` };
  }
  if (deal.basis === 'list price') {
    return { label: 'MSRP cut', tone: 'meh', evidence: `${deal.off}% under the maker's list price, which no store was charging.` };
  }
  if (deal.off >= 40) {
    return { label: 'Deep cut', tone: 'good', evidence: `${deal.off}% under ${basis}.` };
  }
  if (deal.off >= 25) {
    return { label: 'Solid cut', tone: 'good', evidence: `${deal.off}% under ${basis}.` };
  }
  return { label: 'Thin cut', tone: 'meh', evidence: `${deal.off}% under ${basis}: a routine sale price.` };
}

export function saving(deal) {
  return Math.round((deal.usual - deal.sale) * 100) / 100;
}
