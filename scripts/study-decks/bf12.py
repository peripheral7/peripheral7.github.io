from kit import *


def add(d):
    d.ch('c12', 'Ch 12', 'Cost of Capital')
    d.add('Map', 'What rate must a project beat?', '자본비용의 구성',
      tree(('Cost of capital', '투자자의 요구수익률'), [
        ('Component costs', '원천별 비용', [
            ('Equity R_E', 'SML: [[R_f + β × MRP]], or DGM: [[D_1 ÷ P_0 + g]]'),
            ('Debt R_D', 'Yield to maturity today, then × (1 – T_C)'),
            ('Preferred R_P', '[[D ÷ P_0]], no tax adjustment')]),
        ('Combine', '가중평균', [
            ('Weights', 'Market values: E/V, P/V, D/V'),
            ('WACC', '[[(E/V)R_E + (P/V)R_P + (D/V)R_D(1 – T_C)]]')]),
        ('Use', '쓰임', [
            ('Projects like the firm', 'Discount at the WACC'),
            ('Projects unlike it', 'SML with the project’s beta'),
            ('No pure play', 'Subjective risk classes around the WACC'),
            ('The whole firm', '[[V_0 = FCF_1 ÷ (WACC – g)]]')]),
      ], w0=200, w1=270, w2=270, lp=9),
      trap('It depends on the risk of the money’s **use**, not its source. Retained earnings still cost R_E.', 'Key'))

    d.add('Equity', 'Cost of equity: two estimates', '자기자본비용',
      tbl(['', 'Security market line', 'Dividend growth model'], [
        ['Formula', '[[R_E = R_f + β × (E(R_M) – R_f)]]', '[[R_E = D_1 ÷ P_0 + g]]'],
        ['Lecture firm', '4% + 1.20 × 7% = ==12.40%==', '2.20 ÷ 40 + 6% = ==11.50%=='],
        ['Strength', 'Adjusts for risk, works with no dividend', 'Simple, one price and one dividend'],
        ['Fails when', 'Beta is unstable or the premium is disputed', 'No dividend, unsteady growth. Very sensitive to g'],
        ['In this chapter', 'The figure the WACC uses', 'A check on the SML']], w=['18%', '42%', '40%']),
      cols(h3('Where g comes from') + p('Past dividend growth, or retention ratio × ROE.'),
           h3('When they differ') + p('A gap of 0.9 point is normal. Two or three points is common. Compute both and read the gap.')),
      h3('D_0 or D_1?', '방금 지급한 배당은 D_0') + tbl(['Dividend just paid $1.60, g 4%, price $35', 'Working', 'Result'], [
        ['Right', '1.60 × 1.04 = 1.664, then 1.664 ÷ 35 + 4%', '8.75%'], ['Wrong', '1.60 ÷ 35 + 4%', '8.57%']], num=True),
      trap('“Just paid” is D_0: grow it one year. “Next year’s dividend” is already D_1.'))

    d.add('Debt, preferred', 'Cost of debt and preferred stock', '부채와 우선주 비용',
      cols(h3('Debt', '쿠폰이 아니라 수익률') + tbl(['9% semiannual, 20 years, $1,099', 'Value'], [
            ['Periods', '20 × 2 = 40'], ['Payment', '1,000 × 9% ÷ 2 = $45'], ['Half-year yield', '4.00%'], ['R_D', '4.00% × 2 = 8.00%'], ['#sum', 'After tax', '8.00% × 0.79 = ==6.32%==']], num=True),
        h3('Preferred', '영구연금') + tbl(['$3.00 dividend, $40 price', 'Value'], [['R_P', '3.00 ÷ 40 = ==7.50%==']], num=True)
          + '<div style="height:18px"></div>' + h3('Price tells you the yield') + defs([
            ('Above face', 'Yield below the coupon: 8% against 9%.'), ('Below face', 'Yield above the coupon: 7% coupon at $855 yields 9%.')], 140)),
      tbl(['Source', 'Cost', 'Tax adjustment', 'Why'], [
        ['Equity', '12.40%', 'None', 'Dividends are not deductible'], ['Preferred', '7.50%', 'None', 'Dividends again'], ['Debt', '8.00%', '==× (1 – 21%)==', 'Interest is deductible: $1M saves $210,000']], w=['18%', '18%', '24%', '40%']),
      trap('Use today’s yield, not the coupon set years ago, and double the half-year yield. Only debt gets (1 – T_C).'))

    b = Chart(1472, 96, (0, 100), (0, 1), l=0, r=0, top=4, b=30)
    b.rect(0, 60, 0, 1, 'b1').rect(60, 100, 0, 1, 'b2').raw(f'<text x="{b.X(1.2)}" y="{b.Y(.5) + 8}" class="t3 inv">Equity $60m: 0.60 × 12.40% = 7.44%</text>').text(61.2, .5, 'Debt $40m: 0.40 × 6.32% = 2.53%', 0, 0, 't3')
    b.text(0, 0, 'V = $100 million, at market value', 0, 20, 'ts').text(100, 0, 'WACC 9.97%', 0, 20, 'ta', 'end')
    d.add('WACC', 'Weights and the WACC', '가중평균자본비용',
      str(b),
      h3('Practice firm', '실전 문제') + tbl(['Source', 'Market value', 'Weight', 'Cost', 'Contribution', 'Book value'], [
        ['Equity', '2,000,000 × $35 = $70.0M', '0.7209', '10.40%', '7.50%', '$40M'], ['Preferred', '400,000 × $25 = $10.0M', '0.1030', '8.00%', '0.82%', '$10M'],
        ['Debt, after tax', '20,000 × $855 = $17.1M', '0.1761', '9.00% × 0.79 = 7.11%', '1.25%', '$20M'], ['#sum', 'Total', '$97.1M', '1.0000', '', '==9.57%==', '9.12%']], num=True),
      h3('What each slip gives', '9.57%가 안 나올 때') + tbl(['Slip', 'Debt before tax', 'Debt at face value, $20M', 'Book-value weights'], [['Answer', '9.91%', '9.50%', '9.12%']], w=['25%'] * 4),
      trap('Weights that do not sum to 1 mean book and market values got mixed.'))

    c = Chart(700, 400, (0, 2), (0, 20), l=60, r=90, top=8)
    c.axes([(0, '0'), (.6, '0.60'), (.85, '0.85'), (1.8, '1.80')], [(4, '4%'), (9.97, '9.97%')], 'Project beta', '')
    c.line([(0, 4), (2, 18)], 'ln').line([(0, 9.97), (2, 9.97)], 'la').dot(.85, 9.97).line([(.85, 0), (.85, 9.97)], 'lh')
    c.dot(.6, 9, 'fa').text(.6, 9, 'Offers 9%', 34, 74, 'ts', 'end').dot(1.8, 14, 'fa').text(1.8, 14, 'Offers 14%', 12, 4, 'ts')
    c.text(2, 18, 'SML', 8, 0, 't3').text(2, 9.97, 'WACC', 8, 0, 'ta').text(.04, 11.6, 'Good projects rejected', 0, 0, 'ta').text(1.3, 11.2, 'Bad ones accepted', 8, 0, 'ta')
    d.add('Project rates', 'When the WACC is the wrong rate', '사업부·프로젝트별 할인율',
      cols(str(c), tbl(['', 'Low-risk, β 0.60', 'High-risk, β 1.80'], [
            ['Needs, SML', '4 + 0.60 × 7 = 8.2%', '4 + 1.80 × 7 = 16.6%'], ['Offers', '9%', '14%'], ['Right decision', '==Accept==', '==Reject=='], ['At 9.97%', 'Rejected', 'Accepted']], num=True)
          + '<div style="height:14px"></div>' + p('The WACC fits only where the SML crosses it, at β of about 0.85.'), c='1.05fr 1fr', mid=True),
      tbl(['Approach', 'How', 'Example', 'Weakness'], [
        ['Pure play', 'Average beta of firms that do only this', 'β 0.78, R_E 9.46%, WACC 8.20%', 'Pure plays are rare, leverage differs'],
        ['Subjective', 'WACC ± a step by risk class', '–2%, 0, +2%, +5%: 7.97% to 14.97%', 'The step is a judgement']], w=['14%', '30%', '31%', '25%']),
      p('Logistics venture, $10M for $900,000 a year forever: NPV –$973,000 at the firm’s 9.97%, ==+$970,000== at its own 8.20%. The rate alone changes the decision.'))

    d.add('Valuation', 'Valuing the whole firm, and the working order', '기업가치와 풀이 순서',
      tbl(['FCF $7.0M next year, g 3%, WACC 9.97%', 'Working', 'Value'], [
        ['Firm value', '[[FCF_1 ÷ (WACC – g)]] = 7.0 ÷ 0.0697', '$100.43M'], ['Less debt', 'At market value', '–$40.00M'], ['#sum', 'Equity value', '', '==$60.43M==']], num=True),
      p('The WACC fits here by construction: the whole firm has exactly the firm’s risk. The answer is close to the $60M of equity the weights assumed.'),
      h3('Solve a WACC problem in this order', '문제 푸는 순서') + tbl(['Step', 'What to do', 'Slip to avoid'], [
        ['1. Equity', 'R_f + β × MRP. DGM: D_0(1 + g) ÷ P_0 + g', 'Using D_0 as D_1'],
        ['2. Debt', 'N = years × 2, payment = coupon ÷ 2, yield × 2', 'Using the coupon rate'],
        ['3. After tax', 'R_D × (1 – T_C)', 'Taxing preferred or equity too'],
        ['4. Preferred', 'D ÷ P_0', ''],
        ['5. Market values', 'Shares × price, bonds × bond price', 'Face or book value'],
        ['6. Weights, WACC', 'Each ÷ V, then Σ weight × cost', 'Weights that do not sum to 1']], w=['20%', '47%', '33%']),
      trap('Flotation costs (12.7) are in the roadmap but not in the slides: amount raised = amount needed ÷ (1 – f_A).', 'Note'))
