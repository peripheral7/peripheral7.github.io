/* 시험별 퀴즈 페이지. 문항은 그래프 페이지와 같은 자료(quiz-bank.json 객관식, quiz-data.js 서술형)를 쓴다.
   채점 표시(점수 · 오답 표시)는 두지 않는다: 보기를 고르면 정답 보기와 풀이가 나오고, 다른 보기를 다시 고를 수 있다. */
(function () {
  'use strict';
  const EX = +document.body.getAttribute('data-exam');
  const CH = { 1: [23, 24, 25, 26], 2: [28, 29, 30, 33], 3: [31, 32, 35] }[EX] || [];
  const NAME = {
    23: ['GDP', 'GDP'], 24: ['CPI', 'CPI'], 25: ['생산과 성장', 'Growth'], 26: ['대부자금', 'Loanable Funds'],
    28: ['실업', 'Unemployment'], 29: ['통화승수', 'Money Multiplier'], 30: ['화폐 · 물가', 'Money & Prices'], 33: ['AD–AS', 'AD–AS'],
    31: ['개방경제 기초', 'Open Economy'], 32: ['개방경제 이론', 'Open-Econ Theory'], 35: ['필립스곡선', 'Phillips Curve']
  };
  let KO = false;
  try { KO = localStorage.getItem('slides.lang') === 'ko'; } catch (e) { /* 저장소를 못 쓰면 영어 */ }
  const T = (ko, en) => (KO ? ko : en), L = (p) => p[KO ? 0 : 1];
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const bold = (s) => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
  const pick = {};   // 문항 id → 고른 보기(이 화면에서만)
  let bank = null;

  const $ = (s) => document.querySelector(s);
  function essays(n) {
    const E = (window.QZ_DATA && window.QZ_DATA.essay) || {};
    return Object.keys(E).filter((k) => parseInt(k, 10) === n).map((k) => E[k]);
  }
  function mc(m, i) {
    const got = pick[m.id], done = got != null;
    return '<li class="q" data-id="' + m.id + '"><p class="qq">' + esc(L(m.q)) + '</p>' +
      (m.term ? '<p class="qterm">' + bold(L(m.term)) + '</p>' : '') +
      '<div class="qo">' + m.opts.map((o, k) => '<button type="button" data-k="' + k + '" class="' + (done && k === got ? 'got ' : '') + (done && k === m.ans ? 'ans' : '') + '"><i>' + 'abcd'[k] + '</i><span>' + esc(L(o)) + '</span></button>').join('') + '</div>' +
      (done ? '<div class="qs"><p class="qa">' + T('정답', 'Answer') + ' ' + 'abcd'[m.ans] + '</p><ol>' + m.sol.map((s) => '<li>' + esc(L(s)) + '</li>').join('') + '</ol>' +
        (m.trap ? '<p class="qtrap"><span>' + T('주의', 'Watch out') + '</span>' + esc(L(m.trap)) + '</p>' : '') + '</div>' : '') + '</li>';
  }
  function essay(e) {
    return '<div class="es"><h3>' + T('서술형', 'Essay') + ' · ' + esc(L(e.t)) + '</h3><p class="stem">' + esc(L(e.stem)) + '</p><ol>' +
      e.parts.map((p) => '<li><p>' + esc(L(p.q)) + ' <small>(' + p.p + T('점', ' pts') + ')</small></p><details><summary>' + T('모범답안', 'Model answer') + '</summary><p>' + esc(L(p.a)) + '</p></details></li>').join('') + '</ol></div>';
  }
  function render() {
    document.documentElement.lang = KO ? 'ko' : 'en';
    document.title = 'ECON II · Exam ' + EX + ' ' + T('퀴즈', 'Quiz');
    $('#ttl').textContent = 'Exam ' + EX + ' ' + T('퀴즈', 'Quiz');
    $('#lang').textContent = KO ? 'English' : '한국어';
    $('#back').textContent = T('그래프 페이지', 'Graphs');
    $('#back').href = (KO ? '/econ2/graphs/' : '/econ2/graphs/en/') + '#ch' + CH[0];
    document.querySelectorAll('.exl a').forEach((a) => { a.classList.toggle('on', +a.getAttribute('data-ex') === EX); });
    $('#toc').innerHTML = CH.map((n) => '<a href="#q' + n + '">Ch' + n + ' ' + esc(L(NAME[n])) + '</a>').join('');
    if (!bank) { $('#body').innerHTML = '<p class="note">' + T('문항을 불러오는 중…', 'Loading questions…') + '</p>'; return; }
    $('#body').innerHTML = CH.map((n) => {
      const c = bank.find((x) => x.n === n), qs = c ? c.mc : [];
      return '<section id="q' + n + '"><h2>Ch' + n + ' ' + esc(L(NAME[n])) +
        ' <a class="gl" href="' + (KO ? '/econ2/graphs/' : '/econ2/graphs/en/') + '#ch' + n + '">' + T('그래프로 보기 ›', 'See the graphs ›') + '</a></h2>' +
        '<ol class="qs-list">' + qs.map(mc).join('') + '</ol>' + essays(n).map(essay).join('') + '</section>';
    }).join('');
  }
  document.addEventListener('click', (e) => {
    const b = e.target.closest('.qo button');
    if (b) {
      const li = b.closest('.q'), id = li.getAttribute('data-id'), m = bank.flatMap((c) => c.mc).find((x) => x.id === id);
      pick[id] = +b.getAttribute('data-k');
      const t = document.createElement('ol'); t.innerHTML = mc(m); li.replaceWith(t.firstChild);
      return;
    }
    if (e.target.id === 'lang') {
      e.preventDefault(); KO = !KO;
      try { localStorage.setItem('slides.lang', KO ? 'ko' : 'en'); } catch (er) { /* 무시 */ }
      render();
    }
  });
  render();
  fetch('/econ2/graphs/quiz-bank.json?v=20261209b').then((r) => r.json()).then((d) => { bank = d.ch; render(); if (location.hash) { const t = document.querySelector(location.hash); if (t) t.scrollIntoView(); } })
    .catch(() => { $('#body').innerHTML = '<p class="note">' + T('문항을 불러오지 못했습니다. 새로 고쳐 보세요.', 'Could not load the questions. Please reload.') + '</p>'; });
})();
