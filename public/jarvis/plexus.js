'use strict';
// 그물 구: 책상 비서 화면에서 쓰는 것을 그대로 옮긴 것
// 빛나는 마디를 곧은 빛줄기가 잇고, 빛줄기 위로 빛 알갱이가 흐른다. 가운데에는 별처럼 뻗는 핵, 바깥에는 점으로 된 호
// 계속 돌지 않고 천천히 좌우로 기울었다 돌아온다. makePlexus(canvas, 색 이름, 상태를 돌려주는 함수)
const PLEXUS_TINTS = {   // 색상(hue) · 이름. 주소 ?tint=gold 처럼 고름
  ice: [200, '얼음 파랑'], mint: [164, '민트'], gold: [42, '호박 금색'], violet: [268, '보라'], rose: [338, '장미'],
};
const PLEXUS_MOODS = {   // light 밝기, flow 알갱이 빠르기, core 핵 크기, pulse 마디 숨, size 크기
  idle:      { size: 1,    light: 1.1,  flow: 0.5, core: 0.8,  pulse: 0.15 },
  listening: { size: 1.05, light: 1.45, flow: 1.6, core: 1.05, pulse: 0.35 },
  thinking:  { size: 0.94, light: 1.2,  flow: 3.2, core: 0.9,  pulse: 0.2 },
  speaking:  { size: 1.02, light: 1.4,  flow: 1.2, core: 1.35, pulse: 0.5 },
};

function makePlexus(canvas, tint, getMood) {
  const ctx = canvas.getContext('2d');
  const SIZE = 400, R = 150, TAU = Math.PI * 2;
  const HUBS = 240, NEAR_LINKS = 2, BEAMS = 36, SPIKES = 30, ARCS = 9;   // 휴대폰에서 끊기면 HUBS · BEAMS 를 줄임
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const PX = canvas.width = canvas.height = Math.round(SIZE * dpr);
  const soft = document.createElement('canvas');
  soft.width = soft.height = Math.round(PX / 6);
  const softCtx = soft.getContext('2d');

  const hue = (PLEXUS_TINTS[tint] || PLEXUS_TINTS.ice)[0];
  const tone = (light, alpha, shift = 0, sat = 92) => `hsla(${hue + shift},${sat}%,${light}%,${Math.min(1, alpha).toFixed(3)})`;
  // 마디의 빛: 한 번 그려 두고 찍어 냄
  const glow = document.createElement('canvas');
  glow.width = glow.height = 64;
  const g = glow.getContext('2d'), grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, 'rgba(255,255,255,1)'); grad.addColorStop(0.2, tone(84, 0.9));
  grad.addColorStop(0.5, tone(58, 0.3, 6)); grad.addColorStop(1, tone(50, 0, 10));
  g.fillStyle = grad; g.fillRect(0, 0, 64, 64);

  // 고정 씨앗 난수 (새로고침해도 같은 모양)
  let seed = 41;
  const rand = (a = 0, b = 1) => a + ((seed = (seed * 16807) % 2147483647) / 2147483647) * (b - a);
  const onSphere = (r) => { const y = rand(-1, 1), rad = Math.sqrt(1 - y * y), lon = rand(0, TAU); return [r * rad * Math.cos(lon), r * y, r * rad * Math.sin(lon)]; };

  // 마디: 겉에 많이, 속에 조금
  const hubs = Array.from({ length: HUBS }, (_, i) => {
    const [x, y, z] = onSphere(i % 5 ? rand(0.86, 1) : rand(0.35, 0.75));
    return { x, y, z, phase: rand(0, TAU), size: rand(0.5, 1.5) };
  });
  // 빛줄기: 가까운 마디끼리 + 구 속을 가로지르는 긴 것
  const links = [];
  hubs.forEach((a, i) => {
    hubs.map((b, j) => [Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z), j]).filter(([, j]) => j !== i)
      .sort((p, q) => p[0] - q[0]).slice(0, NEAR_LINKS).forEach(([, j]) => { if (!links.some(([p, q]) => p === j && q === i)) links.push([i, j]); });
  });
  for (let k = 0; k < BEAMS; k++) links.push([Math.floor(rand(0, HUBS)), Math.floor(rand(0, HUBS))]);
  // 빛줄기를 타고 흐르는 알갱이
  const sparks = links.map(() => ({ at: rand(), speed: rand(0.25, 0.9) * (rand() < 0.5 ? -1 : 1), on: rand() < 0.4 }));
  // 핵의 가시
  const spikes = Array.from({ length: SPIKES }, () => ({ dir: onSphere(1), len: rand(0.16, 0.42), phase: rand(0, TAU) }));
  // 바깥의 점 호: 기울어진 큰 원의 일부
  const arcs = Array.from({ length: ARCS }, () => ({ tilt: rand(0, Math.PI), turn: rand(0, TAU), from: rand(0, TAU), span: rand(1, 3.2), r: rand(1.08, 1.2) }));

  const now = { ...PLEXUS_MOODS.idle };
  const X = new Float32Array(HUBS), Y = new Float32Array(HUBS), Z = new Float32Array(HUBS);
  let last = 0;

  function frame(ms) {
    requestAnimationFrame(frame);
    if (ms - last < 33) return;   // 30fps
    const mood = getMood();
    if (!mood) return;            // 안 보일 때는 쉼
    const dt = Math.min((ms - last) / 1000, 0.1), t = ms / 1000;
    last = ms;
    const want = PLEXUS_MOODS[mood] || PLEXUS_MOODS.idle;
    for (const k in now) now[k] += (want[k] - now[k]) * 0.12;
    // 말할 때는 핵과 마디가 말소리처럼 오르내림
    const talk = mood === 'speaking' ? 0.6 + 0.4 * Math.sin(t * 7.3) * Math.sin(t * 2.9) : 1;
    const r = R * now.size;

    // 돌지 않고 천천히 기울었다 돌아옴
    const yaw = 0.5 * Math.sin(t * 0.21) + 0.2 * Math.sin(t * 0.47), pitch = 0.28 + 0.12 * Math.sin(t * 0.17);
    const c = Math.cos(yaw), s = Math.sin(yaw), ct = Math.cos(pitch), st = Math.sin(pitch);
    const turn = (x, y, z) => { const x1 = x * c + z * s, z1 = z * c - x * s; return [x1, y * ct - z1 * st, y * st + z1 * ct]; };
    for (let i = 0; i < HUBS; i++) {
      const h = hubs[i], breathe = 1 + 0.02 * Math.sin(t * 0.9 + h.phase);
      const [x, y, z] = turn(h.x * breathe, h.y * breathe, h.z * breathe);
      const k = r * (1 + z * 0.12);
      X[i] = x * k; Y[i] = y * k; Z[i] = z;
    }

    ctx.setTransform(dpr, 0, 0, dpr, PX / 2, PX / 2);
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
    ctx.clearRect(-SIZE / 2, -SIZE / 2, SIZE, SIZE);
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineCap = 'round';

    // 빛줄기: 깊이에 따라 두 묶음
    const paths = [new Path2D(), new Path2D()];
    for (const [a, b] of links) {
      const path = paths[(Z[a] + Z[b]) / 2 > 0 ? 1 : 0];
      path.moveTo(X[a], Y[a]); path.lineTo(X[b], Y[b]);
    }
    // 선은 가늘고 섬세하게 @user
    ctx.lineWidth = 0.45;
    ctx.strokeStyle = tone(62, 0.22 * now.light, 4); ctx.stroke(paths[0]);
    ctx.strokeStyle = tone(74, 0.55 * now.light); ctx.stroke(paths[1]);
    ctx.lineWidth = 1.4;
    ctx.strokeStyle = tone(56, 0.07 * now.light, 8); ctx.stroke(paths[1]);

    // 흐르는 알갱이
    for (let k = 0; k < links.length; k++) {
      const spark = sparks[k];
      spark.at += spark.speed * now.flow * dt;
      if (spark.at > 1 || spark.at < 0) { spark.at = (spark.at + 1) % 1; spark.on = rand() < 0.3 + now.flow * 0.12; }
      if (!spark.on) continue;
      const [a, b] = links[k], x = X[a] + (X[b] - X[a]) * spark.at, y = Y[a] + (Y[b] - Y[a]) * spark.at;
      ctx.globalAlpha = Math.min(1, 0.85 * now.light);
      ctx.drawImage(glow, x - 2.5, y - 2.5, 5, 5);
    }
    // 마디
    for (let i = 0; i < HUBS; i++) {
      const near = (Z[i] + 1) / 2, beat = 1 + now.pulse * talk * Math.sin(t * 2.4 + hubs[i].phase);
      const d = (2.4 + near * 4.6) * hubs[i].size * beat;
      ctx.globalAlpha = Math.min(1, (0.3 + near * 0.7) * now.light);
      ctx.drawImage(glow, X[i] - d / 2, Y[i] - d / 2, d, d);
    }
    // 바깥의 점 호
    ctx.fillStyle = tone(74, 1);
    for (const arc of arcs) {
      for (let a = arc.from; a < arc.from + arc.span; a += 0.06) {
        const x0 = arc.r * Math.cos(a), y0 = arc.r * Math.sin(a) * Math.cos(arc.tilt), z0 = arc.r * Math.sin(a) * Math.sin(arc.tilt);
        const [x, y, z] = turn(x0 * Math.cos(arc.turn) + z0 * Math.sin(arc.turn), y0, z0 * Math.cos(arc.turn) - x0 * Math.sin(arc.turn));
        ctx.globalAlpha = Math.min(1, (0.18 + (z + 1) * 0.32) * now.light);
        ctx.fillRect(x * r - 0.55, y * r - 0.55, 1.1, 1.1);
      }
    }
    // 핵: 별처럼 뻗는 가시와 빛
    ctx.globalAlpha = 1;
    const core = now.core * talk, burst = new Path2D();
    for (const spike of spikes) {
      const [x, y] = turn(...spike.dir), len = r * spike.len * core * (0.7 + 0.3 * Math.sin(t * 5 + spike.phase));
      burst.moveTo(0, 0); burst.lineTo(x * len, y * len);
    }
    ctx.lineWidth = 0.9;
    ctx.strokeStyle = tone(80, 0.8 * now.light); ctx.stroke(burst);
    ctx.lineWidth = 3;
    ctx.strokeStyle = tone(55, 0.25 * now.light, 8); ctx.stroke(burst);
    const d = r * 0.55 * core;
    ctx.globalAlpha = Math.min(1, now.light);
    ctx.drawImage(glow, -d / 2, -d / 2, d, d);
    ctx.globalAlpha = 1;

    // 번짐: 줄인 그림을 다시 키워 덧그림
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    softCtx.clearRect(0, 0, soft.width, soft.height);
    softCtx.drawImage(canvas, 0, 0, soft.width, soft.height);
    ctx.globalAlpha = 0.7;
    ctx.drawImage(soft, 0, 0, PX, PX);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
  }
  requestAnimationFrame(frame);
}
