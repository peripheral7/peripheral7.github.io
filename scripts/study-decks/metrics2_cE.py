from econ_kit import *
from metrics2_cD import mat


def add(d):
    d.ch('cE', 'App E', 'OLS in Matrices')
    d.add('Map', 'The linear regression model in matrix form', '행렬로 쓴 회귀모형',
      tree(('y = Xβ + u', '같은 OLS를 k에 상관없이 한 번에 쓴다'), [
        ('Model and estimator', '모형과 추정량: E.1', [
            ('Model', 'n equations stacked into one. Population form, no hats'),
            ('OLS', '[[β̂ = (X′X)^{–1}X′y]]: ==the key equation=='),
            ('Frisch–Waugh', 'What “holding fixed” means')]),
        ('Finite-sample properties', '유한표본 성질: E.2', [
            ('Unbiased', '[[E(β̂|X) = β]] if [[E(u|X) = 0]]'),
            ('Variance', '[[Var(β̂|X) = σ^{2}(X′X)^{–1}]]'),
            ('Gauss–Markov', 'OLS has the smallest variance among linear unbiased estimators')]),
        ('Inference', '추론: E.3', [
            ('t and F in matrices', 'With normal errors, the same t and F. Each se comes from the diagonal of σ̂^{2}(X′X)^{–1}', 1)], dict(dim=1)),
        ('Large samples', '대표본: E.4', [
            ('Asymptotics in matrices', 'β̂ is consistent and approximately normal without normal errors', 1)], dict(dim=1)),
      ], w0=170, w1=300, w2=220, lp=9))

    f = Fig(700, 250)
    mat(f, 0, 30, 46, 170, 'y', 'n × 1'); f.text(72, 124, '=', 't3', 'middle')
    mat(f, 98, 30, 170, 170, 'X', 'n × (k + 1)', 'b0'); mat(f, 300, 110, 46, 90, 'β', '(k + 1) × 1'); f.text(400, 124, '+', 't3', 'middle')
    mat(f, 440, 30, 46, 170, 'u', 'n × 1')
    g = Fig(700, 230)
    mat(g, 40, 60, 110, 90, 'X′X', '(k + 1) × (k + 1)', 'b0'); mat(g, 236, 60, 46, 90, 'β̂', '(k + 1) × 1'); g.text(338, 114, '=', 't3', 'middle')
    mat(g, 380, 60, 170, 90, 'X′', '(k + 1) × n'); mat(g, 590, 20, 46, 170, 'y', 'n × 1')
    d.add('Estimator', 'The model and the OLS estimator', '모형, 추정량, 크기 맞춤',
      cols(h3('The model', '모형') + str(f), h3('The normal equations', '정규방정식') + str(g)),
      flow([('Minimise SSR', 'Over all coefficient vectors'), ('[[X′Xβ̂ = X′y]]', 'k + 1 equations, k + 1 unknowns'), ('[[β̂ = (X′X)^{–1}X′y]]', 'If X has full column rank'), ('[[X′û = 0]]', 'The first row of X′ is ones: [[Σû_i = 0]]')]),
      tbl(['In the lecture: what matters most here', 'Why'], [
        ['The notation [[y = Xβ + u]]', 'Multiply out one row and the ordinary equation for one person comes back'],
        ['OLS minimises the SSR', 'In any one b_k the SSR is a quadratic, so it has a lowest point. No calculus needed'],
        ['==[[β̂ = (X′X)^{–1}X′y]]==, [[ŷ = Xβ̂]], [[û = y – Xβ̂]]', 'The key equations. They need X′X to be invertible: no exact linear relation in X']], w=['42%', '58%']),
      trap('The model has β and u and no hats. The estimator has a hat and no u. Check the sizes: X′X is square, X is not.'))

    d.add('Properties', 'Unbiasedness, variance and Gauss–Markov', '성질과 Frisch–Waugh',
      tbl(['Assumption', 'Says', 'Buys'], [
        ['E.1 Linear', '[[y = Xβ + u]]', ''], ['E.2 Full rank', 'rank(X) = k + 1', 'β̂ can be computed'],
        ['E.3 Zero conditional mean', '[[E(u|X) = 0]]', '==Unbiased==: [[β̂ = β + (X′X)^{–1}X′u]]'],
        ['E.4 Homoskedastic, uncorrelated', '[[Var(u|X) = σ^{2}I_n]]', '[[Var(β̂|X) = σ^{2}(X′X)^{–1}]], and OLS is BLUE'],
        ['E.5 Normal errors', 'u is normal', 'Exact t and F']], w=['30%', '28%', '42%']),
      flow([('[[M_1 = I_n – X_1(X_1′X_1)^{–1}X_1′]]', 'The residual maker for X_1'), ('[[M_1X_1 = 0]]', 'Regressing X_1 on itself leaves nothing'), ('Regress y on [[M_1X_2]]', 'The same β̂_2 as the full regression')]),
      cols(h3('Frisch–Waugh: know what it means', '강의 강조') + p('First remove the effects of X_1 from X_2, then regress y on what is left: the same β̂_2. ==No proof needed.== This is what “holding X_1 fixed” does.'),
           h3('Gauss–Markov', '최량선형불편추정량') + p('For any other linear unbiased estimator, its variance matrix minus that of OLS is positive semi-definite. Biased or nonlinear estimators are outside the claim.')),
      trap('Only homoskedasticity fails: still unbiased, no longer BLUE, usual standard errors wrong. Uncorrelated errors come with random sampling.'))
