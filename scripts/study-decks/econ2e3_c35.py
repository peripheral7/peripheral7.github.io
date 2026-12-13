from econ_kit import *

u_of = lambda pi, un, pe, a=.5: un - a * (pi - pe)          # 필립스곡선 식
pc = lambda un, pe, a=.5: (lambda u: pe - (u - un) / a)     # u → 인플레이션


def pcchart(w=453, h=330, xr=(0, 10), yr=(0, 9), xl='Unemployment rate', yl='Inflation rate', l=58, r=64):
    c = Chart(w, h, xr, yr, l=l, r=r, top=36, b=58); c.axes()
    c.raw(f'<text class="ts" x="4" y="{36 - 14}">{yl}</text><text class="ts" x="{w - 4}" y="{h - 8}" text-anchor="end">{xl}</text>')
    return c


def add(d):
    d.ch('c35', 'Ch 35', 'Phillips Curve')
    d.add('Map', 'The inflation–unemployment trade-off', '인플레이션과 실업의 단기 상충관계',
      tree(('Phillips curve', '단기에는 상충, 장기에는 무관'), [
        ('Short run', '단기 필립스곡선: 우하향', [
            ('Trade-off', 'Higher aggregate demand: more inflation, less unemployment'),
            ('Policy menu?', 'The 1960s data seemed to offer a stable choice')]),
        ('Long run', '장기 필립스곡선: 수직', [
            ('Natural-rate hypothesis', 'Unemployment returns to its natural rate whatever inflation is'),
            ('Money growth', 'Faster growth only gives faster inflation')]),
        ('Expectations', '기대 인플레이션', [
            ('Equation', '[[u = u_n – a(π – π^{e})]]'),
            ('Shift', 'Higher expected inflation moves the short-run curve up')]),
        ('Supply shocks', '공급 충격', [
            ('Adverse shock', 'Costs rise: ==more inflation and more unemployment=='),
            ('Policy dilemma', 'Fight one and the other gets worse')]),
        ('Disinflation', '인플레이션 낮추기의 비용', [
            ('Sacrifice ratio', 'About 5% of a year’s output per point of inflation'),
            ('Rational expectations', 'A credible policy could make it cheaper')]),
      ], w0=170, w1=280, w2=270, lp=6))

    a = Mkt(453, 330, 'Y, real GDP', 'P, price level', l=58, r=58, top=36, b=58, lo=1.2, hi=8.6)
    a.S(0, 'ln', 'SRAS').D(-2, 'ld', 'AD_1').D(2, 'la', 'AD_2', hi=8)
    a.c.line([(0, 4), (4, 4), (4, 0)], 'lh').line([(0, 6), (6, 6), (6, 0)], 'lh')
    ytick(a.c, 4, '103'); ytick(a.c, 6, '105', 'ta'); xtick(a.c, 4, 'Y_1'); xtick(a.c, 6, 'Y_2', 'ta')
    a.pt(4, 4, 'A', 'r', 'fi').pt(6, 6, 'B', 't', 'fa')
    b = pcchart()
    f = pc(6, 3, 1)
    b.fn(f, 2.6, 8.4, 'ln').line([(0, 3), (6, 3), (6, 0)], 'lh').line([(0, 5), (4, 5), (4, 0)], 'lh')
    ytick(b, 3, '3%'); ytick(b, 5, '5%', 'ta'); xtick(b, 4, '4%', 'ta'); xtick(b, 6, '6%')
    b.dot(6, 3).dot(4, 5, 'fa').text(6, 3, 'A', 12, -12, 't3').text(4, 5, 'B', 12, -12, 'ta').text(8.4, f(8.4), 'PC', 8, 4, 't3')
    d.add('Short run', 'Where the Phillips curve comes from', '총수요 – 총공급에서 필립스곡선으로',
      cols(h3('AD and AS', 'P = 100에서 출발') + str(a), h3('Phillips curve', '같은 두 점') + str(b),
           h3('Two outcomes for next year', '총수요에 따라') + defs([
            ('A: low demand', 'Price level 103: inflation 3%. Low output, unemployment 6%.'),
            ('B: high demand', 'Price level 105: inflation 5%. High output, unemployment 4%.'),
            ('So', 'Monetary and fiscal policy move AD, and with it the economy ==along== the curve.')], 150), c='1fr 1fr 1.15fr'),
      flow([('1958 Phillips', 'Wage growth and unemployment in the U.K. move opposite'), ('1960 Samuelson, Solow', 'The same for U.S. inflation: “the Phillips curve”'),
            ('1960s', 'Policymakers chose lower unemployment, higher inflation'), ('1968 Friedman, Phelps', 'The trade-off is only temporary')]),
      trap('Inflation is the **change** in the price level. This year 157.5 with 5% inflation means last year was 157.5 ÷ 1.05 = 150.'))

    c = pcchart(640, 400, r=80)
    f1, f2 = pc(6, 3, 1), pc(6, 5, 1)
    c.line([(6, 0), (6, 8.4)], 'ln').fn(f1, 2.2, 8.0, 'ld').fn(f2, 3.6, 9.0, 'la')
    c.line([(0, 3), (6, 3)], 'lh').line([(0, 5), (6, 5)], 'lh').line([(4, 5), (4, 0)], 'lh')
    ytick(c, 3, '3%'); ytick(c, 5, '5%'); xtick(c, 4, '4%'); xtick(c, 6, '6%')
    c.dot(6, 3, 'fm').dot(4, 5).dot(6, 5, 'fa')
    c.text(6, 8.4, 'LRPC', 0, -16, 't3', 'middle').text(6, 3, 'A', 14, -12, 'ts').text(4, 5, 'B', -14, 20, 't3', 'end').text(6, 5, 'C', 14, -12, 'ta')
    c.text(8.0, f1(8.0), 'PC_1', 8, 4, 'ts').text(9.0, f2(9.0), 'PC_2', 8, 4, 'ta')
    T = lambda un, pe, pis: ', '.join(f'π {p}%: u = {u_of(p, un, pe):.0f}%' for p in pis)
    d.add('Long run', 'Expectations and the vertical long-run curve', '기대 인플레이션과 장기 필립스곡선',
      cols(str(c), defs([
        ('Equation', '[[u = u_n – a(π – π^{e})]]. Unemployment is below the natural rate only while inflation is above what people expected.'),
        ('A to B', 'Expected inflation 3%. The central bank delivers 5%: unemployment falls from 6% to 4%.'),
        ('B to C', 'Expectations catch up to 5%. The short-run curve shifts up and unemployment returns to 6%.'),
        ('Result', '==Higher inflation, the same unemployment==. To hold 4% the surprise must be repeated, with ever higher inflation.')], 110), c='1fr 1.1fr', mid=True),
      tbl(['a = 0.5', 'Natural rate', 'Expected inflation', 'Unemployment'], [
        ['Lecture example', '5%', '2%', T(5, 2, (0, 6))],
        ['Expected inflation rises', '5%', '4%', T(5, 4, (0, 6)) + ': curve shifts right'],
        ['Natural rate falls', '4%', '2%', T(4, 2, (0, 6)) + ': both curves shift left']], w=['24%', '13%', '18%', '45%']),
      trap('The long-run curve is vertical for the same reason LRAS is: money growth changes prices, not real variables.'))

    s = Mkt(453, 300, 'Y, real GDP', 'P, price level', l=58, r=64, top=36, b=58, lo=1.2, hi=8.6)
    s.S(0, 'ld', 'SRAS_1', lo=3, hi=6.8).S(2, 'la', 'SRAS_2').D(0, 'ln', 'AD')
    s.c.line([(0, 5), (5, 5), (5, 0)], 'lh').line([(0, 6), (4, 6), (4, 0)], 'lh'); ytick(s.c, 4.7, 'P_1'); ytick(s.c, 6.3, 'P_2', 'ta'); xtick(s.c, 3.8, 'Y_2', 'ta'); xtick(s.c, 5.2, 'Y_1')
    s.pt(5, 5, 'A', 'r', 'fm').pt(4, 6, 'B', 't', 'fa')
    p_ = pcchart(h=300)
    g1, g2 = pc(5, 3, 1), pc(5, 6, 1)
    p_.fn(g1, 1.6, 6.8, 'ld').fn(g2, 3.4, 9.2, 'la').dot(5, 3, 'fm').dot(6.5, 4.5, 'fa')
    p_.text(5, 3, 'A', -12, 18, 'ts', 'end').text(6.5, 4.5, 'B', 12, -12, 'ta').text(1.6, g1(1.6), 'PC_1', 12, -10, 'ts').text(3.4, g2(3.4), 'PC_2', 12, -10, 'ta')
    arrow(p_, 5.15, 3.15, 6.3, 4.3)
    d.add('Shifts', 'What shifts each curve', '곡선의 이동: 기대와 공급 충격',
      cols(h3('Oil prices rise', '불리한 공급 충격') + str(s), h3('Phillips curve', '물가도 실업도 오른다') + str(p_),
           h3('Three kinds of change', '세 가지 변화') + defs([
            ('AD changes', 'Money, G, C or I: a move ==along== the short-run curve.'),
            ('Short-run curve', 'Shifts with expected inflation and with supply shocks.'),
            ('Long-run curve', 'Shifts only when the natural rate changes.')], 150), c='1fr 1fr 1.15fr'),
      tbl(['Development', 'Short-run curve', 'Long-run curve'], [
        ['Unemployment benefits become more generous', 'Shifts right', '==Shifts right==: higher natural rate'],
        ['The price of imported oil falls', 'Shifts left: lower inflation at each u', 'Unchanged'],
        ['Government spending rises', 'Movement along it: u down, π up', 'Unchanged'],
        ['Central-bank credibility lowers expected inflation', 'Shifts left', 'Unchanged'],
        ['COVID-19: LRAS, SRAS and AD all shift left', 'Shifts right', 'Shifts right: output falls at the same P']], w=['42%', '30%', '28%']),
      trap('An AD shift in the AD–AS diagram is a movement along the Phillips curve. An SRAS shift is a shift of the Phillips curve.'))

    e = pcchart(640, 400, r=80)
    h1, h2 = pc(6, 6, 1), pc(6, 3, 1)
    e.line([(6, 0), (6, 8.6)], 'ln').fn(h1, 3.6, 9.2, 'ld').fn(h2, 2.2, 8.8, 'la')
    e.dot(6, 6, 'fm').dot(8, 4).dot(6, 3, 'fa')
    e.text(6, 8.6, 'LRPC', 0, -16, 't3', 'middle').text(6, 6, 'A', 14, -8, 'ts').text(8, 4, 'B', 14, -8, 't3').text(6, 3, 'C', -14, 16, 'ta', 'end')
    e.text(3.6, h1(3.6), 'PC_1', 12, -12, 'ts').text(2.2, h2(2.2), 'PC_2', 12, -12, 'ta')
    xtick(e, 6, 'Natural rate')
    d.add('Disinflation', 'The cost of reducing inflation', '디스인플레이션과 희생비율',
      cols(str(e), defs([
        ('Disinflation', 'A reduction in the inflation rate. The central bank slows money growth, which lowers aggregate demand.'),
        ('A to B', 'Along the short-run curve: inflation falls, unemployment rises above the natural rate.'),
        ('B to C', 'Expected inflation falls, the curve shifts down. Unemployment returns to the natural rate with lower inflation.'),
        ('Sacrifice ratio', 'Points of a year’s output lost per point of inflation removed. Typical estimate: ==5==.')], 150), c='1fr 1.1fr', mid=True),
      tbl(['Cut inflation by', 'Sacrifice ratio', 'Output lost', 'Spread over time'], [
        ['6 points', '5', '5 × 6 = 30% of a year’s output', '30% in one year, or 10% a year for three years'],
        ['9% to 3%', '4', '4 × 6 = 24%', '8% a year for three years'],
        ['Volcker, 1979–1984', '', 'Inflation 10% to 4%', 'Unemployment near 10% in 1982–1983']], w=['20%', '15%', '30%', '35%']),
      trap('Rational expectations: if a commitment is believed, expected inflation falls at once and the cost can be far below the sacrifice ratio.'))

    d.add('History, policy', 'Five episodes and one policy rule', '미국의 다섯 시기와 정책 판단',
      tbl(['Period', 'What happened', 'Reading'], [
        ['1960s', 'Lower unemployment bought with higher inflation', 'The curve looked like a stable menu'],
        ['Early 1970s', 'Unemployment rose although inflation was higher', 'Expectations caught up: the curve shifted'],
        ['1973, 1979', 'Oil $3.56 to $10.11, then $14.85 to $32.50 a barrel', 'Supply shocks, and accommodation raised expected inflation'],
        ['1979–1984', 'Volcker disinflation', 'Costly: credibility was not instant'],
        ['1986–2000s', 'Oil fell 50% in 1986. Low inflation and unemployment in the 1990s', 'Favorable shocks and steady policy'],
        ['2006–2015', 'Demand collapsed, then recovered slowly', 'A long move along the curve: inflation 1 to 2%']], w=['14%', '46%', '40%']),
      cols(h3('After a demand shock', '수요 충격') + p('Pessimism cuts AD: inflation down, unemployment up, along the curve. Expansionary policy pushes AD back and restores ==both==.'),
           h3('After a supply shock', '공급 충격') + p('The curve itself shifts. Expansion restores unemployment with higher inflation, contraction restores inflation with higher unemployment. ==Not both==.')),
      trap('Do nothing after a recession and expected inflation falls: SRAS shifts right, the Phillips curve shifts left, and the trade-off improves.'))
