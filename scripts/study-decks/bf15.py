from kit import *


def add(d):
    d.ch('c15', 'Ch 15', 'Raising Capital')
    d.add('Map', 'Raising capital', '자본 조달',
      tree(('Raising capital', '자금을 모으는 방법'), [
        ('Early money', '초기 자금', [
            ('Life cycle', 'Founders, angels, venture capital, IPO'),
            ('VC fund', 'GP and LPs, 2% and 20%, about 10 years'),
            ('Corporate VC', 'One company’s own money, often no time limit')]),
        ('Public issue', '공모 절차와 발행 방법', [
            ('Registration', 'S-1 and prospectus: the SEC checks disclosure'),
            ('Waiting period', 'Red herring, roadshow, no sales'),
            ('Methods', 'Public or private, cash or rights, direct listing, SPAC')]),
        ('Underwriters', '인수기관', [
            ('Risk', 'Firm commitment, best efforts, Dutch auction'),
            ('Arrangements', 'Green shoe, lockup, quiet period, stabilization'),
            ('Allocation', 'Bookrunners decide who gets shares')]),
        ('Costs of issuing', '발행 비용', [
            ('Underpricing', 'First-day close above the offer price'),
            ('Announcement', 'The price falls when new equity is announced'),
            ('Direct, indirect', 'Spread and expenses; underpricing is larger')]),
        ('Other issues', '채권 · 일괄신고 · 한국', [
            ('Debt', 'Few buyers, much cheaper to issue'),
            ('Shelf registration', 'Register once, sell in pieces'),
            ('Korea and the US', 'Gatekeeping, fixed tranches, lower fees')]),
      ], w0=170, w1=270, w2=300, lp=3))

    d.add('Early money', 'Early-stage financing', '초기 자금과 벤처캐피털',
      flow([('Founders, family', 'Small amounts, informal terms'), ('Angel investors', 'Wealthy individuals, their own money'),
            ('Venture capital', 'Professional funds, in rounds, a board seat'), ('IPO', 'Anyone can buy; stricter rules')]),
      cols(h3('Venture capital fund', '벤처캐피털 펀드') + defs([
            ('GP', 'The VC firm: picks the startups and sits on their boards.'), ('LPs', 'Pension funds, endowments, insurers: most of the money.'),
            ('Fund life', 'About 10 years, so every investment needs an exit: IPO or sale.'), ('Pay', 'About 2% a year plus about 20% of the profits.')], 110),
           h3('Pre-money $60M, new money $15M') + tbl(['', 'Value'], [['Post-money', '60 + 15 = $75M'], ['VC’s share', '15 ÷ 75 = ==20%==']], num=True), c='1.15fr 1fr'),
      tbl(['', 'Traditional VC', 'Corporate VC'], [
        ['Whose money', 'Outside investors (LPs)', 'One company’s own balance sheet'], ['Time limit', 'Fixed fund life, about 10 years', 'Often none'],
['Adds', 'Money, advice, network', 'The parent’s customers, technology, distribution'],
        ['Risk', 'Pressure to exit on the fund’s timetable', 'The parent may be a rival, or lose interest; the parent may buy the startup']], w=['16%', '38%', '46%']),
      trap('The VC’s share is new money ÷ **post**-money value: 15 ÷ 75, not 15 ÷ 60.'))

    d.add('Public issue', 'Selling securities to the public', '공모 절차와 발행 방법',
      flow([('Registration', 'S-1 and prospectus to the SEC'), ('Waiting period', 'Red herring, roadshow, no sales'),
            ('Pricing', 'Usually the night before trading'), ('Sale', 'Final prospectus, trading begins')]),
      tbl(['Method', 'Who buys', 'Note'], [
        ['Public offer', 'Anyone', 'Full SEC registration; months, high fees'], ['Private placement', 'Accredited investors, institutions', 'No full registration; resale restricted'],
        ['Rights offer', 'Existing shareholders first', 'Usually well below the market price'],
        ['Direct listing', 'Existing holders, on the exchange', 'No underwriter sets the price; usually no new money'], ['SPAC', 'A listed shell raises cash, then merges', 'Fast; poor returns after the merger']], w=['20%', '34%', '46%']),
      cols(h3('Rights offer', '주주배정 유상증자') + tbl(['1M shares at $25, raise $5M at $20', 'Value'], [
            ['Rights per new share', '1,000,000 ÷ 250,000 = 4'], ['Ex-rights price', '(4 × 25 + 20) ÷ 5 = ==$24=='], ['Value of a right', '25 – 24 = $1']], num=True),
           h3('Dilution', '희석') + p('Offer price less net tangible book value per share after the issue. Large for growth firms.'), c='1.1fr 1fr'),
      trap('A rights offer below the market price hurts nobody who exercises or sells the rights. Only a holder who lets them lapse loses.', 'Key'))

    c = Chart(720, 230, (0, 600), (8, 18), l=58, r=20, top=8)
    c.axes([(0, '0'), (200, '200'), (400, '400'), (600, '600')], [(10, '$10'), (12, '$12'), (14, '$14'), (16, '$16')], 'Shares bid, highest price first', '')
    c.line([(0, 16), (100, 16), (100, 14), (200, 14), (200, 12), (400, 12), (400, 10), (600, 10)], 'ln').line([(400, 8), (400, 18)], 'la').dot(400, 12, 'fa')
    c.text(400, 17, 'Shares offered: 400', 10, 0, 'ta').text(400, 12, 'Clearing price $12', -12, -18, '', 'end')
    d.add('Underwriters', 'Underwriters', '인수기관과 인수 방식',
      tbl(['Method', 'How it works', 'Unsold shares'], [
        ['Firm commitment', 'The bank buys the whole issue at an agreed price, then resells it', '==The bank=='],
        ['Best efforts', 'The bank tries to sell the issue, but does not buy it', 'The firm'],
        ['Dutch auction', 'Investors bid; every winner pays one clearing price', 'The firm']], w=['20%', '60%', '20%']),
      cols(h3('Firm commitment', '총액인수') + tbl(['10M shares at $20, spread 7%', 'Per share', 'Total'], [
            ['Investors pay', '$20.00', '$200M'], ['Gross spread', '$1.40', '$14M'], ['#sum', 'Bank pays the firm', '$18.60', '$186M'],
            ['Sold only at $17', '$17.00', '$170M: bank loses $16M']], num=True),
           h3('Dutch auction, proceeds $4,800', '더치 경매') + str(c), c='1fr 1.05fr', mid=True),
      cols(defs([('Green shoe', 'Up to 15% more shares at the offer price'), ('Lockup', 'Insiders do not sell for about 180 days')], 130),
           defs([('Quiet period', 'Nothing said beyond the prospectus'), ('Stabilization', 'The bank buys to hold the offer price')], 140)),
      trap('Underwriting is not allocation. The bookrunners decide who gets shares, so a co-manager can commit to buy and still get none for its clients.'))

    d.add('Underpricing', 'Underpricing and issue costs', '공모가 저평가와 발행 비용',
      cols(h3('4,000,000 shares at $25, close $31.25') + tbl(['', 'Value'], [
            ['Underpricing per share', '31.25 – 25 = $6.25'], ['Underpricing', '6.25 ÷ 25 = 25%'], ['Money left on the table', '6.25 × 4M = ==$25M==']], num=True),
           h3('Full cost of the issue', '발행의 총비용') + tbl(['', 'Amount', '% of $100M'], [
            ['Gross spread 7%', '$7.0M', '7.0%'], ['Other direct expenses', '$0.8M', '0.8%'], ['Money left on the table', '$25.0M', '25.0%'],
            ['#sum', 'All-in cost', '$32.8M', '32.8%']], num=True)),
      tbl(['Explanation of underpricing', 'Idea'], [
        ['Winner’s curse (Rock)', 'The uninformed get all of the bad issues, so the price must let them break even'],
        ['Bookbuilding (Benveniste, Spindt)', 'A discount pays institutions for revealing demand; above-range issues rise most'],
        ['Signalling, underwriter, lawsuits', 'Sell more later at a higher price; an easy sale; fewer lawsuits'],
        ['Investor sentiment', 'Over-optimistic first-day buyers: partly overpricing']], w=['34%', '66%']),
      cols(p('**Announcing new equity.** The price usually falls: managers know more, equity suggests the firm could not borrow cheaply, issuing is costly.'),
           p('**Pattern of costs.** IPO more than seasoned issue, equity more than debt, small issue more than large, in percentage terms.')),
      trap('Underpricing is the firm’s cost, not the investors’. It is usually larger than the spread and all other direct costs together.'))

    d.add('Debt, Korea', 'Debt, shelf registration and Korea', '채권 발행 · 일괄신고 · 한국 IPO',
      defs([('Bond issue', 'Buyers judge only the promised payments; often placed directly with a few institutions, so much cheaper to issue. A private placement is harder to resell, so its rate is higher.'),
            ('Shelf registration', 'Register a large amount once, sell in pieces when it suits; only for firms that already report regularly.')], 180),
      tbl(['', 'United States', 'Korea'], [
        ['Gatekeeper', 'The SEC checks disclosure', 'The Korea Exchange judges fitness to list'],
        ['Allocation', 'Bookrunners’ discretion', 'Tranches by rule: retail 25–30%, employees up to 20%'],
        ['Retail investors', 'Only through their brokers', 'A subscription round after pricing'],
        ['Gross spread', 'About 7% for a mid-sized IPO', 'Lower: many brokers compete']], w=['18%', '38%', '44%']),
      cols(h3('Retail subscription, offer ₩20,000', '일반청약 배정') + tbl(['1M retail shares, 250,000 applicants, 1bn ordered', 'Shares'], [
            ['Equal half: 500,000 ÷ 250,000', '2'], ['Proportional half: 10,000 ordered ÷ 2,000', '5'], ['#sum', 'You, ordering 10,000', '==7==']], num=True),
           h3('First-day limit', '상장일 가격제한') + p('Korea: highest close 2.6 × the offer before June 2023 (open at 200%, then +30%), 4 × since. The US has no limit. Korea measures the first-day return at the open, the US at the close.')),
      trap('In the proportional half the ratio is 2,000 : 1, not the headline 1,000 : 1, so 10,000 ÷ 1,000 = 10 shares is wrong.'))
