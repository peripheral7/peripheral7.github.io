/* 퀴즈 모드: 예시마다 결과 문장의 빈칸을 채우고(곡선 · 방향), 답을 고를 때마다 그래프가 그 단계까지 나온다.
   객관식 문항(quiz-bank.json)은 관련 예시 아래에, 챕터별 서술형은 예시를 고르지 않은 화면에 둔다.
   화면에 넣는 HTML 은 모두 이 사이트의 자료(app.js 가 만든 문장, quiz-data.js, quiz-bank.json)에서 온다. */
(function () {
  'use strict';
  const D = window.QZ_DATA; if (!D) return;
  const root = document.documentElement, KO = root.lang === 'ko', L = (p) => p[KO ? 0 : 1];
  const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => Array.prototype.slice.call((r || document).querySelectorAll(s));
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const SPOT = { '29': ['#c29 .fig', '#o29'], '30': ['#c30 .fig', '#o30'], '33': ['#c33 .fig', '#c33 .side'], '28w': ['#p28w .fig', '#o28'], '28u': ['#p28u .fig', '#o28s'], '35': ['#c35 .fig', '#c35 .side'], '31f': ['#p31f .fig', '#o31f'], '31x': ['#p31x .fig', '#o31x'], '32': ['#c32 .fig', '#c32 .side'] };
  const T = KO ? {
    tag: '퀴즈', pick: '예시를 고르면 그 예시의 문제가 나온다. 답을 고를 때마다 그래프가 그 단계까지 나온다.', start: '첫 예시부터 풀기 ›', prevEv: '이전 예시', nextEv: '다음 예시', show: '정답 보기', again: '다시 풀기', next: '다음 예시 ›',
    right: '정답', wrong: '오답', up: '▲ 오른다 · 늘어난다', dn: '▼ 내린다 · 줄어든다', same: '= 그대로', back: '↩ 원래 수준으로 돌아온다',
    score: (a, b) => '빈칸 ' + b + '개 가운데 ' + a + '개 정답', shown: '정답을 표시했다.', steps: '해설', sit: '상황', blank: (n) => n + '번 빈칸',
    rel: '이 예시와 관련된 문제', also: '이 문제가 걸쳐 있는 다른 예시', essay: '서술형', concept: '개념 문제', model: '모범답안', pts: '점', graph: '그래프로 확인', trap: '주의', count: (n) => n + '문항'
  } : {
    tag: 'Quiz', pick: 'Pick an example to get its question. Each answer brings up the graph for that step.', start: 'Start with the first example ›', prevEv: 'Previous example', nextEv: 'Next example', show: 'Show answers', again: 'Try again', next: 'Next example ›',
    right: 'Correct', wrong: 'Not quite', up: '▲ rises', dn: '▼ falls', same: '= unchanged', back: '↩ returns to its starting level',
    score: (a, b) => a + ' of ' + b + ' blanks correct', shown: 'Answers shown.', steps: 'Explanation', sit: 'Situation', blank: (n) => 'Blank ' + n,
    rel: 'Questions on this example', also: 'Other examples this question covers', essay: 'Essay', concept: 'Concept questions', model: 'Model answer', pts: ' pts', graph: 'Check on the graph', trap: 'Watch out', count: (n) => n + (n === 1 ? ' question' : ' questions')
  };

  const SK = 'econ2.quiz';
  const store = (() => { try { const v = JSON.parse(localStorage.getItem(SK) || '{}'); return { mc: v.mc || {}, ev: v.ev || {} }; } catch (e) { return { mc: {}, ev: {} }; } })();
  const save = () => { try { localStorage.setItem(SK, JSON.stringify(store)); } catch (e) { } };

  let bank = null;
  const units = {};
  const title = (b) => { const c = b.cloneNode(true); $$('.dir, .q', c).forEach((x) => x.remove()); return c.innerHTML.trim(); };
  const allBtns = (u) => $$('li button', u.scope);
  const visible = (u) => allBtns(u).filter((x) => !x.closest('[hidden]') && x.offsetParent !== null);
  const pressed = (u) => allBtns(u).find((x) => x.getAttribute('aria-pressed') === 'true' && !x.closest('[hidden]')) || null;
  const idsFor = (key, idx) => Object.keys(D.tags).filter((id) => D.tags[id][0] === key && (idx == null ? !D.tags[id][1].length : D.tags[id][1].indexOf(idx) >= 0));

  function mark(u) { allBtns(u).forEach((b, i) => b.parentNode.classList.toggle('qzdone', !!store.ev[u.key + ':' + i])); }

  /* ── 객관식 문항 ── */
  function mcHTML(id, key, idx) {
    const m = bank && bank[id]; if (!m) return '';
    const got = store.mc[id], done = got != null, tg = D.tags[id] || [key, []], others = tg[1].filter((i) => i !== idx);
    const u = units[tg[0]], bs = u ? allBtns(u) : [];
    const chips = others.length && u ? '<p class="qzalso"><span class="lb">' + T.also + '</span>' + others.map((i) => (bs[i] ? '<button type="button" class="qzchip" data-go="' + tg[0] + ':' + i + '">' + title(bs[i]) + '</button>' : '')).join('') + '</p>' : '';
    return '<div class="qzmc" data-id="' + id + '" data-key="' + key + '" data-idx="' + (idx == null ? '' : idx) + '">' +
      '<p class="qzq">' + esc(L(m.q)) + '</p>' +
      '<div class="qzopts">' + m.opts.map((o, i) => '<button type="button" data-i="' + i + '"' + (done ? ' disabled' : '') + ' class="' + (done && i === m.ans ? 'ok' : done && i === got ? 'no' : '') + '"><i>' + 'abcd'[i] + '</i>' + esc(L(o)) + '</button>').join('') + '</div>' +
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

  /* ── 예시를 고르지 않은 화면 ── */
  function buildIdle(u) {
    u.st = null; u.fig.classList.add('qzhide');
    u.card.innerHTML = '<div class="qzhd"><span class="qztag">' + T.tag + '</span></div><p class="qznote">' + T.pick + '</p><div class="qzft"><button type="button" class="qzbtn" data-act="start">' + T.start + '</button></div>';
    const ids = idsFor(u.key, null);
    u.more.innerHTML = essayHTML(u) + (ids.length && bank ? '<details class="qzbox"><summary><span class="lb">' + T.concept + '</span>' + T.count(ids.length) + '</summary>' + ids.map((id) => mcHTML(id, u.key, null)).join('') + '</details>' : '');
  }

  /* ── 예시 한 개 ── */
  function buildEvent(u, b) {
    const pl = u.ph && u.ph._pl;
    if (pl && pl.len()) pl.end();
    const rs = $('.rsent.auto', u.host) || $('.rsent', u.host), tmp = document.createElement('p');
    tmp.innerHTML = rs ? rs.innerHTML : '';
    const blanks = [];
    $$('.slot', tmp).forEach((s) => {
      const cl = s.classList, txt = s.textContent.trim(), bi = s.hasAttribute('data-b') ? +s.getAttribute('data-b') : -1;
      let bl = null;
      if (cl.contains('mv')) {
        const m = KO ? /^(.+?)\s*가 (?:더 )?(왼쪽|오른쪽)으로/.exec(txt) : /^(.+?) shifts? (?:further )?(left|right)/.exec(txt);
        if (m) {
          const cv = m[1].split(KO ? ' 와 ' : ' and ').join('+'), dir = /왼쪽|left/.test(m[2]) ? 'l' : 'r';
          let cs = (D.curves[u.key] || []).map((c) => c.join('+')); if (cs.indexOf(cv) < 0) cs = [cv];
          bl = { ans: cv + '|' + dir, opts: [] };
          cs.forEach((c) => ['l', 'r'].forEach((d) => bl.opts.push([c + '|' + d, esc(c.split('+').join(' · ')) + ' ' + (d === 'l' ? '←' : '→')])));
        }
      } else if (cl.contains('back')) bl = { ans: 'back', dir: true };
      else if (cl.contains('up') || cl.contains('dn') || (cl.contains('same') && /그대로|unchanged|stays? the same/i.test(txt))) {
        const a = cl.contains('up') ? 'up' : cl.contains('dn') ? 'dn' : 'same', am = u.key === '29' && a !== 'same' && /\$([\d,]+)/.exec(txt);
        if (am) {
          // Ch29: 방향과 크기를 함께 고른다. 오답 금액은 승수를 곱하지 않은 값(또는 처음 예금을 빼지 않은 값)
          const n = +am[1].replace(/,/g, ''), alt = n === 900 || n === 450 ? n / 0.9 : n / 10, f = (v) => '$' + Math.round(v).toLocaleString('en-US');
          bl = { ans: a + '|' + n, opts: [] };
          ['up', 'dn'].forEach((d) => [Math.max(n, alt), Math.min(n, alt)].forEach((v) => bl.opts.push([d + '|' + v, (d === 'up' ? '▲ ' : '▼ ') + f(v)])));
        } else bl = { ans: a, dir: true };
      }
      const sp = document.createElement('span');
      if (bl) { bl.full = s.innerHTML; bl.cls = s.className.replace(/\s*pulse/, ''); bl.b = bi; bl.n = blanks.length; blanks.push(bl); sp.className = 'qzb'; sp.setAttribute('data-n', bl.n); sp.textContent = String(bl.n + 1); }
      else { sp.className = 'qzb late'; sp.setAttribute('data-full', s.innerHTML); sp.textContent = '?'; }
      s.replaceWith(sp);
    });
    const back = blanks.some((x) => x.ans === 'back');
    blanks.forEach((x) => { if (x.dir) x.opts = [['up', T.up], ['dn', T.dn], ['same', T.same]].concat(back ? [['back', T.back]] : []); });

    const all = allBtns(u), vis = visible(u), sit = $('.sitline .st', u.host), ttl = title(b), tt = document.createElement('i'); tt.innerHTML = ttl;
    const sitTxt = sit && sit.textContent.trim() && sit.textContent.trim() !== tt.textContent.trim() ? sit.innerHTML : '';
    u.st = { b, idx: all.indexOf(b), blanks, at: 0, right: 0, done: false, pl };
    u.fig.classList.add('qzhide');
    u.card.innerHTML =
      '<div class="qzhd"><span class="qztag">' + T.tag + '</span><span class="qznav"><button type="button" data-nav="-1" aria-label="' + T.prevEv + '">‹</button><span>' + (vis.indexOf(b) + 1) + ' / ' + vis.length + '</span><button type="button" data-nav="1" aria-label="' + T.nextEv + '">›</button></span></div>' +
      '<h3>' + ttl + '</h3>' + (sitTxt ? '<p class="qzsit"><span class="lb">' + T.sit + '</span>' + sitTxt + '</p>' : '') +
      '<p class="qzs">' + tmp.innerHTML + '</p><div class="qzo" role="group"></div>' +
      '<div class="qzft"><button type="button" class="qzlink" data-act="show">' + T.show + '</button></div>';
    u.more.innerHTML = '';
    if (blanks.length) opts(u); else finish(u, true);
  }

  function opts(u) {
    const st = u.st, bl = st.blanks[st.at];
    $$('.qzb', u.card).forEach((x) => x.classList.toggle('on', x.getAttribute('data-n') === String(st.at)));
    $('.qzo', u.card).innerHTML = '<span class="qzon" aria-label="' + T.blank(st.at + 1) + '">' + (st.at + 1) + '</span>' + bl.opts.map((o) => '<button type="button" data-v="' + o[0] + '">' + o[1] + '</button>').join('');
  }
  const step = (u, k) => { const sb = $('.steps li[data-i="' + k + '"] > button', u.ph); if (sb) sb.click(); };
  function fill(u, bl, how) {
    const sp = $('.qzb[data-n="' + bl.n + '"]', u.card); if (!sp) return;
    sp.className = 'qzb done ' + how; sp.innerHTML = '<b class="' + bl.cls + '">' + bl.full + '</b>';
  }
  function answer(u, v) {
    const st = u.st; if (!st || st.done) return;
    const bl = st.blanks[st.at], ok = v === bl.ans;
    if (ok) st.right++;
    fill(u, bl, ok ? 'ok' : 'no');
    // 같은 단계의 빈칸(예: Y 와 P)을 모두 답한 뒤에 그래프를 그 단계로 옮긴다 — 먼저 옮기면 남은 답이 그래프에 보인다
    const nx = st.blanks[st.at + 1];
    if (bl.b >= 0 && st.pl && st.pl.len() && (!nx || nx.b !== bl.b)) { u.fig.classList.remove('qzhide'); step(u, bl.b); }
    st.at++;
    if (st.at >= st.blanks.length) finish(u, false); else opts(u);
  }
  function finish(u, shown) {
    const st = u.st; st.done = true;
    st.blanks.forEach((bl, i) => { if (i >= st.at) fill(u, bl, 'skip'); });
    $$('.qzb.late', u.card).forEach((x) => { x.className = 'qzb done skip'; x.innerHTML = '<b class="slot same">' + x.getAttribute('data-full') + '</b>'; });
    $$('.qzb', u.card).forEach((x) => x.classList.remove('on'));
    const n = st.blanks.length, full = !shown && st.at >= n;
    $('.qzo', u.card).innerHTML = '<p class="qzscore' + (full && st.right === n ? ' ok' : '') + '">' + (full ? T.score(st.right, n) : T.shown) + '</p>';
    $('.qzft', u.card).innerHTML = '<button type="button" class="qzlink" data-act="again">' + T.again + '</button><button type="button" class="qzbtn" data-nav="1">' + T.next + '</button>';
    u.fig.classList.remove('qzhide');
    if (st.pl && st.pl.len()) { if (st.pl.index() !== st.pl.len() - 1) step(u, st.pl.len() - 1); else st.pl.end(); }
    if (full) { store.ev[u.key + ':' + st.idx] = [st.right, n]; save(); mark(u); }
    more(u);
  }
  function more(u) {
    const st = u.st; if (!st || !st.done) return;
    const lis = $$('.steps li[data-i]', u.ph || document.createElement('div'));
    const steps = u.key !== '28u' && lis.length ? '<div class="qzbox open"><p class="qzbt"><span class="lb">' + T.steps + '</span></p><ol class="qzsteps">' + lis.map((li) => {
      const g = $('.gl > span', li), k = $('.k', li), tx = $('.tx', li), sm = $('.sm', li);
      return (g ? '<li class="g">' + g.innerHTML + '</li>' : '') + '<li>' + (k && k.textContent.trim() ? '<b>' + k.innerHTML + '</b>' : '') + '<span>' + (tx ? tx.innerHTML.replace(/<br>/g, ' ') : '') + '</span>' + (sm ? '<small>' + sm.innerHTML + '</small>' : '') + '</li>';
    }).join('') + '</ol></div>' : '';
    const ids = idsFor(u.key, st.idx);
    u.more.innerHTML = steps + (ids.length && bank ? '<div class="qzbox open"><p class="qzbt"><span class="lb">' + T.rel + '</span>' + T.count(ids.length) + '</p>' + ids.map((id) => mcHTML(id, u.key, st.idx)).join('') + '</div>' : '');
  }

  function refresh(u, force) {
    const qz = root.classList.contains('qz');
    u.card.hidden = u.more.hidden = !qz;
    if (!qz) { u.fig.classList.remove('qzhide'); u.cur = undefined; u.st = null; return; }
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
    const act = t.getAttribute('data-act');
    if (act === 'start') return nav(u, 1);
    if (act === 'show') return u.st && finish(u, true);
    if (act === 'again') return u.cur && buildEvent(u, u.cur);
    if (t.parentNode.classList.contains('qzo')) return answer(u, t.getAttribute('data-v'));
    const mc = t.closest('.qzmc');
    if (mc && t.parentNode.classList.contains('qzopts')) { const id = mc.getAttribute('data-id'); store.mc[id] = +t.getAttribute('data-i'); save(); reMC(id); }
  }

  Object.keys(SPOT).forEach((key) => {
    const fig = $(SPOT[key][0]), scope = $(SPOT[key][1]); if (!fig || !scope) return;
    const host = fig.closest('.panel') || fig.closest('.ch'), card = document.createElement('div'), mo = document.createElement('div');
    card.className = 'qzcard'; mo.className = 'qzmore'; card.hidden = mo.hidden = true; card.setAttribute('aria-live', 'polite');
    fig.insertBefore(card, fig.firstChild); fig.appendChild(mo);
    const u = units[key] = { key, fig, scope, host, ch: fig.closest('.ch'), ph: $('.player', host), card, more: mo, cur: undefined, st: null };
    scope.addEventListener('click', (e) => { if (e.target.closest('li button')) setTimeout(() => refresh(u, true), 0); });
    card.addEventListener('click', (e) => onClick(u, e)); mo.addEventListener('click', (e) => onClick(u, e));
    mark(u);
  });

  const enter = () => { if (root.classList.contains('qz')) $$('.fig[data-v="s"] .gsw button[data-v="g"]').forEach((b) => b.click()); each((u) => refresh(u, true)); };
  document.addEventListener('econ2mode', enter);
  document.addEventListener('click', (e) => { if (e.target.closest('.tabs, .sub')) setTimeout(() => each((u) => refresh(u, false)), 0); });
  enter();
  fetch('/econ2/graphs/quiz-bank.json?v=20261204a').then((r) => r.json()).then((d) => {
    bank = {}; d.ch.forEach((c) => c.mc.forEach((m) => { bank[m.id] = m; }));
    if (root.classList.contains('qz')) each((u) => { if (u.st && u.st.done) more(u); else if (!u.st) buildIdle(u); });
  }).catch(() => { });
  if (/[?&]qztest/.test(location.search)) window.QZ_TEST = { units, store };
})();
