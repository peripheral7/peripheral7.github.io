// node workers/ai3-feedback/test.mjs
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync, mkdtempSync, rmSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const here = new URL('.', import.meta.url), dir = mkdtempSync(join(tmpdir(), 'ai3fb-'));
const src = readFileSync(new URL('src/index.js', here), 'utf8').replace("import PAGE from './inbox.html';", "const PAGE = 'page';");
writeFileSync(join(dir, 'w.mjs'), src);
const { default: w, Cleaner } = await import(pathToFileURL(join(dir, 'w.mjs')));
rmSync(dir, { recursive: true });

const db = new DatabaseSync(':memory:'); db.exec(readFileSync(new URL('schema.sql', here), 'utf8'));
const prep = (q, a = []) => ({ bind: (...x) => prep(q, x),
  run: async () => ({ meta: { changes: Number(db.prepare(q).run(...a).changes) } }), rows: () => ({ results: db.prepare(q).all(...a) }), first: async () => db.prepare(q).get(...a) ?? null });
let pass = true;
const env = { DB: { prepare: q => prep(q), batch: async l => l.map(s => s.rows()) }, LIMIT: { limit: async () => ({ success: pass }) }, INBOX_KEY: 'test-only-값-1234' };
let alarm = null; const clean = new Cleaner({ storage: { getAlarm: async () => alarm, setAlarm: async t => { alarm = t; } } }, env);
env.CLEAN = { idFromName: n => n, get: () => clean }; const ring = async () => { alarm = null; await clean.alarm(); };
const O = 'https://peripheral7.github.io', uid = () => crypto.randomUUID();
const call = (path, method = 'GET', body, headers = { Origin: O }) => w.fetch(new Request('https://x.test' + path, { method, headers, body: body === undefined ? undefined : typeof body === 'string' ? body : JSON.stringify(body) }), env);
const put = (id, b, h) => call('/feedback/' + id, 'PUT', b, h).then(r => r.status);
const list = async k => { const r = await call('/list', 'GET', undefined, { 'x-inbox-key': encodeURIComponent(k) }); return r.status === 200 ? r.json() : r.status; };

const a = uid(), b = uid();
assert.equal(await put(a, { vote: 'good' }), 200);
assert.equal(await put(a, { vote: 'bad', body: ' <b>길어요</b> ' }), 200);
assert.equal(await put(b, { vote: 'good' }), 200);
let l = await list(env.INBOX_KEY);
assert.deepEqual([l.good, l.bad, l.written, l.items.length], [1, 1, 1, 2]);
assert.ok(l.items.some(i => i.body === '<b>길어요</b>')); assert.ok(!('id' in l.items[0]));
assert.equal((await call('/feedback/' + b, 'DELETE')).status, 200);
assert.equal((await list(env.INBOX_KEY)).items.length, 1);

const c = uid(), me = 'a.b+c@mail.example.com';
assert.equal(await put(c, { vote: 'good', body: '답변 부탁', mail: me }), 400);
for (const bad of ['a', 'a@b', 'a b@c.kr', 'a@c.kr,b@c.kr', '"<x>"@c.kr', 'a@' + 'b'.repeat(200) + '.kr']) assert.equal(await put(c, { vote: 'good', mail: bad, agree: true }), 400, bad);
assert.equal(await put(c, { vote: 'good', body: '답변 부탁', mail: me, agree: true }), 200);
assert.equal((await list(env.INBOX_KEY)).items.find(i => i.body === '답변 부탁').mail, me);
assert.ok(Math.abs(alarm - Date.now() - 30 * 864e5) < 5000);
await ring(); assert.equal(db.prepare('SELECT mail FROM feedback WHERE id = ?').get(c).mail, me); assert.ok(alarm > Date.now());
db.prepare('UPDATE feedback SET t = t - 31 * 864e5 WHERE id = ?').run(c); await ring(); assert.equal(alarm, null);
assert.deepEqual({ ...db.prepare('SELECT mail, body FROM feedback WHERE id = ?').get(c) }, { mail: '', body: '답변 부탁' });
await call('/feedback/' + c, 'DELETE');

assert.equal(await list('틀린 비밀번호'), 403); assert.equal(await list(''), 403);
env.INBOX_KEY = ''; assert.equal(await list(''), 503); env.INBOX_KEY = 'test-only-값-1234';
assert.equal(await put(uid(), { vote: 'good' }, { Origin: 'https://evil.test' }), 403);
assert.equal(await put(uid(), { vote: 'good' }, {}), 403);
assert.equal(await put('1', { vote: 'good' }), 400);
assert.equal(await put(uid(), { vote: 'x' }), 400); assert.equal(await put(uid(), 'null'), 400); assert.equal(await put(uid(), '{'), 400);
assert.equal(await put(uid(), { vote: 'good', body: 'ㄱ'.repeat(1001) }), 413); assert.equal(await put(uid(), 'x'.repeat(8001)), 413);
pass = false; assert.equal(await put(uid(), { vote: 'good' }), 429); assert.equal(await list(env.INBOX_KEY), 429); pass = true;

const from = ip => ({ Origin: O, 'CF-Connecting-IP': ip }), many = async (n, ip) => { for (let i = 0; i < n; i++) { assert.equal(await put(uid(), { vote: 'good' }, from(ip)), 200); db.exec("UPDATE quota SET n = 0 WHERE k LIKE 'last:%'"); } };
const has = id => !!db.prepare('SELECT 1 FROM feedback WHERE id = ?').get(id), r = Array.from({ length: 6 }, uid), at = '9.9.9.9';
for (const i of [0, 1, 2]) assert.equal(await put(r[i], { vote: i % 2 ? 'bad' : 'good' }, from(at)), 200);
assert.deepEqual(r.map(has), [false, false, true, false, false, false]);
const link = id => !!db.prepare('SELECT 1 FROM quota WHERE salt = ?').get(id); assert.ok(link(r[2]));
assert.equal(await put(r[2], { vote: 'bad', body: '글' }, from(at)), 200); assert.ok(!link(r[2])); assert.equal(await put(r[3], { vote: 'good' }, from(at)), 200); assert.ok(has(r[2]) && has(r[3]));
assert.equal(await put(r[4], { vote: 'good' }, from('8.8.8.8')), 200); assert.ok(has(r[3]) && has(r[4]));
db.exec("UPDATE quota SET n = n - 61000 WHERE k LIKE 'last:%'"); assert.equal(await put(r[5], { vote: 'good' }, from(at)), 200); assert.ok(has(r[3]) && has(r[5]) && !link(r[3]) && !link(r[4]) && link(r[5]));
for (const i of r) await call('/feedback/' + i, 'DELETE');
await many(150, '1.1.1.1'); assert.equal(await put(uid(), { vote: 'good' }, from('1.1.1.1')), 429);
await many(150, '2001:db8::1'); assert.equal(await put(uid(), { vote: 'good' }, from('2001:db8:0:0:9::2')), 429);
await many(150, '2001:db8:0:1::1'); await many(49, '2.2.2.2');
assert.equal(await put(uid(), { vote: 'good' }, from('3.3.3.3')), 429);
assert.ok(!JSON.stringify(db.prepare('SELECT * FROM quota').all()).includes('1.1.1.1'));
db.exec("UPDATE quota SET d = '2000-01-01'"); await put(uid(), { vote: 'good' }, from('4.4.4.4')); assert.equal(db.prepare('SELECT COUNT(*) AS n FROM quota').get().n, 2);
const big = new ReadableStream({ pull(c) { c.enqueue(new Uint8Array(4000).fill(97)); } });
assert.equal((await w.fetch(new Request('https://x.test/feedback/' + uid(), { method: 'PUT', headers: { Origin: O }, body: big, duplex: 'half' }), env)).status, 413);
assert.equal(await put(a, { vote: 'good', body: '고침' }), 200);
const pre = await call('/feedback/' + a, 'OPTIONS'); assert.equal(pre.status, 204); assert.equal(pre.headers.get('Access-Control-Allow-Origin'), O);
console.log('ai3-feedback 통과');
