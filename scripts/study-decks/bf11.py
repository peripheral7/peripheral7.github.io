from kit import *


def add(d):
    d.ch('c11', 'Ch 11', 'Risk and Return')
    d.add('Map', 'How much of a stock’s risk is paid?', '보상받는 위험은 얼마인가',
      tree(('Risk and return', ''), [
        ('One asset', '한 자산', [
            ('Expected return', '[[E(R) = Σp_s × R_s]]'),
            ('Variance', '[[σ^{2} = Σp_s × (R_s – E(R))^{2}]]')]),
        ('Portfolio', '포트폴리오', [
            ('Expected return', 'Weighted average'),
            ('Standard deviation', '==Not== a weighted average')]),
        ('Two kinds of risk', '위험의 두 종류', [
            ('Systematic', 'Hits nearly every asset: cannot be diversified'),
            ('Unsystematic', 'Hits one firm: cancels in a large portfolio')]),
        ('Beta', '체계적 위험의 크기', [
            ('Market = 1', 'Above 1 amplifies, below 1 dampens'),
            ('Portfolio beta', 'Weighted average')]),
        ('SML and CAPM', '증권시장선', [
            ('Required return', '[[R_f + β × (E(R_M) – R_f)]]'),
            ('Mispricing', 'Above the line: undervalued'),
            ('Project rate', 'Use the project’s beta, not the firm’s')]),
      ], w0=180, w1=290, w2=240, lp=7))

    d.add('One asset', 'Expected return and variance', '기대수익률과 분산',
      tbl(['Two states', 'Chance', 'A', 'B', 'A: p × (R – E)^{2}', 'B: p × (R – E)^{2}'], [
        ['Recession', '0.50', '–20%', '+30%', '0.50 × (–0.45)^{2} = 0.10125', '0.50 × 0.10^{2} = 0.0050'],
        ['Boom', '0.50', '+70%', '+10%', '0.50 × 0.45^{2} = 0.10125', '0.50 × (–0.10)^{2} = 0.0050'],
        ['#sum', 'Expected return, variance', '', '25%', '20%', '0.2025', '0.0100'], ['Standard deviation', '', '', '', '==45%==', '==10%==']], num=True),
      tbl(['Three states, one chance missing', 'Chance', 'C', 'D', 'C: p × (R – E)^{2}', 'D: p × (R – E)^{2}'], [
        ['Boom', '0.25', '+40%', '+15%', '0.018769', '0.001139'], ['Normal', '0.55', '+12%', '+10%', '0.000020', '0.000168'],
        ['Recession', '==0.20== = 1 – the rest', '–20%', '–5%', '0.021255', '0.003511'],
        ['#sum', 'Expected return, variance', '', '12.60%', '8.25%', '0.040044', '0.004819'], ['Standard deviation', '', '', '', '20.01%', '6.94%']], num=True),
      flow([('Chances', 'They sum to 1'), ('Expected return', 'Σ p × R'), ('Deviations', 'R – E(R), in decimals'), ('Variance', 'Σ p × deviation^{2}'), ('SD', 'Square root, last')]),
      trap('Chapter 10 divides by T – 1 because it uses past returns. Here the weights are probabilities, so there is nothing to divide by.'))

    c = Chart(720, 340, (0, 50), (0, 52), l=60, r=150, top=8)
    tot = lambda n: 19.2 + 29.8 / n          # 강의 표(1종목 49.0, 10종목 22.2, 30종목 20.2, 50종목 19.8)를 그대로 지난다
    c.axes([(1, '1'), (10, '10'), (30, '30'), (50, '50')], [(22.2, '22%'), (49, '49%')], 'Number of stocks', 'Portfolio SD')
    c.line([(0, 19.2), (50, 19.2)], 'la').line([(k / 2, tot(k / 2)) for k in range(2, 101)], 'ln').dot(10, tot(10))
    c.text(10, 22.2, '10 stocks: 22.2%', 10, -24, '').text(50, 19.2, 'Systematic risk', 10, 14, 'ta').text(50, 21, 'Total risk', 10, -14, 't3').text(2.6, 34, 'Unsystematic risk falls away', 26, -10, 'ts')
    d.add('Portfolio', 'What diversification can and cannot do', '포트폴리오와 분산투자',
      cols(str(c), h3('Half A, half B') + tbl(['', 'Recession', 'Boom', 'Expected'], [['Portfolio', '+5%', '+40%', '22.5%']], num=True)
           + '<div style="height:14px"></div>' + defs([('SD', '√[0.50 × (–0.175)^{2} + 0.50 × 0.175^{2}] = ==17.5%=='), ('Not', '0.50 × 45% + 0.50 × 10% = 27.5%'), ('Why', 'A and B move in opposite directions.')], 70), c='1.15fr 1fr', mid=True),
      tbl(['', 'Systematic', 'Unsystematic'], [
        ['Also called', 'Market risk, nondiversifiable', 'Unique risk, asset-specific'],
        ['Examples', 'Interest rates, inflation, GDP, tax law', 'A strike, a failed product, a lawsuit, a fire'],
        ['Large portfolio', 'Stays', 'Cancels: 30 to 50 stocks remove only 0.4 of a point'],
        ['Reward', '==Paid==', 'Not paid: it can be shed for free']], w=['18%', '38%', '44%']),
      trap('For portfolio SD, compute the portfolio’s return in each state first. Never average the standard deviations.'))

    d.add('Surprises', 'Only surprises move prices', '예상한 수익률과 예상 밖 수익률',
      tree(('R = E(R) + U', 'Expected 25%, actual 30%: U = +5%'), [
        ('Expected part', '이미 가격에 있다', [('E(R)', 'Already in the price you paid')]),
        ('Surprise, U', '평균은 0', [
            ('Systematic', 'Reaches nearly every asset: an unexpected rise in rates'),
            ('Unsystematic', 'Reaches one firm or a small group: a failed drug')]),
      ], w0=215, w1=270, w2=200, lp=12),
      tbl(['Measure', 'What it counts', 'Averages by weight?', 'Example'], [
        ['Expected return', 'The chance-weighted return', '**Yes**', '0.50 × 25% + 0.50 × 20% = 22.5%'],
        ['Standard deviation', 'All risk', '==No==', '17.5%, not 27.5%'],
        ['Beta', 'Systematic risk only', '**Yes**', '0.40 × 1.60 + 0.60 × 0.80 = 1.12']], w=['20%', '28%', '20%', '32%']),
      tbl(['Beta', '0', 'Below 1', '1', 'Above 1'], [['Means', 'Ignores the market', 'Dampens its moves', 'Moves one for one', 'Amplifies its moves'], ['Typical firms', 'T-bills', 'Utilities, staple foods (0.5)', 'Broad index', 'Airlines, luxury, technology (1.5)']], w=['16%', '18%', '24%', '18%', '24%']),
      trap('The test is how many firms a surprise reaches, not how big it is. A gold miner can have a high SD and a low beta.'))

    s = Chart(700, 400, (0, 2), (0, 25), l=60, r=40, top=8)
    s.axes([(0, '0'), (1, '1'), (1.2, '1.2'), (1.6, '1.6')], [(8, '8%'), (15, '15%')], 'Beta', 'E(R)')
    s.line([(0, 8), (2, 22)], 'ln').line([(0, 15), (1, 15), (1, 0)], 'lh').dot(1, 15).text(1, 15, 'Market', -10, -18, 't3', 'end')
    s.line([(1.6, 19.2), (1.6, 22)], 'la').dot(1.6, 22, 'fa').text(1.6, 22, 'A +2.8%', -12, -10, 'ta', 'end').line([(1.2, 16.4), (1.2, 13)], 'la').dot(1.2, 13, 'fa').text(1.2, 13, 'B –3.4%', 12, 8, 'ta').text(1.9, 21.3, 'SML', 4, 30, 't3')
    d.add('SML', 'The security market line', '증권시장선과 CAPM',
      cols(str(s), h3('R_f 8%, market premium 7%') + tbl(['', 'A, β 1.60', 'B, β 1.20'], [
            ['Offers', '22%', '13%'], ['SML requires', '8 + 1.6 × 7 = 19.2%', '8 + 1.2 × 7 = 16.4%'], ['Gap', '==+2.8%==', '==–3.4%=='], ['Verdict', 'Undervalued: buy', 'Overvalued: sell'],
            ['Reward-to-risk', '14% ÷ 1.60 = 8.75%', '5% ÷ 1.20 = 4.17%']], num=True), c='1.05fr 1fr', mid=True),
      flow([('Ratios differ', 'A pays 8.75% per unit of beta, B 4.17%'), ('Investors trade', 'Sell B, buy A'), ('Prices move', 'A rises, so its E(R) falls. B the opposite'), ('Equilibrium', 'Every ratio = the market’s 7.00%')]),
      trap('The market risk premium is E(R_M) – R_f = 7%, not E(R_M) = 15%. Above the line means **under**valued.'))

    d.add('Projects', 'From the SML to a project’s discount rate', '프로젝트 할인율',
      tbl(['40% at β 1.60, 60% at β 0.80', 'Working', 'Result'], [
        ['Portfolio beta', '0.40 × 1.60 + 0.60 × 0.80', '1.12'], ['Required return', '8% + 1.12 × 7%', '15.84%'],
        ['Check with the stocks', '0.40 × 19.2% + 0.60 × 13.6%', '15.84%']], num=True),
      h3('One test, said three ways', '같은 판정') + tbl(['Compare', 'Accept', 'Reject'], [
        ['Expected return and the SML', 'Expected is higher', 'Expected is lower'], ['Position on the graph', 'Above the line', 'Below the line'], ['NPV at the SML rate', 'Positive', 'Negative']], w=['40%', '30%', '30%']),
      cols(h3('A firm-wide rate on a risky project') + p('Too low, so bad projects are **accepted**. A β = 1.6 project needs 19.2%, whatever the firm’s beta.'),
           h3('A firm-wide rate on a safe project') + p('Too high, so good projects are **rejected**. The firm drifts toward risk.')),
      trap('Use the risk of the project, not of the firm: a utility’s software venture needs a software beta.'))
