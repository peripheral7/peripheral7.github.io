/*
  ECON II Interactive — 챕터별 핵심 정리 장. 각 챕터 제목 옆 단추로 연다.
  한 장에 핵심(식 · 정의), 헷갈리는 짝(줄을 맞춘 비교표), 자주 틀리는 것을 담는다.
  자료 형식: vs 의 첫 줄은 머리글('왼쪽 | 오른쪽'), 다음 줄부터 '항목 | 왼쪽 값 | 오른쪽 값'. **굵게**.
*/
(function () {
  'use strict';
  const KO = document.documentElement.lang === 'ko';
  const UI = KO ? { btn: '핵심 질문', reveal: '답 보기', hide: '접기', all: '모두 펼치기', fold: '모두 접기', essay: '서술형', core: '핵심', vs: '헷갈리는 짝', trap: '자주 틀리는 것', close: '닫기', prev: '이전 챕터', next: '다음 챕터' }
    : { btn: 'Key Questions', reveal: 'Show answer', hide: 'Hide', all: 'Show all', fold: 'Hide all', essay: 'Essay', core: 'Core', vs: 'Easily confused', trap: 'Common mistakes', close: 'Close', prev: 'Previous chapter', next: 'Next chapter' };
  const ORDER = [23, 24, 25, 26, 28, 29, 30, 31, 32, 33, 35];

  const ko = {
    23: { t: 'GDP: 무엇을 세고 무엇을 세지 않는가',
      core: ['**GDP** = 한 나라 안에서, 일정 기간에 생산한 모든 **최종** 재화 · 서비스의 시장가치', '**Y = C + I + G + NX** · 생산 = 지출 = 소득', '**GDP 디플레이터** = 명목 GDP ÷ 실질 GDP × 100'],
      vs: [['명목 GDP | 실질 GDP', '쓰는 가격 | 올해 가격 | 기준연도 가격', '커지는 이유 | 가격 또는 생산량 | 생산량만', '쓰임 | 디플레이터의 분자 | 경제성장률'],
        ['GDP | GNP', '기준 | 어디서 생산했나(국내) | 누가 생산했나(국민)', '외국인이 국내에서 번 소득 | 들어감 | 빠짐']],
      trap: ['새 주택 구매는 소비 C 가 아니라 **투자 I**', '팔리지 않은 재고는 생산한 해의 **I** (재고투자)', '실업급여 · 연금 같은 **이전지출**은 G 에도 GDP 에도 없음', '수입품: C 에 더하고 NX 에서 빼므로 **GDP 변화 0**', '주식 · 채권 구매, 중고품, 중간재는 GDP 에 없음'] },
    24: { t: 'CPI 와 GDP 디플레이터 · 명목과 실질',
      core: ['**물가상승률** = 물가지수의 변화율 (CPI 로도, GDP 디플레이터로도 계산)', '**실질이자율 = 명목이자율 − 물가상승률**', '**오늘 금액** = 당시 금액 × 오늘 CPI ÷ 당시 CPI'],
      vs: [['GDP 디플레이터 | CPI', '재는 가격 | 국내에서 **생산한** 모든 재화 · 서비스 | 소비자가 **사는** 재화 · 서비스', '식 | 명목 GDP ÷ 실질 GDP × 100 | 올해 바구니 비용 ÷ 기준연도 바구니 비용 × 100', '분자 | 올해 수량 × 올해 가격 | 고정 수량 × 올해 가격', '분모 | 올해 수량 × 기준연도 가격 | 고정 수량 × 기준연도 가격', '수량(바구니) | 해마다 바뀜 | 고정', '수입 소비재 | 빠짐 | 들어감', '국내산 기계 · 정부 구매 | 들어감 | 빠짐', '변화율 | 물가상승률 | 물가상승률'],
        ['명목이자율 | 실질이자율', '무엇의 증가율 | 돈의 액수 | 구매력', '정해지는 때 | 계약할 때 | 물가가 확인된 뒤']],
      trap: ['CPI 는 생계비 상승을 **과대평가**: 대체 편향 · 신상품 · 품질 향상', '물가**수준**(지수)과 물가**상승률**(변화율)은 다름: CPI 150 은 상승률 50% 가 아닐 수 있음', '물가상승률이 예상보다 높으면 **채무자 이득 · 채권자 손해**', '명목이자율이 양수여도 실질이자율은 음수일 수 있음'] },
    25: { t: '생산성이 생활수준을 정한다',
      core: ['생활수준 = **생산성 Y/L** (근로자 1인당 산출)', '**Y = A · F(L, K, H, N)**', '생산성의 결정요인: 1인당 물적자본 K/L · 인적자본 H/L · 자연자원 N/L · 기술지식 A'],
      vs: [['수확 체감 | 규모에 대한 수익 불변', '무엇을 늘리나 | 투입 **하나**만(예: K) | **모든** 투입을 같은 비율로', '결과 | 늘어나는 산출이 점점 작아짐 | 산출도 같은 비율로 증가'],
        ['인적자본 H | 기술지식 A', '뜻 | 근로자가 익힌 지식 · 기술 | 사회가 아는 생산 방법', '비유 | 교과서를 읽은 시간 | 교과서 자체'],
        ['외국인 직접투자 | 외국인 포트폴리오투자', '운영 | 외국 기업이 소유 · 운영 | 외국 돈, 국내 기업이 운영']],
      trap: ['저축률 상승: 성장률은 **한동안만** 높아지고, 소득 **수준**은 계속 높게 유지', '따라잡기 효과: 가난한 나라가 더 빨리 성장할 **수 있다**는 뜻이지 보장이 아님', '인구 증가: 총 GDP 는 늘어도 1인당 자본은 얇아짐(자본 희석)', 'L 만 2배면 Y/L 은 **감소**, 모든 투입이 2배면 Y/L 은 그대로'] },
    26: { t: '대부자금시장: 저축이 공급, 투자가 수요',
      core: ['폐쇄경제에서 **S = I**', '**국민저축 S** = 민간저축 (Y − T − C) + 정부저축 (T − G)', '공급 = 저축 · 수요 = 투자 · 가격 = **실질이자율 r**'],
      vs: [['공급곡선 이동 | 수요곡선 이동', '바뀌는 것 | **저축** | **투자**', '예 | 저축 세제 혜택, 재정적자 · 흑자 | 투자세액공제, 기업의 수익 전망', '오른쪽 이동의 결과 | r ↓ · 대부자금 ↑ | r ↑ · 대부자금 ↑'],
        ['곡선의 이동 | 곡선상의 이동', '원인 | r 이외의 요인 | r 의 변화'],
        ['채권 | 주식', '성격 | 빌려준 증서(채권자) | 소유 지분(주주)', '받는 것 | 정해진 이자 | 이익에 따른 배당 · 시세 차익']],
      trap: ['경제학의 **투자**는 새 자본재 구매. 주식 · 채권을 사는 것은 **저축**', '재정적자는 수요가 아니라 **공급**을 왼쪽으로: r ↑, 투자 ↓ (**구축효과**)', '민간저축이 늘어도 정부저축이 더 줄면 국민저축은 감소', 'T − G < 0 이면 재정적자, 쌓인 것이 국가채무'] },
    28: { t: '실업: 누가 실업자이고 왜 생기는가',
      core: ['**실업률** = 실업자 ÷ 경제활동인구 × 100', '**경제활동참가율** = 경제활동인구 ÷ 성인 인구 × 100', '**자연실업률** = 마찰적 + 구조적 실업 (0 이 아님)'],
      vs: [['실업자 | 비경제활동인구', '조건 | 일자리가 없고 **구직 중** | 구직하지 않음', '예 | 구직 중인 졸업자 | 학생, 전업주부, 은퇴자, 구직단념자'],
        ['마찰적 실업 | 구조적 실업', '원인 | 맞는 일자리를 **찾는 시간** | 일자리 **수가 부족**(임금이 균형보다 높음)', '관련 | 직업 탐색, 실업보험 | 최저임금, 노동조합, 효율임금', '기간 | 짧음 | 김'],
        ['자연실업률 | 경기적 실업', '뜻 | 장기 평균 수준 | 자연실업률에서 벗어난 부분', '원인 | 마찰 · 구조 | 경기 변동']],
      trap: ['구직단념자가 늘면 실업률은 **내려감**(실업자에서 빠지므로)', '실업보험은 마찰적 실업을 **늘림**(탐색을 덜 서두름)', '최저임금은 균형임금보다 **높을 때만** 실업을 만듦', '분모는 성인 인구가 아니라 **경제활동인구**'] },
    29: { t: '화폐와 은행: 통화량은 어떻게 늘고 주는가',
      core: ['화폐의 기능: 교환의 매개 · 회계의 단위 · 가치의 저장', '**통화량 M = 현금 C + 예금 D**', '**통화승수 = 1 ÷ 지급준비율 R**'],
      vs: [['화폐 | 부(자산)', '뜻 | 거래에 바로 쓰는 자산 | 가진 자산 전체', '예 | 현금, 요구불예금 | 주식, 채권, 집도 포함'],
        ['Fed 의 수단 | 통화량', '공개시장 **매입** | 준비금 ↑ → 통화량 ↑', '지급준비율 ↑ | 승수 ↓ → 통화량 ↓', '재할인율 ↑ | 은행의 차입 ↓ → 통화량 ↓', '지급준비금 이자율 ↑ | 초과 준비금 ↑ → 통화량 ↓'],
        ['재할인율 | 연방기금금리', '누가 누구에게 | Fed 가 은행에 | 은행이 은행에', '정하는 방식 | Fed 가 정함 | 시장에서 정해짐, Fed 는 목표를 정함']],
      trap: ['신용카드는 화폐가 아님(지급을 미루는 수단). 직불카드 잔액은 예금이므로 화폐', '은행 대출은 통화량을 늘리지만 **부는 늘리지 않음**(자산과 부채가 함께 늘어남)', '100% 지급준비면 화폐 창조 없음', '은행이 초과 준비금을 쌓거나 사람들이 현금을 더 들면 실제 승수는 1/R 보다 작음'] },
    30: { t: '화폐와 물가: 장기에는 돈이 물가만 바꾼다',
      core: ['화폐의 가치 = **1/P**', '**M × V = P × Y** (수량방정식)', '장기: M ↑ → **P 가 같은 비율로 ↑**, Y 와 실질 변수는 그대로(화폐의 중립성)', '**피셔효과**: 명목이자율 = 실질이자율 + 물가상승률'],
      vs: [['명목 변수 | 실질 변수', '단위 | 화폐 단위 | 물량 · 구매력 단위', '예 | 물가, 명목임금, 명목이자율 | 실질 GDP, 실질임금, 실질이자율', '장기에 M 의 영향 | 받음 | 받지 않음'],
        ['화폐공급 | 화폐수요', '정하는 쪽 | 중앙은행(수직선) | 사람들이 보유하려는 양', '물가가 오르면 | 그대로 | 늘어남(거래에 돈이 더 필요)']],
      trap: ['인플레이션이 그 자체로 실질소득을 낮추지는 않음: 명목소득도 함께 오름', '인플레이션의 비용: 구두창 · 메뉴 · 상대가격 왜곡 · 세금 왜곡 · 혼란 · 예상 못한 부의 재분배', '**인플레이션 조세**: 돈을 찍어 쓰면 화폐를 가진 모든 사람이 부담', '피셔효과는 **예상된** 인플레이션에 대해, 장기에 성립'] },
    31: { t: '개방경제의 기본: NX 와 NCO, 환율',
      core: ['**NX = NCO** (항상)', '**S = I + NCO**', '**실질환율 = 명목환율 × 국내 물가 ÷ 외국 물가**', '구매력평가: 명목환율 = 외국 물가 ÷ 국내 물가'],
      vs: [['순수출 NX | 순자본유출 NCO', '무엇의 흐름 | 재화 · 서비스 | 자산', '식 | 수출 − 수입 | 내국인의 해외자산 취득 − 외국인의 국내자산 취득', '양수이면 | 무역흑자 | 자본이 밖으로 나감 (S > I)', '음수이면 | 무역적자 | 자본이 들어옴 (S < I)'],
        ['명목환율 | 실질환율', '교환 대상 | 통화와 통화 | 재화와 재화', '순수출을 정하는 것 | 아님 | **이것**'],
        ['절상 | 절하', '자국 통화 1단위로 받는 외화 | 늘어남 | 줄어듦', '순수출 | 감소 | 증가']],
      trap: ['무역적자 = NCO < 0 = 외국 자본 유입 = 저축이 투자보다 적음. 같은 일의 네 가지 표현', '환율은 **자국 통화 1단위당 외화**로 적음: 숫자가 커지면 절상', '구매력평가: 물가가 더 빨리 오르는 나라의 통화가 **절하**', '국내 자산을 외국인이 사면 NCO **감소**'] },
    32: { t: '개방경제 이론: NCO 가 두 시장을 잇는다',
      core: ['대부자금시장: 공급 **S** · 수요 **I + NCO** · 가격 **실질이자율 r**', '외환시장: 공급 **NCO** · 수요 **NX** · 가격 **실질환율 E**', '연결: r 이 오르면 NCO 가 줄고, NCO 가 외환시장의 공급(수직선)이 됨'],
      vs: [['NCO 곡선**상의** 이동 | NCO 곡선**의** 이동', '원인 | 국내 **r 의 변화** | r 과 무관한 **해외자산 선호** 변화', '예 | 재정적자, 투자세액공제 | 자본도피, 정치 불안', '대부자금시장 | 수요곡선 그대로, 균형 r 이 바뀜 | 수요곡선(I + NCO)이 이동', '외환시장 | 공급(수직선) 이동 | 공급(수직선) 이동'],
        ['재정적자 확대 | 수입 쿼터 · 관세 | 자본도피', '처음 바뀌는 곳 | 대부자금 공급 ← | 외환 수요 → | NCO 곡선 →', '실질이자율 r | ↑ | 그대로 | ↑', 'NCO | ↓ | 그대로 | ↑', '실질환율 E | 절상 | 절상 | 절하', '순수출 NX | ↓ | 그대로 | ↑']],
      trap: ['무역정책은 **무역수지를 바꾸지 못함**: NX = NCO = S − I 가 그대로이고 환율 절상이 상쇄', '외환 공급이 수직인 이유: NCO 는 실질환율이 아니라 **r** 에 따라 정해짐', '재정적자 → 무역적자(**쌍둥이 적자**): r ↑ → NCO ↓ → 절상 → NX ↓', '대부자금 수요는 I 만이 아니라 **I + NCO**'] },
    33: { t: 'AD–AS: 어느 곡선이, 왜 움직이는가',
      core: ['**AD 가 우하향**하는 이유: 자산효과(C) · 이자율효과(I) · 환율효과(NX)', '**LRAS 는 수직**: 자연산출량은 물가와 무관', '**SRAS 는 우상향**: 물가가 예상보다 높으면 산출이 늘어남', '장기 조정: 예상물가가 바뀌어 SRAS 가 이동, 자연산출량으로 복귀'],
      vs: [['AD 곡선의 이동 | AD 곡선상의 이동', '원인 | **물가 이외**의 이유로 C · I · G · NX 가 변함 | **물가 P** 의 변화', '예 | 주가 폭락, 감세, 정부 구매, 통화량 | 물가 하락으로 실질 자산 증가'],
        ['SRAS 만 이동 | LRAS 와 SRAS 함께 이동', '원인 | 예상물가, 일시적 비용 충격(유가) | L · K · H · N · A 의 변화', '자연산출량 | 그대로 | 바뀜'],
        ['수요 충격 | 공급 충격', '물가와 산출 | **같은** 방향 | **반대** 방향', '불리한 충격 | P ↓ · Y ↓ | P ↑ · Y ↓ (스태그플레이션)']],
      trap: ['통화량 증가는 AD 의 **이동**. 이자율효과는 물가 변화에 따른 곡선상의 이동을 설명', '장기에 AD 이동은 **물가만** 바꾸고 산출은 자연산출량으로 돌아감', '불리한 공급 충격에 AD 로 대응하면 산출은 지키지만 물가는 더 오름', '예상물가 상승 → SRAS **왼쪽** 이동'] },
    35: { t: '필립스곡선: 단기에는 상충, 장기에는 없음',
      core: ['**SRPC 우하향**: 단기에 인플레이션 ↑ ↔ 실업 ↓', '**LRPC 수직**: 장기 실업률은 자연실업률, 인플레이션과 무관', '실업률 = 자연실업률 − a × (실제 인플레이션 − 예상 인플레이션)'],
      vs: [['SRPC **상의** 이동 | SRPC **의** 이동', '원인 | 총수요의 변화(통화 · 재정정책) | **예상 인플레이션** 변화, **공급 충격**', 'AD–AS 에서 | AD 이동 | SRAS 이동', '인플레이션과 실업 | 반대 방향 | 같은 방향(불리한 충격: 둘 다 ↑)'],
        ['SRPC | LRPC', '모양 | 우하향 | 수직', '이동 원인 | 예상 인플레이션, 공급 충격 | 자연실업률 변화(노동시장 정책)', 'AD–AS 의 짝 | SRAS | LRAS']],
      trap: ['확장정책으로 실업을 자연실업률 아래로 **계속** 둘 수 없음: 예상이 따라 올라 SRPC 가 위로 이동', '**희생비율**: 인플레이션을 1%p 낮추는 데 잃는 연간 산출의 %', '합리적 기대: 정책을 믿으면 예상이 빨리 내려가 희생이 작아짐', '화폐 증가율은 LRPC 를 옮기지 않음(화폐의 중립성)'] }
  };

  const en = {
    23: { t: 'GDP: what counts and what does not',
      core: ['**GDP** = the market value of all **final** goods and services produced within a country in a given period', '**Y = C + I + G + NX** · production = expenditure = income', '**GDP deflator** = nominal GDP ÷ real GDP × 100'],
      vs: [['Nominal GDP | Real GDP', 'Prices used | Current-year prices | Base-year prices', 'Rises when | Prices or output rise | Output rises only', 'Used for | Numerator of the deflator | Economic growth'],
        ['GDP | GNP', 'Counts by | Where it is produced (in the country) | Who produces it (nationals)', 'Income foreigners earn here | Included | Excluded']],
      trap: ['A new house is **investment I**, not consumption C', 'Unsold inventory is **I** in the year it is produced', '**Transfer payments** (unemployment benefits, pensions) are not in G and not in GDP', 'Imports: added in C, subtracted in NX, so **GDP is unchanged**', 'Stock and bond purchases, used goods and intermediate goods are not in GDP'] },
    24: { t: 'CPI and GDP deflator · nominal and real',
      core: ['**Inflation rate** = the percentage change in a price index (CPI or GDP deflator)', '**Real interest rate = nominal interest rate − inflation rate**', '**Amount today** = amount then × CPI today ÷ CPI then'],
      vs: [['GDP deflator | CPI', 'Prices of | All goods and services **produced** domestically | Goods and services consumers **buy**', 'Formula | Nominal GDP ÷ real GDP × 100 | Basket cost this year ÷ basket cost in base year × 100', 'Numerator | Current quantities × current prices | Fixed quantities × current prices', 'Denominator | Current quantities × base-year prices | Fixed quantities × base-year prices', 'Quantities (basket) | Change every year | Fixed', 'Imported consumer goods | Excluded | Included', 'Domestic machines · government purchases | Included | Excluded', 'Its rate of change | Inflation rate | Inflation rate'],
        ['Nominal interest rate | Real interest rate', 'Growth rate of | The number of dollars | Purchasing power', 'Known | When the contract is signed | After prices are observed']],
      trap: ['The CPI **overstates** the rise in the cost of living: substitution bias, new goods, quality change', 'The price **level** (index) is not the **inflation rate** (its change)', 'Inflation above expectations: **borrowers gain, lenders lose**', 'The real rate can be negative while the nominal rate is positive'] },
    25: { t: 'Productivity determines living standards',
      core: ['Living standards = **productivity Y/L** (output per worker)', '**Y = A · F(L, K, H, N)**', 'Determinants: physical capital K/L · human capital H/L · natural resources N/L · technological knowledge A'],
      vs: [['Diminishing returns | Constant returns to scale', 'What increases | **One** input only (e.g. K) | **All** inputs in the same proportion', 'Result | Each extra unit adds less output | Output rises in the same proportion'],
        ['Human capital H | Technological knowledge A', 'Meaning | Knowledge and skills workers have acquired | Society\'s understanding of how to produce', 'Analogy | Time spent reading the textbook | The textbook itself'],
        ['Foreign direct investment | Foreign portfolio investment', 'Operated by | Owned and operated by a foreign firm | Foreign money, operated by domestic firms']],
      trap: ['A higher saving rate raises growth **for a while**; the **level** of income stays higher', 'Catch-up: poor countries **can** grow faster; it is not guaranteed', 'Population growth: total GDP rises but capital per worker is diluted', 'If only L doubles, Y/L **falls**; if all inputs double, Y/L is unchanged'] },
    26: { t: 'Loanable funds: saving supplies, investment demands',
      core: ['In a closed economy **S = I**', '**National saving S** = private saving (Y − T − C) + public saving (T − G)', 'Supply = saving · demand = investment · price = **real interest rate r**'],
      vs: [['Supply shifts | Demand shifts', 'What changes | **Saving** | **Investment**', 'Examples | Saving incentives, budget deficit or surplus | Investment tax credit, profit expectations', 'A rightward shift | r ↓ · funds ↑ | r ↑ · funds ↑'],
        ['Shift of a curve | Movement along a curve', 'Cause | Anything other than r | A change in r'],
        ['Bond | Stock', 'Nature | A loan certificate (creditor) | An ownership share (shareholder)', 'Pays | Fixed interest | Dividends and capital gains']],
      trap: ['In economics **investment** is buying new capital goods. Buying stocks and bonds is **saving**', 'A budget deficit shifts **supply** left, not demand: r ↑, investment ↓ (**crowding out**)', 'National saving falls if public saving falls by more than private saving rises', 'T − G < 0 is a budget deficit; the accumulated total is government debt'] },
    28: { t: 'Unemployment: who is counted and why it exists',
      core: ['**Unemployment rate** = unemployed ÷ labor force × 100', '**Labor-force participation rate** = labor force ÷ adult population × 100', '**Natural rate** = frictional + structural unemployment (not zero)'],
      vs: [['Unemployed | Not in the labor force', 'Condition | No job and **looking** | Not looking', 'Examples | A graduate searching for work | Students, homemakers, retirees, discouraged workers'],
        ['Frictional | Structural', 'Cause | **Time to search** for a suitable job | **Too few jobs** (wage above equilibrium)', 'Linked to | Job search, unemployment insurance | Minimum wage, unions, efficiency wages', 'Duration | Short | Long'],
        ['Natural rate | Cyclical unemployment', 'Meaning | The long-run normal level | Deviation from the natural rate', 'Cause | Frictional and structural | The business cycle']],
      trap: ['More discouraged workers **lower** the unemployment rate (they leave the count)', 'Unemployment insurance **raises** frictional unemployment', 'A minimum wage causes unemployment only when it is **above** the equilibrium wage', 'The denominator is the **labor force**, not the adult population'] },
    29: { t: 'Money and banks: how the money supply changes',
      core: ['Functions of money: medium of exchange · unit of account · store of value', '**Money supply M = currency C + deposits D**', '**Money multiplier = 1 ÷ reserve ratio R**'],
      vs: [['Money | Wealth', 'Meaning | Assets used directly in transactions | All assets owned', 'Examples | Currency, demand deposits | Also stocks, bonds, houses'],
        ['Fed tool | Money supply', 'Open-market **purchase** | Reserves ↑ → money supply ↑', 'Reserve requirement ↑ | Multiplier ↓ → money supply ↓', 'Discount rate ↑ | Bank borrowing ↓ → money supply ↓', 'Interest on reserves ↑ | Excess reserves ↑ → money supply ↓'],
        ['Discount rate | Federal funds rate', 'Who lends to whom | The Fed to banks | Banks to banks', 'How it is set | Set by the Fed | Set in the market; the Fed sets a target']],
      trap: ['Credit cards are not money (they defer payment). Debit-card balances are deposits, so money', 'Bank lending raises the money supply but **not wealth** (assets and liabilities rise together)', 'With 100% reserves banks create no money', 'If banks hold excess reserves or people hold more currency, the actual multiplier is below 1/R'] },
    30: { t: 'Money and prices: in the long run money changes only prices',
      core: ['Value of money = **1/P**', '**M × V = P × Y** (quantity equation)', 'Long run: M ↑ → **P ↑ in proportion**; Y and real variables unchanged (monetary neutrality)', '**Fisher effect**: nominal interest rate = real interest rate + inflation rate'],
      vs: [['Nominal variables | Real variables', 'Measured in | Money | Physical units, purchasing power', 'Examples | Price level, nominal wage, nominal interest rate | Real GDP, real wage, real interest rate', 'Affected by M in the long run | Yes | No'],
        ['Money supply | Money demand', 'Set by | The central bank (vertical) | How much people want to hold', 'When prices rise | Unchanged | Rises (more money needed to transact)']],
      trap: ['Inflation does not by itself lower real incomes: nominal incomes rise too', 'Costs of inflation: shoeleather, menu costs, relative-price distortion, tax distortion, confusion, arbitrary redistribution', '**Inflation tax**: printing money taxes everyone who holds money', 'The Fisher effect holds for **expected** inflation, in the long run'] },
    31: { t: 'Open-economy basics: NX, NCO and exchange rates',
      core: ['**NX = NCO** (always)', '**S = I + NCO**', '**Real exchange rate = nominal exchange rate × domestic price ÷ foreign price**', 'Purchasing-power parity: nominal exchange rate = foreign price ÷ domestic price'],
      vs: [['Net exports NX | Net capital outflow NCO', 'Flow of | Goods and services | Assets', 'Formula | Exports − imports | Residents\' purchases of foreign assets − foreigners\' purchases of domestic assets', 'If positive | Trade surplus | Capital flows out (S > I)', 'If negative | Trade deficit | Capital flows in (S < I)'],
        ['Nominal exchange rate | Real exchange rate', 'Trades | Currency for currency | Goods for goods', 'Determines net exports | No | **Yes**'],
        ['Appreciation | Depreciation', 'Foreign currency per unit of domestic currency | Rises | Falls', 'Net exports | Fall | Rise']],
      trap: ['Trade deficit = NCO < 0 = capital inflow = saving below investment: four ways to say one thing', 'The exchange rate is quoted as **foreign currency per unit of domestic currency**: a higher number is an appreciation', 'PPP: the currency of the country with faster inflation **depreciates**', 'When foreigners buy domestic assets, NCO **falls**'] },
    32: { t: 'Open-economy theory: NCO links the two markets',
      core: ['Loanable funds: supply **S** · demand **I + NCO** · price **real interest rate r**', 'Foreign exchange: supply **NCO** · demand **NX** · price **real exchange rate E**', 'Link: a higher r lowers NCO, and NCO is the (vertical) supply in the foreign-exchange market'],
      vs: [['Movement **along** the NCO curve | **Shift** of the NCO curve', 'Cause | A change in the domestic **r** | A change in the **desire to hold foreign assets** at any r', 'Examples | Budget deficit, investment tax credit | Capital flight, political instability', 'Loanable-funds market | Demand curve unchanged; equilibrium r changes | Demand curve (I + NCO) shifts', 'Foreign-exchange market | Supply (vertical) shifts | Supply (vertical) shifts'],
        ['Larger budget deficit | Import quota or tariff | Capital flight', 'Where it starts | Loanable-funds supply ← | Currency demand → | NCO curve →', 'Real interest rate r | ↑ | Unchanged | ↑', 'NCO | ↓ | Unchanged | ↑', 'Real exchange rate E | Appreciates | Appreciates | Depreciates', 'Net exports NX | ↓ | Unchanged | ↑']],
      trap: ['Trade policy **does not change the trade balance**: NX = NCO = S − I is unchanged and the appreciation offsets it', 'Currency supply is vertical because NCO depends on **r**, not on the real exchange rate', 'Budget deficit → trade deficit (**twin deficits**): r ↑ → NCO ↓ → appreciation → NX ↓', 'Demand for loanable funds is **I + NCO**, not I alone'] },
    33: { t: 'AD–AS: which curve moves, and why',
      core: ['**AD slopes down** because of the wealth effect (C), the interest-rate effect (I) and the exchange-rate effect (NX)', '**LRAS is vertical**: natural output does not depend on the price level', '**SRAS slopes up**: output rises when prices are higher than expected', 'Long-run adjustment: expected prices change, SRAS shifts, output returns to its natural level'],
      vs: [['Shift of AD | Movement along AD', 'Cause | C, I, G or NX change for a reason **other than the price level** | A change in the **price level P**', 'Examples | Stock crash, tax cut, government purchases, money supply | Lower prices raise real wealth'],
        ['SRAS shifts alone | LRAS and SRAS shift together', 'Cause | Expected prices, temporary cost shocks (oil) | Changes in L, K, H, N, A', 'Natural output | Unchanged | Changes'],
        ['Demand shock | Supply shock', 'Prices and output | Move the **same** way | Move **opposite** ways', 'Adverse shock | P ↓ · Y ↓ | P ↑ · Y ↓ (stagflation)']],
      trap: ['A higher money supply **shifts** AD. The interest-rate effect explains movement along AD when prices change', 'In the long run a shift in AD changes **only prices**; output returns to its natural level', 'Offsetting an adverse supply shock with AD protects output but raises prices further', 'Higher expected prices shift SRAS **left**'] },
    35: { t: 'Phillips curve: a trade-off in the short run, none in the long run',
      core: ['**SRPC slopes down**: in the short run inflation ↑ ↔ unemployment ↓', '**LRPC is vertical**: long-run unemployment is the natural rate, whatever inflation is', 'Unemployment = natural rate − a × (actual inflation − expected inflation)'],
      vs: [['Movement **along** the SRPC | **Shift** of the SRPC', 'Cause | A change in aggregate demand (monetary, fiscal policy) | A change in **expected inflation**, a **supply shock**', 'In AD–AS | AD shifts | SRAS shifts', 'Inflation and unemployment | Move opposite ways | Move the same way (adverse shock: both ↑)'],
        ['SRPC | LRPC', 'Shape | Downward-sloping | Vertical', 'Shifts with | Expected inflation, supply shocks | The natural rate (labor-market policies)', 'Counterpart in AD–AS | SRAS | LRAS']],
      trap: ['Expansionary policy cannot keep unemployment below the natural rate **for long**: expectations rise and the SRPC shifts up', '**Sacrifice ratio**: percentage of a year\'s output lost to lower inflation by 1 point', 'Rational expectations: if policy is credible, expectations fall quickly and the sacrifice is smaller', 'Money growth does not move the LRPC (monetary neutrality)'] }
  };

  const D = KO ? ko : en;
  const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const fmt = (s) => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
  const cells = (s) => s.split(' | ').map((x) => x.trim());

  // 질문 · 답 장(keys-qa.js). 질문마다 답을 눌러 차례로 펼친다
  const QA = window.KX_QA && window.KX_QA[KO ? 'ko' : 'en'];
  const qtbl = (v) => { const h = cells(v[0]); return '<table class="kxt c' + h.length + '"><thead><tr><th></th>' + h.map((x) => '<th>' + fmt(x) + '</th>').join('') + '</tr></thead><tbody>' + v.slice(1).map((r) => { const c = cells(r); return '<tr><th>' + fmt(c[0]) + '</th>' + c.slice(1).map((x) => '<td>' + fmt(x) + '</td>').join('') + '</tr>'; }).join('') + '</tbody></table>'; };
  function qsheet(n, open) {
    const d = QA[n];
    return '<header class="kxh"><small>Ch' + n + ' · ' + UI.btn + '</small><h2 id="kxtt">' + fmt(d.t) + '</h2></header>' +
      '<ol class="kxq">' + d.q.map((x, i) => '<li' + (open ? ' class="op"' : '') + '><p class="qq">' + (x.w ? '<span class="qw">' + UI.essay + '</span>' : '') + fmt(x.q) + '</p>' +
        '<button type="button" class="qb" aria-expanded="' + !!open + '">' + (open ? UI.hide : UI.reveal) + '</button>' +
        '<div class="qa"' + (open ? '' : ' hidden') + '>' + (x.a ? '<ul>' + x.a.map((y) => '<li>' + fmt(y) + '</li>').join('') + '</ul>' : '') + (x.t ? qtbl(x.t) : '') + '</div></li>').join('') + '</ol>' +
      '<p class="kxall"><button type="button" class="qall">' + UI.all + '</button></p>';
  }

  function sheet(n, open) {
    if (QA && QA[n]) return qsheet(n, open);
    const d = D[n];
    const tbl = (v) => { const h = cells(v[0]); return '<table class="kxt c' + h.length + '"><thead><tr><th></th>' + h.map((x) => '<th>' + fmt(x) + '</th>').join('') + '</tr></thead><tbody>' + v.slice(1).map((r) => { const c = cells(r); return '<tr><th>' + fmt(c[0]) + '</th>' + c.slice(1).map((x) => '<td>' + fmt(x) + '</td>').join('') + '</tr>'; }).join('') + '</tbody></table>'; };
    return '<header class="kxh"><small>Ch' + n + ' · ' + UI.btn + '</small><h2 id="kxtt">' + fmt(d.t) + '</h2></header>' +
      '<div class="kxb"><section class="kxl"><h3>' + UI.core + '</h3><ol class="kxc">' + d.core.map((x) => '<li>' + fmt(x) + '</li>').join('') + '</ol>' +
      '<h3>' + UI.trap + '</h3><ul class="kxp">' + d.trap.map((x) => '<li>' + fmt(x) + '</li>').join('') + '</ul></section>' +
      '<section class="kxr">' + d.vs.map(tbl).join('') + '</section></div>';
  }

  let box = null, cur = 0, from = null, pushed = false;
  // 휴대폰 뒤로 가기: 열 때 기록을 하나 쌓아 두고, 뒤로 가기를 누르면 페이지 대신 정리 장을 닫는다
  window.addEventListener('popstate', () => { if (box && !box.hidden) { pushed = false; close(); } });
  function open(n, el) {
    if (!box) {
      box = document.createElement('div'); box.className = 'kx'; box.hidden = true;
      box.innerHTML = '<div class="kxs" role="dialog" aria-modal="true" aria-labelledby="kxtt" tabindex="-1"><div class="kxn"><button type="button" class="kxa" data-d="-1" aria-label="' + UI.prev + '">‹</button><button type="button" class="kxa" data-d="1" aria-label="' + UI.next + '">›</button><button type="button" class="kxx" aria-label="' + UI.close + '">×</button></div><div class="kxin"></div></div>';
      document.body.appendChild(box);
      box.addEventListener('click', (e) => {
        if (e.target === box || e.target.closest('.kxx')) return close();
        const qb = e.target.closest('.qb');
        if (qb) { const li = qb.parentNode, on = !li.classList.contains('op'); tog(li, on); if (on) { const nx = li.nextElementSibling; if (nx && !nx.classList.contains('op')) nx.querySelector('.qb').focus({ preventScroll: true }); } return; }
        const qa = e.target.closest('.qall');
        if (qa) { const ls = box.querySelectorAll('.kxq > li'), on = Array.prototype.some.call(ls, (x) => !x.classList.contains('op')); ls.forEach((x) => tog(x, on)); qa.textContent = on ? UI.fold : UI.all; return; }
        const a = e.target.closest('.kxa'); if (a) show(ORDER[(ORDER.indexOf(cur) + +a.getAttribute('data-d') + ORDER.length) % ORDER.length]);
      });
      document.addEventListener('keydown', (e) => {
        if (box.hidden) return;
        if (e.key === 'Escape') { e.preventDefault(); close(); }
        else if (e.key === 'ArrowRight') show(ORDER[(ORDER.indexOf(cur) + 1) % ORDER.length]);
        else if (e.key === 'ArrowLeft') show(ORDER[(ORDER.indexOf(cur) - 1 + ORDER.length) % ORDER.length]);
      });
    }
    from = el || null; box.hidden = false; document.documentElement.classList.add('kxon'); show(n); fit();
    if (!pushed) try { history.pushState({ kx: 1 }, '', location.href); pushed = true; } catch (e) { }
    box.querySelector('.kxs').focus();
  }
  // 높이: 모든 챕터의 정리 장을 한 번씩 그려 가장 긴 것에 맞추고 고정한다(넘기거나 바꿔도 창 크기 그대로)
  let fitW = 0;
  function fit(force) {
    const s = box.querySelector('.kxs'), inn = box.querySelector('.kxin'), w = window.innerWidth + 'x' + window.innerHeight;
    if (!force && fitW === w) return; fitW = w;
    const keep = inn.innerHTML; s.style.height = 'auto'; s.style.maxHeight = 'none';
    let m = 0; ORDER.forEach((n) => { if (!D[n] && !(QA && QA[n])) return; inn.innerHTML = sheet(n, true); m = Math.max(m, s.offsetHeight); });
    inn.innerHTML = keep; s.style.maxHeight = ''; s.style.height = Math.ceil(m) + 'px';
  }
  window.addEventListener('resize', () => { if (box && !box.hidden) fit(); });
  function tog(li, on) { li.classList.toggle('op', on); const b = li.querySelector('.qb'); b.setAttribute('aria-expanded', on); b.textContent = on ? UI.hide : UI.reveal; li.querySelector('.qa').hidden = !on; }
  function show(n) { cur = n; const s = box.querySelector('.kxin'); s.innerHTML = sheet(n); box.querySelector('.kxs').scrollTop = 0; }
  function close() {
    if (box.hidden) return;
    box.hidden = true; document.documentElement.classList.remove('kxon'); if (from && from.focus) from.focus();
    if (pushed) { pushed = false; history.back(); }
  }

  ORDER.forEach((n) => {
    const ch = document.getElementById('c' + n); if (!ch || !(D[n] || (QA && QA[n]))) return;
    // 요약 상자(.eq) 안 맨 아래, 오른쪽. 상자가 없으면 제목 아래
    const eq = ch.querySelector('.side .eq'), h = ch.querySelector('.side h2');
    const b = document.createElement('button'); b.type = 'button'; b.className = 'kxopen'; b.textContent = UI.btn + ' →';
    b.addEventListener('click', () => open(n, b));
    if (eq) { const w = document.createElement('div'); w.className = 'kxw'; w.appendChild(b); eq.appendChild(w); } else if (h) h.insertAdjacentElement('afterend', b);
  });
})();
