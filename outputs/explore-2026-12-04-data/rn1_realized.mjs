// RN1's realized settlement PnL per fill, by role x timing x price band (read-only; inputs saved by the wallet measurement).
// Every fill in the window is a BUY held to settlement, so pnl/share = payout(outcome index) - price, capital = price.
import fs from 'node:fs'; import readline from 'node:readline'; import path from 'node:path';
const W = path.resolve(process.argv[2]);
const gamma = JSON.parse(fs.readFileSync(path.join(W, 'raw/gamma-RN1.json'), 'utf8'));
const tokIdx = new Map();
for await (const line of readline.createInterface({ input: fs.createReadStream(path.join(W, 'raw/RN1-all.ndjson')) })) { if (!line) continue; const r = JSON.parse(line); if (!tokIdx.has(r.k)) tokIdx.set(r.k, r.i); }
const bandOf = (p) => p <= 0.20 ? '(0,0.20]' : p <= 0.50 ? '(0.20,0.50]' : p <= 0.80 ? '(0.50,0.80]' : '(0.80,1)';
const cells = new Map(); const events = new Set();
let fills = 0, used = 0, notClosed = 0, noIdx = 0, nonBinaryPayout = 0, sells = 0, noMeta = 0;
const add = (key, ev, sh, pnl, cap) => { if (!cells.has(key)) cells.set(key, new Map()); const m = cells.get(key); if (!m.has(ev)) m.set(ev, { sh: 0, pnl: 0, cap: 0, n: 0 }); const c = m.get(ev); c.sh += sh; c.pnl += pnl; c.cap += cap; c.n++; };
for await (const line of readline.createInterface({ input: fs.createReadStream(path.join(W, 'out/labelled-RN1.ndjson')) })) {
  if (!line) continue; const r = JSON.parse(line); fills++;
  if (r.s !== 'BUY') { sells++; continue; }
  const g = gamma[r.c]; if (!g) { noMeta++; continue; }
  if (!g.closed) { notClosed++; continue; }
  const i = tokIdx.get(r.k); if (i === undefined || i === null) { noIdx++; continue; }
  let op; try { op = JSON.parse(g.outcomePrices); } catch { noIdx++; continue; }
  const payout = Number(op[i]); if (!(payout === 0 || payout === 1)) { nonBinaryPayout++; if (!Number.isFinite(payout)) continue; }
  used++;
  const ev = g.evSlug || r.c; events.add(ev);
  const timing = r.tm.startsWith('in-play') ? 'in-play' : r.tm.startsWith('pre') ? 'pre-match' : 'after';
  const pnl = (payout - r.p) * r.z, cap = r.p * r.z;
  const soccer = /football/i.test(r.sp) && !/american/i.test(r.sp);
  for (const scope of ['ALL sports', soccer ? 'soccer' : null, r.sp === 'tennis' ? 'tennis' : null]) {
    if (!scope) continue;
    add([scope, r.role, timing, bandOf(r.p)].join(' | '), ev, r.z, pnl, cap);
    add([scope, r.role, timing, 'all bands'].join(' | '), ev, r.z, pnl, cap);
    add([scope, 'maker+taker', 'all timing', 'all bands'].join(' | '), ev, r.z, pnl, cap);
  }
}
const evs = [...events]; let seed = 4242; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
const B = 400; const rows = [];
for (const [key, m] of cells) {
  let sh = 0, pnl = 0, cap = 0, n = 0; for (const c of m.values()) { sh += c.sh; pnl += c.pnl; cap += c.cap; n += c.n; }
  if (n < 200) continue;
  const arr = [...m.values()]; const share = m.size / evs.length; const st = [];
  for (let b = 0; b < B; b++) { // resample events; events without flow in this cell contribute nothing
    let s = 0, p = 0, c2 = 0; const draws = evs.length;
    for (let d = 0; d < draws; d++) { if (rnd() < share) { const c = arr[Math.floor(rnd() * arr.length)]; s += c.sh; p += c.pnl; c2 += c.cap; } }
    if (c2 > 0) st.push(100 * p / c2);
  }
  st.sort((a, b) => a - b);
  const [scope, role, timing, band] = key.split(' | ');
  rows.push({ scope, role, timing, band, events: m.size, fills: n, usd: Math.round(cap), pnlUsd: Math.round(pnl), centsPerShare: +(100 * pnl / sh).toFixed(2), roiPct: +(100 * pnl / cap).toFixed(2), roiCi95: [+st[Math.floor(0.025 * st.length)].toFixed(2), +st[Math.floor(0.975 * st.length)].toFixed(2)] });
}
const ord = (r) => [r.scope, r.role, r.timing, r.band].join('|'); rows.sort((a, b) => ord(a).localeCompare(ord(b)));
fs.writeFileSync('rn1_realized.json', JSON.stringify({ generatedAt: new Date().toISOString(), fills, used, controls: { sells, noMeta, notClosed, noIdx, nonBinaryPayout }, events: evs.length, rows }, null, 1));
console.log(JSON.stringify({ fills, used, sells, noMeta, notClosed, noIdx, nonBinaryPayout, events: evs.length }));
const pad = (s, n) => String(s).padEnd(n);
console.log(pad('scope', 12) + pad('role', 13) + pad('timing', 12) + pad('band', 13) + pad('events', 8) + pad('fills', 9) + pad('usd', 11) + pad('pnl$', 10) + pad('c/sh', 8) + pad('ROI%', 8) + 'ROI 95% CI (event bootstrap)');
for (const r of rows) console.log(pad(r.scope, 12) + pad(r.role, 13) + pad(r.timing, 12) + pad(r.band, 13) + pad(r.events, 8) + pad(r.fills, 9) + pad(r.usd, 11) + pad(r.pnlUsd, 10) + pad(r.centsPerShare, 8) + pad(r.roiPct, 8) + '[' + r.roiCi95.join(', ') + ']');
