from kit import *


def add(d):
    d.ch('front', '', 'Investment Analysis')
    d.add('Course map', 'Investment Analysis on one page', '전체 구조. 흐린 부분은 중간고사 범위',
      tree(('Where should money go?', '위험, 가격, 운용'), [
        ('Markets', '시장과 상품', [
            ('1 Environment', 'Real and financial assets, players, the investment process', 1),
            ('2 Asset classes', 'Money market, bonds, equity, indexes, derivatives', 1),
            ('3 Trading', 'IPO, order types, margin, short selling, regulation', 1),
            ('4 Funds', 'NAV, open and closed-end, fees, ETF, performance', 1)], dict(dim=1)),
        ('Risk and return', '위험과 수익', [
            ('5 Historical record', 'HPR, Fisher equation, Sharpe ratio, VaR, CAL, y*', 1),
            ('6 Diversification', 'Index model, two kinds of risk (6.1–6.4 was midterm)', 0, 'c6'),
            ('7 CAPM and APT', 'Beta, SML, alpha, Fama-French, no arbitrage', 0, 'c7')]),
        ('Is the price right?', '효율성과 행동재무', [
            ('8 Efficient markets', 'Three forms, event study, joint hypothesis, anomalies', 0, 'c8'),
            ('9 Behavioral finance', 'Processing errors, biases, limits to arbitrage, technical analysis', 0, 'c9')]),
        ('Fixed income', '채권', [
            ('10 Bond prices', 'Price, YTM and YTC, pull to par, default, yield curve', 0, 'c10'),
            ('11 Bond portfolios', 'Duration, convexity, immunization, swaps', 0, 'c11')]),
        ('Derivatives', '파생상품', [
            ('15 Options', 'Payoffs, five strategies, hidden options, exotics', 0, 'c15')]),
      ], w0=200, w1=280, w2=270, lp=6))

    d.add('How it connects', 'One question leads to the next', '장과 장이 이어지는 방식',
      flow([('6 Which risk is paid?', 'Only systematic risk: β^{2}σ_M^{2}'), ('7 At what price?', 'r_f + β × premium, the SML'),
            ('8 Is the price right?', 'Mostly, as far as tests can tell'), ('9 If not, why not?', 'Errors, plus limits to arbitrage')]),
      flow([('10 What is a bond worth?', 'PV of promised payments'), ('11 How far does it move?', '–D* × Δy + ½C(Δy)^{2}'), ('15 Can the payoff be reshaped?', 'Floors, caps and leverage')]),
      tbl(['The same idea appears twice', 'First', 'Again'], [
        ['Firm-specific risk earns nothing', 'Ch 6: it vanishes as n grows', 'Ch 7: so only beta enters the SML'],
        ['No test is clean', 'Ch 7: Roll, the market portfolio is unobservable', 'Ch 8: joint hypothesis, the model may be wrong'],
        ['One thing, one price', 'Ch 7: APT, arbitrage closes every gap', 'Ch 9: twin shares and Palm, where it did not'],
        ['Slow and excessive reactions', 'Ch 8: momentum and reversal, as facts', 'Ch 9: conservatism and representativeness, as causes'],
        ['Reinvestment risk', 'Ch 10: YTM needs coupons reinvested at YTM', 'Ch 11: immunization sets it against price risk'],
        ['The issuer’s call', 'Ch 10: higher yield on a callable bond', 'Ch 11: negative convexity. Ch 15: you wrote a call']], w=['28%', '35%', '37%']))

    d.add('Easily confused', 'Pairs that are easy to confuse', '헷갈리기 쉬운 짝',
      tbl(['Ch', 'This', 'Not this', 'Tell them apart by'], [
        ['7', '**SML**: expected return against beta', '**CML**: expected return against σ', 'Only a point below the SML is overpriced'],
        ['7', '**CAPM**: everyone optimizes', '**APT**: no arbitrage', 'Who has to be rational'],
        ['8', '**Momentum**: months', '**Reversal**: 3 to 5 years', 'Underreaction against overreaction'],
        ['9', '**Error**: the belief is wrong', '**Bias**: the choice is inconsistent', 'Would correct facts fix it?'],
        ['9', '**Fundamental risk**: right, but too early', '**Model risk**: perhaps wrong', 'Who is mistaken, the price or you'],
        ['10', '**Promised yield**: if every payment comes', '**Expected yield**: after defaults', 'The gap is the default premium'],
        ['10', '**Expectations**: f = E(r)', '**Liquidity preference**: f = E(r) + premium', 'Can the curve rise with no rate change expected?'],
        ['11', '**Macaulay D**: years', '**Modified D***: % per point', 'Use D* for a price change'],
        ['11', '**Immunization**: one number', '**Cash-flow matching**: every date', 'Is rebalancing needed?'],
        ['15', '**Protective put**: a floor, you pay', '**Covered call**: a cap, you are paid', 'Which side of the line is flat'],
        ['15', '**Payoff**: before the premium', '**Profit**: after it', 'Break-even is where profit is zero']], w=['5%', '29%', '32%', '34%']))
