/*
  ECON II Interactive — 핵심 정리(Key points)의 질문과 답. keys.js 보다 먼저 읽힌다. 한·영 두 판이 함께 쓴다.
  챕터마다 질문 5개: 헷갈리는 개념을 맞대 보는 질문 · 정책 선택 질문, 마지막은 서술형(w: true).
  a: 답 줄(**굵게**), t: 비교표(첫 줄 머리글 '왼쪽 | 오른쪽', 다음 줄부터 '항목 | 왼쪽 값 | 오른쪽 값').
*/
window.KX_QA = {
  ko: {
    23: { t: 'GDP: 무엇을 세고 무엇을 세지 않는가', q: [
      { q: '가계가 ① 새로 지은 아파트를 사고 ② 수입 와인을 사고, 정부가 ③ 실업급여를 지급했다. 각각 C · I · G · NX 와 GDP 는?',
        t: ['구성 요소 | GDP', '① 새 아파트 | **I ↑** (주택 구입은 소비가 아니라 투자) | ↑', '② 수입 와인 | C ↑ · **NX ↓** | **그대로**', '③ 실업급여 | 이전지출: G 에도 들어가지 않음 | **그대로**'] },
      { q: '올해 만든 자동차가 안 팔리고 재고로 남았다가 이듬해에 팔렸다. 어느 해의 GDP 에 들어가나?',
        a: ['올해: 재고 증가 = **재고투자 I ↑** → 생산한 해의 GDP ↑', '이듬해: C ↑ · I ↓(재고 감소) → **GDP 그대로**', 'GDP 는 **생산한 해**에 센다'] },
      { q: '명목 GDP 가 10% 늘었다. 생산이 10% 늘었다고 할 수 있나?',
        a: ['아니다. 명목 GDP = 올해 가격 × 올해 수량이라 **가격만 올라도** 커진다', '생산의 변화는 기준연도 가격으로 잰 **실질 GDP** 로 본다', 'GDP 디플레이터 = 명목 GDP ÷ 실질 GDP × 100'],
        t: ['명목 GDP | 실질 GDP', '쓰는 가격 | 올해 가격 | 기준연도 가격', '커지는 이유 | 가격 또는 생산량 | 생산량만'] },
      { q: '한국에서 일하는 외국인 근로자의 소득, 해외 공장에서 한국 기업이 번 이익은 한국의 GDP · GNP 중 어디에 들어가나?',
        t: ['GDP (어디서) | GNP (누가)', '국내 외국인 근로자 소득 | 들어감 | 빠짐', '한국 기업의 해외 공장 이익 | 빠짐 | 들어감'] },
      { w: true, q: 'GDP 가 높으면 경제적 후생도 높다고 할 수 있는지 논하라.',
        a: ['**좋은 지표인 이유**: 1인당 GDP 가 높은 나라일수록 기대수명 · 교육 · 생활여건이 대체로 좋다', '**빠지는 것**: 여가, 가사노동 같은 비시장 활동, 환경의 질, 소득 분배, 지하경제', '**결론**: 후생과 밀접하지만 완전한 척도는 아니다'] }
    ] },
    24: { t: 'CPI 와 GDP 디플레이터 · 명목과 실질', q: [
      { q: '수입 승용차 값이 오르면, 국내에서 만든 공장 기계 값이 오르면 CPI 와 GDP 디플레이터는?',
        t: ['CPI | GDP 디플레이터', '재는 가격 | 소비자가 **사는** 것 | 국내에서 **생산한** 것', '수입 승용차 값 ↑ | **↑** | 그대로', '국내 공장 기계 값 ↑ | 그대로 | **↑**'] },
      { q: 'CPI 가 생계비 상승을 과대평가하는 이유 세 가지는?',
        a: ['**대체 편향**: 비싸진 품목을 덜 사는데 CPI 는 바구니를 고정', '**신상품 등장**: 선택의 폭이 넓어져 돈의 가치가 커지는 것을 반영 못 함', '**품질 변화**: 품질이 좋아진 만큼 실제 값은 덜 오른 것'] },
      { q: '명목이자율 5%, 물가상승률 2% 이다. 실질이자율은? 실제 물가상승률이 예상보다 높으면 누가 이득인가?',
        a: ['**실질이자율 = 5% − 2% = 3%**', '명목이자율은 계약 때 정해지므로, 물가가 예상보다 더 오르면 실질이자율 ↓', '→ **채무자 이득 · 채권자 손해**'] },
      { q: '1970년 임금 $100, 1970년 CPI 40, 오늘 CPI 320. 오늘 돈으로 얼마인가?',
        a: ['오늘 가치 = 당시 금액 × 오늘 CPI ÷ 당시 CPI', '= $100 × 320 ÷ 40 = **$800**'] },
      { w: true, q: '연금을 CPI 에 연동해 올려 주면 연금 수령자의 실질소득은 어떻게 되는지 설명하라.',
        a: ['CPI 는 생계비 상승을 **과대평가**한다(대체 편향 · 신상품 · 품질 변화)', '따라서 CPI 만큼 올린 연금은 실제 생계비보다 더 많이 오른다', '→ 수령자의 **실질소득이 조금씩 늘어나고**, 그만큼 재정 부담이 커진다'] }
    ] },
    25: { t: '생산성이 생활수준을 정한다', q: [
      { q: '생산성(Y/L)을 정하는 네 가지는? 인적자본과 기술지식은 어떻게 다른가?',
        a: ['1인당 **물적자본 K/L** · **인적자본 H/L** · **자연자원 N/L** · **기술지식 A**'],
        t: ['인적자본 H | 기술지식 A', '뜻 | 근로자가 익힌 지식 · 기술 | 사회가 아는 생산 방법', '비유 | 교과서를 읽은 시간 | 교과서 자체'] },
      { q: '저축률을 높이면 성장률이 영원히 높아지나?',
        a: ['아니다. 자본에는 **수확 체감**이 있어 자본이 쌓일수록 추가 산출이 줄어든다', '성장률은 **한동안만** 높아지고, 소득 **수준**은 높아진 채로 유지된다'] },
      { q: '근로자 L 만 2배가 되면, 모든 투입(L · K · H · N)이 2배가 되면 Y/L 은?',
        t: ['L 만 2배 | 모든 투입 2배', 'Y | 2배보다 적게 ↑ | 2배 (규모에 대한 수익 불변)', 'Y/L | **↓** (1인당 자본 감소) | **그대로**'] },
      { q: '가난한 나라와 부유한 나라가 투자를 같은 만큼 늘리면 어느 쪽 성장률이 더 오르나?',
        a: ['**가난한 나라**: 자본이 적어 추가 자본의 산출이 크다(따라잡기 효과)', '더 빨리 성장할 **수 있다**는 뜻이지 저절로 따라잡는다는 보장은 아니다'] },
      { w: true, q: '정부가 장기 성장을 높이려고 쓸 수 있는 정책 세 가지를 설명하라.',
        a: ['**저축 · 투자 장려**: 자본 축적 → K/L ↑ (수확 체감이 있으므로 효과는 점점 작아짐)', '**교육 · 건강 투자**: 인적자본 H/L ↑', '**재산권 · 정치 안정 · 자유무역 · 연구개발 지원**: 투자 유인과 기술지식 A ↑', '외국인 투자 허용도 자본과 기술을 들여오는 방법'] }
    ] },
    26: { t: '대부자금시장: 저축이 공급, 투자가 수요', q: [
      { q: '주식이나 채권을 사는 것은 경제학에서 투자인가?',
        a: ['아니다. 경제학의 **투자는 새 자본재(공장 · 기계 · 주택) 구매**', '주식 · 채권 구매는 금융시장에서의 **저축**: 대부자금의 **공급** 쪽'] },
      { q: '재정적자가 커지면 대부자금시장의 어느 곡선이 움직이나?',
        a: ['정부저축(T − G) ↓ → 국민저축 ↓ → **공급곡선 ←** (수요가 아님)', '실질이자율 r ↑ → 투자 ↓: **구축효과**'] },
      { q: '저축 세제 혜택과 투자세액공제는 어떻게 다른가?',
        t: ['저축 세제 혜택 | 투자세액공제', '움직이는 곡선 | 공급 → | 수요 →', '실질이자율 r | ↓ | ↑', '대부자금 거래량 | ↑ | ↑'] },
      { q: '감세로 민간저축이 100 늘고 정부저축이 150 줄면 국민저축은?',
        a: ['국민저축 = 민간저축 + 정부저축 = +100 − 150 = **−50**', '→ 공급곡선 ←, r ↑, 투자 ↓'] },
      { w: true, q: '정부가 투자를 늘리려 할 때 쓸 수 있는 정책과 각각이 실질이자율에 주는 영향을 논하라.',
        a: ['**저축 유인(세제 혜택)**: 공급 → → r ↓ → 투자 ↑ (곡선상 이동)', '**투자세액공제**: 수요 → → 투자 ↑, 그러나 r ↑', '**재정적자 축소**: 정부저축 ↑ → 공급 → → r ↓ → 투자 ↑ (구축효과의 반대)', '저축 유인과 투자세액공제를 함께 쓰면 거래량은 확실히 늘고 r 의 방향은 크기에 달려 있다'] }
    ] },
    28: { t: '실업: 누가 실업자이고 왜 생기는가', q: [
      { q: '경기침체로 구직을 포기한 사람(구직단념자)이 늘면 실업률과 경제활동참가율은?',
        a: ['구직단념자는 실업자에서 **비경제활동인구**로 빠진다', '→ 실업률 **↓** (일자리 사정은 나빠졌는데도) · 경제활동참가율 **↓**'] },
      { q: '마찰적 실업과 구조적 실업은 어떻게 다른가?',
        t: ['마찰적 실업 | 구조적 실업', '원인 | 맞는 일자리를 **찾는 시간** | 일자리 **수가 부족**', '관련 | 직업 탐색, 실업보험 | 최저임금, 노동조합, 효율임금', '기간 | 짧음 | 김'] },
      { q: '최저임금을 올리면 언제 실업이 생기나?',
        a: ['최저임금이 **균형임금보다 높을 때만**: 노동 공급 > 노동 수요', '숙련도가 낮은 근로자 · 10대처럼 균형임금이 낮은 집단에 영향이 크다'] },
      { q: '실업보험을 늘리면 실업률은?',
        a: ['구직을 덜 서두르게 되어 **마찰적 실업 ↑**', '대신 자신에게 맞는 일자리를 찾을 시간이 생겨 일자리 연결이 나아질 수 있다'] },
      { w: true, q: '자연실업률이 0 이 될 수 없는 이유를 설명하라.',
        a: ['**마찰적 실업**: 근로자와 일자리가 서로를 찾는 데 시간이 걸린다(산업 간 수요 변화, 정보 부족)', '**구조적 실업**: 최저임금 · 노동조합 · 효율임금 때문에 임금이 균형보다 높아 일자리 수가 부족하다', '두 원인 모두 경기와 무관하게 늘 있어 장기 평균 실업률이 0 보다 크다'] }
    ] },
    29: { t: '화폐와 은행: 통화량은 어떻게 늘고 주는가', q: [
      { q: 'Fed 가 채권 $100 을 사는 것(본원통화 공급)과 가계가 갖고 있던 현금 $100 을 예금하는 것은 통화량에 어떻게 다른가? (지급준비율 10%, 은행은 초과 준비금 없음, 사람들은 현금 대신 예금 보유)',
        t: ['Fed 채권 매입 $100 | 가계가 현금 $100 예금', '본원통화 | **+$100** (새 돈) | **그대로** (현금 → 지급준비금)', '처음 통화량 | +$100 (채권 판 사람의 예금) | 그대로 (현금 −100 · 예금 +100)', '은행이 빌려줄 수 있는 돈 | $90 | $90', '최대 통화량 변화 | **+$1,000** | **+$900**'] },
      { q: '지급준비율을 10% 에서 20% 로 올리면? (지급준비금 $100)',
        a: ['통화승수 1/R: 10 → **5**', '통화량: $100 × 10 = $1,000 → $100 × 5 = **$500**'] },
      { q: '은행 자산이 $1,000, 자본이 $50 이다. 레버리지 비율은? 자산 가치가 5% 떨어지면?',
        a: ['레버리지 비율 = 자산 ÷ 자본 = 1,000 ÷ 50 = **20**', '자산 5% 하락 = −$50 → **자본 0** (부채는 그대로이므로 손실은 모두 자본에서)', '레버리지가 클수록 작은 손실에도 은행이 지급불능이 되기 쉽다'] },
      { q: '신용카드는 화폐인가? 은행 대출은 부를 늘리나?',
        a: ['신용카드는 **화폐가 아님**: 지급을 미루는 수단. 직불카드 잔액은 예금이라 화폐', '은행 대출은 통화량을 늘리지만 **부는 늘리지 않음**: 차입자의 자산(예금)과 부채가 함께 는다'] },
      { w: true, q: 'Fed 가 통화량을 정확히 통제하기 어려운 이유를 설명하라.',
        a: ['통화량은 Fed 만이 아니라 **가계와 은행의 선택**에도 달려 있다', '**가계가 현금을 더 보유**하면 예금 → 대출 → 예금의 연쇄가 줄어 승수 ↓', '**은행이 초과 준비금을 더 쌓으면** 대출이 줄어 승수 ↓ (2008년 이후처럼)', '그래서 실제 승수는 1/R 보다 작고 때에 따라 변한다'] }
    ] },
    30: { t: '화폐와 물가: 장기에는 돈이 물가만 바꾼다', q: [
      { q: '장기에 통화량이 2배가 되면 물가 · 화폐가치 · 실질 GDP 는?',
        t: ['장기 변화', '물가 P | **2배**', '화폐가치 1/P | **절반**', '실질 GDP · 실질임금 · 실질이자율 | **그대로** (화폐의 중립성)'] },
      { q: 'M × V = P × Y 에서 통화량이 5% 늘고 V 는 그대로, 실질 GDP 가 2% 늘면 물가는?',
        a: ['증가율로 쓰면 %ΔM + %ΔV = %ΔP + %ΔY', '5% + 0 = %ΔP + 2% → **물가 약 3% ↑**'] },
      { q: '통화증가율이 높아져 인플레이션이 오르면 명목이자율과 실질이자율은? (장기)',
        a: ['**피셔효과**: 명목이자율 = 실질이자율 + 물가상승률', '인플레이션 ↑ → **명목이자율이 같은 만큼 ↑**, 실질이자율은 그대로'] },
      { q: '예상된 인플레이션과 예상 못한 인플레이션의 비용은 어떻게 다른가?',
        t: ['예상된 인플레이션 | 예상 못한 인플레이션', '비용 | 구두창 · 메뉴 비용 · 상대가격 왜곡 · 세금 왜곡 · 계산의 혼란 | 위 비용에 더해 **채권자 → 채무자로 부의 재분배**', '계약 | 미리 반영 | 반영 못 함'] },
      { w: true, q: '초인플레이션이 왜 생기는지 설명하라.',
        a: ['정부가 지출을 세금이나 차입으로 메우지 못해 **돈을 찍어** 조달한다', '통화량이 빠르게 늘면 장기에 물가도 같은 비율로 오른다(화폐수량설)', '돈을 찍어 쓰는 것은 화폐를 가진 모든 사람에게 걷는 **인플레이션 조세**', '→ 화폐 발행을 멈추면(재정 개혁) 초인플레이션도 멈춘다'] }
    ] },
    31: { t: '개방경제의 기본: NX 와 NCO, 환율', q: [
      { q: 'NX = NCO 는 왜 항상 성립하나?',
        a: ['수출로 받은 외화는 그대로 외국 자산(외화 · 외국 채권)이 된다: NX ↑ 와 NCO ↑ 가 **같은 거래의 양면**', '예: 미국 기업이 비행기를 일본에 팔고 엔을 받음 → 수출 ↑(NX ↑), 엔 보유(NCO ↑)'] },
      { q: '국민저축이 국내투자보다 크면 NCO 와 NX 는?',
        a: ['**S = I + NCO** → S > I 이면 **NCO > 0** (자본이 밖으로)', 'NX = NCO 이므로 **NX > 0 (무역흑자)**'],
        t: ['NX · NCO > 0 | NX · NCO < 0', '무역 | 흑자 | 적자', '자본 | 밖으로 나감 | 들어옴', '저축과 투자 | S > I | S < I'] },
      { q: '명목환율과 실질환율 중 순수출을 정하는 것은?',
        a: ['**실질환율** = 명목환율 × 국내 물가 ÷ 외국 물가: 우리 재화와 외국 재화의 교환 비율', '실질환율 ↑(절상) → 우리 재화가 상대적으로 비쌈 → **NX ↓**'] },
      { q: '한국 물가가 미국보다 빨리 오르면 구매력평가(PPP)로 원화는?',
        a: ['PPP: 명목환율 = 외국 물가 ÷ 국내 물가', '국내 물가가 더 빨리 오르면 원화 1단위로 받는 달러 ↓ → **원화 절하**'] },
      { w: true, q: '무역적자는 항상 나쁜가? 원인에 따라 논하라.',
        a: ['무역적자 = NCO < 0 = 외국 자본 유입 = **저축 < 투자**', '**투자가 늘어서** 생긴 적자: 외국 자본으로 생산적인 투자를 하는 것이라 장래 생산이 늘 수 있다', '**저축이 줄어서**(재정적자 · 소비 증가) 생긴 적자: 해외 부채만 쌓여 장래 소득을 갚는 데 써야 하므로 우려할 만하다', '→ 적자 자체보다 그 **원인**이 중요하다'] }
    ] },
    32: { t: '개방경제 이론: NCO 가 두 시장을 잇는다', q: [
      { q: 'NCO 를 바꾸는 내부 요인과 외부 요인은? (곡선상의 이동 vs 곡선의 이동)',
        t: ['내부 요인: 곡선**상의** 이동 | 외부 요인: 곡선**의** 이동', '원인 | 국내 **실질이자율 r** 의 변화 | r 과 무관한 **해외자산 선호**의 변화', '예 | 재정적자, 투자세액공제 | 자본도피, 정치 불안', '대부자금시장 | NCO 곡선 그대로, r 이 바뀜 | 수요(I + NCO) 가 이동'] },
      { q: '재정적자가 커지면 r · NCO · 실질환율 · NX 는?',
        a: ['국민저축 ↓ → 대부자금 공급 ← → **r ↑**', 'r ↑ → **NCO ↓** → 외환시장 공급(NCO) ← → **실질환율 절상**', '→ **NX ↓**: 재정적자가 무역적자를 부른다(쌍둥이 적자)'] },
      { q: '수입 쿼터나 관세를 두면 무역수지가 개선되나?',
        a: ['수입 ↓ → 외환 **수요 →** → 실질환율 **절상** → 수출 ↓', 'r · NCO 가 그대로이므로 **NX = NCO 도 그대로**: 무역수지는 바뀌지 않고 무역량만 준다'] },
      { q: '자본도피가 일어나면 r · 실질환율 · NX 는?',
        a: ['NCO 곡선 → → 대부자금 수요 → → **r ↑**', '외환 공급(NCO) → → **실질환율 절하** → **NX ↑**', '1997년 한국, 1994년 멕시코가 예'] },
      { w: true, q: '재정적자 확대 · 수입 쿼터 · 자본도피가 두 시장에 주는 영향을 비교하라.',
        t: ['재정적자 확대 | 수입 쿼터 · 관세 | 자본도피', '처음 바뀌는 곳 | 대부자금 공급 ← | 외환 수요 → | NCO 곡선 →', '실질이자율 r | ↑ | 그대로 | ↑', 'NCO | ↓ | 그대로 | ↑', '실질환율 | 절상 | 절상 | 절하', 'NX | ↓ | 그대로 | ↑'] }
    ] },
    33: { t: 'AD–AS: 어느 곡선이, 왜 움직이는가', q: [
      { q: '통화량 증가와 물가 하락은 둘 다 이자율을 낮춘다. 그런데 왜 하나는 AD 의 이동이고 하나는 AD 곡선상의 이동인가?',
        t: ['AD 곡선의 이동 | AD 곡선상의 이동', '원인 | **물가 이외**의 이유 (통화량 ↑, G ↑, 감세, 주가) | **물가 P** 의 변화', '예 | 통화량 ↑ → r ↓ → I ↑ | P ↓ → 필요한 화폐 ↓ → r ↓ → I ↑ (이자율효과)'] },
      { q: '주가 폭락으로 소비가 줄어 경기침체가 왔다. 어떤 정책을 쓸 수 있고, 정책이 없으면 어떻게 되나?',
        a: ['AD ← → 단기에 **Y ↓ · P ↓**', '**통화정책**: 통화량 ↑(금리 ↓) → 투자 ↑ → AD → 로 되돌림', '**재정정책**: 정부 구매 G ↑ 또는 감세 → AD →', '**정책이 없으면**: 예상물가 ↓ → 임금 · 비용 ↓ → SRAS → → 장기에 Y* 로 돌아가지만 P 는 더 낮고 시간이 걸림'] },
      { q: '유가가 급등했다(불리한 공급 충격). 정책 당국의 선택지는?',
        t: ['AD 를 늘려 수용 | 정책 대응 없음', '산출 | 빨리 Y* 로 회복 | 한동안 낮음(스태그플레이션)', '물가 | **더 오름** | 비용이 내려가며 원래 수준으로', 'SRAS | 그대로 높은 자리 | 서서히 → 로 복귀'] },
      { q: '수요 충격과 공급 충격은 물가와 산출을 어떻게 움직이나?',
        t: ['수요 충격 (AD) | 공급 충격 (SRAS)', '물가와 산출 | **같은** 방향 | **반대** 방향', '불리한 충격 | P ↓ · Y ↓ | P ↑ · Y ↓'] },
      { w: true, q: '통화량 증가가 단기와 장기에 산출과 물가에 주는 영향을 AD–AS 로 설명하라.',
        a: ['**단기**: 통화량 ↑ → r ↓ → I ↑ → AD → → Y ↑ · P ↑ (SRAS 를 따라)', '**조정**: 물가가 예상보다 높음 → 예상물가 · 임금 ↑ → SRAS ←', '**장기**: Y 는 자연산출량 Y* 로 돌아가고 **P 만 오른다**(LRAS 수직, 화폐의 중립성)'] }
    ] },
    35: { t: '필립스곡선: 단기에는 상충, 장기에는 없음', q: [
      { q: 'SRPC 상의 이동과 SRPC 의 이동은 무엇이 다른가?',
        t: ['SRPC **상의** 이동 | SRPC **의** 이동', '원인 | 총수요 변화 (통화 · 재정정책) | **예상 인플레이션** 변화, **공급 충격**', 'AD–AS 에서 | AD 이동 | SRAS 이동', '인플레이션과 실업 | 반대 방향 | 같은 방향으로 나빠질 수 있음'] },
      { q: '실업률은 자연실업률인데 인플레이션이 너무 높다. 어떤 정책을 써야 하고 대가는?',
        a: ['**긴축 통화정책**(통화증가율 ↓) 또는 긴축 재정 → AD ←', '단기: SRPC 를 따라 인플레이션 ↓, **실업 ↑** (희생비율)', '예상 인플레이션이 내려가면 SRPC 가 아래로 이동 → 실업은 자연실업률로 돌아가고 인플레이션만 낮아짐'] },
      { q: '유가가 급등하면 SRPC 는? Fed 의 선택지는?',
        a: ['SRPC **위로 이동**: 같은 실업률에서 인플레이션 ↑ (인플레이션 · 실업 모두 나빠짐)', '**AD 를 줄이면**: 인플레이션은 덜 오르지만 실업이 더 ↑', '**AD 를 늘려 수용하면**: 실업은 덜 오르지만 인플레이션이 더 ↑ → 예상 인플레이션이 굳을 위험'] },
      { q: '확장 통화정책으로 실업률을 자연실업률 아래로 계속 둘 수 있나?',
        a: ['단기에는 SRPC 를 따라 실업 ↓ · 인플레이션 ↑', '사람들이 높은 인플레이션을 예상하게 되면 SRPC 가 위로 이동 → 실업은 자연실업률로 돌아가고 **인플레이션만 높아짐**', '장기 필립스곡선은 **자연실업률에서 수직**(자연율 가설)'] },
      { w: true, q: '인플레이션을 낮출 때 희생비율을 줄이는 방법을 합리적 기대와 함께 설명하라.',
        a: ['**희생비율**: 인플레이션을 1%p 낮추는 데 잃는 연간 산출의 %', '**합리적 기대**: 사람들이 정책을 보고 예상을 바로 바꾼다면, 믿을 만한 디스인플레이션 발표에 예상 인플레이션이 빨리 ↓ → SRPC 가 빨리 아래로 → 실업 증가가 작다', '따라서 **정책의 신뢰성**이 핵심', '현실: 1980년대 초 볼커의 디스인플레이션은 실업이 크게 올랐다 — 처음엔 정책을 믿지 않았기 때문으로 해석'] }
    ] }
  },
  en: {
    23: { t: 'GDP: what counts and what does not', q: [
      { q: 'A household ① buys a newly built apartment and ② buys imported wine, and the government ③ pays unemployment benefits. What happens to C, I, G, NX and GDP?',
        t: ['Components | GDP', '① New apartment | **I ↑** (new housing is investment, not consumption) | ↑', '② Imported wine | C ↑ · **NX ↓** | **Unchanged**', '③ Unemployment benefits | A transfer payment: not in G | **Unchanged**'] },
      { q: 'A car built this year stays unsold in inventory and is sold next year. Which year\'s GDP counts it?',
        a: ['This year: inventory rises = **inventory investment I ↑** → GDP ↑ in the year it is produced', 'Next year: C ↑ · I ↓ (inventory falls) → **GDP unchanged**', 'GDP counts goods in **the year they are produced**'] },
      { q: 'Nominal GDP rose 10%. Did production rise 10%?',
        a: ['Not necessarily. Nominal GDP = current prices × current quantities, so it rises **even if only prices rise**', 'Changes in production are measured by **real GDP** at base-year prices', 'GDP deflator = nominal GDP ÷ real GDP × 100'],
        t: ['Nominal GDP | Real GDP', 'Prices used | Current-year prices | Base-year prices', 'Rises when | Prices or output rise | Output rises only'] },
      { q: 'Where do the income of foreign workers employed in Korea and the profits of a Korean firm\'s factory abroad go: Korea\'s GDP or GNP?',
        t: ['GDP (where) | GNP (who)', 'Foreign workers\' income in Korea | Included | Excluded', 'Profits of a Korean factory abroad | Excluded | Included'] },
      { w: true, q: 'Discuss whether a higher GDP means higher economic well-being.',
        a: ['**Why it is a good measure**: countries with higher GDP per person tend to have longer life expectancy, more education and better living conditions', '**What it leaves out**: leisure, non-market work such as home production, environmental quality, the distribution of income, the underground economy', '**Conclusion**: closely related to well-being but not a perfect measure'] }
    ] },
    24: { t: 'CPI and GDP deflator · nominal and real', q: [
      { q: 'What happens to the CPI and the GDP deflator if the price of imported cars rises? If the price of domestically made factory machines rises?',
        t: ['CPI | GDP deflator', 'Prices of | What consumers **buy** | What is **produced** domestically', 'Imported cars cost more | **↑** | Unchanged', 'Domestic factory machines cost more | Unchanged | **↑**'] },
      { q: 'Name three reasons the CPI overstates the rise in the cost of living.',
        a: ['**Substitution bias**: people buy less of what became expensive, but the CPI keeps the basket fixed', '**Introduction of new goods**: more choice raises the value of a dollar, which the CPI misses', '**Unmeasured quality change**: better quality means the true price rose less'] },
      { q: 'The nominal interest rate is 5% and inflation is 2%. What is the real interest rate? If inflation turns out higher than expected, who gains?',
        a: ['**Real interest rate = 5% − 2% = 3%**', 'The nominal rate is fixed in the contract, so higher-than-expected inflation lowers the real rate', '→ **Borrowers gain, lenders lose**'] },
      { q: 'A wage of $100 in 1970, CPI 40 in 1970 and 320 today. What is it worth in today\'s dollars?',
        a: ['Value today = amount then × CPI today ÷ CPI then', '= $100 × 320 ÷ 40 = **$800**'] },
      { w: true, q: 'Explain what happens to retirees\' real income if pensions are indexed to the CPI.',
        a: ['The CPI **overstates** the rise in the cost of living (substitution bias, new goods, quality change)', 'So a pension raised by the CPI rises faster than the true cost of living', '→ Retirees\' **real income rises slowly over time**, and the fiscal cost grows'] }
    ] },
    25: { t: 'Productivity determines living standards', q: [
      { q: 'What four things determine productivity (Y/L)? How does human capital differ from technological knowledge?',
        a: ['**Physical capital K/L** · **human capital H/L** · **natural resources N/L** · **technological knowledge A**'],
        t: ['Human capital H | Technological knowledge A', 'Meaning | Knowledge and skills workers have acquired | Society\'s understanding of how to produce', 'Analogy | Time spent reading the textbook | The textbook itself'] },
      { q: 'Does a higher saving rate raise the growth rate forever?',
        a: ['No. Capital has **diminishing returns**: as capital piles up, each extra unit adds less output', 'Growth is higher **for a while**; the **level** of income stays higher'] },
      { q: 'What happens to Y/L if only workers L double? If all inputs (L, K, H, N) double?',
        t: ['Only L doubles | All inputs double', 'Y | Rises, but less than double | Doubles (constant returns to scale)', 'Y/L | **Falls** (less capital per worker) | **Unchanged**'] },
      { q: 'A poor and a rich country raise investment by the same amount. Whose growth rate rises more?',
        a: ['**The poor country**: with little capital, extra capital adds a lot of output (catch-up effect)', 'It **can** grow faster; catching up is not guaranteed'] },
      { w: true, q: 'Explain three policies a government can use to raise long-run growth.',
        a: ['**Encourage saving and investment**: capital accumulation → K/L ↑ (the effect fades because of diminishing returns)', '**Education and health**: human capital H/L ↑', '**Property rights, political stability, free trade, support for research**: incentives to invest and technological knowledge A ↑', 'Allowing foreign investment also brings in capital and technology'] }
    ] },
    26: { t: 'Loanable funds: saving supplies, investment demands', q: [
      { q: 'Is buying stocks or bonds investment in economics?',
        a: ['No. In economics **investment is buying new capital goods** (factories, machines, housing)', 'Buying stocks and bonds is **saving** through financial markets: the **supply** side of loanable funds'] },
      { q: 'Which curve in the loanable-funds market moves when the budget deficit grows?',
        a: ['Public saving (T − G) ↓ → national saving ↓ → **supply shifts left** (not demand)', 'Real interest rate r ↑ → investment ↓: **crowding out**'] },
      { q: 'How do a tax incentive for saving and an investment tax credit differ?',
        t: ['Saving incentive | Investment tax credit', 'Curve that moves | Supply → | Demand →', 'Real interest rate r | ↓ | ↑', 'Quantity of loanable funds | ↑ | ↑'] },
      { q: 'A tax cut raises private saving by 100 and lowers public saving by 150. What happens to national saving?',
        a: ['National saving = private + public saving = +100 − 150 = **−50**', '→ Supply shifts left, r ↑, investment ↓'] },
      { w: true, q: 'Discuss policies that raise investment and the effect of each on the real interest rate.',
        a: ['**Saving incentives**: supply → → r ↓ → investment ↑ (movement along demand)', '**Investment tax credit**: demand → → investment ↑, but r ↑', '**Smaller budget deficit**: public saving ↑ → supply → → r ↓ → investment ↑ (the reverse of crowding out)', 'Using both a saving incentive and a tax credit surely raises the quantity; the direction of r depends on the sizes'] }
    ] },
    28: { t: 'Unemployment: who is counted and why it exists', q: [
      { q: 'In a recession more people give up looking for work (discouraged workers). What happens to the unemployment rate and the participation rate?',
        a: ['Discouraged workers move from unemployed to **not in the labor force**', '→ The unemployment rate **falls** (even though jobs got scarcer) · the participation rate **falls**'] },
      { q: 'How does frictional unemployment differ from structural unemployment?',
        t: ['Frictional | Structural', 'Cause | **Time to search** for a suitable job | **Too few jobs**', 'Linked to | Job search, unemployment insurance | Minimum wage, unions, efficiency wages', 'Duration | Short | Long'] },
      { q: 'When does a higher minimum wage cause unemployment?',
        a: ['**Only when it is above the equilibrium wage**: labor supplied > labor demanded', 'The effect is largest for groups with low equilibrium wages, such as less-skilled workers and teenagers'] },
      { q: 'What does more generous unemployment insurance do to unemployment?',
        a: ['People search less urgently, so **frictional unemployment rises**', 'On the other hand, the extra time can lead to better job matches'] },
      { w: true, q: 'Explain why the natural rate of unemployment cannot be zero.',
        a: ['**Frictional unemployment**: it takes time for workers and jobs to find each other (shifts in demand across industries, imperfect information)', '**Structural unemployment**: minimum wages, unions and efficiency wages keep wages above equilibrium, so there are too few jobs', 'Both exist whatever the business cycle, so long-run average unemployment is above zero'] }
    ] },
    29: { t: 'Money and banks: how the money supply changes', q: [
      { q: 'How do these differ for the money supply: the Fed buying $100 of bonds (new monetary base) versus a household depositing $100 of cash it already held? (Reserve ratio 10%, no excess reserves, people hold deposits rather than cash)',
        t: ['Fed buys $100 of bonds | Household deposits $100 of cash', 'Monetary base | **+$100** (new money) | **Unchanged** (currency → reserves)', 'Money supply at first | +$100 (the seller\'s deposit) | Unchanged (currency −100 · deposits +100)', 'Bank can lend | $90 | $90', 'Maximum change in money supply | **+$1,000** | **+$900**'] },
      { q: 'The reserve ratio rises from 10% to 20% with reserves of $100. What happens?',
        a: ['Money multiplier 1/R: 10 → **5**', 'Money supply: $100 × 10 = $1,000 → $100 × 5 = **$500**'] },
      { q: 'A bank has assets of $1,000 and capital of $50. What is its leverage ratio? What if its assets lose 5% of their value?',
        a: ['Leverage ratio = assets ÷ capital = 1,000 ÷ 50 = **20**', 'A 5% fall in assets = −$50 → **capital 0** (liabilities do not change, so the loss comes out of capital)', 'The higher the leverage, the easier a small loss makes the bank insolvent'] },
      { q: 'Is a credit card money? Does bank lending create wealth?',
        a: ['A credit card is **not money**: it defers payment. A debit-card balance is a deposit, so it is money', 'Bank lending raises the money supply but **not wealth**: the borrower\'s assets (deposits) and debts rise together'] },
      { w: true, q: 'Explain why the Fed cannot control the money supply precisely.',
        a: ['The money supply depends on the **choices of households and banks**, not only on the Fed', 'If **households hold more currency**, the deposit → loan → deposit chain shrinks and the multiplier falls', 'If **banks hold more excess reserves**, lending falls and the multiplier falls (as after 2008)', 'So the actual multiplier is smaller than 1/R and changes over time'] }
    ] },
    30: { t: 'Money and prices: in the long run money changes only prices', q: [
      { q: 'If the money supply doubles, what happens in the long run to the price level, the value of money and real GDP?',
        t: ['Long-run change', 'Price level P | **Doubles**', 'Value of money 1/P | **Halves**', 'Real GDP, real wage, real interest rate | **Unchanged** (monetary neutrality)'] },
      { q: 'In M × V = P × Y, money grows 5%, V is constant and real GDP grows 2%. What happens to prices?',
        a: ['In growth rates: %ΔM + %ΔV = %ΔP + %ΔY', '5% + 0 = %ΔP + 2% → **prices rise about 3%**'] },
      { q: 'Faster money growth raises inflation. What happens to the nominal and real interest rates in the long run?',
        a: ['**Fisher effect**: nominal interest rate = real interest rate + inflation', 'Inflation ↑ → **the nominal rate rises one for one**; the real rate is unchanged'] },
      { q: 'How do the costs of expected and unexpected inflation differ?',
        t: ['Expected inflation | Unexpected inflation', 'Costs | Shoeleather, menu costs, relative-price distortion, tax distortion, confusion | The same, plus **redistribution of wealth from lenders to borrowers**', 'Contracts | Already account for it | Cannot account for it'] },
      { w: true, q: 'Explain why hyperinflation happens.',
        a: ['The government cannot pay for its spending with taxes or borrowing, so it **prints money**', 'When money grows fast, prices in the long run rise in proportion (quantity theory)', 'Printing money is an **inflation tax** on everyone who holds money', '→ When money printing stops (fiscal reform), hyperinflation stops'] }
    ] },
    31: { t: 'Open-economy basics: NX, NCO and exchange rates', q: [
      { q: 'Why does NX = NCO always hold?',
        a: ['Foreign currency earned by exporting becomes a foreign asset (foreign currency, foreign bonds): NX ↑ and NCO ↑ are **two sides of the same transaction**', 'Example: a U.S. firm sells a plane to Japan for yen → exports ↑ (NX ↑), holds yen (NCO ↑)'] },
      { q: 'National saving exceeds domestic investment. What are NCO and NX?',
        a: ['**S = I + NCO** → if S > I, **NCO > 0** (capital flows out)', 'NX = NCO, so **NX > 0 (trade surplus)**'],
        t: ['NX · NCO > 0 | NX · NCO < 0', 'Trade | Surplus | Deficit', 'Capital | Flows out | Flows in', 'Saving and investment | S > I | S < I'] },
      { q: 'Which determines net exports: the nominal or the real exchange rate?',
        a: ['**The real exchange rate** = nominal rate × domestic price ÷ foreign price: the rate at which our goods trade for foreign goods', 'Real exchange rate ↑ (appreciation) → our goods are relatively more expensive → **NX ↓**'] },
      { q: 'Korean prices rise faster than U.S. prices. What does purchasing-power parity say about the won?',
        a: ['PPP: nominal exchange rate = foreign price ÷ domestic price', 'Faster domestic inflation → fewer dollars per won → **the won depreciates**'] },
      { w: true, q: 'Is a trade deficit always bad? Discuss by its cause.',
        a: ['Trade deficit = NCO < 0 = capital inflow = **saving < investment**', 'A deficit from **higher investment**: foreign capital funds productive investment, which can raise future output', 'A deficit from **lower saving** (budget deficits, more consumption): only foreign debt piles up, to be repaid out of future income, which is a concern', '→ What matters is the **cause**, not the deficit itself'] }
    ] },
    32: { t: 'Open-economy theory: NCO links the two markets', q: [
      { q: 'What are the internal and external factors that change NCO? (movement along vs shift of the curve)',
        t: ['Internal: movement **along** the curve | External: **shift** of the curve', 'Cause | A change in the domestic **real interest rate r** | A change in the **desire to hold foreign assets** at any r', 'Examples | Budget deficit, investment tax credit | Capital flight, political instability', 'Loanable-funds market | NCO curve stays; r changes | Demand (I + NCO) shifts'] },
      { q: 'The budget deficit grows. What happens to r, NCO, the real exchange rate and NX?',
        a: ['National saving ↓ → loanable-funds supply ← → **r ↑**', 'r ↑ → **NCO ↓** → currency supply (NCO) ← → **real exchange rate appreciates**', '→ **NX ↓**: a budget deficit brings a trade deficit (twin deficits)'] },
      { q: 'Does an import quota or tariff improve the trade balance?',
        a: ['Imports ↓ → currency **demand →** → real exchange rate **appreciates** → exports ↓', 'r and NCO are unchanged, so **NX = NCO is unchanged**: the trade balance stays the same; only the volume of trade falls'] },
      { q: 'What does capital flight do to r, the real exchange rate and NX?',
        a: ['NCO curve → → loanable-funds demand → → **r ↑**', 'Currency supply (NCO) → → **real exchange rate depreciates** → **NX ↑**', 'Examples: Korea in 1997, Mexico in 1994'] },
      { w: true, q: 'Compare the effects of a larger budget deficit, an import quota and capital flight on the two markets.',
        t: ['Larger budget deficit | Import quota or tariff | Capital flight', 'Where it starts | Loanable-funds supply ← | Currency demand → | NCO curve →', 'Real interest rate r | ↑ | Unchanged | ↑', 'NCO | ↓ | Unchanged | ↑', 'Real exchange rate | Appreciates | Appreciates | Depreciates', 'NX | ↓ | Unchanged | ↑'] }
    ] },
    33: { t: 'AD–AS: which curve moves, and why', q: [
      { q: 'More money and a lower price level both lower the interest rate. Why is one a shift of AD and the other a movement along it?',
        t: ['Shift of AD | Movement along AD', 'Cause | A reason **other than the price level** (money ↑, G ↑, tax cut, stock prices) | A change in the **price level P**', 'Example | Money ↑ → r ↓ → I ↑ | P ↓ → less money needed → r ↓ → I ↑ (interest-rate effect)'] },
      { q: 'A stock-market crash cuts consumption and causes a recession. What policies can be used, and what happens without them?',
        a: ['AD ← → in the short run **Y ↓ · P ↓**', '**Monetary policy**: money supply ↑ (interest rate ↓) → investment ↑ → AD back to the right', '**Fiscal policy**: government purchases G ↑ or a tax cut → AD →', '**Without policy**: expected prices ↓ → wages and costs ↓ → SRAS → → back to Y* in the long run, at a lower P and after some time'] },
      { q: 'Oil prices spike (an adverse supply shock). What are the policymakers\' options?',
        t: ['Accommodate: raise AD | No policy response', 'Output | Back to Y* quickly | Low for a while (stagflation)', 'Prices | **Rise further** | Return as costs come down', 'SRAS | Stays up | Slowly shifts back right'] },
      { q: 'How do demand shocks and supply shocks move prices and output?',
        t: ['Demand shock (AD) | Supply shock (SRAS)', 'Prices and output | Move the **same** way | Move **opposite** ways', 'Adverse shock | P ↓ · Y ↓ | P ↑ · Y ↓'] },
      { w: true, q: 'Use AD–AS to explain the short-run and long-run effects of an increase in the money supply on output and prices.',
        a: ['**Short run**: money ↑ → r ↓ → I ↑ → AD → → Y ↑ · P ↑ (along SRAS)', '**Adjustment**: prices are higher than expected → expected prices and wages ↑ → SRAS ←', '**Long run**: output returns to the natural level Y* and **only P is higher** (vertical LRAS, monetary neutrality)'] }
    ] },
    35: { t: 'Phillips curve: a trade-off in the short run, none in the long run', q: [
      { q: 'How does a movement along the SRPC differ from a shift of the SRPC?',
        t: ['Movement **along** the SRPC | **Shift** of the SRPC', 'Cause | A change in aggregate demand (monetary, fiscal policy) | A change in **expected inflation**, a **supply shock**', 'In AD–AS | AD shifts | SRAS shifts', 'Inflation and unemployment | Move opposite ways | Can both get worse'] },
      { q: 'Unemployment is at the natural rate but inflation is too high. Which policy should be used, and at what cost?',
        a: ['**Contractionary monetary policy** (slower money growth) or contractionary fiscal policy → AD ←', 'Short run: along the SRPC inflation ↓ and **unemployment ↑** (the sacrifice ratio)', 'As expected inflation falls the SRPC shifts down → unemployment returns to the natural rate with lower inflation'] },
      { q: 'What does an oil-price spike do to the SRPC? What are the Fed\'s options?',
        a: ['The SRPC **shifts up**: higher inflation at every unemployment rate (both get worse)', '**Reduce AD**: inflation rises less, but unemployment rises more', '**Accommodate with more AD**: unemployment rises less, but inflation rises more → risk that expected inflation stays high'] },
      { q: 'Can expansionary monetary policy keep unemployment below the natural rate for good?',
        a: ['In the short run, along the SRPC: unemployment ↓ · inflation ↑', 'Once people expect higher inflation the SRPC shifts up → unemployment returns to the natural rate and **only inflation is higher**', 'The long-run Phillips curve is **vertical at the natural rate** (natural-rate hypothesis)'] },
      { w: true, q: 'Explain, with rational expectations, how the sacrifice ratio of a disinflation can be reduced.',
        a: ['**Sacrifice ratio**: the percentage of a year\'s output lost to cut inflation by 1 point', '**Rational expectations**: if people update expectations as soon as they see policy, a credible disinflation lowers expected inflation quickly → the SRPC shifts down quickly → unemployment rises little', 'So **credibility** is the key', 'In practice: Volcker\'s disinflation in the early 1980s raised unemployment a lot, often read as people not believing the policy at first'] }
    ] }
  }
};
