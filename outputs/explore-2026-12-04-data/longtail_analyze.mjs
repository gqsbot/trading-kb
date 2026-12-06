// Maker edge by event-volume tier, timing and maker buy price, from longtail_markets.ndjson (event-clustered bootstrap).
import fs from 'node:fs';
const rows = fs.readFileSync('longtail_markets.ndjson', 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l));
const ok = rows.filter((r) => r.stop === 'end');
const tier = (v) => v < 5000 ? 'T1 <5k' : v < 50000 ? 'T2 5k-50k' : v < 500000 ? 'T3 50k-500k' : 'T4 >=500k';
const bandName = { b1: '(0,0.20]', b2: '(0.20,0.50]', b3: '(0.50,0.80]', b4: '(0.80,1)' };
const cells = new Map(); const evByFamTier = new Map();
const add = (key, ev, a) => { if (!cells.has(key)) cells.set(key, new Map()); const m = cells.get(key); const c = m.get(ev) || [0, 0, 0, 0]; for (let i = 0; i < 4; i++) c[i] += a[i]; m.set(ev, c); };
let compl = [];
for (const r of ok) {
  if (r.sumOverVol !== null) compl.push(r.sumOverVol);
  const t = tier(r.evVol ?? r.vol); const ft = r.fam + ' | ' + t;
  if (!evByFamTier.has(ft)) evByFamTier.set(ft, new Set()); evByFamTier.get(ft).add(r.ev);
  for (const [k, a] of Object.entries(r.agg)) {
    const [timing, b] = k.split('|'); const tm = timing === 'inplay' ? 'in-play' : 'pre-match';
    for (const key of [[r.fam, t, tm, bandName[b]], [r.fam, t, tm, 'all prices'], [r.fam, 'all tiers', tm, bandName[b]], [r.fam, 'all tiers', tm, 'all prices'], [r.fam, t, 'all timing', 'all prices']]) add(key.join(' | '), r.ev, a);
  }
}
let seed = 77; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
const out = [];
for (const [key, m] of cells) {
  const arr = [...m.values()]; let sh = 0, pnl = 0, cap = 0, n = 0; for (const c of arr) { sh += c[0]; pnl += c[1]; cap += c[2]; n += c[3]; }
  if (n < 300 || m.size < 30) continue;
  const st = []; for (let b = 0; b < 1000; b++) { let s = 0, p = 0; for (let i = 0; i < arr.length; i++) { const c = arr[Math.floor(rnd() * arr.length)]; s += c[0]; p += c[1]; } if (s > 0) st.push(100 * p / s); } st.sort((a, b) => a - b);
  const [fam, t, tm, band] = key.split(' | ');
  out.push({ fam, tier: t, timing: tm, makerBuyPrice: band, events: m.size, trades: n, shares: Math.round(sh), usd: Math.round(cap), centsPerShare: +(100 * pnl / sh).toFixed(2), ci95: [+st[Math.floor(0.025 * st.length)].toFixed(2), +st[Math.floor(0.975 * st.length)].toFixed(2)], roiPct: +(100 * pnl / cap).toFixed(2) });
}
out.sort((a, b) => [a.fam, a.tier, a.timing, a.makerBuyPrice].join('|').localeCompare([b.fam, b.tier, b.timing, b.makerBuyPrice].join('|')));
compl.sort((a, b) => a - b);
const meta = { markets: rows.length, complete: ok.length, notComplete: rows.length - ok.length, stops: Object.fromEntries([...new Set(rows.map((r) => r.stop.slice(0, 12)))].map((s) => [s, rows.filter((r) => r.stop.slice(0, 12) === s).length])), sumOverVolMedian: compl[Math.floor(compl.length / 2)], sumOverVolMin: compl[0], sumOverVolMax: compl[compl.length - 1], eventsByFamilyTier: Object.fromEntries([...evByFamTier].map(([k, s]) => [k, s.size])), versions: Object.fromEntries(['v1', 'v2'].map((v) => [v, rows.filter((r) => r.ver === v).length])) };
fs.writeFileSync('longtail_edge.json', JSON.stringify({ generatedAt: new Date().toISOString(), meta, rows: out }, null, 1));
console.log(JSON.stringify(meta));
const pad = (s, n) => String(s).padEnd(n);
console.log(pad('family', 8) + pad('event volume', 14) + pad('timing', 12) + pad('maker buys at', 14) + pad('events', 8) + pad('trades', 9) + pad('shares', 11) + pad('c/share', 9) + pad('95% CI', 20) + 'ROI%');
for (const r of out) console.log(pad(r.fam, 8) + pad(r.tier, 14) + pad(r.timing, 12) + pad(r.makerBuyPrice, 14) + pad(r.events, 8) + pad(r.trades, 9) + pad(r.shares, 11) + pad(r.centsPerShare, 9) + pad('[' + r.ci95.join(', ') + ']', 20) + r.roiPct);
