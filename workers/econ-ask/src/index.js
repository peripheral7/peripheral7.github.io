// econ-ask — Econ2 Exam3 해설 페이지의 Ask 질문을 BAZE 게이트웨이로 넘기는 프록시.
// 키(BAZE_API_KEY)는 Worker 시크릿에만 있다. 시스템 프롬프트(notes/*.md, 공개 저장소에 없음 — 워커에 묶여 배포)를 붙이고
// 문항 내용(answers.html)은 서버가 사이트에서 직접 읽어 붙이고, 페이지는 문항 id 와 학생 질문만 보낸다. 이전 답변은 서버 서명으로 확인한다.
//  GET  /status  {ready, model, quota:{ip:{used,limit}, all:{used,limit}}}
//  POST /ask     {qid, pass, messages:[{role, content, sig?}]} → Anthropic Messages SSE + 끝에 econ_sig 이벤트
//  POST /relay/register  {url} (X-Relay-Key) — 이 Worker 는 KHU 키의 IP 허용 목록에 없어 게이트웨이를 직접 못 부른다.
//       그래서 허용된 PC 에서 relay/relay.mjs 가 빠른 터널을 열고 주소를 여기에 알린다. 게이트웨이 호출은 그 터널을 거친다.
//  암호: vars PASS / PASS_UNTIL(이 시각 이후 거절). 페이지에는 기본값으로 미리 들어 있다.

import NOTES_EXAM3 from '../notes/exam3.md';
import NOTES_FINAL from '../notes/final.md';

const SITE = 'https://peripheral7.github.io/econ2/exam3/';
const ORIGINS = new Set(['https://peripheral7.github.io', 'http://127.0.0.1:8765', 'http://localhost:3000']);
const CHAPTER = { t1: 'Ch35', t2: 'Ch31', t3: 'Ch32' };
// 질문을 받는 페이지들: 페이지는 page 이름만 보내고, 서버가 그 페이지의 문항(HTML)을 읽고 그 페이지의 노트를 붙인다.
const PAGES = {
  exam3: { base: SITE, file: 'answers.html', re: /^t[123]-q\d{1,2}(-\d)?$/, ch: CHAPTER, notes: NOTES_EXAM3 },   // -1, -2: sub-questions placed after a question (O/X sets, added problems)
  final: { base: 'https://peripheral7.github.io/study/final/', file: 'index.html', re: /^(bf|ia)-q\d{1,3}(-\d)?$/, ch: { bf: 'Business Finance', ia: 'Investment Analysis' }, notes: NOTES_FINAL },
};
const chapterOf = qid => { const k = qid.split('-')[0]; for (const P of Object.values(PAGES)) if (P.ch[k]) return P.ch[k]; return ''; };
const Q_MAX = 1500, A_MAX = 8000, TURNS_MAX = 13, TOTAL_MAX = 30000, MAX_TOKENS = 2000;
// 한도 = 전체 기간 누적(하루마다 초기화하지 않음, 12-07 사용자 지정; 그 전 날짜별 사용량도 합산해 옮김).
// 개인 = 서버가 서명해 준 브라우저 id 기준 — 학교·기숙사 와이파이처럼 여럿이 한 IP 를 써도 각자 센다.
// 같은 IP(네트워크) 한도는 남용 상한으로만 둔다(학교 와이파이는 학생 여럿이 한 IP 를 쓰므로 넉넉히).
// newId = 한 네트워크에서 하루에 새로 받을 수 있는 브라우저 id 수(저장소를 지워 한도를 되살리는 것을 막는 상한, 이것만 하루 단위)
const LIM = { me: 60, net: 1200, all: 1500, newId: 600 };
const lim = () => LIM;
// 답변 길이(페이지의 짧게/자세히): 노트(캐시) 뒤에 붙는 짧은 지시. 기본은 짧게.
// 형식 규칙을 지시 맨 끝에 한 번 더(2026-12-15: GPT 답이 LaTeX·한 문단으로 와서 화면에 \\times, {,} 가 그대로 보였다)
const FORMAT = "Format: first line = the conclusion in **bold**. Then one short sentence per line (one step of a calculation or one link of a causal chain per line), never a paragraph. Plain text only: no LaTeX, no $ signs around formulas, no \\times or \\frac; write ×, ÷, −, ^ and _ directly, and money as $1,234,000.";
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
  // 누적 한도 기록(tall:·tid:·tip:)은 날짜가 없어 여기서 지우지 않는다 — 질문 기간(PASS_UNTIL)이 끝나면 브라우저·네트워크 해시 기록만 지운다.
  const ended = Date.parse(env.PASS_UNTIL || '') < Date.now();
  return env.DB.batch([
    env.DB.prepare("DELETE FROM quota WHERE k NOT LIKE 't%' AND substr(k, instr(k, ':') + 1, 10) < ?1").bind(old),
    ...(ended ? [env.DB.prepare("DELETE FROM quota WHERE k LIKE 'tid:%' OR k LIKE 'tip:%'")] : []),
  ]).catch(e => console.error('sweep', e.message)); };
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

// GPT(OpenAI chat/completions SSE) 응답을 Claude Messages SSE 모양으로 바꾼다 → 페이지와 signStream 은 한 가지 형식만 읽으면 된다.
const OAI_STOP = { stop: 'end_turn', length: 'max_tokens', content_filter: 'refusal' };
function oaiToClaude(body) {
  const dec = new TextDecoder();
  let buf = '', ended = false;
  const ev = (ctl, o) => ctl.enqueue(enc.encode('event: ' + o.type + '\ndata: ' + JSON.stringify(o) + '\n\n'));
  return body.pipeThrough(new TransformStream({
    start(ctl) { ev(ctl, { type: 'message_start', message: { role: 'assistant', content: [] } }); },
    transform(chunk, ctl) {
      buf += dec.decode(chunk, { stream: true }).replace(/\r\n/g, '\n');
      let i;
      while ((i = buf.indexOf('\n')) >= 0) {
        const line = buf.slice(0, i).trim(); buf = buf.slice(i + 1);
        if (!line.startsWith('data:')) continue;
        const data = line.slice(5).trim();
        if (data === '[DONE]') { if (!ended) { ended = true; ev(ctl, { type: 'message_stop' }); } continue; }
        let j; try { j = JSON.parse(data); } catch { continue; }
        if (j.error) { ev(ctl, { type: 'error', error: { message: String(j.error.message || j.error) } }); continue; }
        const c = j.choices?.[0];
        if (c?.delta?.content) ev(ctl, { type: 'content_block_delta', index: 0, delta: { type: 'text_delta', text: c.delta.content } });
        if (c?.finish_reason) ev(ctl, { type: 'message_delta', delta: { stop_reason: OAI_STOP[c.finish_reason] || c.finish_reason } });
      }
    },
    flush(ctl) { if (!ended) ev(ctl, { type: 'message_stop' }); },
  }));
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
// 한도는 누적 키(tall:·tid:·tip:)로 센다. 날짜별 키(all:·id:·ip:)도 함께 올려 날짜별 통계(rollup)에 쓴다.
const tkeys = who => ['tall:', 'tid:' + who.me, 'tip:' + who.net];
const qkeys = (d, who) => ['all:' + d, 'id:' + d + ':' + who.me, 'ip:' + d + ':' + who.net];
async function usage(env, who) {
  const [ka, km, kn] = tkeys(who), L = lim(env);
  const rows = (await env.DB.prepare('SELECT k, n FROM quota WHERE k IN (?1, ?2, ?3)').bind(ka, km, kn).all()).results || [];
  const get = k => rows.find(r => r.k === k)?.n || 0;
  return { ip: { used: get(km), limit: L.me }, net: { used: get(kn), limit: L.net }, all: { used: get(ka), limit: L.all } };
}
async function refund(env, who) {
  await env.DB.batch([...tkeys(who), ...qkeys(today(), who)].map(k => env.DB.prepare('UPDATE quota SET n = MAX(n - 1, 0) WHERE k = ?1').bind(k)));
}
async function bump(env, who) {
  const up = k => env.DB.prepare('INSERT INTO quota (k, n) VALUES (?1, 1) ON CONFLICT(k) DO UPDATE SET n = n + 1 RETURNING n').bind(k).first('n');
  const [all, me, net] = await Promise.all([...tkeys(who), ...qkeys(today(), who)].map(up)), L = lim(env);
  return { ip: { used: me, limit: L.me }, net: { used: net, limit: L.net }, all: { used: all, limit: L.all } };
}

// 어떤 문항을 어려워하는지: 문항·날짜별 질문 수만 센다(질문 내용·IP 는 남기지 않음). n = 보낸 질문 수, t = 새로 시작한 대화 수.
// 시간대별: 과목·시(UTC)별 질문 수만(누가 했는지는 없음). 사람·네트워크별: 한도 기록과 같은 해시로 'pn:날짜:사람:네트워크:과목' 을 세고 이틀 뒤 함께 지운다.
const subjectOf = qid => ({ t: 'Econ2', bf: 'BF', ia: 'IA' })[qid.startsWith('t') ? 't' : qid.split('-')[0]] || '?';
function countAsk(env, qid, isNew, who) {
  const d = today(), h = new Date().toISOString().slice(0, 13), s = subjectOf(qid);
  return env.DB.batch([
    env.DB.prepare('INSERT INTO asks (qid, d, n, t) VALUES (?1, ?2, 1, ?3) ON CONFLICT(qid, d) DO UPDATE SET n = n + 1, t = t + ?3').bind(qid, d, isNew ? 1 : 0),
    env.DB.prepare('INSERT INTO hourly (h, s, n) VALUES (?1, ?2, 1) ON CONFLICT(h, s) DO UPDATE SET n = n + 1').bind(h, s),
    env.DB.prepare('INSERT INTO quota (k, n) VALUES (?1, 1) ON CONFLICT(k) DO UPDATE SET n = n + 1').bind(`pn:${d}:${who.me}:${who.net}:${s}`),
  ]).catch(e => console.error('count', e.message));
}
function titles(html) {
  const out = {};
  for (const m of html.matchAll(/<article class="q" id="((?:t[123]|bf|ia)-q\d+)"[\s\S]*?<span class="qn">([^<]*)<\/span><span class="qt">([\s\S]*?)<\/span>/g)) out[m[1]] = { n: m[2].trim(), t: ent(m[3].replace(/<[^>]+>/g, '')).trim() };
  return out;
}
const STATS_PAGE = `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">
<title>Ask 사용 통계</title>
<style>body{font:15px/1.5 system-ui,sans-serif;margin:24px auto;max-width:920px;padding:0 16px;color:#1b1b1b}h1{font-size:20px;margin-bottom:4px}
h2{font-size:16px;margin:28px 0 4px;padding-top:12px;border-top:1px solid #1b1b1b}
form{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0}input,select,button{font:inherit;padding:6px 10px;border:1px solid #1b1b1b;background:#fff;border-radius:0}button{background:#1b1b1b;color:#fff}
table{width:100%;border-collapse:collapse;margin-top:8px;font-variant-numeric:tabular-nums}th,td{padding:5px 8px;border-bottom:1px solid #e2e2e2;text-align:left}td.r,th.r{text-align:right}th{font-weight:600;font-size:13px;color:#6b6b6b}
.bar{height:8px;background:#7a1f1f;display:inline-block;vertical-align:middle}.m{color:#6b6b6b;font-size:13px;margin:2px 0}
.cards{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}.card{flex:1 1 150px;border:1px solid #e2e2e2;padding:10px 12px}.card b{display:block;font-size:22px}
.tabs{display:flex;gap:6px;margin-top:8px}.tabs button{background:#fff;color:#1b1b1b;padding:3px 10px}.tabs button[aria-pressed=true]{background:#1b1b1b;color:#fff}</style>
<h1>Ask 사용 통계</h1><p class="m">Econ2 · IA · BF 를 합친 수치입니다. 질문 내용과 IP 는 남기지 않고 횟수만 셉니다. 날짜는 한도 초기화와 같은 09:00 KST 부터 다음 날 09:00 까지.</p>
<form id="f"><input type="password" name="k" placeholder="통계 키" autocomplete="current-password" required>
<select name="days"><option value="1">오늘</option><option value="7">최근 7일</option><option value="30">최근 30일</option><option value="0" selected>전체</option></select><button>보기</button></form>
<p id="s" class="m"></p>
<div id="out" hidden>
<h2>과목별</h2><div class="cards" id="subj"></div>
<h2>날짜별</h2><p class="m">사람 = 질문한 브라우저 수, 네트워크 = 서로 다른 인터넷 연결 수(2026-12-06 부터).</p><table id="day"><thead></thead><tbody></tbody></table>
<h2>시간대별 (한국 시각)</h2><p class="m">고른 기간 동안 각 시간대에 들어온 질문 수의 합(2026-12-06 저녁부터).</p><table id="hour"><thead></thead><tbody></tbody></table>
<h2>사람 · 네트워크별</h2><p class="m">최근 이틀만 남습니다(그 뒤 지움). P·N 번호는 그날 안에서만 같은 사람·연결을 뜻하고 날이 바뀌면 다시 매깁니다. 2026-12-06 저녁부터.</p>
<div class="tabs" id="pd"></div><div id="pp"></div>
<h2>문항별</h2><div class="tabs" id="is"></div><table id="item"><thead></thead><tbody></tbody></table>
</div>
<script>
const SUBJ=['Econ2','IA','BF'],$=id=>document.getElementById(id),f=$('f'),s=$('s');
const el=(tag,txt,cls)=>{const e=document.createElement(tag);if(txt!=null)e.textContent=txt;if(cls)e.className=cls;return e};
const bar=(n,max,w)=>{const b=el('span',null,'bar');b.style.width=Math.round(n/Math.max(1,max)*(w||140))+'px';return b};
function table(t,head,rows){const th=t.querySelector('thead'),tb=t.querySelector('tbody');th.innerHTML='';tb.innerHTML='';
  const hr=el('tr');head.forEach(h=>{const c=el('th',h[0]);if(h[1])c.className='r';hr.append(c)});th.append(hr);
  rows.forEach(r=>{const tr=el('tr');r.forEach((v,k)=>{const c=el('td');if(v instanceof Node)c.append(v);else c.textContent=v;if(head[k]&&head[k][1])c.className='r';tr.append(c)});tb.append(tr)})}
function tabs(box,list,cur,on){box.innerHTML='';list.forEach(x=>{const b=el('button',x[1]);b.type='button';b.setAttribute('aria-pressed',String(x[0]===cur));b.onclick=()=>on(x[0]);box.append(b)})}
let J=null;
function people(d){const D=J.people.find(x=>x.d===d);tabs($('pd'),J.people.map(x=>[x.d,x.d]),d,people);const box=$('pp');box.innerHTML='';if(!D){box.append(el('p','기록 없음','m'));return}
  const nt=el('table');nt.innerHTML='<thead></thead><tbody></tbody>';const mx=Math.max(...D.nets.map(x=>x.n));
  table(nt,[['네트워크'],['사람',1],['질문',1],['']],D.nets.map(x=>[x.id,x.people,x.n,bar(x.n,mx)]));
  const pt=el('table');pt.innerHTML='<thead></thead><tbody></tbody>';const mp=Math.max(...D.people.map(x=>x.n));
  table(pt,[['사람'],['네트워크'],...SUBJ.map(x=>[x,1]),['합계',1],['']],D.people.map(x=>[x.id+(x.anon?' *':''),x.net,...SUBJ.map(k=>x.by[k]||''),x.n,bar(x.n,mp)]));
  box.append(el('p','네트워크 '+D.nets.length+'개 · 사람 '+D.people.length+'명','m'),nt,pt);
  if(D.people.some(x=>x.anon))box.append(el('p','* 브라우저 번호가 없어 네트워크 단위로 센 경우(새 번호 상한을 넘었거나 저장소가 막힌 브라우저).','m'))}
function items(sj){tabs($('is'),[['','전체'],...SUBJ.map(x=>[x,x])],sj,items);const rows=J.items.filter(x=>!sj||x.s===sj),mx=Math.max(1,...rows.map(x=>x.n));
  table($('item'),[['#'],['과목'],['문항'],['대화',1],['질문',1],['']],rows.map((x,i)=>[i+1,x.s,'Q'+x.no+'  '+x.title,x.t,x.n,bar(x.n,mx)]))}
f.k.value=sessionStorage.getItem('sk')||'';
f.onsubmit=async e=>{e.preventDefault();s.textContent='불러오는 중…';
  const r=await fetch('/stats.json?days='+f.days.value,{headers:{'x-stats-key':f.k.value}});
  if(!r.ok){s.textContent=r.status===403?'키가 맞지 않습니다.':'오류 '+r.status;$('out').hidden=true;return}
  sessionStorage.setItem('sk',f.k.value);J=await r.json();
  s.textContent=(J.days===1?'오늘':J.days?'최근 '+J.days+'일':'전체 기간')+' · 질문 '+J.total+'회 · 대화 '+J.threads+'개';
  const sb=$('subj');sb.innerHTML='';SUBJ.forEach(k=>{const x=J.subjects.find(y=>y.s===k)||{n:0,t:0,items:0};const c=el('div',null,'card');c.append(el('span',k,'m'),el('b',x.n+'회'),el('span','대화 '+x.t+' · 문항 '+x.items+'개','m'));sb.append(c)});
  const md=Math.max(1,...J.daily.map(x=>x.n));
  table($('day'),[['날짜'],...SUBJ.map(x=>[x,1]),['질문',1],['대화',1],['사람',1],['네트워크',1],['']],J.daily.map(x=>[x.d,...SUBJ.map(k=>x.by[k]||''),x.n,x.t,x.users==null?'–':x.users,x.nets==null?'–':x.nets,bar(x.n,md,100)]));
  const mh=Math.max(1,...J.hours.map(x=>x.n));
  table($('hour'),[['시'],...SUBJ.map(x=>[x,1]),['합계',1],['']],J.hours.map(x=>[String(x.h).padStart(2,'0')+':00',...SUBJ.map(k=>x.by[k]||''),x.n||'',bar(x.n,mh,200)]));
  if(J.people.length)people(J.people[0].d);else{$('pd').innerHTML='';$('pp').innerHTML='';$('pp').append(el('p','아직 기록 없음','m'))}
  items('');$('out').hidden=false};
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
      return json({ ready: true, model, gpt: env.GPT_MODEL || '', quota, ...(issued ? { cid: issued } : {}), passUntil: ps.until, passExpired: ps.expired, offline: !relay, ...(relay && !model ? { error: 'gateway_unavailable', status: modelErr } : {}) }, 200, origin);
    }
    if (pathname === '/stats' && req.method === 'GET') return new Response(STATS_PAGE, { headers: { 'content-type': 'text/html; charset=utf-8', 'x-robots-tag': 'noindex', 'cache-control': 'no-store',
      'content-security-policy': "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; connect-src 'self'; form-action 'none'; frame-ancestors 'none'; base-uri 'none'",
      'x-content-type-options': 'nosniff', 'referrer-policy': 'no-referrer' } });
    if (pathname === '/stats.json' && req.method === 'GET') {
      if (env.LIMIT && !(await env.LIMIT.limit({ key: 'stats:' + ip })).success) return json({ error: 'slow down' }, 429, origin);
      if (!same(req.headers.get('x-stats-key'), env.STATS_KEY)) return json({ error: 'forbidden' }, 403, origin);
      const days = Math.max(0, Math.min(365, parseInt(new URL(req.url).searchParams.get('days') || '0', 10) || 0));
      const since = days ? new Date(Date.now() - (days - 1) * 864e5).toISOString().slice(0, 10) : '0000';
      const all = async (q, ...b) => (await env.DB.prepare(q).bind(...b).all()).results || [];
      const tt = Object.assign({}, ...(await Promise.all(Object.values(PAGES).map(P => site(P.base + P.file).then(titles)))));
      const items = (await all('SELECT qid, SUM(n) AS n, SUM(t) AS t FROM asks WHERE d >= ?1 GROUP BY qid ORDER BY n DESC, t DESC', since))
        .map(r => ({ s: subjectOf(r.qid), no: tt[r.qid]?.n || r.qid.split('-q')[1], title: tt[r.qid]?.t || '', n: r.n, t: r.t }));
      // 과목별 합계
      const subj = {};
      for (const r of items) { const o = subj[r.s] ??= { s: r.s, n: 0, t: 0, items: 0 }; o.n += r.n; o.t += r.t; o.items++; }
      // 날짜별(과목별 질문 수 + 그날 사람·네트워크 수)
      await rollup(env).catch(e => console.error('rollup', e.message));   // 오늘 것까지 최신으로
      const dmap = {};
      for (const r of await all('SELECT d, qid, n, t FROM asks WHERE d >= ?1', since)) { const o = dmap[r.d] ??= { d: r.d, n: 0, t: 0, by: {} }; o.n += r.n; o.t += r.t; o.by[subjectOf(r.qid)] = (o.by[subjectOf(r.qid)] || 0) + r.n; }
      for (const r of await all('SELECT d, users, nets FROM daily WHERE d >= ?1', since)) Object.assign(dmap[r.d] ??= { d: r.d, n: 0, t: 0, by: {} }, { users: r.users, nets: r.nets });
      const daily = Object.values(dmap).sort((a, b) => b.d.localeCompare(a.d));
      // 시간대별: 한국 시각 0–23시, 과목별
      const hours = Array.from({ length: 24 }, (_, k) => ({ h: k, n: 0, by: {} }));
      for (const r of await all('SELECT h, s, n FROM hourly WHERE h >= ?1', since)) { const o = hours[(+r.h.slice(11, 13) + 9) % 24]; o.n += r.n; o.by[r.s] = (o.by[r.s] || 0) + r.n; }
      // 사람·네트워크별(최근 이틀만 남음): 해시 대신 그날 안에서만 통하는 P1·N1 이름으로
      const pdays = {};
      for (const r of await all("SELECT k, n FROM quota WHERE k LIKE 'pn:%'")) {
        const [, d, me, net, s] = r.k.split(':'); const D = pdays[d] ??= { d, p: {}, nt: {} };
        const P = D.p[me] ??= { me, net, n: 0, by: {}, anon: me === net }; P.n += r.n; P.by[s] = (P.by[s] || 0) + r.n;
        const N = D.nt[net] ??= { net, n: 0, ppl: new Set() }; N.n += r.n; N.ppl.add(me);
      }
      const people = Object.values(pdays).sort((a, b) => b.d.localeCompare(a.d)).map(D => {
        const nets = Object.values(D.nt).sort((a, b) => b.n - a.n), nl = Object.fromEntries(nets.map((x, k) => [x.net, 'N' + (k + 1)]));
        return { d: D.d, nets: nets.map(x => ({ id: nl[x.net], n: x.n, people: x.ppl.size })),
          people: Object.values(D.p).sort((a, b) => b.n - a.n).map((x, k) => ({ id: 'P' + (k + 1), net: nl[x.net], n: x.n, by: x.by, anon: x.anon })) };
      });
      return json({ days, total: items.reduce((a, r) => a + r.n, 0), threads: items.reduce((a, r) => a + r.t, 0), subjects: Object.values(subj), daily, hours, people, items }, 200, origin, { 'cache-control': 'no-store' });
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
    const page = await site(PG.base + PG.file), notes = PG.notes;
    const ctx = questionText(page, qid);
    if (!ctx || !notes) return json({ error: 'Unknown question.' }, 400, origin);
    if (!(await signedHistory(env, qid, messages))) return json({ error: 'This conversation could not be verified. Clear it and ask again.', code: 'sig' }, 400, origin);

    if (!(await relayUrl(env))) return json({ error: 'The question server is offline right now. Please try again later.', code: 'offline' }, 503, origin);
    const model = await getModel(env);
    if (!model) return json({ error: 'The AI gateway is not accepting the shared key right now (status ' + (modelErr || 'unknown') + '). Please tell the site owner.', code: 'gateway' }, 502, origin);
    if (Math.random() < 0.01) ec.waitUntil(sweep(env));
    const over = q => q.all.used > q.all.limit ? 'all' : q.net.used > q.net.limit ? 'net' : q.ip.used > q.ip.limit ? 'ip' : '';
    const MSG = { all: 'The shared limit for everyone has been reached for this question period.',
      net: 'Your network (the same Wi-Fi or connection) has used its limit for this question period.',
      ip: 'You have used all your questions for this question period.' };
    who = await admit(env, who);
    const pre = await usage(env, who);
    const full = pre.all.used >= pre.all.limit ? 'all' : pre.net.used >= pre.net.limit ? 'net' : pre.ip.used >= pre.ip.limit ? 'ip' : '';
    if (full) return json({ error: MSG[full], code: full, quota: pre }, 429, origin);
    const quota = await bump(env, who);
    const o = over(quota);
    if (o) { await refund(env, who); return json({ error: MSG[o], code: o, quota }, 429, origin); }

    const msgs = messages.map((m, i) => ({ role: m.role, content: i ? m.content : `Question from the answer key:\n"""\nChapter: ${chapterOf(qid)}\n${ctx}\n"""\n\nMy question: ${m.content}` }));
    const howTo = (body?.len === 'long' ? LEN_LONG : LEN_SHORT) + (ALANG[body?.lang] ? ' ' + ALANG[body?.lang] : '') + ' ' + FORMAT;
    // 설정에서 GPT 를 고르면 같은 노트·지시로 OpenAI 형식 경로에 보낸다(한도는 Claude 와 함께 셈). 추론은 짧게(low), 추론 토큰도 한도에 들어가므로 넉넉히.
    const gpt = body?.prov === 'gpt' && env.GPT_MODEL ? env.GPT_MODEL : '';
    const up = gpt
      ? await gw(env, '/chat/completions/', {
        method: 'POST',
        headers: { 'content-type': 'application/json', authorization: 'Bearer ' + env.BAZE_API_KEY },
        body: JSON.stringify({ model: gpt, stream: true, max_completion_tokens: 8000, reasoning_effort: 'low', messages: [{ role: 'system', content: notes + '\n\n' + howTo }, ...msgs] }),
      })
      : await gw(env, '/claude/v1/messages', {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'anthropic-version': '2023-06-01' },
        body: JSON.stringify({ model, max_tokens: MAX_TOKENS, stream: true, system: [{ type: 'text', text: notes, cache_control: { type: 'ephemeral' } }, { type: 'text', text: howTo }], messages: msgs }),
      });
    const qh = { 'x-quota': JSON.stringify(quota) };
    if (!up) { await refund(env, who); return json({ error: 'The question server is offline right now. Please try again later.', code: 'offline' }, 503, origin, qh); }
    if (!up.ok) {
      await refund(env, who);
      console.error('gateway', up.status, (await up.text()).slice(0, 300));
      const busy = up.status === 429 || up.status >= 500;
      return json({ error: busy ? 'The AI service is busy right now. Try again in a minute.' : `The AI gateway refused the request (status ${up.status}). Please tell the site owner.`, code: 'gateway', status: up.status }, 502, origin, qh);
    }
    ec.waitUntil(countAsk(env, qid, messages.length === 1, who));
    const h = new Headers({ ...cors(origin), ...qh });
    h.set('content-type', gpt ? 'text/event-stream' : (up.headers.get('content-type') || 'text/event-stream'));
    h.set('cache-control', 'no-store');
    return new Response(signStream(env, qid, gpt ? oaiToClaude(up.body) : up.body), { status: 200, headers: h });
  },
};
