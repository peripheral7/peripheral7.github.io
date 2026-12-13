from econ_kit import *


def add(d):
    d.ch('c25', 'Ch 25', 'Production and Growth')
    d.add('Map', 'Why living standards differ', '생산과 성장',
      tree(('Living standards', '장기에는 생산성이 결정한다'), [
        ('Facts', '사실', [
            ('Levels', 'Vast differences in income across countries'),
            ('Growth rates', 'They vary too, so rankings change over time')]),
        ('Productivity', '생산성 Y/L과 네 결정요인', [
            ('Physical capital K/L', 'Equipment and structures per worker'),
            ('Human capital H/L', 'Knowledge and skills per worker'),
            ('Natural resources N/L', 'Land, rivers, mineral deposits per worker'),
            ('Technology A', 'Society’s knowledge of the best ways to produce')]),
        ('Production function', '생산함수', [
            ('[[Y = A F(L, K, H, N)]]', 'Constant returns to scale: double every input, double output'),
            ('Diminishing returns', 'More K alone adds less and less: ==the catch-up effect==')]),
        ('Public policy', '성장을 위한 정책', [
            ('Raise K/L', 'Saving and investment, investment from abroad'),
            ('Raise H/L', 'Education, health and nutrition'),
            ('Raise A', 'Research and development, free trade'),
            ('Keep the incentives', 'Property rights and political stability'),
            ('Population', 'Stretches resources, dilutes capital, adds inventors')]),
      ], w0=170, w1=300, w2=290, lp=5))

    d.add('Productivity', 'Productivity and its four determinants', '생산성의 결정요인',
      p('Productivity is output per worker, [[Y/L]]. An economy’s income is its output, so productive workers mean high incomes.', 'fx'),
      tbl(['Determinant', 'What it is', 'Per worker', 'Do not confuse with'], [
        ['Physical capital K', 'The stock of equipment and structures used in production', 'K/L up, Y/L up', 'Financial capital: stocks and bonds'],
        ['Human capital H', 'Knowledge and skills from education, training and experience', 'H/L up, Y/L up', 'Labor L: that is the number of workers'],
        ['Natural resources N', 'Inputs nature provides', 'N/L up, Y/L up', 'A requirement: countries prosper without them'],
        ['Technological knowledge A', 'Society’s understanding of how to produce', 'Multiplies everything', 'Human capital: see below']], w=['24%', '36%', '17%', '23%']),
      cols(h3('Technology or human capital?', '지식 자체와 익힌 사람') + defs([
            ('Technology', 'A better way to produce, once found, can be shared by every producer.'),
            ('Human capital', 'The effort one person spent to learn it. Only that person’s productivity rises.')], 160),
           h3('Three families', '1인당 GDP') + tbl(['', 'GDP per capita', 'Child mortality'], [
            ['U.K.', '$39,040', '0.4%'], ['Mexico', '$16,640', '1.3%'], ['Mali', '$1,510', '11.5%']], num=True)),
      trap('More A does not have to mean more K. Better software raises output from the same machines.'))

    f = Fig(700, 250)
    for i, (a, b) in enumerate((('L', 'Labor'), ('K', 'Physical capital'), ('H', 'Human capital'), ('N', 'Natural resources'))):
        f.box(0, 4 + i * 62, 250, 50, f'{a}: {b}', tc='')
        if i in (0, 3): f.arrow([(250, 29 + i * 62), (300, 29 + i * 62), (300, 122), (360, 122)], 'ld')
        else: f.line([(250, 29 + i * 62), (300, 29 + i * 62)], 'ld')
    f.box(360, 82, 130, 80, 'A × F( )', 'technology').arrow([(490, 122), (570, 122)], 'ln').box(570, 82, 130, 80, 'Y', 'output')
    d.add('Production function', 'Y = A F(L, K, H, N)', '생산함수와 규모에 대한 수익 불변',
      cols(str(f), defs([
        ('F( )', 'How the inputs are combined into output.'),
        ('A', 'The level of technology. It multiplies F, so a higher A gives more output from the same inputs.'),
        ('Constant returns', 'Change all inputs by the same percentage and output changes by that percentage.')], 180), c='1fr 1fr', mid=True),
      tbl(['Multiply every input by', 'Production function', 'Meaning'], [
        ['2', '[[2Y = A F(2L, 2K, 2H, 2N)]]', 'Output doubles'],
        ['1.1', '[[1.1Y = A F(1.1L, 1.1K, 1.1H, 1.1N)]]', 'Output rises 10%'],
        ['1/L', '[[Y/L = A F(1, K/L, H/L, N/L)]]', '==Productivity depends on A and the inputs per worker==']], w=['24%', '40%', '36%']),
      trap('Constant returns to scale: **all** inputs change together. Diminishing returns: **one** input changes, the others stay fixed.'))

    g = lambda k: 3.1 * k ** .5
    c = Chart(700, 380, (0, 10.4), (0, 11), l=40, r=20, top=30, b=66)
    c.axes().raw('<text class="ts" x="680" y="372" text-anchor="end">K/L, capital per worker</text>')
    c.raw('<text class="ts" x="4" y="14">Y/L, output per worker</text>')
    c.fn(g, 0, 10, 'ln')
    for k, cls in ((1, 'la'), (7, 'ld')):
        c.line([(k, 0), (k, g(k))], 'lh').line([(k + 1.5, 0), (k + 1.5, g(k + 1.5))], 'lh')
        c.line([(k, g(k)), (k + 1.5, g(k))], 'lh'); arrow(c, k + 1.5, g(k), k + 1.5, g(k + 1.5), cls)
        c.dot(k, g(k), 'fa' if cls == 'la' else 'fi')
        c.text(k + .75, 0, 'same +K', 0, 20, 'ts', 'middle')
    c.text(2.5, (g(1) + g(2.5)) / 2, 'Large gain', 14, 0, 'ta').text(8.5, (g(7) + g(8.5)) / 2, 'Small gain', 14, 12, 'ts')
    c.text(1, g(1), 'Poor', -12, -14, 'ta', 'end').text(7, g(7), 'Rich', -10, -18, 't3', 'end')
    d.add('Catch-up', 'Diminishing returns and the catch-up effect', '수확체감과 따라잡기 효과',
      cols(str(c), defs([
        ('Diminishing returns', 'As K rises, the extra output from one more unit of K falls.'),
        ('Catch-up effect', 'A country that starts with little K/L gains more from the same investment, so poor countries tend to grow faster.'),
        ('Korea, 1960–1990', 'A share of GDP invested similar to the U.S., but growth above 6% against 2%.'),
        ('Since', 'Income per capita under $1,200 in 1960, about $33,000 by 2023.')], 205), c='1fr 1fr', mid=True),
      flow([('Saving rate rises', 'More capital goods, fewer consumption goods'), ('K/L rises', 'Productivity and incomes grow faster'),
            ('Returns diminish', 'Each new unit of K adds less'), ('Growth slows again', '==A higher level==, not a permanently higher rate')]),
      trap('Catch-up is about **growth rates**, not levels. The poor country grows faster and can still be poorer.'))

    d.add('Policy', 'Nine ways policy can raise growth', '성장 정책',
      tbl(['Policy', 'Works through', 'How', 'Limit or cost'], [
        ['Saving and investment', 'K/L', 'Resources move from consumption goods to capital goods', 'Less consumption now. Diminishing returns'],
        ['Investment from abroad', 'K/L, A', 'Foreign direct investment or portfolio investment brings capital and technology', 'Part of the return goes back to foreign owners'],
        ['Education', 'H/L', 'A year of schooling raises a U.S. worker’s wage by about 10%', 'Forgone wages. Brain drain'],
        ['Health and nutrition', 'H/L', 'Healthier workers are more productive', 'Poor health and poverty feed each other'],
        ['Property rights, stability', 'Incentives', 'Courts enforce contracts, so people invest', 'Corruption and coups scare capital away'],
        ['Free trade', 'A', 'Outward-oriented policy works like a better technology', 'Inward-oriented policy has generally failed'],
        ['Research and development', 'A', 'Patent laws, research grants, tax incentives', 'Knowledge is a public good: anyone can use it'],
        ['Population control', 'K/L', 'Slower growth of L spreads capital less thinly', 'Fewer people, fewer discoveries']], w=['23%', '11%', '39%', '27%']),
      flow([('Foreign direct investment', 'Owned and operated by a foreign entity'), ('Foreign portfolio investment', 'Financed with foreign money, operated by residents'),
            ('Inward-oriented', 'Tariffs, limits on foreign investment'), ('Outward-oriented', 'Korea, Singapore, Taiwan')], par=True),
      )

    d.add('Population', 'Population, resources and growth', '인구와 자원',
      tbl(['Effect of population growth', 'Argument', 'What happened'], [
        ['Stretching resources', 'Malthus: population outruns the food supply', 'Population rose sixfold, incomes rose too: technology'],
        ['Diluting capital', 'More workers share the same capital: lower K/L', 'Many developing countries try to slow population growth'],
        ['Promoting technology', 'More people, more scientists and inventors', 'Kremer: growth rose as world population rose']], w=['24%', '37%', '39%']),
      cols(h3('Are natural resources a limit?', '자원은 성장의 한계인가') + defs([
            ('Technology', 'Finds ways around scarcity: cars that use less fuel, better insulation.'),
            ('Prices', 'If resources were running out, their real prices would keep rising. Most are stable or falling.')], 130),
           h3('Korea', '저출산과 고령화') + tbl(['', '1960', '2023'], [
            ['Fertility rate', '4.53', '==0.72=='], ['Median age', '23.1', '43.5'], ['Median age in 2050', '', '56.4']], num=True)),
      flow([('Vicious circle', 'Poor, so unhealthy. Unhealthy, so poor'), ('Virtuous circle', 'Growth improves health, health raises growth'),
            ('Korea’s path', 'Investment, foreign ideas, then innovation')], par=True),
      trap('Population growth has no single sign: it lowers K/L and can raise A. Say which channel a question is about.'))
