from econ_kit import *

A = [[3, 1], [4, 2]]; b = [5, 8]
DET = A[0][0] * A[1][1] - A[0][1] * A[1][0]
SOL = [(A[1][1] * b[0] - A[0][1] * b[1]) / DET, (-A[1][0] * b[0] + A[0][0] * b[1]) / DET]


def mat(f, x, y, w, h, name, size, cls='bx'):
    f.rect(x, y, w, h, cls) if cls != 'bx' else f.o.append(f'<rect class="bx" x="{x}" y="{y}" width="{w}" height="{h}"/>')
    f.text(x + w / 2, y + h / 2 + 8, name, 't3', 'middle').text(x + w / 2, y + h + 26, size, 'ts', 'middle')
    return f


def add(d):
    d.ch('cD', 'App D', 'Matrix Algebra')
    d.add('Map', 'Summary of matrix algebra', '행렬대수',
      tree(('Matrices', '회귀식 n개를 한 줄로 쓴다'), [
        ('Operations', '연산: D.1–D.2', [
            ('Multiplication', '(m × n)(n × p) = m × p. Rows times columns'),
            ('Transpose', '[[(AB)′ = B′A′]]'),
            ('Inverse', 'Division for matrices. Square matrices only')]),
        ('Rank', '계수: D.3', [
            ('Full column rank', '[[(X′X)^{–1}]] exists exactly when rank(X) = k + 1'),
            ('Fails with', 'An exact linear relation: ==the dummy trap==')]),
        ('Special matrices', '특수한 행렬: D.4–D.5', [
            ('Symmetric, idempotent', '[[A′ = A]], [[AA = A]]'),
            ('Positive semi-definite', 'X′X and every variance matrix')]),
        ('Calculus', '미분: D.6', [
            ('Derivatives of a′x and x′Ax', 'a, and 2Ax for a symmetric A: the textbook’s route to OLS', 1)], dict(dim=1)),
        ('Random vectors', '확률벡터: D.7', [
            ('Variance matrix', '[[Var(Ay + b) = AΣA′]]'),
            ('Multivariate normal', 'Linear combinations stay normal. Uncorrelated parts are independent', 1)]),
      ], w0=150, w1=280, w2=280, lp=4))

    f = Fig(700, 230)
    mat(f, 0, 40, 110, 150, 'A', 'm × n'); f.text(135, 124, '×', 't3', 'middle')
    mat(f, 160, 70, 200, 90, 'B', 'n × p'); f.text(392, 124, '=', 't3', 'middle')
    mat(f, 424, 40, 200, 150, 'AB', 'm × p', 'b0')
    f.text(0, 22, 'Inner sizes must match: n and n', 'ta')
    d.add('Operations', 'Multiplying, transposing, inverting', '곱, 전치, 역행렬',
      cols(str(f), defs([
        ('Product', '[[[AB]_{ij} = Σ a_{il}b_{lj}]]: row i of A times column j of B. In general AB ≠ BA.'),
        ('Write sizes first', 'Whether a product exists, and its size, can be read before computing anything.'),
        ('X', 'n × (k + 1): one row per observation, one column per coefficient, including a column of ones.')], 170), c='1fr 1.1fr', mid=True),
      tbl(['Concept', 'Rule', 'In regression'], [
        ['Transpose', '[[(AB)′ = B′A′]]', 'X′X: how a tall matrix can be multiplied by itself'],
        ['Symmetric', '[[A′ = A]]', 'X′X, variance matrices'],
        ['Idempotent', '[[AA = A]]', 'The residual maker M. For such a matrix rank = trace'],
        ['Inverse, 2 × 2', '[[(1 ÷ (ad – bc)) × [d, –b; –c, a]]], if ad – bc ≠ 0', 'Solving the normal equations by hand']], w=['18%', '40%', '42%']),
      trap('Only square matrices can have an inverse. X is tall, so [[(X′X)^{–1}]] cannot be split into [[X^{–1}(X′)^{–1}]].'))

    d.add('Inverse, rank', 'The inverse, rank and variance matrices', '역행렬, 계수, 분산행렬',
      tbl(['Solve 3x_1 + x_2 = 5 and 4x_1 + 2x_2 = 8', 'Working'], [
        ['Determinant', f'3 × 2 – 1 × 4 = {DET}'],
        ['Inverse', f'(1 ÷ {DET}) × [2, –1; –4, 3]'],
        ['Solution', f'x_1 = (2 × 5 – 1 × 8) ÷ {DET} = =={SOL[0]:.0f}==, x_2 = (–4 × 5 + 3 × 8) ÷ {DET} = =={SOL[1]:.0f}=='],
        ['Check', '3 + 2 = 5 and 4 + 4 = 8']], w=['36%', '64%']),
      tbl(['Columns of X', 'Rank', 'OLS'], [
        ['Intercept, x_1, x_2 with x_2 = 2x_1', 'Not full: the third column is twice the second', '==Cannot be computed==: X′X has no inverse'],
        ['Intercept and a dummy for every group', 'Not full: the dummies add up to the ones', 'R prints NA for one of them'],
        ['x and x^{2}, or x and log(x)', 'Full', 'Fine: not an exact linear relation'],
        ['Two highly correlated regressors', 'Full', 'Computed, with large standard errors']], w=['36%', '34%', '30%']),
      cols(h3('Variance of a random vector', '분산행렬') + p('[[Var(Ay + b) = AΣA′]] and [[Var(a′y) = a′Σa]]. Variances on the diagonal, covariances off it.'),
           h3('Why it matters', '쓰임') + p('It gives the variance of β̂, and of a difference such as β̂_2 – β̂_3. Σ is symmetric, because [[σ_{12} = σ_{21}]].')),
      trap('Rank fails only with an exact linear relation. High correlation is multicollinearity: imprecise, but computable.'))
