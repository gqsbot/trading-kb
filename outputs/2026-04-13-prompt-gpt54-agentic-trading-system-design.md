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
[PASTE THE CONTENTS OF ALL 9 WIKI ARTICLES HERE]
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
