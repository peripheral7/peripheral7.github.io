from econ_kit import *
from metrics1_c2 import X, Y, B0, B1, S2, SSTX, xb, n as N

A0, A1, A2 = 997.98, 19.814, -2.1306                       # 과제 6: sat = 997.98 + 19.814 hsize – 2.1306 hsize²
sat = lambda h: A0 + A1 * h + A2 * h * h
TURN = -A1 / (2 * A2)
exact = lambda b, dx=1: 100 * (math.exp(b * dx) - 1)
C3 = tcrit(.025, N - 2)
seavg = lambda x0: (S2 * (1 / N + (x0 - xb) ** 2 / SSTX)) ** .5
sepred = lambda x0: (seavg(x0) ** 2 + S2) ** .5


def add(d):
    d.ch('c6', 'Ch 6', 'Functional Form')
    d.add('Map', 'Multiple regression: further issues', '함수형과 예측',
      tree(('The shape of the model', '추정량은 그대로, 식에 넣는 것이 바뀐다'), [
        ('Logs', '로그', [
            ('Exact change', '[[%Δŷ = 100[exp(β̂_1Δx) – 1]]] when log(y) is on the left')]),
        ('Quadratic', '이차항', [
            ('Slope', '[[β̂_1 + 2β̂_2x]]: it depends on where you are'),
            ('Turning point', '[[x* = –β̂_1 ÷ (2β̂_2)]]')]),
        ('Interaction', '교호항', [
            ('Slope', '[[Δy ÷ Δx_1 = β_1 + β_3x_2]]: it depends on another variable')]),
        ('Choosing a model', '모형 선택', [
            ('Adjusted R^{2}', 'Charges for each parameter. Same y only'),
            ('Bad controls', 'Do not hold fixed the channel through which x works')]),
        ('Prediction', '예측', [
            ('Confidence interval', 'For the average y at given x'),
            ('Prediction interval', 'For one unit: adds [[σ̂^{2}]]')]),
      ], w0=170, w1=260, w2=240, lp=6))

    d.add('Reading forms', 'What each coefficient means', '로그, 이차항, 교호항 해석표',
      tbl(['Form', 'Model', 'Effect of x', 'β_1 by itself', 'Test “x does not matter”'], [
        ['Log of y', '[[log(y) = β_0 + β_1x]]', '[[100[exp(β̂_1Δx) – 1]]]%, about 100β̂_1Δx', 'Approximate % change per unit', 't on β_1'],
        ['Quadratic', '[[y = β_0 + β_1x + β_2x^{2}]]', '[[β_1 + 2β_2x]]', 'The slope at x = 0 only', '==Joint F== on β_1 and β_2'],
        ['Interaction', '[[y = … + β_1x_1 + β_2x_2 + β_3x_1x_2]]', '[[β_1 + β_3x_2]]', 'The effect at x_2 = 0 only', 'Joint F on β_1 and β_3']], w=['12%', '26%', '26%', '20%', '16%']),
      tbl(['β̂_1 with log(y)', 'Approximation 100β̂_1', 'Exact 100[exp(β̂_1) – 1]', 'Gap'],
          [[f'{b}', f'{100 * b:.0f}%', f'{exact(b):.1f}%', f'{exact(b) - 100 * b:.1f} points'] for b in (.05, .1, .3, .5)], num=True),
      cols(h3('Units', '단위') + p('New units rescale coefficients and standard errors. t, p and R^{2} do not change.'),
           h3('Logs on the left', '교수 강조') + p('x is linear with log(price), not with price: the same percentage is more money for an expensive item.')),
      trap('Use the exact formula when y is logged and |β̂_1| is above about 0.1. Below that the approximation is close enough.'))

    c = Chart(640, 380, (0, 10), (990, 1050), l=74, r=30, top=24, b=58)
    c.axes([(0, '0'), (TURN, f'{TURN:.2f}'), (9, '9')], [(A0, '998'), (sat(TURN), f'{sat(TURN):,.0f}')], 'hsize, hundreds of students')
    c.raw('<text class="ts" x="4" y="14">Predicted SAT</text>')
    c.fn(sat, 0, 9.6, 'la').line([(0, sat(TURN)), (TURN, sat(TURN)), (TURN, 990)], 'lh').dot(TURN, sat(TURN), 'fa')
    for h_ in (1, 8):
        s = A1 + 2 * A2 * h_; c.dot(h_, sat(h_)).text(h_, sat(h_), f'slope {s:+.1f}'.replace('-', '–'), 12 if h_ < 5 else -12, 22, 'ts', 'start' if h_ < 5 else 'end')
    c.text(TURN, sat(TURN), 'Maximum', 0, -18, 'ta', 'middle')
    d.add('Quadratic', 'A quadratic: slope and turning point', '이차항: 기울기와 전환점',
      cols(str(c), defs([
        ('Model', f'[[sat = {A0} + {A1}hsize – {-A2}hsize^{{2}}]], hsize in hundreds.'),
        ('Slope', f'[[{A1} – 2 × {-A2} × hsize]]: positive in small classes, negative in large ones.'),
        ('Turning point', f'{A1} ÷ (2 × {-A2}) = =={TURN:.2f}==: predicted SAT is highest at about 465 students.'),
        ('Maximum', 'Because the squared term is negative. A positive one gives a minimum.')], 150), c='1fr 1.05fr', mid=True),
      tbl(['Midterm Q7: does the minimum wage cause inflation?', 'Form', 'Causality'], [
        ['inflation on minwage and minwage^{2}', 'Fine: linear in the parameters', 'No: governments raise the minimum wage because prices rise'],
        ['log(inflation) on minwage', 'Undefined when inflation ≤ 0: those years drop out', 'No, for the same reason: [[E(u|minwage) ≠ 0]]']], w=['40%', '28%', '32%']),
      trap('A quadratic is not the problem. Judge the form first, then causality: a better functional form does not make x exogenous.'))

    i = Chart(640, 360, (0, 10), (0, 10), l=20, r=110, top=24, b=44); i.axes()
    i.raw('<text class="ts" x="636" y="352" text-anchor="end">x_1</text>'.replace('x_1', 'x<tspan dy="5" font-size="15">1</tspan>') + '<text class="ts" x="4" y="14">y</text>')
    for k, (b0, sl, cls, a) in enumerate(((1.5, .25, 'ld', 'x_2 low'), (2.2, .5, 'ln', 'x_2 at its mean'), (2.9, .75, 'la', 'x_2 high'))):
        i.line([(0, b0), (9.2, b0 + sl * 9.2)], cls).text(9.2, b0 + sl * 9.2, a, 8, 0, 'ta' if cls == 'la' else 'ts')
    d.add('Interaction', 'An interaction: the slope depends on another variable', '교호항',
      cols(str(i), defs([
        ('Model', '[[y = β_0 + β_1x_1 + β_2x_2 + β_3x_1x_2 + u]]'),
        ('Slope', '[[Δy ÷ Δx_1 = β_1 + β_3x_2]]. One line for each value of x_2.'),
        ('β_1', 'The effect of x_1 when x_2 = 0, which may be a value nobody has.'),
        ('Centering', 'Replace x_2 by x_2 – x̄_2. Then β_1 is the effect at the mean of x_2.')], 120), c='1fr 1.05fr', mid=True),
      tbl(['', 'Quadratic', 'Interaction'], [
        ['The effect of x changes with', 'x itself', 'A second variable'],
        ['Use when', 'Diminishing returns, or a best value', 'One effect may depend on the level of another'],
        ['Still linear?', 'Yes, in the parameters', 'Linear in x_1 with x_2 held constant, a different slope at each level']], w=['28%', '32%', '40%']),
      trap('With an interaction in the model, never read β_1 as “the effect of x_1”. Say at which value of x_2.'))

    d.add('Choosing', 'Choosing between specifications', '모형 선택과 통제변수',
      p('[[R̄^{2} = 1 – (1 – R^{2})(n – 1) ÷ (n – k – 1)]]', 'fx'),
      tbl(['Rule', 'Statement'], [
        ['Why adjust', 'R^{2} never falls when a regressor is added, so it cannot choose between models'],
        ['When it rises', 'Adjusted R^{2} rises if and only if the added variable has |t| > 1. For a group: F > 1'],
        ['Where it works', 'Between models with the same y, including nonnested ones'],
        ['Where it fails', 'y against log(y): the dependent variables differ, so the two R^{2} are not comparable']], w=['22%', '78%']),
      tbl(['Should it be a control?', 'Decision', 'Reason'], [
        ['The channel through which x affects y', '==Leave out==', 'Holding it fixed removes part of the effect: β_1 is no longer the total effect'],
        ['A predictor of y unrelated to x', 'Add', 'No bias either way, and σ̂^{2} falls: smaller standard errors'],
        ['A cause of both x and y', 'Add', 'Otherwise omitted variable bias, Ch 3']], w=['34%', '16%', '50%']),
      trap('Practice Final B Q7: if gender identity affects confidence and confidence affects competing, controlling for belief hides part of the effect.'))

    c2 = Chart(640, 400, (0, 6), (-3, 13), l=44, r=110, top=20, b=44)
    c2.axes([(k, str(k)) for k in range(1, 6)], [(0, '0'), (5, '5'), (10, '10')], zero=False)
    fit = lambda x: B0 + B1 * x
    xs = [0.2 + k * 5.6 / 40 for k in range(41)]
    c2.line([(x, fit(x) + C3 * sepred(x)) for x in xs], 'ld').line([(x, fit(x) - C3 * sepred(x)) for x in xs], 'ld')
    c2.line([(x, fit(x) + C3 * seavg(x)) for x in xs], 'ln').line([(x, fit(x) - C3 * seavg(x)) for x in xs], 'ln').line([(.2, fit(.2)), (5.8, fit(5.8))], 'la')
    for x, y in zip(X, Y): c2.dot(x, y)
    c2.text(5.8, fit(5.8), 'ŷ', 8, 0, 'ta').text(5.8, fit(5.8) + C3 * seavg(5.8), 'average', 8, 0, 't3').text(5.8, fit(5.8) + C3 * sepred(5.8), 'one unit', 8, 0, 'ts')
    d.add('Prediction', 'Two intervals for one prediction', '예측: 신뢰구간과 예측구간',
      cols(str(c2), defs([
        ('Average y', '[[ŷ^{0} ± t_{0.025} × se(ŷ^{0})]]. Uncertainty about the line only.'),
        ('One unit', '[[ŷ^{0} ± t_{0.025} × √(se(ŷ^{0})^{2} + σ̂^{2})]]. One person also carries an own error u^{0}.'),
        ('Hand example', f'At x = 3: ŷ = 5.0. Average: ± {C3:.3f} × {seavg(3):.3f} = ± {C3 * seavg(3):.2f}. One unit: ± {C3:.3f} × {sepred(3):.3f} = ==± {C3 * sepred(3):.2f}==.'),
        ('How to get se(ŷ^{0})', 'Recenter each x at the chosen value and read the SE of the intercept.')], 140), c='1fr 1.1fr', mid=True),
      tbl(['', 'Confidence interval', 'Prediction interval'], [
        ['Whose y', 'The average of everyone with these x', 'One particular unit'],
        ['Shrinks to zero as n grows', 'Yes', '==No==: σ̂^{2} stays'],
        ['Narrowest', 'At the mean of x', 'At the mean of x']], w=['30%', '35%', '35%']),
      trap('First decide whose y the question asks about. The prediction interval is always the wider one.'))
