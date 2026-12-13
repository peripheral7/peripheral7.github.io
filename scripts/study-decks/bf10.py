from kit import *
import math


def add(d):
    d.ch('c10', 'Ch 10', 'Market History')
    d.add('Map', 'What did risk pay, and how do we measure it?', '자본시장 역사의 교훈',
      tree(('Lessons from the record', '1926–2022'), [
        ('Return', '수익률', [
            ('Dollar return', 'Income + capital gain'),
            ('Percentage return', '[[D_1 ÷ P_0 + (P_1 – P_0) ÷ P_0]]')]),
        ('Reward for risk', '위험에 대한 보상', [
            ('Risk premium', 'Average return – T-bill rate'),
            ('Lesson 1', 'Risky assets have earned a premium, on average')]),
        ('Size of the risk', '위험의 크기', [
            ('Variance, SD', '[[Σ(R – average)^{2} ÷ (T – 1)]], then the square root'),
            ('Normal range', '±1, 2, 3 SD: about 68%, 95%, 99% of years'),
            ('Lesson 2', 'The higher the average, the wider the swings')]),
        ('Two averages', '두 평균', [
            ('Arithmetic', 'Expected return in a typical year'),
            ('Geometric', 'Compound growth over the whole period')]),
        ('Efficiency', '시장 효율성', [
            ('Price reaction', 'At once and in full'),
            ('Three forms', 'Weak, semistrong, strong')]),
      ], w0=215, w1=290, w2=240, lp=6))

    d.add('Returns', 'Returns: dollars and percentages', '수익률 계산',
      tbl(['100 shares, $37.00 to $40.33, dividend $1.85', 'Dollars', 'Percentage', 'Name'], [
        ['Income', '100 × 1.85 = $185', '1.85 ÷ 37.00 = 5.00%', 'Dividend yield'],
        ['Capital gain', '100 × 3.33 = $333', '3.33 ÷ 37.00 = 9.00%', 'Capital gains yield'],
        ['#sum', 'Total', '$518', '==14.00%==', '518 ÷ 3,700']], w=['38%', '21%', '23%', '18%']),
      cols(h3('Divide by what you paid') + p('Both yields use P_0, not P_1. Dollars cannot compare positions of different size, percentages can.'),
           h3('It counts before you sell') + p('A capital gain is part of the return whether or not the share is sold. A fall in price enters with a minus sign.')),
      flow([('What you paid', 'P_0 = $37.00 a share, $3,700 in all'), ('What you received', 'D_1 = $1.85 a share, $185'), ('What it is worth', 'P_1 = $40.33 a share, $4,033'), ('Return', '(1.85 + 3.33) ÷ 37.00 = 14.00%')]),
      trap('Divide both parts by P_0, the price paid, not by P_1.'))

    rows = [('Small stocks', 12.7), ('Large stocks', 8.7), ('Corporate bonds', 2.8), ('Government bonds', 2.3), ('T-bills', 0)]
    b = Chart(1400, 300, (0, 17), (0, 5), l=215, r=120, top=4, b=8)
    for i, (n, v) in enumerate(rows):
        y = 4 - i
        b.rect(0, 3.3, y + .16, y + .84, 'b2').text(0, y + .5, n, -14, 0, '', 'end')
        if v: b.rect(3.3, 3.3 + v, y + .16, y + .84, 'fa')
        b.text(3.3 + v, y + .5, f'{3.3 + v:.1f}%', 12, 0, 't3')
        b.text(1.65, y + .5, '3.3', 0, 0, '', 'middle')
        if v: b.raw(f'<text x="{b.X(3.3 + v / 2)}" y="{b.Y(y + .5) + 7}" text-anchor="middle" class="inv">{v}</text>')
    d.add('Risk premium', 'The risk premium: a century of evidence', '위험프리미엄',
      str(b),
      p('Average annual return, 1926–2022. Grey: T-bill rate. Red: risk premium = average return – T-bill rate. Inflation averaged 3.0%.'),
      cols(h3('What the order says') + p('Owning firms paid more than lending to them, and lending for longer or to companies paid more than lending briefly to the government.'),
           h3('What it does not say') + p('It is a summary of 97 years, not a forecast for any one year. A premium is compensation to expect, not a guarantee.')),
      trap('Subtract the T-bill return (3.3%), not inflation (3.0%) and not a bond return.'))

    g = lambda x: math.exp(-((x - 12) / 20) ** 2 / 2)
    c = Chart(760, 300, (-58, 82), (0, 1.12), l=10, r=10, top=6, b=38)
    c.area(g, -28, 52, 'b0').area(g, -8, 32, 'b2').fn(g, -58, 82, 'ln')
    c.raw(f'<path class="ax" d="M10 {c.Y(0)}H750"/>')
    for v in (-48, -28, -8, 12, 32, 52, 72): c.text(v, 0, f'{v}%'.replace('-', '–'), 0, 24, 'ts', 'middle')
    c.text(12, .5, '±1 SD', 0, -14, '', 'middle').text(12, .5, '68%', 0, 14, 't3', 'middle').text(42, .2, '±2 SD: 95%', 34, -22, '').text(62, .06, '±3 SD: 99%', -6, -12, 'ts')
    d.add('Risk', 'Variance, SD and the normal range', '분산, 표준편차, 정규분포',
      cols(tbl(['Year', 'Return', 'Deviation', 'Squared'], [
            ['1', '10%', '+6%', '0.0036'], ['2', '12%', '+8%', '0.0064'], ['3', '3%', '–1%', '0.0001'], ['4', '–9%', '–13%', '0.0169'],
            ['#sum', 'Sum', '16%', '0', '0.0270']], num=True) + '<div style="height:14px"></div>' + defs([
            ('Average', '16% ÷ 4 = 4%'), ('Variance', '0.0270 ÷ (4 – 1) = 0.0090'), ('SD', '√0.0090 = ==9.49%==')], 130),
        h3('Average 12%, SD 20%') + str(c), c='1fr 1.15fr'),
      h3('Reading the range', '정규분포라면') + p('±1 SD: –8% to 32%. ±2 SD: –28% to 52%. ±3 SD: –48% to 72%. Real returns have extreme years more often, so treat it as a rough guide.'),
      trap('Divide by T – 1, not T. Square decimals: 0.06^{2} = 0.0036. Outside ±1 SD is **both** tails, 32%. One tail is 16%.'))

    w = Chart(700, 290, (0, 6), (-20, 35), l=66, r=20, top=8, b=40)
    w.axes(yt=[(0, '0%'), (12, '12%'), (30, '30%')]).line([(0, 0), (6, 0)], 'lh').line([(.2, 12), (5.8, 12)], 'ln')
    for i, v in enumerate((30, -15, 25, -5, 25)):
        w.rect(i + .5, i + .95, min(0, v), max(0, v), 'fa').text(i + .72, -20, f'Year {i + 1}', 0, 20, 'ts', 'middle')
    d.add('Averages', 'Two averages, and what both hide', '산술평균과 기하평균',
      tbl(['', 'Working', 'Result', 'Use it for'], [
        ['Arithmetic', '(10 – 5 + 20 + 15) ÷ 4', '10.00%', 'Next year: forecasting and discounting'],
        ['Geometric', '(1.10 × 0.95 × 1.20 × 1.15)^{1/4} – 1', '9.58%', 'The past: what the money actually did'],
        ['Holding period', '1.4421 – 1', '44.21%', 'The whole period at once']], w=['18%', '34%', '14%', '34%']),
      cols(h3('Check with $1', '복리로 확인') + p('1.0958^{4} = 1.4421, the true growth. 1.10^{4} = 1.4641 overstates it, because a loss takes more than an equal gain to recover.'),
           h3('Which to quote', '과거와 미래') + p('Report the past with the geometric average. Forecast and discount with the arithmetic.')),
      cols(str(w), h3('Same average, different risk', '평균이 숨기는 것') + defs([
            ('Fund A', '12% every year (black line). SD 0.'), ('Fund B', '30, –15, 25, –5, 25% (red). Also 12% on average, SD ==20.49%==.'),
            ('Near 12%?', 'Not one of Fund B’s years falls between 10% and 15%.')], 130), c='1.1fr 1fr', mid=True),
      trap('Geometric ≤ arithmetic, equal only if every year is the same. A fund that advertises its average quotes the larger one.'))

    r = Chart(760, 285, (-8, 8), (90, 235), l=76, r=120, top=8)
    r.axes([(-8, '–8'), (0, '0'), (8, '8')], [(140, '$140'), (180, '$180')], 'Days from the announcement', '')
    r.line([(0, 90), (0, 235)], 'lh').line([(-8, 140), (0, 140), (0, 180), (8, 180)], 'ln').line([(0, 140), (8, 180)], 'ld').line([(0, 140), (0, 220), (1, 222), (5, 182), (8, 180)], 'la')
    r.text(8, 180, 'Efficient', 12, 0, 't3').text(2, 216, 'Overreaction', 10, -10, 'ta').text(4, 156, 'Delayed reaction', 10, 12, 'ts')
    d.add('Efficiency', 'Market efficiency: news and three forms', '시장 효율성',
      cols(str(r), h3('Good news worth $40 a share') + defs([
            ('Efficient', '$140 to $180 on day 0. Nobody profits afterwards.'), ('Delayed', 'Eight days to adjust: **buying** on day 0 pays.'),
            ('Overreaction', 'Overshoots, then falls: **selling** on day 0 pays.')], 150), c='1.15fr 1fr', mid=True),
      tbl(['Form', 'Prices already reflect', 'So this cannot work reliably'], [
        ['Weak', 'Past prices and volumes', 'Studying charts'], ['Semistrong', 'All public information', 'Trading on published news and accounts'],
        ['Strong', 'All information, public and private', 'Even trading on inside information']], w=['18%', '38%', '44%']),
      h3('What efficiency does not mean', '오해') + p('Not that prices are always right, that analysis is pointless, or that the market is calm. Only that beating it is not repeatable.'),
      trap('Strong contains semistrong, and semistrong contains weak, because past prices are public.'))
