from kit import *


def add(d):
    d.ch('front', '', 'Business Finance')
    d.add('Course map', 'Business Finance', '전체 구조',
      tree(('Value of the firm', '현금흐름 ÷ 요구수익률'), [
        ('Financial statements', '재무제표', [
            ('2 Statements', 'Book and market value, tax rates, cash flow from assets', 1),
            ('3 Ratios', 'Common-size statements, five ratio groups, DuPont', 1)], dict(dim=1)),
        ('Time value of money', '화폐의 시간가치', [
            ('4 Single sums', 'FV, PV, r, t', 1),
            ('5 Streams', 'Annuity, perpetuity, APR and EAR, loans', 1)], dict(dim=1)),
        ('Security valuation', '증권 가치평가', [
            ('6 Bonds', 'Price and yield, ratings, Fisher effect, term structure', 1),
            ('7 Stocks', 'Dividend growth model, multiples, stock markets', 1)], dict(dim=1)),
        ('Capital budgeting', '투자 결정', [
            ('8 Investment criteria', 'NPV, payback, AAR, IRR, MIRR, PI', 0, 'c8'),
            ('9 Project cash flows', 'Incremental cash flow, OCF, NWC, MACRS, salvage', 0, 'c9')]),
        ('Risk and cost of capital', '위험과 할인율', [
            ('10 Market history', 'Returns, risk premium, SD, averages, efficiency', 0, 'c10'),
            ('11 Risk and return', 'Diversification, beta, SML', 0, 'c11'),
            ('12 Cost of capital', 'R_E, R_D, R_P, WACC, project rates', 0, 'c12')]),
        ('Financing and payout', '자본구조와 배당', [
            ('13 Capital structure', 'EPS effect, M&M I and II, taxes, distress', 0, 'c13'),
            ('14 Dividends', 'Dates, irrelevance, buybacks, splits', 0, 'c14'),
            ('15 Raising capital', 'VC, IPO, underwriters, underpricing, issue costs', 0, 'c15')]),
      ], w0=200, w1=280, w2=270, lp=4))

    d.add('How it connects', 'Chapter connections', '장 사이의 연결',
      flow([('10 Market history', 'Large stocks earned 8.7 points over T-bills'), ('11 Risk and return', 'Only beta: R_f + β × premium'),
            ('12 Cost of capital', 'WACC, or the project’s own rate')]),
      flow([('9 Cash flows', 'OCF – CapEx – ΔNWC'), ('8 Decision', 'NPV > 0 at that rate'),
            ('13 Capital structure', 'Matters through taxes and distress costs'), ('14 Payout policy', 'Irrelevant in a perfect market')]),
      tbl(['Recurring idea', 'First', 'Again'], [
        ['Where r comes from', 'Ch 8 and 9: r is given', 'Ch 11 and 12: r is the SML return for the project’s beta'],
        ['Interest stays out', 'Ch 9: no interest line in the pro forma', 'Ch 12: it is already in the WACC as R_D(1 – T_C)'],
        ['Tax shields', 'Ch 9: depreciation saves D × T a year', 'Ch 13: debt is worth T_C × D today'],
        ['Do it yourself', 'Ch 13: homemade leverage proves M&M I', 'Ch 14: homemade dividends prove irrelevance'],
        ['EPS can mislead', 'Ch 13: debt lifts EPS, and R_E rises too', 'Ch 14: a buyback lifts EPS, and P/E falls'],
        ['Lowest rate, highest value', 'Ch 12: V = FCF ÷ (WACC – g)', 'Ch 13: value peaks where the WACC is lowest, at D*'],
        ['Issue costs', 'Ch 14: a reason for a low payout', 'Ch 15: spread, underpricing, the fall on the announcement']], w=['26%', '35%', '39%']))

    d.add('Easily confused', 'Easily confused pairs', '헷갈리는 개념',
      tbl(['Ch', 'This', 'Not this', 'Tell them apart by'], [
        ['8', '**IRR**: a rate', '**NPV**: dollars added today', 'When they disagree, follow NPV'],
        ['8', '**Crossover rate**: NPVs are equal', '**IRR**: NPV is zero', 'Use the IRR of the difference A – B'],
        ['9', '**Sunk cost**: out', '**Opportunity cost**: in', 'Does today’s decision change it?'],
        ['9', '**NOPAT**: after tax', '**OCF**: NOPAT + depreciation', 'Depreciation is not cash'],
        ['10', '**Arithmetic**: next year’s forecast', '**Geometric**: what the money did', 'Geometric is never larger'],
        ['11', '**σ**: total risk', '**β**: systematic risk', 'Only β averages by weight'],
        ['12', '**WACC**: projects like the firm', '**Project rate**: any other risk', 'Is the project’s beta the firm’s?'],
        ['12', '**Coupon rate**', '**Yield**: the cost of debt today', 'R_D is the yield'],
        ['13', '**Business risk**: R_A', '**Financial risk**: (R_A – R_D) × D/E', 'Would it exist without debt?'],
        ['14', '**Buyback**: fewer shares, same price', '**Cash dividend**: same shares, lower price', 'Wealth is the same either way'],
        ['14', '**Stock split**: more shares, no cash', '**Cash dividend**: cash leaves the firm', 'Did assets change?'],
        ['15', '**Firm commitment**: the bank buys the issue', '**Best efforts**: the bank only tries to sell', 'Who holds unsold shares?']], w=['5%', '31%', '34%', '30%']))
