from econ_kit import *


def adas(w=453, h=330, r=58):
    return Mkt(w, h, 'Y, real GDP', 'P, price level', l=44, r=r, top=40, b=58, lo=1.2, hi=8.6)


def add(d):
    d.ch('c33', 'Ch 33', 'AD and AS')
    d.add('Map', 'Aggregate demand and aggregate supply', '총수요와 총공급',
      tree(('Short-run fluctuations', '물가 P와 산출 Y를 함께 정하는 모형'), [
        ('Three facts', '경기변동의 사실', [
            ('Irregular', 'Fluctuations cannot be predicted'),
            ('Together', 'Most macro quantities move with real GDP'),
            ('Unemployment', 'Rises when output falls')]),
        ('Aggregate demand', '총수요: 우하향', [
            ('Why it slopes down', 'Wealth, interest-rate and exchange-rate effects'),
            ('What shifts it', 'Anything that changes C, I, G or NX at a given P')]),
        ('Aggregate supply', '총공급: 장기 수직, 단기 우상향', [
            ('Long run', 'Vertical at Y_N: P does not change resources or technology'),
            ('Short run', 'Slopes up: sticky wages, sticky prices, misperceptions'),
            ('What shifts SRAS', 'Whatever shifts LRAS, plus the expected price level')]),
        ('Two shocks', '충격과 조정', [
            ('AD shifts', 'P and Y move the same way, then SRAS adjusts back to Y_N'),
            ('SRAS shifts left', '==Stagflation==: P up, Y down')]),
        ('Money and AD', '유동성선호와 통화정책', [
            ('Liquidity preference', 'The interest rate balances money supply and demand'),
            ('Monetary policy', 'More money, lower rate, more investment: AD shifts right')]),
      ], w0=170, w1=290, w2=250, lp=5))

    m = Mkt(600, 360, 'Y, real GDP', 'P, price level', l=44, r=64, top=40, b=58, lo=1.2, hi=8.6)
    m.D(0, 'ln', 'AD_1').D(2, 'la', 'AD_2').mark(3, 7, 'Y_1', 'P_2').mark(6, 4, 'Y_2', 'P_1').arrow(5.2, 6.4, 6.4, 6.4)
    m.text(1.5, 5.6, 'Along AD:', 0, 0, 'ts', 'middle').text(1.5, 5.6, 'P changed', 0, 26, 'ts', 'middle').text(6.5, 6.4, 'Shift: C, I, G or NX', 14, -14, 'ta')
    d.add('AD', 'The aggregate-demand curve', '총수요곡선의 기울기와 이동',
      cols(str(m), tbl(['When P falls', 'Chain', 'Component'], [
        ['Wealth effect', 'Money is worth more, consumers feel wealthier', 'C rises'],
        ['Interest-rate effect', 'Less money needed, people buy bonds, the interest rate falls', 'I rises'],
        ['Exchange-rate effect', 'Lower interest rate, the currency depreciates', 'NX rises']], w=['30%', '50%', '20%']), c='1fr 1.25fr', mid=True),
      tbl(['Shifts AD', 'To the right', 'To the left'], [
        ['C', 'Stock market boom, tax cut', 'Stock market crash, tax hike, more saving'],
        ['I', 'Optimism, lower interest rates, investment tax credit', 'Pessimism, tighter money, a tax credit expires'],
        ['G', 'More federal, state or local spending', 'Spending cuts'],
        ['NX', 'Boom abroad, depreciation', 'Recession abroad, appreciation']], w=['14%', '43%', '43%']),
      trap('A fall in P that raises real wealth is a movement **along** AD. Only a change at a given price level shifts the curve.'))

    s = Mkt(600, 340, 'Y, real GDP', 'P, price level', l=44, r=70, top=40, b=58, lo=1.2, hi=8.6)
    s.V(5, 'ln', 'LRAS').S(0, 'la', 'SRAS').mark(5, 5, 'Y_N', 'P^E', 'fi')
    s.text(7.2, 5.4, 'Y > Y_N', 0, 0, 'ts', 'middle').text(3, 1.5, 'Y < Y_N', 0, 0, 'ts', 'middle')
    d.add('AS', 'Aggregate supply in the long run and the short run', '장기와 단기 총공급',
      cols(str(s).replace('P^E', 'P<tspan dy="-8" font-size="15">E</tspan><tspan dy="8">​</tspan>'), defs([
        ('LRAS', 'Vertical at the natural rate of output Y_N: what the economy produces at the natural rate of unemployment. Set by L, K, N and technology, not by P.'),
        ('SRAS', 'Slopes up for a year or two. Output leaves Y_N when the price level differs from what people expected.'),
        ('Formula', '[[Y = Y_N + a(P – P^{E})]], a > 0'),
        ('Long run', 'Wages and prices become flexible, misperceptions are corrected: P^{E} = P and Y = Y_N.')], 110), c='1fr 1.1fr', mid=True),
      tbl(['Theory', 'Imperfection', 'When P rises above P^{E}'], [
        ['Sticky wages', 'Nominal wages are set in advance by contracts and norms', 'Revenue rises, labor cost does not: firms hire and produce more'],
        ['Sticky prices', 'Menu costs keep some prices from changing', 'Firms with unchanged prices are relatively cheap and sell more'],
        ['Misperceptions', 'A firm mistakes a higher P for a higher relative price', 'It believes its product is in demand and produces more']], w=['17%', '39%', '44%']),
      trap('LRAS shifts with L, K, natural resources or technology, and SRAS moves with it. A change in P^{E} shifts **only** SRAS: higher P^{E}, SRAS left.'))

    a = adas(520, 340, 70)
    a.V(5, 'ln', 'LRAS').S(0, 'ld', 'SRAS_1').S(-2, 'la', 'SRAS_2', lo=3.2).D(0, 'ld', 'AD_1').D(-2, 'ln', 'AD_2')
    a.c.line([(0, 4), (4, 4), (4, 0)], 'lh'); xtick(a.c, 3.9, 'Y_2'); xtick(a.c, 5.2, 'Y_N')
    a.pt(5, 5, 'A', 'r', 'fm').pt(4, 4, 'B', 't').pt(5, 3, 'C', 'r', 'fa')
    d.add('AD shock', 'A fall in aggregate demand', '총수요 감소와 장기 조정',
      cols(str(a), tbl(['Four steps', 'Stock market crash'], [
        ['1 Which curve?', 'C falls: AD'], ['2 Which way?', 'Left'],
        ['3 Short run, A to B', 'P and Y both lower, unemployment higher'],
        ['4 Long run, B to C', 'P^{E} falls, SRAS shifts right. Y back to Y_N, ==P lower still==']], w=['36%', '64%']), c='1fr 1.25fr', mid=True),
      tbl(['AD shift', 'Cause', 'Output', 'Prices', 'Unemployment'], [
        ['Great Depression, 1929–1933', 'Money supply –28%, stock prices –90%', '–27%', '–22%', '3% to 25%'],
        ['World War II, 1939–1944', 'Government outlays $9.1 to $91.3 billion', '+90%', '+20%', '17% to 1%'],
        ['Great Recession, 2007–2009', 'Housing crash, bank failures', '–4.2%', '', '4.4% to 10.0%']], w=['27%', '37%', '10%', '10%', '16%']),
      trap('A boom abroad is the mirror image: AD right, P and Y up, then P^{E} rises and SRAS shifts **left**. Y returns to Y_N at a higher P.'))

    b = adas(453, 350, 64)
    b.V(5, 'ln', 'LRAS').S(0, 'ld', 'SRAS_1', lo=3, hi=7.4).S(2, 'la', 'SRAS_2').D(0, 'ln', 'AD')
    b.c.line([(0, 6), (4, 6), (4, 0)], 'lh'); xtick(b.c, 3.8, 'Y_2'); xtick(b.c, 5.3, 'Y_N')
    b.pt(5, 5, 'A', 'r', 'fm').pt(4, 6, 'B', 't', 'fa')
    c = adas(453, 350, 64)
    c.V(5, 'ln', 'LRAS').S(2, 'ln', 'SRAS_2').D(0, 'ld', 'AD_1').D(2, 'la', 'AD_2', hi=7.6)
    c.c.line([(0, 7), (5, 7)], 'lh'); ytick(c.c, 7, 'P_3', 'ta'); xtick(c.c, 5, 'Y_N')
    c.pt(4, 6, 'B', 'l', 'fm').pt(5, 7, 'C', 'r', 'fa')
    d.add('Supply shock', 'An adverse shift in short-run supply', '불리한 공급 충격과 스태그플레이션',
      cols(h3('Oil prices rise', '스태그플레이션') + str(b), h3('Policy accommodates', '총수요로 대응') + str(c),
           h3('Two ways back to Y_N', '두 가지 경로') + defs([
            ('Do nothing', 'Unemployment pulls wages down. SRAS shifts back right, to A. Slow, but P returns.'),
            ('Accommodate', 'Fiscal or monetary policy raises AD. Y recovers quickly, to C, but ==P stays higher for good==.')], 175), c='1fr 1fr 1.2fr'),
      tbl(['Oil shock', 'Real oil prices', 'CPI', 'Real GDP', 'Unemployed persons'], [
        ['1973–1975', '+138%', '+21%', '–0.7%', '+3.5 million'], ['1978–1980', '+99%', '+26%', '+2.9%', '+1.4 million']], num=True),
      trap('Stagflation is falling output **with** rising prices. No shift of AD can produce it: the two move together after a demand shock.'))

    l = Mkt(453, 330, 'Quantity of money', 'Interest rate', l=44, r=64, top=40, b=58, lo=1.2, hi=8.6)
    l.V(6, 'ld', 'MS_1').V(4, 'la', 'MS_2').D(0, 'ln', 'MD').mark(6, 4, None, 'r_1').mark(4, 6, None, 'r_2', 'fa').arrow(5.7, 8.2, 4.3, 8.2)
    g = Mkt(453, 330, 'Y, real GDP', 'P, price level', l=44, r=64, top=40, b=58, lo=1.2, hi=8.6)
    g.D(0, 'ld', 'AD_1', lo=2.8).D(-2, 'la', 'AD_2').mark(5, 5, 'Y_1', 'P_1').mark(3, 5, 'Y_2', None, 'fa', guide=False).arrow(4.7, 5, 3.3, 5)
    g.c.line([(3, 5), (3, 0)], 'lh')
    d.add('Money and AD', 'Liquidity preference and monetary policy', '유동성선호이론과 통화정책',
      cols(h3('Money market', '이자율 결정') + str(l), h3('Aggregate demand', '총수요') + str(g),
           h3('Liquidity preference', '유동성선호이론') + defs([
            ('Interest rate', 'Adjusts to balance the supply of and demand for money.'),
            ('Supply', 'Fixed by the central bank: vertical.'),
            ('Demand', 'Money is liquid but pays no interest, bonds pay interest. A lower rate raises money demand.')], 120), c='1fr 1fr 1.1fr'),
      tbl(['Event', 'Money market', 'Interest rate', 'Aggregate demand'], [
        ['Price level falls', 'Money demand shifts left', 'Falls', 'Movement along AD: I rises'],
        ['Central bank sells bonds', 'Money supply shifts left', 'Rises', '==AD shifts left==: I falls at each P'],
        ['Central bank buys bonds', 'Money supply shifts right', 'Falls', 'AD shifts right']], w=['24%', '26%', '15%', '35%']),
      trap('The same money market explains the slope of AD (P moves money demand) and its shifts (policy moves money supply).'))
