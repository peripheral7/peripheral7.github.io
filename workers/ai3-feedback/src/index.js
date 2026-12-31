// ai3-feedback: 에세이 글 끝의 의견을 받고, 글쓴이만 보는 목록을 보여 준다.
//  PUT    /feedback/<id>  {vote, body, mail?, agree?}   같은 id 는 고쳐 씀
//  DELETE /feedback/<id>
//  GET    /               목록 화면(내용 없음)
//  GET    /list           x-inbox-key 가 맞을 때만
// 저장: 고른 단추, 글, 시각, 동의한 사람의 메일 주소(MAIL_DAYS 뒤 지움). IP 는 저장하지 않는다. 하루 한도용으로 날마다 바뀌는 소금을 섞은 해시만 두고, 다음 날 첫 의견이 올 때 지운다.
// 같은 네트워크에서 AGAIN 안에 단추만 여러 번 누르면 마지막 것만 남긴다. 글이나 메일이 있는 의견은 지우지 않는다.
import PAGE from './inbox.html';

const ORIGIN = 'https://peripheral7.github.io';
const ID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
const BODY_MAX = 1000, REQ_MAX = 8000, DAY_MAX = 500, NET_MAX = 150, LIST_MAX = 500, KEY_MIN = 10, AGAIN = 6e4;
const DAY = 864e5, MAIL_DAYS = 30, MAIL = /^[^\s@<>"',;:]{1,64}@[^\s@<>"',;:]{1,185}\.[^\s@<>"',;:.]{2,}$/;

const cors = { 'Access-Control-Allow-Origin': ORIGIN, 'Access-Control-Allow-Methods': 'PUT, DELETE, OPTIONS', 'Access-Control-Allow-Headers': 'content-type', 'Access-Control-Max-Age': '86400' };
const json = (o, status = 200, head = {}) => new Response(JSON.stringify(o), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff', ...head } });

const hex = async s => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))].map(x => x.toString(16).padStart(2, '0')).join('');
// IPv6 는 한 집이 /64 를 통째로 쓰므로 앞 네 마디만
function net(ip) {
  if (!ip.includes(':')) return ip;
  const [h, t = ''] = ip.split('::'), a = h ? h.split(':') : [], b = t ? t.split(':') : [];
  return (ip.includes('::') ? [...a, ...Array(Math.max(0, 8 - a.length - b.length)).fill('0'), ...b] : a).slice(0, 4).map(x => parseInt(x, 16).toString(16)).join(':');
}
// 한 네트워크가 하루에 새로 남길 수 있는 수. 넘으면 '', 아니면 그 네트워크의 해시
async function room(env, ip) {
  const d = new Date().toISOString().slice(0, 10), Q = env.DB;
  const [, , s] = await Q.batch([
    Q.prepare('DELETE FROM quota WHERE d <> ?1').bind(d),
    Q.prepare("INSERT INTO quota (k, d, salt) VALUES ('salt', ?1, ?2) ON CONFLICT DO NOTHING").bind(d, crypto.randomUUID()),
    Q.prepare("SELECT salt FROM quota WHERE k = 'salt' AND d = ?1").bind(d),
  ]);
  const k = await hex(s.results[0].salt + net(ip));
  const r = await Q.prepare('INSERT INTO quota (k, d, n) VALUES (?1, ?2, 1) ON CONFLICT(k, d) DO UPDATE SET n = n + 1 WHERE n < ?3').bind(k, d, NET_MAX).run();
  return r.meta.changes ? k : '';
}
// 방금 같은 네트워크가 남긴 단추만 누른 의견을 지우고, 이번 것을 마지막으로 적는다. 글이나 메일이 있거나 AGAIN 이 지나면 해시와 의견 id 의 연결을 지운다
async function last(env, k, id, now, bare) {
  const d = new Date(now).toISOString().slice(0, 10), Q = env.DB; k = 'last:' + k;
  await Q.batch([
    Q.prepare("DELETE FROM feedback WHERE body = '' AND mail = '' AND id <> ?1 AND id = (SELECT salt FROM quota WHERE k = ?2 AND n > ?3)").bind(id, k, now - AGAIN),
    Q.prepare("DELETE FROM quota WHERE k LIKE 'last:%' AND (n <= ?1 OR salt = ?2)").bind(now - AGAIN, id),
    ...(k !== 'last:' && bare ? [Q.prepare('INSERT INTO quota (k, d, n, salt) VALUES (?1, ?2, ?3, ?4) ON CONFLICT(k, d) DO UPDATE SET n = excluded.n, salt = excluded.salt').bind(k, d, now, id)] : []),
  ]);
}
// 한도를 넘는 순간 읽기를 멈춘다. 넘으면 null
async function read(req) {
  if (+req.headers.get('content-length') > REQ_MAX) return null;
  if (!req.body) return '';
  const rd = req.body.getReader(), dec = new TextDecoder(); let n = 0, s = '';
  for (;;) {
    const { done, value } = await rd.read();
    if (done) return s + dec.decode();
    if ((n += value.byteLength) > REQ_MAX) { await rd.cancel(); return null; }
    s += dec.decode(value, { stream: true });
  }
}

async function same(a, b) {
  const h = async s => new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)));
  const [x, y] = await Promise.all([h(a), h(b)]);
  let d = 0; for (let i = 0; i < x.length; i++) d |= x[i] ^ y[i];
  return d === 0;
}

// 메일 주소가 저장되기 전에 알람부터 맞춘다. 울리면 기한이 지난 주소를 지우고 다음 주소에 맞춰 다시 건다
export class Cleaner {
  constructor(state, env) { this.store = state.storage; this.db = env.DB; }
  async fetch() {
    if (await this.store.getAlarm() === null) await this.store.setAlarm(Date.now() + MAIL_DAYS * DAY);
    return new Response('ok');
  }
  async alarm() {
    await this.db.prepare("UPDATE feedback SET mail = '' WHERE mail <> '' AND t <= ?1").bind(Date.now() - MAIL_DAYS * DAY).run();
    const r = await this.db.prepare("SELECT MIN(t) AS t FROM feedback WHERE mail <> ''").first();
    if (r?.t) await this.store.setAlarm(r.t + MAIL_DAYS * DAY);
  }
}

export default {
  async fetch(req, env) {
    const { pathname } = new URL(req.url);
    const ip = req.headers.get('CF-Connecting-IP') || 'x';

    if (pathname === '/' && req.method === 'GET') return new Response(PAGE, { headers: {
      'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'x-robots-tag': 'noindex', 'x-content-type-options': 'nosniff', 'referrer-policy': 'no-referrer',
      'content-security-policy': "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline' https://cdn.jsdelivr.net; font-src https://cdn.jsdelivr.net; connect-src 'self'; form-action 'none'; frame-ancestors 'none'; base-uri 'none'" } });

    if (pathname === '/list' && req.method === 'GET') {
      if (!(await env.LIMIT.limit({ key: 'list:' + ip })).success) return json({ error: 'slow down' }, 429);
      const key = env.INBOX_KEY || '';
      if (key.length < KEY_MIN) return json({ error: 'no key' }, 503);
      if (!(await same(req.headers.get('x-inbox-key') || '', encodeURIComponent(key)))) return json({ error: 'forbidden' }, 403);
      const [n, r] = await env.DB.batch([
        env.DB.prepare("SELECT COALESCE(SUM(vote = 'good'), 0) AS good, COALESCE(SUM(vote = 'bad'), 0) AS bad, COALESCE(SUM(body <> ''), 0) AS written FROM feedback"),
        env.DB.prepare('SELECT vote, body, t, mail FROM feedback ORDER BY t DESC LIMIT ?1').bind(LIST_MAX),
      ]);
      return json({ ...n.results[0], items: r.results });
    }

    const m = pathname.match(/^\/feedback\/([^/]+)$/);
    if (!m) return json({ error: 'not found' }, 404);
    if (req.headers.get('Origin') !== ORIGIN) return json({ error: 'origin' }, 403);
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    if (!ID.test(m[1])) return json({ error: 'bad id' }, 400, cors);
    if (!(await env.LIMIT.limit({ key: 'send:' + ip })).success) return json({ error: 'slow down' }, 429, cors);

    if (req.method === 'DELETE') {
      await env.DB.prepare('DELETE FROM feedback WHERE id = ?1').bind(m[1]).run();
      return json({ ok: true }, 200, cors);
    }
    if (req.method !== 'PUT') return json({ error: 'method' }, 405, cors);

    const raw = await read(req);
    if (raw === null) return json({ error: 'too long' }, 413, cors);
    let b; try { b = JSON.parse(raw); } catch { return json({ error: 'bad json' }, 400, cors); }
    const vote = b?.vote, body = typeof b?.body === 'string' ? b.body.trim() : '', mail = typeof b?.mail === 'string' ? b.mail.trim() : '';
    if (vote !== 'good' && vote !== 'bad') return json({ error: 'bad vote' }, 400, cors);
    if (body.length > BODY_MAX) return json({ error: 'too long' }, 413, cors);
    if (mail && (!MAIL.test(mail) || b.agree !== true)) return json({ error: 'bad mail' }, 400, cors);
    const old = await env.DB.prepare('SELECT 1 FROM feedback WHERE id = ?1').bind(m[1]).first(), from = old ? '' : await room(env, ip);
    if (!old && !from) return json({ error: 'full' }, 429, cors);
    if (mail && !(await env.CLEAN.get(env.CLEAN.idFromName('mail')).fetch('https://clean/')).ok) return json({ error: 'clean' }, 503, cors);
    // 하루 새 의견 상한. 이미 있는 id 를 고치는 것은 막지 않는다
    const now = Date.now();
    const r = await env.DB.prepare(`INSERT INTO feedback (id, vote, body, t, mail)
      SELECT ?1, ?2, ?3, ?4, ?7 WHERE EXISTS (SELECT 1 FROM feedback WHERE id = ?1) OR (SELECT COUNT(*) FROM feedback WHERE t > ?5) < ?6
      ON CONFLICT(id) DO UPDATE SET vote = excluded.vote, body = excluded.body, mail = excluded.mail`).bind(m[1], vote, body, now, now - DAY, DAY_MAX, mail).run();
    if (!r.meta.changes) return json({ error: 'full' }, 429, cors);
    const bare = !body && !mail;
    if (from || !bare) await last(env, from, m[1], now, bare);
    return json({ ok: true }, 200, cors);
  },
};
