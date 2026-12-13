from econ_kit import *

PZ = [(2014, 10, 400, 2.00, 1000), (2015, 11, 500, 2.50, 1100), (2016, 12, 600, 3.00, 1200)]   # 강의 예: 피자와 라테
NOM = [p * q + lp * lq for _, p, q, lp, lq in PZ]
REAL = [PZ[0][1] * q + PZ[0][3] * lq for _, p, q, lp, lq in PZ]
DEF = [100 * n / r for n, r in zip(NOM, REAL)]
pct = lambda a, b: f'{(b / a - 1) * 100:.1f}%'


def add(d):
    d.ch('c23', 'Ch 23', 'GDP')
    d.add('Map', 'Measuring a nation’s income', '국내총생산: 총소득 = 총지출',
      tree(('GDP', '한 나라 안에서 일정 기간 생산된 최종재의 시장가치'), [
        ('Definition', '정의: 단어마다 포함과 제외가 갈린다', [
            ('Market value', 'One unit for everything. Housework for yourself has no price: out'),
            ('Final', 'Intermediate goods are already inside the final price'),
            ('Produced', 'This period only. Used goods and last year’s output: out'),
            ('Within a country', 'By anyone located there, citizen or foreigner')]),
        ('Components', '지출 구성', [
            ('C', 'Household spending, except new housing'),
            ('I', 'Business capital, new housing, inventory'),
            ('G', 'Government purchases, ==not transfer payments=='),
            ('NX', 'Exports – imports')]),
        ('Real and nominal', '물가 효과 걷어내기', [
            ('Nominal GDP', 'Current prices: moves with prices and quantities'),
            ('Real GDP', 'Base-year prices: moves with quantities only'),
            ('GDP deflator', '[[100 × nominal ÷ real]]: the overall price level')]),
        ('Other measures', '다른 소득 지표', [
            ('GNP to disposable income', 'Whose income, after depreciation, after taxes')]),
        ('Well-being', '후생', [
            ('Real GDP per capita', 'The main indicator, though it misses leisure and the environment')]),
      ], w0=170, w1=300, w2=270, lp=5))

    f = Fig(700, 372)
    f.box(0, 146, 160, 80, 'Firms').box(540, 146, 160, 80, 'Households')
    f.box(232, 18, 236, 84, 'Markets for', 'goods and services').box(232, 270, 236, 84, 'Markets for', 'factors of production')
    f.arrow([(620, 146), (620, 60), (468, 60)]).arrow([(232, 60), (80, 60), (80, 146)])
    f.arrow([(80, 226), (80, 312), (232, 312)]).arrow([(468, 312), (620, 312), (620, 226)])
    f.text(544, 46, 'Spending', 'ts', 'middle').text(156, 46, 'Revenue', 'ts', 'middle')
    f.text(96, 262, 'Wages, rent,', 'ts').text(96, 288, 'profit', 'ts').text(604, 288, 'Income', 'ts', 'end')
    f.text(350, 194, 'Every flow equals GDP', 'ta', 'middle')
    d.add('Definition', 'What GDP counts', '정의와 경제순환모형',
      cols(str(f) , defs([
        ('Market value', 'Goods are added up at their prices. No market price, no entry: housework, most illegal sales.'),
        ('Final', 'For the end user. Counting intermediate goods as well would count them twice.'),
        ('Goods and services', 'Tangible goods and intangible services alike.'),
        ('Produced', 'Currently produced. A used car or last year’s computer adds nothing now.'),
        ('Within a country', 'Inside the borders, whoever owns the firm.'),
        ('In a period', 'A year or a quarter.')], 215), c='1fr 1.05fr', mid=True),
      cols(h3('Why income equals spending', '소득 = 지출') + p('Every dollar a buyer spends is a dollar of income for a seller. So GDP can be added up as spending, revenue, factor payments or income.'),
           h3('What the diagram leaves out', '생략된 것') + p('The government (taxes, purchases), the financial system (savers to borrowers) and the foreign sector.')),
      trap('Homeowners: the **imputed rent** is in C. The purchase price of an existing house and mortgage payments are not in GDP.'))

    b = Fig(700, 190)
    for y, n, v, nx in ((30, 'Korea 2023', (49.9, 32.1, 17.6), 'NX +0.3'), (112, 'U.S. 2015', (68.4, 16.8, 17.7), 'NX –2.9')):
        f_ = 4.6
        hbar(b, 130, y, 100 * f_, 46, [(v[0], 'b1', f'C {v[0]}'), (v[1], 'b2', f'I {v[1]}'), (v[2], 'b0', f'G {v[2]}')], 100)
        b.text(118, y + 30, n, '', 'end').text(130 + sum(v) * f_ + 10, y + 30, nx, 'ts')
    b.text(130, 182, 'Share of GDP, %', 'ts')
    d.add('Components', 'Y = C + I + G + NX', '지출 구성',
      tbl(['Component', 'Counts', 'Does not count'], [
        ['C Consumption', 'Household spending on goods and services. Rent, and imputed rent for owners', 'Purchases of new housing'],
        ['I Investment', 'Business structures, equipment, intellectual property. New housing. Inventory accumulation', 'Stocks, bonds and other financial assets'],
        ['G Government purchases', 'Goods and services bought at every level of government, education included', 'Transfer payments: Social Security, unemployment benefits'],
        ['NX Net exports', 'Exports: foreign spending on domestic output', 'Imports: the part of C, I and G made abroad, subtracted']], w=['23%', '46%', '31%']),
      cols(str(b), h3('Reading the shares', '한국과 미국') + defs([
        ('Korea', 'C is half of GDP and I almost a third. Exports 41.5% and imports 41.2% nearly cancel.'),
        ('U.S.', 'C is over two thirds. Imports exceed exports, so NX is negative.'),
        ('Size', 'Korea’s nominal GDP in 2023: 2,401 trillion won.')], 90), c='1.15fr 1fr', mid=True),
      trap('Imports are subtracted because they are already inside C, I or G. Subtracting them leaves only domestic production.'))

    d.add('Cases', 'Which component moves?', '거래별 분류 연습',
      tbl(['Transaction', 'C', 'I', 'NX', 'GDP', 'Why'], [
        ['Dinner at a restaurant, $300', '+300', '', '', '+300', 'A final service'],
        ['Laptop for a business, made in China, $1,200', '', '+1,200', '–1,200', '0', 'Not produced here'],
        ['Business buys last year’s model from a local maker, $800', '', '+800 – 800', '', '0', 'Capital up, inventory down'],
        ['GM builds $500m of cars, consumers buy $470m', '+470', '+30', '', '+500', 'Unsold cars are inventory investment'],
        ['Next year, 2 of 3 cars left in inventory are sold', '+2 cars', '–2 cars', '', '0', 'Produced last year'],
        ['A newly built house is bought', '', '+', '', '+', 'New housing is investment'],
        ['An existing house is bought', '', '', '', '0', 'Only its imputed rent enters C'],
        ['Egyptian firm buys a cement mixer from Slovakia', '', '+', '–', '0', 'Slovakia: NX and GDP rise'],
        ['Social Security check is paid', '', '', '', '0', 'A transfer: nothing was bought']], num=True, w=['40%', '8%', '11%', '8%', '7%', '26%']),
      flow([('Was it produced this period?', 'No: GDP does not change'), ('Was it produced here?', 'No: the import cancels it in NX'), ('Who bought it?', 'Household C, firm I, government G, foreigner NX'),
            ('Not sold yet?', 'Inventory investment, part of I')]),
      trap('Selling from inventory moves value from I to C. GDP changed when the good was **produced**, not when it was sold.'))

    c = Chart(560, 300, (2013.7, 2016.9), (5000, 11500), l=20, r=120, top=10, b=40)
    c.axes([(2014, '2014'), (2015, '2015'), (2016, '2016')])
    c.line([(y[0], v) for y, v in zip(PZ, NOM)], 'la').line([(y[0], v) for y, v in zip(PZ, REAL)], 'ln')
    for y, n, r in zip(PZ, NOM, REAL): c.dot(y[0], n, 'fa').dot(y[0], r)
    c.text(2016, NOM[2], f'Nominal ${NOM[2]:,.0f}', 12, 0, 'ta').text(2016, REAL[2], f'Real ${REAL[2]:,.0f}', 12, 0, 't3')
    c.text(2016, (NOM[2] + REAL[2]) / 2, 'The gap is prices', 12, 0, 'ts')
    rows = [[str(y), f'${p}', f'{q}', f'${lp:.2f}', f'{lq:,}', f'${n:,.0f}', f'${r:,.0f}', f'{x:.1f}'] for (y, p, q, lp, lq), n, r, x in zip(PZ, NOM, REAL, DEF)]
    rows.append(['#sum', 'Growth', '', '', '', '', f'{pct(NOM[0], NOM[1])}, {pct(NOM[1], NOM[2])}', f'=={pct(REAL[0], REAL[1])}, {pct(REAL[1], REAL[2])}==', f'{pct(DEF[0], DEF[1])}, {pct(DEF[1], DEF[2])}'])
    d.add('Real and nominal', 'Nominal GDP, real GDP and the deflator', '명목, 실질, 디플레이터 계산',
      tbl(['Base year 2014', 'P pizza', 'Q pizza', 'P latte', 'Q latte', 'Nominal', 'Real', 'Deflator'], rows, num=True),
      cols(str(c), defs([
        ('Nominal', 'This year’s prices × this year’s quantities. 2015: 11 × 500 + 2.50 × 1,100 = $8,250.'),
        ('Real', '==Base-year prices== × this year’s quantities. 2015: 10 × 500 + 2 × 1,100 = $7,200.'),
        ('Deflator', '[[100 × nominal ÷ real]]. 2015: 100 × 8,250 ÷ 7,200 = 114.6.'),
        ('Inflation', 'Percentage change in the deflator: 14.6%, then 12.2%.'),
        ('Check', 'Goods A and B, 2016: 100 × 58,300 ÷ 52,000 = 112.1.')], 120), c='1fr 1.25fr', mid=True),
      trap('In the base year nominal = real and the deflator is 100. Real GDP growth is the growth economists mean: quantities only.'))

    d.add('Beyond GDP', 'Other income measures, and what GDP misses', '다른 소득 지표와 후생',
      flow([('GDP', 'Produced inside the borders'), ('GNP', '+ income residents earn abroad – income foreigners earn here'), ('NNP', '– depreciation'),
            ('National income', '– indirect business taxes + business subsidies'), ('Personal income', 'Received by households and non-corporate businesses'), ('Disposable', '– taxes and other payments to government')]),
      cols(h3('GDP does not value', '빠지는 것') + defs([
            ('Leisure', 'More hours worked raise GDP.'), ('Environment', 'Its quality has no market price.'),
            ('Non-market activity', 'Child care a parent gives at home.'), ('Distribution', 'GDP per capita is an average.')], 215),
           h3('Why it still matters', '그래도 쓰는 이유') + defs([
            ('Real GDP per capita', 'The main indicator of the average person’s standard of living.'),
            ('It buys', 'Better schools, health care, a cleaner environment.'),
            ('It tracks', 'Life expectancy, schooling and life satisfaction rise with it across countries.')], 215)),

      trap('GDP is about **where** output is produced. GNP is about **who** earns the income.'))
