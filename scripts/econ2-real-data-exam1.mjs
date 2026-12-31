// Econ2 현실 연결 — Exam 1(Ch23 · 24 · 25 · 26) 사례 데이터만 받아 real-data.json 에 덧붙인다(기존 키는 그대로).
// 실행: node scripts/econ2-real-data-exam1.mjs   (값이 바뀌면 real.js · real-ko.js 의 Ch23–26 카드 문장 숫자도 함께 확인)
//   Ch23  c23_nomreal(2018–2024, 분기): 명목 GDP · 실질 GDP 전년 같은 분기 대비 %
//         c23_imports(2023–2025, 분기): 실질 GDP 성장률(연율) · 순수출 기여도(%p) / c23_inv(2020–2023, 분기): 실질 GDP 성장률 · 재고 변동 기여도
//   Ch24  c24_real(2019–2023): 1년 만기 국채 금리 · CPI 전년 같은 달 대비 % / c24_defl(1970–1985, 분기): CPI · GDP 디플레이터 전년 대비 %
//         c24_chain(1999-12–, 월): CPI-U · 연쇄 CPI(C-CPI-U), 1999-12 = 100 / c24_minwage(1960–): 연방 최저임금, 명목 · 최근 달 물가 기준
//   Ch25  c25_catch(1960–, 연): 한국 · 미국 1인당 실질 GDP(2015년 달러, 천 달러)
//   Ch26  c26_deficit(2018–2021): 10년 만기 국채 금리 / c26_save(2019–2021): 개인저축률 / c26_glut(1980–2007): 개인저축률 · 10년 만기 국채 금리
//         c26_itc(2015–2019, 분기): 실질 비주거 고정투자 전년 같은 분기 대비 %
import { readFileSync, writeFileSync } from 'node:fs';

const FILE = new URL('../public/econ2/graphs/real-data.json', import.meta.url);
const get = async (id) => {
  const r = await fetch('https://fred.stlouisfed.org/graph/fredgraph.csv?id=' + id);
  if (!r.ok) throw new Error(id + ' ' + r.status);
  return (await r.text()).trim().split('\n').slice(1).map((l) => l.split(',')).filter(([, v]) => v !== '.' && v !== '').map(([d, v]) => [d, +v]);
};
const r1 = (x) => Math.round(x * 10) / 10, r2 = (x) => Math.round(x * 100) / 100;
const ym = (a) => new Map(a.map(([d, v]) => [d.slice(0, 7), v]));
const prevY = (k) => (+k.slice(0, 4) - 1) + k.slice(4);
const keysIn = (m, a, b) => [...m.keys()].filter((k) => k >= a && k <= b);
const yoy = (M, a, b) => keysIn(M, a, b).map((k) => [k, r1((M.get(k) / M.get(prevY(k)) - 1) * 100)]);

const ids = ['GDP', 'GDPC1', 'GDPDEF', 'A191RL1Q225SBEA', 'A019RY2Q224SBEA', 'A014RY2Q224SBEA', 'GS1', 'GS10', 'CPIAUCSL', 'CPIAUCNS', 'SUUR0000SA0', 'FEDMINNFRWG', 'NYGDPPCAPKDKOR', 'NYGDPPCAPKDUSA', 'PSAVERT', 'PNFIC1'];
const S = {}; (await Promise.all(ids.map(get))).forEach((a, i) => { S[ids[i]] = ym(a); });
const out = {};
{ const N = yoy(S.GDP, '2018-01', '2024-12'), R = new Map(yoy(S.GDPC1, '2018-01', '2024-12')); out.c23_nomreal = N.map(([k, v]) => [k, v, R.get(k)]); }
out.c23_imports = keysIn(S.A191RL1Q225SBEA, '2023-01', '2025-12').map((k) => [k, S.A191RL1Q225SBEA.get(k), S.A019RY2Q224SBEA.get(k)]);
out.c23_inv = keysIn(S.A191RL1Q225SBEA, '2020-07', '2023-12').map((k) => [k, S.A191RL1Q225SBEA.get(k), S.A014RY2Q224SBEA.get(k)]);
{ const C = new Map(yoy(S.CPIAUCSL, '2019-01', '2023-12')); out.c24_real = keysIn(S.GS1, '2019-01', '2023-12').map((k) => [k, S.GS1.get(k), C.get(k)]); }
{ const q = (k) => { const m = +k.slice(5, 7); return [0, 1, 2].map((i) => k.slice(0, 5) + String(m + i).padStart(2, '0')); };   // 분기 평균 CPI
  const Cq = new Map(keysIn(S.GDPDEF, '1968-01', '1985-12').map((k) => [k, q(k).reduce((a, x) => a + S.CPIAUCSL.get(x), 0) / 3]));
  const D = new Map(yoy(S.GDPDEF, '1970-01', '1985-12')); out.c24_defl = yoy(Cq, '1970-01', '1985-12').map(([k, v]) => [k, v, D.get(k)]); }
{ const k0 = '1999-12', A = S.CPIAUCNS, B = S.SUUR0000SA0; out.c24_chain = keysIn(B, k0, '2099-12').filter((k) => A.has(k)).map((k) => [k, r1(A.get(k) / A.get(k0) * 100), r1(B.get(k) / B.get(k0) * 100)]); }
{ const C = S.CPIAUCSL, last = [...C.keys()].pop(), W = S.FEDMINNFRWG; out.c24_minwage = keysIn(W, '1960-01', last).filter((k) => C.has(k)).map((k) => [k, W.get(k), r2(W.get(k) * C.get(last) / C.get(k))]); out.c24_minwage_base = last; }
{ const K = S.NYGDPPCAPKDKOR, U = S.NYGDPPCAPKDUSA; out.c25_catch = [...K.keys()].filter((k) => U.has(k)).map((k) => [k.slice(0, 4) + '-06', r1(K.get(k) / 1000), r1(U.get(k) / 1000)]); }
out.c26_deficit = keysIn(S.GS10, '2018-01', '2021-12').map((k) => [k, S.GS10.get(k)]);
out.c26_save = keysIn(S.PSAVERT, '2019-01', '2021-12').map((k) => [k, S.PSAVERT.get(k)]);
out.c26_glut = keysIn(S.PSAVERT, '1980-01', '2007-12').map((k) => [k, S.PSAVERT.get(k), S.GS10.get(k)]);
out.c26_itc = yoy(S.PNFIC1, '2015-01', '2019-12');

const all = JSON.parse(readFileSync(FILE, 'utf8'));
Object.assign(all, out, { fetched_exam1: new Date().toISOString().slice(0, 10) });
if (!process.argv.includes('--dry')) writeFileSync(FILE, JSON.stringify(all));
for (const k in out) if (Array.isArray(out[k])) console.log(k, out[k].length, JSON.stringify(out[k].slice(0, 2)), '…', JSON.stringify(out[k].slice(-2)));
// 문장 숫자 확인용
const at = (k, ks) => ks.map((q) => { const r = out[k].find((x) => x[0].indexOf(q) === 0); return q + ' ' + (r ? JSON.stringify(r.slice(1)) : '없음'); }).join(' | ');
const ann = (M, y) => { const ks = keysIn(M, y + '-01', y + '-12'); return ks.reduce((a, k) => a + M.get(k), 0) / ks.length; };
console.log('nomreal', at('c23_nomreal', ['2021-04', '2021-10', '2022-01', '2022-04', '2022-07', '2022-10', '2023-10']));
console.log('연간 2022: 명목', r1((ann(S.GDP, 2022) / ann(S.GDP, 2021) - 1) * 100), '실질', r1((ann(S.GDPC1, 2022) / ann(S.GDPC1, 2021) - 1) * 100), '디플레이터', r1((ann(S.GDPDEF, 2022) / ann(S.GDPDEF, 2021) - 1) * 100));
console.log('imports', JSON.stringify(out.c23_imports));
console.log('inv', JSON.stringify(out.c23_inv));
console.log('real', at('c24_real', ['2021-01', '2021-03', '2021-06', '2022-03', '2022-06', '2023-06']), '| CPI 2021-03→2022-03', r1((S.CPIAUCSL.get('2022-03') / S.CPIAUCSL.get('2021-03') - 1) * 100));
console.log('defl', at('c24_defl', ['1974-10', '1979-01', '1980-01', '1980-04', '1981-01', '1983-01']));
console.log('chain', JSON.stringify(out.c24_chain.slice(-1)), at('c24_chain', ['2010-12', '2019-12']));
console.log('minwage', out.c24_minwage_base, at('c24_minwage', ['1968-02', '1968-12', '2009-07', '2009-12']), JSON.stringify(out.c24_minwage.slice(-1)));
console.log('catch', at('c25_catch', ['1960', '1970', '1980', '1990', '2000', '2010', '2019']), JSON.stringify(out.c25_catch.slice(-1)));
console.log('deficit', at('c26_deficit', ['2019-12', '2020-02', '2020-04', '2020-07', '2020-08', '2020-12', '2021-12']));
console.log('save', at('c26_save', ['2019-12', '2020-02', '2020-04', '2020-12', '2021-03', '2021-12']));
console.log('glut', at('c26_glut', ['1981-09', '1982-01', '1990-01', '2000-01', '2005-07', '2007-12']), '연평균 저축률 1982', r1(ann(S.PSAVERT, 1982)), '2005', r1(ann(S.PSAVERT, 2005)), 'GS10 1982', r1(ann(S.GS10, 1982)), '2005', r1(ann(S.GS10, 2005)));
console.log('itc', JSON.stringify(out.c26_itc));
