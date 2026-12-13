from econ_kit import *

X, Y = [1, 2, 3, 4, 5], [4, 2, 5, 8, 6]                    # 지어낸 다섯 점
n = len(X); xb, yb = sum(X) / n, sum(Y) / n
SXY = sum((x - xb) * (y - yb) for x, y in zip(X, Y)); SSTX = sum((x - xb) ** 2 for x in X)
B1 = SXY / SSTX; B0 = yb - B1 * xb
FIT = [B0 + B1 * x for x in X]; RES = [y - f for y, f in zip(Y, FIT)]
SST = sum((y - yb) ** 2 for y in Y); SSR = sum(r * r for r in RES); SSE = SST - SSR
R2 = SSE / SST; S2 = SSR / (n - 2); SE1 = (S2 / SSTX) ** .5
sg = lambda v: '0' if abs(v) < 1e-9 else f'{v:+.1f}'.replace('-', '–')


def scatter(w=640, h=400, band=None):
    c = Chart(w, h, (0, 6), (0, 9), l=70, r=40, top=20, b=44)
    c.axes([(i, str(i)) for i in range(1, 6)], [(yb, 'ȳ = 5')])
    c.raw(f'<text class="ts" x="{w - 4}" y="{h - 2}" text-anchor="end">x</text><text class="ts" x="4" y="16">y</text>')
    return c


def add(d):
    d.ch('c2', 'Ch 2', 'Simple Regression')
    d.add('Map', 'The simple regression model', '단순회귀모형',
      tree(('y on one x', 'x가 변하면 y는 얼마나 변하는가'), [
        ('Model', '모형과 인과', [
            ('Population model', '[[y = β_0 + β_1x + u]]: everything else is in u'),
            ('Zero conditional mean', '[[E(u|x) = 0]]: ==only then is the slope causal==')]),
        ('OLS', '최소제곱 추정', [
            ('Slope and intercept', 'The line with the smallest sum of squared residuals'),
            ('Always true in sample', '[[Σû = 0]], [[Σxû = 0]], the line passes through (x̄, ȳ)')]),
        ('Fit', '적합도', [
            ('SST = SSE + SSR', 'Total variation = explained + residual'),
            ('R^{2}', 'Explained share. About fit, never about causality')]),
        ('Units and logs', '단위와 로그', [
            ('Rescaling', 'Coefficients and SEs change, t and R^{2} do not'),
            ('Logs', 'A change in a log is roughly a percentage change')]),
        ('Sampling properties', '추정량의 성질', [
            ('SLR.1–4', 'Unbiased: centred on β_1 across repeated samples'),
            ('SLR.5', 'Constant error variance: the standard-error formula')]),
      ], w0=160, w1=280, w2=270, lp=5))

    f = Fig(700, 230)
    f.box(0, 80, 170, 70, 'Education', 'x').box(530, 80, 170, 70, 'Wage', 'y').box(265, 0, 170, 70, 'Ability', 'inside u', cls='b0')
    f.arrow([(170, 115), (530, 115)], 'la').arrow([(435, 44), (540, 80)], 'ln').line([(265, 44), (160, 80)], 'ld')
    f.text(350, 140, 'β_1: what we want', 'ta', 'middle').text(506, 42, 'raises wages', 'ts').text(194, 42, 'moves with x', 'ts', 'end')
    f.text(350, 206, 'The slope also picks up the route through ability', 'ts', 'middle')
    d.add('Model', 'The population model and what makes a slope causal', '모집단 모형과 인과 해석',
      cols(str(f), defs([
        ('Model', '[[y = β_0 + β_1x + u]]. Many things move y. One is named x and the rest go into u.'),
        ('Slope', '[[Δy = β_1Δx]] if [[Δu = 0]]: the change in y per unit of x, all else fixed.'),
        ('Causal if', '[[E(u|x) = 0]]. We cannot hold u fixed ourselves, so u must be unrelated to x.'),
        ('Then', '[[E(β̂_1) = β_1]]: OLS is unbiased.')], 110), c='1fr 1fr', mid=True),
      tbl(['Three equations to keep apart', 'Formula', 'Contains'], [
        ['Population model', '[[y = β_0 + β_1x_1 + β_2x_2 + u]]', 'Unknown parameters and the unobserved error'],
        ['Prediction', '[[ŷ = β̂_0 + β̂_1x_1 + β̂_2x_2]]', 'Estimates, and no error term'],
        ['Residual', '[[û_i = y_i – ŷ_i]]', 'What the fitted line leaves over']], w=['28%', '34%', '38%']),
      trap('Random sampling does not make a slope causal. Ability is in u and rises with education, so the slope overstates the return to education.'))

    c = scatter()
    c.line([(.4, B0 + B1 * .4), (5.6, B0 + B1 * 5.6)], 'la').line([(0, yb), (3, yb), (3, 0)], 'lh')
    for x, y, fh in zip(X, Y, FIT): c.line([(x, y), (x, fh)], 'ld').dot(x, y)
    c.dot(xb, yb, 'fa').text(5.6, B0 + B1 * 5.6, 'ŷ', 8, 0, 'ta').text(4, 7, 'residual û', -14, 0, 'ts', 'end').text(3, 5, '(x̄, ȳ)', 12, 22, 'ta')
    rows = [[str(x), str(y), sg(x - xb), sg(y - yb), sg((x - xb) * (y - yb)), f'{(x - xb) ** 2:.0f}', f'{fh:.1f}', sg(r)] for x, y, fh, r in zip(X, Y, FIT, RES)]
    rows.append(['#sum', 'Sum', '', '0', '0', f'{SXY:.0f}', f'{SSTX:.0f}', '', f'{abs(sum(RES)):.0f}'])
    d.add('OLS', 'The OLS line and its residuals', '적합선과 잔차',
      cols(str(c), tbl(['x', 'y', 'x – x̄', 'y – ȳ', 'Product', '(x – x̄)^{2}', 'ŷ', 'û'], rows, num=True)
        + gap() + defs([
            ('Slope', f'[[β̂_1 = Σ(x_i – x̄)(y_i – ȳ) ÷ Σ(x_i – x̄)^{{2}}]] = {SXY:.0f} ÷ {SSTX:.0f} = =={B1:.1f}=='),
            ('Intercept', f'[[β̂_0 = ȳ – β̂_1x̄]] = {yb:.0f} – {B1:.1f} × {xb:.0f} = {B0:.1f}')], 110), c='1fr 1.15fr', mid=True),
      trap('The residuals sum to zero and the line passes through (x̄, ȳ) in every sample. That is arithmetic, not evidence that the model is right.'))

    b = Fig(700, 150)
    hbar(b, 0, 40, 700, 54, [(SSE, 'b1', f'SSE {SSE:.0f}: explained'), (SSR, 'b2', f'SSR {SSR:.0f}: residual')], SST)
    b.text(0, 24, f'SST {SST:.0f}: total variation in y', 'ts').text(0, 128, f'R² = {SSE:.0f} ÷ {SST:.0f} = {R2:.2f}', 'ta')
    d.add('Fit', 'How much the line explains, and how precise the slope is', '적합도와 표준오차',
      cols(str(b), defs([
        ('SST', '[[Σ(y_i – ȳ)^{2}]]: total variation.'), ('SSE', '[[Σ(ŷ_i – ȳ)^{2}]]: the part the line explains.'),
        ('SSR', '[[Σû_i^{2}]]: the part left over.'), ('R^{2}', '[[SSE ÷ SST = 1 – SSR ÷ SST]]')], 80), c='1fr 1fr', mid=True),
      tbl(['Step', 'Formula', 'The five points'], [
        ['Error variance', '[[σ̂^{2} = SSR ÷ (n – 2)]]', f'{SSR:.0f} ÷ 3 = {S2:.2f}'],
        ['Variation in x', '[[SST_x = Σ(x_i – x̄)^{2}]]', f'{SSTX:.0f}'],
        ['Standard error', '[[se(β̂_1) = σ̂ ÷ √SST_x]]', f'√({S2:.2f} ÷ {SSTX:.0f}) = =={SE1:.3f}==']], w=['26%', '40%', '34%']),
      cols(h3('What the SE means', '표준오차') + p('Another sample would give another slope. The standard error estimates how much the slope varies from sample to sample.'),
           h3('What makes it small', '작아지는 조건') + p('Less noise in u, more observations, and more spread in x: all raise the information about the slope.')),
      trap('A high R^{2} says the line fits. It says nothing about whether the slope is causal, and a low R^{2} does not make an estimate useless.'))

    d.add('Units and logs', 'Reading a slope: units and logs', '단위 변환과 로그 해석',
      tbl(['Model', 'Equation', 'Reading of β_1', 'Name'], [
        ['Level – level', '[[y = β_0 + β_1x]]', '[[Δy = β_1Δx]]', 'Units of y per unit of x'],
        ['Log – level', '[[log(y) = β_0 + β_1x]]', '[[%Δy ≈ 100β_1Δx]]', 'Percent per unit: a semi-elasticity'],
        ['Level – log', '[[y = β_0 + β_1log(x)]]', '[[Δy ≈ (β_1 ÷ 100)%Δx]]', 'Units per percent'],
        ['Log – log', '[[log(y) = β_0 + β_1log(x)]]', '[[%Δy ≈ β_1%Δx]]', '==Elasticity==']], w=['16%', '30%', '26%', '28%']),
      tbl(['Change of units', 'Slope', 'Its standard error', 't and R^{2}'], [
        ['y multiplied by c', '× c, and the intercept too', '× c', 'Unchanged'],
        ['x multiplied by c', '÷ c', '÷ c', 'Unchanged']], w=['28%', '28%', '24%', '20%']),
      cols(h3('Why logs', '로그를 쓰는 이유') + p('A change in a log is roughly a percentage change, so the slope no longer depends on the units of the logged variable.'),
           h3('Before writing a number', '쓰기 전에') + p('Look at **both** sides of the equation for a log. Then say “percent” or “units” for each side.')),
      trap('“Linear” means linear in the parameters. log(y) on log(x) is a linear regression even though y is not linear in x.'))

    d.add('Assumptions', 'What each assumption buys', '가정과 추정량의 성질',
      tbl(['Assumption', 'Says', 'Needed for'], [
        ['SLR.1 Linear in parameters', '[[y = β_0 + β_1x + u]] in the population', 'Unbiasedness'],
        ['SLR.2 Random sampling', 'The sample represents the population', 'Unbiasedness'],
        ['SLR.3 Variation in x', 'The x values are not all the same', 'The slope can be computed at all'],
        ['SLR.4 Zero conditional mean', '[[E(u|x) = 0]]', '==Unbiasedness, and a causal reading=='],
        ['SLR.5 Homoskedasticity', '[[Var(u|x) = σ^{2}]]', 'Only the variance and SE formulas']], w=['30%', '40%', '30%']),
      flow([('SLR.1–4', '[[E(β̂_1) = β_1]]'), ('Add SLR.5', '[[Var(β̂_1) = σ^{2} ÷ SST_x]]'), ('Estimate σ^{2}', '[[σ̂^{2} = SSR ÷ (n – 2)]]'), ('Standard error', 'Ready for the t test of Ch 4')]),
      cols(h3('Unbiased', '불편성의 뜻') + p('Centred on β_1 across repeated samples. It does not say the one estimate in hand is right.'),
           h3('After estimating', '강의 강조') + p('Ask whether the sample represents the population, and whether the result would hold outside the study: external validity.')),
      trap('If SLR.5 fails the slope is still unbiased. What breaks is the standard error, and with it every test.'))
