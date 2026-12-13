from kit import *


def add(d):
    d.ch('c13', 'Ch 13', 'Capital Structure')
    d.add('Map', 'Does borrowing change what a firm is worth?', '자본구조가 기업가치를 바꾸는가',
      tree(('Firm value', '최고 가치 = 최저 WACC'), [
        ('Effect on shareholders', '레버리지 효과', [
            ('EPS', 'Higher on average, and spread twice as wide'),
            ('Break-even EBIT', 'Where debt stops helping: the assets earn R_D'),
            ('Homemade leverage', 'Investors can copy it themselves')]),
        ('No taxes', 'M&M, 세금 없음', [
            ('Proposition I', '[[V_L = V_U]]: the mix does not matter'),
            ('Proposition II', '[[R_E = R_A + (R_A – R_D) × D/E]]')]),
        ('With corporate tax', '법인세', [
            ('Tax shield', '[[V_L = V_U + T_C × D]]: borrow as much as possible')]),
        ('With distress costs', '재무적 곤경 비용', [
            ('Direct, indirect', 'Lawyers and courts, lost customers and staff'),
            ('Optimum D*', '[[V_L = V_U + T_C × D – PV(distress)]]')]),
        ('In practice', '실제 자본구조', [
            ('Industry', 'Tangible assets and steady cash: more debt')]),
      ], w0=190, w1=310, w2=250, lp=7))

    c = Chart(680, 350, (0, 1600), (-2, 6.2), l=66, r=110, top=8)
    c.axes([(400, '400'), (800, '800'), (1600, '1,600')], [(0, '$0'), (2, '$2')], 'EBIT, $ thousands', 'EPS')
    c.line([(0, 0), (1600, 0)], 'lh').line([(0, 0), (1600, 4)], 'ln').line([(0, -2), (1600, 6)], 'la').line([(800, -2), (800, 2), (0, 2)], 'lh').dot(800, 2)
    c.text(1600, 4, 'No debt', 10, 4, 't3').text(1600, 6, 'Debt', 10, 4, 'ta').text(800, 2, 'Break-even $800K', 14, 18, '')
    d.add('Leverage', 'Debt raises EPS and its risk', '레버리지와 주당순이익',
      cols(str(c), tbl(['EPS', 'EBIT $500K', '$1,000K', '$1,500K'], [['400,000 shares, no debt', '$1.25', '$2.50', '$3.75'], ['200,000, debt $4M at 10%', '$0.50', '$3.00', '$5.50']], num=True)
          + '<div style="height:14px"></div>' + defs([('EPS', '[[(EBIT – interest) ÷ shares]]'), ('Break-even', 'EBIT ÷ 400,000 = (EBIT – 400,000) ÷ 200,000, so EBIT = ==$800,000==, EPS $2.00'), ('There', 'Assets earn 10% = R_D. Above it debt helps, below it hurts.')], 130), c='1fr 1.1fr', mid=True),
      h3('Homemade leverage', '투자자가 직접 따라 할 수 있다') + tbl(['Net payoff on your own $2,000', 'Recession', 'Expected', 'Expansion'], [
        ['Borrow $2,000 at 10%, buy 200 all-equity shares', '250 – 200 = $50', '500 – 200 = $300', '750 – 200 = $550'],
        ['Buy 100 shares of the firm that borrowed', '$50', '$300', '$550']], num=True),
      trap('A higher EPS is not a higher price: R_E rises too. Nobody pays the firm extra for what they can build themselves.'))

    m = Chart(700, 300, (0, 3), (0, 22), l=60, r=170, top=8)
    m.axes([(0, '0'), (1, '1'), (2, '2'), (3, '3')], [(10, '10%'), (12.5, ''), (15, '15%')], 'D/E', '')
    m.line([(0, 12.5), (3, 20)], 'la').line([(0, 12.5), (3, 12.5)], 'ln').line([(0, 10), (3, 10)], 'ld').line([(1, 0), (1, 15), (0, 15)], 'lh').dot(1, 15, 'fa')
    m.text(3, 20, 'R_E rises', 10, 0, 'ta').text(3, 12.5, 'WACC 12.5%', 10, -6, 't3').text(3, 10, 'R_D 10%', 10, 6, 'ts')
    d.add('M&M, no taxes', 'Without taxes, the mix does not matter', 'M&M 명제 I, II: 세금 없음',
      cols(str(m), defs([
            ('Proposition I', '[[V_L = V_U]]. Same assets, same cash flow, same value. Homemade leverage is the proof.'),
            ('Proposition II', '[[R_E = R_A + (R_A – R_D) × D/E]]. Cheap debt makes equity dearer, exactly enough to keep the WACC flat.'),
            ('Check', 'D/E = 1: 12.5% + 2.5% × 1 = ==15%==. WACC 0.5 × 15% + 0.5 × 10% = 12.5%.')], 170), c='1.1fr 1fr', mid=True),
      tbl(['', 'Business risk', 'Financial risk'], [
        ['In the formula', '[[R_A]]', '[[(R_A – R_D) × D/E]]'], ['Comes from', 'The firm’s assets and operations', 'The decision to borrow'], ['With more debt', 'Does not change', 'Rises in a straight line']], w=['22%', '38%', '40%']),
      h3('Assumptions', '하나씩 되돌린다') + p('No corporate taxes, no distress costs, no transaction costs, investors borrow at the firm’s rate, and everyone has the same information.'),
      trap('Put D/E into Proposition II, not D/V.'))

    d.add('Taxes', 'With taxes, debt adds value', '법인세와 이자 절세효과',
      tbl(['EBIT $1,000,000, tax 21%', 'All equity', '$4M debt at 10%', 'Difference'], [
        ['Interest', '$0', '–$400,000', ''], ['Tax', '–$210,000', '–$126,000', '$84,000 saved'], ['#sum', 'To all investors', '$790,000', '$874,000', '==$84,000==']], num=True),
      flow([('Shield each year', 'T_C × R_D × D = 0.21 × $400,000 = $84,000'), ('Discount at R_D', 'As safe as the interest: 84,000 ÷ 10%'), ('PV of the shield', 'T_C × D = 0.21 × $4M = $840,000')]),
      tbl(['Step', 'Formula', 'Working', 'Value'], [
        ['All-equity value', '[[V_U = EBIT(1 – T_C) ÷ R_U]]', '790,000 ÷ 12.5%', '$6.32M'], ['Levered value', '[[V_L = V_U + T_C × D]]', '6.32 + 0.84', '==$7.16M=='],
        ['Equity', '[[E = V_L – D]]', '7.16 – 4.00', '$3.16M']], w=['20%', '32%', '28%', '20%']),
      cols(h3('What the model says') + p('Each $1 of debt adds $0.21 of value, so borrow everything: V = $8.0M at $8M of debt.'), h3('What it leaves out') + p('The cost of distress. Real firms stay far below this advice.')),
      trap('Discount EBIT **after tax** to get V_U. Keep the yearly saving ($84,000) apart from its present value ($840,000).'))

    v = [(0, 63.2), (10, 65.0), (20, 65.9), (30, 65.3), (40, 63.0)]
    o = Chart(700, 345, (0, 40), (61, 73), l=60, r=150, top=8)
    o.axes([(0, '0'), (10, '10'), (20, '20'), (30, '30'), (40, '40')], [(63.2, '63.2'), (65.9, '65.9')], 'Debt, $ millions', 'Firm value')
    q = lambda x: 63.2 + .21 * x - dis(x)
    o.line([(0, 63.2), (40, 71.6)], 'ld').fn(q, 0, 40, 'la').line([(20, 61), (20, 65.9), (0, 65.9)], 'lh').line([(0, 63.2), (40, 63.2)], 'lh')
    for x, y in v: o.dot(x, y, 'fa' if x == 20 else 'fi')
    o.line([(40, 63), (40, 71.6)], 'lh').text(20, 65.9, 'D* = $20m', 8, 40, 'ta').text(40, 71.6, 'Taxes only', 10, 0, 'ts').text(40, 63, 'With distress', 10, 12, 'ta').text(40, 66.8, 'PV(distress)', 10, 0, 'ts')
    d.add('Optimum', 'Distress costs create an optimum', '최적 자본구조: 정태적 이론',
      cols(str(o), tbl(['Delta Marine, $ millions', 'Shield', 'Distress', 'Net'], [
            ['0 to 10', '+2.1', '–0.3', '+1.8: borrow'], ['10 to 20', '+2.1', '–1.2', '+0.9: borrow'], ['20 to 30', '+2.1', '–2.7', '–0.6: ==stop=='], ['30 to 40', '+2.1', '–4.4', '–2.3']], num=True)
          + '<div style="height:14px"></div>' + defs([('Direct', 'Lawyers, courts, management time. A few per cent.'), ('Indirect', 'Lost customers, staff, projects. Usually much bigger.')], 110), c='1.05fr 1fr', mid=True),
      tbl(['', 'I. No taxes', 'II. + Corporate tax', 'III. + Distress costs'], [
        ['Firm value', 'Flat', 'Rises in a line', '==A hump: peaks at D*=='], ['WACC', 'Flat', 'Keeps falling', '==A U: lowest at D*=='], ['Advice', 'Any mix', 'All debt', 'Borrow while shield added > distress added']], w=['16%', '20%', '26%', '38%']),
      p('At D* = $20m: value $65.9m, equity $45.9m, share price $65.90. Buy shares back at the **new** price, because the announcement moves it first.'),
      trap('Equity is V_L – D, not V_U – D. The old price gives the wrong number of shares.'))

    d.add('In practice', 'What firms actually do', '실제 자본구조와 풀이 순서',
      tbl(['', 'High debt', 'Low debt'], [
        ['Assets', 'Tangible, easy to sell', 'Intangible: research, people, brands'], ['Cash flow', 'Steady', 'Uncertain'], ['Cost of distress', 'Small', 'Large: much to lose'],
        ['Industries', 'Utilities, property, telecoms', 'Software, pharmaceuticals, professional services']], w=['20%', '37%', '43%']),
      flow([('Industries differ', 'A lot, and the gaps are stable'), ('Firms cluster', 'They drift back to their industry’s norm'), ('Less than the tax model', 'Debt is well under half of value')], par=True),
      h3('Solve the optimum problem in this order', '문제 푸는 순서') + tbl(['Step', 'Formula', 'Delta Marine'], [
        ['1. All-equity value', '[[V_U = EBIT(1 – T_C) ÷ R_U]]', '10M × 0.79 ÷ 12.5% = $63.2m'],
        ['2. Value at each debt level', '[[V_L = V_U + T_C × D – PV(distress)]]', '63.2 + 4.2 – 1.5 = $65.9m at $20m'],
        ['3. Best level', 'Highest V_L, or the last step with a positive net', 'D* = $20m'],
        ['4. New share price', 'V_L at D* ÷ old shares', '$65.90'],
        ['5. Check', 'WACC = after-tax cash flow ÷ V_L, lowest at D*', '7.9 ÷ 65.9 = 11.99%']], w=['26%', '42%', '32%']))


def dis(x):
    """강의 표의 PV(곤경비용) 누계(0.3, 1.5, 4.2, 8.6)를 잇는 부드러운 곡선."""
    P = [(0, 0), (10, .3), (20, 1.5), (30, 4.2), (40, 8.6)]
    s = 0
    for i, (xi, yi) in enumerate(P):
        w = yi
        for j, (xj, _) in enumerate(P):
            if j != i: w *= (x - xj) / (xi - xj)
        s += w
    return s
