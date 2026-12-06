// Maker edge map from the public taker tape (read-only; inputs are the files the flow measurement saved).
// For every taker print, the resting (maker) side is the counterparty. In YES-equivalent terms:
//   taker buys YES-equiv at pe  -> maker is SHORT YES at pe (same as long NO at 1-pe): pnl = pe - outcome, capital = 1-pe
//   taker sells YES-equiv at pe -> maker is LONG YES at pe:                           pnl = outcome - pe, capital = pe
// A NO-token row at price p is restated as the opposite side of YES at 1-p.
import fs from 'node:fs';
import path from 'node:path';
const FLOW = path.resolve(process.argv[2]);
const pop = JSON.parse(fs.readFileSync(path.join(FLOW, 'taskA_population_all.json'), 'utf8'));
const bands = [[0, 0.20, '(0,0.20]'], [0.20, 0.50, '(0.20,0.50]'], [0.50, 0.80, '(0.50,0.80]'], [0.80, 1.0001, '(0.80,1)']];
const bandOf = (pe) => { for (const [lo, hi, name] of bands) if (pe > lo && pe <= hi) return name; return null; };
const periodOf = (t, k) => {
  const d = t - k; // seconds relative to kickoff
  if (d < -7200) return 'pre >2h';
  if (d < -1800) return 'pre 2h-30m';
  if (d < 0) return 'pre last 30m';
  if (d < 8100) return 'in-play';
  return 'after';
};
const cells = new Map(); // key -> Map(fixture -> {sh,pnl,cap,n,fee})
let fixtures = 0, legsRead = 0, trades = 0, badOutcome = 0, noBand = 0, missingFiles = 0, winnerSumBad = 0;
const fixtureIds = [];
for (const fx of pop) {
  const file = path.join(FLOW, 'trades', fx.eventSlug + '.json');
  if (!fs.existsSync(file)) { missingFiles++; continue; }
  const sum = ['H', 'D', 'A'].reduce((a, l) => a + (fx.legs[l].yesFinal === 1 ? 1 : 0), 0);
  if (sum !== 1) { winnerSumBad++; continue; }
  const j = JSON.parse(fs.readFileSync(file, 'utf8'));
  const k = fx.kickoffMs / 1000;
  fixtures++; fixtureIds.push(fx.eventSlug);
  for (const L of ['H', 'D', 'A']) {
    const out = fx.legs[L].yesFinal;
    if (out !== 0 && out !== 1) { badOutcome++; continue; }
    legsRead++;
    for (const tr of j.legs[L] || []) {
      const isYes = tr.o === 'Yes';
      const pe = isYes ? tr.p : 1 - tr.p;
      const takerBuysYes = (isYes && tr.s === 'BUY') || (!isYes && tr.s === 'SELL');
      const period = periodOf(tr.t, k);
      if (period === 'after') continue;
      const band = bandOf(pe);
      if (!band) { noBand++; continue; }
      trades++;
      const makerSide = takerBuysYes ? 'maker SHORT yes (sells to YES-buyers)' : 'maker LONG yes (buys from YES-sellers / NO-buyers)';
      const pnl = (takerBuysYes ? pe - out : out - pe) * tr.z;
      const cap = (takerBuysYes ? 1 - pe : pe) * tr.z;
      const fee = 0.05 * tr.p * (1 - tr.p) * tr.z; // taker fee, sports schedule (rate 0.05) - paid by the taker
      for (const per of [period, period.startsWith('pre') ? 'PRE-MATCH all' : null, period === 'pre >2h' || period === 'pre 2h-30m' ? 'PRE to fence (K-30m)' : null]) {
        if (!per) continue;
        const key = [per, band, makerSide].join(' | ');
        if (!cells.has(key)) cells.set(key, new Map());
        const m = cells.get(key);
        if (!m.has(fx.eventSlug)) m.set(fx.eventSlug, { sh: 0, pnl: 0, cap: 0, n: 0, fee: 0 });
        const c = m.get(fx.eventSlug); c.sh += tr.z; c.pnl += pnl; c.cap += cap; c.n++; c.fee += fee;
      }
    }
  }
}
// deterministic PRNG for the fixture bootstrap
let seed = 20261204; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
const B = 2000;
const rows = [];
for (const [key, m] of cells) {
  let sh = 0, pnl = 0, cap = 0, n = 0, fee = 0;
  for (const c of m.values()) { sh += c.sh; pnl += c.pnl; cap += c.cap; n += c.n; fee += c.fee; }
  const stats = [];
  for (let b = 0; b < B; b++) {
    let s = 0, p = 0;
    for (let i = 0; i < fixtureIds.length; i++) { const c = m.get(fixtureIds[Math.floor(rnd() * fixtureIds.length)]); if (c) { s += c.sh; p += c.pnl; } }
    if (s > 0) stats.push(100 * p / s);
  }
  stats.sort((a, b) => a - b);
  const q = (x) => stats.length ? stats[Math.min(stats.length - 1, Math.floor(x * stats.length))] : NaN;
  const [period, band, side] = key.split(' | ');
  rows.push({ period, band, side, fixturesWithFlow: m.size, trades: n, shares: Math.round(sh), makerPnlUsd: Math.round(pnl), centsPerShare: +(100 * pnl / sh).toFixed(2), ci95: [+q(0.025).toFixed(2), +q(0.975).toFixed(2)], roiOnCapitalPct: +(100 * pnl / cap).toFixed(2), takerFeeCentsPerShare: +(100 * fee / sh).toFixed(2) });
}
const order = ['pre >2h', 'pre 2h-30m', 'pre last 30m', 'PRE to fence (K-30m)', 'PRE-MATCH all', 'in-play'];
rows.sort((a, b) => order.indexOf(a.period) - order.indexOf(b.period) || a.band.localeCompare(b.band) || a.side.localeCompare(b.side));
const out = { generatedAt: new Date().toISOString(), inputs: FLOW, fixtures, legsRead, trades, controls: { missingFiles, winnerSumNot1: winnerSumBad, badOutcome, noBand }, bootstrap: { resamples: B, unit: 'fixture' }, rows };
fs.writeFileSync('maker_edge_map.json', JSON.stringify(out, null, 1));
console.log(JSON.stringify({ fixtures, legsRead, trades, controls: out.controls }));
const pad = (s, n) => String(s).padEnd(n);
console.log(pad('period', 22) + pad('band', 13) + pad('maker side', 8) + pad('fx', 5) + pad('trades', 8) + pad('shares', 11) + pad('c/share', 9) + pad('95% CI (fixture bootstrap)', 28) + pad('ROI%', 8) + 'takerFee c/sh');
for (const r of rows) console.log(pad(r.period, 22) + pad(r.band, 13) + pad(r.side.startsWith('maker SHORT') ? 'SHORT' : 'LONG', 8) + pad(r.fixturesWithFlow, 5) + pad(r.trades, 8) + pad(r.shares, 11) + pad(r.centsPerShare, 9) + pad('[' + r.ci95.join(', ') + ']', 28) + pad(r.roiOnCapitalPct, 8) + r.takerFeeCentsPerShare);
