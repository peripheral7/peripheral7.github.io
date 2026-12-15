from kit import *

C = {90: 12.69, 95: 9.25, 100: 6.46, 105: 4.32, 110: 2.77}
P = {90: 1.79, 95: 3.30, 100: 5.46, 105: 8.28, 110: 11.68}
call = lambda x, s: max(s - x, 0)
put = lambda x, s: max(x - s, 0)


def mini(f, knots, w, h, yr, be=(), ticks=(100,), note=None, ghost=None, gk=(), corners=()):
    """만기 이익 그래프. 축은 같은 크기로 맞춘다. corners: 바닥·천장·최대손실이 시작되는 꺾인 점(빨간 점), be: 손익분기점(검은 점)"""
    c = Chart(w, h, (60, 140), yr, l=6, r=6, top=6, b=30)
    c.raw(f'<path class="ax" d="M6 {c.Y(0)}H{w - 6}"/>')
    for k in ticks: c.raw(f'<path class="lh" d="M{c.X(k)} 6V{h - 30}"/><text class="ts" x="{c.X(k)}" y="{h - 4}" text-anchor="{"middle" if len(ticks) == 1 else "end" if k == ticks[0] else "start"}">${k}</text>')
    if ghost: c.line([(s, ghost(s)) for s in sorted({60, 140, *gk})], 'ld')
    c.line([(s, f(s)) for s in sorted({60, 140, *knots})], 'la')
    for x in corners: c.dot(x, f(x), 'fa', 5.5)
    for b in be: c.dot(b, 0, 'fi', 5.5)
    return str(c)


def hv(formula, value):
    """계산식을 보여 주고, 마우스를 올리면 금액이 옅게 뜬다(사용자 2026-12-16). 인쇄에는 금액도 함께. map.css [data-v]"""
    return f'<span data-v="= {value}">{t(formula)}</span>'


def add(d):
    d.ch('c15', 'Ch 15', 'Options Markets')
    d.add('Map', 'Options markets', '옵션',
      tree(('Option', '의무가 아닌 권리'), [
        ('15.1 Contract', '계약', [
            ('Call and put', 'Right to buy at X, right to sell at X'),
            ('Moneyness', 'In, at or out of the money: compare S with X'),
            ('Trading', 'Exchange with a clearinghouse, or over the counter')]),
        ('15.2 Payoff and profit', '만기 손익', [
            ('Four positions', 'Buy or write, call or put: a zero-sum game'),
            ('Against stock', 'Leverage, or insurance')]),
        ('15.3 Strategies', '전략', [
            ('With the stock', 'Protective put, covered call, collar'),
            ('Options only', 'Straddle, bull spread')]),
        ('15.4 Optionlike securities', '옵션이 숨은 증권', [
            ('Bonds', 'Callable: you wrote a call. Convertible: you hold one'),
            ('Warrants', 'A call written by the firm: dilution'),
            ('Loans and equity', 'Limited liability is an option')]),
        ('15.5 Exotic options', '이색옵션', [
            ('Three kinds', 'Asian, currency-translated (quanto), digital')]),
      ], w0=170, w1=330, w2=230, lp=7))

    d.add('Contract', 'The option contract', '콜과 풋, 내가격과 외가격',
      cols(tbl(['', 'Call', 'Put'], [
            ['Buyer has the right to', '==Buy== at X', '==Sell== at X'], ['Writer must, if exercised', 'Sell at X', 'Buy at X'],
            ['Exercised when', 'S > X', 'S < X'], ['Buyer hopes the stock', 'Rises', 'Falls'],
            ['In the money', 'X below S', 'X above S'], ['Higher X means', 'A cheaper call', 'A dearer put'],
            ['Break-even', 'X + premium', 'X – premium']], w=['42%', '29%', '29%']),
        tbl(['X, stock at $100', 'Call', 'Put', 'Call is', 'Put is'], [
            [f'${x}', f'${C[x]:.2f}', f'${P[x]:.2f}', a, b] for x, a, b in ((90, 'in', 'out'), (95, 'in', 'out'), (100, 'at', 'at'), (105, 'out', 'in'), (110, 'out', 'in'))], num=True)
        + '<div style="height:14px"></div>' + p('The $100 call costs $1.00 more than the $100 put: the call buyer pays the $100 later and earns interest meanwhile.'), c='1.1fr 1fr'),
      h3('Trading', '거래') + defs([
        ('American, European', 'American: exercise any time up to expiration. European: only at expiration. American ≥ European.'),
        ('Clearinghouse', 'The OCC is buyer to every writer and writer to every buyer. Writers post margin.'),
        ('Exchange or OTC', 'Standard contracts with a guarantee, or any terms with the other side’s default risk.')], 250),
      trap('One contract is 100 shares: a premium of $4.32 a share costs $432.'))

    W, H, R = 340, 190, (-42, 42)
    def pos(n, svg, g, l, b, v): return f'<div>{svg}<div class="L3" style="margin-top:8px">{n}</div>' + p(v) + '<div style="height:6px"></div>' + p(f'Max gain {g}<br>Max loss {l}<br>Break-even {b}') + '</div>'
    d.add('Positions', 'Basic option positions', '만기 손익',
      '<div class="cols" style="--c:repeat(4,1fr);gap:40px">' +
      pos('Buy a call', mini(lambda s: call(100, s) - 6.46, [100], W, H, R, [106.46]), '==unlimited==', '$6.46', '$106.46', 'Bullish') +
      pos('Write a call', mini(lambda s: 6.46 - call(100, s), [100], W, H, R, [106.46]), '$6.46', '==unlimited==', '$106.46', 'Flat or down') +
      pos('Buy a put', mini(lambda s: put(100, s) - 5.46, [100], W, H, R, [94.54]), '$94.54', '$5.46', '$94.54', 'Bearish') +
      pos('Write a put', mini(lambda s: 5.46 - put(100, s), [100], W, H, R, [94.54]), '$5.46', '$94.54', '$94.54', 'Flat or up') + '</div>',
      h3('{{p|Options against stock}}', '$10,000, 주가별 1년 수익률') + tbl(['Stock price in a year', '$80', '$100', '$110', '$140', 'What it is'], [
        ['100 shares', '–20%', '0%', '+10%', '+40%', 'The benchmark'], ['1,000 calls at $10', '–100%', '–100%', '0%', '+300%', '==Leverage=='],
        ['100 calls + T-bills at 3%', '–7.3%', '–7.3%', '+2.7%', '+32.7%', '==Insurance==']], num=True),
      trap('{{p|Payoff ignores the premium, profit subtracts it.}}'))

    W, H = 276, 150
    def st(n, svg, build, view, prem, rows):
        kv = ''.join(f'<div class="s">{a}</div><div>{b}</div>' for a, b in rows)
        return (f'<div>{svg}<div class="L3" style="margin-top:8px">{n}</div>' + p(build) + '<div style="height:8px"></div>' + p(view)
                + f'<div class="kv">{kv}</div></div>')
    stk = lambda s: s - 100
    c100 = lambda s: call(100, s) - 6.46
    d.add('Strategies', 'Option strategies', '옵션 전략',
      '<div class="cols" style="--c:repeat(5,1fr);gap:24px">' +
      st('Protective put', mini(lambda s: stk(s) + put(100, s) - 5.46, [100], W, H, R, [105.46], (100,), ghost=stk, corners=(100,)),
         '{{p|Stock + buy $100 put, P = $5.46}}', 'Up, but fears a crash. A **floor**.', 'Pays P',
         [('Best', 'unlimited'), ('Worst', hv('X – S_0 – P', '–$5.46')), ('Break-even', hv('S_0 + P', '$105.46'))]) +
      st('Covered call', mini(lambda s: stk(s) + 2.77 - call(110, s), [110], W, H, R, [97.23], (110,), ghost=stk, corners=(110,)),
         '{{p|Stock + write $110 call, C = $2.77}}', 'Flat or a small rise. Income for a **cap**.', 'Earns C',
         [('Best', hv('X – S_0 + C', '+$12.77')), ('Worst', hv('–(S_0 – C), at S_T = 0', '–$97.23')), ('Break-even', hv('S_0 – C', '$97.23'))]) +
      st('Collar', mini(lambda s: stk(s) + put(90, s) - 1.79 + 2.77 - call(110, s), [90, 110], W, H, R, [99.02], (90, 110), ghost=stk, corners=(90, 110)),
         '{{p|Stock + buy $90 put (P = $1.79) + write $110 call (C = $2.77)}}', 'Must protect a value. **Both**.', 'Net C – P, about zero',
         [('Best', hv('X_{call} – S_0 + C – P', '+$10.98')), ('Worst', hv('X_{put} – S_0 + C – P', '–$9.02')), ('Break-even', hv('S_0 – C + P', '$99.02'))]) +
      st('Straddle', mini(lambda s: call(100, s) + put(100, s) - 11.92, [100], W, H, R, [88.08, 111.92], ghost=c100, gk=(100,), corners=(100,)),
         '{{p|Buy $100 call (C = $6.46) + $100 put (P = $5.46)}}', 'A big move, either way.', 'Pays C + P',
         [('Best', 'unlimited'), ('Worst', hv('–(C + P), at S_T = X', '–$11.92')), ('Break-even', hv('X ± (C + P)', '$88.08, $111.92'))]) +
      st('Bull spread', mini(lambda s: call(100, s) - 6.46 + 2.77 - call(110, s), [100, 110], W, H, R, [103.69], (100, 110), ghost=c100, gk=(100,), corners=(100, 110)),
         '{{p|Buy $100 call (C_1 = $6.46), write $110 call (C_2 = $2.77)}}', 'A modest rise, cheaply.', 'Pays C_1 – C_2',
         [('Best', hv('X_2 – X_1 – (C_1 – C_2)', '+$6.31')), ('Worst', hv('–(C_1 – C_2)', '–$3.69')), ('Break-even', hv('X_1 + (C_1 – C_2)', '$103.69'))]) + '</div>',
      tbl(['To find any strategy’s profit', 'Dashed line: the stock alone (first three), the $100 call alone (last two)'], [
        ['1. List the pieces', 'Stock S_T – S_0, with S_0 = $100. Bought option: payoff – premium. Written option: premium – payoff'],
        ['2. Add them', 'At each exercise price and once on either side. The line only bends at an X (red dots)'],
        ['3. Read it', '{{p|Flat on the left: a floor. Flat on the right: a cap. Zero: break-even (black dots)}}']], w=['24%', '76%']),
      trap('A collar gives up the gains above $110 to pay for the floor at $90.', 'Key'))

    d.add('Optionlike', 'Optionlike securities', '옵션이 숨은 증권',
      tbl(['Security', 'Who holds the option', 'Written as', 'Lecture numbers'], [
        ['Callable bond', 'The **issuer** may buy it back: you wrote a call', 'Straight bond – call', '1,050 – 30 = $1,020. Higher yield'],
        ['Convertible bond', '**You** may swap it for shares', 'Straight bond + call', '40 shares: convert above $25. Lower coupon'],
        ['Warrant', '**You** hold a call issued by the firm', 'Call with dilution', '54m ÷ 1.1m = $49.09: gain ==$9.09==, not $10'],
        ['Collateralized loan', 'The **borrower** may walk away', 'Lender: safe loan – put', 'Keeps max(S – 1,050,000, 0)'],
        ['Equity', '**Shareholders** may hand over the firm', 'Call on the firm, X = debt', 'max(V – 50, 0). Debt = safe debt – put']], w=['17%', '31%', '22%', '30%']),
      cols(h3('Equity as a call option', '자기자본 = 회사 자산에 대한 콜') + tbl(['Assets at maturity', 'Equity', 'Debt'], [['$30m', '$0', '$30m'], ['$50m', '$0', '$50m'], ['$80m', '$30m', '$50m']], num=True),
           h3('Risk shifting') + p('Like any option holder, shareholders of a weak firm gain from more risk, and lenders lose.')
           + GAP + h3('Floor value of a convertible') + p('The larger of the straight bond value ($950) and the conversion value (40 × S). The market price is above it, because the right to convert later has value.')),
      trap('Exercising a warrant creates new shares and brings cash into the firm. Exercising a listed call does neither.'))

    q = Chart(560, 250, (90, 120), (-2, 22), l=50, r=130, top=8)
    q.axes([(100, '$100'), (110, '$110')], [(10, '$10'), (20, '$20')], 'Stock at expiration', '')
    q.line([(90, 0), (100, 0), (120, 20)], 'ln').line([(90, 0), (100, 0), (100, 10), (120, 10)], 'la').text(120, 20, 'Standard', 10, 0, 't3').text(120, 10, 'Digital', 10, 0, 'ta')
    d.add('Exotic', 'Exotic options', '이색옵션',
      tbl(['Option', 'What changes', 'Example, X = $100', 'Why use it'], [
        ['{{p|Asian}}', 'Payoff uses the **average** price', '$96, $104, $112: average $104 pays $4, not $12', 'Cheaper, harder to manipulate, fits monthly buyers'],
        ['{{p|Quanto}}', 'Exchange rate is **fixed** today', '$10 at ₩1,400 = ₩14,000, whatever the rate becomes', 'Stock risk without currency risk'],
        ['{{p|Digital}}', 'Pays a **fixed amount** or nothing', '$100.01 pays $10, and $150 also pays $10', 'A yes-or-no view. Found in step-down ELS coupons']], w=['12%', '27%', '34%', '27%']),
      cols(h3('Digital option payoff', '디지털 옵션') + str(q),
           h3('Other listed options', '기초자산이 다른 옵션') + defs([
            ('Stock index', 'Settled in cash: (5,100 – 5,000) × $100 = $10,000.'),
            ('Futures', 'Right to take a long (call) or short (put) futures position.'),
            ('Currency', 'Right to buy or sell at a fixed exchange rate.'),
            ('Interest rates', 'Options on Treasury bonds, notes or bond futures.')], 160), c='1fr 1.15fr'),
      trap('An average moves less than a single price, so an Asian option is worth less than a standard one.', 'Key'))
