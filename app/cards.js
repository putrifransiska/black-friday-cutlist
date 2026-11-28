// Builds one deal card as DOM nodes. Text only: nothing is injected as HTML, nothing is fetched.

import { verdict, caveat, saving } from './verdict.js';
import { score } from './score.js';

const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
const whole = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });

function node(tag, className, text) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text !== undefined) el.textContent = text;
  return el;
}

// The line under the evidence: the same product at another store when the list holds one, else how
// the price sits against the rest of its category here.
function comparison(deal, ctx) {
  const other = ctx.others.get(deal.id);
  if (other) {
    return `Also ${money.format(other.sale)} at ${other.store}`;
  }
  const median = ctx.medians.get(deal.cat);
  if (!median) return '';
  if (deal.sale < median) {
    return `${Math.round((1 - deal.sale / median) * 100)}% under this list's ${deal.cat} median (${whole.format(median)})`;
  }
  return `This list's ${deal.cat} median is ${whole.format(median)}`;
}

export function card(deal, ctx) {
  const mark = verdict(deal);
  const article = node('article', 'deal');

  const top = node('div', 'deal-top');
  top.append(node('span', 'store', deal.store), node('span', 'cat', deal.cat));
  if (deal.cond !== 'New') top.append(node('span', 'cond', deal.cond));
  if (deal.basis === 'list price' && deal.cond === 'New' && !deal.note) top.append(node('span', 'cond', 'list price'));
  top.append(node('span', 'score', String(score(deal))));

  const prices = node('div', 'prices');
  prices.append(
    node('strong', 'sale', money.format(deal.sale)),
    node('s', 'usual', money.format(deal.usual)),
    node('span', `chip chip-${mark.tone}`, `-${deal.off}%`),
    node('span', 'save', `save ${money.format(saving(deal))}`),
  );

  const evidence = node('p', 'evidence');
  evidence.append(node('strong', 'label', mark.label), document.createTextNode(`: ${mark.evidence}`));
  const caveatText = caveat(deal);
  const caveatLine = caveatText ? node('p', 'caveat', caveatText) : null;

  const compare = comparison(deal, ctx);

  const meta = node('p', 'meta');
  meta.append(node('span', 'checked', `Read ${deal.read_at}`), document.createTextNode(' · '));
  const source = node('a', 'source', deal.source_name);
  source.href = deal.source_url;
  source.rel = 'noopener noreferrer';
  source.target = '_blank';
  meta.append(source);

  const link = node('a', 'go', `View at ${deal.store}`);
  link.href = deal.url;
  link.rel = 'noopener noreferrer';
  link.target = '_blank';

  article.append(top, node('h2', 'name', deal.name), prices, evidence);
  if (caveatLine) article.append(caveatLine);
  if (compare) article.append(node('p', 'compare', compare));
  article.append(meta, link);
  return article;
}
