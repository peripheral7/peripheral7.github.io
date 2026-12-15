from kit import *


def price(c, y, T, F=1000):          # 반기 이자
    k, n = y / 2, T * 2
    return c * F / 2 * (1 - (1 + k) ** -n) / k + F / (1 + k) ** n


def add(d):
    d.ch('c10', 'Ch 10', 'Bond Prices and Yields')
    d.add('Map', 'Bond prices and yields', '채권의 가격과 수익률',
      tree(('Bond', '정해진 현금흐름'), [
        ('Contract', '계약', [
            ('Coupon and face', 'Coupon rate is set on face value, fixed for life'),
            ('Invoice price', 'Flat price + accrued interest'),
            ('Embedded options', 'Callable: issuer’s. Puttable, convertible: holder’s')]),
        ('Price', '가격', [
            ('PV of payments', '[[P = C × [1 – (1 + y)^{–T}] ÷ y + F ÷ (1 + y)^{T}]]'),
            ('Price and yield', 'Opposite directions, along a curve')]),
        ('Yield', '수익률', [
            ('Current yield, YTM, YTC', 'Income only, held to maturity, held to the call'),
            ('Realized yield', 'Depends on the reinvestment rate')]),
        ('Time', '시간의 흐름', [
            ('Pull to par', 'Price moves to face value as maturity nears'),
            ('Holding-period return', 'Equals the yield if the yield does not change')]),
        ('Default risk', '부도 위험', [
            ('Rating', 'BBB (Baa) and above: investment grade'),
            ('Default premium', 'Promised yield – expected yield')]),
        ('Yield curve', '수익률 곡선', [
            ('Forward rate', '[[1 + f_n = (1 + s_n)^{n} ÷ (1 + s_{n–1})^{n–1}]]'),
            ('Two readings', 'Expectations, or a liquidity premium')]),
      ], w0=180, w1=280, w2=300, lp=3))

    c = Chart(700, 330, (.04, .14), (500, 1750), l=76, r=110, top=8)
    c.axes([(.04, '4%'), (.06, '6%'), (.08, '8%'), (.1, '10%'), (.12, '12%'), (.14, '14%')], [(1000, '$1,000'), (1500, '$1,500')], 'Market yield', 'Price')
    for T, k in ((30, 'la'), (10, 'ln'), (1, 'ld')): c.fn(lambda y: price(.08, y, T), .04, .14, k)
    c.line([(.04, 1000), (.08, 1000), (.08, 500)], 'lh').dot(.08, 1000)
    c.text(.14, price(.08, .14, 30), '30 years', 10, 4, 'ta').text(.14, price(.08, .14, 10), '10 years', 10, 0, '').text(.14, price(.08, .14, 1), '1 year', 10, 0, 'ts')
    d.add('Price', 'Bond price and yield', '가격과 수익률',
      cols(str(c), h3('Three rules', '8% coupon, semiannual') + defs([
            ('Coupon vs yield', 'Yield above the coupon rate: discount. Below: premium. Equal: par.'),
            ('It is a curve', '10-year bond: yield 8% to 4% adds $327. 8% to 12% takes only $229.'),
            ('Long moves more', 'Yield 8% to 9%: 1 year –0.94%, 10 years –6.50%, 30 years –10.32%.')], 190), c='1.1fr 1fr', mid=True),
      tbl(['8% coupon, 10 years, yield 10%', 'Working', 'Value'], [
        ['Coupons', '$40 × [1 – 1.05^{–20}] ÷ 0.05 = $40 × 12.4622', '$498.49'], ['Face', '$1,000 ÷ 1.05^{20}', '$376.89'],
        ['#sum', 'Flat price', '', '$875.38'], ['Accrued, 40 of 182 days', '$40 × 40 ÷ 182. Invoice price $884.17', '$8.79']], num=True),
      trap('Semiannual: halve the coupon and the rate, double the periods. Accrued interest uses the half-year coupon, $40, not $80.'))

    d.add('Yields', 'Yield measures', '수익률의 종류',
      tbl(['', 'How it is computed', 'What it leaves out', '8% bond at $1,050'], [
        ['{{e|Coupon rate}}', 'Annual coupon ÷ face', 'The price you pay', '8.00%'],
        ['{{e|Current yield}}', 'Annual coupon ÷ price', 'The gain or loss at maturity', '80 ÷ 1,050 = 7.62%'],
        ['{{e|Yield to maturity}}', 'Rate that makes PV of all payments = price, × 2', '{{e|Default, and reinvestment at another rate}}', '3.6436% × 2 = ==7.29%=='],
        ['Yield to call', 'Same, but N to the call date and FV = call price', 'Coupons after the call', 'At $1,150: 6.20%, YTM 6.82%'],
        ['Realized yield', '(Value at horizon ÷ price)^{1/n} – 1', 'Nothing: known only afterwards', 'Depends on reinvestment']],
        w=['16%', '35%', '27%', '22%']),
      cols(h3('Yield order and price', '수익률의 크기 순서') + defs([
            ('Discount bond', 'Coupon rate < current yield < YTM'), ('Par bond', 'All three are equal'), ('Premium bond', 'Coupon rate > current yield > YTM')], 180),
           h3('Reinvestment risk', '재투자 위험') + tbl(['10% bond at par, coupons at', '2-year', '30-year', '30-year zero'], [
            ['8%', '9.91%', '8.73%', '10.00%'], ['12%', '10.09%', '11.35%', '10.00%']], num=True)),
      p('{{e|A longer bond has more coupons, each compounding for longer, so its realized yield moves more. A zero has nothing to reinvest.}} YTM is the best measure of a buy-and-hold return only if coupons are reinvested at the YTM.'),
      trap('If the price is above the call price, expect the yield to call. For YTC, N stops at the call date and FV is the call price.'))

    g = Chart(700, 360, (0, 10), (820, 1180), l=76, r=150, top=8)
    g.axes([(0, '0'), (5, '5'), (10, '10')], [(1000, '$1,000')], 'Years from today', '')
    g.line([(0, 1000), (10, 1000)], 'lh').fn(lambda x: price(.12, .10, 10 - x) if x < 9.99 else 1000, 0, 10, 'la').fn(lambda x: price(.08, .10, 10 - x) if x < 9.99 else 1000, 0, 10, 'ln')
    g.text(.2, 1124.62, '12% coupon: $1,124.62, falls', 10, -24, 'ta').text(.2, 875.38, '8% coupon: $875.38, rises', 10, 26, '').text(10, 1000, 'Face value', 10, 0, 'ts')
    d.add('Time', 'Bond prices over time', '액면가로 수렴',
      cols(str(g), h3('Yield held at 10%', '1년 보유 수익률') + tbl(['', '8% coupon', '12% coupon'], [
            ['Coupons', '$80.00', '$120.00'], ['Price change', '+$7.72', '–$7.72'], ['Price today', '$875.38', '$1,124.62'],
            ['#sum', 'Return', '10.02%', '9.98%']], num=True) + '<div style="height:12px"></div>'
            + p('At an unchanged yield every bond earns that yield. A high coupon is not a high return.'), c='1.15fr 1fr', mid=True),
      h3('Zero-coupon bond', '$1,000 in 30 years at 10%, annual compounding') + tbl(['Years left', '30', '25', '20', '15', '10', '5', '0'], [
        ['Price', '$57.31', '$92.30', '$148.64', '$239.39', '$385.54', '$620.92', '$1,000']], num=True),
      trap('A falling price on a premium bond is not a loss: the higher coupon offsets it.'))

    d.add('Default', 'Default risk and the promised yield', '부도 위험과 약속된 수익률',
      tree(('Yield on risky bonds', ''), [
        ('Rating', '신용등급', [
            ('Investment grade', 'AAA, AA, A, BBB (Moody’s Aaa, Aa, A, Baa)'),
            ('Speculative grade', 'BB (Ba) and below: high-yield, junk'),
            ('BBB to BB', '==Forced selling==: many funds may hold only investment grade')]),
        ('Protection in the indenture', '계약상 보호: 수익률을 낮춘다', [
            ('Sinking fund', 'Part of the issue is retired each year'),
            ('Subordination', 'Limits new debt ranking ahead'),
            ('Other', 'Dividend restrictions, collateral')]),
      ], w0=200, w1=330, w2=230, lp=7),
      cols(tbl(['$1,000 today, 1 year', 'Chance', 'Payoff'], [['Paid in full', '90%', '$1,100'], ['Default', '10%', '$500'], ['#sum', 'Expected payoff', '', '$1,040']], num=True),
           tbl(['Yield', 'Working', ''], [['Promised', '1,100 ÷ 1,000 – 1', '10%'], ['Expected', '1,040 ÷ 1,000 – 1', '4%'], ['#sum', 'Default premium', '10% – 4%', '==6 points==']], num=True)),
      trap('A risky bond’s YTM is its **promised** yield. Part of it is lost on average, because some bonds do default.'))

    s = Chart(600, 330, (0.6, 3.4), (3, 10), l=56, r=130, top=8)
    s.axes([(1, '1'), (2, '2'), (3, '3')], [(5, '5%'), (7, '7%'), (9, '9%')], 'Year', '')
    s.line([(1, 5), (2, 6), (3, 7)], 'ln').line([(1, 5), (2, 7.01), (3, 9.03)], 'la')
    for x, y in ((1, 5), (2, 6), (3, 7)): s.dot(x, y)
    for x, y in ((2, 7.01), (3, 9.03)): s.dot(x, y, 'fa')
    s.text(3, 9.03, 'Forward', 14, 0, 'ta').text(3, 7, 'Spot', 14, 0, 't3').text(2, 7.01, '7.01%', -10, -16, 'ta', 'end')
    d.add('Yield curve', 'The yield curve', '수익률 곡선',
      cols(str(s), h3('From spot to forward', '현물이자율에서 선도이자율로') + defs([
            ('Year 2', '1.06^{2} ÷ 1.05 – 1 = 1.1236 ÷ 1.05 – 1 = ==7.01%=='), ('Year 3', '1.07^{3} ÷ 1.06^{2} – 1 = 9.03%'),
            ('Why', 'Two years at 6% must equal one at 5%, then one at f_2.'),
            ('Shape', 'Rising spot curve: forwards lie above it.')], 100), c='1fr 1.2fr', mid=True),
      tbl(['', 'Expectations hypothesis', 'Liquidity preference'], [
        ['Forward rate', '[[f = E(r)]]', '[[f = E(r) + premium]]'],
        ['f_2 = 7.01% means', 'Next year’s short rate: 7.01%', 'With a 1% premium: 6.01%'],
        ['Rising curve', 'Short rates will rise', 'Only if the slope exceeds the premium'],
        ['Inverted curve', 'Short rates will fall', 'They will fall by more than the premium']], w=['22%', '37%', '41%']),
      trap('{{e|Only the forward rate is observed. Neither the expected rate nor the premium is, so both theories fit the same data.}}', 'Key'))
