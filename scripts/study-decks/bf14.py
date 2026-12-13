from kit import *


def add(d):
    d.ch('c14', 'Ch 14', 'Dividends and Payout')
    d.add('Map', 'Does paying a dividend make anyone richer?', '배당정책의 구조',
      tree(('Payout', '주주에게 돌려주기'), [
        ('Cash dividend', '현금배당', [
            ('Four kinds', 'Regular, extra, special, liquidating'),
            ('Four dates', 'Declaration, ex-dividend, record, payment'),
            ('Price effect', '[[P_{ex} = P – D]]')]),
        ('Does policy matter?', '배당정책 무관련성', [
            ('Perfect market', 'No: timing does not change value'),
            ('Homemade dividends', 'Sell or reinvest to build any pattern')]),
        ('Real frictions', '현실의 마찰', [
            ('Low payout', 'Taxes, issue costs, covenants'),
            ('High payout', 'Income needs, tax-exempt holders, agency'),
            ('Clienteles', 'Investors sort themselves out')]),
        ('Repurchase', '자사주 매입', [
            ('Price, EPS', 'Price unchanged, EPS up, P/E down')]),
        ('Splits', '주식분할', [
            ('Split, stock dividend', 'More shares, lower price, same value'),
            ('Reverse split', 'Fewer shares, higher price')]),
        ('Evidence', '실제 배당', [
            ('Smoothing', 'Raised slowly, almost never cut')]),
      ], w0=170, w1=290, w2=260, lp=3))

    t_ = '''<svg viewBox="0 0 1472 150" role="img"><path class="ln" d="M10 40H1462"/><g class="fi"><circle cx="120" cy="40" r="8"/><circle cx="900" cy="40" r="8"/><circle cx="1330" cy="40" r="8"/></g><circle class="fa" cx="560" cy="40" r="10"/>
<text class="t3" x="120" y="82" text-anchor="middle">Declaration</text><text class="ts" x="120" y="112" text-anchor="middle">Board votes:</text><text class="ts" x="120" y="138" text-anchor="middle">a legal liability</text>
<text class="t3 ta" x="560" y="82" text-anchor="middle">Ex-dividend</text><text class="ta" x="560" y="112" text-anchor="middle">Price falls by D</text><text class="ts" x="560" y="138" text-anchor="middle">Buy before this day to get it</text>
<text class="t3" x="900" y="82" text-anchor="middle">Record</text><text class="ts" x="900" y="112" text-anchor="middle">List of holders</text>
<text class="t3" x="1330" y="82" text-anchor="middle">Payment</text><text class="ts" x="1330" y="112" text-anchor="middle">Cash goes out</text></svg>'''
    d.add('Cash dividend', 'Four dates, and only one moves the price', '배당 일정과 배당락',
      t_,
      tbl(['', 'United States', 'Korea'], [
        ['Ex-date', '==Same day== as the record date, since 2024', 'One business day before the record date'],
        ['Frequency', 'Usually quarterly', 'Usually yearly, quarterly spreading'],
        ['Order', 'Amount known before the record date', 'Until 2023 the record date came first. Since the reform, after the AGM']], w=['16%', '38%', '46%']),
      cols(h3('Harlow pays out $300,000', '100,000 shares') + tbl(['', 'Before', 'After'], [['Price', '$30.00', '30 – 3 = $27.00'], ['P/E, EPS $2.40', '12.5', '11.25'], ['#sum', '100 shares', '$3,000', '$2,700 + $300 cash']], num=True),
           h3('Kinds of dividend') + defs([('Regular', 'On a schedule, expected to continue.'), ('Extra', 'On top of the regular one, may not repeat.'), ('Special', 'One-off, often after an asset sale.'), ('Liquidating', 'Part of the business is paid out.')], 130)),
      trap('The fall on the ex-date is not a loss: count the cash too. A dividend is not an expense, it comes out of after-tax income.'))

    d.add('Irrelevance', 'In a perfect market, policy does not matter', '배당 무관련성과 자가배당',
      tbl(['Per share, R = 10%', 'A: pay as it arrives', 'B: pay $110 now', 'Why'], [
        ['Date 1', '$100.00', '$110.00', 'B sells $1,000 of new shares to pay it'], ['Date 2', '$100.00', '$89.00', '(10,000 – 1,000 × 1.10) ÷ 100'],
        ['Value today', '90.91 + 82.64 = **$173.55**', '100.00 + 73.55 = **$173.55**', '$10 more now is paid for by $11 less later']], w=['18%', '26%', '26%', '30%']),
      h3('Homemade dividends', '원하는 배당을 직접 만든다') + tbl(['', 'Firm pays A, she wants B', 'Firm pays B, she wants A'], [
        ['Price after the dividend', '100 ÷ 1.10 = $90.91', '89 ÷ 1.10 = $80.91'], ['Trade', 'Sell 10 ÷ 90.91 = 0.11 of a share', 'Buy 10 ÷ 80.91 = 0.1236 of a share'],
        ['Cash at date 1', '100 + 10 = $110', '110 – 10 = $100'], ['Cash at date 2', '0.89 × 100 = $89', '89 + 0.1236 × 89 = $100']], w=['24%', '38%', '38%']),
      cols(h3('The assumptions') + p('No taxes, no cost to issue or trade shares, and the firm’s investment plan is fixed.'), h3('The conclusion') + p('Nobody pays the firm for a pattern she can build herself, so dividend policy does not change the share’s value.')),
      trap('Trade at the **ex-dividend** price, $90.91, not at $100.'))

    d.add('Frictions', 'Why payout policy matters in reality', '현실에서 배당정책이 중요한 이유',
      tree(('Which way do frictions push?', ''), [
        ('Toward low payout', '배당을 줄이는 요인', [
            ('Taxes', 'Dividends are taxed now. A gain is taxed only on sale'),
            ('Issue costs', 'Paying out, then selling new shares, costs fees'),
            ('Covenants', 'Loan agreements often limit dividends')]),
        ('Toward high payout', '배당을 늘리는 요인', [
            ('Income needs', 'Some holders want cash without selling shares'),
            ('Tax-exempt holders', 'Pension funds pay no tax on it'),
            ('Agency', 'Cash paid out cannot be wasted on a poor project')]),
      ], w0=210, w1=300, w2=230, lp=3),
      h3('Clienteles', '고객효과: 투자자가 알아서 나뉜다') + tbl(['Investor', 'Tends to hold'], [
        ['Pension funds, tax-exempt', 'High payout'], ['High tax brackets', 'Low payout: gains, taxed when they choose'], ['Those who want regular cash', 'High payout: no need to sell']], w=['40%', '60%']),
      cols(p('**What firms do.** Large, profitable firms pay. Small and young firms rarely do. US buybacks now rival or exceed dividends.'), p('**What managers say.** Avoid a cut first. Raise only what can be sustained. Use buybacks for cash that may not keep coming.')),
      trap('Each group already finds firms that suit it, so a firm cannot raise its value just by changing payout to attract one.'))

    d.add('Repurchase', 'Dividend or repurchase?', '현금배당과 자사주 매입 비교',
      tbl(['Spare cash $300,000, 100,000 shares at $10', 'Before', 'Dividend of $3', 'Buyback at $10'], [
        ['Assets', '$1,000,000', '$700,000', '$700,000'], ['Shares', '100,000', '100,000', '300,000 ÷ 10 = 30,000 fewer: 70,000'], ['Price', '$10.00', '$7.00', '==$10.00=='],
        ['EPS, net income $100,000', '$1.00', '$1.00', '$1.43'], ['P/E', '10.0', '7.0', '7.0'], ['#sum', 'Holder of 1 share', '$10', '$7 + $3 cash', '$10 of stock, or $10 cash']], num=True),
      tbl(['What differs', 'Dividend', 'Repurchase'], [
        ['Who gets cash', 'Every holder', 'Only those who sell'], ['Tax', 'All holders, at once', 'Only sellers, only on their gain'],
        ['Signal', 'A regular dividend reads as a promise', 'Promises nothing'], ['Flexibility', 'A cut is treated as bad news', '==Can simply stop==: the main reason firms like it']], w=['20%', '38%', '42%']),
      trap('A higher EPS after a buyback is not a gain. The business did not change, and the P/E falls from 10 to 7 to offset it.'))

    s = Chart(620, 220, (1, 12), (0, 200), l=10, r=130, top=8, b=36)
    E = [80, 92, 110, 98, 125, 140, 112, 135, 158, 140, 168, 185]; D = [34, 35, 38, 40, 42, 46, 49, 50, 54, 57, 60, 64]
    s.axes(xl='Year').line(list(enumerate(E, 1)), 'ln').line(list(enumerate(D, 1)), 'la').text(12, E[-1], 'Earnings', 10, 0, 't3').text(12, D[-1], 'Dividends', 10, 0, 'ta')
    d.add('Splits, evidence', 'Splits change the count, not the value', '주식분할과 배당 평탄화',
      tbl(['100,000 shares at $60', 'Shares after', 'Price after', 'Formula'], [
        ['2-for-1 split', '200,000', '$30.00', '[[P × b ÷ a]]'], ['10% stock dividend', '110,000', '==$54.55==', '[[P ÷ (1 + x)]]'],
        ['1-for-5 reverse, 100,000 at $2', '20,000', '$10.00', '[[P × n]]'], ['Pellam: $0.40, floor $1', 'n ≥ 2.5, so 1-for-3', '$1.20', 'Smallest n with P × n ≥ floor']], w=['32%', '24%', '16%', '28%']),
      cols(p('**Why split?** A lower price is said to suit small investors (weak evidence), and splits tend to follow good performance.'),
           p('**Why reverse split?** To stay listed, since exchanges set a minimum price, and to look respectable to institutions.')),
      cols(h3('Dividend smoothing', '예시 그림') + str(s), defs([
            ('Lag', 'Raised only once higher earnings look permanent.'), ('No cuts', 'A cut reads as an admission of trouble.'),
            ('By-product', 'The dividend holds and the payout ratio moves: 40% to 47% in a bad year.')], 140), c='1fr 1.15fr', mid=True),
      trap('Stock dividend of 10%: **divide** the price by 1.10. Multiplying by 0.90 gives $54.00, which is wrong.'))
