from econ_kit import *

TH = .3; VAR = TH * (1 - TH)


def add(d):
    d.ch('cB', 'App B', 'Probability')
    d.add('Map', 'Fundamentals of probability', '확률의 기초',
      tree(('Random variables', '회귀에서 쓰는 확률 도구'), [
        ('Distributions', '분포: B.1', [
            ('PDF and CDF', '[[P(a < X ≤ b) = F(b) – F(a)]]. For continuous X, P(X = c) = 0')]),
        ('Joint distributions', '결합분포와 독립: B.2', [
            ('Independence', '[[f(x, y) = f(x)f(y)]]: knowing X tells nothing about Y', 1)], dict(dim=1)),
        ('Moments', '기댓값과 분산: B.3', [
            ('Expectation', 'Passes through linear functions only'),
            ('Variance', '[[Var(aX + b) = a^{2}Var(X)]]'),
            ('Bernoulli', 'Mean θ, variance θ(1 – θ)')]),
        ('Two variables', '공분산과 조건부 기댓값: B.4', [
            ('Covariance, correlation', 'Linear association. Correlation has no units'),
            ('Variance of a sum', 'Add 2ab × Cov(X, Y)'),
            ('Conditional expectation', '[[E[E(Y|X)] = E(Y)]]')]),
        ('Normal family', '정규분포와 관련 분포: B.5', [
            ('Standardising', '[[Z = (X – μ) ÷ σ]]'),
            ('χ^{2}, t, F', 't has fatter tails. [[t_n^{2} = F_{1,n}]]')]),
      ], w0=170, w1=300, w2=240, lp=4))

    d.add('Rules', 'Expectation, variance and covariance', '기댓값, 분산, 공분산 규칙',
      tbl(['Rule', 'Formula', 'Used for'], [
        ['Variance', '[[Var(X) = E(X^{2}) – μ^{2}]]', 'Spread around the mean'],
        ['Linear function', '[[E(aX + b) = aE(X) + b]], [[Var(aX + b) = a^{2}Var(X)]]', 'Changing units'],
        ['Covariance', '[[Cov(X, Y) = E(XY) – μ_Xμ_Y]]', 'Do they move together? Units of X × units of Y'],
        ['Correlation', '[[Cov(X, Y) ÷ (σ_Xσ_Y)]], between –1 and 1', 'The same, without units'],
        ['Sum', '[[Var(aX + bY) = a^{2}Var(X) + b^{2}Var(Y) + 2abCov(X, Y)]]', 'The SE of a difference of two coefficients'],
        ['Iterated expectations', '[[E[E(Y|X)] = E(Y)]]', 'From conditional to overall means']], w=['20%', '48%', '32%']),
      flow([('u and x independent', 'With E(u) = 0'), ('[[E(u|x) = 0]]', 'Zero conditional mean'), ('[[Cov(x, u) = 0]]', 'No linear association')]),
      cols(h3('The arrows do not reverse', '역은 성립하지 않는다') + p('Zero covariance does not mean independent, except for jointly normal variables. Covariance sees only linear association.'),
           h3('Standardise', '강의 강조') + p('[[Z = (X – μ) ÷ σ]] has mean 0 and variance 1. Every t statistic is this idea: subtract the centre, divide by the spread.')),
      trap('For a continuous variable the density height is not a probability. Probability is area, and any exact value has probability 0.'))

    c = Chart(640, 320, (-4.4, 4.4), (0, .44), l=20, r=20, top=20, b=44); c.axes([(0, '0'), (-1.96, '–1.96'), (1.96, '1.96')])
    c.area(lambda x: npdf(x), 1.96, 4.4, 'b2').area(lambda x: npdf(x), -4.4, -1.96, 'b2')
    c.fn(lambda x: npdf(x), -4.4, 4.4, 'ln', n=120).fn(lambda x: tpdf(x, 3), -4.4, 4.4, 'la', n=120)
    c.text(.5, npdf(.5), 'Normal(0, 1)', 12, -6, 't3').text(3.1, tpdf(3.1, 3), 't, 3 df', 0, -24, 'ta', 'middle').text(-4.3, .4, '2.5% in each tail', 0, 0, 'ts')
    d.add('Distributions', 'The normal distribution and its relatives', '정규분포, t, 카이제곱, F',
      cols(str(c), defs([
        ('Standardise', '[[Z = (X – μ) ÷ σ]], then use the standard normal table. A t statistic has the same shape: estimate minus null value, over its standard error.'),
        ('t_n', 'Fatter tails than the normal, and it tends to Normal(0, 1) as n grows.'),
        ('χ^{2}_n', 'Mean n, variance 2n.'),
        ('F', '[[t_n^{2} = F_{1,n}]].')], 150), c='1fr 1.1fr', mid=True),
      tbl([f'Bernoulli, θ = {TH}', 'Mean', 'Variance', 'SD at n = 25', 'SD at n = 2,500', 'Shape'], [
        ['Ȳ, the sample mean', f'{TH}', f'{VAR:.2f} ÷ n', f'{(VAR / 25) ** .5:.3f}', f'=={(VAR / 2500) ** .5:.4f}==', 'Close to normal'],
        ['Y_1, the first draw', f'{TH}', f'{VAR:.2f}', f'{VAR ** .5:.3f}', f'{VAR ** .5:.3f}', '0 or 1, at every n']], num=True, w=['24%', '10%', '14%', '16%', '18%', '18%']),
      trap('In an LPM, y given x is Bernoulli: [[Var(y|x) = p(1 – p)]], 0.25 at p = 0.5 and 0 at p = 1. Heteroskedastic by construction.'))
