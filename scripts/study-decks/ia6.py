from kit import *


def add(d):
    d.ch('c6', 'Ch 6', 'Efficient Diversification')
    d.add('Map', 'Efficient diversification', '분산투자',
      tree(('Total risk of one stock', '6.5부터 기말 범위'), [
        ('6.1–6.4 Two assets to many', '분산투자의 기본', [
            ('{{p|Covariance}}', '[[Cov = ρσ_Xσ_Y]]: correlation below 1 cuts risk'),
            ('{{p|Minimum-variance mix}}', 'Looks only at risk. {{g|The curve above it is efficient}}'),
            ('Optimal risky portfolio', 'P*: highest Sharpe ratio, the same for every investor'),
            ('Separation property', 'Choose P*, then choose how much of it to hold')], dict(dim=1)),
        ('6.5 Single-index model', '단일지수모형: 공통 요인은 시장 하나', [
            ('Return', '[[R_i = α_i + β_iR_M + e_i]], all excess returns'),
            ('Variance', '[[σ_i^{2} = β_i^{2}σ_M^{2} + σ^{2}(e_i)]]: systematic + firm-specific'),
            ('Covariance', '[[Cov(r_i, r_j) = β_iβ_jσ_M^{2}]]: only through the market'),
            ('Diversification', '[[σ^{2}(e_P) = σ^{2}(e) ÷ n]]: σ_P falls toward β × σ_M'),
            ('Inputs', '3n + 2 estimates instead of n(n + 3) ÷ 2')]),
        ('6.6 Long horizons', '장기투자의 위험', [
            ('Sharpe ratio', 'Grows with √T'),
            ('Size of the loss', 'SD grows with √T too: ==time does not diversify==')]),
      ], w0=215, w1=330, w2=285, lp=6))

    b = Chart(640, 230, (0, 1400), (0, 2), l=40, r=10, top=6, b=40)
    for y, n, s_, f in ((1.12, 'A', 466.56, 900), (.12, 'B', 207.36, 625)):
        b.rect(0, s_, y, y + .5, 'fa').rect(s_, s_ + f, y, y + .5, 'b2')
        b.text(0, y + .25, n, -14, 0, 't3', 'end').text(s_ + f / 2, y + .25, f'{f} firm-specific', 0, 0, '', 'middle')
        b.text(0, y + .5, f'{s_:.0f}', 2, -20, 'ta').text(s_ + f, y + .5, f'total {s_ + f:,.0f}', 0, -20, 'ts', 'end')
    b.text(0, 0, 'Variance. Red: systematic, paid. Grey: not paid', 0, 24, 'ts')
    n = Chart(640, 230, (0, 100), (15, 36), l=64, r=14, top=10, b=58)
    n.axes([(1, '1'), (25, '25'), (50, '50'), (100, '100')], [(18, '18%'), (35, '35%')], 'Number of stocks', '')
    n.line([(0, 18), (100, 18)], 'la').line([(k, (324 + 900 / k) ** .5) for k in list(range(1, 12)) + list(range(12, 101, 4))], 'ln')
    n.text(100, 19, 'Systematic floor: β × σ_M', 0, -24, 'ta', 'end').text(10, 20.35, '10 stocks: 20.35%', 12, -26, 'ts').dot(10, 414 ** .5)
    n.text(100, 33, 'Portfolio SD', 0, 0, 'ts', 'end')
    d.add('Index model', 'Single-index model', '체계적 위험과 기업고유 위험',
      cols(str(b), str(n)),
      tbl(['', 'Systematic', 'Firm-specific'], [
        ['Source', 'Economy-wide: an unexpected rise in interest rates', 'One company or industry: a failed drug trial'],
        ['Large portfolio', 'Stays', 'Good and bad surprises offset, so it vanishes'],
        ['Reward', '==Earns a risk premium==', '{{e|None: it can be removed for free}}'],
        ['{{p|Share of variance}}', '[[R^{2} = β^{2}σ_M^{2} ÷ σ^{2}]], A: 0.341', '[[1 – R^{2}]], A: 65.9%']], w=['18%', '42%', '40%']),
      cols(p('{{p|**A and B, half each.**}} β_P = 0.5(1.20) + 0.5(0.80) = 1.00. Residual variance = 0.5^{2}(900) + 0.5^{2}(625) = 381.25. Total SD = √(324 + 381.25) = **26.56%**.'),
           p('**Why use it.** 500 stocks need 1,502 inputs, not 125,750. The cost: shocks shared inside an industry are missed.')),
      trap('Square the weights on residual variance, and add no cross term: 381.25, not 762.5.'))

    d.add('P* and time', 'Optimal portfolio and time horizon', '최적 포트폴리오와 투자 기간',
      tbl(['X 15%, 25%. Y 8%, 12%', 'Formula', 'ρ = 0.10, r_f = 4%, A = 5', 'Result'], [
        ['Covariance', '[[Cov = ρσ_Xσ_Y]]', '0.10 × 25 × 12', '30'],
        ['Minimum variance', '[[w_X = (σ_Y^{2} – Cov) ÷ (σ_X^{2} + σ_Y^{2} – 2Cov)]]', '114 ÷ 709', 'w_X 0.1608, σ 11.21%'],
        ['{{p|Optimal risky P*}}', '[[w_X = (R_Xσ_Y^{2} – R_YCov) ÷ (R_Xσ_Y^{2} + R_Yσ_X^{2} – (R_X + R_Y)Cov)]]', '1,464 ÷ 3,634', 'w_X 0.4029, 10.82%, σ 12.93%'],
        ['{{p|Share in P*}}', '[[y* = (E(r_P) – r_f) ÷ (Aσ_P^{2})]], in decimals', '0.0682 ÷ (5 × 0.016722)', '==0.8157==, T-bills 18.43%'],
        ['{{p|Complete portfolio}}', '[[E(r_C) = r_f + y*(E(r_P) – r_f)]],  [[σ_C = y*σ_P]]', '4 + 0.8157 × 6.82', '9.56%, σ 10.55%']], w=['19%', '42%', '18%', '21%']),
      cols(h3('{{e|Separation property}}') + p('P* itself, its Sharpe ratio (0.527) and {{g|the CAL through P*, the steepest one}}. Risk aversion A changes only y*: with A four times as large, a quarter as much goes into P*.')
           + GAP + h3('{{e|Practical limits}}') + p('Investors disagree on inputs, borrow at a higher rate than they lend, and face taxes and constraints.'),
           h3('Time diversification', '장기투자와 위험') + tbl(['Years', 'Mean 8T', 'SD 20√T', 'Sharpe 0.40√T'], [['1', '8%', '20%', '0.40'], ['5', '40%', '44.7%', '0.89'], ['25', '200%', '100%', '2.00']], num=True)),
      trap('{{e|A rising Sharpe ratio is not less risk.}} The chance of trailing T-bills falls, but the size of a bad outcome grows.'))
