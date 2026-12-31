/*
  ECON II Interactive — 화면 글자 속 ▲ · ▼ 를 굵은 화살표(SVG)로 바꿔 그린다. 한·영 두 판이 함께 쓴다.
  자료와 코드는 ▲ · ▼ 를 그대로 쓰고, 그려진 글자만 바꾼다(그래프 SVG 안 글자와 입력칸은 건드리지 않음).
*/
(function () {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg';
  // 굵은 화살표: 머리는 넓게, 몸통은 짧고 두껍게
  const PATH = 'M7 0 L14 7.5 H9.6 V16 H4.4 V7.5 H0 Z';
  function icon(up) {
    const s = document.createElement('span');
    s.className = 'arw ' + (up ? 'au' : 'ad'); s.setAttribute('aria-label', up ? '▲' : '▼'); s.setAttribute('role', 'img');
    const v = document.createElementNS(NS, 'svg'); v.setAttribute('viewBox', '0 0 14 16'); v.setAttribute('aria-hidden', 'true');
    const p = document.createElementNS(NS, 'path'); p.setAttribute('d', PATH); v.appendChild(p); s.appendChild(v);
    return s;
  }
  const RX = /[▲▼]/;
  function fix(root) {
    if (!root || root.nodeType !== 1 && root.nodeType !== 3) return;
    const list = [];
    if (root.nodeType === 3) list.push(root);
    else {
      if (root.closest && root.closest('svg,textarea,input,select,script,style,title')) return;
      const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: (n) => RX.test(n.nodeValue) && !(n.parentNode && n.parentNode.closest && n.parentNode.closest('svg,textarea,script,style,title')) ? 1 : 3 });
      let n; while ((n = w.nextNode())) list.push(n);
    }
    list.forEach((n) => {
      if (!n.parentNode || !RX.test(n.nodeValue) || (n.parentNode.closest && n.parentNode.closest('svg,textarea,script,style,title'))) return;
      const f = document.createDocumentFragment();
      n.nodeValue.split(/([▲▼])/).forEach((x) => { if (x === '▲' || x === '▼') f.appendChild(icon(x === '▲')); else if (x) f.appendChild(document.createTextNode(x)); });
      n.parentNode.replaceChild(f, n);
    });
  }
  fix(document.body);
  new MutationObserver((ms) => ms.forEach((m) => {
    if (m.type === 'characterData') fix(m.target);
    else m.addedNodes.forEach((x) => fix(x));
  })).observe(document.body, { childList: true, subtree: true, characterData: true });
})();
