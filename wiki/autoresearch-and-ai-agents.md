---
title: "Autoresearch & AI Agent Optimization for Trading"
type: wiki
tags: [autoresearch, ai-agents, market-making, parallel-search, karpathy, paradigm, mimir, orchestration]
sources: [raw/karpathy-2030371219518931079.md, raw/real_dr_pump-2042880400737931401.md, raw/ryanli-2042694073639932219.md, raw/zhimao_liu-2042704972022976527.md, raw/Chris_Worsey-2031821234795659717.md, raw/chrisworsey55-atlas-gic.md, raw/PinacleTerminal-2130254912248263129.md, raw/WildTraderB-2130217005102006629.md, raw/WildTraderB-2130564493252215112.md, raw/Mikocrypto11-2129091265736458549.md, raw/danielsapkota-2132886581056835614.md, raw/fahadacheemaa-2133481131869646989.md]
source_count: 12
last_compiled: 2026-12-19
---

# Autoresearch & AI Agent Optimization for Trading

Autoresearch is a framework pioneered by Andrej Karpathy in which AI agents autonomously iterate on code and hyperparameters in a loop, evaluated against a deterministic scorer, accumulating improvements via git commits. The Paradigm hackathon (April 9, 2026) applied this approach to a simulated prediction-market-making challenge. Two high-placing contestants reported that their agent swarms found competitive strategies for the simulator, although one had barely read the problem and the other had not read it until afterwards. Neither reports a test on a live market. [Source: karpathy-2030371219518931079.md] [Source: ryanli-2042694073639932219.md] [Source: zhimao_liu-2042704972022976527.md]

## Karpathy's Autoresearch Framework

Karpathy released the autoresearch project as a self-contained, single-GPU repo of approximately 630 lines of code. The workflow splits responsibility cleanly:

- **The human** iterates on the prompt (a `.md` file).
- **The AI agent** iterates on the training code (a `.py` file). [Source: karpathy-2030371219518931079.md]

Each dot in Karpathy's visualization represents a complete LLM training run lasting exactly 5 minutes. The agent works in an autonomous loop on a git feature branch, accumulating commits to the training script whenever it finds settings that yield lower validation loss. The stated goal is to engineer agents that make the fastest research progress indefinitely, without human involvement. Karpathy adds that one can imagine comparing the progress of different prompts and different agents. [Source: karpathy-2030371219518931079.md; image 2030371219518931079_0.jpg]

The core thesis, as paraphrased by hackathon contestant Zhimao Liu: "give an agent a problem, a deterministic evaluator, and enough compute, and it finds solutions a domain expert would take much longer to reach." The account @real_dr_pump gives the same sentence in Chinese as Karpathy's view. Karpathy's saved post does not contain it. [Source: zhimao_liu-2042704972022976527.md] [Source: real_dr_pump-2042880400737931401.md] [Source: karpathy-2030371219518931079.md]

## The Paradigm Hackathon Challenge

Paradigm organized an autoresearch hackathon on April 9, 2026, to validate Karpathy's thesis, according to @real_dr_pump. The challenge was to develop a market-making algorithm for a simulated binary prediction market with the features below. [Source: real_dr_pump-2042880400737931401.md] [Source: ryanli-2042694073639932219.md]

- **Informed traders** (arbitrageurs) who sweep mispriced quotes before retail arrives
- **Uninformed traders** (retail) who send random market orders -- the profit source
- **A static competitor** with a hidden ladder that refills consumed levels
- **A FIFO limit order book** where participants can only place passive limit orders
- **200 simulations per evaluation**, each with random price paths and regimes [Source: ryanli-2042694073639932219.md]

Edge was scored as: `qty * (true_prob - price)` for buys and `qty * (price - true_prob)` for sells, ranked by mean edge across all 200 sims. The underlying value was unknown and jumped each step, framed as a prediction market. [Source: ryanli-2042694073639932219.md] [Source: real_dr_pump-2042880400737931401.md]

## Ryan Li's Winning Strategy: Parallel Agent Swarms

Ryan Li (@ryanli), co-founder of SurfAI, won 1st place with a final score of $42.32 mean edge (median of 3 runs, fresh random seeds). His leaderboard score during the hackathon was $52.03 (200 sims, fixed seed). He stated: "I won a hackathon by Paradigm, but I have no idea what the winning strategy was. I barely even read the problem set. Every step of the solution was made by AI." [Source: ryanli-2042694073639932219.md]

### Scale of Exploration

- **1,039** unique strategy variants generated
- **2,000+** evaluation runs
- **47** automated sweep/search scripts
- Final strategy: `strategy_3610.py`, approximately 900 lines of Python
- **8-20 parallel Claude Code agents** per round, with a peak of **20** running simultaneously [Source: ryanli-2042694073639932219.md]

### The Agent Loop

1. Spawn 8-20 parallel agents, each with a specific hypothesis or search space
2. Each agent independently reads the current best strategy, creates variants, runs evaluations, reports results
3. Collect results, identify improvements, update the best strategy
4. Repeat with new hypotheses informed by what worked and what didn't [Source: ryanli-2042694073639932219.md]

Agents were also used for **automated parameter sweeps**: 47 scripts that systematically searched parameter spaces, each creating temp copies with modified parameters, evaluating on multiple seeds, and ranking by average edge. Learnings were periodically saved to markdown docs so new agents could avoid re-exploring dead ends. [Source: ryanli-2042694073639932219.md]

### Five Paradigm Shifts in Strategy Evolution

| Phase | Score Range | Key Insight |
|-------|------------|-------------|
| 1: Basics | -$15.83 to +$8.95 | Quote inside the competitor; skip toxic cs=1 regimes |
| 2: Extreme Price Exploit | +$8.95 to +$14.61 | Retail quantities are asymmetric at extreme prices (5% floor) |
| 3: None-Handling | +$14.61 to +$25.39 | When competitor book is empty, keep quoting at tick 1/99 (+$10 edge from this single change) |
| 4: From-Scratch Rewrite | +$25 to +$44 | Arb-risk-weighted sizing formula from an agent told to ignore prior code, but given hints from earlier work |
| 5: Marginal Gains | +$44 to +$52 | Stack small improvements validated across multiple seeds |

[Source: ryanli-2042694073639932219.md]

### Escaping Local Optima

Li credits the single biggest breakthrough to telling an agent to **ignore all existing code and start fresh**. With incremental work stalled at +$25, the new agent produced an arb-risk sizing formula (`size = base_size * retail_mult * (1 - arb_risk * damping)`). Combined with mid estimation (inferring the true price) and jump suppression (pulling orders on the dangerous side after a price jump), it raised simulated edge to +$44. Li writes that the agent had "only the challenge rules and a target to beat". The abbreviated prompt published in the same article shows it had more: three findings from earlier work, and the suggestion to "try decomposing into retail capture vs arb avoidance". [Source: ryanli-2042694073639932219.md]

**Compiler analysis.** Li also calls this a bigger gain than all previous incremental improvements combined. The article's phase scores support that only if Phase 1 is left out. The jump was about $19. Phases 2 and 3 together added $16.44, but Phases 1 to 3 added $41.22.

### Multi-Seed Robustness as Anti-Overfitting

Early optimization on a single seed (seed=0) yielded +$44 locally, but results on other seeds ranged from +$34 to +$70. Li shifted to always evaluating on 4 seeds minimum, often 8-16. The final strategy was checked on 16 seed-starts (3,200 total simulations). The average was +$52.08, with individual seeds still ranging from +$34 to +$70. On the final evaluation with fresh seeds the score was $42.32, down from $52.03 on the leaderboard. Li says everyone's scores dropped and competitors' dropped more, and credits multi-seed testing for the difference. The article gives no competitor scores. [Source: ryanli-2042694073639932219.md]

**Compiler analysis.** The final score was $9.76 below the 16-seed average. Li gives the same range across seeds for the early work and for the final strategy, so the article does not show that multi-seed testing made results more even.

### Multi-Model Cross-Pollination

When Claude Code agents got stuck, Li ran OpenAI Codex agents in parallel on the same challenge. Codex agents produced strategies with different architectural ideas, which were fed back into Claude Code agents to cross-pollinate. Techniques like per-side arb-probability sizing and high-probability throttling originated from this multi-model approach. [Source: ryanli-2042694073639932219.md]

### Exhaustively Confirmed Dead Ends

Across 1,000+ experiments, several ideas were conclusively ruled out:

- Multi-level quoting: -$3.46
- Bayesian/Kalman mid estimation: -$3
- Retail quantity capping: -$9.62 (retail arrives in bursts; capping loses 2x what it saves in arb)
- cs=1 extreme pricing: -$0.05
- Aggressive cs=4 sizing: -$1.64
- Spread widening on arb side: -$0.34 [Source: ryanli-2042694073639932219.md]

## Zhimao Liu's Mimir: K8s-Native Agent Orchestration

Zhimao Liu (@zhimao_liu), co-founder of SurfAI, placed 3rd in Prediction Market and 1st in Kernel Optimization (on-site) using **Mimir**, an experimental K8s-native agent orchestration system. [Source: zhimao_liu-2042704972022976527.md]

### Mimir Architecture

The hackathon ran 8 AM to 4 PM. The first approximately 3 hours went to building the eval pipeline: shared PVC storage, model API key pools, writer-to-evaluator DAG, container image pulls, and rate-limit contention. Once stable, Mimir dispatches were fast: 5-10 minutes per generation of approximately 60 parallel eval tasks. That covers only the dispatched tasks, not the full cycle. Liu says the real time sink between generations was the local Claude Code coordinator, which analyzed the previous batch, formed hypotheses, generated code variants and debugged issues. [Source: zhimao_liu-2042704972022976527.md]

Across both challenges, Mimir ran **2,400+ agent loops total** -- 40+ generations across both challenges (20+ each), each dispatching approximately 60 parallel eval tasks. [Source: zhimao_liu-2042704972022976527.md]

### Infrastructure Pattern and Constraints

Liu describes an infrastructure pattern inspired by @gakonst's agent architecture post. The post announces four layers, but the saved copy does not include the list. Liu says separately that the runs used 6 different agent runner frameworks and models. [Source: zhimao_liu-2042704972022976527.md]

Liu names two constraints. First, Mimir was limited to 100 parallel agents by K8s cluster resources and the model API token pool. Liu expects it to scale to 1,000+ with more nodes and deeper key pools. Second, Mimir did not yet have centralized auth and key pooling. The gateway of another SurfAI product, surf2.0, already does this across approximately 93 API endpoints. Liu calls bringing that gateway, named hermod, into Mimir "the obvious next step". [Source: zhimao_liu-2042704972022976527.md]

### Hit Rate and Eval Design

- **Hit rate: approximately 5%**. 95% of variants were useless. But 5% of 344 = 17 genuine improvements, including 3 compounding breakthroughs.
- Eval properties that made this tractable: deterministic (same seeds = same score, zero variance), CLI-based (one command, no GUI), fast (200 sims in approximately 90 seconds), composable (JSON output, scriptable ranking, automated winner selection). [Source: zhimao_liu-2042704972022976527.md]

Liu draws a parallel with SurfAI's evaluator for web coding, a different product: "building a deterministic evaluator (browser rendering, screenshot comparison, aesthetic scoring) is harder engineering than the agent itself. Once eval works, scaling agents is infrastructure." [Source: zhimao_liu-2042704972022976527.md]

## Synthesis: What Makes Autoresearch Work for Trading

Li and Liu, two participants in a one-day hackathon whose trading challenge ran in a simulator, credited these conditions for their results. Neither tested whether the approach fails without them. [Source: ryanli-2042694073639932219.md] [Source: zhimao_liu-2042704972022976527.md]

1. **Deterministic evaluation** -- same inputs yield same outputs, zero variance
2. **Fast iteration** -- 200 sims in approximately 90 seconds enables thousands of experiments
3. **CLI-composable scoring** -- JSON output enables automated ranking and winner selection
4. **Parallel exploration** -- Li ran 8-20 agents per round, each with its own hypothesis or search space; Liu ran approximately 60 parallel eval tasks per generation, with one Claude Code coordinator forming the hypotheses and generating the variants
5. **Periodic fresh starts** -- Li credits a reset with the biggest breakthrough (see [Escaping Local Optima](#escaping-local-optima))
6. **Multi-seed validation** -- optimizing for robustness across seeds rather than peak performance on one
7. **Learning accumulation** -- saving dead ends and breakthroughs in markdown so agents avoid redundant exploration

Liu, who placed 3rd, conceded that the top two finishers "clearly had stronger domain strategies". Liu argued that the gap between an "expert with one attempt" and an "agent swarm with 2,400 attempts" is still narrowing, especially when the eval is deterministic and fast. The 2,400 loops were spread over two challenges. In Liu's words: "Auto-research isn't about replacing researchers. It's about infrastructure that lets agents explore 2,400 hypotheses in the time it takes to manually test one." [Source: zhimao_liu-2042704972022976527.md]

## ATLAS: Autoresearch Applied to Financial Markets

Chris Worsey (@Chris_Worsey) of General Intelligence Capital built ATLAS, a direct application of Karpathy's autoresearch loop to real financial markets. The system runs 25+ AI agents (Claude Sonnet) that debate macro, rates, commodities, sectors, and single stocks daily. The agent prompts are the weights. Sharpe ratio is the loss function. No GPU needed — runs on a $20/month Azure VM. [Source: Chris_Worsey-2031821234795659717.md] [Source: chrisworsey55-atlas-gic.md]

### 4-Layer Architecture

- **Layer 1 — Macro (10 agents):** Central bank, geopolitical, China, dollar, yield curve, commodities, volatility, emerging markets, news sentiment, institutional flow. Sets the regime (risk-on vs risk-off).
- **Layer 2 — Sector Desks (7 agents):** Semiconductor, energy, biotech, consumer, industrials, financials, plus a relationship mapper (supply chains, ownership, analyst coverage).
- **Layer 3 — Superinvestors (4 agents):** Druckenmiller (macro/momentum), Aschenbrenner (AI/compute capex), Baker (deep tech/biotech IP moats), Ackman (quality compounder, pricing power + FCF).
- **Layer 4 — Decision (4 agents):** CRO (adversarial risk officer), Alpha Discovery (finds names nobody else mentioned), Autonomous Execution (converts signals to sized trades), CIO (synthesizes all layers with Darwinian weights, makes final call). [Source: chrisworsey55-atlas-gic.md]

### Darwinian Prompt Evolution

Same loop as Karpathy's autoresearch, different domain:
1. System identifies worst agent by rolling Sharpe ratio
2. Generates one targeted prompt modification
3. Runs for 5 trading days
4. Checks if agent's Sharpe improved
5. Keep (git commit) or revert (git reset) [Source: chrisworsey55-atlas-gic.md]

**Darwinian weights:** Each agent has a weight between 0.3 (minimum) and 2.5 (maximum). Top quartile agents get weight × 1.05 daily. Bottom quartile get × 0.95. The CIO proportionally weights input by these scores. [Source: chrisworsey55-atlas-gic.md]

### Results

**18-month backtest** (Sep 2024 — Mar 2026, 378 trading days):
- 54 prompt modifications attempted; the README reports 16 survived (30%) and 37 reverted (70%)
- Return in the 173-day "deployment phase": +22%, as reported by the author. The README lists it under backtest results. The author says the system is now running live with real capital, but neither source says the +22% was earned with real money, and neither gives a benchmark.
- Best pick: AVGO at $152, held for +128%
- The system independently discovered its own CIO (portfolio manager) was its weakest component [Source: chrisworsey55-atlas-gic.md] [Source: Chris_Worsey-2031821234795659717.md]

**Compiler analysis.** The modification counts do not add up. 16 kept and 37 reverted make 53, not 54, and the README does not explain the missing one. 37 of 54 is 69%, not 70%.

### Agent Spawning

The system detects recurring knowledge gaps. When the same blind spot appears 3+ times in 5 days, it autonomously creates a new specialist agent. In a 6-month spawning test: 9 agents spawned, 3 went extinct, 6 survived Darwinian selection. The README says no human was involved in deciding which agents to create or when. [Source: chrisworsey55-atlas-gic.md]

### Regime-Specific Training (PRISM)

Separate agent cohorts trained on distinct market regimes:

| Cohort | Period | Return | Mods Kept | Key Learning |
|---|---|---|---|---|
| Bull/Low Vol | 2016-2018 | +7.7% | 180/509 (35%) | Exit vol longs when events resolve peacefully |
| Crisis (COVID) | 2020 Q1-Q2 | -13.1% | 0/3 (0%) | Crashes too fast for autoresearch |
| Rate Tightening | 2022-2023 | -30.2% | 38/89 (43%) | Don't flip-flop during Fed weeks |
| Recovery | 2020 Q2-Q4 | -29.0% | 0/1 (0%) | Same problem as crisis: too fast for the feedback loop |
| Euphoria | 2021 | +14.3% | 119/243 (49%) | Momentum confirmation before shorts |

[Source: chrisworsey55-atlas-gic.md]

**Convergent evolution (the author's claim):** The README says all five cohorts independently discovered the same meta-rules: cap conviction, use VIX (an index of expected stock-market volatility) as a regime filter, enforce hard position limits, never override risk management. It says nobody programmed caution and every cohort learned it from losing money when overconfident. [Source: chrisworsey55-atlas-gic.md]

**Compiler analysis.** The README's own table does not fit this claim. The Crisis and Recovery cohorts kept none of their prompt changes, so their prompts ended as they began. At most three cohorts could have learned these rules through prompt changes.

### Soros Reflexivity Engine

Five feedback loops are modeled inside the simulation framework: price→fundamentals, P&L→behavior, narrative→flows, market→policy, and reflexive reversal detection. The first detection was also in simulation: a bullish consensus on gold appeared in 4 of 5 simulation rounds and was flagged as a crowded trade with 32% reversal probability. The README does not report what the real gold market did. [Source: chrisworsey55-atlas-gic.md]

### Cost

~$50-80 for full 18-month backtest, ~$30 for all five PRISM cohorts. Tech stack: Claude Sonnet, FMP/Finnhub/Polygon/FRED data feeds, Azure VM. [Source: chrisworsey55-atlas-gic.md]

## When the Search Itself Is the Risk

An agent swarm tests far more ideas than a person does, and that makes one error worse: the best of many results is partly luck. A betting study measured it without any agents. It ranked 128 simple rules on half a season, and the ten best went from +26.64% to −5.55% on the other half. First-half and second-half profit were uncorrelated (−0.06). [Source: PinacleTerminal-2130254912248263129.md]

The practices that worked in the hackathon have direct equivalents on real data:

| Hackathon practice | Equivalent on market data | Source |
|---|---|---|
| Validate on fresh seeds | Freeze the rules, then use only data created afterwards | WildTraderB-2130217005102006629.md |
| Rank by a stable score | Rank by closing line value, which carried over between halves (correlation 0.85) while profit did not. Part of that stability comes from lasting margin differences between leagues and odds bands, and none of the 128 rules beat the fair close on average | PinacleTerminal-2130254912248263129.md |
| Log dead ends | Publish every strategy tried, with its result or the stage where it stopped. One author lists 34: 28 counted as tested and failed, 6 that never reached a test. Some rows give no individual result | WildTraderB-2130564493252215112.md; image 2130564493252215112_3.jpg |

**Compiler analysis.** Fresh seeds are free in a simulator. Fresh market data arrives one day at a time, so on real markets the number of ideas should be limited by how much new data is available to test them, not by compute.

**Two live attempts with coding agents.** @danielsapkota gave Codex a database and one target: match the accuracy of the order book without looking at the book. It found most categories well priced and post-count markets less so. The maker bot built from that earned a few thousand dollars, by the author's account. See [Counting Markets: Posts and Spoken Words](counting-markets-posts-and-words.md). [Source: danielsapkota-2132886581056835614.md] @fahadacheemaa built a Kalshi bot with Claude Code in about a week, and it lost a little on paper and in real money. The author's conclusion is that a bot runs an edge faster but does not create one. See [Crypto Strike Markets](crypto-strike-markets.md). [Source: fahadacheemaa-2133481131869646989.md]

A public project collects failed short-cycle bots in this spirit (`polymarket-bot-research`), and another gives agents 45 tools for reading Polymarket and placing orders (`polymarket-mcp-server`). Neither was reviewed here. [Source: Mikocrypto11-2129091265736458549.md]

## Sources

- [raw/karpathy-2030371219518931079.md](../raw/karpathy-2030371219518931079.md) -- Autoresearch framework definition, single-GPU repo (~630 lines), autonomous loop concept
- [raw/real_dr_pump-2042880400737931401.md](../raw/real_dr_pump-2042880400737931401.md) -- Paradigm hackathon overview, challenge structure, commentary on parallel agent learning and Mimir
- [raw/ryanli-2042694073639932219.md](../raw/ryanli-2042694073639932219.md) -- 1st place winning strategy details, parallel Claude Code agent methodology, five-phase evolution, multi-seed robustness, dead-end confirmation
- [raw/zhimao_liu-2042704972022976527.md](../raw/zhimao_liu-2042704972022976527.md) -- Mimir K8s orchestration system, 2,400+ agent loops, 5% hit rate, eval design principles, infrastructure constraints (the saved copy lacks the list of four layers)
- [raw/Chris_Worsey-2031821234795659717.md](../raw/Chris_Worsey-2031821234795659717.md) -- ATLAS overview tweet: 25 agents, Darwinian prompt evolution, +22% in 173 days, AVGO +128%
- [raw/chrisworsey55-atlas-gic.md](../raw/chrisworsey55-atlas-gic.md) -- ATLAS GitHub README: 4-layer architecture, PRISM regime training, agent spawning, Soros reflexivity engine, MiroFish swarm integration, 18-month backtest results
- [raw/PinacleTerminal-2130254912248263129.md](../raw/PinacleTerminal-2130254912248263129.md) -- 128 rules ranked on one half-season and checked on the next
- [raw/WildTraderB-2130217005102006629.md](../raw/WildTraderB-2130217005102006629.md) -- Frozen rules and forward testing
- [raw/WildTraderB-2130564493252215112.md](../raw/WildTraderB-2130564493252215112.md) -- The full list of 34 strategy projects, none of which passed: 28 tested and failed, 6 never tested
- [raw/Mikocrypto11-2129091265736458549.md](../raw/Mikocrypto11-2129091265736458549.md) -- Two open-source projects for agents and bot research
- [raw/danielsapkota-2132886581056835614.md](../raw/danielsapkota-2132886581056835614.md) -- A maker strategy built by Codex against an accuracy target. The post promotes the author's trading platform
- [raw/fahadacheemaa-2133481131869646989.md](../raw/fahadacheemaa-2133481131869646989.md) -- A Kalshi bot built with Claude Code that lost money

## Related

- [Polymarket Trading Strategies](polymarket-trading-strategies.md) -- Market making on live prediction markets vs. the simulated environment used in the Paradigm hackathon
- [Maker Edge Map from the Public Tape](maker-edge-map-from-the-public-tape.md) -- A deterministic evaluator built from public trades, scored at settlement [Source: generated exploration 2026-12-04]
- [Testing a Strategy Without Fooling Yourself](testing-a-strategy-without-fooling-yourself.md) -- The testing errors an automated search multiplies, with their measured size
- [Counting Markets: Posts and Spoken Words](counting-markets-posts-and-words.md) -- A live maker bot built by a coding agent

## Open Questions

- How does the autoresearch approach transfer from simulated environments with deterministic evaluation to live markets with stochastic fills and adversarial participants?
- What is the optimal ratio of incremental-improvement agents to from-scratch agents in a swarm?
- Can the Mimir orchestration system scale beyond 1,000 parallel agents as claimed, and what are the practical bottlenecks (API rate limits, cluster cost, coordination overhead)?
- How do you build a deterministic evaluator for live market strategies where the environment is non-stationary?
- After the hackathon, someone reportedly "cracked" the challenge directly -- what exploit was found and what does it imply about eval design?
- How many strategy variants can be tested against one month of real market data before the best result is mostly luck?
