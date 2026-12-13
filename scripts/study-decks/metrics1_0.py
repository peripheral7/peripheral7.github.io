from econ_kit import *


def add(d):
    d.ch('front', '', 'Econometrics')
    d.add('Course map', 'Econometrics on one page', '전체 구조. 흐린 부분은 기말 범위',
      metrics_map(1))

    d.add('How it connects', 'Each chapter repairs what the last one left open', '다섯 장이 이어지는 방식',
      flow([('2 One x', 'A slope, and when it is causal'), ('3 Many x', 'Take the confounders out of u'), ('4 One sample', 'Could this be chance?'),
            ('5 Many observations', 'What a large n fixes'), ('6 The right form', 'Let the effect bend')]),
      tbl(['The same idea appears again', 'First', 'Again'], [
        ['[[E(u|x) = 0]]', 'Ch 2: the slope is causal only then', 'Ch 3: MLR.4. Ch 5: more data does not help. Ch 6: nor does a better form'],
        ['Omitted variable', 'Ch 3: bias = β_2 × δ_1', 'Ch 5: the estimate converges to β_1 + β_2δ_1'],
        ['Standard error', 'Ch 2: σ̂ ÷ √SST_x', 'Ch 3: also 1 – R_j^{2}. Ch 4: the unit of t. Ch 5: shrinks with √n'],
        ['Normal errors', 'Ch 4: make t and F exact', 'Ch 5: not needed when n is large'],
        ['R^{2}', 'Ch 2: explained share. Ch 3: never falls', 'Ch 6: adjusted R^{2} charges for each regressor'],
        ['Logs', 'Ch 2: slopes become percentages', 'Ch 6: exact change is 100[exp(β̂Δx) – 1]'],
        ['Joint test', 'Ch 4: F for several restrictions', 'Ch 5: LM. Ch 6: both terms of a quadratic']], w=['22%', '32%', '46%']))

    d.add('Easily confused', 'Pairs that are easy to confuse', '헷갈리기 쉬운 짝',
      tbl(['Ch', 'This', 'Not this', 'Tell them apart by'], [
        ['2', '**Error u**: in the population, unobserved', '**Residual û**: y – ŷ, computed', 'Only residuals sum to zero by construction'],
        ['2', '**Population model**: β and u', '**Prediction**: β̂, no error term', 'Hats, and whether u appears'],
        ['2', '**SSE**: explained variation', '**SSR**: residual variation', 'R^{2} = SSE ÷ SST = 1 – SSR ÷ SST'],
        ['3', '**Omitted variable**: biased', '**Multicollinearity**: imprecise', 'Did the coefficient move, or only its SE?'],
        ['3', '**MLR.4**: zero conditional mean', '**MLR.5**: constant variance', 'Unbiasedness, or the variance formula'],
        ['4', '**Fail to reject**', '**Accept**', 'No evidence of an effect is not evidence of none'],
        ['4', '**Statistical significance**: t', '**Economic significance**: size in units', 'Stars say nothing about how big'],
        ['4', '**t test**: one restriction', '**F test**: several at once', 'Count the equals signs in H_0'],
        ['5', '**Unbiased**: right on average at any n', '**Consistent**: closes in as n grows', 'Neither implies the other'],
        ['6', '**β_1 in a quadratic**: slope at x = 0', '**The effect of x**: β_1 + 2β_2x', 'Where it is evaluated'],
        ['6', '**Confidence interval**: the average y', '**Prediction interval**: one person', 'The second adds σ̂^{2}'],
        ['6', '**R^{2}**: never falls', '**Adjusted R^{2}**: can fall', 'Rises only if the added |t| > 1']], w=['5%', '31%', '31%', '33%']))
