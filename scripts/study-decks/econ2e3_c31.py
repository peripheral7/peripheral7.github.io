from econ_kit import *

rer = lambda e, p, ps: e * p / ps          # 실질환율 = e × P ÷ P*


def add(d):
    d.ch('c31', 'Ch 31', 'Open Economy: Concepts')
    d.add('Map', 'Open-economy macroeconomics: basic concepts', '개방경제의 기본 개념',
      tree(('Open economy', '재화도 거래하고 자산도 거래한다'), [
        ('Flow of goods', '재화의 흐름', [
            ('Net exports', '[[NX = exports – imports]], the trade balance'),
            ('Surplus or deficit', 'NX > 0, or NX < 0')]),
        ('Flow of capital', '자본의 흐름', [
            ('Net capital outflow', 'Residents’ purchases of foreign assets – foreigners’ purchases of domestic assets'),
            ('What moves it', 'Real interest rates at home and abroad, risk, policy')]),
        ('Two identities', '항등식', [
            ('[[NX = NCO]]', 'Every sale of goods abroad is paid for with an asset'),
            ('[[S = I + NCO]]', 'Saving finances investment at home or assets abroad')]),
        ('Exchange rates', '환율', [
            ('Nominal, e', 'Foreign currency per unit of domestic currency'),
            ('Real', '[[e × P ÷ P*]]: foreign goods per unit of domestic goods')]),
        ('Purchasing-power parity', '구매력평가', [
            ('Law of one price', 'Arbitrage makes a good cost the same everywhere'),
            ('Implication', '[[e = P* ÷ P]]: ==more inflation, a weaker currency=='),
            ('Limits', 'Non-traded goods, imperfect substitutes')]),
      ], w0=170, w1=300, w2=240, lp=5))

    d.add('Flows', 'Net exports and net capital outflow', '순수출과 순자본유출',
      tbl(['', 'Net exports, NX', 'Net capital outflow, NCO'], [
        ['What is traded', 'Goods and services', 'Assets: stocks, bonds, factories'],
        ['Definition', 'Exports – imports', 'Purchases of foreign assets by residents – purchases of domestic assets by foreigners'],
        ['Positive', 'Trade surplus: exports > imports', 'Capital outflow'],
        ['Negative', 'Trade deficit: imports > exports', 'Capital inflow'],
        ['Depends on', 'Tastes, prices at home and abroad, exchange rates, incomes at home and abroad, transport costs, trade policy',
         'Real interest rates on foreign and on domestic assets, perceived risk of foreign assets, rules on foreign ownership']], w=['16%', '40%', '44%']),
      tbl(['What happens to U.S. net exports if', 'NX', 'Because'], [
        ['Canada falls into recession', 'Fall', 'Canadians buy fewer U.S. exports'],
        ['U.S. consumers switch to “Made in the U.S.A.”', 'Rise', 'Imports fall'],
        ['Mexican prices rise faster than U.S. prices', 'Rise', 'U.S. goods become relatively cheaper: exports up, imports down']], w=['42%', '10%', '48%']),
      trap('Net capital outflow includes both foreign direct investment and foreign portfolio investment. It is a flow of **assets**, not of goods.'))

    f = Fig(700, 300)
    f.box(0, 100, 190, 100, 'Home').box(510, 100, 190, 100, 'Rest of world')
    f.arrow([(190, 128), (510, 128)], 'la').arrow([(510, 172), (190, 172)], 'ln')
    f.text(350, 84, 'Net exports of goods and services', 'ta', 'middle').text(350, 110, 'NX', 'ta', 'middle')
    f.text(350, 204, 'Assets acquired in payment', '', 'middle').text(350, 232, 'NCO', 't3', 'middle')
    f.text(350, 284, 'The two arrows are always the same size', 'ts', 'middle')
    d.add('Identities', 'NX = NCO and S = I + NCO', '두 항등식',
      cols(str(f), defs([
        ('Export', 'A foreigner buys a home good and pays with currency or assets: NX rises and NCO rises by the same amount.'),
        ('Import', 'A resident buys a foreign good and pays with domestic currency or assets: NX falls and NCO falls.'),
        ('Saving', '[[Y = C + I + G + NX]], so [[S = Y – C – G = I + NX = I + NCO]].')], 100), c='1fr 1.05fr', mid=True),
      tbl(['', 'Net exports', 'Output and spending', 'Saving and investment', 'Net capital outflow'], [
        ['Trade surplus', 'NX > 0', 'Y > C + I + G', 'S > I', 'NCO > 0'],
        ['Balanced trade', 'NX = 0', 'Y = C + I + G', 'S = I', 'NCO = 0'],
        ['Trade deficit', 'NX < 0', 'Y < C + I + G', '==S < I==', 'NCO < 0']], w=['20%', '17%', '23%', '22%', '18%']),
      trap('A trade deficit means investment **exceeds** saving. “Investment < saving” is the statement that is not true of a deficit country.'))

    d.add('Exchange rates', 'Nominal and real exchange rates', '명목환율과 실질환율',
      tbl(['', 'Nominal exchange rate, e', 'Real exchange rate'], [
        ['Trades', 'One currency for another', 'One country’s goods for another’s'],
        ['Unit', 'Foreign currency per unit of domestic currency', 'Foreign goods per unit of domestic goods'],
        ['Formula', 'Quoted in the market', '[[e × P ÷ P*]]'],
        ['Big Mac', '120 yen per dollar', f'120 × $2.50 ÷ 400 yen = =={rer(120, 2.5, 400):.2f}== Japanese Big Macs per U.S. Big Mac'],
        ['Latte', '10 pesos per dollar', f'10 × $3 ÷ 24 pesos = {rer(10, 3, 24):.2f} Mexican lattes per U.S. latte']], w=['14%', '36%', '50%']),
      tbl(['The domestic currency', 'Appreciates: 80 to 90 yen per dollar', 'Depreciates: 80 to 70 yen per dollar'], [
        ['Exports', 'Dearer abroad: exports fall', 'Cheaper abroad: exports rise'],
        ['Imports', 'Cheaper at home: imports rise', 'Dearer at home: imports fall'],
        ['Domestic prices', 'Imported commodities cheaper: price stability', 'Imported commodities dearer: prices rise'],
        ['Foreign-currency debt', 'Smaller in domestic currency', 'Larger in domestic currency']], w=['24%', '38%', '38%']),
      p('**Regimes.** Fixed: pegged to another currency, a basket or another measure of value. Floating: set by the market, possibly volatile where the currency market is small.'),
      trap('When the real exchange rate appreciates, domestic goods become more expensive relative to foreign goods.'))

    e = lambda P: 400 / P
    c = Chart(640, 380, (0, 6.2), (0, 260), l=70, r=30, top=36, b=58)
    c.axes([(2.5, '$2.50'), (5, '$5.00')], [(80, '80'), (120, '120'), (160, '160')])
    c.raw('<text class="ts" x="4" y="22">e, yen per dollar</text><text class="ts" x="636" y="372" text-anchor="end">P, U.S. price of a Big Mac</text>')
    c.fn(e, 1.6, 6, 'la').line([(0, 160), (2.5, 160), (2.5, 0)], 'lh').line([(0, 80), (5, 80), (5, 0)], 'lh').line([(0, 120), (2.5, 120)], 'lh')
    c.dot(2.5, 160, 'fa').dot(5, 80, 'fa').dot(2.5, 120)
    c.text(1.6, e(1.6), 'PPP: e = 400 yen ÷ P', 14, 4, 'ta').text(2.5, 120, 'Actual rate', -12, 26, 't3', 'end').text(5, 80, 'U.S. prices double', -12, 24, 'ts', 'end')
    d.add('PPP', 'Purchasing-power parity', '구매력평가',
      cols(str(c), defs([
        ('Law of one price', 'A good should sell for the same price everywhere. Coffee at $4 in Seattle and $5 in Boston invites arbitrage until the prices meet.'),
        ('PPP', 'A unit of currency should buy the same quantity of goods in every country: [[e × P = P*]], so [[e = P* ÷ P]].'),
        ('Example', 'A car costs $24,000 and 720,000 rubles: e = 720,000 ÷ 24,000 = ==30 rubles per dollar==.'),
        ('Big Mac', 'PPP rate 400 ÷ 2.50 = 160 yen. The actual 120 leaves the real rate at 0.75, not 1.')], 150), c='1fr 1.05fr', mid=True),
      flow([('Money supply grows', 'The central bank’s choice'), ('Price level P rises', 'Quantity theory, Ch 30'), ('e = P* ÷ P falls', 'The currency depreciates'), ('Real rate unchanged', 'If PPP holds exactly')]),
      trap('PPP does not always hold: many goods are not traded, and traded goods are not perfect substitutes. It explains large, lasting moves in e.'))

    d.add('Trade deficit', 'Is a trade deficit a problem?', '무역적자를 읽는 법',
      tbl(['U.S. period', 'Saving and investment', 'Trade balance', 'Verdict'], [
        ['Before 1980', 'S and I close together', 'NCO within ±1% of GDP', ''],
        ['1980–1987', 'Saving fell: large budget deficits', 'Deficit, capital inflow', 'Less is put away for the future'],
        ['1991–2000', 'Investment boomed, saving rose too', 'Deficit, capital inflow', 'Borrowing abroad to buy new capital'],
        ['2000–2009', 'Both fell about 6 points of GDP', 'Deficit', 'Weak investment, huge budget deficits'],
        ['2009–2015', 'Both recovered about 3 points', 'Deficit', '']], w=['16%', '34%', '22%', '28%']),
      cols(h3('How to judge it', '판단 기준') + defs([
            ('Not a problem itself', 'A country, like a person, can borrow for good reasons or bad ones.'),
            ('A symptom', 'Ask why S is below I: low saving, or high investment?'),
            ('Low saving', 'Still better that foreigners invest than nobody.')], 190),
           h3('World’s biggest debtor', '2016년 6월 말') + tbl(['$ trillions', ''], [
            ['U.S. assets owned by foreigners', '31.6'], ['Foreign assets owned by U.S. residents', '24.1'], ['#sum', 'Net debt to the rest of the world', '==7.5==']], num=True)),
      trap('A deficit cannot be cured by blaming trade partners: NX = S – I, so it changes only when saving or investment changes.'))
