/*
  ECON II Interactive — Exam 1 챕터 (Ch23 GDP · Ch24 물가지수 · Ch25 생산과 성장 · Ch26 저축 · 투자 · 대부자금시장).
  app.js 보다 먼저 읽힌다. exam3.js 와 같은 방식으로 window.E2_EXT 에 챕터 함수를 넣는다.
  Ch23 · 24 · 25 는 식 칸(term)이 단계마다 바뀌는 그림, Ch26 은 대부자금시장 그래프.
  한·영 두 판이 이 파일 하나를 함께 쓰고, 글자는 <html lang> 으로 고른다.
*/
(function () {
  'use strict';
  const EXT = (window.E2_EXT = window.E2_EXT || []);
  const SL = 0.85;
  const pcs = (s) => String(s).split(' → ').map((t) => t.trim()).filter(Boolean);
  const atOf = (s, re) => Math.max(0, pcs(s).findIndex((p) => re.test(p)));

  /* 식 칸 그림 공통: 사건을 고르면 그 사건의 식 묶음(eq)만 보이고, 단계마다 칸 아래 글자가 바뀐다 */
  function eqKit(A) {
    const $ = A.$, $$ = A.$$, EN = A.lang === 'en', T = (k, e) => (EN ? e : k);
    const term = (k, ko, en) => '<div class="term" data-k="' + k + '"><i>' + (EN ? '' : en) + '</i><span>' + (EN ? en : ko) + '<b></b></span></div>';
    // Y = C + I + G + NX: 큰 글자는 기호, 이름은 위 작은 글씨
    const lt = (k, ko, en) => '<div class="term sy" data-k="' + k + '" title="' + (EN ? en : ko) + '"><i>' + (EN ? en : ko) + '</i><span>' + k + '<b></b></span></div>';
    // 기호 칸: 큰 글자는 기호, 이름은 위 작은 글씨, 마우스를 올리면 전체 이름
    const sym = (k, s, ko, en) => '<div class="term sy" data-k="' + k + '" title="' + (EN ? en : ko) + '"><i>' + (EN ? en : ko) + '</i><span>' + s + '<b></b></span></div>';
    const op = (s) => '<span class="kop">' + s + '</span>';
    const frac = (top, bot) => '<div class="frac"><div class="fn">' + top + '</div><div class="fbar"></div><div class="fd">' + bot + '</div></div>';
    const blk = (id, html) => '<div class="eqblk" data-eq="' + id + '">' + html + '</div>';
    const only = (host, eq) => $$('.eqblk', host).forEach((b) => { b.hidden = !!eq && eq.indexOf(b.getAttribute('data-eq')) < 0; });
    function paint(host, st, hi) {
      $$('.term', host).forEach((t) => {
        const k = t.getAttribute('data-k'), v = st[k], b = $('b', t);
        if (v == null) { b.className = ''; b.textContent = ''; }
        else if (typeof v === 'number') { b.className = v > 0 ? 'up' : v < 0 ? 'dn' : ''; b.textContent = v > 0 ? '▲' : v < 0 ? '▼' : T('그대로', 'same'); /* 화살표만(증가 · 감소 글자 없이) */ }
        else { b.className = /▲/.test(v) ? 'up' : /▼/.test(v) ? 'dn' : ''; b.textContent = v; }
        t.classList.toggle('pulse', (hi || []).indexOf(k) >= 0);
      });
    }
    function mkBeats(host, ev) {
      let st = {};
      return ev.steps.map((s) => {
        st = Object.assign({}, st, s.set);
        const snap = Object.assign({}, st);
        return { g: ev.t, ev: ev.t, sit: ev.t, k: s.k, t: s.t || '', rs: s.rs, run: () => paint(host, snap, Object.keys(s.set)), wait: 1.6 };
      });
    }
    function wire(opts, list, pl, host) {
      A.list($(opts), list, (i) => { paint(host, {}, []); if (i < 0) { pl.clear(); only(host, null); } else { only(host, list[i].eq); pl.load(mkBeats(host, list[i])); } });
      paint(host, {}, []);
    }
    // 하위 탭 두 개(a · b)를 가진 챕터
    function subs(n, keys) {
      let cur = keys[0];
      function showSub(v, push) {
        if (keys.indexOf(v) < 0) v = cur;
        cur = v;
        $$('#c' + n + ' .sub button').forEach((b) => b.setAttribute('aria-selected', String(b.getAttribute('data-sub') === v)));
        keys.forEach((k) => { $('#p' + n + k).hidden = k !== v; });
        if (push) { history.replaceState(null, '', '#ch' + n + (v === keys[0] ? '' : '-' + v)); A.alignTabs(); }
      }
      $$('#c' + n + ' .sub button').forEach((b) => b.addEventListener('click', () => showSub(b.getAttribute('data-sub'), true)));
      showSub(cur, false);
      return showSub;
    }
    return { $, $$, EN, T, term, lt, sym, op, frac, blk, wire, subs };
  }

  /* ============================ Ch23 국민소득 (GDP) ============================ */
  EXT.push(function ch23(A) {
    if (!A.$('#c23')) return null;
    const K = eqKit(A), $ = K.$, T = K.T, term = K.term, lt = K.lt, sym = K.sym, op = K.op, frac = K.frac, blk = K.blk;
    $('#f23').innerHTML =
      blk('y', '<div class="eqrow e5">' + lt('Y', '국내총생산', 'GDP') + op('=') + lt('C', '소비', 'Consumption') + op('+') + lt('I', '투자', 'Investment') + op('+') + lt('G', '정부구매', 'Gov. purchases') + op('+') + lt('NX', '순수출', 'Net exports') + '</div>');
    $('#x23').innerHTML =
      blk('n', '<div class="eqrow e2x e2p">' + op('(') + sym('P', 'P<sub>t</sub>', '올해 가격', 'Current-year prices') + op('×') + sym('Q', 'Q<sub>t</sub>', '올해 생산량', 'Current-year output') + op(')') + op('=') + sym('N', 'GDP', '명목 GDP', 'Nominal GDP') + '</div>' +
        '<div class="eqrow e2x e2p">' + op('(') + sym('P0', 'P<sub>0</sub>', '기준연도 가격', 'Base-year prices') + op('×') + sym('Q2', 'Q<sub>t</sub>', '올해 생산량', 'Current-year output') + op(')') + op('=') + sym('R', 'GDP', '실질 GDP', 'Real GDP') + '</div>') +
      blk('d', '<div class="eqrow fr">' + frac(sym('N2', 'GDP', '명목 GDP', 'Nominal GDP'), sym('R2', 'GDP', '실질 GDP', 'Real GDP')) + op('× 100 =') + term('D', 'GDP 디플레이터', 'GDP deflator') + '</div>');
    const up = (k, t, rs) => ({ set: { Y: 1 }, k: 'GDP ↑', t: t || '', rs: 'GDP ↑' });
    const COMP = [
      { t: T('가계가 국내에서 만든 새 자동차 구매', 'A household buys a new domestically made car'), dir: 'r', eq: ['y'], steps: [
        { set: { C: 1 }, k: 'C ↑', t: T('가계의 재화 · 서비스 지출 = 소비', 'household spending on goods and services = consumption'), rs: 'C ↑' }, up()] },
      { t: T('가계가 새로 지은 아파트 구매', 'A household buys a newly built apartment'), dir: 'r', eq: ['y'], steps: [
        { set: { I: 1, C: 0 }, k: 'I ↑', t: T('새 주택 구매는 소비가 아니라 투자', 'new housing counts as investment, not consumption'), rs: 'I ↑' }, up()] },
      { t: T('올해 만든 자동차가 팔리지 않고 재고로 남음', 'Cars built this year stay unsold in inventory'), dir: 'r', eq: ['y'], steps: [
        { set: { I: 1 }, k: 'I ↑', t: T('재고 증가 = 재고투자', 'inventory build-up = inventory investment'), rs: 'I ↑' },
        { set: { Y: 1 }, k: 'GDP ↑', t: T('생산한 해의 GDP 에 포함', 'counted in the year it is produced'), rs: 'GDP ↑' }] },
      { t: T('그 재고를 이듬해에 판매', 'That inventory is sold next year'), eq: ['y'], steps: [
        { set: { C: 1 }, k: 'C ↑', t: T('가계가 구매', 'a household buys it'), rs: 'C ↑' },
        { set: { I: -1 }, k: 'I ↓', t: T('재고 감소 = 재고투자 감소', 'inventory falls = negative inventory investment'), rs: 'I ↓' },
        { set: { Y: 0 }, k: T('GDP 그대로', 'GDP unchanged'), t: T('이듬해에 새로 생산한 것이 아님', 'nothing new was produced that year'), rs: T('GDP 그대로', 'GDP unchanged') }] },
      { t: T('가계가 수입 와인 구매', 'A household buys imported wine'), eq: ['y'], steps: [
        { set: { C: 1 }, k: 'C ↑', t: T('소비에는 수입품 지출도 포함', 'consumption includes spending on imports'), rs: 'C ↑' },
        { set: { NX: -1 }, k: 'NX ↓', t: T('수입 ↑ → NX = 수출 − 수입 ↓', 'imports ↑ → NX = exports − imports ↓'), rs: 'NX ↓' },
        { set: { Y: 0 }, k: T('GDP 그대로', 'GDP unchanged'), t: T('국내에서 생산한 것이 아님', 'not produced domestically'), rs: T('GDP 그대로', 'GDP unchanged') }] },
      { t: T('정부가 새 도로 건설', 'The government builds a new road'), dir: 'r', eq: ['y'], steps: [
        { set: { G: 1 }, k: 'G ↑', t: T('정부의 재화 · 서비스 구매', 'government purchase of goods and services'), rs: 'G ↑' }, up()] },
      { t: T('정부가 실업급여 지급', 'The government pays unemployment benefits'), eq: ['y'], steps: [
        { set: { G: 0 }, k: T('G 그대로', 'G unchanged'), t: T('이전지출: 재화 · 서비스를 사는 것이 아님', 'a transfer payment: nothing is purchased'), rs: T('G 그대로', 'G unchanged') },
        { set: { Y: 0 }, k: T('GDP 그대로', 'GDP unchanged'), t: '', rs: T('GDP 그대로', 'GDP unchanged') }] },
      { t: T('한국 기업이 반도체 수출', 'A Korean firm exports semiconductors'), dir: 'r', eq: ['y'], steps: [
        { set: { NX: 1 }, k: 'NX ↑', t: T('수출 ↑', 'exports ↑'), rs: 'NX ↑' }, up()] },
      { t: T('중고차 거래', 'A used car is sold'), eq: ['y'], steps: [
        { set: { C: 0, Y: 0 }, k: T('GDP 그대로', 'GDP unchanged'), t: T('올해 생산한 것이 아님 (중개 수수료만 포함)', 'not produced this year (only the dealer\'s fee counts)'), rs: T('GDP 그대로', 'GDP unchanged') }] },
      { t: T('제빵사가 밀가루를 사서 빵을 만들어 판매', 'A baker buys flour and sells bread'), dir: 'r', eq: ['y'], steps: [
        { set: { C: 1 }, k: 'C ↑', t: T('최종재인 빵의 값만 계산', 'only the final good, bread, is counted'), rs: 'C ↑' },
        { set: { Y: 1 }, k: 'GDP ↑', t: T('중간재인 밀가루는 빵값에 이미 들어 있음', 'flour, an intermediate good, is already in the bread price'), rs: 'GDP ↑' }] }
    ];
    const REAL = [
      { t: T('가격만 10% 상승 · 생산량 그대로', 'Prices rise 10%, output unchanged'), eq: ['n', 'd'], steps: [
        { set: { P: 1, Q: 0, N: 1, N2: 1 }, k: T('명목 GDP ↑', 'Nominal GDP ↑'), t: T('올해 가격으로 계산', 'valued at current prices'), rs: T('명목 GDP ↑', 'nominal GDP ↑') },
        { set: { P0: 0, Q2: 0, R: 0, R2: 0 }, k: T('실질 GDP 그대로', 'Real GDP unchanged'), t: T('기준연도 가격으로 계산', 'valued at base-year prices'), rs: T('실질 GDP 그대로', 'real GDP unchanged') },
        { set: { D: 1 }, k: T('디플레이터 ↑', 'Deflator ↑'), t: T('명목 ÷ 실질 × 100', 'nominal ÷ real × 100'), rs: T('GDP 디플레이터 ↑', 'GDP deflator ↑') }] },
      { t: T('생산량만 10% 증가 · 가격 그대로', 'Output rises 10%, prices unchanged'), eq: ['n', 'd'], steps: [
        { set: { P: 0, Q: 1, N: 1, N2: 1 }, k: T('명목 GDP ↑', 'Nominal GDP ↑'), t: '', rs: T('명목 GDP ↑', 'nominal GDP ↑') },
        { set: { P0: 0, Q2: 1, R: 1, R2: 1 }, k: T('실질 GDP ↑', 'Real GDP ↑'), t: T('실질 GDP 증가율 = 경제성장률', 'real GDP growth = economic growth rate'), rs: T('실질 GDP ↑', 'real GDP ↑') },
        { set: { D: 0 }, k: T('디플레이터 그대로', 'Deflator unchanged'), t: '', rs: T('GDP 디플레이터 그대로', 'GDP deflator unchanged') }] },
      { t: T('기준연도 $10 × 100개 → 올해 $12 × 110개', 'Base year $10 × 100 → this year $12 × 110'), eq: ['n', 'd'], steps: [
        { set: { P: '$12', Q: '110', N: '$1,320', N2: '$1,320' }, k: T('명목 GDP = $1,320', 'Nominal GDP = $1,320'), t: '12 × 110', rs: '' },
        { set: { P0: '$10', Q2: '110', R: '$1,100', R2: '$1,100' }, k: T('실질 GDP = $1,100', 'Real GDP = $1,100'), t: T('10 × 110 · 기준연도 $1,000 에서 10% 성장', '10 × 110 · 10% growth from $1,000'), rs: T('실질 GDP ↑ 10%', 'real GDP ↑ 10%') },
        { set: { D: '120' }, k: T('디플레이터 = 120', 'Deflator = 120'), t: T('1,320 ÷ 1,100 × 100 · 기준연도 100 에서 20% 상승', '1,320 ÷ 1,100 × 100 · up 20% from 100'), rs: T('물가 ↑ 20%', 'price level ↑ 20%') }] },
      { t: T('명목 GDP 8% 증가 · 디플레이터 3% 상승', 'Nominal GDP up 8%, deflator up 3%'), eq: ['d'], steps: [
        { set: { N2: '▲ 8%', D: '▲ 3%' }, k: T('명목 +8% · 물가 +3%', 'Nominal +8% · prices +3%'), t: '', rs: '' },
        { set: { R2: '▲ ≈ 5%' }, k: T('실질 GDP ≈ +5%', 'Real GDP ≈ +5%'), t: T('실질 성장률 ≈ 명목 성장률 − 물가상승률', 'real growth ≈ nominal growth − inflation'), rs: T('실질 GDP ↑ 약 5%', 'real GDP ↑ about 5%') }] }
    ];
    K.wire('#o23c', COMP, A.Player($('#pl23c')), $('#f23'));
    K.wire('#o23r', REAL, A.Player($('#pl23r')), $('#x23'));
    const showSub = K.subs('23', ['c', 'r']);
    return { id: 'ch23', show: (sub) => showSub(sub, false) };
  });

  /* ============================ Ch24 생계비 측정 (CPI) ============================ */
  EXT.push(function ch24(A) {
    if (!A.$('#c24')) return null;
    const K = eqKit(A), $ = K.$, T = K.T, term = K.term, sym = K.sym, op = K.op, frac = K.frac, blk = K.blk;
    $('#f24').innerHTML =
      blk('cpi', '<div class="eqrow fr">' + frac(sym('B1', 'B<sub>t</sub>', '올해 바구니 비용', 'Basket cost in year t'), sym('B0', 'B<sub>0</sub>', '기준연도 바구니 비용', 'Basket cost in base year')) + op('× 100 =') + sym('CPI', 'CPI<sub>t</sub>', '올해 CPI', 'CPI in year t') + '</div>') +
      blk('inf', '<div class="eqrow fr">' + frac(sym('C2', 'CPI<sub>t</sub>', '올해 CPI', 'CPI in year t') + op('−') + sym('C1', 'CPI<sub>t−1</sub>', '작년 CPI', 'CPI in year t−1'), sym('C1b', 'CPI<sub>t−1</sub>', '작년 CPI', 'CPI in year t−1')) + op('× 100 =') + sym('PI', 'π<sub>t</sub>', '물가상승률', 'Inflation rate') + '</div>') +
      blk('vs', '<div class="eqrow e2">' + term('CPIv', 'CPI', 'CPI') + op('vs') + term('DEF', 'GDP 디플레이터', 'GDP deflator') + '</div>');
    $('#x24').innerHTML =
      blk('r', '<div class="eqrow">' + sym('i', 'i', '명목이자율', 'Nominal interest rate') + op('−') + sym('pi', 'π', '물가상승률', 'Inflation rate') + op('=') + sym('r', 'r', '실질이자율', 'Real interest rate') + '</div>') +
      blk('conv', '<div class="eqrow fr">' + sym('old', '$<sub>T</sub>', 'T년의 금액', 'Amount in year T') + op('×') + frac(sym('pn', 'P<sub>today</sub>', '오늘의 물가', 'Price level today'), sym('po', 'P<sub>T</sub>', 'T년의 물가', 'Price level in year T')) + op('=') + sym('now', '$<sub>today</sub>', '오늘 가치', 'Amount in today\'s dollars') + '</div>');
    const CPI = [
      { t: T('바구니 비용: 기준연도 $200 → 올해 $250', 'Basket cost: $200 in the base year → $250 this year'), eq: ['cpi'], steps: [
        { set: { B0: '$200', B1: '$250' }, k: T('같은 바구니의 비용', 'Cost of the same basket'), t: T('바구니(수량)는 고정, 가격만 바뀜', 'the basket is fixed; only prices change'), rs: '' },
        { set: { CPI: '125' }, k: 'CPI = 125', t: '250 ÷ 200 × 100', rs: 'CPI = 125' }] },
      { t: T('CPI: 작년 125 → 올해 150', 'CPI: 125 last year → 150 this year'), eq: ['inf'], steps: [
        { set: { C1: '125', C1b: '125', C2: '150' }, k: 'CPI 125 → 150', t: '', rs: '' },
        { set: { PI: '▲ 20%' }, k: T('물가상승률 = 20%', 'Inflation = 20%'), t: '(150 − 125) ÷ 125 × 100', rs: T('물가 ↑ 20%', 'inflation 20%') }] },
      { t: T('값이 오른 품목을 덜 사고 싼 품목으로 대체', 'Consumers switch away from goods that got more expensive'), eq: ['cpi'], steps: [
        { set: { B1: 1 }, k: T('고정 바구니 비용 ↑', 'Fixed-basket cost ↑'), t: T('CPI 는 예전 수량 그대로 계산', 'the CPI keeps the old quantities'), rs: '' },
        { set: { CPI: '▲ ' + T('과대평가', 'overstated') }, k: T('CPI 가 생계비 상승을 과대평가', 'CPI overstates the rise in the cost of living'), t: T('대체 편향 · 신상품 등장과 품질 향상도 같은 방향', 'substitution bias · new goods and quality change work the same way'), rs: T('CPI ↑ (실제 생계비보다 크게)', 'CPI ↑ (more than the true cost of living)') }] },
      { t: T('수입 소비재 가격 상승', 'Imported consumer goods get more expensive'), eq: ['vs'], steps: [
        { set: { CPIv: 1 }, k: 'CPI ↑', t: T('소비자가 사는 바구니에 포함', 'in the consumer\'s basket'), rs: 'CPI ↑' },
        { set: { DEF: 0 }, k: T('디플레이터 그대로', 'Deflator unchanged'), t: T('국내에서 생산한 것이 아님', 'not produced domestically'), rs: T('GDP 디플레이터 그대로', 'GDP deflator unchanged') }] },
      { t: T('국내에서 만든 공장 기계 가격 상승', 'Domestically made factory machines get more expensive'), eq: ['vs'], steps: [
        { set: { DEF: 1 }, k: T('디플레이터 ↑', 'Deflator ↑'), t: T('국내에서 생산한 모든 재화 · 서비스', 'all goods and services produced domestically'), rs: T('GDP 디플레이터 ↑', 'GDP deflator ↑') },
        { set: { CPIv: 0 }, k: T('CPI 그대로', 'CPI unchanged'), t: T('소비자가 사는 물건이 아님', 'consumers do not buy them'), rs: T('CPI 그대로', 'CPI unchanged') }] }
    ];
    const ADJ = [
      { t: T('명목이자율 5% · 물가상승률 2%', 'Nominal interest rate 5%, inflation 2%'), eq: ['r'], steps: [
        { set: { i: '5%', pi: '2%' }, k: 'i = 5% · π = 2%', t: '', rs: '' },
        { set: { r: '3%' }, k: T('실질이자율 = 3%', 'Real interest rate = 3%'), t: T('예금의 구매력이 늘어나는 속도', 'how fast the deposit\'s purchasing power grows'), rs: T('실질이자율 3%', 'real interest rate 3%') }] },
      { t: T('물가상승률이 예상보다 높음', 'Inflation turns out higher than expected'), eq: ['r'], steps: [
        { set: { i: 0, pi: 1 }, k: 'π ↑', t: T('명목이자율은 계약 때 이미 정해짐', 'the nominal rate was fixed in the contract'), rs: 'π ↑' },
        { set: { r: -1 }, k: T('실질이자율 ↓', 'Real interest rate ↓'), t: T('채무자 이득 · 채권자 손해', 'borrowers gain, lenders lose'), rs: T('실질이자율 ↓', 'real interest rate ↓') }] },
      { t: T('명목이자율 2% · 물가 1% 하락(디플레이션)', 'Nominal interest rate 2%, prices fall 1% (deflation)'), eq: ['r'], steps: [
        { set: { i: '2%', pi: '−1%' }, k: 'i = 2% · π = −1%', t: '', rs: '' },
        { set: { r: '3%' }, k: T('실질이자율 = 3%', 'Real interest rate = 3%'), t: '2 − (−1)', rs: T('실질이자율 3%', 'real interest rate 3%') }] },
      { t: T('1970년 임금 $100 · CPI 40 → 오늘 CPI 320', 'A 1970 wage of $100 · CPI 40 then → 320 today'), eq: ['conv'], steps: [
        { set: { old: '$100', po: '40', pn: '320' }, k: T('물가 8배', 'Prices are 8 times higher'), t: '320 ÷ 40', rs: '' },
        { set: { now: '$800' }, k: T('오늘 가치 = $800', 'Today\'s dollars = $800'), t: '100 × 320 ÷ 40', rs: T('오늘 가치 $800', '$800 in today\'s dollars') }] }
    ];
    K.wire('#o24c', CPI, A.Player($('#pl24c')), $('#f24'));
    K.wire('#o24a', ADJ, A.Player($('#pl24a')), $('#x24'));
    const showSub = K.subs('24', ['c', 'a']);
    return { id: 'ch24', show: (sub) => showSub(sub, false) };
  });

  /* ============================ Ch25 생산과 성장 ============================ */
  EXT.push(function ch25(A) {
    if (!A.$('#c25')) return null;
    const K = eqKit(A), $ = K.$, T = K.T, term = K.term, sym = K.sym, op = K.op, frac = K.frac, blk = K.blk;
    $('#f25').innerHTML =
      blk('p', '<div class="eqrow">' + sym('YL', 'Y/L', '생산성', 'Productivity') + op('=') + sym('A', 'A', '기술', 'Technology') + op('×') + sym('k', 'F(1, K/L, H/L, N/L)', '1인당 투입', 'Inputs per worker') + '</div>') +
      blk('y', '<div class="eqrow">' + sym('YL2', 'Y/L', '생산성', 'Productivity') + op('×') + sym('L', 'L', '노동', 'Labor') + op('=') + sym('Y', 'Y', '총생산', 'Output') + '</div>');
    const EV = [
      { t: T('기술 A 가 2배', 'Technology A doubles'), dir: 'r', eq: ['p', 'y'], steps: [
        { set: { A: '▲ ' + T('2배', '×2'), k: 0 }, k: 'A ↑', t: T('1인당 투입은 그대로', 'inputs per worker unchanged'), rs: 'A ↑' },
        { set: { YL: '▲ ' + T('2배', '×2'), YL2: '▲ ' + T('2배', '×2') }, k: T('생산성 2배', 'Productivity doubles'), t: '', rs: T('Y/L ↑ 2배', 'Y/L ↑ ×2') },
        { set: { L: 0, Y: '▲ ' + T('2배', '×2') }, k: T('총생산 2배', 'Output doubles'), t: '', rs: T('Y ↑ 2배', 'Y ↑ ×2') }] },
      { t: T('L · K · H · N 이 모두 2배', 'L, K, H and N all double'), eq: ['p', 'y'], steps: [
        { set: { k: 0, A: 0 }, k: T('1인당 투입 그대로', 'Inputs per worker unchanged'), t: T('K/L · H/L · N/L 의 분자 · 분모가 함께 2배', 'K/L, H/L and N/L: top and bottom both double'), rs: '' },
        { set: { YL: 0, YL2: 0 }, k: T('생산성 그대로', 'Productivity unchanged'), t: '', rs: T('Y/L 그대로', 'Y/L unchanged') },
        { set: { L: '▲ ' + T('2배', '×2'), Y: '▲ ' + T('2배', '×2') }, k: T('총생산 2배', 'Output doubles'), t: T('규모에 대한 수익 불변', 'constant returns to scale'), rs: T('Y ↑ 2배', 'Y ↑ ×2') }] },
      { t: T('노동 L 만 2배', 'Only labor L doubles'), dir: 'l', eq: ['p', 'y'], steps: [
        { set: { k: -1, A: 0 }, k: 'K/L ↓', t: T('같은 자본 · 자원을 더 많은 사람이 나눠 씀', 'the same capital and resources are spread over more workers'), rs: 'K/L ↓' },
        { set: { YL: -1, YL2: -1 }, k: T('생산성 ↓', 'Productivity ↓'), t: '', rs: 'Y/L ↓' },
        { set: { L: '▲ ' + T('2배', '×2'), Y: '▲ ' + T('2배 미만', 'less than ×2') }, k: T('총생산 ↑ (2배 미만)', 'Output ↑ (less than double)'), t: '', rs: T('Y ↑ 2배 미만', 'Y ↑ by less than ×2') }] },
      { t: T('저축 · 투자 증가', 'Saving and investment rise'), dir: 'r', eq: ['p'], steps: [
        { set: { k: 1, A: 0 }, k: 'K/L ↑', t: T('투자 ↑ → 자본 스톡 ↑', 'investment ↑ → capital stock ↑'), rs: 'K/L ↑' },
        { set: { YL: 1 }, k: T('생산성 ↑', 'Productivity ↑'), t: T('수확 체감: K/L 이 커질수록 늘어나는 폭은 작아짐', 'diminishing returns: each extra unit of K/L adds less'), rs: 'Y/L ↑' }] },
      { t: T('같은 투자를 가난한 나라와 부유한 나라에', 'The same investment in a poor and in a rich country'), eq: ['p'], steps: [
        { set: { k: '▲ ' + T('두 나라 같은 크기', 'same in both') }, k: 'K/L ↑', t: T('가난한 나라는 처음 K/L 이 낮음', 'the poor country starts with low K/L'), rs: '' },
        { set: { YL: '▲ ' + T('가난한 나라가 더 크게', 'more in the poor country') }, k: T('따라잡기 효과', 'Catch-up effect'), t: T('수확 체감 → K/L 이 낮을수록 성장이 빠름', 'diminishing returns → lower K/L means faster growth'), rs: T('Y/L ↑ (가난한 나라가 더 크게)', 'Y/L ↑ (more in the poor country)') }] },
      { t: T('인구 급증', 'Rapid population growth'), dir: 'l', eq: ['p'], steps: [
        { set: { k: -1, A: 0 }, k: 'K/L ↓', t: T('자본 희석: 근로자 1인당 자본이 얇아짐', 'capital dilution: less capital per worker'), rs: 'K/L ↓' },
        { set: { YL: -1 }, k: T('생산성 ↓', 'Productivity ↓'), t: '', rs: 'Y/L ↓' }] },
      { t: T('교육 투자 확대', 'More investment in education'), dir: 'r', eq: ['p'], steps: [
        { set: { k: 1, A: 0 }, k: 'H/L ↑', t: T('인적자본 = 교육 · 훈련 · 경험으로 얻은 지식과 기술', 'human capital = knowledge and skills from education, training and experience'), rs: 'H/L ↑' },
        { set: { YL: 1 }, k: T('생산성 ↑', 'Productivity ↑'), t: '', rs: 'Y/L ↑' }] }
    ];
    K.wire('#o25', EV, A.Player($('#pl25')), $('#f25'));
    return { id: 'ch25', show: () => {} };
  });

  /* ============================ Ch26 저축 · 투자 · 대부자금시장 ============================ */
  EXT.push(function ch26(A) {
    const $ = A.$, $$ = A.$$;
    if (!$('#c26')) return null;
    const EN = A.lang === 'en', T = (k, e) => (EN ? e : k);
    const R = 1.4;
    const plot = A.Plot($('#plot26'), {
      aria: T('대부자금시장 그래프', 'Market for loanable funds'), dom: [0, 10, 0, 10], xName: 'LF', yName: 'r',
      xTitle: T('대부자금', 'Loanable funds'), yTitle: T('실질이자율 r', 'Real interest rate r'), ptD: [14, -12],
      curves: [
        { id: 'S', kind: 'line', x: 5, y: 5, m: SL, span: 3.8, lab: T('공급 S (저축)', 'Supply S (saving)') },
        { id: 'D', kind: 'line', x: 5, y: 5, m: -SL, span: 3.8, lab: T('수요 D (투자)', 'Demand D (investment)') }],
      eqs: [['S', 'D']]
    });
    const player = A.Player($('#pl26'));
    const pt = (s) => plot.pointsOf(s.off, s.vis)[0];
    const r = A.runner(plot, player, {
      start: 'A',
      result: (a, b) => {
        const x = pt(a), y = pt(b);
        if (!x || !y) return '';
        return 'r ' + A.dirW(x.y, y.y, 0.02) + ' · ' + T('저축 = 투자 ', 'S = I ') + A.dirW(x.x, y.x, 0.02);
      },
      quiet: () => plot.hilite(null),
      after: (a, b) => { const x = pt(a), y = pt(b); if (!x || !y) return; const ax = (A.dirOf(x.x, y.x, 0.02) ? 'x' : '') + (A.dirOf(x.y, y.y, 0.02) ? 'y' : ''); plot.seq(ax ? [{ axis: ax }] : []); }
    });
    const ev = (t, dir, add, why) => { const re = /^[SD] [←→]$/; return { t, dir, stages: [{ name: pcs(why)[atOf(why, re)], ch: { add }, why, at: atOf(why, re) }] }; };
    const E = {
      S: [
        ev(T('저축에 세금 혜택', 'Tax incentives for saving'), 'r', { S: R }, T('저축의 세후 수익 ↑ → 민간저축 ↑ → S → → r ↓ → 투자 ↑', 'After-tax return to saving ↑ → private saving ↑ → S → → r ↓ → investment ↑')),
        ev(T('재정적자 확대', 'Larger budget deficit'), 'l', { S: -R }, T('T − G ↓ → 정부저축 ↓ → 국민저축 ↓ → S ← → r ↑ → 투자 ↓ (구축효과)', 'T − G ↓ → public saving ↓ → national saving ↓ → S ← → r ↑ → investment ↓ (crowding out)')),
        ev(T('재정흑자 확대', 'Larger budget surplus'), 'r', { S: R }, T('T − G ↑ → 정부저축 ↑ → 국민저축 ↑ → S → → r ↓ → 투자 ↑', 'T − G ↑ → public saving ↑ → national saving ↑ → S → → r ↓ → investment ↑')),
        ev(T('가계가 소비를 늘리고 저축을 줄임', 'Households consume more and save less'), 'l', { S: -R }, T('C ↑ → 민간저축 (Y − T − C) ↓ → S ← → r ↑ → 투자 ↓', 'C ↑ → private saving (Y − T − C) ↓ → S ← → r ↑ → investment ↓'))],
      D: [
        ev(T('투자세액공제 도입', 'Investment tax credit'), 'r', { D: R }, T('투자하면 세금 감면 → 같은 r 에서 투자 수요 ↑ → D → → r ↑ → 저축 ↑', 'Tax break on new investment → investment demand ↑ at each r → D → → r ↑ → saving ↑')),
        ev(T('투자세액공제 폐지', 'Investment tax credit repealed'), 'l', { D: -R }, T('투자의 세후 수익 ↓ → 투자 수요 ↓ → D ← → r ↓ → 저축 ↓', 'After-tax return to investment ↓ → investment demand ↓ → D ← → r ↓ → saving ↓')),
        ev(T('기업이 미래 수익을 낙관', 'Firms turn optimistic about future profits'), 'r', { D: R }, T('투자의 기대 수익 ↑ → 투자 수요 ↑ → D → → r ↑ → 저축 ↑', 'Expected return on investment ↑ → investment demand ↑ → D → → r ↑ → saving ↑'))]
    };
    Object.assign(A.COND, EN ? {
      'Tax incentives for saving': 'If saving gets a tax incentive,', 'Larger budget deficit': 'If the government runs a larger budget deficit,', 'Larger budget surplus': 'If the government runs a larger budget surplus,',
      'Households consume more and save less': 'If households consume more and save less,', 'Investment tax credit': 'If an investment tax credit is introduced,',
      'Investment tax credit repealed': 'If the investment tax credit is repealed,', 'Firms turn optimistic about future profits': 'If firms turn optimistic about future profits,'
    } : {
      '저축에 세금 혜택': '저축에 세금 혜택을 주면', '재정적자 확대': '정부가 재정적자를 늘리면', '재정흑자 확대': '정부가 재정흑자를 늘리면',
      '가계가 소비를 늘리고 저축을 줄임': '가계가 소비를 늘리고 저축을 줄이면', '투자세액공제 도입': '투자세액공제를 도입하면',
      '투자세액공제 폐지': '투자세액공제를 없애면', '기업이 미래 수익을 낙관': '기업이 미래 수익을 낙관하면'
    });
    const side = $('#c26 .side');
    $$('#c26 [data-o]').forEach((h) => { const L = E[h.getAttribute('data-o')]; A.list(h, L, (i) => r.pick(i < 0 ? null : L[i]), side); });
    return { id: 'ch26', show: () => plot.render() };
  });
})();

/* Exam 선택 단추: 고른 Exam 의 챕터 탭만 보인다. 주소(#ch26 등)나 검색으로 다른 챕터가 열리면 그 챕터의 Exam 으로 따라간다 */
(function () {
  'use strict';
  const $$ = (s) => Array.prototype.slice.call(document.querySelectorAll(s));
  const exs = $$('.exs button'), tabs = $$('.tabs button[data-ex]');
  if (!exs.length) return;
  const last = {};
  function setEx(ex) {
    exs.forEach((b) => b.setAttribute('aria-pressed', String(b.getAttribute('data-ex') === ex)));
    tabs.forEach((t) => { t.hidden = t.getAttribute('data-ex') !== ex; });
  }
  function sync() {
    const on = tabs.find((t) => t.getAttribute('aria-selected') === 'true');
    if (!on) return;
    last[on.getAttribute('data-ex')] = on;
    setEx(on.getAttribute('data-ex'));
  }
  exs.forEach((b) => b.addEventListener('click', () => {
    const ex = b.getAttribute('data-ex');
    (last[ex] || tabs.find((t) => t.getAttribute('data-ex') === ex)).click();
  }));
  new MutationObserver(sync).observe(document.querySelector('.tabs'), { attributes: true, subtree: true, attributeFilter: ['aria-selected'] });
  sync();
})();
