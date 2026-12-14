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
  // 요약 · 시나리오 전환 줄은 없앴다. 시나리오 목록은 늘 보이고, 요약(파란 상자)은 위 '요약' 줄을 눌러 펼치고 접는다(처음엔 접힘, econ2.sum)
  {
    const SK = 'econ2.sum', root = document.documentElement;
    let open = false;
    try { open = localStorage.getItem(SK) === '1'; } catch (e) { /* 저장 불가 */ }
    const tgs = [];
    const paint = () => { root.classList.toggle('sumon', open); tgs.forEach((b) => b.setAttribute('aria-expanded', open)); };
    Array.prototype.forEach.call(document.querySelectorAll('.side .eq'), (eq) => {   // 요약 상자마다(한 칸에 여러 묶음이면 묶음마다)
      const b = document.createElement('button'); b.type = 'button'; b.className = 'sumtg';
      b.innerHTML = '<span>' + LAB[0] + '</span><span class="car" aria-hidden="true">▾</span>';
      b.addEventListener('click', () => {
        open = !open; try { localStorage.setItem(SK, open ? '1' : '0'); } catch (e) { }
        const calm = window.matchMedia('(prefers-reduced-motion:reduce)').matches;
        const els = () => Array.prototype.filter.call(document.querySelectorAll('.side .eq, .ch .cbox'), (x) => x.offsetParent !== null);
        const run = (list, opening) => Promise.all(list.map((x) => { if (calm) return null; const h = x.scrollHeight; x.style.overflow = 'hidden';
          return x.animate([{ height: '0px', opacity: 0, marginTop: '0px', marginBottom: '0px' }, { height: h + 'px', opacity: 1 }], { duration: 240, easing: 'cubic-bezier(.2,.8,.2,1)', direction: opening ? 'normal' : 'reverse' }).finished.catch(() => { }).then(() => { x.style.overflow = ''; }); }));
        if (open) { paint(); run(els(), true); window.dispatchEvent(new Event('resize')); }
        else { tgs.forEach((t) => t.setAttribute('aria-expanded', false)); run(els(), false).then(() => { paint(); window.dispatchEvent(new Event('resize')); }); }
      });
      eq.parentNode.insertBefore(b, eq); tgs.push(b);
    });
    paint();
    return;
  }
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

// 단계 막대: 그래프 칸 맨 아래 '단계 보기' 단추로 연다. 넓은 화면은 그래프 칸 오른쪽 아래에서 떠오르는 카드(폭은 그래프 칸),
// 좁은 화면은 그 자리 아래로 펼친다. 열고 닫을 때 부드럽게 움직인다. 펼친 상태는 econ2.steps 에 남는다
(function () {
  const KO = document.documentElement.lang === 'ko', SK = 'econ2.steps', root = document.documentElement;
  const L = KO ? ['단계 보기', '단계 접기'] : ['Show steps', 'Hide steps'];
  const wide = () => window.matchMedia('(min-width:901px)').matches;
  const calm = () => window.matchMedia('(prefers-reduced-motion:reduce)').matches;
  let on = false;
  try { on = localStorage.getItem(SK) === '1'; } catch (e) { }
  const items = [];
  const vis = (el) => el.getClientRects().length > 0;   // position:fixed 는 offsetParent 가 null 이라 이것으로 본다
  const shown = () => items.filter((x) => vis(x.pl) && vis(x.fig) && !x.pl.classList.contains('idle'));
  function place() {
    items.forEach((x) => { x.pl.classList.toggle('stfl', wide()); });
    // 닫을 때 그래프 칸이 위로 튀지 않게: 지금 스크롤 위치를 지키는 만큼만 아래 여백을 남기고, 위로 올리면 줄어든다
    const keep = (f) => { if (!f.style.paddingBottom) return; const cur = parseFloat(f.style.paddingBottom) || 0, nat = f.scrollHeight - cur, k = Math.max(0, Math.ceil(f.scrollTop + f.clientHeight - nat)); f.style.paddingBottom = k ? k + 'px' : ''; };
    const clear = (x) => { x.pl.style.left = x.pl.style.width = x.pl.style.bottom = ''; keep(x.fig); x.b.style.bottom = x.b.style.right = x.b.style.left = ''; x.b.classList.remove('stfix'); };
    if (!wide()) { items.forEach(clear); return; }
    const open = root.classList.contains('stepon') || root.classList.contains('stclosing');
    items.forEach((x) => { if (!open || !vis(x.pl) || !vis(x.fig) || x.pl.classList.contains('idle')) clear(x); });
    if (!open) return;
    // 카드는 그래프 칸 아래 끝에 붙고, 칸의 스크롤 끝은 카드 위(아래 여백 = 카드 높이). 단계 단추는 카드 바로 위
    shown().forEach((x) => {
      const fr = x.fig.getBoundingClientRect(), cs = getComputedStyle(x.fig);
      const padL = parseFloat(cs.paddingLeft) || 0, padR = parseFloat(cs.paddingRight) || 0, h = x.pl.offsetHeight;
      x.pl.style.left = (fr.left + padL) + 'px'; x.pl.style.width = Math.max(240, fr.width - padL - padR) + 'px';
      x.pl.style.bottom = Math.max(0, window.innerHeight - fr.bottom) + 'px';
      const bh = x.b.offsetHeight || 30, padR2 = parseFloat(cs.paddingRight) || 0;
      x.b.classList.add('stfix'); x.b.style.bottom = (Math.max(0, window.innerHeight - fr.bottom) + h + 2) + 'px'; x.b.style.left = Math.round(fr.left + fr.width / 2 - (x.b.offsetWidth || 90) / 2) + 'px'; void padR2;   // 카드 위 가운데
      x.fig.style.paddingBottom = (h + bh + 8) + 'px';
    });
  }
  const paint = () => { root.classList.toggle('stepon', on); items.forEach((x) => { x.b.setAttribute('aria-expanded', on); x.b.querySelector('.t').textContent = L[on ? 1 : 0]; }); place(); };
  function motion(el, open) {
    if (calm()) return Promise.resolve();
    let a;
    if (wide()) {
      // 카드는 칸 아래에서 밀려 올라오고(닫을 때는 내려가고), 단계 단추도 카드 위에 붙은 채 같이 움직인다
      const h = el.offsetHeight || 200, o = { duration: 300, easing: 'cubic-bezier(.22,.8,.24,1)', direction: open ? 'normal' : 'reverse' };
      a = el.animate([{ opacity: 0, transform: 'translateY(' + h + 'px)' }, { opacity: 1, transform: 'none' }], o);
      const bt = items.find((x) => x.pl === el); if (bt && bt.b.classList.contains('stfix')) bt.b.animate([{ transform: 'translateY(' + h + 'px)' }, { transform: 'none' }], o);
    }
    else { const h = el.scrollHeight; el.style.overflow = 'hidden'; a = el.animate([{ height: '0px', opacity: 0 }, { height: h + 'px', opacity: 1 }], { duration: 240, easing: 'cubic-bezier(.2,.8,.2,1)', direction: open ? 'normal' : 'reverse' }); }
    return a.finished.catch(() => { }).then(() => { el.style.overflow = ''; });
  }
  function toggle(x) {
    on = !on; try { localStorage.setItem(SK, on ? '1' : '0'); } catch (e) { }
    if (on) { paint(); motion(x.pl, true); if (!wide()) setTimeout(() => window.scrollBy({ top: 140, behavior: 'smooth' }), 60); }
    else { root.classList.add('stclosing'); motion(x.pl, false).then(() => { root.classList.remove('stclosing'); paint(); }); items.forEach((y) => { y.b.setAttribute('aria-expanded', false); y.b.querySelector('.t').textContent = L[0]; }); }
  }
  document.querySelectorAll('.player').forEach((pl) => {
    const host = pl.closest('.panel') || pl.closest('.ch'), fig = host && host.querySelector('.fig');
    if (!fig || fig.contains(pl) || pl.id === 'pl28s') return;   // 실업률(pl28s)은 단계 해설이 없다: 빈 카드가 뜨지 않게 단추 · 카드를 두지 않는다
    const b = document.createElement('button'); b.type = 'button'; b.className = 'stgl';
    b.innerHTML = '<span class="t"></span><span class="car" aria-hidden="true">▾</span>';
    const x = { pl, fig, b }; items.push(x);
    b.addEventListener('click', () => toggle(x));
    fig.appendChild(b); fig.appendChild(pl);
    fig.addEventListener('scroll', place, { passive: true });
  });
  let raf = 0; const later = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; place(); }); };
  ['resize', 'hashchange', 'load'].forEach((t) => window.addEventListener(t, later));
  document.addEventListener('click', () => setTimeout(later, 0));
  const mo = new MutationObserver(later); items.forEach((x) => mo.observe(x.pl, { attributes: true, attributeFilter: ['class'] }));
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
    if (!fig.isConnected && v.groups[0]) { const nf = figOf(v.groups[0].row); if (nf) fig = nf; }   // 챕터가 그래프 칸을 새로 만든 경우
    const g = v.groups.find((x) => x.subs.some((s) => s.getAttribute('aria-pressed') === 'true'));
    v.box.hidden = !g; if (!g) { v.box.innerHTML = ''; return; }
    // 갈래 고르기는 그래프 위가 아니라 '상황' 제목 바로 옆(글자형 단추)
    const sl = Array.prototype.slice.call(fig.querySelectorAll('.sitline')).find((x) => x.offsetParent !== null) || fig.querySelector('.sitline');
    if (sl && v.box.parentNode !== sl) sl.appendChild(v.box);
    // 상황 줄은 단계가 바뀔 때마다 새로 쓰이므로, 지워지면 다시 붙인다
    if (sl && v.obs !== sl) { v.obs = sl; new MutationObserver(() => { if (!v.box.hidden && v.box.parentNode !== sl) sl.appendChild(v.box); }).observe(sl, { childList: true }); }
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
    b._hd = hd;
  });
  // 같은 목록에서 이름이 겹치면(예: AD ▲ · AD ▼) 그 줄만 화살표를 남겨 구별한다
  const seen = {};
  document.querySelectorAll('.egb').forEach((b) => { const k = (b.closest('ul,ol') ? b.closest('.opts, .side') : document).id + '|' + b.textContent.trim(); (seen[k] = seen[k] || []).push(b); });
  Object.keys(seen).forEach((k) => { if (seen[k].length > 1) seen[k].forEach((b) => { if (b._hd) b.innerHTML = b._hd.innerHTML; }); });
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
  // 언어: KO | EN 두 단추(지금 언어가 채워짐). 고른 언어는 slides.lang 에 남기고 같은 챕터 주소로 옮긴다
  {
    const row = document.createElement('div'); row.className = 'setl';
    row.innerHTML = '<span>' + (KO ? '언어' : 'Language') + '</span><span class="lgs" role="group"><a href="/econ2/graphs/" data-l="ko">KO</a><a href="/econ2/graphs/en/" data-l="en">EN</a></span>';
    row.querySelectorAll('.lgs a').forEach((a) => {
      const cur = (a.dataset.l === 'ko') === KO; a.setAttribute('aria-current', cur ? 'true' : 'false');
      a.addEventListener('click', (e) => { e.preventDefault(); if (cur) return; try { localStorage.setItem('slides.lang', a.dataset.l); } catch (er) { } const go = () => { location.href = a.getAttribute('href') + location.search + location.hash; }; if (window.matchMedia('(prefers-reduced-motion:reduce)').matches) { go(); return; } document.documentElement.classList.add('leaving'); setTimeout(go, 170); });
    });
    if (lang) lang.remove();
    pn.appendChild(row);
  }
  dd.appendChild(g); dd.appendChild(pn);
  if (links) links.appendChild(dd); else (document.querySelector('.top') || document.body).appendChild(dd);
  const shut = () => { dd.classList.remove('open'); g.setAttribute('aria-expanded', 'false'); };
  g.addEventListener('click', () => { const o = !dd.classList.contains('open'); dd.classList.toggle('open', o); g.setAttribute('aria-expanded', o); });
  document.addEventListener('click', (e) => { if (!dd.contains(e.target)) shut(); });
  dd.addEventListener('keydown', (e) => { if (e.key === 'Escape') { shut(); g.focus(); } });
})();

/* 상단 챕터 탭 줄이 잘려 있으면 마우스로 눌러 좌우로 끌어 넘긴다. 끈 뒤에는 그 클릭으로 탭이 바뀌지 않게 */
(function () {
  const t = document.querySelector('.top .tabs'); if (!t) return;
  let x0 = null, s0 = 0, moved = false;
  t.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse' || e.button !== 0 || t.scrollWidth <= t.clientWidth) return;
    x0 = e.clientX; s0 = t.scrollLeft; moved = false;
  });
  window.addEventListener('pointermove', (e) => {
    if (x0 === null) return;
    const dx = e.clientX - x0;
    if (!moved && Math.abs(dx) > 5) { moved = true; t.classList.add('tdrag'); }
    if (moved) { t.scrollLeft = s0 - dx; e.preventDefault(); }
  });
  window.addEventListener('pointerup', () => { if (x0 === null) return; x0 = null; t.classList.remove('tdrag'); });
  t.addEventListener('click', (e) => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
})();

/* 설명 문장의 국면(단기 · 장기 줄)을 누르면 그 국면의 그래프 이동만 다시 보여 준다 */
(function () {
  const run = (ph) => {
    const r = ph.closest('.panel') || ph.closest('.ch'); if (!r) return;
    const pl = Array.prototype.slice.call(r.querySelectorAll('.player')).find((p) => !p.classList.contains('idle') && p.__phase);
    if (pl) pl.__phase(ph.getAttribute('data-g'));
  };
  document.addEventListener('click', (e) => { const ph = e.target.closest('.ph[data-g]'); if (ph) run(ph); });
  document.addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('.ph[data-g]')) { e.preventDefault(); run(e.target); } });
})();

/* 넓은 화면: 마우스 휠이 어디서든 먹히게. 휠 아래에 스크롤할 수 있는 칸이 없으면(여백 · 테두리 · 상단 막대 등)
   커서가 있는 쪽(왼쪽/오른쪽) 칸을 대신 스크롤한다 */
(function () {
  const can = (el, dy) => {
    const cs = getComputedStyle(el); if (!/(auto|scroll)/.test(cs.overflowY)) return false;
    return dy > 0 ? el.scrollTop + el.clientHeight < el.scrollHeight - 1 : el.scrollTop > 0;
  };
  document.addEventListener('wheel', (e) => {
    if (e.ctrlKey || !e.deltaY || !window.matchMedia('(min-width:901px)').matches) return;
    for (let el = e.target; el && el !== document.body && el.nodeType === 1; el = el.parentElement) if (can(el, e.deltaY)) return;
    // 페이지가 몇 px 만 넘치는 경우(넓은 화면)는 페이지 스크롤로 치지 않는다
    const se = document.scrollingElement; if (se && se.scrollHeight - innerHeight > 40 && (e.deltaY > 0 ? se.scrollTop + innerHeight < se.scrollHeight - 1 : se.scrollTop > 0)) return;
    const ch = document.querySelector('.ch.on'); if (!ch) return;
    const panes = Array.prototype.slice.call(ch.querySelectorAll('.side, .fig')).filter((p) => p.offsetParent !== null);
    if (!panes.length) return;
    let best = null, bd = Infinity;
    panes.forEach((p) => { const r = p.getBoundingClientRect(), d = e.clientX < r.left ? r.left - e.clientX : e.clientX > r.right ? e.clientX - r.right : 0; if (d < bd) { bd = d; best = p; } });
    if (best && can(best, e.deltaY)) { best.scrollTop += e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY; e.preventDefault(); }
  }, { passive: false });
})();

/* 넓은 화면: 왼쪽 · 오른쪽 칸은 화면 아래 끝까지 높이를 쓰고(페이지 자체는 스크롤되지 않게), 내용이 넘칠 때만 칸 안에서 스크롤 */
(function () {
  const wide = () => window.matchMedia('(min-width:901px)').matches;
  let raf = 0;
  // 오른쪽 칸 내용의 윗선 = 왼쪽 칸 첫 '요약' 줄 아래 구분선(--figtop). 그래프 위에 제목 줄이 있는 Ch32 는 제목 줄을 그 선에서 시작한다
  function base() {
    const ch = document.querySelector('.ch.on'); if (!ch) return;
    const see = (s) => Array.prototype.find.call(ch.querySelectorAll(s), (x) => x.offsetParent !== null);
    const side = see('.side'), tg = see('.sumtg'), fig = see('.fig'); if (!side || !tg || !fig) return;
    const line = tg.getBoundingClientRect().bottom + side.scrollTop, sub = ch.classList.contains('multi') ? see('.sub') : null;
    if (sub) { const d = Math.max(0, Math.round(line - side.getBoundingClientRect().top)) + 'px'; if (sub.style.paddingTop !== d) { sub.style.paddingTop = d; later(); } fig.style.setProperty('--figtop', '0px'); return; }
    fig.style.setProperty('--figtop', Math.max(0, Math.round(line - fig.getBoundingClientRect().top)) + 'px');
  }
  function fit() {
    raf = 0;
    const panes = Array.prototype.slice.call(document.querySelectorAll('.ch > .side, .ch > .fig, .ch .panel > .side, .ch .panel > .fig'));
    if (!wide()) { panes.forEach((p) => { p.style.height = p.style.maxHeight = p.style.minHeight = ''; }); document.querySelectorAll('.ch.multi > .sub').forEach((x) => { x.style.paddingTop = ''; }); return; }
    panes.filter((p) => p.offsetParent !== null).forEach((p) => {
      const h = Math.max(240, Math.floor(window.innerHeight - (p.getBoundingClientRect().top + window.scrollY) - 10));
      p.style.height = p.style.maxHeight = p.style.minHeight = h + 'px';
    });
    base();
  }
  const later = () => { if (!raf) raf = requestAnimationFrame(fit); };
  ['resize', 'hashchange', 'load'].forEach((t) => window.addEventListener(t, later));
  document.addEventListener('click', () => setTimeout(later, 0));
  const mo = new MutationObserver(later); mo.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  document.querySelectorAll('.ch, .panel').forEach((x) => mo.observe(x, { attributes: true, attributeFilter: ['class', 'hidden'] }));
  later(); setTimeout(later, 300);
})();

/* 공식 상자: 화살표를 기호 오른쪽에 붙였을 때 칸(또는 공식 줄) 밖으로 나가면 그 항목만 화살표를 기호 아래로 내린다 */
(function () {
  const fix = (t) => {
    t.classList.remove('bdown');
    const b = t.querySelector(':scope > span > b'); if (!b || !b.textContent.trim() && !b.querySelector('svg')) return;
    if (b.matches('.up,.dn') && b.textContent.replace(/[▲▼\s]/g, '')) { t.classList.add('bdown'); return; }   // 화살표에 숫자 · 글자가 붙으면 기호 자리를 밀지 않게 값 자리로
    const box = t.closest('.eqrow') || t.closest('.eq') || t, r = (b.querySelector('.arw') || b).getBoundingClientRect(), br = box.getBoundingClientRect();
    if (r.width && r.right > br.right + 1) t.classList.add('bdown');
  };
  let q = new Set(), raf = 0;
  const flush = () => { raf = 0; q.forEach(fix); q = new Set(); };
  const mo = new MutationObserver((ms) => { ms.forEach((m) => { const t = (m.target.nodeType === 1 ? m.target : m.target.parentNode).closest('.term'); if (t) q.add(t); }); if (!raf) raf = requestAnimationFrame(flush); });
  const watch = () => document.querySelectorAll('.term > span > b').forEach((b) => { if (!b.__w) { b.__w = 1; mo.observe(b, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] }); } });
  watch(); window.addEventListener('load', watch); setTimeout(watch, 500);
  window.addEventListener('resize', () => document.querySelectorAll('.term').forEach((t) => q.add(t)) || (raf || (raf = requestAnimationFrame(flush))));
})();

/* 넓은 화면: 상단 막대의 왼쪽 끝(제목)과 오른쪽 끝(설정)을 본문 왼쪽 칸 글 시작 · 오른쪽 칸 끝에 맞춘다 */
(function () {
  const tin = document.querySelector('.top .in'); if (!tin) return;
  function al() {
    if (!window.matchMedia('(min-width:901px)').matches) { tin.style.paddingLeft = tin.style.paddingRight = ''; return; }
    const ch = document.querySelector('.ch.on'); if (!ch) return;
    const sd = Array.prototype.find.call(ch.querySelectorAll('.side'), (x) => x.offsetParent !== null), fg = Array.prototype.find.call(ch.querySelectorAll('.fig'), (x) => x.offsetParent !== null);
    const ir = tin.getBoundingClientRect();
    if (sd) { const r = sd.getBoundingClientRect(); tin.style.paddingLeft = Math.max(8, Math.round(r.left + (parseFloat(getComputedStyle(sd).paddingLeft) || 0) - ir.left)) + 'px'; }
    if (fg) { const r = fg.getBoundingClientRect(); tin.style.paddingRight = Math.max(8, Math.round(ir.right - r.right + (parseFloat(getComputedStyle(fg).paddingRight) || 0))) + 'px'; }
  }
  let raf = 0; const later = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; al(); }); };
  ['resize', 'hashchange', 'load'].forEach((t) => window.addEventListener(t, later));
  later(); setTimeout(later, 400);
})();

/* 챕터 · 하위 탭 · Exam 전환: 본문이 하얗게 비었다가 자리가 잡힌 뒤 부드럽게 나타난다(배치가 바뀌는 순간은 보이지 않게).
   언어 전환으로 떠난 화면에 뒤로 가기로 돌아오면(bfcache) 다시 보이게 한다 */
(function () {
  const main = document.querySelector('main'); if (!main || !main.animate) return;
  let an = null;
  document.addEventListener('click', (e) => {
    const b = e.target.closest && e.target.closest('.tabs button, .sub button, .exs button');
    if (!b || b.getAttribute('aria-selected') === 'true' || b.getAttribute('aria-pressed') === 'true' || window.matchMedia('(prefers-reduced-motion:reduce)').matches) return;
    if (an) an.cancel();
    an = main.animate([{ opacity: 0 }, { opacity: 0, offset: .25 }, { opacity: 1 }], { duration: 320, easing: 'ease-out' });
  }, true);
  window.addEventListener('pageshow', (e) => { if (e.persisted) document.documentElement.classList.remove('leaving'); });
})();
