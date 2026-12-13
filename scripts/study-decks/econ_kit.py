"""Econ II · Econometrics 구조화 덱이 함께 쓰는 작은 도구. kit.py 와 map.css 는 그대로 두고 여기에만 더한다.
글자는 map.css 의 네 단계만 쓴다(그림 안 글자는 21px, 이름표만 t3 24px)."""
import math
from kit import *

def gap(n=14): return f'<div style="height:{n}px"></div>'

_FILL = {'la': 'fa', 'ln': 'fi', 'ld': 'fm', 'lh': 'fm'}

def _head(x0, y0, x1, y1, cls, n=11):
    a = math.atan2(y1 - y0, x1 - x0); bx, by = x1 - n * math.cos(a), y1 - n * math.sin(a)
    px, py = -math.sin(a) * n * .5, math.cos(a) * n * .5
    return (f'<path class="{cls}" d="M{x0:.1f} {y0:.1f}L{bx:.1f} {by:.1f}"/>'
            f'<path class="{_FILL[cls]}" d="M{x1:.1f} {y1:.1f}L{bx + px:.1f} {by + py:.1f}L{bx - px:.1f} {by - py:.1f}Z"/>')

def arrow(c, x0, y0, x1, y1, cls='la'):
    """Chart 의 자료 좌표로 그리는 화살표."""
    return c.raw(_head(c.X(x0), c.Y(y0), c.X(x1), c.Y(y1), cls))

def xtick(c, v, a, cls='ts'): return c.raw(f'<text class="{cls}" x="{c.X(v)}" y="{c.h - c.b + 25}" text-anchor="middle">{t_svg(a)}</text>')
def ytick(c, v, a, cls='ts'): return c.raw(f'<text class="{cls}" x="{c.l - 10}" y="{c.Y(v) + 7}" text-anchor="end">{t_svg(a)}</text>')


class Mkt:
    """수요·공급 그림. 좌표는 가로·세로 0–10, 공급 y = x + s, 수요 y = 10 – x + d (s·d = 위로 옮긴 폭).
    축 이름은 그림 밖(세로축 위, 가로축 오른쪽 아래)에 둔다."""
    def __init__(s, w, h, xl='', yl='', l=58, r=64, top=36, b=58, lo=1.3, hi=8.7):
        s.c = Chart(w, h, (0, 10), (0, 10), l=l, r=r, top=top, b=b); s.lo, s.hi = lo, hi
        s.c.axes()
        if yl: s.c.raw(f'<text class="ts" x="{l - 44 if l > 50 else 4}" y="{top - 14}">{t_svg(yl)}</text>')
        if xl: s.c.raw(f'<text class="ts" x="{w - 4}" y="{h - b + 50}" text-anchor="end">{t_svg(xl)}</text>')
    def S(s, sh=0, cls='ln', lab='S', lc=None, lo=None, hi=None):
        a, b = max(lo or s.lo, s.lo - sh), min(hi or s.hi, s.hi - sh)
        s.c.line([(a, a + sh), (b, b + sh)], cls)
        if lab: s.c.text(b, b + sh, lab, 8, -6, lc or ('ta' if cls == 'la' else 't3' if cls == 'ln' else 'ts'))
        return s
    def D(s, sh=0, cls='ln', lab='D', lc=None, lo=None, hi=None):
        a, b = max(lo or s.lo, s.lo + sh), min(hi or s.hi, s.hi + sh)
        s.c.line([(a, 10 - a + sh), (b, 10 - b + sh)], cls)
        if lab: s.c.text(b, 10 - b + sh, lab, 8, 8, lc or ('ta' if cls == 'la' else 't3' if cls == 'ln' else 'ts'))
        return s
    def V(s, x, cls='ln', lab='', lc=None, lo=None, hi=None):
        s.c.line([(x, lo if lo is not None else 0), (x, hi or s.hi + .6)], cls)
        if lab: s.c.text(x, hi or s.hi + .6, lab, 0, -18, lc or ('ta' if cls == 'la' else 't3' if cls == 'ln' else 'ts'), 'middle')
        return s
    def H(s, y, cls='ln', lab='', lc=None, lo=None, hi=None):
        s.c.line([(lo if lo is not None else 0, y), (hi or s.hi + .6, y)], cls)
        if lab: s.c.text(hi or s.hi + .6, y, lab, 8, 0, lc or ('ta' if cls == 'la' else 't3' if cls == 'ln' else 'ts'))
        return s
    @staticmethod
    def eq(ss=0, ds=0): return (10 + ds - ss) / 2, (10 + ds + ss) / 2
    def mark(s, x, y, xt=None, yt=None, cls='fi', guide=True):
        if guide: s.c.line([(0, y), (x, y), (x, 0)], 'lh')
        s.c.dot(x, y, cls); tc = 'ta' if cls == 'fa' else 'ts'
        if xt is not None: xtick(s.c, x, xt, tc)
        if yt is not None: ytick(s.c, y, yt, tc)
        return s
    def pt(s, x, y, a='', side='r', cls='fi', tc=None):
        """점과 이름. 선이 X자로 지나는 점에서는 이름을 좌우(r·l)나 위아래(t·b) 빈 곳에 둔다."""
        s.c.dot(x, y, cls); tc = tc or {'fa': 'ta', 'fm': 'ts'}.get(cls, 't3')
        dx, dy, an = {'r': (24, 0, 'start'), 'l': (-24, 0, 'end'), 't': (0, -28, 'middle'), 'b': (0, 28, 'middle')}[side]
        if a: s.c.text(x, y, a, dx, dy, tc, an)
        return s
    def arrow(s, x0, y0, x1, y1, cls='la'): arrow(s.c, x0, y0, x1, y1, cls); return s
    def text(s, *a, **k): s.c.text(*a, **k); return s
    def __str__(s): return str(s.c)


class Fig:
    """상자와 화살표로 그리는 도식. 좌표는 그림 안의 px."""
    def __init__(s, w, h): s.w, s.h, s.o = w, h, []
    def box(s, x, y, w, h, a, sub='', cls='bx', tc='t3'):
        s.o.append(f'<rect class="{cls}" x="{x}" y="{y}" width="{w}" height="{h}"/>')
        cy = y + h / 2 + (8 if not sub else -5)
        s.o.append(f'<text class="{tc}" x="{x + w / 2}" y="{cy}" text-anchor="middle">{t_svg(a)}</text>')
        if sub: s.o.append(f'<text class="ts" x="{x + w / 2}" y="{cy + 27}" text-anchor="middle">{t_svg(sub)}</text>')
        return s
    def rect(s, x, y, w, h, cls='b2'): s.o.append(f'<rect class="{cls}" x="{x}" y="{y}" width="{w}" height="{h}"/>'); return s
    def text(s, x, y, a, cls='', an='start'): s.o.append(f'<text class="{cls}" x="{x}" y="{y}" text-anchor="{an}">{t_svg(a)}</text>'); return s
    def line(s, pts, cls='ln'): s.o.append(f'<path class="{cls}" d="M' + 'L'.join(f'{a} {b}' for a, b in pts) + '"/>'); return s
    def arrow(s, pts, cls='ln'):
        """꺾인 선의 끝에 화살촉."""
        if len(pts) > 2: s.line(pts[:-1], cls)
        (x0, y0), (x1, y1) = pts[-2], pts[-1]; s.o.append(_head(x0, y0, x1, y1, cls)); return s
    def __str__(s): return f'<svg viewBox="0 0 {s.w} {s.h}" role="img">' + ''.join(s.o) + '</svg>'


def hbar(f, x, y, w, h, parts, total, tc=None):
    """가로로 쌓은 막대. parts = [(값, 칠 class, 글자)], total = 막대 전체가 뜻하는 값."""
    for v, cls, a in parts:
        ww = round(w * v / total, 1)
        f.rect(x, y, ww, h, cls)
        if a: f.text(x + ww / 2, y + h / 2 + 7, a, 'inv' if cls in ('b1', 'fa') else '', 'middle')
        x += ww
    return f


def econ2_map(exam):
    """Econ II 전체 지도. exam(1–3) 이 아닌 시험은 흐리게 넣고, 그 시험 덱의 해당 장으로 잇는다(마우스를 올릴 때만 진해진다)."""
    E = [('Exam 1: measurement and the long run', '측정과 장기의 실물경제', [
            ('23 GDP', 'Y = C + I + G + NX, nominal and real, the deflator', 'c23'),
            ('24 Cost of living', 'CPI basket, three biases, real interest rate', 'c24'),
            ('25 Growth', 'Productivity, diminishing returns, catch-up, policy', 'c25'),
            ('26 Saving and investment', 'S = I, loanable funds, crowding out', 'c26')]),
         ('Exam 2: money and the short run', '화폐, 물가, 단기 변동', [
            ('29 Monetary system', 'Functions of money, T-accounts, money multiplier, central bank tools', 'c29'),
            ('30 Money and inflation', 'Value of money, MV = PY, Fisher effect, costs of inflation', 'c30'),
            ('33 AD and AS', 'Three curves, four shocks, long-run adjustment', 'c33'),
            ('28 Unemployment', 'Labor-force numbers, natural rate, search, wages above equilibrium', 'c28')]),
         ('Exam 3: trade-offs and the open economy', '상충관계와 개방경제', [
            ('35 Phillips curve', 'Short-run and long-run curves, expectations, supply shocks, disinflation', 'c35'),
            ('31 Open-economy basics', 'NX = NCO, S = I + NCO, real exchange rate, purchasing-power parity', 'c31'),
            ('32 Open-economy theory', 'Loanable funds, NCO, the currency market, three policy cases', 'c32')])]
    kids = []
    for i, (en, ko, leaves) in enumerate(E, 1):
        on = i == exam
        kids.append((en, ko, [(a, b, 0, k) if on else (a, b, 1, f'econ2e{i}:{k}') for a, b, k in leaves], {} if on else dict(dim=1, href=f'/study/econ2e{i}/')))
    return tree(('How does a whole economy work?', '거시경제: 재고, 설명하고, 고친다'), kids, w0=200, w1=330, w2=290, lp=4)


def tacc(name, A, L, w=440, note=''):
    """은행 T 계정. A·L = [(이름, 값[, 강조])]. 왼쪽 자산, 오른쪽 부채."""
    n = max(len(A), len(L)); h = 78 + n * 34 + (30 if note else 0); f = Fig(w, h); m = w / 2
    f.text(m, 22, name, 't3', 'middle').line([(0, 34), (w, 34)], 'ln').line([(m, 34), (m, 74 + n * 34)], 'ax')
    f.text(0, 60, 'Assets', 'ts').text(m + 14, 60, 'Liabilities', 'ts')
    for side, x0, x1 in ((A, 0, m - 14), (L, m + 14, w)):
        for i, r in enumerate(side):
            c = 'ta' if len(r) > 2 and r[2] else ''
            f.text(x0, 94 + i * 34, r[0], c).text(x1, 94 + i * 34, r[1], c, 'end')
    if note: f.text(0, h - 6, note, 'ts')
    return str(f)


# ───────── Econometrics ─────────
def npdf(x, m=0, s=1): return math.exp(-((x - m) / s) ** 2 / 2) / (s * math.sqrt(2 * math.pi))
def tpdf(x, df): return math.exp(math.lgamma((df + 1) / 2) - math.lgamma(df / 2)) / math.sqrt(df * math.pi) * (1 + x * x / df) ** (-(df + 1) / 2)

def tcdf(x, df, n=4000):
    """t 분포의 누적확률(심프슨 적분)."""
    a, h = 0.0, abs(x) / n
    s = tpdf(0, df) + tpdf(abs(x), df) + sum((4 if i % 2 else 2) * tpdf(i * h, df) for i in range(1, n))
    a = s * h / 3
    return .5 + a if x >= 0 else .5 - a

def tcrit(p, df):
    """오른쪽 꼬리 확률이 p 인 임계값."""
    lo, hi = 0.0, 80.0
    for _ in range(60):
        mid = (lo + hi) / 2
        if 1 - tcdf(mid, df, 2000) > p: lo = mid
        else: hi = mid
    return (lo + hi) / 2


def metrics_map(exam):
    """Econometrics 전체 지도. exam 1 = 중간, 2 = 기말."""
    E = [(1, 'Midterm: OLS and inference', '추정하고, 검정하고, 모형을 고른다', [
            ('2 Simple regression', 'The OLS line, R^{2}, logs, when a slope is causal', 'c2'),
            ('3 Multiple regression', 'Partial slopes, omitted variable bias, variance', 'c3'),
            ('4 Inference', 't test, p-value, confidence interval, F test', 'c4'),
            ('5 Large samples', 'Consistency, tests without normal errors', 'c5'),
            ('6 Functional form', 'Logs, quadratics, interactions, prediction', 'c6')]),
         (2, 'Final: when the basic model is not enough', '더미, 이분산, 내생성, 이항 종속변수', [
            ('7 Dummy variables', 'Intercept and slope shifts, linear probability model', 'c7'),
            ('8 Heteroskedasticity', 'Robust standard errors, tests, WLS', 'c8'),
            ('15 Instrumental variables', 'Two conditions, 2SLS, weak instruments', 'c15'),
            ('17 Logit and probit', 'Probabilities inside 0 and 1, partial effects', 'c17')]),
         (2, 'Final: the mathematics underneath', '확률, 통계, 행렬', [
            ('B Probability', 'Expectation, variance, conditional expectation', 'cB'),
            ('C Statistics', 'Sampling distributions, CLT, intervals, tests', 'cC'),
            ('D Matrix algebra', 'Products, transpose, inverse, rank', 'cD'),
            ('E OLS in matrices', '(X′X)^{–1}X′y, Frisch–Waugh, Gauss–Markov', 'cE')])]
    kids = []
    for ex, en, ko, leaves in E:
        on = ex == exam
        kids.append((en, ko, [(a, b, 0, k) if on else (a, b, 1, f'metrics{ex}:{k}') for a, b, k in leaves], {} if on else dict(dim=1, href=f'/study/metrics{ex}/')))
    return tree(('What is the effect of x on y?', '자료에서 인과 효과를 추정한다'), kids, w0=190, w1=330, w2=290, lp=6)

def Phi(x): return .5 * (1 + math.erf(x / math.sqrt(2)))
def Lam(x): return 1 / (1 + math.exp(-x))
def chi2sf3(x): return math.erfc(math.sqrt(x / 2)) + math.sqrt(2 * x / math.pi) * math.exp(-x / 2)   # 자유도 3인 카이제곱의 오른쪽 꼬리

def noise(n, seed=7):
    """그림용 고정 난수(–1…1). 실행할 때마다 같은 값."""
    out, s = [], seed
    for _ in range(n):
        s = (s * 1103515245 + 12345) % 2147483648; out.append(s / 1073741824 - 1)
    return out
