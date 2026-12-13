from econ_kit import *

EST, SE, H0, DF = 6, 3, 1, 6                               # 중간고사 Q4
T = (EST - H0) / SE
C05, C005, C025 = tcrit(.05, DF), tcrit(.005, DF), tcrit(.025, DF)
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
    xtick(c, 0, '0'); c.text(T, 0, f't = {T:.3f}', -2, 18, 'ta', 'end').text(C05, 0, f'c = {C05:.3f}', 4, 18, 'ts')
    c.text(C05, tpdf(C05, DF) + .1, 'Reject H_0 here: 5%', 8, 0, 'ts').text(-4.4, .4, f't distribution, {DF} df', 0, 0, 'ts')
    d.add('t test', 'Testing one coefficient', 't 검정',
      cols(str(c), tbl(['Midterm Q4: β̂ = 6, se = 3, df = 6', 'Reject if', 'Critical value', 'Decision'], [
        ['[[H_1: β ≠ 1]], 1%', '|t| > c', f'{C005:.3f}', 'Fail to reject'],
        ['[[H_1: β > 1]], 5%', 't > c', f'{C05:.3f}', 'Fail to reject'],
        ['[[H_1: β < 1]], 5%', 't < –c', f'–{C05:.3f}', 'Fail to reject']], w=['40%', '16%', '20%', '24%'])
        + gap() + defs([
            ('Statistic', f'[[t = (β̂_j – a) ÷ se(β̂_j)]] = (6 – 1) ÷ 3 = =={T:.3f}=='),
            ('Under H_0', 'It follows t with n – k – 1 degrees of freedom, given MLR.1–6.'),
            ('Large df', 'Two-sided critical values 1.645, 1.96, 2.576 for 10%, 5%, 1%.')], 120), c='1fr 1.25fr', mid=True),
      flow([('H_0 and H_1', 'H_1 decides which side counts'), ('t statistic', 'R’s t value always uses a = 0'), ('Critical value', 'From α and the degrees of freedom'), ('Decide, with the reason', '“…because t = 1.667 < 1.943”')]),
      trap('An estimate of 6 looks far from 1, but it is only 1.667 standard errors away.'))

    q = tdens()
    q.area(lambda x: tpdf(x, DF), T, 4.6, 'b2').area(lambda x: tpdf(x, DF), -4.6, -T, 'b2').fn(lambda x: tpdf(x, DF), -4.6, 4.6, 'ln')
    q.line([(T, 0), (T, tpdf(T, DF))], 'la').line([(-T, 0), (-T, tpdf(-T, DF))], 'la')
    xtick(q, T, f'{T:.3f}', 'ta'); xtick(q, -T, f'–{T:.3f}', 'ta'); xtick(q, 0, '0')
    q.text(-4.4, .4, f'Two tails together: p = {PV:.3f}', 0, 0, 'ta')
    d.add('p-value', 'The p-value', '유의확률',
      cols(str(q), defs([
        ('Definition', '[[p = P(|T| ≥ |t_{obs}|)]], computed as if H_0 were true.'),
        ('Decision', 'Reject H_0 if p ≤ α. It shows how strong the evidence is, which “reject at 5%” hides.'),
        ('One-sided', 'Halve the two-sided p, but only if the estimate lies on the side H_1 names.'),
        ('In R', 'The printed p is two-sided and for H_0: β_j = 0.')], 130), c='1fr 1.1fr', mid=True),
      tbl(['Changed definition', 'What would happen', 'Why the real one is used'], [
        ['p = probability of exactly our t (Midterm Q5)', 'T is continuous: any exact value has probability 0. Always reject', 'A tail area is positive and depends on the data'],
        ['A 95% interval contains the truth with probability 0.95', 'The interval and the parameter are both fixed: 0 or 1', '95% describes the method over repeated samples']], w=['32%', '38%', '30%']),
      trap('Not significant means “we cannot say there is an effect”, not “the effect is small”. Absence of evidence is not evidence of absence.'))

    n = Chart(640, 190, (-3, 15), (0, 2), l=20, r=20, top=10, b=44)
    n.axes([(LO, f'–{-LO:.2f}'), (1, '1'), (6, '6'), (HI, f'{HI:.2f}')])
    n.line([(LO, 1), (HI, 1)], 'la').line([(LO, .8), (LO, 1.2)], 'la').line([(HI, .8), (HI, 1.2)], 'la').dot(EST, 1, 'fa').line([(1, 0), (1, 1.55)], 'lh')
    n.text(EST, 1, 'β̂ = 6', 0, -22, 'ta', 'middle').text(1, 1.55, 'H_0: β = 1', 0, -14, 'ts', 'middle')
    d.add('Interval', 'Confidence intervals', '신뢰구간',
      cols(str(n), defs([
        ('Formula', '[[β̂_j ± c_{0.025} × se(β̂_j)]] for 95%.'),
        ('Same example', f'6 ± {C025:.3f} × 3 = [–{-LO:.2f}, {HI:.2f}].'),
        ('Link to the test', 'The interval holds every value a 5% two-sided test does not reject. It contains 1, so H_0: β = 1 is not rejected.')], 150), c='1fr 1.1fr', mid=True),
      tbl(['Statement', 'True?', 'Because'], [
        ['“95% of intervals built this way contain the true value”', 'Yes', 'The 95% belongs to the procedure across repeated samples'],
        ['“This interval contains β with probability 0.95”', 'No', 'Both are fixed numbers: the probability is 0 or 1'],
        ['“A wider interval means a larger effect”', 'No', 'Width is 2 × c × se: it measures precision, not size']], w=['46%', '10%', '44%']),
      trap('A large but imprecise estimate still matters. Report its size and say the evidence is weak.'))

    d.add('F test', 'Testing several coefficients', '여러 계수의 검정',
      tbl(['Hypothesis', 'Tool', 'How'], [
        ['One coefficient: [[β_j = a]]', 't test', 'Printed by R for a = 0'],
        ['One combination: [[β_2 = β_3]]', 't test on [[θ = β_2 – β_3]]', '[[se(β̂_2 – β̂_3) = √(se_2^{2} + se_3^{2} – 2Cov)]], or regress on x_2 and (x_2 + x_3) and read θ directly'],
        ['Several: [[β_2 = 0, β_3 = 0]]', '==F test==', '[[F = ((SSR_r – SSR_{ur}) ÷ q) ÷ (SSR_{ur} ÷ (n – k – 1))]]']], w=['27%', '21%', '52%']),
      flow([('Restricted model', 'Drop the q variables: SSR_r'), ('Unrestricted model', 'Keep them: SSR_{ur}'), ('Compare', 'Does the fit get clearly worse?'), ('Reject if', 'F exceeds the critical value, q and n – k – 1 df')]),
      tbl(['Midterm R2', 'Social skill', 'IQ', 'Both zero?'], [
        ['Test', 't, p = 0.122', 't, p = 0.115', 'F = 3.3 on 2 and 82 df, p = 0.04184'],
        ['At 5%', 'Not significant', 'Not significant', '==Reject==: two restrictions, so F is the right test']], w=['16%', '22%', '22%', '40%']),
      trap('Each t insignificant but F significant: the regressors are correlated, so each SE is large while together they matter. With q = 1, F = t^{2}.'))

    d.add('Wording', 'Saying what a test shows', '검정 결과를 쓰는 법',
      tbl(['Write', 'Not', 'Reason'], [
        ['“We fail to reject H_0”', '“We accept H_0”', 'The data are also consistent with nearby values'],
        ['“…because t = 1.667 is below 1.943”', 'The decision alone', 'An answer without its reason scores 0'],
        ['The size, in the units of y and x', '“Significant at 5%” alone', 'Economic significance is about size'],
        ['“Reject at 5%, p = 0.042”', '“Proved”', 'A test controls error rates, it proves nothing'],
        ['“Jointly significant”', '“Each one is significant”', 'F tests the group, not each member']], w=['36%', '26%', '38%']),
      flow([('Sign', 'Is it the expected one?'), ('Size', 'In the units of y and x'), ('Standard error', 'How precise'), ('Stars', 'Last, not first')]),
      cols(h3('What Ch 4 assumes', 'MLR.6') + p('Normal errors make t and F exact in small samples. Ch 5 drops normality for large n, and Ch 8 repairs the tests when the error variance is not constant.'),
           h3('Course example', 'DISCRIM, 401 observations') + p('Soda prices and the share of Black residents: read the size, the sign and the standard error before the stars.')),
      trap('Statistical significance depends on n as much as on the effect. A tiny effect can have three stars, and a large one none.'))
