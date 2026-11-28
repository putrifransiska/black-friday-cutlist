// Two things a shopper wants beside one price: the same product's price at another store, and how
// this price sits against the rest of the list. Both are read from the deals already on the page,
// so a line is only drawn when the list really holds the other price.

const normName = (name) =>
  name
    .toLowerCase()
    .replace(/\((?:19|20)\d\d\)/g, '')
    .replace(/^(open-box|certified refurb|refurb|pre-owned|used)\s+/, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();

/** Deal id → the cheapest offer of the same product at a different store. */
export function otherStores(deals) {
  const byName = new Map();
  for (const deal of deals) {
    const key = normName(deal.name);
    if (!byName.has(key)) byName.set(key, []);
    byName.get(key).push(deal);
  }
  const found = new Map();
  let groups = 0;
  for (const list of byName.values()) {
    if (new Set(list.map((d) => d.store)).size < 2) continue;
    groups += 1;
    for (const deal of list) {
      const others = list.filter((d) => d.store !== deal.store).sort((a, b) => a.sale - b.sale);
      if (others.length) found.set(deal.id, others[0]);
    }
  }
  return { found, groups };
}

/** Category → median sale price of the list, the yardstick a single price is read against. */
export function categoryMedians(deals) {
  const prices = new Map();
  for (const deal of deals) {
    if (!prices.has(deal.cat)) prices.set(deal.cat, []);
    prices.get(deal.cat).push(deal.sale);
  }
  const medians = new Map();
  for (const [cat, list] of prices) {
    list.sort((a, b) => a - b);
    medians.set(cat, list[Math.floor(list.length / 2)]);
  }
  return medians;
}
