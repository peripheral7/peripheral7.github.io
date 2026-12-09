# Exam 1(Ch23–26) 퀴즈 자료를 graphs 퀴즈에 넣는다: quiz-bank.json(객관식) · quiz-data.js(예시 연결 · 서술형) · quiz.js(SPOT).
# 문항은 새로 만든 것이다(문제집 원문 아님). 다시 돌리면 quiz-bank.json 의 23–26 묶음만 갈아 끼운다.
import io, json
G = 'public/econ2/graphs/'
def mc(id, q, opts, ans, sol, trap): return {'id': id, 'q': q, 'opts': opts, 'ans': ans, 'sol': sol, 'trap': trap}
same = lambda s: [s, s]
BANK = {
 23: [
  mc('23-1', ['자동차 회사가 올해 3,000만 원짜리 차 한 대를 만들었지만 연말까지 팔리지 않았습니다. 올해 GDP 에는 어떻게 잡힙니까?', 'A carmaker builds a ₩30 million car this year, but it is still unsold at year-end. How does it enter this year’s GDP?'],
     [['소비 C 가 3,000만 원 늘어난다', 'Consumption C rises by ₩30 million'], ['투자 I 가 3,000만 원 늘어난다', 'Investment I rises by ₩30 million'], ['팔리는 해의 GDP 에 잡히므로 올해는 변화가 없다', 'Nothing this year; it counts in the year it is sold'], ['정부구매 G 가 3,000만 원 늘어난다', 'Government purchases G rise by ₩30 million']], 1,
     [['GDP 는 생산한 해에 계산합니다.', 'GDP counts a good in the year it is produced.'], ['팔리지 않은 생산물은 재고 증가 = 재고투자입니다.', 'Unsold output is added to inventory, which is inventory investment.'], ['I ↑ 3,000만 원 → 올해 GDP ↑ 3,000만 원', 'I ↑ ₩30 million → this year’s GDP ↑ ₩30 million']],
     ['이듬해에 팔리면 C 가 늘고 재고투자가 같은 크기만큼 줄어 그해 GDP 는 변하지 않습니다.', 'When it sells next year, C rises and inventory investment falls by the same amount, so that year’s GDP does not change.']),
  mc('23-2', ['한국 가계가 프랑스산 와인을 50만 원어치 샀습니다. 한국의 GDP 항목은 어떻게 변합니까?', 'A Korean household buys ₩500,000 of French wine. How do the components of Korean GDP change?'],
     [['C +50만 · NX 그대로 · GDP +50만', 'C +500,000 · NX unchanged · GDP +500,000'], ['C 그대로 · NX −50만 · GDP −50만', 'C unchanged · NX −500,000 · GDP −500,000'], ['C +50만 · NX −50만 · GDP 그대로', 'C +500,000 · NX −500,000 · GDP unchanged'], ['모든 항목이 그대로', 'No component changes']], 2,
     [['소비 C 에는 수입품에 쓴 돈도 들어갑니다 → C +50만', 'Consumption includes spending on imports → C +500,000'], ['수입 +50만 → NX = 수출 − 수입 −50만', 'Imports +500,000 → NX = exports − imports −500,000'], ['두 변화가 상쇄되어 GDP 는 그대로입니다.', 'The two changes cancel, so GDP is unchanged.']],
     ['수입을 빼는 것은 수입이 GDP 를 줄여서가 아니라, C 에 이미 들어간 외국 생산분을 덜어 내기 위해서입니다.', 'Imports are subtracted not because they lower GDP but to take out the foreign-made goods already counted in C.']),
  mc('23-3', ['정부가 은퇴자에게 연금 100억 원을 지급했습니다. 이 지급 자체는 GDP 에 어떻게 잡힙니까?', 'The government pays ₩10 billion in pensions to retirees. How does the payment itself enter GDP?'],
     [['정부구매 G 가 100억 원 늘어난다', 'Government purchases G rise by ₩10 billion'], ['소비 C 가 100억 원 늘어난다', 'Consumption C rises by ₩10 billion'], ['투자 I 가 100억 원 늘어난다', 'Investment I rises by ₩10 billion'], ['GDP 에 잡히지 않는다', 'It is not counted in GDP']], 3,
     [['연금은 이전지출입니다: 정부가 재화나 서비스를 사는 것이 아닙니다.', 'A pension is a transfer payment: the government buys no good or service.'], ['G 에는 재화 · 서비스 구매만 들어갑니다.', 'G includes only purchases of goods and services.'], ['은퇴자가 그 돈으로 물건을 살 때 비로소 C 로 잡힙니다.', 'It shows up in C only when retirees spend it.']],
     ['공무원 급여는 정부가 노동 서비스를 사는 것이므로 G 에 들어갑니다.', 'A civil servant’s salary does count in G, because the government is buying labor services.']),
  mc('23-4', ['가계가 건설회사에서 새로 지은 아파트를 샀습니다. 이 지출은 GDP 의 어느 항목입니까?', 'A household buys a newly built apartment from a construction firm. Which component of GDP is this?'],
     [['소비 C', 'Consumption C'], ['투자 I', 'Investment I'], ['정부구매 G', 'Government purchases G'], ['GDP 에 잡히지 않는다', 'Not counted in GDP']], 1,
     [['가계의 지출은 대부분 소비이지만 새 주택 구매는 예외입니다.', 'Household spending is mostly consumption, but new housing is the exception.'], ['새 주택은 오랫동안 주거 서비스를 내놓는 자본재이므로 투자 I 입니다.', 'A new house yields housing services for years, so it is investment I.']],
     ['이미 지어져 있던 집을 사고파는 것은 올해 생산이 아니므로 GDP 에 들어가지 않습니다.', 'Buying an existing house is not current production, so it is not in GDP.']),
  mc('23-5', ['기준연도는 2025년입니다. 2025년: 가격 $5, 생산량 200개. 2026년: 가격 $6, 생산량 250개. 2026년의 실질 GDP 와 GDP 디플레이터는?', 'The base year is 2025. In 2025: price $5, output 200. In 2026: price $6, output 250. What are real GDP and the GDP deflator in 2026?'],
     [same('$1,500 · 120'), same('$1,250 · 120'), same('$1,250 · 150'), same('$1,200 · 125')], 1,
     [['명목 GDP = 6 × 250 = $1,500', 'Nominal GDP = 6 × 250 = $1,500'], ['실질 GDP = 기준연도 가격 × 올해 생산량 = 5 × 250 = $1,250', 'Real GDP = base-year price × current output = 5 × 250 = $1,250'], ['디플레이터 = 1,500 ÷ 1,250 × 100 = 120', 'Deflator = 1,500 ÷ 1,250 × 100 = 120']],
     ['$1,500 은 명목 GDP, $1,200 은 올해 가격에 기준연도 생산량을 곱한 값입니다.', '$1,500 is nominal GDP; $1,200 multiplies this year’s price by base-year output.']),
  mc('23-6', ['어느 해에 명목 GDP 가 6% 늘고 GDP 디플레이터가 4% 올랐습니다. 실질 GDP 는 대략 얼마나 변했습니까?', 'In one year nominal GDP rose 6% and the GDP deflator rose 4%. About how much did real GDP change?'],
     [['약 10% 증가', 'Up about 10%'], ['약 2% 증가', 'Up about 2%'], ['약 2% 감소', 'Down about 2%'], ['약 1.5% 증가', 'Up about 1.5%']], 1,
     [['명목 GDP = 실질 GDP × 디플레이터 ÷ 100', 'Nominal GDP = real GDP × deflator ÷ 100'], ['변화율로 쓰면 명목 성장률 ≈ 실질 성장률 + 물가상승률', 'In growth rates: nominal growth ≈ real growth + inflation'], ['6% − 4% ≈ 2%', '6% − 4% ≈ 2%']],
     ['두 변화율을 더한 10% 는 실질 성장률이 아닙니다. 물가상승분은 명목 성장률에서 빼야 합니다.', 'Adding the two rates (10%) is not real growth: inflation has to be taken out of nominal growth.']),
  mc('23-7', ['제분소가 밀가루를 제빵사에게 $2 에 팔고, 제빵사는 그 밀가루로 만든 빵을 소비자에게 $5 에 팔았습니다. GDP 는 얼마 늘어납니까?', 'A miller sells flour to a baker for $2, and the baker sells the bread made from it to a consumer for $5. By how much does GDP rise?'],
     [same('$2'), same('$3'), same('$5'), same('$7')], 2,
     [['GDP 는 최종재의 시장가치만 더합니다.', 'GDP adds up the market value of final goods only.'], ['밀가루는 중간재이고 그 값은 빵값 $5 에 이미 들어 있습니다.', 'Flour is an intermediate good; its value is already inside the $5 bread.'], ['GDP ↑ $5 (부가가치로 세어도 2 + 3 = 5)', 'GDP ↑ $5 (the value added, 2 + 3, gives the same 5)']],
     ['$7 은 밀가루를 두 번 센 값입니다(이중계산).', '$7 counts the flour twice (double counting).'])
 ],
 24: [
  mc('24-1', ['소비자 바구니는 쌀 4포대와 책 2권입니다. 기준연도 가격은 쌀 $10, 책 $30 이고 올해 가격은 쌀 $12, 책 $36 입니다. 올해 CPI 는?', 'The consumer basket is 4 bags of rice and 2 books. Base-year prices are $10 for rice and $30 for a book; this year they are $12 and $36. What is this year’s CPI?'],
     [same('100'), same('112'), same('120'), same('140')], 2,
     [['기준연도 바구니 비용 = 4 × 10 + 2 × 30 = $100', 'Base-year basket cost = 4 × 10 + 2 × 30 = $100'], ['올해 바구니 비용 = 4 × 12 + 2 × 36 = $120', 'This year’s basket cost = 4 × 12 + 2 × 36 = $120'], ['CPI = 120 ÷ 100 × 100 = 120', 'CPI = 120 ÷ 100 × 100 = 120']],
     ['바구니의 수량은 고정입니다. 올해 실제로 산 수량으로 바꾸어 계산하면 CPI 가 아닙니다.', 'The quantities stay fixed at the basket. Using this year’s actual purchases would no longer be a CPI.']),
  mc('24-2', ['CPI 가 작년 200 에서 올해 210 이 되었습니다. 물가상승률은?', 'The CPI rose from 200 last year to 210 this year. What is the inflation rate?'],
     [same('4.8%'), same('5%'), same('10%'), same('110%')], 1,
     [['물가상승률 = (올해 CPI − 작년 CPI) ÷ 작년 CPI × 100', 'Inflation = (CPI this year − CPI last year) ÷ CPI last year × 100'], ['(210 − 200) ÷ 200 × 100 = 5%', '(210 − 200) ÷ 200 × 100 = 5%']],
     ['4.8% 는 올해 CPI 로 나눈 값이고, 10 은 지수의 포인트 차이이지 퍼센트가 아닙니다.', '4.8% divides by this year’s CPI; 10 is the change in index points, not a percentage.']),
  mc('24-3', ['한국에서 팔리는 독일산 승용차의 가격이 올랐습니다. 한국의 CPI 와 GDP 디플레이터는?', 'German-made cars sold in Korea become more expensive. What happens to Korea’s CPI and GDP deflator?'],
     [['CPI 상승 · 디플레이터 그대로', 'CPI rises · deflator unchanged'], ['CPI 그대로 · 디플레이터 상승', 'CPI unchanged · deflator rises'], ['둘 다 상승', 'Both rise'], ['둘 다 그대로', 'Neither changes']], 0,
     [['CPI 는 소비자가 사는 재화의 가격이므로 수입 소비재도 들어갑니다 → CPI ↑', 'The CPI prices what consumers buy, imports included → CPI ↑'], ['GDP 디플레이터는 국내에서 생산한 재화 · 서비스의 가격만 봅니다 → 그대로', 'The GDP deflator prices only what is produced domestically → unchanged']],
     ['거꾸로, 국내에서 만들어 기업이나 정부만 사는 재화(공장 기계 · 전투기)의 가격은 디플레이터에만 들어갑니다.', 'Conversely, domestically made goods bought only by firms or the government (machines, fighter jets) affect the deflator only.']),
  mc('24-4', ['소고기 값이 크게 오르자 사람들이 소고기를 줄이고 닭고기를 더 삽니다. CPI 로 잰 생계비 변화는?', 'Beef prices jump, and people buy less beef and more chicken. How does the CPI measure the change in the cost of living?'],
     [['실제 생계비 상승보다 크게 잰다', 'It overstates the true rise'], ['실제 생계비 상승보다 작게 잰다', 'It understates the true rise'], ['정확히 잰다', 'It measures it exactly'], ['닭고기 값이 그대로이므로 변하지 않는다', 'It does not change, since chicken prices are unchanged']], 0,
     [['CPI 는 고정된 바구니를 쓰므로 소고기를 예전만큼 산다고 계산합니다.', 'The CPI uses a fixed basket, so it assumes people still buy as much beef as before.'], ['실제로는 싼 쪽으로 대체하므로 생계비는 그보다 덜 오릅니다.', 'In fact they substitute toward the cheaper good, so their cost of living rises by less.'], ['→ 대체 편향: CPI 가 과대평가', '→ substitution bias: the CPI overstates']],
     ['신상품 등장과 측정되지 않은 품질 향상도 CPI 를 같은 방향(과대평가)으로 치우치게 합니다.', 'New goods and unmeasured quality improvements bias the CPI in the same direction (upward).']),
  mc('24-5', ['1년 만기 예금의 명목이자율은 6% 입니다. 예금할 때는 물가상승률을 2% 로 예상했지만 실제로는 5% 였습니다. 실제 실질이자율과 이득을 본 쪽은?', 'A one-year deposit pays a nominal interest rate of 6%. Inflation was expected to be 2% but turned out to be 5%. What is the actual real interest rate, and who gains?'],
     [['4% · 예금자', '4% · the depositor'], ['1% · 예금자', '1% · the depositor'], ['1% · 은행(채무자)', '1% · the bank (the borrower)'], ['11% · 은행(채무자)', '11% · the bank (the borrower)']], 2,
     [['실제 실질이자율 = 6% − 5% = 1%', 'Actual real rate = 6% − 5% = 1%'], ['예상한 실질이자율은 6% − 2% = 4% 였습니다.', 'The expected real rate was 6% − 2% = 4%.'], ['예상보다 높은 물가상승 → 갚는 돈의 구매력 ↓ → 채무자 이득 · 채권자 손해', 'Higher-than-expected inflation → the money repaid buys less → borrowers gain, lenders lose']],
     ['예금에서는 은행이 돈을 빌린 쪽(채무자)이고 예금자가 빌려준 쪽(채권자)입니다.', 'With a deposit, the bank is the borrower and the depositor is the lender.']),
  mc('24-6', ['1990년의 연봉은 2,000만 원이었고 CPI 는 50 이었습니다. 2025년의 CPI 가 125 라면 그 연봉은 2025년 가치로 얼마입니까?', 'A salary was ₩20 million in 1990, when the CPI was 50. If the CPI is 125 in 2025, what is that salary in 2025 won?'],
     [['800만 원', '₩8 million'], ['3,500만 원', '₩35 million'], ['5,000만 원', '₩50 million'], ['2억 5,000만 원', '₩250 million']], 2,
     [['오늘 가치 = 과거 금액 × 오늘의 물가 ÷ 과거의 물가', 'Today’s value = amount then × price level today ÷ price level then'], ['2,000만 × 125 ÷ 50 = 5,000만 원', '₩20 million × 125 ÷ 50 = ₩50 million']],
     ['800만 원은 분자 · 분모를 뒤집은 값입니다. 물가가 올랐다면 오늘 가치는 과거 금액보다 커야 합니다.', '₩8 million flips the ratio. If prices rose, the figure in today’s money must be larger than the original.'])
 ],
 25: [
  mc('25-1', ['생산함수 Y = A · F(L, K, H, N) 는 규모에 대한 수익 불변입니다. 기술 A 는 그대로이고 L · K · H · N 이 모두 2배가 되면?', 'The production function Y = A · F(L, K, H, N) has constant returns to scale. If A is unchanged and L, K, H and N all double:'],
     [['Y 2배 · Y/L 2배', 'Y doubles · Y/L doubles'], ['Y 2배 · Y/L 그대로', 'Y doubles · Y/L unchanged'], ['Y 그대로 · Y/L 절반', 'Y unchanged · Y/L halves'], ['Y 4배 · Y/L 2배', 'Y quadruples · Y/L doubles']], 1,
     [['규모에 대한 수익 불변: 모든 투입이 2배 → 산출 2배', 'Constant returns to scale: double every input → double output'], ['Y 와 L 이 함께 2배이므로 생산성 Y/L 은 그대로입니다.', 'Y and L both double, so productivity Y/L is unchanged.']],
     ['생활수준을 정하는 것은 Y 가 아니라 Y/L 입니다. 경제 규모만 커져서는 생활수준이 오르지 않습니다.', 'Living standards depend on Y/L, not Y. A bigger economy is not by itself a richer one.']),
  mc('25-2', ['자본 · 인적자본 · 자연자원 · 기술은 그대로인데 노동 L 만 늘었습니다. 총생산 Y 와 생산성 Y/L 은?', 'Capital, human capital, natural resources and technology are unchanged, but labor L increases. What happens to output Y and productivity Y/L?'],
     [['Y 증가 · Y/L 증가', 'Y rises · Y/L rises'], ['Y 증가 · Y/L 감소', 'Y rises · Y/L falls'], ['Y 그대로 · Y/L 감소', 'Y unchanged · Y/L falls'], ['Y 감소 · Y/L 감소', 'Y falls · Y/L falls']], 1,
     [['일하는 사람이 늘었으므로 Y 는 늘어납니다.', 'More workers produce more, so Y rises.'], ['같은 K · H · N 을 더 많은 사람이 나눠 쓰므로 K/L · H/L · N/L 이 줄어듭니다.', 'The same K, H and N are spread over more workers, so K/L, H/L and N/L fall.'], ['Y/L = A · F(1, K/L, H/L, N/L) ↓', 'Y/L = A · F(1, K/L, H/L, N/L) ↓']],
     ['Y 가 늘었다고 생산성이 오른 것은 아닙니다. Y 는 L 보다 작은 비율로 늘어납니다.', 'A larger Y does not mean higher productivity: Y rises by a smaller percentage than L.']),
  mc('25-3', ['근로자 1인당 자본이 적은 나라와 많은 나라가 GDP 의 같은 비율을 투자합니다. 다른 조건이 같다면 어느 나라가 더 빨리 성장합니까? 그 이유는?', 'A country with little capital per worker and one with a lot both invest the same share of GDP. Other things equal, which grows faster, and why?'],
     [['자본이 많은 나라 · 규모의 경제', 'The capital-rich one · economies of scale'], ['자본이 적은 나라 · 자본의 수확 체감', 'The capital-poor one · diminishing returns to capital'], ['두 나라가 같다 · 투자율이 같으므로', 'Both the same · the investment rates are equal'], ['자본이 많은 나라 · 기술이 더 좋으므로', 'The capital-rich one · it has better technology']], 1,
     [['자본에는 수확 체감이 있습니다: K/L 이 낮을수록 자본 한 단위가 늘리는 산출이 큽니다.', 'Capital has diminishing returns: the lower K/L, the more output an extra unit of capital adds.'], ['같은 투자로 가난한 나라의 Y/L 이 더 크게 오릅니다 → 따라잡기 효과', 'The same investment raises Y/L more in the poor country → the catch-up effect']],
     ['따라잡기는 성장률 이야기입니다. 소득 수준은 여전히 자본이 많은 나라가 높을 수 있습니다.', 'Catch-up is about growth rates. The capital-rich country can still have the higher level of income.']),
  mc('25-4', ['인구가 빠르게 늘면 근로자 1인당 GDP 가 낮아질 수 있는 이유로 맞는 것은?', 'Why can rapid population growth lower GDP per worker?'],
     [['총생산 Y 가 줄기 때문', 'Because total output Y falls'], ['기술 지식이 사라지기 때문', 'Because technological knowledge is lost'], ['근로자 1인당 자본이 줄기 때문', 'Because capital per worker falls'], ['저축률이 반드시 오르기 때문', 'Because the saving rate must rise']], 2,
     [['근로자 수가 빨리 늘면 자본 스톡이 더 많은 사람에게 얇게 나뉩니다(자본 희석).', 'When the workforce grows fast, the capital stock is spread more thinly (capital dilution).'], ['K/L ↓ → Y/L ↓', 'K/L ↓ → Y/L ↓']],
     ['총생산 Y 는 오히려 늘어납니다. 줄어드는 것은 1인당 값입니다.', 'Total output Y actually rises; it is the per-worker figure that falls.']),
  mc('25-5', ['한 나라의 저축률이 높아졌습니다. 자본의 수확 체감을 생각할 때 장기의 결과로 맞는 것은?', 'A country’s saving rate rises. Given diminishing returns to capital, what happens in the long run?'],
     [['생산성 수준은 높아지지만 성장률이 높아지는 것은 한동안뿐이다', 'The level of productivity is higher, but growth is faster only for a while'], ['성장률이 영원히 높아진다', 'The growth rate is higher forever'], ['생산성 수준과 성장률이 모두 변하지 않는다', 'Neither the level of productivity nor its growth changes'], ['생산성 수준이 낮아진다', 'The level of productivity falls']], 0,
     [['저축 ↑ → 투자 ↑ → K/L ↑ → Y/L ↑', 'Saving ↑ → investment ↑ → K/L ↑ → Y/L ↑'], ['K/L 이 커질수록 자본을 더 쌓아서 얻는 산출 증가가 작아집니다.', 'As K/L grows, each further addition to capital adds less output.'], ['성장률은 차츰 원래대로 돌아가고 높아진 소득 수준만 남습니다.', 'Growth gradually returns to where it was; what remains is a higher level of income.']],
     ['"한동안"은 수십 년일 수 있습니다. 그래도 성장률이 영원히 높아지는 것은 아닙니다.', '“For a while” can mean decades, but the growth rate is not permanently higher.']),
  mc('25-6', ['엔지니어가 직업훈련으로 익힌 설비 운전 능력은 생산성의 결정 요인 가운데 무엇입니까?', 'The ability to run equipment that an engineer acquired through job training is which determinant of productivity?'],
     [['물적자본 K', 'Physical capital K'], ['인적자본 H', 'Human capital H'], ['자연자원 N', 'Natural resources N'], ['기술 지식 A', 'Technological knowledge A']], 1,
     [['인적자본 = 교육 · 훈련 · 경험으로 근로자가 얻은 지식과 기술', 'Human capital = the knowledge and skills workers acquire through education, training and experience'], ['설비 자체는 물적자본 K 입니다.', 'The equipment itself is physical capital K.']],
     ['기술 지식 A 는 사회가 아는 가장 좋은 생산 방법이고, 인적자본은 그 지식을 근로자 개인에게 옮기는 데 쓴 자원입니다.', 'Technological knowledge A is society’s understanding of the best ways to produce; human capital is the resources spent passing that understanding to individual workers.'])
 ],
 26: [
  mc('26-1', ['정부가 세금은 그대로 두고 지출을 늘려 재정적자가 커졌습니다. 대부자금시장에서 일어나는 일은?', 'The government raises spending without raising taxes, so the budget deficit grows. What happens in the market for loanable funds?'],
     [['공급 감소 · r 상승 · 투자 감소', 'Supply falls · r rises · investment falls'], ['수요 증가 · r 상승 · 투자 증가', 'Demand rises · r rises · investment rises'], ['공급 증가 · r 하락 · 투자 증가', 'Supply rises · r falls · investment rises'], ['수요 감소 · r 하락 · 투자 감소', 'Demand falls · r falls · investment falls']], 0,
     [['T − G ↓ → 정부저축 ↓ → 국민저축 ↓', 'T − G ↓ → public saving ↓ → national saving ↓'], ['대부자금 공급곡선이 왼쪽으로 이동합니다.', 'The supply of loanable funds shifts left.'], ['r ↑ → 민간투자 ↓ (구축효과)', 'r ↑ → private investment ↓ (crowding out)']],
     ['이 모형에서 수요는 민간투자입니다. 정부의 차입은 수요를 늘리는 것이 아니라 공급(국민저축)을 줄이는 것으로 봅니다.', 'In this model demand is private investment. Government borrowing is treated as a fall in supply (national saving), not a rise in demand.']),
  mc('26-2', ['정부가 투자세액공제를 도입했습니다. 실질이자율과 저축량은?', 'The government introduces an investment tax credit. What happens to the real interest rate and the quantity of saving?'],
     [['r 하락 · 저축량 증가', 'r falls · saving rises'], ['r 상승 · 저축량 증가', 'r rises · saving rises'], ['r 상승 · 저축량 감소', 'r rises · saving falls'], ['r 하락 · 저축량 감소', 'r falls · saving falls']], 1,
     [['투자의 세후 수익 ↑ → 같은 r 에서 투자 수요 ↑', 'After-tax return to investment ↑ → investment demand ↑ at each r'], ['대부자금 수요곡선이 오른쪽으로 이동합니다.', 'The demand for loanable funds shifts right.'], ['r ↑ → 공급곡선을 따라 저축량 ↑', 'r ↑ → the quantity of saving rises along the supply curve']],
     ['저축 곡선은 움직이지 않습니다. r 이 올라 곡선 위에서 저축량이 늘어납니다.', 'The saving curve does not shift; the quantity saved rises along it because r is higher.']),
  mc('26-3', ['정부가 이자소득세를 낮춰 저축을 장려합니다. 결과로 맞는 것은?', 'The government cuts the tax on interest income to encourage saving. What is the result?'],
     [['공급 증가 · r 하락 · 투자 증가', 'Supply rises · r falls · investment rises'], ['공급 증가 · r 상승 · 투자 감소', 'Supply rises · r rises · investment falls'], ['수요 증가 · r 상승 · 투자 증가', 'Demand rises · r rises · investment rises'], ['수요 감소 · r 하락 · 투자 감소', 'Demand falls · r falls · investment falls']], 0,
     [['저축의 세후 수익 ↑ → 같은 r 에서 저축 ↑', 'After-tax return to saving ↑ → saving ↑ at each r'], ['대부자금 공급곡선이 오른쪽으로 이동합니다.', 'The supply of loanable funds shifts right.'], ['r ↓ → 투자 ↑', 'r ↓ → investment ↑']],
     ['저축에 영향을 주는 정책은 공급곡선을, 투자에 영향을 주는 정책은 수요곡선을 옮깁니다.', 'Policies that affect saving shift supply; policies that affect investment shift demand.']),
  mc('26-4', ['폐쇄경제에서 Y = 10,000, C = 6,000, T = 1,500, G = 2,000 입니다. 민간저축 · 정부저축 · 투자는?', 'In a closed economy Y = 10,000, C = 6,000, T = 1,500 and G = 2,000. What are private saving, public saving and investment?'],
     [same('2,500 · −500 · 2,000'), same('4,000 · −500 · 3,500'), same('2,500 · 500 · 3,000'), same('2,000 · −500 · 1,500')], 0,
     [['민간저축 = Y − T − C = 10,000 − 1,500 − 6,000 = 2,500', 'Private saving = Y − T − C = 10,000 − 1,500 − 6,000 = 2,500'], ['정부저축 = T − G = 1,500 − 2,000 = −500 (재정적자)', 'Public saving = T − G = 1,500 − 2,000 = −500 (a budget deficit)'], ['국민저축 = 2,500 − 500 = 2,000 = 투자 (검산: Y − C − G = 2,000)', 'National saving = 2,500 − 500 = 2,000 = investment (check: Y − C − G = 2,000)']],
     ['4,000 은 세금을 빼지 않은 Y − C 입니다. 민간저축에서는 T 를 먼저 뺍니다.', '4,000 is Y − C without subtracting taxes; private saving subtracts T first.']),
  mc('26-5', ['재정적자가 작년 300억 달러에서 올해 100억 달러로 줄었습니다. 올해 정부부채는?', 'The budget deficit fell from $30 billion last year to $10 billion this year. What happened to government debt this year?'],
     [['200억 달러 줄었다', 'It fell by $20 billion'], ['100억 달러 늘었다', 'It rose by $10 billion'], ['100억 달러 줄었다', 'It fell by $10 billion'], ['변하지 않았다', 'It did not change']], 1,
     [['적자는 한 해 동안의 흐름(유량), 부채는 그동안 쌓인 양(저량)입니다.', 'The deficit is a flow over a year; the debt is the accumulated stock.'], ['올해도 T − G < 0 이므로 정부는 100억 달러를 새로 빌립니다.', 'T − G is still negative this year, so the government borrows another $10 billion.'], ['부채 ↑ 100억 달러', 'Debt ↑ $10 billion']],
     ['적자가 줄어든 것과 부채가 줄어든 것은 다릅니다. 부채는 흑자가 나야 줄어듭니다.', 'A smaller deficit is not a smaller debt. The debt falls only when there is a surplus.']),
  mc('26-6', ['주식과 채권에 대한 설명으로 맞는 것은?', 'Which statement about stocks and bonds is correct?'],
     [['채권 보유자는 회사의 주인이고 주주는 회사에 돈을 빌려준 사람이다', 'Bondholders own the firm and stockholders are its creditors'], ['회사가 파산하면 주주가 채권 보유자보다 먼저 돈을 받는다', 'If the firm goes bankrupt, stockholders are paid before bondholders'], ['주식은 채권보다 위험이 작고 기대수익도 낮다', 'Stocks are less risky than bonds and offer lower expected returns'], ['채권은 빚 증서이고 주식은 회사 소유권의 일부다', 'A bond is a certificate of debt; a share of stock is partial ownership of the firm']], 3,
     [['채권 = 빚 증서: 만기에 원금, 그때까지 이자를 받습니다.', 'A bond is an IOU: it pays interest until maturity and then the principal.'], ['주식 = 소유권의 일부: 이익이 나면 나누어 갖습니다.', 'A share of stock is a claim to part ownership and to a share of profits.'], ['파산하면 채권 보유자가 먼저 받으므로 주식이 더 위험하고 기대수익이 높습니다.', 'Bondholders are paid first in bankruptcy, so stock is riskier and offers a higher expected return.']],
     ['채권으로 자금을 모으는 것은 부채 금융, 주식으로 모으는 것은 자기자본 금융입니다.', 'Raising funds with bonds is debt finance; raising them with stock is equity finance.'])
 ]
}
TAGS = {
 '23-1': ['23c', [2, 3]], '23-2': ['23c', [4]], '23-3': ['23c', [6]], '23-4': ['23c', [1]], '23-7': ['23c', [9]], '23-5': ['23r', [2]], '23-6': ['23r', [3]],
 '24-1': ['24c', [0]], '24-2': ['24c', [1]], '24-3': ['24c', [3]], '24-4': ['24c', [2]], '24-5': ['24a', [1, 0]], '24-6': ['24a', [3]],
 '25-1': ['25', [1]], '25-2': ['25', [2]], '25-3': ['25', [4]], '25-4': ['25', [5]], '25-5': ['25', [3]], '25-6': ['25', [6]],
 '26-1': ['26', [1]], '26-2': ['26', [4]], '26-3': ['26', [0]], '26-4': ['26', []], '26-5': ['26', [1]], '26-6': ['26', []]
}
ESSAY = r"""    '23r': {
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
"""
SPOT = "'23c': ['#p23c .fig', '#o23c'], '23r': ['#p23r .fig', '#o23r'], '24c': ['#p24c .fig', '#o24c'], '24a': ['#p24a .fig', '#o24a'], '25': ['#c25 .fig', '#o25'], '26': ['#c26 .fig', '#c26 .side'], "

def rd(p): return io.open(G + p, encoding='utf-8', newline='').read()
def wr(p, s): io.open(G + p, 'w', encoding='utf-8', newline='').write(s)

s = rd('quiz-bank.json'); tail = s[len(s.rstrip()):]
d = json.loads(s)
d['ch'] = [{'n': n, 'mc': BANK[n]} for n in (23, 24, 25, 26)] + [c for c in d['ch'] if c['n'] not in BANK]
wr('quiz-bank.json', json.dumps(d, ensure_ascii=False, separators=(',', ':')) + tail)

s = rd('quiz-data.js'); nl = '\r\n' if '\r\n' in s else '\n'
if "'23-1'" not in s:
    rows = {}
    for k, v in TAGS.items(): rows.setdefault(k.split('-')[0], []).append("'%s': ['%s', %s]" % (k, v[0], json.dumps(v[1])))
    ins = ''.join('    ' + ', '.join(r) + ',' + nl for r in rows.values())
    a = s.index("    '35-1'"); s = s[:a] + ins + s[a:]
    a = s.index("  essay: {") + len("  essay: {"); a = s.index('\n', a) + 1
    s = s[:a] + ESSAY.replace('\n', nl) + s[a:]
    wr('quiz-data.js', s)

s = rd('quiz.js')
if "'23c'" not in s:
    s = s.replace("const SPOT = { ", "const SPOT = { " + SPOT, 1); wr('quiz.js', s)
print('ok')
