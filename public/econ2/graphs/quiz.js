/* 퀴즈 모드: 문제가 있는 예시만 목록에 남기고, 예시를 고르면 그 예시의 객관식 문항이 나온다.
   보기 하나를 고르면 정답 · 풀이와 함께 그 예시의 그래프와 단계 해설이 나온다.
   여러 예시에 걸친 문항은 각 예시 아래에 모두 나오고 답은 한 번만 고른다. 예시가 없는 문항과 챕터별 서술형은 예시를 고르지 않은 화면에 둔다.
   화면에 넣는 HTML 은 모두 이 사이트의 자료(app.js 가 만든 단계, quiz-data.js, quiz-bank.json)에서 온다. */
(function () {
  'use strict';
  const D = window.QZ_DATA; if (!D) return;
  const root = document.documentElement, KO = root.lang === 'ko', L = (p) => p[KO ? 0 : 1];
  const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => Array.prototype.slice.call((r || document).querySelectorAll(s));
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const SPOT = { '23c': ['#p23c .fig', '#o23c'], '23r': ['#p23r .fig', '#o23r'], '24c': ['#p24c .fig', '#o24c'], '24a': ['#p24a .fig', '#o24a'], '25': ['#c25 .fig', '#o25'], '26': ['#c26 .fig', '#c26 .side'], '29': ['#c29 .fig', '#o29'], '30': ['#c30 .fig', '#o30'], '33': ['#c33 .fig', '#c33 .side'], '28w': ['#p28w .fig', '#o28'], '28u': ['#p28u .fig', '#o28s'], '35': ['#c35 .fig', '#c35 .side'], '31f': ['#p31f .fig', '#o31f'], '31x': ['#p31x .fig', '#o31x'], '32': ['#c32 .fig', '#c32 .side'] };
  const T = KO ? {
    tag: '퀴즈', pick: '목록에서 예시를 고르면 객관식 문제가 나옵니다. 보기를 고르면 정답 · 풀이와 그래프가 나옵니다.', start: '첫 문제부터 풀기 ›', prevEv: '이전 예시', nextEv: '다음 예시', next: '다음 예시 ›',
    right: '정답', wrong: '오답', steps: '그래프 단계', sit: '상황', none: '이 예시에는 문제가 없습니다.',
    also: '이 문제가 걸쳐 있는 다른 예시', essay: '서술형', concept: '개념 문제', model: '모범답안', pts: '점', graph: '그래프로 확인', trap: '주의', count: (n) => n + '문항',
    reset: (n) => '기록 지우고 처음부터 (' + n + '문항 푼 기록)', ask: (n) => '이 챕터에서 푼 ' + n + '문항의 답 기록을 지울까요? 지운 뒤에는 되돌릴 수 없습니다.',
    score: (ok, n, all) => '맞힌 문항 <b>' + ok + '</b> / 푼 문항 ' + n + ' · 전체 ' + all + '문항', fail: '문제를 불러오지 못했습니다. 인터넷 연결을 확인하고 새로 고침해 주세요.'
  } : {
    tag: 'Quiz', pick: 'Pick an example from the list to get its multiple-choice questions. Choose an answer to see the solution and the graph.', start: 'Start with the first question ›', prevEv: 'Previous example', nextEv: 'Next example', next: 'Next example ›',
    right: 'Correct', wrong: 'Not quite', steps: 'Steps on the graph', sit: 'Situation', none: 'There is no question for this example.',
    also: 'Other examples this question covers', essay: 'Essay', concept: 'Concept questions', model: 'Model answer', pts: ' pts', graph: 'Check on the graph', trap: 'Watch out', count: (n) => n + (n === 1 ? ' question' : ' questions'),
    reset: (n) => 'Reset and start over (' + n + ' answered)', ask: (n) => 'Clear your answers to the ' + n + (n === 1 ? ' question' : ' questions') + ' you answered in this chapter? This cannot be undone.',
    score: (ok, n, all) => 'Correct <b>' + ok + '</b> of ' + n + ' answered · ' + all + (all === 1 ? ' question' : ' questions') + ' in all', fail: 'The questions could not be loaded. Check your connection and reload the page.'
  };

  const SK = 'econ2.quiz';
  const store = (() => { try { const v = JSON.parse(localStorage.getItem(SK) || '{}'); return { mc: v.mc || {} }; } catch (e) { return { mc: {} }; } })();
  const save = () => { try { localStorage.setItem(SK, JSON.stringify(store)); } catch (e) { } };

  let bank = null, failed = false;
  const units = {};
  const title = (b) => { const c = b.cloneNode(true); $$('.dir, .q, .egt', c).forEach((x) => x.remove()); return c.innerHTML.trim(); };
  const allBtns = (u) => $$('li button', u.scope);
  // 앞 · 다음 예시: 목록을 하나로 합친 챕터(uni.js)는 두 묶음을 이어서 넘긴다
  const navScope = (u) => (u.ch && u.ch.classList.contains('uni') ? $(':scope > .side', u.ch) || u.scope : u.scope);
  const visible = (u) => $$('li button', navScope(u)).filter((x) => !x.closest('[hidden]') && x.offsetParent !== null);
  const pressed = (u) => allBtns(u).find((x) => x.getAttribute('aria-pressed') === 'true' && !x.closest('[hidden]')) || null;
  const idsFor = (key, idx) => Object.keys(D.tags).filter((id) => D.tags[id][0] === key && (idx == null ? !D.tags[id][1].length : D.tags[id][1].indexOf(idx) >= 0));

  // 목록 표시: 문제가 있는 예시(hasqz) · 그 예시의 문항을 모두 푼 예시(qzdone: 다 맞으면 qzok ✓, 하나라도 틀리면 qzno ✗) · 문제가 하나도 없는 묶음(noqz)
  const right = (id) => bank && bank[id] && store.mc[id] === bank[id].ans;
  function mark(u) {
    allBtns(u).forEach((b, i) => {
      const ids = idsFor(u.key, i), li = b.parentNode, done = ids.length > 0 && ids.every((id) => store.mc[id] != null);
      li.classList.toggle('hasqz', ids.length > 0); li.classList.toggle('qzdone', done);
      li.classList.toggle('qzok', done && !!bank && ids.every(right)); li.classList.toggle('qzno', done && !!bank && !ids.every(right));
    });
    $$('li.egrp', u.scope).forEach((g) => g.classList.toggle('hasqz', !!$('li.hasqz', g)));   // 같은 요인으로 묶은 줄(uni.js)
    (u.scope.classList.contains('opts') ? [u.scope] : $$('.opts', u.scope)).forEach((o) => o.classList.toggle('noqz', !$('li.hasqz', o)));
  }

  /* ── 객관식 문항 ── */
  function mcHTML(id, key, idx) {
    const m = bank && bank[id]; if (!m) return '';
    const got = store.mc[id], done = got != null, tg = D.tags[id] || [key, []], others = tg[1].filter((i) => i !== idx);
    const u = units[tg[0]], bs = u ? allBtns(u) : [];
    const chips = others.length && u ? '<p class="qzalso"><span class="lb">' + T.also + '</span>' + others.map((i) => (bs[i] ? '<button type="button" class="qzchip" data-go="' + tg[0] + ':' + i + '">' + title(bs[i]) + '</button>' : '')).join('') + '</p>' : '';
    return '<div class="qzmc" data-id="' + id + '" data-key="' + key + '" data-idx="' + (idx == null ? '' : idx) + '">' +
      '<p class="qzq">' + esc(L(m.q)) + '</p>' +
      (m.term ? '<p class="qzterm">' + esc(L(m.term)).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>') + '</p>' : '') +   // 핵심 용어 풀이(강조)
      '<div class="qzopts">' + m.opts.map((o, i) => '<button type="button" data-i="' + i + '" class="' + (done && i === m.ans ? 'ok' : done && i === got ? 'no' : '') + '"><i>' + 'abcd'[i] + '</i>' + esc(L(o)) + '</button>').join('') + '</div>' +
      (done ? '<div class="qzfb"><b class="' + (got === m.ans ? 'ok' : 'no') + '">' + (got === m.ans ? T.right : T.wrong) + '</b><ol>' + m.sol.map((s) => '<li>' + esc(L(s)) + '</li>').join('') + '</ol>' + (m.trap ? '<p class="qztrap"><span class="lb">' + T.trap + '</span>' + esc(L(m.trap)) + '</p>' : '') + '</div>' : '') +
      chips + '</div>';
  }
  function reMC(id) { $$('.qzmc[data-id="' + id + '"]').forEach((n) => { const idx = n.getAttribute('data-idx'), t = document.createElement('div'); t.innerHTML = mcHTML(id, n.getAttribute('data-key'), idx === '' ? null : +idx); n.replaceWith(t.firstChild); }); }

  /* ── 서술형 ── */
  function essayHTML(u) {
    const e = D.essay[u.key]; if (!e) return '';
    const bs = allBtns(u);
    return '<details class="qzbox qzessay"><summary><span class="lb">' + T.essay + '</span>' + esc(L(e.t)) + '</summary>' +
      '<p class="qzstem">' + esc(L(e.stem)) + '</p><ol>' +
      e.parts.map((p) => '<li><p>' + esc(L(p.q)) + ' <span class="qzpt">(' + p.p + T.pts + ')</span></p><details class="qzans"><summary>' + T.model + '</summary><p>' + esc(L(p.a)) + '</p></details></li>').join('') + '</ol>' +
      (e.rel && e.rel.length ? '<p class="qzalso"><span class="lb">' + T.graph + '</span>' + e.rel.map((i) => (bs[i] ? '<button type="button" class="qzchip" data-go="' + u.key + ':' + i + '">' + title(bs[i]) + '</button>' : '')).join('') + '</p>' : '') +
      '</details>';
  }

  // 이 챕터(묶음)의 문항 중 답한 것
  const answered = (u) => Object.keys(D.tags).filter((id) => D.tags[id][0] === u.key && store.mc[id] != null);

  /* ── 예시를 고르지 않은 화면 ── */
  function buildIdle(u) {
    u.ev = null; u.fig.classList.add('qzhide');
    const done = answered(u), n = done.length, all = Object.keys(D.tags).filter((id) => D.tags[id][0] === u.key).length;
    u.card.innerHTML = '<div class="qzhd"><span class="qztag">' + T.tag + '</span></div><p class="qznote">' + T.pick + '</p>' +
      (failed ? '<p class="qznote qzfail">' + T.fail + '</p>' : n && bank ? '<p class="qzscore">' + T.score(done.filter(right).length, n, all) + '</p>' : '') + '<div class="qzft">' +
      (n ? '<button type="button" class="qzbtn qzreset" data-act="reset">' + T.reset(n) + '</button>' : '') +
      '<button type="button" class="qzbtn" data-act="start">' + T.start + '</button></div>';
    const ids = idsFor(u.key, null);
    u.more.innerHTML = essayHTML(u) + (ids.length && bank ? '<details class="qzbox"><summary><span class="lb">' + T.concept + '</span>' + T.count(ids.length) + '</summary>' + ids.map((id) => mcHTML(id, u.key, null)).join('') + '</details>' : '');
  }

  /* ── 예시 한 개: 그 예시의 객관식 문항. 하나라도 답하면 그래프(마지막 단계)와 단계 해설을 보인다 ── */
  function buildEvent(u, b) {
    const idx = allBtns(u).indexOf(b), ids = idsFor(u.key, idx), vis = visible(u);
    const sit = $('.sitline .st', u.host), ttl = title(b), tt = document.createElement('i'); tt.innerHTML = ttl;
    const sitTxt = sit && sit.textContent.trim() && sit.textContent.trim() !== tt.textContent.trim() ? sit.innerHTML : '';
    u.ev = { idx, ids, shown: false };
    u.fig.classList.add('qzhide');
    u.card.innerHTML =
      '<div class="qzhd"><span class="qztag">' + T.tag + '</span><span class="qznav"><button type="button" data-nav="-1" aria-label="' + T.prevEv + '">‹</button><span>' + (vis.indexOf(b) + 1) + ' / ' + vis.length + '</span><button type="button" data-nav="1" aria-label="' + T.nextEv + '">›</button></span></div>' +
      '<h3>' + ttl + '</h3>' + (sitTxt ? '<p class="qzsit"><span class="lb">' + T.sit + '</span>' + sitTxt + '</p>' : '') +
      (ids.length ? (failed ? '<p class="qznote qzfail">' + T.fail + '</p>' : ids.map((id) => mcHTML(id, u.key, idx)).join('')) : '<p class="qznote">' + T.none + '</p>') +
      '<div class="qzft"><button type="button" class="qzbtn" data-nav="1">' + T.next + '</button></div>';
    u.more.innerHTML = '';
    reveal(u);
  }
  function reveal(u) {
    const ev = u.ev; if (!ev || ev.shown) return;
    if (ev.ids.length && (!bank || !ev.ids.some((id) => store.mc[id] != null))) return;
    ev.shown = true;
    u.fig.classList.remove('qzhide');
    const pl = u.ph && u.ph._pl;
    if (pl && pl.len()) pl.end();   // 보이는 상태에서 마지막 단계를 다시 그린다
    const lis = $$('.steps li[data-i]', u.ph || document.createElement('div'));
    u.more.innerHTML = u.key !== '28u' && lis.length ? '<div class="qzbox open"><p class="qzbt"><span class="lb">' + T.steps + '</span></p><ol class="qzsteps">' + lis.map((li) => {
      const g = $('.gl > span', li), k = $('.k', li), tx = $('.tx', li), sm = $('.sm', li);
      return (g ? '<li class="g">' + g.innerHTML + '</li>' : '') + '<li>' + (k && k.textContent.trim() ? '<b>' + k.innerHTML + '</b>' : '') + '<span>' + (tx ? tx.innerHTML.replace(/<br>/g, ' ') : '') + '</span>' + (sm ? '<small>' + sm.innerHTML + '</small>' : '') + '</li>';
    }).join('') + '</ol></div>' : '';
  }

  function refresh(u, force) {
    const qz = root.classList.contains('qz');
    u.card.hidden = u.more.hidden = !qz;
    if (!qz) { u.fig.classList.remove('qzhide'); u.cur = undefined; u.ev = null; return; }
    const b = pressed(u);
    if (!force && b === u.cur) return;
    u.cur = b;
    if (b) buildEvent(u, b); else buildIdle(u);
  }
  const each = (f) => Object.keys(units).forEach((k) => f(units[k]));

  function go(key, idx) {
    const u = units[key], b = u && allBtns(u)[idx]; if (!b) return;
    if (b.offsetParent === null) { const subs = $$('.sub button', u.ch); for (let i = 0; i < subs.length && b.offsetParent === null; i++) subs[i].click(); }
    if (b.getAttribute('aria-pressed') !== 'true') b.click();
    const top = $('.top'), y = u.fig.getBoundingClientRect().top - (top ? top.offsetHeight : 0) - 8;
    if (window.matchMedia('(max-width:900px)').matches) window.scrollTo({ top: window.scrollY + y }); else u.fig.scrollTo({ top: 0 });
  }
  function nav(u, d) {
    const vis = visible(u); if (!vis.length) return;
    const at = vis.indexOf(pressed(u)), k = at < 0 ? (d > 0 ? 0 : vis.length - 1) : (at + d + vis.length) % vis.length;
    if (k !== at) { vis[k].click(); if (!window.matchMedia('(max-width:900px)').matches) u.fig.scrollTo({ top: 0 }); }
  }
  function onClick(u, e) {
    const t = e.target.closest('button'); if (!t) return;
    if (t.hasAttribute('data-nav')) return nav(u, +t.getAttribute('data-nav'));
    if (t.hasAttribute('data-go')) { const p = t.getAttribute('data-go').split(':'); return go(p[0], +p[1]); }
    if (t.getAttribute('data-act') === 'start') return nav(u, 1);
    if (t.getAttribute('data-act') === 'reset') {
      const ids = answered(u); if (!ids.length) return;
      ids.forEach((id) => { delete store.mc[id]; }); save();
      each((x) => { mark(x); x.cur = undefined; refresh(x, true); });
      return;
    }
    const mc = t.closest('.qzmc');
    if (mc && t.parentNode.classList.contains('qzopts')) {
      const id = mc.getAttribute('data-id'); store.mc[id] = +t.getAttribute('data-i'); save(); reMC(id);   // 이미 답한 문항도 다른 보기를 누르면 답이 바뀐다
      each((x) => { mark(x); reveal(x); });
    }
  }

  Object.keys(SPOT).forEach((key) => {
    const fig = $(SPOT[key][0]), scope = $(SPOT[key][1]); if (!fig || !scope) return;
    const host = fig.closest('.panel') || fig.closest('.ch'), card = document.createElement('div'), mo = document.createElement('div');
    card.className = 'qzcard'; mo.className = 'qzmore'; card.hidden = mo.hidden = true; card.setAttribute('aria-live', 'polite');
    fig.insertBefore(card, fig.firstChild); fig.appendChild(mo);
    const u = units[key] = { key, fig, scope, host, ch: fig.closest('.ch'), ph: $('.player', host), card, more: mo, cur: undefined, ev: null };
    scope.addEventListener('click', (e) => { if (e.target.closest('li button')) setTimeout(() => refresh(u, true), 0); });
    card.addEventListener('click', (e) => onClick(u, e)); mo.addEventListener('click', (e) => onClick(u, e));
    // 넓은 화면의 카드는 높이가 고정이라 안에서 스크롤된다: 아래에 더 있으면 끝을 흐리게 해 알린다
    const more = () => card.classList.toggle('qzbelow', card.scrollHeight - card.scrollTop - card.clientHeight > 4);
    card.addEventListener('scroll', more, { passive: true });
    new MutationObserver(() => requestAnimationFrame(more)).observe(card, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden'] });
    window.addEventListener('resize', more);
    mark(u);
  });

  const enter = () => { if (root.classList.contains('qz')) $$('.fig[data-v="s"] .gsw button[data-v="g"]').forEach((b) => b.click()); each((u) => refresh(u, true)); };
  document.addEventListener('econ2mode', enter);
  document.addEventListener('click', (e) => { if (e.target.closest('.tabs, .sub')) setTimeout(() => each((u) => refresh(u, false)), 0); });
  // 퀴즈 모드에서 이미 고른 챕터 탭 · 하위 탭을 다시 누르면 예시 선택을 풀고 처음 화면(초기화 · 첫 문제부터 풀기)으로
  document.addEventListener('click', (e) => {
    const t = e.target.closest('.tabs button, .sub button');
    if (!t || !root.classList.contains('qz') || t.getAttribute('aria-selected') !== 'true') return;
    const sec = t.closest('.ch') || document.getElementById('c' + String(t.getAttribute('data-ch') || '').replace(/^ch/, ''));
    if (!sec) return;
    each((u) => { if (u.ch === sec && u.fig.offsetParent !== null) { const b = pressed(u); if (b) b.click(); } });
  }, true);
  enter();
  fetch('/econ2/graphs/quiz-bank.json?v=20261209b').then((r) => r.json()).then((d) => {
    bank = {}; d.ch.forEach((c) => c.mc.forEach((m) => { bank[m.id] = m; }));
    each(mark);
    if (root.classList.contains('qz')) each((u) => { u.cur = undefined; refresh(u, true); });
  }).catch(() => { failed = true; if (root.classList.contains('qz')) each((u) => { u.cur = undefined; refresh(u, true); }); });
  if (/[?&]qztest/.test(location.search)) window.QZ_TEST = { units, store, bank: () => bank };
})();
