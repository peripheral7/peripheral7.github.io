"""#4 Investment criteria 의 MIRR 항목을 누르면 여는 창: 강의 23쪽 연습문제를 세 방식 탭으로.
버튼은 BTN, 창은 POP(). 탭은 라디오 + :has 라서 탭 전환에는 스크립트가 없다."""

R = .10
CF = [-10000, 18000, 6000, -15000]
PV_OUT = 15000 / 1.1 ** 3
FV_IN = 18000 * 1.1 ** 2 + 6000 * 1.1
X = [250, 450, 650, 850]   # t = 0..3 의 가로 위치
A = abs(sum(c / 1.1 ** t for t, c in enumerate(CF)) - 52.59) < .01
assert A and round(PV_OUT, 2) == 11269.72 and round(FV_IN) == 28380

BTN = '<button type="button" class="mirrbtn" popovertarget="mirr">MIRR ▸</button>'


def diagram(moves, result):
    """moves = [(출발 t, 도착 t, 곱하기 글자, 글자 위치 0..1)] · result = 옮긴 뒤 현금흐름"""
    o = ['<svg viewBox="0 0 960 300" role="img">',
         '<text class="ts" x="0" y="27">Year</text><text class="ts" x="0" y="72">Cash flow</text><text class="ts" x="0" y="277">Modified</text>']
    for i, x in enumerate(X):
        o.append(f'<text class="ts" x="{x}" y="27" text-anchor="middle">{i}</text>')
        o.append(f'<text class="t3" x="{x}" y="72" text-anchor="middle">{money(CF[i])}</text>')
        cls = 'ta' if any(b == i and a != b for a, b, *_ in moves) else 't3'
        o.append(f'<text class="{cls}" x="{x}" y="277" text-anchor="middle">{result[i]}</text>')
    o.append('<path class="ax" d="M170 41H930M170 236H930"/>')
    for a, b, lab, at in moves:
        x0, x1, y0, y1 = X[a], X[b], 88, 248
        cls = 'ld' if a == b else 'la'
        o.append(f'<path class="{cls}" d="M{x0} {y0}L{x1} {y1}"/>')
        if a != b:
            o.append(f'<path class="fa" d="M{x1} {y1 + 5}' + head(x1 - x0, y1 - y0) + 'z"/>')
            lx, ly = x0 + (x1 - x0) * at, y0 + (y1 - y0) * at
            o.append(f'<rect class="bg" x="{lx - 50}" y="{ly - 17}" width="100" height="31"/><text class="ta" x="{lx}" y="{ly + 6}" text-anchor="middle">{lab}</text>')
    return ''.join(o) + '</svg>'


def head(dx, dy):
    """화살촉: (dx, dy) 방향의 삼각형"""
    n = (dx * dx + dy * dy) ** .5
    ux, uy = dx / n, dy / n
    a = (-ux * 17 - uy * 8, -uy * 17 + ux * 8)
    b = (uy * 16, -ux * 16)
    return f'l{a[0]:.1f} {a[1]:.1f}l{b[0]:.1f} {b[1]:.1f}'


def money(v): return ('+' if v > 0 else '–') + f'{abs(v):,.0f}'


def steps(rows):
    return '<table class="steps">' + ''.join(
        f'<tr class="{"ans" if i == len(rows) - 1 else ""}"><td>{i + 1}</td><td>{a}</td><td>{b}</td></tr>' for i, (a, b) in enumerate(rows)) + '</table>'


def keys(rows, title='BA II Plus'):
    """rows = [(누르는 순서, 화면에 나오는 값)] · 누르는 순서의 단추는 | 로 나눈다"""
    return f'<div class="keys"><p>{title}</p>' + ''.join(
        '<div class="kr"><span>' + ''.join(f'<kbd>{k}</kbd>' for k in a.split('|')) + f'</span><b>{b}</b></div>' for a, b in rows) + '</div>'


def panel(n, rule, moves, result, rows, k):
    return f'<div class="pane p{n}"><p class="rule">{rule}</p>{diagram(moves, result)}{steps(rows)}{keys(*k)}</div>'


def POP():
    tabs = [('1 Discounting', '할인'), ('2 Reinvestment', '재투자'), ('3 Combination', '결합')]
    panes = [
        panel(1, 'Negative cash flows after today → year 0. Inflows stay where they are.',
              [(0, 0, '', 0), (1, 1, '', 0), (2, 2, '', 0), (3, 0, '÷ 1.10³', .3)],
              ['–21,269.72', '+18,000', '+6,000', '0'],
              [('PV of the cleanup cost', '15,000 ÷ 1.10³ = 15,000 ÷ 1.331 = <b>11,269.72</b>'),
               ('New year 0 cash flow', '–10,000 – 11,269.72 = <b>–21,269.72</b>'),
               ('Equation', '0 = –21,269.72 + 18,000 ÷ (1 + MIRR) + 6,000 ÷ (1 + MIRR)²'),
               ('MIRR', '1 + MIRR = 1.1022 → <em class="k">10.22%</em>')],
              ([('2nd|CLR TVM|3|N|10|I/Y|15000|FV|CPT|PV', '–11,269.72'),
                ('–|10000|=|STO|1', '–21,269.72'),
                ('CF|2nd|CLR WORK|RCL|1|ENTER|↓|18000|ENTER|↓|↓|6000|ENTER', ''),
                ('IRR|CPT', '10.22')],)),
        panel(2, 'Every cash flow except the first → year 3.',
              [(0, 0, '', 0), (3, 3, '', 0), (1, 3, '× 1.10²', .27), (2, 3, '× 1.10', .62)],
              ['–10,000', '0', '0', '+13,380'],
              [('Year 1 to year 3', '18,000 × 1.10² = 18,000 × 1.21 = <b>21,780</b>'),
               ('Year 2 to year 3', '6,000 × 1.10 = <b>6,600</b>'),
               ('New year 3 cash flow', '21,780 + 6,600 – 15,000 = <b>13,380</b>'),
               ('MIRR', '(13,380 ÷ 10,000)^(1/3) – 1 = 1.338^(1/3) – 1 = <em class="k">10.19%</em>')],
              ([('2nd|QUIT|2nd|CLR TVM|3|N|10000|+/–|PV', ''),
                ('18000|×|1.1|+|6000|=|×|1.1|–|15000|=|FV', '13,380'),
                ('CPT|I/Y', '10.19')],)),
        panel(3, 'All outflows → year 0. All inflows → year 3.',
              [(0, 0, '', 0), (3, 0, '÷ 1.10³', .72), (1, 3, '× 1.10²', .25), (2, 3, '× 1.10', .62)],
              ['–21,269.72', '0', '0', '+28,380'],
              [('PV of outflows', '10,000 + 15,000 ÷ 1.10³ = <b>21,269.72</b>'),
               ('FV of inflows', '18,000 × 1.10² + 6,000 × 1.10 = 21,780 + 6,600 = <b>28,380</b>'),
               ('Ratio', '28,380 ÷ 21,269.72 = 1.33429'),
               ('MIRR', '1.33429^(1/3) – 1 = <em class="k">10.09%</em>')],
              ([('2nd|QUIT|2nd|CLR TVM|3|N|RCL|1|PV', '–21,269.72 (from tab 1)'),
                ('18000|×|1.1|+|6000|=|×|1.1|=|FV', '28,380'),
                ('CPT|I/Y', '10.09')],)),
    ]
    radios = ''.join(f'<input type="radio" name="mirrtab" id="mirr{i}"{" checked autofocus" if i == 1 else ""}><label for="mirr{i}">{en}<span>{ko}</span></label>'
                     for i, (en, ko) in enumerate(tabs, 1))
    return (f'<style>{CSS}</style><div id="mirr" popover>'
            '<div class="top"><p class="ttl">MIRR<span>수정내부수익률 · Practice problem, slide 23</span></p><button type="button" popovertarget="mirr" popovertargetaction="hide" aria-label="Close">✕</button></div>'
            '<p class="q">Cash flows –10,000 · +18,000 · +6,000 · –15,000 (cleanup) in years 0–3, r = 10%. Signs change twice.</p>'
            f'<div class="tabs">{radios}</div>' + ''.join(panes) +
            '<p class="end"><b>10.22% · 10.19% · 10.09%</b> are all above 10% → <em class="k">accept</em>. NPV at 10% = +$52.59.</p>'
            '<p class="tip"><b>Exam order 1 → 3 → 2</b>STO 1 keeps –21,269.72 for tab 3, and 28,380 – 15,000 = 13,380 for tab 2. Check once: 2nd P/Y = 1.</p></div>'
            f'<script>{JS}</script>')


# 창이 열린 동안에는 방향키·휠·손가락 쓸기가 뒤의 슬라이드를 넘기지 않는다
JS = """(function(){var p=document.getElementById('mirr');if(!p)return;
window.addEventListener('keydown',function(e){if(p.matches(':popover-open')&&e.key!=='Escape'&&e.key!=='Tab')e.stopPropagation()},true);
['wheel','touchstart','touchmove','touchend','click'].forEach(function(n){p.addEventListener(n,function(e){e.stopPropagation()},{passive:true})})})();"""

CSS = """
.map .bk:has(>#mirr){display:contents}
.map .mirrbtn{font:inherit; color:var(--acc); background:none; border:1.5px solid var(--acc); padding:0 12px; cursor:pointer}
.map .mirrbtn:hover{background:var(--acc); color:#fff} html.dark .map .mirrbtn:hover{color:#000}
.map #mirr{width:min(1040px,96vw); max-height:94vh; overflow:auto; margin:auto; padding:22px 30px 24px; border:2px solid currentColor; background:#fff; color:#111;
  font-size:clamp(14px,2.1vw,20px); line-height:1.4; text-align:left; white-space:normal; overscroll-behavior:contain}
html.dark .map #mirr{background:#111; color:#eee}
.map #mirr::backdrop{background:rgba(0,0,0,.55)}
.map #mirr p{margin:0}
.map #mirr .top{display:flex; justify-content:space-between; align-items:start; gap:16px}
.map #mirr .ttl{font-size:1.6em; font-weight:700; line-height:1.2}
.map #mirr .ttl span{margin-left:.6em; font-size:.62em; font-weight:450; color:var(--soft)}
.map #mirr .top button{font:inherit; color:inherit; background:none; border:0; padding:2px 8px; cursor:pointer}
.map #mirr .q{margin-top:6px; color:var(--soft)}
.map #mirr .tabs{display:flex; margin-top:14px; border-bottom:1.5px solid var(--line)}
.map #mirr .tabs input{position:absolute; opacity:0; pointer-events:none}
.map #mirr .tabs label{flex:1; padding:8px 4px; text-align:center; font-weight:600; cursor:pointer; color:var(--soft); border-bottom:4px solid transparent; margin-bottom:-1.5px}
.map #mirr .tabs label span{margin-left:.45em; font-weight:450}
.map #mirr .tabs input:checked+label{color:var(--acc); border-bottom-color:var(--acc)}
.map #mirr .tabs input:focus-visible+label{outline:2px solid var(--acc); outline-offset:-2px}
.map #mirr .pane{display:none}
.map #mirr:has(#mirr1:checked) .p1,.map #mirr:has(#mirr2:checked) .p2,.map #mirr:has(#mirr3:checked) .p3{display:block}
.map #mirr .rule{margin:14px 0 8px; font-weight:600}
.map #mirr svg .bg{fill:#fff} html.dark .map #mirr svg .bg{fill:#111}
.map .slide #mirr table.steps{margin-top:14px; border-top:1.5px solid currentColor}
.map .slide #mirr table.steps td{font-size:inherit; font-weight:400; color:inherit; padding:6px 14px 6px 0; text-align:left}
.map .slide #mirr table.steps td:first-child{width:1.4em; color:var(--soft)}
.map .slide #mirr table.steps td:nth-child(2){width:27%; font-weight:600}
.map .slide #mirr table.steps tr.ans td{font-weight:650}
.map #mirr .keys{margin-top:12px; padding:8px 0 2px; border-top:1.5px solid var(--line)}
.map #mirr .keys p{font-weight:700; margin-bottom:6px}
.map #mirr .kr{display:flex; align-items:baseline; justify-content:space-between; gap:14px; padding:3px 0}
.map #mirr .kr span{display:flex; flex-wrap:wrap; gap:4px}
.map #mirr kbd{font:inherit; font-size:.85em; min-width:1.9em; padding:0 6px; text-align:center; border:1px solid var(--line); border-bottom-width:2.5px; border-radius:4px}
.map #mirr .kr b{white-space:nowrap}
.map #mirr .tip{margin-top:6px; color:var(--soft)}
.map #mirr .tip b{margin-right:.8em; color:inherit}
.map #mirr .end{margin-top:12px; padding-top:10px; border-top:1px solid var(--hair)}
@media (max-width:600px){.map #mirr{padding:14px 14px 16px} .map #mirr .tabs label span{display:none} .map #mirr .tabs label{min-width:0; font-size:.9em; overflow-wrap:anywhere} .map #mirr .kr b{white-space:normal; text-align:right}}
@media print{.map #mirr,.map .mirrbtn{border:0}}
"""
