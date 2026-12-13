from econ_kit import *

US = (151.1, 7.8, 94.5); KR = (28.3, 1.5, 17.8)          # 취업자, 실업자, 비경제활동인구(백만 명)
YOUTH = (3.710, 0.199, 4.183)                             # 한국 청년(15–29세), 2024년 9월
lf = lambda e, u, n: e + u
ur = lambda e, u, n: 100 * u / (e + u)
pop = lambda e, u, n: e + u + n
part = lambda e, u, n: 100 * (e + u) / (e + u + n)
emp = lambda e, u, n: 100 * e / (e + u + n)


def add(d):
    d.ch('c28', 'Ch 28', 'Unemployment')
    d.add('Map', 'Why there is always some unemployment', '실업',
      tree(('Unemployment', '자연실업률 + 경기적 실업'), [
        ('Measuring it', '측정', [
            ('Three groups', 'Employed, unemployed, not in the labor force'),
            ('Two rates', 'Unemployment rate, labor-force participation rate'),
            ('Limits', 'Discouraged and part-time workers are missed')]),
        ('Natural and cyclical', '자연실업률과 경기적 실업', [
            ('Natural rate', 'The normal rate the actual rate fluctuates around'),
            ('Cyclical', 'The deviation from it over the business cycle')]),
        ('Frictional', '마찰적 실업: 탐색에 시간이 든다', [
            ('Job search', 'Matching workers and jobs. Sectoral shifts add to it'),
            ('Unemployment insurance', 'Less pressure to take the first job: ==raises it==')]),
        ('Structural', '구조적 실업: 임금이 균형보다 높다', [
            ('Minimum-wage laws', 'Bind for the least skilled'),
            ('Unions', 'Bargain wages above equilibrium'),
            ('Efficiency wages', 'Firms choose to pay more: health, turnover, quality, effort')]),
      ], w0=200, w1=320, w2=280, lp=8))

    f = Fig(700, 240)
    for y, n, v in ((40, 'U.S., June 2016', US), (136, 'Korea, 2024', KR)):
        tot = sum(v)
        hbar(f, 0, y, 700, 50, [(v[0], 'b1', f'Employed {v[0]}'), (v[1], 'fa', ''), (v[2], 'b0', f'Not in labor force {v[2]}')], tot)
        f.text(0, y - 12, n, 'ts').text(700 * (v[0] + v[1] / 2) / tot, y - 12, f'Unemployed {v[1]}', 'ta', 'middle')
        f.line([(0, y + 62), (700 * (v[0] + v[1]) / tot, y + 62)], 'ax')
    f.text(0, 232, 'Labor force = employed + unemployed, millions', 'ts')
    row = lambda n, v: [n, f'{lf(*v):.1f}', f'=={ur(*v):.1f}%==', f'{pop(*v):.1f}', f'{part(*v):.1f}%', f'{emp(*v):.1f}%']
    d.add('Numbers', 'Labor-force statistics', '경제활동인구 통계',
      cols(str(f), defs([
        ('Employed', 'Paid employees, the self-employed, unpaid workers in a family business. Part-time counts.'),
        ('Unemployed', 'Not working and looked for work in the previous four weeks.'),
        ('Not in labor force', 'Everyone else in the adult population: students, retirees, homemakers, discouraged workers.')], 180), c='1fr 1fr', mid=True),
      tbl(['Millions', 'Labor force', 'Unemployment rate', 'Adult population', 'Participation rate', 'Employment rate'], [
        ['Formula', 'E + U', '100 × U ÷ LF', 'LF + not in LF', '100 × LF ÷ adults', '100 × E ÷ adults'], row('U.S., June 2016', US), row('Korea, 2024', KR), row('Korea, ages 15–29', YOUTH)], num=True),
      trap('The unemployment rate divides by the **labor force**, the participation rate by the **adult population**.'))

    d.add('Limits', 'What the unemployment rate misses', '실업률의 한계와 실업 기간',
      tbl(['Case', 'Counted as', 'Unemployment rate', 'Does the rate tell the truth?'], [
        ['Sue loses her job and starts looking', 'Unemployed', 'Rises', 'Yes: the market is worse'],
        ['Jon, long out of work, gives up looking', 'Not in the labor force', '==Falls==', 'No: he is a discouraged worker'],
        ['Sam loses an $80,000 job, takes part-time work', 'Employed', 'Unchanged', 'No: things are worse']], w=['36%', '20%', '18%', '26%']),
      cols(h3('Duration', '실업 기간의 두 사실') + defs([
            ('Most spells are short', 'A third of the unemployed have been out under 5 weeks, two thirds under 14 weeks.'),
            ('Most unemployment is long-term', 'The few long-term unemployed turn over slowly, so they make up most of what is observed at any time.'),
            ('A year or more, 2023', 'Korea 1%, U.S. 12%, Japan 34%, EU 35% of the unemployed.')], 230),
           h3('Across groups', '집단별 차이, 미국 2016년 6월') + tbl(['Adults 25 and over', 'Rate', 'Participation'], [
            ['Less than high school', '7.5%', '45.2%'], ['High school diploma', '5.0%', '57.2%'], ['Bachelor’s degree or more', '2.5%', '74.4%']], num=True)),
      trap('A falling rate can mean people found jobs or stopped looking. Check the participation rate before calling it good news.'))

    d.add('Natural rate', 'Frictional, structural and cyclical unemployment', '실업의 세 종류',
      tbl(['', 'Frictional', 'Structural', 'Cyclical'], [
        ['Why', 'It takes time to find the job that fits', 'Fewer jobs than workers: the wage is above equilibrium', 'Output is below its natural rate'],
        ['Lasts', 'Short for most workers', 'Usually longer', 'Over the business cycle'],
        ['Part of the natural rate', 'Yes', 'Yes', '==No==: it is the deviation'],
        ['Chapter', '28', '28', '33, 35']], w=['19%', '25%', '31%', '25%']),
      cols(h3('Job search', '직업 탐색') + defs([
            ('Sectoral shifts', 'Demand moves across industries or regions. Displaced workers must search.'),
            ('Public policy', 'Employment agencies spread information on vacancies. Training programs move workers to growing industries.')], 160),
           h3('Unemployment insurance', '실업보험') + defs([
            ('Cost', 'Benefits stop when a job is taken, so search is less intense: more frictional unemployment.'),
            ('Benefit', 'Less income uncertainty, and time to find a better match: higher productivity.')], 110)),
      tbl(['Change', 'Affects', 'Direction'], [
        ['More workers and employers use an online job site', 'Frictional', 'Falls'],
        ['Unemployment benefits rise. Sectoral shifts become more frequent', 'Frictional', 'Rises'],
        ['The minimum wage is abolished. Unions are banned', 'Structural', 'Falls']], w=['58%', '22%', '20%']))

    m = Mkt(600, 320, 'Quantity of labor', 'Wage', l=58, r=90, top=36, b=58)
    m.S(0, 'ln', 'Supply').D(0, 'ln', 'Demand').mark(5, 5, None, 'W_E', 'fm')
    m.c.line([(0, 7), (8.9, 7)], 'la').dot(3, 7, 'fa').dot(7, 7, 'fa'); ytick(m.c, 7, 'W_1', 'ta')
    m.c.line([(3, 7), (3, 0)], 'lh').line([(7, 7), (7, 0)], 'lh'); xtick(m.c, 3, 'L_D'); xtick(m.c, 7, 'L_S')
    m.text(5, 7, 'Unemployment', 0, -22, 'ta', 'middle')
    d.add('Structural', 'A wage held above equilibrium', '구조적 실업의 노동시장',
      cols(str(m), defs([
        ('At W_E', 'Quantity of labor supplied equals quantity demanded. Anyone willing to work at that wage has a job.'),
        ('At W_1', 'Firms want only L_D workers, while L_S want to work. The gap is a ==surplus of labor==: structural unemployment.'),
        ('Who gains', 'Workers who keep their jobs earn more.'),
        ('Who loses', 'Workers who would work at W_E but cannot find a job.')], 130), c='1fr 1fr', mid=True),
      tbl(['Reason the wage stays high', 'Who sets it', 'Reach'], [
        ['Minimum-wage laws', 'The government', 'Binds only for the least skilled and experienced: a small part of the labor force'],
        ['Unions', 'Collective bargaining', 'Union workers earn about 20% more than similar non-union workers'],
        ['Efficiency wages', 'The firm itself, voluntarily', 'Any firm that gains productivity by paying more']], w=['28%', '24%', '48%']),
      trap('A minimum wage **below** the equilibrium wage changes nothing. It creates unemployment only where it binds.'))

    d.add('Unions, efficiency', 'Unions and efficiency wages', '노동조합과 효율임금',
      cols(h3('Unions', '노동조합: 내부자와 외부자') + defs([
            ('Insiders', 'Keep their jobs at the higher wage: better off.'),
            ('Outsiders', 'Lose jobs. Some move to non-union markets, where labor supply rises and wages fall.'),
            ('Critics', 'A cartel that causes unemployment and lowers non-union wages.'),
            ('Advocates', 'A counterweight to the market power of large firms.')], 130),
           h3('Efficiency wages', '효율임금: 기업이 스스로 더 준다') + defs([
            ('Health', 'Better-paid workers eat better and produce more. Matters in poor countries.'),
            ('Turnover', 'Hiring and training are costly. High pay makes workers stay.'),
            ('Quality', 'A higher wage attracts better applicants.'),
            ('Effort', 'Losing a well-paid job is costly, so workers shirk less.')], 120)),
      flow([('Why no job?', 'Start here'), ('Still searching', 'Frictional'), ('Wage above equilibrium', 'Structural'), ('Economy below Y_N', 'Cyclical')], par=True),
      trap('With an efficiency wage nobody forces the firm: the above-equilibrium wage is its own profit-maximizing choice.'))
