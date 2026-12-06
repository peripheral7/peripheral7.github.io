(() => {
  const GW = 'https://factchat-cloud.mindlogic.ai/v1/gateway';
  const PROXY = 'https://econ-ask.maverickway.workers.dev';
  const K_KEY = 'econ2.baze.key', K_MODEL = 'econ2.baze.model', K_T = 'econ2.exam3.ask.';
  const V = '20261206d';
  const EX = window.ASK_EX || {};

  let notes = null;
  const getNotes = async () => notes ?? (notes = await fetch('ask-notes.md?v=' + V).then(r => r.ok ? r.text() : ''));
  let shared = null;
  const getShared = async () => shared ?? (shared = await fetch(PROXY + '/status').then(r => r.json()).catch(() => ({ ready: false })));

  const $ = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };
  const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const key = () => localStorage.getItem(K_KEY) || '';
  const model = () => localStorage.getItem(K_MODEL) || '';
  const own = () => !!(key() && model());
  const load = id => { try { return (JSON.parse(localStorage.getItem(K_T + id)) || []).map(m => m.q ? { role: m.role, content: m.q } : m); } catch { return []; } };
  const save = (id, m) => m.length ? localStorage.setItem(K_T + id, JSON.stringify(m)) : localStorage.removeItem(K_T + id);

  function md(s) {
    const inl = t => esc(t).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/`([^`]+)`/g, '<code>$1</code>');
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
    let t = await res.text();
    try { const j = JSON.parse(t); t = j.error?.message || j.error || j.detail?.message || j.message || t; } catch {}
    return `${res.status} ${typeof t === 'string' ? t : JSON.stringify(t)}`.slice(0, 300);
  };

  async function ask(a, msgs, onText) {
    let res;
    if (own()) {
      res = await fetch(GW + '/claude/v1/messages', {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'x-api-key': key(), 'anthropic-version': '2023-06-01' },
        body: JSON.stringify({ model: model(), max_tokens: 4000, stream: true, system: [{ type: 'text', text: await getNotes(), cache_control: { type: 'ephemeral' } }],
          messages: msgs.map((m, i) => i ? m : { role: 'user', content: `Question from the answer key:\n"""\n${context(a)}\n"""\n\nMy question: ${m.content}` }) }),
      });
    } else {
      res = await fetch(PROXY + '/ask', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ qid: a.id, messages: msgs }) });
    }
    if (!res.ok) throw new Error(await errText(res));
    let text = '';
    if ((res.headers.get('content-type') || '').includes('json')) {
      const j = await res.json();
      text = (j.content || []).filter(b => b.type === 'text').map(b => b.text).join('');
      onText(text);
      return text;
    }
    for await (const ev of sse(res)) {
      if (ev.type === 'content_block_delta' && ev.delta?.type === 'text_delta') { text += ev.delta.text; onText(text); }
      else if (ev.type === 'error') throw new Error(ev.error?.message || 'stream error');
      else if (ev.type === 'message_delta' && ev.delta?.stop_reason === 'refusal') text += '\n\n(The model declined to answer.)';
    }
    onText(text);
    return text;
  }

  async function fetchModels(k) {
    const res = await fetch(GW + '/models/', { headers: { 'x-api-key': k } });
    if (!res.ok) throw new Error(await errText(res));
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
        <p class="asks-h">Ask settings</p>
        <p class="asks-note">Questions use the site's shared key. To use your own BAZE key instead, enter it here; it stays in this browser only.</p>
        <label>Your BAZE API key (optional)<input type="password" name="k" autocomplete="off" spellcheck="false" placeholder="baze_…"></label>
        <div class="asks-row"><button type="button" class="asks-load">Load models</button><span class="asks-st"></span></div>
        <label>Model<select name="m"></select></label>
        <div class="asks-row end"><button type="button" class="asks-forget">Use shared key</button><button value="cancel" formnovalidate>Cancel</button><button value="ok" class="pri">Save</button></div>
      </form>`);
      document.body.append(dlg);
      const f = dlg.querySelector('form'), st = dlg.querySelector('.asks-st'), sel = f.m;
      dlg._fill = (ids, cur) => { sel.innerHTML = ids.map(i => `<option${i === cur ? ' selected' : ''}>${esc(i)}</option>`).join(''); };
      dlg.querySelector('.asks-load').onclick = async () => {
        st.textContent = 'Loading…'; st.className = 'asks-st';
        try {
          const ids = await fetchModels(f.k.value.trim());
          dlg._fill(ids, ids.includes(sel.value) ? sel.value : pickDefault(ids));
          st.textContent = ids.length + ' models';
        } catch (e) { st.textContent = e.message; st.className = 'asks-st err'; }
      };
      dlg.querySelector('.asks-forget').onclick = () => { localStorage.removeItem(K_KEY); localStorage.removeItem(K_MODEL); f.k.value = ''; dlg._fill([], ''); dlg.close('cancel'); syncLabel(); };
      dlg.addEventListener('close', () => {
        if (dlg.returnValue !== 'ok') return;
        const k = f.k.value.trim();
        if (k && sel.value) { localStorage.setItem(K_KEY, k); localStorage.setItem(K_MODEL, sel.value); }
        else { localStorage.removeItem(K_KEY); localStorage.removeItem(K_MODEL); }
        syncLabel();
      });
    }
    const f = dlg.querySelector('form');
    f.k.value = key();
    dlg._fill(model() ? [model()] : [], model());
    dlg.querySelector('.asks-st').textContent = '';
    dlg.showModal();
  }

  const P = $('aside', 'askp');
  P.hidden = true;
  P.setAttribute('aria-label', 'Ask about a question');
  P.innerHTML = `<div class="askp-top"><p class="askp-q"></p><button type="button" class="askp-x" aria-label="Close">×</button></div>
    <div class="askp-sub"><span class="askp-m"></span><button type="button" class="askp-set">Settings</button><button type="button" class="askp-clr">Clear</button></div>
    <div class="askp-log" aria-live="polite"></div>
    <form class="askp-f"><textarea rows="3" maxlength="1500"></textarea><div class="askp-row"><span class="askp-hint"></span><button type="button" class="askp-ex">Use example</button><button class="askp-go">Send</button></div></form>`;
  const qEl = P.querySelector('.askp-q'), log = P.querySelector('.askp-log'), ta = P.querySelector('textarea'), go = P.querySelector('.askp-go'), mEl = P.querySelector('.askp-m'), hint = P.querySelector('.askp-hint'), exB = P.querySelector('.askp-ex');
  let art = null, msgs = [], busy = false;

  async function syncLabel() {
    if (own()) { mEl.textContent = 'Your key · ' + model(); return; }
    const s = await getShared();
    mEl.textContent = s.ready ? 'Shared · ' + (s.model || '') : 'Shared key not set up';
  }
  const bubble = (role, html) => { const b = $('div', 'am ' + (role === 'user' ? 'u' : 'a'), html); log.append(b); log.scrollTop = log.scrollHeight; return b; };
  const render = () => { log.innerHTML = ''; msgs.forEach(m => bubble(m.role, m.role === 'user' ? esc(m.content).replace(/\n/g, '<br>') : md(m.content))); };
  const example = () => (art && EX[art.id]) || '';
  const syncHint = () => { const ex = example(); ta.placeholder = ex; hint.textContent = ex && !ta.value ? 'Tab or → to use the example' : 'Ctrl+Enter to send'; exB.hidden = !ex || !!ta.value; };
exB.onclick = () => { ta.value = example(); syncHint(); ta.focus(); };

  function open(a) {
    if (busy && a !== art) return;
    document.querySelectorAll('.askb[aria-expanded="true"]').forEach(b => b.setAttribute('aria-expanded', 'false'));
    art = a;
    a.querySelector('.askb')?.setAttribute('aria-expanded', 'true');
    const n = a.querySelector('.qn')?.textContent.trim(), t = a.querySelector('.qt')?.textContent.trim();
    const ch = a.closest('.panel')?.querySelector('h1')?.textContent || '';
    qEl.textContent = `${ch} · Q${n}  ${t || ''}`;
    msgs = load(a.id);
    render(); syncHint(); syncLabel();
    P.hidden = false;
    document.documentElement.classList.add('askp-on');
    ta.focus({ preventScroll: true });
  }
  function close() {
    P.hidden = true;
    document.documentElement.classList.remove('askp-on');
    document.querySelectorAll('.askb[aria-expanded="true"]').forEach(b => b.setAttribute('aria-expanded', 'false'));
  }
  P.querySelector('.askp-x').onclick = close;
  P.querySelector('.askp-set').onclick = settings;
  P.querySelector('.askp-clr').onclick = () => { if (busy || !art) return; msgs = []; save(art.id, msgs); render(); art.querySelector('.askb')?.classList.remove('has'); };
  ta.addEventListener('input', syncHint);
  ta.addEventListener('keydown', e => {
    if (!ta.value && (e.key === 'Tab' && !e.shiftKey || e.key === 'ArrowRight') && example()) {
      e.preventDefault(); e.stopPropagation(); ta.value = example(); syncHint(); return;
    }
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); P.querySelector('form').requestSubmit(); }
    if (e.key === 'Escape') { e.preventDefault(); close(); }
  });
  P.querySelector('form').onsubmit = async e => {
    e.preventDefault();
    const q = ta.value.trim();
    if (!q || busy || !art) return;
    const a = art;
    busy = true; go.disabled = true; ta.value = ''; syncHint();
    msgs.push({ role: 'user', content: q });
    bubble('user', esc(q).replace(/\n/g, '<br>'));
    const out = bubble('assistant', '<p class="ask-wait">Thinking…</p>');
    try {
      const text = await ask(a, msgs.map(m => ({ role: m.role, content: m.content })), t => { out.innerHTML = md(t) || '<p class="ask-wait">Thinking…</p>'; log.scrollTop = log.scrollHeight; });
      msgs.push({ role: 'assistant', content: text || '(empty answer)' });
      save(a.id, msgs);
      a.querySelector('.askb')?.classList.add('has');
    } catch (err) {
      msgs.pop();
      out.className = 'am err';
      out.textContent = 'Could not get an answer: ' + err.message;
      if (!ta.value) ta.value = q;
      syncHint();
    }
    busy = false; go.disabled = false;
  };

  function current() {
    const qs = [...document.querySelectorAll('article.q')].filter(q => q.offsetParent);
    const y = innerHeight * 0.35;
    let best = qs[0];
    for (const q of qs) { if (q.getBoundingClientRect().top <= y) best = q; else break; }
    return best;
  }

  function init() {
    document.body.append(P);
    document.querySelectorAll('article.q').forEach(a => {
      const b = $('button', 'askb', '<span aria-hidden="true">?</span><i>Ask</i>');
      b.type = 'button';
      b.title = 'Ask about this question';
      b.setAttribute('aria-expanded', 'false');
      if (load(a.id).length) b.classList.add('has');
      b.onclick = () => (art === a && !P.hidden) ? close() : open(a);
      a.querySelector('.qh')?.append(b);
    });
    const fab = $('button', 'askfab', '<span aria-hidden="true">?</span>Ask');
    fab.type = 'button';
    fab.title = 'Ask about the question on screen';
    fab.onclick = () => P.hidden ? open(current()) : close();
    document.body.append(fab);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
