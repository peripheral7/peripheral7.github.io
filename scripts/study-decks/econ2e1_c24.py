from econ_kit import *

BASKET = [(2014, 10, 2.00), (2015, 11, 2.50), (2016, 12, 3.00)]          # 강의 예: 피자 4판, 라테 10잔
COST = [4 * p + 10 * l for _, p, l in BASKET]
CPI = [100 * c / COST[0] for c in COST]
INF = [(CPI[i] / CPI[i - 1] - 1) * 100 for i in (1, 2)]
BEEF = {2014: (4, 4), 2015: (5, 5), 2016: (9, 6)}                         # 쇠고기 10, 닭고기 20
bc = lambda y, b=10, c=20: BEEF[y][0] * b + BEEF[y][1] * c
CPI_INF = (bc(2016) / bc(2015) - 1) * 100
OWN_INF = (bc(2016, 5, 25) / bc(2015) - 1) * 100
real = lambda amt, then, now: round(amt * now / then, 2 if amt < 100 else 0)


def add(d):
    d.ch('c24', 'Ch 24', 'Cost of Living')
    d.add('Map', 'Measuring the cost of living', '소비자물가지수와 물가 보정',
      tree(('CPI', '전형적 소비자가 사는 묶음의 값'), [
        ('How it is built', '계산 다섯 단계', [
            ('Fix the basket', 'What the typical consumer buys, from a survey'),
            ('Price the basket', 'Same basket, each year’s prices'),
            ('Index and inflation', '[[100 × cost ÷ base-year cost]], then its percentage change')]),
        ('Why it overstates', '세 가지 편의', [
            ('Substitution bias', 'Buyers move to what became relatively cheaper'),
            ('New goods', 'More variety makes each dollar worth more'),
            ('Quality change', 'Better goods at the same price go unmeasured')]),
        ('CPI and GDP deflator', '두 물가지수의 차이', [
            ('Which goods', 'Consumer goods, imports included, against all domestic output'),
            ('Which basket', 'Fixed, against whatever is produced now')]),
        ('Correcting for inflation', '물가로 보정하기', [
            ('Dollar amounts', '[[Amount × price level today ÷ price level then]]'),
            ('Indexation', 'A law or contract does the correction automatically'),
            ('Real interest rate', '[[Nominal rate – inflation rate]]')]),
      ], w0=150, w1=310, w2=250, lp=8))

    d.add('Calculation', 'Computing the CPI and the inflation rate', 'CPI 바스켓 계산',
      flow([('1 Fix the basket', '4 pizzas, 10 lattes'), ('2 Find the prices', 'Every year, same goods'), ('3 Cost of the basket', 'Prices × basket quantities'),
            ('4 Index', '100 × cost ÷ base-year cost'), ('5 Inflation', '% change in the index')]),
      tbl(['Base year 2014', 'P pizza', 'P latte', 'Cost of basket', 'CPI', 'Inflation'],
          [[str(y), f'${p}', f'${l:.2f}', f'{p} × 4 + {l:.2f} × 10 = ${c:.0f}', f'{x:.0f}', '' if i == 0 else f'=={INF[i - 1]:.0f}%==']
           for i, ((y, p, l), c, x) in enumerate(zip(BASKET, COST, CPI))], num=True, w=['18%', '11%', '11%', '34%', '12%', '14%']),
      tbl(['Basket: 10 lb beef, 20 lb chicken', 'P beef', 'P chicken', 'Cost of basket', 'CPI', 'Inflation'],
          [[str(y), f'${BEEF[y][0]}', f'${BEEF[y][1]}', f'${bc(y)}', f'{100 * bc(y) / bc(2014):.0f}', a] for y, a in ((2014, ''), (2015, '25%'), (2016, f'=={CPI_INF:.0f}%=='))],
          num=True, w=['31%', '11%', '11%', '21%', '12%', '14%']),
      trap('The quantities never change, only the prices. Inflation is the change in the **index**: (175 – 125) ÷ 125 = 40%, not 50 points.'))

    b = Chart(600, 250, (0, 50), (0, 2.4), l=10, r=10, top=6, b=40)
    for y, n, v, cls in ((1.3, 'CPI, fixed basket', CPI_INF, 'fa'), (.25, 'What households bought', OWN_INF, 'b2')):
        b.rect(0, v, y, y + .55, cls).text(0, y + .55, n, 0, -20, 'ts').text(v, y + .28, f'{v:.0f}%', 10, 0, 'ta' if cls == 'fa' else 't3')
    b.text(0, 0, 'Rise in the cost of living, 2015 to 2016', 0, 24, 'ts')
    d.add('Biases', 'Three reasons the CPI overstates inflation', 'CPI의 세 가지 문제',
      tbl(['Problem', 'What happens', 'Why the CPI misses it'], [
        ['Substitution bias', 'Some prices rise faster. Consumers switch toward goods that became relatively cheaper', 'The basket is fixed, so it keeps buying the dearer goods'],
        ['New goods', 'More variety lets people find what suits them: each dollar is worth more', 'A new good is not in the basket until it is revised'],
        ['Unmeasured quality', 'A better product at the same price is a lower price for the same service', 'Quality is hard to measure, so part of it is missed']], w=['20%', '45%', '35%']),
      cols(str(b), h3('Substitution, in numbers', '쇠고기가 $9로 오르자') + defs([
        ('CPI basket', f'10 beef, 20 chicken: $150 to $210, +{CPI_INF:.0f}%.'),
        ('Bought', f'5 beef, 25 chicken: 9 × 5 + 6 × 25 = $195, +{OWN_INF:.0f}%.'),
        ('Size', 'After adjustments the CPI probably still overstates inflation by about 0.5 point a year.'),
        ('It matters', 'Social Security and many contracts have cost-of-living adjustments tied to the CPI.')], 130), c='1fr 1.1fr', mid=True),
      trap('All three push the same way: the measured rise is **larger** than the true rise in the cost of living.'))

    v = Fig(700, 300)
    v.rect(20, 50, 420, 200, 'b0').rect(260, 50, 420, 200, 'b0')
    v.line([(20, 50), (440, 50), (440, 250), (20, 250), (20, 50)], 'ax').line([(260, 50), (680, 50), (680, 250), (260, 250), (260, 50)], 'ax')
    v.text(20, 32, 'CPI: bought by consumers', 't3').text(680, 284, 'GDP deflator: produced domestically', 't3', 'end')
    v.text(140, 138, 'Imported', '', 'middle').text(140, 166, 'consumer goods', '', 'middle').text(140, 204, 'Italian jeans', 'ts', 'middle')
    v.text(350, 138, 'Domestic', '', 'middle').text(350, 166, 'consumer goods', '', 'middle').text(350, 204, 'Frappuccino', 'ts', 'middle')
    v.text(560, 138, 'Domestic', '', 'middle').text(560, 166, 'capital goods', '', 'middle').text(560, 204, 'Tractor', 'ts', 'middle')
    d.add('CPI and deflator', 'Why the CPI and the GDP deflator differ', '이유는 바구니(basket)',
      cols(str(v), tbl(['A price rises for', 'CPI', 'Deflator'], [
        ['Starbucks Frappuccinos', 'Rises', 'Rises'], ['Caterpillar tractors, built in Illinois', 'No', '==Rises=='], ['Armani jeans, imported from Italy', '==Rises==', 'No']], w=['56%', '20%', '24%']),
        c='1.1fr 1fr', mid=True),
      tbl(['Why they differ: ==the BASKET==', 'CPI', 'GDP deflator'], [
        ['Goods covered', 'What a typical consumer buys', 'Everything produced domestically'],
        ['Imported consumer goods', 'In the basket', 'Not in it'],
        ['Capital goods', 'Not in it', 'In the basket, if produced domestically'],
        ['Does the basket change?', '==Fixed==, revised only occasionally', '==Every year==: the goods produced now'],
        ['Formula', '[[100 × cost of basket ÷ cost in base year]]', '[[100 × nominal GDP ÷ real GDP]]']], w=['30%', '35%', '35%']),
      trap('It matters when ==prices change by different amounts==. If every price rises 5%, both rise 5%.', 'BASKET'))

    c = Chart(620, 270, (1982, 2017), (0, 36000), l=20, r=110, top=10, b=40)
    old, new, conv = 9340, 32405, real(9340, 130.7, 237.7)
    c.axes([(1990, '1990'), (2015, '2015')])
    c.line([(1990, old), (2015, new)], 'ln').line([(1990, old), (1990, conv)], 'lh').line([(1990, conv), (2015, new)], 'la')
    c.dot(1990, old).dot(1990, conv, 'fa').dot(2015, new)
    c.text(1990, old, '$9,340', -12, 0, 'ts', 'end').text(1990, conv, f'${conv:,.0f}', -12, 0, 'ta', 'end').text(2015, new, '$32,405', 12, 0, 't3')
    c.text(2003, 12500, 'In dollars of each year', 0, 16, 'ts').text(2001, 25500, 'In 2015 dollars', 0, -22, 'ta', 'end')
    tu = [('Private 4-year', 9340, 32405), ('Public 4-year', 1908, 9410), ('Public 2-year', 906, 3435)]
    d.add('Dollar amounts', 'Comparing dollars from different years', '금액을 오늘의 화폐가치로',
      p('[[Amount in today’s dollars = amount in year T dollars × price level today ÷ price level in year T]]', 'fx'),
      cols(str(c), h3('Minimum wage', '1963년 $1.25는 낮았나') + defs([
        ('Convert', f'$1.25 × 234.6 ÷ 30.9 = ==${real(1.25, 30.9, 234.6):.2f}== in 2013 dollars.'),
        ('Compare', 'The 2013 minimum wage was $7.25: lower in purchasing power than in 1963.')], 110)
        + gap() + h3('Indexation', '물가연동') + p('A dollar amount is indexed when a law or contract corrects it for inflation automatically: COLAs, Social Security, tax brackets.'), c='1fr 1.1fr', mid=True),
      tbl(['Tuition, CPI 130.7 to 237.7', '1990', '1990 in 2015 dollars', '2015', 'Nominal rise', 'Real rise'],
          [[n, f'${a:,}', f'${real(a, 130.7, 237.7):,.0f}', f'${z:,}', f'{(z / a - 1) * 100:.0f}%', f'=={(z / real(a, 130.7, 237.7) - 1) * 100:.1f}%=='] for n, a, z in tu], num=True),
      trap('Multiply by **today’s** index and divide by the old one. Compare only after both amounts are in the same year’s dollars.'))

    r = Chart(640, 330, (0, 13), (-4.5, 11), l=58, r=150, top=10, b=40)
    r.axes(yt=[(9, '9%'), (0, '0%')], xl='Inflation rate', zero=True)
    r.line([(0, 9), (12.5, 9)], 'ln').line([(0, 9), (12.5, -3.5)], 'la').line([(3.5, 0), (3.5, 9)], 'lh').dot(3.5, 5.5, 'fa').dot(9, 0)
    r.text(12.5, 9, 'Nominal 9%', 8, 0, 't3').text(12.5, -3.5, 'Real: below zero', 8, 0, 'ta').text(3.5, 5.5, 'Real 5.5%', 14, -16, 'ta')
    r.text(3.5, 0, '3.5%', 0, 24, 'ts', 'middle').text(9, 0, '9%', 0, -22, 'ts', 'middle')
    d.add('Real interest rate', 'Nominal and real interest rates', '명목이자율과 실질이자율',
      cols(str(r), defs([
        ('Nominal rate', 'Not corrected for inflation. The rate at which the **dollar value** of a deposit or debt grows.'),
        ('Real rate', 'Corrected for inflation. The rate at which its **purchasing power** grows.'),
        ('Formula', '[[Real rate = nominal rate – inflation rate]]'),
        ('Example', 'Deposit $1,000 at 9% while prices rise 3.5%: 9.0 – 3.5 = ==5.5%== more purchasing power.'),
        ('Below zero', 'When inflation exceeds the nominal rate, the deposit buys less than before.')], 150), c='1fr 1.1fr', mid=True),
      tbl(['Who cares about which', 'Looks at', 'Because'], [
        ['The bank statement', 'Nominal rate', 'It shows dollars'],
        ['Savers and borrowers', 'Real rate', 'It shows what the dollars will buy'],
        ['Korea', '3-year Treasury bond yield – CPI inflation', 'CPI inflation 2.5%, 5.1%, 3.6% in 2021–2023 (index 102.5, 107.72, 111.59)']], w=['24%', '34%', '42%']),
      trap('“The real rate measures the change in dollar amounts” is false. Dollars grow at the nominal rate. The real rate is about purchasing power.'))
