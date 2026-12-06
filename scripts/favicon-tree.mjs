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
    const w = (w1 + (w0 - w1) * Math.pow(1 - t, 0.9)) / 2, nx = -dy / len * w, ny = dx / len * w
    L.push([x + nx, y + ny]); R.push([x - nx, y - ny])
  }
  const r = w1 / 2, e = R[R.length - 1]
  return 'M' + L.map(q => f(q[0]) + ' ' + f(q[1])).join('L') + `A${f(r)} ${f(r)} 0 0 0 ${f(e[0])} ${f(e[1])}L` + R.reverse().map(q => f(q[0]) + ' ' + f(q[1])).join('L') + 'Z'
}
const parts = [
  // 줄기: 밑동이 넓고 허리가 잘록하게 위로 가늘어진다
  limb([[50, 91], [51, 80], [48.5, 68], [50, 55]], 12, 6.5),
  // 뿌리: 양옆으로 낮게 뻗다가 뾰족하게
  limb([[50, 86], [46, 89], [42, 90], [36, 90.5]], 6, 0.5),
  limb([[50, 86], [54, 89], [58, 90], [64, 90.5]], 6, 0.5),
  // 큰 가지: 밖으로 휘었다가 위로 올라가며 끝이 뾰족해진다
  limb([[50, 60], [42, 55], [27, 52], [22, 28]], 6.5, 0.6),
  limb([[50, 60], [58, 55], [73, 52], [78, 28]], 6.5, 0.6),
  limb([[50, 58], [48.5, 44], [53, 32], [50, 16]], 6, 0.6),
  // 작은 가지
  limb([[36, 53.5], [29, 53], [22, 52], [15, 46]], 3.4, 0.4),
  limb([[64, 53.5], [71, 53], [78, 52], [85, 46]], 3.4, 0.4),
  limb([[25.5, 42], [21, 40], [17, 37], [14, 31]], 2.4, 0.4),
  limb([[74.5, 42], [79, 40], [83, 37], [86, 31]], 2.4, 0.4),
  limb([[50, 44], [44, 40], [39, 35], [36, 25]], 3.4, 0.4),
  limb([[51, 39], [57, 35], [61, 31], [64, 22]], 3.4, 0.4),
  limb([[38.5, 36], [34, 34], [31, 31], [29, 25]], 2, 0.3),
  limb([[61.5, 32], [66, 30], [69, 27], [71, 21]], 2, 0.3),
]
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" rx="22" fill="#1f3d2b"/><path fill="#f7f3ee" d="${parts.join('')}"/></svg>\n`
writeFileSync(out, svg); console.log(svg.length)
