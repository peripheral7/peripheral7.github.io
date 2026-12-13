from kit import *


def add(d):
    d.ch('c9', 'Ch 9', 'Project Cash Flows')
    d.add('Map', 'Which cash flows belong to the project?', '증분현금흐름으로 NPV까지',
      tree(('Project NPV', '있을 때 – 없을 때'), [
        ('Sort the items', '넣을 것과 뺄 것', [
            ('In', 'Opportunity cost, side effects, working capital'),
            ('Out', 'Sunk costs, interest, unchanged overhead')]),
        ('Yearly cash flow', '매년의 현금흐름', [
            ('Pro forma', '[[EBIT = S – C – D]], tax on EBIT, no interest'),
            ('OCF', '[[NOPAT + D = (S – C)(1 – T) + D × T]]')]),
        ('Start and end', '시작과 끝', [
            ('Capital spending', 'Outflow in year 0'),
            ('NWC', 'Goes out first, comes back at the end'),
            ('After-tax salvage', '[[MV – T × (MV – BV)]]')]),
        ('Depreciation', '감가상각', [
            ('Straight-line', 'Cost ÷ life'),
            ('MACRS', 'Cost × rate, original cost every year')]),
        ('Decide', '결정', [
            ('Project CF', '[[OCF – CapEx – ΔNWC]], then NPV at r')]),
      ], w0=190, w1=280, w2=230, lp=6))

    d.add('In or out', 'Incremental cash flows: in or out?', '증분현금흐름 분류',
      tbl(['Item', 'In or out', 'Why', 'Lecture example'], [
        ['Sunk cost', '==Out==', 'No decision today can change it', 'A finished $120,000 marketing study'],
        ['Financing cost', '==Out==', 'Already in the discount rate', 'Tax $21,000 on EBIT, not $16,800 after interest'],
        ['Allocated overhead', '==Out==', 'Unless total overhead rises', 'Head-office charge'],
        ['Opportunity cost', '**In**', 'The best alternative use is given up', 'Land worth $550,000: $476,500 after tax'],
        ['Erosion', '**In**', 'Only sales the firm would have kept', '80,000 – 20,000 lost anyway = 60,000'],
        ['Synergy', '**In**', 'Extra sales elsewhere in the firm', '+30,000 of accessories'],
        ['Working capital', '**In**', 'Cash tied up, then released', 'Inventory and receivables'],
        ['Depreciation', '**Through tax**', 'Not cash, but it cuts the tax bill', '30,000 × 21% = $6,300 saved']], w=['19%', '13%', '31%', '37%']),
      cols(h3('One test for every item', '있을 때와 없을 때') + p('Would it occur if the project were rejected? If yes, leave it out. Compare **with and without**, not before and after: if sales fall 12% and would have fallen 10% anyway, charge only 2 points.'),
           h3('Opportunity cost of an owned asset', '공짜가 아니다') + p('[[MV – T × (MV – BV)]] = 550,000 – 0.21 × 350,000 = $476,500. Not the $200,000 paid for it long ago.')),
      trap('A sunk cost stays out even when the accountants capitalized it.'))

    d.add('Pro forma to NPV', 'From sales to NPV', '추정손익에서 NPV까지',
      cols(tbl(['Each year', 'Working', 'Amount'], [
            ['Sales', '', '160,000'], ['– Costs', '', '–110,000'], ['– Depreciation', '90,000 ÷ 3', '–30,000'], ['EBIT', '', '20,000'],
            ['– Taxes', '21% × 20,000', '–4,200'], ['NOPAT', '', '15,800'], ['#sum', 'OCF', '15,800 + 30,000', '==45,800==']], num=True),
        tbl(['Project', 'Year 0', 'Years 1, 2', 'Year 3'], [
            ['OCF', '', '45,800', '45,800'], ['Capital spending', '–90,000', '', ''], ['Change in NWC', '–20,000', '', '+20,000'],
            ['#sum', 'Project CF', '–110,000', '45,800', '65,800'], ['PV at 12%', '–110,000', '40,893, 36,511', '46,835']], num=True)
          + '<div style="height:18px"></div>' + p('NPV = ==$14,239.48==, IRR 18.93% > 12%: accept.', 'fx'), c='1fr 1.15fr'),
      h3('Three routes to the same OCF', '항상 같은 답') + tbl(['Route', 'Formula', 'Working', 'Use when'], [
        ['Bottom-up', '[[NOPAT + D]]', '15,800 + 30,000', 'A pro forma is given'],
        ['Top-down', '[[S – C – taxes]]', '160,000 – 110,000 – 4,200', 'Cash items are given'],
        ['Tax shield', '[[(S – C)(1 – T) + D × T]]', '39,500 + 6,300', 'Only D changes by year (MACRS)']], w=['16%', '28%', '28%', '28%']),
      trap('NOPAT is not OCF: add depreciation back. Never subtract interest, or the borrowing is charged twice.'))

    d.add('NWC', 'Net working capital: out, then back', '순운전자본',
      tbl(['NWC = 15% of next year’s sales', 'Year 0', '1', '2', '3', '4'], [
        ['Sales', '', '300,000', '400,000', '440,000', '200,000'], ['NWC at year end', '45,000', '60,000', '66,000', '30,000', '0'],
        ['#sum', 'Cash flow = –ΔNWC', '–45,000', '–15,000', '–6,000', '+36,000', '+30,000']], num=True),
      flow([('NWC rises', 'Cash outflow'), ('NWC falls', 'Cash inflow'), ('Last year', 'All of it comes back, unless told otherwise')], par=True),
      cols(h3('Why it costs money', '합은 0, 현재가치는 아니다') + p('$50,000 tied up for 5 years at 10% costs $18,953.93 in present value, although every dollar returns.'),
           h3('Why it belongs', '발생주의를 현금으로') + p('Cash collected = sales – increase in receivables: 500,000 – 30,000 = $470,000.')),
      h3('What each slip does to NPV', 'Sorensen, correct NPV $11,565.74') + tbl(['Charge the $75,000 study', 'Forget NWC recovery', 'Subtract interest', 'Leave out forgone rent'], [
        ['–$63,434', '**–$59,484**', '**–$36,773**', '**$103,639**']], w=['25%'] * 4),
      trap('Forgetting to recover NWC turns the $14,239.48 project on the previous page into one worth $3.87.'))

    m = Chart(660, 235, (.4, 6.6), (0, 72), l=10, r=10, top=10, b=40)
    for i, v in enumerate((40, 64, 38.4, 23.04, 23.04, 11.52), 1):
        m.rect(i - .36, i + .02, 0, v, 'fa').text(i - .02, 0, f'Year {i}', 0, 22, 'ts', 'middle')
        if i < 6: m.rect(i + .04, i + .34, 0, 40, 'b2')
        m.text(i - .17, v, f'{v:g}', 0, -18, 'ta', 'middle')
    d.add('Depreciation', 'Depreciation and after-tax salvage', 'MACRS와 세후 잔존가치',
      cols(h3('$200,000, 5-year class ($ thousands)') + str(m), h3('MACRS against straight-line') + defs([
            ('Rate × cost', 'Always the **original** cost, never the written-down balance.'), ('Six years', 'Half-year convention: 20, 32, 19.2, 11.52, 11.52, 5.76%.'),
            ('Salvage ignored', 'The asset is written off to zero.'), ('Benefit', 'Same total deduction, taken earlier.')], 180), c='1.05fr 1fr', mid=True),
      tbl(['Sold in year 4 for $60,000', 'Straight-line', 'MACRS'], [
        ['Depreciation taken', '160,000', '165,440'], ['Book value', '40,000', '34,560'], ['Tax = 21% × (MV – BV)', '4,200', '5,342.40'],
        ['#sum', 'After-tax salvage', '55,800', '54,657.60']], num=True),
      trap('MV above BV: pay tax on the gain. MV below BV: the loss **saves** tax, so add it. BV 36,000 sold for 25,000: 25,000 + 21% × 11,000 = $27,310.'))

    d.add('Full case', 'Northfield Precision, start to finish', '종합문제: 처음부터 끝까지',
      tbl(['Sort', 'Working', 'Result'], [
        ['Out', 'Feasibility study $150,000 (sunk), interest $32,000 (financing)', ''],
        ['S – C', '2,400,000 – 1,760,000 – 180,000 – rent forgone 50,000 – erosion 90,000', '320,000'],
        ['After tax', '320,000 × 0.79, the same every year', '252,800'],
        ['Salvage', '250,000 – 0.21 × (250,000 – 155,520)', '230,159.20']], w=['14%', '66%', '20%']),
      tbl(['', 'Year 0', 'Year 1', 'Year 2', 'Year 3', 'Year 4'], [
        ['MACRS rate', '', '20%', '32%', '19.2%', '11.52%'], ['D on $900,000', '', '180,000', '288,000', '172,800', '103,680'],
        ['D × T', '', '37,800', '60,480', '36,288', '21,772.80'], ['OCF', '', '290,600', '313,280', '289,088', '274,572.80'],
        ['CapEx, NWC, salvage', '–980,000', '', '', '', '+310,159.20'], ['#sum', 'Project CF', '–980,000', '290,600', '313,280', '289,088', '584,732']], num=True),
      p('NPV at 13% = ==$81,491.91==, IRR 16.52%: build the line.', 'fx'),
      trap('The last year carries three items: OCF, the NWC recovered (80,000) and after-tax salvage (230,159.20).'))
