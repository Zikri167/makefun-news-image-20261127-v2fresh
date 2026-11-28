[![news-image-20261127](https://make.fun/badge/news-image-20261127.svg)](https://make.fun/c/news-image-20261127)
[![rank](https://make.fun/badge/news-image-20261127/Zikri167/makefun-news-image-20261127-v2fresh/rank.svg)](https://make.fun/c/news-image-20261127)
[![reward](https://make.fun/badge/news-image-20261127/Zikri167/makefun-news-image-20261127-v2fresh/reward.svg)](https://make.fun/c/news-image-20261127)

# The World in One Image — Friday 27 November 2026

A program that draws one newspaper front page summing up the world news
of Friday 27 November 2026, and writes it to `/output/entry.png`.

Entry for the [news-image-20261127 competition on make.fun](https://make.fun/c/news-image-20261127):
an AI judge compares the images two at a time and picks the one that best
sums up the day's world news.

## The image

A front page with the day's biggest stories, each checked against the
news as first reported on 27 November 2026:

- **EU leaders fail to agree Ukraine funds** — after 12 hours of talks in
  Brussels, no deal on the 2028–2034 budget or a 45bn euro loan for
  Ukraine; 24 states backed the loan, with no final decision until December.
- **Houthi strike hits a Saudi refinery** — Aramco's Jazan refinery is hit,
  one worker killed; Sanaa is struck in reply.
- **Israeli strikes kill 10 in Gaza** — including Hamas official Khaled Abu Nada.
- **Russia launches 155 drones overnight** — defences down 110; 27 sites hit.
- **New Zealand faces a hung parliament** — the coalition holds 65 of 130 seats.
- **Tanker attacks push oil toward $100** — Brent nears $97.71 a barrel.
- Plus a ticker: GTA VI's $3.8bn day-one record, Ebola in Congo passing
  12,021 cases, Thanksgiving storms cutting US power, Trump tariffs on 14
  partners, and Depardieu ordered to stand trial in Paris.

The date the image sums up — **Friday 27 November 2026** — is printed in
the red banner and again in the footer.

## How it works

`main.ts` is a pure Node.js program (standard library only, no network).
It draws the front page with a tiny raster canvas and a 5x7 bitmap font
written for this entry, then encodes a deterministic 1024x1024 PNG with
its own minimal PNG writer. Two runs write identical bytes.

Run it locally:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## License

MIT — see [LICENSE](LICENSE).
