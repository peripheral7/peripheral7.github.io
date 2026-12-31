/* 슬라이드 덱 엔진 — deck.css 와 짝. 슬라이드는 덱 HTML 의 <main id="stage"> 안에 <section class="slide"> 로 쓴다(사용법은 /slides/ 덱 맨 위 주석).
   · 주소창은 건드리지 않는다. 흑/백·글꼴 선택은 이 브라우저(localStorage)에, 보고 있던 장은 이 탭(sessionStorage)에만 저장한다.
   · 스크롤(휠·터치패드·위아래로 쓸기)로도 넘어간다. 도구줄의 Scroll 단추(S 키)로 끄고 켠다(이 브라우저에 저장).
   · <body data-stack="3">: 세로로 긴 화면에서는 들어가는 만큼(최대 3장) 위아래로 쌓아 보여 준다. 가로 화면에서는 지금까지처럼 한 장.
   · 글 안의 <a href="#12"> 는 12번 장으로 간다.
   · <body data-home="/econ2/ko/" data-home-name="Econ II">: 도구줄 맨 앞에 대문으로 가는 단추.
   · 슬라이드 번호가 오른쪽 아래에 붙는다(화면·인쇄). 빼려면 그 장에 data-nonum, 화면을 꽉 채운 임베드 장에는 붙지 않는다.
   · <section data-opener>: 장 시작 장. 쌓아 보기에서는 한 화면(2~3장 자리)을, A4 3장 인쇄에서는 한 쪽을 혼자 쓴다. … 메뉴의 Chapter pages 로 화면과 인쇄에서 함께 숨긴다(번호는 그대로).
   · <section data-ch="이름" data-chno="9">: 화면 위에 챕터 단추 줄(챕터가 시작하는 장에 쓴다).
   · 임베드: data-src 가 있는 슬라이드/칸에 iframe 을 만든다. 현재 장과 바로 앞뒤 장의 것만 불러오고 나머지는 없애(소리·부하 방지) 다시 오면 새로 불러온다. */
(function () {
  'use strict';

  const W = 1600, H = 900;                                       // 무대(슬라이드) 크기 — 16:9. 화면 크기에 맞춰 통째로 확대·축소
  const root = document.documentElement;
  const body = document.body;
  const stage = document.getElementById('stage');
  if (!stage) return;
  const all = Array.prototype.filter.call(stage.children, (e) => e.classList.contains('slide'));
  let slides = all;                                              // 화면에 놓이는 자리. 쌓아 보기에서는 장 시작 장 뒤에 빈자리(_of = 그 장)가 끼어 all 보다 길다(setSlots)
  if (!slides.length) return;
  const params = new URLSearchParams(location.search);

  /* ───────── 저장소(막혀 있으면 조용히 넘어간다) ───────── */
  const LS = {
    get(k) { try { return localStorage.getItem('slides.' + k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem('slides.' + k, v); } catch (e) { /* 저장 불가 */ } },
    del(k) { try { localStorage.removeItem('slides.' + k); } catch (e) { /* 저장 불가 */ } }
  };
  const POS_KEY = 'slides.pos.' + location.pathname;
  const SS = {
    get() { try { return sessionStorage.getItem(POS_KEY); } catch (e) { return null; } },
    set(v) { try { sessionStorage.setItem(POS_KEY, v); } catch (e) { /* 저장 불가 */ } }
  };

  /* ───────── 도우미 ───────── */
  function el(tag, props, text) {
    const e = document.createElement(tag);
    if (props) Object.keys(props).forEach((k) => { if (k === 'class') e.className = props[k]; else e.setAttribute(k, props[k]); });
    if (text != null) e.textContent = text;
    return e;
  }
  const each = (list, fn) => Array.prototype.forEach.call(list, fn);
  const clamp = (n) => Math.max(0, Math.min(slides.length - 1, n));
  const real = (j) => all.indexOf(slides[clamp(j)]._of || slides[clamp(j)]);              // 자리 → 슬라이드 순서(0부터)
  const hid = (s) => !state.openers && s.hasAttribute('data-opener');                    // 숨긴 시작 장
  const slot = (n) => { n = Math.max(0, Math.min(all.length - 1, n)); while (n < all.length - 1 && hid(all[n])) n++; return slides.indexOf(all[n]); };      // 슬라이드 순서 → 자리(숨긴 시작 장이면 그다음 장)
  function setSlots(n) {
    const at = cur < 0 ? -1 : real(cur), off = cur < 0 || slides[cur]._of ? 0 : cur - slot(at);
    slides = [];
    const blank = (of) => { const g = document.createElement('section'); g._of = of; g._steps = []; g._embeds = []; g._shown = 0; slides.push(g); };
    all.forEach((s, i) => {
      const op = s.hasAttribute('data-opener');
      if (hid(s)) return;
      while (op && slides.length % n) blank(all[i - 1]);                // 장은 늘 새 화면에서 시작한다
      slides.push(s);
      if (!op) return;
      s._span = n; s.style.height = n > 1 ? stackH(n) + 'px' : '';
      for (let k = 1; k < n; k++) blank(s);
    });
    if (at >= 0) cur = slot(at) + off;
  }
  function isEditable(t) { return !!t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)); }
  function slideTitle(s) {
    const t = (state.lang && s.getAttribute('data-title-' + state.lang)) || s.getAttribute('data-title');   // 여러 언어 덱: data-title-ko 처럼 언어별 제목이 있으면 그것
    if (t) return t;
    const h = s.querySelector(':not([hidden]) > h1, :not([hidden]) > h2, :not([hidden]) > h3');
    return h ? h.textContent.replace(/\s+/g, ' ').trim() : '';
  }

  /* ───────── 상태 ───────── */
  let cur = -1, uiTimer = 0, sticky = false, digits = '', digitTimer = 0;
  const state = {
    dark: params.has('theme') ? /^(dark|black)$/.test(params.get('theme')) : LS.get('theme') === 'dark',
    serif: (params.has('font') ? params.get('font') : LS.get('font')) === 'serif',    // 'serif' 가 아니면 모두 기본 고딕체(Pretendard)
    lang: '',
    lec: LS.get('lec') !== 'off',                                    // 마우스를 올리면 강의 슬라이드 범위(data-lec 이 있는 덱만): 기본 켜짐
    turn: LS.get('turn') !== 'off',                                  // 휴대폰 눕혀 보기: 기본 켜짐
    scroll: { off: 'off', one: 'one' }[LS.get('scroll')] || 'page',   // 스크롤로 넘기기: page = 보이는 만큼(쌓아 보기 3장이면 3장씩, 기본) · one = 한 장씩 · off = 끔
    openers: LS.get('openers') !== 'off',                            // 장 시작 장 보이기
    flow: LS.get('flow') !== 'off'                                   // 끊지 않고 쭉 이어서 넘기기(기본, data-stack 덱만)
  };

  /* ───────── 휴대폰: 눕혀 보기 ─────────
     휴대폰을 세로로 들고 있으면 화면 전체(body)를 시계 방향으로 90° 돌려 가로로 꽉 차게 보여 준다 — 기기를 옆으로 기울이면 바로 보이고, 자동 회전이 꺼져 있어도 된다.
     기기가 실제로 가로로 바뀌면 돌리지 않는다. … 메뉴의 Sideways 로 끄고 켠다(data-stack 덱만). 잠금 화면(gate.js)에서는 돌리지 않는다.
     돌린 동안 화면 좌표는 아래 네 함수로 덱 기준으로 바꿔 쓴다. */
  let turned = false;
  const VW = () => (turned ? window.innerHeight : window.innerWidth) || root.clientWidth, VH = () => (turned ? window.innerWidth : window.innerHeight) || root.clientHeight;
  const PX = (p) => (turned ? p.clientY : p.clientX), PY = (p) => (turned ? window.innerWidth - p.clientX : p.clientY);
  const canTurn = () => parseInt(body.getAttribute('data-stack'), 10) > 1 && window.matchMedia('(pointer:coarse)').matches && window.innerWidth <= 500 && window.innerHeight > window.innerWidth && !root.classList.contains('study-lock');
  function setTurn() {
    const can = canTurn(); turned = can && state.turn;
    body.classList.toggle('turned', turned); body.classList.toggle('compact', VH() <= 500 && VW() > VH());
    body.style.width = turned ? window.innerHeight + 'px' : ''; body.style.height = turned ? window.innerWidth + 'px' : ''; body.style.left = turned ? window.innerWidth + 'px' : '';
    bTurn.hidden = !can; bTurn.textContent = 'Sideways: ' + (state.turn ? 'On' : 'Off');
  }
  function toggleTurn() { state.turn = !state.turn; if (state.turn) LS.del('turn'); else LS.set('turn', 'off'); fit(); }

  /* ───────── 슬라이드 준비 ───────── */
  slides.forEach((s, i) => {
    s._steps = Array.prototype.slice.call(s.querySelectorAll('.step'));
    s._shown = 0;
    s._embeds = Array.prototype.slice.call(s.querySelectorAll('[data-src]'));
    if (s.hasAttribute('data-src')) { s._embeds.unshift(s); s.classList.add('embed'); }
    s._embeds.forEach((b) => { if (!b.getAttribute('data-title')) b.setAttribute('data-title', slideTitle(s)); });
    s.setAttribute('role', 'group');
    s.setAttribute('aria-roledescription', 'slide');
    s.setAttribute('aria-label', (i + 1) + ' / ' + slides.length);
    if (!s.hasAttribute('data-src') && !s.hasAttribute('data-nonum')) {   // 슬라이드 번호: 화면과 인쇄 모두
      const pn = el('span', { class: 'pageno', 'aria-hidden': 'true' }, i + 1);
      // 학습 덱(body.map): 번호는 Trap 줄 안 오른쪽 끝에 넣어, Trap 이 어디에 오든 같은 줄에 선다(사용자 2026-12-15)
      const trap = document.body.classList.contains('map') ? s.querySelector('.trap') : null;
      (trap || s).appendChild(pn);
    }
  });

  /* ───────── 도구줄 ───────── */
  const ui = el('div', { id: 'ui' });
  const counter = el('span', { id: 'counter' }, '');
  ui.appendChild(counter);
  function btn(id, label, title, fn) {
    const b = el('button', { type: 'button', id, title }, label);
    b.addEventListener('click', (e) => { fn(e); b.blur(); });         // 눌렀다 놓은 뒤 포커스를 비워야 스페이스·엔터가 단추를 또 누르지 않는다
    ui.appendChild(b);
    return b;
  }
  // <body data-home="주소" data-home-name="이름">: 도구줄 맨 앞에 그 덱이 속한 대문으로 가는 단추
  if (body.dataset.home) {
    const bHome = btn('bHome', body.dataset.homeName || 'Home', 'Go to ' + (body.dataset.homeName || 'home'), () => { location.href = body.dataset.home; });
    ui.insertBefore(bHome, counter);
  }
  const bPrev = btn('bPrev', 'Prev', 'Previous (←)', prev);
  const bNext = btn('bNext', 'Next', 'Next (→)', next);
  const bOpen = btn('bOpen', 'Open', 'Open the embedded page in a new tab', openEmbed);
  const bScroll = btn('bScroll', 'Scroll', 'Scroll mode (S)', (e) => { if (e.pointerType === 'mouse' || sMenu.hidden === false) toggleScroll(); if (e.pointerType !== 'mouse') sMenu.hidden = false; });
  const sBox = el('div', { id: 'scrollBox' }), sMenu = el('div', { id: 'scrollMenu', hidden: '' });   // 마우스를 올리면 방식 목록이 열린다
  ui.appendChild(sBox); sBox.appendChild(bScroll); sBox.appendChild(sMenu);
  let sTimer = 0;
  sBox.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') { clearTimeout(sTimer); closeMenu(); sMenu.hidden = false; } });
  sBox.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') { clearTimeout(sTimer); sTimer = setTimeout(() => { sMenu.hidden = true; }, 220); } });
  document.addEventListener('pointerdown', (e) => { if (!sBox.contains(e.target)) sMenu.hidden = true; });
  // … 단추: 목록 · 전체 화면 · 언어 · 흑/백 · 글꼴은 아래로 펼치는 메뉴 안에. 마우스를 올리면 열리고 벗어나면 닫힌다(터치·키보드는 눌러서). 고르거나 바깥을 누르거나 Esc 로도 닫힌다
  const more = el('div', { id: 'more' });
  const bMore = btn('bMore', '…', 'More', (e) => (menuOpen() && e.pointerType !== 'mouse' ? closeMenu() : openMenu()));
  bMore.setAttribute('aria-haspopup', 'true'); bMore.setAttribute('aria-expanded', 'false');
  const menu = el('div', { id: 'menu', hidden: '' });
  const bOver = btn('bOver', 'Overview', 'Slide overview (O)', openOverview);
  const bFull = btn('bFull', 'Full screen', 'Full screen (F)', () => { toggleFull(); closeMenu(); });
  const bPrint = btn('bPrint', 'Print, 3 per A4', 'Print or save as PDF, three slides on each A4 page (P)', () => { closeMenu(); printSheets(); });
  const bTurn = btn('bTurn', 'Sideways', 'Show slides sideways on a phone', () => { toggleTurn(); closeMenu(); });
  const bTheme = btn('bTheme', 'Black / white', 'Black / white (D)', () => { toggleTheme(); closeMenu(); });
  const bFont = btn('bFont', 'Font: Sans', 'Font: Sans = Pretendard, Serif = Baskerville (T)', () => { toggleFont(); closeMenu(); });
  more.appendChild(bMore); menu.appendChild(bOver); menu.appendChild(bFull); menu.appendChild(bPrint); menu.appendChild(bTurn); menu.appendChild(bTheme); menu.appendChild(bFont); more.appendChild(menu); ui.appendChild(more);
  // 언어: <html data-langs="ko,en"> 처럼 여러 언어를 가진 덱만. 첫 값이 기본 언어
  const langs = (root.getAttribute('data-langs') || '').split(',').map((x) => x.trim()).filter(Boolean);
  const LANG_NAME = { ko: '한국어', en: 'English' };
  // 언어 단추도 … 메뉴 안에 — 단추 글자는 "바꿀 언어" 이름(영어 화면이면 '한국어'). L 키로도 바꾼다
  const bLang = langs.length > 1 ? btn('bLang', 'Language', 'Language (L)', cycleLang) : null;
  if (bLang) menu.insertBefore(bLang, bTheme);
  // 강의 슬라이드 범위 호버(data-lec 이 있는 학습 덱만): 켜고 끄기
  if (document.querySelector('[data-lec]')) {
    const bLec = btn('bLec', '', 'Show lecture slide ranges on hover', () => { state.lec = !state.lec; if (state.lec) LS.del('lec'); else LS.set('lec', 'off'); applyLec(); });
    const applyLec = () => { body.classList.toggle('nolec', !state.lec); bLec.textContent = 'Lecture slides: ' + (state.lec ? 'On' : 'Off'); bLec.setAttribute('aria-pressed', String(state.lec)); };
    applyLec(); menu.insertBefore(bLec, bTheme);
  }
  // 장 시작 장(data-opener 가 있는 덱만): 보이기 · 숨기기. 화면과 인쇄에 함께 적용
  const applyOpeners = () => body.classList.toggle('noopener', !state.openers);
  if (all.some((s) => s.hasAttribute('data-opener'))) {
    const label = () => { bOp.textContent = 'Chapter pages: ' + (state.openers ? 'On' : 'Off'); bOp.setAttribute('aria-pressed', String(state.openers)); };
    const bOp = btn('bOp', '', 'Show the chapter title pages, on screen and in print', () => {
      stopFlow();
      const at = real(cur); state.openers = !state.openers;
      if (state.openers) LS.del('openers'); else LS.set('openers', 'off');
      applyOpeners(); label(); cur = -1; setSlots(rows); show(slot(at)); closeMenu();
    });
    label(); menu.insertBefore(bOp, bTheme);
  }
  let menuTimer = 0;
  more.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') { clearTimeout(menuTimer); openMenu(); } });
  more.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') { clearTimeout(menuTimer); menuTimer = setTimeout(closeMenu, 220); } });
  function cycleLang() { setLang(langs[(langs.indexOf(state.lang) + 1) % langs.length], true); closeMenu(); }
  function menuOpen() { return !menu.hidden; }
  function openMenu() {
    menu.classList.toggle('left', ui.offsetLeft + more.offsetLeft < 170);   // 좁은 화면에서 … 이 왼쪽으로 줄바꿈되면 메뉴를 오른쪽으로 펼친다
    sMenu.hidden = true; menu.hidden = false; bMore.setAttribute('aria-expanded', 'true'); showUi();
  }
  function closeMenu() { menu.hidden = true; bMore.setAttribute('aria-expanded', 'false'); }
  document.addEventListener('pointerdown', (e) => { if (menuOpen() && !more.contains(e.target)) closeMenu(); });
  const bar = el('div', { id: 'bar' });
  const sr = el('div', { id: 'sr', role: 'status', 'aria-live': 'polite' });
  const overview = el('div', { id: 'overview', hidden: '' });
  body.appendChild(ui); body.appendChild(bar); body.appendChild(sr); body.appendChild(overview);

  function showUi(isSticky) {
    body.classList.add('ui'); body.classList.remove('idle');
    clearTimeout(uiTimer);
    if (isSticky) { sticky = true; return; }                       // 포커스가 임베드 안에 있는 동안은 계속 보인다(키가 그 안으로 들어가 단추가 유일한 수단일 수 있음)
    if (sticky) return;
    uiTimer = setTimeout(hideUi, 3000);
  }
  function hideUi() {
    if (sticky || menuOpen() || !sMenu.hidden) return;                                  // 메뉴가 열려 있는 동안은 도구줄을 숨기지 않는다
    body.classList.remove('ui');
    if (!overviewOpen()) body.classList.add('idle');
  }

  /* ───────── 챕터 줄 ─────────
     <section class="slide" data-ch="이름" data-chno="9"> 가 있는 덱만: 화면 맨 위, 쪽 번호와 Prev 단추 사이에 챕터 단추를 놓고 보고 있는 챕터를 칠한다.
     이런 덱은 도구줄도 숨지 않고 늘 보이며, 무대는 그 높이만큼 아래에서 시작한다. 좁은 화면에서는 챕터 줄이 도구줄 아래 한 줄을 따로 쓴다.
     자리가 모자라면 양끝에 < > 가 나오고, 줄을 잡아끌어 옆으로 넘길 수 있다. 끝을 지나 끌면 고무줄처럼 버티다가 돌아온다. */
  const chaps = slides.map((s, i) => ({ i, no: s.getAttribute('data-chno') || '', name: s.getAttribute('data-ch') })).filter((c) => c.name);
  let syncChaps = () => {}, layChaps = () => {}, topBar = () => 0;     // topBar: 줄 자리를 잡고, 무대가 비워 둘 높이(css px)를 돌려준다
  if (chaps.length) (function () {
    const nav = el('nav', { id: 'chaps', 'aria-label': 'Chapters' }), view = el('div', { class: 'view' }), track = el('div', { class: 'track' });
    const arrow = (cls, path, label, dir) => {
      const b = el('button', { type: 'button', class: 'arrow ' + cls, 'aria-label': label });
      b.innerHTML = '<svg viewBox="0 0 10 16" width="10" height="16" aria-hidden="true"><path d="' + path + '" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
      b.addEventListener('click', () => { glide(clampX(x + dir * view.clientWidth * 0.7)); b.blur(); });
      return b;
    };
    const left = arrow('l', 'M8 1 1.5 8 8 15', 'Earlier chapters', 1), right = arrow('r', 'M2 1 8.5 8 2 15', 'Later chapters', -1);
    const btns = chaps.map((c) => {
      const b = el('button', { type: 'button', class: 'chap' });
      if (c.no) b.appendChild(el('span', { class: 'no' }, c.no));
      b.appendChild(document.createTextNode(c.name));
      b.addEventListener('click', () => { show(slot(c.i)); b.blur(); });
      track.appendChild(b);
      return b;
    });
    view.appendChild(track); nav.appendChild(left); nav.appendChild(view); nav.appendChild(right); body.appendChild(nav);
    body.classList.add('chapped');
    topBar = () => {
      const small = body.classList.contains('compact'), vw = VW(), l = ui.offsetLeft + counter.offsetLeft + counter.offsetWidth + 10, r = vw - ui.offsetLeft - bPrev.offsetLeft + 10;
      const own = vw - l - r < (small ? 150 : 320);                                    // 사이가 너무 좁으면 아랫줄로
      nav.style.left = (own ? 8 : l) + 'px'; nav.style.right = (own ? 8 : r) + 'px'; nav.style.top = (own ? 60 : 12) + 'px'; nav.classList.toggle('own', own);
      return small ? 0 : own ? 104 : 56;                                // 높이가 낮은 화면(휴대폰 가로)에서는 자리를 비우지 않고, 톡 누르면 슬라이드 위에 잠깐 뜬다
    };

    const calm = window.matchMedia ? window.matchMedia('(prefers-reduced-motion:reduce)') : { matches: false };
    let x = 0, v = 0, goal = null, raf = 0, last = 0, on = -1;
    const minX = () => Math.min(0, view.clientWidth - track.offsetWidth);
    const clampX = (n) => Math.max(minX(), Math.min(0, n));
    const stretch = (d) => { const w = view.clientWidth || 1; return Math.sign(d) * w * (1 - 1 / (Math.abs(d) * 0.5 / w + 1)); };   // 끝을 지날수록 덜 따라온다
    function draw() {
      track.style.transform = 'translate3d(' + x.toFixed(2) + 'px,0,0)';
      const m = minX(), more = m < -1;
      nav.classList.toggle('more', more);
      nav.classList.toggle('cut-l', more && x < -1); nav.classList.toggle('cut-r', more && x > m + 1);
      left.disabled = !more || x >= -1; right.disabled = !more || x <= m + 1;
    }
    function stop() { cancelAnimationFrame(raf); raf = 0; }
    function tick(now) {
      let left_ = Math.min(0.048, (now - last) / 1000); last = now;
      while (left_ > 0) {                                              // 4ms 씩 나눠 풀어 화면 주사율과 상관없이 같은 느낌
        const h = Math.min(0.004, left_); left_ -= h;
        const edge = clampX(x), to = goal !== null ? goal : edge !== x ? edge : null;
        if (to !== null) v += (-260 * (x - to) - 30 * v) * h;          // 용수철(거의 임계 감쇠: 살짝 넘쳤다 멈춘다)
        else v *= Math.exp(-4.2 * h);                                  // 끌던 힘으로 미끄러짐
        x += v * h;
      }
      const rest = goal !== null ? goal : clampX(x);
      if (Math.abs(v) < 6 && Math.abs(x - rest) < 0.4) { x = rest; v = 0; goal = null; raf = 0; draw(); return; }
      draw(); raf = requestAnimationFrame(tick);
    }
    function run() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } }
    function glide(to) { if (calm.matches) { stop(); x = to; v = 0; goal = null; draw(); } else { goal = to; run(); } }

    /* 끌기: 5px 넘게 움직여야 끌기로 본다(그 전에는 단추 누르기) */
    let drag = null, dragged = false;
    view.addEventListener('pointerdown', (e) => {
      if (e.button) return;
      dragged = false; stop(); v = 0; goal = null;
      drag = { id: e.pointerId, px: PX(e), raw: x, moved: false, log: [[e.timeStamp, PX(e)]] };
    });
    window.addEventListener('pointermove', (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      const d = PX(e) - drag.px;
      if (!drag.moved) {
        if (Math.abs(d) < 5) return;
        drag.moved = dragged = true; drag.px = PX(e); nav.classList.add('drag');
        try { view.setPointerCapture(e.pointerId); } catch (err) { /* 무시 */ }
        return;
      }
      const want = drag.raw + d, edge = clampX(want);
      x = edge + stretch(want - edge);
      drag.log.push([e.timeStamp, PX(e)]); if (drag.log.length > 6) drag.log.shift();
      draw();
    });
    function drop(e) {
      if (!drag || e.pointerId !== drag.id) return;
      const a = drag.log[0], z = drag.log[drag.log.length - 1], dt = z[0] - a[0];
      v = drag.moved && dt > 0 && e.timeStamp - z[0] < 80 ? Math.max(-3200, Math.min(3200, (z[1] - a[1]) / dt * 1000)) : 0;
      if (clampX(x) !== x) v *= 0.25;                                  // 이미 끝을 지났으면 더 튀어 나가지 않게
      drag = null; nav.classList.remove('drag');
      if (calm.matches) { x = clampX(x); v = 0; draw(); } else run();
    }
    window.addEventListener('pointerup', drop); window.addEventListener('pointercancel', drop);
    view.addEventListener('click', (e) => { if (dragged) { e.stopPropagation(); e.preventDefault(); dragged = false; } }, true);
    view.addEventListener('dragstart', (e) => e.preventDefault());
    nav.addEventListener('wheel', (e) => {                              // 줄 위에서 굴리면 줄이 움직인다(넘칠 때만, 아니면 슬라이드 넘기기)
      if (minX() > -1 || e.ctrlKey) return;
      e.preventDefault(); e.stopPropagation();
      const d = (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY) * (e.deltaMode === 1 ? 33 : 1);
      glide(clampX((goal !== null ? goal : x) - d));
    }, { passive: false });
    ['touchstart', 'touchend'].forEach((t) => nav.addEventListener(t, (e) => e.stopPropagation(), { passive: true }));   // 줄을 쓸 때 슬라이드가 넘어가지 않게
    nav.addEventListener('focusin', (e) => { if (e.target.classList.contains('chap') && e.target.matches(':focus-visible')) reveal(e.target); });

    function reveal(b) {                                                // 단추를 줄 가운데로(끝에서는 끝까지만)
      const to = clampX(view.clientWidth / 2 - b.offsetLeft - b.offsetWidth / 2);
      if (Math.abs(to - x) > 1) glide(to);
    }
    syncChaps = () => {
      const at = real(cur + Math.floor((rows - 1) / 2));   // 쌓아 보기에서는 가운데 장이 속한 챕터
      let n = 0; chaps.forEach((c, k) => { if (c.i <= at) n = k; });
      if (n === on) return;
      on = n; btns.forEach((b, k) => { if (k === n) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
      reveal(btns[n]);
    };
    layChaps = () => { view.scrollLeft = 0; draw(); if (!drag) { stop(); v = 0; goal = null; x = on < 0 ? clampX(x) : clampX(view.clientWidth / 2 - btns[on].offsetLeft - btns[on].offsetWidth / 2); draw(); } };
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => fit());
  })();

  /* ───────── 배치: 무대를 화면에 맞춰 확대·축소 ─────────
     rows = 한 화면에 쌓아 보이는 장 수. data-stack 이 있는 덱만 2 이상이 된다. 화면 높이가 조금 모자라면(10%까지) 장을 살짝 줄여서라도 한 장 더 넣는다 */
  const STACK = Math.max(1, parseInt(body.getAttribute('data-stack'), 10) || 1), GAP = 14;
  let rows = 1;
  const stackH = (n) => n * H + (n - 1) * GAP;
  const lastTop = () => Math.max(0, slides.length - rows);             // 맨 위에 올 수 있는 마지막 장
  const inView = (j) => j >= cur && j < cur + rows;
  function fit() {
    setTurn();
    const topBar0 = topBar(), vw = VW(), vh = VH() - topBar0;
    let n = 1;
    for (let k = 2; k <= Math.min(STACK, slides.length); k++) if (vh >= stackH(k) * (vw / W) * 0.9) n = k;
    const s = Math.min(vw / W, vh / stackH(n));
    unitPx = (H + GAP) * s;
    stage.style.height = stackH(n) + 'px';
    stage.style.left = Math.round((vw - W * s) / 2) + 'px';
    stage.style.top = topBar0 + Math.round((vh - stackH(n) * s) / 2) + 'px';
    stage.style.webkitTransform = stage.style.transform = 'scale(' + s + ')';
    if (n !== rows) {
      rows = n; setSlots(n);
      applyScroll();
      if (cur >= 0) { cur = Math.min(cur, lastTop()); place(true); settle(); }
    }
    layChaps();
    if (overviewOpen()) fitThumbs();
  }
  /* 쭉 이어서 넘기기: 굴린 만큼 슬라이드가 이어서 흐르고, 멈추면 가던 방향의 다음 단위(3장 또는 1장)에 맞춰 선다.
     pos = 지금 맨 위에 걸린 자리(소수), aim = 가려는 자리. 화면은 pos 로 그리고 cur 는 가장 가까운 장을 따라간다. */
  let unitPx = 1, pos = 0, aim = 0, flowRaf = 0, flowAt = 0, flowIdle = 0, flowDir = 0;
  const flowing = () => STACK > 1 && state.flow && state.scroll !== 'off';
  const layered = () => rows > 1 || flowing();
  const unit = () => (state.scroll === 'one' ? 1 : rows);
  const lim = (n) => Math.max(0, Math.min(lastTop(), n));
  function paint() {
    stage.classList.add('instant');
    slides.forEach((s, j) => {
      s.style.transform = 'translateY(' + ((j - pos) * (H + GAP)).toFixed(2) + 'px)';
      s.classList.toggle('near', j + (s._span || 1) > pos - 0.5 && j < pos + rows + 0.5);
    });
    const c = lim(Math.round(pos));
    if (c !== cur) { cur = c; settle(true); }
  }
  function flowTick(now) {
    pos += (aim - pos) * (1 - Math.exp(-Math.min(0.05, (now - flowAt) / 1000) * 13)); flowAt = now;
    if (Math.abs(aim - pos) < 0.0006) { pos = aim; paint(); flowRaf = 0; if (!flowIdle) stage.classList.remove('instant'); return; }
    paint(); flowRaf = requestAnimationFrame(flowTick);
  }
  function flowRun() { if (!flowRaf) { flowAt = performance.now(); flowRaf = requestAnimationFrame(flowTick); } }
  function flowStart() { if (!flowRaf && !flowIdle) pos = aim = cur; }
  function flowSnap() {
    clearTimeout(flowIdle); flowIdle = 0;
    const u = unit();
    aim = lim(flowDir > 0 ? Math.ceil((aim - 0.04) / u) * u : Math.floor((aim + 0.04) / u) * u);
    flowRun();
  }
  function flowBy(d) {
    flowStart(); aim = lim(aim + d); flowDir = d; flowRun();
    clearTimeout(flowIdle); flowIdle = setTimeout(flowSnap, 150);
  }
  function stopFlow() {
    const on = flowRaf || flowIdle;
    cancelAnimationFrame(flowRaf); clearTimeout(flowIdle); flowRaf = flowIdle = 0; stage.classList.remove('instant');
    return !!on;
  }
  function place(instant) {                                            // 쌓아 보기: 각 장을 제 줄로 옮긴다(한 장 보기에서는 자리를 비워 원래대로)
    if (STACK < 2) return;
    if (instant) stage.classList.add('instant');
    slides.forEach((s, j) => {
      s.style.transform = layered() ? 'translateY(' + (j - cur) * (H + GAP) + 'px)' : '';
      s.classList.toggle('near', layered() && j >= cur - rows && j < cur + 2 * rows);
    });
    if (instant) { void stage.offsetWidth; stage.classList.remove('instant'); }
  }

  /* ───────── 이동 ───────── */
  function setSteps(s, n, instant) {
    if (instant) s.classList.add('instant');                       // 장에 들어올 때는 효과 없이 바로 처음(또는 완성) 상태로
    s._shown = n;
    s._steps.forEach((x, k) => x.classList.toggle('shown', k < n));
    if (instant) { void s.offsetWidth; s.classList.remove('instant'); }
  }
  function show(i) {
    i = Math.min(clamp(i), lastTop());
    if (stopFlow() && i === cur) { place(); return; }
    if (i === cur) return;
    const back = cur >= 0 && i < cur;                              // 앞 장으로 돌아온 경우엔 완성된 모습(단계 모두 표시), 앞으로 갈 때는 처음부터
    const far = cur < 0 || Math.abs(i - cur) > rows;
    cur = i;
    place(far);
    settle(back);
  }
  function settle(back) {
    slides.forEach((s, j) => { s.classList.toggle('active', inView(j)); s.setAttribute('aria-hidden', inView(j) ? 'false' : 'true'); });
    if (rows > 1) slides.forEach((s) => { if (s._shown < s._steps.length) setSteps(s, s._steps.length, true); });   // 여러 장을 함께 볼 때는 단계를 나누지 않는다
    else setSteps(slides[cur], back ? slides[cur]._steps.length : 0, true);
    syncEmbeds();
    const ff = focusedFrame();                                          // 임베드 안을 클릭해 둔 채 장을 넘기면, 숨겨진 iframe 이 포커스를 쥐고 있어 O·D·F 같은 단축키가 안 먹는다 → 포커스를 덱으로 되돌린다
    if (ff) { ff.blur(); try { window.focus(); } catch (e) { /* 무시 */ } }
    if (sticky && !focusedFrame()) { sticky = false; showUi(); }       // 포커스가 있던 임베드가 사라졌으면 도구줄을 다시 자동 숨김으로
    updateUi();
    SS.set(location.hash + '|' + real(cur));
  }
  function next() {
    const s = slides[cur];
    if (rows === 1 && s._shown < s._steps.length) { setSteps(s, s._shown + 1); updateUi(); return; }
    show(cur + 1);
  }
  function prev() {
    const s = slides[cur];
    if (rows === 1 && s._shown > 0) { setSteps(s, s._shown - 1); updateUi(); return; }
    show(cur - 1);
  }
  const pageNext = () => (rows > 1 ? show((Math.floor(cur / rows) + 1) * rows) : next());         // PageDown · 스페이스: 쌓아 볼 때는 다음 묶음(3장이면 1·4·7…)의 첫 장으로
  const pagePrev = () => (rows > 1 ? show(Math.max(0, (Math.ceil(cur / rows) - 1) * rows)) : prev());
  function updateUi() {
    const s = slides[cur], t = slideTitle(s._of || s), from = real(cur) + 1, end = real(cur + rows - 1) + 1;
    counter.textContent = from + (end > from ? '–' + end : '') + ' / ' + all.length;
    bar.style.width = (end / all.length * 100) + '%';
    bPrev.disabled = cur === 0 && (rows > 1 || s._shown === 0);
    bNext.disabled = cur === lastTop() && (rows > 1 || s._shown === s._steps.length);
    bOpen.hidden = !s._embeds.length;
    syncChaps();
    sr.textContent = from + ' / ' + all.length + (t ? ' — ' + t : '');
  }

  /* 숫자를 치고 엔터: 그 번호의 슬라이드로 */
  function typeDigit(d) {
    digits = (digits + d).slice(-3);
    counter.textContent = '→ ' + digits;
    clearTimeout(digitTimer);
    digitTimer = setTimeout(() => { digits = ''; updateUi(); }, 2500);
  }
  function jumpDigits() {
    const n = parseInt(digits, 10);
    digits = ''; clearTimeout(digitTimer);
    if (n >= 1 && n <= all.length) show(slot(n - 1)); else updateUi();
  }

  /* ───────── 임베드(다른 페이지 넣기) ───────── */
  function embedUrl(box) { return new URL(box.getAttribute('data-src'), location.href).href; }
  function mount(box) {
    if (box._frame) return;
    const f = document.createElement('iframe');
    f.setAttribute('title', box.getAttribute('data-title') || 'Embedded page');
    f.setAttribute('allow', box.getAttribute('data-allow') || 'fullscreen; clipboard-write');
    f.setAttribute('allowfullscreen', '');
    f.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
    if (box.hasAttribute('data-sandbox')) f.setAttribute('sandbox', box.getAttribute('data-sandbox'));
    f.addEventListener('load', () => bindFrame(f, box));
    f.src = embedUrl(box);                                          // 붙이기 전에 주소를 정해야 처음 이동 한 번으로 끝난다(브라우저 뒤로 가기 기록이 쌓이지 않음)
    box.appendChild(f);
    box._frame = f;
  }
  function unmount(box) {
    if (!box._frame) return;
    box.removeChild(box._frame);
    box._frame = null;
  }
  function syncEmbeds() {
    slides.forEach((s, j) => {
      const dist = inView(j) ? 0 : Math.min(Math.abs(j - cur), Math.abs(j - (cur + rows - 1)));
      s._embeds.forEach((b) => {
        const want = dist === 0 || (dist === 1 && b.getAttribute('data-preload') !== 'off');
        if (want) mount(b); else unmount(b);
      });
    });
  }
  /* 같은 출처의 페이지(예: /econ2/graphs/)는 안쪽 문서에 키 이벤트를 걸 수 있다 → 안쪽을 클릭해 포커스가 들어가도 화살표·PageUp/PageDown·Home/End 로 슬라이드를 넘길 수 있고
     Esc 는 도구줄을 보이게 한다. 입력칸에서는 넘기지 않고, data-keys="off" 인 칸은 건드리지 않는다. (마우스 움직임은 전달하지 않는다 — 덱 도구줄이 안쪽 페이지 자체의
     도구줄과 같은 자리에서 겹치기 때문.) 다른 출처 페이지는 안쪽에 손댈 수 없어 이 방법이 통하지 않으므로, 포커스가 들어가 있는 동안 도구줄을 계속 보여 준다. */
  function framedKeys(f, box) {
    try { return !!f.contentWindow.document.body && box.getAttribute('data-keys') !== 'off'; } catch (e) { return false; }
  }
  function bindFrame(f, box) {
    if (framedKeys(f, box)) f.contentWindow.document.addEventListener('keydown', onFrameKey, true);
  }
  function onFrameKey(e) {
    if (e.ctrlKey || e.metaKey || e.altKey || isEditable(e.target)) return;
    const k = e.key;
    if (k === 'ArrowRight') { e.preventDefault(); next(); } else if (k === 'PageDown') { e.preventDefault(); pageNext(); }
    else if (k === 'ArrowLeft') { e.preventDefault(); prev(); } else if (k === 'PageUp') { e.preventDefault(); pagePrev(); }
    else if (k === 'Home') { e.preventDefault(); show(0); }
    else if (k === 'End') { e.preventDefault(); show(slides.length - 1); }
    else if (k === 'Escape') showUi();
  }
  function openEmbed() {
    const b = slides[cur]._embeds[0];
    if (b) window.open(embedUrl(b), '_blank', 'noopener');
  }
  function focusedFrame() { const a = document.activeElement; return a && a.tagName === 'IFRAME' ? a : null; }
  window.addEventListener('blur', () => setTimeout(() => {          // 부모 창이 blur = 포커스가 iframe 안으로 들어감
    const f = focusedFrame();
    if (f && !framedKeys(f, f.parentNode)) showUi(true);
  }, 0));
  window.addEventListener('focus', () => { sticky = false; showUi(); });

  /* ───────── 목록(O 키) ───────── */
  function overviewOpen() { return !overview.hidden; }
  function fitThumbs() {
    each(overview.querySelectorAll('.thumb'), (t) => { t.firstChild.style.webkitTransform = t.firstChild.style.transform = 'scale(' + (t.clientWidth / W) + ')'; });
  }
  function openOverview() {
    closeMenu();
    overview.textContent = '';
    all.forEach((s, i) => {
      if (hid(s)) return;
      const t = el('button', { type: 'button', class: 'thumb' + (inView(slot(i)) ? ' cur' : ''), title: (i + 1) + (slideTitle(s) ? ' · ' + slideTitle(s) : '') });
      const inner = el('div', { class: 'in' });
      const c = s.cloneNode(true);
      each(c.querySelectorAll('iframe'), (f) => f.remove());              // 축소판에는 실제 페이지 대신 이름과 주소만
      each(c.querySelectorAll('[id]'), (n) => n.removeAttribute('id'));
      each(c.querySelectorAll('[data-src]'), (n) => n.classList.add('ph'));
      if (c.hasAttribute('data-src')) c.classList.add('ph');
      c.removeAttribute('id'); c.classList.remove('active', 'near'); c.style.transform = ''; c.style.height = '';
      inner.appendChild(c); t.appendChild(inner); t.appendChild(el('span', { class: 'num' }, String(i + 1)));
      t.addEventListener('click', () => { closeOverview(); show(slot(i)); });
      overview.appendChild(t);
    });
    overview.hidden = false;
    body.classList.remove('idle');
    fitThumbs();
    const c = overview.querySelector('.thumb.cur');
    if (c) { c.focus(); if (c.scrollIntoView) c.scrollIntoView({ block: 'center' }); }
  }
  function closeOverview() {
    overview.hidden = true;
    overview.textContent = '';
    if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
  }
  function moveThumb(k) {                                              // 목록에서 방향키로 축소판 사이를 옮겨 다닌다
    const list = Array.prototype.slice.call(overview.querySelectorAll('.thumb')), at = list.indexOf(document.activeElement);
    if (!list.length) return;
    let n = at < 0 ? real(cur) : at;
    const cols = Math.max(1, Math.round(overview.clientWidth / (list[0].offsetWidth + 26)));
    if (k === 'ArrowRight') n += 1; else if (k === 'ArrowLeft') n -= 1; else if (k === 'ArrowDown') n += cols; else if (k === 'ArrowUp') n -= cols;
    n = Math.max(0, Math.min(list.length - 1, n));
    list[n].focus();
  }

  /* ───────── 보기 설정 ───────── */
  function applyTheme() { root.classList.toggle('dark', state.dark); }
  function toggleTheme() { state.dark = !state.dark; applyTheme(); if (state.dark) LS.set('theme', 'dark'); else LS.del('theme'); }
  function applyFont() { root.classList.toggle('font-serif', state.serif); bFont.textContent = 'Font: ' + (state.serif ? 'Serif' : 'Sans'); }
  function toggleFont() { state.serif = !state.serif; applyFont(); if (state.serif) LS.set('font', 'serif'); else LS.del('font'); if (overviewOpen()) fitThumbs(); }
  /* 언어 바꾸기: img[data-<언어>] 의 그림 주소를 바꾸고, data-l="<언어>" 인 요소만 보이고, window 에 'deck:lang' 이벤트를 보낸다(덱 스크립트가 글자를 다시 그림) */
  function setLang(l, save) {
    if (langs.indexOf(l) < 0) l = langs[0];
    state.lang = l;
    root.setAttribute('lang', l);
    each(document.querySelectorAll('img'), (img) => {
      if (!langs.some((x) => img.hasAttribute('data-' + x))) return;
      if (!img.hasAttribute('data-' + langs[0])) img.setAttribute('data-' + langs[0], img.getAttribute('src'));
      img.setAttribute('src', img.getAttribute('data-' + l) || img.getAttribute('data-' + langs[0]));
    });
    each(document.querySelectorAll('[data-l]'), (e) => { e.hidden = e.getAttribute('data-l') !== l; });
    // 단계(.step)는 보이는 언어의 것만 센다 — 숨긴 언어의 단계까지 세면 → 를 눌러도 아무것도 안 나타나는 단계가 생긴다
    slides.forEach((s) => {
      s._steps = Array.prototype.filter.call(s.querySelectorAll('.step'), (x) => !x.closest('[data-l][hidden]'));
      setSteps(s, Math.min(s._shown, s._steps.length), true);
    });
    if (cur >= 0) updateUi();
    if (bLang) {
      const nx = langs[(langs.indexOf(l) + 1) % langs.length];
      bLang.textContent = LANG_NAME[nx] || nx;
      bLang.setAttribute('lang', nx);
      bLang.title = (l === 'ko' ? '언어 바꾸기' : 'Switch language') + ' (L)';
    }
    if (save) LS.set('lang', l);
    window.dispatchEvent(new CustomEvent('deck:lang', { detail: { lang: l } }));
  }
  // 저장된 선택이 없고 브라우저가 영어면, 영어로 바꿀지 영어로 묻는다(답은 저장 — 다시 묻지 않음)
  function askLang() {
    const box = el('div', { id: 'langAsk', role: 'dialog', 'aria-label': 'Language' });
    box.appendChild(el('p', null, 'This deck is also available in English. Switch to English?'));
    const done = (l) => { setLang(l, true); box.remove(); };
    const yes = el('button', { type: 'button' }, 'Yes'), no = el('button', { type: 'button' }, 'No');
    yes.addEventListener('click', () => done('en')); no.addEventListener('click', () => done(langs[0]));
    box.appendChild(yes); box.appendChild(no);
    body.appendChild(box);
    yes.focus();
  }
  /* 스크롤 방식: 한 번에 넘길 장 수(page = 보이는 만큼 · one = 한 장) × 움직임(끊어서 · 쭉 이어서), 또는 끔 */
  function modes() {
    const cont = STACK > 1, list = [];
    (rows > 1 ? [['page', rows + (rows > 1 ? ' slides' : '')], ['one', '1 slide']] : [['page', '']]).forEach(([u, n]) => {
      list.push([u, false, n ? n + ', stepped' : 'Stepped']);
      if (cont) list.push([u, true, n ? n + ', continuous' : 'Continuous']);
    });
    return list.concat([['off', false, 'Off']]);
  }
  const modeAt = () => modes().findIndex((m) => (state.scroll === 'off' ? m[0] === 'off' : m[0] === (rows > 1 ? state.scroll : 'page') && m[1] === (state.flow && STACK > 1)));
  function setMode(m) {
    stopFlow();
    if (m[0] === 'off') state.scroll = 'off'; else { state.scroll = m[0]; if (STACK > 1) state.flow = m[1]; }
    if (state.scroll === 'page') LS.del('scroll'); else LS.set('scroll', state.scroll);
    if (state.flow) LS.del('flow'); else LS.set('flow', 'off');
    applyScroll(); if (cur >= 0) { place(true); updateUi(); }
  }
  function toggleScroll() { const l = modes(); setMode(l[(modeAt() + 1) % l.length]); }
  function applyScroll() {
    const n = modeAt();
    bScroll.textContent = 'Scroll: ' + (state.scroll === 'off' ? 'Off' : (rows === 1 ? 'On' : state.scroll === 'one' ? 1 : rows) + (flowing() ? ' ↕' : ''));
    bScroll.setAttribute('aria-pressed', String(state.scroll !== 'off'));
    sMenu.textContent = '';
    modes().forEach((m, k) => {
      const b = el('button', { type: 'button' }, m[2]);
      if (k === n) b.setAttribute('aria-current', 'true');
      b.addEventListener('click', () => { setMode(m); b.blur(); });
      sMenu.appendChild(b);
    });
    body.classList.toggle('stacked', layered());
    topBar();
  }
  const scrollBy = (d) => { const g = state.scroll === 'page'; if (d > 0) (g ? pageNext : next)(); else (g ? pagePrev : prev)(); };
  /* A4 세로 한 쪽에 3장씩 인쇄(PDF 저장). 사본으로 인쇄용 쪽을 만들어 그것만 찍고, 끝나면 지운다. 바탕은 늘 흰색.
     Ctrl+P 는 지금까지처럼 한 쪽에 한 장(deck.css 의 @page 1600×900). */
  function endPrint() {
    each(document.querySelectorAll('#sheets, #sheetPage'), (n) => n.remove());
    body.classList.remove('print3'); applyTheme();
  }
  function printSheets() {
    endPrint(); if (overviewOpen()) closeOverview();
    const box = el('div', { id: 'sheets', 'aria-hidden': 'true' });
    let sheet = null, i = 0;
    all.forEach((s) => {
      if (hid(s)) return;
      const op = s.hasAttribute('data-opener');                        // 시작 장은 한 쪽을 혼자 쓰고, 그 장은 새 쪽에서 시작한다
      if (op) i = 0;
      if (i % 3 === 0) { sheet = el('div', { class: 'sheet' + (op ? ' op' : '') }); box.appendChild(sheet); }
      const c = s.cloneNode(true), cell = el('div', { class: 'cell' }), inner = el('div', { class: 'in' });
      each(c.querySelectorAll('iframe'), (f) => f.remove());
      each(c.querySelectorAll('[id]'), (n) => n.removeAttribute('id'));
      c.removeAttribute('id'); c.style.transform = ''; c.style.height = '';
      if (i % 3) sheet.appendChild(el('div', { class: 'cut' }));   // 슬라이드 사이에만 구분선: 한 쪽에 2개
      inner.appendChild(c); cell.appendChild(inner); sheet.appendChild(cell);
      i = op ? 0 : i + 1;
    });
    body.appendChild(box);
    document.head.appendChild(el('style', { id: 'sheetPage', media: 'print' }, '@page{size:A4 portrait;margin:0}'));
    body.classList.add('print3'); root.classList.remove('dark');
    window.print();
  }
  window.addEventListener('afterprint', endPrint);
  function toggleFull() {
    const d = document, e = root, f = d.fullscreenElement || d.webkitFullscreenElement;
    try {
      if (f) { (d.exitFullscreen || d.webkitExitFullscreen).call(d); }
      else { const r = e.requestFullscreen || e.webkitRequestFullscreen; if (r) { const p = r.call(e); if (p && p.catch) p.catch(() => {}); } }
    } catch (err) { /* 삽입된 화면에서는 전체 화면이 막힐 수 있다 */ }
  }

  /* ───────── 키보드·터치 ───────── */
  function onKey(e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const t = e.target, k = e.key || '';
    if (isEditable(t)) return;
    if ((k === ' ' || k === 'Enter') && t && (t.tagName === 'BUTTON' || t.tagName === 'A')) return;   // 단추·링크에서는 그 동작을 그대로
    showUi();
    if (menuOpen() && k === 'Escape') { closeMenu(); e.preventDefault(); return; }
    if (overviewOpen()) {
      if (k === 'Escape' || k === 'o' || k === 'O') { closeOverview(); e.preventDefault(); }
      else if (k.indexOf('Arrow') === 0) { moveThumb(k); e.preventDefault(); }
      return;
    }
    let used = true;
    if (k === 'ArrowRight' || k === 'ArrowDown') next();
    else if (k === 'ArrowLeft' || k === 'ArrowUp') prev();
    else if (k === 'PageDown' || (k === ' ' && !e.shiftKey)) pageNext();
    else if (k === 'PageUp' || (k === ' ' && e.shiftKey)) pagePrev();
    else if (k === 'Home') show(0);
    else if (k === 'End') show(slides.length - 1);
    else if (k === 'Enter') { if (digits) jumpDigits(); else next(); }
    else if (/^[0-9]$/.test(k)) typeDigit(k);
    else if (k === 'Escape') { if (digits) { digits = ''; clearTimeout(digitTimer); updateUi(); } else used = false; }
    else if (k === 'o' || k === 'O') openOverview();
    else if (k === 'd' || k === 'D') toggleTheme();
    else if (k === 't' || k === 'T') toggleFont();
    else if (k === 'f' || k === 'F') toggleFull();
    else if (k === 's' || k === 'S') toggleScroll();
    else if (k === 'p' || k === 'P') printSheets();
    else if ((k === 'l' || k === 'L') && bLang) cycleLang();
    else used = false;
    if (used) e.preventDefault();
  }
  let tx = 0, ty = 0, tt = 0;
  document.addEventListener('touchstart', (e) => { if (!body.classList.contains('compact')) showUi(); if (e.touches.length === 1) { tx = PX(e.touches[0]); ty = PY(e.touches[0]); tt = Date.now(); drag0 = null; } }, { passive: true });
  let drag0 = null;                                                     // 쭉 이어서 넘기기: 손가락을 따라 움직이고, 놓으면 그 힘으로 더 가서 선다
  document.addEventListener('touchmove', (e) => {
    if (!flowing() || overviewOpen() || menuOpen() || e.touches.length !== 1 || (e.target.closest && e.target.closest('#chaps,#ui'))) return;
    const y = PY(e.touches[0]), now = e.timeStamp;
    if (!drag0) {
      if (Math.abs(y - ty) < 8 || Math.abs(y - ty) < Math.abs(PX(e.touches[0]) - tx)) return;
      flowStart(); cancelAnimationFrame(flowRaf); clearTimeout(flowIdle); flowRaf = flowIdle = 0;
      drag0 = { y, at: pos, log: [[now, y]] }; return;
    }
    pos = aim = lim(drag0.at - (y - drag0.y) / unitPx); paint();
    drag0.log.push([now, y]); if (drag0.log.length > 5) drag0.log.shift();
  }, { passive: true });
  document.addEventListener('touchend', (e) => {                       // 좌우로 쓸어 넘기기
    if (overviewOpen() || !e.changedTouches.length) return;
    if (drag0) {
      const p = drag0.log[0], q = drag0.log[drag0.log.length - 1], v = q[0] > p[0] && e.timeStamp - q[0] < 80 ? -(q[1] - p[1]) / (q[0] - p[0]) * 1000 / unitPx : 0;
      flowDir = v || drag0.y - PY(e.changedTouches[0]); aim = lim(pos + v * 0.35); drag0 = null; flowSnap(); return;
    }
    if (flowing() && Math.abs(PY(e.changedTouches[0]) - ty) > Math.max(8, Math.abs(PX(e.changedTouches[0]) - tx))) return;
    const dx = PX(e.changedTouches[0]) - tx, dy = PY(e.changedTouches[0]) - ty;
    if (Math.abs(dx) < 10 && Math.abs(dy) < 10) { showUi(); return; }      // 톡 누르면 도구줄
    if (Date.now() - tt < 800 && Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) { if (dx < 0) next(); else prev(); }
    else if (state.scroll !== 'off' && !menuOpen() && Date.now() - tt < 800 && Math.abs(dy) > 50 && Math.abs(dy) > Math.abs(dx) * 1.5 && !canScroll(e.target, -dy)) scrollBy(-dy);
  }, { passive: true });

  /* ───────── 스크롤로 넘기기 ─────────
     한 번 굴리면 한 장, 쌓아 보기에서는 보이는 만큼(3장). 터치패드는 손을 뗀 뒤에도 값이 줄어들며 계속 오므로(관성), 줄어드는 동안은 세지 않는다.
     안쪽에 따로 스크롤되는 칸(목록·표 등)이 더 움직일 수 있으면 그 칸에 맡긴다. Ctrl+휠(확대)과 좌우 스크롤은 건드리지 않는다. */
  function canScroll(n, dy) {
    for (; n && n.nodeType === 1 && n !== body; n = n.parentElement) {
      if (n.scrollHeight <= n.clientHeight + 1 || !/(auto|scroll)/.test(getComputedStyle(n).overflowY)) continue;
      if (dy > 0 ? n.scrollTop + n.clientHeight < n.scrollHeight - 1 : n.scrollTop > 0) return true;
    }
    return false;
  }
  let wSum = 0, wLast = 0, wAbs = 0, wLock = 0;
  document.addEventListener('wheel', (e) => {
    if (state.scroll === 'off' || e.ctrlKey || e.metaKey || overviewOpen() || Math.abs(e.deltaX) > Math.abs(e.deltaY) || !e.deltaY) return;
    const dy = e.deltaY * (e.deltaMode === 1 ? 33 : e.deltaMode === 2 ? 800 : 1), now = e.timeStamp, abs = Math.abs(dy);
    if (canScroll(e.target, dy)) return;
    e.preventDefault();
    if (flowing()) { flowBy(Math.max(-4, Math.min(4, dy / 100)) * (unit() > 1 ? 0.95 : 0.42)); return; }
    const fresh = now - wLast > 160, fading = !fresh && abs < wAbs;
    wLast = now; wAbs = abs;
    if (fresh || (wSum && (wSum > 0) !== (dy > 0))) wSum = 0;
    if (now < wLock || (fading && !wSum)) return;
    wSum += dy;
    if (Math.abs(wSum) < 40) return;
    wSum = 0; wLock = now + (rows > 1 && state.scroll === 'page' ? 450 : 280);
    scrollBy(dy);
  }, { passive: false });
  stage.addEventListener('click', (e) => {                              // <a href="#12"> → 12번 장. 주소창은 그대로 둔다
    const a = e.target.closest && e.target.closest('a[href^="#"]'), m = a && /^#(\d+)$/.exec(a.getAttribute('href'));
    if (m) { e.preventDefault(); a.blur(); show(slot(parseInt(m[1], 10) - 1)); }
  });

  /* ───────── 시작 ───────── */
  function startIndex() {
    // 같은 탭에서 새로 고침하면 보던 장으로(주소가 그대로일 때만), 주소에 #번호 가 있으면 그 장, 아니면 첫 장
    const saved = SS.get(), m = /^#(\d+)$/.exec(location.hash);
    const nav = performance.getEntriesByType ? performance.getEntriesByType('navigation')[0] : null;
    if (m && nav && nav.type === 'navigate') return slot(parseInt(m[1], 10) - 1);      // 목차에서 장을 골라 들어온 경우
    if (saved !== null) { const p = saved.split('|'); if (p[0] === location.hash && /^\d+$/.test(p[1] || '')) return slot(parseInt(p[1], 10)); }
    return m ? slot(parseInt(m[1], 10) - 1) : 0;
  }
  applyTheme(); applyFont(); applyScroll(); applyOpeners(); fit();
  if (!state.openers) setSlots(rows);
  if (langs.length > 1) {
    const want = params.get('lang') || LS.get('lang');
    setLang(want || langs[0], false);
    const nav = (navigator.languages && navigator.languages[0]) || navigator.language || '';
    if (!want && langs[0] !== 'en' && langs.indexOf('en') >= 0 && /^en\b/i.test(nav)) askLang();
  }
  show(startIndex());
  document.addEventListener('keydown', onKey);
  document.addEventListener('mousemove', () => showUi());
  document.addEventListener('mousedown', () => showUi());
  window.addEventListener('resize', fit);
  window.addEventListener('orientationchange', fit);
  window.addEventListener('hashchange', () => { const m = /^#(\d+)$/.exec(location.hash); if (m) show(slot(parseInt(m[1], 10) - 1)); SS.set(location.hash + '|' + real(cur)); });

  window.Deck = { next, prev, goto(n) { show(slot(n - 1)); }, count: all.length, index() { return real(cur) + 1; }, lang() { return state.lang || langs[0] || ''; } };
})();
