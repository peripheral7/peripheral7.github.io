from kit import *


def add(d):
    d.ch('c8', 'Ch 8', 'Efficient Markets')
    d.add('Map', 'Is the news already in the price?', '정보는 이미 가격에 있는가',
      tree(('Efficient market hypothesis', '효율적 시장 가설'), [
        ('What it claims', '주장', [
            ('Random walk', 'Price changes follow news, and news is unpredictable'),
            ('Three forms', 'Strong ⇒ semistrong ⇒ weak'),
            ('Not perfect', 'Research is costly, so some mispricing must survive')]),
        ('What it implies', '투자 전략에 주는 뜻', [
            ('Technical analysis', 'Useless if the weak form holds'),
            ('Fundamental analysis', 'Useless on public data if the semistrong form holds'),
            ('Active management', 'Must earn its own costs first')]),
        ('How it is tested', '검증', [
            ('Event study', '[[e_t = r_t – (a + br_{M,t})]], then [[CAR = Σe_t]]'),
            ('Three obstacles', 'Magnitude, selection bias, lucky event'),
            ('Joint hypothesis', 'Every test also tests the model of normal return')]),
        ('Anomalies', '이상현상', [
            ('Over time', 'Momentum in months, reversal in 3 to 5 years'),
            ('Across firms', 'Small, value, low P/E, neglected, earnings drift'),
            ('Three readings', 'Risk premium, inefficiency, data mining')]),
        ('Managers', '전문가의 성과', [
            ('Funds', '89.9% of large-cap funds trailed the index over 15 years'),
            ('Persistence', 'Losers repeat, winners mostly do not')]),
      ], w0=215, w1=290, w2=265, lp=4))

    f = '''<svg viewBox="0 0 640 400" role="img"><rect class="bx" x="1" y="1" width="638" height="398"/><rect class="bx" x="28" y="104" width="584" height="274"/><rect class="b0" x="56" y="236" width="528" height="120"/><rect class="bx" x="56" y="236" width="528" height="120"/>
<text class="t3" x="28" y="44">Strong</text><text class="ts" x="28" y="76">All information, even inside information</text>
<text class="t3" x="56" y="144">Semistrong</text><text class="ts" x="56" y="176">All public information: statements, news,</text><text class="ts" x="56" y="204">forecasts, filings</text>
<text class="t3" x="84" y="280">Weak</text><text class="ts" x="84" y="312">Past prices and trading volume</text></svg>'''
    d.add('Three forms', 'Three forms, one inside the next', '효율성의 세 형태',
      cols(f, h3('What each form makes useless', '초과이익이 안 나는 것') + defs([
            ('Weak', 'Technical analysis.'), ('Semistrong', 'Technical analysis, and fundamental analysis of public data.'),
            ('Strong', 'Everything. Not seriously maintained: insider trading is banned because it works.')], 170)
          + GAP + h3('What a steady profit rejects', '거꾸로 읽기') + defs([
            ('From past prices', 'Weak, semistrong and strong.'), ('From news', 'Semistrong and strong, not weak.'),
            ('From inside tips', 'Only strong.')], 190), c='1fr 1.1fr', mid=True),
      cols(h3('Random walk', '가격 변화를 예측할 수 없다') + p('[[E(P_{t+1}) = P_t × (1 + E(r))]]. $50 with a 1% expected return: $50.50, whatever happened yesterday. Prices still drift up.'),
           h3('A forecast destroys itself', '예측은 스스로 사라진다') + p('A model says +20% in three days. Everyone buys today, the price jumps at once, and only the normal return is left.')),
      trap('Semistrong implies weak, never the reverse. A random walk is not a zero expected return.'))

    c = Chart(760, 330, (-10, 20), (-2, 18), l=62, r=110, top=8)
    c.axes([(-10, '–10'), (0, '0'), (10, '10'), (20, '20')], [(0, '0%'), (10, '10%')], 'Days from the announcement', 'CAR')
    c.line([(0, -2), (0, 18)], 'lh').line([(-10, 0), (0, 0), (0, 10), (20, 10)], 'ln')
    c.line([(0, 3)] + [(i, 10 - 7 * .84 ** i) for i in range(1, 21)], 'ld').line([(0, 0), (0, 16)] + [(i, 10 + 6 * .84 ** i) for i in range(1, 21)], 'la')
    c.text(20, 10, 'Efficient', 12, 0, 't3').text(3, 14.2, 'Overreaction: gives back', 10, -14, 'ta').text(4, 5.6, 'Underreaction: drifts', 16, 10, 'ts')
    d.add('News', 'How a price should react to news', '뉴스와 초과수익률',
      cols(str(c), h3('Reading the CAR path', '누적초과수익률') + defs([
            ('Before day 0', 'Rising: the news leaked. Flat: no leak.'), ('On day 0', 'A jump: the market reacts.'),
            ('After day 0', 'Flat: efficient. Still rising: too slow. Falling back: overshot.')], 160), c='1.3fr 1fr', mid=True),
      tbl(['Day', 'Stock r_t', 'Market r_{M,t}', 'Expected 0.1 + 1.2 r_{M,t}', 'Abnormal e_t', 'CAR'], [
        ['–2', '0.4%', '0.5%', '0.7%', '–0.3%', '–0.3%'],
        ['–1', '2.6%', '–0.5%', '–0.5%', '+3.1%', '2.8%'], ['0', '8.3%', '1.0%', '1.3%', '+7.0%', '==9.8%=='], ['+1', '0.1%', '0.0%', '0.1%', '0.0%', '9.8%']], num=True),
      trap('+3.1% on day –1, when the market fell, points to a leak. After day 0 the CAR stays at 9.8%: the reaction itself was efficient.', 'Reading'))

    d.add('Tests', 'Why efficiency is hard to test', '검증이 어려운 이유',
      tree(('No test is decisive', ''), [
        ('Three obstacles', '실력을 숨기거나 흉내 낸다', [
            ('Magnitude', '$5bn × 0.1% = $5m a year of skill, too small to see in the noise'),
            ('Selection bias', 'Profitable rules are kept secret. We study the rest'),
            ('Lucky event', '1,000 × 0.5^{5} = 31.25 managers win five years running by luck')]),
        ('Joint hypothesis', '결합가설 문제', [
            ('What is tested', 'Efficiency **and** the model that defines a normal return'),
            ('An anomaly means', 'Inefficiency, or a risk the model missed. No way to tell'),
            ('Partial escape', 'Short event windows: a day’s normal return is tiny')]),
      ], w0=200, w1=300, w2=230, lp=9),
      tbl(['Stock 5.00%, market 0.10%, r_f 0.02%', 'Normal return (CAPM)', 'Abnormal'], [
        ['Beta 1.5', '0.02 + 1.5 × 0.08 = 0.140%', '4.860%'], ['Beta 0.8', '0.02 + 0.8 × 0.08 = 0.084%', '4.916%']], num=True),
      trap('A wrong beta moves the one-day answer by only 0.056 points. That is why short windows give the cleanest evidence.', 'Key'))

    d.add('Anomalies', 'Anomalies, and three ways to read them', '이상현상과 세 가지 해석',
      tbl(['Anomaly', 'The pattern', 'The usual counterargument'], [
        'Past returns (weak form)',
        ['Momentum', 'Winners keep winning for months: underreaction', 'Frequent trading, so costs absorb much of it'],
        ['Reversal', 'Past losers win over 3 to 5 years: overreaction', 'A risk premium that changes over time'],
        'Public information (semistrong form)',
        ['Small firm, January', 'Small firms earned more than beta justifies', 'Illiquidity, distress, poor information'],
        ['Value, low P/E', 'High book-to-market and low P/E outperformed', 'A proxy for a risk the model omits'],
        ['Neglected firms', 'Firms few analysts follow earned more', 'Pay for information cost and illiquidity'],
        ['Earnings drift', 'Prices drift for weeks after an earnings surprise', '==Hardest to dismiss==: public news, slow drift']],
        w=['21%', '42%', '37%']),
      flow([('Risk premium', 'Returns are real. The model misses a risk'), ('Inefficiency', 'Prices absorb information slowly'), ('Data mining', 'Many rules tried on the same decades')], par=True),
      trap('Surviving **out of sample** speaks against data mining. Fading after publication fits either side: traded away, or never real.'))

    b = Chart(600, 250, (0, 3), (0, 100), l=10, r=10, top=34, b=36)
    for i, (n, v) in enumerate((('1 year', 78.8), ('10 years', 85.6), ('15 years', 89.9))):
        b.rect(i + .18, i + .82, 0, 100, 'b0').rect(i + .18, i + .82, 0, v, 'fa' if i == 2 else 'b1')
        b.text(i + .5, 100, f'{v}%', 0, -20, 'ta' if i == 2 else '', 'middle').text(i + .5, 0, n, 0, 22, 'ts', 'middle')
    d.add('Managers', 'Do professionals beat the market?', '전문가의 성과와 결론',
      cols(h3('Large-cap funds trailing the S&P 500') + str(b),
        h3('Why the average must lose', '수익의 산술') + defs([
            ('Before costs', '[[w_Pr_M + w_Ar_A = r_M]], so [[r_A = r_M]]. No theory needed.'),
            ('After costs', 'Beat by 60 bp, charge 100 bp: –40 bp.'),
            ('Persistence', 'Losers repeat because costs repeat. Winners look like luck.'),
            ('Analysts', 'Prices move when advice is published. Conflicts skew it to “buy”.')], 170), c='1fr 1.2fr', mid=True),
      h3('So, are markets efficient?', '결론') + defs([
        ('Supported', 'Public news is priced fast, most managers trail, and published strategies stop working.'),
        ('Unsettled', 'The earnings drift resists a risk story, no test is decisive, and thinly followed stocks differ.'),
        ('Advice', 'Keep costs low, diversify, and be sceptical of anyone selling a rule.')], 170),
      trap('Passive investing still needs a manager: risk tolerance, taxes, horizon and hedging differ even if prices are right.', 'Key'))
