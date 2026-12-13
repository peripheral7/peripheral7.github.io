from econ_kit import *


def add(d):
    d.ch('c15', 'Ch 15', 'Instrumental Variables')
    d.add('Map', 'Instrumental variables and 2SLS', '도구변수와 2단계 최소제곱',
      tree(('x moves with u', '내생성: 자료를 늘려도 고쳐지지 않는다'), [
        ('Why OLS fails', '내생성의 원인', [
            ('Three sources', 'Omitted variable, simultaneity, measurement error'),
            ('Result', '[[plim β̂_1 = β_1 + Cov(x, u) ÷ Var(x)]]')]),
        ('The instrument', '도구변수의 조건', [
            ('Relevance', '[[Cov(z, x) ≠ 0]]: checked in the first stage'),
            ('Exogeneity', '[[Cov(z, u) = 0]]: ==must be argued=='),
            ('Estimator', '[[β_1 = Cov(z, y) ÷ Cov(z, x)]]')]),
        ('Weak instruments', '약한 도구변수', [
            ('Risk', 'A small flaw in z is magnified'),
            ('Rule of thumb', 'First-stage F above 10')]),
        ('2SLS', '2단계 최소제곱', [
            ('Stage 1', 'Regress the endogenous x on all exogenous variables'),
            ('Stage 2', 'Use the fitted values in place of x')]),
        ('Tests', '검정', [
            ('Hausman', 'Is x endogenous at all?'),
            ('Sargan', 'Do extra instruments agree?')]),
      ], w0=160, w1=240, w2=220, lp=5))

    d.add('Endogeneity', 'Why OLS fails', '내생성',
      p('[[plim β̂_1 = β_1 + Cov(x, u) ÷ Var(x)]]. A piece of the error sits inside x, so the estimate settles on the wrong number.', 'fx'),
      tbl(['Source', 'What happens', 'Example'], [
        ['Omitted variable', 'A cause of y that moves with x is left in u', 'Ability in a wage equation'],
        ['Simultaneity', 'y also causes x', 'Health spending improves health, but healthy people spend less'],
        ['Measurement error', 'x is observed with noise', 'Hours worked, as people remember them']], w=['22%', '40%', '38%']),
      flow([('More data?', 'No: the spread shrinks around the wrong value'), ('More controls?', 'Only for what can be measured'), ('Instrument', 'Use only the part of x that is unrelated to u')]),
      cols(h3('Direction of the bias', '편의의 방향') + p('It follows the sign of Cov(x, u). Lecture data on bargaining: confidence brings assertiveness with it, which pulls OLS toward 0: [[–0.2]], against [[–0.4]] by 2SLS.'),
           h3('Be ready to defend it', '강의 강조') + p('Say why you think the regression works, and why it might be a problem. Admit a real flaw, and do not give way when you are right.')),
      trap('Endogeneity is about MLR.4. Robust standard errors and a larger sample repair nothing here.'))

    f = Fig(700, 300)
    f.box(0, 170, 150, 70, 'z', 'instrument').box(275, 170, 150, 70, 'x', 'endogenous').box(550, 170, 150, 70, 'y').box(412, 10, 150, 70, 'u', 'error', cls='b0')
    f.arrow([(150, 205), (275, 205)], 'la').arrow([(425, 205), (550, 205)], 'ln').arrow([(530, 80), (600, 170)], 'ln').line([(440, 80), (372, 170)], 'ld')
    f.line([(75, 170), (75, 45), (412, 45)], 'lh')
    f.text(212, 190, 'relevant', 'ta', 'middle').text(488, 190, 'β_1', 't3', 'middle').text(240, 34, 'no link: exogenous', 'ta', 'middle').text(386, 130, 'the problem', 'ts', 'end')
    f.text(350, 284, 'z may reach y only through x: exclusion', 'ts', 'middle')
    d.add('Instrument', 'What an instrument must do', '도구변수의 두 조건',
      cols(str(f), defs([
        ('Estimator', '[[β_1 = Cov(z, y) ÷ Cov(z, x)]]. Take the covariance with z instead of x. If z is unrelated to u, the error drops out.'),
        ('Relevance', '[[Cov(z, x) ≠ 0]]. Usually fine, and it can be tested: the first stage.'),
        ('Exogeneity', '[[Cov(z, u) = 0]]. Hard to defend, and u is never observed.'),
        ('Excluded', 'z is not itself a regressor: it affects y only through x.')], 130), c='1fr 1.05fr', mid=True),
      tbl(['In the lecture: an instrument for education', 'Relevant?', 'Exogenous?'], [
        ['Parents’ education', 'Yes: educated parents educate their children', 'They may also help in other ways'],
        ['Number of siblings', 'Yes: money is spread thinner', 'Rich families may choose to have more children'],
        ['Living near a college', 'Yes: going is easier', 'A parent may work there, and better jobs may be near'],
        ['Month of birth', 'Yes: it moves the school starting age', 'Starting early or late can hurt in other ways']], w=['28%', '34%', '38%']),
      trap('An instrument must move x, but not u. Only the first can be checked. A doctor’s sickness works only if it is ==unexpected==.'))

    def dn(title, ols_s, iv_s, w=453, h=200):
        c = Chart(w, h, (-3.4, 3.4), (0, 2.45), l=10, r=10, top=24, b=44); c.axes()
        c.line([(0, 0), (0, 2.3)], 'lh'); xtick(c, 0, 'β_1')
        c.fn(lambda x: npdf(x, 1.3, ols_s), -3.4, 3.4, 'ln', n=160).fn(lambda x: npdf(x, 0, iv_s), -3.4, 3.4, 'la', n=160)
        c.text(1.3, npdf(1.3, 1.3, ols_s), 'OLS', 0, -18, 't3', 'middle').text(-1.9, npdf(-1.9, 0, iv_s), 'IV', 0, -18, 'ta', 'middle')
        return h3(*title) + str(c)
    d.add('Weak IV', 'Weak instruments', '약한 도구변수',
      cols(dn(('Small n', '작은 표본'), .6, 1.9), dn(('Medium n', '중간 표본'), .35, 1.0), dn(('Large n', '큰 표본'), .19, .45), c='1fr 1fr 1fr'),
      p('[[plim β̂_{IV} = β_1 + (Corr(z, u) ÷ Corr(z, x)) × (σ_u ÷ σ_x)]]', 'fx'),
      tbl(['', 'OLS with an endogenous x', 'IV with a valid but weak z'], [
        ['Centre', 'The wrong value, at every n', 'β_1 as n grows'],
        ['Spread', 'Small', 'Very wide in small samples'],
        ['Useful when', 'n is small: IV can have the larger mean squared error', '==n is large=='],
        ['If z is slightly invalid', '', 'Small ÷ small can be large: IV can be worse than OLS']], w=['22%', '36%', '42%']),
      p('==Lecture: do not memorise it, read it.== The top should be near 0 and the bottom large. An imperfect z can still beat OLS.'),
      trap('IV is consistent, not unbiased, and its standard error is larger than that of OLS. Judge the first stage: F above 10.'))

    g = Fig(700, 250)
    g.box(0, 20, 200, 70, 'z_1, z_2', 'all exogenous').box(250, 20, 200, 70, 'Stage 1', 'regress y_2 on them').box(500, 20, 200, 70, 'ŷ_2', 'the clean part of y_2')
    g.box(0, 160, 200, 70, 'y_1').box(250, 160, 200, 70, 'Stage 2', 'y_1 on ŷ_2 and z_1').box(500, 160, 200, 70, 'β̂_1', '2SLS estimate')
    g.arrow([(200, 55), (250, 55)]).arrow([(450, 55), (500, 55)]).arrow([(200, 195), (250, 195)]).arrow([(450, 195), (500, 195)], 'la').arrow([(600, 90), (600, 125), (350, 125), (350, 160)], 'la')
    d.add('2SLS', 'Two-stage least squares', '2SLS의 두 단계',
      cols(str(g), defs([
        ('Stage 1', '[[ŷ_2 = π̂_0 + π̂_1z_1 + π̂_2z_2]]. Keep only the part of y_2 that exogenous variables explain.'),
        ('Stage 2', '[[y_1 = β_0 + β_1ŷ_2 + β_2z_1 + error]]. Use that clean part.'),
        ('Rule', 'Every exogenous variable goes into stage 1, the controls included.')], 100), c='1fr 1fr', mid=True),
      tbl(['In the lecture: both ways, same data', 'Estimates', 'Standard errors', 'Why'], [
        ['Second stage run by hand', 'Correct', '==Wrong==', 'Its residuals use ŷ_2 in place of y_2'],
        ['IV function, ivreg in R', 'Correct', 'Correct', 'Use this one for t and p']], w=['30%', '16%', '18%', '36%']),
      trap('Use the IV function. Two stages by hand give the right estimates but the wrong standard errors.'))

    d.add('Tests', 'Testing endogeneity and the instruments', 'Hausman과 Sargan 검정',
      tbl(['', 'Durbin–Wu–Hausman', 'Sargan'], [
        ['Question', 'Is the regressor endogenous?', 'Are the instruments exogenous?'],
        ['Null hypothesis', 'x is exogenous: OLS is fine', 'All instruments are exogenous'],
        ['How', 'Add the first-stage residual v̂_2 to the equation and test its coefficient', '[[n × R^{2}]] from regressing the 2SLS residuals on all exogenous variables'],
        ['Degrees of freedom', '1 for one endogenous regressor', 'Instruments – endogenous regressors'],
        ['Needs', 'A valid instrument', '==More instruments than endogenous regressors==']], w=['20%', '40%', '40%']),
      tbl(['Reading the result', 'Means', 'Does not mean'], [
        ['Hausman rejects', 'OLS and IV differ: use 2SLS', ''],
        ['Sargan rejects', 'At least one instrument is invalid', 'It does not say which one'],
        ['Sargan does not reject, p = 0.48 in the lecture', 'The instruments agree', '==Not proof==: two instruments invalid in the same way look fine']], w=['30%', '32%', '38%']),
      trap('Both nulls say “exogenous”. A large p-value never proves exogeneity: it only fails to find a problem.'))
