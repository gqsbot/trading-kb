---
title: "Autoresearch & AI Agent Optimization for Trading"
type: wiki
tags: [autoresearch, ai-agents, market-making, parallel-search, karpathy, paradigm, mimir, orchestration]
sources: [raw/karpathy-2030371219518931079.md, raw/real_dr_pump-2042880400737931401.md, raw/ryanli-2042694073639932219.md, raw/zhimao_liu-2042704972022976527.md]
last_compiled: 2026-04-12
---

# Autoresearch & AI Agent Optimization for Trading

Autoresearch is a framework pioneered by Andrej Karpathy in which AI agents autonomously iterate on code and hyperparameters in a loop, evaluated against a deterministic scorer, accumulating improvements via git commits. The Paradigm hackathon (April 9, 2026) applied this paradigm to a prediction market-making challenge, demonstrating that parallel agent swarms can discover competitive trading strategies without the operator possessing domain expertise.

## Karpathy's Autoresearch Framework

Karpathy released the autoresearch project as a self-contained, single-GPU repo of approximately 630 lines of code. The workflow splits responsibility cleanly:

- **The human** iterates on the prompt (a `.md` file).
- **The AI agent** iterates on the training code (a `.py` file).

Each dot in Karpathy's visualization represents a complete LLM training run lasting exactly 5 minutes. The agent works in an autonomous loop on a git feature branch, accumulating commits to the training script whenever it finds settings that yield lower validation loss. The framework is designed to compare research progress across different prompts and different agent models.

The core thesis: "Give an agent a problem, a deterministic evaluator, and enough compute, and it finds solutions a domain expert would take much longer to reach."

## The Paradigm Hackathon Challenge

Paradigm organized an autoresearch hackathon on April 9, 2026, to validate Karpathy's thesis. The challenge was to develop a market-making algorithm for a simulated binary prediction market with:

- **Informed traders** (arbitrageurs) who sweep mispriced quotes before retail arrives
- **Uninformed traders** (retail) who send random market orders -- the profit source
- **A static competitor** with a hidden ladder that refills consumed levels
- **A FIFO limit order book** where participants can only place passive limit orders
- **200 simulations per evaluation**, each with random price paths and regimes

Edge was scored as: `qty * (true_prob - price)` for buys and `qty * (price - true_prob)` for sells, ranked by mean edge across all 200 sims. The underlying value was unknown and jumped each step, framed as a prediction market.

## Ryan Li's Winning Strategy: Parallel Agent Swarms

Ryan Li (@ryanli), co-founder of SurfAI, won 1st place with a final score of $42.32 mean edge (median of 3 runs, fresh random seeds). His leaderboard score during the hackathon was $52.03 (200 sims, fixed seed). He stated: "I won a hackathon by Paradigm, but I have no idea what the winning strategy was. I barely even read the problem set. Every step of the solution was made by AI."

### Scale of Exploration

- **1,039** unique strategy variants generated
- **2,000+** evaluation runs
- **47** automated sweep/search scripts
- Final strategy: `strategy_3610.py`, approximately 900 lines of Python
- At peak, **8-20 parallel Claude Code agents** running simultaneously

### The Agent Loop

1. Spawn 8-20 parallel agents, each with a specific hypothesis or search space
2. Each agent independently reads the current best strategy, creates variants, runs evaluations, reports results
3. Collect results, identify improvements, update the best strategy
4. Repeat with new hypotheses informed by what worked and what didn't

Agents were also used for **automated parameter sweeps**: 47 scripts that systematically searched parameter spaces, each creating temp copies with modified parameters, evaluating on multiple seeds, and ranking by average edge. Learnings were periodically saved to markdown docs so new agents could avoid re-exploring dead ends.

### Five Paradigm Shifts in Strategy Evolution

| Phase | Score Range | Key Insight |
|-------|------------|-------------|
| 1: Basics | -$15.83 to +$8.95 | Quote inside the competitor; skip toxic cs=1 regimes |
| 2: Extreme Price Exploit | +$8.95 to +$14.61 | Retail quantities are asymmetric at extreme prices (5% floor) |
| 3: None-Handling | +$14.61 to +$25.39 | When competitor book is empty, keep quoting at tick 1/99 (+$10 edge from this single change) |
| 4: From-Scratch Rewrite | +$25 to +$44 | Arb-risk-weighted sizing formula discovered by a fresh agent ignoring all prior code |
| 5: Marginal Gains | +$44 to +$52 | Stack small improvements validated across multiple seeds |

### Escaping Local Optima

The single biggest breakthrough came from telling an agent to **ignore all existing code and start fresh**. At +$25 with incremental improvements stalling, a from-scratch agent -- with only the challenge rules and a target to beat -- independently discovered the arb-risk decomposition (`size = base_size * retail_mult * (1 - arb_risk * damping)`) that jumped edge from +$25 to +$44 in one shot. This was larger than all previous incremental improvements combined.

### Multi-Seed Robustness as Anti-Overfitting

Early optimization on a single seed (seed=0) yielded +$44 locally but performance varied wildly across seeds (+$34 to +$70). Li shifted to always evaluating on 4 seeds minimum, often 8-16. For the final strategy, he validated across 16 seed-starts (3,200 total simulations). The 16-seed average was +$52.08. On the final evaluation with fresh seeds, everyone's scores dropped, but Li's dropped less -- from $52.03 to $42.32 -- because he had optimized for multi-seed consistency rather than chasing a single lucky seed.

### Multi-Model Cross-Pollination

When Claude Code agents got stuck, Li ran OpenAI Codex agents in parallel on the same challenge. Codex agents produced strategies with different architectural ideas, which were fed back into Claude Code agents to cross-pollinate. Techniques like per-side arb-probability sizing and high-probability throttling originated from this multi-model approach.

### Exhaustively Confirmed Dead Ends

Across 1,000+ experiments, several ideas were conclusively ruled out:

- Multi-level quoting: -$3.46
- Bayesian/Kalman mid estimation: -$3
- Retail quantity capping: -$9.62 (retail arrives in bursts; capping loses 2x what it saves in arb)
- cs=1 extreme pricing: -$0.05
- Aggressive cs=4 sizing: -$1.64
- Spread widening on arb side: -$0.34

## Zhimao Liu's Mimir: K8s-Native Agent Orchestration

Zhimao Liu (@zhimao_liu), co-founder of SurfAI, placed 3rd in Prediction Market and 1st in Kernel Optimization (on-site) using **Mimir**, an experimental K8s-native agent orchestration system.

### Mimir Architecture

The hackathon ran 8 AM to 4 PM. The first approximately 3 hours went to building the eval pipeline: shared PVC storage, model API key pools, writer-to-evaluator DAG, container image pulls, and rate-limit contention. Once stable, Mimir dispatches were fast: 5-10 minutes per generation of approximately 60 parallel eval tasks.

Across both challenges, Mimir ran **2,400+ agent loops total** -- 40+ generations across both challenges (20+ each), each dispatching approximately 60 parallel eval tasks.

### Four-Layer Agent Infrastructure Pattern

Liu described four infrastructure layers (inspired by @gakonst's agent architecture):

1. Agent runners and frameworks
2. K8s cluster orchestration
3. Centralized auth and API key pool management (via SurfAI's "hermod" gateway across approximately 93 API endpoints)
4. Eval pipeline (deterministic, CLI-based, composable)

Current constraints: 100 parallel agents, limited by K8s cluster resources and model API token pool. Scalable to 1,000+ with more nodes and deeper key pools.

### Hit Rate and Eval Design

- **Hit rate: approximately 5%**. 95% of variants were useless. But 5% of 344 = 17 genuine improvements, including 3 compounding breakthroughs.
- Eval properties that made this tractable: deterministic (same seeds = same score, zero variance), CLI-based (one command, no GUI), fast (200 sims in approximately 90 seconds), composable (JSON output, scriptable ranking, automated winner selection).

Liu's key insight: "Building a deterministic evaluator is harder engineering than the agent itself. Once eval works, scaling agents is infrastructure."

## Synthesis: What Makes Autoresearch Work for Trading

Several conditions emerged as necessary for autoresearch to succeed in trading-adjacent optimization:

1. **Deterministic evaluation** -- same inputs yield same outputs, zero variance
2. **Fast iteration** -- 200 sims in approximately 90 seconds enables thousands of experiments
3. **CLI-composable scoring** -- JSON output enables automated ranking and winner selection
4. **Parallel agent exploration** -- 8-20 (Li) or 60 (Liu) simultaneous agents exploring different hypotheses
5. **Periodic fresh starts** -- resetting to escape local optima produced the largest single gain
6. **Multi-seed validation** -- optimizing for robustness across seeds rather than peak performance on one
7. **Learning accumulation** -- saving dead ends and breakthroughs in markdown so agents avoid redundant exploration

The gap between "expert with one attempt" and "agent swarm with 2,400 attempts" is narrowing, especially when the eval is deterministic and fast. As Liu noted: "Auto-research isn't about replacing researchers. It's about infrastructure that lets agents explore 2,400 hypotheses in the time it takes to manually test one."

## Sources

- [raw/karpathy-2030371219518931079.md](../raw/karpathy-2030371219518931079.md) -- Autoresearch framework definition, single-GPU repo (~630 lines), autonomous loop concept
- [raw/real_dr_pump-2042880400737931401.md](../raw/real_dr_pump-2042880400737931401.md) -- Paradigm hackathon overview, challenge structure, commentary on parallel agent learning and Mimir
- [raw/ryanli-2042694073639932219.md](../raw/ryanli-2042694073639932219.md) -- 1st place winning strategy details, parallel Claude Code agent methodology, five-phase evolution, multi-seed robustness, dead-end confirmation
- [raw/zhimao_liu-2042704972022976527.md](../raw/zhimao_liu-2042704972022976527.md) -- Mimir K8s orchestration system, 2,400+ agent loops, 5% hit rate, eval design principles, four-layer infrastructure pattern

## Related

- [Polymarket Trading Strategies](polymarket-trading-strategies.md) -- Market making on live prediction markets vs. the simulated environment used in the Paradigm hackathon

## Open Questions

- How does the autoresearch approach transfer from simulated environments with deterministic evaluation to live markets with stochastic fills and adversarial participants?
- What is the optimal ratio of incremental-improvement agents to from-scratch agents in a swarm?
- Can the Mimir orchestration system scale beyond 1,000 parallel agents as claimed, and what are the practical bottlenecks (API rate limits, cluster cost, coordination overhead)?
- How do you build a deterministic evaluator for live market strategies where the environment is non-stationary?
- After the hackathon, someone reportedly "cracked" the challenge directly -- what exploit was found and what does it imply about eval design?
