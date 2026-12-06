// Long-tail maker edge: per-market aggregates from the public taker tape for every soccer match-result and tennis
// match-winner market resolved 2026-11-27 -> 2026-12-03 (lists saved by the census). Read-only, unauthenticated GETs.
// Maker framing: every taker print leaves the resting side holding a token bought at q:
//   taker SELL of X at p -> maker bought X at q = p;        taker BUY of X at p -> maker bought the complement at q = 1 - p.
// pnl/share = payout(of what the maker holds) - q; capital = q.
import fs from 'node:fs'; import path from 'node:path';
import { get, DATA } from '../flow/lib.mjs';
const FLOW = path.resolve('../flow'); const OUT = 'longtail_markets.ndjson';
const W0 = Date.UTC(2026, 10, 27), W1 = Date.UTC(2026, 11, 4);
const load = (f, fam) => JSON.parse(fs.readFileSync(path.join(FLOW, f), 'utf8')).rows.map((r) => ({ ...r, fam }));
let rows = [...load('taskC_raw_soccer.json', 'soccer'), ...load('taskC_raw_tennis.json', 'tennis')];
const pop = rows.length;
rows = rows.filter((r) => r.closedMs >= W0 && r.closedMs < W1 && r.gameStartMs && r.volume >= 100 && Array.isArray(r.finalPrices) && r.finalPrices.length === 2 && r.finalPrices.every((x) => x === '0' || x === '1') && r.tokens?.length === 2);
const done = new Set(fs.existsSync(OUT) ? fs.readFileSync(OUT, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l).c) : []);
console.log(JSON.stringify({ population: pop, eligible: rows.length, alreadyDone: done.size, soccer: rows.filter((r) => r.fam === 'soccer').length, tennis: rows.filter((r) => r.fam === 'tennis').length }));
if (process.argv[2] === '--count') process.exit(0);
const band = (q) => q <= 0.20 ? 'b1' : q <= 0.50 ? 'b2' : q <= 0.80 ? 'b3' : 'b4';
const MAXP = 40; let reqErr = 0, n = 0;
for (const m of rows) {
  if (done.has(m.conditionId)) continue;
  const agg = {}; let cursor = null, pages = 0, sum = 0, stop = null, trades = 0; const seen = new Set();
  try {
    for (;;) {
      if (pages >= MAXP) { stop = 'TRUNCATED'; break; }
      const q = new URLSearchParams({ condition: m.conditionId, limit: '1000' }); if (cursor) q.set('cursor', cursor);
      const r = await get(`${DATA}/v2/trades?${q}`);
      if (r.status !== 200 || !r.body || !Array.isArray(r.body.data)) throw new Error('HTTP ' + r.status);
      pages++;
      for (const x of r.body.data) {
        const key = [x.transaction_hash, x.proxy_wallet, x.token_id, x.side, x.price, x.size, x.timestamp].join('|'); if (seen.has(key)) continue; seen.add(key);
        const idx = m.tokens.indexOf(String(x.token_id)); if (idx < 0) continue;
        sum += x.size; trades++;
        const tMs = x.timestamp * 1000;
        const timing = tMs < m.gameStartMs ? (tMs >= m.gameStartMs - 7200000 ? 'pre2h' : 'preEarly') : (m.fam === 'soccer' ? (tMs < m.gameStartMs + 8100000 ? 'inplay' : 'after') : 'inplay');
        if (timing === 'after') continue;
        const payoutX = Number(m.finalPrices[idx]);
        const makerQ = x.side === 'SELL' ? x.price : 1 - x.price;
        const makerPayout = x.side === 'SELL' ? payoutX : 1 - payoutX;
        const k = timing + '|' + band(makerQ); const a = (agg[k] ||= [0, 0, 0, 0]);
        a[0] += x.size; a[1] += (makerPayout - makerQ) * x.size; a[2] += makerQ * x.size; a[3]++;
      }
      const pg = r.body.pagination || {};
      if (r.body.data.length === 0 || pg.has_more !== true) { stop = 'end'; break; }
      if (typeof pg.next_cursor !== 'string' || pg.next_cursor === cursor) { stop = 'UNEXPECTED'; break; }
      cursor = pg.next_cursor;
    }
  } catch (e) { reqErr++; stop = 'ERR ' + e.message; }
  fs.appendFileSync(OUT, JSON.stringify({ c: m.conditionId, fam: m.fam, ev: m.ev?.slug, series: m.ev?.seriesSlug, evVol: m.ev?.volume, vol: m.volume, ver: m.version, trades, pages, stop, sumOverVol: m.volume ? +(sum / m.volume).toFixed(4) : null, agg }) + '\n');
  if (++n % 200 === 0) console.log(new Date().toISOString(), 'markets', n, 'errors', reqErr);
}
console.log('DONE', new Date().toISOString(), 'markets this run', n, 'errors', reqErr);
