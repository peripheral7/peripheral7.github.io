from econ_kit import *


def add(d):
    d.ch('front', '', 'Econometrics')
    d.add('Course map', 'Econometrics on one page', '전체 구조. 흐린 부분은 중간 범위',
      metrics_map(2))

    d.add('How it connects', 'Each chapter drops one assumption of OLS', '가정을 하나씩 내려놓는다',
      flow([('7 A regressor is a category', 'Dummies. And when y itself is a dummy'), ('8 MLR.5 fails', 'Uneven variance: fix the SE, or reweight'), ('15 MLR.4 fails', 'x moves with u: find an instrument'),
            ('17 y is 0 or 1', 'Model the probability with a curve')]),
      flow([('B Probability', 'E, Var, Cov, conditional mean'), ('C Statistics', 'Estimators, CLT, intervals, tests'), ('D Matrices', 'Products, inverse, rank'), ('E OLS in matrices', 'The same OLS, written once for any k')]),
      tbl(['The same idea appears again', 'Where', 'And again'], [
        ['Linear probability model', 'Ch 7: OLS on a 0–1 y', 'Ch 8: heteroskedastic by construction. Ch 17: replaced by G(xβ). B: Var = p(1 – p)'],
        ['LM = n × R^{2}', 'Ch 5: joint test', 'Ch 8: Breusch–Pagan. Ch 15: Sargan'],
        ['Consistent, not unbiased', 'Ch 15: IV and 2SLS', 'Ch 17: maximum likelihood. C: the definitions'],
        ['Perfect collinearity', 'Ch 7: the dummy trap', 'D: rank. E: (X′X)^{–1} does not exist'],
        ['Holding fixed', 'Ch 3: partialling out', 'E: Frisch–Waugh, M_1'],
        ['BLUE', 'Ch 3: Gauss–Markov', 'Ch 8: lost under heteroskedasticity. E: the matrix statement']], w=['24%', '26%', '50%']))

    d.add('Easily confused', 'Pairs that are easy to confuse', '헷갈리기 쉬운 짝',
      tbl(['Ch', 'This', 'Not this', 'Tell them apart by'], [
        ['7', '**H_0: δ_1 = 0**: does the effect differ?', '**H_0: β_1 + δ_1 = 0**: is there an effect in this group?', 'The interaction alone, or the sum'],
        ['7', '**Random sampling**: who enters the sample', '**Random assignment**: who enters each group', 'A causal reading may need both'],
        ['8', '**Robust SE**: same estimates, new SE', '**WLS**: estimates change too', 'Is the estimator still OLS?'],
        ['8', '**Unbiased**: survives heteroskedasticity', '**BLUE**: does not', 'The mean of u, or its variance'],
        ['15', '**Relevance**: Cov(z, x) ≠ 0, testable', '**Exogeneity**: Cov(z, u) = 0, argued', 'The first stage can check only one'],
        ['15', '**Hausman**: is x exogenous?', '**Sargan**: are the instruments exogenous?', 'Both nulls say “exogenous”'],
        ['17', '**Coefficient**: sign only', '**Partial effect**: g(xβ) × β_j', 'The effect depends on where you stand'],
        ['17', '**PEA**: average person, then effect', '**APE**: each effect, then average', 'The order of averaging'],
        ['17', '**type = "link"**: the index xβ̂', '**type = "response"**: the probability G', 'dnorm needs the index'],
        ['C', '**Estimator**: a rule, random', '**Estimate**: one number', 'Only the rule has a distribution'],
        ['C', '**Type I**: reject a true H_0', '**Type II**: keep a false H_0', 'α is conditional on H_0 being true'],
        ['D', '**X′X**: square, may be inverted', '**X**: tall, has no inverse', '(X′X)^{–1} cannot be split']], w=['5%', '31%', '32%', '32%']))
