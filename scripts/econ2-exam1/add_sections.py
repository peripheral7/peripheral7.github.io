# Exam 1 챕터(Ch23–26) 탭 · 섹션과 Exam 선택 단추를 한·영 graphs 페이지에 넣는다. 한 번만 돌린다(이미 들어 있으면 그만둔다).
import io, re, sys
ROOT = 'public/econ2/graphs/'

def sec(ko):
    T = (lambda k, e: k) if ko else (lambda k, e: e)
    again = T('다시 누르면 풀림', 'click again to clear')
    def panel(pid, fid, title_small, title, eq, oid, oh, plid, hidden=False):
        return f'''    <div class="panel" id="{pid}"{' hidden' if hidden else ''}>
      <div class="fig"><div class="bankfig" id="{fid}"></div><div class="sitline"></div><p class="rsent auto"></p></div>
      <div class="side">
        <h2><small>{title_small}</small>{title}</h2>
        <div class="eq">
{eq}
        </div>
        <div class="opts" id="{oid}"><h3>{oh} <small>· {again}</small></h3><ul></ul></div>
      </div>
      <div class="player" id="{plid}"></div>
    </div>
'''
    eq23c = T('''          <span class="f">Y = C + I + G + NX</span>
          <small>GDP = 한 나라 안에서 일정 기간에 생산한 모든 <b>최종</b> 재화 · 서비스의 시장가치. 중간재, 중고품, 이전지출은 들어가지 않습니다. 새 주택과 재고 증가는 <b>투자 I</b>, 수입품은 C · I · G 에 들어간 만큼 NX 에서 빠집니다.</small>
          <details class="drop">
            <summary><span>GDP 가 재지 못하는 것</span></summary>
            <p>가사노동, 지하경제, 여가, 환경의 질, 소득 분배. 자가 주택은 <mark><b>귀속임대료</b></mark>를 소비 C 에 넣습니다.</p>
          </details>''', '''          <span class="f">Y = C + I + G + NX</span>
          <small>GDP = the market value of all <b>final</b> goods and services produced within a country in a given period. Intermediate goods, used goods and transfer payments are left out. New housing and inventory build-up are <b>investment I</b>; imports enter C, I or G and are subtracted again in NX.</small>
          <details class="drop">
            <summary><span>What GDP leaves out</span></summary>
            <p>Housework, the underground economy, leisure, environmental quality, the distribution of income. Owner-occupied housing enters C as <mark><b>imputed rent</b></mark>.</p>
          </details>''')
    eq23r = T('''          <span class="f">명목 GDP = 올해 가격 × 올해 생산량</span>
          <span class="f">실질 GDP = 기준연도 가격 × 올해 생산량</span>
          <span class="f">GDP 디플레이터 = <span class="fr"><span>명목 GDP</span><span>실질 GDP</span></span> × 100</span>
          <small>명목 GDP 는 가격과 생산량이 함께 움직이고, 실질 GDP 는 생산량만 따라갑니다. <b>실질 GDP 증가율 = 경제성장률</b>, <b>디플레이터 변화율 = 물가상승률</b>. 기준연도에는 명목 = 실질, 디플레이터 = 100.</small>''',
        '''          <span class="f">Nominal GDP = current prices × current output</span>
          <span class="f">Real GDP = base-year prices × current output</span>
          <span class="f">GDP deflator = <span class="fr"><span>Nominal GDP</span><span>Real GDP</span></span> × 100</span>
          <small>Nominal GDP moves with both prices and output; real GDP follows output only. <b>Growth of real GDP = economic growth</b>, <b>percentage change in the deflator = inflation</b>. In the base year nominal = real and the deflator is 100.</small>''')
    eq24c = T('''          <span class="f">CPI = <span class="fr"><span>올해 바구니 비용</span><span>기준연도 바구니 비용</span></span> × 100</span>
          <span class="f">물가상승률 = CPI 의 변화율</span>
          <small>CPI 는 소비자가 사는 <b>고정된 바구니</b>의 비용, GDP 디플레이터는 <b>국내에서 생산한 모든</b> 재화 · 서비스의 가격. 수입 소비재는 CPI 에만, 국내산 자본재는 디플레이터에만 들어갑니다.</small>
          <details class="drop">
            <summary><span>CPI 가 생계비 상승을 과대평가하는 이유</span></summary>
            <p><mark><b>대체 편향</b></mark>(비싸진 것을 덜 삼), <b>신상품 등장</b>(선택 폭 확대), <b>측정되지 않은 품질 향상</b>.</p>
          </details>''', '''          <span class="f">CPI = <span class="fr"><span>Basket cost this year</span><span>Basket cost in base year</span></span> × 100</span>
          <span class="f">Inflation rate = percentage change in the CPI</span>
          <small>The CPI prices a <b>fixed basket</b> bought by consumers; the GDP deflator prices <b>everything produced domestically</b>. Imported consumer goods affect only the CPI; domestically made capital goods affect only the deflator.</small>
          <details class="drop">
            <summary><span>Why the CPI overstates the cost of living</span></summary>
            <p><mark><b>Substitution bias</b></mark> (people buy less of what got dearer), <b>new goods</b> (more choice), <b>unmeasured quality change</b>.</p>
          </details>''')
    eq24a = T('''          <span class="f">실질이자율 = 명목이자율 − 물가상승률</span>
          <span class="f">오늘 가치 = 과거 금액 × <span class="fr"><span>오늘의 물가</span><span>과거의 물가</span></span></span>
          <small>명목이자율은 돈의 액수가, 실질이자율은 <b>구매력</b>이 늘어나는 속도입니다. 물가상승률이 예상보다 높으면 실질이자율이 낮아져 채무자가 이득을 보고 채권자가 손해를 봅니다.</small>''',
        '''          <span class="f">Real interest rate = nominal interest rate − inflation rate</span>
          <span class="f">Today's dollars = amount then × <span class="fr"><span>Price level today</span><span>Price level then</span></span></span>
          <small>The nominal rate tells how fast the number of dollars grows; the real rate tells how fast <b>purchasing power</b> grows. Higher-than-expected inflation lowers the real rate: borrowers gain and lenders lose.</small>''')
    eq25 = T('''          <span class="f">Y = A · F(L, K, H, N)</span>
          <span class="f">Y/L = A · F(1, K/L, H/L, N/L)</span>
          <small>생활수준은 <b>생산성 Y/L</b> 이 정합니다. 생산성은 근로자 1인당 물적자본 K/L, 인적자본 H/L, 자연자원 N/L 과 기술 A 가 정합니다. 자본에는 <b>수확 체감</b>이 있어 K/L 이 낮은 나라가 더 빨리 성장합니다(따라잡기 효과).</small>
          <details class="drop">
            <summary><span>성장을 높이는 정책</span></summary>
            <p>저축 · 투자 장려, 해외 투자 유치, 교육, 보건 · 영양, 재산권 보호와 정치 안정, 자유무역, 연구개발.</p>
            <p>인구 증가의 세 가지 효과: 자연자원 부담, <mark><b>자본 희석</b></mark>(K/L 감소), 기술 진보 촉진.</p>
          </details>''', '''          <span class="f">Y = A · F(L, K, H, N)</span>
          <span class="f">Y/L = A · F(1, K/L, H/L, N/L)</span>
          <small>Living standards depend on <b>productivity Y/L</b>, which depends on physical capital per worker K/L, human capital per worker H/L, natural resources per worker N/L and technological knowledge A. Capital has <b>diminishing returns</b>, so countries with low K/L grow faster (the catch-up effect).</small>
          <details class="drop">
            <summary><span>Policies that raise growth</span></summary>
            <p>Saving and investment, investment from abroad, education, health and nutrition, property rights and political stability, free trade, research and development.</p>
            <p>Three effects of population growth: stretching natural resources, <mark><b>diluting the capital stock</b></mark> (lower K/L), promoting technological progress.</p>
          </details>''')
    eq26 = T('''        <span class="f">S = I (폐쇄경제)</span>
        <span class="f">S = (Y − T − C) + (T − G)</span>
        <small>국민저축 = 민간저축 (Y − T − C) + 정부저축 (T − G). T − G &lt; 0 이면 재정적자. 대부자금 <b>공급은 저축</b>, <b>수요는 투자</b>, 가격은 실질이자율 r. 저축을 바꾸는 정책은 공급곡선을, 투자를 바꾸는 정책은 수요곡선을 옮깁니다.</small>
        <details class="drop">
          <summary><span>구축효과 (Crowding out)</span></summary>
          <p>재정적자 → 국민저축 감소 → 대부자금 공급 감소 → r 상승 → <mark><b>민간투자 감소</b></mark>. 적자가 줄어도 T − G 가 음수이면 여전히 적자이고 정부부채는 계속 늡니다.</p>
        </details>''', '''        <span class="f">S = I (closed economy)</span>
        <span class="f">S = (Y − T − C) + (T − G)</span>
        <small>National saving = private saving (Y − T − C) + public saving (T − G). T − G &lt; 0 is a budget deficit. <b>Saving supplies</b> loanable funds, <b>investment demands</b> them, and the price is the real interest rate r. Policies that change saving shift supply; policies that change investment shift demand.</small>
        <details class="drop">
          <summary><span>Crowding out</span></summary>
          <p>Budget deficit → national saving falls → supply of loanable funds falls → r rises → <mark><b>private investment falls</b></mark>. A smaller deficit is still a deficit while T − G is negative, so government debt keeps rising.</p>
        </details>''')
    out = f'''  <section class="ch tabbed" id="c23" aria-label="{T('Ch23 국민소득', 'Ch23 GDP')}">
    <div class="sub" role="tablist" aria-label="GDP"><button role="tab" data-sub="c">{T('지출 항목', 'Components')}</button><button role="tab" data-sub="r">{T('명목 · 실질', 'Nominal · Real')}</button></div>
''' + panel('p23c', 'f23', "Ch23 Measuring a Nation's Income", T('GDP 의 지출 항목', 'Components of GDP'), eq23c, 'o23c', T('거래', 'Transactions'), 'pl23c') \
    + panel('p23r', 'x23', 'Ch23 Real versus Nominal GDP', T('명목 GDP · 실질 GDP', 'Nominal and real GDP'), eq23r, 'o23r', T('사건', 'Cases'), 'pl23r', True) + f'''  </section>

  <section class="ch tabbed" id="c24" aria-label="{T('Ch24 생계비 측정', 'Ch24 Cost of Living')}">
    <div class="sub" role="tablist" aria-label="CPI"><button role="tab" data-sub="c">CPI</button><button role="tab" data-sub="a">{T('물가 보정', 'Correcting for inflation')}</button></div>
''' + panel('p24c', 'f24', 'Ch24 Measuring the Cost of Living', T('소비자물가지수 CPI', 'Consumer price index'), eq24c, 'o24c', T('사건', 'Cases'), 'pl24c') \
    + panel('p24a', 'x24', 'Ch24 Correcting Economic Variables for Inflation', T('실질이자율 · 금액 환산', 'Real interest rate · dollar figures'), eq24a, 'o24a', T('사건', 'Cases'), 'pl24a', True) + f'''  </section>

  <section class="ch" id="c25" aria-label="{T('Ch25 생산과 성장', 'Ch25 Production and Growth')}">
    <div class="fig"><div class="bankfig" id="f25"></div><div class="sitline"></div><p class="rsent auto"></p></div>
    <div class="side">
      <h2><small>Ch25 Production and Growth</small>{T('생산성과 성장', 'Productivity and growth')}</h2>
      <div class="eq">
{eq25}
      </div>
      <div class="opts" id="o25"><h3>{T('사건', 'Cases')} <small>· {again}</small></h3><ul></ul></div>
    </div>
    <div class="player" id="pl25"></div>
  </section>

  <section class="ch" id="c26" aria-label="{T('Ch26 대부자금시장', 'Ch26 Loanable Funds')}">
    <div class="fig">
      <div class="stage" id="plot26"></div>
      <div class="sitline"></div><p class="rsent auto"></p>
    </div>
    <div class="side">
      <h2><small>Ch26 Saving, Investment, and the Financial System</small>{T('대부자금시장', 'Market for loanable funds')}</h2>
      <div class="eq">
{eq26}
      </div>
      <div class="opts" data-o="S"><h3>{T('공급 이동', 'Supply shifts')} <small>· {T('저축', 'saving')}</small></h3><ul></ul></div>
      <div class="opts" data-o="D"><h3>{T('수요 이동', 'Demand shifts')} <small>· {T('투자', 'investment')}</small></h3><ul></ul></div>
    </div>
    <div class="player" id="pl26"></div>
  </section>

'''
    return out

CSS = '''  /* Exam 선택 단추(exam1.js): 고른 Exam 의 챕터 탭만 보인다 */
  .exs{display:flex;gap:2px;padding:2px;border:1.5px solid var(--line);border-radius:9px;flex:none}
  .exs button{border:0;border-radius:6px;padding:4px 12px;background:none;font:inherit;font-size:13.5px;font-weight:700;color:var(--soft);cursor:pointer;white-space:nowrap}
  .exs button[aria-pressed="true"]{background:var(--ink);color:#fff}
  .exs button:focus-visible{outline:2px solid var(--blue);outline-offset:1px}
  .tabs button[hidden]{display:none}
  .eqrow.e5{grid-template-columns:1fr auto 1fr auto 1fr auto 1fr auto 1fr;max-width:900px}
  .eqrow.e2x{max-width:720px}
  .bankfig.e1 .term span{font-size:clamp(15px,2.8cqi,24px)}
  .bankfig.e1 .term b{font-size:15px}
  .bankfig.e1{gap:14px}
  @media (max-width:900px){.bankfig.e1 .term span{font-size:13.5px}.bankfig.e1 .term i{font-size:10px}.bankfig.e1 .term b{font-size:12px;white-space:normal}.eqrow.e5{gap:2px 2px}.eqrow.e5 .kop{font-size:16px}}
'''

for f, ko in (('index.html', True), ('en/index.html', False)):
    p = ROOT + f
    s = io.open(p, encoding='utf-8', newline='').read()
    if 'id="c23"' in s: print(f, 'already'); continue
    nl = '\r\n' if '\r\n' in s else '\n'
    T = (lambda k, e: k) if ko else (lambda k, e: e)
    # 탭: Exam 꼬리표 · 구분선을 없애고 data-ex 를 붙인다
    a, b = s.index('<nav class="tabs"'), s.index('</nav>')
    nav = s[a:b]
    nav = re.sub(r'\s*<span class="tsep"[^>]*></span>', '', nav)
    nav = re.sub(r'[ \t]*<span class="tgl"[^>]*>[^<]*</span>\r?\n?', '', nav)
    for ch in ('29', '30', '33', '28'): nav = nav.replace('data-ch="ch%s"' % ch, 'data-ex="2" data-ch="ch%s"' % ch)
    for ch in ('35', '31', '32'): nav = nav.replace('data-ch="ch%s"' % ch, 'data-ex="3" data-ch="ch%s"' % ch)
    first = nav.index('<button')
    e1 = ''.join('<button role="tab" data-ex="1" data-ch="ch%s">%s</button>\n    ' % (c, t) for c, t in (
        ('23', T('Ch23 GDP', 'Ch23 GDP')), ('24', T('Ch24 CPI', 'Ch24 CPI')), ('25', T('Ch25 생산과 성장', 'Ch25 Growth')), ('26', T('Ch26 대부자금', 'Ch26 Loanable Funds'))))
    nav = nav[:first] + e1 + nav[first:]
    exs = '<div class="exs" role="group" aria-label="Exam"><button type="button" data-ex="1">Exam 1</button><button type="button" data-ex="2">Exam 2</button><button type="button" data-ex="3">Exam 3</button></div>\n  '
    s = s[:a] + exs + nav + s[b:]
    m = s.index('<main>') + len('<main>')
    s = s[:m] + '\n' + sec(ko) + s[m:].lstrip('\r\n').join(['', '']) if False else s[:m] + '\n' + sec(ko) + s[m:].lstrip('\r\n')
    s = s.replace('class="bankfig" id="f23"', 'class="bankfig e1" id="f23"').replace('class="bankfig" id="x23"', 'class="bankfig e1" id="x23"')
    for i in ('f24', 'x24', 'f25'): s = s.replace('class="bankfig" id="%s"' % i, 'class="bankfig e1" id="%s"' % i)
    k = s.index('</style>')
    s = s[:k] + CSS + s[k:]
    s = re.sub(r'(<script src="/econ2/graphs/exam3\.js[^"]*"></script>)', r'<script src="/econ2/graphs/exam1.js?v=20261209a"></script>\n\1', s)
    s = s.replace('\r\n', '\n').replace('\n', nl)
    io.open(p, 'w', encoding='utf-8', newline='').write(s)
    print(f, 'ok')
