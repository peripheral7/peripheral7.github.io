// econ-ask — Econ2 Exam3 해설 페이지의 Ask 질문을 BAZE 게이트웨이로 넘기는 프록시.
// 키(BAZE_API_KEY)는 Worker 시크릿에만 있다. 시스템 프롬프트(ask-notes.md)와 문항 내용(answers.html)은
// 서버가 사이트에서 직접 읽어 붙이고, 페이지는 문항 id 와 학생 질문만 보낸다(공용 키를 아무 용도로나 쓰지 못하게).
//  GET  /status  {ready, model}
//  POST /ask     {qid, messages:[{role, content}]} → Anthropic Messages SSE 스트림 그대로

const GW = 'https://factchat-cloud.mindlogic.ai/v1/gateway';
const SITE = 'https://peripheral7.github.io/econ2/exam3/';
const ORIGINS = new Set(['https://peripheral7.github.io', 'http://127.0.0.1:8765', 'http://localhost:3000']);
const CHAPTER = { t1: 'Ch35', t2: 'Ch31', t3: 'Ch32' };
const Q_MAX = 1500, A_MAX = 8000, TURNS_MAX = 13, MAX_TOKENS = 2000;
const IP_DAY = 40, ALL_DAY = 600;

const cache = { notes: ['', 0], page: ['', 0] };
let autoModel = '';

const cors = origin => ({
  'Access-Control-Allow-Origin': ORIGINS.has(origin) ? origin : 'https://peripheral7.github.io',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'content-type',
  'Access-Control-Max-Age': '600',
  Vary: 'Origin',
});
const json = (o, status, origin) => new Response(JSON.stringify(o), { status, headers: { 'content-type': 'application/json', ...cors(origin) } });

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
  const r = await fetch(GW + '/models/', { headers: { 'x-api-key': env.BAZE_API_KEY } });
  if (!r.ok) return '';
  const j = await r.json();
  const ids = (Array.isArray(j) ? j : (j.data || j.models || [])).map(m => typeof m === 'string' ? m : (m.id || m.name)).filter(Boolean);
  const v = id => (id.match(/\d+/g) || []).map(Number);
  const cmp = (a, b) => { const x = v(a), y = v(b); for (let k = 0; k < Math.max(x.length, y.length); k++) if ((y[k] || 0) !== (x[k] || 0)) return (y[k] || 0) - (x[k] || 0); return 0; };
  autoModel = ids.filter(i => /claude.*sonnet/i.test(i)).sort(cmp)[0] || ids.filter(i => /claude/i.test(i)).sort(cmp)[0] || '';
  return autoModel;
}

function valid(msgs) {
  if (!Array.isArray(msgs) || !msgs.length || msgs.length > TURNS_MAX || msgs.length % 2 !== 1) return false;
  return msgs.every((m, i) => m && typeof m.content === 'string' && m.role === (i % 2 ? 'assistant' : 'user')
    && m.content.trim() && m.content.length <= (m.role === 'user' ? Q_MAX : A_MAX));
}

async function quota(env, ip) {
  const day = new Date().toISOString().slice(0, 10);
  const kAll = `all:${day}`, kIp = `ip:${day}:${ip}`;
  const [all, mine] = await Promise.all([env.ASK_KV.get(kAll), env.ASK_KV.get(kIp)]);
  if (+all >= ALL_DAY) return 'The shared key reached today\'s limit. Try again tomorrow.';
  if (+mine >= IP_DAY) return 'You reached today\'s question limit. Try again tomorrow.';
  await Promise.all([
    env.ASK_KV.put(kAll, String(+all + 1), { expirationTtl: 172800 }),
    env.ASK_KV.put(kIp, String(+mine + 1), { expirationTtl: 172800 }),
  ]);
  return '';
}

export default {
  async fetch(req, env) {
    const origin = req.headers.get('Origin') || '';
    const { pathname } = new URL(req.url);
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors(origin) });
    if (pathname === '/status' && req.method === 'GET') {
      if (!env.BAZE_API_KEY) return json({ ready: false }, 200, origin);
      return json({ ready: true, model: await getModel(env) }, 200, origin);
    }
    if (pathname !== '/ask' || req.method !== 'POST') return json({ error: 'not found' }, 404, origin);
    if (!ORIGINS.has(origin)) return json({ error: 'origin not allowed' }, 403, origin);
    if (!env.BAZE_API_KEY) return json({ error: 'The shared key is not set up yet.' }, 503, origin);
    if (!env.LIMIT || !env.ASK_KV) return json({ error: 'Rate limits are not configured.' }, 503, origin);
    const ip = req.headers.get('CF-Connecting-IP') || 'x';
    if (!(await env.LIMIT.limit({ key: ip })).success) return json({ error: 'Too many questions in a minute. Wait a moment and try again.' }, 429, origin);

    let body;
    try { body = await req.json(); } catch { return json({ error: 'bad json' }, 400, origin); }
    const qid = String(body?.qid || '');
    const messages = body?.messages;
    if (!/^t[123]-q\d{1,2}$/.test(qid) || !valid(messages)) return json({ error: 'Question too long or malformed.' }, 400, origin);
    const [page, notes] = await Promise.all([site('page', 'answers.html'), site('notes', 'ask-notes.md')]);
    const ctx = questionText(page, qid);
    if (!ctx || !notes) return json({ error: 'Unknown question.' }, 400, origin);
    const over = await quota(env, ip);
    if (over) return json({ error: over }, 429, origin);
    const model = await getModel(env);
    if (!model) return json({ error: 'No model available on the gateway.' }, 502, origin);

    const msgs = messages.map((m, i) => ({ role: m.role, content: i ? m.content : `Question from the answer key:\n"""\nChapter: ${CHAPTER[qid.slice(0, 2)]}\n${ctx}\n"""\n\nMy question: ${m.content}` }));
    const up = await fetch(GW + '/claude/v1/messages', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-api-key': env.BAZE_API_KEY, 'anthropic-version': '2023-06-01' },
      body: JSON.stringify({ model, max_tokens: MAX_TOKENS, stream: true, system: [{ type: 'text', text: notes, cache_control: { type: 'ephemeral' } }], messages: msgs }),
    });
    if (!up.ok) {
      let t = await up.text();
      try { const j = JSON.parse(t); t = j.error?.message || j.detail?.message || t; } catch {}
      return json({ error: `Gateway ${up.status}: ${String(t).slice(0, 200)}` }, up.status === 401 ? 502 : up.status, origin);
    }
    const h = new Headers(cors(origin));
    h.set('content-type', up.headers.get('content-type') || 'text/event-stream');
    h.set('cache-control', 'no-store');
    return new Response(up.body, { status: 200, headers: h });
  },
};
