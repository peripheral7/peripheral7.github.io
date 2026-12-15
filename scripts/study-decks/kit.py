"""BF·IA 구조화 덱을 쓰는 도구. 글자 크기·색은 public/study/map.css 에만 있다.
글 표기: **굵게**  ==강조==  [[수식]]  {{e|논술형}}  {{p|서술형}}  R_f · R_{E} 아래첨자  ^{2} 위첨자."""
import re, html
from pq import PQ, tag
from wq import WQ   # 기록용: 슬라이드에는 하이라이트만(사용자 2026-12-15 "problem 직접 언급도 삭제하고 하이라이트만")

def t(s):
    s = re.sub(r'\{\{([ep])\|(.+?)\}\}', r'<mark class="w\1">\2</mark>', s)   # Word 논술형(e) · 서술형(p) 표시(그래프 문항도 p): wq.py
    s = re.sub(r'\[\[(.+?)\]\]', r'<span class="m">\1</span>', s)
    s = re.sub(r'\*\*(.+?)\*\*', r'<b>\1</b>', s)
    s = re.sub(r'==(.+?)==', r'<em class="k">\1</em>', s)
    s = re.sub(r'_\{([^}]*)\}', r'<sub>\1</sub>', s)
    s = re.sub(r'_([A-Za-z0-9])', r'<sub>\1</sub>', s)
    s = re.sub(r'\^\{([^}]*)\}', r'<sup>\1</sup>', s)
    return s

def lab(en, ko='', cls='L2', href=None):
    h = f'<div class="{cls}">{t(en)}' + (f'<span class="ko">{t(ko)}</span>' if ko else '') + '</div>'
    return f'<a href="{href}">{h}</a>' if href else h

def tree(root, kids, w0=190, w1=250, w2=270, lp=5):
    """root=(en,ko) · kids=[(en, ko, [(항목, 설명[, 흐리게, 장 key])…], {dim, href})]"""
    out = [f'<div class="tree" style="--w0:{w0}px;--w1:{w1}px;--w2:{w2}px;--lp:{lp}px"><div class="root">{lab(*root)}</div><div class="kids">']
    for k in kids:
        en, ko, leaves = k[:3]; o = k[3] if len(k) > 3 else {}
        d = ' dim' if o.get('dim') else ''
        out.append(f'<div class="node{d}" style="--n:{len(leaves)}"><div class="lab">{lab(en, ko, href=o.get("href"))}</div><div class="kids">')
        for l in leaves:
            ld = ' dim' if len(l) > 2 and l[2] else ''
            nm = f'<a href="@{l[3]}">{t(l[0])}</a>' if len(l) > 3 else t(l[0])
            out.append(f'<div class="node{ld}"><div class="leaf"><span class="L3">{nm}</span><span class="s">{t(l[1])}</span></div></div>')
        out.append('</div></div>')
    return ''.join(out) + '</div></div>'

GAP = '<div style="height:18px"></div>'

def flow(items, par=False):
    """par=True: 순서가 없는 나란한 항목(화살표 없음)"""
    return f'<div class="flow{" par" if par else ""}">' + ''.join(f'<div><div class="L3">{t(a)}</div><p class="s">{t(b)}</p></div>' for a, b in items) + '</div>'

def cols(*parts, c=None, mid=False):
    st = f' style="--c:{c}"' if c else ''
    return f'<div class="cols{" mid" if mid else ""}"{st}>' + ''.join(f'<div>{p}</div>' for p in parts) + '</div>'

def stack(*parts): return '<div class="stack">' + ''.join(f'<div>{p}</div>' for p in parts) + '</div>'

def h3(en, ko=''): return f'<h3>{t(en)}' + (f'<span class="ko">{t(ko)}</span>' if ko else '') + '</h3>'

def defs(rows, d=190):
    return f'<div class="defs" style="--d:{d}px">' + ''.join(f'<div class="L3">{t(a)}</div><div class="s">{t(b)}</div>' for a, b in rows) + '</div>'

def tbl(head, rows, num=False, w=None):
    o = f'<table class="{"num" if num else ""}">'
    if w: o += '<colgroup>' + ''.join(f'<col style="width:{x}">' for x in w) + '</colgroup>'
    if head: o += '<tr>' + ''.join(f'<th>{t(x)}</th>' for x in head) + '</tr>'
    n = len(head or rows[0])
    for r in rows:
        if isinstance(r, str): o += f'<tr class="grp"><td colspan="{n}">{t(r)}</td></tr>'; continue
        c = ''
        if r and r[0] == '#sum': c, r = ' class="sum"', r[1:]
        o += f'<tr{c}>' + ''.join(f'<td>{t(x)}</td>' for x in r) + '</tr>'
    return o + '</table>'

def trap(s, name='Trap'): return f'<div class="trap"><b>{name}</b><span>{t(s)}</span></div>'
def p(s, cls='s'): return f'<p class="{cls}">{t(s)}</p>'

class Chart:
    """좌표 → SVG. 축 글자와 설명은 모두 21px(--t4)."""
    def __init__(s, w, h, x, y, l=64, r=16, top=16, b=62):
        s.w, s.h, s.x, s.y, s.l, s.r, s.t, s.b = w, h, x, y, l, r, top, b; s.o = []
    def X(s, v): return round(s.l + (v - s.x[0]) / (s.x[1] - s.x[0]) * (s.w - s.l - s.r), 1)
    def Y(s, v): return round(s.h - s.b - (v - s.y[0]) / (s.y[1] - s.y[0]) * (s.h - s.t - s.b), 1)
    def axes(s, xt=(), yt=(), xl='', yl='', zero=False):
        y0 = s.Y(0) if zero else s.h - s.b
        s.o.append(f'<path class="ax" d="M{s.l} {s.t}V{s.h - s.b}M{s.l} {y0}H{s.w - s.r}"/>')
        for v, a in xt: s.o.append(f'<text class="ts" x="{s.X(v)}" y="{s.h - s.b + 25}" text-anchor="middle">{a}</text>')
        for v, a in yt: s.o.append(f'<text class="ts" x="{s.l - 10}" y="{s.Y(v) + 7}" text-anchor="end">{a}</text>')
        if xl: s.o.append(f'<text class="ts" x="{s.w - s.r}" y="{s.h - s.b + (52 if xt else 27)}" text-anchor="end">{t_svg(xl)}</text>')
        if yl: s.o.append(f'<text class="ts" x="{s.l + 10}" y="{s.t + 8}">{t_svg(yl)}</text>')
        return s
    def line(s, pts, c='ln'): s.o.append(f'<path class="{c}" d="M' + 'L'.join(f'{s.X(a)} {s.Y(b)}' for a, b in pts) + '"/>'); return s
    def fn(s, f, a, b, c='ln', n=80): return s.line([(a + (b - a) * i / n, f(a + (b - a) * i / n)) for i in range(n + 1)], c)
    def area(s, f, a, b, c='b2', base=0, n=60):
        q = [(a + (b - a) * i / n, f(a + (b - a) * i / n)) for i in range(n + 1)]
        s.o.append(f'<path class="{c}" d="M{s.X(a)} {s.Y(base)}L' + 'L'.join(f'{s.X(u)} {s.Y(v)}' for u, v in q) + f'L{s.X(b)} {s.Y(base)}Z"/>'); return s
    def dot(s, x, y, c='fi', r=6.5): s.o.append(f'<circle class="{c}" cx="{s.X(x)}" cy="{s.Y(y)}" r="{r}"/>'); return s
    def text(s, x, y, a, dx=0, dy=0, c='', an='start'): s.o.append(f'<text class="{c}" x="{s.X(x) + dx}" y="{s.Y(y) + 7 + dy}" text-anchor="{an}">{t_svg(a)}</text>'); return s
    def rect(s, x0, x1, y0, y1, c='b1'):
        X0, X1, Y0, Y1 = s.X(x0), s.X(x1), s.Y(y1), s.Y(y0)
        s.o.append(f'<rect class="{c}" x="{X0}" y="{Y0}" width="{round(X1 - X0, 1)}" height="{round(Y1 - Y0, 1)}"/>'); return s
    def raw(s, x): s.o.append(x); return s
    def __str__(s): return f'<svg viewBox="0 0 {s.w} {s.h}" role="img">' + ''.join(s.o) + '</svg>'

def reaction(w, h, lo, hi, over, under, days, before, yt, xl, words, l=64, b=62, yl=''):
    """뉴스에 대한 세 반응(효율적 · 과잉 · 과소). 세 곡선은 발표일의 점에서 시작해 days 일에 같은 값으로 모인다."""
    pad = (over - lo) * .16
    c = Chart(w, h, (-before, days), (lo - pad, over + pad), l=l, r=118, top=8, b=b)
    c.axes([(0, 'News')], yt, xl, yl)
    c.line([(0, lo - pad), (0, over + pad)], 'lh').line([(-before, lo), (0, lo)], 'ln')
    ease = lambda x: (1 - x / days) ** 2.4
    c.fn(lambda x: hi + (under - hi) * ease(x), 0, days, 'ld').fn(lambda x: hi + (over - hi) * ease(x), 0, days, 'la').line([(0, hi), (days, hi)], 'ln')
    c.dot(0, under, 'fm').dot(0, over, 'fa').dot(0, hi)
    x = days * .2
    c.text(x, hi + (over - hi) * ease(x), words[0], 14, -16, 'ta').text(days, hi, words[1], 12, 0, 't3').text(x, hi + (under - hi) * ease(x), words[2], 18, 20, 'ts')
    return str(c)

def t_svg(a):
    a = a.replace('&', '&amp;').replace('<', '&lt;')
    def sub(m): return f'<tspan dy="5" font-size="15">{m.group(1)}</tspan><tspan dy="-5">​</tspan>'
    a = re.sub(r'_\{([^}]*)\}', sub, a); return re.sub(r'_([A-Za-z0-9])', sub, a)

def lec_marks(b, rng, where):
    """큰 항목(.L2 · h3)에 강의 슬라이드 범위를 붙인다: data-lec, 마우스를 올리면 map.css 가 보여 준다. 범위표는 lec.py"""
    left = {k for k in rng if k}
    def one(m):
        plain = html.unescape(re.sub(r'<[^>]+>', '', m.group(0))).strip()
        k = max((k for k in rng if k and plain.startswith(k)), key=len, default=None)
        if not k: return m.group(0)
        left.discard(k)
        return re.sub(r'^<(\w+)', rf'<\1 data-lec="{lec_text(rng[k])}"', m.group(0))
    b = re.sub(r'<div class="L2">.*?</div>|<h3>.*?</h3>', one, b, flags=re.S)
    assert not left, (where, 'lec.py 의 항목이 슬라이드에 없다', left)
    return b

# 축약어에 마우스를 올리면 전체 이름(사용자 2026-12-15: "GP, LPs 등 축약어 호버시에 전체 단어"). BF · IA 덱 본문에만, 그림(svg) 안은 빼고.
ABBR = {
 'NPV': 'Net present value', 'IRR': 'Internal rate of return', 'MIRR': 'Modified internal rate of return', 'PI': 'Profitability index',
 'AAR': 'Average accounting return', 'PV': 'Present value', 'FV': 'Future value', 'CF': 'Cash flow', 'OCF': 'Operating cash flow',
 'FCF': 'Free cash flow', 'NWC': 'Net working capital', 'NOPAT': 'Net operating profit after tax', 'MACRS': 'Modified Accelerated Cost Recovery System',
 'BV': 'Book value', 'MV': 'Market value', 'SD': 'Standard deviation', 'SML': 'Security market line', 'CML': 'Capital market line',
 'CAL': 'Capital allocation line', 'SCL': 'Security characteristic line', 'CAPM': 'Capital asset pricing model', 'APT': 'Arbitrage pricing theory',
 'WACC': 'Weighted average cost of capital', 'DGM': 'Dividend growth model', 'MRP': 'Market risk premium', 'EPS': 'Earnings per share',
 'ROE': 'Return on equity', 'EBIT': 'Earnings before interest and taxes', 'P/E': 'Price-earnings ratio', 'D/E': 'Debt-equity ratio',
 'D/V': 'Debt ÷ firm value', 'E/V': 'Equity ÷ firm value', 'M&M': 'Modigliani and Miller', 'YTM': 'Yield to maturity', 'YTC': 'Yield to call',
 'EAR': 'Effective annual rate', 'APR': 'Annual percentage rate', 'HPR': 'Holding-period return', 'CAR': 'Cumulative abnormal return',
 'SMB': 'Small minus big', 'HML': 'High minus low', 'NAV': 'Net asset value', 'ETF': 'Exchange-traded fund', 'MBS': 'Mortgage-backed securities',
 'ELS': 'Equity-linked securities', 'OTC': 'Over the counter', 'OCC': 'Options Clearing Corporation', 'VaR': 'Value at risk',
 'GDP': 'Gross domestic product', 'AGM': 'Annual general meeting', 'CFO': 'Chief financial officer',
 'VC': 'Venture capital', 'CVC': 'Corporate venture capital', 'GP': 'General partner (the VC firm)', 'LP': 'Limited partner (the fund’s investors)',
 'IPO': 'Initial public offering', 'SEC': 'Securities and Exchange Commission', 'SPAC': 'Special purpose acquisition company',
 'ICO': 'Initial coin offering', 'ESOP': 'Employee stock ownership plan',
}
_AB = re.compile(r'(?<![\w/&])(' + '|'.join('(?:&amp;|&)'.join(re.escape(x) for x in k.split('&')) for k in sorted(ABBR, key=len, reverse=True)) + r')(s?)(?![\w/&;])')

def _ab_text(b):
    """태그와 svg 를 뺀 본문 글자"""
    return re.sub(r'<[^>]+>', ' ', re.sub(r'<svg\b.*?</svg>', ' ', b, flags=re.S))

def abbr_home(slides):
    """축약어마다 풀이를 띄울 슬라이드 하나(사용자 2026-12-16: "중복되는건 그 단어가 소개되는 슬라이드에만").
    slides: [(장 key, 제목, 본문)] 덱 순서. 제목에 그 축약어나 전체 이름이 있는 첫 슬라이드, 없으면 장 슬라이드(front 제외) 가운데
    처음 나오는 곳, 그것도 없으면 처음 나오는 곳. 돌려주는 값: {슬라이드 번호: {축약어, …}}"""
    seen, title_hit, first, first_ch = {}, {}, {}, {}
    for i, (key, title, body) in enumerate(slides):
        tt = _ab_text(title)
        here = {m.group(1).replace('&amp;', '&') for m in _AB.finditer(_ab_text(body))}   # only the body is wrapped
        for k in here:
            first.setdefault(k, i)
            if key != 'front': first_ch.setdefault(k, i)
        for k, full in ABBR.items():
            name = re.sub(r'\s*\(.*\)$', '', full).lower()
            if k in here and k not in title_hit and (re.search(r'(?<![\w/&])' + '(?:&amp;|&)'.join(re.escape(x) for x in k.split('&')) + r's?(?![\w/&])', tt) or name in tt.lower()):
                title_hit[k] = i
    home = {}
    for k in first:
        i = title_hit.get(k, first_ch.get(k, first[k]))
        home.setdefault(i, set()).add(k)
    return home

def abbr(b, only=None):
    """본문의 축약어를 <abbr data-full="…"> 로 감싼다. 태그와 svg 안은 건드리지 않는다.
    only: 이 슬라이드에서 풀이를 띄울 축약어 집합(abbr_home). 각각 이 슬라이드에서 처음 나오는 한 곳만 감싼다"""
    done = set()
    def txt(seg):
        def one(m):
            k = m.group(1).replace('&amp;', '&')
            if only is not None and (k not in only or k in done): return m.group(0)
            done.add(k)
            full = ABBR[k] + ('s' if m.group(2) and not ABBR[k].endswith(')') else '')
            return f'<abbr data-full="{html.escape(full)}">{m.group(0)}</abbr>'
        return _AB.sub(one, seg)
    out = []
    for part in re.split(r'(<svg\b.*?</svg>)', b, flags=re.S):
        if part.startswith('<svg'): out.append(part); continue
        out.append(''.join(x if x.startswith('<') else txt(x) for x in re.split(r'(<[^>]+>)', part)))
    return ''.join(out)

def lec_text(v): return v[1:] if v.startswith('~') else ('Lecture slides ' if re.search('[–,]', v) else 'Lecture slide ') + v

def deck_at(course, key):
    """다른 덱의 장 첫 슬라이드 주소"""
    import importlib
    n = 1
    for k, _, _, sl in importlib.import_module(course).deck.groups:
        if k == key: return f'/study/{course}/#{n}'
        n += len(sl) + (k != 'front')   # 장마다 맨 앞에 시작 장 하나
    raise KeyError((course, key))

OPEN = r'(?:What|Why|How|When|Which|Where|Who|Do|Does|Is|Are|Can|Could|Should)\b'
def plain(en, where, title=False):
    """말투.md: 제목과 소제목은 주제의 이름이다(질문 · 이야기 · 덧붙인 반전이 아니다)"""
    en = re.sub(r'<[^>]+>', '', en)
    bad = '물음표' if '?' in en else '의문사로 시작' if re.match(OPEN, en) else '", and" 로 덧붙임' if title and ', and ' in en else '일곱 단어 초과' if title and len(en.split()) > 7 and '=' not in en else ''
    assert not bad, (where, en, bad, 'scripts/study-decks/말투.md')

class Deck:
    """ch(key, 번호, 이름) 로 장을 열고 add(짧은 이름, 제목, 한국어, 내용…) 로 슬라이드를 더한다."""
    def __init__(s, title, course, home='', gate=False): s.title, s.course, s.home, s.gate, s.groups = title, course, home, gate, []   # home='주소|이름': 도구줄의 대문 단추 · gate=True: 비밀번호를 묻는다(2026-12-14부터 모든 덱이 잠금 없이 열린다)
    def ch(s, key, tag, name): s.groups.append((key, tag, name, []))
    def add(s, short, title, ko, *body): s.groups[-1][3].append((short, title, ko, body))
    def html(s):
        n, start, pos = 0, {}, {}
        for key, _, _, sl in s.groups:
            assert len(sl) % 3 == 0, (key, len(sl), '한 화면 3장에 맞게 장마다 3의 배수로')
            start[key] = n + 1
            n += key != 'front'   # 장 시작 장(번호와 이름만, 사용자 2026-12-14). 본문은 여전히 3의 배수: 쌓아 볼 때 시작 장은 세 장 자리를 혼자 쓴다(deck.js data-opener)
            for i, x in enumerate(sl): n += 1; pos[(key, i)] = n
        out = []
        try: from lec import LEC
        except ImportError: LEC = {}
        used = [(s.course, k, x[0]) for k, _, _, sl in s.groups for x in sl]
        assert all(q in used for q in PQ if q[0] == s.course), 'pq.py 의 이름이 슬라이드에 없다'
        assert all(q in used for q in WQ if q[0] == s.course), 'wq.py 의 이름이 슬라이드에 없다'
        homes = abbr_home([(key, x[1], '\n'.join(x[3])) for key, _, _, sl in s.groups for x in sl]) if s.course in ('bf', 'ia') else {}
        si = -1
        for key, tagno, name, sl in s.groups:
            lec = LEC.get(s.course, {}).get(key) or [{}] * len(sl)
            assert len(lec) == len(sl), (s.course, key, 'lec.py 의 슬라이드 수가 다르다')
            if key != 'front':
                no = tagno.replace('Ch ', '')
                out.append(f'<section class="slide" data-opener data-nonum data-ch="{html.escape(name)}" data-chno="{no}" data-title="{html.escape(tagno + " · " + name)}">\n<p class="op-no">{no}</p>\n<p class="op-nm">{html.escape(name)}</p>\n</section>')
            for i, (short, title, ko, body) in enumerate(sl):
                si += 1
                rail = f'<span class="ch">{tagno} {name}</span>' + ''.join(
                    f'<a href="#{pos[(key, j)]}"{" class=on" if j == i else ""}>{t(x[0])}</a>' for j, x in enumerate(sl)) + tag(s.course, key, short)
                dt = html.escape(f'{tagno} · {re.sub(r"<[^>]+>", "", t(title))}'.strip(' ·'))
                k = f'<span class="ko">{ko}</span>' if ko else ''
                b = re.sub(r'href="@(\w+)"', lambda m: f'href="#{start[m.group(1)]}"', '\n'.join(f'<div class="bk">{x}</div>' for x in body))
                b = re.sub(r'href="@(\w+):(\w+)"', lambda m: f'href="{deck_at(*m.groups())}"', b)
                plain(title, (s.course, key, i), True)
                for x in re.findall(r'<h3>(.*?)(?:<span class="ko"|</h3>)', b) + re.findall(r'<div class="L2">(.*?)(?:<span class="ko"|</div>)', b): plain(x, (s.course, key, i))
                b = lec_marks(b, lec[i], (s.course, key, i))
                if s.course in ('bf', 'ia'): b = abbr(b, homes.get(si, set()))
                hl = f' data-lec="{lec_text(lec[i][""])}"' if lec[i].get('') else ''
                ch = ' data-ch="Map" data-chno=""' if key == 'front' and not i else ''
                out.append(f'<section class="slide"{ch} data-title="{dt}">\n<nav class="rail">{rail}</nav>\n<h2{hl}>{t(title)}{k}</h2>\n<div class="body">\n{b}\n</div>\n</section>')
        gate = '<script src="/study/gate.js"></script>\n' if s.gate else ''
        home = ' data-home="%s" data-home-name="%s"' % tuple(s.home.split('|')) if s.home else ''
        return f'''<!DOCTYPE html>
<html lang="en">
<head>
<meta name="pinterest" content="nopin">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
{gate}<title>{s.title}</title>
<link rel="stylesheet" href="/slides/deck.css?v=20261214b">
<link rel="stylesheet" href="/study/map.css?v=20261216a">
<!-- scripts/study-decks/build.py 가 만든 파일. 내용은 scripts/study-decks/{s.course}.py 를 고치고 다시 만든다.
     data-stack="3": 세로 27인치처럼 긴 화면에서는 세 장이 함께 보인다. 장(chapter)마다 슬라이드 수가 3의 배수라 PageDown 으로 넘기면 장 단위로 맞는다. -->
</head>
<body class="map" data-stack="3"{home}>
<noscript>JavaScript is required.</noscript>
<main id="stage">
''' + '\n\n'.join(out) + '''
</main>
<script src="/slides/deck.js?v=20261215a"></script>
</body>
</html>
'''
