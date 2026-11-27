// Builds one deal card as DOM nodes. Text only: nothing is injected as HTML, nothing is fetched.

import { verdict, saving } from './verdict.js';

const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

function node(tag, className, text) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text !== undefined) el.textContent = text;
  return el;
}

export function card(deal) {
  const mark = verdict(deal);
  const article = node('article', 'deal');

  const top = node('div', 'deal-top');
  top.append(node('span', 'store', deal.store), node('span', 'cat', deal.cat));
  if (deal.cond !== 'New') top.append(node('span', 'cond', deal.cond));

  const prices = node('div', 'prices');
  prices.append(
    node('strong', 'sale', money.format(deal.sale)),
    node('s', 'usual', money.format(deal.usual)),
    node('span', `chip chip-${mark.tone}`, `-${deal.off}%`),
  );

  const evidence = node('p', 'evidence');
  evidence.append(node('strong', 'label', mark.label), document.createTextNode(`: ${mark.evidence}`));

  const meta = node('p', 'meta');
  meta.append(
    node('span', 'checked', `Read ${deal.read_at}`),
    document.createTextNode(' · '),
  );
  const source = node('a', 'source', deal.source_name);
  source.href = deal.source_url;
  source.rel = 'noopener noreferrer';
  source.target = '_blank';
  meta.append(source);
  if (deal.note) meta.append(node('span', 'note', deal.note));

  const link = node('a', 'go', `View at ${deal.store}`);
  link.href = deal.url;
  link.rel = 'noopener noreferrer';
  link.target = '_blank';

  article.append(top, node('h2', 'name', deal.name), prices, node('p', 'save', `You save ${money.format(saving(deal))}`), evidence, meta, link);
  return article;
}
