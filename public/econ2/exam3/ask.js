(() => {
  const GW = 'https://factchat-cloud.mindlogic.ai/v1/gateway';
  const PROXY = 'https://econ-ask.maverickway.workers.dev';
  const K_KEY = 'econ2.baze.key', K_MODEL = 'econ2.baze.model', K_T = 'econ2.exam3.ask.', K_PASS = 'econ2.exam3.pass', K_LEN = 'econ2.exam3.len', K_ALANG = 'econ2.exam3.alang', K_PROV = 'econ2.exam3.prov';
  const LEN_SHORT = "Length: SHORT. Two or three sentences in total: the reason the answer is right (applied to this question), then the student's likely confusion and why it fails. Add a one-line check only if it is a calculation. Nothing else.";
  const LEN_LONG = "Length: DETAILED. Up to about eight short lines: the reasoning step by step (causal chain or calculation), the student's likely confusion and why it fails, and a check line if useful. Still no repetition and no filler.";
  const len = () => localStorage.getItem(K_LEN) === 'long' ? 'long' : 'short';
  // 답변 언어: auto = 질문 언어를 따름(기본), ko/en = 질문 언어와 관계없이 고정
  const alang = () => { const v = localStorage.getItem(K_ALANG); return v === 'ko' || v === 'en' ? v : 'auto'; };
  const ALANG = { ko: 'Answer language: KOREAN. Write the whole answer in Korean even if the question is in English, keeping standard terms and symbols in English.',
    en: 'Answer language: ENGLISH. Write the whole answer in English even if the question is in Korean.' };
  // 모델: claude(기본) / gpt — 공용 키로 물을 때만(내 키는 Claude)
  const prov = () => localStorage.getItem(K_PROV) === 'gpt' ? 'gpt' : 'claude';
  const PASS_DEFAULT = 'econ2';
  const V = '20261215a';
  const EX = window.ASK_EX || {};
  // 어느 페이지의 문항인지(서버가 그 페이지의 문항·노트를 읽는다). 기본은 이 폴더의 Exam 3 해설, /study/final/ 은 data-page="final"
  const PAGE = document.currentScript?.dataset.page || 'exam3';
  const BASE = (document.currentScript?.src || '/econ2/exam3/ask.js').replace(/[^/]*$/, '');   // 키 발급 안내 그림이 있는 곳(이 파일 옆)
  // 컴퓨터에 저장된 파일(file://)로 열면 공용 키 서버가 출처를 막으므로 내 키로만 묻는다. 계량경제 로컬 파일(econAll:key)에 넣어 둔 키가 있으면 그것을 쓴다.
  const LOCAL = location.protocol === 'file:';
  const localKey = () => { try { const v = JSON.parse(localStorage.getItem('econAll:key')); return typeof v === 'string' ? v : ''; } catch { return ''; } };
  // 로컬 파일에서만: 키를 한 번 지우고 다시 받는다(2026-12-08, 대화·설정은 그대로). 표시는 계량경제 core.js 와 같이 써서 어느 쪽에서 열어도 한 번만 지운다.
  if (LOCAL) try {
    if (localStorage.getItem('askKeyReset') !== '2026-12-08') {
      ['econAll:key', 'econAll:model', 'econ2.baze.key', 'econ2.baze.model'].forEach(k => localStorage.removeItem(k));
      localStorage.setItem('askKeyReset', '2026-12-08');
    }
  } catch {}
  // 로컬에서 넣거나 지운 키는 계량경제 파일(econAll:key)에도 같이 적용한다
  const shareKey = k => { if (LOCAL) try { k ? localStorage.setItem('econAll:key', JSON.stringify(k)) : localStorage.removeItem('econAll:key'); } catch {} };
  // 한국어판(answers-ko.html, <html lang="ko">)에서는 화면 글자를 한국어로
  const KO = (document.documentElement.lang || '').startsWith('ko');
  const L = (en, ko) => KO ? ko : en;

  // 내 키 모드의 시스템 지시: 강의 노트는 워커 안에만 있어(공개하지 않음) 여기서는 짧은 기본 지시만 쓴다
  // 로컬 파일로 열 때는 옆에 둔 노트 파일(window.ASK_NOTES, 사이트에는 올리지 않음)이 있으면 워커와 같은 노트를 쓴다
  const getNotes = async () => window.ASK_NOTES ? window.ASK_NOTES : PAGE === 'final'
    ? 'You are a tutor for Kyung Hee University finance courses (Business Finance, Investment Analysis). Explain the question from the answer key the student pastes, using the course conventions in it. Start with the conclusion in bold, then the reason. Write formulas with ^ and _ (braces for more than one character). Be concise and do not repeat yourself.'
    : 'You are a tutor for an introductory macroeconomics course (Mankiw, Principles: Ch31 open-economy basics, Ch32 open-economy theory, Ch35 the inflation-unemployment trade-off). Explain the question from the answer key the student pastes. Start with the conclusion in bold, then the causal chain. Be concise and do not repeat yourself.';
  let shared = null;
  // 브라우저 id: 서버가 만들어 서명해 준 값을 받아 둔다(개인 한도를 IP 대신 이걸로 센다 — 학교 와이파이처럼 여럿이 한 IP 를 써도 각자). 개인 정보는 담지 않는다.
  const K_CID = 'econ2.exam3.cid';
  const cid = () => localStorage.getItem(K_CID) || '';
  const getShared = async () => shared ?? (shared = LOCAL ? { ready: false, local: true } : await fetch(PROXY + '/status?cid=' + encodeURIComponent(cid())).then(r => r.json()).then(j => { if (j.cid) localStorage.setItem(K_CID, j.cid); return j; }).catch(() => { setTimeout(() => { shared = null; }, 30e3); return { ready: false, unreachable: true }; }));   // 연결 실패는 30초 뒤 다시 물어본다

  const $ = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };
  const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const key = () => localStorage.getItem(K_KEY) || (LOCAL ? localKey() : '');
  const SONNET = 'claude-sonnet-5';
  const model = () => localStorage.getItem(K_MODEL) || SONNET;
  const own = () => !!key();
  const pass = () => localStorage.getItem(K_PASS) || '';
  async function adoptKey(k) {
    localStorage.setItem(K_KEY, k); shareKey(k);
    try { const ids = await fetchModels(k); const m = pickDefault(ids); if (m) localStorage.setItem(K_MODEL, m); return null; }
    catch (e) {
      localStorage.removeItem(K_MODEL);
      // 게이트웨이가 키 자체를 거절하면(401·403) 저장하지 않는다. 네트워크 오류 등은 키를 남기고 질문은 열어 둔다.
      if (e.status === 401 || e.status === 403) { localStorage.removeItem(K_KEY); shareKey(''); return { bad: true, msg: e.message }; }
      return { bad: false, msg: e.message };
    }
  }
  const load = id => { try { return (JSON.parse(localStorage.getItem(K_T + id)) || []).map(m => m.q ? { role: m.role, content: m.q } : m); } catch { return []; } };
  const save = (id, m) => m.length ? localStorage.setItem(K_T + id, JSON.stringify(m)) : localStorage.removeItem(K_T + id);

  function md(s) {
  // LaTeX 가 섞여 온 답(특히 GPT): $…$, \times, {,}, \frac 등을 화면 글자로 바꾼다. 통화 $ 뒤에 숫자가 오면 그대로 둔다(2026-12-15)
  const tex = t => {
    if (!/\\[A-Za-z$%,(){}\[\] ]|\{,\}|\$\$|\$(?![\d.]|[−-]\d)/.test(t)) return t;
    const G = { alpha: 'α', beta: 'β', gamma: 'γ', delta: 'δ', Delta: 'Δ', sigma: 'σ', Sigma: 'Σ', rho: 'ρ', mu: 'μ', pi: 'π', theta: 'θ', lambda: 'λ', epsilon: 'ε', varepsilon: 'ε',
      times: '×', div: '÷', cdot: '·', pm: '±', le: '≤', leq: '≤', ge: '≥', geq: '≥', neq: '≠', ne: '≠', approx: '≈', to: '→', rightarrow: '→', Rightarrow: '⇒', leftarrow: '←', infty: '∞', sum: 'Σ', partial: '∂', ldots: '…', dots: '…', quad: ' ', qquad: ' ' };
    let s = t.replace(/\\\$/g, '\u0001').replace(/\{,\}/g, ',').replace(/\\%/g, '%').replace(/\\[,;: !]/g, ' ').replace(/\\\\/g, ' ')
      .replace(/\\(?:left|right|big|Big|bigg)\s*([()[\]|.])/g, (_, b) => b === '.' ? '' : b);
    for (let k = 0; k < 3; k++) s = s.replace(/\\[dt]?frac\s*\{([^{}]*)\}\s*\{([^{}]*)\}/g, (_, a, b) => `${/[+−\- ]/.test(a) ? '(' + a + ')' : a}/${/[+−\- ]/.test(b) ? '(' + b + ')' : b}`)
      .replace(/\\sqrt\s*\{([^{}]*)\}/g, '√($1)').replace(/\\(?:text|mathrm|mathbf|mathit|operatorname|textbf)\s*\{([^{}]*)\}/g, '$1');
    s = s.replace(/\\([A-Za-z]+)/g, (m, w) => G[w] ?? m).replace(/\\[()[\]]/g, '')
      .replace(/\$\$/g, '').replace(/\$(?![\d.]|[−-]\d)/g, '');
    return s.replace(/\u0001/g, '$');
  };
    // 수식: ^ 는 위첨자, _ 는 아래첨자(σ^2, (1 + r)^t, r_f, E(r_P), 여러 글자는 ^{−t} _{AB}). 글자·괄호 바로 뒤에 붙은 것만 바꾼다
    const math = t => t.replace(/\^\{([^{}]{1,24})\}/g, '<sup>$1</sup>').replace(/_\{([^{}]{1,24})\}/g, '<sub>$1</sub>')
      .replace(/([A-Za-zͰ-Ͽ0-9)\]])\^([−-]?[0-9.]+|[A-Za-zͰ-Ͽ]{1,2}(?![A-Za-zͰ-Ͽ])|\*)/g, '$1<sup>$2</sup>')
      .replace(/([A-Za-zͰ-Ͽ])_([A-Za-zͰ-Ͽ]|[0-9]{1,2})/g, '$1<sub>$2</sub>');   // 중괄호 없으면 한 글자(또는 숫자 두 자리)까지
    const inl = t => math(esc(tex(t))).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/`([^`]+)`/g, '<code>$1</code>');
    const out = []; let list = null;
    const close = () => { if (list) { out.push(`</${list}>`); list = null; } };
    for (const raw of s.split('\n')) {
      const l = raw.trimEnd();
      let m;
      if (!l.trim()) { close(); continue; }
      if ((m = l.match(/^\s*[-*•]\s+(.*)/))) { if (list !== 'ul') { close(); out.push('<ul>'); list = 'ul'; } out.push(`<li>${inl(m[1])}</li>`); continue; }
      if ((m = l.match(/^\s*\d+[.)]\s+(.*)/))) { if (list !== 'ol') { close(); out.push('<ol>'); list = 'ol'; } out.push(`<li>${inl(m[1])}</li>`); continue; }
      close();
      if ((m = l.match(/^#{1,4}\s+(.*)/))) out.push(`<p class="ah">${inl(m[1])}</p>`);
      else out.push(`<p>${inl(l)}</p>`);
    }
    close();
    return out.join('');
  }

  function context(art) {
    const c = art.cloneNode(true);
    /* a question that uses an exhibit shown above another question: copy that exhibit in, so Ask sees the table */
    const use = art.dataset.use;
    if (use && !c.querySelector('figure.exhibit')) {
      const figs = [...(art.closest('.panel') || document).querySelectorAll('figure.exhibit')].filter(f => f.dataset.ex === use);
      const prev = figs.filter(f => f.compareDocumentPosition(art) & Node.DOCUMENT_POSITION_FOLLOWING).pop() || figs[0];
      if (prev) c.querySelector('.qh')?.after(prev.cloneNode(true));
    }
    c.querySelectorAll('figcaption, tr').forEach(e => e.append('\n'));
    c.querySelectorAll('th, td').forEach(e => e.append(' | '));
    c.querySelectorAll('.askb, .qm, script, style').forEach(e => e.remove());
    c.querySelectorAll('svg').forEach(svg => {
      const lab = svg.getAttribute('aria-label');
      const words = [...svg.querySelectorAll('text')].map(t => t.textContent.trim()).filter(Boolean).join(', ');
      svg.replaceWith(document.createTextNode(`\n[Graph${lab ? ' "' + lab + '"' : ''}: labels ${words}]\n`));
    });
    c.querySelectorAll('li.ok').forEach(li => li.prepend('[CORRECT ANSWER] '));
    c.querySelectorAll('.om').forEach(e => e.remove());
    c.querySelectorAll('.qn, .ol, .lb, .part b, .tw b, h4').forEach(e => e.append(' '));
    c.querySelectorAll('p, li, h4, .qh, .sol-h, .gcap, .part').forEach(e => e.append('\n'));
    const tab = art.closest('.panel')?.querySelector('h1')?.textContent || '';
    return (`Chapter: ${tab}\n` + c.textContent.replace(/[ \t]+/g, ' ').replace(/\n\s+/g, '\n').trim()).slice(0, 8000);
  }

  async function* sse(res) {
    const rd = res.body.getReader(), dec = new TextDecoder();
    let buf = '';
    for (;;) {
      const { value, done } = await rd.read();
      if (done) break;
      buf += dec.decode(value, { stream: true }).replace(/\r\n/g, '\n');
      let i;
      while ((i = buf.indexOf('\n\n')) >= 0) {
        const chunk = buf.slice(0, i); buf = buf.slice(i + 2);
        const data = chunk.split('\n').filter(l => l.startsWith('data:')).map(l => l.slice(5).trim()).join('');
        if (data && data !== '[DONE]') { try { yield JSON.parse(data); } catch {} }
      }
    }
  }

  const errText = async res => {
    let t = await res.text(), code = '', quota = null;
    try { const j = JSON.parse(t); code = j.code || ''; quota = j.quota || null; t = j.error?.message || j.error || j.detail?.message || j.message || t; } catch {}
    const e = new Error(`${typeof t === 'string' ? t : JSON.stringify(t)}`.slice(0, 300));
    e.status = res.status; e.code = code; e.quota = quota;
    return e;
  };

  async function ask(a, msgs, { onText, onEvent, signal }) {
    let res;
    if (own()) {
      res = await fetch(GW + '/claude/v1/messages', {
        method: 'POST', signal,
        headers: { 'content-type': 'application/json', 'x-api-key': key(), 'anthropic-version': '2023-06-01' },
        body: JSON.stringify({ model: model(), max_tokens: 4000, stream: true, system: [{ type: 'text', text: await getNotes(), cache_control: { type: 'ephemeral' } }, { type: 'text', text: (len() === 'long' ? LEN_LONG : LEN_SHORT) + (ALANG[alang()] ? ' ' + ALANG[alang()] : '') }],
          messages: msgs.map((m, i) => ({ role: m.role, content: i ? m.content : `Question from the answer key:\n"""\n${context(a)}\n"""\n\nMy question: ${m.content}` })) }),
      });
    } else {
      res = await fetch(PROXY + '/ask', { method: 'POST', signal, headers: { 'content-type': 'application/json' }, body: JSON.stringify({ page: PAGE, qid: a.id, pass: pass(), cid: cid(), len: len(), lang: alang(), prov: prov(), messages: msgs }) });
    }
    const qh = res.headers.get('x-quota');
    if (qh) { try { onEvent('quota', JSON.parse(qh)); } catch {} }
    if (!res.ok) { const e = await errText(res); if (e.quota) onEvent('quota', e.quota); throw e; }
    onEvent('open');
    let text = '', sig = '', stop = '';
    if ((res.headers.get('content-type') || '').includes('json')) {
      const j = await res.json();
      text = (j.content || []).filter(b => b.type === 'text').map(b => b.text).join('');
      onText(text);
      return { text, sig, stop: j.stop_reason || '' };
    }
    for await (const ev of sse(res)) {
      onEvent('chunk');
      if (ev.type === 'content_block_delta' && ev.delta?.type === 'text_delta') { text += ev.delta.text; onText(text); }
      else if (ev.type === 'error') { const e = new Error(ev.error?.message || L('The answer stream failed.', '답변을 받는 중 끊겼습니다.')); e.partial = text; throw e; }
      else if (ev.type === 'message_delta' && ev.delta?.stop_reason) stop = ev.delta.stop_reason;
      else if (ev.type === 'econ_sig') sig = ev.sig;
    }
    onText(text);
    return { text, sig, stop };
  }

  async function fetchModels(k) {
    const res = await fetch(GW + '/models/', { headers: { 'x-api-key': k } });
    if (!res.ok) throw await errText(res);
    const j = await res.json();
    return (Array.isArray(j) ? j : (j.data || j.models || [])).map(m => typeof m === 'string' ? m : (m.id || m.name)).filter(Boolean);
  }
  const pickDefault = ids => {
    const v = id => (id.match(/\d+/g) || []).map(Number);
    const cmp = (a, b) => { const x = v(a), y = v(b); for (let k = 0; k < Math.max(x.length, y.length); k++) if ((y[k] || 0) !== (x[k] || 0)) return (y[k] || 0) - (x[k] || 0); return 0; };
    return ids.filter(i => /claude.*sonnet/i.test(i)).sort(cmp)[0] || ids.filter(i => /claude/i.test(i)).sort(cmp)[0] || ids[0] || '';
  };

  let dlg;
  function settings() {
    if (!dlg) {
      dlg = $('dialog', 'askset', `<form method="dialog">
        <p class="asks-h">${L('Ask settings', '질문 설정')}</p>
        <div class="asks-opt"><span class="asks-lab">${L('Model', '모델')}</span><span class="asks-seg" role="group" aria-label="${L('Model', '모델')}"><button type="button" data-prov="claude">Claude</button><button type="button" data-prov="gpt">GPT</button></span></div>
        <div class="asks-opt"><span class="asks-lab">${L('Answer language', '답변 언어')}</span><span class="asks-seg" role="group" aria-label="${L('Answer language', '답변 언어')}"><button type="button" data-alang="auto">${L('Same as question', '질문 따라')}</button><button type="button" data-alang="ko">한국어</button><button type="button" data-alang="en">English</button></span></div>
        <div class="asks-opt"><span class="asks-lab">${L('Answer length', '답변 길이')}</span><span class="asks-seg" role="group" aria-label="${L('Answer length', '답변 길이')}"><button type="button" data-len="short">${L('Short', '짧게')}</button><button type="button" data-len="long">${L('Detailed', '자세히')}</button></span></div>
        <p class="asks-sep">${L('Your own key (optional)', '내 키 쓰기(선택)')}</p>
        <p class="asks-note">${L('Paste your BAZE API key and press Enter. A Claude Sonnet model is applied automatically (the Model choice above is for the shared key). The key stays in this browser only.', 'BAZE API 키를 붙여 넣고 Enter 를 누르세요. Claude Sonnet 모델이 자동으로 적용됩니다(위 모델 선택은 공용 키에만). 키는 이 브라우저에만 저장됩니다.')}</p>
        <label>BAZE API key<input type="password" name="k" autocomplete="off" spellcheck="false" placeholder="baze_…  then press Enter"></label>
        <p class="asks-note asks-how"><button type="button" class="askp-how">${L('How to get a key', '키 발급 안내')}</button></p>
        <p class="asks-st"></p>
        <div class="asks-row end"><button type="button" class="asks-forget">${L('Remove key', '키 지우기')}</button><button value="cancel" formnovalidate>${L('Cancel', '취소')}</button><button value="ok" class="pri">${L('Save', '저장')}</button></div>
      </form>`);
      document.body.append(dlg);
      const f = dlg.querySelector('form'), st = dlg.querySelector('.asks-st');
      let saving = false;
      f.addEventListener('submit', async e => {
        if (e.submitter?.value === 'cancel') return;
        e.preventDefault();
        if (saving) return;
        const k = f.k.value.trim();
        if (!k) { localStorage.removeItem(K_KEY); localStorage.removeItem(K_MODEL); shareKey(''); dlg.close('ok'); syncLabel(); syncLock(); return; }
        saving = true; st.className = 'asks-st'; st.textContent = L('Checking the key…', '키 확인 중…');
        const err = await adoptKey(k);
        saving = false;
        if (err && err.bad) { st.className = 'asks-st err'; st.textContent = L('The gateway rejected this key: ' + err.msg + '. It was not saved. Check the key (it starts with baze_) and try again.', '게이트웨이가 이 키를 거절했습니다: ' + err.msg + '. 저장하지 않았습니다. 키(baze_ 로 시작)를 확인하고 다시 넣으세요.'); syncLabel(); syncLock(); f.k.focus(); f.k.select(); return; }
        if (err) { st.className = 'asks-st err'; st.textContent = L('Saved, but the gateway did not answer: ' + err.msg + ' — questions may fail from this network.', '저장했지만 게이트웨이가 응답하지 않았습니다: ' + err.msg + ' — 이 네트워크에서는 질문이 안 될 수 있습니다.'); syncLabel(); syncLock(); setTimeout(() => dlg.open && dlg.close('ok'), 2600); return; }
        st.textContent = L('Saved · ', '저장됨 · ') + model();
        syncLabel(); syncLock();
        setTimeout(() => dlg.open && dlg.close('ok'), 500);
      });
      dlg.querySelector('.askp-how').onclick = () => { dlg.close('cancel'); guide(true); };
      dlg.querySelector('.asks-forget').onclick = () => { localStorage.removeItem(K_KEY); localStorage.removeItem(K_MODEL); shareKey(''); f.k.value = ''; dlg.close('cancel'); syncLabel(); syncLock(); };
      // 답변 언어·길이: 누르면 바로 적용(저장 단추 필요 없음)
      dlg.querySelectorAll('[data-len]').forEach(b => b.onclick = () => { localStorage.setItem(K_LEN, b.dataset.len); syncOpts(); });
      dlg.querySelectorAll('[data-alang]').forEach(b => b.onclick = () => { localStorage.setItem(K_ALANG, b.dataset.alang); syncOpts(); });
      dlg.querySelectorAll('[data-prov]').forEach(b => b.onclick = () => { localStorage.setItem(K_PROV, b.dataset.prov); syncOpts(); syncLabel(); });
    }
    const f = dlg.querySelector('form');
    f.k.value = key();
    dlg.querySelector('.asks-how').hidden = own();
    dlg.querySelector('.asks-st').textContent = key() ? L('Current model: ', '현재 모델: ') + model() : '';
    syncOpts();
    dlg.showModal();
    dlg.querySelector('.asks-seg [aria-pressed="true"]')?.focus();   // 키 칸에 바로 들어가지 않게(모바일 키보드)
  }
  function syncOpts() {
    if (!dlg) return;
    dlg.querySelectorAll('[data-len]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.len === len())));
    dlg.querySelectorAll('[data-alang]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.alang === alang())));
    dlg.querySelectorAll('[data-prov]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.prov === prov())));
  }


  const P = $('aside', 'askp');
  const BG = $('div', 'askp-bg');   // 모바일 시트 뒤를 덮는 흰 판
  P.hidden = true;
  P.setAttribute('aria-label', L('Ask about a question', '문항 질문'));
  P.innerHTML = `<div class="askp-grab" aria-hidden="true"></div><div class="askp-top"><p class="askp-q"></p><span class="askp-info"><button type="button" class="askp-i" aria-label="${L('Privacy', '개인정보 안내')}" aria-describedby="askp-itip" aria-expanded="false">?</button><span class="askp-itip" id="askp-itip" role="tooltip">${L('<b>We collect no personal information.</b><ul><li>No name, email or sign-in.</li><li>Your question is sent to the AI model only to write the answer; we do not store it.</li><li>The conversation is saved only in this browser.</li><li>For limits and usage counts we use a random browser number and a scrambled (hashed) network address. Daily counts are deleted after 2 days; the running total is deleted when the question period ends.</li><li>We keep only counts: questions per item, per subject and per hour.</li></ul>', '<b>개인정보는 수집하지 않습니다.</b><ul><li>이름·이메일·로그인이 없습니다.</li><li>질문은 답을 만들 때만 AI 모델로 보내고 저장하지 않습니다.</li><li>대화 기록은 이 브라우저에만 남습니다.</li><li>한도와 이용 횟수를 세려고 임의 브라우저 번호와 알아볼 수 없게 바꾼(해시) 네트워크 주소만 씁니다. 날짜별 횟수는 이틀 뒤, 누적 횟수는 질문 기간이 끝나면 지웁니다.</li><li>남기는 것은 문항별·과목별·시간대별 질문 횟수뿐입니다.</li></ul>')}</span></span><button type="button" class="askp-x" aria-label="${L('Close', '닫기')}">×</button></div>
    <div class="askp-sub"><span class="askp-m"></span><span class="askp-ctl"><button type="button" class="askp-set askp-ic" aria-label="${L('Settings', '설정')}" title="${L('Settings', '설정')}"><svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" d="M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z"/><path fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z"/></svg></button><button type="button" class="askp-clr askp-ic" aria-label="${L('Clear this conversation', '이 대화 지우기')}" title="${L('Clear this conversation', '이 대화 지우기')}"><svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3"/></svg></button></span></div>
    <div class="askp-log" aria-live="polite"></div>
    <div class="askp-lim" hidden></div>
    <div class="askp-st" role="status" hidden></div>
    <form class="askp-pw" hidden><p class="askp-pw-h">${L('Enter the passcode to ask questions', '질문하려면 암호를 입력하세요')}</p><div class="askp-pw-row"><input name="p" autocomplete="off" spellcheck="false" aria-label="${L('Passcode', '암호')}"><button>${L('Unlock', '열기')}</button></div><p class="askp-pw-g"><button type="button" class="askp-how">${L('How to get a key', '키 발급 안내')}</button></p><p class="askp-pw-n">${L('Press Enter. The passcode is already filled in.', 'Enter 를 누르세요. 암호는 이미 입력되어 있습니다.')}</p></form>
    <form class="askp-f"><textarea rows="3" maxlength="1500" enterkeyhint="send"></textarea><div class="askp-row"><span class="askp-hint"></span><button type="button" class="askp-ex">${L('Use example', '예시 쓰기')}</button><button class="askp-go">${L('Send', '보내기')}</button></div></form>`;
  const qEl = P.querySelector('.askp-q'), log = P.querySelector('.askp-log'), ta = P.querySelector('textarea'), go = P.querySelector('.askp-go'), mEl = P.querySelector('.askp-m'), hint = P.querySelector('.askp-hint'), exB = P.querySelector('.askp-ex');
  const stEl = P.querySelector('.askp-st'), limEl = P.querySelector('.askp-lim');
  const pwF = P.querySelector('.askp-pw'), askF = P.querySelector('.askp-f'), pwN = P.querySelector('.askp-pw-n');
  // 키 발급 안내: 여는 단추는 질문 창 안에만, 키를 아직 넣지 않았을 때만. 안내는 화면 가운데 따로 뜬다(사용자 2026-12-14). 그림은 처음 열 때 받는다.
  const gEl = $('dialog', 'askp-guide');
  gEl.setAttribute('aria-label', L('How to get a BAZE API key', 'BAZE 경희대 API 키 발급'));
  gEl.addEventListener('click', e => { if (e.target === gEl) guide(false); });   // 창 바깥을 누르면 닫힘
  document.body.append(gEl);
  function guide(on) {
    if (on && own()) return;
    if (on && !gEl.childElementCount) {
      gEl.innerHTML = `<div class="askp-g-top"><b>${L('Get a BAZE API key (Kyung Hee University)', 'BAZE 경희대 API 키 발급')}</b><button type="button" class="askp-g-x">${L('Close', '닫기')}</button></div>
        <div class="askp-g-in"><ol><li>${L('Sign in to <a href="https://chat.khu.ac.kr/dashboard/chat" target="_blank" rel="noopener">ChatKHU</a> and click <b>API Gateway</b> at the bottom left.', '<a href="https://chat.khu.ac.kr/dashboard/chat" target="_blank" rel="noopener">ChatKHU 대시보드</a>에 로그인하고 왼쪽 아래 <b>API Gateway</b>를 누릅니다.')}</li></ol>
        <img src="${BASE}baze1.webp" width="900" height="648" alt="${L('API Gateway in the ChatKHU side menu', 'ChatKHU 왼쪽 메뉴의 API Gateway')}">
        <ol start="2"><li>${L('Open the <b>API 키</b> (API keys) tab.', '<b>API 키</b> 탭을 엽니다.')}</li><li>${L('Click <b>API 키 생성</b> (create an API key).', '<b>API 키 생성</b>을 누릅니다.')}</li></ol>
        <img src="${BASE}baze2.webp" width="1131" height="660" alt="${L('The API keys tab and the create button', 'API 키 탭과 API 키 생성 버튼')}">
        <ol start="4"><li>${L('<b>Copy the key</b> and paste it into the key box in Ask. Do not show it to anyone.', '만든 <b>키값을 복사</b>해 Ask의 키 입력란에 붙여넣습니다. 키는 다른 사람에게 보여 주지 마세요.')}</li></ol><button type="button" class="askp-g-key">${L('Enter key', '키 입력')}</button></div>`;
      gEl.querySelector('.askp-g-x').onclick = () => guide(false);
      // 로컬 파일은 질문 창의 카드가 키 입력칸이고, 사이트는 설정 창에 있다
      gEl.querySelector('.askp-g-key').onclick = () => { guide(false); if (LOCAL && !pwF.hidden) pwF.p.focus(); else { settings(); dlg.querySelector('input[name="k"]').focus(); } };
    }
    if (!on) { if (gEl.open) gEl.close(); return; }
    if (P.contains(document.activeElement)) document.activeElement.blur();
    if (!gEl.open) gEl.showModal();
    gEl.querySelector('.askp-g-in').scrollTop = 0;
  }
  P.querySelector('.askp-pw .askp-how').onclick = () => guide(true);
  function syncLock(msg) {
    if (own()) guide(false);
    const locked = !own() && !downHtml && (LOCAL || !pass());   // 공용 질문을 못 받는 상태면 암호 칸 대신 안내만
    pwF.hidden = !locked; askF.hidden = locked;
    P.classList.toggle('askp-locked', locked);   // 잠겨 있으면 입력 카드를 창 가운데에
    if (locked && LOCAL) {
      // 로컬 파일: 이 카드에서 바로 키를 넣는다(설정 창을 따로 열지 않아도 됨)
      pwF.querySelector('.askp-pw-h').textContent = L('Add your BAZE key to ask questions', '질문하려면 내 BAZE 키를 넣으세요');
      pwF.p.type = 'password'; pwF.p.placeholder = 'baze_…'; pwF.p.setAttribute('aria-label', 'BAZE API key');
      pwF.querySelector('button').textContent = L('Save', '저장');
      pwN.className = 'askp-pw-n' + (msg ? ' err' : '');
      pwN.textContent = msg || L('This page is opened as a file on your computer, so the shared passcode does not work here. Paste your key and press Enter.', '컴퓨터에 저장된 파일로 열어서 공용 암호는 쓸 수 없습니다. 키를 붙여 넣고 Enter 를 누르세요.');
      return locked;
    }
    if (locked) {
      if (!pwF.p.value) pwF.p.value = PASS_DEFAULT;
      pwN.className = 'askp-pw-n' + (msg ? ' err' : '');
      pwN.textContent = msg || L('Press Enter. The passcode is already filled in.', 'Enter 를 누르세요. 암호는 이미 입력되어 있습니다.');
    }
    return locked;
  }
  pwF.onsubmit = async e => {
    e.preventDefault();
    const p = pwF.p.value.trim();
    if (!p) return;
    if (LOCAL) {
      pwN.className = 'askp-pw-n'; pwN.textContent = L('Checking the key…', '키를 확인하는 중…');
      const err = await adoptKey(p);
      if (err && err.bad) { syncLock(L('The gateway rejected this key: ' + err.msg + '. Check it (it starts with baze_) and try again.', '게이트웨이가 이 키를 거절했습니다: ' + err.msg + '. 키(baze_ 로 시작)를 확인하고 다시 넣으세요.')); pwF.p.select(); return; }
      pwF.p.value = ''; syncLabel(); syncLock(); toInput();
      return;
    }
    localStorage.setItem(K_PASS, p);
    syncLock();
    toInput();
  };
  // 터치 기기(화면 키보드): 보내거나 암호를 넣은 뒤 키보드가 다시 올라오지 않게 입력칸에 초점을 주지 않는다
  const touch = () => matchMedia('(hover:none), (pointer:coarse)').matches;
  const toInput = () => { if (touch()) document.activeElement?.blur?.(); else ta.focus(); };
  let art = null, msgs = [], busy = false, ctrl = null, quota = null, until = '', downHtml = '';

  // 한도는 하루가 아니라 질문 기간 전체 누적(서버 passUntil 까지). END = 마지막 날(한국 시각) 문구.
  const END = () => { const t = Date.parse(until); if (!t) return ''; const d = new Date(t - 1 + 9 * 36e5); return KO ? `${d.getUTCMonth() + 1}월 ${d.getUTCDate()}일까지` : 'through ' + d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' }); };
  const PERIOD = () => END() ? (KO ? ` 질문 기간(${END()}) 동안 초기화되지 않습니다.` : ` It does not reset during the question period (${END()}).`) : (KO ? ' 질문 기간 동안 초기화되지 않습니다.' : ' It does not reset during the question period.');
  const left = q => q ? Math.max(0, q.limit - q.used) : null;
  const IP_TXT = () => quota ? quota.ip.used + '/' + quota.ip.limit + L(' used by you', ' 내가 사용') : L('your limit', '개인 한도');
  const ALL_TXT = () => quota ? quota.all.used + '/' + quota.all.limit + L(' used by all visitors', ' 전체 사용') : L("everyone's limit", '전체 한도');
  // 공용 질문을 받을 수 없을 때(기간 종료·서버 꺼짐·연결 실패 등) 이유와 할 수 있는 일을 안내한다.
  const OWN = () => L(' If you have your own BAZE key, you can still ask by adding it in <a href="#" class="askp-limset">Settings</a>.', ' 개인 BAZE 키가 있으면 <a href="#" class="askp-limset">설정</a>에서 넣고 계속 질문할 수 있습니다.');
  function downReason(s) {
    if (s.unreachable) return L('<b>Could not reach the question server.</b> Check your internet connection, or reload the page in a moment.', '<b>질문 서버에 연결하지 못했습니다.</b> 인터넷 연결을 확인하거나 잠시 뒤 페이지를 새로 고쳐 보세요.');
    if (!s.ready) return L('<b>Shared questions are not set up yet.</b> Please check back later.', '<b>공용 질문이 아직 준비되지 않았습니다.</b> 나중에 다시 확인해 주세요.');
    if (s.passExpired) return KO ? `<b>질문 기간이 끝났습니다.</b> 공용 질문은 ${END() || '정해진 기간까지'}만 받았습니다. 해설과 하이라이트는 그대로 볼 수 있습니다.` : `<b>The question period has ended.</b> Shared questions were open ${END() || 'for a set period only'}. The solutions and your highlights are still here.`;
    if (s.offline) return L('<b>The question server is off right now.</b> The server that writes the answers is paused, so shared questions cannot be answered at the moment. Please try again later.', '<b>지금은 질문 서버가 꺼져 있습니다.</b> 답을 만드는 서버가 잠시 멈춰 있어 지금은 공용 질문에 답할 수 없습니다. 나중에 다시 시도해 주세요.');
    if (s.error) return L(`<b>The AI service is not accepting the shared key right now</b> (status ${esc(String(s.status || '?'))}). Please try again later.`, `<b>지금은 AI 서비스가 공용 키를 받지 않습니다</b>(상태 ${esc(String(s.status || '?'))}). 나중에 다시 시도해 주세요.`);
    return '';
  }
  function syncQuota() {
    if (downHtml && !own()) {
      limEl.hidden = false;
      limEl.innerHTML = downHtml + OWN();
      limEl.querySelector('.askp-limset')?.addEventListener('click', e => { e.preventDefault(); settings(); });
      if (!busy) go.disabled = true;
      return true;
    }
    const netFull = !!quota?.net && left(quota.net) === 0;
    const blocked = !own() && quota && (left(quota.ip) === 0 || left(quota.all) === 0 || netFull);
    limEl.hidden = !blocked;
    if (blocked && netFull && left(quota.all) > 0 && left(quota.ip) > 0) limEl.innerHTML = KO
      ? `<b>한도 도달: 같은 네트워크 한도.</b> 지금 쓰는 와이파이·인터넷 연결에서 ${quota.net.limit}회를 다 썼습니다(여러 사람이 같은 연결을 쓰면 함께 셉니다). 다른 연결(휴대폰 데이터 등)에서는 질문할 수 있습니다.${PERIOD()} <a href="#" class="askp-limset">설정</a>에서 개인 BAZE 키로도 계속 질문할 수 있습니다.`
      : `<b>Limit reached: this network's limit.</b> Your Wi-Fi or connection has used all ${quota.net.limit} questions (people on the same connection share it). You can still ask from another connection such as mobile data.${PERIOD()} You can also ask with your own BAZE key in <a href="#" class="askp-limset">Settings</a>.`;
    else if (blocked) limEl.innerHTML = KO ? (left(quota.all) === 0
      ? `<b>한도 도달: 전체 한도.</b> 모든 방문자가 함께 쓰는 ${quota.all.limit}회를 다 써서 더는 공용으로 질문할 수 없습니다. 내 사용: ${quota.ip.used}/${quota.ip.limit}.`
      : `<b>한도 도달: 개인 한도.</b> 내 질문 ${quota.ip.limit}회를 다 썼습니다. 다른 사람은 아직 질문할 수 있습니다(전체 ${left(quota.all)}회 남음).`) + PERIOD() + ' <a href="#" class="askp-limset">설정</a>에서 개인 BAZE 키로는 계속 질문할 수 있습니다.' : (left(quota.all) === 0
      ? `<b>Limit reached: everyone's total.</b> All visitors together have used all ${quota.all.limit} shared questions, so no one can ask with the shared key. Your own count: ${quota.ip.used}/${quota.ip.limit}.`
      : `<b>Limit reached: your personal limit.</b> You have used all ${quota.ip.limit} of your questions. Others can still ask (${left(quota.all)} left for everyone).`) + PERIOD() + ' You can still ask with your own BAZE key in <a href="#" class="askp-limset">Settings</a>.';
    limEl.querySelector('.askp-limset')?.addEventListener('click', e => { e.preventDefault(); settings(); });
    if (!busy) go.disabled = !!blocked;
    return blocked;
  }
  async function syncLabel() {
    if (own()) { mEl.textContent = L('Your key · ', '내 키 · ') + model().replace(/^claude-/, ''); limEl.hidden = true; if (!busy) go.disabled = false; return; }
    const s = await getShared();
    if (s.local) { mEl.textContent = L('Your own key needed (local file)', '내 키 필요(로컬 파일)'); limEl.hidden = true; return; }
    if (s.quota && !quota) quota = s.quota;
    if (s.passUntil) until = s.passUntil;
    downHtml = downReason(s);
    if (downHtml) {
      mEl.textContent = s.unreachable ? L('Cannot reach the question server', '질문 서버에 연결할 수 없습니다') : !s.ready ? L('Shared questions not set up yet', '공용 질문 준비 중') : s.passExpired ? L('Question period has ended', '질문 기간 종료') : s.offline ? L('Question server is off right now', '지금은 질문 서버가 꺼져 있습니다') : L('Shared key unavailable right now', '지금은 공용 키를 쓸 수 없습니다');
      syncQuota(); syncLock(); return;
    }
    let t = esc(((prov() === 'gpt' && s.gpt) || s.model || '').replace(/^claude-/, ''));   // 줄을 한 줄에 맞추려고 '공용 · '·'claude-' 는 뺌(내 키일 때만 '내 키 ·')
    mEl.title = L('Shared key', '공용 키');
    if (quota) {
      // 내 몫은 고리(쓴 만큼 참, 남은 10% 미만이면 붉게)와 숫자로, 전체 사용량은 그 옆에 숫자로 바로 보인다.
      const q = quota.ip, n = left(q), f = Math.min(1, q.used / q.limit), low = n < q.limit * 0.1, C = 2 * Math.PI * 5.5, who = L('You', '나');
      const tip = KO ? `${who}: ${q.used}/${q.limit}회 사용 · ${n}회 남음(기간 전체)` : `${who}: ${q.used}/${q.limit} used · ${n} left (whole period)`;
      const extra = `<span class="askp-ring${low ? ' low' : ''}" tabindex="0" data-tip="${tip}" aria-label="${tip}">${who}<svg viewBox="0 0 14 14" aria-hidden="true"><circle cx="7" cy="7" r="5.5"/>${f > 0 ? `<circle class="arc" cx="7" cy="7" r="5.5" stroke-dasharray="${(f * C).toFixed(2)} ${C.toFixed(2)}"/>` : ''}</svg>${q.used}/${q.limit}</span>`;   // 0 이면 둥근 선 끝 점도 안 보이게
      const a = quota.all, fa = Math.min(1, a.used / a.limit), atip = KO ? `전체: 모든 방문자가 ${a.used}/${a.limit}회 사용(기간 전체)` : `Everyone: ${a.used}/${a.limit} used by all visitors (whole period)`;
      t += extra + `<span class="askp-ring askp-all${left(a) < a.limit * 0.1 ? ' low' : ''}" tabindex="0" data-tip="${atip}" aria-label="${atip}">${L('All', '전체')}<svg viewBox="0 0 14 14" aria-hidden="true"><circle cx="7" cy="7" r="5.5"/>${fa > 0 ? `<circle class="arc" cx="7" cy="7" r="5.5" stroke-dasharray="${(fa * C).toFixed(2)} ${C.toFixed(2)}"/>` : ''}</svg>${a.used}/${a.limit}</span>`;
    }
    mEl.innerHTML = t;
    syncQuota();
  }
  function status(text, kind = '') {
    stEl.hidden = !text;
    stEl.className = 'askp-st' + (kind ? ' ' + kind : '');
    stEl.textContent = text || '';
  }
  const bubble = (role, html) => { const b = $('div', 'am ' + (role === 'user' ? 'u' : 'a'), html); log.append(b); log.scrollTop = log.scrollHeight; return b; };
  // 강의와 확실히 무관한 질문이면 모델이 답 맨 앞에 [off-topic] 을 붙인다 → 꼬리표는 숨기고 노란 경고 상자로 보여 준다.
  // (저장·서명은 원문 그대로 — 서버가 다음 질문 때 서명을 확인한다)
  const OFF = '[off-topic]';
  const paint = (el, t) => {
    const s = t.replace(/^\s+/, '');
    if (s.length < OFF.length && OFF.startsWith(s)) { el.innerHTML = dots; return; }   // 꼬리표가 다 오기 전
    const off = s.startsWith(OFF);
    el.classList.toggle('off', off);
    el.innerHTML = (off ? md(s.slice(OFF.length).trim()) : md(t)) || dots;
  };
  const render = () => { log.innerHTML = ''; msgs.forEach(m => { if (m.role === 'user') bubble('user', esc(m.content).replace(/\n/g, '<br>')); else paint(bubble('assistant', ''), m.content); }); };
  // 예시 질문은 대화 시작 전 문항별 예시 하나만. 대화가 시작되면 예시 없이 일반 안내 문구만 둔다.
  const example = () => (art && !msgs.length && EX[art.id]) || '';
  const syncHint = () => { const ex = example(); ta.placeholder = ex || (msgs.length ? L('Ask a follow-up if anything is still unclear', '더 궁금한 점이 있으면 이어서 물어보세요') : L('Type your question about this item', '이 문항에 대해 궁금한 점을 입력하세요')); hint.textContent = ex && !ta.value ? L('Tab or → to use the example', 'Tab 또는 → 로 예시 쓰기') : L('Enter to send · Shift+Enter for a new line', 'Enter 로 보내기 · Shift+Enter 줄바꿈'); exB.hidden = !ex || !!ta.value; };
exB.onclick = () => { ta.value = example(); syncHint(); if (!touch()) ta.focus(); };

  // PC: 노트북·27인치(창 높이 ≤ MAX_H)는 화면 전체 높이. 그보다 높은 화면은 MAX_H(27인치 QHD 창 높이)로 두고 화면 세로 가운데에 고정한다. 모바일·터치는 아래에서 올라오는 전체 높이 시트(키보드 위까지, 배경 스크롤 잠금).
  // 태블릿(터치, 폭 641px 이상)은 PC 처럼 오른쪽 창: 오른쪽에서 밀려 나오고, 창을 오른쪽으로 쓸어 닫는다(사용자 2026-12-14). ask.css 의 같은 조건과 맞출 것.
  const narrow = matchMedia('(max-width:860px), (hover:none)');
  const side = matchMedia('(hover:none) and (min-width:641px) and (min-device-width:600px) and (min-device-height:600px), (pointer:coarse) and (min-width:641px) and (max-width:860px) and (min-device-width:600px) and (min-device-height:600px)');
  const sheet = { get matches() { return narrow.matches && !side.matches; } };
  const MAX_H = 1300, PEEK = 72;
  const keep = () => busy || !!ta.value.trim();   // 답을 받는 중이거나 쓰던 글이 있음: 쉽게 닫히지 않게
  let raf = 0;
  function place() {
    raf = 0;
    if (P.hidden || !art) return;
    if (sheet.matches) {
      // 키보드가 올라오면 보이는 영역(visualViewport)이 줄어든다 → 창을 그 영역에 맞춰 입력창이 늘 키보드 바로 위에 있게
      const vv = window.visualViewport;
      // 바뀐 만큼만 쓴다(스크롤 중 매 프레임 같은 값을 다시 쓰면 배치를 다시 계산해 버벅임)
      const vh = vv ? vv.height : innerHeight, kb = innerHeight - vh * (vv ? vv.scale : 1) > 120, peek = kb ? 0 : PEEK;   // 키보드가 없을 때만 위에 누를 바탕을 남긴다
      document.documentElement.classList.toggle('askp-kb', kb);
      const top = Math.round((vv ? vv.offsetTop : 0) + peek) + 'px', h = Math.round(vh - peek) + 'px';
      if (P.style.top !== top) P.style.top = top;
      if (P.style.height !== h) P.style.height = h;
      if (P.style.bottom !== 'auto') P.style.bottom = 'auto';
      return;
    }
    const bar = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--bar-h')) || 0;
    if (side.matches) {   // 태블릿: 위 막대 아래부터 화면 아래(키보드가 있으면 키보드 위)까지
      const vv = window.visualViewport, vt = vv ? vv.offsetTop : 0, vb = vt + (vv ? vv.height : innerHeight);
      const top = Math.round(Math.max(bar, vt) + 12), h = Math.round(vb - top - 12);
      P.style.top = top + 'px'; P.style.height = h + 'px'; P.style.bottom = 'auto';
      return;
    }
    const minTop = bar + 12, avail = innerHeight - minTop - 12;
    const h = Math.min(avail, MAX_H);
    // 높은 화면: 문항을 눌러도 따라가지 않고 늘 화면 세로 가운데(위 막대와 겹치지 않는 범위에서)
    const want = h < avail ? (innerHeight - h) / 2 : minTop;
    const top = Math.min(Math.max(want, minTop), innerHeight - 12 - h);
    P.style.top = top + 'px'; P.style.height = h + 'px'; P.style.bottom = 'auto';
  }
  const schedule = () => { if (!raf) raf = requestAnimationFrame(place); };
  addEventListener('scroll', schedule, { passive: true });
  addEventListener('resize', schedule);
  window.visualViewport?.addEventListener('resize', schedule);
  window.visualViewport?.addEventListener('scroll', schedule);
  [narrow, side].forEach(m => m.addEventListener?.('change', () => { if (P.hidden) return; P.style.transform = ''; lockBody(sheet.matches); schedule(); }));
  // PC: 패널은 처음부터 열려 있고, 스크롤로 화면 속 문항이 바뀌면 패널은 그대로 두고 내용만 그 문항으로 바꾼다.
  // 답을 받는 중이거나 입력창에 쓰던 글이 있으면 바꾸지 않는다. X 로 닫으면 Ask 를 다시 누를 때까지 따라가지 않는다.
  const drafts = {};
  let userClosed = false;
  function follow() {
    if (sheet.matches || userClosed || busy || (side.matches && P.hidden)) return;
    if (document.activeElement === ta && ta.value.trim() || gEl.open) return;
    const c = current();
    if (c && (c !== art || P.hidden)) open(c, false);
  }
  let fraf = 0;
  addEventListener('scroll', () => { if (!fraf) fraf = requestAnimationFrame(() => { fraf = 0; follow(); }); }, { passive: true });
  document.addEventListener('click', e => { if (e.target.closest?.('.tab, .toc a, [role="tab"]')) setTimeout(follow, 120); });
  function open(a, focus = true) {
    if (!a || (busy && a !== art)) return;
    if (art && art !== a) drafts[art.id] = ta.value;
    const swap = !focus && art && art !== a && !P.hidden;
    if (art !== a) ta.value = drafts[a.id] || '';
    document.querySelectorAll('.askb[aria-expanded="true"]').forEach(b => b.setAttribute('aria-expanded', 'false'));
    document.querySelectorAll('article.q.ask-sel').forEach(x => x !== a && x.classList.remove('ask-sel'));
    art = a;
    a.classList.add('ask-sel');   // 지금 질문 창에 열린 문항 표시(위아래 선 색·옅은 바탕)
    a.querySelector('.askb')?.setAttribute('aria-expanded', 'true');
    const n = a.querySelector('.qn')?.textContent.trim(), t = a.querySelector('.qt')?.textContent.trim();
    const ch = a.closest('.panel')?.querySelector('h1')?.textContent || '';
    qEl.textContent = `${ch} · Q${n}  ${t || ''}`;
    msgs = load(a.id);
    render(); syncHint(); syncLabel(); status('');
    const was = P.hidden, appear = was && sheet.matches;
    if (was) guide(false);
    closing?.cancel(); closing = null;
    P.hidden = false;
    document.documentElement.classList.add('askp-on');
    // 모바일: 아래에서 올라오는 시트
    if (sheet.matches) lockBody(true);
    if (appear) BG.animate([{ opacity: 0 }, { opacity: 1 }], { duration: calm() ? 150 : 380, easing: 'ease' });
    if (appear) calm() ? P.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 150, easing: 'ease' }) : P.animate([{ transform: 'translateY(100%)' }, { transform: 'none' }], { duration: 380, easing: DRAWER });
    if (was && side.matches) P.animate(calm() ? [{ opacity: 0 }, { opacity: 1 }] : [{ transform: OUT }, { transform: 'none' }], { duration: calm() ? 150 : 340, easing: calm() ? 'ease' : DRAWER });
    place(); requestAnimationFrame(place);
    const locked = syncLock();
    // 스크롤로 문항이 바뀔 때는 제목·대화만 살짝 페이드(움직임 줄이기 설정이면 생략)
    if (swap && !calm())
      [qEl, log].forEach(el => el.animate([{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 220, easing: 'cubic-bezier(.2,.7,.2,1)' }));
    // PC 에서만 바로 입력칸으로. 모바일·태블릿은 열자마자 키보드가 올라오지 않게(입력칸을 누르면 그때)
    if (focus && !narrow.matches) (locked ? pwF.p : ta).focus({ preventScroll: true });
  }
  const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  // 모바일 시트가 열려 있는 동안: 뒤 페이지를 제자리에 고정(iOS 는 overflow:hidden 만으로는 뒤가 스크롤됨)하고,
  // 화면 전체를 흰 판(BG)으로 덮어 키보드가 화면을 밀어도 뒤 내용이 보이지 않게. 닫으면 원래 스크롤 위치로.
  let lockY = null;
  function lockBody(on) {
    document.documentElement.classList.toggle('askp-lock', on);
    const b = document.body.style;
    if (on && lockY == null) {
      lockY = scrollY;
      Object.assign(b, { position: 'fixed', top: -lockY + 'px', left: '0', right: '0', width: '100%' });
    } else if (!on && lockY != null) {
      Object.assign(b, { position: '', top: '', left: '', right: '', width: '' });
      const h = document.documentElement, sb = h.style.scrollBehavior;
      h.style.scrollBehavior = 'auto'; scrollTo(0, lockY); h.style.scrollBehavior = sb;
      lockY = null;
    }
  }
  const DRAWER = 'cubic-bezier(.32,.72,0,1)';   // iOS 시트 곡선
  const OUT = 'translateX(calc(100% + 16px))';   // 태블릿: 화면 오른쪽 밖
  let closing = null;
  function close() {
    if (P.hidden || closing) return;
    userClosed = true;
    const done = () => {
      P.hidden = true; P.style.transform = ''; BG.style.opacity = '';
      lockBody(false);
      document.documentElement.classList.remove('askp-on');
      document.querySelectorAll('.askb[aria-expanded="true"]').forEach(b => b.setAttribute('aria-expanded', 'false'));
      document.querySelectorAll('article.q.ask-sel').forEach(x => x.classList.remove('ask-sel'));
    };
    if (P.contains(document.activeElement)) document.activeElement.blur();   // 키보드 내리기
    if (sheet.matches && !P.hidden) {
      // 모바일: 아래로 내려가며 닫힘(손가락으로 끌어 둔 자리에서 이어서, 여는 것보다 빠르게). 움직임 줄이기 설정이면 흐려지기만
      const from = P.style.transform || 'none';
      P.style.transform = '';
      const an = calm()
        ? P.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 150, easing: 'ease', fill: 'forwards' })
        : P.animate([{ transform: from }, { transform: 'translateY(100%)' }], { duration: 240, easing: DRAWER, fill: 'forwards' });
      BG.animate([{ opacity: getComputedStyle(BG).opacity }, { opacity: 0 }], { duration: 240, easing: 'ease', fill: 'forwards' }).onfinish = function () { this.cancel(); };
      an.onfinish = () => { done(); an.cancel(); };
    } else if (side.matches) {
      const from = P.style.transform || 'none';
      P.style.transform = '';
      document.documentElement.classList.remove('askp-on');   // 아래 막대는 창과 함께 제자리로
      closing = P.animate(calm() ? [{ opacity: 1 }, { opacity: 0 }] : [{ transform: from }, { transform: OUT }], { duration: calm() ? 150 : 240, easing: calm() ? 'ease' : DRAWER, fill: 'forwards' });
      closing.onfinish = () => { const an = closing; closing = null; done(); an.cancel(); };
    } else done();
  }
  // 모바일: 입력 영역에서 손가락을 움직여도 iOS 가 화면(키보드 위 보이는 영역)을 밀지 않게. 입력칸이 스크롤될 만큼 길면 그 스크롤은 그대로.
  P.querySelectorAll('.askp-f, .askp-pw').forEach(el => el.addEventListener('touchmove', e => {
    if (!sheet.matches) return;
    const t = e.target.closest('textarea');
    if (t && t.scrollHeight > t.clientHeight + 1) return;
    e.preventDefault();
  }, { passive: false }));
  // 모바일: 창 위쪽(손잡이·제목·설정 줄)을 아래로 끌면 따라 내려가다가, 충분히(창 높이 25%) 끌었거나 빠르게 튕기면 닫힘,
  // 아니면 제자리로. 위로 끌면 저항. 대화 영역에는 손대지 않는다(터치 처리기를 달면 스크롤이 버벅임).
  {
    let sy = null, sx = 0, dy = 0, t0 = 0, dir = null;
    const head = [P.querySelector('.askp-grab'), P.querySelector('.askp-top'), P.querySelector('.askp-sub')];
    const onStart = e => {
      sy = null;
      if (!sheet.matches || e.touches.length > 1) return;   // 두 손가락째는 무시
      const p = e.touches[0];
      sy = p.clientY; sx = p.clientX; dy = 0; dir = null; t0 = performance.now();
    };
    const onMove = e => {
      if (sy == null) return;
      const p = e.touches[0], my = p.clientY - sy, mx = p.clientX - sx;
      if (!dir) {
        if (Math.abs(my) < 6 && Math.abs(mx) < 6) return;
        dir = Math.abs(my) > Math.abs(mx) ? 'y' : 'x';
        if (dir === 'y' && P.contains(document.activeElement)) document.activeElement.blur();
      }
      if (dir !== 'y') { sy = null; return; }
      e.preventDefault();
      dy = my > 0 ? my : -Math.sqrt(-my) * 2;   // 위로는 저항
      P.style.transform = `translateY(${dy}px)`;
      BG.style.opacity = String(Math.max(0, 1 - Math.max(0, dy) / P.offsetHeight));
    };
    const onEnd = () => {
      if (sy == null) return;
      sy = null;
      if (dir !== 'y') return;
      const v = dy / Math.max(1, performance.now() - t0);
      if (dy > P.offsetHeight * (keep() ? 0.45 : 0.25) || (!keep() && v > 0.35 && dy > 60)) { close(); return; }
      const from = P.style.transform; P.style.transform = ''; BG.style.opacity = '';
      if (!calm()) P.animate([{ transform: from }, { transform: 'none' }], { duration: 300, easing: DRAWER });
    };
    head.forEach(el => {
      if (!el) return;
      el.addEventListener('touchstart', onStart, { passive: true });
      el.addEventListener('touchmove', onMove, { passive: false });
      el.addEventListener('touchend', onEnd);
      el.addEventListener('touchcancel', onEnd);
    });
  }
  // 질문 창에서 시작한 쓸어넘김은 질문 창에만 듣는다: 페이지의 목차 서랍(오른쪽 쓸기)으로 넘기지 않는다
  P.addEventListener('touchstart', e => e.stopPropagation(), { passive: true });
  // 태블릿: 창 위에서 오른쪽으로 쓸면 따라 밀리다가, 창 폭 30% 넘게 끌었거나 빠르게 튕기면 닫힘. 세로 쓸기는 대화 스크롤 그대로
  // (touch-action:pan-y 라 세로면 브라우저가 pointercancel 을 보낸다). 글자를 길게 눌러 고르는 중이거나 입력칸이면 손대지 않는다.
  {
    let s = null;
    P.addEventListener('pointerdown', e => {
      s = side.matches && e.isPrimary && e.pointerType !== 'mouse' && !e.target.closest('textarea, input') ? { id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now(), on: false, dx: 0 } : null;
    });
    P.addEventListener('pointermove', e => {
      if (!s || e.pointerId !== s.id) return;
      const dx = e.clientX - s.x, dy = e.clientY - s.y;
      if (!s.on) {
        if (performance.now() - s.t > 450 || !getSelection().isCollapsed) { s = null; return; }
        if (Math.abs(dx) < 10 && Math.abs(dy) < 10) return;
        if (dx < 0 || Math.abs(dx) < Math.abs(dy) * 1.3) { s = null; return; }
        s.on = true; s.t = performance.now(); P.setPointerCapture(e.pointerId);
        if (P.contains(document.activeElement)) document.activeElement.blur();
      }
      s.dx = Math.max(0, dx);
      P.style.transform = `translateX(${s.dx}px)`;
    });
    const end = e => {
      if (!s || e.pointerId !== s.id) return;
      const { on, dx, t } = s; s = null;
      if (!on) return;
      if (e.type === 'pointerup' && (dx > P.offsetWidth * 0.3 || (dx > 30 && dx / Math.max(1, performance.now() - t) > 0.4))) { close(); return; }
      P.style.transform = '';
      if (!calm()) P.animate([{ transform: `translateX(${dx}px)` }, { transform: 'none' }], { duration: 300, easing: DRAWER });
    };
    P.addEventListener('touchmove', e => { if (s?.on && e.cancelable) e.preventDefault(); }, { passive: false });   // 쓸기가 관성 스크롤로 남아 다음 첫 터치를 삼키지 않게
    P.addEventListener('pointerup', end); P.addEventListener('pointercancel', end);
  }
  P.querySelector('.askp-x').onclick = close;
  // 모바일: 창 위 바탕을 누르면 닫힘. 답을 받는 중이거나 쓰던 글이 있으면 살짝 움직이기만 한다
  BG.addEventListener('click', e => {
    e.stopPropagation();
    if (!sheet.matches) return;
    if (!keep()) { close(); return; }
    if (!calm()) P.animate([{ transform: 'none' }, { transform: 'translateY(10px)' }, { transform: 'none' }], { duration: 240, easing: 'ease' });
  });
  BG.addEventListener('touchstart', e => e.stopPropagation(), { passive: true });
  BG.addEventListener('touchmove', e => e.preventDefault(), { passive: false });
  { const ib = P.querySelector('.askp-i'), box = ib.parentNode;   // 터치 기기는 호버가 없어 눌러서 열고 닫음
    const set = on => { box.classList.toggle('on', on); ib.setAttribute('aria-expanded', on); };
    ib.onclick = e => { e.stopPropagation(); set(!box.classList.contains('on')); };
    document.addEventListener('click', e => { if (!box.contains(e.target)) set(false); });
    ib.addEventListener('keydown', e => { if (e.key === 'Escape') set(false); }); }
  P.querySelector('.askp-set').onclick = settings;
  P.querySelector('.askp-clr').onclick = () => { if (busy || !art) return; msgs = []; save(art.id, msgs); render(); syncHint(); art.querySelector('.askb')?.classList.remove('has'); };   // 지우면 예시 질문이 다시 입력창에
  let enterOnce = false, shift = false;
  // 답을 받는 중의 Enter 는 멈춤이 아니라 아무 일도 하지 않는다(쓰던 글 유지). 멈춤은 단추로만
  const enter = () => { if (!busy && ta.value.trim()) askF.requestSubmit(); };
  ta.addEventListener('keydown', e => { shift = e.shiftKey; }, true);
  // 화면 키보드(한글 조합 중·안드로이드)는 keydown 에 Enter 가 안 오기도 한다: 줄바꿈 입력을 보내기로 바꾼다
  ta.addEventListener('beforeinput', e => {
    if (!touch() || shift || (e.inputType !== 'insertLineBreak' && e.inputType !== 'insertParagraph')) return;
    e.preventDefault(); enter();
  });
  ta.addEventListener('input', syncHint);
  ta.addEventListener('blur', () => { enterOnce = false; });
  ta.addEventListener('keydown', e => {
    if (!ta.value && (e.key === 'Tab' && !e.shiftKey || e.key === 'ArrowRight') && example()) {
      e.preventDefault(); e.stopPropagation(); ta.value = example(); syncHint(); return;
    }
    // Enter 한 번으로 보내기, Shift+Enter 는 줄바꿈 (사용자 2026-12-09)
    if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && e.keyCode !== 229) {
      e.preventDefault(); enter(); return;
    }
    if (!['Shift', 'Control', 'Alt', 'Meta'].includes(e.key)) enterOnce = false;
    if (e.key === 'Escape') { e.preventDefault(); close(); }
  });
  const dots = '<p class="ask-wait"><span class="askdots"><i></i><i></i><i></i></span></p>';
  function explain(err) {
    if (err.name === 'AbortError') return '';
    if (err.code === 'ip') return L('Limit reached: your personal limit (', '한도 도달: 개인 한도(') + IP_TXT() + ').' + PERIOD();
    if (err.code === 'net') return L("Limit reached: this network's limit (people on the same Wi-Fi share it). Try another connection such as mobile data.", '한도 도달: 같은 네트워크 한도(같은 와이파이를 쓰는 사람들이 함께 셉니다). 휴대폰 데이터 등 다른 연결로는 질문할 수 있습니다.') + PERIOD();
    if (err.code === 'all') return L("Limit reached: everyone's total (", '한도 도달: 전체 한도(') + ALL_TXT() + ').' + PERIOD();
    if (err.code === 'minute') return L('Limit reached: per-minute limit. Each person can send up to 8 questions a minute. Wait a moment, then press Send again. Your remaining count is not affected.', '한도 도달: 분당 한도. 한 사람당 1분에 8번까지 보낼 수 있습니다. 잠시 뒤 다시 보내기를 누르세요. 남은 횟수는 줄지 않습니다.');
    if (err.code === 'sig') return err.message;
    if (KO && err.code === 'pass') return '암호가 맞지 않습니다. 확인하고 Enter 를 다시 누르세요.';
    if (KO && err.code === 'pass_expired') return '이 암호는 기간이 끝났습니다. 사이트 운영자에게 새 암호를 물어보세요.';
    if (KO && err.code === 'offline') return '지금은 질문 서버가 꺼져 있습니다. 나중에 다시 시도해 주세요.';
    if (KO && err.code === 'sig') return '이 대화를 확인할 수 없습니다. 지우기를 누르고 다시 질문하세요.';
    if (err.code === 'pass' || err.code === 'pass_expired') return err.message;
    if (err.code === 'offline') return err.message;
    if (err.code === 'nokey') return L('The shared key is not set up yet. You can ask with your own BAZE key in Settings.', '공용 키가 아직 설정되지 않았습니다. 설정에서 개인 BAZE 키로 질문할 수 있습니다.');
    if (err.status === 401 || /invalid api key|authentication/i.test(err.message)) return own() ? L('Your BAZE key was rejected. Check it in Settings.', '내 BAZE 키가 거절되었습니다. 설정에서 확인하세요.') : L('The shared key was rejected by the gateway. Please tell the site owner.', '게이트웨이가 공용 키를 거절했습니다. 사이트 운영자에게 알려 주세요.');
    if (err instanceof TypeError) return L('Could not reach the server. Check your connection and try again.', '서버에 연결하지 못했습니다. 인터넷 연결을 확인하고 다시 시도하세요.');
    return L('Could not get an answer: ', '답변을 받지 못했습니다: ') + err.message;
  }
  askF.onsubmit = async e => {
    e.preventDefault();
    if (busy) { ctrl?.abort(); return; }
    if (touch()) ta.blur();   // 보내면 화면 키보드를 닫는다(사용자 2026-12-14). 먼저 닫아야 조합 중이던 마지막 글자까지 들어온다
    const q = ta.value.trim();
    if (!q || !art || syncQuota()) return;
    const a = art;
    busy = true; ta.value = '';
    go.textContent = L('Stop', '멈춤'); go.classList.add('stop'); go.disabled = false;
    msgs.push({ role: 'user', content: q });
    syncHint();
    bubble('user', esc(q).replace(/\n/g, '<br>'));
    const out = bubble('assistant', dots);
    ctrl = new AbortController();
    const t0 = Date.now();
    let opened = false, last = Date.now(), text = '', stalled = false, timedOut = false;
    const tick = setInterval(() => {
      const s = Math.round((Date.now() - t0) / 1000), idle = Math.round((Date.now() - last) / 1000);
      if (!opened) status(s < 3 ? L('Sending your question…', '질문 보내는 중…') : L(`Waiting for the server… ${s}s`, `서버 기다리는 중… ${s}초`), s > 30 ? 'warn' : '');
      else if (!text) status(L(`Thinking… ${s}s`, `생각하는 중… ${s}초`), s > 45 ? 'warn' : '');
      else if (idle >= 15) { stalled = true; status(L(`No new text for ${idle}s. Still waiting — press Stop to end here.`, `${idle}초째 새 글이 없습니다. 계속 기다리는 중 — 여기서 끝내려면 멈춤을 누르세요.`), 'warn'); }
      else status(stalled ? L('Writing again…', '다시 쓰는 중…') : L('Writing…', '쓰는 중…'));
      if ((!text && Date.now() - last > 120000) || (text && idle > 90)) { timedOut = true; ctrl.abort(); clearInterval(tick); }
    }, 500);
    status(L('Sending your question…', '질문 보내는 중…'));
    let note = '';
    try {
      const r = await ask(a, msgs.map(m => m.role === 'assistant' && !own() ? { role: m.role, content: m.content, sig: m.sig || '' } : { role: m.role, content: m.content }), {
        signal: ctrl.signal,
        onText: t => { text = t; last = Date.now(); paint(out, t); log.scrollTop = log.scrollHeight; },
        onEvent: (k, v) => { if (k === 'open') { opened = true; last = Date.now(); } else if (k === 'chunk') last = Date.now(); else if (k === 'quota') { quota = v; syncLabel(); } },
      });
      if (r.stop === 'max_tokens') note = L('The answer hit the length limit and was cut off. Ask a follow-up to continue.', '답변이 길이 한도에 걸려 잘렸습니다. 이어서 질문하면 계속됩니다.');
      else if (r.stop === 'refusal') note = L('The model declined to answer this.', '모델이 이 질문에 답하지 않았습니다.');
      if (!r.text) throw Object.assign(new Error(L('The server returned an empty answer.', '서버가 빈 답변을 보냈습니다.')), { code: 'empty' });
      msgs.push({ role: 'assistant', content: r.text, ...(r.sig ? { sig: r.sig } : {}) });
      save(a.id, msgs);
      a.querySelector('.askb')?.classList.add('has');
      if (art === a) syncHint();
      status(note, note ? 'warn' : '');
    } catch (err) {
      const aborted = err.name === 'AbortError';
      const partial = text || err.partial || '';
      if (partial) {
        out.insertAdjacentHTML('beforeend', `<p class="ask-cut">${aborted ? (timedOut ? L('Stopped: no response for too long.', '멈춤: 너무 오래 응답이 없었습니다.') : L('Stopped.', '멈췄습니다.')) : L('The answer was interrupted: ', '답변이 중간에 끊겼습니다: ') + esc(err.message)}</p>`);
        msgs.pop();
        if (!ta.value) ta.value = q;
      } else {
        msgs.pop();
        out.className = 'am err';
        out.textContent = aborted ? (timedOut ? L('No response for 2 minutes, so the request was stopped. Try again.', '2분 동안 응답이 없어 멈췄습니다. 다시 시도하세요.') : L('Stopped before an answer arrived.', '답변이 오기 전에 멈췄습니다.')) : explain(err);
        if (!ta.value) ta.value = q;
      }
      if (!own() && (err.code === 'pass_expired' || err.code === 'offline' || err.code === 'gateway')) { shared = null; syncLabel(); status(''); }   // 상태를 다시 받아 이유 안내로
      else if (err.code === 'pass') { localStorage.removeItem(K_PASS); msgs.length && msgs[msgs.length - 1].role === 'user' && msgs.pop(); ta.value = q; syncLock(err.message); status(''); }
      else if (err.code === 'ip' || err.code === 'all' || err.code === 'net') status(''); else status(aborted ? L('Stopped. Your question is back in the box — press Send to try again.', '멈췄습니다. 질문은 입력창에 돌려 두었습니다 — 다시 보내려면 보내기를 누르세요.') : L('Something went wrong. Your question is back in the box — press Send to try again.', '문제가 생겼습니다. 질문은 입력창에 돌려 두었습니다 — 다시 보내려면 보내기를 누르세요.'), 'err');
      syncHint();
    }
    clearInterval(tick);
    busy = false; ctrl = null;
    go.textContent = L('Send', '보내기'); go.classList.remove('stop');
    syncQuota();
  };

  function current() {
    const qs = [...document.querySelectorAll('article.q')].filter(q => q.offsetParent);
    const y = innerHeight * 0.35;
    let best = qs[0];
    for (const q of qs) { if (q.getBoundingClientRect().top <= y) best = q; else break; }
    return best;
  }

  function init() {
    document.body.append(BG, P);
    document.querySelectorAll('article.q').forEach(a => {
      const b = $('button', 'askb', '<span aria-hidden="true">?</span><i>' + L('Ask', '질문') + '</i>');
      b.type = 'button';
      b.title = L('Ask about this question', '이 문항에 대해 질문하기');
      b.setAttribute('aria-expanded', 'false');
      if (load(a.id).length) b.classList.add('has');
      b.onclick = () => { if (art === a && !P.hidden) close(); else { userClosed = false; open(a); } };
      a.querySelector('.qh')?.append(b);
    });
    const fab = $('button', 'askfab', '<span aria-hidden="true">?</span>' + L('Ask', '질문'));
    fab.type = 'button';
    fab.title = L('Ask about the question on screen', '화면 속 문항에 대해 질문하기');
    fab.onclick = () => P.hidden ? open(current()) : close();
    document.body.append(fab);
    // 모바일: 자리는 그대로 두고, 글을 쓰거나 고르는 동안에는 아주 옅게
    const dim = () => {
      const a = document.activeElement, s = getSelection();
      fab.classList.toggle('dim', sheet.matches && (!!a?.matches?.('textarea, input:not([type=checkbox]):not([type=radio]), [contenteditable="true"]') || (!!s && !s.isCollapsed)));
    };
    ['focusin', 'selectionchange'].forEach(n => document.addEventListener(n, dim));
    document.addEventListener('focusout', () => setTimeout(dim, 0));
    if (!narrow.matches) open(current(), false);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
