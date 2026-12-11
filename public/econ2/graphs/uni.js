/*
  ECON II Interactive — 사건 목록 정리. app.js 뒤, real.js · quiz.js · lay.js 앞에서 읽힌다. 한·영 두 판이 함께 쓴다.
  1) 이동 요인이 같은 사건을 목록에서 한 줄로 묶는다. 사건 단추와 그 순서는 그대로 둔다(퀴즈 · 현실 연결이 순서 번호로 사건을 찾는다).
  2) 주제 탭(지출 항목 | 명목 · 실질 등)을 없애고 두 목록을 왼쪽 칸에 이어 놓는다. 다른 묶음의 사건을 누르면 그 묶음의 그림으로 바뀐다.
  3) 고른 사건을 주소 끝(#ch33-as.12)에 남겨 새로 고침 · 언어 전환 뒤에도 같은 사건이 열린다.
*/
(function () {
  'use strict';
  const KO = document.documentElement.lang === 'ko', L = (p) => p[KO ? 0 : 1];
  const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => Array.prototype.slice.call((r || document).querySelectorAll(s));

  /* ── 1. 같은 요인 묶기: [목록, 순서 번호, 줄 이름, 단추에 쓸 짧은 이름(없으면 사건 이름 그대로)] ── */
  const G = [
    ['#o29', [0, 1], ['지급준비율', 'Reserve ratio'], [['인상 10% → 20%', 'raised 10% → 20%'], ['인하 10% → 5%', 'cut 10% → 5%']]],
    ['#o29', [3, 4], ['예금', 'Deposits'], [['$100 증가', '$100 deposited'], ['$50 인출', '$50 withdrawn']]],
    ['#o29', [5, 6], ['Fed 채권', 'Fed bonds'], [['매입 $100', 'buys $100'], ['매각 $50', 'sells $50']]],
    ['#o30', [0, 1], ['Fed 통화량', 'Fed money supply'], [['2배', 'doubled'], ['감소', 'cut']]],
    ['#c26 [data-o="S"]', [1, 2], ['재정수지', 'Budget balance'], [['적자 확대', 'larger deficit'], ['흑자 확대', 'larger surplus']]],
    ['#c26 [data-o="D"]', [0, 1], ['투자세액공제', 'Investment tax credit'], [['도입', 'introduced'], ['폐지', 'repealed']]],
    ['#c32 [data-o="S"]', [0, 1], ['재정적자', 'Budget deficit'], [['확대', 'larger'], ['축소', 'smaller']]],
    ['#side33ad [data-o="C"]', [0, 1], ['주가', 'Stock prices'], [['급등', 'boom'], ['폭락', 'crash']]],
    ['#side33as [data-o="SR"]', [0, 1, 2], ['비용 ↑ → SRAS ←', 'Costs ↑ → SRAS ←']],
    ['#side33as [data-o="LR"]', [0, 1, 2], ['Y* ↑ → LRAS · SRAS →', 'Y* ↑ → LRAS · SRAS →']],
    ['#side33as [data-o="LR"]', [3, 4], ['Y* ↓ → LRAS · SRAS ←', 'Y* ↓ → LRAS · SRAS ←']],
    ['#c35 [data-o="A"]', [0, 1], ['AD ↑', 'AD ↑']],
    ['#c35 [data-o="A"]', [2, 3, 4], ['AD ↓', 'AD ↓']],
    ['#c35 [data-o="S"]', [1, 2], ['유가', 'Oil prices'], [['급등', 'spike'], ['하락', 'fall']]],
    ['#o31x', [1, 2], ['물가가 더 빨리 오르는 쪽', 'Prices rise faster'], [['한국', 'at home'], ['외국', 'abroad']]]
  ];
  const tri = (s) => String(s).replace(/↑/g, '<span class="up">▲</span>').replace(/↓/g, '<span class="dn">▼</span>');
  function short(b, s) {
    // 사건 이름(앞쪽 글자)은 화면에서 가리고 읽기 프로그램 · 검색 · 퀴즈 제목용으로 남긴다. 화면에는 짧은 이름만
    const full = document.createElement('span'); full.className = 'egx';
    while (b.firstChild && !(b.firstChild.nodeType === 1 && /\b(dir|q)\b/.test(b.firstChild.className))) full.appendChild(b.firstChild);
    const t = document.createElement('span'); t.className = 'egt'; t.setAttribute('aria-hidden', 'true'); t.textContent = s;
    b.insertBefore(t, b.firstChild); b.insertBefore(full, t);
  }
  const plan = G.map((g) => { const ul = $(g[0] + ' ul'); const lis = ul ? $$(':scope > li', ul) : []; return { g, ul, lis: g[1].map((i) => lis[i]) }; });
  plan.forEach((p) => {
    if (!p.ul || p.lis.some((li) => !li)) return;
    const row = document.createElement('li'), hd = document.createElement('span'), sub = document.createElement('ul');
    row.className = 'egrp'; hd.className = 'egh'; hd.innerHTML = tri(L(p.g[2])); sub.className = 'egs';
    p.lis[0].before(row); row.appendChild(hd); row.appendChild(sub);
    p.lis.forEach((li, k) => { sub.appendChild(li); if (p.g[3]) short($('button', li), L(p.g[3][k])); });
    if (p.lis.some((li) => li.classList.contains('imp'))) row.classList.add('imp');
  });

  /* ── 2. 주제 탭을 한 목록으로 ── */
  $$('.ch.tabbed:not(.multi)').forEach((ch) => {
    const bar = $(':scope > .sub', ch), tabs = bar ? $$('button', bar) : [];
    if (tabs.length < 2) return;
    const panels = $$(':scope > .panel', ch);
    let side, secs;
    if (panels.length === tabs.length) {
      side = document.createElement('div'); side.className = 'side';
      secs = panels.map((p) => {
        const old = $(':scope > .side', p), s = document.createElement('div');
        s.setAttribute('data-p', p.id);
        while (old.firstChild) s.appendChild(old.firstChild);
        old.remove(); side.appendChild(s);
        return s;
      });
      ch.insertBefore(side, panels[0]);
    } else {
      side = $(':scope > .side', ch);
      secs = tabs.map((t) => $('#side' + ch.id.slice(1) + t.getAttribute('data-sub')));
      if (!side || secs.some((s) => !s)) return;
    }
    secs.forEach((s, i) => { s.classList.add('usec'); s.setAttribute('data-sub', tabs[i].getAttribute('data-sub')); s.hidden = false; });
    $$('.keylg', side).slice(1).forEach((x) => x.remove());   // '주요 요인' 표시는 한 번만
    ch.classList.add('uni');
    const cur = () => (tabs.find((t) => t.getAttribute('aria-selected') === 'true') || tabs[0]).getAttribute('data-sub');
    const sync = () => { const v = cur(); secs.forEach((s) => s.classList.toggle('on', s.getAttribute('data-sub') === v)); };
    new MutationObserver(sync).observe(bar, { attributes: true, subtree: true, attributeFilter: ['aria-selected'] });
    sync();
    // 다른 묶음의 사건을 누르면: 앞 묶음에서 눌려 있던 사건을 풀고, 그 묶음의 그림으로 바꾼 뒤 사건을 연다
    side.addEventListener('click', (e) => {
      const b = e.target.closest('li button'), s = b && b.closest('.usec');
      if (!s) return;
      secs.forEach((o) => { if (o !== s) $$('button[aria-pressed="true"]', o).forEach((x) => x.setAttribute('aria-pressed', 'false')); });
      if (!s.classList.contains('on')) { const t = tabs.find((x) => x.getAttribute('data-sub') === s.getAttribute('data-sub')); if (t) t.click(); }
    }, true);
  });

  /* ── 상단 챕터 탭: 고른 탭이 줄 밖에 있으면 보이게 옮기고, 넘친 쪽 끝을 흐리게(lay.css .lft · .rgt) ── */
  const tb = $('.top .tabs');
  if (tb) {
    const edge = () => { tb.classList.toggle('lft', tb.scrollLeft > 2); tb.classList.toggle('rgt', tb.scrollWidth - tb.scrollLeft - tb.clientWidth > 2); };
    const bring = () => {
      const t = $('button[aria-selected="true"]', tb);
      if (t && !t.hidden) { const r = t.getBoundingClientRect(), q = tb.getBoundingClientRect(); if (r.left < q.left + 24) tb.scrollLeft -= q.left + 24 - r.left; else if (r.right > q.right - 24) tb.scrollLeft += r.right - q.right + 24; }
      edge();
    };
    tb.addEventListener('scroll', edge, { passive: true });
    window.addEventListener('resize', bring);
    new MutationObserver(() => requestAnimationFrame(bring)).observe(tb, { attributes: true, subtree: true, attributeFilter: ['aria-selected', 'hidden'] });
    requestAnimationFrame(bring);
  }

  /* ── 3. 고른 사건을 주소에 ── */
  const btns = (ch) => $$('.side li button', ch);
  function stamp() {
    const ch = $('.ch.on'); if (!ch) return;
    const id = 'ch' + ch.id.slice(1), h = location.hash.slice(1).replace(/\.\d+$/, '');
    const base = h === id || h.indexOf(id + '-') === 0 ? h : id;
    const k = btns(ch).findIndex((x) => x.getAttribute('aria-pressed') === 'true');
    const want = '#' + base + (k >= 0 ? '.' + k : '');
    if (location.hash !== want) try { history.replaceState(history.state, '', want); } catch (e) { }
  }
  document.addEventListener('click', (e) => { if (e.target.closest('.ch .side, .tabs, .top, .qzcard, .qzmore, .pbar')) setTimeout(stamp, 0); });
  function restore() {
    const m = /^ch(\d+)(?:-[a-z]+)?\.(\d+)$/.exec(location.hash.slice(1)), ch = m && $('#c' + m[1]), b = ch && btns(ch)[+m[2]];
    if (!b || b.getAttribute('aria-pressed') === 'true') return;
    b.click();
    // 넓은 화면은 왼쪽 칸이 따로 스크롤된다: 고른 사건이 칸 안에 보이게
    const s = b.closest('.side');
    if (s && s.scrollHeight > s.clientHeight + 4) { const r = b.getBoundingClientRect(), q = s.getBoundingClientRect(); if (r.bottom > q.bottom - 40 || r.top < q.top) s.scrollTop += r.top - q.top - q.height / 3; }
  }
  // 다른 스크립트(현실 연결 · 퀴즈 · 배치)가 모두 준비된 뒤에 연다
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', restore); else setTimeout(restore, 0);
  window.addEventListener('hashchange', () => setTimeout(restore, 0));
})();
