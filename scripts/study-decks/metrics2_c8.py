from econ_kit import *

LM, LW = 200 * .06, 200 * .02                               # 지어낸 숫자: n × R²


def cloud(het, w=453, h=280):
    c = Chart(w, h, (0, 10), (0, 10), l=20, r=20, top=20, b=40); c.axes()
    c.line([(.5, 2), (9.5, 7.4)], 'la')
    e = noise(44, 11)
    for i in range(44):
        x = .7 + i * .2; sd = (.25 + .26 * x) if het else 1.1
        c.dot(x, 2 + .6 * (x - .5) + sd * e[i], 'fm', 4)
    c.raw(f'<text class="ts" x="{w - 22}" y="{h - 12}" text-anchor="end">x</text><text class="ts" x="4" y="14">y</text>')
    return str(c)


def add(d):
    d.ch('c8', 'Ch 8', 'Heteroskedasticity')
    d.add('Map', 'Heteroskedasticity', '이분산',
      tree(('Var(u|x) is not constant', '추정값은 맞고 표준오차가 틀린다'), [
        ('The problem', '문제', [
            ('What survives', 'OLS stays unbiased and consistent. R^{2} is fine'),
            ('What breaks', 'Usual SE, t and F, at any n. OLS is no longer BLUE')]),
        ('Repair 1: robust SE', '강건 표준오차', [
            ('Idea', 'Keep the OLS estimates, let each observation bring its own variance'),
            ('Limit', 'Valid in large samples only')]),
        ('Detecting it', '검정', [
            ('Breusch–Pagan', 'Regress û^{2} on the x'),
            ('White', 'Regress û^{2} on ŷ and ŷ^{2}'),
            ('Statistic', '[[LM = n × R^{2}]], chi-square. H_0 is homoskedasticity')]),
        ('Repair 2: WLS', '가중최소제곱', [
            ('Known h', 'Weight each observation by 1 ÷ h_i: ==estimates change too=='),
            ('Unknown h', 'FGLS: estimate h from the residuals first')]),
      ], w0=190, w1=270, w2=200, lp=8))

    d.add('Problem', 'What heteroskedasticity does', '무엇이 깨지고 무엇이 남는가',
      cols(h3('Homoskedastic', 'MLR.5 성립') + cloud(0), h3('Heteroskedastic', '분산이 x에 따라 달라진다') + cloud(1),
           h3('The line is still right', '흩어짐만 고르지 않다') + defs([
            ('MLR.5', '[[Var(u|x) = σ^{2}]]'), ('Fails', '[[Var(u_i|x_i) = σ_i^{2}]]: the scatter around the line is uneven.'),
            ('Example', 'Young firms’ profits vary widely, old firms are stable. Rich households can choose how much to save.')], 100), c='1fr 1fr 1.15fr'),
      tbl(['Only homoskedasticity fails', 'Answer', 'Reason'], [
        ['Is OLS still unbiased?', 'Yes', 'The proof uses only the mean of u, not its variance'],
        ['Is OLS still BLUE?', '==No==', 'Gauss–Markov needs constant variance. WLS can have a smaller variance'],
        ['Are the usual standard errors valid?', 'No', 'So t and F tests are invalid, however large n is'],
        ['What to do', '', 'Robust standard errors, or WLS if the form of the variance is known']], w=['32%', '12%', '56%']),
      trap('Heteroskedasticity affects the standard error, never the estimate. Do not write that OLS is biased.'))

    d.add('Robust SE', 'Repair 1: robust standard errors', '강건 표준오차',
      p('[[Var(β̂_j) estimated by Σr̂_{ij}^{2}û_i^{2} ÷ SSR_j^{2}]], where r̂_{ij} is the residual from regressing x_j on the other x', 'fx'),
      tbl(['', 'Usual OLS output', 'With robust standard errors'], [
        ['Coefficients', 'β̂', '==The same β̂=='],
        ['Standard errors', 'Assume one σ^{2} for everyone', 'Each observation brings its own û_i^{2}. Can be larger or smaller'],
        ['t, p, confidence intervals', 'Invalid under heteroskedasticity', 'Valid, in large samples'],
        ['F test', 'Invalid', 'Use the robust version']], w=['24%', '34%', '42%']),
      cols(h3('When to use them', '언제 쓰나') + p('Whenever the sample is large, whether or not a test rejects homoskedasticity. HC1 multiplies by n ÷ (n – k – 1).'),
           h3('What they do not do', '한계') + p('They do not make OLS efficient: noisy observations still get a full vote. And they are only a large-sample result.')),
      trap('Robust standard errors change the SE, t and p. If the coefficients changed, something else was done: weights.'))

    d.add('Tests', 'Detecting heteroskedasticity', 'Breusch–Pagan과 White 검정',
      flow([('1 Run OLS', 'Save the residuals û'), ('2 Square them', 'û^{2} stands in for the variance'), ('3 Regress û^{2}', 'BP: on all x. White: on ŷ and ŷ^{2}'), ('4 LM = n × R^{2}', 'Chi-square, q = regressors in step 3'), ('5 Decide', 'Large LM: reject homoskedasticity')]),
      tbl(['Example, n = 200, three regressors', 'Statistic', '5% critical value', 'Conclusion'], [
        ['Breusch–Pagan, R^{2} = 0.06', f'LM = 200 × 0.06 = {LM:.1f}', '7.81, 3 df', '==Reject== homoskedasticity'],
        ['White short form, R^{2} = 0.02', f'LM = 200 × 0.02 = {LW:.1f}', '5.99, 2 df', 'Fail to reject: no significant evidence against it']], w=['32%', '26%', '16%', '26%']),
      cols(h3('The logic', '원리') + p('If the x can predict û^{2}, the variance is not constant. It is the LM recipe of Ch 5, with û^{2} as the dependent variable.'),
           h3('Why test at all', '검정의 쓸모') + p('Robust standard errors work either way. The test tells you whether WLS could give more precise estimates.')),
      trap('H_0 is homoskedasticity, and failing to reject is not proof of it. Even if a test does not detect heteroskedasticity, it may still exist.'))

    d.add('WLS', 'Repair 2: weighted least squares', '가중최소제곱과 FGLS',
      p('If [[Var(u|x) = σ^{2}h(x)]], minimise [[Σ(y_i – b_0 – b_1x_{i1} – … – b_kx_{ik})^{2} ÷ h_i]]: noisy observations get less weight.', 'fx'),
      tbl(['Situation', 'Variance', 'Weight'], [
        ['Variance proportional to income', '[[σ^{2} × inc]]', '1 ÷ inc'],
        ['Each observation is an average over m_i people', '[[σ^{2} ÷ m_i]]', '==m_i==, not 1 ÷ m_i'],
        ['Form unknown', 'Estimate it: FGLS', '1 ÷ ĥ_i']], w=['46%', '28%', '26%']),
      flow([('1 OLS', 'Save û'), ('2 log(û^{2}) on the x', 'Fitted values ĝ_i'), ('3 ĥ_i = exp(ĝ_i)', 'Always positive'), ('4 WLS', 'Weights 1 ÷ ĥ_i')]),
      cols(h3('If h is wrong', '가중치가 틀리면') + p('WLS is still unbiased and consistent. ==Lecture: combine WLS with robust standard errors==, since the weights may not remove all of it.'),
           h3('If OLS and WLS differ a lot', '크게 다르면') + p('Suspect the zero conditional mean assumption or the functional form, not the variance.')),
      trap('Doubling every weight changes nothing: only relative weights matter. An average of n students has variance σ^{2} ÷ n, so its weight is n.'))

    d.add('Choosing', 'Which output changes with which repair', '무엇이 바뀌는가',
      tbl(['Method', 'Estimates', 'SE, t, p', 'Use when'], [
        ['OLS, usual SE', 'OLS', 'Valid only under homoskedasticity', 'MLR.5 is believable'],
        ['OLS, robust SE', 'Same as OLS', 'Changed, valid in large samples', 'Large sample, form of variance unknown'],
        ['WLS', '==Changed==', 'Changed', 'The form of h is known: more efficient'],
        ['WLS, robust SE', 'Same as WLS', 'Changed again', 'The weights may be imperfect']], w=['20%', '18%', '32%', '30%']),
      tbl(['In the lecture: at what debt ratio does growth slow? Estimates from many studies, by WLS', 'Estimate', 'Reading'], [
        ['Intercept', 'About 59, SE about 9', 'It is the threshold itself. The large SE means we are not sure of it'],
        ['SEProxy: how imprecise a study is', 'About –159', 'From 0 to 0.1: about –15.9 points']], w=['40%', '22%', '38%']),
      cols(h3('Significance is not size', '강의 강조') + p('If you think you saw a large car, you still dodge. A large but insignificant estimate can matter: absence of evidence is not evidence of absence.'),
           h3('Here the intercept matters', '강의 강조') + p('Usually it is ignored. Here it is the threshold itself. No single threshold holds everywhere, and the studies are not a random sample: say so openly.')),
      trap('With weights everything changes: estimate, SE, t and p. Robust standard errors alone change only the last three.'))
