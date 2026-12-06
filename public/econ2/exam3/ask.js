(() => {
  const BASE = 'https://factchat-cloud.mindlogic.ai/v1/gateway';
  const K_KEY = 'econ2.baze.key', K_MODEL = 'econ2.baze.model', K_T = 'econ2.exam3.ask.';
  const V = '20261206a';
  const SYS = `You are a tutor for an introductory macroeconomics course (Mankiw, Principles of Macroeconomics: Ch31 open-economy basics, Ch32 open-economy theory, Ch35 the inflation–unemployment trade-off).
The student is reading the course's answer key and asks about one question. You receive that question, its options, the marked correct answer and the course's solution.

Rules:
- Treat the marked answer and solution as the course's answer. Explain why it is right and why the other options are wrong, using the reference notes' conventions (curve names, axes, which curve shifts and which is a movement along a curve).
- If after careful checking you believe the answer key is wrong, say so plainly at the start and explain; do not quietly give a different answer.
- Reason step by step in causal chains, e.g. "S shifts left → r rises → NCO falls → ε rises → NX falls". Name the market and curve at each step.
- Distinguish short run from long run, and a shift of a curve from a movement along it.
- Stay within the course; if a question goes beyond it, say what the course model says and note the limit briefly.
- Answer in the language the student writes in (Korean if they write Korean), keeping standard terms (NX, NCO, SRPC, LRPC, AD, SRAS) in English.
- Be concise: short paragraphs or a short list. Plain text with light Markdown (**bold**, lists). No LaTeX, no tables.`;

  let notes = null;
  const getNotes = async () => notes ?? (notes = await fetch('ask-notes.md?v=' + V).then(r => r.ok ? r.text() : ''));

  const $ = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };
  const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const key = () => localStorage.getItem(K_KEY) || '';
  const model = () => localStorage.getItem(K_MODEL) || '';
  const load = id => { try { return JSON.parse(localStorage.getItem(K_T + id)) || []; } catch { return []; } };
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
    c.querySelectorAll('.ask, .askb, .qm, script, style').forEach(e => e.remove());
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
    return `Chapter: ${tab}\n` + c.textContent.replace(/[ \t]+/g, ' ').replace(/\n\s+/g, '\n').trim();
  }

  async function* sse(res) {
    const rd = res.body.getReader(), dec = new TextDecoder();
    let buf = '';
    for (;;) {
      const { value, done } = await rd.read();
      if (done) break;
      buf += dec.decode(value, { stream: true });
      let i;
      while ((i = buf.indexOf('\n\n')) >= 0) {
        const chunk = buf.slice(0, i); buf = buf.slice(i + 2);
        const data = chunk.split('\n').filter(l => l.startsWith('data:')).map(l => l.slice(5).trim()).join('');
        if (data && data !== '[DONE]') { try { yield JSON.parse(data); } catch {} }
      }
    }
  }

  async function ask(msgs, onText) {
    const body = {
      model: model(), max_tokens: 4000, stream: true,
      system: [{ type: 'text', text: SYS + '\n\n<reference_notes>\n' + await getNotes() + '\n</reference_notes>', cache_control: { type: 'ephemeral' } }],
      messages: msgs,
    };
    const res = await fetch(BASE + '/claude/v1/messages', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-api-key': key(), 'anthropic-version': '2023-06-01' },
      body: JSON.stringify(body),
    });
    if (!res.ok) {
      let t = await res.text();
      try { const j = JSON.parse(t); t = j.error?.message || j.detail?.message || j.message || t; } catch {}
      throw new Error(`${res.status} ${t}`.slice(0, 300));
    }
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

  async function fetchModels() {
    const res = await fetch(BASE + '/models/', { headers: { 'x-api-key': key() } });
    if (!res.ok) {
      let t = await res.text();
      try { const j = JSON.parse(t); t = j.detail?.message || j.error?.message || t; } catch {}
      throw new Error(`${res.status} ${t}`.slice(0, 200));
    }
    const j = await res.json();
    const arr = Array.isArray(j) ? j : (j.data || j.models || []);
    return arr.map(m => typeof m === 'string' ? m : (m.id || m.name)).filter(Boolean);
  }
  const pickDefault = ids => {
    const v = id => (id.match(/\d+/g) || []).map(Number);
    const by = re => ids.filter(i => re.test(i)).sort((a, b) => { const x = v(a), y = v(b); for (let k = 0; k < Math.max(x.length, y.length); k++) if ((y[k] || 0) !== (x[k] || 0)) return (y[k] || 0) - (x[k] || 0); return 0; })[0];
    return by(/claude.*sonnet/i) || by(/claude/i) || ids[0] || '';
  };

  let dlg;
  function settings(after) {
    if (!dlg) {
      dlg = $('dialog', 'askset', `<form method="dialog">
        <p class="asks-h">Ask settings</p>
        <label>BAZE API key<input type="password" name="k" autocomplete="off" spellcheck="false" placeholder="baze_…"></label>
        <p class="asks-note">Saved only in this browser (localStorage) and sent only to the BAZE gateway.</p>
        <div class="asks-row"><button type="button" class="asks-load">Load models</button><span class="asks-st"></span></div>
        <label>Model<select name="m"></select></label>
        <div class="asks-row end"><button type="button" class="asks-forget">Forget key</button><button value="cancel" formnovalidate>Cancel</button><button value="ok" class="pri">Save</button></div>
      </form>`);
      document.body.append(dlg);
      const f = dlg.querySelector('form'), st = dlg.querySelector('.asks-st'), sel = f.m;
      const fill = (ids, cur) => { sel.innerHTML = ids.map(i => `<option${i === cur ? ' selected' : ''}>${esc(i)}</option>`).join(''); };
      dlg.querySelector('.asks-load').onclick = async () => {
        const prev = localStorage.getItem(K_KEY);
        localStorage.setItem(K_KEY, f.k.value.trim());
        st.textContent = 'Loading…'; st.className = 'asks-st';
        try {
          const ids = await fetchModels();
          fill(ids, ids.includes(sel.value) ? sel.value : pickDefault(ids));
          st.textContent = ids.length + ' models';
        } catch (e) { st.textContent = e.message; st.className = 'asks-st err'; }
        if (prev == null) localStorage.removeItem(K_KEY); else localStorage.setItem(K_KEY, prev);
      };
      dlg.querySelector('.asks-forget').onclick = () => { localStorage.removeItem(K_KEY); f.k.value = ''; st.textContent = 'Key removed'; };
      dlg.addEventListener('close', () => {
        if (dlg.returnValue === 'ok') {
          const k = f.k.value.trim();
          if (k) localStorage.setItem(K_KEY, k); else localStorage.removeItem(K_KEY);
          if (sel.value) localStorage.setItem(K_MODEL, sel.value);
          document.querySelectorAll('.ask').forEach(a => a._sync && a._sync());
          dlg._after && dlg._after();
        }
        dlg._after = null;
      });
      dlg._fill = fill;
    }
    const f = dlg.querySelector('form');
    f.k.value = key();
    dlg._fill(model() ? [model()] : [], model());
    dlg.querySelector('.asks-st').textContent = '';
    dlg._after = after || null;
    dlg.showModal();
    if (key() && !model()) dlg.querySelector('.asks-load').click();
  }

  function box(art) {
    const id = art.id;
    const a = $('div', 'ask');
    a.innerHTML = `<div class="ask-top"><p class="ask-h">Ask about this question</p><span class="ask-m"></span><button type="button" class="ask-set" title="API key and model">Settings</button><button type="button" class="ask-clr" title="Delete this conversation">Clear</button></div>
      <div class="ask-log" aria-live="polite"></div>
      <form class="ask-f"><textarea rows="2" maxlength="2000" placeholder="e.g. Why does NCO not change here?"></textarea><button class="ask-go">Send</button></form>`;
    const log = a.querySelector('.ask-log'), ta = a.querySelector('textarea'), go = a.querySelector('.ask-go'), mEl = a.querySelector('.ask-m');
    let msgs = load(id), busy = false;
    const bubble = (role, html) => { const b = $('div', 'am ' + (role === 'user' ? 'u' : 'a'), html); log.append(b); return b; };
    const render = () => {
      log.innerHTML = '';
      msgs.forEach((m, i) => bubble(m.role, m.role === 'user' ? esc(i === 0 ? m.q : m.content).replace(/\n/g, '<br>') : md(m.content)));
    };
    a._sync = () => { mEl.textContent = key() && model() ? model() : 'Not set up'; };
    a._sync(); render();
    a.querySelector('.ask-set').onclick = () => settings();
    a.querySelector('.ask-clr').onclick = () => { if (busy) return; msgs = []; save(id, msgs); render(); };
    ta.addEventListener('keydown', e => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); a.querySelector('form').requestSubmit(); } });
    a.querySelector('form').onsubmit = async e => {
      e.preventDefault();
      const q = ta.value.trim();
      if (!q || busy) return;
      if (!key() || !model()) { settings(() => key() && model() && a.querySelector('form').requestSubmit()); return; }
      busy = true; go.disabled = true; ta.value = '';
      const first = !msgs.length;
      const um = first ? { role: 'user', q, content: `Question from the answer key:\n"""\n${context(art)}\n"""\n\nMy question: ${q}` } : { role: 'user', content: q };
      msgs.push(um);
      bubble('user', esc(q).replace(/\n/g, '<br>'));
      const out = bubble('assistant', '<p class="ask-wait">Thinking…</p>');
      try {
        const text = await ask(msgs.map(m => ({ role: m.role, content: m.content })), t => { out.innerHTML = md(t) || '<p class="ask-wait">Thinking…</p>'; });
        msgs.push({ role: 'assistant', content: text || '(empty answer)' });
        save(id, msgs);
      } catch (err) {
        msgs.pop();
        out.className = 'am err';
        out.textContent = 'Could not get an answer: ' + err.message + (/401|auth/i.test(err.message) ? ' — check the API key in Settings.' : '');
        if (!ta.value) ta.value = q;
      }
      busy = false; go.disabled = false;
    };
    return a;
  }

  function init() {
    document.querySelectorAll('article.q').forEach(art => {
      const b = $('button', 'askb', '<span aria-hidden="true">?</span>Ask');
      b.type = 'button';
      b.setAttribute('aria-expanded', 'false');
      b.title = 'Ask a question about this item';
      const has = load(art.id).length;
      if (has) b.classList.add('has');
      b.onclick = () => {
        let a = art.querySelector('.ask');
        if (!a) { a = box(art); b.after(a); }
        const open = a.hidden || !a.isConnected || b.getAttribute('aria-expanded') === 'false';
        a.hidden = !open;
        b.setAttribute('aria-expanded', String(open));
        if (open) a.querySelector('textarea').focus({ preventScroll: true });
      };
      art.append(b);
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
