---
title: "GPT-5.4 Pro Mega-Prompt: Auto-Agentic Polymarket Trading System Design"
source: kb-query
date: 2026-04-13
type: report
query: "Design prompt for GPT-5.4 Pro to brainstorm an auto-agentic trading system"
wiki_sources: [wiki/autoresearch-and-ai-agents.md, wiki/arbitrage-detection-mathematical-foundations.md, wiki/latency-arbitrage-bots.md, wiki/polymarket-trading-strategies.md, wiki/competitive-landscape-market-evolution.md, wiki/data-infrastructure-production-systems.md, wiki/simulation-and-probability-modeling.md, wiki/financial-mathematics-for-trading.md, wiki/weather-trading-bots.md]
---

# GPT-5.4 Pro Mega-Prompt

Copy everything below the line into GPT-5.4 Pro.

---

## SYSTEM CONTEXT

You are acting as a principal systems architect and quantitative trading researcher. Your task is to produce a comprehensive design document for an **auto-agentic Polymarket trading system** — a system that trades prediction markets autonomously, evaluates its own performance, and continuously improves its strategies through automated research loops.

The current date is April 2026. Polymarket weekly volume exceeds $2B. The competitive landscape has shifted from solo developers to institutional players (Jump Trading, DRW, SIG). Arbitrage windows have compressed from 12s (2024) to 2.7s (Q1 2026). The opportunity is migrating from pure latency arbitrage toward information-edge strategies, multi-category diversification, and structural bias exploitation.

You have access to a curated knowledge base (provided below) containing 9 in-depth wiki articles synthesized from 19 primary sources. **Read the entire knowledge base carefully before beginning your analysis.** When your internal knowledge conflicts with the KB, trust the KB — it contains verified, on-chain, and session-tested data from April 2026.

When the KB is insufficient to answer a question deeply, **conduct additional web research** using your search capabilities. Specifically research:
- Latest Polymarket API documentation and fee structure changes (2026)
- Current state of open-source agentic trading frameworks (OpenClaw, ATLAS, AgentKit, etc.)
- Claude Code / Codex / Cursor agent harness architectures
- Darwinian prompt evolution and autoresearch implementations beyond ATLAS
- Real-time data feed providers and their latency characteristics
- Prediction market regulation updates (US, EU, crypto jurisdictions)

---

## YOUR DELIVERABLE

Produce a **comprehensive design document** organized into the sections listed below. For each section, provide:
- Specific, actionable recommendations (not generic advice)
- Concrete numbers, thresholds, and parameters where applicable
- Trade-off analysis with clear reasoning for your recommendations
- References to the KB articles when building on existing research
- Additional research findings clearly labeled as [RESEARCH] when going beyond the KB

The document should be detailed enough that a senior engineer could begin implementation within a week.

---

## SECTION 1: SYSTEM ARCHITECTURE OVERVIEW

Design the end-to-end architecture for an auto-agentic Polymarket trading system. Include:

1.1 **High-level system diagram** — All major components, data flows, and feedback loops. Use ASCII art or Mermaid syntax.

1.2 **Core subsystems** — Define each subsystem's responsibility, inputs, outputs, and interfaces:
- Data ingestion layer (real-time feeds, historical data, news/social)
- Strategy engine (multi-strategy, multi-category)
- Execution engine (order management, position management, risk controls)
- Evaluation engine (the "loss function" for the autoresearch loop)
- Autoresearch loop (strategy evolution, prompt optimization, agent spawning)
- Monitoring & observability (dashboards, alerts, logs)

1.3 **Deployment topology** — Where does each component run? What are the latency requirements? Cost model for infrastructure.

---

## SECTION 2: EVAL SYSTEM DESIGN (CRITICAL — DESIGN THIS FIRST)

The eval system is the foundation. Without a good eval, the autoresearch loop optimizes for the wrong thing. Design the evaluation framework:

2.1 **What to measure** — Define the complete metric hierarchy:
- Primary objective function (what the system optimizes for — Sharpe ratio? Sortino? Risk-adjusted PnL? Kelly growth rate?)
- Secondary metrics (win rate, max drawdown, trade frequency, capital efficiency, latency-to-execution)
- Health metrics (API error rate, execution slippage, position concentration, correlation to market beta)
- Anti-gaming metrics (metrics that detect when the system is overfitting or gaming its own eval)

2.2 **How to measure** — The eval pipeline:
- Paper trading vs. live evaluation
- Backtesting framework design (how to replay historical Polymarket CLOB data)
- Walk-forward validation (rolling windows, regime-aware splits)
- Statistical significance testing (how many trades before a strategy change is "real"?)
- A/B testing framework for strategy variants

2.3 **The eval loop** — How eval connects to autoresearch:
- How often does eval run? (per-trade? daily? weekly?)
- What triggers a strategy modification? (rolling Sharpe drops below X for N days?)
- How do you prevent eval from being gamed by the autoresearch agents?
- Reference: ATLAS uses rolling Sharpe with 5-day modification cycles and git commit/revert. Is this optimal?

2.4 **Benchmarks** — What does the system compete against?
- Passive hold (buy and hold a diversified portfolio of prediction market positions)
- Simple latency arbitrage (the floor — if the system can't beat a dumb arb bot, it's broken)
- Best known public results (0x8dxd: +7,942x in 4 months, but on a shrinking edge)
- Risk-free rate equivalent (USDC yield on DeFi)

---

## SECTION 3: STRATEGY UNIVERSE

Based on the KB, at least 6 strategy types are viable on Polymarket. For each, design the implementation approach:

3.1 **Latency arbitrage** (KB: latency-arbitrage-bots.md) — 85-98% win rate but window compressing from 12s→2.7s. How long does this remain viable? What infrastructure is needed? What's the minimum capital to be competitive?

3.2 **Oracle arbitrage** (KB: latency-arbitrage-bots.md) — 78-85% win rate. Chainlink feed discrepancies. How to monitor and exploit?

3.3 **Favorite-longshot bias exploitation** (KB: polymarket-trading-strategies.md, RN1 case study) — RN1 earned $5.1M by systematically buying underpriced favorites in European football. 91.4% maker, 7.3% ROI. This bias is structural (Polymarket's independent 2-way pricing). How to replicate and extend to other categories?

3.4 **Multi-condition arbitrage** (KB: arbitrage-detection-mathematical-foundations.md) — $39.7M extracted via Frank-Wolfe algorithm on marginal polytopes. 87% success on single-condition, 45% on combinatorial. What's the current opportunity set?

3.5 **News-driven trading** (KB: latency-arbitrage-bots.md) — 60-75% win rate. Claude ingests news and assesses probability impact. Which categories have the most exploitable news-to-price lag?

3.6 **Market making** (KB: polymarket-trading-strategies.md) — 2-5%/month consistent returns. Spread capture without directional risk. What's the minimum capital for meaningful returns?

3.7 **Weather/domain-specific** (KB: weather-trading-bots.md) — NOAA data creates systematic mispricings. Which other domains have similar public-data edges?

3.8 **Copy-trading with smart automation** (KB: polymarket-trading-strategies.md) — Follow proven human traders with automated entry/exit logic. How to identify which traders to follow?

**For each strategy, specify:** data requirements, win rate range, capital requirements, infrastructure needs, competitive moat (or lack thereof), and how it integrates with the autoresearch loop.

---

## SECTION 4: DATA COLLECTION & TELEMETRY

Design the complete data collection architecture. What data to collect, from where, how to store it, and how it feeds back into system improvement.

4.1 **Real-time market data**
- Polymarket CLOB API (WebSocket: order book, trades, settlements)
- Centralized exchange feeds (Binance, Coinbase — BTC/ETH for latency arb)
- Oracle feeds (Chainlink on-chain price data)
- What sampling rate? What storage format? How much historical data to retain?

4.2 **News & social data**
- X/Twitter firehose (or filtered via ScrapeCreators/xAI Grok APIs)
- News wire services (Reuters, Bloomberg terminals, or alternatives)
- Reddit, Polymarket community, Discord alpha channels
- Government data feeds (FRED, BLS, NOAA, Fed statements)
- Sports data APIs (ESPN, PandaScore for esports, Box Office Mojo)

4.3 **On-chain data**
- Polygon transaction data (86M+ transactions for Polymarket analysis)
- Whale wallet tracking (identify smart money flows)
- Maker vs. taker classification per address
- Contract creation/settlement events

4.4 **System telemetry (internal)**
- Every trade: timestamp, strategy, entry/exit price, size, slippage, latency, outcome
- Agent performance: per-agent Sharpe, win rate, prompt version, weight
- Autoresearch loop: modifications attempted, kept/reverted, before/after metrics
- API health: error rates, latency percentiles, rate limit proximity
- Risk metrics: position concentration, drawdown trajectory, correlation matrix

4.5 **Eval & training data**
- Backtesting replay data (historical order books, not just OHLCV)
- Ground truth outcomes (settlement results for all traded contracts)
- Market microstructure data (bid-ask spreads, depth, trade-through rates)
- Agent reasoning traces (what did the LLM "think" before each trade decision?)

4.6 **Storage architecture** — What database/data lake? Time-series DB (TimescaleDB, InfluxDB) for market data? Object storage for reasoning traces? How much storage per month? Cost model.

---

## SECTION 5: AGENTIC ENGINEERING INFRASTRUCTURE

Design the agent orchestration layer — the "harness" that runs, evaluates, and evolves the trading agents.

5.1 **Build vs. buy analysis** — Evaluate existing options:

| Framework | Pros | Cons | Fit for our use case |
|---|---|---|---|
| **ATLAS** (KB: autoresearch-and-ai-agents.md) | Proven on live markets (+22%), Darwinian evolution, regime training, agent spawning | Trained prompts are proprietary, $20/mo VM, Claude-only | High — closest to our goal |
| **OpenClaw** | Open-source, community-supported | Got liquidated in head-to-head vs Claude bot | Low — risk management insufficient |
| **Karpathy's autoresearch** | Clean, minimal, proven concept | Designed for ML research, not live trading | Medium — good starting point for the loop, needs trading-specific extensions |
| **Mimir** (KB: autoresearch-and-ai-agents.md) | K8s-native, 2,400+ loops, multi-model | Hackathon project, may not be production-ready | Medium — great orchestration patterns |
| **Custom build** | Full control, optimized for our needs | Most engineering effort | ? — depends on how much of ATLAS we can reuse |

**[RESEARCH NEEDED]:** What other open-source agentic trading frameworks have emerged in 2026? Evaluate AgentKit, CrewAI, AutoGen, LangGraph, and any Polymarket-specific frameworks.

5.2 **Agent architecture** — Based on ATLAS's 4-layer model (Macro → Sector → Superinvestor → Decision), design our agent hierarchy. How many agents? What roles? How do they communicate?

5.3 **Autoresearch loop implementation** — The core evolution engine:
- How to identify the worst-performing agent (rolling Sharpe, like ATLAS?)
- How to generate prompt modifications (random perturbation? directed? LLM-generated?)
- How to evaluate modifications (5-day live test like ATLAS, or faster paper-trade eval?)
- Git-based version control for agent prompts (commit on improve, revert on regress)
- Agent spawning: when the system detects recurring blind spots, auto-create specialists
- Agent extinction: when to kill underperforming agents

5.4 **Multi-model strategy** — Should we use multiple LLM providers?
- Claude for risk management (proven better in head-to-head)
- GPT for certain reasoning tasks?
- Open-source models (Llama, Qwen) for cost-sensitive high-frequency decisions?
- Ensemble: run the same query through multiple models, weight by historical accuracy

5.5 **Regime detection and adaptation** — Based on ATLAS's PRISM and JANUS:
- How to detect market regime shifts (bull, crisis, tightening, recovery, euphoria)
- How to maintain regime-specific agent cohorts
- How to weight cohorts dynamically (JANUS meta-layer pattern)

---

## SECTION 6: SKILLS & PLUGINS FOR THE AGENT SYSTEM

Design the tool/skill ecosystem that agents use to interact with the world:

6.1 **Market interaction skills**
- Place/cancel/modify orders on Polymarket CLOB
- Query order book state and recent trades
- Calculate position sizes (Kelly criterion, fractional Kelly)
- Execute multi-leg trades atomically (or handle leg risk)

6.2 **Data retrieval skills**
- Fetch real-time prices from Binance/Coinbase WebSocket
- Query Chainlink oracle feeds
- Fetch and parse news headlines (RSS, Twitter, news APIs)
- Query NOAA weather data, ESPN sports data, economic indicators
- Search Polymarket for new/relevant markets

6.3 **Analysis skills**
- Run Monte Carlo simulations (KB: simulation-and-probability-modeling.md)
- Compute arbitrage opportunities (Frank-Wolfe, marginal polytopes)
- Detect favorite-longshot bias across categories
- LLM-based dependency detection between markets (DeepSeek-R1 pattern from KB)
- Sentiment analysis on news/social feeds

6.4 **Risk management skills**
- Position sizing with Kelly criterion
- Portfolio-level drawdown monitoring and kill switches
- Correlation analysis (avoid concentrated exposure)
- VaR computation (KB: financial-mathematics-for-trading.md)

6.5 **Autoresearch skills**
- Generate prompt modifications for underperforming agents
- Run backtests on proposed strategy changes
- Compare before/after metrics with statistical significance
- Git commit/revert for prompt version control

6.6 **Monitoring & alerting skills**
- Telegram/Discord notifications on key events
- Dashboard generation (equity curve, win rate, agent weights)
- Health check alerts (API down, unusual slippage, drawdown breach)

---

## SECTION 7: LAUNCH PLAN & PHASED ROLLOUT

Design the launch sequence. Each phase should have clear entry/exit criteria.

7.1 **Phase 0: Infrastructure** (Week 1-2)
- Set up data collection pipeline
- Deploy paper trading environment
- Establish eval framework with benchmarks

7.2 **Phase 1: Single-strategy proof** (Week 3-6)
- Pick ONE strategy (recommend: favorite-longshot bias — structural, less competitive than latency arb)
- Paper trade for 2+ weeks, 200+ trades
- Validate: win rate > 60%, Sharpe > 1.5, max drawdown < 20%

7.3 **Phase 2: Live with training wheels** (Week 7-10)
- Deploy with $500-1,000
- $1-5 per trade maximum
- All risk controls active (8% max position, -20% daily kill, -40% total kill)
- Manual oversight daily

7.4 **Phase 3: Multi-strategy + autoresearch** (Week 11-16)
- Add 2-3 additional strategies
- Enable the autoresearch loop (Darwinian agent evolution)
- Scale capital if Phase 2 metrics hold

7.5 **Phase 4: Full autonomy** (Week 17+)
- Agent spawning enabled
- Regime-specific cohort training
- Reduced manual oversight (weekly review)
- Capital scaling based on Kelly-optimal allocation

**What are the go/no-go criteria for each phase transition?** Be specific about the metrics.

---

## SECTION 8: ADDITIONAL CRITICAL TOPICS

Address these topics that are often overlooked:

8.1 **Legal & regulatory** — Polymarket is not available to US residents. What jurisdictions are viable? What entity structure is appropriate? Tax implications of high-frequency automated trading on prediction markets?

8.2 **Capital management** — Starting capital, scaling plan, compounding strategy, profit extraction schedule, reserve requirements.

8.3 **Security & operational risk** — This system holds real capital on-chain and executes autonomously. A security breach means immediate, irreversible fund loss. Design the full security architecture:

- **Private key management** — The Polygon wallet private key signs every trade. Where is it stored? Hardware Security Module (HSM)? Cloud KMS (AWS KMS, Azure Key Vault)? Local environment variable? What are the trade-offs between security and execution latency? Should signing happen on a dedicated airgapped machine?
- **API key & secret rotation** — Polymarket CLOB API keys, exchange API keys, LLM provider keys. Rotation schedule? Automated rotation? What happens if a key is compromised mid-trading-session?
- **Wallet architecture** — Single hot wallet vs. hot/cold split? Should the trading wallet only hold working capital (e.g., 2-week runway) with the rest in a cold wallet? Automated sweep to cold storage above a threshold?
- **Agent sandboxing** — LLM agents generate and potentially execute code (autoresearch loop modifies prompts, generates strategies). How to prevent a prompt injection or hallucinated trade from draining the wallet? Should agents operate through a restricted API proxy that enforces position limits, whitelisted contract addresses, and maximum transaction sizes at the infrastructure level (not just in the agent's prompt)?
- **Supply chain attacks** — The system depends on external APIs (Polymarket, Binance, Chainlink, LLM providers). What if one returns malicious data? How to validate oracle data before acting on it? Cross-reference multiple data sources before executing?
- **Network security** — DDoS resilience, rate limiting, IP allowlisting for admin interfaces. VPN/WireGuard for management access. Fail-secure: if the network goes down, does the system hold positions or liquidate?
- **Monitoring & incident response** — Real-time alerts for: unauthorized transactions, unexpected position sizes, API key usage from unknown IPs, wallet balance dropping below threshold, unusual gas prices (potential sandwich attack). What's the incident playbook? Who gets paged? What's the automated circuit breaker?
- **Disaster recovery** — What if the primary VM goes down? Hot standby? How quickly can trading resume? What state needs to be recoverable (open positions, pending orders, agent weights)?
- **Audit trail** — Immutable log of every trade decision, every agent prompt modification, every risk override. Stored separately from the system that generates them (so a compromised system can't erase its tracks).
- **Operational security (OpSec)** — Don't broadcast your wallet address, your strategies, or your infrastructure publicly. The KB documents how RN1 was fully reverse-engineered from on-chain data. Assume competitors will analyze your trading patterns.

8.4 **Edge decay and competitive dynamics** — The KB shows clear edge compression (12s→2.7s for latency arb, institutional entry by Jump/DRW/SIG). How fast will each strategy's edge decay? What's the expected lifespan of each strategy? How to detect when an edge has died?

8.5 **Soros reflexivity** — ATLAS models 5 reflexive feedback loops (price→fundamentals, P&L→behavior, narrative→flows, market→policy, reflexive reversal detection). How important is this for Polymarket? Which loops matter most?

8.6 **Simulation & synthetic training** — ATLAS integrates MiroFish swarm simulation to train agents on simulated futures. Is this worth building? How to validate that simulated environments transfer to real markets?

8.7 **Cost model** — Total monthly cost breakdown: LLM API calls (per model), data feeds, infrastructure, transaction fees (Polymarket maker/taker fees + gas), monitoring tools. What's the minimum monthly PnL to be net positive after all costs?

8.8 **Failure modes & kill conditions** — What are the top 10 ways this system can catastrophically fail? For each, what's the detection mechanism and the automatic response?

8.9 **Human-in-the-loop design** — Where should a human remain in the loop vs. full autonomy? What decisions should never be automated?

8.10 **Knowledge base integration** — How should the trading system maintain its own KB (Karpathy-style) for continuous learning? Should trade outcomes, market observations, and strategy insights be compiled into a wiki that agents can query?

---

## KNOWLEDGE BASE (READ THIS FIRST)

The following is the complete content of a curated knowledge base on agentic trading, synthesized from 19 primary sources (X/Twitter threads, academic papers, GitHub repos, practitioner guides). Each article has been verified against on-chain data and API testing as of April 2026.

<knowledge_base>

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

## ATLAS: Autoresearch Applied to Live Financial Markets

Chris Worsey (@Chris_Worsey) of General Intelligence Capital built ATLAS, a direct application of Karpathy's autoresearch loop to real financial markets. The system runs 25+ AI agents (Claude Sonnet) that debate macro, rates, commodities, sectors, and single stocks daily. The agent prompts are the weights. Sharpe ratio is the loss function. No GPU needed — runs on a $20/month Azure VM.

### 4-Layer Architecture

- **Layer 1 — Macro (10 agents):** Central bank, geopolitical, China, dollar, yield curve, commodities, volatility, emerging markets, news sentiment, institutional flow. Sets the regime (risk-on vs risk-off).
- **Layer 2 — Sector Desks (7 agents):** Semiconductor, energy, biotech, consumer, industrials, financials, plus a relationship mapper (supply chains, ownership, analyst coverage).
- **Layer 3 — Superinvestors (4 agents):** Druckenmiller (macro/momentum), Aschenbrenner (AI/compute capex), Baker (deep tech/biotech IP moats), Ackman (quality compounder, pricing power + FCF).
- **Layer 4 — Decision (4 agents):** CRO (adversarial risk officer), Alpha Discovery (finds names nobody else mentioned), Autonomous Execution (converts signals to sized trades), CIO (synthesizes all layers with Darwinian weights, makes final call).

### Darwinian Prompt Evolution

Same loop as Karpathy's autoresearch, different domain:
1. System identifies worst agent by rolling Sharpe ratio
2. Generates one targeted prompt modification
3. Runs for 5 trading days
4. Checks if agent's Sharpe improved
5. Keep (git commit) or revert (git reset)

**Darwinian weights:** Each agent has a weight between 0.3 (minimum) and 2.5 (maximum). Top quartile agents get weight × 1.05 daily. Bottom quartile get × 0.95. The CIO proportionally weights input by these scores.

### Results

**18-month backtest** (Sep 2024 — Mar 2026, 378 trading days):
- 54 prompt modifications attempted, 16 survived (30%), 37 reverted (70%)
- Deployment phase return: **+22% in 173 days**
- Best pick: AVGO at $152, held for +128%
- The system independently discovered its own CIO (portfolio manager) was its weakest component

### Agent Spawning

The system detects recurring knowledge gaps. When the same blind spot appears 3+ times in 5 days, it autonomously creates a new specialist agent. In a 6-month spawning test: 9 agents spawned, 3 went extinct, 6 survived Darwinian selection. Zero human involvement.

### Regime-Specific Training (PRISM)

Separate agent cohorts trained on distinct market regimes:

| Cohort | Period | Return | Mods Kept | Key Learning |
|---|---|---|---|---|
| Bull/Low Vol | 2016-2018 | +7.7% | 180/509 (35%) | Exit vol longs when events resolve peacefully |
| Crisis (COVID) | 2020 Q1-Q2 | -13.1% | 0/3 (0%) | Crashes too fast for autoresearch |
| Rate Tightening | 2022-2023 | -30.2% | 38/89 (43%) | Don't flip-flop during Fed weeks |
| Euphoria | 2021 | +14.3% | 119/243 (49%) | Momentum confirmation before shorts |

**Convergent evolution:** All five cohorts independently discovered the same meta-rules — cap conviction, use VIX as regime filter, enforce hard position limits, never override risk management. Nobody programmed caution. Every cohort learned it from losing money.

### Soros Reflexivity Engine

Five feedback loops modeled: price→fundamentals, P&L→behavior, narrative→flows, market→policy, and reflexive reversal detection. First detection: gold bullish consensus flagged as crowded trade with 32% reversal probability.

### Cost

~$50-80 for full 18-month backtest, ~$30 for all five PRISM cohorts. Tech stack: Claude Sonnet, FMP/Finnhub/Polygon/FRED data feeds, Azure VM.

## Sources

- [raw/karpathy-2030371219518931079.md](../raw/karpathy-2030371219518931079.md) -- Autoresearch framework definition, single-GPU repo (~630 lines), autonomous loop concept
- [raw/real_dr_pump-2042880400737931401.md](../raw/real_dr_pump-2042880400737931401.md) -- Paradigm hackathon overview, challenge structure, commentary on parallel agent learning and Mimir
- [raw/ryanli-2042694073639932219.md](../raw/ryanli-2042694073639932219.md) -- 1st place winning strategy details, parallel Claude Code agent methodology, five-phase evolution, multi-seed robustness, dead-end confirmation
- [raw/zhimao_liu-2042704972022976527.md](../raw/zhimao_liu-2042704972022976527.md) -- Mimir K8s orchestration system, 2,400+ agent loops, 5% hit rate, eval design principles, four-layer infrastructure pattern
- [raw/Chris_Worsey-2031821234795659717.md](../raw/Chris_Worsey-2031821234795659717.md) -- ATLAS overview tweet: 25 agents, Darwinian prompt evolution, +22% in 173 days, AVGO +128%
- [raw/chrisworsey55-atlas-gic.md](../raw/chrisworsey55-atlas-gic.md) -- ATLAS GitHub README: 4-layer architecture, PRISM regime training, agent spawning, Soros reflexivity engine, MiroFish swarm integration, 18-month backtest results

## Related

- [Polymarket Trading Strategies](polymarket-trading-strategies.md) -- Market making on live prediction markets vs. the simulated environment used in the Paradigm hackathon

## Open Questions

- How does the autoresearch approach transfer from simulated environments with deterministic evaluation to live markets with stochastic fills and adversarial participants?
- What is the optimal ratio of incremental-improvement agents to from-scratch agents in a swarm?
- Can the Mimir orchestration system scale beyond 1,000 parallel agents as claimed, and what are the practical bottlenecks (API rate limits, cluster cost, coordination overhead)?
- How do you build a deterministic evaluator for live market strategies where the environment is non-stationary?
- After the hackathon, someone reportedly "cracked" the challenge directly -- what exploit was found and what does it imply about eval design?


---


# Arbitrage Detection & Mathematical Foundations

Sophisticated traders extracted $39,688,585 in guaranteed arbitrage profits from Polymarket between April 2024 and April 2025. The top single extractor made $2,009,631.76 from 4,049 trades (average $496 per trade). These profits were not the result of luck or information advantages but of mathematical infrastructure: integer programming for dependency detection, Bregman projections for optimal trade computation, and the Frank-Wolfe algorithm for computational tractability across outcome spaces as large as 2^63.

## The Marginal Polytope Problem

Simple arbitrage detection (checking whether YES + NO = $1.00) fails on multi-condition markets with logical dependencies. When two markets share a dependency (e.g., "Trump wins Pennsylvania" and "Republicans win PA by 5+ points"), prices that individually sum to $1.00 can still be jointly exploitable because the combined outcome space has fewer valid states than the product of individual outcomes would suggest.

For any market with n conditions, there are 2^n possible price combinations but only n valid outcomes (exactly one condition resolves TRUE). The set of valid payoff vectors is Z = {phi(omega) : omega in Omega}, and the marginal polytope M = conv(Z) is their convex hull. Arbitrage-free prices must lie inside M; anything outside is exploitable.

**Scale of the problem:** The NCAA 2010 tournament market had 63 games, 5,000+ securities, and 2^63 (approximately 9.2 quintillion) possible outcomes. Brute-force enumeration is impossible.

**Integer programming solution:** Rather than enumerating outcomes, the valid set is described with linear constraints: Z = {z in {0,1}^I : A^T z >= b}. For the Duke vs. Cornell market (14 conditions, 2^14 = 16,384 combinations), three linear constraints replace all brute-force checks by encoding that both teams cannot each win 5+ games (they would meet in semifinals).

**Empirical results (April 2024 - April 2025):**
- 17,218 total conditions examined
- 7,051 conditions (41%) showed single-market arbitrage
- Median mispricing: $0.60 per dollar (markets regularly wrong by 40%)
- 1,576 dependent market pairs identified among 305 US election markets
- 13 confirmed dependent market pairs with exploitable combinatorial arbitrage

## Bregman Projection for Optimal Trade Computation

Once arbitrage is detected, the optimal exploiting trade requires projecting the current market state onto the arbitrage-free manifold. Euclidean projection fails because it treats all price movements equally, while market makers use logarithmic cost functions (LMSR) where prices represent implied probabilities.

The Bregman divergence for convex function R with gradient nabla-R is: D(mu || theta) = R(mu) + C(theta) - theta . mu. For LMSR, R(mu) is negative entropy (sum of mu_i ln(mu_i)), making D the Kullback-Leibler divergence.

**The arbitrage profit formula:** The maximum guaranteed profit from any trade equals D(mu* || theta), where mu* is the Bregman projection of theta onto M. The projection mu* provides the arbitrage-free price vector, the divergence D(mu* || theta) gives the maximum extractable profit, and the gradient nabla-D indicates the trading direction.

## The Frank-Wolfe Algorithm

Computing the Bregman projection directly is intractable because M has exponentially many vertices. The Frank-Wolfe algorithm reduces this to iterative linear programs:

1. Start with a small set of known vertices Z_0
2. At each iteration t: solve convex optimization over conv(Z_{t-1}), find a new descent vertex by solving an integer program, add it to the active set, compute the convergence gap g(mu_t)
3. Stop when g(mu_t) <= epsilon

Even after 100 iterations, only 100 vertices are tracked instead of 2^63. The research team used Gurobi 5.5 as the IP solver, with typical solve times under 1 second for early iterations, 10-30 seconds mid-tournament, and under 5 seconds late tournament (the feasible set shrinks as outcomes settle).

In practice, 50-150 iterations were sufficient for convergence on markets with thousands of conditions.

## InitFW: The Initialization Problem

Frank-Wolfe requires a valid starting point. Algorithm 3 (InitFW) solves three problems simultaneously:

1. **Constructs Z_0** by iterating through every unsettled security i and asking the IP solver: "Find a valid payoff vector where z_i = 1" and "Find a valid payoff vector where z_i = 0." If both exist, security i is genuinely uncertain. If only one exists, security i is logically settled.
2. **Builds interior point u** as the average of all vertices in Z_0. Because each unsettled security appears as both 0 and 1 across different vectors, u_i is strictly between 0 and 1 for all unsettled i.
3. **Extends partial outcome sigma-hat** to include securities that can be logically settled, avoiding wasted computation.

InitFW completes in under 1 second even for the full NCAA tournament (63 games, 2^63 outcomes) because the IP solver only checks feasibility, not optimization.

**Without proper initialization, Frank-Wolfe fails in three ways:** empty Z_0 (algorithm cannot start), boundary interior point where any coordinate is 0 or 1 (Barrier Frank-Wolfe diverges), or missed settlements (wasted computation on fixed prices).

## Barrier Frank-Wolfe and Adaptive Contraction

Standard Frank-Wolfe assumes Lipschitz-continuous gradients, but LMSR violates this: the gradient nabla-R(mu) = ln(mu) + 1 explodes to negative infinity as any mu_i approaches 0.

**Solution:** Optimize over a contracted polytope M' = (1-epsilon)M + epsilon*u, where u is the interior point from InitFW. On M', every coordinate mu_i >= epsilon, bounding the Hessian's operator norm at O(1/epsilon) and giving a finite Lipschitz constant.

**Adaptive epsilon rule:** At each iteration, if g(mu_t) / (-4*g_u) < epsilon_{t-1}, then epsilon_t = min{g(mu_t)/(-4*g_u), epsilon_{t-1}/2}. This starts with large epsilon (fast convergence on a rough approximation) and shrinks adaptively as the solution improves. Krishnan et al. 2015 proved epsilon_t approaches 0 asymptotically, guaranteeing convergence to the true Bregman projection on M.

**Without adaptive contraction, Frank-Wolfe does not converge for LMSR** -- it either crashes from numerical overflow or diverges due to unstable gradients.

## Profit Guarantees and Stopping Conditions

The guaranteed profit from an approximate solution mu-hat is: Profit >= D(mu-hat || theta) - g(mu-hat), where D is the Bregman divergence (maximum profit with perfect optimization) and g is the Frank-Wolfe gap (profit lost due to approximation).

**Three stopping conditions in the research implementation:**

1. **Alpha-extraction (alpha = 0.9):** Stop when g(mu_t) <= (1-alpha) * D(mu_t || theta), guaranteeing capture of at least 90% of available arbitrage. Getting the last 10% might take 50 more iterations while the market moves.
2. **Near-arbitrage-free (epsilon_D = 0.05):** If maximum arbitrage is below $0.05 per dollar, skip it -- execution risk and gas fees would consume the profit.
3. **Forced interruption:** Track t* = argmax over all iterations of [D(mu_t || theta) - g(mu_t)]. Even if interrupted early, return the iterate with maximum guaranteed profit. By convex duality, this is always non-negative.

**NCAA experiment numbers:**
- Early tournament (16 games settled), iteration 50: D = 0.0045, g = 0.0004, guaranteed profit = 0.0041 (91% of maximum)
- Late tournament (56 games settled), iteration 20: D = 0.0002, g = 0.00001, guaranteed profit = 0.00019 (95% of maximum)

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

Top 10 extractors took $8,127,849 (20.5% of total). The top extractor operated with $500K+ capital across 4,049 trades over one year (~11 trades per day).

## Execution Constraints

Mathematical correctness is necessary but not sufficient. Polymarket uses a Central Limit Order Book (CLOB) where execution is sequential (non-atomic), creating leg risk. A trade that should yield $0.40 profit can produce a $0.08 loss if the second leg fills at a worse price after the first leg moves the market.

**Latency hierarchy:** Sophisticated systems achieve ~2,040ms total (dominated by the unavoidable ~2,000ms Polygon block time), versus ~2,650ms for retail. The critical advantage is 20-30ms decision-to-mempool time with parallel execution of all legs in the same block.

**Execution success rates:**
- Single-condition arbitrage: 87% success (failures: 48% liquidity, 31% price movement, 21% competition)
- Combinatorial arbitrage: 45% success (failures: 71% insufficient simultaneous liquidity, 18% speed competition)

## Why Arbitrage Persists

Market makers face a fundamental impossibility: fast price updates create arbitrage, while arbitrage-free pricing (via FWMM with integer programming) is slow (30 seconds to 30 minutes). Polymarket chose speed (<100ms updates using independent LMSR sub-markets), deliberately accepting mispricing. The market maker's worst-case loss is bounded by b * log(|Omega|) -- for the NCAA tournament with b=150, maximum loss is only $6,555 regardless of arbitrage extracted.

42% of multi-condition NegRisk markets had probability sums not equal to 1. The median deviation was $0.08 per dollar.

## Sources
- [raw/RohOnChain-2017314080395296995.md](../raw/RohOnChain-2017314080395296995.md) -- Provides the complete mathematical framework: marginal polytopes, Bregman projections, Frank-Wolfe algorithm, execution constraints, and the $40M empirical results. Based on arXiv:2508.03474v1 and arXiv:1606.02825v2.
- [raw/RohOnChain-2019131428378931408.md](../raw/RohOnChain-2019131428378931408.md) -- Covers implementation details: InitFW initialization (Algorithm 3), Barrier Frank-Wolfe with adaptive contraction, profit guarantee formula (Proposition 4.1), stopping conditions, and market maker economics explaining why mispricing persists.

## Related
- [Financial Mathematics for Trading](financial-mathematics-for-trading.md) -- The mathematical foundations (linear algebra, stochastic processes, GARCH, portfolio theory) that underpin the models used in arbitrage systems

## Open Questions
- How does the Frank-Wolfe approach scale to markets beyond political events and sports tournaments (e.g., crypto or financial markets with continuous outcomes)?
- What is the optimal hybrid pricing strategy for market makers balancing speed and arbitrage reduction (the article suggests LCMM every 10 seconds + full FWMM every 5 minutes could reduce arbitrage from $40M to ~$5M/year)?
- How do competing arbitrage systems interact when multiple sophisticated actors target the same opportunities simultaneously?
- What are the practical limits of using DeepSeek-R1-Distill-Qwen-32B for dependency detection (81.45% accuracy reported -- what edge cases does it miss)?
- Part 3 (production system architecture with code examples, AWS setup, database schema) was teased but not yet published as of the source dates


---


# Latency Arbitrage Bots on Polymarket

The wallet 0x8dxd turned $313 into $2,382,780 over 4 months (December 2025 to April 2026) by running a Claude-powered latency arbitrage bot on Polymarket's short-duration BTC/ETH contracts. The bot exploited the lag between centralized exchange price updates and Polymarket contract pricing, executing 26,738 trades at a 98% win rate. This article covers the mechanism, the four bot strategy types in the ecosystem, and the practical implementation details.

## The Core Mechanism

Polymarket's short-duration crypto contracts (5-minute and 15-minute BTC/ETH up/down questions) have a structural vulnerability: Polymarket updates prices slower than the underlying asset moves on Binance/Coinbase.

**How a single trade works:**
1. A new 15-minute BTC contract opens at ~50/50 odds
2. 10 minutes in, BTC drops 0.6% on Binance in 30 seconds
3. The "real" probability of the down outcome is now ~78%, but Polymarket still shows ~54%
4. The bot (monitoring Binance WebSocket with <50ms latency) detects a 24-point edge
5. Bot sizes position via Kelly Criterion, executes via CLOB API
6. Within 2-3 seconds, other participants correct Polymarket's odds
7. Bot either exits for immediate repricing profit or holds to resolution

**Why the lag exists:** Polymarket uses a CLOB model where prices update only when orders are placed and matched. Unlike a centralized exchange with a dedicated market-making desk, there's a structural delay between off-platform price moves and on-platform order flow.

**Lag compression timeline:**
- 2024: ~12 seconds average lag
- Q1 2026: ~2.7 seconds average lag
- Trend: continuing to compress as more bots enter

Even 2.7 seconds is an eternity for a machine. The bot executes in under 100ms.

## Four Bot Strategy Types

The broader ecosystem of Claude-powered Polymarket bots uses four distinct strategies:

### 1. Latency Arbitrage (Win Rate: 85-98%)
What 0x8dxd ran. Monitor real-time CEX price feeds via WebSocket. When Polymarket odds diverge from implied probability by 3-5%+, buy the correct side. No forecasting, no model, no sentiment. Pure speed advantage. **Risk:** window continues compressing, eventually uneconomical for smaller operators.

### 2. Oracle Arbitrage (Win Rate: 78-85%)
Chainlink and other oracle networks publish on-chain price feeds used for settlement. When the oracle feed diverges from Polymarket's implied prices, the settlement direction is known with near-certainty. Fewer opportunities than latency arb, but higher certainty per trade.

### 3. News-Driven Trading (Win Rate: 60-75%)
Claude ingests real-time news (Fed statements, government filings, on-chain data) and assesses probability impact on open contracts before retail traders can read headlines and react. Lower win rate due to interpretation uncertainty, but works across all market categories (not just crypto).

### 4. Market Making (Return: 2-5%/month)
Simultaneous buy/sell orders on both sides, capturing bid-ask spread without directional exposure. Most consistent strategy. Risk: inventory accumulation if market moves sharply one-directional. Best on high-liquidity markets (>$50K).

## The 0x8dxd Timeline

| Date | Event | Balance |
|---|---|---|
| Dec 2025 | Bot launches, small positions | $313 |
| Jan 6, 2026 | Finbold reports, crypto Twitter erupts | ~$438,000 |
| Mar 10, 2026 | Claude vs OpenClaw experiment: Claude +1,322%, OpenClaw liquidated | $1,000 → $14,216 |
| Mar 16, 2026 | NBA swarm model hits Polymarket | +$1.49M |
| Apr 2026 | Final verified balance | $2,382,780 |

26,738 trades over 4 months, averaging 200-500 trades/day.

## Claude vs OpenClaw: Risk Management Gap

A controlled March 2026 experiment ran identical conditions: $1,000 starting capital, 48 hours, same market. Claude-powered bot returned +1,322%. OpenClaw-powered bot was fully liquidated.

The gap was entirely in risk management quality:
- Claude generated more defensive edge cases and conservative default parameters
- OpenClaw overlevered into a losing sequence it couldn't recover from
- Claude's code included Kelly-fraction position sizing and drawdown protection
- The experiment reached 1.2M views on X

## Human vs Bot Performance

Data from comparable latency arbitrage approaches on the same markets:
- **Bots:** ~$206,000 generated
- **Humans (same strategy):** ~$100,000 generated
- **Gap: 2x**, not from better forecasting but from execution

Four systematic human errors bots don't make:
1. **Late entries:** By the time a human identifies the lag, verifies, and places the trade, the window has closed
2. **Inconsistent sizing:** Humans oversize when "confident," undersize when uncertain (opposite of Kelly)
3. **Fatigue:** Decision quality degrades over 8+ hours; bots make the same decision at hour 72
4. **Drawdown psychology:** Humans panic-quit or tilt-double after losses; bots with kill switches do neither

## Risk Management Parameters

The 0x8dxd-style configuration (from reverse-engineered analysis):
- **Max single position:** 8% of total portfolio
- **Daily loss limit:** -20% (automatic halt)
- **Total drawdown kill switch:** -40%
- **Minimum market liquidity:** >$50,000
- **Paper trading minimum:** 200+ completed trades, >70% win rate before going live
- **Telegram alerts:** on every threshold breach

## Risks and Limitations

**Edge compression (existential):** The 12s → 2.7s trend doesn't reverse. At some point (<0.5s), the strategy stops working for anyone without co-located infrastructure. Treat latency arbitrage as a time-limited business.

**Rule changes:** Polymarket can change contract mechanics, settlement rules, or API terms at any time, invalidating models overnight.

**Risk management bugs:** A strategy with 98% win rate but a position sizing bug that allows 80% portfolio exposure will blow up on the inevitable losing trade. This is the most dangerous failure mode.

**Cost:** The strategy requires continuous WebSocket connections to both Binance and Polymarket, plus API calls. Not free infrastructure.

## Sources

- [raw/0x_Discover-2039266206377488463.md](../raw/0x_Discover-2039266206377488463.md) — Complete guide to the 0x8dxd arbitrage bot: mechanism, 4 strategy types, timeline, Claude vs OpenClaw comparison, human vs bot data, build guide, and risk assessment

## Related

- [Arbitrage Detection & Mathematical Foundations](arbitrage-detection-mathematical-foundations.md) — The mathematical framework ($39.7M extracted) focuses on multi-condition arbitrage via Frank-Wolfe; this article covers the simpler but more profitable latency arbitrage
- [Competitive Landscape & Market Evolution](competitive-landscape-market-evolution.md) — Documents the broader profitability decay; the edge compression data here (12s → 2.7s) corroborates the institutional competition timeline
- [Polymarket Making & Trading Strategies](polymarket-trading-strategies.md) — Covers market-making and directional strategies; the 4 bot types here expand the strategy taxonomy

## Open Questions

- At what latency threshold does the strategy become uneconomical for non-institutional operators? (Currently ~2.7s, trend suggests sub-1s within 6 months)
- Can oracle arbitrage sustain returns after Chainlink migrates to more frequent update cycles?
- How reproducible is the 0x8dxd result? The article notes it required "the right market conditions (high BTC volatility), right sizing, uninterrupted runtime, and no technical failures" — a combination unlikely to replicate exactly
- Is the Claude vs OpenClaw gap structural (Claude generates better risk management code) or was it a one-off prompting difference?


---


# Polymarket Making & Trading Strategies

Polymarket is the dominant onchain prediction market platform, with 38,637 total markets via API (7,880 visible through site navigation) spanning 11 major categories and 164 subcategories as of March 2026. This article covers practical market-making approaches, the two viable maker strategies, category-level PnL analysis, and the tooling ecosystem for traders.

## Two Viable Market-Making Paths

Leo (@runes_leo) tested 10 versions of Polymarket market-making bots before concluding that only two approaches are viable. Both face the same core bottleneck: **fill rate**.

### Path 1: High-Frequency Bilateral Market Making

- Place orders on both sides of the book, earning spread plus rebate
- Revenue comes from spread capture and volume-based rebates, not directional bets
- Positions do not need to be balanced; directional PnL roughly breaks even, with income from spread + rebate
- This mirrors CEX high-frequency market-making models
- **Barrier to entry**: requires a Rust engine, low-latency server infrastructure, and custom matching logic. Not accessible to individual traders.

### Path 2: Directional Maker

- Form a directional view first, then place limit orders (maker) instead of crossing the spread (taker), saving taker fees
- Essentially a taker strategy wearing a maker shell
- **Requires 60%+ win rate** to be sustainable

### The Fill Rate Problem

Leo tried both paths and hit the same wall: fill rate. Order execution speed and infrastructure could not keep up, orders were not filled, capital turnover stalled, and rebates could not cover costs. After Polymarket's fee curve revision (circa March 2026), the taker model became even harder -- pure taker strategies are increasingly unviable.

## Polymarket Market Categories and PnL Landscape

Leo's analysis (data as of 2026-03-20 to 2026-03-29) mapped the entire Polymarket platform by category and profitability using on-chain transaction data.

### Platform Scale

- **7,880** markets visible via site navigation (11 major categories, 164 subcategories)
- **38,637** total markets via API (includes unclassified and dormant markets)
- **34,564** markets used for address-level PnL classification

### Category PnL Rankings (Top 10 Addresses per Category)

| Category | Top 1 PnL | Top 10 Threshold | Profitable Addresses | Notes |
|----------|-----------|-------------------|---------------------|-------|
| Crypto | $5.73M | High | 22,000 | Ceiling far ahead of all others; most competitive |
| Sports | ~$2M | $145K | -- | Only 5% of visible markets but strong head profits |
| Politics | Low | $16K | 5,528 | High participation, low head profits (1/14 of Crypto threshold) |
| Science | <$800 | -- | 53 | Almost no competition, but almost no liquidity |

Key finding: Crypto's top earner ($5.73M) was nearly 3x the top Sports earner (~$2M). Politics, despite massive participation during election seasons, had a surprisingly low top-10 threshold of just $16K -- 1/14th of Crypto's. Science was the most extreme: only 53 profitable addresses total, top earner under $800.

### Leo's Personal Coverage

Leo had been trading in Crypto price prediction, weather temperature, and Musk-related markets, covering only 14% of the platform's visible markets. The remaining 86% included box office, music charts, GDP prediction, esports, and economic indicators.

## Category Selection Framework for Quantitative Strategies

Leo developed a three-round iterative framework for selecting which Polymarket categories to trade algorithmically.

### Three Rounds of Iteration

1. **Official categories** (Sports / Politics / Crypto / Culture / Economics) -- Too coarse. Same-category markets have wildly different data sources, settlement frequency, and pricing logic (e.g., NHL season championship vs. CS2 single-round kills).
2. **Data source grouping** (Binance feeds / Weather API / ESPN / News events / On-chain data) -- Better, since same-source markets can reuse strategy infrastructure. But blind spots remain for unknown APIs.
3. **Data source accessibility tiers** (Open API / Semi-structured requiring scraping / Black box requiring insider info) -- Most actionable. Answers: "Which categories can I start on right now?"

### Three Conditions for Quantitative Viability

Any Polymarket category is amenable to quantitative strategies if it meets:

1. **Structured data source** -- API or database, not news headlines
2. **Data frequency >= daily** -- supports daily market settlement verification
3. **Historical data >= 6 months** -- sufficient for backtesting

### Promising Categories Identified

| Category | Data Source | Frequency | Notes |
|----------|-----------|-----------|-------|
| Box Office | Box Office Mojo | Daily | Cleanest data, most transparent settlement. Ranked #1 priority. |
| Music Charts | Spotify API | Real-time | Data public, but orderbook liquidity lower than Crypto/Politics |
| GDP/Economic Indicators | Atlanta Fed GDPNow | Weekly | Ready-made benchmark source |
| Esports | PandaScore | Real-time | Good data quality, people already trading this |
| Weather | Open-Meteo (ICON/ECMWF/GFS) | Hourly | Leo was actively working on this |
| Economic Indicators | CPI/Unemployment/Retail Sales | Varies | Broader economic markets |
| Entertainment | Oscars/Grammys | Event-based | Lower priority |

Leo's prioritization logic: data accessibility x liquidity x personal capability match.

## Polymarket Tooling Ecosystem

Gemchanger (@gemchange_ltd) compiled a practitioner-tested guide to Polymarket tools, categorized by function. Tools marked with * are ones the author personally uses.

### Core Accounts

- **@Polymarket** -- The platform itself
- **@PolymarketTrade*** -- Track profitable traders for copy-trading signals
- **@PolymarketIntel*** -- News feed; missing events costs money
- **@PolymarketBuild** -- New tool releases

### AI Assistance

- **@Munar_AI, @trypolyagent, @polytaleai** -- AI assistants for research, market analysis, noise filtering
- **@polybroapp** -- Quantum signals; "when it says fade, consider fading"
- **@tradefoxai** -- Best liquidity aggregation across platforms
- **@Ravenai_** -- Meta-analysis for multi-step-ahead thinking
- **@rainmakerdotfun** -- Sports betting specific

### Data and Analytics

- **@PolymarketEco*** -- Directory of all tools
- **@layerhub*** and **@PolyAlertHub*** -- Whale and smart money tracking
- **@pizzintwatch*** -- Pentagon pizza orders as military action predictor
- **@Polysights*** -- AI-based anti-revenge-trading tool
- **@hash_dive*** -- "Smart Scores" providing statistical edge
- **@NevuaMarkets*** -- Instant alerts
- **@polyfactual*** and **@Polynoob_*** -- Weekly streams and beginner guides
- **@poly_data** and **@markiumpro** -- Raw data for custom analysis
- **@polyscope_** -- Free monitoring dashboard

### Trading Terminals and Bots

- **@OstiumLabs** -- Long/short TradFi assets onchain with leverage
- **@fliprbot** -- Leverage for prediction markets (liquidation risk)
- **@tryokbet, @PolyxBot, @bankrbot** -- Telegram/Twitter bots for trading away from desk
- **@polymtrade, @polyswipe_app, @BetlyTrade** -- Mobile terminals
- **@polyburg*** -- Contrarian signal catching
- **@sportstensor** -- Collective intelligence for sports markets
- **@StandDOTtrade, @auramoney** -- Advanced all-in-one terminals

### Communities

- **@zscdao*** -- Network of real traders
- **@predictionarc*** -- Largest community, supported by Polymarket, good for beginners

## Favorite-Longshot Bias Exploitation (RN1 Case Study)

Leo (@runes_leo) reverse-engineered the strategy of RN1, a Polymarket Top 12 account that earned $5.1M PnL over 6 months with $56.6M in trading volume across 17,809 markets. The key finding: RN1's edge was not prediction accuracy but exploiting Polymarket's **systematic pricing errors**.

### RN1's Strategy

RN1 is a market maker, not a bettor. 91.4% of trades were maker (limit orders), with 530K maker buys ($56.58M) vs only 64 maker sells ($70K). The strategy: place buy orders on both YES and NO sides, earn the spread, then hold 88.5% of positions to settlement. Median trade size: $17. Focus: European football (72%), other sports (18%), tennis (7%), esports (3%). Operating hours: UTC 17:00-23:00 (European match windows).

### The Favorite-Longshot Bias

Polymarket systematically underprices favorites and overprices longshots. From 3,188 settled markets:

| Entry Price | Implied Win Rate | Actual Win Rate | Edge |
|---|---|---|---|
| $0.60-0.70 | ~65% | 79.8% | +14.8% |
| $0.70-0.80 | ~75% | 89.1% | +14.1% |
| $0.10-0.30 | ~20% | Below implied | Negative |

**By league (all positive ROI):**
- English Premier League: 13.8% ROI
- Serie A: 10.7%
- Ligue 1: 10.1%
- La Liga: 9.4%

Overall: $3.98M invested, +$290K PnL, 7.3% ROI, 60.9% win rate across the analyzed subset.

### Why the Bias Persists

Two structural reasons:
1. **Polymarket's pricing mechanism**: Traditional betting uses 3-way pricing (win/draw/lose, probabilities sum to ~100% + vig). Polymarket opens separate YES/NO markets for each outcome, each with its own vig. Hot favorites get squeezed by triple vig layers.
2. **Retail "lottery ticket" behavior**: Spending $5 at 10x odds feels more exciting than $70 at 1.4x. Retail chases longshots → longshots overpriced → favorites underpriced.

These are structural, not temporary. As long as Polymarket uses independent 2-way pricing for sports, the bias likely persists.

### Leo's Extracted Strategy

From RN1's 17,809 markets, Leo filtered to the optimal subset:
- Only European football (EPL, Serie A, Ligue 1, La Liga)
- Only favorites: Polymarket price $0.50-0.85
- Use Pinnacle (most accurate bookmaker) as reference — only enter when Polymarket price is significantly below Pinnacle's implied probability
- First scan: 32 qualifying signals on day one

## Copy-Trading as a Third Path

Qwerty (@qwerty_ytrevvq) argues that copying bots on Polymarket is a "fast way to lose money" and advocates instead for copying real human traders with smart automation. The approach selects traders with proven track records (the example trader had $217K net profit across 3,332 predictions, mostly political events, with reputation since 2024).

**Key principle:** Don't copy blindly. Add entry/exit logic on top of the signal:

- Trader buys at price X. Bot checks: if price already up Y% → skip (too late). If price is down → buy (better entry). If price is flat → follow.
- Always set your own take-profit. Don't ride trades to the end with the trader.
- "We care about the ENTRY. After that, set your own TP."

This represents a third viable path alongside Leo's HF bilateral and directional maker strategies: using human trader signals as alpha, with automated execution and independent risk management. The advantage is lower infrastructure requirements than HF market-making and potentially higher win rates than pure directional strategies.

## Sources

- [raw/runes_leo-2043319977244008509.md](../raw/runes_leo-2043319977244008509.md) -- Two viable market-making paths, fill rate bottleneck, fee curve impact, HF vs directional maker analysis
- [raw/runes_leo-2040805394021589090.md](../raw/runes_leo-2040805394021589090.md) -- Platform-wide category map (11 categories, 164 subcategories, 7,880/38,637 markets), PnL analysis by category, three-round category selection framework, quantitative viability criteria, research priorities
- [raw/gemchange_ltd-1981372754315161615.md](../raw/gemchange_ltd-1981372754315161615.md) -- Comprehensive Polymarket tooling ecosystem guide with practitioner ratings across AI, data, trading, and community categories
- [raw/qwerty_ytrevvq-2002825218453356843.md](../raw/qwerty_ytrevvq-2002825218453356843.md) -- Copy-trading approach: follow real human traders with automated entry/exit logic, not blind bot copying
- [raw/runes_leo-2026824251165258235.md](../raw/runes_leo-2026824251165258235.md) -- RN1 case study: $5.1M PnL from favorite-longshot bias exploitation, 91.4% maker, European football focus, structural pricing reasons the bias persists

## Related

- [Autoresearch & AI Agent Optimization for Trading](autoresearch-and-ai-agents.md) -- The Paradigm hackathon used a simulated prediction market-making challenge; autoresearch methods could potentially be applied to optimize the real Polymarket strategies described here

## Open Questions

- Can the HF bilateral market-making path become accessible to smaller teams as Rust tooling and cloud latency improve, or does it remain structurally gatekept?
- What is the actual rebate schedule post-fee-curve revision, and at what daily volume does rebate income become meaningful?
- How sustainable are the Crypto category's outsized returns ($5.73M top earner) as more quantitative participants enter?
- Box Office and Spotify markets have clean data but low liquidity -- is there a chicken-and-egg problem where quant strategies need liquidity that only arrives with more quant strategies?
- How does Leo's weather maker strategy (transitioning from taker to maker) perform after the fee curve change?
- Which of the 30,757 "invisible" markets (API total minus navigation visible) contain untapped opportunities, and why are they not surfaced in navigation?


---


# Competitive Landscape & Market Evolution

The prediction market-making landscape has undergone a rapid transformation from a niche opportunity accessible to solo developers with modest capital to an institutional arena dominated by firms with dedicated desks, equity stakes, and sub-100ms execution infrastructure. This article traces the profitability decay curve, the institutional entrants, and the signals that indicate when a trading edge has been competed away.

## The Early Window: Solo Bot Profitability (2024)

In early 2024, an anonymous developer known as @defiance_cr built a market-making bot on Polymarket with $10,000 starting capital. At peak, the bot generated $700-800 per day, roughly 2,700% annualized. He described himself as one of "3-4 serious liquidity providers" on the entire platform. The competitive landscape was, in his words, "incredibly underdeveloped compared to traditional crypto markets -- mostly individual traders clicking buttons."

This window existed because Polymarket's volume was still scaling. The platform processed $73 million in volume in 2023 and then $9 billion in 2024 -- a 120x increase -- before exceeding $13 billion in 2025. The early movers who could run even a basic algorithmic market maker faced almost no competition.

## The Institutional Invasion (2025-2026)

By February 2026, the landscape had fundamentally changed through several concurrent developments:

- **Jump Trading** reached agreements to take equity stakes in both Polymarket and Kalshi -- not just to trade on the platforms, but to own pieces of them in exchange for providing liquidity. Jump hired approximately 20 people for a dedicated prediction-markets desk.
- **DRW** began recruiting for prediction market roles, offering $200K base salaries.
- **Susquehanna (SIG)** had already been providing institutional liquidity on Kalshi since April 2024.
- An account called **"JaneStreetIndia"** (later renamed "Account88888") appeared on Polymarket and extracted $360,000 in 25 days trading 15-minute crypto markets. The attribution is speculative (anyone can pick a username), but the trading pattern was described as "unmistakably algorithmic."
- An anonymous sports market maker profiled in Polymarket's newsletter was risking up to **$300,000 on a single NFL Sunday**.

## The Concentration of Returns

The distribution of profits on Polymarket is extremely skewed. Bot accounts representing just 3.7% of addresses generate 37.4% of total transaction volume. More strikingly, 0.04% of addresses captured 71% of all realized gains, while 70% of addresses lost money.

This Pareto-extreme distribution reflects the compounding advantages that accrue to the most sophisticated participants: better probability models, faster execution, and deeper capital all reinforce each other.

## Profitability Decay Metrics

The compression of the competitive edge is quantifiable:

- **Arbitrage window duration**: The average arbitrage window compressed from 12.3 seconds in 2024 to 2.7 seconds in Q1 2026.
- **Speed concentration**: 73% of arbitrage profits are now captured by sub-100ms bots.
- **The @defiance_cr endpoint**: By February 2026, the developer who was earning $700-800/day in 2024 open-sourced his bot with the note: "this bot is NOT profitable in current market conditions due to increased competition."

The competitive frontier has moved from "can you run a bot" to "can you run a bot that processes NLP on live news feeds faster than Jump Trading's 20-person desk."

## Open-Sourcing as Signal

The decision by @defiance_cr to open-source his previously profitable bot is a significant market signal. When a trader open-sources a strategy, it typically indicates one of two things: the edge has been fully competed away, or the trader is moving to a qualitatively different strategy. In this case, the former was explicitly stated.

This pattern -- build, extract, watch competition compress margins, then release -- is a common lifecycle in algorithmic trading. The open-sourcing itself can accelerate the final compression, as it arms a new wave of entrants who collectively absorb the remaining scraps of edge while providing liquidity to institutional players.

## The Remaining Edge

According to the source, the remaining edge belongs to participants who can simultaneously:

1. **Price events more accurately** than the market (superior probability models, faster information processing, proprietary data).
2. **Manage the unique risk structure** of binary outcomes (logit transformation, jump-diffusion calibration, terminal settlement mechanics, no delta-hedging).
3. **Execute at institutional quality** (sub-10ms latency, robust kill switches, capital-efficient CTF splitting, cross-market hedging across thousands of correlated contracts).

The era where $10K and a Python script could compete is over. The firms that understood this first already have their 20-person desks built.

## The Reward Structure as Moat

Polymarket distributes roughly $12 million annually in liquidity rewards. The reward formula uses a quadratic spread function that penalizes orders far from midpoint, and two-sided quoting earns approximately 3x the rewards of single-sided. Institutional market makers optimize against these reward parameters, effectively subsidizing their spread risk with platform incentives -- a feedback loop that further disadvantages smaller participants who cannot maintain continuous two-sided quotes.

## Sources
- [raw/gemchange_ltd-2025313265551651240.md](../raw/gemchange_ltd-2025313265551651240.md) -- Provided the full narrative of profitability decay from @defiance_cr's $10K bot to Jump Trading's equity stakes, all competitive landscape data, arbitrage window compression metrics, and the institutional entrant timeline

## Related
- [data-infrastructure-production-systems.md](data-infrastructure-production-systems.md) -- The production systems and infrastructure that institutional competitors deploy

## Open Questions
- What is the precise market share breakdown between Jump, DRW, SIG, and unattributed algorithmic accounts on Polymarket as of 2026?
- Has the "Account88888" strategy continued to be profitable beyond the initial 25-day window, or did its returns also compress?
- What is the current survival rate for new market-making bots entering the Polymarket ecosystem?
- How does the $12M annual reward pool compare to total market-making profits, and does it represent the majority of margin for smaller participants?


---


# Data Infrastructure & Production Trading Systems

Building a profitable prediction market trading system requires not just correct math but production-grade infrastructure spanning real-time data ingestion, dependency detection, multi-layer optimization, and monitoring. This article synthesizes the data pipeline requirements from arbitrage execution research and the full production stack described for simulation-driven trading.

## WebSocket Data Feeds & Real-Time Ingestion

Both sources converge on the same foundational requirement: real-time WebSocket connections to the Polymarket CLOB API as the primary data source.

The arbitrage-focused system (RohOnChain) specifies the following real-time data pipeline:

```
WebSocket connection to Polymarket CLOB API
  +-- Order book updates (price/volume changes)
  +-- Trade execution feed (fills happening)
  +-- Market creation/settlement events
```

For historical analysis, the system connects to an Alchemy Polygon node API, querying events from contract `0x4D97DCd97eC945f40cF65F87097ACe5EA0476045` for three event types: OrderFilled (trades executed), PositionSplit (new tokens minted), and PositionsMerge (tokens burned). The research underlying this system analyzed 86 million transactions -- a volume that requires dedicated infrastructure, not ad hoc scripts.

The simulation-driven production stack (gemchange_ltd) defines a three-source ingestion layer:

- **Layer 1 source**: WebSocket feed from Polymarket CLOB API (real-time prices, volumes)
- **Layer 2 source**: News and poll feeds, NLP-processed into probability signals
- **Layer 3 source**: On-chain event data from Polygon

The latency hierarchy matters. A retail trader polling the Polymarket API faces approximately 2,650ms total round-trip (50ms API call + 100ms matching + 2,000ms block time + 500ms propagation). A sophisticated system using WebSocket push, pre-calculated decisions, and direct RPC submission achieves approximately 2,040ms -- with the irreducible 2,000ms Polygon block time as the floor. The decision-to-mempool time for fast systems is 20-30ms, and they submit all position legs within 30ms to confirm everything in the same block.

## Dependency Detection

For cross-market arbitrage, the system must identify which markets have logical dependencies. Manual analysis is impossible at scale: 305 US election markets produce 46,360 possible pairs to check.

The approach documented by RohOnChain uses **DeepSeek-R1-Distill-Qwen-32B** with prompt engineering:

- **Input**: Two markets with their condition descriptions
- **Output**: JSON of valid outcome combinations

Validation checks applied:
1. Does each market have exactly one TRUE condition per outcome?
2. Are there fewer valid combinations than n x m (indicating a dependency exists)?
3. Do dependent subsets satisfy arbitrage conditions?

Results on US election markets:
- 40,057 independent pairs (no arbitrage possible)
- 1,576 dependent pairs (potential arbitrage)
- 374 satisfied strict combinatorial conditions
- **13 manually verified as exploitable**

The LLM achieved 81.45% accuracy on complex multi-condition markets -- good enough for filtering candidates but requiring manual verification before committing capital to execution.

## Multi-Layer Optimization Engine

The arbitrage system operates a three-layer optimization architecture:

**Layer 1 -- Simple LCMM constraints**: Fast linear programming relaxations checking basic constraints such as "sum of probabilities equals 1" and "if A implies B, then P(A) cannot exceed P(B)." Runs in milliseconds. Removes obvious mispricing.

**Layer 2 -- Integer programming projection**: Frank-Wolfe algorithm with Gurobi IP solver. Key parameters from the research:
- Alpha = 0.9 (extract at least 90% of available arbitrage)
- Initial epsilon = 0.1 (10% contraction)
- Convergence threshold = 1e-6
- Time limit = 30 minutes (reduced as markets shrink)
- Typical iterations: 50 to 150
- Typical solve time per iteration: 1 to 30 seconds depending on market size

**Layer 3 -- Execution validation**: Before submitting orders, the system simulates fills against the current order book, checking: Is liquidity sufficient at these prices? What is expected slippage? What is guaranteed profit after slippage? Does profit exceed the minimum threshold ($0.05)? Only executes if all checks pass.

## The Simulation-Driven Production Stack

The gemchange_ltd source describes a five-layer production architecture that integrates simulation models with live trading:

**Layer 1 -- Data Ingestion**: WebSocket feeds, NLP-processed news/polls, on-chain event data (as described above).

**Layer 2 -- Probability Engine**: Hierarchical Bayesian model (Stan/PyMC) producing state-level posteriors. Particle filter for real-time updating on new observations. Jump-diffusion SDE path simulation for risk management. An ensemble weighted average combines model outputs.

**Layer 3 -- Dependency Modeling**: Vine copula for pairwise dependencies between contracts. Factor model for shared national/global risk factors. Tail dependence estimation via t-copula (with v=4 and rho=0.6, tail dependence is approximately 0.18 -- an 18% probability of extreme co-movement given one contract hits an extreme, versus 0% under a Gaussian copula).

**Layer 4 -- Risk Management**: EVT-based VaR and Expected Shortfall. Reverse stress testing to identify worst-case scenarios. Correlation stress analysis (what if state correlations spike?). Liquidity risk via order book depth monitoring.

**Layer 5 -- Monitoring**: Brier score tracking for calibration. P&L attribution by model component. Drawdown alerts. Model drift detection.

## Production Monitoring & Alerting

The arbitrage system tracks in real-time:
- Opportunities detected per minute
- Opportunities executed per minute
- Execution success rate
- Total profit (running sum)
- Current drawdown percentage
- Average latency (detection to submission)

Alert thresholds: drawdown exceeds 15%, execution rate drops below 30%, IP solver timeouts increase, order fill failures spike.

For context on volume: the top arbitrageur made 4,049 transactions over one year, approximately 11 trades per day. This is not high-frequency in the traditional sense, but systematic and consistent.

## Position Sizing

The arbitrage system uses a modified Kelly criterion accounting for execution risk:

```
f = (b*p - q) / b * sqrt(p)
```

Where b = arbitrage profit percentage, p = probability of full execution (estimated from order book depth), q = 1 - p. Position size is capped at 50% of order book depth to avoid moving the market.

## Execution Results

Total extracted from April 2024 to April 2025:
- Single condition arbitrage: $10,581,362
- Market rebalancing: $29,011,589
- Combinatorial (cross-market) arbitrage: $95,634
- **Total: $39,688,585**

Top 10 extractors took $8,127,849 (20.5% of total). The top single extractor earned $2,009,632 from 4,049 trades, averaging $496 profit per trade.

Execution success rates:
- Single condition arbitrage: 87% success rate. Failures attributed to liquidity (48%), price movement (31%), competition (21%).
- Combinatorial arbitrage: 45% success rate. Failures attributed to insufficient simultaneous liquidity (71%), speed competition (18%).

## Sources
- [raw/RohOnChain-2017314080395296995.md](../raw/RohOnChain-2017314080395296995.md) -- Data pipeline architecture, dependency detection via LLM, three-layer optimization engine, execution results, monitoring dashboard, and position sizing logic
- [raw/gemchange_ltd-2027744530124951831.md](../raw/gemchange_ltd-2027744530124951831.md) -- Five-layer production stack architecture (data ingestion through monitoring), probability engine components, vine copula dependency modeling, and risk management framework

## Related
- [competitive-landscape-market-evolution.md](competitive-landscape-market-evolution.md) -- How institutional competition shapes what infrastructure is required to remain profitable

## Open Questions
- What is the optimal infrastructure cost budget for a production system targeting combinatorial arbitrage, given the 45% execution success rate?
- How does the LLM-based dependency detection (81.45% accuracy) compare to purely rule-based approaches in terms of false positive rates and capital risk?
- What is the minimum capital threshold at which the modified Kelly criterion produces viable position sizes after slippage and gas costs?
- How frequently does the particle filter probability engine disagree with raw market prices, and what is the P&L attribution to the filtering layer specifically?


---


# Simulation & Probability Modeling for Prediction Markets

Prediction market contracts are not simple coin flips. A contract embedded in a portfolio of correlated events involves time-varying information flow, order book dynamics, execution risk, and dozens of parameters beyond a single probability p. This article traces the simulation stack from basic Monte Carlo through institutional-grade engines, covering the mathematical foundations and runnable code patterns needed to price, update, and risk-manage prediction market portfolios.

## Monte Carlo Simulation: The Foundation

Every simulation in the prediction market stack ultimately reduces to Monte Carlo: draw samples from a distribution, compute a statistic, repeat. The estimator for event probability p = P(A) is the sample mean of indicator draws, converging at rate O(N^{-1/2}) with variance p(1-p)/N.

Key insight: variance is maximized at p = 0.50, meaning the most uncertain, most actively traded contracts are exactly where Monte Carlo estimates are least precise. To achieve +/-0.01 precision at 95% confidence when p = 0.50, you need approximately 9,604 samples -- manageable for endpoint estimation but expensive when simulating full price paths.

A basic approach models asset-linked binary contracts (e.g., "Will AAPL close above $200?") using Geometric Brownian Motion paths. This works for a single contract with one underlying assuming lognormal dynamics, but real prediction markets break every one of those assumptions.

### Calibration via Brier Score

The Brier Score measures simulation quality: BS = (1/M) * sum((f_j - o_j)^2). Benchmarks:

- Below 0.20: good
- Below 0.10: excellent
- Best election forecasters (538, Economist): 0.06-0.12 on presidential races

If your simulation beats those benchmarks, you have edge.

## Importance Sampling for Tail-Risk Contracts

Polymarket hosts contracts on extreme events (e.g., "Will the S&P 500 drop 20% in one week?") that trade at $0.003. With crude Monte Carlo at 100,000 samples, you might see zero or one hit, producing estimates of either 0.00000 or 0.00001 -- both useless.

Importance sampling replaces the original probability measure with one that oversamples the rare region, then corrects the bias with a likelihood ratio. The practical workhorse is exponential tilting: if increments have moment generating function M(gamma), tilt the distribution by choosing gamma to make the rare event typical (solving the Lundberg equation M(gamma) = 1).

On extreme contracts, importance sampling can reduce variance by factors of 100-10,000x. This means 100 IS samples give better precision than 1,000,000 crude samples -- the difference between "we can't price this" and "we're trading it."

## Particle Filters for Real-Time Updating

Static estimation is insufficient for live markets. When new information arrives (election returns, economic data), the model must update instantly across all correlated contracts. This is the filtering problem, solved by Sequential Monte Carlo (particle filters).

The approach models a hidden state x_t (the "true" probability, unobserved) evolving via a logit random walk to keep probabilities bounded, with noisy observations y_t (market prices, poll results, vote counts, news signals). The bootstrap particle filter maintains N particles -- each a hypothesis about the true probability -- reweighting them as data arrives through propagate, weight, and resample steps.

The particle filter outperforms raw market prices because it smooths noise and propagates uncertainty. When a market spikes from $0.58 to $0.65 on a single trade, the filter tempers the update based on historical observation volatility, recognizing the true probability may not have shifted as dramatically.

## Variance Reduction Techniques

Three techniques combine multiplicatively with all Monte Carlo methods above:

1. **Antithetic Variates (Free Symmetry):** For monotone payoff functions (all binary contracts), evaluate both f(Z_i) and f(-Z_i). Typical reduction: 50-75% at zero extra computational cost beyond doubling function evaluations.

2. **Control Variates (Exploit What You Know):** When simulating a binary contract under stochastic volatility (no closed form), use the Black-Scholes digital price (closed form) as a control variate to correct the estimate.

3. **Stratified Sampling (Divide and Conquer):** Partition the probability space into J strata, sample within each, and combine. Variance is always less than or equal to crude MC (by the law of total variance), with maximum gain from Neyman allocation: oversample strata with high variance.

Stacking all three -- antithetic variates inside each stratum with control variate correction -- routinely achieves 100-500x variance reduction over crude Monte Carlo. This is described as "table stakes" for production systems.

## Copulas: Modeling Tail Dependence

Linear correlation matrices cannot capture tail dependence -- the tendency for extreme co-movements. The Gaussian copula's failure to model tail dependence contributed to the 2008 financial crisis. In prediction markets, the same problem arises: when one swing state has a surprise result, the probability that all swing states flip together is much higher than a Gaussian copula predicts.

Sklar's Theorem separates marginal behavior from dependency structure: F(x_1,...,x_d) = C(F_1(x_1),...,F_d(x_d)), where C is the copula.

### Copula Families and Tail Dependence

| Copula | Upper Tail (lambda_U) | Lower Tail (lambda_L) | Use Case |
|---|---|---|---|
| Gaussian | 0 | 0 | Catastrophically wrong for correlated markets |
| Student-t (nu=4, rho=0.6) | ~0.18 | ~0.18 | 18% probability of extreme co-movement vs. 0% for Gaussian |
| Clayton | 0 | 2^{-1/theta} | Correlated crashes (one market crashes, others follow) |
| Gumbel | 2 - 2^{1/theta} | 0 | Correlated positive resolutions |

The t-copula with nu=4 routinely shows 2-5x higher probability of extreme joint outcomes compared to Gaussian. Trading correlated prediction market contracts without modeling tail dependence creates a portfolio that will blow up in the scenarios that matter most.

### Vine Copulas for High-Dimensional Portfolios

For d > 5 contracts, bivariate copulas are insufficient. Vine copulas decompose d-dimensional dependency into d(d-1)/2 bivariate conditional copulas in a tree structure:

- **C-vine (star):** One central event drives everything (e.g., presidential winner drives all policy markets)
- **D-vine (path):** Sequential dependencies (e.g., primary results flow into general election)
- **R-vine (general graph):** Maximum flexibility

Construction involves building maximum spanning trees ordered by absolute Kendall's tau, selecting pair-copula families via AIC, and estimating sequentially. Implementations: pyvinecopulib (Python), VineCopula (R).

## Agent-Based Simulation

When the data-generating process itself is unknown, agent-based modeling simulates the emergent dynamics of heterogeneous market participants -- informed traders, noise traders, market makers, and bots.

### The Zero-Intelligence Revelation

Gode & Sunder (1993) demonstrated that zero-intelligence agents -- traders submitting random orders subject only to budget constraints -- achieve near-100% allocative efficiency in a continuous double auction. Farmer, Patelli & Zovko (2005) extended this to limit order books, explaining 96% of cross-sectional spread variation on the London Stock Exchange with a single parameter.

Agent-based prediction market simulators model how price convergence speed depends on the ratio of informed to noise traders, how market maker spread responds to information flow, and how informed traders extract profit at noise traders' expense. Key theoretical frameworks include Kyle (1985) for continuous auctions with insider trading and Glosten-Milgrom (1985) for bid-ask dynamics.

## The Production Stack

A complete production system layers five components:

1. **Data Ingestion:** WebSocket feed from Polymarket CLOB API (real-time prices, volumes), NLP-processed news/poll feeds as probability signals, on-chain event data (Polygon)
2. **Probability Engine:** Hierarchical Bayesian model (Stan/PyMC) for state-level posteriors, particle filter for real-time updating, jump-diffusion SDE path simulation for risk management, ensemble weighted average of model outputs
3. **Dependency Modeling:** Vine copula for pairwise contract dependencies, factor model for shared national/global risk factors, t-copula for tail dependence estimation
4. **Risk Management:** EVT-based VaR and Expected Shortfall, reverse stress testing for worst-case scenarios, correlation stress testing, liquidity risk via order book depth monitoring
5. **Monitoring:** Brier score tracking for calibration, P&L attribution by model component, drawdown alerts, model drift detection

## Key References

- Dalen (2025). "Toward Black-Scholes for Prediction Markets." arXiv:2510.15205
- Saguillo et al. (2025). "Unravelling the Probabilistic Forest: Arbitrage in Prediction Markets." arXiv:2508.03474
- Madrigal-Cianci et al. (2026). "Prediction Markets as Bayesian Inverse Problems." arXiv:2601.18815
- Farmer, Patelli & Zovko (2005). "The Predictive Power of Zero Intelligence." PNAS
- Gode & Sunder (1993). "Allocative Efficiency of Markets with Zero-Intelligence Traders." JPE
- Kyle (1985). "Continuous Auctions and Insider Trading." Econometrica
- Glosten & Milgrom (1985). "Bid, Ask, and Transaction Prices." JFE
- Merton (1976). "Option Pricing When Underlying Stock Returns Are Discontinuous." JFE
- Aas, Czado, Frigessi & Bakken (2009). "Pair-Copula Constructions of Multiple Dependence." Insurance: Mathematics and Economics

## Sources

- [raw/gemchange_ltd-2027744530124951831.md](../raw/gemchange_ltd-2027744530124951831.md) — Complete simulation stack from Monte Carlo foundations through importance sampling, particle filters, copulas, agent-based modeling, and production architecture. Includes runnable Python code for each layer. Post had 6,600 likes, 26,337 bookmarks, and 3.8M views.

## Related

- [weather-trading-bots.md](weather-trading-bots.md) — Weather bots use simpler probability models but share the same Polymarket execution layer; Monte Carlo Dropout in LSTM models echoes the variance estimation techniques covered here

## Open Questions

- How do vine copula structures perform in practice for prediction market portfolios with more than 10 correlated contracts?
- What is the optimal particle count for real-time filtering on Polymarket given WebSocket update frequency?
- How should the production stack handle regime changes (e.g., sudden correlation spikes during crisis events) beyond static t-copula parameterization?
- The agent-based simulator code is skeletal -- what calibration data is needed to make it actionable for Polymarket-specific microstructure?


---


# Financial Mathematics Applied to Prediction Markets

MIT's 20+ hour Financial Mathematics course provides the quantitative foundation for systematic prediction market trading. This article maps eight phases of the curriculum directly to Polymarket applications: linear algebra reveals hidden portfolio structure, probability theory exposes why the normal distribution fails for binary markets, stochastic processes describe price dynamics, regression builds prediction models, Value at Risk quantifies downside, GARCH captures volatility clustering, portfolio theory defines optimal allocation, and factor models compress correlated markets into manageable risk exposures.

## Phase 1: Linear Algebra and Portfolio Structure

A portfolio of YES tokens across correlated markets is a matrix. Viewed as a data table, it shows positions. Viewed as a transformation, it reveals how risk propagates through the entire structure simultaneously.

**Eigenvalue decomposition (Av = lambda*v):** Eigenvectors of a correlation matrix across Polymarket contracts identify the underlying risk factors driving correlated price movements. The first eigenvector (highest eigenvalue) during an election cycle almost always represents overall political sentiment -- one news shift moves everything simultaneously. If eigenvalue decomposition of a 100-contract correlation matrix shows that 3 eigenvectors explain 80% of total variance, apparent diversification across 100 positions is illusory; real exposure is concentrated in 3 unnamed risk factors.

**Singular Value Decomposition (A = U Sigma V^T):** More general than standard diagonalization, SVD works on any matrix. Applied to months of contract price changes, the singular values reveal how many truly independent sources of movement exist. In practice this number is almost always far smaller than the number of contracts suggests.

**Perron-Frobenius Theorem:** For any matrix with all positive entries, a unique largest real eigenvalue exists with an all-positive corresponding eigenvector. This is the mathematical foundation for the Ross Recovery Theorem, which claims real-world probability beliefs can be recovered directly from observed derivative prices.

## Phase 2: Probability Theory and the Normal Distribution Problem

The normal distribution is structurally wrong for prediction market prices in two ways: it allows negative values (contracts cannot go below zero), and it treats absolute moves equally when percentage moves are what matter (a move from $0.10 to $0.15 is a 50% change; $0.80 to $0.85 is only 6%).

**Log-normal distribution:** The correct foundation models the logarithm of the price as normally distributed, keeping the price itself positive by construction. Critical warning: the parameters mu and sigma belong to the underlying log process, not to the price itself. Confusing these systematically biases every probability estimate.

**Moment-Generating Function M(t) = E[e^(tX)]:** Uniquely characterizes a probability distribution. If MGFs of a sequence of random variables converge, their distributions converge -- this powers the proofs of the Law of Large Numbers and Central Limit Theorem.

**Law of Large Numbers for trading:** If a model has genuine 4% edge per trade, LLN guarantees that edge materializes as profit over enough trades. Variance on any single trade is noise; expectation over thousands of trades is signal. This is why rigorous edge estimation matters more than being right on any specific contract.

**Central Limit Theorem:** Individual prediction market trades may not be normally distributed, but aggregated returns across many trades over time begin to look normal. Understanding when this aggregation effect kicks in versus breaks down separates models that backtest cleanly from those that survive live conditions.

## Phase 3: Stochastic Processes and Price Dynamics

A stochastic process is a distribution over entire price paths, not just single outcomes. The observed price chart is one realized path; the stochastic process is the invisible object that generated it and every alternative path.

**Random walk and square-root scaling:** Uncertainty grows proportionally to the square root of time. A contract resolving in 28 days carries roughly twice the uncertainty of one resolving in 7 days -- not four times. Spread models that do not account for this square-root scaling systematically misprice time.

**Gambler's ruin formula:** P(hit upper boundary B before lower boundary -A) = A / (A + B). On Polymarket this applies directly when sizing positions near resolution on contracts approaching extreme probabilities -- it quantifies the probability of getting stopped out before a trade pays off.

**Markov property:** The future is independent of the past given the present -- the current price summarizes all market knowledge. This makes models computationally tractable. However, order flow patterns on Polymarket (sequences of aggressive buys before news announcements, thinning liquidity before resolution events) carry predictive information beyond the current price. These are non-Markovian features that pure Markov models miss. Knowing when to trust and when to override the Markov assumption is where systematic edge lives in the order book.

**Martingales and the Optional Stopping Theorem:** A martingale satisfies E[X(t+1) | X_0, ..., X_t] = X_t (no drift, a perfectly fair game). The Optional Stopping Theorem states that no stopping strategy using only past and present information can change the expected outcome. Under the risk-neutral measure, all properly discounted Polymarket prices are martingales by construction. Real edge does not come from clever timing but from better probability estimation -- knowing a contract priced at $0.35 should be at $0.50 based on information the market has not fully absorbed.

## Phase 4: Regression for Prediction Models

**OLS closed form:** beta-hat = (X^T X)^{-1} X^T y. The fitted values are an orthogonal projection of the outcome vector onto the column space of the feature matrix. Signals for prediction markets include polling data, order flow imbalance, historical base rates, market momentum, time to resolution, and correlated market movements.

**Gauss-Markov Theorem:** Under zero-mean residuals, constant variance, and uncorrelated errors, OLS is the Best Linear Unbiased Estimator. But prediction markets violate the constant-variance assumption by definition: near resolution, variance collapses toward zero; far from resolution, variance is high. This heteroscedasticity invalidates Gauss-Markov and causes models to appear overconfident near resolution and underconfident far from it.

**Fix: Generalized/Weighted Least Squares** where each observation is weighted by the inverse of its estimated variance. Near-resolution data points get downweighted; far-from-resolution points get upweighted, calibrating confidence across the full contract lifecycle.

**Robust regression (Generalized M-estimation):** Contested resolutions and oracle failures produce massive outlier observations. Standard OLS treats these as highly informative; robust regression (minimizing loss functions that downweight large residuals) treats them as noise. For systematic models running across hundreds of contracts, this distinction determines whether the edge is stable or the model periodically blows up.

## Phase 5: Value at Risk

VaR answers: what is the maximum loss expected over a given time period at a given confidence level? A 99% one-day VaR of $4,200 means a 1% probability of losing more than $4,200 tomorrow. Three calculation methods, each with distinct prediction market implications:

**Parametric VaR:** Portfolio variance sigma^2_p = w^T Sigma w, then VaR = 2.33 standard deviations for 99% confidence. Fast but assumes normal returns. Near resolution, prediction market return distributions are bimodal (binary outcomes), not fat-tailed -- the normal assumption is structurally wrong and will underestimate true risk by a factor related to how binary the outcome has become.

**Monte Carlo simulation:** Generate 10,000+ synthetic scenarios from estimated covariance structure, calculate P&L for each, sort outcomes. The 100th worst result is the 99% VaR estimate. More appropriate for non-normal prediction market distributions but computationally expensive.

**Historical simulation:** Apply actual historical return sequences to the current portfolio. No distributional assumptions; fat tails captured automatically. Limitation: unprecedented event types have no reference data, understating risk.

**Key practitioner insight (Morgan Stanley lecturer):** "The most dangerous risk is not the risk your model measures. It is the risk your model does not know to look for." Building multiple VaR methods and watching for divergence between them serves as an early warning signal that distributional assumptions may be breaking down.

## Phase 6: GARCH and Volatility Clustering

Volatility (magnitude of price moves) is substantially more predictable than returns themselves. The pattern: after high-volatility periods, more high volatility follows; after low-volatility periods, more low volatility follows. This appears directly in prediction market price data.

**ARCH(p):** sigma^2_t = alpha_0 + alpha_1 * epsilon^2_{t-1} + ... + alpha_p * epsilon^2_{t-p}. Conditional variance is a linear function of past squared residuals. When a major poll drops and creates a large residual, ARCH predicts elevated variance in the next period.

**GARCH(1,1):** sigma^2_t = alpha_0 + alpha_1 * epsilon^2_{t-1} + beta_1 * sigma^2_{t-1}. Three parameters capture the full volatility dynamics. The beta_1 parameter controls how slowly volatility decays after a shock. High beta_1 means volatility persists; low beta_1 means it dies quickly.

**Direct application for market makers:** After a major information event, how long should widened spreads be maintained before returning to normal quoting? The GARCH beta_1 parameter provides this answer mathematically rather than by guesswork. The same fitting process applied to Polymarket political contract data reproduces the clustering pattern seen in traditional financial markets -- the mechanism is identical: information arrives, uncertainty spikes, uncertainty decays as the market absorbs and prices the information.

## Phase 7: Portfolio Theory and the Efficient Frontier

For a Polymarket market maker running positions across dozens of correlated contracts, the portfolio's expected return is spread capture minus adverse selection losses, and its risk is variance of outcomes across all positions simultaneously. The efficient frontier of possible books defines optimal allocation of quoting effort and capital.

**Sharpe ratio:** (Portfolio Return - Risk-Free Rate) / Portfolio Volatility. The tangency portfolio maximizes return per unit of risk.

**Risk Parity:** Allocate based on equal risk contribution rather than expected returns. Each position contributes equally to total portfolio variance. On Polymarket, this naturally reduces exposure to near-resolution contracts (high short-term binary variance) and increases it to longer-dated ones (more predictable pricing dynamics).

**The Millennium Bridge problem:** When enough market makers adopt the same withdrawal logic (e.g., VPIN-based), a single large informed trade triggers all simultaneously. Liquidity disappears instantly and prices gap. The model that works in isolation fails precisely because of how many others copied it. Strategies must be robust to this synchronization effect at institutional scale.

## Phase 8: Factor Models

Factor models compress correlation structure into a small number of underlying drivers: R_i = alpha_i + beta_{i1}*f_1 + ... + beta_{ik}*f_k + epsilon_i.

Instead of estimating the full covariance matrix of 100 Polymarket contracts (5,050 distinct parameters), estimate the covariance of a small number of factors plus 100 individual-specific variances.

**Observable factors for Polymarket:** overall political temperature (aggregate movement across political contracts), category-level factors (move all sports contracts during major events), macroeconomic surprise factors (shift financial prediction markets in correlated ways).

**Statistical factors via PCA:** Eigenvectors of the historical return covariance matrix become factor loadings. The first principal component during election cycles is consistently overall political momentum -- a single number moving dozens of markets.

**Practical implication:** If PCA shows 3 factors explain 80% of total variance, the portfolio is not 100 independent positions but 3 concentrated factor exposures wrapped in 100 contracts. Hedging those 3 factors directly is how institutional desks operate -- more capital efficient, more risk-aware, and more honest about where real exposures sit. Two contracts that look unrelated on the surface may load heavily on the same political factor, and both will move together when that factor is shocked.

## Sources
- [raw/RohOnChain-2028489070394171427.md](../raw/RohOnChain-2028489070394171427.md) -- Complete breakdown of MIT's Financial Mathematics curriculum applied to Polymarket trading, covering all eight phases from linear algebra through factor models. Published March 2, 2026. Engagement: 1,858 likes, 4,685 bookmarks, 689,736 views. Based on MIT's free Financial Mathematics course and inspired by GoshawkTrades' "40 Hours of Lectures Worth a Degree in Quant Trading."

## Related
- [Arbitrage Detection & Mathematical Foundations](arbitrage-detection-mathematical-foundations.md) -- The optimization and arbitrage frameworks (integer programming, Bregman projections, Frank-Wolfe) that build on the mathematical foundations covered here

## Open Questions
- How well does GARCH(1,1) calibrated on Polymarket data predict post-event volatility decay compared to traditional financial assets?
- The article acknowledges covering less than 30% of the MIT course -- derivatives pricing, credit modeling, interest rate theory, and advanced risk frameworks were not addressed. How do these apply to prediction markets?
- The Ross Recovery Theorem (mentioned in Phase 1 via Perron-Frobenius) was deferred to a future article on the Yale lecture series -- has this been published?
- What specific non-Markovian features in Polymarket order flow (Phase 3) have been empirically validated as predictive?
- How should factor model construction adapt during regime changes (e.g., transition from election cycle to non-election period) when the dominant factors shift?
- One commenter noted these quant concepts are essential for market makers but "overkill" for directional bettors -- where is the practical boundary between the two use cases?


---


# Weather Trading & Data-Driven Bots

Weather prediction markets on Polymarket represent a distinct trading niche where publicly available NOAA forecast data creates systematic mispricings against retail participants who rely on intuition or consumer weather apps. Profitable bots exploit the gap between high-confidence meteorological forecasts and market prices, while more sophisticated approaches use LSTM neural networks with Monte Carlo Dropout to generate directional signals across multiple prediction market contracts.

## The Weather Market Opportunity

Polymarket's temperature range markets (e.g., "Will New York exceed 72 degrees F on Saturday?") are frequently mispriced because most participants do not consult NOAA data directly. NOAA (National Oceanic and Atmospheric Administration) provides free, high-precision 24-48 hour forecasts built on satellite data and supercomputer simulations with strong short-term accuracy.

A concrete example from the source: NOAA forecasts New York Saturday temperature at 74-76 degrees F with 94% confidence, but the corresponding Polymarket contract is priced at only $0.11 (implying ~11% probability). A bot buying at $0.11 and selling when the market corrects to $0.45-$0.60 achieves approximately 4x return on what is described as a near-certain outcome.

### Proven Bot Performance

Three named accounts demonstrate the strategy's viability:

| Account | Profit | Strategy |
|---|---|---|
| automatedAItradingbot | +$72,500 | Weather trading only |
| 0x594edB9...c1C11 | +$39,300/month | Pure weather strategy, 80% win rate |
| aboss | +$42,400 | Automated weather bot only |

All three share common characteristics: precise timing, no emotional interference, and fully automated 24/7 operation.

## No-Code Bot Architecture: OpenClaw + Simmer Markets

A complete weather trading bot can be assembled without writing code using three components:

1. **OpenClaw:** A free, open-source AI agent that runs locally and executes tasks autonomously. Acts as the runtime environment for the trading bot.
2. **Simmer Markets:** Developed by @TheSpartanLabs, provides pre-built trading "skills" for Polymarket including weather trading, copy trading, and arbitrage scanning. No coding required -- plug and play.
3. **Telegram:** Serves as the control center for communicating with the bot and receiving status reports.

### Setup Flow

1. Install OpenClaw via terminal (Mac/Linux/Windows PowerShell)
2. Configure with OpenAI Codex (gpt-5.2) as the AI model provider, authenticated via ChatGPT Plus ($20/month)
3. Create a Telegram bot via @BotFather for the communication channel
4. Connect to Simmer Markets with an EVM crypto wallet; fund the agent wallet with USDC.e or POL on Polygon network (recommended starting capital: $100 for testing)
5. Install the Weather Trader skill from Simmer's skill tab
6. Configure trading parameters

### Recommended Configuration Parameters

The source provides specific parameter guidance that most users get wrong by leaving defaults:

- **Entry threshold:** Buy only when temperature range contract price is below $0.15 (market implies <15% probability)
- **Signal condition:** Buy when NOAA gives high confidence but market disagrees
- **Exit threshold:** Sell when price corrects above $0.45 (minimum 3x return)
- **Position size:** Maximum $2 per position for risk control
- **Scan frequency:** Every 2 minutes across 6 major US cities, 24/7 operation

Once configured, the bot pulls NOAA forecast data every 2 minutes, scans all temperature range contracts across 6 cities, and executes when forecast-price mismatches are detected. No manual intervention is required.

## LSTM Neural Network Approach

A more sophisticated approach trains an LSTM-based neural network on 25 years of market data to generate directional predictions across multiple prediction market contracts.

### Model Architecture

The neural network pipeline consists of four layers:

1. **Conv1D:** Finds local patterns in time series data
2. **LSTM:** Captures long-term dependencies in sequential data
3. **MC Dropout:** Measures prediction uncertainty (key differentiator)
4. **Sigmoid:** Outputs a probability between 0 and 1

The model analyzes 38 different indicators across 30 prediction market contracts over a rolling 60-day window. The output is a single number -- e.g., 0.85 means 85% confidence price goes up tomorrow. Training uses strict temporal splits: the model trains on historical data and is tested on future data it never saw during training (2021-2025 held out), preventing data leakage.

### Monte Carlo Dropout as Consensus Filter

Instead of making a single prediction, the model runs 50 forward passes with different dropout masks. This produces a mean (confidence) and standard deviation (uncertainty). The analogy: asking 50 analysts simultaneously. If all 50 say BUY, enter the trade. If half say BUY and half say HOLD, skip.

**Confidence threshold: 70%.** Signals below 70% confidence are ignored. The philosophy is that 3 confident trades per week beat 20 uncertain ones.

### Performance

- Training accuracy: ~59% (modest but sufficient)
- In practice: win rate sometimes reaches 78%
- The strategy buys the top 3 positions daily with the highest predicted probability of going up
- Consistently outperforms random strategies (demonstrated visually in the source against 10 simulated random traders)

The source argues that even 59% accuracy is profitable on prediction markets with 100+ trades per month, drawing the comparison that casinos profit on just a 2-3% edge.

### Time Horizons

The model supports multiple prediction horizons (1-day, 7-day, 30-day) but the demonstrated implementation focuses on 1-day predictions: "Will this prediction market contract resolve YES tomorrow?" The classification target is binary: Target1 = 1 (tomorrow higher, BUY) or Target1 = 0 (tomorrow lower, DON'T BUY).

## NOAA as the Core Data Edge

The fundamental edge in weather trading is the asymmetry between NOAA's forecast quality and the market's pricing sophistication. NOAA's models are based on satellite data and supercomputer simulations, providing high-precision 24-48 hour forecasts that are freely available. Most Polymarket participants price weather contracts using intuition, consumer weather apps, or casual guesses, creating persistent mispricings that automated bots can systematically capture.

## Sources

- [raw/Mikocrypto11-2030499843819368666.md](../raw/Mikocrypto11-2030499843819368666.md) — Step-by-step tutorial for building a no-code weather trading bot using OpenClaw + Simmer Markets + Telegram. Includes specific profitable bot accounts ($72.5k, $39.3k/month, $42.4k), NOAA data edge explanation, and recommended configuration parameters. 643 likes, 1,620 bookmarks, 1.3M views.
- [raw/noisyb0y1-2031661714987454664.md](../raw/noisyb0y1-2031661714987454664.md) — LSTM neural network architecture for prediction market directional signals using 38 indicators across 30 contracts. Covers Conv1D + LSTM + MC Dropout pipeline, 59-78% win rate, and Monte Carlo Dropout as a consensus filter. 1,514 likes, 5,364 bookmarks, 1.1M views.

## Related

- [simulation-and-probability-modeling.md](simulation-and-probability-modeling.md) — Monte Carlo Dropout used in the LSTM approach is a simplified application of the broader Monte Carlo and variance estimation techniques; the production stack described there provides the execution layer these bots would connect to

## Open Questions

- How sustainable is the NOAA data edge as more automated bots enter Polymarket weather markets?
- The noisyb0y1 source claims "25 years of market data" but prediction markets are much newer -- what proxy data was actually used for training?
- No GitHub link was provided in the noisyb0y1 post despite promising "full code on GitHub" -- is the code publicly available?
- What is the latency between NOAA forecast updates and Polymarket price corrections, and how does this constrain the 2-minute scan interval?
- How do the no-code Simmer Markets skills compare in performance to custom-coded bots with direct NOAA API integration?
- Position sizing at $2 maximum per trade seems extremely conservative -- what is the optimal Kelly criterion sizing given the reported win rates?


</knowledge_base>

---

## OUTPUT FORMAT

Structure your response as a single comprehensive design document with clear section headers matching the 8 sections above. For each recommendation:
- State the recommendation clearly
- Provide the reasoning (reference KB articles when applicable)
- Flag confidence level: HIGH (well-supported by data), MEDIUM (reasonable inference), LOW (speculative, needs validation)
- Mark any points where you conducted additional research beyond the KB as [RESEARCH]

Target length: 8,000-15,000 words. Be specific. Avoid generic advice. Name specific tools, numbers, thresholds, and trade-offs.

End with a **CRITICAL PATH** section: the 5 most important decisions that must be made first, in priority order, with your recommendation for each.
