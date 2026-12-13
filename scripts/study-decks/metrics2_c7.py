from econ_kit import *

B1, D1 = 0.60, -0.25                                       # 지어낸 숫자: D=0 기울기, 교호항
P0, P1 = 0.15, 0.08                                        # 지어낸 LPM: 절편, 기울기
exact = lambda b: 100 * (math.exp(b) - 1)


def lines(shift_slope, w=640, h=330):
    c = Chart(w, h, (0, 10), (0, 10), l=20, r=120, top=24, b=44); c.axes()
    c.raw(f'<text class="ts" x="{w - 124}" y="{h - 6}" text-anchor="end">x</text><text class="ts" x="4" y="14">y</text>')
    return c


def add(d):
    d.ch('c7', 'Ch 7', 'Dummy Variables')
    d.add('Map', 'Qualitative information in a regression', '더미변수',
      tree(('Dummies', '0과 1로 집단을 넣는다'), [
        ('Dummy on the right', '설명변수가 더미', [
            ('Intercept shift', '[[y = β_0 + δ_0D + β_1x + u]]: a gap at the same x'),
            ('With log(y)', 'Exact gap [[100[exp(δ̂) – 1]]]%'),
            ('Several groups', 'g groups need g – 1 dummies: one is the base')]),
        ('Interactions', '교호항', [
            ('Slope shift', '[[δ_1D × x]]: the effect of x differs by group'),
            ('Two questions', 'Does it differ? Is there an effect in this group?'),
            ('Chow test', 'Do two groups share the whole equation?')]),
        ('Dummy on the left', '종속변수가 더미', [
            ('Linear probability model', 'Coefficients are changes in probability'),
            ('Weak points', 'Fitted values outside 0–1, ==heteroskedastic==')]),
        ('Policy and programs', '정책 평가', [
            ('Causal when', 'Assignment is random, or as good as random given the x'),
            ('Threat', 'Self-selection into the program')]),
      ], w0=150, w1=270, w2=290, lp=6))

    c = lines(0)
    c.line([(.5, 1.5), (9, 5.75)], 'ln').line([(.5, 3.5), (9, 7.75)], 'la').line([(6, 4.25), (6, 6.25)], 'lh')
    arrow(c, 6, 4.4, 6, 6.1); c.text(6, 5.25, 'δ_0', 12, 0, 'ta').text(9, 5.75, 'D = 0', 8, 0, 't3').text(9, 7.75, 'D = 1', 8, 0, 'ta')
    c.text(2.2, 6.6, 'Same slope β_1', 0, 0, 'ts')
    d.add('Intercept shift', 'One dummy moves the intercept', '절편 이동',
      cols(str(c), defs([
        ('Model', '[[y = β_0 + δ_0D + β_1x + u]]'),
        ('δ_0', '[[E(y|D = 1, x) – E(y|D = 0, x)]]: the gap from the base group at the same x, in units of y.'),
        ('Controls matter', 'Leave out a control that is correlated with D and δ_0 picks up part of its effect.'),
        ('With log(y)', f'Exact gap: [[100[exp(δ̂) – 1]]]. For δ̂ = 0.3 that is {exact(.3):.1f}%, not 30%.')], 150), c='1fr 1.1fr', mid=True),
      tbl(['Three regions, base North: ŷ = 40 + 5 South – 2 West', 'Read as'], [
        ['40', 'The mean of the base group, North'],
        ['5', 'South mean minus North mean, so the South mean is 45'],
        ['South against West', '5 – (–2) = ==7==. For its standard error, make West the base and run it again'],
        ['Why not three dummies?', 'With the intercept they would be perfectly collinear: the ==dummy trap==']], w=['38%', '62%']),
      trap('Changing the base group changes every dummy coefficient but not the fit or R^{2}.'))

    s = lines(1)
    s.line([(.5, 2.2), (9, 4.75)], 'ln').line([(.5, 2.9), (9, 8.85)], 'la')
    s.text(9, 4.75, 'D = 0', 8, 0, 't3').text(9, 8.85, 'D = 1', 8, 0, 'ta').text(5.2, 2.6, 'slope β_1', 0, 0, 'ts').text(3.4, 6.5, 'slope β_1 + δ_1', 0, 0, 'ta', 'end')
    d.add('Slope shift', 'Interactions: the effect differs by group', '기울기 이동',
      cols(str(s), defs([
        ('Model', '[[y = β_0 + δ_0D + β_1x + δ_1D × x + u]]'),
        ('δ_1', 'The difference in slopes between the groups.'),
        ('δ_0', 'The gap at x = 0. Recenter x to read the gap at a realistic value.'),
        ('In words', 'The partial slope of one variable depends on the value of the other.')], 110), c='1fr 1.1fr', mid=True),
      tbl(['Question', 'Null hypothesis', f'Example: slope {B1:.2f} in the base group, interaction –{-D1:.2f}'], [
        ['Does the effect differ by group?', '[[H_0: δ_1 = 0]]', f'Test –{-D1:.2f} alone: the slopes differ if it is significant'],
        ['Is there an effect in this group?', '[[H_0: β_1 + δ_1 = 0]]', f'{B1:.2f} – {-D1:.2f} = =={B1 + D1:.2f}==: the sum needs its own standard error']], w=['30%', '22%', '48%']),
      trap('A group’s effect is main effect + interaction. An insignificant interaction says the effects do not differ, not that the group has no effect.'))

    d.add('Groups, Chow', 'Several groups and the Chow test', '여러 집단과 Chow 검정',
      tbl(['Model', 'Problem', 'Fix'], [
        ['Intercept + a dummy for every group', 'The dummies add up to the intercept column: ==perfect collinearity==', 'Drop one group as the base, or drop the intercept'],
        ['A rating 1–5 entered as one number', 'Forces every step up the scale to have the same effect', 'One dummy per rating, less the base']], w=['40%', '38%', '22%']),
      p('[[F = ([SSR_P – (SSR_1 + SSR_2)] ÷ (k + 1)) ÷ ((SSR_1 + SSR_2) ÷ [n – 2(k + 1)])]]', 'fx'),
      flow([('Pooled regression', 'One equation for everyone: SSR_P'), ('Two regressions', 'One per group: SSR_1 + SSR_2'), ('k + 1 restrictions', 'The intercept and every slope'), ('Large F', 'The groups do not share the equation')]),
      cols(h3('What it assumes', '가정') + p('Equal error variances in the two groups.'),
           h3('Reading a rejection', '해석') + p('A large F may come from the intercept alone. To test only the slopes, test the k interactions.')),
      trap('The Chow test is an F test: restricted = pooled, unrestricted = a separate equation for each group.'))

    l = Chart(640, 296, (0, 10), (-.25, 1.35), l=58, r=40, top=20, b=44)
    l.axes(yt=[(0, '0'), (1, '1')], zero=True)
    l.rect(0, 10, 1, 1.35, 'b0').line([(0, 1), (10, 1)], 'lh').line([(.5, .08), (9.5, 1.25)], 'la')
    l.text(9.5, 1.25, 'LPM', 8, 0, 'ta').text(.4, 1.2, 'Fitted probability above 1', 0, 0, 'ts')
    d.add('LPM', 'The linear probability model', '선형확률모형',
      cols(str(l), defs([
        ('Model', '[[P(y = 1|x) = β_0 + β_1x_1 + … + β_kx_k]]. If y is 0 or 1, its mean is a probability, so OLS models that probability.'),
        ('β_j', 'The change in probability per unit of x_j. Times 100: percentage points.'),
        ('Variance', '[[Var(y|x) = p(x)[1 – p(x)]]]: it changes with x, so use robust standard errors.'),
        ('Range', 'A straight line does not stop at 0 or 1.')], 120), c='1fr 1.15fr', mid=True),
      tbl(['Example: P(job offer) = 0.15 + 0.08 × years of experience', 'Fitted value', 'Reading'], [
        ['5 years', f'0.15 + 0.08 × 5 = {P0 + P1 * 5:.2f}', '55%. One more year adds 8 points'],
        ['12 years', f'0.15 + 0.08 × 12 = =={P0 + P1 * 12:.2f}==', 'Above 1: not a probability']], w=['40%', '28%', '32%']),
      cols(h3('Why use it', '장점') + p('Easy to estimate and to read. Near the average x it is often close to logit and probit.'),
           h3('Why not', '단점') + p('Impossible probabilities, a constant effect, and errors that are heteroskedastic by construction.')),
      trap('An LPM predicting exactly 1 for a group claims that nobody in it could choose otherwise.'))

    d.add('Programs', 'Dummies for policies and programs', '정책 효과와 무작위 배정',
      tbl(['', 'Random sampling', 'Random assignment'], [
        ['Meaning', 'Everyone has the same chance to enter the sample', 'Everyone has the same chance to enter each group'],
        ['Gives', 'A sample that represents the population', 'Groups that differ only in the treatment'],
        ['Needed for', 'OLS to describe the population', 'A causal reading of the dummy']], w=['16%', '42%', '42%']),
      flow([('Program dummy', 'δ_0 = treated – control, at the same x'), ('Causal if', 'Assignment is random'), ('Or', 'As good as random once the x are held fixed'), ('Watch for', '==Self-selection==: who chooses to join')]),
      cols(h3('In the lecture', '강의 강조') + p('OLS needs random sampling, and may also need random assignment. If able people take more education, ability sits in u and the estimate is biased even in a random sample. Adding ability as a control is the repair.'),
           h3('The effect may vary', '효과가 사람마다 다를 때') + p('Interact the program dummy with the demeaned x. The coefficient on the dummy is then the average effect of the program.')),
      trap('A causal reading may need both: random sampling to speak about the population, random assignment to call the gap an effect.'))
