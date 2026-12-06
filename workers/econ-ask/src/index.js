// econ-ask — Econ2 Exam3 해설 페이지의 Ask 질문을 BAZE 게이트웨이로 넘기는 프록시.
// 키(BAZE_API_KEY)는 Worker 시크릿에만 있고, 시스템 프롬프트는 사이트의 ask-notes.md 를 서버가 직접 붙인다.
//  GET  /status  {ready, model}
//  POST /ask     {messages:[{role, content}]} → Anthropic Messages SSE 스트림 그대로

const GW = 'https://factchat-cloud.mindlogic.ai/v1/gateway';
const NOTES_URL = 'https://peripheral7.github.io/econ2/exam3/ask-notes.md';
const ORIGINS = new Set(['https://peripheral7.github.io', 'http://127.0.0.1:8765', 'http://localhost:3000']);
const FIRST_MAX = 9000, MSG_MAX = 2000, TOTAL_MAX = 30000, TURNS_MAX = 21;

let notes = '', notesAt = 0, autoModel = '';

const cors = origin => ({
  'Access-Control-Allow-Origin': ORIGINS.has(origin) ? origin : 'https://peripheral7.github.io',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'content-type',
  'Access-Control-Max-Age': '600',
  Vary: 'Origin',
});
const json = (o, status, origin) => new Response(JSON.stringify(o), { status, headers: { 'content-type': 'application/json', ...cors(origin) } });

async function getNotes() {
  if (notes && Date.now() - notesAt < 10 * 60 * 1000) return notes;
  const r = await fetch(NOTES_URL, { cf: { cacheTtl: 300 } });
  if (r.ok) { notes = await r.text(); notesAt = Date.now(); }
  return notes;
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
  if (!Array.isArray(msgs) || !msgs.length || msgs.length > TURNS_MAX) return false;
  let total = 0;
  for (let i = 0; i < msgs.length; i++) {
    const m = msgs[i];
    if (!m || typeof m.content !== 'string' || m.role !== (i % 2 ? 'assistant' : 'user')) return false;
    const max = i === 0 ? FIRST_MAX : m.role === 'user' ? MSG_MAX : 8000;
    if (!m.content.trim() || m.content.length > max) return false;
    total += m.content.length;
  }
  return total <= TOTAL_MAX && msgs.length % 2 === 1;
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
    if (env.LIMIT) {
      const { success } = await env.LIMIT.limit({ key: req.headers.get('CF-Connecting-IP') || 'x' });
      if (!success) return json({ error: 'Too many questions in a minute. Wait a moment and try again.' }, 429, origin);
    }
    let body;
    try { body = await req.json(); } catch { return json({ error: 'bad json' }, 400, origin); }
    const messages = body?.messages;
    if (!valid(messages)) return json({ error: 'Question too long or malformed.' }, 400, origin);
    const model = await getModel(env);
    if (!model) return json({ error: 'No model available on the gateway.' }, 502, origin);
    const up = await fetch(GW + '/claude/v1/messages', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-api-key': env.BAZE_API_KEY, 'anthropic-version': '2023-06-01' },
      body: JSON.stringify({
        model, max_tokens: 4000, stream: true,
        system: [{ type: 'text', text: await getNotes(), cache_control: { type: 'ephemeral' } }],
        messages: messages.map(m => ({ role: m.role, content: m.content })),
      }),
    });
    const h = new Headers(cors(origin));
    h.set('content-type', up.headers.get('content-type') || 'text/event-stream');
    h.set('cache-control', 'no-store');
    if (!up.ok) {
      let t = await up.text();
      try { const j = JSON.parse(t); t = j.error?.message || j.detail?.message || t; } catch {}
      return json({ error: `Gateway ${up.status}: ${String(t).slice(0, 200)}` }, up.status === 401 ? 502 : up.status, origin);
    }
    return new Response(up.body, { status: 200, headers: h });
  },
};
