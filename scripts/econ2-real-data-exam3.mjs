// Econ2 현실 연결 — Exam 3(Ch35 · Ch31 · Ch32) 사례 데이터만 받아 real-data.json 에 덧붙인다(기존 키는 그대로).
// 실행: node scripts/econ2-real-data-exam3.mjs   (값이 바뀌면 real.js · real-ko.js 의 Ch35 · 31 · 32 카드 문장 숫자도 함께 확인)
//   Ch35  c35_great(1961–71) · c35_volcker(1978–86) · c35_oil14(2013–16): CPI 전년 같은 달 대비 % · 실업률
//         (1973 오일 쇼크는 c33_oil, 2022–24 는 c33_oil22 를 그대로 쓴다)
//   Ch32  c32_twin(1978–91, 연간): 연방 재정수지 · 순수출, GDP 대비 % / c32_won(1996–99): 원/달러 월평균
//         c32_tariff(2016–19): 재화 · 서비스 무역수지, 직전 12개월 합계(십억 달러)
//   Ch31  c31_ppp(2019–2025-04): 튀르키예 리라/달러 · 물가 비율(튀르키예 CPI ÷ 미국 CPI), 2019-01 = 100
import { readFileSync, writeFileSync } from 'node:fs';

const FILE = new URL('../public/econ2/graphs/real-data.json', import.meta.url);
const get = async (id) => {
  const r = await fetch('https://fred.stlouisfed.org/graph/fredgraph.csv?id=' + id);
  if (!r.ok) throw new Error(id + ' ' + r.status);
  return (await r.text()).trim().split('\n').slice(1).map((l) => l.split(',')).filter(([, v]) => v !== '.' && v !== '').map(([d, v]) => [d, +v]);
};
const r1 = (x) => Math.round(x * 10) / 10;
const ym = (a) => new Map(a.map(([d, v]) => [d.slice(0, 7), v]));
const prevY = (k) => (+k.slice(0, 4) - 1) + k.slice(4);
const keysIn = (m, a, b) => [...m.keys()].filter((k) => k >= a && k <= b);

const [cpi, ur, nxs, bud, won, bal, tcpi, lira] = await Promise.all(['CPIAUCSL', 'UNRATE', 'A019RE1A156NBEA', 'FYFSGDA188S', 'EXKOUS', 'BOPGSTB', 'TURCPIALLMINMEI', 'CCUSMA02TRM618N'].map(get));
const CPI = ym(cpi), UR = ym(ur);
const inf = (k) => r1((CPI.get(k) / CPI.get(prevY(k)) - 1) * 100);
const pc = (a, b) => keysIn(CPI, a, b).map((k) => [k, inf(k), UR.get(k)]);
const out = { c35_great: pc('1961-01', '1971-12'), c35_volcker: pc('1978-01', '1986-12'), c35_oil14: pc('2013-01', '2016-12') };
{ const N = new Map(nxs.map(([d, v]) => [d.slice(0, 4), v])), B = new Map(bud.map(([d, v]) => [d.slice(0, 4), v]));
  out.c32_twin = []; for (let y = 1978; y <= 1991; y++) out.c32_twin.push([y + '-06', r1(B.get(String(y))), r1(N.get(String(y)))]); }   // 연간 값을 그 해 6월 자리에
{ const W = ym(won); out.c32_won = keysIn(W, '1996-01', '1999-12').map((k) => [k, Math.round(W.get(k))]); }
{ const B = ym(bal), ks = [...B.keys()];
  out.c32_tariff = keysIn(B, '2016-01', '2019-12').map((k) => { const i = ks.indexOf(k); return [k, Math.round(ks.slice(i - 11, i + 1).reduce((a, q) => a + B.get(q), 0) / 1000)]; }); }
{ const T = ym(tcpi), L = ym(lira), k0 = '2019-01';
  out.c31_ppp = keysIn(T, k0, '2025-04').filter((k) => L.has(k) && CPI.has(k)).map((k) => [k, Math.round(L.get(k) / L.get(k0) * 100), Math.round(T.get(k) / T.get(k0) / (CPI.get(k) / CPI.get(k0)) * 100)]); }

const all = JSON.parse(readFileSync(FILE, 'utf8'));
Object.assign(all, out, { fetched_exam3: new Date().toISOString().slice(0, 10) });
writeFileSync(FILE, JSON.stringify(all));
for (const k in out) console.log(k, out[k].length, JSON.stringify(out[k].slice(0, 2)), '…', JSON.stringify(out[k].slice(-2)));
// 문장 숫자 확인용
const at = (k, ks) => ks.map((q) => q + ' ' + JSON.stringify(out[k].find((r) => r[0] === q).slice(1))).join(' | ');
console.log('great', at('c35_great', ['1961-12', '1965-12', '1968-12', '1969-12', '1970-02', '1970-12']));
console.log('volcker', at('c35_volcker', ['1979-10', '1980-03', '1982-11', '1982-12', '1983-07', '1983-12', '1984-12']));
console.log('oil14', at('c35_oil14', ['2014-06', '2015-01', '2015-09', '2015-12', '2016-12']));
console.log('twin', JSON.stringify(out.c32_twin));
console.log('won', at('c32_won', ['1996-12', '1997-10', '1997-12', '1998-01', '1998-12']));
console.log('tariff', at('c32_tariff', ['2016-12', '2017-12', '2018-06', '2018-12', '2019-12']));
console.log('ppp', at('c31_ppp', ['2021-09', '2022-10', '2023-12', '2025-04']));
