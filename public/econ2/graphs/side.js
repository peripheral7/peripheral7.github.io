/*
  ECON II Interactive — 왼쪽 칸 전환. keys.js 뒤에서 읽힌다. 한·영 두 판이 함께 쓴다.
  왼쪽 칸의 요약(파란 상자 .eq)과 사건 목록(.opts)을 한 번에 하나만 보인다. 칸 맨 아래에 고정된 이전 · 다음 단추로 바꾸고,
  터치 기기에서는 칸을 좌우로 밀어서 바꾼다. 고른 쪽은 localStorage econ2.sv('k' 요약 · 's' 사건)에 남는다.
*/
(function () {
  'use strict';
  const KO = document.documentElement.lang === 'ko';
  const LAB = KO ? ['요약', '시나리오'] : ['Summary', 'Scenarios'];
  const KEY = 'econ2.sv';
  let v = 'k';
  try { if (localStorage.getItem(KEY) === 's') v = 's'; } catch (e) { /* 저장 불가 */ }

  const sides = Array.prototype.filter.call(document.querySelectorAll('.side'), (s) => s.querySelector('.eq') && s.querySelector('.opts'));
  const bars = [];

  function set(nv, from) {
    v = nv;
    try { localStorage.setItem(KEY, v); } catch (e) { /* 저장 불가 */ }
    sides.forEach((s) => { s.dataset.sv = v; });
    document.documentElement.dataset.sv = v;   // 휴대폰 · 태블릿에서 칸 밖으로 옮겨 보이는 요약 상자(.cbox)도 따른다
    bars.forEach((b) => b.querySelectorAll('button').forEach((x) => {
      const on = x.dataset.v === v; x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1;
    }));
    if (from) {
      const s = from.closest('.side');
      // 넘기듯 바뀌게: 시나리오(다음)는 오른쪽에서, 요약(이전)은 왼쪽에서 들어온다
      s.classList.remove('svin-r', 'svin-l'); void s.offsetWidth; s.classList.add(v === 's' ? 'svin-r' : 'svin-l');
      clearTimeout(s._svt); s._svt = setTimeout(() => s.classList.remove('svin-r', 'svin-l'), 320);
      // 칸이 따로 스크롤되면 맨 위로, 페이지가 스크롤되면 칸 맨 위가 보이게
      if (s.scrollHeight > s.clientHeight + 4 || getComputedStyle(s).overflowY === 'auto') s.scrollTop = 0;
      const top = s.getBoundingClientRect().top, th = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--toph')) || 53;
      if (top < th) window.scrollBy(0, top - th - 8);
      s.dispatchEvent(new Event('scroll'));
    }
  }

  sides.forEach((s) => {
    const bar = document.createElement('div');
    bar.className = 'svw'; bar.setAttribute('role', 'tablist');
    bar.innerHTML = '<button type="button" role="tab" data-v="k"><span class="ar" aria-hidden="true">‹</span>' + LAB[0] + '</button><span class="svd" aria-hidden="true"><i></i><i></i></span><button type="button" role="tab" data-v="s">' + LAB[1] + '<span class="ar" aria-hidden="true">›</span></button>';
    bar.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b && b.dataset.v !== v) set(b.dataset.v, bar); });
    bar.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      e.preventDefault(); set(v === 'k' ? 's' : 'k', bar); bar.querySelector('[aria-selected="true"]').focus();
    });
    // 칸 맨 아래에 고정: 이전(요약) · 다음(시나리오). 두 단추는 늘 같은 자리에 있다
    s.appendChild(bar);
    bars.push(bar);

    // 마우스로 본문을 눌러 좌우로 끌어 넘기기(가로 60px 넘게, 세로보다 크게). 단추 · 입력칸 위에서 시작하면 무시
    let mx = null, my = 0;
    s.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'mouse' || e.button !== 0 || e.target.closest('button,a,input,select,textarea,summary')) return;
      mx = e.clientX; my = e.clientY;
    });
    s.addEventListener('pointermove', (e) => { if (mx !== null && Math.abs(e.clientX - mx) > 12 && Math.abs(e.clientX - mx) > Math.abs(e.clientY - my)) s.classList.add('svdrag'); });
    const up = (e) => {
      if (mx === null) return;
      const dx = e.clientX - mx, dy = e.clientY - my; mx = null; s.classList.remove('svdrag');
      if (Math.abs(dx) < 60 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
      const sel = window.getSelection && window.getSelection(); if (sel && sel.removeAllRanges) sel.removeAllRanges();
      const nv = dx < 0 ? 's' : 'k';
      if (nv !== v) set(nv, bar);
    };
    s.addEventListener('pointerup', up); s.addEventListener('pointerleave', (e) => { if (mx !== null) up(e); });

    // 좌우로 밀어 바꾸기(가로 이동이 세로보다 크고 50px 넘을 때만)
    let x0 = null, y0 = 0;
    s.addEventListener('touchstart', (e) => { if (e.touches.length !== 1) { x0 = null; return; } x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
    s.addEventListener('touchend', (e) => {
      if (x0 === null) return;
      const t = e.changedTouches[0], dx = t.clientX - x0, dy = t.clientY - y0; x0 = null;
      if (Math.abs(dx) < 50 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
      const nv = dx < 0 ? 's' : 'k';
      if (nv !== v) set(nv, bar);
    }, { passive: true });
  });

  set(v);

  // 넓은 화면에서 그래프 칸의 위 여백을 왼쪽 칸 첫 상자(제목 아래) 윗선에 맞춘다
  function align() {
    document.querySelectorAll('.ch').forEach((ch) => {
      const side = ch.querySelector('.side'), fig = ch.querySelector('.fig'), h = side && side.querySelector('h2');
      if (!side || !fig || !h || window.innerWidth < 901 || !ch.offsetParent) return;
      const nx = Array.prototype.find.call(side.querySelectorAll('.eq, .opts'), (x) => x.offsetParent && x.offsetHeight);
      if (!nx) return;
      // 왼쪽 첫 상자의 윗선 − 그래프 칸의 윗선(두 칸이 따로 스크롤되면 그 몫을 뺀다)
      const d = Math.round(nx.getBoundingClientRect().top + side.scrollTop - fig.getBoundingClientRect().top - fig.scrollTop);
      fig.style.setProperty('--figtop', Math.max(0, d) + 'px');
    });
  }
  window.addEventListener('resize', align); window.addEventListener('hashchange', () => setTimeout(align, 50)); window.addEventListener('load', align); setTimeout(align, 0);

  // 위 · 아래 키: 지금 챕터의 이전 · 다음 시나리오(좌 · 우 키는 단계 넘기기). 현실 연결 모드는 문제가 있는 항목끼리
  document.addEventListener('keydown', (e) => {
    if ((e.key !== 'ArrowUp' && e.key !== 'ArrowDown') || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    const root = document.documentElement, t = e.target;
    if (root.classList.contains('kxon') || (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)))) return;
    const ch = document.querySelector('section.ch.on'); if (!ch) return;
    const rw = root.classList.contains('rw');
    const all = Array.prototype.filter.call(ch.querySelectorAll('.opts li button'), (x) => !x.closest('[hidden]') && x.offsetParent !== null && (!rw || x.closest('li.hasrw')));
    if (!all.length) return;
    e.preventDefault();
    const d = e.key === 'ArrowDown' ? 1 : -1, at = all.findIndex((x) => x.getAttribute('aria-pressed') === 'true');   // 갈래 묶음은 한 줄(egb)로 친다
    const k = at < 0 ? (d > 0 ? 0 : all.length - 1) : (at + d + all.length) % all.length;
    if (v !== 's') set('s');   // 요약을 보고 있었으면 고른 줄이 보이게 시나리오로
    all[k].click();
    if (all[k].scrollIntoView) all[k].scrollIntoView({ block: 'nearest' });
  });
})();

// 상단 Exam 선택: 지금 고른 시험 하나만 보이고, 마우스를 올리거나(휴대폰은 누르면) 아래로 목록이 펼쳐져 고른다
(function () {
  const exs = document.querySelector('.top .exs') || document.querySelector('.exs');
  if (!exs || exs.closest('.exdd')) return;
  const dd = document.createElement('div'), tg = document.createElement('button');
  dd.className = 'exdd'; tg.type = 'button'; tg.className = 'extg'; tg.setAttribute('aria-haspopup', 'true'); tg.setAttribute('aria-expanded', 'false');
  exs.parentNode.insertBefore(dd, exs); dd.appendChild(tg); dd.appendChild(exs);
  const lab = () => { const b = exs.querySelector('button[aria-pressed="true"]') || exs.querySelector('button'); tg.innerHTML = 'Exam ' + b.getAttribute('data-ex') + '<span class="car" aria-hidden="true">▾</span>'; };
  const shut = () => { dd.classList.remove('open'); tg.setAttribute('aria-expanded', 'false'); };
  lab(); new MutationObserver(lab).observe(exs, { subtree: true, attributes: true, attributeFilter: ['aria-pressed'] });
  tg.addEventListener('click', () => { const on = !dd.classList.contains('open'); dd.classList.toggle('open', on); tg.setAttribute('aria-expanded', on); });
  exs.addEventListener('click', (e) => { if (e.target.closest('button')) { shut(); if (document.activeElement) document.activeElement.blur(); } });
  document.addEventListener('click', (e) => { if (!dd.contains(e.target)) shut(); });
  dd.addEventListener('keydown', (e) => { if (e.key === 'Escape') { shut(); tg.focus(); } });
})();

// 단계 막대: 화면 아래 고정 띠 대신, 그래프 칸 맨 아래 단추로 그 자리에 펼친다(폭은 그래프 칸). 펼친 상태는 econ2.steps 에 남는다
(function () {
  const KO = document.documentElement.lang === 'ko', SK = 'econ2.steps';
  const L = KO ? ['단계 보기', '단계 접기'] : ['Show steps', 'Hide steps'];
  let on = false;
  try { on = localStorage.getItem(SK) === '1'; } catch (e) { }
  const btns = [];
  const paint = () => { document.documentElement.classList.toggle('stepon', on); btns.forEach((b) => { b.setAttribute('aria-expanded', on); b.querySelector('.t').textContent = L[on ? 1 : 0]; }); };
  document.querySelectorAll('.player').forEach((pl) => {
    const host = pl.closest('.panel') || pl.closest('.ch'), fig = host && host.querySelector('.fig');
    if (!fig || fig.contains(pl)) return;
    const b = document.createElement('button'); b.type = 'button'; b.className = 'stgl';
    b.innerHTML = '<span class="t"></span><span class="car" aria-hidden="true">▾</span>';
    b.addEventListener('click', () => { on = !on; try { localStorage.setItem(SK, on ? '1' : '0'); } catch (e) { } paint(); if (on) pl.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); });
    fig.appendChild(b); fig.appendChild(pl); btns.push(b);
  });
  paint();
})();

// 갈래가 있는 사건(예: 주가 — 호황 · 폭락): 목록에는 한 줄(이름만, 화살표 없이). 고르면 그래프 칸 오른쪽 위에 갈래 단추가 뜬다
(function () {
  const rows = Array.prototype.slice.call(document.querySelectorAll('li.egrp'));
  if (!rows.length) return;
  const hosts = new Map();
  const figOf = (el) => { const h = el.closest('.panel') || el.closest('.ch'); return h && h.querySelector('.fig'); };
  const lab = (b) => { const t = b.querySelector('.egt'); if (t) return t.innerHTML; const c = b.cloneNode(true); c.querySelectorAll('.egx,.q').forEach((x) => x.remove()); return c.innerHTML; };
  function paint(fig) {
    const v = hosts.get(fig); if (!v) return;
    const g = v.groups.find((x) => x.subs.some((s) => s.getAttribute('aria-pressed') === 'true'));
    v.box.hidden = !g; if (!g) { v.box.innerHTML = ''; return; }
    v.box.innerHTML = '';
    g.subs.forEach((s) => {
      const b = document.createElement('button'); b.type = 'button'; b.innerHTML = lab(s); b.setAttribute('aria-pressed', s.getAttribute('aria-pressed') === 'true');
      b.addEventListener('click', () => { if (s.getAttribute('aria-pressed') !== 'true') s.click(); });
      v.box.appendChild(b);
    });
  }
  rows.forEach((row) => {
    const subs = Array.prototype.slice.call(row.querySelectorAll('.egs li > button')), hd = row.querySelector('.egh'), fig = figOf(row);
    if (!subs.length || !hd || !fig) return;
    const li = document.createElement('li'), b = document.createElement('button');
    li.className = 'egl' + (row.classList.contains('imp') ? ' imp' : ''); b.type = 'button'; b.className = 'egb';
    b.innerHTML = hd.innerHTML; b.querySelectorAll('.up,.dn').forEach((x) => x.remove());   // 목록에는 화살표 없이
    b.setAttribute('aria-pressed', 'false');
    b.addEventListener('click', () => { const on = subs.find((s) => s.getAttribute('aria-pressed') === 'true'); (on || subs[0]).click(); });
    li.appendChild(b); row.before(li); row.classList.add('egfold');
    if (!hosts.has(fig)) { const box = document.createElement('div'); box.className = 'vsw'; box.setAttribute('role', 'group'); box.hidden = true; fig.insertBefore(box, fig.firstChild); hosts.set(fig, { box, groups: [] }); }
    const grp = { subs, b, li, row }; hosts.get(fig).groups.push(grp);
    const sync = () => { b.setAttribute('aria-pressed', subs.some((s) => s.getAttribute('aria-pressed') === 'true')); if (subs.some((s) => s.closest('li').classList.contains('hasrw'))) li.classList.add('hasrw'); paint(fig); };
    subs.forEach((s) => new MutationObserver(sync).observe(s, { attributes: true, attributeFilter: ['aria-pressed'] }));
    sync(); setTimeout(sync, 0); window.addEventListener('load', sync);
  });
})();

// 상단 설정 '정답 바로 보기': 켜면 모든 챕터 · 시나리오가 단계 전환 없이 마지막 결과로 열린다(econ2.instant)
(function () {
  const KO = document.documentElement.lang === 'ko', IK = 'econ2.instant', root = document.documentElement;
  let on = false;
  try { on = localStorage.getItem(IK) === '1'; } catch (e) { }
  root.classList.toggle('instant', on);
  const b = document.createElement('button'); b.type = 'button'; b.className = 'instb';
  b.title = KO ? '켜면 시나리오를 고를 때 단계 전환 없이 정답(마지막 결과)을 바로 보여 줍니다' : 'When on, every scenario opens at the final result, without the step-by-step transition';
  b.innerHTML = '<span class="sw" aria-hidden="true"></span>' + (KO ? '정답 바로 보기' : 'Skip to answer');
  const paint = () => { b.setAttribute('aria-pressed', on); root.classList.toggle('instant', on); };
  b.addEventListener('click', () => { on = !on; try { localStorage.setItem(IK, on ? '1' : '0'); } catch (e) { } paint(); document.dispatchEvent(new Event('econ2instant')); });
  paint();

  // 설정 단추(톱니): 누르면(넓은 화면은 올리면) 아래로 펼침 — 정답 바로 보기 · 언어
  const links = document.querySelector('.top .links'), lang = links && links.querySelector('a');
  const dd = document.createElement('div'), g = document.createElement('button'), pn = document.createElement('div');
  dd.className = 'setdd'; g.type = 'button'; g.className = 'setg'; g.setAttribute('aria-haspopup', 'true'); g.setAttribute('aria-expanded', 'false');
  g.setAttribute('aria-label', KO ? '설정' : 'Settings'); g.title = KO ? '설정' : 'Settings';
  g.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Z"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z"/></svg>';
  pn.className = 'setp'; pn.setAttribute('role', 'menu');
  pn.appendChild(b);
  if (lang) { const row = document.createElement('div'); row.className = 'setl'; row.innerHTML = '<span>' + (KO ? '언어' : 'Language') + '</span>'; lang.textContent = KO ? 'English' : '한국어'; row.appendChild(lang); pn.appendChild(row); }
  dd.appendChild(g); dd.appendChild(pn);
  if (links) links.appendChild(dd); else (document.querySelector('.top') || document.body).appendChild(dd);
  const shut = () => { dd.classList.remove('open'); g.setAttribute('aria-expanded', 'false'); };
  g.addEventListener('click', () => { const o = !dd.classList.contains('open'); dd.classList.toggle('open', o); g.setAttribute('aria-expanded', o); });
  document.addEventListener('click', (e) => { if (!dd.contains(e.target)) shut(); });
  dd.addEventListener('keydown', (e) => { if (e.key === 'Escape') { shut(); g.focus(); } });
})();
