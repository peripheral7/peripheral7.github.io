from econ_kit import *

R = .10
ROUND = [100 * (1 - R) ** k for k in range(40)]          # 원래 예금 100, 이후 대출 90, 81, 72.9 …
CUM = [sum(ROUND[:k + 1]) for k in range(40)]


def add(d):
    d.ch('c29', 'Ch 29', 'The Monetary System')
    d.add('Map', 'Money, banks and the central bank', '화폐제도',
      tree(('Money supply', '통화량 = 통화승수 × 지급준비금'), [
        ('What money is', '화폐의 기능과 종류', [
            ('Three functions', 'Medium of exchange, unit of account, store of value'),
            ('Two kinds', 'Commodity money, fiat money'),
            ('Measures', 'Currency + demand deposits. M1, M2')]),
        ('Central bank', '중앙은행', [
            ('The Fed', 'Board of Governors, 12 regional banks, the FOMC decides'),
            ('Bank of Korea', 'Monetary Policy Board sets the Base Rate, 2% inflation target')]),
        ('Banks', '은행과 통화 창출', [
            ('Fractional reserves', 'Keep a fraction R of deposits, lend the rest'),
            ('Money multiplier', '[[1 ÷ R]]: each dollar of reserves supports 1/R of money'),
            ('Capital and leverage', 'A small fall in assets can wipe out capital')]),
        ('Tools of control', '통화정책 수단', [
            ('Open-market operations', 'Buy bonds: reserves and money up. ==The main tool=='),
            ('Lending to banks', 'Discount rate, auctions of reserves'),
            ('Reserve ratio', 'Reserve requirements, interest on reserves')]),
        ('Limits', '통제의 한계', [
            ('Households and banks', 'They choose how much to deposit and to lend'),
            ('Bank runs', 'More currency and reserves held: money supply falls')]),
      ], w0=170, w1=260, w2=270, lp=5))

    d.add('Money', 'What counts as money', '화폐의 기능, 종류, 통화량',
      tbl(['Function', 'Meaning', 'Cryptocurrency', 'Central bank digital currency'], [
        ['Medium of exchange', 'What buyers give sellers', 'Not widely accepted', 'Settles payments like cash'],
        ['Unit of account', 'The yardstick for prices and debts', 'Prices are not posted in it', 'The national currency'],
        ['Store of value', 'Carries purchasing power to the future', 'Large price swings', 'At parity with other money'],
        ['#sum', 'Verdict', '', 'In practice not money', 'A form of money']], w=['22%', '30%', '23%', '25%']),
      cols(h3('Two kinds', '물품화폐와 법정화폐') + defs([
            ('Commodity money', 'Has intrinsic value: gold coins, cigarettes in prisoner-of-war camps.'),
            ('Fiat money', 'No intrinsic value. Money because the government says so: the dollar, the won.')], 190),
           h3('Measures of the money supply', '통화지표') + defs([
            ('Currency', 'Bills and coins held by the non-bank public.'),
            ('Demand deposits', 'Balances available on demand by check.'),
            ('M1', 'Currency, demand deposits, other checkable deposits. $3.2 trillion, May 2016.'),
            ('M2', 'M1 + savings deposits, small time deposits, money market funds. $12.7 trillion.')], 170)),
      trap('Without money, trade needs a **double coincidence of wants**. Barter is the problem money solves.'))

    d.add('T-accounts', 'How banks create money', '부분지급준비제도와 T계정',
      cols(tacc('First National Bank', [('Reserves', '$10'), ('Loans', '$90', 1)], [('Deposits', '$100')]),
           tacc('Second National Bank', [('Reserves', '$9'), ('Loans', '$81', 1)], [('Deposits', '$90')]),
           tacc('Third National Bank', [('Reserves', '$8.10'), ('Loans', '$72.90', 1)], [('Deposits', '$81')]), c='1fr 1fr 1fr'),
      tbl(['$100 of currency, R = 10%', 'Banks hold', 'Money supply = currency + deposits'], [
        ['No banks', '', '$100 + $0 = $100'],
        ['100% reserves', 'Reserves $100, loans $0', '$0 + $100 = $100: banks do not change it'],
        ['Fractional, after one loan', 'Reserves $10, loans $90', '$90 + $100 = ==$190=='],
        ['Fractional, every loan redeposited', 'Reserves $100 in total', f'100 + 90 + 81 + 72.90 + … = ==${100 / R:,.0f}==']], w=['34%', '26%', '40%']),
      cols(h3('Reserve ratio', 'R') + p('Reserves as a fraction of deposits: $10 ÷ $100 = 10%. The Fed sets a minimum, and banks may hold more.'),
           h3('Money, not wealth', '통화는 늘고 부는 그대로') + p('The borrower holds $90 of new money and owes $90. Liquidity rose, net wealth did not.')),
      trap('A bank’s deposits are its **liabilities**. Reserves and loans are its assets. Loans, not deposits, are what create money.'))

    c = Chart(660, 330, (-.6, 30.6), (0, 1100), l=84, r=20, top=14, b=58)
    c.axes([(0, 'Deposit'), (10, '10'), (20, '20'), (30, '30')], [(100, '$100'), (1000, '$1,000')], 'Rounds of lending')
    c.line([(-.6, 1000), (30.6, 1000)], 'la')
    for k in range(31): c.rect(k - .36, k + .36, 0, CUM[k], 'b2' if k else 'b1')
    c.text(13, 1000, '$100 × 1 ÷ 0.10', 0, -22, 'ta')
    d.add('Multiplier', 'The money multiplier', '통화승수',
      cols(str(c), defs([
        ('Multiplier', '[[1 ÷ R]]. The money the banking system generates from each dollar of reserves.'),
        ('R = 10%', '1 ÷ 0.10 = 10. $100 of reserves supports $1,000 of money.'),
        ('R = 20%', '1 ÷ 0.20 = 5. Raising R from 10% to 20% on $100 billion of reserves cuts money from $1,000 to $500 billion.'),
        ('Assumes', 'Banks hold no excess reserves and the public holds no currency. Otherwise the multiplier is smaller.')], 130), c='1fr 1fr', mid=True),
      tbl(['You deposit a $50 bill, R = 20%', 'Deposits', 'Currency', 'Money supply'], [
        ['Maximum: every loan is redeposited', '+ 5 × 50 = +$250', '–$50', '==+$200=='],
        ['Minimum: the bank lends nothing', '+$50', '–$50', '$0'],
        ['Banks hold $10m more reserves, R = 5%', '–20 × 10 = –$200m', '', 'Loans fall $200m']], num=True, w=['40%', '24%', '14%', '22%']),
      trap('Cash you deposit was already in the money supply. Subtract it: deposits rise by $250 but money by $200.'))

    d.add('Capital', 'Bank capital and leverage', '은행 자본과 레버리지',
      cols(tacc('More Realistic National Bank', [('Reserves', '$200'), ('Loans', '$700'), ('Securities', '$100')], [('Deposits', '$800'), ('Debt', '$150'), ('Capital', '$50', 1)], w=560),
           defs([
            ('Bank capital', 'What the owners put in. Also assets – liabilities: 1,000 – 950 = $50.'),
            ('Leverage ratio', 'Assets ÷ capital = 1,000 ÷ 50 = ==20==. Of every $20 of assets, $19 is borrowed.'),
            ('Capital requirement', 'A minimum set by regulators so that banks can pay depositors.')], 190), c='1fr 1.15fr', mid=True),
      tbl(['Assets change by', 'Assets', 'Liabilities', 'Capital', 'Change in capital'], [
        ['+5%', '$1,050', '$950', '$100', '+100%'], ['–5%', '$950', '$950', '$0', '==–100%=='], ['More than –5%', 'Below $950', '$950', 'Negative', 'Insolvent']], num=True),
      flow([('Loans default', 'Mortgages, 2008–2009'), ('Capital shrinks', '166 U.S. banks failed, 27 in 2000–2007'), ('Banks lend less', 'A credit crunch'),
            ('Recapitalize', 'Treasury and Fed inject capital')]),
      trap('% change in capital = % change in assets × leverage ratio. Happy Bank, leverage 5: assets –9%, capital –45%.'))

    m = Mkt(560, 330, 'Quantity of federal funds', 'Federal funds rate', l=84, r=50, top=36, b=58)
    m.S(0, 'ld', 'S_1', lo=3).S(2, 'la', 'S_2').D(0, 'ln', 'D').mark(5, 5, None, '1.50%').mark(4, 6, None, '1.75%', 'fa').arrow(7.1, 7.5, 5.8, 7.5)
    d.add('Tools', 'How the central bank moves the money supply', '통화정책 수단과 기준금리',
      tbl(['Tool', 'To raise the money supply', 'Works on'], [
        ['Open-market operations', 'Buy government bonds: the seller’s bank gets new reserves', 'Reserves'],
        ['Lending to banks', 'Lower the discount rate, or auction more reserves', 'Reserves'],
        ['Reserve requirements', 'Lower them: banks lend more of each deposit', 'Multiplier'],
        ['Interest on reserves', 'Lower it: banks hold fewer reserves', 'Multiplier']], w=['24%', '58%', '18%']),
      cols(str(m), h3('The policy rate', '연방기금금리와 한국은행 기준금리') + defs([
        ('Federal funds rate', 'What banks charge each other for overnight loans of reserves. To raise it the Fed ==sells== bonds: fewer reserves.'),
        ('BOK Base Rate', 'Set by the seven-member Monetary Policy Board, eight times a year. It moves the call rate first.'),
        ('Inflation target', '2%, measured by the CPI.'),
        ('Reserve ratios', '0% to 7% by type of deposit.')], 185), c='1fr 1.35fr', mid=True),
      trap('Not fully controlled: households choose currency or deposits, banks choose how much to lend. In 1929–1933 bank runs cut the U.S. money supply by 28%.'))
