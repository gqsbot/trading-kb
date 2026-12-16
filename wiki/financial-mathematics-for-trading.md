---
title: "Financial Mathematics Applied to Prediction Markets"
type: wiki
tags: [financial-math, linear-algebra, stochastic-processes, GARCH, portfolio-theory, VaR, prediction-markets, polymarket]
sources: [raw/RohOnChain-2028489070394171427.md, raw/Mikocrypto11-2127276086677700915.md, raw/0xyanni-2130629574853829062.md, raw/KenilShahh-2130355867245859006.md]
source_count: 4
last_compiled: 2026-12-13
---

# Financial Mathematics Applied to Prediction Markets

In a March 2026 article, @RohOnChain applies topics from MIT's 20+ hour Financial Mathematics course to trading on Polymarket. This page follows the article's eight phases: linear algebra reveals hidden portfolio structure, probability theory exposes why the normal distribution fails for binary markets, stochastic processes describe price dynamics, regression builds prediction models, Value at Risk quantifies downside, GARCH captures volatility clustering, portfolio theory defines optimal allocation, and factor models compress correlated markets into manageable risk exposures. [Source: RohOnChain-2028489070394171427.md]

## Phase 1: Linear Algebra and Portfolio Structure

A portfolio of YES tokens across correlated markets is a matrix. Viewed as a data table, it shows positions. Viewed as a transformation, it reveals how risk propagates through the entire structure simultaneously. [Source: RohOnChain-2028489070394171427.md]

**Eigenvalue decomposition (Av = lambda*v):** Eigenvectors of a correlation matrix across Polymarket contracts identify the underlying risk factors driving correlated price movements. The author says the first eigenvector (highest eigenvalue) during an election cycle will almost always represent overall political sentiment -- one news shift moves everything simultaneously. If eigenvalue decomposition of a 100-contract correlation matrix shows that 3 eigenvectors explain 80% of total variance, apparent diversification across 100 positions is illusory; real exposure is concentrated in 3 unnamed risk factors. [Source: RohOnChain-2028489070394171427.md]

**Singular Value Decomposition (A = U Sigma V^T):** More general than standard diagonalization, SVD works on any matrix. Applied to months of contract price changes, the singular values reveal how many truly independent sources of movement exist. The author says that in practice this number is almost always far smaller than the number of contracts suggests. [Source: RohOnChain-2028489070394171427.md]

**Perron-Frobenius Theorem:** For any matrix with all positive entries, a unique largest real eigenvalue exists with an all-positive corresponding eigenvector. This is the mathematical foundation for the Ross Recovery Theorem, which claims real-world probability beliefs can be recovered directly from observed derivative prices. [Source: RohOnChain-2028489070394171427.md]

## Phase 2: Probability Theory and the Normal Distribution Problem

The normal distribution is structurally wrong for prediction market prices in two ways: it allows negative values (contracts cannot go below zero), and it treats absolute moves equally when percentage moves are what matter (a move from $0.10 to $0.15 is a 50% change; $0.80 to $0.85 is only 6%). [Source: RohOnChain-2028489070394171427.md]

**Log-normal distribution:** The correct foundation, in the author's view, models the logarithm of the price as normally distributed, keeping the price itself positive by construction. Critical warning: the parameters mu and sigma belong to the underlying log process, not to the price itself. Confusing these systematically biases every probability estimate. [Source: RohOnChain-2028489070394171427.md]

**Moment-Generating Function M(t) = E[e^(tX)]:** Uniquely characterizes a probability distribution. If MGFs of a sequence of random variables converge, their distributions converge -- this powers the proofs of the Law of Large Numbers and Central Limit Theorem. [Source: RohOnChain-2028489070394171427.md]

**Law of Large Numbers for trading:** The average of many independent, identically distributed outcomes converges to the expected value. The author concludes that a genuine 4% edge per trade is guaranteed to show up as profit over enough trades: the variance on any single trade is noise, and the expectation over thousands of trades is the signal. The author's point is that rigorous edge estimation matters more than being right on any specific contract. [Source: RohOnChain-2028489070394171427.md]

**Compiler analysis.** The guarantee is only as good as its conditions: trades close to independent, and an edge that is real and stable. The same article says positions on Polymarket are not independent, so the number of trades alone does not secure the profit. [Source: RohOnChain-2028489070394171427.md]

**Central Limit Theorem:** Individual prediction market trades may not be normally distributed, but aggregated returns across many trades over time begin to look normal. Understanding when this aggregation effect kicks in versus breaks down separates models that backtest cleanly from those that survive live conditions. [Source: RohOnChain-2028489070394171427.md]

## Phase 3: Stochastic Processes and Price Dynamics

A stochastic process is a distribution over entire price paths, not just single outcomes. The observed price chart is one realized path; the stochastic process is the invisible object that generated it and every alternative path. [Source: RohOnChain-2028489070394171427.md]

**Random walk and square-root scaling:** Uncertainty grows proportionally to the square root of time. A contract resolving in 28 days carries roughly twice the uncertainty of one resolving in 7 days -- not four times. Spread models that do not account for this square-root scaling systematically misprice time. [Source: RohOnChain-2028489070394171427.md]

**Gambler's ruin formula:** P(hit upper boundary B before lower boundary -A) = A / (A + B). On Polymarket this applies directly when sizing positions near resolution on contracts approaching extreme probabilities -- it quantifies the probability of getting stopped out before a trade pays off. [Source: RohOnChain-2028489070394171427.md]

**Markov property:** The future is independent of the past given the present -- the current price summarizes all market knowledge. This makes models computationally tractable. However, the author says order flow patterns on Polymarket (sequences of aggressive buys before news announcements, thinning liquidity before resolution events) carry predictive information beyond the current price. These are non-Markovian features that pure Markov models miss. Knowing when to trust and when to override the Markov assumption is where systematic edge lives in the order book. [Source: RohOnChain-2028489070394171427.md]

**Martingales and the Optional Stopping Theorem:** A martingale satisfies E[X(t+1) | X_0, ..., X_t] = X_t (no drift, a perfectly fair game). The Optional Stopping Theorem states that no stopping strategy using only past and present information can change the expected outcome. Under the risk-neutral measure, all properly discounted Polymarket prices are martingales by construction. Real edge does not come from clever timing but from better probability estimation -- knowing a contract priced at $0.35 should be at $0.50 based on information the market has not fully absorbed. [Source: RohOnChain-2028489070394171427.md]

## Phase 4: Regression for Prediction Models

**OLS closed form:** beta-hat = (X^T X)^{-1} X^T y. The fitted values are an orthogonal projection of the outcome vector onto the column space of the feature matrix. Signals for prediction markets include polling data, order flow imbalance, historical base rates, market momentum, time to resolution, and correlated market movements. [Source: RohOnChain-2028489070394171427.md]

**Gauss-Markov Theorem:** Under zero-mean residuals, constant variance, and uncorrelated errors, OLS is the Best Linear Unbiased Estimator. But prediction markets violate the constant-variance assumption by definition: near resolution, variance collapses toward zero; far from resolution, variance is high. This changing variance, called heteroscedasticity, invalidates the Gauss-Markov guarantee. A model that ignores it misjudges its own uncertainty at different points in a contract's life. [Source: RohOnChain-2028489070394171427.md]

**Fix: Generalized/Weighted Least Squares** where each observation is weighted by the inverse of its estimated variance. The aim is to calibrate the model's confidence across the full contract lifecycle. [Source: RohOnChain-2028489070394171427.md]

**Compiler analysis.** The article appears to have two directions reversed. It says a model that ignores changing variance is overconfident near resolution and underconfident far from it, and that the fix downweights points near resolution and upweights points far from it. Its own premises imply the opposite. Suppose the true variance is 1 near resolution and 9 far from it, and a model assumes a constant 5. Near resolution the model overstates its uncertainty, so it is underconfident. Far from resolution it understates its uncertainty, so it is overconfident. Inverse-variance weights would be 1 near resolution and 1/9 far from it, so the near-resolution points count more. The article also contradicts itself on the premise: its portfolio section says contracts near resolution have high short-term variance (see Phase 7).

**Robust regression (Generalized M-estimation):** Contested resolutions and oracle failures produce massive outlier observations. Standard OLS treats these as highly informative; robust regression (minimizing loss functions that downweight large residuals) treats them as noise. For systematic models running across hundreds of contracts, this distinction can determine whether the edge is stable or the model periodically blows up. [Source: RohOnChain-2028489070394171427.md]

## Phase 5: Value at Risk

VaR answers: what is the maximum loss expected over a given time period at a given confidence level? A 99% one-day VaR of $4,200 means a 1% probability of losing more than $4,200 tomorrow. Three calculation methods, each with distinct prediction market implications: [Source: RohOnChain-2028489070394171427.md]

**Parametric VaR:** Portfolio variance sigma^2_p = w^T Sigma w, then VaR = 2.33 standard deviations for 99% confidence. Fast but assumes normal returns. Near resolution, prediction market return distributions are bimodal (binary outcomes), not fat-tailed -- the author says the normal assumption is structurally wrong and will underestimate true risk by a factor related to how binary the outcome has become. [Source: RohOnChain-2028489070394171427.md]

**Monte Carlo simulation:** Generate 10,000 synthetic scenarios from estimated covariance structure, calculate P&L for each, sort outcomes. The 100th worst result is the 99% VaR estimate. More appropriate for non-normal prediction market distributions but computationally expensive. [Source: RohOnChain-2028489070394171427.md]

**Historical simulation:** Apply actual historical return sequences to the current portfolio. No distributional assumptions; fat tails captured automatically. Limitation: unprecedented event types have no reference data, understating risk. [Source: RohOnChain-2028489070394171427.md]

**Key practitioner insight (Morgan Stanley lecturer, as quoted by the author):** "The most dangerous risk is not the risk your model measures. It is the risk your model does not know to look for." The author adds that building multiple VaR methods and watching for divergence between them serves as an early warning signal that distributional assumptions may be breaking down. [Source: RohOnChain-2028489070394171427.md]

**Applied example (paired legs):** a tennis wallet's analysis splits match PnL into a locked term, q_pair * (1 - C), and an unhedged remainder, (qA - qB) * (1{A wins} - pA). The remainder is a binary exposure, so a normal-distribution VaR on the pair would misstate it. [Source: Mikocrypto11-2127276086677700915.md; image 2127276086677700915_1.png] See [Tennis In-Play Two-Sided Trading](tennis-in-play-two-sided-trading.md).

## Phase 6: GARCH and Volatility Clustering

Volatility (magnitude of price moves) is substantially more predictable than returns themselves. The pattern: after high-volatility periods, more high volatility follows; after low-volatility periods, more low volatility follows. The author says this appears directly in prediction market price data. [Source: RohOnChain-2028489070394171427.md]

**ARCH(p):** sigma^2_t = alpha_0 + alpha_1 * epsilon^2_{t-1} + ... + alpha_p * epsilon^2_{t-p}. Conditional variance is a linear function of past squared residuals. When a major poll drops and creates a large residual, ARCH predicts elevated variance in the next period. [Source: RohOnChain-2028489070394171427.md]

**GARCH(1,1):** sigma^2_t = alpha_0 + alpha_1 * epsilon^2_{t-1} + beta_1 * sigma^2_{t-1}. The model has three parameters and is built to capture volatility clustering. The beta_1 parameter controls how slowly volatility decays after a shock. High beta_1 means volatility persists; low beta_1 means it dies quickly. [Source: RohOnChain-2028489070394171427.md]

**Direct application for market makers:** After a major information event, how long should widened spreads be maintained before returning to normal quoting? The author's answer is to estimate it from the data with the GARCH beta_1 parameter rather than by guesswork. The MIT lecture fits GARCH(1,1) to exchange rate data. The author says they ran the same fit on major Polymarket political contracts and saw the same clustering, but names no contracts, period, sample size or fitted parameters. Their explanation is that the mechanism is the same: information arrives, uncertainty spikes, then uncertainty decays as the market absorbs and prices the information. [Source: RohOnChain-2028489070394171427.md]

## Phase 7: Portfolio Theory and the Efficient Frontier

For a Polymarket market maker running positions across dozens of correlated contracts, the portfolio's expected return is spread capture minus adverse selection losses, and its risk is variance of outcomes across all positions simultaneously. The efficient frontier of possible books defines optimal allocation of quoting effort and capital. [Source: RohOnChain-2028489070394171427.md]

**Sharpe ratio:** (Portfolio Return - Risk-Free Rate) / Portfolio Volatility. The tangency portfolio maximizes return per unit of risk. [Source: RohOnChain-2028489070394171427.md]

**Risk Parity:** Allocate based on equal risk contribution rather than expected returns. Each position contributes equally to total portfolio variance. On Polymarket, the author says this naturally reduces exposure to near-resolution contracts (high short-term binary variance) and increases it to longer-dated ones (more predictable pricing dynamics). [Source: RohOnChain-2028489070394171427.md]

**The Millennium Bridge problem:** When enough market makers adopt the same withdrawal logic (e.g., VPIN-based), a single large informed trade triggers all simultaneously. Liquidity disappears instantly and prices gap. The model that works in isolation fails precisely because of how many others copied it. Strategies must be robust to this synchronization effect at institutional scale. [Source: RohOnChain-2028489070394171427.md]

## Phase 8: Factor Models

Factor models compress correlation structure into a small number of underlying drivers: R_i = alpha_i + beta_{i1}*f_1 + ... + beta_{ik}*f_k + epsilon_i. [Source: RohOnChain-2028489070394171427.md]

The key assumption, the author says, is that the idiosyncratic (contract-specific) residuals, epsilon_i, are uncorrelated with each other and with the common factors. If that holds, there is no need to estimate the full covariance matrix of 100 Polymarket contracts (5,050 distinct parameters). The author lists what is estimated instead: the covariance of a small number of factors and 100 individual-specific variances. The covariance between any two contracts is then derived from their shared factor exposures. [Source: RohOnChain-2028489070394171427.md]

**Compiler analysis.** That list leaves out the factor loadings (the beta terms, each contract's sensitivity to each factor), which must also be estimated. With 3 factors and 100 contracts, the count is 300 loadings + 6 distinct entries in the factor covariance matrix + 100 residual variances = 406 parameters. That is still far fewer than 5,050.

**Observable factors for Polymarket:** overall political temperature (aggregate movement across political contracts), category-level factors (move all sports contracts during major events), macroeconomic surprise factors (shift financial prediction markets in correlated ways). [Source: RohOnChain-2028489070394171427.md]

**Statistical factors via PCA:** Eigenvectors of the historical return covariance matrix become factor loadings. The author says the first principal component during election cycles is consistently overall political momentum -- a single number moving dozens of markets -- but shows no data for this. A commenter asked how that label is known, and the saved thread shows no answer. [Source: RohOnChain-2028489070394171427.md]

**Practical implication:** If PCA shows 3 factors explain 80% of total variance, the portfolio is not 100 independent positions but 3 concentrated factor exposures wrapped in 100 contracts. The author says hedging those 3 factors directly is how institutional desks operate -- more capital efficient, more risk-aware, and more honest about where real exposures sit. Two contracts that look unrelated on the surface may load heavily on the same political factor, and both will move together when that factor is shocked. [Source: RohOnChain-2028489070394171427.md]

## Two Applications from Late-2026 Sources

**Inventory-aware quoting (Avellaneda–Stoikov, 2008).** The maker's center price is mid − q × γ × σ² × τ, so quotes move away from the side already held. For a binary contract held to settlement, the risk is |q| × √(p × (1 − p)): for 1,000 shares, $500 at 50¢ and $218 at 95¢. [Source: 0xyanni-2130629574853829062.md] This is the bimodal outcome described under Value at Risk in its simplest form. The standard deviation is smaller at 95¢, yet the single possible loss is 95¢ against a gain of 5¢, so it understates the tail. The worked example is in [Quoting Mechanics for a Polymarket Maker](quoting-mechanics-for-makers.md).

**Variance that collapses near settlement.** A model for 5-minute Bitcoin markets prices P(Up) as F(m ÷ s): `m` is the distance of the expected settlement price from the strike, `s` its uncertainty, and F a fat-tailed Student-t distribution. Volatility is a blend of a fast and a slow weighted average of one-minute returns. Most of the work is in `s`, which shrinks slowly for four minutes and collapses in the last one as the 60-second settlement average fills in. [Source: KenilShahh-2130355867245859006.md] This is the changing variance that Phase 4 says breaks ordinary regression, handled by modeling it directly.

## Sources
- [raw/RohOnChain-2028489070394171427.md](../raw/RohOnChain-2028489070394171427.md) -- Selected topics from MIT's Financial Mathematics course applied to Polymarket trading, in eight phases from linear algebra through factor models; the author says it covers less than 30% of the course. Published March 2, 2026. Engagement: 1,858 likes, 4,685 bookmarks, 689,736 views. Based on MIT's free Financial Mathematics course and inspired by GoshawkTrades' "40 Hours of Lectures Worth a Degree in Quant Trading."
- [raw/Mikocrypto11-2127276086677700915.md](../raw/Mikocrypto11-2127276086677700915.md) -- PnL decomposition for paired binary legs (equation 2 of the attached image)
- [raw/0xyanni-2130629574853829062.md](../raw/0xyanni-2130629574853829062.md) -- Avellaneda–Stoikov formula and settlement risk for binaries; the post carries Polymarket referral links
- [raw/KenilShahh-2130355867245859006.md](../raw/KenilShahh-2130355867245859006.md) -- Digital-option model with collapsing variance

## Related
- [Arbitrage Detection & Mathematical Foundations](arbitrage-detection-mathematical-foundations.md) -- The optimization and arbitrage frameworks (integer programming, Bregman projections, Frank-Wolfe) that build on the mathematical foundations covered here
- [Tennis In-Play Two-Sided Trading](tennis-in-play-two-sided-trading.md) -- Locked-plus-remainder PnL decomposition of a two-leg binary position
- [Order Caps Choose the Price Band](order-caps-choose-the-price-band.md) -- Per-order caps on binary payoffs: the reachable price band [Source: generated exploration 2026-12-04]
- [Quoting Mechanics for a Polymarket Maker](quoting-mechanics-for-makers.md) -- The inventory formula with a worked example
- [Short-Cycle Crypto Markets](short-cycle-crypto-markets.md) -- How the variance model scored against the order book
- [Simulation & Probability Modeling for Prediction Markets](simulation-and-probability-modeling.md) -- Simulating the prices these formulas describe
- [Polymarket Making & Trading Strategies](polymarket-trading-strategies.md) -- Where the sizing and inventory theory is applied

## Open Questions
- How well does GARCH(1,1) calibrated on Polymarket data predict post-event volatility decay compared to traditional financial assets?
- The article acknowledges covering less than 30% of the MIT course -- derivatives pricing, credit modeling, interest rate theory, and advanced risk frameworks were not addressed. How do these apply to prediction markets?
- The Ross Recovery Theorem (mentioned in Phase 1 via Perron-Frobenius) was deferred to a future article on the Yale lecture series -- has this been published?
- What specific non-Markovian features in Polymarket order flow (Phase 3) have been empirically validated as predictive?
- How should factor model construction adapt during regime changes (e.g., transition from election cycle to non-election period) when the dominant factors shift?
- One commenter noted these quant concepts are essential for market makers but "overkill" for directional bettors -- where is the practical boundary between the two use cases?
- How should γ in the inventory formula be fitted for a contract whose volatility falls to zero at a known time? The same question applies to k, which measures how fast fills drop as a quote moves away from the center price, in the companion [spread-width formula](quoting-mechanics-for-makers.md).
