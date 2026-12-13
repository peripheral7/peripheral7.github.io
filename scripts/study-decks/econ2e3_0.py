from econ_kit import *


def add(d):
    d.ch('front', '', 'Econ II')
    d.add('Course map', 'Introduction to Economics II on one page', '전체 구조. 흐린 부분은 Exam 1, 2 범위',
      econ2_map(3))

    d.add('How it connects', 'One trade-off, then the open economy', '세 장이 이어지는 방식',
      flow([('35 Can policy buy lower unemployment?', 'For a while, by surprising people with inflation'), ('31 How does a country deal with the world?', 'It trades goods and it trades assets: NX = NCO'),
            ('32 What sets the exchange rate?', 'Saving, investment and capital flows, through two markets')]),
      tbl(['The same idea appears twice', 'Earlier', 'Now'], [
        ['The natural rate', 'Ch 28: frictional + structural. Ch 33: LRAS is vertical', 'Ch 35: the long-run Phillips curve is vertical too'],
        ['Expected prices', 'Ch 33: P above expected raises output', 'Ch 35: inflation above expected lowers unemployment'],
        ['Supply shock', 'Ch 33: stagflation, SRAS shifts left', 'Ch 35: the short-run Phillips curve shifts right'],
        ['Money growth', 'Ch 30: it sets inflation in the long run', 'Ch 31: so the currency depreciates, by PPP'],
        ['Saving and investment', 'Ch 26: S = I in a closed economy', 'Ch 31 and 32: S = I + NCO'],
        ['Budget deficit', 'Ch 26: crowds out investment', 'Ch 32: also crowds out net exports'],
        ['NX = NCO', 'Ch 31: an accounting identity', 'Ch 32: demand for and supply of dollars']], w=['22%', '38%', '40%']))

    d.add('Easily confused', 'Pairs that are easy to confuse', '헷갈리기 쉬운 짝',
      tbl(['Ch', 'This', 'Not this', 'Tell them apart by'], [
        ['35', '**Along the short-run curve**: AD moved', '**Shift of the curve**: expectations, supply', 'Demand shock, or anything else'],
        ['35', '**Short-run curve shifts**: expected inflation', '**Long-run curve shifts**: the natural rate', 'Only labor-market changes move the vertical line'],
        ['35', '**Demand shock**: policy can undo it', '**Supply shock**: policy must choose', 'Can both inflation and unemployment be restored?'],
        ['35', '**Sacrifice ratio**: about 5', '**Rational expectations**: perhaps near 0', 'How fast expected inflation falls'],
        ['31', '**Net exports**: goods and services', '**Net capital outflow**: assets', 'Always equal, different things traded'],
        ['31', '**Nominal exchange rate**: currencies', '**Real exchange rate**: goods', 'Real = e × P ÷ P*'],
        ['31', '**Appreciation**: buys more foreign currency', '**Depreciation**: buys less', 'With e as foreign currency per unit of domestic'],
        ['31', '**Deficit from low saving**: 1980s', '**Deficit from an investment boom**: 1990s', 'What the borrowing from abroad pays for'],
        ['32', '**Supply of loanable funds**: saving', '**Supply of dollars**: NCO', 'Different markets, linked by NCO'],
        ['32', '**Budget deficit**: currency appreciates', '**Capital flight**: currency depreciates', 'Both raise the interest rate'],
        ['32', '**Import quota**: demand for dollars shifts', '**Budget deficit**: supply of dollars shifts', 'Only the second changes net exports'],
        ['32', '**Investment incentive**: growth rises', '**Budget deficit**: growth falls', 'Same r, E and NX, opposite effect on I']], w=['5%', '31%', '31%', '33%']))
