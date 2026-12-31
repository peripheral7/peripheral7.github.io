/* 퀴즈 모드 자료: 객관식 문항 ↔ 예시 연결, 챕터별 서술형 문제. 문장은 [한국어, English] 쌍 */
window.QZ_DATA = {
  // 객관식 문항이 붙는 예시(목록에서의 순서, 0부터). 여러 예시에 걸친 문항은 각 예시 아래에 모두 나오고 답은 한 번만 고른다.
  // 예시가 없는 문항은 그 탭의 '개념 문제'로 간다.
  tags: {
    '23-1': ['23c', [2, 3]], '23-2': ['23c', [4]], '23-3': ['23c', [6]], '23-4': ['23c', [1]], '23-7': ['23c', [9]], '23-5': ['23r', [2]], '23-6': ['23r', [3]],
    '24-1': ['24c', [0]], '24-2': ['24c', [1]], '24-3': ['24c', [3]], '24-4': ['24c', [2]], '24-5': ['24a', [1, 0]], '24-6': ['24a', [3]],
    '25-1': ['25', [1]], '25-2': ['25', [2]], '25-3': ['25', [4]], '25-4': ['25', [5]], '25-5': ['25', [3]], '25-6': ['25', [6]],
    '26-1': ['26', [1]], '26-2': ['26', [4]], '26-3': ['26', [0]], '26-4': ['26', []], '26-5': ['26', [1]], '26-6': ['26', []],
    '35-1': ['35', []], '35-3': ['35', [0]], '35-4': ['35', [10, 3]], '35-5': ['35', [2, 4]], '35-6': ['35', [7]], '35-7': ['35', [8]], '35-8': ['35', [3]], '35-9': ['35', [5]],
    '31-1': ['31f', [0, 1]], '31-2': ['31f', [6]], '31-3': ['31f', []], '31-4': ['31f', [5]],
    '31-5': ['31x', [0]], '31-6': ['31x', [5]], '31-7': ['31x', [5]], '31-8': ['31x', [3]], '31-9': ['31x', [4]],
    '32-1': ['32', []], '32-2': ['32', []], '32-3': ['32', []], '32-4': ['32', [1]], '32-5': ['32', [0, 2]], '32-6': ['32', [0]], '32-7': ['32', [4]], '32-8': ['32', [3]], '32-9': ['32', [0, 2]],
    '29-1': ['29', []], '29-2': ['29', [3]], '29-3': ['29', [2]], '29-4': ['29', [6]], '29-5': ['29', [0]], '29-6': ['29', [3, 4]], '29-7': ['29', [2]], '29-8': ['29', [8]],
    '30-1': ['30', [0]], '30-2': ['30', []], '30-3': ['30', []], '30-4': ['30', []], '30-5': ['30', [0, 3]], '30-6': ['30', [0]], '30-7': ['30', []], '30-8': ['30', []], '30-9': ['30', [2]],
    '33-1': ['33', []], '33-2': ['33', []], '33-3': ['33', [3, 5]], '33-4': ['33', [8]], '33-5': ['33', []], '33-6': ['33', [9]], '33-7': ['33', [10, 6]], '33-8': ['33', [1]], '33-9': ['33', [4]], '33-10': ['33', [10]], '33-11': ['33', [15]], '33-12': ['33', [12]],
    '28-1': ['28u', [1]], '28-2': ['28u', []], '28-3': ['28u', []], '28-4': ['28u', [2]], '28-5': ['28w', []], '28-6': ['28w', [0]], '28-7': ['28w', [0]], '28-8': ['28w', [0]], '28-9': ['28u', [4]], '28-10': ['28w', [1]]
  },
  // 곡선 이동 빈칸에서 고를 곡선 후보
  curves: {
    '33': [['AD'], ['SRAS'], ['LRAS', 'SRAS']],
    '35': [['SRPC'], ['LRPC', 'SRPC']],
    '30': [['MS'], ['MD']]
  },
  essay: {
    '23r': {
      t: ['명목 GDP · 실질 GDP · GDP 디플레이터', 'Nominal GDP, real GDP and the GDP deflator'],
      stem: ['어느 나라는 빵과 책만 생산합니다. 2025년(기준연도): 빵 $2 × 100개, 책 $10 × 20권. 2026년: 빵 $3 × 120개, 책 $12 × 25권.',
        'A country produces only bread and books. In 2025 (the base year): bread $2 × 100, books $10 × 20. In 2026: bread $3 × 120, books $12 × 25.'],
      parts: [
        { q: ['두 해의 명목 GDP 를 구하십시오.', 'Find nominal GDP in each year.'], p: 4,
          a: ['2025년: 2 × 100 + 10 × 20 = $400. 2026년: 3 × 120 + 12 × 25 = 360 + 300 = $660.',
            '2025: 2 × 100 + 10 × 20 = $400. 2026: 3 × 120 + 12 × 25 = 360 + 300 = $660.'] },
        { q: ['2026년의 실질 GDP 와 실질 경제성장률을 구하십시오.', 'Find real GDP in 2026 and the growth rate of real GDP.'], p: 6,
          a: ['실질 GDP 는 기준연도 가격으로 계산합니다: 2 × 120 + 10 × 25 = 240 + 250 = $490. 2025년의 실질 GDP 는 $400 이므로 성장률 = (490 − 400) ÷ 400 = 22.5%.',
            'Real GDP uses base-year prices: 2 × 120 + 10 × 25 = 240 + 250 = $490. Real GDP in 2025 is $400, so growth = (490 − 400) ÷ 400 = 22.5%.'] },
        { q: ['2026년의 GDP 디플레이터와 물가상승률을 구하십시오.', 'Find the GDP deflator in 2026 and the inflation rate.'], p: 6,
          a: ['디플레이터 = 660 ÷ 490 × 100 ≈ 134.7. 2025년은 기준연도라 100 이므로 물가상승률 ≈ 34.7%.',
            'Deflator = 660 ÷ 490 × 100 ≈ 134.7. It is 100 in the base year 2025, so inflation ≈ 34.7%.'] },
        { q: ['명목 GDP 는 65% 늘었습니다. 경제적 후생의 변화를 볼 때 명목 GDP 보다 실질 GDP 가 나은 이유를 쓰십시오.', 'Nominal GDP rose 65%. Explain why real GDP is the better gauge of economic well-being.'], p: 4,
          a: ['명목 GDP 는 생산량이 늘어도, 가격만 올라도 커집니다. 65% 가운데 생산량 증가는 22.5% 뿐이고 나머지는 가격 상승입니다. 실질 GDP 는 가격을 기준연도에 묶어 생산량 변화만 보여 주므로, 사람들이 쓸 수 있는 재화 · 서비스가 얼마나 늘었는지를 알려 줍니다.',
            'Nominal GDP rises when output rises and also when only prices rise. Of the 65%, only 22.5% is more output; the rest is higher prices. Real GDP holds prices at base-year levels and so shows only the change in quantities, which is what determines the goods and services people can enjoy.'] }
      ]
    },
    '26': {
      t: ['국민저축 · 재정적자 · 대부자금시장', 'National saving, budget deficits and the market for loanable funds'],
      stem: ['폐쇄경제인 어느 나라에서 Y = 8,000, C = 5,000, T = 1,200, G = 1,500 입니다(단위: 억 달러).',
        'In a closed economy Y = 8,000, C = 5,000, T = 1,200 and G = 1,500 (in $ billion).'],
      parts: [
        { q: ['민간저축, 정부저축, 국민저축, 투자를 구하십시오.', 'Find private saving, public saving, national saving and investment.'], p: 4,
          a: ['민간저축 = Y − T − C = 8,000 − 1,200 − 5,000 = 1,800. 정부저축 = T − G = −300 (재정적자). 국민저축 = 1,800 − 300 = 1,500. 폐쇄경제에서는 S = I 이므로 투자 = 1,500.',
            'Private saving = Y − T − C = 8,000 − 1,200 − 5,000 = 1,800. Public saving = T − G = −300 (a budget deficit). National saving = 1,800 − 300 = 1,500. In a closed economy S = I, so investment = 1,500.'] },
        { q: ['정부가 세금은 그대로 두고 지출을 300 늘립니다. 대부자금시장 그래프로 실질이자율과 투자의 변화를 설명하십시오.', 'The government raises spending by 300 with taxes unchanged. Use the loanable-funds graph to explain what happens to the real interest rate and investment.'], p: 6,
          a: ['정부저축이 −600 으로 줄어 국민저축이 줄고, 대부자금 공급곡선이 왼쪽으로 이동합니다. 실질이자율이 오르고, 수요곡선을 따라 투자가 줄어듭니다(구축효과). 이자율이 오르면 가계가 저축을 조금 늘리므로 투자는 300 보다 적게 줄어듭니다.',
            'Public saving falls to −600, national saving falls, and the supply of loanable funds shifts left. The real interest rate rises and investment falls along the demand curve (crowding out). Because the higher interest rate leads households to save a little more, investment falls by less than 300.'] },
        { q: ['(2) 대신 정부가 투자세액공제를 도입한다면 실질이자율, 저축, 투자는 어떻게 변합니까?', 'Suppose instead that the government introduces an investment tax credit. What happens to the real interest rate, saving and investment?'], p: 6,
          a: ['투자의 세후 수익이 올라 같은 이자율에서 기업이 더 많이 투자하려 하므로 대부자금 수요곡선이 오른쪽으로 이동합니다. 실질이자율이 오르고, 공급곡선을 따라 저축량이 늘어 균형 투자도 늘어납니다.',
            'The after-tax return to investment rises, firms want to invest more at each interest rate, and the demand for loanable funds shifts right. The real interest rate rises, the quantity of saving rises along the supply curve, and equilibrium investment rises.'] },
        { q: ['(2)와 (3)은 모두 실질이자율을 올립니다. 장기 성장에 미치는 영향이 다른 이유를 쓰십시오.', 'Both (2) and (3) raise the real interest rate. Explain why their effects on long-run growth differ.'], p: 4,
          a: ['(2)에서는 이자율이 올라 투자가 줄고, (3)에서는 투자가 늘어나는 가운데 이자율이 오릅니다. 투자는 자본 스톡을 늘려 생산성을 높이므로 (2)는 성장을 늦추고 (3)은 성장을 높입니다. 이자율의 방향만으로는 투자의 방향을 알 수 없고, 어느 곡선이 움직였는지를 보아야 합니다.',
            'In (2) the higher interest rate goes with lower investment; in (3) it goes with higher investment. Investment adds to the capital stock and raises productivity, so (2) slows growth and (3) raises it. The direction of the interest rate alone does not tell the direction of investment; what matters is which curve shifted.'] }
      ]
    },
    '29': {
      t: ['지급준비금 · 통화승수 · 공개시장조작', 'Reserves, the money multiplier and open-market operations'],
      stem: ['어느 나라의 은행들은 예금의 10% 를 지급준비금으로 두고 나머지는 모두 대출합니다. 은행 전체의 지급준비금은 200억 달러이고 사람들은 현금을 들고 있지 않고 모두 예금합니다.',
        'Banks in a country hold 10% of deposits as reserves and lend out the rest. Total bank reserves are $20 billion, and people hold no currency: all money is held as deposits.'],
      parts: [
        { q: ['통화승수와 통화량을 구하십시오.', 'Find the money multiplier and the money supply.'], p: 4,
          a: ['통화승수 = 1 ÷ 지급준비율 = 1 ÷ 0.1 = 10. 통화량 = 지급준비금 × 통화승수 = 200억 × 10 = 2,000억 달러.',
            'Multiplier = 1 ÷ reserve ratio = 1 ÷ 0.1 = 10. Money supply = reserves × multiplier = $20 billion × 10 = $200 billion.'] },
        { q: ['중앙은행이 공개시장에서 국채 10억 달러어치를 삽니다. 지급준비금과 통화량은 얼마가 됩니까? 통화량이 그만큼 변하는 과정을 설명하십시오.',
          'The central bank buys $1 billion of government bonds in the open market. What are reserves and the money supply now? Explain the process behind the change.'], p: 6,
          a: ['지급준비금은 210억 달러, 통화량은 210억 × 10 = 2,100억 달러(100억 달러 증가). 채권을 판 사람이 받은 돈을 예금하면 은행은 그 10% 만 남기고 나머지를 대출합니다. 대출받은 돈이 다시 예금되고 또 대출되는 과정이 되풀이되어, 늘어난 지급준비금 10억 달러의 10배만큼 예금이 늘어납니다.',
            'Reserves are $21 billion and the money supply is $21 billion × 10 = $210 billion (up $10 billion). The bond seller deposits the payment; the bank keeps 10% and lends the rest; the loan is deposited again and lent again. Repeating this, deposits rise by 10 times the $1 billion of new reserves.'] },
        { q: ['그 뒤 금융 불안으로 은행들이 대출을 줄여 예금의 12.5% 를 지급준비금으로 쌓아 둡니다. 통화량은 얼마가 됩니까? 중앙은행이 통화량을 (2)의 수준으로 되돌리려면 채권을 얼마나 더 사야 합니까?',
          'Later, financial worries lead banks to cut lending and hold 12.5% of deposits as reserves. What is the money supply? How many more bonds must the central bank buy to bring the money supply back to its level in part (2)?'], p: 6,
          a: ['통화승수 = 1 ÷ 0.125 = 8. 통화량 = 210억 × 8 = 1,680억 달러(420억 달러 감소). 2,100억 달러가 되려면 지급준비금이 2,100억 ÷ 8 = 262.5억 달러여야 하므로 채권을 52.5억 달러어치 더 사야 합니다.',
            'Multiplier = 1 ÷ 0.125 = 8. Money supply = $21 billion × 8 = $168 billion (down $42 billion). To reach $210 billion, reserves must be $210 billion ÷ 8 = $26.25 billion, so the central bank must buy another $5.25 billion of bonds.'] },
        { q: ['(3)을 바탕으로, 중앙은행이 통화량을 정확하게 통제하기 어려운 이유 두 가지를 쓰십시오.',
          'Using part (3), give two reasons why the central bank cannot control the money supply precisely.'], p: 4,
          a: ['첫째, 은행이 지급준비금을 얼마나 쌓고 얼마나 대출할지는 은행이 정합니다(초과지급준비금). 둘째, 가계가 돈을 예금으로 둘지 현금으로 들고 있을지는 가계가 정합니다. 두 결정이 바뀌면 통화승수가 바뀌어, 지급준비금이 같아도 통화량이 달라집니다.',
            'First, banks decide how much to hold in reserves and how much to lend (excess reserves). Second, households decide how much money to keep as deposits rather than currency. When either choice changes, the multiplier changes, so the same reserves support a different money supply.'] }
      ],
      rel: [5, 2, 0]
    },
    '30': {
      t: ['수량방정식 · 화폐시장 · 피셔 효과', 'The quantity equation, the money market and the Fisher effect'],
      stem: ['어느 경제의 통화량은 M = 500, 화폐유통속도는 V = 4 로 일정하고 실질 GDP 는 Y = 1,000 입니다.',
        'An economy has money supply M = 500, a constant velocity V = 4, and real GDP Y = 1,000.'],
      parts: [
        { q: ['수량방정식으로 물가수준 P 와 명목 GDP 를 구하십시오.', 'Use the quantity equation to find the price level P and nominal GDP.'], p: 4,
          a: ['M × V = P × Y 에서 500 × 4 = P × 1,000 이므로 P = 2. 명목 GDP = P × Y = 2,000.',
            'M × V = P × Y gives 500 × 4 = P × 1,000, so P = 2. Nominal GDP = P × Y = 2,000.'] },
        { q: ['중앙은행이 통화량을 10% 늘렸고 Y 는 그대로입니다. 새 물가수준과 화폐의 가치(1/P)를 구하고 화폐 공급 · 화폐 수요 그래프로 조정 과정을 설명하십시오.',
          'The central bank raises the money supply by 10% and Y does not change. Find the new price level and the value of money (1/P), and explain the adjustment with the money supply and money demand graph.'], p: 7,
          a: ['M = 550 이므로 P = 550 × 4 ÷ 1,000 = 2.2(10% 상승), 화폐의 가치는 1/2 = 0.5 에서 1/2.2 ≈ 0.45 로 떨어집니다. 그래프에서는 수직인 화폐 공급 MS 가 오른쪽으로 이동합니다. 원래 물가에서는 사람들이 원하는 것보다 돈이 많아(초과 공급) 재화와 서비스 지출이 늘고 생산은 그대로이므로 물가가 오릅니다. 물가가 오르면 거래에 필요한 돈이 늘어 화폐 수요량이 늘고 새 MS 와 MD 가 만나는 더 낮은 1/P 에서 균형이 됩니다.',
            'M = 550, so P = 550 × 4 ÷ 1,000 = 2.2 (up 10%), and the value of money falls from 1/2 = 0.5 to 1/2.2 ≈ 0.45. On the graph the vertical money supply curve MS shifts right. At the old price level people hold more money than they want (excess supply), so they spend more on goods and services; output is unchanged, so prices rise. Higher prices raise the quantity of money demanded until the new MS meets MD at a lower 1/P.'] },
        { q: ['그 뒤로 통화량이 매년 7% 씩 늘고 실질 GDP 가 매년 3% 씩 성장합니다(V 는 일정). 인플레이션율은? 실질이자율이 2% 라면 명목이자율은?',
          'From then on money grows 7% a year and real GDP grows 3% a year (V constant). What is the inflation rate? If the real interest rate is 2%, what is the nominal interest rate?'], p: 5,
          a: ['변화율로 쓰면 (M 증가율) + (V 증가율) = (인플레이션율) + (Y 증가율) 이므로 인플레이션율 ≈ 7% − 3% = 4%. 피셔 효과에 따라 명목이자율 = 실질이자율 + 인플레이션율 = 2% + 4% = 6%.',
            'In growth rates, (money growth) + (velocity growth) = (inflation) + (output growth), so inflation ≈ 7% − 3% = 4%. By the Fisher effect, nominal rate = real rate + inflation = 2% + 4% = 6%.'] },
        { q: ['화폐의 중립성이 무엇인지 쓰고, (2)의 통화 증가가 장기에 바꾸지 못하는 변수를 두 가지 드십시오.',
          'State what monetary neutrality means, and name two variables that the money increase in part (2) does not change in the long run.'], p: 4,
          a: ['화폐의 중립성: 통화량의 변화는 장기에 명목 변수(물가, 명목임금, 명목 GDP)만 바꾸고 실질 변수는 바꾸지 못합니다. 바뀌지 않는 변수의 예: 실질 GDP, 실질이자율, 실질임금, 실업률.',
            'Monetary neutrality: in the long run a change in the money supply changes only nominal variables (prices, nominal wages, nominal GDP), not real variables. Unchanged examples: real GDP, the real interest rate, the real wage, unemployment.'] }
      ],
      rel: [0, 3]
    },
    '33': {
      t: ['수요 충격과 장기 조정, 정책 대응', 'A demand shock, long-run adjustment and the policy response'],
      stem: ['경제가 장기 균형(Y = Y*)에 있습니다. 해외 경기가 침체해 이 나라의 수출이 크게 줄었습니다.',
        'An economy is in long-run equilibrium (Y = Y*). A recession abroad sharply reduces the country\'s exports.'],
      parts: [
        { q: ['AD–AS 그래프에서 어느 곡선이 어느 쪽으로 이동합니까? 단기에 산출 Y, 물가 P, 실업률은 어떻게 됩니까? (처음 균형을 A, 단기 균형을 B 로 표시)',
          'On the AD–AS graph, which curve shifts and in which direction? What happens to output Y, the price level P and unemployment in the short run? (Label the initial equilibrium A and the short-run equilibrium B.)'], p: 5,
          a: ['순수출이 줄어 AD 가 왼쪽으로 이동합니다. 단기 균형 B 에서 Y 는 Y* 아래로 줄고 P 는 내려가며, 생산이 줄어 실업률은 자연실업률보다 높아집니다.',
            'Net exports fall, so AD shifts left. At the short-run equilibrium B, Y falls below Y*, P falls, and because output is lower unemployment rises above its natural rate.'] },
        { q: ['정부와 중앙은행이 아무것도 하지 않으면 장기에 경제는 어떻게 조정됩니까? 무엇이 변해 어느 곡선이 이동하는지, 새 장기 균형 C 의 Y 와 P 를 A, B 와 비교해 쓰십시오.',
          'If the government and the central bank do nothing, how does the economy adjust in the long run? Say what changes and which curve shifts, and compare Y and P at the new long-run equilibrium C with A and B.'], p: 6,
          a: ['실제 물가가 기대보다 낮았으므로 시간이 지나면 기대물가와 명목임금이 내려갑니다. 생산비가 낮아져 SRAS 가 오른쪽으로 이동하고 경제는 LRAS 위의 C 로 갑니다. C 에서 Y 는 Y* 로 돌아오고, P 는 B 보다도 더 낮습니다(A > B > C).',
            'The price level turned out lower than expected, so over time expected prices and nominal wages fall. Lower costs shift SRAS right and the economy moves to C on LRAS. At C, Y is back at Y* and P is even lower than at B (A > B > C).'] },
        { q: ['대신 B 에서 정부 구매를 늘리거나 통화량을 늘려 대응하면 Y 와 P 는 어떻게 됩니까? (2)와 비교해 이 대응의 장점 하나와 위험 하나를 쓰십시오.',
          'Suppose instead that at B the government raises its purchases or the central bank raises the money supply. What happens to Y and P? Compared with part (2), give one advantage and one risk of this response.'], p: 5,
          a: ['AD 가 다시 오른쪽으로 이동해 경제가 A 로 돌아옵니다: Y = Y*, P 는 처음 수준. 장점은 임금과 물가가 내려가기를 기다리지 않아 침체 기간이 짧아진다는 것입니다. 위험은 정책에 시차가 있다는 것으로, 효과가 늦게 나타나거나 지나치면 경제가 이미 회복된 뒤 AD 를 더 밀어 물가만 올릴 수 있습니다.',
            'AD shifts back to the right and the economy returns to A: Y = Y* and P at its original level. The advantage is a shorter recession, because the economy does not wait for wages and prices to fall. The risk is policy lags: if the effect comes late or is too large, it pushes AD after the economy has already recovered and only raises prices.'] },
        { q: ['수출이 줄어든 바로 그때 유가까지 급등했다고 합시다. 단기에 Y 와 P 가운데 방향이 확실한 것과 확실하지 않은 것을 가리고 이유를 쓰십시오.',
          'Suppose oil prices also jump at the same time as exports fall. In the short run, which of Y and P moves in a definite direction and which is ambiguous? Explain.'], p: 4,
          a: ['유가 급등은 SRAS 를 왼쪽으로 옮깁니다. AD 의 왼쪽 이동과 SRAS 의 왼쪽 이동은 둘 다 Y 를 줄이므로 Y 는 확실히 감소합니다. P 는 AD 이동이 낮추고 SRAS 이동이 높이므로, 두 이동의 크기에 따라 오를 수도 내릴 수도 있습니다.',
            'Higher oil prices shift SRAS left. Both the leftward AD shift and the leftward SRAS shift reduce Y, so Y definitely falls. P is pushed down by the AD shift and up by the SRAS shift, so it can rise or fall depending on which shift is larger.'] }
      ],
      rel: [7, 6, 10]
    },
    '28w': {
      t: ['실업률 통계와 균형보다 높은 임금', 'Unemployment statistics and wages above equilibrium'],
      stem: ['어느 나라의 성인 인구는 5,000만 명이고 그 가운데 취업자는 2,850만 명, 실업자는 150만 명입니다.',
        'A country has an adult population of 50 million, of whom 28.5 million are employed and 1.5 million are unemployed.'],
      parts: [
        { q: ['경제활동인구, 실업률, 경제활동참가율을 구하십시오.', 'Find the labor force, the unemployment rate and the labor-force participation rate.'], p: 4,
          a: ['경제활동인구 = 취업자 + 실업자 = 3,000만 명. 실업률 = 150 ÷ 3,000 = 5%. 경제활동참가율 = 3,000 ÷ 5,000 = 60%.',
            'Labor force = employed + unemployed = 30 million. Unemployment rate = 1.5 ÷ 30 = 5%. Participation rate = 30 ÷ 50 = 60%.'] },
        { q: ['실업자 가운데 30만 명이 일자리 찾기를 그만두었습니다. 실업률과 경제활동참가율을 다시 구하고 이 결과가 실업률 통계의 어떤 한계를 보여 주는지 쓰십시오.',
          'Of the unemployed, 300,000 stop looking for work. Recompute the unemployment rate and the participation rate, and say what the result shows about the unemployment statistic.'], p: 6,
          a: ['실업자 120만 명, 경제활동인구 2,970만 명. 실업률 = 120 ÷ 2,970 ≈ 4.0%, 경제활동참가율 = 2,970 ÷ 5,000 = 59.4%. 일자리를 얻은 사람이 한 명도 없는데 실업률이 내려갔습니다. 구직단념자는 실업자로 세지 않으므로, 실업률은 노동시장의 어려움을 실제보다 작게 보여 줄 수 있습니다.',
            'Unemployed 1.2 million, labor force 29.7 million. Unemployment rate = 1.2 ÷ 29.7 ≈ 4.0%, participation rate = 29.7 ÷ 50 = 59.4%. The unemployment rate fell although nobody found a job. Discouraged workers are not counted as unemployed, so the rate can understate how weak the labor market is.'] },
        { q: ['정부가 최저임금을 균형임금보다 높게 올렸습니다. 노동시장 그래프로 실업이 생기는 과정을 설명하고 누가 이득을 보고 누가 손해를 보는지 쓰십시오.',
          'The government raises the minimum wage above the equilibrium wage. Use the labor-market graph to explain how unemployment arises, and say who gains and who loses.'], p: 6,
          a: ['임금이 균형보다 높으면 노동 공급량은 늘고 노동 수요량은 줄어, 그 차이만큼 노동의 초과 공급(실업)이 생깁니다. 임금이 내려가 이 차이를 없애지 못하므로 실업이 이어집니다. 일자리를 지킨 노동자는 임금이 올라 이득을 보고, 일자리를 잃었거나 새로 구하지 못하는 노동자는 손해를 봅니다.',
            'With the wage above equilibrium, the quantity of labor supplied rises and the quantity demanded falls; the gap is a surplus of labor, that is, unemployment. Because the wage cannot fall to close the gap, the unemployment persists. Workers who keep their jobs gain from the higher wage; those who lose jobs or cannot find one lose.'] },
        { q: ['최저임금 말고 임금이 균형보다 높게 유지되는 이유 두 가지를 쓰고, 이렇게 생기는 실업이 마찰적 실업과 어떻게 다른지 설명하십시오.',
          'Besides the minimum wage, give two reasons why wages can stay above equilibrium, and explain how the resulting unemployment differs from frictional unemployment.'], p: 4,
          a: ['노동조합의 단체교섭, 그리고 효율임금(기업이 생산성 · 이직률 · 노동자의 질과 노력을 위해 스스로 높은 임금을 줍니다). 이렇게 생기는 구조적 실업은 일자리 수가 구직자 수보다 적어서 생깁니다. 마찰적 실업은 일자리가 있어도 자기에게 맞는 일자리를 찾는 데 시간이 걸려서 생기며, 임금이 균형 수준이어도 존재합니다.',
            'Collective bargaining by unions, and efficiency wages (firms choose to pay more to raise productivity, cut turnover, and improve worker quality and effort). The structural unemployment that results exists because there are fewer jobs than job seekers. Frictional unemployment exists because it takes time to find a suitable job even when jobs are available, and it is present even at the equilibrium wage.'] }
      ],
      rel: [0, 1]
    },
    '35': {
      t: ['단기 상충관계에서 장기 균형, 디스인플레이션까지', 'From the short-run trade-off to the long run and disinflation'],
      stem: ['자연실업률이 5% 인 경제가 인플레이션율 2%, 기대인플레이션율 2% 인 장기 균형(점 A)에 있습니다.',
        'An economy with a natural rate of unemployment of 5% is in long-run equilibrium (point A) with inflation of 2% and expected inflation of 2%.'],
      parts: [
        { q: ['중앙은행이 통화 증가율을 높였습니다. 단기에 경제는 필립스곡선 그래프에서 어떻게 움직입니까(점 B)? AD–AS 그래프의 변화와 연결해 설명하십시오.',
          'The central bank raises money growth. How does the economy move on the Phillips curve graph in the short run (point B)? Link your answer to the AD–AS graph.'], p: 5,
          a: ['총수요가 늘어 AD 가 오른쪽으로 이동하고 산출이 늘고 물가가 오릅니다. 기대인플레이션은 아직 2% 이므로 단기 필립스곡선은 그대로이고 경제는 그 곡선을 따라 왼쪽 위로 움직입니다. B 에서 실업률은 5% 보다 낮고 인플레이션율은 2% 보다 높습니다.',
            'Aggregate demand rises: AD shifts right, output rises and prices rise. Expected inflation is still 2%, so the short-run Phillips curve does not move and the economy moves up and to the left along it. At B unemployment is below 5% and inflation is above 2%.'] },
        { q: ['중앙은행이 높아진 통화 증가율을 유지해 인플레이션율이 6% 가 된다고 합시다. 장기 균형(점 C)의 실업률과 인플레이션율은? 어느 곡선이 왜 이동하는지, 장기 필립스곡선이 수직인 이유와 함께 쓰십시오.',
          'Suppose the central bank keeps the higher money growth, so inflation becomes 6%. What are unemployment and inflation at the long-run equilibrium (point C)? Say which curve shifts and why, and why the long-run Phillips curve is vertical.'], p: 6,
          a: ['사람들이 높아진 인플레이션에 맞춰 기대인플레이션을 6% 로 올리면 임금과 가격이 그에 맞게 정해져 단기 필립스곡선이 오른쪽(위)으로 이동합니다. C 에서 실업률은 5%, 인플레이션율은 6% 입니다. 장기에는 기대가 실제 인플레이션과 같아지므로 통화 증가율은 실업률을 바꾸지 못하고(화폐의 중립성), 실업률은 노동시장의 특성으로 정해지는 자연실업률로 돌아옵니다. 그래서 장기 필립스곡선은 자연실업률에서 수직입니다.',
            'As people raise expected inflation to 6%, wages and prices are set accordingly and the short-run Phillips curve shifts right (up). At C unemployment is 5% and inflation is 6%. In the long run expectations match actual inflation, so money growth cannot change unemployment (monetary neutrality); unemployment returns to the natural rate set by the labor market. That is why the long-run Phillips curve is vertical at the natural rate.'] },
        { q: ['이제 중앙은행이 인플레이션율을 6% 에서 2% 로 낮추려 합니다. 희생률이 5 라면 잃는 산출은 얼마입니까? 사람들이 중앙은행의 발표를 곧바로 믿는다면 결과가 어떻게 달라집니까?',
          'Now the central bank wants to reduce inflation from 6% to 2%. If the sacrifice ratio is 5, how much output is lost? How does the result change if people immediately believe the central bank\'s announcement?'], p: 5,
          a: ['인플레이션을 4%p 낮추므로 잃는 산출은 4 × 5 = 연간 산출의 20% 입니다(예: 5년 동안 매년 4%). 그 동안 실업률은 5% 보다 높습니다. 발표를 곧바로 믿으면 기대인플레이션이 바로 내려가 단기 필립스곡선이 곧바로 왼쪽으로 이동하므로, 실업이 거의 늘지 않고 인플레이션이 내려갑니다. 합리적 기대의 극단적인 경우 희생률은 0 에 가깝습니다.',
            'Inflation falls by 4 percentage points, so the output lost is 4 × 5 = 20% of a year\'s output (for example 4% a year for five years), and unemployment is above 5% meanwhile. If the announcement is believed at once, expected inflation falls at once and the short-run Phillips curve shifts left right away, so inflation falls with little extra unemployment. In the extreme rational-expectations case the sacrifice ratio is close to 0.'] },
        { q: ['A 에 있을 때 유가가 급등했다면 단기 필립스곡선은 어떻게 됩니까? 이때 중앙은행이 마주하는 선택을 설명하십시오.',
          'If oil prices jump while the economy is at A, what happens to the short-run Phillips curve? Explain the choice the central bank then faces.'], p: 4,
          a: ['생산비가 올라 SRAS 가 왼쪽으로 이동하고 단기 필립스곡선은 오른쪽(위)으로 이동합니다. 실업률과 인플레이션율이 함께 오릅니다(스태그플레이션). 중앙은행이 통화를 늘려 수용하면 실업률은 낮출 수 있지만 인플레이션이 더 높아지고 통화를 줄여 인플레이션을 누르면 실업률이 더 오릅니다.',
            'Costs rise, SRAS shifts left, and the short-run Phillips curve shifts right (up). Unemployment and inflation both rise (stagflation). If the central bank accommodates by expanding money, it can lower unemployment but inflation rises further; if it tightens to hold inflation down, unemployment rises further.'] }
      ],
      rel: [0, 3, 5, 7]
    },
    '31f': {
      t: ['국민계정 항등식 · 실질환율 · 구매력평가', 'The national accounts identities, the real exchange rate and purchasing-power parity'],
      stem: ['어느 개방경제의 한 해 자료는 다음과 같습니다: GDP 1,000, 소비 620, 정부구매 180, 국내투자 150.',
        'An open economy has the following data for one year: GDP 1,000, consumption 620, government purchases 180, domestic investment 150.'],
      parts: [
        { q: ['순수출 NX, 국민저축 S, 순자본유출 NCO 를 구하고 S = I + NCO 가 성립하는지 확인하십시오.',
          'Find net exports NX, national saving S and net capital outflow NCO, and check that S = I + NCO holds.'], p: 5,
          a: ['NX = Y − C − I − G = 1,000 − 620 − 150 − 180 = 50. S = Y − C − G = 200. NCO = NX = 50. 확인: I + NCO = 150 + 50 = 200 = S.',
            'NX = Y − C − I − G = 1,000 − 620 − 150 − 180 = 50. S = Y − C − G = 200. NCO = NX = 50. Check: I + NCO = 150 + 50 = 200 = S.'] },
        { q: ['순수출이 양(+)이면 순자본유출도 같은 크기로 양(+)이어야 하는 이유를 거래 하나를 예로 들어 설명하십시오.',
          'Using one transaction as an example, explain why positive net exports must be matched by an equal positive net capital outflow.'], p: 4,
          a: ['이 나라 기업이 외국에 재화를 팔면 대금으로 외국 통화를 받습니다. 그 외국 통화를 그대로 들고 있든 외국의 주식 · 채권을 사든, 이 나라 거주자가 보유한 외국 자산이 판 금액만큼 늘어납니다. 재화가 나간 만큼 자산이 들어오는 것이므로 NX 와 NCO 는 항상 같습니다.',
            'When a domestic firm sells goods abroad it is paid in foreign currency. Whether it holds that currency or uses it to buy foreign stocks or bonds, residents now own more foreign assets by the value of the sale. Goods flow out and an equal value of assets is acquired, so NX always equals NCO.'] },
        { q: ['명목환율은 e = 0.8(자국 통화 1단위당 외국 통화), 자국 물가는 P = 125, 외국 물가는 P* = 100 입니다. 실질환율을 구하십시오. 자국 물가만 10% 오르고 e 가 그대로면 실질환율과 순수출은 어떻게 됩니까?',
          'The nominal exchange rate is e = 0.8 (foreign currency per unit of domestic currency), the domestic price level is P = 125 and the foreign price level is P* = 100. Find the real exchange rate. If only domestic prices rise by 10% and e does not change, what happens to the real exchange rate and net exports?'], p: 5,
          a: ['실질환율 = e × P ÷ P* = 0.8 × 125 ÷ 100 = 1. 물가가 137.5 가 되면 실질환율 = 0.8 × 137.5 ÷ 100 = 1.1 로 오릅니다(실질 절상). 자국 재화가 외국 재화보다 상대적으로 비싸져 수출이 줄고 수입이 늘어 순수출이 감소합니다.',
            'Real exchange rate = e × P ÷ P* = 0.8 × 125 ÷ 100 = 1. With P = 137.5 it rises to 0.8 × 137.5 ÷ 100 = 1.1 (a real appreciation). Domestic goods become relatively more expensive, so exports fall, imports rise and net exports fall.'] },
        { q: ['구매력평가(PPP)가 성립한다면 (3)의 물가 상승 뒤 명목환율은 얼마가 되어야 합니까? 이 결과로 통화량을 빠르게 늘리는 나라의 통화 가치가 어떻게 되는지 설명하고 PPP 가 현실에서 정확히 맞지 않는 이유를 두 가지 쓰십시오.',
          'If purchasing-power parity (PPP) holds, what must the nominal exchange rate be after the price increase in part (3)? Use this to explain what happens to the currency of a country that expands its money supply quickly, and give two reasons why PPP does not hold exactly in practice.'], p: 6,
          a: ['PPP 에서는 실질환율이 1 이므로 e = P* ÷ P = 100 ÷ 137.5 ≈ 0.73 으로, 0.8 에서 약 9% 내려가야 합니다(절하). 통화량을 빠르게 늘리는 나라는 물가가 빠르게 오르고 그만큼 통화 한 단위로 살 수 있는 외국 통화가 줄어 통화 가치가 떨어집니다. PPP 가 정확히 맞지 않는 이유: 많은 재화와 서비스는 나라 사이에 거래하기 어렵고(미용, 주거 등), 거래되는 재화도 나라마다 품질과 선호가 달라 완전히 같은 물건이 아닙니다.',
            'Under PPP the real exchange rate is 1, so e = P* ÷ P = 100 ÷ 137.5 ≈ 0.73, about 9% below 0.8 (a depreciation). A country that expands money quickly has fast-rising prices, so each unit of its currency buys less foreign currency and the currency loses value. Why PPP is not exact: many goods and services are hard to trade across borders (haircuts, housing), and traded goods are not perfect substitutes because quality and tastes differ across countries.'] }
      ],
      rel: [0, 5, 6]
    },
    '32': {
      t: ['재정적자 · 무역정책 · 자본 도피를 세 시장으로', 'Budget deficits, trade policy and capital flight in the three markets'],
      stem: ['개방경제가 장기 균형에 있습니다. 정부가 큰 폭의 감세를 해서 재정적자가 늘어났습니다.',
        'An open economy is in long-run equilibrium. The government cuts taxes sharply and the budget deficit rises.'],
      parts: [
        { q: ['대부자금시장에서 어느 곡선이 어느 쪽으로 이동합니까? 실질이자율과 국내투자는 어떻게 됩니까?',
          'In the market for loanable funds, which curve shifts and in which direction? What happens to the real interest rate and domestic investment?'], p: 4,
          a: ['재정적자는 국민저축을 줄이므로 대부자금 공급이 왼쪽으로 이동합니다. 실질이자율이 오르고 국내투자가 줄어듭니다.',
            'A budget deficit reduces national saving, so the supply of loanable funds shifts left. The real interest rate rises and domestic investment falls.'] },
        { q: ['이 변화가 순자본유출과 외환시장으로 어떻게 이어지는지 설명하십시오. 실질환율과 순수출은 어떻게 됩니까?',
          'Explain how this change carries over to net capital outflow and the market for foreign-currency exchange. What happens to the real exchange rate and net exports?'], p: 6,
          a: ['실질이자율이 오르면 국내 자산의 수익이 높아져 순자본유출이 줄어듭니다(NCO 곡선 위의 이동). 해외 자산을 사려고 외환시장에 내놓는 자국 통화가 줄어 자국 통화의 공급이 왼쪽으로 이동합니다. 실질환율이 오르고(절상), 자국 재화가 비싸져 순수출이 줄어듭니다. 재정적자와 무역적자가 함께 커집니다.',
            'A higher real interest rate makes domestic assets more attractive, so net capital outflow falls (a movement along the NCO curve). Less domestic currency is supplied to buy foreign assets, so the supply of the currency in the foreign-exchange market shifts left. The real exchange rate rises (appreciation), domestic goods become more expensive and net exports fall. The budget deficit and the trade deficit grow together.'] },
        { q: ['폐쇄경제였다면 재정적자는 국내투자만 줄였을 것입니다. 개방경제에서는 결과가 어떻게 다른지 S = I + NCO 로 설명하십시오.',
          'In a closed economy a budget deficit would reduce only domestic investment. Use S = I + NCO to explain how the result differs in an open economy.'], p: 4,
          a: ['S 가 줄면 I + NCO 가 같은 크기로 줄어야 합니다. 폐쇄경제에서는 NCO = 0 이라 줄어든 저축만큼 투자가 모두 줄지만 개방경제에서는 투자와 순자본유출이 나누어 줍니다. 그래서 투자는 폐쇄경제 때보다 덜 줄고 이자율도 덜 오르지만 그 대신 순수출이 줄어듭니다.',
            'When S falls, I + NCO must fall by the same amount. In a closed economy NCO = 0, so investment falls by the full drop in saving. In an open economy the fall is shared between investment and net capital outflow, so investment falls by less and the interest rate rises by less, but net exports fall instead.'] },
        { q: ['정부가 늘어난 무역적자를 줄이려고 수입품에 관세를 매겼습니다. 세 시장에서 무엇이 변하고 무엇이 변하지 않습니까? 순수출은 어떻게 됩니까?',
          'To reduce the larger trade deficit the government puts a tariff on imports. What changes and what does not change in the three markets? What happens to net exports?'], p: 5,
          a: ['관세는 대부자금시장에 영향을 주지 않으므로 실질이자율과 순자본유출은 그대로입니다. 주어진 환율에서 수입이 줄어 순수출이 늘므로 외환시장에서 자국 통화의 수요가 오른쪽으로 이동하고 실질환율이 오릅니다. 통화가 절상되어 수출이 줄고 순수출은 순자본유출과 같아야 하므로 결국 그대로입니다. 관세는 무역의 크기와 구성만 바꿉니다.',
            'A tariff does not affect the market for loanable funds, so the real interest rate and net capital outflow do not change. At a given exchange rate imports fall and net exports rise, so the demand for the currency in the foreign-exchange market shifts right and the real exchange rate rises. The appreciation reduces exports, and because net exports must equal net capital outflow, net exports end up unchanged. The tariff changes only the volume and composition of trade.'] },
        { q: ['재정적자가 계속 커지자 투자자들이 이 나라 자산을 팔고 떠납니다(자본 도피). 실질이자율, 실질환율, 순수출은 어떻게 됩니까?',
          'As the deficit keeps growing, investors sell the country\'s assets and leave (capital flight). What happens to the real interest rate, the real exchange rate and net exports?'], p: 5,
          a: ['각 이자율에서 순자본유출이 늘어 NCO 곡선이 오른쪽으로 이동하고 대부자금 수요(I + NCO)도 오른쪽으로 이동해 실질이자율이 오릅니다. 외환시장에서는 자국 통화의 공급이 오른쪽으로 이동해 실질환율이 내려가고(절하), 순수출이 늘어납니다.',
            'Net capital outflow rises at every interest rate, so the NCO curve shifts right; the demand for loanable funds (I + NCO) also shifts right and the real interest rate rises. In the foreign-exchange market the supply of the currency shifts right, the real exchange rate falls (depreciation) and net exports rise.'] }
      ],
      rel: [0, 4, 3]
    }
  }
};
