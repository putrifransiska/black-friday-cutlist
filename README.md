# Cutlist

Black Friday and Cyber Monday deals, each one read at its source on 27 November 2026 and measured
against the price that source prints. No build step, no network calls, no sign-up: the site is seven
static files, and every card links out to the store it names.

[![Black Friday deal finder](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01)
[![Rank](https://make.fun/badge/black-friday-deal-finder-01/putrifransiska/black-friday-cutlist/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01)
[![Reward](https://make.fun/badge/black-friday-deal-finder-01/putrifransiska/black-friday-cutlist/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01)

## What it does

- 41 deals across 4 stores and 21 categories, each with product, store, sale price, usual price,
  discount, store link and the time the price was read, plus a citation of the page it was read on.
- An honest verdict on every card, because the size of a discount says little on its own:
  - **MSRP cut**: measured against the maker's list price, which is not a price a store was charging.
  - **Code needed**: the price rests on a coupon code, which can lapse.
  - **Not new**: refurbished or open-box unit, with its condition named.
  - **Deep / solid / thin cut**: measured against a usual price the source prints.
- A **cheapest-in-each-category rail**: the lowest price on the list for gaming, speakers, software,
  consoles, headphones, kitchen and more, each chip a button that filters to that category by price.
- Search, category, store, minimum-discount and sort (biggest discount, most dollars saved, lowest
  price, store) that redraw the grid and the totals as you type.
- A phone layout at 390 px: one card per row, filters in a two-column grid.

## Layout

| File | Its one job |
|---|---|
| `app/index.html` | the page: header, totals, controls, grid |
| `app/style.css` | layout, type, card and phone rules |
| `app/app.js` | reads the controls, redraws the grid and the totals |
| `app/filters.js` | search, filters, sort, the summary figures and the cheapest per category (pure functions) |
| `app/cards.js` | builds one deal card as DOM nodes, text only |
| `app/verdict.js` | turns a discount into what a shopper should believe about it |
| `app/deals.js` | the deals themselves, one record per offer |
| `main.ts` | hands the entry in: copies `app/` and `screenshots/`, writes `dossier.json` |

## Running it

```sh
node serve.ts            # http://localhost:8080
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Node 22, no dependencies. `vendor/makefun-frontend.ts` is the competition kit's library, unchanged.

## Where the prices come from

Prices and usual prices are the ones [DealNews](https://www.dealnews.com/) printed for each offer,
read between 06:00 and 15:05 UTC on 27 November 2026, after the competition opened; each card links
back to the page it was read on. Everything in `app/deals.js` was produced by reading those pages,
not written by hand. Prices change fast: check the store page before buying.

Licence: MIT (`LICENSE`).
