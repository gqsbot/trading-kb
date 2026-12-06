Docs pages are undated ("live" = fetched 2026-12-04). "API obs" = the venue's public unauthenticated endpoints, queried 2026-12-04 ~06:35Z; my own tallies, not documented rules.

## 1. Fees / rebates / rewards

**a.** Taker fee = C × feeRate × p × (1−p); makers pay 0. Rates: sports 0.05 (API obs: 0.05 on EPL and tennis), BTC 5/15-min 0.05, other crypto 0.01, weather 0.01, geopolitics 0. Peak at 50c is $1.25 per 100 shares (2.5% of notional). PRIMARY, https://docs.polymarket.com/trading/fees (live).
History: first sports fees 2026-02-18 (NCAAB, Serie A); "Fee Structure V2" 2026-03-30 extended fees to nearly all categories; on 2026-07-10 the sports coefficient rose 0.03 → 0.05 and the sports maker rebate fell 25% → 15%. PRIMARY, https://docs.polymarket.com/changelog (dated entries). The March sports peak was reported as 0.75%. SECONDARY, https://igamingbusiness.com/prediction-markets/polymarket-sports-fee-hike-2026/ (2026-03-27).

**b.** Since 2026-11-20 maker rebates are volume tiers replacing the daily pools: 0% below $200k of 30-day maker weighted volume (C × p × (1−p)), then 3/7/10/15% at $200k/$1M/$4M/$10M; paid daily, $1 minimum. A tiny account earns nothing. PRIMARY, https://docs.polymarket.com/programs/maker-rebates (live), changelog 2026-11-20. The API's `rebateRate` 0.15 for sports looks stale.

**c.** Rewards need a per-market minimum size and maximum spread; $1 minimum payout. PRIMARY, https://docs.polymarket.com/programs/liquidity-rewards (live). API obs: across 8,957 funded markets the smallest non-zero minimum is 20 shares, so 5 shares never qualifies. EPL and tennis game markets carry 50 shares / 4.5c, but no EPL, La Liga, UCL, NFL or ATP/WTA/ITF game market was funded today (control: 587 temperature markets and 33 NBA futures were). PRIMARY, https://clob.polymarket.com/rewards/markets/current.

**d.** Minimum order 5 shares on every market sampled; ticks 0.01 or 0.001; World Cup markets used 0.0025 (changelog 2026-07-02). No $1 minimum found. PRIMARY, https://gamma-api.polymarket.com/events (API obs).

## 2. Sports in-play rules

**a.** "Outstanding limit orders are automatically cancelled once the game begins"; early starts may not be cleared in time. PRIMARY, https://docs.polymarket.com/concepts/markets-events (live); https://help.polymarket.com/en/articles/13364444-limit-orders (2026-04-20). API obs: `clearBookOnStart` true on all 834 EPL markets (3-way included), tennis match-winner, NBA, NFL; false on weather and crypto.

**b.** Help centre: 3 seconds on marketable sports orders, 1 second "being tested" on NBA/MLB (2026-04-20). API obs: `secondsDelay` 1 on EPL, tennis, NFL; 0 on NBA. A delayed order cannot be cancelled. For sports with a scheduled start the delay "applies only after the game starts". PRIMARY, https://docs.polymarket.com/concepts/order-lifecycle, liquidity-rewards page (live).

**c.** No official page on in-play soccer or tennis found. API obs, one match each on 2026-12-03: an EPL 3-way traded 13 s after the scheduled start, 59% of notional ($394k of $664k) was in-play, closing about 15 min after full time. A tennis match: 92% of notional in-play, closed about 31 min after the end. PRIMARY, https://data-api.polymarket.com/v2/trades.

## 3. Where maker edge sits

**a.** Bürgi, Deng & Whelan (January 2026 version, 300k+ Kalshi contracts): contracts under 10c lose over 60%; average return −20% before fees, −22% after; makers −11.99% vs takers −31.46%; makers buying at 50c and over earn +2.6% before commission, +1.9% after. SECONDARY, https://www.ifo.de/DocDL/cesifo1_wp12122.pdf.
Bartlett & O'Hara (2026-07-02, 41.6M Kalshi trades): makers net 1.91c per contract on single-name markets, 0.82c on broad-based. SECONDARY, https://conference.nber.org/conf_papers/f243677.pdf.
Polymarket: sports calibration slope about 1.08, "near-calibrated", no maker/taker split (2026-02-23). SECONDARY, https://arxiv.org/abs/2602.19520. Median 32 effective makers per market, no maker P&L (2026-05-14). SECONDARY, https://arxiv.org/abs/2604.24366.
Against FLB on EPL: Betfair EPL pre-match shows a reverse bias; 175 longshot bets at 9.8% implied won 17.7% in 2019/20 (source in 3b).

**b.** Betfair suspends the result market at kickoff and on goals, cancelling all unfilled orders; Polymarket documents only the start clear. After a first goal, prices over-weight a favourite's goal and under-weight a late longshot goal, strongest 20 s after and significant to 5 minutes (1,004 EPL matches). SECONDARY, Angelini, De Angelis & Singleton 2022, https://cris.unibo.it/retrieve/8c5e3d3d-d36f-4279-b566-da91767d1a5c/information_efficiency_angelini_de_angelis_singleton.pdf.
In-play exchange data show "evidence of inside information but not of a superior ability to process public information" (Brown 2012, abstract only). SECONDARY, https://ideas.repec.org/a/taf/applec/44y2012i9p1169-1175.html.
Polymarket NBA median spread: 392 bps pre-game, 1,031 bps in-game (2026-04-22). SECONDARY, https://arxiv.org/abs/2605.00864.

**c.** No credible independent analysis found. RN1: a third-party dossier calls it an automated two-sided inventory trader with a $16.60 median first trade (search extract only; page 404). PROMOTIONAL, https://polyresearchrobotics.vercel.app/reports/rn1. thestingsnake: a profile page only. Week of 2026-09-14: soccer $137.6M, median trade $2.20; "the trade data does not identify those buyers as market makers". SECONDARY (author sells research), https://hackernoon.com/a-%24299-million-sports-week-the-other-side (2026-09-30).

## 4. Fast-feedback niches

- **Daily temperature buckets:** fee 0.01, no start clear; 587 funded today (minimum 20 shares, 4.5c, median $11/day per market). PRIMARY, API obs. A Paris sensor incident in April 2026 forced a settlement-station change. SECONDARY, https://next.io/prediction-markets/trending/are-weather-markets-too-easy-to-manipulate/ (2026-05-13). "Low competition" claims are PROMOTIONAL (bot-guide sites).
- **Crypto 5/15-min and hourly:** taker delay 150 ms since 2026-09-04 (PRIMARY, changelog). Bots are 55–62% of 5/15-min volume, casual traders 4–5%; hourly 45% / 26%; daily-weekly 31% / 41%. SECONDARY (Dune data), https://blockchain.news/news/polymarket-fast-markets-volume-bots-fees-analysis (2026-04-14).
- **Daily sports:** lower-tier tennis books were near-empty pre-match today (UTR/ITF bid 0.07 / ask 0.94, about $65 liquidity). PRIMARY, API obs.

## Could not verify
- Any study of Polymarket maker vs taker returns by price, or sports maker P&L.
- Whether small makers survive in weather or crypto.
- Whether Polymarket suspends books on goals; official soccer/tennis close times.
- Why the help centre says 3 s but the API shows 1 s.
- A primary March 2026 fee table.
- Whether sports game markets are ever reward-funded (none today).
- Originals I could not open: VoxEU column, Bloomberg 2026-04-29, Dune post, Croxson & Reade 2014, Brown's tennis papers, courtsiding latency figures.
