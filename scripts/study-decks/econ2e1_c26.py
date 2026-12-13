from econ_kit import *

Y, C, G, DEF = 10.0, 6.5, 2.0, 0.3            # 강의 예(조 달러)
T = G - DEF; PRIV = Y - T - C; PUB = T - G; NS = Y - C - G


def lf(w=453, h=330, xl='Loanable funds, $ billions'):
    return Mkt(w, h, xl, 'Interest rate', l=58, r=44, top=36, b=58)

q = lambda x: f'{10 + 10 * x:.0f}'             # 가로 좌표 → 대부자금(십억 달러)


def add(d):
    d.ch('c26', 'Ch 26', 'Saving and Investment')
    d.add('Map', 'Saving, investment and the financial system', '저축, 투자, 금융시스템',
      tree(('Saving becomes investment', '금융시스템이 저축자와 차입자를 잇는다'), [
        ('Financial institutions', '금융기관', [
            ('Financial markets', 'Savers lend ==directly==: the bond market, the stock market'),
            ('Financial intermediaries', 'Savers lend ==indirectly==: banks, mutual funds')]),
        ('Accounting identities', '국민소득 항등식', [
            ('National saving', '[[S = Y – C – G]]'),
            ('Private + public', '[[S = (Y – T – C) + (T – G)]]'),
            ('Closed economy', '[[S = I]]')]),
        ('Market for loanable funds', '대부자금시장', [
            ('Supply', 'Saving, private and public. Rises with the interest rate'),
            ('Demand', 'Investment. Falls as the interest rate rises'),
            ('Equilibrium', 'One interest rate balances the two')]),
        ('Three policies', '정책 세 가지', [
            ('Saving incentives', 'Supply shifts right: rate down, investment up'),
            ('Investment tax credit', 'Demand shifts right: rate up, investment up'),
            ('Budget deficit', 'Supply shifts left: rate up, ==investment down==')]),
      ], w0=190, w1=300, w2=260, lp=7))

    d.add('Institutions', 'Financial markets and intermediaries', '금융시장과 금융중개기관',
      tbl(['', 'Bond', 'Stock'], [
        ['What it is', 'A certificate of indebtedness: the firm borrows', 'A claim to partial ownership of the firm'],
        ['The holder is', 'A creditor, paid interest and the principal at maturity', 'An owner, paid out of profits'],
        ['Market', 'Bond market: direct finance', 'Stock market: direct finance']], w=['18%', '43%', '39%']),
      cols(h3('What sets a bond’s interest rate', '채권 금리를 가르는 것') + defs([
            ('Term', 'Long-term bonds are riskier than short-term ones, so they usually pay more.'),
            ('Credit risk', 'The chance the issuer fails to repay. Riskier issuers pay higher rates.'),
            ('Tax treatment', 'Interest on a tax-free bond is lower: buyers accept it for the tax saving.')
            ], 150),
           h3('Intermediaries', '간접금융') + defs([
            ('Banks', 'Take deposits and make loans.'),
            ('Mutual funds', 'Sell shares to the public and buy a portfolio of stocks and bonds: diversification in one purchase.')], 150)
           + gap() + p('Sovereign ratings, September 2024 (S&P, Moody’s): Korea AA, Aa2. U.S. AA+, Aaa. Japan A+, A1.')),
      h3('Elements of a financial crisis', '2008–2009') + gap() + flow([
        ('Asset prices fall', 'Housing fell 30%'), ('Insolvencies', 'Mortgages unpaid'), ('Confidence falls', 'Deposits pulled'),
        ('Credit crunch', 'Lenders stop lending'), ('Downturn', 'Losses feed back')]))

    f = Fig(700, 276); W = 62
    hbar(f, 80, 28, 10 * W, 50, [(C, 'b1', f'C {C}'), (G, 'b2', f'G {G:.1f}'), (NS, 'fa', f'S {NS}')], 10)
    hbar(f, 80, 124, 10 * W, 50, [(C, 'b1', f'C {C}'), (T, 'b2', f'T {T}'), (PRIV, 'b0', f'{PRIV:.1f}')], 10)
    f.line([(80, 124), (80 + 10 * W, 124), (80 + 10 * W, 174), (80, 174), (80, 124)], 'ax')
    f.text(68, 60, 'Uses', 'ts', 'end').text(68, 156, 'Income', 'ts', 'end').text(700, 200, 'Private saving', 'ts', 'end')
    f.text(700, 18, 'National saving = I', 'ta', 'end')
    f.text(80, 250, f'{PRIV:.1f} private + (–{-PUB:.1f}) public = {NS} national', '')
    d.add('Identities', 'National saving and its two parts', '저축의 세 가지 정의',
      cols(str(f), tbl(['Given, $ trillions', 'Formula', 'Value'], [
        ['Y 10, C 6.5, G 2, deficit 0.3', '', ''],
        ['Net taxes', '[[T = G – deficit]]', f'{T}'],
        ['Public saving', '[[T – G]]', f'–{-PUB:.1f}'],
        ['Private saving', '[[Y – T – C]]', f'{PRIV:.1f}'],
        ['National saving', '[[Y – C – G]]', f'=={NS}=='],
        ['Investment', '[[I = S]]', f'{NS}']], num=True, w=['46%', '34%', '20%']), c='1.05fr 1fr', mid=True),
      tbl(['Taxes cut by $200 billion', 'Public saving', 'Private saving', 'National saving', 'Investment'], [
        ['Households save all of it', '–200', '+200', '0', '0'],
        ['Households save a quarter', '–200', '+50', '==–150==', '–150']], num=True, w=['32%', '17%', '17%', '17%', '17%']),
      cols(h3('Budget surplus', 'T – G > 0') + p('Public saving is positive and adds to the supply of loanable funds.'),
           h3('Budget deficit', 'T – G < 0') + p('Public saving is negative. The government borrows by selling bonds.')),
      trap('T is taxes **minus transfer payments**. Saving and investment are different acts: buying a bond is saving, building a factory is investment.'))

    m = Mkt(640, 360, 'Loanable funds, $ billions', 'Interest rate', l=58, r=110, top=36, b=58)
    m.S(0, 'ln', 'Supply').D(0, 'ln', 'Demand').mark(5, 5, '60', '5%')
    d.add('Loanable funds', 'The market for loanable funds', '대부자금시장',
      cols(str(m), defs([
        ('Assumption', 'One financial market and one interest rate: the return to saving and the cost of borrowing.'),
        ('Supply', 'Saving. A higher rate makes saving more attractive, so the quantity supplied rises.'),
        ('Demand', 'Investment by firms and by households buying new houses. A lower rate cuts the cost of borrowing.'),
        ('Equilibrium', 'The rate moves until saving supplied equals investment demanded: 5% and $60 billion.')], 150), c='1fr 1.05fr', mid=True),
      tbl(['Curve', 'Comes from', 'Along the curve, in the lecture’s figures', 'Shifts when'], [
        ['Supply', 'Private saving + public saving', '3% to 6%: $60 to $80 billion supplied', 'Saving changes at a given rate: tax rules, the budget'],
        ['Demand', 'Investment in new capital and new housing', '7% to 4%: $50 to $80 billion demanded', 'Investment changes at a given rate: a tax credit']], w=['12%', '27%', '29%', '32%']),
      trap('A change in the interest rate is a movement **along** both curves. Only something other than the rate shifts a curve.'))

    a = lf().S(0, 'ld', 'S_1').S(-2, 'la', 'S_2').D(0, 'ln', 'D').mark(5, 5, q(5), '5%').mark(6, 4, q(6), '4%', 'fa').arrow(6.8, 6.4, 8.1, 6.4)
    b = lf().D(0, 'ld', 'D_1').D(2, 'la', 'D_2').S(0, 'ln', 'S').mark(5, 5, q(5), '5%').mark(6, 6, q(6), '6%', 'fa').arrow(2.2, 8.2, 3.5, 8.2)
    c = lf().S(0, 'ld', 'S_1', lo=3).S(2, 'la', 'S_2').D(0, 'ln', 'D').mark(5, 5, q(5), '5%').mark(4, 6, q(4), '6%', 'fa').arrow(7.1, 7.5, 5.8, 7.5)
    d.add('Policies', 'Three policies, one diagram', '저축 장려, 투자 장려, 재정적자',
      cols(h3('1 Saving incentives', '저축 장려') + str(a), h3('2 Investment tax credit', '투자세액공제') + str(b), h3('3 Budget deficit', '재정적자') + str(c), c='1fr 1fr 1fr'),
      tbl(['Policy', 'Curve that shifts', 'Interest rate', 'Saving and investment'], [
        ['Tax incentives for saving', 'Supply, right', '5% to 4%', '$60 to $70 billion'],
        ['Investment tax credit', 'Demand, right', '5% to 6%', '$60 to $70 billion'],
        ['Budget deficit', 'Supply, left', '5% to 6%', '==$60 to $50 billion==']], w=['28%', '24%', '22%', '26%']),
      trap('Ask in order: which curve, which direction, then the new rate and quantity. A deficit shifts supply: public saving is part of national saving.'))

    e = Mkt(640, 340, 'Loanable funds', 'Interest rate', l=58, r=60, top=36, b=58)
    e.S(0, 'ld', 'S_1', lo=3).S(2, 'la', 'S_2').D(0, 'ln', 'D').mark(5, 5, 'L_1', 'i_1').mark(4, 6, 'L_2', 'i_2', 'fa').arrow(7.1, 7.5, 5.8, 7.5)
    e.c.line([(3, 5), (3, 0)], 'lh'); xtick(e.c, 2.6, 'L_1 – 20'); e.c.line([(3, 5), (5, 5)], 'lh')
    e.text(4, 6, 'B', 0, -24, 'ta', 'middle').text(5, 5, 'A', 0, -24, 't3', 'middle')
    d.add('Crowding out', 'Deficits, crowding out and debt', '구축효과와 정부부채',
      cols(str(e), h3('The government borrows $20 billion more', '교과서 문제 8') + tbl(['From A to B', 'Change'], [
        ['Supply curve', 'Shifts left by the full 20'], ['Public saving', '–20'], ['National saving = investment', 'Falls by ==less than 20==, say –16'],
        ['Private saving', 'Rises with the rate, say +4'], ['Interest rate', 'Rises from i_1 to i_2']], w=['52%', '48%']), c='1fr 1.05fr', mid=True),
      flow([('Deficit', 'Public saving falls'), ('Less supply of funds', 'The interest rate rises'), ('Crowding out', 'Private investment falls'), ('Slower growth', 'Less capital per worker later')]),
      tbl(['2023, % of GDP', 'Korea', 'U.S.', 'Japan'], [
        ['Government budget', '–2.6', '–6.3', '–4.6'], ['Government debt', '49.8', '122.3', '265.95']], num=True, w=['40%', '20%', '20%', '20%']),
      trap('Investment falls by **less** than the new borrowing. Debt is the stock built up by past deficits: judge it against GDP.'))
