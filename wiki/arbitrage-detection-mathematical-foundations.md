---
title: "Arbitrage Detection & Mathematical Foundations"
type: wiki
tags: [arbitrage, integer-programming, frank-wolfe, bregman-projection, polymarket, marginal-polytope, optimization]
sources: [raw/RohOnChain-2017314080395296995.md, raw/RohOnChain-2019131428378931408.md, raw/Mikocrypto11-2127276086677700915.md, raw/youngidiotfomo-2130033899128475686.md, raw/WildTraderB-2128757612770710011.md, raw/WildTraderB-2130217005102006629.md, raw/0xSurferX-2129593585817243716.md, raw/imanelose-2129578932076712101.md, raw/herman_m8-2130380787350466893.md, raw/ailabsitx-2133421282549236192.md]
source_count: 10
last_compiled: 2026-12-19
---

# Arbitrage Detection & Mathematical Foundations

Sophisticated traders extracted $39,688,585 in guaranteed arbitrage profits from Polymarket between April 2024 and April 2025, according to a research paper summarized by @RohOnChain. The top single extractor made $2,009,631.76 from 4,049 trades (average $496 per trade). These are other people's wallets. @RohOnChain credits the profits to mathematical infrastructure rather than luck: integer programming, Bregman projections and the Frank-Wolfe algorithm, all explained below. The article's own breakdown attributes only $95,634 to combinatorial trades across markets. The rest came from trades within one market, where prices did not add up to $1. [Source: RohOnChain-2017314080395296995.md]

**Compiler analysis.** The combinatorial share is $95,634 / $39,688,585 = 0.24%. Trades within one market made up the other 99.76%, and the simplest of these need only a sum, not dependency detection across markets. The breakdown therefore does not show that the advanced methods earned most of the money.

## The Marginal Polytope Problem

Simple arbitrage detection (checking whether YES + NO = $1.00) fails on multi-condition markets with logical dependencies. When two markets share a dependency (e.g., "Trump wins Pennsylvania" and "Republicans win PA by 5+ points"), prices that individually sum to $1.00 can still be jointly exploitable because the combined outcome space has fewer valid states than the product of individual outcomes would suggest. [Source: RohOnChain-2017314080395296995.md]

For any market with n conditions, there are 2^n possible price combinations but only n valid outcomes (exactly one condition resolves TRUE). The set of valid payoff vectors is Z = {phi(omega) : omega in Omega}, and the marginal polytope M = conv(Z) is their convex hull. Arbitrage-free prices must lie inside M; anything outside is exploitable. [Source: RohOnChain-2017314080395296995.md]

**Scale of the problem:** The NCAA 2010 tournament market had 63 games, 5,000+ securities, and 2^63 (approximately 9.2 quintillion) possible outcomes. Brute-force enumeration is impossible. This example comes from a separate study of a tournament market, not from the Polymarket trades above. [Source: RohOnChain-2017314080395296995.md]

**Integer programming solution:** Rather than enumerating outcomes, the valid set is described with linear constraints: Z = {z in {0,1}^I : A^T z >= b}. For the Duke vs. Cornell market (14 conditions, 2^14 = 16,384 combinations), three linear constraints replace all brute-force checks by encoding that both teams cannot each win 5+ games (they would meet in semifinals). [Source: RohOnChain-2017314080395296995.md]

**Empirical results (April 2024 - April 2025):**
- 17,218 total conditions examined
- 7,051 conditions (41%) showed single-market arbitrage
- Median price of $0.60 where it should have been $1.00. The article reads this as markets being "regularly wrong by 40%"
- 1,576 dependent market pairs identified among 305 US election markets
- 13 confirmed dependent market pairs with exploitable combinatorial arbitrage [Source: RohOnChain-2017314080395296995.md]

**Compiler analysis.** The median gap is $1.00 - $0.60 = $0.40. It can only describe conditions that showed arbitrage, because the other 59% of conditions examined showed none within a single market. It is not the typical error across all markets.

## Bregman Projection for Optimal Trade Computation

Once arbitrage is detected, the optimal exploiting trade requires projecting the current market state onto the arbitrage-free manifold. Euclidean projection fails because it treats all price movements equally, while market makers use logarithmic cost functions (LMSR) where prices represent implied probabilities. [Source: RohOnChain-2017314080395296995.md]

The Bregman divergence for convex function R with gradient nabla-R is: D(mu || theta) = R(mu) + C(theta) - theta . mu. For LMSR, R(mu) is negative entropy (sum of mu_i ln(mu_i)), making D the Kullback-Leibler divergence. [Source: RohOnChain-2017314080395296995.md]

**The arbitrage profit formula:** The maximum guaranteed profit from any trade equals D(mu* || theta), where mu* is the Bregman projection of theta onto M. The projection mu* provides the arbitrage-free price vector, the divergence D(mu* || theta) gives the maximum extractable profit, and the gradient nabla-D indicates the trading direction. [Source: RohOnChain-2017314080395296995.md]

## The Frank-Wolfe Algorithm

Computing the Bregman projection directly is intractable because M has exponentially many vertices. The Frank-Wolfe algorithm reduces this to iterative linear programs: [Source: RohOnChain-2017314080395296995.md]

1. Start with a small set of known vertices Z_0
2. At each iteration t: solve convex optimization over conv(Z_{t-1}), find a new descent vertex by solving an integer program, add it to the active set, compute the convergence gap g(mu_t)
3. Stop when g(mu_t) <= epsilon

Even after 100 iterations, only 100 vertices are tracked instead of 2^63. The research team used Gurobi 5.5 as the IP solver, with typical solve times under 1 second for early iterations, 10-30 seconds mid-tournament, and under 5 seconds late tournament (the feasible set shrinks as outcomes settle). [Source: RohOnChain-2017314080395296995.md]

In the NCAA tournament experiment, 50-150 iterations were sufficient for convergence with thousands of securities. A full run took about 30 minutes, and only once enough games had settled. The first 30-minute projection finished after 45 of the 63 games were settled. The article says the integer-program solver was too slow during the first 16 games. [Source: RohOnChain-2017314080395296995.md; RohOnChain-2019131428378931408.md]

## InitFW: The Initialization Problem

Frank-Wolfe requires a valid starting point. Algorithm 3 (InitFW) solves three problems simultaneously:

1. **Constructs Z_0** by iterating through every unsettled security i and asking the IP solver: "Find a valid payoff vector where z_i = 1" and "Find a valid payoff vector where z_i = 0." If both exist, security i is genuinely uncertain. If only one exists, security i is logically settled.
2. **Builds interior point u** as the average of all vertices in Z_0. Because each unsettled security appears as both 0 and 1 across different vectors, u_i is strictly between 0 and 1 for all unsettled i.
3. **Extends partial outcome sigma-hat** to include securities that can be logically settled, avoiding wasted computation.

InitFW completes in under 1 second even for the full NCAA tournament (63 games, 2^63 outcomes) because the IP solver only checks feasibility, not optimization. [Source: RohOnChain-2019131428378931408.md]

**Without proper initialization, Frank-Wolfe fails in three ways:** empty Z_0 (algorithm cannot start), boundary interior point where any coordinate is 0 or 1 (Barrier Frank-Wolfe diverges), or missed settlements (wasted computation on fixed prices). [Source: RohOnChain-2019131428378931408.md]

## Barrier Frank-Wolfe and Adaptive Contraction

Standard Frank-Wolfe assumes Lipschitz-continuous gradients, but LMSR violates this: the gradient nabla-R(mu) = ln(mu) + 1 explodes to negative infinity as any mu_i approaches 0. [Source: RohOnChain-2019131428378931408.md]

**Solution:** Optimize over a contracted polytope M' = (1-epsilon)M + epsilon*u, where u is the interior point from InitFW. This keeps every coordinate mu_i above 0, so the Hessian's operator norm is bounded at O(1/epsilon) and the Lipschitz constant is finite. The article states the lower limit as mu_i >= epsilon. [Source: RohOnChain-2019131428378931408.md]

**Compiler analysis.** The article's formula gives a smaller limit: mu_i >= epsilon*u_i. Where a vertex has a 0, the contracted coordinate is epsilon*u_i, and u_i is below 1. With the article's example values (epsilon = 0.1, u_i = 0.14) it is 0.014, not 0.1. The Hessian's norm is then at most 1/(epsilon * min u_i). That is still O(1/epsilon) for a fixed u, so the conclusion holds with a larger constant.

**Adaptive epsilon rule:** At each iteration, if g(mu_t) / (-4*g_u) < epsilon_{t-1}, then epsilon_t = min{g(mu_t)/(-4*g_u), epsilon_{t-1}/2}. This starts with large epsilon (fast convergence on a rough approximation) and shrinks adaptively as the solution improves. Krishnan et al. 2015 proved epsilon_t approaches 0 asymptotically, guaranteeing convergence to the true Bregman projection on M. [Source: RohOnChain-2019131428378931408.md]

**Without adaptive contraction, Frank-Wolfe does not converge for LMSR** -- it either crashes from numerical overflow or diverges due to unstable gradients. [Source: RohOnChain-2019131428378931408.md]

## Profit Guarantees and Stopping Conditions

The guaranteed profit from an approximate solution mu-hat is: Profit >= D(mu-hat || theta) - g(mu-hat), where D is the Bregman divergence (maximum profit with perfect optimization) and g is the Frank-Wolfe gap (profit lost due to approximation). [Source: RohOnChain-2019131428378931408.md]

**Three stopping conditions in the research implementation:**

1. **Alpha-extraction (alpha = 0.9):** Stop when g(mu_t) <= (1-alpha) * D(mu_t || theta), guaranteeing capture of at least 90% of available arbitrage. Getting the last 10% might take 50 more iterations while the market moves.
2. **Near-arbitrage-free (epsilon_D = 0.05):** If maximum arbitrage is below $0.05 per dollar, skip it -- execution risk and gas fees would consume the profit.
3. **Forced interruption:** Track t* = argmax over all iterations of [D(mu_t || theta) - g(mu_t)]. Even if interrupted early, return the iterate with maximum guaranteed profit. The article says D - g is always non-negative by convex duality, but it contradicts itself. Its own Case 1 has D - g = 0.15 - 0.20 = -0.05, marked "Don't trade", and its abort list says to keep iterating when D - g is below 0. An interrupted result is therefore not guaranteed a profit unless its D - g is above 0. [Source: RohOnChain-2019131428378931408.md]

**NCAA experiment numbers:**
- Early tournament (16 games settled), iteration 50: D = 0.0045, g = 0.0004, guaranteed profit = 0.0041 (91% of maximum)
- Late tournament (56 games settled), iteration 20: D = 0.0002, g = 0.00001, guaranteed profit = 0.00019 (95% of maximum) [Source: RohOnChain-2019131428378931408.md]

## Profit Breakdown

Total extracted April 2024 - April 2025 ($39,688,585):

| Category | Amount |
|---|---|
| Single-condition (buy both < $1) | $5,899,287 |
| Single-condition (sell both > $1) | $4,682,075 |
| Market rebalancing (buy all YES < $1) | $11,092,286 |
| Market rebalancing (sell all YES > $1) | $612,189 |
| Market rebalancing (buy all NO) | $17,307,114 |
| Combinatorial (cross-market) | $95,634 |

Top 10 extractors took $8,127,849 (20.5% of total). The top extractor operated with $500K+ capital across 4,049 trades over one year (~11 trades per day). [Source: RohOnChain-2017314080395296995.md]

## Execution Constraints

Mathematical correctness is necessary but not sufficient. Polymarket uses a Central Limit Order Book (CLOB) where execution is sequential (non-atomic), creating leg risk. A trade that should yield $0.40 profit can produce a $0.08 loss if the second leg fills at a worse price after the first leg moves the market. [Source: RohOnChain-2017314080395296995.md]

**Sequential legging is not the same trade.** The single-condition category above buys both sides at once for less than $1. A tennis wallet that buys the two sides minutes or hours apart, waiting for the score to move, shows how much of that guarantee disappears: only 38.7% of its two-sided matches (3,256 of 8,420) finished with a pair cost below $1, and the other 5,164 lost $495,225 before fees. Of the pairs below $1, 500 still lost money, and 2,508 of those at or above $1 made money, which is impossible for equal-sized pairs held to settlement. The legs were therefore mismatched or sold early. [Source: Mikocrypto11-2127276086677700915.md; image 2127276086677700915_1.png] See [Tennis In-Play Two-Sided Trading](tennis-in-play-two-sided-trading.md).

**Failed legs cost money across venues too.** In a paper simulation of one NBA game on Kalshi and Polymarket US, undoing pairs with a failed leg cost $17.46, more than the $15.34 that was left as profit. [Source: ailabsitx-2133421282549236192.md, reply by the author] See [Cross-Venue Gaps and Settlement Rules](cross-venue-gaps-and-settlement-rules.md).

**Latency hierarchy:** Sophisticated systems achieve ~2,040ms total (dominated by the unavoidable ~2,000ms Polygon block time), versus ~2,650ms for retail. The critical advantage is 20-30ms decision-to-mempool time with parallel execution of all legs in the same block. [Source: RohOnChain-2017314080395296995.md]

**Execution success rates:**
- Single-condition arbitrage: 87% success (failures: 48% liquidity, 31% price movement, 21% competition)
- Combinatorial arbitrage: only 13 pairs were detected. The article gives a 45% success rate in one place and says 5 of the 13 pairs showed execution in another. It attributes failures to insufficient simultaneous liquidity (71%) and speed competition (18%) [Source: RohOnChain-2017314080395296995.md]

**Compiler analysis.** 5 of 13 is 38%, not 45%, and the article does not explain the difference. Thirteen pairs are too few to give a general success rate.

## Why Arbitrage Persists

@RohOnChain's second article argues that market makers must choose: fast price updates create arbitrage, while arbitrage-free pricing (via FWMM with integer programming) is slow (30 seconds to 30 minutes). It says Polymarket chose speed, with <100ms updates on independent LMSR sub-markets, and deliberately accepts mispricing. This conflicts with the first article, which says Polymarket uses a central limit order book. [Source: RohOnChain-2019131428378931408.md; RohOnChain-2017314080395296995.md]

For a market maker that prices with LMSR, the second article gives a worst-case loss of b * log(|Omega|), where b sets the liquidity and |Omega| is the number of outcomes. Its NCAA example assumes b = 150 and gets $6,555. [Source: RohOnChain-2019131428378931408.md]

**Compiler analysis.** The loss limit is a property of the LMSR formula. It does not cap the losses of someone who posts quotes on an order book.

The second article also reports that 662 NegRisk markets, 42% of all multi-condition markets, had probability sums not equal to 1. The median deviation was $0.08 per dollar. [Source: RohOnChain-2019131428378931408.md]

## What Small Accounts Found in Late 2026

The profits above were taken between April 2024 and April 2025. In late 2026 two authors checked whether a small account could still make this kind of trade inside Polymarket, and both reported finding almost nothing. @youngidiotfomo compared recorded quotes with settlements and did not trade. One idea did survive in that post, a pair across two venues: the same Bitcoin target on Kalshi and Polymarket showed 278 gaps of 1 point or more after both fees in six days, mostly with tens of dollars available. The real-money test the post announces is for that cross-venue trade, which is covered in [Cross-Venue Gaps and Settlement Rules](cross-venue-gaps-and-settlement-rules.md). @WildTraderB ran small live trials. [Source: RohOnChain-2017314080395296995.md; youngidiotfomo-2130033899128475686.md; WildTraderB-2130217005102006629.md; WildTraderB-2128757612770710011.md]

| Trade | Result | Source |
|---|---|---|
| Buy every outcome of an event for under $1 | Events that looked 30¢ cheap were missing an outcome. The only complete set paid 0.56¢, in December 2027 | youngidiotfomo-2130033899128475686.md |
| Contradictions between nested markets ("reaches $54,000" above "reaches $52,000") | 73 markets checked; the largest after fees was 0.1¢ | youngidiotfomo-2130033899128475686.md |
| Buy the known winner before it settles | 498 markets waiting; 432 already at 99.9¢, the rest dead or unpaid for a month | youngidiotfomo-2130033899128475686.md |
| Conversion between NO and YES sets, copying wallet e46m3 | Median discount 0.86¢ against a 2¢ target, read from the YES side of the order book. A $100 live trial on the NO side got no fills in 240 minutes: the first order, $0.40, was rejected for being under the $1 minimum, and the bot's risk control stopped it. At most $0.50 to $2 a day. The post gives two lifetimes: a median of 6 hours, and "gone in 20 to 40 seconds" | WildTraderB-2130217005102006629.md; image 2130217005102006629_5.jpg |
| Pair arbitrage (buy both sides; the post does not name the market) | No paired fills in the live trial | WildTraderB-2128757612770710011.md |

**Compiler analysis.** The conversion trial stopped because of an order-size error, so its zero fills say little about whether the trade was available. The 0.86¢ discount is the stronger evidence against it.

**Check that the set is complete.** @youngidiotfomo's false positives came from placeholder candidates and an "Other" outcome that does not trade. An incomplete set is a directional bet. [Source: youngidiotfomo-2130033899128475686.md]

**Fees decide the threshold.** Since 20 November 2026 a 3¢ gap bought as a taker at 50¢ leaves 0.50¢ on BTC 5- and 15-minute markets and 2.50¢ on other crypto, where it lost 0.50¢ before. [Source: 0xSurferX-2129593585817243716.md]

**The $40M figure is not a forecast.** In a reply to another post, @0xvacola says most of that total is out of reach because the two legs do not settle together: one fills, the other does not, and the trader is exposed in between. [Source: imanelose-2129578932076712101.md, reply by @0xvacola] This matches the execution section above.

Incomplete pairs also show up in almach, one of the twin wallets in [Short-Cycle Crypto Markets](short-cycle-crypto-markets.md). In its latest 10,000 fills (5-7 December 2026), 650 of 1,048 windows had both sides bought, and 399 of those cost under $1 per pair. The wallet was still up $582,569 after fees, rebates and rewards from 21 May to 7 December 2026, so incomplete pairs did not stop it from profiting. [Source: herman_m8-2130380787350466893.md; image 2130380787350466893_1.png]

## Sources
- [raw/RohOnChain-2017314080395296995.md](../raw/RohOnChain-2017314080395296995.md) -- Provides the complete mathematical framework: marginal polytopes, Bregman projections, Frank-Wolfe algorithm, execution constraints, and the $40M empirical results. Based on arXiv:2508.03474v1 and arXiv:1606.02825v2.
- [raw/RohOnChain-2019131428378931408.md](../raw/RohOnChain-2019131428378931408.md) -- Covers implementation details: InitFW initialization (Algorithm 3), Barrier Frank-Wolfe with adaptive contraction, profit guarantee formula (Proposition 4.1), stopping conditions, and market maker economics explaining why mispricing persists.
- [raw/Mikocrypto11-2127276086677700915.md](../raw/Mikocrypto11-2127276086677700915.md) -- Empirical leg-risk data from a wallet that buys the two sides of a match sequentially
- [raw/youngidiotfomo-2130033899128475686.md](../raw/youngidiotfomo-2130033899128475686.md) -- Complete-set, nested-market and late-winner checks
- [raw/WildTraderB-2128757612770710011.md](../raw/WildTraderB-2128757612770710011.md) -- Pair arbitrage trial
- [raw/WildTraderB-2130217005102006629.md](../raw/WildTraderB-2130217005102006629.md) -- Conversion arbitrage trial and its thresholds
- [raw/0xSurferX-2129593585817243716.md](../raw/0xSurferX-2129593585817243716.md) -- Pair arithmetic before and after the fee change
- [raw/imanelose-2129578932076712101.md](../raw/imanelose-2129578932076712101.md) -- Reply on legs that do not settle together
- [raw/herman_m8-2130380787350466893.md](../raw/herman_m8-2130380787350466893.md) -- Share of two-sided windows that ended under $1, and the wallet's profit after fees. The post carries a referral link
- [raw/ailabsitx-2133421282549236192.md](../raw/ailabsitx-2133421282549236192.md) -- Cost of failed legs in a paper simulation. The author promotes their own gap scanner

## Related
- [Financial Mathematics for Trading](financial-mathematics-for-trading.md) -- The mathematical foundations (linear algebra, stochastic processes, GARCH, portfolio theory) that underpin the models used in arbitrage systems
- [Tennis In-Play Two-Sided Trading](tennis-in-play-two-sided-trading.md) -- Sequential version of the buy-both-under-$1 trade, where leg risk replaces the guarantee
- [Polymarket Making & Trading Strategies](polymarket-trading-strategies.md) -- Two-sided strategies that resemble arbitrage but carry inventory or leg risk
- [Latency Arbitrage Bots on Polymarket](latency-arbitrage-bots.md) -- Single-leg speed arbitrage, in contrast to the multi-leg optimization here
- [Short-Cycle Crypto Markets](short-cycle-crypto-markets.md) -- Two-sided buying in 5-minute markets, with the share of pairs that ended under $1
- [Cross-Venue Gaps and Settlement Rules](cross-venue-gaps-and-settlement-rules.md) -- Pairs across venues, where the two legs may settle on different sources
- [Fees, Rebates and Who Keeps the Spread](fees-rebates-and-who-keeps-the-spread.md) -- The fee that sets the smallest gap worth taking

## Open Questions
- How does the Frank-Wolfe approach scale to markets beyond political events and sports tournaments (e.g., crypto or financial markets with continuous outcomes)?
- What is the optimal hybrid pricing strategy for market makers balancing speed and arbitrage reduction (the article suggests LCMM every 10 seconds + full FWMM every 5 minutes could reduce arbitrage from $40M to ~$5M/year)?
- How do competing arbitrage systems interact when multiple sophisticated actors target the same opportunities simultaneously?
- What are the practical limits of using DeepSeek-R1-Distill-Qwen-32B for dependency detection (81.45% accuracy reported -- what edge cases does it miss)?
- Did @RohOnChain publish a Part 3? In Part 2 (4 February 2026) the author asked readers whether to release one covering the production system (architecture, code examples, risk management, AWS setup, database schema). This wiki has no copy of it, and whether it came out later has not been checked [Source: RohOnChain-2019131428378931408.md]
- Is the 2024-2025 profit table still representative of any part of the market, given the late-2026 null results?
