// econ-ask 릴레이 — KHU BAZE 키는 허용된 IP 에서만 받는다. Cloudflare Worker 는 그 목록에 없어서,
// 허용된 이 PC 가 게이트웨이 호출만 대신 넘긴다. 키는 여기 저장하지 않는다(Worker 가 요청마다 x-api-key 로 붙여 보냄).
// 실행: node workers/econ-ask/relay/relay.mjs   (cloudflared 빠른 터널을 열고 주소를 Worker 에 등록, 10분마다 다시 알림)
// 공유 비밀: %USERPROFILE%\.econ-ask\relay-secret (Worker 시크릿 RELAY_SECRET 과 같아야 함)
import http from 'node:http';
import { spawn } from 'node:child_process';
import { readFileSync, existsSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';

const PORT = 8791;
const GW = 'https://factchat-cloud.mindlogic.ai/v1/gateway';
const WORKER = 'https://econ-ask.maverickway.workers.dev';
const SECRET = readFileSync(join(homedir(), '.econ-ask', 'relay-secret'), 'utf8').trim();
const ALLOW = new Set(['GET /models/', 'POST /claude/v1/messages', 'POST /chat/completions/']);   // chat/completions = GPT(OpenAI 형식, Bearer 인증)
const log = (...a) => console.log(new Date().toISOString().slice(0, 19), ...a);

const server = http.createServer(async (req, res) => {
  const path = (req.url || '').replace(/^\/gw/, '').split('?')[0];
  if (req.headers['x-relay-key'] !== SECRET) { res.writeHead(403).end(); return; }
  if (!req.url.startsWith('/gw/') || !ALLOW.has(`${req.method} ${path}`)) { res.writeHead(404).end(); return; }
  const body = req.method === 'POST' ? Buffer.concat(await Array.fromAsync(req)) : undefined;
  const ctrl = new AbortController();
  res.on('close', () => ctrl.abort());
  try {
    const up = await fetch(GW + path, {
      method: req.method, body, signal: ctrl.signal,
      headers: Object.fromEntries(['content-type', 'x-api-key', 'authorization', 'anthropic-version'].filter(h => req.headers[h]).map(h => [h, req.headers[h]])),
    });
    log(req.method, path, up.status);
    res.writeHead(up.status, { 'content-type': up.headers.get('content-type') || 'application/json', 'cache-control': 'no-store' });
    // 받는 쪽이 중간에 끊으면 스트림이 AbortError 를 내는데, .pipe() 는 그걸 받지 않아 프로세스가 죽었다 → pipeline 으로 아래 catch 에서 받는다.
    if (up.body) await pipeline(Readable.fromWeb(up.body), res); else res.end();
  } catch (e) {
    if (e.name !== 'AbortError' && e.code !== 'ERR_STREAM_PREMATURE_CLOSE') { log('upstream error', e.message); if (!res.headersSent) res.writeHead(502); }
    res.end();
  }
});

async function register(url) {
  try {
    const r = await fetch(WORKER + '/relay/register', { method: 'POST', headers: { 'content-type': 'application/json', 'X-Relay-Key': SECRET }, body: JSON.stringify({ url }), signal: AbortSignal.timeout(15000) });
    log('register', url || '(off)', r.status);
    return r.ok;
  } catch (e) { log('register failed', e.message); return false; }
}

// 빠른 터널은 가끔 429(만들기 한도)로 실패한다 → 1분부터 최대 15분까지 늘려 가며 다시 연다. 터널이 끊겨도 다시 연다.
const exe = ['C:/Program Files (x86)/cloudflared/cloudflared.exe', 'C:/Program Files/cloudflared/cloudflared.exe'].find(existsSync) || 'cloudflared';
let cf = null, beat = null, wait = 60, quitting = false;
function startTunnel() {
  let tunnel = null;
  cf = spawn(exe, ['tunnel', '--no-autoupdate', '--url', `http://127.0.0.1:${PORT}`], { stdio: ['ignore', 'pipe', 'pipe'] });
  const onOut = d => {
    const s = String(d);
    if (/status 429|provisioning failed/.test(s)) log('tunnel:', s.trim().split(String.fromCharCode(10)).pop());
    const m = s.match(/https:\/\/[a-z0-9-]+\.trycloudflare\.com/);
    if (!m || tunnel) return;
    tunnel = m[0]; wait = 60;
    log('tunnel', tunnel);
    setTimeout(() => register(tunnel), 5000);
    beat = setInterval(() => register(tunnel), 10 * 60 * 1000);
  };
  cf.stdout.on('data', onOut); cf.stderr.on('data', onOut);
  cf.on('close', c => {
    clearInterval(beat);
    if (quitting) return;
    log('cloudflared exited', c, '- retry in', wait + 's');
    if (tunnel) register(null);
    setTimeout(startTunnel, wait * 1000);
    wait = Math.min(wait * 2, 900);
  });
}
const stop = () => { quitting = true; clearInterval(beat); cf?.kill(); register(null).finally(() => process.exit(0)); };
process.on('SIGINT', stop);
process.on('SIGTERM', stop);
server.listen(PORT, '127.0.0.1', () => { log('relay on 127.0.0.1:' + PORT); startTunnel(); });
