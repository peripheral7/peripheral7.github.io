// 나무 아이콘 생성: 가지마다 중심선(3차 베지에) + 시작/끝 굵기 → 가늘어지는 채운 도형(끝은 둥글게)
// 다시 만들기: node scripts/favicon-tree.mjs public/icon.svg  → 그 뒤 sharp 로 32px(icon-light/dark-32x32.png) · 180px(apple-icon.png) PNG 를 뽑는다.
import { writeFileSync } from 'node:fs'
const out = process.argv[2]
const B = (p, t) => { const u = 1 - t; return [0, 1].map(i => u*u*u*p[0][i] + 3*u*u*t*p[1][i] + 3*u*t*t*p[2][i] + t*t*t*p[3][i]) }
const D = (p, t) => { const u = 1 - t; return [0, 1].map(i => 3*u*u*(p[1][i]-p[0][i]) + 6*u*t*(p[2][i]-p[1][i]) + 3*t*t*(p[3][i]-p[2][i])) }
const f = n => n.toFixed(2)
function limb(p, w0, w1, n = 28) {
  const L = [], R = []
  for (let k = 0; k <= n; k++) {
    const t = k / n, [x, y] = B(p, t), [dx, dy] = D(p, t), len = Math.hypot(dx, dy) || 1
    const w = (w0 + (w1 - w0) * Math.pow(t, 0.8)) / 2, nx = -dy / len * w, ny = dx / len * w
    L.push([x + nx, y + ny]); R.push([x - nx, y - ny])
  }
  const r = w1 / 2, e = R[R.length - 1]
  return 'M' + L.map(q => f(q[0]) + ' ' + f(q[1])).join('L') + `A${f(r)} ${f(r)} 0 0 0 ${f(e[0])} ${f(e[1])}L` + R.reverse().map(q => f(q[0]) + ' ' + f(q[1])).join('L') + 'Z'
}
const parts = [
  // 줄기: 밑동이 넓고 위로 갈수록 가늘다
  limb([[50, 90], [50, 78], [49, 66], [50, 54]], 13, 8.5),
  // 뿌리 쪽 벌어짐
  limb([[50, 84], [46, 88], [43, 89.5], [40, 90]], 7, 2.8),
  limb([[50, 84], [54, 88], [57, 89.5], [60, 90]], 7, 2.8),
  // 큰 가지 셋(16px 에서도 보이게 굵게, 18~82 안에)
  limb([[50, 60], [44, 52], [32, 46], [24, 30]], 9, 3.6),
  limb([[50, 60], [56, 52], [68, 46], [76, 30]], 9, 3.6),
  limb([[50, 58], [49, 44], [51, 31], [50, 19]], 8.5, 3.4),
  // 작은 가지 넷
  limb([[37, 49], [31, 48], [25, 48], [20, 44]], 5, 2.8),
  limb([[63, 49], [69, 48], [75, 48], [80, 44]], 5, 2.8),
  limb([[50.5, 40], [46, 35], [42, 31], [39, 24]], 5, 2.8),
  limb([[50.5, 36], [55, 31], [58, 28], [61, 22]], 5, 2.8),
]
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" rx="22" fill="#1f3d2b"/><path fill="#f7f3ee" d="${parts.join('')}"/></svg>\n`
writeFileSync(out, svg); console.log(svg.length)
