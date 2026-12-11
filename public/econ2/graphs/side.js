/*
  ECON II Interactive — 왼쪽 칸 전환. keys.js 뒤에서 읽힌다. 한·영 두 판이 함께 쓴다.
  왼쪽 칸의 요약(파란 상자 .eq)과 사건 목록(.opts)을 한 번에 하나만 보인다. 맨 위 두 칸 단추로 바꾸고,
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
      // 칸이 따로 스크롤되면 맨 위로, 페이지가 스크롤되면 단추가 보이게
      if (s.scrollHeight > s.clientHeight + 4 || getComputedStyle(s).overflowY === 'auto') s.scrollTop = 0;
      const top = from.getBoundingClientRect().top, th = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--toph')) || 53;
      if (top < th) from.scrollIntoView({ block: 'start' });
      s.dispatchEvent(new Event('scroll'));
    }
  }

  sides.forEach((s) => {
    const bar = document.createElement('div');
    bar.className = 'svw'; bar.setAttribute('role', 'tablist');
    bar.innerHTML = '<button type="button" role="tab" data-v="k">' + LAB[0] + '</button><button type="button" role="tab" data-v="s">' + LAB[1] + '</button>';
    bar.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b && b.dataset.v !== v) set(b.dataset.v, bar); });
    bar.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      e.preventDefault(); set(v === 'k' ? 's' : 'k', bar); bar.querySelector('[aria-selected="true"]').focus();
    });
    // 제목(과 핵심 정리 단추) 바로 아래, 묶음이 둘인 칸(uni.js)은 첫 묶음 제목 아래
    const k = s.querySelector('.kxopen') || s.querySelector('h2');
    if (k) k.insertAdjacentElement('afterend', bar); else s.insertBefore(bar, s.firstChild);
    bars.push(bar);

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
})();
