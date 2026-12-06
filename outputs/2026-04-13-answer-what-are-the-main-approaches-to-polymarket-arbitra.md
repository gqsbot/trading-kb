---
title: "Main Approaches to Polymarket Arbitrage"
source: kb-query
date: 2026-04-13
type: answer
query: "What are the main approaches to Polymarket arbitrage?"
wiki_sources: [wiki/arbitrage-detection-mathematical-foundations.md, wiki/polymarket-trading-strategies.md, wiki/data-infrastructure-production-systems.md, wiki/competitive-landscape-market-evolution.md]
---

# Main Approaches to Polymarket Arbitrage

There are three distinct approaches to Polymarket arbitrage, ranging from simple to mathematically sophisticated. Together, these approaches extracted **$39.7M in guaranteed profits** between April 2024 and April 2025.

## 1. Single-Condition Arbitrage (Simplest)

The most basic approach: when the YES + NO prices for a single market don't sum to $1.00, buy both sides and lock in the difference.

- **Buy both < $1**: If YES costs $0.45 and NO costs $0.50, buying both for $0.95 guarantees $1.00 payout. Extracted **$5.9M**.
- **Sell both > $1**: If combined cost exceeds $1.00, sell both sides. Extracted **$4.7M**.
- **Success rate: 87%**. Failures: 48% from insufficient liquidity, 31% from price movement before execution, 21% from competition.

This requires no advanced math, just fast execution and WebSocket feeds to Polymarket's CLOB API. The bottleneck is speed: arbitrage windows compressed from 12.3 seconds to 2.7 seconds as institutional players entered.

## 2. Market Rebalancing Arbitrage (Medium Complexity)

In multi-outcome markets (e.g., "Who wins the election?" with 5+ candidates), the sum of all YES prices should equal $1.00. When it doesn't, you rebalance.

- **Buy all YES shares < $1**: Extracted **$11.1M** (the single largest category).
- **Buy all NO shares**: Extracted **$17.3M**.

42% of multi-condition NegRisk markets had probability sums that didn't equal 1. Median deviation: $0.08 per dollar. This is the most profitable category because multi-outcome markets are structurally slower to correct.

## 3. Combinatorial Cross-Market Arbitrage (Most Sophisticated)

When markets share logical dependencies (e.g., "Trump wins PA" and "Republicans win PA by 5+"), prices that are individually fair can be jointly exploitable. This requires detecting that the combined outcome space has fewer valid states than the product suggests.

**The math**: Model valid outcomes as a marginal polytope M. Prices outside M are exploitable. Use the Frank-Wolfe algorithm to compute the Bregman projection (optimal trade), with Gurobi as the integer programming solver. The NCAA tournament had 2^63 possible outcomes but converges in 50-150 iterations.

- Extracted only **$95K** (tiny compared to simpler approaches)
- **Success rate: 45%** (failures: 71% insufficient simultaneous liquidity)
- Requires LLM-based dependency detection (DeepSeek-R1 at 81.45% accuracy) plus manual verification

## Why Arbitrage Persists

Polymarket deliberately tolerates mispricing. Their market maker uses fast (<100ms) independent LMSR sub-markets rather than slow (30 sec to 30 min) joint optimization via FWMM. The worst-case loss is bounded at b * log(|Omega|), making it a rational design choice.

## The Competitive Reality

As of 2026, 73% of arbitrage is captured by sub-100ms bots. Only 3.7% of addresses generate 37.4% of volume. Jump Trading holds equity stakes in both Polymarket and Kalshi. Solo developers who were earning $700-800/day in early 2024 have open-sourced their bots as unprofitable by 2026.

**Bottom line**: Simple arbitrage (types 1 and 2) is where the money was. Combinatorial arbitrage is intellectually impressive but extracted 400x less profit. The real barrier is now infrastructure speed, not mathematical sophistication.

## Sources

- [Arbitrage Detection & Mathematical Foundations](../wiki/arbitrage-detection-mathematical-foundations.md) — Complete mathematical framework, $39.7M empirical data, execution constraints
- [Polymarket Making & Trading Strategies](../wiki/polymarket-trading-strategies.md) — Market structure, fill rate challenges, category PnL analysis
- [Data Infrastructure & Production Trading Systems](../wiki/data-infrastructure-production-systems.md) — WebSocket feeds, latency hierarchy, optimization engine architecture
- [Competitive Landscape & Market Evolution](../wiki/competitive-landscape-market-evolution.md) — Institutional entry, profitability decay, open-sourcing signals
