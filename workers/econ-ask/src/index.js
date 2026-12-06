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
// 질문을 받는 페이지들: 페이지는 page 이름만 보내고, 서버가 그 페이지의 문항(HTML)과 노트(ask-notes.md)를 읽는다.
const PAGES = {
  exam3: { base: SITE, file: 'answers.html', re: /^t[123]-q\d{1,2}(-\d)?$/, ch: CHAPTER },   // -1, -2: sub-questions placed after a question (O/X sets, added problems)
  final: { base: 'https://peripheral7.github.io/study/final/', file: 'index.html', re: /^(bf|ia)-q\d{1,3}(-\d)?$/, ch: { bf: 'Business Finance', ia: 'Investment Analysis' } },
};
const chapterOf = qid => { const k = qid.split('-')[0]; for (const P of Object.values(PAGES)) if (P.ch[k]) return P.ch[k]; return ''; };
const Q_MAX = 1500, A_MAX = 8000, TURNS_MAX = 13, TOTAL_MAX = 30000, MAX_TOKENS = 2000;
// 하루 한도. 개인 = 브라우저(페이지가 만든 임의 id) 기준 — 학교·기숙사 와이파이처럼 여럿이 한 IP 를 써도 각자 센다.
// 같은 IP(네트워크) 한도는 남용 상한으로만 둔다. vars BOOST_UNTIL 전까지는 늘린 한도(시험 전 기간).
// 학교 와이파이는 학생 여럿이 한 IP 를 쓰므로 네트워크 상한은 넉넉히(사실상 전체 한도 가까이). 개인 구분은 서버가 서명해 준 브라우저 id 로.
// newId = 한 네트워크에서 하루에 새로 받을 수 있는 브라우저 id 수(저장소를 지워 한도를 되살리는 것을 막는 상한)
const LIM_NORMAL = { me: 40, net: 500, all: 600, newId: 300 }, LIM_BOOST = { me: 60, net: 1200, all: 1500, newId: 600 };
const lim = env => { const t = Date.parse(env.BOOST_UNTIL || ''); return t && Date.now() < t ? LIM_BOOST : LIM_NORMAL; };
// 답변 길이(페이지의 짧게/자세히): 노트(캐시) 뒤에 붙는 짧은 지시. 기본은 짧게.
const LEN_SHORT = "Length: SHORT. Two or three sentences in total: the reason the answer is right (applied to this question), then the student's likely confusion and why it fails. Add a one-line check only if it is a calculation. Nothing else.";
const LEN_LONG = "Length: DETAILED. Up to about eight short lines: the reasoning step by step (causal chain or calculation), the student's likely confusion and why it fails, and a check line if useful. Still no repetition and no filler.";
// 답변 언어(페이지 설정의 질문 따라/한국어/English): auto 면 아무것도 붙이지 않음(노트대로 질문 언어를 따름)
const ALANG = { ko: 'Answer language: KOREAN. Write the whole answer in Korean even if the question is in English, keeping standard terms and symbols in English.',
  en: 'Answer language: ENGLISH. Write the whole answer in English even if the question is in Korean.' };

const cache = {};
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
const json = (o, status, origin, extra = {}) => new Response(JSON.stringify(o), { status, headers: { 'content-type': 'application/json', 'x-content-type-options': 'nosniff', ...cors(origin), ...extra } });

async function site(url) {
  const [v, at] = cache[url] || ['', 0];
  if (v && Date.now() - at < 10 * 60 * 1000) return v;
  const r = await fetch(url, { cf: { cacheTtl: 300 } });
  if (!r.ok) return v;
  const t = await r.text();
  cache[url] = [t, Date.now()];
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
// 비밀값 비교는 길이·내용과 관계없이 같은 시간(응답 시간으로 비밀을 추측하지 못하게)
function same(a, b) {
  const x = enc.encode(String(a ?? '')), y = enc.encode(String(b ?? ''));
  if (!y.length) return false;
  const pad = n => { const u = new Uint8Array(Math.max(x.length, y.length)); u.set(n); return u; };
  return crypto.subtle.timingSafeEqual(pad(x), pad(y)) && x.length === y.length;
}
// IP 는 원래 값 대신 해시로만 센다(D1 에 IP 를 남기지 않음)
const ipHash = async (env, ip) => btoa(String.fromCharCode(...new Uint8Array(await crypto.subtle.digest('SHA-256', enc.encode('econ-ask-ip:' + (env.RELAY_SECRET || '') + ':' + ip))))).slice(0, 22);
// 브라우저 id 는 서버가 만들어 서명해 준다(임의값.서명). 페이지가 스스로 만든 값은 받지 않는다 → 위조로 개인 한도를 늘릴 수 없고,
// 저장소를 지워 새 id 를 받는 것은 네트워크마다 하루 newId 개까지만. 서명이 맞지 않으면 개인 = 네트워크(IP 해시)로 센다.
const b64u = u8 => btoa(String.fromCharCode(...u8)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
let cidKey = null;
async function cidSig(env, r) {
  cidKey ??= await crypto.subtle.importKey('raw', enc.encode('econ-ask-cid:' + (env.RELAY_SECRET || '')), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return b64u(new Uint8Array(await crypto.subtle.sign('HMAC', cidKey, enc.encode(r)))).slice(0, 22);
}
async function cidOk(env, cid) {
  const m = /^([A-Za-z0-9_-]{22})\.([A-Za-z0-9_-]{22})$/.exec(cid || '');
  return !!m && same(m[2], await cidSig(env, m[1]));
}
async function newCid(env) {
  const r = b64u(crypto.getRandomValues(new Uint8Array(16)));
  return r + '.' + (await cidSig(env, r));
}
const whoOf = async (env, ip, cid) => { const net = await ipHash(env, ip); return { net, me: (await cidOk(env, cid)) ? (await ipHash(env, 'cid:' + cid.split('.')[0])) : net }; };
// 한 네트워크에서 하루에 질문하는 브라우저 수 상한: id 가 그날 처음 질문할 때만 센다(발급만 받고 안 쓴 id 는 세지 않음 → 발급 남발로 남의 몫을 못 막음).
// 넘으면 그 id 는 개인 대신 네트워크 몫으로 센다.
async function admit(env, who) {
  if (who.me === who.net) return who;
  const d = today();
  const seen = await env.DB.prepare('SELECT n FROM quota WHERE k = ?1').bind('id:' + d + ':' + who.me).first('n');
  if (seen) return who;
  const n = await env.DB.prepare('INSERT INTO quota (k, n) VALUES (?1, 1) ON CONFLICT(k) DO UPDATE SET n = n + 1 RETURNING n').bind('new:' + d + ':' + who.net).first('n');
  return n > lim(env).newId ? { net: who.net, me: who.net } : who;
}
// 날짜별 사용량 요약: 한도 기록(이틀 뒤 지움)에서 그날 전체 질문 수·질문한 브라우저 수·네트워크 수만 세어 남긴다(번호·주소는 남기지 않음).
// 날짜는 UTC 기준 = 한국 시각 09:00 부터 다음 날 09:00 까지(한도 초기화와 같은 경계).
const rollup = env => env.DB.prepare(`INSERT INTO daily (d, total, users, nets)
  SELECT substr(k, instr(k, ':') + 1, 10) AS dd, SUM(CASE WHEN k LIKE 'all:%' THEN n ELSE 0 END),
    SUM(CASE WHEN k LIKE 'id:%' AND n > 0 THEN 1 ELSE 0 END), SUM(CASE WHEN k LIKE 'ip:%' AND n > 0 THEN 1 ELSE 0 END)
  FROM quota WHERE k LIKE 'all:%' OR k LIKE 'id:%' OR k LIKE 'ip:%' GROUP BY dd
  ON CONFLICT(d) DO UPDATE SET total = excluded.total, users = excluded.users, nets = excluded.nets`).run();
// 이틀 지난 한도 기록 지우기(매일 크론 + 요청 100번에 한 번꼴). 지우기 전에 요약부터 남긴다 — 요약이 실패하면 지우지 않는다.
const sweep = async env => {
  try { await rollup(env); } catch (e) { console.error('rollup', e.message); return; }
  const old = new Date(Date.now() - 2 * 864e5).toISOString().slice(0, 10);
  return env.DB.prepare("DELETE FROM quota WHERE substr(k, instr(k, ':') + 1, 10) < ?1").bind(old).run().catch(e => console.error('sweep', e.message)); };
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
// who = { me: 브라우저 id 해시, net: IP 해시 }. 응답의 quota.ip 는 '나'(브라우저) 한도 — 페이지가 이 이름으로 읽는다.
const qkeys = (d, who) => ['all:' + d, 'id:' + d + ':' + who.me, 'ip:' + d + ':' + who.net];
async function usage(env, who) {
  const d = today(), [ka, km, kn] = qkeys(d, who), L = lim(env);
  const rows = (await env.DB.prepare('SELECT k, n FROM quota WHERE k IN (?1, ?2, ?3)').bind(ka, km, kn).all()).results || [];
  const get = k => rows.find(r => r.k === k)?.n || 0;
  return { ip: { used: get(km), limit: L.me }, net: { used: get(kn), limit: L.net }, all: { used: get(ka), limit: L.all } };
}
async function refund(env, who) {
  await env.DB.batch(qkeys(today(), who).map(k => env.DB.prepare('UPDATE quota SET n = MAX(n - 1, 0) WHERE k = ?1').bind(k)));
}
async function bump(env, who) {
  const up = k => env.DB.prepare('INSERT INTO quota (k, n) VALUES (?1, 1) ON CONFLICT(k) DO UPDATE SET n = n + 1 RETURNING n').bind(k).first('n');
  const [all, me, net] = await Promise.all(qkeys(today(), who).map(up)), L = lim(env);
  return { ip: { used: me, limit: L.me }, net: { used: net, limit: L.net }, all: { used: all, limit: L.all } };
}

// 어떤 문항을 어려워하는지: 문항·날짜별 질문 수만 센다(질문 내용·IP 는 남기지 않음). n = 보낸 질문 수, t = 새로 시작한 대화 수.
function countAsk(env, qid, isNew) {
  return env.DB.prepare('INSERT INTO asks (qid, d, n, t) VALUES (?1, ?2, 1, ?3) ON CONFLICT(qid, d) DO UPDATE SET n = n + 1, t = t + ?3')
    .bind(qid, today(), isNew ? 1 : 0).run().catch(e => console.error('count', e.message));
}
function titles(html) {
  const out = {};
  for (const m of html.matchAll(/<article class="q" id="((?:t[123]|bf|ia)-q\d+)"[\s\S]*?<span class="qn">([^<]*)<\/span><span class="qt">([\s\S]*?)<\/span>/g)) out[m[1]] = { n: m[2].trim(), t: ent(m[3].replace(/<[^>]+>/g, '')).trim() };
  return out;
}
const STATS_PAGE = `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">
<title>Econ2 Exam3 Ask · questions per item</title>
<style>body{font:15px/1.5 system-ui,sans-serif;margin:24px auto;max-width:880px;padding:0 16px;color:#1b1b1b}h1{font-size:20px}
form{display:flex;gap:8px;margin:12px 0}input,select,button{font:inherit;padding:6px 10px;border:1px solid #1b1b1b;background:#fff}button{background:#1b1b1b;color:#fff}
table{width:100%;border-collapse:collapse;margin-top:12px}th,td{padding:6px 8px;border-bottom:1px solid #e2e2e2;text-align:left}td.r,th.r{text-align:right}
.bar{height:8px;background:#7a1f1f;display:inline-block;vertical-align:middle}.m{color:#6b6b6b;font-size:13px}</style>
<h1>Econ2 Exam3 Ask · questions per item</h1><p class="m">Counts only (no question text, no IP). "Questions" = every message sent; "threads" = new conversations started.</p>
<form id="f"><input type="password" name="k" placeholder="stats key" autocomplete="current-password" required>
<select name="days"><option value="7">last 7 days</option><option value="30">last 30 days</option><option value="0" selected>all time</option></select><button>Show</button></form>
<p id="s" class="m"></p><h2 id="dh" hidden style="font-size:16px;margin-top:20px">By day <span class="m">(09:00–09:00 KST; people = browsers that asked, networks = distinct connections; people/networks start 2026-12-06)</span></h2>
<table id="dt" hidden><thead><tr><th>Day (starts 09:00 KST)</th><th class="r">Questions</th><th class="r">Threads</th><th class="r">People</th><th class="r">Networks</th></tr></thead><tbody></tbody></table>
<h2 id="ih" hidden style="font-size:16px;margin-top:20px">By item</h2><table id="t" hidden><thead><tr><th>#</th><th>Chapter · item</th><th class="r">Threads</th><th class="r">Questions</th><th></th></tr></thead><tbody></tbody></table>
<script>
const f=document.getElementById('f'),s=document.getElementById('s'),t=document.getElementById('t'),tb=t.querySelector('tbody');
f.k.value=sessionStorage.getItem('sk')||'';
f.onsubmit=async e=>{e.preventDefault();s.textContent='Loading…';
  const r=await fetch('/stats.json?days='+f.days.value,{headers:{'x-stats-key':f.k.value}});
  if(!r.ok){s.textContent=r.status===403?'Wrong key.':'Error '+r.status;t.hidden=true;return}
  sessionStorage.setItem('sk',f.k.value);const j=await r.json();const max=Math.max(1,...j.rows.map(x=>x.n));
  tb.innerHTML='';j.rows.forEach((x,i)=>{const tr=document.createElement('tr');
    const cells=[i+1,x.ch+' · Q'+x.no+'  '+x.title,x.t,x.n];cells.forEach((v,k)=>{const td=document.createElement('td');td.textContent=v;if(k>1)td.className='r';tr.append(td)});
    const td=document.createElement('td');const b=document.createElement('span');b.className='bar';b.style.width=Math.round(x.n/max*160)+'px';td.append(b);tr.append(td);tb.append(tr)});
  s.textContent=j.total+' questions, '+j.threads+' threads'+(j.days?' in the last '+j.days+' days':' in total')+' · '+j.rows.length+' items asked about';t.hidden=false;
  const dt=document.getElementById('dt'),db=dt.querySelector('tbody');db.innerHTML='';(j.daily||[]).forEach(x=>{const tr=document.createElement('tr');
    [x.d,x.n,x.t,x.users??'–',x.nets??'–'].forEach((v,k)=>{const td=document.createElement('td');td.textContent=v;if(k)td.className='r';tr.append(td)});db.append(tr)});
  dt.hidden=document.getElementById('dh').hidden=!(j.daily||[]).length;document.getElementById('ih').hidden=false};
if(f.k.value)f.requestSubmit();
</script>`;

export default {
  // 매일 00:10 UTC(09:10 KST, 한도 초기화 직후): 어제까지의 요약을 남기고 오래된 한도 기록을 지운다.
  async scheduled(ev, env, ec) { ec.waitUntil(sweep(env)); },
  async fetch(req, env, ec) {
    const origin = req.headers.get('Origin') || '';
    const { pathname } = new URL(req.url);
    const ipRaw = req.headers.get('CF-Connecting-IP') || 'x';
    const ip = ipRaw;   // 분당 한도(메모리, 저장 안 됨)에만 원래 IP
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors(origin) });
    if (pathname === '/relay/register' && req.method === 'POST') {
      if (!same(req.headers.get('X-Relay-Key'), env.RELAY_SECRET)) return json({ error: 'forbidden' }, 403, origin);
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
      let cid = new URL(req.url).searchParams.get('cid') || '', issued = '';
      // 새 id 는 사이트에서 온 요청에만, 네트워크마다 분당 제한 안에서 발급
      if (env.DB && ORIGINS.has(origin) && !(await cidOk(env, cid)) && (!env.LIMIT_NET || (await env.LIMIT_NET.limit({ key: 'i:' + (await ipHash(env, ip)) })).success)) { issued = await newCid(env); cid = issued; }
      const [relay, quota] = await Promise.all([env.DB ? relayUrl(env) : '', env.DB ? usage(env, await whoOf(env, ip, cid)) : null]);
      const model = relay ? await getModel(env) : '';
      return json({ ready: true, model, quota, ...(issued ? { cid: issued } : {}), passUntil: ps.until, passExpired: ps.expired, offline: !relay, ...(relay && !model ? { error: 'gateway_unavailable', status: modelErr } : {}) }, 200, origin);
    }
    if (pathname === '/stats' && req.method === 'GET') return new Response(STATS_PAGE, { headers: { 'content-type': 'text/html; charset=utf-8', 'x-robots-tag': 'noindex', 'cache-control': 'no-store',
      'content-security-policy': "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; connect-src 'self'; form-action 'none'; frame-ancestors 'none'; base-uri 'none'",
      'x-content-type-options': 'nosniff', 'referrer-policy': 'no-referrer' } });
    if (pathname === '/stats.json' && req.method === 'GET') {
      if (env.LIMIT && !(await env.LIMIT.limit({ key: 'stats:' + ip })).success) return json({ error: 'slow down' }, 429, origin);
      if (!same(req.headers.get('x-stats-key'), env.STATS_KEY)) return json({ error: 'forbidden' }, 403, origin);
      const days = Math.max(0, Math.min(365, parseInt(new URL(req.url).searchParams.get('days') || '0', 10) || 0));
      const since = days ? new Date(Date.now() - (days - 1) * 864e5).toISOString().slice(0, 10) : '0000';
      const rows = (await env.DB.prepare('SELECT qid, SUM(n) AS n, SUM(t) AS t FROM asks WHERE d >= ?1 GROUP BY qid ORDER BY n DESC, t DESC').bind(since).all()).results || [];
      const tt = Object.assign({}, ...(await Promise.all(Object.values(PAGES).map(P => site(P.base + P.file).then(titles)))));
      const out = rows.map(r => ({ qid: r.qid, ch: chapterOf(r.qid), no: tt[r.qid]?.n || r.qid.split('-q')[1], title: tt[r.qid]?.t || '', n: r.n, t: r.t }));
      await rollup(env).catch(e => console.error('rollup', e.message));   // 오늘 것까지 최신으로
      const daily = (await env.DB.prepare(`SELECT a.d AS d, a.n AS n, a.t AS t, y.total AS total, y.users AS users, y.nets AS nets
        FROM (SELECT d, SUM(n) AS n, SUM(t) AS t FROM asks WHERE d >= ?1 GROUP BY d) a LEFT JOIN daily y ON y.d = a.d
        UNION SELECT y.d, 0, 0, y.total, y.users, y.nets FROM daily y WHERE y.d >= ?1 AND y.d NOT IN (SELECT d FROM asks)
        ORDER BY d DESC`).bind(since).all()).results || [];
      return json({ days, total: out.reduce((a, r) => a + r.n, 0), threads: out.reduce((a, r) => a + r.t, 0), rows: out, daily }, 200, origin, { 'cache-control': 'no-store' });
    }
    if (pathname !== '/ask' || req.method !== 'POST') return json({ error: 'not found' }, 404, origin);
    if (!ORIGINS.has(origin)) return json({ error: 'origin not allowed' }, 403, origin);
    if (!env.BAZE_API_KEY) return json({ error: 'The shared key is not set up yet.', code: 'nokey' }, 503, origin);
    if (!env.LIMIT || !env.DB) return json({ error: 'Rate limits are not configured.' }, 503, origin);
    let body;
    try { body = await req.json(); } catch { return json({ error: 'bad json' }, 400, origin); }
    const ps = passState(env);
    if (!same(body?.pass, env.PASS)) return json({ error: 'That passcode is not right. Check it and press Enter again.', code: 'pass' }, 401, origin);
    if (ps.expired) return json({ error: 'This passcode has expired. Ask the site owner for a new one.', code: 'pass_expired' }, 403, origin);
    let who = await whoOf(env, ip, String(body?.cid || ''));
    // 분당 한도: 브라우저마다 8회, 같은 IP 전체는 40회(여럿이 한 와이파이를 써도 서로 막지 않게)
    if (!(await env.LIMIT.limit({ key: 'm:' + who.me })).success) return json({ error: 'Too many questions in a minute. Wait a moment and try again.', code: 'minute' }, 429, origin);
    if (env.LIMIT_NET && !(await env.LIMIT_NET.limit({ key: 'n:' + who.net })).success) return json({ error: 'Too many questions from this network in a minute. Wait a moment and try again.', code: 'minute' }, 429, origin);

    const qid = String(body?.qid || '');
    const messages = body?.messages;
    const PG = PAGES[String(body?.page || 'exam3')];
    if (!PG || !PG.re.test(qid) || !valid(messages)) return json({ error: 'Question too long or malformed.' }, 400, origin);
    const [page, notes] = await Promise.all([site(PG.base + PG.file), site(PG.base + 'ask-notes.md')]);
    const ctx = questionText(page, qid);
    if (!ctx || !notes) return json({ error: 'Unknown question.' }, 400, origin);
    if (!(await signedHistory(env, qid, messages))) return json({ error: 'This conversation could not be verified. Clear it and ask again.', code: 'sig' }, 400, origin);

    if (!(await relayUrl(env))) return json({ error: 'The question server is offline right now. Please try again later.', code: 'offline' }, 503, origin);
    const model = await getModel(env);
    if (!model) return json({ error: 'The AI gateway is not accepting the shared key right now (status ' + (modelErr || 'unknown') + '). Please tell the site owner.', code: 'gateway' }, 502, origin);
    if (Math.random() < 0.01) ec.waitUntil(sweep(env));
    const over = q => q.all.used > q.all.limit ? 'all' : q.net.used > q.net.limit ? 'net' : q.ip.used > q.ip.limit ? 'ip' : '';
    const MSG = { all: 'The shared daily limit for everyone has been reached. It resets at 09:00 KST.',
      net: 'Your network (the same Wi-Fi or connection) has used its daily limit. It resets at 09:00 KST.',
      ip: 'You have used all your questions for today. It resets at 09:00 KST.' };
    who = await admit(env, who);
    const pre = await usage(env, who);
    const full = pre.all.used >= pre.all.limit ? 'all' : pre.net.used >= pre.net.limit ? 'net' : pre.ip.used >= pre.ip.limit ? 'ip' : '';
    if (full) return json({ error: MSG[full], code: full, quota: pre }, 429, origin);
    const quota = await bump(env, who);
    const o = over(quota);
    if (o) { await refund(env, who); return json({ error: MSG[o], code: o, quota }, 429, origin); }

    const msgs = messages.map((m, i) => ({ role: m.role, content: i ? m.content : `Question from the answer key:\n"""\nChapter: ${chapterOf(qid)}\n${ctx}\n"""\n\nMy question: ${m.content}` }));
    const up = await gw(env, '/claude/v1/messages', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'anthropic-version': '2023-06-01' },
      body: JSON.stringify({ model, max_tokens: MAX_TOKENS, stream: true, system: [{ type: 'text', text: notes, cache_control: { type: 'ephemeral' } }, { type: 'text', text: (body?.len === 'long' ? LEN_LONG : LEN_SHORT) + (ALANG[body?.lang] ? ' ' + ALANG[body?.lang] : '') }], messages: msgs }),
    });
    const qh = { 'x-quota': JSON.stringify(quota) };
    if (!up) { await refund(env, who); return json({ error: 'The question server is offline right now. Please try again later.', code: 'offline' }, 503, origin, qh); }
    if (!up.ok) {
      await refund(env, who);
      console.error('gateway', up.status, (await up.text()).slice(0, 300));
      const busy = up.status === 429 || up.status >= 500;
      return json({ error: busy ? 'The AI service is busy right now. Try again in a minute.' : `The AI gateway refused the request (status ${up.status}). Please tell the site owner.`, code: 'gateway', status: up.status }, 502, origin, qh);
    }
    ec.waitUntil(countAsk(env, qid, messages.length === 1));
    const h = new Headers({ ...cors(origin), ...qh });
    h.set('content-type', up.headers.get('content-type') || 'text/event-stream');
    h.set('cache-control', 'no-store');
    return new Response(signStream(env, qid, up.body), { status: 200, headers: h });
  },
};
