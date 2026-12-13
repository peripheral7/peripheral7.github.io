from econ_kit import *

LONG, B2, DELTA = .60, .50, .60                            # 지어낸 숫자: 교육 계수(긴 식), 능력 계수, 능력을 교육에 회귀한 기울기
BIAS = B2 * DELTA; SHORT = LONG + BIAS


def add(d):
    d.ch('c3', 'Ch 3', 'Multiple Regression')
    d.add('Map', 'Multiple regression: estimation', '다중회귀: 추정',
      tree(('y on several x', '다른 요인을 고정하고 x_1의 효과를 본다'), [
        ('Partial slope', '부분효과', [
            ('Interpretation', 'Change in y per unit of x_1, ==holding the other x fixed=='),
            ('Partialling out', 'OLS uses only the part of x_1 the other x do not explain')]),
        ('Omitted variable bias', '누락변수 편의', [
            ('Formula', '[[β̃_1 = β̂_1 + β̂_2δ̃_1]]'),
            ('Sign', 'Sign of β_2 × sign of Corr(x_1, x_2)')]),
        ('Assumptions', '가정', [
            ('MLR.1–4', 'Unbiased: [[E(β̂_j) = β_j]]'),
            ('MLR.1–5', 'Variance formula valid, OLS is BLUE')]),
        ('Variance', '분산의 세 요소', [
            ('[[σ^{2}]]', 'Noise left in u'),
            ('[[SST_j]]', 'Variation in x_j'),
            ('[[R_j^{2}]]', 'How well the other x predict x_j: multicollinearity')]),
        ('Reading a table', '표 읽기', [
            ('Add a control', 'Watch the coefficient, then its standard error')]),
      ], w0=160, w1=290, w2=230, lp=5))

    d.add('Partial slope', 'Holding other things fixed', '부분효과와 partialling out',
      p('[[y = β_0 + β_1x_1 + β_2x_2 + u]], and [[β_1 = Δy ÷ Δx_1]] with x_2 and u fixed. In the data x_2 usually moves with x_1. Putting it in the model separates the two.', 'fx'),
      flow([('1 Regress x_1 on the other x', 'Keep the residual r̂_1'), ('2 r̂_1', 'The part of x_1 unrelated to the other x'), ('3 Regress y on r̂_1', '[[β̂_1 = Σr̂_{i1}y_i ÷ Σr̂_{i1}^{2}]]'),
            ('Same number', 'As β̂_1 from the full regression')]),
      cols(h3('What it means', 'Frisch–Waugh') + p('Nobody held x_2 fixed when the data were made. OLS imitates it by using only the variation in x_1 that the other regressors cannot explain.'),
           h3('Say what is linear', '강의 강조') + p('State linear in **what**: log(sunlight) is linear with log(price). Sunlight is not linear with price.')),
      tbl(['Always add', 'Wrong', 'Right'], [
        ['“holding … fixed”', 'One more year of education raises the wage by β̂_1', '…by β̂_1, holding experience fixed'],
        ['With x^{2} or x_1x_2 in the model', 'β_1 is the effect of x_1', 'β_1 alone is not the effect: see Ch 6']], w=['30%', '34%', '36%']),
      trap('R^{2} never falls when a regressor is added, so a higher R^{2} is no reason to keep a variable.'))

    f = Fig(640, 300)
    f.box(0, 200, 170, 70, 'x_1', 'included').box(470, 200, 170, 70, 'y').box(235, 20, 170, 70, 'x_2', 'omitted', cls='b0')
    f.arrow([(170, 235), (470, 235)], 'la').arrow([(405, 72), (500, 200)], 'ln').line([(235, 72), (140, 200)], 'ld')
    f.text(320, 262, 'β_1', 'ta', 'middle').text(474, 120, 'β_2', 't3').text(166, 120, 'δ_1', 't3', 'end')
    f.text(320, 180, 'bias = β_2 × δ_1', 'ta', 'middle')
    d.add('Omitted variable', 'Omitted variable bias and its sign', '누락변수 편의의 부호표',
      cols(str(f), tbl(['Bias in β̃_1', 'x_1 and x_2 move together', 'x_1 and x_2 move opposite'], [
        ['x_2 raises y: β_2 > 0', '==Upward==', 'Downward'],
        ['x_2 lowers y: β_2 < 0', 'Downward', '==Upward=='],
        ['β_2 = 0, or no correlation', 'None', 'None']], w=['38%', '31%', '31%'])
        + gap() + defs([
            ('Short regression', '[[β̃_1 = β̂_1 + β̂_2δ̃_1]]: the short slope takes credit for part of the work of x_2.'),
            ('δ̃_1', 'The slope from regressing x_2 on x_1.')], 170), c='1fr 1.3fr', mid=True),
      tbl(['Made-up numbers: wage on education', 'Without ability', 'With ability', 'Working'], [
        ['Education', f'{SHORT:.2f}', f'{LONG:.2f}', f'{LONG:.2f} + {B2:.2f} × {DELTA:.2f} = =={SHORT:.2f}=='],
        ['Ability', 'Omitted', f'{B2:.2f}', f'Bias = {B2:.2f} × {DELTA:.2f} = ==+{BIAS:.2f}==: biased upward']], w=['32%', '16%', '14%', '38%']),
      trap('The sign needs two reasons: what x_2 does to y, and how x_2 moves with x_1.'))

    d.add('Assumptions', 'MLR.1 to MLR.6 and how each one fails', '가정과 위반 사례',
      tbl(['Assumption', 'Says', 'A violation: wages on education and experience'], [
        ['MLR.1 Linear in parameters', '[[y = β_0 + β_1x_1 + … + β_kx_k + u]]', 'The true model has education raised to an unknown power'],
        ['MLR.2 Random sampling', 'The sample represents the population', 'Only people with a job are surveyed'],
        ['MLR.3 No perfect collinearity', 'No x is an exact linear function of the others', 'Experience is age – education – 6, and age is also included'],
        ['MLR.4 Zero conditional mean', '[[E(u|x_1, …, x_k) = 0]]', 'Ability is in u and rises with education'],
        ['MLR.5 Homoskedasticity', '[[Var(u|x_1, …, x_k) = σ^{2}]]', 'Wages vary more among the highly educated'],
        ['MLR.6 Normality', 'u is normal, independent of x', 'A few people earn enormous wages: u is skewed']], w=['26%', '32%', '42%']),
      flow([('MLR.1–4', 'Unbiased'), ('MLR.1–5', 'Variance formula valid. OLS is BLUE'), ('MLR.1–6', 'Exact t and F tests, Ch 4')]),
      trap('==Lecture:== OLS needs random sampling. A causal reading may also need random assignment. Controls are the repair when there is none.'))

    d.add('Variance', 'Why a standard error is large or small', '분산의 세 요소',
      p('[[Var(β̂_j) = σ^{2} ÷ (SST_j(1 – R_j^{2}))]], with [[σ̂^{2} = SSR ÷ (n – k – 1)]]', 'fx'),
      tbl(['Component', 'Meaning', 'Smaller variance when', 'What you can do'], [
        ['[[σ^{2}]]', 'Noise left in the error', 'u is small', 'Add controls that explain y'],
        ['[[SST_j]]', 'Total variation in x_j', 'x_j is spread out', 'Collect more data'],
        ['[[R_j^{2}]]', 'R^{2} from regressing x_j on the other x', 'x_j is not predicted by the other x', 'Little, except more data']], w=['13%', '31%', '28%', '28%']),
      tbl(['Problem', 'Bias', 'Variance'], [
        ['A relevant variable is omitted', '==Biased==, unless it is unrelated to the included x', 'Can be smaller'],
        ['An irrelevant variable is included', 'Unbiased', 'Larger, if it is correlated with x_j'],
        ['Multicollinearity', 'Unbiased', 'Larger'],
        ['Heteroskedasticity', 'Unbiased', 'The usual formula is wrong']], w=['34%', '40%', '26%']),
      trap('Multicollinearity makes estimates imprecise, not biased. Dropping a relevant variable to cure it brings back omitted variable bias.'))

    d.add('Reading a table', 'Reading a regression table column by column', '열을 비교해 읽는 법',
      flow([('A control is added', 'Compare the two columns'), ('Did the coefficient move?', 'Omitted variable bias in the short column'), ('Did its SE rise?', 'The new variable is correlated with it'),
            ('Did other SEs fall?', 'The control cut the SSR')]),
      tbl(['Made-up table: wage', '(1)', '(2)', 'Reading'], [
        ['Education', '0.90 (0.10)', '0.60 (0.12)', 'The coefficient moved: column (1) was biased upward'],
        ['Ability', '', '0.50 (0.09)', 'It raises wages and moves with education, so the SE of education rose'],
        ['Adjusted R^{2}', '0.30', '0.42', 'Ability explains wages: less noise is left in u']], w=['22%', '15%', '15%', '48%']),
      cols(h3('Why controls', '통제변수의 역할') + p('Ch 2 left ability inside u. Controls take such factors out of u. What cannot be measured still biases the estimate: Ch 15.'),
           h3('What you cannot see', '표에 없는 것') + p('A table shows only the variables someone measured. Ask what is still in u, and whether it moves with x.')),
      trap('A coefficient that changes when a control is added is the evidence of bias in the short model. A changed SE alone is not.'))
