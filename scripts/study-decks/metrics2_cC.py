from econ_kit import *

TH = .3; SD = (TH * (1 - TH)) ** .5
power = lambda zc: Phi(0.5 / (1 / 25 ** .5) - zc)


def add(d):
    d.ch('cC', 'App C', 'Statistics')
    d.add('Map', 'Fundamentals of mathematical statistics', '수리통계의 기초',
      tree(('From a sample to the population', '추정량의 성질과 추론'), [
        ('Estimators', '추정량: C.1–C.2', [
            ('Estimator and estimate', 'A rule, which is random. One number'),
            ('Unbiased', '[[E(W) = θ]]. Bias = E(W) – θ'),
            ('MSE', '[[Var(W) + Bias(W)^{2}]]: compares biased estimators too')]),
        ('Large samples', '대표본: C.3', [
            ('Law of large numbers', '[[plim Ȳ = μ]]: consistency'),
            ('Central limit theorem', '[[(Ȳ – μ) ÷ (σ ÷ √n)]] is approximately Normal(0, 1)')]),
        ('Estimation methods', '추정 방법: C.4', [
            ('Moments, likelihood, least squares', 'Match the moments, make the data most likely, or make the squares smallest', 1)], dict(dim=1)),
        ('Intervals', '구간추정: C.5', [
            ('t interval', '[[ȳ ± c × s ÷ √n]]'),
            ('95%', 'Describes the procedure, not one computed interval')]),
        ('Tests', '검정: C.6', [
            ('t statistic', '[[t = (ȳ – μ_0) ÷ (s ÷ √n)]]'),
            ('Errors', 'Type I, Type II and power')]),
      ], w0=190, w1=260, w2=290, lp=5))

    def panel(n_, w=453, h=250):
        sd = SD / n_ ** .5; top = 1.05 * npdf(0, 0, sd)
        c = Chart(w, h, (0, .6), (0, top), l=10, r=10, top=24, b=44); c.axes([(.1, '0.1'), (TH, 'μ = 0.3'), (.5, '0.5')])
        c.line([(TH, 0), (TH, top)], 'lh').fn(lambda x: npdf(x, TH, sd), 0, .6, 'la', n=160)
        c.text(.6, top * .86, f'sd {sd:.3f}', 0, 0, 'ta', 'end')
        return h3(f'Ȳ with n = {n_:,}', '') + str(c)
    d.add('Sampling, CLT', 'The sampling distribution of the mean', '표본분포와 중심극한정리',
      cols(panel(25), panel(100), panel(2500), c='1fr 1fr 1fr'),
      tbl(['Result', 'Statement', 'Gives'], [
        ['Mean and variance', '[[E(Ȳ) = μ]], [[Var(Ȳ) = σ^{2} ÷ n]]', 'Unbiased, and the spread shrinks with n'],
        ['Sample variance', '[[S^{2} = Σ(Y_i – Ȳ)^{2} ÷ (n – 1)]], [[E(S^{2}) = σ^{2}]]', 'Why n – 1, not n'],
        ['Law of large numbers', '[[plim Ȳ = μ]]', 'Consistency'],
        ['Central limit theorem', '[[(Ȳ – μ) ÷ (σ ÷ √n)]] approximately Normal(0, 1)', '==Normal shape, whatever the population=='],
        ['Mean squared error', '[[MSE(W) = Var(W) + Bias(W)^{2}]]', 'Ranking estimators when one is biased']], w=['22%', '46%', '32%']),
      trap('Y_1 is unbiased but not consistent. [[((n – 1) ÷ n)Ȳ]] is consistent but not unbiased. Efficiency ranks unbiased estimators only.'))

    d.add('Intervals, tests', 'Confidence intervals and tests', '신뢰구간과 검정',
      tbl(['', 'Formula', 'Reading'], [
        ['95% interval', '[[ȳ ± c × s ÷ √n]], c from t_{n–1}', 'Estimating σ fattens the tails. c falls to 1.96 as n grows'],
        ['Test', '[[t = (ȳ – μ_0) ÷ (s ÷ √n)]]', 'Reject if p < α, or if μ_0 is outside the two-sided interval']], w=['22%', '34%', '44%']),
      tbl(['', 'H_0 is true', 'H_0 is false'], [
        ['Reject H_0', '==Type I error==, probability α', 'Correct: power'],
        ['Do not reject', 'Correct', 'Type II error']], w=['24%', '38%', '38%']),
      tbl(['μ = 0 against μ > 0, n = 25, σ = 1, true μ = 0.5', 'Critical value', 'Power'], [
        ['α = 0.05', '1.645', f'{power(1.645):.3f}'],
        ['α = 0.10', '1.282', f'=={power(1.2816):.3f}==: raise α and power rises, but so does the Type I error']], w=['50%', '20%', '30%']),
      cols(h3('What is random?', '강의 강조') + p('μ never is. The interval is. A bus may be on time on 95% of trips, but today it either was or was not.'),
           h3('Two different questions', '강의 강조') + p('Statistical: is there evidence? Practical: is it large enough to matter?')),
      trap('α is P(reject | H_0 true). A small α is paid for with more Type II errors.'))
