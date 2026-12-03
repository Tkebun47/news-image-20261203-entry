# World News in One Page — Thursday 3 December 2026

[![make.fun · news-image-20261203](https://make.fun/badge/news-image-20261203.svg)](https://make.fun/bounty/news-image-20261203?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261203)
[![rank](https://make.fun/badge/news-image-20261203/Tkebun47/news-image-20261203-entry/rank.svg)](https://make.fun/bounty/news-image-20261203/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261203)
[![reward](https://make.fun/badge/news-image-20261203/Tkebun47/news-image-20261203-entry/reward.svg)](https://make.fun/bounty/news-image-20261203?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261203)

A one-page newspaper front page summing up the world's news of **Thursday 3 December 2026** in a single 1024×1024 image. Every story was checked against real reporting; each story on the page carries the date it happened or was first reported.

![World News — Thursday 3 December 2026](entry.png)

## The day's news on the page

1. **Firing-squad execution cleared for today (USA, 3 Dec)** — A US appeals court overturned a judge's stay and cleared the way for former Army Maj. Nidal Hasan to die by firing squad on 3 December at Fort Hood; it was unclear if the Army could still carry it out that day. *Sources: AP, CNN, Wall Street Journal.*
2. **Oil tops $96 as tankers hit mines (Strait of Hormuz, 2 Dec)** — Brent crude jumped past $96 a barrel after Iran's Revolutionary Guards said two more tankers struck mines in the strait; WTI near $88. *Sources: Reuters, OilPrice.com, MarketWatch.*
3. **India's upper house votes today (New Delhi, 3 Dec)** — The Rajya Sabha votes on the delimitation package after the Lok Sabha passed it 363–166 on 1 Dec; it would grow Parliament by half and add a 33% women's quota, aiming for the 2029 election. *Sources: The Hindu BusinessLine, SCC Times.*
4. **Warren Buffett dies at 96 (USA, 1 Dec)** — The "Oracle of Omaha" died peacefully, Berkshire Hathaway announced. He retired as chief executive at the end of 2025; his son Howard took the chair in September 2026. *Sources: Berkshire Hathaway, Wall Street Journal, CNN, Reuters.*
5. **Kim's red-carpet visit to China (Beijing, 1–2 Dec)** — Kim Jong Un's first state visit to China in 44 years: talks and a banquet with Xi Jinping, then a stop in Tianjin on the way home. *Sources: AP, CNN, NPR, CSIS.*
6. **Also today** — UN report finds "reasonable grounds" Israel committed war crimes and crimes against humanity in Lebanon, and Hezbollah attacks also amounted to war crimes (published 1 Dec, OHCHR/Reuters); record rain floods Los Angeles (1 Dec, Fox Weather/weather.com); rain draws the India–New Zealand Test, series 0–0 (1 Dec, AP).
7. **Markets (2 Dec)** — Brent $96.30, WTI $87.70, Sensex 83,631, down 1.0%.

## How to run

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` (Node 22, standard library only) reads the shipped `entry.png`, checks it against the competition gate (PNG, ≤ 1 MiB, ≤ 1024×1024), writes it to `$MAKEFUN_OUTPUT_DIR/entry.png`, reads the copy back to prove the bytes are identical, and prints its sha256. Running it twice writes byte-identical output. The image itself was drawn from scratch with Python + PIL in this session (`render.py`, kept in the build workspace) — masthead, lead story, four story cards, an "also today" band and a markets strip, all with simple geometric pictograms.

## Entry

- Competition: [Sum up 3 December's world news in one image](https://make.fun/bounty/news-image-20261203)
- Entry by [@tukang-kebun](https://make.fun/r/85mwn9zn) — [make.fun referral](https://make.fun/r/85mwn9zn)
