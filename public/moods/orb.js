'use strict';
// 점 구 (참고: docs/reference/orb-02.png, 선 없이 점만 — 사용자 지정)
// 작은 점을 구면에 고르게 깔고 군데군데 무리를 둔다. 구 모양은 찌그러뜨리지 않고, 구 곳곳의 무리가 오므라들었다 풀린다.
// 점마다 떨리고 반짝이며, 움직임은 값 묶음(motion)으로 받는다.
// 회전은 기쁘고 신날 때만(moods.js). makeOrb(canvas, 지금 움직임을 돌려주는 함수) 로 어느 판에나 그림
const ORB_MOTION = { size: 1, spin: 0, wave: 0.012, rate: 1.1, light: 1, hot: 0, dot: 1, jitter: 0, droop: 0, scatter: 0, sway: 0, bounce: 0, talk: 0, relief: 0 };

function makeOrb(canvas, getMotion) {
  const ctx = canvas.getContext('2d');
  const SIZE = 400, R = 150, TAU = Math.PI * 2;
  const NODES = 3600, STRAYS = 70, CLUSTERS = 150;   // 휴대폰에서 끊기면 NODES 를 줄임
  const TILT = 0.3;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const PX = canvas.width = canvas.height = Math.round(SIZE * dpr);
  // 번짐용 작은 판
  const soft = document.createElement('canvas');
  soft.width = soft.height = Math.round(PX / 6);
  const softCtx = soft.getContext('2d');

  // 고정 씨앗 난수 (새로고침해도 같은 모양)
  let seed = 23;
  const rand = (a = 0, b = 1) => a + ((seed = (seed * 16807) % 2147483647) / 2147483647) * (b - a);
  const bell = () => rand(-1, 1) + rand(-1, 1) + rand(-1, 1);   // 가운데에 몰리는 난수
  const lattice = (i, n) => { const y = 1 - (2 * (i + 0.5)) / n, rad = Math.sqrt(1 - y * y), lon = i * Math.PI * (3 - Math.sqrt(5)); return [rad * Math.cos(lon), y, rad * Math.sin(lon)]; };
  const centers = Array.from({ length: CLUSTERS }, (_, k) => ({ at: lattice(k, CLUSTERS), spread: rand(0.045, 0.1) }));
  // 점: 바탕은 구면에 고르게(빈 곳이 없게 @user), 셋 중 하나는 무리로 모임. 뒤의 STRAYS 개는 바깥을 떠도는 점
  const nodes = Array.from({ length: NODES + STRAYS }, (_, i) => {
    let [x, y, z] = i < NODES ? lattice(i, NODES).map((v) => v + rand(-0.025, 0.025)) : lattice(i - NODES, STRAYS);
    if (i < NODES && rand() < 0.35) {
      const { at, spread } = centers[Math.floor(rand(0, CLUSTERS))];
      x = at[0] + bell() * spread; y = at[1] + bell() * spread; z = at[2] + bell() * spread;
    }
    const len = Math.hypot(x, y, z);
    x /= len; y /= len; z /= len;
    // 가장 가까운 무리: 그 무리가 오므라들 때 같이 끌려감
    let near = 0, best = -2;
    for (let k = 0; k < CLUSTERS; k++) {
      const dot = x * centers[k].at[0] + y * centers[k].at[1] + z * centers[k].at[2];
      if (dot > best) { best = dot; near = k; }
    }
    // 무리 가운데에 가까울수록 같이 패이고 솟음 (가장자리로 갈수록 0)
    const core = Math.min(1, Math.max(0, (best - 0.955) / 0.04)) ** 2 * (3 - 2 * Math.min(1, Math.max(0, (best - 0.955) / 0.04)));
    return { x, y, z, near, core, r: i < NODES ? rand(0.96, 1.03) : rand(1.08, 1.24), phase: rand(0, TAU), noise: rand(-1, 1), size: rand(0.55, 1.35) };
  });
  // 무리마다 오므라드는 박자가 다름
  centers.forEach((center) => { center.beat = rand(0.6, 1.4); center.phase = rand(0, TAU); center.swing = rand(0, TAU);
  });

  const GATHER = 6;   // wave 값을 무리가 가운데로 끌리는 정도로 바꾸는 곱
  const pull = new Float32Array(CLUSTERS), lift = new Float32Array(CLUSTERS);
  const X = new Float32Array(nodes.length), Y = new Float32Array(nodes.length), Z = new Float32Array(nodes.length);
  const now = { ...ORB_MOTION };
  let last = 0, turn = 0, phase = 0;

  function frame(ms) {
    requestAnimationFrame(frame);
    if (ms - last < 33) return;   // 30fps
    const want = getMotion();
    if (!want) return;            // 안 보일 때는 쉼
    const dt = Math.min((ms - last) / 1000, 0.1), t = ms / 1000;
    last = ms;
    for (const k in now) now[k] += ((want[k] ?? ORB_MOTION[k]) - now[k]) * 0.12;
    turn += now.spin * dt; phase += now.rate * dt;

    // 통통 튐 · 말소리 오르내림
    const hop = Math.abs(Math.sin(t * now.rate * 0.9)) * now.bounce;
    const talk = 1 - now.talk + now.talk * (0.5 + 0.5 * Math.sin(t * 7.3) * Math.sin(t * 2.9));
    // 구 모양은 그대로 두고(찌그러뜨리지 않음 @user), 구 곳곳의 무리가 제 박자로 오므라들었다 풀림
    const r = R * now.size * (1 + hop * 0.5) * (1 - now.droop * 0.1), gather = Math.min(0.85, now.wave * talk * GATHER);
    for (let k = 0; k < CLUSTERS; k++) {
      pull[k] = gather * Math.max(0, Math.sin(phase * centers[k].beat + centers[k].phase)) ** 2;
      // 패임(-)과 돌출(+)을 오감. 셋 중 하나쯤만 크게 움직임
      const swing = Math.sin(phase * 0.5 * centers[k].beat + centers[k].swing);
      lift[k] = now.relief * swing * Math.abs(swing) * talk;
    }
    const mix = (cold, hot) => cold.map((v, i) => Math.round(v + (hot[i] - v) * Math.min(1, now.hot))).join(',');
    const white = mix([214, 238, 255], [255, 255, 255]);

    // 좌우로 느리게 흔들림 + 도는 것
    const roll = now.sway * Math.sin(t * 0.8), cr = Math.cos(roll), sr = Math.sin(roll);
    const c = Math.cos(turn + now.sway * 0.6 * Math.sin(t * 0.5)), s = Math.sin(turn + now.sway * 0.6 * Math.sin(t * 0.5));
    const ct = Math.cos(TILT), st = Math.sin(TILT);
    // 구 전체가 잘게 떨림, 가라앉을 때는 통째로 조금 내려가고 작아짐
    const shakeX = now.jitter * R * 0.5 * Math.sin(t * 47), shakeY = now.jitter * R * 0.5 * Math.sin(t * 53 + 1) + now.droop * R * 0.12 - hop * R * 0.6;
    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i];
      const g = pull[n.near], at = centers[n.near].at;
      let nx = n.x + (at[0] - n.x) * g, ny = n.y + (at[1] - n.y) * g, nz = n.z + (at[2] - n.z) * g;
      const len = Math.hypot(nx, ny, nz);
      nx /= len; ny /= len; nz /= len;
      const push = n.r * (1 + 0.012 * Math.sin(t * 1.3 + n.phase) + lift[n.near] * n.core
        + now.scatter * n.noise * (0.6 + 0.4 * Math.sin(t * 0.7 + n.phase)) + now.jitter * Math.sin(t * 38 + n.phase * 13));
      const x1 = nx * c + nz * s, z1 = nz * c - nx * s;
      const y2 = ny * ct - z1 * st, z2 = ny * st + z1 * ct;
      const k = r * push * (1 + z2 * 0.1);
      X[i] = (x1 * cr - y2 * sr) * k + shakeX;
      Y[i] = (x1 * sr + y2 * cr) * k + shakeY;
      Z[i] = z2;
    }

    ctx.setTransform(dpr, 0, 0, dpr, PX / 2, PX / 2);
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
    ctx.clearRect(-SIZE / 2, -SIZE / 2, SIZE, SIZE);
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = `rgb(${white})`;
    for (let i = 0; i < nodes.length; i++) {
      const near = (Z[i] + 1) / 2, d = nodes[i].size * now.dot * (0.6 + near * 0.9);
      const twinkle = 0.75 + 0.25 * Math.sin(t * (1.4 + now.rate * 0.3) + nodes[i].phase * 5);
      ctx.globalAlpha = Math.min(1, (0.3 + near * near * 0.7) * now.light * twinkle * (i < NODES ? 1 : 0.6));
      ctx.fillRect(X[i] - d / 2, Y[i] - d / 2, d, d);
    }
    ctx.globalAlpha = 1;

    // 번짐: 줄인 그림을 다시 키워 덧그림
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    softCtx.clearRect(0, 0, soft.width, soft.height);
    softCtx.drawImage(canvas, 0, 0, soft.width, soft.height);
    ctx.globalAlpha = 0.9;
    ctx.drawImage(soft, 0, 0, PX, PX);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
  }
  requestAnimationFrame(frame);
}
