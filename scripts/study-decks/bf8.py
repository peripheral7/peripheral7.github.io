from kit import *

npv = lambda cf, r: sum(c / (1 + r) ** t for t, c in enumerate(cf))


def add(d):
    d.ch('c8', 'Ch 8', 'Investment Criteria')
    d.add('Map', 'Six rules, and the one that decides', '투자 결정 기준',
      tree(('Accept the project?', '충돌하면 NPV'), [
        ('Value in dollars', '가치로 판단', [
            ('NPV', '[[–C_0 + ΣCF_t ÷ (1 + r)^{t}]] > 0: ==settles every conflict==')]),
        ('Speed', '회수 속도로 판단', [
            ('Payback', 'Years to recover C_0, against a cutoff'),
            ('Discounted payback', 'The same, with present values')]),
        ('Accounting', '회계이익으로 판단', [
            ('AAR', 'Average net income ÷ average book value')]),
        ('Rate of return', '수익률로 판단', [
            ('IRR', 'The rate where NPV = 0. Accept if IRR > r'),
            ('MIRR', 'One rate even when signs change twice'),
            ('Crossover rate', 'IRR of the difference between two projects')]),
        ('Value per dollar', '투자 1달러당 가치', [
            ('PI', '[[PV ÷ C_0]] > 1. Ranks projects under a fixed budget')]),
      ], w0=210, w1=300, w2=250, lp=8))

    d.add('NPV', 'NPV: the value a project adds today', '순현재가치',
      cols(h3('Why NPV passes every test') + defs([
            ('Time value', 'Discounts each year’s cash flow.'), ('Risk', 'r is what investors earn at comparable risk.'),
            ('Value', 'The answer is in dollars added to the firm.'), ('All cash flows', 'No cutoff: nothing is ignored.')], 180)
           + '<div style="height:8px"></div>' + h3('Between two projects') + p('Mutually exclusive: take the larger positive NPV, not the higher IRR.'),
        tbl(['Example 1, r = 10%', 'Cash flow', 'PV'], [
            ['Year 0', '–80,000', '–80,000.00'], ['Year 1', '25,000', '22,727.27'], ['Year 2', '30,000', '24,793.39'],
            ['Year 3', '35,000', '26,296.02'], ['Year 4', '20,000', '13,660.27'], ['#sum', 'NPV', '', '==$7,476.95==']], num=True), c='1.1fr 1fr'),
      tbl(['Rule', 'Accept if', 'Time value', 'Main weakness', 'CFOs using it'], [
        ['NPV', 'NPV > 0', 'Yes', 'None of these', '74.9%'],
        ['IRR', 'IRR > r', 'Yes', 'Two sign changes, exclusive projects', '75.6%'],
        ['Payback', '≤ cutoff', 'No', 'Arbitrary cutoff, blind past it', '56.7%'],
        ['AAR', '> target', 'No', 'Book income, not cash', '20.3%'],
        ['PI', 'PI > 1', 'Yes', 'Exclusive projects of different size', '11.9%']], w=['14%', '17%', '15%', '37%', '17%']),
      trap('Discount year t by (1 + r)^{t}, not (1 + r) × t. C_0 is an outflow: subtract it.'))

    d.add('Payback and AAR', 'Two simple rules and what they ignore', '회수기간과 평균회계이익률',
      tbl(['Cost $60,000, r = 10%', 'Year 1', 'Year 2', 'Year 3', 'Year 4', 'Answer'], [
        ['Cash flow', '20,000', '25,000', '30,000', '10,000', ''], ['Cumulative', '–40,000', '–15,000', '+15,000', '+25,000', '2 + 15,000 ÷ 30,000 = **2.50 years**'],
        ['Discounted', '18,181.82', '20,661.16', '22,539.44', '6,830.13', ''], ['Cumulative', '–41,818.18', '–21,157.02', '+1,382.42', '+8,212.55', '2 + 21,157.02 ÷ 22,539.44 = **2.94 years**']], num=True),
      cols(h3('What payback gets right', '유동성 점검용') + p('Simple, favours quick cash, and distant forecasts are weak anyway. Use it as a liquidity check, never as the decision.'),
           h3('What it gets wrong', '컷오프 뒤를 못 본다') + p('The cutoff comes from no theory. Year 4 could be $0 or $1 million and the answer would not change.')),
      h3('Average accounting return', '$300,000 over 3 years, target 20%') + tbl(['Average net income', 'Average book value', 'AAR'], [
        ['(40,000 + 55,000 + 25,000) ÷ 3 = 40,000', '(300,000 + 0) ÷ 2 = 150,000', '40,000 ÷ 150,000 = ==26.67%==: accept']], w=['38%', '32%', '30%']),
      trap('The last cumulative discounted value **is** the NPV ($8,212.55). AAR divides by average book value, not by the cost.'))

    mine = lambda r: npv([-60000, 155000, -100000], r)
    pack = lambda r: npv([-20000, 7000, 8000, 9000, 6000], r)
    c4 = Chart(660, 225, (0, .3), (-4500, 10500), l=90, r=16, top=8)
    c4.axes([(0, '0%'), (.16, '16%'), (.3, '30%')], [(0, '$0'), (10000, '$10,000')], 'Discount rate', '')
    c4.line([(0, 0), (.3, 0)], 'lh').fn(pack, 0, .3, 'ln').dot(.16, pack(.16)).dot(.1864, 0, 'fa')
    c4.text(.16, pack(.16), 'NPV $1,059', 8, -24, '').text(.1864, 0, 'IRR 18.64%', 14, -14, 'ta').text(.03, 2000, 'Accept', 0, 0, 'ts').text(.2, -3300, 'Reject', 0, 0, 'ts')
    cm = Chart(660, 225, (.15, .45), (-1150, 320), l=80, r=16, top=8)
    cm.axes([(.2, '20%'), (.25, '25%'), (.3333, '33.3%'), (.45, '45%')], [(0, '$0'), (-1000, '–$1,000')], 'Discount rate', '')
    cm.line([(.15, 0), (.45, 0)], 'lh').fn(mine, .155, .45, 'la').dot(.25, 0, 'fi').dot(1 / 3, 0, 'fi').dot(.2, mine(.2))
    cm.text(.29, 0, 'Two IRRs', 0, 26, 't3', 'middle').text(.2, mine(.2), 'NPV –$277.78', 14, 24, 'ta')
    d.add('IRR', 'IRR: when it works and when it misleads', '내부수익률',
      cols(h3('Packaging line, $20,000, r = 16%') + str(c4), h3('Strip mine: –60,000, +155,000, –100,000') + str(cm)),
      tbl(['Case', 'What happens', 'What to do'], [
        ['One outflow, then inflows', 'NPV falls as r rises and crosses zero once', 'IRR and NPV agree: accept if IRR > r'],
        ['Signs change twice', 'Two IRRs, or none. “Is IRR > r?” has no answer', 'NPV at r, or MIRR'],
        ['Mutually exclusive', 'The higher IRR can add fewer dollars', 'The larger NPV at r']], w=['25%', '42%', '33%']),
      h3('MIRR', '현금흐름을 r로 옮긴 뒤 IRR 하나') + tbl(['Strip mine, r = 20%', 'Discounting', 'Reinvestment', 'Combination'], [
        ['MIRR', 'Outflows to year 0: 19.74%', 'All but CF_0 to T: 19.72%', 'Both: 19.87%. All reject']], w=['25%', '23%', '24%', '28%']))

    d.add('Exclusive projects', 'When two projects compete', '상호배타적 투자와 교차율',
      EXCL(),
      tbl(['X or Y, each costs $5,000', 'Year 1', 'Year 2', 'Year 3', 'IRR', 'NPV at 5%'], [
        ['X: paid early', '3,000', '2,500', '1,000', '17.21%', '$988.55'], ['Y: paid late', '1,000', '2,000', '3,800', '13.81%', '==$1,049.02=='],
        ['#sum', 'X – Y', '+2,000', '+500', '–2,800', '6.48%', 'the crossover']], num=True),
      trap('Below the crossover the project paid later wins. The higher IRR does not decide: at 5% choose Y, although X has the higher IRR.'))

    d.add('PI and budget', 'Profitability index and a fixed budget', '수익성지수와 자본할당',
      tbl(['Budget $100,000', 'Cost', 'PV of cash flows', 'NPV', 'PI', 'Rank', 'Taken'], [
        ['D', '20,000', '30,000', '10,000', '1.50', '1', 'Yes'], ['B', '30,000', '42,000', '12,000', '1.40', '2', 'Yes'], ['A', '50,000', '65,000', '15,000', '1.30', '3', 'Yes'],
        ['E', '60,000', '76,800', '16,800', '1.28', '4', ''], ['C', '40,000', '50,000', '10,000', '1.25', '5', '']], num=True),
      cols(h3('Rank by PI', 'D + B + A') + p('Spends all $100,000. Total NPV ==$37,000==.'), h3('Rank by NPV', 'E + B') + p('Leaves $10,000 idle. Total NPV $28,800.')),
      h3('Working order for any problem', '문제 푸는 순서') + '<div style="height:14px"></div>' + flow([
        ('Lay out cash flows', 'CF_0 negative, count sign changes'), ('NPV at r', 'This is the answer to trust'), ('IRR or MIRR', 'IRR only with one sign change'), ('Two projects?', 'Crossover, larger NPV'), ('Budget?', 'Rank by PI, fill it')]),
      trap('PI > 1 exactly when NPV > 0. With a budget, maximise the NPV of the **bundle**, not the single largest NPV. Exclusive projects: PI can mislead.'))


def EXCL():
    """강의 실전 문제 X·Y 의 실제 현금흐름으로 그린 NPV 곡선."""
    X, Y = [-5000, 3000, 2500, 1000], [-5000, 1000, 2000, 3800]
    c = Chart(760, 350, (0, .2), (-700, 1900), l=76, r=30, top=8)
    c.axes([(0, '0%'), (.0648, '6.48%'), (.1381, '13.81%'), (.1721, '17.21%')], [(0, '$0'), (1500, '$1,500')], 'Discount rate', 'NPV')
    c.line([(0, 0), (.2, 0)], 'lh').line([(.0648, -700), (.0648, npv(X, .0648))], 'lh').fn(lambda r: npv(X, r), 0, .2, 'ln').fn(lambda r: npv(Y, r), 0, .2, 'la')
    c.dot(.0648, npv(X, .0648)).text(.0648, npv(X, .0648), 'Crossover', 12, -18, 't3').text(.012, 1700, 'Y larger', 6, 0, 'ta').text(.11, 560, 'X larger', 12, -6, 't3')
    return cols(str(c), h3('The crossover rate', '두 NPV가 같아지는 할인율') + defs([
        ('How to find it', 'IRR of the difference, [[CF_X – CF_Y]].'), ('Below it', 'The project whose money comes later has the larger NPV.'),
        ('Above it', 'The project paid sooner has the larger NPV.'), ('Why IRR misleads', 'A rate says nothing about how many dollars.')], 180), c='1.15fr 1fr', mid=True)
