"""PI and budget 슬라이드의 "IRR or MIRR" 에서 MIRR 을 누르면 여는 창: 강의 23쪽 연습문제를 세 방식 나란히(원 공식 · 도식 · 숫자 · 계산기 입력).
버튼은 BTN, 창은 POP()."""

R = .10
CF = [-10000, 18000, 6000, -15000]
PV_OUT = 15000 / 1.1 ** 3
FV_IN = 18000 * 1.1 ** 2 + 6000 * 1.1
X = [50, 155, 260, 370]   # t = 0..3 의 가로 위치
assert abs(sum(c / 1.1 ** t for t, c in enumerate(CF)) - 52.59) < .01 and round(PV_OUT, 2) == 11269.72 and round(FV_IN) == 28380

BTN = '<button type="button" class="mirrbtn" popovertarget="mirr">MIRR ▸</button>'


def diagram(moves, result):
    """moves = [(출발 t, 도착 t, 곱하기 글자, 글자 위치 0..1)] · result = 옮긴 뒤 현금흐름"""
    o = ['<svg viewBox="0 0 430 215" role="img">']
    for i, x in enumerate(X):
        o.append(f'<text class="ts" x="{x}" y="15" text-anchor="middle">t = {i}</text>')
        o.append(f'<text class="v" x="{x}" y="44" text-anchor="middle">{money(CF[i])}</text>')
        cls = 'v ta' if any(b == i and a != b for a, b, *_ in moves) else 'v'
        o.append(f'<text class="{cls}" x="{x}" y="204" text-anchor="middle">{result[i]}</text>')
    o.append('<path class="ax" d="M8 24H422M8 180H422"/>')
    for a, b, lab, at in moves:
        x0, x1, y0, y1 = X[a], X[b], 56, 184
        o.append(f'<path class="{"ld" if a == b else "la"}" d="M{x0} {y0}L{x1} {y1}"/>')
        if a != b:
            o.append(f'<path class="fa" d="M{x1} {y1 + 3}' + head(x1 - x0, y1 - y0) + 'z"/>')
            lx, ly = x0 + (x1 - x0) * at, y0 + (y1 - y0) * at
            o.append(f'<rect class="bg" x="{lx - 34}" y="{ly - 12}" width="68" height="23"/><text class="ta" x="{lx}" y="{ly + 5}" text-anchor="middle">{lab}</text>')
    return ''.join(o) + '</svg>'


def head(dx, dy):
    """화살촉: (dx, dy) 방향의 삼각형"""
    n = (dx * dx + dy * dy) ** .5
    ux, uy = dx / n, dy / n
    a = (-ux * 12 - uy * 6, -uy * 12 + ux * 6)
    b = (uy * 12, -ux * 12)
    return f'l{a[0]:.1f} {a[1]:.1f}l{b[0]:.1f} {b[1]:.1f}'


def money(v): return ('+' if v > 0 else '–') + f'{abs(v):,.0f}'


def mi(s): return f'<mi>{s}</mi>'
def mo(s): return f'<mo>{s}</mo>'
def mn(s): return f'<mn>{s}</mn>'
def row(*a): return '<mrow>' + ''.join(a) + '</mrow>'
def frac(a, b): return f'<mfrac>{a}{b}</mfrac>'
def sup(a, b): return f'<msup>{a}{b}</msup>'
def sub(a, b): return f'<msub>{a}{b}</msub>'
CFt = '<msub><mi>CF</mi><mi>t</mi></msub>'
def math(*a): return '<math display="block">' + ''.join(a) + '</math>'


ONE_R = row(mo('('), mn('1'), mo('+'), mi('r'), mo(')'))
ONE_M = row(mo('('), mn('1'), mo('+'), mi('MIRR'), mo(')'))


def root(a, b): return row(mi('MIRR'), mo('='), sup(row(mo('('), frac(a, b), mo(')')), frac(mn('1'), mi('n'))), mo('−'), mn('1'))


def column(n, en, ko, rule, moves, result, formula, nums, ans, k):
    keys_ = ''.join('<div class="kr"><span>' + ''.join(f'<kbd>{x}</kbd>' for x in a.split('|')) + f'</span><b>{b}</b></div>' for a, b in k)
    return (f'<div class="col"><p class="h">{n}. {en}<span>{ko}</span></p><p class="rule">{rule}</p>'
            f'<div class="fx">{formula}</div>{diagram(moves, result)}'
            '<div class="nums">' + ''.join(f'<p>{x}</p>' for x in nums) + f'</div><p class="ans">MIRR = <em class="k">{ans}</em></p>'
            f'<div class="keys">{keys_}</div></div>')


def POP():
    cols_ = [
        column(1, 'Discounting', '할인', 'Negative flows after today → t = 0.',
               [(0, 0, '', 0), (1, 1, '', 0), (2, 2, '', 0), (3, 0, '÷ 1.10³', .3)],
               ['–21,269.72', '+18,000', '+6,000', '0'],
               math(row(sub(mi('CF′'), mn('0')), mo('='), sub(mi('CF'), mn('0')), mo('+'), mo('∑'), frac(row(mi('negative'), '<mspace width="0.3em"/>', CFt), sup(ONE_R, mi('t')))))
               + math(row(mn('0'), mo('='), sub(mi('CF′'), mn('0')), mo('+'), mo('∑'), frac(row(mi('positive'), '<mspace width="0.3em"/>', CFt), sup(ONE_M, mi('t'))))),
               ['15,000 ÷ 1.10³ = 11,269.72', '–10,000 – 11,269.72 = <b>–21,269.72</b>', '0 = –21,269.72 + 18,000 ÷ (1+MIRR) + 6,000 ÷ (1+MIRR)²'],
               '10.22%',
               [('2nd|CLR TVM|3|N|10|I/Y|15000|FV|CPT|PV', '–11,269.72'), ('–|10000|=|STO|1', '–21,269.72'),
                ('CF|2nd|CLR WORK|RCL|1|ENTER|↓|18000|ENTER|↓|↓|6000|ENTER', ''), ('IRR|CPT', '10.22')]),
        column(2, 'Reinvestment', '재투자', 'Every flow except CF<sub>0</sub> → t = n.',
               [(0, 0, '', 0), (3, 3, '', 0), (1, 3, '× 1.10²', .27), (2, 3, '× 1.10', .65)],
               ['–10,000', '0', '0', '+13,380'],
               math(row(mi('TV'), mo('='), '<munderover><mo>∑</mo><mrow><mi>t</mi><mo>=</mo><mn>1</mn></mrow><mi>n</mi></munderover>', CFt, sup(ONE_R, row(mi('n'), mo('−'), mi('t')))))
               + math(root(mi('TV'), row(mo('|'), sub(mi('CF'), mn('0')), mo('|')))),
               ['18,000 × 1.10² = 21,780 · 6,000 × 1.10 = 6,600', 'TV = 21,780 + 6,600 – 15,000 = <b>13,380</b>', '(13,380 ÷ 10,000)^(1/3) – 1'],
               '10.19%',
               [('2nd|QUIT|2nd|CLR TVM|3|N|10000|+/–|PV', ''), ('18000|×|1.1|+|6000|=|×|1.1|–|15000|=|FV', '13,380'), ('CPT|I/Y', '10.19')]),
        column(3, 'Combination', '결합', 'Outflows → t = 0. Inflows → t = n.',
               [(0, 0, '', 0), (3, 0, '÷ 1.10³', .72), (1, 3, '× 1.10²', .25), (2, 3, '× 1.10', .65)],
               ['–21,269.72', '0', '0', '+28,380'],
               math(root(row(mi('FV'), mo('('), mi('inflows'), mo(')')), row(mo('|'), mi('PV'), mo('('), mi('outflows'), mo(')'), mo('|')))),
               ['PV = 10,000 + 15,000 ÷ 1.10³ = <b>21,269.72</b>', 'FV = 18,000 × 1.10² + 6,000 × 1.10 = <b>28,380</b>', '(28,380 ÷ 21,269.72)^(1/3) – 1'],
               '10.09%',
               [('2nd|QUIT|2nd|CLR TVM|3|N|RCL|1|PV', '–21,269.72'), ('18000|×|1.1|+|6000|=|×|1.1|=|FV', '28,380'), ('CPT|I/Y', '10.09')]),
    ]
    return (f'<style>{CSS}</style><div id="mirr" popover>'
            '<div class="top"><p class="ttl">MIRR<span>수정내부수익률 · Practice problem, lecture slide 23</span></p><button type="button" popovertarget="mirr" popovertargetaction="hide" aria-label="Close">✕</button></div>'
            '<p class="q">Cash flows –10,000 · +18,000 · +6,000 · –15,000 (cleanup), t = 0–3 (n = 3), r = 10%. Signs change twice.</p>'
            '<div class="grid">' + ''.join(cols_) + '</div>'
            '<p class="end"><b>10.22% · 10.19% · 10.09%</b> are all above 10% → <em class="k">accept</em>. NPV at 10% = +$52.59.</p>'
            '<p class="tip"><b>Calculator order 1 → 3 → 2</b>STO 1 keeps –21,269.72 for method 3, and 28,380 – 15,000 = 13,380 for method 2. Check once: 2nd P/Y = 1.</p></div>'
            f'<script>{JS}</script>')


# 창이 열린 동안에는 방향키·휠·손가락 쓸기가 뒤의 슬라이드를 넘기지 않는다
JS = """(function(){var p=document.getElementById('mirr');if(!p)return;
window.addEventListener('keydown',function(e){if(p.matches(':popover-open')&&e.key!=='Escape'&&e.key!=='Tab')e.stopPropagation()},true);
['wheel','touchstart','touchmove','touchend','click'].forEach(function(n){p.addEventListener(n,function(e){e.stopPropagation()},{passive:true})})})();"""

CSS = """
.map .bk:has(>#mirr){display:contents}
.map .mirrbtn{font:inherit; color:var(--acc); background:none; border:0; border-bottom:2px solid var(--acc); padding:0; cursor:pointer}
.map .mirrbtn:hover{background:var(--acc); color:#fff} html.dark .map .mirrbtn:hover{color:#000}
.map #mirr{width:min(1360px,97vw); max-height:95vh; overflow:auto; margin:auto; padding:18px 24px 18px; border:2px solid currentColor; background:#fff; color:#111;
  font-size:clamp(13px,1.15vw,16px); line-height:1.4; text-align:left; white-space:normal; overscroll-behavior:contain}
html.dark .map #mirr{background:#111; color:#eee}
.map #mirr::backdrop{background:rgba(0,0,0,.55)}
.map #mirr p{margin:0}
.map #mirr .top{display:flex; justify-content:space-between; align-items:start; gap:16px}
.map #mirr .ttl{font-size:1.6em; font-weight:700; line-height:1.2}
.map #mirr .ttl span{margin-left:.6em; font-size:.62em; font-weight:450; color:var(--soft)}
.map #mirr .top button{font:inherit; color:inherit; background:none; border:0; padding:2px 8px; cursor:pointer}
.map #mirr .q{margin-top:4px; color:var(--soft)}
.map #mirr .grid{display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:0 22px; margin-top:12px}
.map #mirr .col{display:grid; grid-row:span 7; grid-template-rows:subgrid; row-gap:8px; align-content:start; border-top:2px solid currentColor; padding-top:8px}
.map #mirr .h{font-size:1.2em; font-weight:700}
.map #mirr .h span{margin-left:.5em; font-size:.8em; font-weight:450; color:var(--soft)}
.map #mirr .rule{color:var(--soft)}
.map #mirr .fx{padding:6px 0; background:color-mix(in srgb, currentColor 6%, transparent); font-size:.95em; overflow-x:auto}
.map #mirr math{margin:3px 0; font-family:"Cambria Math",math}
.map #mirr svg{font-size:15px}
.map #mirr svg .v{font-size:16px; font-weight:600}
.map #mirr svg .v.ta{fill:var(--acc)}
.map #mirr svg .la{stroke-width:2.5}
.map #mirr svg .bg{fill:#fff} html.dark .map #mirr svg .bg{fill:#111}
.map #mirr .nums{font-size:.9em; font-variant-numeric:tabular-nums}
.map #mirr .ans{font-size:1.25em; font-weight:700; padding:4px 0; border-top:1px solid var(--hair); border-bottom:1px solid var(--hair)}
.map #mirr .keys{font-size:.88em}
.map #mirr .kr{display:flex; align-items:baseline; justify-content:space-between; gap:8px; padding:2px 0}
.map #mirr .kr span{display:flex; flex-wrap:wrap; gap:3px}
.map #mirr kbd{font:inherit; min-width:1.8em; padding:0 4px; text-align:center; border:1px solid var(--line); border-bottom-width:2px; border-radius:4px}
.map #mirr .kr b{white-space:nowrap}
.map #mirr .end{margin-top:12px; padding-top:8px; border-top:1px solid var(--hair)}
.map #mirr .tip{margin-top:2px; color:var(--soft)}
.map #mirr .tip b{margin-right:.8em; color:inherit}
@media (max-width:820px){.map #mirr{font-size:14px; padding:14px} .map #mirr .grid{grid-template-columns:minmax(0,1fr); gap:18px 0} .map #mirr .col{grid-row:auto; grid-template-rows:none}}
@media print{.map .mirrbtn{border:0; color:inherit}}
"""
