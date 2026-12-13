from econ_kit import *

EST, SE, H0, DF = 4, 2, 1, 20                              # 지어낸 숫자
T = (EST - H0) / SE
C05, C10, C025 = tcrit(.05, DF), tcrit(.10, DF), tcrit(.025, DF)
LO, HI = EST - C025 * SE, EST + C025 * SE
PV = 2 * (1 - tcdf(T, DF))


def tdens(w=640, h=330, df=DF):
    c = Chart(w, h, (-4.6, 4.6), (0, .44), l=20, r=20, top=20, b=44); c.axes()
    return c


def add(d):
    d.ch('c4', 'Ch 4', 'Inference')
    d.add('Map', 'Multiple regression: inference', '다중회귀: 추론',
      tree(('Could it be chance?', '표본 하나로 모집단 계수를 판단한다'), [
        ('t test', '계수 하나', [
            ('Statistic', '[[t = (β̂_j – a) ÷ se(β̂_j)]]: distance from H_0 in standard errors'),
            ('Decision', 'Compare with a critical value from t_{n–k–1}')]),
        ('p-value', '유의확률', [
            ('Definition', 'Probability, if H_0 is true, of a t at least this extreme'),
            ('Use', 'Reject if p ≤ α')]),
        ('Confidence interval', '신뢰구간', [
            ('Formula', '[[β̂_j ± c × se(β̂_j)]]'),
            ('Meaning', 'All values a two-sided test does not reject')]),
        ('Several coefficients', '여러 계수', [
            ('One combination', 'β_2 = β_3: needs the SE of the difference'),
            ('F test', 'q restrictions at once: does the fit get clearly worse?')]),
        ('Wording', '표현', [
            ('Fail to reject', 'Never “accept”'),
            ('Size', 'Report the estimate in units, not only stars')]),
      ], w0=170, w1=270, w2=210, lp=5))

    c = tdens()
    c.area(lambda x: tpdf(x, DF), C05, 4.6, 'b2').fn(lambda x: tpdf(x, DF), -4.6, 4.6, 'ln')
    c.line([(T, 0), (T, tpdf(T, DF))], 'la').line([(C05, 0), (C05, tpdf(C05, DF) + .1)], 'lh')
    xtick(c, 0, '0'); c.text(T, 0, f't = {T:.2f}', -2, 18, 'ta', 'end').text(C05, 0, f'c = {C05:.3f}', 4, 18, 'ts')
    c.text(C05, tpdf(C05, DF) + .1, 'Reject H_0 here: 5%', 8, 0, 'ts').text(-4.4, .4, f't distribution, {DF} df', 0, 0, 'ts')
    d.add('t test', 'Testing one coefficient', 't 검정',
      cols(str(c), tbl(['Example: β̂ = 4, se = 2, df = 20', 'Reject if', 'Critical value', 'Decision'], [
        ['[[H_1: β ≠ 1]], 5%', '|t| > c', f'{C025:.3f}', 'Fail to reject'],
        ['[[H_1: β > 1]], 5%', 't > c', f'{C05:.3f}', 'Fail to reject'],
        ['[[H_1: β > 1]], 10%', 't > c', f'{C10:.3f}', '==Reject==']], w=['40%', '16%', '20%', '24%'])
        + gap() + defs([
            ('Statistic', f'[[t = (β̂_j – a) ÷ se(β̂_j)]] = (4 – 1) ÷ 2 = =={T:.3f}=='),
            ('Under H_0', 'It follows t with n – k – 1 degrees of freedom, given MLR.1–6.'),
            ('Large df', 'Two-sided critical values 1.645, 1.96, 2.576 for 10%, 5%, 1%.')], 120), c='1fr 1.25fr', mid=True),
      flow([('H_0 and H_1', 'H_1 decides which side counts'), ('t statistic', 'R’s t value always uses a = 0'), ('Critical value', 'From α and the degrees of freedom'), ('Decide, with the reason', f'“…because t = {T:.2f} < {C05:.3f}”')]),
      trap('An estimate of 4 looks far from 1, but it is only 1.5 standard errors away. Distance is measured in standard errors.'))

    q = tdens()
    q.area(lambda x: tpdf(x, DF), T, 4.6, 'b2').area(lambda x: tpdf(x, DF), -4.6, -T, 'b2').fn(lambda x: tpdf(x, DF), -4.6, 4.6, 'ln')
    q.line([(T, 0), (T, tpdf(T, DF))], 'la').line([(-T, 0), (-T, tpdf(-T, DF))], 'la')
    xtick(q, T, f'{T:.2f}', 'ta'); xtick(q, -T, f'–{T:.2f}', 'ta'); xtick(q, 0, '0')
    q.text(-4.4, .4, f'Two tails: {PV:.3f}', 0, 0, 'ta')
    d.add('p-value', 'The p-value', '유의확률',
      cols(str(q), defs([
        ('Definition', '[[p = P(|T| ≥ |t_{obs}|)]], computed as if H_0 were true.'),
        ('Decision', 'Reject H_0 if p ≤ α. It shows how strong the evidence is, which “reject at 5%” hides.'),
        ('One-sided', 'Halve the two-sided p, but only if the estimate lies on the side H_1 names.'),
        ('In R', 'The printed p is two-sided and for H_0: β_j = 0.')], 130), c='1fr 1.1fr', mid=True),
      tbl(['Statement about p = 0.04', 'True?', 'Because'], [
        ['“If H_0 is true, a t this extreme comes up 4% of the time”', 'Yes', 'That is the definition'],
        ['“H_0 is true with probability 0.04”', 'No', 'p is computed as if H_0 were true. It is not a probability of H_0'],
        ['“The effect is large”', 'No', 'p mixes size and precision. A tiny effect with a huge n also gives a small p']], w=['44%', '9%', '47%']),
      trap('Not significant means “we cannot say there is an effect”, not “the effect is small”. Absence of evidence is not evidence of absence.'))

    n = Chart(640, 190, (-3, 11), (0, 2), l=20, r=20, top=10, b=44)
    n.axes([(LO, f'–{-LO:.2f}'), (1, '1'), (4, '4'), (HI, f'{HI:.2f}')])
    n.line([(LO, 1), (HI, 1)], 'la').line([(LO, .8), (LO, 1.2)], 'la').line([(HI, .8), (HI, 1.2)], 'la').dot(EST, 1, 'fa').line([(1, 0), (1, 1.55)], 'lh')
    n.text(EST, 1, 'β̂ = 4', 0, -22, 'ta', 'middle').text(1, 1.55, 'H_0: β = 1', 0, -14, 'ts', 'middle')
    d.add('Interval', 'Confidence intervals', '신뢰구간',
      cols(str(n), defs([
        ('Formula', '[[β̂_j ± c_{0.025} × se(β̂_j)]] for 95%.'),
        ('Same example', f'4 ± {C025:.3f} × 2 = [–{-LO:.2f}, {HI:.2f}].'),
        ('Link to the test', 'The interval holds every value a 5% two-sided test does not reject. It contains 1, so H_0: β = 1 is not rejected.')], 150), c='1fr 1.1fr', mid=True),
      tbl(['Statement', 'True?', 'Because'], [
        ['“95% of intervals built this way contain the true value”', 'Yes', 'The 95% belongs to the procedure across repeated samples'],
        ['“This interval contains β with probability 0.95”', 'No', 'Both are fixed numbers: the probability is 0 or 1'],
        ['“A wider interval means a larger effect”', 'No', 'Width is 2 × c × se: it measures precision, not size']], w=['46%', '10%', '44%']),
      trap('==Lecture:== a large but imprecise estimate still matters. Report its size and say the evidence is weak.'))

    d.add('F test', 'Testing several coefficients', '여러 계수의 검정',
      tbl(['Hypothesis', 'Tool', 'How'], [
        ['One coefficient: [[β_j = a]]', 't test', 'Printed by R for a = 0'],
        ['One combination: [[β_2 = β_3]]', 't test on [[θ = β_2 – β_3]]', '[[se(β̂_2 – β̂_3) = √(se_2^{2} + se_3^{2} – 2Cov)]], or regress on x_2 and (x_2 + x_3) and read θ directly'],
        ['Several: [[β_2 = 0, β_3 = 0]]', '==F test==', '[[F = ((SSR_r – SSR_{ur}) ÷ q) ÷ (SSR_{ur} ÷ (n – k – 1))]]']], w=['27%', '21%', '52%']),
      flow([('Restricted model', 'Drop the q variables: SSR_r'), ('Unrestricted model', 'Keep them: SSR_{ur}'), ('Compare', 'Does the fit get clearly worse?'), ('Reject if', 'F exceeds the critical value, q and n – k – 1 df')]),
      tbl(['Made-up numbers: q = 2, 60 df', 'Working', 'Decision'], [
        ['SSR_r = 120, SSR_{ur} = 100', 'F = ((120 – 100) ÷ 2) ÷ (100 ÷ 60) = ==6.0==', 'Above 3.15: reject at 5%, at least one is not zero']], w=['30%', '36%', '34%']),
      trap('Each t insignificant but F significant: the regressors are correlated, so each SE is large while together they matter. With q = 1, F = t^{2}.'))

    d.add('Wording', 'Saying what a test shows', '검정 결과를 쓰는 법',
      tbl(['Write', 'Not', 'Reason'], [
        ['“We fail to reject H_0”', '“We accept H_0”', 'The data are also consistent with nearby values'],
        ['“…because t = 1.5 is below 1.725”', 'The decision alone', 'The reader can check the reason'],
        ['The size, in the units of y and x', '“Significant at 5%” alone', 'Economic significance is about size'],
        ['“Reject at 5%, p = 0.03”', '“Proved”', 'A test controls error rates, it proves nothing'],
        ['“Jointly significant”', '“Each one is significant”', 'F tests the group, not each member']], w=['36%', '26%', '38%']),
      flow([('Sign', 'Is it the expected one?'), ('Size', 'In the units of y and x'), ('Standard error', 'How precise'), ('Stars', 'Last, not first')]),
      cols(h3('What Ch 4 assumes', 'MLR.6') + p('Normal errors make t and F exact in small samples. Ch 5 drops normality for large n, and Ch 8 repairs the tests when the error variance is not constant.'),
           h3('Is there no effect?', '강의 강조') + p('A test that does not reject has not shown that the effect is zero. Absence of evidence is not evidence of absence.')),
      trap('Statistical significance depends on n as much as on the effect. A tiny effect can have three stars, and a large one none.'))
