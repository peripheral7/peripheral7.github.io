"""슬라이드에는 하이라이트만 쓰고 태그(wtag)는 붙이지 않는다(사용자 2026-12-15). 아래 WQ 는 어느 슬라이드에 어떤 Word 문제가 걸리는지의 기록.
IA Word 연습문제의 논술형(Essay Questions)과 서술형(Part C Problems; Ch 8은 Part B Problems), 그래프(Graphs)를 덱에 표시한다(사용자 2026-12-15:
"논술형 문제와 서술형 문제를 각각 하이라이트 색을 다르게 해서 강의슬라이드에 강조하거나 추가").
- 제목 줄 오른쪽 태그: Essay 21 (노랑) · Problem 13 (초록) · 그래프(Graphs) 문항은 서술형으로 보고 초록(사용자 2026-12-15 "그래프문항도 서술형으로 고려해서 하이라이트"). 호버 때 Word 문제를 띄우지 않는다(사용자 2026-12-15 "호버시 워드문항 언급은 삭제"): 문제 글은 여기 기록용.
- 본문: {{e|…}} = 논술형이 묻는 내용, {{p|…}} = 서술형 문제가 계산하는 내용(그래프 문항 포함) (kit.t 가 <mark> 로 바꾼다).
{(과목, 장 key, 슬라이드의 짧은 이름): [(종류 'e' | 'p', Word 번호, 문제)]}. 숫자는 Word 파일의 문항 번호(장마다 따로)."""
import html

WQ = {
 # Ch 6
 ('ia', 'c6', 'Map'): [
    ('p', 13, 'Stock and bond funds in three states: expected return, SD, covariance and correlation of each fund.'),
    ('p', 14, 'Funds A and B: covariance; E(r) and σ of 70% A / 30% B; compare σ with the weighted average of the SDs.'),
    ('p', 15, 'Minimum-variance portfolio of A and B: weights, expected return and SD. Is its SD below Fund B’s?'),
    ('p', 19, '(Graphs) Plot five A/B mixes (weight in A 0, 0.25, 0.50, 0.75, 1) and sketch the opportunity set; mark the minimum-variance portfolio and the efficient part.')],
 ('ia', 'c6', 'Index model'): [
    ('p', 18, 'σ_M = 20%. Stock 1 β 1.3, σ(e) 28%; Stock 2 β 0.7, σ(e) 20%: systematic and firm-specific variance, SD, R², diversifiable share, Cov(r1, r2), β and SD of a 50/50 portfolio.'),
    ('e', 21, 'Explain why an investor who holds a single stock bears risk for which the market does not compensate them.')],
 ('ia', 'c6', 'P* and time'): [
    ('p', 16, 'Optimal risky portfolio P* of A and B: weights, E(r), SD and Sharpe ratio; compare with A, B and the minimum-variance portfolio.'),
    ('p', 17, 'A = 4 with P* and T-bills: y*, the share in A, B and T-bills, E(r_C) and σ_C.'),
    ('p', 20, '(Graphs) Draw the CAL through Fund B and the best CAL through P*, and mark the complete portfolio C. Which CAL would every investor choose, and why?'),
    ('e', 22, 'What is the separation property? Why does it matter for asset management, and two reasons it may fail in practice.'),
    ('e', 23, '“Stocks are safe in the long run, because the Sharpe ratio rises with the horizon.” Do you agree? Explain.')],
 # Ch 7
 ('ia', 'c7', 'Beta and SML'): [
    ('p', 15, 'Cov(r_i, r_M) = 0.0288, σ_M = 16%, ρ = 0.6: beta, CAPM required return, and back out σ_i.'),
    ('p', 17, 'Fund 50% A (β 1.1), 30% B (β 0.7), 20% C (β 0.2): portfolio beta and required return; weight needed for β = 1.2 by borrowing at r_f; check the expected return.'),
    ('e', 22, 'Under the CAPM, why is beta — not the standard deviation — the right measure of a stock’s risk?')],
 ('ia', 'c7', 'Three lines'): [
    ('p', 21, '(Graphs) SCL chart of ten months: read α (intercept) and β (slope), interpret β, find the month with the largest firm-specific news, and what tighter dots do to R².')],
 ('ia', 'c7', 'Alpha'): [
    ('p', 14, 'Stock K: $40 today, $43 and a $1.20 dividend expected, β 0.8: forecast HPR, CAPM return, alpha (buy or sell), price that makes alpha zero.'),
    ('p', 16, 'SCL regression output: are α and β significant; systematic and firm-specific variance, total SD; R² and its meaning.'),
    ('p', 20, '(Graphs) r_f 3%, E(r_M) 9%: draw the SML and plot X (β 0.5, 7.0%), Y (β 1.5, 11.0%), Z (β 1.2, 10.2%); each alpha, and buy, sell or hold.')],
 ('ia', 'c7', 'Evidence'): [
    ('p', 18, 'Three-factor loadings 1.2, 0.5, 0.6: required return under FF3 and the CAPM, both alphas, which alpha shows skill.')],
 ('ia', 'c7', 'APT'): [
    ('p', 19, 'A (β 1.0, 12%) and B (β 0.6, 7%), r_f 4%: replicate B’s beta with A and T-bills, the arbitrage trade for $1,000,000, and a two-factor APT return.'),
    ('e', 23, 'Compare the CAPM and the APT: core assumption, who must be rational, number of factors, main weakness. How does arbitrage enforce the APT?')],
 # Ch 8
 ('ia', 'c8', 'Three forms'): [
    ('p', 13, 'Five findings (a 3-day rule, low P/E, directors’ trades, post-earnings drift, an analyst of public filings): which form of the EMH does each contradict?')],
 ('ia', 'c8', 'News'): [
    ('p', 14, '(Graphs) Good news on day 0, correct value change +6%: sketch the CAR path for an efficient market, underreaction and overreaction. Which leaves nothing on the table?')],
 ('ia', 'c8', 'Managers'): [
    ('e', 15, '“So, are markets efficient?” What the evidence supports, what remains unsettled, and the advice for an ordinary investor.')],
 # Ch 9
 ('ia', 'c9', 'Limits'): [
    ('e', 20, '“Many investors are irrational, so prices must be wrong.” Why irrationality alone is not enough, and what else the critique needs.')],
 ('ia', 'c9', 'Evidence'): [
    ('e', 21, 'Evaluate the behavioral critique: the main arguments for it and against it.')],
 ('ia', 'c9', 'Technical'): [
    ('p', 16, '1,500 issues advance on 1,200m shares, 1,000 decline on 1,300m: volume per issue, Trin, and the reading.'),
    ('p', 17, 'One stock (60% weight) +10%, nine others –2%: index return and advances – declines; running A–D line for four days; what it says about the rally.'),
    ('p', 18, 'Ten closes: 4-day moving average for days 4–10, the crossings, buy and sell signals.'),
    ('p', 19, 'Highs and lows 100 → 120 → 110 → 135 → 125 → 150 → 140 → 148 → 132: primary trend, the two events that show the turn, why one is not enough.'),
    ('e', 22, 'Behavioral finance gives a reason for trends. Does that make technical analysis reliable? Use the “patterns in random data” warning.')],
 # Ch 10 (no Problems part)
 ('ia', 'c10', 'Yields'): [
    ('e', 19, 'Coupon rate, current yield and YTM: the difference, and which best measures the return from buying today and holding to maturity.'),
    ('e', 20, 'Reinvestment rate risk: what it is, why it is larger for a 30-year than a 2-year coupon bond, and why a zero avoids it.')],
 ('ia', 'c10', 'Yield curve'): [
    ('e', 21, 'An upward-sloping yield curve: the expectations and liquidity preference readings, and why the data cannot easily separate them.')],
 # Ch 11
 ('ia', 'c11', 'Duration'): [
    ('p', 18, '3-year 10% annual bond at 8%: price with each PV, weights and Macaulay duration, modified duration, estimate vs actual change at 8.5%.'),
    ('p', 19, '18-month 6% semiannual bond at 8%: payments and rate per period, price, duration in periods and years, modified duration.')],
 ('ia', 'c11', 'Convexity'): [
    ('p', 22, '2-year 10% bond at 8%: convexity from a table of t, PV, t² + t; modified duration; yield to 10%, estimate with and without convexity vs actual.'),
    ('e', 25, 'Same price and duration, one with higher convexity: why investors prefer it, whether it is free, and how a callable bond differs.')],
 ('ia', 'c11', 'Immunization'): [
    ('p', 20, '$500,000 owed in 5 years, flat 8%: PV and durations, weights in a 2-year zero and a perpetuity, dollars, face and coupon; surplus at 7% or 9%, against all in the zero.'),
    ('e', 24, 'How immunization works, using price risk and reinvestment risk. Why must an immunized portfolio be rebalanced?')],
 ('ia', 'c11', 'Matching'): [
    ('p', 20, '(c)–(d) Right after purchase the yield moves to 7% or 9%: surplus of the immunized portfolio, and of the all-in-the-zero portfolio.'),
    ('p', 21, 'Pay $50,000, $60,000, $100,000 in years 1–3 with a zero and two coupon bonds: face of each (start with the last), check, cost, and a 1-point rise.')],
 ('ia', 'c11', 'Active'): [
    ('p', 23, 'Horizon analysis: 3-year 8% bond at 7%, forecast 6% for 2-year bonds in one year: price today, forecast price, one-year return split into coupon and price gain.'),
    ('e', 26, 'The five standard bond swaps: for each, what the manager is betting on and the main risk.')],
 # Ch 15 (no Essay part)
 ('ia', 'c15', 'Positions'): [
    ('p', 19, '$60 call ($4) and $60 put ($3): payoff and profit at six prices, and each break-even.'),
    ('p', 20, '$6,000: 100 shares, 1,000 calls, or 100 calls + T-bills: values and returns at four prices; which shows leverage, which insurance.')],
 ('ia', 'c15', 'Strategies'): [
    ('p', 21, 'Covered call: stock bought at $60, write the $66 call for $1.80: profit table, maximum profit, break-even, who uses it.'),
    ('p', 22, 'Straddle: buy the $60 call and $60 put: cost, two break-evens, profit table, when to use it.'),
    ('p', 23, 'Bull spread: buy the $60 call, write the $66 call: net cost, maximum loss and gain, break-even, why not just the call.'),
    ('p', 25, '(Graphs) Protective put: stock at $60, buy the $60 put for $3: table at six prices, then draw stock, put and final position; label the floor and the break-even.'),
    ('p', 26, '(Graphs) Collar: stock at $60, buy the $55 put for $1.20, write the $66 call for $1.80: table, then draw stock, put, written call and the collar; label the floor and the cap.')],
 ('ia', 'c15', 'Exotic'): [
    ('p', 24, 'Month-end prices $48, $55, $62, X = $55: standard, Asian and digital call payoffs, and an ordinary vs quanto call in won.')],
}

NAME = {'e': 'Essay', 'p': 'Problem', 'g': 'Graph'}


def wtag(course, ch, short):
    """제목 줄 오른쪽 태그: 종류마다 하나(번호를 모아서)"""
    qs = WQ.get((course, ch, short))
    if not qs: return ''
    out = []
    for k in ('e', 'p', 'g'):
        g = [q for q in qs if q[0] == k]
        if not g: continue
        nos = sorted({n for _, n, _ in g})
        label = NAME[k] + ('s ' if len(nos) > 1 else ' ') + ', '.join(str(n) for n in nos)
        out.append(f'<span class="wq w{k}">{label}</span>')
    return '<span class="wqs">' + ''.join(out) + '</span>'
