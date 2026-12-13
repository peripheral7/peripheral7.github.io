from kit import *


def bond(c, y, T, F=100):            # 연 이자
    cf = [(t, c * F + (F if t == T else 0)) for t in range(1, T + 1)]
    P = sum(v / (1 + y) ** t for t, v in cf)
    D = sum(t * v / (1 + y) ** t for t, v in cf) / P
    C = sum((t * t + t) * v / (1 + y) ** t for t, v in cf) / P / (1 + y) ** 2
    return P, D, C


P30, D30, C30 = bond(.08, .08, 30)
assert (round(D30 / 1.08, 2), round(C30, 1)) == (11.26, 212.4)


def add(d):
    d.ch('c11', 'Ch 11', 'Managing Bond Portfolios')
    d.add('Map', 'Measure rate risk, then remove it or use it', '금리위험: 재고, 없애고, 이용한다',
      tree(('Interest rate risk', '금리위험'), [
        ('Measure: duration', '듀레이션', [
            ('Macaulay D', '[[D = Σt × w_t]]: the average date the money arrives'),
            ('Modified D*', '[[D* = D ÷ (1 + y)]], [[ΔP/P ≈ –D* × Δy]]')]),
        ('Refine: convexity', '볼록성', [
            ('Correction', '[[+ ½ × C × (Δy)^{2}]], always added'),
            ('Negative convexity', 'Callable bonds and MBS at low yields')]),
        ('Passive management', '소극적 운용', [
            ('Immunization', 'Set D = horizon: two risks cancel'),
            ('Cash-flow matching', 'Pay each bill with its own bond'),
            ('Indexing', 'Copy a bond index by cells')]),
        ('Active management', '적극적 운용', [
            ('Five swaps', 'Substitution, spread, rate, yield, tax'),
            ('Horizon analysis', 'Forecast the yield, reprice, compare returns'),
            ('Contingent immunization', 'Active until the trigger value, then immunize')]),
      ], w0=190, w1=310, w2=300, lp=8))

    w = [72.73, 66.12, 811.42]
    b = Chart(560, 250, (.4, 3.6), (0, 950), l=10, r=10, top=20, b=62)
    for i, v in enumerate(w, 1):
        b.rect(i - .28, i + .28, 0, v, 'b1').text(i, v, f'${v}', 0, -18, '', 'middle').text(i, 0, f'Year {i}', 0, 20, 'ts', 'middle')
    x = b.X(2.7774); y0 = b.Y(0)
    b.raw(f'<path class="fa" d="M{x} {y0 + 34}l-10 18h20z"/><text class="ta" x="{x - 18}" y="{y0 + 52}" text-anchor="end">D = 2.78 years</text>')

    def dm(c, T): return bond(c, .08, T)[1]
    m = Chart(660, 250, (0, 60), (0, 20), l=46, r=150, top=8)
    m.axes([(0, '0'), (20, '20'), (40, '40'), (60, '60')], [(13.5, '13.5')], 'Maturity', 'Duration')
    m.line([(0, 0), (20, 20)], 'ld').line([(T, dm(.03, T)) for T in range(1, 61)], 'la').line([(T, dm(.15, T)) for T in range(1, 61)], 'ln').line([(0, 13.5), (60, 13.5)], 'lh')
    m.text(20, 20, 'Zero: D = maturity', 8, 4, 'ts').text(60, dm(.03, 60), '3% coupon', 8, -8, 'ta').text(60, dm(.15, 60), '15% coupon', 8, 16, '').text(60, 13.5, '', 0, 0)
    d.add('Duration', 'Duration: when the money arrives', '듀레이션: 돈이 평균적으로 들어오는 시점',
      cols(h3('3 years, 8% coupon, yield 10%') + str(b), h3('What makes it longer', '돈이 늦게 들어올수록 길다') + str(m), c='1fr 1.15fr'),
      tbl(['Duration rises with', 'Because', 'Years'], [
        ['Lower coupon', 'Less money arrives early', '12%, 8%, 4%: 2.70, 2.78, 2.88'],
        ['Longer maturity', 'Face value arrives later', '3, 10, 30 years: 2.78, 7.04, 10.65'],
        ['Lower yield', 'Distant payments keep more value', '14%, 10%, 6%: 6.63, 7.04, 7.45']], w=['24%', '40%', '36%']),
      p('**Zero**: D = maturity. **Perpetuity**: (1 + y) ÷ y, so 13.5 years at 8% and 11 at 10%. **Portfolio**: value-weighted average of D.'),
      trap('Use D* = D ÷ (1 + y) for the price change, not Macaulay D. Semiannual: divide by 1 + y/2, with D in years.'))

    pr = lambda y: bond(.08, y, 30)[0] / P30 * 100 - 100
    c = Chart(700, 400, (.04, .12), (-50, 80), l=70, r=60, top=8)
    c.axes([(.04, '4%'), (.06, '6%'), (.08, '8%'), (.1, '10%'), (.12, '12%')], [(0, '0%'), (50, '+50%')], 'Yield', 'Price change')
    c.fn(lambda y: -11.26 * (y - .08) * 100, .04, .12, 'ld').fn(pr, .04, .12, 'la').dot(.08, 0)
    c.text(.045, pr(.045), 'Actual price', 16, 0, 'ta').text(.105, -28, 'Duration line', -20, 30, 'ts', 'end').line([(.04, 0), (.08, 0), (.08, -50)], 'lh')
    d.add('Convexity', 'Convexity corrects the duration line', '볼록성: 직선과 곡선의 차이',
      cols(str(c), h3('30-year 8% bond', 'D* 11.26, C 212.4') + tbl(['Yield', 'Duration', '+ Convexity', 'Actual'], [
            ['8% to 6%', '+22.52%', '+26.76%', '+27.53%'], ['8% to 7%', '+11.26%', '+12.32%', '+12.41%'],
            ['8% to 9%', '–11.26%', '–10.20%', '–10.27%'], ['8% to 10%', '–22.52%', '–18.27%', '–18.85%']], num=True)
            + '<div style="height:12px"></div>' + p('Duration alone overstates losses and understates gains. The error grows with the size of Δy.'), c='1.05fr 1fr', mid=True),
      cols(h3('Same duration, more convexity', '볼록성이 큰 채권') + p('Gains more when yields fall, loses less when they rise. Barbell C 163.8 against bullet C 94.3, both D = 10. **Not free**: it sells at a higher price, that is, a lower yield.'),
           h3('Negative convexity', '음의 볼록성') + p('A callable bond’s price is capped near the call price. Small gains when rates fall, full losses when they rise, so it must offer a higher yield.')),
      trap('The convexity term is added whether yields rise or fall, because (Δy)^{2} is always positive.'))

    d.add('Immunization', 'Immunization: two risks that cancel', '면역화: 가격위험과 재투자위험의 상쇄',
      tbl(['6-year 8% bond, D = 4.99, owed in 5 years', 'Coupons + interest', 'Bond sold', 'Total'], [
        ['Rates fall to 7%', '$4,600.59', '$10,093.46', '$14,694.05'],
        ['Rates stay at 8%', '$4,693.28', '$10,000.00', '$14,693.28'],
        ['Rates rise to 9%', '$4,787.77', '$9,908.26', '$14,696.03']], num=True),
      flow([('D > horizon', 'Price risk dominates: a rise in rates hurts'), ('D = horizon', '==Price and reinvestment risk cancel=='), ('D < horizon', 'Reinvestment risk dominates: a fall in rates hurts')], par=True),
      h3('Immunizing with two bonds', '$1,000,000 owed in 6 years, y = 10%') + tbl(['Step', 'Formula', 'Working', 'Result'], [
        ['Amount to invest', 'PV of the obligation', '1,000,000 ÷ 1.10^{6}', '$564,473.93'],
        ['Durations', 'Zero: maturity. Perpetuity: (1 + y) ÷ y', '3 and 1.10 ÷ 0.10', '3 and 11'],
        ['Weights', '[[w × D_1 + (1 – w) × D_2 = horizon]]', '3w + 11(1 – w) = 6', '==62.5%== zero, 37.5%'],
        ['What to buy', 'Dollars, then face value or coupon', '352,796.21 × 1.10^{3}', 'Face $469,571.75']], w=['17%', '36%', '25%', '22%']),
      trap('Match **duration**, not maturity, to the horizon. Rebalance: as time passes, D falls more slowly than the horizon, and yields change D too.'))

    d.add('Matching', 'Three passive strategies compared', '소극적 전략 비교',
      tbl(['', 'Immunization', 'Cash-flow matching', 'Indexing'], [
        ['What is matched', 'One number: duration', 'Every payment, date by date', 'The risk of a bond index'],
        ['Rate risk left', 'Small, if rebalanced', 'None', 'The same as the index'],
        ['Rebalancing', 'Needed', 'Not needed', 'As bonds leave the index'],
        ['Difficulty', 'Approximate. D drifts', 'Exact bonds are costly or missing', 'Thinly traded bonds, so use cells']], w=['17%', '26%', '28%', '29%']),
      h3('Dedication: start from the last payment', '$100,000 a year for 3 years') + tbl(['Year', 'Still needed', 'Face to buy', 'Its coupon also pays'], [
        ['3 (8% bond)', '100,000', '100,000 ÷ 1.08 = $92,592.59', '$7,407.41 in years 1 and 2'],
        ['2 (6% bond)', '100,000 – 7,407.41', '92,592.59 ÷ 1.06 = $87,351.50', '$5,241.09 in year 1'],
        ['1 (zero)', '100,000 – 7,407.41 – 5,241.09', '$87,351.50', '']], num=True),
      p('**Test of immunization.** Yield jumps from 10% to 9% or 11%: the immunized portfolio stays $1,526 or $1,140 above the obligation. All in the 3-year zero: $16,114 short, or $14,714 over, which is a bet on rates.'),
      trap('[[Face_T = Need_T ÷ (1 + c_T)]], because the last bond pays its own final coupon too.'))

    d.add('Active', 'Active management: five swaps and a floor', '적극적 운용',
      tbl(['Swap', 'Trade', 'Bet', 'Main risk'], [
        ['Substitution', 'Sell a bond, buy a near-identical one yielding more', 'A temporary mispricing', 'It is cheap for a reason'],
        ['Intermarket spread', 'Move between sectors: Treasuries to corporates', 'The spread returns to normal', 'It widens further'],
        ['Rate anticipation', 'Lengthen D if rates will fall, shorten if they rise', 'Your rate forecast', 'Rates go the other way'],
        ['Pure yield pickup', 'Move into a higher-yield, longer bond', 'No forecast, just income', 'Small rise wipes out the income'],
        ['Tax swap', 'Sell at a loss, buy a similar bond', 'The loss cuts taxes', 'Wash-sale rule, 30 days']], w=['18%', '37%', '22%', '23%']),
      cols(h3('Horizon analysis', '20-year 10% bond, yield 9% to 8% in 2 years') + tbl(['Step', 'Value'], [
            ['Price today, in 2 years', '$1,091.29, $1,187.44'], ['Coupons with 7% interest', '$207.00'], ['#sum', '2-year return', '27.8%, or 13.0% a year']], num=True),
           h3('Contingent immunization', '$10m, floor $11m in 2 years') + p('[[Trigger = Floor ÷ (1 + r)^{T}]]. Manage actively while the portfolio is above it, immunize the moment it is touched.') + '<div style="height:12px"></div>'
           + tbl(['Rate', '8%', '10%', '12%'], [['Trigger today', '$9.43m', '$9.09m', '$8.77m']], num=True)),
      trap('Two swaps bet on mispricing, one on rates, one reaches for income, one saves tax.', 'Key'))
