from econ_kit import *


def dist(title, curves, mark, w=453, h=250):
    """표본분포 그림. curves = [(중심, 표준편차, class, 이름)], mark = 참값 위치."""
    c = Chart(w, h, (-3.2, 3.2), (0, 2.25), l=10, r=10, top=24, b=44); c.axes()
    c.line([(mark, 0), (mark, 2.15)], 'lh'); xtick(c, mark, 'β_1')
    for m, s, cls, a in curves:
        c.fn(lambda x, m=m, s=s: npdf(x, m, s), -3.2, 3.2, cls, n=160)
        if a and s < .5: c.text(m, npdf(m, m, s), a, 12, 4, 'ta')
        elif a: c.text(m - 1.5, npdf(m - 1.5, m, s), a, 0, -14, 'ta' if cls == 'la' else 'ts', 'end')
    return h3(*title) + str(c)


def add(d):
    d.ch('c5', 'Ch 5', 'Large Samples')
    d.add('Map', 'OLS asymptotics', '대표본 성질',
      tree(('What a large sample fixes', '고치는 것과 못 고치는 것'), [
        ('Consistency', '일치성', [
            ('Definition', '[[plim β̂_1 = β_1]]: the distribution collapses onto the truth'),
            ('Needs', 'MLR.1–3 and [[Cov(x_j, u) = 0]]'),
            ('Fails when', '[[plim β̂_1 = β_1 + Cov(x_1, u) ÷ Var(x_1)]]: ==more data does not help==')]),
        ('Asymptotic normality', '점근 정규성', [
            ('Result', '[[(β̂_j – β_j) ÷ se(β̂_j)]] is approximately Normal(0, 1)'),
            ('Why', 'The central limit theorem: OLS is an average'),
            ('So', 't, F and intervals work without normal errors')]),
        ('Precision', '정밀도', [
            ('[[se(β̂_j) ≈ c_j ÷ √n]]', 'Half the SE needs four times the data')]),
        ('LM test', '라그랑주 승수 검정', [
            ('[[LM = n × R_u^{2}]]', 'A large-sample alternative to F, chi-square with q df')]),
      ], w0=190, w1=270, w2=250, lp=8))

    A = dist(('Consistent', '일치추정량'), [(0, 1.0, 'ld', 'small n'), (0, .5, 'ln', ''), (0, .2, 'la', 'large n')], 0)
    B = dist(('Unbiased, not consistent', '불편, 불일치'), [(0, 1.0, 'la', 'every n')], 0)
    C = dist(('Inconsistent', '내생적 x의 OLS'), [(1.2, 1.0, 'ld', ''), (1.2, .5, 'ln', ''), (1.2, .2, 'la', 'large n')], 0)
    d.add('Consistency', 'Three sampling distributions as n grows', '표본분포로 보는 일치성',
      cols(A, B, C, c='1fr 1fr 1fr'),
      tbl(['Estimator', 'Centre', 'Spread as n grows', 'Verdict'], [
        ['OLS under MLR.1–4', 'β_1', 'Shrinks to zero', 'Unbiased and consistent'],
        ['Y_1, the first observation, for μ', 'μ', 'Stays σ^{2}', 'Unbiased, ==not consistent==: more data does not help'],
        ['OLS with an omitted variable', '[[β_1 + β_2δ_1]]', 'Shrinks to zero', 'A narrow spike at the wrong value'],
        ['IV with a valid but weak instrument', 'β_1 in large samples', 'Wide, then shrinks', 'Consistent, not unbiased: the useful one when n is large']], w=['30%', '18%', '18%', '34%']),
      trap('“In large samples we need not worry about omitted variable bias” is false. The spread shrinks, the centre stays at [[β_1 + β_2δ_1]].'))

    c = Chart(640, 270, (0, 10), (0, 1.15), l=64, r=30, top=24, b=58)
    c.axes([(1, 'n'), (4, '4n'), (9, '9n')], [(1, 'se'), (.5, '½ se'), (1 / 3, '⅓ se')], 'Sample size')
    c.fn(lambda x: x ** -.5, .76, 10, 'la')
    for x in (1, 4, 9): c.line([(0, x ** -.5), (x, x ** -.5), (x, 0)], 'lh').dot(x, x ** -.5, 'fa')
    c.text(5.4, 5.4 ** -.5, '[se ≈ c ÷ √n]'.strip('[]'), 10, -18, 'ta')
    d.add('Normality, precision', 'Tests without normal errors', '점근 정규성과 정밀도',
      cols(str(c), defs([
        ('Result', 'Under MLR.1–5, [[(β̂_j – β_j) ÷ se(β̂_j)]] is approximately standard normal. MLR.6 only buys exactness.'),
        ('Example', 'y counts doctor visits, mostly zeros, so u cannot be normal. With a large n the t tests are still approximately valid.'),
        ('Precision', 'Only SST_j keeps growing with n, and it sits under a square root: one third of the SE needs nine times the data.')], 130), c='1fr 1.15fr', mid=True),
      flow([('1 Restricted model', 'Estimate without the q variables, save ũ'), ('2 Regress ũ on all x', 'Keep its R^{2}: R_u^{2}'), ('3 LM = n × R_u^{2}', 'Chi-square with q df under H_0'), ('Returns as', 'Breusch–Pagan, Ch 8. Overidentification, Ch 15')]),
      tbl(['Property', 'Assumptions', 'Not needed'], [
        ['Unbiased', 'MLR.1–4', 'Homoskedasticity, normality'],
        ['Consistent', 'MLR.1–3, [[E(u) = 0]], [[Cov(x_j, u) = 0]]', 'The full zero conditional mean'],
        ['Approximate t, F, intervals', 'MLR.1–5', '==Normality==']], w=['30%', '40%', '30%']),
      trap('Logit, probit and IV are consistent but not unbiased. Do not write “unbiased” for them.'))
