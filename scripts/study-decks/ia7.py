from kit import *


def add(d):
    d.ch('c7', 'Ch 7', 'CAPM and APT')
    d.add('Map', 'CAPM and APT', '자산가격결정',
      tree(('Expected return', '균형에서 정해진다'), [
        ('CAPM', '모두가 시장 포트폴리오를 든다', [
            ('Market premium', '[[E(r_M) – r_f = Āσ_M^{2}]]'),
            ('Beta', '[[β = Cov(r_i, r_M) ÷ σ_M^{2}]]: the only risk that is paid'),
            ('SML', '[[E(r) = r_f + β(E(r_M) – r_f)]]')]),
        ('Applications', '적용', [
            ('Portfolio beta', 'A plain weighted average of betas'),
            ('Alpha', 'Forecast – required. Above zero: buy'),
            ('SCL regression', 'Slope = beta, intercept = alpha')]),
        ('Evidence', '검증과 이상현상', [
            ('Roll’s critique', 'The true market portfolio cannot be observed'),
            ('SML too flat', 'Low-beta assets earned more than predicted'),
            ('Anomalies', 'Size, value, momentum, profitability')]),
        ('More factors', '다요인모형', [
            ('Fama-French', 'Market + SMB (size) + HML (value)')]),
        ('APT', '차익거래 가격결정이론', [
            ('No arbitrage', 'Same beta, same expected return'),
            ('Multifactor APT', '[[E(r) = r_f + Σβ_kRP_k]], signs kept')]),
      ], w0=200, w1=330, w2=240, lp=7))

    c = Chart(660, 420, (0, 2.2), (0, 18), l=60, r=20)
    c.axes([(0, '0'), (.5, '0.5'), (1, '1'), (1.5, '1.5'), (2, '2')], [(4, '4%'), (10, '10%')], 'Beta', 'E(r)')
    c.line([(0, 4), (2.15, 4 + 2.15 * 6)], 'la').line([(1, 0), (1, 10), (0, 10)], 'lh')
    for x, n in ((.4, 'Duke 6.4%'), (.6, 'Coca-Cola 7.6%'), (1.2, 'Apple 11.2%'), (2, 'Tesla 16.0%')):
        c.dot(x, 4 + 6 * x).text(x, 4 + 6 * x, n, 4 if x == 2 else 14, 34 if x == 2 else 18, 'ts', 'middle' if x == 2 else 'start')
    c.dot(1, 10, 'fa').text(1, 10, 'Market', -10, -18, 'ta', 'end').text(0, 4, 'r_f', 12, -22, 'ta').text(1.6, 13.6, 'SML', -8, -20, 't3', 'end')
    d.add('Beta and SML', 'Beta and the SML', '베타와 증권시장선',
      cols(h3('From equilibrium to beta', '논리 순서') + defs([
            ('One portfolio', 'Same inputs, one r_f: everyone holds M, at market-value weights.'),
            ('What a stock adds', '{{e|Inside M it matters only through}} [[Cov(r_i, r_M)]]. {{e|Firm-specific risk is already gone.}}'),
            ('Equal reward', '[[(E(r_i) – r_f) ÷ Cov_{iM}]] is the same for every asset. That is the SML.')], 200)
          + GAP + h3('Computing beta', '베타 계산') + defs([
            ('From covariance', '[[Cov ÷ σ_M^{2}]] = 0.0384 ÷ 0.20^{2} = 0.96'),
            ('{{p|From correlation}}', '[[ρσ_i ÷ σ_M]] = 0.60 × 32 ÷ 20 = 0.96'),
            ('{{p|Portfolio}}', '0.40(1.30) + 0.35(0.80) + 0.25(0) = 0.80. {{p|Target β}}: borrow at r_f, weight = target ÷ β_P')], 200),
          str(c), c='1.12fr 1fr', mid=True),
      tbl(['β > 1', 'β = 1', '0 < β < 1', 'β = 0', 'β < 0'], [['Aggressive', '**The market**', '**Defensive**: utilities', '**T-bills**: earns r_f', '**Hedge**: at times gold']], w=['20%'] * 5),
      trap('Multiply beta by the **premium** E(r_M) – r_f, not by E(r_M). A high σ does not mean a high β.'))

    k = Chart(660, 280, (0, 42), (0, 13), l=56, r=16, top=8)
    k.axes([(25, '25%'), (36, '36%')], [(3, '3%'), (9, '9%')], 'σ', 'E(r)').line([(0, 3), (41, 12.84)], 'ln').dot(25, 9).text(25, 9, 'M', -8, -18, 't3', 'end')
    k.dot(36, 7.32, 'fa').text(36, 7.32, 'S 7.32%', 0, 28, 'ta', 'middle').text(14, 6.36, 'CML', -6, -20, 't3', 'end').line([(36, 7.6), (36, 11.64)], 'lh')
    m = Chart(660, 280, (0, 1.64), (0, 13), l=56, r=16, top=8)
    m.axes([(.72, '0.72'), (1, '1')], [(3, '3%'), (9, '9%')], 'β', 'E(r)').line([(0, 3), (1.6, 12.6)], 'la').dot(1, 9).text(1, 9, 'M', -8, -18, 't3', 'end')
    m.dot(.72, 7.32, 'fa').text(.72, 7.32, 'S 7.32%', 14, 18, 'ta').text(1.4, 11.4, 'SML', -12, -16, 't3', 'end')
    d.add('Three lines', 'CML, SML and SCL', '세 직선 비교',
      cols(str(k), str(m)),
      tbl(['', 'CML', 'SML', 'SCL'], [
        ['Horizontal axis', 'Total risk σ', 'Systematic risk β', 'Market excess return R_M'],
        ['What plots on it', 'Only efficient mixes of M and r_f', 'Every security and portfolio', 'One stock’s monthly returns'],
        ['Slope', '[[(E(r_M) – r_f) ÷ σ_M]]', '[[E(r_M) – r_f]]', '{{g|Beta (intercept: alpha)}}'],
        ['A point below', '==Normal== for a single stock', '==Overpriced==', '{{g|Bad firm news that month}}'],
        ['Used to', 'Choose your own portfolio', 'Price an asset, set a hurdle rate', 'Estimate β and α']], w=['19%', '28%', '28%', '25%']),
      trap('Price one stock on the SML with β, not on the CML with σ: S earns 7.32%, not 11.64%.'))

    a = Chart(660, 340, (0, 2), (2, 18), l=72, r=20, top=8)
    a.axes([(0, '0'), (1, '1'), (1.3, '1.3'), (2, '2')], [(4, '4%'), (11.8, '11.8%'), (14, '14%')], 'Beta', '')
    a.line([(0, 4), (2, 16)], 'ln').line([(1.3, 2), (1.3, 11.8)], 'lh').line([(0, 11.8), (1.3, 11.8)], 'lh').line([(0, 14), (1.3, 14)], 'lh')
    a.line([(1.3, 11.8), (1.3, 14)], 'la').dot(1.3, 14, 'fa').dot(1.3, 11.8).text(1.3, 14, 'α = +2.2%: buy', -10, -22, 'ta', 'end').text(1.8, 14.8, 'SML', 10, 22, 't3')
    a.text(1.05, 5.2, 'Below: overpriced', 0, 0, 'ts').text(.06, 16.6, 'Above: underpriced', 0, 0, 'ts')
    d.add('Alpha', 'Alpha and beta estimation', '알파와 베타 추정',
      cols(str(a), h3('XYZ at $50, β 1.30') + tbl(['Step', 'Working', 'Result'], [
            ['Forecast', '(54 – 50 + 3) ÷ 50', '14.0%'], ['Required', '4% + 1.30 × 6%', '11.8%'],
            ['{{p|Alpha}}', '14.0% – 11.8%', '==+2.2%=='], ['{{p|Fair price}}', '(54 + 3) ÷ 1.118', '$50.98']], num=True)
          + '<div style="height:14px"></div>' + p('{{g|Above the SML: α > 0, buy. Below: sell.}} Buying pushes the price up until α = 0.'), mid=True),
      h3('Estimating beta: the SCL', '60개월 초과수익률 회귀') + defs([
        ('{{p|Is β reliable?}}', 'β 1.20, standard error 0.185, t = 6.49. The 95% interval still runs from 0.83 to 1.57.'),
        ('{{p|Is α real?}}', '0.50 ÷ 0.63 = 0.79, below 2.00: α = 0 cannot be rejected, as the CAPM predicts.'),
        ('Adjusted β', '(2/3)(1.20) + 1/3 = 1.13: estimates drift toward 1.')], 210),
      trap('Include the dividend in both the forecast and the fair price. Above the SML means **under**priced.'))

    d.add('Evidence', 'CAPM evidence and factor models', 'CAPM의 한계와 다요인모형',
      tree(('CAPM evidence', ''), [
        ('Hard to test', 'Roll (1977)', [
            ('Market portfolio', 'Must hold every risky asset. The S&P 500 tests only the proxy')]),
        ('SML too flat', '기울기가 낮다', [
            ('Low beta', 'Earned more than predicted: the basis of low-volatility funds')]),
        ('Anomalies', '베타로 설명되지 않는 수익', [
            ('Size', 'Small caps earned more than their betas justify'), ('Value', 'High book-to-market beat low book-to-market'),
            ('Momentum', '3 to 12-month winners keep winning for months')]),
      ], w0=200, w1=270, w2=200, lp=4),
      cols(h3('Fama-French', '3요인모형') + '<p class="fx">' + t('[[E(r) – r_f = β_M(E(r_M) – r_f) + β_{SMB}E(SMB) + β_{HML}E(HML)]]') + '</p>' + '<div style="height:10px"></div>' + defs([
            ('SMB', 'Small minus big. Small firms lose funding when credit tightens.'),
            ('HML', 'High minus low book-to-market: value minus growth.')], 90),
        tbl(['A firm that earned 14%', 'CAPM', 'Three-factor'], [
            ['Market 1.10 × 6.0%', '6.6%', '6.6%'], ['Size 0.60 × 2.5%', '', '1.5%'], ['Value 0.80 × 4.0%', '', '3.2%'],
            ['#sum', 'Required, r_f 4%', '10.6%', '15.3%'], ['{{p|Alpha}}', '+3.4%', '==–1.3%==']], num=True), c='1.2fr 1fr'),
      trap('The benchmark can flip alpha. An anomaly means either that markets are inefficient or that there is more than one risk factor.', 'Key'))

    d.add('APT', 'Arbitrage pricing theory', '차익거래 가격결정이론',
      cols(h3('Same beta, same return', '아니면 무위험 이익') + tbl(['C offers 6%, β 0.50', 'Today', 'β', 'In a year'], [
            ['Short C', '+$1,000,000', '–0.50', '–$60,000'], ['Buy half M, half bills', '–$1,000,000', '+0.50', '+$70,000'],
            ['#sum', '{{p|Net}}', '$0', '0', '==+$10,000==']], num=True) + '<div style="height:12px"></div>'
            + p('{{e|Selling C lowers its price until the gap closes: that is how arbitrage enforces the APT.}} The benchmark matches C’s beta: 0.5(10%) + 0.5(4%) = 7%. Selling C lowers its price and raises its return until the gap closes.'),
        h3('Several factors', '부호를 지킨다') + tbl(['Factor', 'β × premium', ''], [
            ['Industrial production', '1.20 × 6.0%', '+7.2%'], ['Unexpected inflation', '0.70 × (–7.0%)', '–4.9%'],
            ['#sum', 'Required, r_f 4%', '', '6.3%']], num=True) + '<div style="height:12px"></div>'
            + p('A negative premium marks a hedge: the factor pays off in feared states, so investors accept less.'), c='1.15fr 1fr'),
      tbl(['', 'CAPM', 'APT'], [
        ['{{e|Core assumption}}', 'Everyone optimizes mean and variance', 'No arbitrage, returns follow a factor model'],
        ['{{e|Who must be rational}}', 'Essentially every investor', 'A few well-funded arbitrageurs'],
        ['{{e|Number of factors}}', 'One: the market', 'Any number'],
        ['Applies to', 'Every security', 'Well-diversified portfolios'],
        ['{{e|Weakness}}', 'Strong assumptions, rejected by the data', 'Silent on which factors matter']], w=['24%', '38%', '38%']))
