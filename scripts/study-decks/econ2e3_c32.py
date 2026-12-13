from econ_kit import *


def three(s=0, dd=0, n=0, fx=0, cur='Dollars', base=True):
    """대부자금시장 – NCO – 외환시장. s: 대부자금 공급 이동, dd: 대부자금 수요 이동, n: NCO 곡선 이동, fx: 외화 수요(순수출) 이동."""
    K = dict(l=44, r=56, top=36, b=58, lo=1.2, hi=8.6)
    r1, r2 = 5, (10 + dd + s) / 2; q1, q2 = 5, (10 + dd - s) / 2
    n1, n2 = 5, 10 - r2 + n; e1, e2 = 5, 10 - n2 + fx
    a = Mkt(453, 270, 'Loanable funds', 'Real interest rate', **K)
    if s: a.S(0, 'ld', 'S_1', lo=3 if s > 0 else None).S(s, 'la', 'S_2')
    else: a.S(0, 'ln', 'S')
    if dd: a.D(0, 'ld', 'D_1').D(dd, 'la', 'D_2', hi=8)
    else: a.D(0, 'ln', 'D')
    a.c.line([(0, r1), (q1, r1)], 'lh'); ytick(a.c, r1 - (.2 if r2 != r1 else 0), 'r_1')
    if r2 != r1: a.c.line([(0, r2), (q2, r2)], 'lh'); ytick(a.c, r2 + .2, 'r_2', 'ta'); a.c.dot(q1, r1, 'fm').dot(q2, r2, 'fa')
    else: a.c.dot(q1, r1)
    b = Mkt(453, 270, 'Net capital outflow', 'Real interest rate', **K)
    if n: b.D(0, 'ld', 'NCO_1').D(n, 'la', 'NCO_2', hi=8)
    else: b.D(0, 'ln', 'NCO')
    b.c.line([(0, r1), (n1, r1), (n1, 0)], 'lh'); ytick(b.c, r1 - (.2 if r2 != r1 else 0), 'r_1')
    if (r2, n2) != (r1, n1): b.c.line([(0, r2), (n2, r2), (n2, 0)], 'lh'); ytick(b.c, r2 + .2, 'r_2', 'ta'); b.c.dot(n1, r1, 'fm').dot(n2, r2, 'fa')
    else: b.c.dot(n1, r1)
    c = Mkt(453, 270, cur, 'Real exchange rate', **K)
    if n2 != n1: c.V(n1, 'ld', 'S_1', hi=8.4).V(n2, 'la', 'S_2', hi=8.4)
    else: c.V(n1, 'ln', 'S = NCO', hi=8.4)
    if fx: c.D(0, 'ld', 'D_1').D(fx, 'la', 'D_2', hi=8)
    else: c.D(0, 'ln', 'D = NX')
    near = abs(e2 - e1) < 1.5 and e2 != e1; up = 1 if e2 > e1 else -1
    c.c.line([(0, e1), (n1, e1)], 'lh'); ytick(c.c, e1 - (.2 * up if near else 0), 'E_1')
    if e2 != e1: c.c.line([(0, e2), (n2, e2)], 'lh'); ytick(c.c, e2 + (.2 * up if near else 0), 'E_2', 'ta'); c.c.dot(n1, e1, 'fm').dot(n2, e2, 'fa')
    else: c.c.dot(n1, e1)
    return a, b, c


def panel(t, k, m): return h3(t, k) + str(m)


def add(d):
    d.ch('c32', 'Ch 32', 'Open Economy: Theory')
    d.add('Map', 'A macroeconomic theory of the open economy', '개방경제의 거시이론',
      tree(('Two markets, one link', '대부자금시장과 외환시장을 NCO가 잇는다'), [
        ('Loanable funds', '대부자금시장: 실질이자율 r', [
            ('Supply', 'National saving, S'),
            ('Demand', 'Domestic investment + net capital outflow, I + NCO')]),
        ('Net capital outflow', '순자본유출: 두 시장의 연결고리', [
            ('Depends on r', 'A higher r makes domestic assets attractive: NCO falls'),
            ('Carries r across', 'The NCO found here is the supply of dollars')]),
        ('Foreign-currency exchange', '외환시장: 실질환율 E', [
            ('Supply of dollars', 'NCO. Vertical: it does not depend on E'),
            ('Demand for dollars', 'NX. A higher E makes exports dear')]),
        ('Policies and events', '세 가지 사례', [
            ('Budget deficit', 'r up, NCO down, ==E up, NX down=='),
            ('Trade policy', 'E up, ==NX unchanged=='),
            ('Capital flight', 'r up, NCO up, ==E down==')]),
      ], w0=180, w1=330, w2=230, lp=8))

    a, b, c = three()
    d.add('Model', 'Three diagrams read from left to right', '세 그래프를 읽는 순서',
      cols(panel('1 Loanable funds', 'r이 정해진다', a), panel('2 Net capital outflow', 'r이 NCO를 정한다', b), panel('3 Currency exchange', '달러 공급 = NCO', c), c='1fr 1fr 1fr'),
      flow([('S = I + NCO', 'Saving supplies funds. Investment and NCO demand them'), ('r is set', 'In the loanable-funds market only'), ('NCO follows', 'Read it off the NCO curve at that r'),
            ('Supply of dollars', 'That NCO, whatever E is'), ('E is set', 'Where NX = NCO')]),
      cols(h3('Supply of dollars', 'NCO') + p('Residents sell dollars to get the foreign currency they need to buy foreign assets.'),
           h3('Demand for dollars', 'NX') + p('Foreigners need dollars to buy the country’s net exports. A higher E makes those goods dearer, so less is demanded.')),
      trap('E does not change saving or investment, so it does not move NCO: the supply of dollars is vertical.'))

    a, b, c = three(s=2)
    d.add('Budget deficit', 'A government budget deficit', '재정적자와 쌍둥이 적자',
      cols(panel('1 Saving falls', '대부자금 공급 감소', a), panel('2 NCO falls', '이자율 상승', b), panel('3 The dollar appreciates', '달러 공급 감소', c), c='1fr 1fr 1fr'),
      flow([('Budget deficit', 'Public saving falls'), ('Supply of funds falls', 'r rises'), ('I and NCO fall', 'Both are crowded out'), ('Supply of dollars falls', 'E appreciates'), ('NX falls', '==A trade deficit==')]),
      cols(h3('Twin deficits', '쌍둥이 적자') + p('The budget deficit and the trade deficit tend to move together: less national saving must show up as less investment or less net capital outflow.'),
           h3('One more effect', '대외 부채') + p('Foreigners acquire more domestic assets, so the country’s debt to the rest of the world grows.')),
      trap('Start in the loanable-funds market, never in the currency market. A deficit is a change in **saving**.'))

    a, b, c = three(fx=2)
    d.add('Trade policy', 'An import quota', '무역정책: 수입 할당',
      cols(panel('1 Nothing shifts', '저축과 투자는 그대로', a), panel('2 NCO unchanged', 'r이 그대로', b), panel('3 Demand for dollars rises', '수입 감소', c), c='1fr 1fr 1fr'),
      flow([('Quota on cars', 'Imports fall at each E'), ('NX rises at each E', 'Demand for dollars up'), ('Supply is fixed', 'NCO = S – I unchanged'), ('E appreciates', 'Until NX is back'), ('NX unchanged', '==The trade deficit stays==')]),
      tbl(['Goal of the policy', 'Outcome', 'Why'], [
        ['Reduce the trade deficit', 'Fails', 'NX must equal NCO, and NCO did not move'],
        ['Save jobs', 'Saved in the protected industry, lost in export industries', 'A stronger currency cuts exports']], w=['22%', '40%', '38%']),
      trap('Tariffs, quotas and “voluntary” export restraints all work this way: trade policy changes **what** is traded, not the trade balance.'))

    a, b, c = three(dd=2, n=2, cur='Pesos')
    d.add('Capital flight', 'Political instability and capital flight', '자본도피',
      cols(panel('1 Demand for funds rises', '수요 증가', a), panel('2 NCO shifts right', '자산을 팔고 떠난다', b), panel('3 The peso depreciates', '페소 공급 증가', c), c='1fr 1fr 1fr'),
      flow([('Confidence is lost', 'Mexico, 1994'), ('NCO rises at each r', 'Assets sold, capital pulled out'), ('Demand for funds up', 'r rises'), ('Supply of pesos rises', 'E depreciates'), ('NX rises', 'Cheaper exports')]),
      p('**Episodes.** Mexico 1994, East Asia 1997 (won, baht, rupiah), Russia 1998, Argentina 2002: in each the currency fell sharply within months.'),
      trap('Here the interest rate rises **and** the currency falls. The higher r means less domestic investment: capital flight hurts growth.'))

    a, b, c = three(dd=2)
    d.add('Summary', 'Four cases side by side', '네 가지 사례 비교',
      tbl(['Event', 'First shift', 'r', 'I', 'NCO', 'E', 'NX'], [
        ['Budget deficit', 'Supply of loanable funds, left', 'Up', 'Down', 'Down', 'Up', '==Down=='],
        ['Investment tax incentive', 'Demand for loanable funds, right', 'Up', '==Up==', 'Down', 'Up', 'Down'],
        ['Import quota or tariff', 'Demand for dollars, right', 'Same', 'Same', 'Same', 'Up', '==Same=='],
        ['Capital flight', 'NCO right, so demand for funds right', 'Up', 'Down', 'Up', '==Down==', 'Up']], w=['24%', '34%', '8%', '8%', '9%', '8%', '9%']),
      cols(panel('Investment incentive', '대부자금 수요 증가', a),
           h3('Deficit or incentive?', '차이는 투자') + defs([
            ('Same', 'r rises, NCO falls, the currency appreciates, NX falls.'),
            ('Different', 'The incentive ==raises== investment and long-run growth. The deficit lowers them.')], 110)
           + gap() + h3('China', '위안화') + p('Foreign assets rose from $160 billion in 2000 to $4 trillion in 2012. Buying U.S. assets holds its currency down: a stronger dollar and a larger U.S. trade deficit.'),
           h3('What to take away', '결론') + defs([
            ('Trade deficit', 'Caused by low national saving, not by other countries’ trade practices.'),
            ('Living standards', 'Held back by low productivity growth, not by imports.'),
            ('Method', 'Find the first curve that shifts, then follow r, NCO, E in that order.')], 150), c='1fr 1.15fr 1fr'),
      )
