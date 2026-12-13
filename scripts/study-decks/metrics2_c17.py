from econ_kit import *

B0, B1 = -0.0106, 0.0925                                   # 과제 10: favwin 을 spread 에 probit
IDX = B0 + B1 * 10
LR = 2 * (-149.89 - (-150.27))
Z = -0.522 / 0.123


def add(d):
    d.ch('c17', 'Ch 17', 'Logit and Probit')
    d.add('Map', 'Models for a 0–1 dependent variable', '로짓과 프로빗',
      tree(('P(y = 1|x) = G(xβ)', '선형 지수를 누적분포함수에 넣는다'), [
        ('Why not the LPM', 'LPM의 두 문제', [
            ('Range', 'Fitted probabilities can leave 0–1'),
            ('Constant effect', 'The same change in probability for everyone')]),
        ('Where G comes from', '잠재변수', [
            ('Latent variable', '[[y* = xβ + e]], and y = 1 when y* > 0'),
            ('Logit or probit', 'e logistic, or e standard normal. Default: probit')]),
        ('Partial effects', '부분효과', [
            ('Continuous x_j', '[[g(xβ) × β_j]]: ==depends on where you stand=='),
            ('Discrete x_j', 'G(index after) – G(index before)'),
            ('One number', 'PEA and APE')]),
        ('Estimation', '최대우도추정', [
            ('Maximum likelihood', 'Choose β under which the observed 0s and 1s were most likely'),
            ('Properties', 'Consistent, asymptotically normal and efficient. Not unbiased')]),
        ('Tests and fit', '검정과 적합도', [
            ('Likelihood ratio', '[[LR = 2(log L_{ur} – log L_r)]], chi-square with q df'),
            ('Fit', 'Pseudo R^{2}, percent correctly predicted')]),
      ], w0=190, w1=250, w2=210, lp=4))

    c = Chart(640, 380, (-4.6, 4.6), (-.25, 1.3), l=58, r=70, top=20, b=44)
    c.axes(yt=[(0, '0'), (.5, '0.5'), (1, '1')], zero=True)
    c.raw('<text class="ts" x="566" y="372" text-anchor="end">index xβ</text>')
    c.line([(-4.6, 1), (4.6, 1)], 'lh').fn(Phi, -4.6, 4.6, 'la', n=120).fn(Lam, -4.6, 4.6, 'ln', n=120).line([(-2.9, -.22), (2.9, 1.22)], 'ld')
    c.text(.9, Phi(.9), 'Probit', -18, 0, 'ta', 'end').text(2.2, Lam(2.2), 'Logit', 12, 22, 't3').text(2.9, 1.22, 'LPM', 10, 0, 'ts')
    d.add('LPM and G', 'From a line to a curve', 'LPM과 로짓, 프로빗 곡선',
      cols(str(c), tbl(['', 'LPM', 'Logit, probit'], [
        ['Model', '[[P = xβ]]', '[[P = G(xβ)]]'],
        ['Fitted probability', 'Can be below 0 or above 1', '==Always inside 0–1=='],
        ['Effect of x', 'The same for everyone', 'Large near the centre, small in the tails'],
        ['Estimated by', 'OLS: minimise', 'Maximum likelihood: maximise'],
        ['Output', 'A probability', 'A probability, not the value of y']], w=['28%', '34%', '38%']), c='1fr 1.15fr', mid=True),
      tbl(['Probit of favwin on spread', 'Step', 'Value'], [
        ['Index at spread 10', f'–{-B0} + {B1} × 10', f'{IDX:.3f}'],
        ['Probability', f'[[Φ({IDX:.3f})]]', f'=={Phi(IDX):.3f}==: a team favoured by 10 points wins with probability 0.82']], w=['30%', '26%', '44%']),
      trap('Use logit or probit instead of the LPM when the dependent variable is a dummy. Report a probability, never “ŷ = 1”.'))

    d.add('Latent variable', 'Where G comes from', '잠재변수 모형',
      flow([('Propensity', '[[y* = xβ + e]], not observed'), ('What we see', 'y = 1 if y* > 0, otherwise 0'), ('Probability', '[[P(e > –xβ) = 1 – G(–xβ)]]'), ('Symmetry', '[[= G(xβ)]]')]),
      tbl(['', 'Logit', 'Probit'], [
        ['Distribution of e', 'Logistic', 'Standard normal'],
        ['G', '[[exp(z) ÷ (1 + exp(z))]]', '[[Φ(z)]]'],
        ['In R', 'plogis for G, dlogis for g', 'pnorm for G, dnorm for g'],
        ['Largest slope of G', '0.25, at z = 0', '0.399, at z = 0'],
        ['Coefficients', 'About 1.6 × the probit ones', '']], w=['24%', '38%', '38%']),
      cols(h3('Which one', '선택') + p('Choose probit unless you have a good reason to believe the population is logistic.'),
           h3('Comparing models', '모형 비교') + p('The coefficients are on different scales. To the LPM scale: probit × 0.4, logit × 0.25. Compare partial effects, not coefficients.')),
      trap('We see only whether someone arrived on time, not the propensity y*. A CDF appears because y = 1 is the event e > –xβ.'))

    g = Chart(640, 340, (-4.2, 4.2), (0, .46), l=20, r=20, top=20, b=44); g.axes()
    g.fn(lambda x: npdf(x), -4.2, 4.2, 'la', n=120)
    for x, a, an in ((0, 'centre: large effect', 'middle'), (2.4, 'tail: small', 'start')):
        g.line([(x, 0), (x, npdf(x))], 'lh').dot(x, npdf(x), 'fa' if x == 0 else 'fi')
        g.text(x, npdf(x), a, 0 if x == 0 else 12, -18 if x == 0 else -8, 'ta' if x == 0 else 'ts', an)
    xtick(g, 0, '0'); xtick(g, 2.4, 'xβ far from 0'); g.text(-4.1, .42, 'g(xβ), the slope of G', 0, 0, 'ts')
    d.add('Partial effects', 'The effect depends on where you stand', '부분효과: PEA와 APE',
      cols(str(g), defs([
        ('Continuous x_j', '[[∂P ÷ ∂x_j = g(xβ) × β_j]]. G is a curve, so its slope g differs from person to person.'),
        ('Discrete x_j', '[[G(index after) – G(index before)]].'),
        ('Sign and size', 'The sign of β_j gives the direction. The size is at most 0.25|β_j| in logit and 0.399|β_j| in probit.'),
        ('In words', 'Someone almost always on time gains little from a car. Someone near the centre gains a lot.')], 140), c='1fr 1.1fr', mid=True),
      tbl(['Summary', 'Formula', 'Order'], [
        ['PEA: partial effect at the average', '[[g(x̄β̂) × β̂_j]]', 'Make a fictional average person, ==then== find the effect'],
        ['APE: average partial effect', '[[(1 ÷ n) Σ g(x_iβ̂) × β̂_j]]', 'Find each person’s effect, ==then== average']], w=['32%', '28%', '40%']),
      trap('In OLS one more unit of x changes y by the same amount everywhere. Here it does not: always say at which x, or give the APE.'))

    d.add('MLE, tests', 'Maximum likelihood, tests and fit', '최대우도추정과 검정',
      p('[[log L(β) = Σ{y_i log G(x_iβ) + (1 – y_i) log[1 – G(x_iβ)]}]]', 'fx'),
      tbl(['', 'OLS', 'Logit, probit'], [
        ['Criterion', 'Minimise the sum of squared residuals', '==Maximise== the log-likelihood'],
        ['Properties', 'Unbiased, BLUE under MLR.1–5', 'Consistent, asymptotically normal and efficient: “unbiased” is missing'],
        ['One coefficient', 't test', 'z test'],
        ['Several coefficients', 'F test', '[[LR = 2(log L_{ur} – log L_r)]], chi-square with q df'],
        ['Fit', 'R^{2}', 'Pseudo [[R^{2} = 1 – log L_{ur} ÷ log L_0]]']], w=['20%', '32%', '48%']),
      tbl(['Practice Final B R2: three gender-group dummies', 'Working', 'Conclusion'], [
        ['Log-likelihoods –150.27 without, –149.89 with', f'LR = 2[–149.89 – (–150.27)] = =={LR:.2f}==, 3 df', f'p is about {chi2sf3(LR):.2f}: do not reject']], w=['38%', '36%', '26%']),
      trap('Percent correctly predicted can mislead: with 80 ones in 1,000, predicting all zeros scores 92%.'))

    d.add('In R', 'Reading and writing the R code', 'R 코드와 z 검정',
      tbl(['R', 'Returns', 'Symbol'], [
        ['predict(m, type = "link")', 'The index for each observation', '[[x_iβ̂]]'],
        ['predict(m, type = "response")', 'The fitted probability', '[[G(x_iβ̂)]]'],
        ['pnorm, plogis. dnorm, dlogis', 'The CDF. The density', 'G. g'],
        ['margins', 'Average partial effects', 'APE']], w=['36%', '38%', '26%']),
      tbl(['Practice Final A R3', 'Code', 'Output'], [
        ['Riley', 'mean(dnorm(predict(m, type = "response"))) × coef', '–0.367: one number, but ==not the APE=='],
        ['Correct', 'mean(dnorm(predict(m, type = "link"))) × coef', '–0.244']], w=['20%', '54%', '26%']),
      tbl(['Probit coefficient –0.522, se 0.123', 'z', 'Critical value', 'Decision'], [
        ['[[H_0: β = 0]] against ≠, 1%', f'–{-Z:.2f}', '2.576', 'Reject'],
        ['[[H_0: β = –1]] against >, 5%', f'{(-0.522 + 1) / 0.123:.2f}', '1.645', 'Reject'],
        ['[[H_0: β = 0]] against >, 5%', f'–{-Z:.2f}', '1.645', '==Do not reject==: wrong tail']], w=['36%', '16%', '18%', '30%']),
      trap('dnorm needs the index, not the probability: the partial effect is [[φ(xβ̂) × β̂]].'))
