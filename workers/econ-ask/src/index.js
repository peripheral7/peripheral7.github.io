// econ-ask — Econ2 Exam3 해설 페이지의 Ask 질문을 BAZE 게이트웨이로 넘기는 프록시.
// 키(BAZE_API_KEY)는 Worker 시크릿에만 있다. 시스템 프롬프트(ask-notes.md)와 문항 내용(answers.html)은
// 서버가 사이트에서 직접 읽어 붙이고, 페이지는 문항 id 와 학생 질문만 보낸다. 이전 답변은 서버 서명으로 확인한다.
//  GET  /status  {ready, model, quota:{ip:{used,limit}, all:{used,limit}}}
//  POST /ask     {qid, pass, messages:[{role, content, sig?}]} → Anthropic Messages SSE + 끝에 econ_sig 이벤트
//  POST /relay/register  {url} (X-Relay-Key) — 이 Worker 는 KHU 키의 IP 허용 목록에 없어 게이트웨이를 직접 못 부른다.
//       그래서 허용된 PC 에서 relay/relay.mjs 가 빠른 터널을 열고 주소를 여기에 알린다. 게이트웨이 호출은 그 터널을 거친다.
//  암호: vars PASS / PASS_UNTIL(이 시각 이후 거절). 페이지에는 기본값으로 미리 들어 있다.

const SITE = 'https://peripheral7.github.io/econ2/exam3/';
const ORIGINS = new Set(['https://peripheral7.github.io', 'http://127.0.0.1:8765', 'http://localhost:3000']);
const CHAPTER = { t1: 'Ch35', t2: 'Ch31', t3: 'Ch32' };
const Q_MAX = 1500, A_MAX = 8000, TURNS_MAX = 13, TOTAL_MAX = 30000, MAX_TOKENS = 2000;
const IP_DAY = 40, ALL_DAY = 600;

const cache = { notes: ['', 0], page: ['', 0] };
let autoModel = '', modelErr = 0;
let relayC = ['', 0];
const RELAY_FRESH = 25 * 60 * 1000;

async function relayUrl(env) {
  if (Date.now() - relayC[1] < 30 * 1000) return relayC[0];
  const r = await env.DB.prepare('SELECT url, t FROM relay WHERE k = ?1').bind('main').first().catch(() => null);
  relayC = [r && r.url && Date.now() - r.t < RELAY_FRESH ? r.url : '', Date.now()];
  return relayC[0];
}
// 게이트웨이 호출: 등록된 릴레이(허용 IP 의 PC)를 거친다. 릴레이가 없으면 null.
async function gw(env, path, init = {}) {
  const base = await relayUrl(env);
  if (!base) return null;
  const headers = { ...(init.headers || {}), 'x-api-key': env.BAZE_API_KEY, 'x-relay-key': env.RELAY_SECRET };
  return fetch(base + '/gw' + path, { ...init, headers });
}
const passState = env => {
  const until = Date.parse(env.PASS_UNTIL || '');
  return { until: env.PASS_UNTIL || '', expired: !!until && Date.now() >= until };
};

const cors = origin => ({
  'Access-Control-Allow-Origin': ORIGINS.has(origin) ? origin : 'https://peripheral7.github.io',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'content-type',
  'Access-Control-Expose-Headers': 'x-quota',
  'Access-Control-Max-Age': '600',
  Vary: 'Origin',
});
const json = (o, status, origin, extra = {}) => new Response(JSON.stringify(o), { status, headers: { 'content-type': 'application/json', ...cors(origin), ...extra } });

async function site(name, file) {
  const [v, at] = cache[name];
  if (v && Date.now() - at < 10 * 60 * 1000) return v;
  const r = await fetch(SITE + file, { cf: { cacheTtl: 300 } });
  if (!r.ok) return v;
  const t = await r.text();
  cache[name] = [t, Date.now()];
  return t;
}

const ent = s => s.replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');

function questionText(html, qid) {
  const start = html.indexOf(`id="${qid}"`);
  if (start < 0) return '';
  const end = html.indexOf('</article>', start);
  let h = html.slice(start, end);
  h = h.replace(/<svg[^>]*aria-label="([^"]*)"[^>]*>([\s\S]*?)<\/svg>/g, (_, lab, body) => {
    const words = [...body.matchAll(/<text[^>]*>([\s\S]*?)<\/text>/g)].map(m => m[1].replace(/<[^>]+>/g, '').trim()).filter(Boolean).join(', ');
    return `\n[Graph "${lab}": labels ${words}]\n`;
  }).replace(/<svg[\s\S]*?<\/svg>/g, '');
  h = h.replace(/<button[\s\S]*?<\/button>/g, '').replace(/<span class="om">[\s\S]*?<\/span>/g, '');
  h = h.replace(/<li class="ok">/g, '\n[CORRECT ANSWER] ').replace(/<(p|li|h4|div)\b[^>]*>/g, '\n').replace(/<\/(span|b)>/g, '$& ');
  return ent(h.replace(/^[^>]*>/, '').replace(/<[^>]+>/g, '')).replace(/[ \t]+/g, ' ').replace(/\n\s+/g, '\n').trim().slice(0, 8000);
}

async function getModel(env) {
  if (env.MODEL) return env.MODEL;
  if (autoModel) return autoModel;
  const r = await gw(env, '/models/');
  if (!r) { modelErr = 0; return ''; }
  if (!r.ok) { modelErr = r.status; console.error('models', r.status, (await r.text()).slice(0, 300)); return ''; }
  const j = await r.json();
  const ids = (Array.isArray(j) ? j : (j.data || j.models || [])).map(m => typeof m === 'string' ? m : (m.id || m.name)).filter(Boolean);
  const v = id => (id.match(/\d+/g) || []).map(Number);
  const cmp = (a, b) => { const x = v(a), y = v(b); for (let k = 0; k < Math.max(x.length, y.length); k++) if ((y[k] || 0) !== (x[k] || 0)) return (y[k] || 0) - (x[k] || 0); return 0; };
  autoModel = ids.filter(i => /claude.*sonnet/i.test(i)).sort(cmp)[0] || ids.filter(i => /claude/i.test(i)).sort(cmp)[0] || '';
  return autoModel;
}

function valid(msgs) {
  if (!Array.isArray(msgs) || !msgs.length || msgs.length > TURNS_MAX || msgs.length % 2 !== 1) return false;
  let total = 0;
  for (let i = 0; i < msgs.length; i++) {
    const m = msgs[i];
    if (!m || typeof m.content !== 'string' || m.role !== (i % 2 ? 'assistant' : 'user') || !m.content.trim()) return false;
    if (m.content.length > (m.role === 'user' ? Q_MAX : A_MAX)) return false;
    if (m.role === 'assistant' && typeof m.sig !== 'string') return false;
    total += m.content.length;
  }
  return total <= TOTAL_MAX;
}

const enc = new TextEncoder();
let hmacKey = null;
async function sign(env, qid, text) {
  hmacKey ??= await crypto.subtle.importKey('raw', enc.encode('econ-ask-sig:' + env.BAZE_API_KEY), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const mac = await crypto.subtle.sign('HMAC', hmacKey, enc.encode(qid + '\n' + text));
  return btoa(String.fromCharCode(...new Uint8Array(mac)));
}
async function signedHistory(env, qid, msgs) {
  for (const m of msgs) if (m.role === 'assistant' && (await sign(env, qid, m.content)) !== m.sig) return false;
  return true;
}

function signStream(env, qid, body) {
  const dec = new TextDecoder();
  let buf = '', text = '';
  return body.pipeThrough(new TransformStream({
    transform(chunk, ctl) {
      ctl.enqueue(chunk);
      buf += dec.decode(chunk, { stream: true }).replace(/\r\n/g, '\n');
      let i;
      while ((i = buf.indexOf('\n\n')) >= 0) {
        const ev = buf.slice(0, i); buf = buf.slice(i + 2);
        const data = ev.split('\n').filter(l => l.startsWith('data:')).map(l => l.slice(5).trim()).join('');
        try { const j = JSON.parse(data); if (j.type === 'content_block_delta' && j.delta?.type === 'text_delta') text += j.delta.text; } catch {}
      }
    },
    async flush(ctl) {
      if (text) ctl.enqueue(enc.encode('event: econ_sig\ndata: ' + JSON.stringify({ type: 'econ_sig', sig: await sign(env, qid, text) }) + '\n\n'));
    },
  }));
}

const today = () => new Date().toISOString().slice(0, 10);
async function usage(env, ip) {
  const d = today();
  const rows = (await env.DB.prepare('SELECT k, n FROM quota WHERE k IN (?1, ?2)').bind('all:' + d, 'ip:' + d + ':' + ip).all()).results || [];
  const get = k => rows.find(r => r.k === k)?.n || 0;
  return { ip: { used: get('ip:' + d + ':' + ip), limit: IP_DAY }, all: { used: get('all:' + d), limit: ALL_DAY } };
}
async function refund(env, ip) {
  const d = today();
  await env.DB.batch(['all:' + d, 'ip:' + d + ':' + ip].map(k => env.DB.prepare('UPDATE quota SET n = MAX(n - 1, 0) WHERE k = ?1').bind(k)));
}
async function bump(env, ip) {
  const d = today();
  const up = k => env.DB.prepare('INSERT INTO quota (k, n) VALUES (?1, 1) ON CONFLICT(k) DO UPDATE SET n = n + 1 RETURNING n').bind(k).first('n');
  const [all, mine] = await Promise.all([up('all:' + d), up('ip:' + d + ':' + ip)]);
  return { ip: { used: mine, limit: IP_DAY }, all: { used: all, limit: ALL_DAY } };
}

export default {
  async fetch(req, env) {
    const origin = req.headers.get('Origin') || '';
    const { pathname } = new URL(req.url);
    const ip = req.headers.get('CF-Connecting-IP') || 'x';
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors(origin) });
    if (pathname === '/relay/register' && req.method === 'POST') {
      if (!env.RELAY_SECRET || req.headers.get('X-Relay-Key') !== env.RELAY_SECRET) return json({ error: 'forbidden' }, 403, origin);
      let b; try { b = await req.json(); } catch { return json({ error: 'bad json' }, 400, origin); }
      const url = b?.url == null ? '' : String(b.url);
      if (url && !/^https:\/\/[a-z0-9-]+\.trycloudflare\.com$/.test(url)) return json({ error: 'bad url' }, 400, origin);
      await env.DB.prepare('INSERT INTO relay (k, url, t) VALUES (?1, ?2, ?3) ON CONFLICT(k) DO UPDATE SET url = ?2, t = ?3').bind('main', url, Date.now()).run();
      relayC = [url, Date.now()];
      if (!url) autoModel = '';
      return json({ ok: true }, 200, origin);
    }
    if (pathname === '/status' && req.method === 'GET') {
      if (!env.BAZE_API_KEY) return json({ ready: false }, 200, origin);
      const ps = passState(env);
      const [relay, quota] = await Promise.all([env.DB ? relayUrl(env) : '', env.DB ? usage(env, ip) : null]);
      const model = relay ? await getModel(env) : '';
      return json({ ready: true, model, quota, passUntil: ps.until, passExpired: ps.expired, offline: !relay, ...(relay && !model ? { error: 'gateway_unavailable', status: modelErr } : {}) }, 200, origin);
    }
    if (pathname !== '/ask' || req.method !== 'POST') return json({ error: 'not found' }, 404, origin);
    if (!ORIGINS.has(origin)) return json({ error: 'origin not allowed' }, 403, origin);
    if (!env.BAZE_API_KEY) return json({ error: 'The shared key is not set up yet.', code: 'nokey' }, 503, origin);
    if (!env.LIMIT || !env.DB) return json({ error: 'Rate limits are not configured.' }, 503, origin);
    let body;
    try { body = await req.json(); } catch { return json({ error: 'bad json' }, 400, origin); }
    const ps = passState(env);
    if (!env.PASS || String(body?.pass || '') !== env.PASS) return json({ error: 'That passcode is not right. Check it and press Enter again.', code: 'pass' }, 401, origin);
    if (ps.expired) return json({ error: 'This passcode has expired. Ask the site owner for a new one.', code: 'pass_expired' }, 403, origin);
    if (!(await env.LIMIT.limit({ key: ip })).success) return json({ error: 'Too many questions in a minute. Wait a moment and try again.', code: 'minute' }, 429, origin);

    const qid = String(body?.qid || '');
    const messages = body?.messages;
    if (!/^t[123]-q\d{1,2}$/.test(qid) || !valid(messages)) return json({ error: 'Question too long or malformed.' }, 400, origin);
    const [page, notes] = await Promise.all([site('page', 'answers.html'), site('notes', 'ask-notes.md')]);
    const ctx = questionText(page, qid);
    if (!ctx || !notes) return json({ error: 'Unknown question.' }, 400, origin);
    if (!(await signedHistory(env, qid, messages))) return json({ error: 'This conversation could not be verified. Clear it and ask again.', code: 'sig' }, 400, origin);

    if (!(await relayUrl(env))) return json({ error: 'The question server is offline right now. Please try again later.', code: 'offline' }, 503, origin);
    const model = await getModel(env);
    if (!model) return json({ error: 'The AI gateway is not accepting the shared key right now (status ' + (modelErr || 'unknown') + '). Please tell the site owner.', code: 'gateway' }, 502, origin);
    const pre = await usage(env, ip);
    if (pre.all.used >= ALL_DAY) return json({ error: 'The shared daily limit for everyone has been reached. It resets at 09:00 KST.', code: 'all', quota: pre }, 429, origin);
    if (pre.ip.used >= IP_DAY) return json({ error: `You have used all ${IP_DAY} questions for today. It resets at 09:00 KST.`, code: 'ip', quota: pre }, 429, origin);
    const quota = await bump(env, ip);
    if (quota.all.used > ALL_DAY) return json({ error: 'The shared daily limit for everyone has been reached. It resets at 09:00 KST.', code: 'all', quota }, 429, origin);
    if (quota.ip.used > IP_DAY) return json({ error: `You have used all ${IP_DAY} questions for today. It resets at 09:00 KST.`, code: 'ip', quota }, 429, origin);

    const msgs = messages.map((m, i) => ({ role: m.role, content: i ? m.content : `Question from the answer key:\n"""\nChapter: ${CHAPTER[qid.slice(0, 2)]}\n${ctx}\n"""\n\nMy question: ${m.content}` }));
    const up = await gw(env, '/claude/v1/messages', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'anthropic-version': '2023-06-01' },
      body: JSON.stringify({ model, max_tokens: MAX_TOKENS, stream: true, system: [{ type: 'text', text: notes, cache_control: { type: 'ephemeral' } }], messages: msgs }),
    });
    const qh = { 'x-quota': JSON.stringify(quota) };
    if (!up) { await refund(env, ip); return json({ error: 'The question server is offline right now. Please try again later.', code: 'offline' }, 503, origin, qh); }
    if (!up.ok) {
      await refund(env, ip);
      console.error('gateway', up.status, (await up.text()).slice(0, 300));
      const busy = up.status === 429 || up.status >= 500;
      return json({ error: busy ? 'The AI service is busy right now. Try again in a minute.' : `The AI gateway refused the request (status ${up.status}). Please tell the site owner.`, code: 'gateway', status: up.status }, 502, origin, qh);
    }
    const h = new Headers({ ...cors(origin), ...qh });
    h.set('content-type', up.headers.get('content-type') || 'text/event-stream');
    h.set('cache-control', 'no-store');
    return new Response(signStream(env, qid, up.body), { status: 200, headers: h });
  },
};
