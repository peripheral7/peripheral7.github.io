from kit import *

def add(d):
    d.ch('c9', 'Ch 9', 'Behavioral Finance')
    d.add('Map', 'Why a wrong price can last', '가격 오류가 생기고 남는 이유',
      tree(('Mispricing lasts', '둘 다 있어야 한다: 투자자의 실수 + 차익거래의 한계'), [
        ('Information-processing errors', '정보처리 오류: 믿음이 틀림', [
            ('Forecasting errors', 'Too much weight on recent experience'),
            ('Overconfidence', 'Own precision and skill overrated'),
            ('Conservatism', 'Beliefs updated too slowly: ==underreaction=='),
            ('Representativeness', 'Small sample read as the whole population: ==overreaction==')]),
        ('Behavioral biases', '행동 편향: 선택이 어긋남', [
            ('Framing', 'The choice changes with the wording'),
            ('Mental accounting', 'Money kept in separate mental pots'),
            ('Regret avoidance', 'An unconventional loss hurts more'),
            ('Affect', 'Drawn to stocks one feels good about'),
            ('Prospect theory', 'Value comes from gains and losses, not from wealth')]),
        ('Limits to arbitrage', '차익거래의 한계: 고칠 수 없음', [
            ('Fundamental risk', 'The gap can widen before it closes'),
            ('Implementation costs', 'Shorting is expensive or impossible'),
            ('Model risk', 'Perhaps your valuation is the wrong one')]),
        ('Evidence', '증거: 일물일가 법칙 위반', [
            ('Twin shares', 'Royal Dutch and Shell: 35% below to 15% above parity'),
            ('Equity carve-out', '3Com and Palm: the rest of 3Com priced at –$60.78 a share'),
            ('Closed-end funds', 'Shares 10–20% below net asset value')]),
        ('Technical analysis', '기술적 분석: 추세가 있을 수 있다', [
            ('Trend tools', 'Dow theory, moving average, breadth, relative strength'),
            ('Sentiment indicators', 'Trin, confidence index, put/call ratio')]),
      ], w0=215, w1=330, w2=255, lp=2))

    under = Chart(660, 290, (0, 10), (0, 10), l=8, r=150, top=10, b=40)
    under.axes(xl='Time after good news', yl='')
    under.line([(0, 2), (1.5, 2), (1.5, 6), (10, 6)], 'ln')
    under.line([(1.5, 2), (1.6, 3.8)] + [(1.6 + i * .28, 6 - 2.2 * (0.82 ** i)) for i in range(1, 30)], 'ld')
    under.line([(1.5, 2), (1.6, 8.6), (2.4, 9.1), (3.2, 9)] + [(3.2 + i * .34, 6 + 3 * (0.8 ** i)) for i in range(1, 21)], 'la')
    under.text(10, 6, 'Fair value', 10).text(2.5, 4.3, 'Underreaction: drifts up', 14, 12, 'ts').text(3.7, 9, 'Overreaction: falls back', 10, 0, 'ta')
    d.add('Errors', 'Information-processing errors', '정보처리 오류',
      tree(('The belief itself is wrong', '가치 추정이 틀림'), [
        ('Price moves too far', '과잉반응', [
            ('Forecasting errors', 'Extreme forecasts from recent news: a high P/E after a good report'),
            ('Representativeness', 'A few good quarters read as a new era, then a reversal')]),
        ('Price moves too little', '과소반응', [
            ('Conservatism', 'Part of the way, then a drift after earnings news')]),
        ('Investor trades badly', '거래 습관', [
            ('Overconfidence', 'Too much trading, too little diversification')]),
      ], w0=230, w1=300, w2=235, lp=7),
      cols(str(under), h3('One framework, both Chapter 8 patterns') + defs([
        ('Momentum', 'Over a few months. **Conservatism**: belief is still catching up.'),
        ('Reversal', 'Over 3 to 5 years. **Representativeness**: the overshoot is corrected.')], 160), c='1.05fr 1fr', mid=True),
      trap('Conservatism moves prices too little, representativeness too much. The four errors do not point the same way.'))

    v = lambda x: x ** .88 if x >= 0 else -2.25 * (-x) ** .88
    c = Chart(660, 500, (-24, 24), (-36, 18), l=10, r=10, top=6, b=10)
    c.raw(f'<path class="ax" d="M{c.X(-24)} {c.Y(0)}H{c.X(24)}M{c.X(0)} {c.Y(18)}V{c.Y(-36)}"/>')
    c.fn(v, -22, 0, 'la').fn(v, 0, 22, 'ln')
    c.line([(10, 0), (10, v(10))], 'lh').line([(-10, 0), (-10, v(-10))], 'lh').dot(10, v(10)).dot(-10, v(-10), 'fa')
    c.text(10, v(10), '+7.59', -6, -20, '', 'end').text(-10, v(-10), '–17.07', -14, -4, 'ta', 'end')
    c.text(10, 0, '+$10', 0, 20, 'ts', 'middle').text(-10, 0, '–$10', 0, -22, 'ts', 'middle')
    c.text(24, 0, 'Gain', 0, 22, 'ts', 'end').text(-24, 0, 'Loss', 0, -22, 'ts').text(0, 17, 'Value', 12, 0, 'ts')
    c.text(2, -23, 'Reference point: the price paid', 0, 0, 'ts').line([(1.8, -21), (.4, -1.5)], 'lh')
    d.add('Biases', 'Behavioral biases and prospect theory', '행동 편향과 전망이론',
      cols(h3('Four biases', '선택이 어긋남') + defs([
          ('Framing', '“Made money in 8 of 10 years” is accepted, “lost money in 2 of 10” is refused.'),
          ('Mental accounting', 'Spends dividends freely but refuses to sell shares for the same amount.'),
          ('Regret avoidance', 'Losing 20% in a blue chip is forgiven, losing 20% in a small-cap is not.'),
          ('Affect', 'Holds the employer’s stock and a favourite brand without extra analysis.')], 215)
        + '<div style="height:12px"></div>' + h3('Prospect theory', '기준점에서 본 이익과 손실') + defs([
          ('Gains: concave', 'Risk-averse. Takes a sure +$10 (7.59) over 50:50 of $0 or +$20 (6.98).'),
          ('Losses: convex', 'Risk-seeking. Takes 50:50 of $0 or –$20 (–15.71) over a sure –$10 (–17.07).'),
          ('Loss aversion', 'A loss hurts about ==2.25 times== as much as the same gain pleases.')], 215),
        str(c), c='1.2fr 1fr', mid=True),
      trap('Ask first whether the **belief** is wrong (an error) or the belief is right and the **choice** is inconsistent (a bias).'))

    d.add('Limits', 'Limits to arbitrage', '차익거래의 한계',
      p('You are sure a stock at $80 is worth $50, so you short it. Three things can still go wrong.', 'fx'),
      tbl(['Limit', 'What goes wrong', 'In the $80 trade', 'Seen in'], [
        ['Fundamental risk', 'The mispricing widens before it closes', 'Price goes to $100 first: a loss of $20, or 25%. You may be forced out before being right', 'Twin shares, for years'],
        ['Implementation costs', 'The trade is costly or cannot be put on', 'You must borrow the share: none to borrow, a high fee, or a recall at the worst moment', 'Palm: about 40% a year to borrow'],
        ['Model risk', 'You may be the one who is wrong', 'Perhaps $80 is right and $50 is wrong. The price alone cannot tell you', 'Any valuation that needs a forecast']],
        w=['20%', '25%', '36%', '19%']),
      h3('Why overpricing outlasts underpricing', '고평가가 더 오래 남는 이유') + '<div style="height:12px"></div>' +
      tree(('Wrong price', '가격 오류'), [
        ('Too low', '저평가', [('Buy', 'Anyone with cash can do it: corrected quickly')]),
        ('Too high', '고평가', [('Short', 'Must borrow, pay and risk a recall: ==corrected slowly==')])],
        w0=190, w1=180, w2=120, lp=9),
      trap('All three bite hardest when the price is furthest from value, so arbitrage is weakest exactly where it is most needed.', 'Key'))

    d.add('Evidence', 'Evidence: the law of one price fails', '증거: 일물일가 법칙 위반',
      tbl(['Case', 'What must hold', 'What the market did', 'Why nobody fixed it'], [
        ['Twin shares', 'Royal Dutch : Shell = 60 : 40, so [[V_{60} = 1.5 × V_{40}]] by charter', '35% below to 15% above parity. At parity only in 2001', '**Fundamental risk**: the gap could widen for years'],
        ['Carve-out', '3Com holds 1.5 Palm per share, so [[P_{3Com} ≥ 1.5 × P_{Palm}]]', '$81.81 against 1.5 × $95.06 = $142.59. Stub ==–$60.78==, for 47 trading days', '**Implementation costs**: short interest 2.6% to 47%, borrowing about 40% a year'],
        ['Closed-end funds', 'Share price = net asset value of listed holdings', 'Routinely 10–20% below NAV', 'The same limits, quietly']],
        w=['15%', '30%', '28%', '27%']),
      h3('Bubbles', '거품: 지나간 뒤에야 분명하다') + '<div style="height:14px"></div>' + flow([
        ('Recent gains', 'Real and easy to project forward'), ('A new era', 'Representativeness'),
        ('Doubt driven out', 'Overconfidence, limits to arbitrage'), ('Collapse', 'The implied growth was impossible')]),
      cols(h3('For the critique', '찬성') + p('Biases are documented in experiments outside finance. Limits to arbitrage are a real mechanism. It explains why Chapter 8 patterns may be stable.'),
           h3('Against it', '반대') + p('A bias fits almost any pattern, chosen afterwards. Over- and underreaction appear equally often, as chance would give. No model of the right price.')),
      )

    d.add('Technical', 'Technical analysis', '기술적 분석',
      tbl(['Tool', 'How it is computed', 'How it is read', 'Lecture example'], [
        'Trend and correction',
        ['Dow theory', 'Tide: years. Wave: months. Ripple: daily', 'Turn: rally fails the last high **and** the last low breaks', '148 < 150, then 135 < 140'],
        ['Moving average', 'Mean of the last n closes', 'Price crosses above: buy. Below: sell. It lags', 'Price 57 to 54, MA 53.0 to 53.8'],
        ['Breadth', 'Running total of advances – declines', 'Index high, A–D line falling: a narrow rally', 'Index +9.65%, breadth 1 – 9 = –8'],
        ['Relative strength', 'Stock price ÷ index', 'Rising: beating the index, not just rising', '+10% against index +15%: falls'],
        'Sentiment',
        ['Trin', 'Volume per decliner ÷ volume per advancer', 'Above 1: bearish', '1.25 ÷ 0.75 = ==1.67=='],
        ['Confidence index', 'Top-rated yield ÷ intermediate-grade yield', 'Rising: confidence, or just higher yields', '5 ÷ 7 = 0.714, 5 ÷ 6 = 0.833'],
        ['Put/call ratio', 'Puts outstanding ÷ calls outstanding', 'Follow the crowd or fade it: opposite trades', '1.8 ÷ 2.0 = 0.90']],
        w=['16%', '28%', '33%', '23%']),
      trap('Slow adjustment gives a **reason** for trends, not evidence. Coin flips also show tops and channels, so test on new data and after costs.', 'Warning'))
