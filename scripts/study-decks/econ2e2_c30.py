from econ_kit import *

# 강의 예: 옥수수 경제
Y, M0, P0 = 800, 2000, 5
V = P0 * Y / M0
M1 = M0 * 1.05; P1 = M1 * V / Y; P1b = M1 * V / 824
# 세금 왜곡 예
aft = lambda nom, inf, tax: nom * (1 - tax) - inf


def add(d):
    d.ch('c30', 'Ch 30', 'Money Growth and Inflation')
    d.add('Map', 'Why prices rise when money grows', '화폐 증가와 인플레이션',
      tree(('Inflation in the long run', '화폐수량설: 통화량이 물가를 정한다'), [
        ('Value of money', '화폐의 가치 1/P', [
            ('Money supply', 'Fixed by the central bank: a vertical line'),
            ('Money demand', 'A higher P means more money is needed to buy things'),
            ('Equilibrium', 'P adjusts. Double M and the value of money halves')]),
        ('Classical theory', '고전학파의 두 명제', [
            ('Classical dichotomy', 'Nominal and real variables can be studied apart'),
            ('Monetary neutrality', 'Money changes nominal variables, ==not real ones==')]),
        ('Quantity equation', '교환방정식', [
            ('[[M × V = P × Y]]', 'V is stable and Y is set by resources, so M moves P'),
            ('Velocity', '[[V = P × Y ÷ M]]: how often a dollar changes hands')]),
        ('What follows', '귀결', [
            ('Hyperinflation', 'Above 50% a month, always from printing money'),
            ('Inflation tax', 'Printing money taxes everyone who holds it'),
            ('Fisher effect', 'The nominal interest rate moves one for one with inflation')]),
        ('Costs of inflation', '인플레이션의 비용', [
            ('Even when expected', 'Shoeleather, menu, relative prices, taxes, confusion'),
            ('When unexpected', 'Wealth moves between debtors and creditors')]),
      ], w0=180, w1=260, w2=260, lp=5))

    md = lambda x: 500 / x
    c = Chart(680, 380, (0, 2600), (0, 1.12), l=64, r=96, top=40, b=58)
    c.axes([(1000, '$1,000'), (2000, '$2,000')], [(1, '1'), (.75, '¾'), (.5, '½'), (.25, '¼')])
    c.raw('<text class="ts" x="4" y="20">Value of money, 1/P</text><text class="ts" x="676" y="20" text-anchor="end">Price level, P</text>')
    c.raw('<text class="ts" x="584" y="372" text-anchor="end">Quantity of money</text>')
    X = c.X(2600)
    for v, a in ((1, '1'), (.75, '1.33'), (.5, '2'), (.25, '4')): c.raw(f'<text class="ts" x="{X + 12}" y="{c.Y(v) + 7}">{a}</text>')
    c.raw(f'<path class="ax" d="M{X} {c.t}V{c.h - c.b}"/>')
    c.line([(1000, 0), (1000, 1.06)], 'ld').line([(2000, 0), (2000, 1.06)], 'la').fn(md, 470, 2550, 'ln')
    c.line([(0, .5), (1000, .5)], 'lh').line([(0, .25), (2600, .25)], 'lh').line([(1000, .5), (2600, .5)], 'lh')
    c.dot(1000, .5).dot(2000, .25, 'fa')
    c.text(1000, 1.06, 'MS_1', 0, -16, 'ts', 'middle').text(2000, 1.06, 'MS_2', 0, -16, 'ta', 'middle').text(2550, md(2550), 'MD', 0, 26, 't3', 'end')
    c.text(1000, .5, 'A', 12, -14, 't3').text(2000, .25, 'B', 12, -14, 'ta')
    arrow(c, 1150, .92, 1850, .92)
    d.add('Value of money', 'Money supply, money demand and the price level', '화폐의 가치로 본 화폐시장',
      cols(str(c), defs([
        ('P and 1/P', 'P is the price of a basket in money. 1/P is the value of a dollar in goods. P = 2: a dollar buys half a basket.'),
        ('Supply', 'Assumed fixed by the central bank, whatever P is.'),
        ('Demand', 'How much wealth people want to hold in liquid form. A lower value of money means more dollars are needed for the same purchases.'),
        ('Injection', 'M doubles from $1,000 to $2,000. The value of money falls from ½ to ¼: ==P doubles from 2 to 4==.'),
        ('How', 'Excess money is spent or lent. Demand for goods rises, the supply of goods does not, so prices rise.')], 120), c='1fr 1fr', mid=True),
      tbl(['Event', 'Curve', 'Value of money', 'Price level'], [
        ['Central bank buys bonds', 'Money supply shifts right', 'Falls', '==Rises=='],
        ['Central bank sells bonds', 'Money supply shifts left', 'Rises', 'Falls'],
        ['Credit cards spread: people need less cash', 'Money demand shifts left', 'Falls', 'Rises']], w=['36%', '28%', '18%', '18%']),
      trap('The vertical axis is 1/P, so a move **down** the axis is a **higher** price level.'))

    d.add('Neutrality', 'The classical dichotomy and monetary neutrality', '고전학파의 이분법과 화폐의 중립성',
      tbl(['', 'Nominal variables', 'Real variables'], [
        ['Measured in', 'Money', 'Physical units'],
        ['Examples', 'Nominal GDP, nominal interest rate, dollar wage W, price level P', 'Real GDP, real interest rate, real wage W/P, relative prices'],
        ['When M doubles', '==All double==', 'None changes']], w=['20%', '42%', '38%']),
      flow([('M doubles', 'The central bank’s choice'), ('Every dollar price doubles', 'CD $15 to $30, pizza $10 to $20, wage too'), ('Relative prices unchanged', '15 ÷ 10 = 30 ÷ 20 = 1.5 pizzas per CD'),
            ('Real wage unchanged', '$15 ÷ $5 = 3 units of output an hour'), ('Output unchanged', 'Same labor and capital employed')]),
      cols(h3('Classical dichotomy', '이분법') + p('The theoretical separation of nominal and real variables. Monetary developments drive the nominal ones.'),
           h3('Monetary neutrality', '중립성') + p('Changes in the money supply do not affect real variables. Most economists accept this ==for the long run==, not the short run.')),
      trap('A relative price is a ratio of two money prices, so it is a **real** variable. So is the real wage.'))

    d.add('Quantity theory', 'M × V = P × Y', '화폐수량설',
      flow([('V is stable', 'Fairly constant over time'), ('M changes', 'Nominal GDP, P × Y, changes by the same %'), ('Y does not respond', 'Set by technology and resources'),
            ('So P changes', 'By the same % as M'), ('Fast money growth', '==Fast inflation==')]),
      tbl(['One good: corn, Y = 800', 'M', 'V', 'P × Y', 'P', 'Inflation'], [
        ['2014', f'${M0:,}', f'{P0} × {Y} ÷ {M0:,} = {V:.0f}', f'${P0 * Y:,}', f'${P0:.2f}', ''],
        ['2015, M up 5%', f'${M1:,.0f}', f'{V:.0f}', f'${M1 * V:,.0f}', f'{M1 * V:,.0f} ÷ {Y} = ${P1:.2f}', f'=={(P1 / P0 - 1) * 100:.0f}%=='],
        ['2015, Y also grows to 824', f'${M1:,.0f}', f'{V:.0f}', f'${M1 * V:,.0f}', f'{M1 * V:,.0f} ÷ 824 = ${P1b:.2f}', f'=={(round(P1b, 2) / P0 - 1) * 100:.0f}%==']],
        num=True, w=['26%', '10%', '20%', '11%', '21%', '12%']),
      cols(h3('Velocity', '화폐유통속도') + p('[[V = P × Y ÷ M]]. Pizza economy: $30,000 of nominal GDP on $10,000 of money gives V = 3. The average dollar is used three times a year.'),
           h3('In growth rates', '증가율로 쓰면') + p('% change in M + % change in V = % change in P + % change in Y. With V constant, inflation is about money growth minus output growth.')),
      trap('Money growth equals inflation only if Y is constant. A growing economy needs some money growth just to keep prices stable.'))

    f = Chart(640, 350, (0, 12), (0, 15), l=58, r=40, top=30, b=58)
    f.axes([(1, '1%'), (10, '10%')], [(3, '3%'), (13, '13%')], 'Inflation rate')
    f.raw('<text class="ts" x="4" y="14">Nominal interest rate</text>')
    f.line([(0, 3), (11.5, 14.5)], 'la').line([(1, 0), (1, 4)], 'lh').line([(10, 0), (10, 13), (0, 13)], 'lh').dot(1, 4).dot(10, 13)
    f.text(3, 1.4, 'Intercept: the real rate, 3%', 0, 0, 'ts').text(1, 4, 'Hannah 4%', 16, 20, '').text(10, 13, 'Miley', -14, -8, '', 'end').text(6.2, 9.2, 'One for one', 12, 18, 'ta')
    d.add('Fisher effect', 'Hyperinflation, the inflation tax and the Fisher effect', '인플레이션 조세와 피셔 효과',
      cols(str(f), defs([
        ('Fisher effect', '[[Nominal rate = real rate + inflation rate]]. Money growth does not move the real rate, so the nominal rate adjusts one for one.'),
        ('Example', 'Both earn a real 3%. Inflation of 1% gives a nominal 4%, inflation of 10% gives 13%.'),
        ('Inflation tax', 'Revenue the government raises by printing money. It falls on everyone who holds money. Under 3% of U.S. revenue.'),
        ('Hyperinflation', 'More than 50% a month. The cause is always excessive money growth, usually to pay for budget deficits.')], 170), c='1fr 1.2fr', mid=True),
      tbl(['Episode', 'Why money was printed', 'Prices doubled every'], [
        ['Hungary, 1945–1946', 'The government used inflation as a tax after the war', '15 hours'],
        ['Zimbabwe, 2007–2008', 'Large budget deficits: Zim$245 per U.S. dollar in August 2007, 26.4 billion in July 2008', '24.7 hours']], w=['26%', '52%', '22%']),
      trap('The Fisher effect is a long-run result about **expected** inflation. A surprise does not have time to enter the nominal rate.'))

    d.add('Costs', 'The costs of inflation', '인플레이션의 비용',
      tbl(['Cost', 'What is lost'], [
        ['Shoeleather costs', 'Resources spent keeping money holdings small: more trips to the bank'],
        ['Menu costs', 'The cost of changing prices more often'],
        ['Relative-price variability', 'Firms change prices at different times, so relative prices are distorted and resources misallocated'],
        ['Tax distortions', 'Taxes fall on nominal income, so inflation raises the tax on saving'],
        ['Confusion and inconvenience', 'The unit of account changes: harder to plan and to compare amounts'],
        ['Arbitrary redistribution', '==Surprise== inflation moves wealth from creditors to debtors, by neither merit nor need']], w=['28%', '72%']),
      tbl(['Tax on interest', 'Inflation', 'Nominal rate', 'After-tax nominal', 'After-tax real'], [
        ['Case 1, tax 25%', '0%', '10%', '7.5%', f'{aft(10, 0, .25):.1f}%'], ['Case 2, tax 25%', '10%', '20%', '15%', f'=={aft(20, 10, .25):.1f}%=='],
        ['Hannah, tax 20%', '1%', '4%', '3.2%', f'{aft(4, 1, .2):.1f}%'], ['Miley, tax 20%', '10%', '13%', '10.4%', f'=={aft(13, 10, .2):.1f}%==']], num=True),
      cols(h3('The inflation fallacy', '오해') + p('“Inflation robs people of purchasing power.” Buyers pay more, but sellers receive more. Wages rise with prices over the long run.'),
           h3('True or false', '참인가') + p('“Inflation hurts borrowers because they pay higher interest”: false. Expected inflation raises the nominal rate, not the real one.')),
      )
