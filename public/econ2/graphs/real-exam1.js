/*
  ECON II Interactive — 현실 연결, Exam 1(Ch23 · 24 · 25 · 26) 사례. real.js 보다 먼저 읽히고 real.js 가 자기 사례 목록에 합친다.
  차트 자료는 scripts/econ2-real-data-exam1.mjs 가 FRED 에서 받아 real-data.json 에 넣는다. 그 값이 바뀌면 아래 문장의 숫자도 함께 고친다.
  출처 요약은 2026-12-09 에 해당 페이지를 열어 확인한 내용만 적었다.
*/
(function () {
  'use strict';
  const FRED = 'https://fred.stlouisfed.org/series/', BEA = 'https://www.bea.gov/news/';
  const U = {
    gdp25: BEA + '2025/gross-domestic-product-1st-quarter-2025-advance-estimate',
    wolla: 'https://www.stlouisfed.org/publications/page-one-economics/2018/09/04/how-do-imports-affect-gdp',
    gdp21: BEA + '2022/gross-domestic-product-fourth-quarter-and-year-2021-advance-estimate',
    gdp22: BEA + '2023/gross-domestic-product-fourth-quarter-and-year-2022-third-estimate-gdp-industry-and',
    oil79: 'https://www.federalreservehistory.org/essays/oil-shock-of-1978-79',
    chain: 'https://www.bls.gov/cpi/additional-resources/chained-cpi-questions-and-answers.htm',
    cpi22: 'https://www.bls.gov/news.release/archives/cpi_04122022.htm',
    fomc21: 'https://www.federalreserve.gov/newsevents/pressreleases/monetary20210317a.htm',
    dol: 'https://www.dol.gov/agencies/whd/minimum-wage/history/chart',
    lucas: 'https://www.econometricsociety.org/publications/econometrica/1993/03/01/making-miracle',
    pi20: BEA + '2020/personal-income-and-outlays-april-2020',
    fomc20: 'https://www.federalreserve.gov/newsevents/pressreleases/monetary20200315a.htm',
    jep: 'https://www.aeaweb.org/articles?id=10.1257/jep.38.3.61',
    irs: 'https://www.irs.gov/newsroom/new-rules-and-limitations-for-depreciation-and-expensing-under-the-tax-cuts-and-jobs-act'
  };
  // 두 판이 같이 쓰는 차트 틀(글자만 판마다 다르다)
  const CH = {
    imp: { k: 'c23_imports', from: '2023-01', to: '2025-12', hl: ['2025-01'] },
    inv: { k: 'c23_inv', from: '2020-10', to: '2023-12', hl: ['2021-10'] },
    nr: { k: 'c23_nomreal', from: '2018-01', to: '2024-12', hl: ['2022-04'] },
    defl: { k: 'c24_defl', from: '1970-01', to: '1985-12', hl: ['1980-01'] },
    chain: { k: 'c24_chain', from: '1999-12', to: '2026-12', hl: ['2026-10'] },
    real: { k: 'c24_real', from: '2019-01', to: '2023-12', hl: ['2021-03', '2022-03'] },
    mw: { k: 'c24_minwage', from: '1960-01', to: '2026-12', hl: ['1968-02'] },
    catch: { k: 'c25_catch', from: '1960-01', to: '2025-12', hl: ['2025-06'] },
    def: { k: 'c26_deficit', from: '2018-01', to: '2021-12', hl: ['2019-12', '2020-07'] },
    itc: { k: 'c26_itc', from: '2015-01', to: '2019-12', hl: ['2018-01'] }
  };
  const ch = (id, o) => Object.assign({}, CH[id], o);

  const en = {
    '23c': [
      { m: /^A household buys imported wine/, when: 'Q1 2025 · United States', title: 'The tariff rush: imports surged, yet GDP did not fall by that much',
        q: 'In early 2025 U.S. firms rushed to bring in goods before new tariffs took effect. Net exports subtracted 4.0 percentage points from real GDP growth in the first quarter. In the model, an import raises C or I and lowers NX by the same amount. What was real GDP growth that quarter (annual rate)?',
        opts: ['About −4%', 'Close to zero', 'About +4%'], ans: 1,
        v: 'As the accounting says, the import surge did not take 4 points off production. Growth was +0.1% in current data (the first estimate was −0.3%): net exports subtracted 4.0 points while investment, mostly goods piling up in inventories, added 3.9.',
        chart: ch('imp', { marks: [['2025-01', 0, '+0.1%'], ['2025-01', 1, '−4.0', 'below']], names: ['Real GDP growth', 'Net exports'], y: 'Growth, % at an annual rate; contribution in percentage points', cap: 'A191RL1Q225SBEA and A019RY2Q224SBEA, quarterly' }),
        th: 'Imports are subtracted in Y = C + I + G + NX only because they were already counted inside C, I or G. ==The imported goods went into inventories and equipment (I) and onto store shelves (C), so the minus in NX was matched by a plus elsewhere.== That is why a 4-point drag from net exports left growth near zero and not near −4%. One quarter later the rush reversed and net exports added 4.5 points.',
        src: [
          { k: 'News', d: 'Apr 30, 2025', by: 'U.S. Bureau of Economic Analysis', t: 'Gross Domestic Product, 1st Quarter 2025 (Advance Estimate)', s: 'Real GDP decreased at an annual rate of 0.3 percent; the decrease primarily reflected an increase in imports, "which are a subtraction in the calculation of GDP," partly offset by investment, consumer spending and exports.', u: U.gdp25 },
          { k: 'Research', d: 'Sep 4, 2018', by: 'Scott A. Wolla, Federal Reserve Bank of St. Louis (Page One Economics)', t: 'How Do Imports Affect GDP?', s: 'Imports do not reduce GDP. The import term in the expenditure equation only removes spending on foreign goods that was already counted in C, I or G.', u: U.wolla }
        ] },
      { m: /^Cars built this year stay unsold/, when: 'Q4 2021 · United States', title: 'Late 2021: restocking shelves made up most of GDP growth',
        q: 'In the last quarter of 2021 U.S. real GDP grew 6.8% at an annual rate. Stores and car dealers, whose shelves had emptied during the pandemic, were rebuilding their stocks. How much of the 6.8 points came from the change in inventories?',
        opts: ['Almost none (0.2 points)', 'About 1.5 points', 'More than half (4.2 points)'], ans: 2,
        v: 'As the definition says, goods produced but not yet sold count as investment: inventories contributed 4.2 of the 6.8 points.',
        chart: ch('inv', { marks: [['2021-10', 0, '6.8%'], ['2021-10', 1, '4.2', 'below']], names: ['Real GDP growth', 'Inventories'], y: 'Growth, % at an annual rate; contribution in percentage points', cap: 'A191RL1Q225SBEA and A014RY2Q224SBEA, quarterly' }),
        th: 'GDP measures production, not sales. ==A car built in the fourth quarter and still on the dealer\'s lot is inventory investment in that quarter.== The other side shows up later: in the second quarter of 2022 firms slowed their stockpiling and inventories subtracted 1.9 points from growth, although sales to customers went on.',
        src: [
          { k: 'News', d: 'Jan 27, 2022', by: 'U.S. Bureau of Economic Analysis', t: 'Gross Domestic Product, Fourth Quarter and Year 2021 (Advance Estimate)', s: 'Real GDP increased 6.9 percent at an annual rate (advance estimate). The increase in private inventory investment was led by retail and wholesale trade; within retail, motor vehicle dealers were the leading contributor.', u: U.gdp21 },
          { k: 'Data', d: 'quarterly', by: 'FRED, Federal Reserve Bank of St. Louis', t: 'Contributions to percent change in real GDP: change in private inventories', s: 'The contribution of inventories to real GDP growth, in percentage points at an annual rate (A014RY2Q224SBEA).', u: FRED + 'A014RY2Q224SBEA' }
        ] }
    ],
    '23r': [
      { m: /^Nominal GDP up 8%/, when: '2022 · United States', title: '2022: nominal GDP up 10%, real GDP up 2%',
        q: 'In the second quarter of 2022 U.S. nominal GDP was 10.3% higher than a year earlier, the kind of number seen in a boom. How much higher was real GDP?',
        opts: ['About 10%', 'About 6%', 'About 2%'], ans: 2,
        v: 'Real GDP was only 2.3% higher. The rest, about 8 points, was higher prices.',
        chart: ch('nr', { marks: [['2022-04', 0, '10.3%'], ['2022-04', 1, '2.3%', 'below']], names: ['Nominal GDP', 'Real GDP'], y: '% change from a year earlier', cap: 'GDP and GDPC1, quarterly' }),
        th: 'Nominal GDP rises when output rises and also when only prices rise; real GDP holds prices fixed. ==In 2022 inflation was the highest in four decades, so most of the growth in nominal GDP was the GDP deflator, not production.== A year earlier the two had moved together (nominal +17.5%, real +12.6% in the second quarter of 2021, rebounding from the lockdowns). A growth rate of spending says little until inflation is taken out.',
        src: [
          { k: 'News', d: 'Mar 30, 2023', by: 'U.S. Bureau of Economic Analysis', t: 'Gross Domestic Product, Fourth Quarter and Year 2022 (Third Estimate)', s: 'For 2022 as a whole, as estimated at the time: current-dollar GDP increased 9.2 percent and real GDP 2.1 percent; the price index for gross domestic purchases increased 6.8 percent.', u: U.gdp22 },
          { k: 'Data', d: 'quarterly', by: 'FRED, Federal Reserve Bank of St. Louis', t: 'Gross Domestic Product · Real Gross Domestic Product', s: 'Nominal GDP (GDP) and real GDP in chained 2017 dollars (GDPC1); the chart shows the change from the same quarter a year earlier.', u: FRED + 'GDPC1' }
        ] }
    ],
    '24c': [
      { m: /^Imported consumer goods/, when: '1979–1980 · United States', title: 'The second oil shock: the CPI ran far ahead of the GDP deflator',
        q: 'Oil prices more than doubled between April 1979 and April 1980, and the United States imported much of its oil. In early 1980 the CPI was 14.2% higher than a year earlier. How much higher was the GDP deflator?',
        opts: ['About 19%', 'About 14%, the same', 'About 9%'], ans: 2,
        v: 'As the model says, the two measures parted: the GDP deflator was up 8.9%, more than 5 points less than the CPI.',
        chart: ch('defl', { marks: [['1980-01', 0, '14.2%'], ['1980-01', 1, '8.9%', 'below']], names: ['CPI', 'GDP deflator'], y: '% change from a year earlier', cap: 'CPIAUCSL (quarterly average) and GDPDEF, quarterly' }),
        th: 'Imported oil is in the consumer\'s basket as gasoline and heating oil, but it is not produced in the United States. Its price enters the CPI and not the GDP deflator. ==The gap opens when import prices move differently from the prices of domestic output==; it had also opened after the first oil shock (12.0% against 10.5% in late 1974). Part of the 1980 gap had another cause: the CPI of the time counted mortgage interest costs, which were soaring.',
        src: [
          { k: 'Research', d: 'Nov 22, 2013', by: 'Laurel Graefe, Federal Reserve History', t: 'Oil Shock of 1978–79', s: 'After the Iranian Revolution cut Iranian output by 4.8 million barrels a day, oil prices more than doubled between April 1979 and April 1980.', u: U.oil79 },
          { k: 'Data', d: 'quarterly', by: 'FRED, Federal Reserve Bank of St. Louis', t: 'Gross Domestic Product: Implicit Price Deflator', s: 'The GDP deflator (GDPDEF), compared in the chart with the consumer price index (CPIAUCSL).', u: FRED + 'GDPDEF' }
        ] },
      { m: /^Consumers switch away/, when: '1999–2026 · United States', title: 'Two price indexes: one keeps the basket fixed, one lets shoppers substitute',
        q: 'Since 2002 the BLS has also published a "chained" CPI, which allows for consumers switching between categories of goods when relative prices change. From December 1999 to October 2026 the regular CPI rose 100.5%. How much did the chained CPI rise?',
        opts: ['87.1%', '100.5%, the same', 'About 113%'], ans: 0,
        v: 'As the model predicts, the index that allows substitution rose less: 87.1%, against 100.5% for the regular CPI.',
        chart: ch('chain', { marks: [['2026-10', 0, '200.5', 'left'], ['2026-10', 1, '187.1', 'below']], names: ['CPI-U', 'Chained CPI'], y: 'Index, Dec 1999 = 100', cap: 'CPIAUCNS and SUUR0000SA0, monthly, Dec 1999 = 100' }),
        th: 'The regular CPI assumes people keep buying the same amounts across categories even when one becomes relatively expensive. ==The chained CPI updates its weights every month, so it captures the switch toward what became relatively cheaper.== The gap is small in any one year, about 0.2 to 0.3 percentage points, but it compounds. It also moves money: since 2017 U.S. income-tax brackets have been indexed to the chained CPI.',
        src: [
          { k: 'Data', d: 'updated Jul 2026', by: 'U.S. Bureau of Labor Statistics', t: 'Frequently Asked Questions about the Chained Consumer Price Index for All Urban Consumers (C-CPI-U)', s: 'The C-CPI-U uses a formula that accounts for substitution across item categories. From 2001 to 2023 it rose on average about 0.2 percentage points a year less than the CPI-U, and it has been used to index federal tax brackets since 2017.', u: U.chain },
          { k: 'Data', d: 'monthly', by: 'FRED, Federal Reserve Bank of St. Louis', t: 'Chained Consumer Price Index for All Urban Consumers: All Items', s: 'The chained CPI (SUUR0000SA0), compared in the chart with the CPI-U, not seasonally adjusted (CPIAUCNS).', u: FRED + 'SUUR0000SA0' }
        ] }
    ],
    '24a': [
      { m: /^Inflation turns out higher/, when: 'March 2021 – March 2022 · United States', title: 'A 1-year Treasury bought in March 2021 lost 8% of its purchasing power',
        q: 'In March 2021 a 1-year U.S. Treasury security paid 0.08% interest. Inflation had been low for years, and the Fed\'s statement that month said it "continues to run below 2 percent." What real return did the buyer earn over the next 12 months?',
        opts: ['About +0.1%', 'About −2%', 'About −8%'], ans: 2,
        v: 'Consumer prices rose 8.6% over those 12 months, so the real return was about 0.08 − 8.6 = −8.5%.',
        chart: ch('real', { marks: [['2021-03', 0, '0.08%', 'below'], ['2022-03', 1, '8.6%', 'left']], names: ['1-year Treasury yield', 'CPI inflation'], y: '%', cap: 'GS1 and CPIAUCSL (% change from a year earlier), monthly' }),
        th: 'The nominal rate is fixed when the security is bought; the real rate is known only afterward. ==Inflation far above what anyone expected moved purchasing power from the lender (the bondholder) to the borrower (the U.S. Treasury).== The same happened with every fixed-rate loan: households with fixed-rate mortgages gained, and those who had lent to them lost. Lenders then asked for more: by June 2023 the 1-year yield was 5.2%.',
        src: [
          { k: 'News', d: 'Apr 12, 2022', by: 'U.S. Bureau of Labor Statistics', t: 'Consumer Price Index — March 2022', s: 'The all items index rose 8.5 percent for the 12 months ending March (not seasonally adjusted), the largest 12-month increase since the period ending December 1981.', u: U.cpi22 },
          { k: 'News', d: 'Mar 17, 2021', by: 'Federal Reserve', t: 'Federal Reserve issues FOMC statement', s: 'The target range for the federal funds rate stayed at 0 to 1/4 percent, and the statement said "Inflation continues to run below 2 percent."', u: U.fomc21 }
        ] },
      { m: /^A 1970 wage/, when: '1968 and today · United States', title: 'The 1968 minimum wage in today\'s dollars',
        q: 'The U.S. federal minimum wage was $1.60 an hour in February 1968. It has been $7.25 since July 2009. Converted with the CPI into October 2026 dollars, what was the 1968 wage worth?',
        opts: ['About $4', 'About $7.25, the same', 'Almost $16'], ans: 2,
        v: '$1.60 × (CPI in October 2026 ÷ CPI in February 1968) = $15.79, more than twice today\'s $7.25.',
        chart: ch('mw', { marks: [['1968-02', 1, '$15.79'], ['2009-07', 1, '$11.39']], names: ['Minimum wage', 'In Oct 2026 dollars'], y: 'Dollars per hour', cap: 'FEDMINNFRWG and CPIAUCSL, monthly' }),
        th: 'Dollar amounts from different years cannot be compared until they are put in the same year\'s prices. ==The nominal minimum wage has never been cut, but every year without a raise inflation lowers what it buys.== The $7.25 set in July 2009 was worth $11.39 in today\'s dollars at the time; seventeen years of inflation have taken away more than a third of it.',
        src: [
          { k: 'Data', d: '1938–2009', by: 'U.S. Department of Labor, Wage and Hour Division', t: 'History of Federal Minimum Wage Rates Under the Fair Labor Standards Act, 1938–2009', s: 'The federal minimum wage was $1.60 from February 1, 1968; the present $7.25 took effect on July 24, 2009.', u: U.dol },
          { k: 'Data', d: 'monthly', by: 'FRED, Federal Reserve Bank of St. Louis', t: 'Federal Minimum Hourly Wage for Nonfarm Workers for the United States', s: 'The nominal minimum wage (FEDMINNFRWG); the chart converts it to October 2026 dollars with the CPI (CPIAUCSL).', u: FRED + 'FEDMINNFRWG' }
        ] }
    ],
    25: [
      { m: /^The same investment in a poor/, when: '1960–2025 · Korea and the United States', title: 'Korea: from 5% of U.S. income per person to 55%',
        q: 'In 1960 Korea\'s real GDP per person was about $1,040 (in 2015 dollars), 5% of the U.S. level of $18,990. The catch-up effect says a country that starts with little capital per worker can grow faster. By 2025 U.S. real GDP per person had grown 3.6 times. How many times had Korea\'s grown?',
        opts: ['About 4 times', 'About 10 times', '36 times'], ans: 2,
        v: 'As the catch-up effect predicts, the country that started poor grew much faster: 36 times ($1,040 → $37,470) against 3.6 times ($18,990 → $67,950). Korea went from 5% of the U.S. level to 55%.',
        chart: ch('catch', { marks: [['1960', 0, '$1,040'], ['2025', 0, '$37,470', 'left'], ['2025', 1, '$67,950', 'left']], names: ['Korea', 'United States'], y: 'Real GDP per person, thousand 2015 U.S. dollars', cap: 'NYGDPPCAPKDKOR and NYGDPPCAPKDUSA (World Bank), annual' }),
        th: 'With little capital per worker, each new machine or road adds a lot of output; that is diminishing returns read backward. ==But catch-up is a possibility, not a guarantee: many countries that were as poor as Korea in 1960 did not converge.== It also slows as the gap closes. Korea\'s income per person grew 9.3 times between 1960 and 1990 and 3.9 times between 1990 and 2025, as capital per worker approached rich-country levels.',
        src: [
          { k: 'Research', d: 'Mar 1993', by: 'Robert E. Lucas, Jr., Econometrica 61(2)', t: 'Making a Miracle', s: 'Surveys models of growth and trade in search of one consistent with the East Asian growth "miracles", emphasizing human capital accumulated through learning by doing.', u: U.lucas },
          { k: 'Data', d: 'annual', by: 'World Bank, via FRED', t: 'Constant GDP per capita for the Republic of Korea', s: 'GDP per capita in constant 2015 U.S. dollars for Korea (NYGDPPCAPKDKOR) and the United States (NYGDPPCAPKDUSA).', u: FRED + 'NYGDPPCAPKDKOR' }
        ] }
    ],
    26: [
      { m: /^Larger budget deficit/, when: '2020 · United States', title: 'The 2020 deficit tripled, and interest rates fell',
        q: 'The U.S. federal deficit jumped from 4.6% of GDP in fiscal year 2019 to 14.7% in 2020. In the model a larger deficit shifts the supply of loanable funds left and raises the interest rate. What happened to the 10-year Treasury yield between December 2019 and July 2020?',
        opts: ['Rose from 1.9% to about 4%', 'Stayed near 1.9%', 'Fell from 1.9% to 0.6%'], ans: 2,
        v: 'Unlike the model, the yield fell: 1.86% in December 2019, 0.62% in July 2020.',
        chart: ch('def', { marks: [['2019-12', 0, '1.86%'], ['2020-07', 0, '0.62%', 'below']], y: '10-year Treasury yield, %', cap: 'GS10, monthly' }),
        th: 'The supply of loanable funds is national saving, private plus public. Public saving collapsed, but ==private saving exploded at the same time: households received relief payments and had little to spend them on, so the personal saving rate reached 31.8% in April 2020== (7.5% in February). The Fed also cut its policy rate to 0–0.25% and announced at least $700 billion of bond purchases. The model says what a deficit does when other things are equal; in 2020 they were not. The chart also shows a nominal yield, while the model\'s r is the real rate.',
        src: [
          { k: 'News', d: 'May 29, 2020', by: 'U.S. Bureau of Economic Analysis', t: 'Personal Income and Outlays: April 2020', s: 'As first published, the personal saving rate was 33.0 percent in April 2020: personal income rose 10.5 percent on federal recovery payments while consumer spending fell 13.6 percent.', u: U.pi20 },
          { k: 'News', d: 'Mar 15, 2020', by: 'Federal Reserve', t: 'Federal Reserve issues FOMC statement', s: 'The target range was cut to 0 to 1/4 percent; holdings of Treasury securities were to rise by at least $500 billion and agency mortgage-backed securities by at least $200 billion.', u: U.fomc20 }
        ] },
      { m: /^Investment tax credit(?! repealed)/, when: '2018 · United States', title: 'Full expensing in the 2017 tax law: investment rose',
        q: 'The Tax Cuts and Jobs Act let firms deduct 100% of the cost of new equipment at once (for property acquired after September 27, 2017), which works like an investment tax credit. In the model, investment demand shifts right. Real business investment had grown 4.2% over the year to early 2017. How fast did it grow over the year to early 2018?',
        opts: ['It fell 2%', 'About 4%, the same', '7.5%'], ans: 2,
        v: 'As the model predicts, investment sped up: 7.5% over the year to the first quarter of 2018, the fastest in the chart.',
        chart: ch('itc', { vline: ['2017-10', '100% expensing'], marks: [['2017-01', 0, '4.2%', 'below'], ['2018-01', 0, '7.5%']], y: 'Real business fixed investment, % change from a year earlier', cap: 'PNFIC1, quarterly' }),
        th: 'Direction: right. Size: economists who compared firms that received larger and smaller tax cuts conclude that the law ==raised corporate investment by about 11%==. The boom faded (3.1% by late 2019), and the other half of the model applies too: the law cut corporate tax revenue by about 40%, which lowers public saving and shifts the supply of loanable funds left, against the rightward shift of demand.',
        src: [
          { k: 'Research', d: 'Summer 2024', by: 'Chodorow-Reich, Zidar & Zwick, Journal of Economic Perspectives 38(3)', t: 'Lessons from the Biggest Business Tax Cut in US History', s: 'Total tangible corporate investment increased about 11 percent. Long-run GDP is higher by less than 1 percent and labor income by less than $1,000 per employee, while corporate tax revenue fell 40 percent.', u: U.jep },
          { k: 'News', d: 'Apr 2018', by: 'Internal Revenue Service (FS-2018-9)', t: 'New rules and limitations for depreciation and expensing under the Tax Cuts and Jobs Act', s: 'The bonus depreciation rate rose from 50 to 100 percent for qualified property acquired and placed in service after Sept. 27, 2017 and before Jan. 1, 2023.', u: U.irs }
        ] }
    ]
  };

  const ko = {
    '23c': [
      { m: /^가계가 수입 와인 구매/, when: '2025년 1분기 · 미국', title: '관세 전 수입 급증: 수입이 크게 늘었지만 GDP 는 그만큼 줄지 않았습니다',
        q: '2025년 초 미국 기업들은 새 관세가 시행되기 전에 물건을 서둘러 들여왔습니다. 1분기에 순수출은 실질 GDP 성장률을 4.0%p 낮추는 쪽으로 기여했습니다. 모형에서 수입은 C 나 I 를 늘리고 NX 를 같은 크기만큼 줄입니다. 그 분기의 실질 GDP 성장률(연율)은 얼마였을까요?',
        opts: ['약 −4%', '0 에 가까웠습니다', '약 +4%'], ans: 1,
        v: '회계 원리대로 수입 급증이 생산을 4%p 깎지는 않았습니다. 성장률은 지금 통계로 +0.1%(첫 발표는 −0.3%)였습니다. 순수출이 4.0%p 를 깎는 동안 투자가 3.9%p 를 보탰고, 그 대부분은 재고로 쌓인 물건이었습니다.',
        chart: ch('imp', { marks: [['2025-01', 0, '+0.1%'], ['2025-01', 1, '−4.0', 'below']], names: ['실질 GDP 성장률', '순수출 기여도'], y: '성장률은 연율 %, 기여도는 %p', cap: 'A191RL1Q225SBEA · A019RY2Q224SBEA, 분기별' }),
        th: 'Y = C + I + G + NX 에서 수입을 빼는 것은 그 수입품이 이미 C · I · G 안에 들어 있기 때문입니다. ==들여온 물건은 재고와 설비(I)가 되거나 매장에서 팔렸으므로(C), NX 의 마이너스만큼 다른 항목에 플러스가 생겼습니다.== 그래서 순수출이 4%p 를 깎았는데도 성장률은 −4% 가 아니라 0 근처였습니다. 한 분기 뒤에는 서둘러 들여오던 흐름이 되돌려져 순수출이 4.5%p 를 보탰습니다.',
        src: [
          { k: '뉴스', d: '2025년 4월 30일', by: '미국 경제분석국(BEA)', t: 'Gross Domestic Product, 1st Quarter 2025 (Advance Estimate)', s: '실질 GDP 는 연율 0.3% 감소했습니다. 감소는 주로 수입 증가 때문이며 수입은 "GDP 계산에서 빼는 항목"이라고 설명합니다. 투자 · 소비 · 수출이 일부를 상쇄했습니다.', u: U.gdp25 },
          { k: '연구', d: '2018년 9월 4일', by: 'Scott A. Wolla, 세인트루이스 연방준비은행(Page One Economics)', t: 'How Do Imports Affect GDP?', s: '수입은 GDP 를 줄이지 않습니다. 지출 항등식의 수입 항은 C · I · G 에 이미 들어간 외국 생산분을 덜어 내는 구실만 합니다.', u: U.wolla }
        ] },
      { m: /^올해 만든 자동차가 팔리지 않고 재고로 남음/, when: '2021년 4분기 · 미국', title: '2021년 말: 성장의 절반 이상이 재고를 다시 채운 데서 나왔습니다',
        q: '2021년 4분기 미국의 실질 GDP 는 연율 6.8% 성장했습니다. 팬데믹 동안 진열대가 비었던 상점과 자동차 판매점이 재고를 다시 쌓고 있었습니다. 6.8%p 가운데 재고 변동이 기여한 몫은 얼마였을까요?',
        opts: ['거의 없었습니다(0.2%p)', '약 1.5%p', '절반 이상(4.2%p)'], ans: 2,
        v: '정의대로, 생산했지만 아직 팔리지 않은 물건은 투자로 잡힙니다. 6.8%p 가운데 4.2%p 가 재고였습니다.',
        chart: ch('inv', { marks: [['2021-10', 0, '6.8%'], ['2021-10', 1, '4.2', 'below']], names: ['실질 GDP 성장률', '재고 기여도'], y: '성장률은 연율 %, 기여도는 %p', cap: 'A191RL1Q225SBEA · A014RY2Q224SBEA, 분기별' }),
        th: 'GDP 는 판매가 아니라 생산을 잽니다. ==4분기에 만들어 아직 판매점 주차장에 서 있는 차는 그 분기의 재고투자입니다.== 반대쪽은 나중에 나타납니다. 2022년 2분기에는 기업들이 재고를 덜 쌓으면서, 소비자에게 파는 양은 이어졌는데도 재고가 성장률을 1.9%p 깎았습니다.',
        src: [
          { k: '뉴스', d: '2022년 1월 27일', by: '미국 경제분석국(BEA)', t: 'Gross Domestic Product, Fourth Quarter and Year 2021 (Advance Estimate)', s: '실질 GDP 는 연율 6.9% 증가했습니다(속보치). 민간 재고투자 증가는 소매 · 도매업이 이끌었고, 소매업에서는 자동차 판매점의 기여가 가장 컸습니다.', u: U.gdp21 },
          { k: '데이터', d: '분기별', by: 'FRED, 세인트루이스 연방준비은행', t: 'Contributions to percent change in real GDP: change in private inventories', s: '재고 변동이 실질 GDP 성장률에 기여한 크기(연율, %p; A014RY2Q224SBEA).', u: FRED + 'A014RY2Q224SBEA' }
        ] }
    ],
    '23r': [
      { m: /^명목 GDP 8% 증가/, when: '2022년 · 미국', title: '2022년: 명목 GDP 는 10%, 실질 GDP 는 2% 늘었습니다',
        q: '2022년 2분기 미국의 명목 GDP 는 1년 전보다 10.3% 많았습니다. 호황 때나 볼 수 있는 숫자입니다. 실질 GDP 는 얼마나 늘었을까요?',
        opts: ['약 10%', '약 6%', '약 2%'], ans: 2,
        v: '실질 GDP 는 2.3% 늘었을 뿐입니다. 나머지 약 8%p 는 물가 상승이었습니다.',
        chart: ch('nr', { marks: [['2022-04', 0, '10.3%'], ['2022-04', 1, '2.3%', 'below']], names: ['명목 GDP', '실질 GDP'], y: '전년 같은 분기 대비 %', cap: 'GDP · GDPC1, 분기별' }),
        th: '명목 GDP 는 생산량이 늘어도, 가격만 올라도 커집니다. 실질 GDP 는 가격을 고정합니다. ==2022년에는 물가상승률이 40년 만에 가장 높았으므로 명목 GDP 증가의 대부분은 생산이 아니라 GDP 디플레이터였습니다.== 한 해 전에는 둘이 함께 움직였습니다(2021년 2분기 명목 +17.5%, 실질 +12.6%, 봉쇄에서 회복하던 때). 지출의 증가율은 물가 상승분을 빼기 전에는 알려 주는 것이 적습니다.',
        src: [
          { k: '뉴스', d: '2023년 3월 30일', by: '미국 경제분석국(BEA)', t: 'Gross Domestic Product, Fourth Quarter and Year 2022 (Third Estimate)', s: '2022년 연간으로(당시 추계) 경상 달러 GDP 는 9.2%, 실질 GDP 는 2.1% 증가했고 국내총구매 물가지수는 6.8% 올랐습니다.', u: U.gdp22 },
          { k: '데이터', d: '분기별', by: 'FRED, 세인트루이스 연방준비은행', t: 'Gross Domestic Product · Real Gross Domestic Product', s: '명목 GDP(GDP)와 2017년 연쇄 달러 실질 GDP(GDPC1). 차트는 전년 같은 분기 대비 변화율입니다.', u: FRED + 'GDPC1' }
        ] }
    ],
    '24c': [
      { m: /^수입 소비재 가격 상승/, when: '1979–1980년 · 미국', title: '2차 석유 파동: CPI 가 GDP 디플레이터보다 훨씬 빨리 올랐습니다',
        q: '1979년 4월부터 1980년 4월 사이 유가는 2배 넘게 올랐고, 미국은 석유의 상당 부분을 수입했습니다. 1980년 초 CPI 는 1년 전보다 14.2% 높았습니다. GDP 디플레이터는 얼마나 높았을까요?',
        opts: ['약 19%', '약 14% 로 같았습니다', '약 9%'], ans: 2,
        v: '모형대로 두 지표가 갈렸습니다. GDP 디플레이터는 8.9% 올라 CPI 보다 5%p 넘게 낮았습니다.',
        chart: ch('defl', { marks: [['1980-01', 0, '14.2%'], ['1980-01', 1, '8.9%', 'below']], names: ['CPI', 'GDP 디플레이터'], y: '전년 같은 분기 대비 %', cap: 'CPIAUCSL(분기 평균) · GDPDEF, 분기별' }),
        th: '수입 석유는 휘발유와 난방유로 소비자 바구니에 들어 있지만 미국에서 생산한 것이 아닙니다. 그래서 그 가격은 CPI 에는 들어가고 GDP 디플레이터에는 들어가지 않습니다. ==수입품 가격이 국내 생산물 가격과 다르게 움직일 때 두 지표가 벌어집니다.== 1차 석유 파동 뒤에도 그랬습니다(1974년 말 12.0% 대 10.5%). 1980년의 차이에는 다른 원인도 있었습니다. 당시 CPI 는 주택담보대출 이자 비용을 넣어 계산했는데 그 비용이 급등하고 있었습니다.',
        src: [
          { k: '연구', d: '2013년 11월 22일', by: 'Laurel Graefe, Federal Reserve History', t: 'Oil Shock of 1978–79', s: '이란 혁명으로 이란의 산유량이 하루 480만 배럴 줄어든 뒤, 유가는 1979년 4월부터 1980년 4월 사이 2배 넘게 올랐습니다.', u: U.oil79 },
          { k: '데이터', d: '분기별', by: 'FRED, 세인트루이스 연방준비은행', t: 'Gross Domestic Product: Implicit Price Deflator', s: 'GDP 디플레이터(GDPDEF). 차트에서 소비자물가지수(CPIAUCSL)와 비교합니다.', u: FRED + 'GDPDEF' }
        ] },
      { m: /^값이 오른 품목을 덜 사고 싼 품목으로 대체/, when: '1999–2026년 · 미국', title: '두 물가지수: 바구니를 고정한 것과 대체를 반영한 것',
        q: '미국 노동통계국은 2002년부터 "연쇄" CPI 도 발표합니다. 상대가격이 바뀔 때 소비자가 품목군 사이에서 갈아타는 것을 반영한 지수입니다. 1999년 12월부터 2026년 10월까지 일반 CPI 는 100.5% 올랐습니다. 연쇄 CPI 는 얼마나 올랐을까요?',
        opts: ['87.1%', '100.5% 로 같았습니다', '약 113%'], ans: 0,
        v: '모형대로 대체를 반영한 지수가 덜 올랐습니다. 일반 CPI 100.5% 에 비해 87.1% 입니다.',
        chart: ch('chain', { marks: [['2026-10', 0, '200.5', 'left'], ['2026-10', 1, '187.1', 'below']], names: ['CPI-U', '연쇄 CPI'], y: '지수, 1999년 12월 = 100', cap: 'CPIAUCNS · SUUR0000SA0, 월별, 1999년 12월 = 100' }),
        th: '일반 CPI 는 어떤 품목군이 상대적으로 비싸져도 사람들이 예전과 같은 양을 산다고 봅니다. ==연쇄 CPI 는 가중치를 매달 새로 잡아, 상대적으로 싸진 쪽으로 옮겨 가는 것을 반영합니다.== 한 해의 차이는 0.2~0.3%p 로 작지만 해마다 쌓입니다. 돈이 걸린 문제이기도 합니다. 2017년부터 미국 소득세 과세 구간은 연쇄 CPI 에 맞춰 조정됩니다.',
        src: [
          { k: '데이터', d: '2026년 7월 갱신', by: '미국 노동통계국(BLS)', t: 'Frequently Asked Questions about the Chained Consumer Price Index for All Urban Consumers (C-CPI-U)', s: 'C-CPI-U 는 품목군 사이의 대체를 반영하는 산식을 씁니다. 2001~2023년에 CPI-U 보다 연평균 약 0.2%p 덜 올랐고, 2017년부터 연방 소득세 과세 구간 조정에 쓰입니다.', u: U.chain },
          { k: '데이터', d: '월별', by: 'FRED, 세인트루이스 연방준비은행', t: 'Chained Consumer Price Index for All Urban Consumers: All Items', s: '연쇄 CPI(SUUR0000SA0). 차트에서 계절조정하지 않은 CPI-U(CPIAUCNS)와 비교합니다.', u: FRED + 'SUUR0000SA0' }
        ] }
    ],
    '24a': [
      { m: /^물가상승률이 예상보다 높음/, when: '2021년 3월 – 2022년 3월 · 미국', title: '2021년 3월에 산 1년 만기 국채는 구매력을 8% 잃었습니다',
        q: '2021년 3월 미국의 1년 만기 국채 금리는 0.08% 였습니다. 물가상승률은 여러 해 동안 낮았고, 그달 Fed 성명은 인플레이션이 "계속 2% 를 밑돌고 있다"고 했습니다. 이 국채를 산 사람이 이후 12개월 동안 얻은 실질 수익률은 얼마였을까요?',
        opts: ['약 +0.1%', '약 −2%', '약 −8%'], ans: 2,
        v: '그 12개월 동안 소비자물가가 8.6% 올랐으므로 실질 수익률은 약 0.08 − 8.6 = −8.5% 였습니다.',
        chart: ch('real', { marks: [['2021-03', 0, '0.08%', 'below'], ['2022-03', 1, '8.6%', 'left']], names: ['1년 만기 국채 금리', 'CPI 상승률'], y: '%', cap: 'GS1 · CPIAUCSL(전년 같은 달 대비 %), 월별' }),
        th: '명목이자율은 살 때 정해지고 실질이자율은 지나고 나서야 알 수 있습니다. ==누구의 예상보다도 훨씬 높았던 인플레이션이 구매력을 채권자(국채 보유자)에게서 채무자(미국 재무부)에게로 옮겼습니다.== 고정금리 대출은 모두 같았습니다. 고정금리 주택담보대출을 받은 가계는 이득을 보았고 그 돈을 빌려준 쪽은 손해를 보았습니다. 그 뒤 채권자는 더 높은 금리를 요구했습니다. 2023년 6월 1년 만기 국채 금리는 5.2% 였습니다.',
        src: [
          { k: '뉴스', d: '2022년 4월 12일', by: '미국 노동통계국(BLS)', t: 'Consumer Price Index — March 2022', s: '전체 품목 지수는 3월까지 12개월 동안 8.5% 올랐습니다(계절조정 전). 1981년 12월까지의 12개월 이후 가장 큰 상승입니다.', u: U.cpi22 },
          { k: '뉴스', d: '2021년 3월 17일', by: 'Federal Reserve', t: 'Federal Reserve issues FOMC statement', s: '연방기금금리 목표 범위를 0~0.25% 로 유지했고, 성명은 "인플레이션이 계속 2% 를 밑돌고 있다"고 했습니다.', u: U.fomc21 }
        ] },
      { m: /^1970년 임금/, when: '1968년과 오늘 · 미국', title: '1968년 최저임금을 오늘의 달러로 바꾸면',
        q: '미국 연방 최저임금은 1968년 2월에 시간당 $1.60 였습니다. 2009년 7월부터는 $7.25 입니다. CPI 로 2026년 10월 달러로 바꾸면 1968년 최저임금은 얼마일까요?',
        opts: ['약 $4', '약 $7.25 로 같습니다', '거의 $16'], ans: 2,
        v: '$1.60 × (2026년 10월 CPI ÷ 1968년 2월 CPI) = $15.79 로, 오늘의 $7.25 의 2배가 넘습니다.',
        chart: ch('mw', { marks: [['1968-02', 1, '$15.79'], ['2009-07', 1, '$11.39']], names: ['최저임금', '2026년 10월 달러 기준'], y: '시간당 달러', cap: 'FEDMINNFRWG · CPIAUCSL, 월별' }),
        th: '서로 다른 해의 금액은 같은 해의 물가로 바꾸기 전에는 비교할 수 없습니다. ==명목 최저임금은 한 번도 깎인 적이 없지만, 올리지 않은 해마다 인플레이션이 그 구매력을 낮춥니다.== 2009년 7월에 정한 $7.25 는 당시 오늘의 달러로 $11.39 였습니다. 17년 동안의 인플레이션이 그 3분의 1 넘게를 가져갔습니다.',
        src: [
          { k: '데이터', d: '1938–2009년', by: '미국 노동부 임금근로시간국', t: 'History of Federal Minimum Wage Rates Under the Fair Labor Standards Act, 1938–2009', s: '연방 최저임금은 1968년 2월 1일부터 $1.60 였고, 지금의 $7.25 는 2009년 7월 24일에 시행되었습니다.', u: U.dol },
          { k: '데이터', d: '월별', by: 'FRED, 세인트루이스 연방준비은행', t: 'Federal Minimum Hourly Wage for Nonfarm Workers for the United States', s: '명목 최저임금(FEDMINNFRWG). 차트는 CPI(CPIAUCSL)로 2026년 10월 달러로 바꾼 값을 함께 보여 줍니다.', u: FRED + 'FEDMINNFRWG' }
        ] }
    ],
    25: [
      { m: /^같은 투자를 가난한 나라와 부유한 나라에/, when: '1960–2025년 · 한국과 미국', title: '한국: 1인당 소득이 미국의 5% 에서 55% 로',
        q: '1960년 한국의 1인당 실질 GDP 는 약 $1,040(2015년 달러)로 미국 $18,990 의 5% 였습니다. 따라잡기 효과에 따르면 근로자 1인당 자본이 적은 나라는 더 빨리 성장할 수 있습니다. 2025년까지 미국의 1인당 실질 GDP 는 3.6배가 되었습니다. 한국은 몇 배가 되었을까요?',
        opts: ['약 4배', '약 10배', '36배'], ans: 2,
        v: '따라잡기 효과대로 가난하게 출발한 나라가 훨씬 빨리 성장했습니다. 한국은 36배($1,040 → $37,470), 미국은 3.6배($18,990 → $67,950)입니다. 한국은 미국의 5% 에서 55% 수준이 되었습니다.',
        chart: ch('catch', { marks: [['1960', 0, '$1,040'], ['2025', 0, '$37,470', 'left'], ['2025', 1, '$67,950', 'left']], names: ['한국', '미국'], y: '1인당 실질 GDP, 2015년 천 달러', cap: 'NYGDPPCAPKDKOR · NYGDPPCAPKDUSA(세계은행), 연간' }),
        th: '근로자 1인당 자본이 적을 때는 기계 한 대, 도로 하나가 산출을 크게 늘립니다. 수확 체감을 거꾸로 읽은 것입니다. ==그러나 따라잡기는 가능성이지 보장이 아닙니다. 1960년에 한국만큼 가난했던 나라 가운데 다수는 격차를 좁히지 못했습니다.== 격차가 줄면 속도도 느려집니다. 한국의 1인당 소득은 1960~1990년에 9.3배, 1990~2025년에 3.9배가 되었습니다. 근로자 1인당 자본이 부유한 나라 수준에 가까워졌기 때문입니다.',
        src: [
          { k: '연구', d: '1993년 3월', by: 'Robert E. Lucas, Jr., Econometrica 61(2)', t: 'Making a Miracle', s: '동아시아의 성장 "기적"을 설명할 수 있는 성장 · 무역 모형을 찾아 여러 모형을 검토하고, 일하면서 배우는 과정에서 쌓이는 인적자본을 강조합니다.', u: U.lucas },
          { k: '데이터', d: '연간', by: '세계은행(FRED 제공)', t: 'Constant GDP per capita for the Republic of Korea', s: '2015년 달러 기준 1인당 GDP. 한국(NYGDPPCAPKDKOR)과 미국(NYGDPPCAPKDUSA).', u: FRED + 'NYGDPPCAPKDKOR' }
        ] }
    ],
    26: [
      { m: /^재정적자 확대/, when: '2020년 · 미국', title: '2020년 재정적자는 3배가 되었는데 금리는 내렸습니다',
        q: '미국 연방 재정적자는 2019 회계연도 GDP 의 4.6% 에서 2020 회계연도 14.7% 로 뛰었습니다. 모형에서 재정적자가 커지면 대부자금 공급이 왼쪽으로 이동해 이자율이 오릅니다. 2019년 12월부터 2020년 7월 사이 10년 만기 국채 금리는 어떻게 되었을까요?',
        opts: ['1.9% 에서 약 4% 로 올랐습니다', '1.9% 근처에 머물렀습니다', '1.9% 에서 0.6% 로 내렸습니다'], ans: 2,
        v: '모형과 다르게 금리는 내렸습니다. 2019년 12월 1.86%, 2020년 7월 0.62% 입니다.',
        chart: ch('def', { marks: [['2019-12', 0, '1.86%'], ['2020-07', 0, '0.62%', 'below']], y: '10년 만기 국채 금리, %', cap: 'GS10, 월별' }),
        th: '대부자금 공급은 국민저축, 곧 민간저축과 정부저축의 합입니다. 정부저축은 크게 줄었지만 ==같은 때 민간저축이 급증했습니다. 가계가 지원금을 받았는데 쓸 곳이 마땅치 않아 개인저축률이 2020년 4월 31.8% 까지 올랐습니다==(2월 7.5%). Fed 도 정책금리를 0~0.25% 로 내리고 최소 7,000억 달러의 채권 매입을 발표했습니다. 모형은 다른 조건이 같을 때 재정적자가 하는 일을 말합니다. 2020년에는 다른 조건이 같지 않았습니다. 또 차트는 명목 금리이고 모형의 r 은 실질이자율입니다.',
        src: [
          { k: '뉴스', d: '2020년 5월 29일', by: '미국 경제분석국(BEA)', t: 'Personal Income and Outlays: April 2020', s: '첫 발표 기준으로 2020년 4월 개인저축률은 33.0% 였습니다. 연방 지원금으로 개인소득이 10.5% 늘어난 반면 소비지출은 13.6% 줄었습니다.', u: U.pi20 },
          { k: '뉴스', d: '2020년 3월 15일', by: 'Federal Reserve', t: 'Federal Reserve issues FOMC statement', s: '목표 범위를 0~0.25% 로 내렸고, 국채 보유를 최소 5,000억 달러, 주택저당증권 보유를 최소 2,000억 달러 늘리기로 했습니다.', u: U.fomc20 }
        ] },
      { m: /^투자세액공제 도입/, when: '2018년 · 미국', title: '2017년 세법의 즉시 비용 처리: 투자가 늘었습니다',
        q: '감세 및 일자리법(TCJA)은 기업이 새 설비 비용의 100% 를 첫해에 공제할 수 있게 했습니다(2017년 9월 27일 이후 취득분). 투자세액공제와 같은 효과입니다. 모형에서는 투자 수요가 오른쪽으로 이동합니다. 실질 기업 투자는 2017년 초까지 1년 동안 4.2% 늘었습니다. 2018년 초까지 1년 동안은 얼마나 늘었을까요?',
        opts: ['2% 줄었습니다', '약 4% 로 같았습니다', '7.5%'], ans: 2,
        v: '모형대로 투자가 빨라졌습니다. 2018년 1분기까지 1년 동안 7.5% 늘어 차트에서 가장 높습니다.',
        chart: ch('itc', { vline: ['2017-10', '100% 즉시 공제'], marks: [['2017-01', 0, '4.2%', 'below'], ['2018-01', 0, '7.5%']], y: '실질 기업 고정투자, 전년 같은 분기 대비 %', cap: 'PNFIC1, 분기별' }),
        th: '방향은 맞았습니다. 크기는, 세금이 많이 줄어든 기업과 적게 줄어든 기업을 비교한 연구들이 이 법이 ==기업 투자를 약 11% 늘렸다==고 봅니다. 증가세는 오래가지 않았고(2019년 말 3.1%), 모형의 나머지 절반도 작동했습니다. 이 법은 법인세 수입을 약 40% 줄였고, 그만큼 정부저축이 줄어 대부자금 공급이 왼쪽으로 이동합니다. 수요의 오른쪽 이동과 반대 방향입니다.',
        src: [
          { k: '연구', d: '2024년 여름', by: 'Chodorow-Reich, Zidar & Zwick, Journal of Economic Perspectives 38(3)', t: 'Lessons from the Biggest Business Tax Cut in US History', s: '기업의 유형 자산 투자는 약 11% 늘었습니다. 장기 GDP 는 1% 미만, 노동소득은 근로자 1인당 1,000달러 미만 늘었고 법인세 수입은 40% 줄었습니다.', u: U.jep },
          { k: '뉴스', d: '2018년 4월', by: '미국 국세청(IRS, FS-2018-9)', t: 'New rules and limitations for depreciation and expensing under the Tax Cuts and Jobs Act', s: '2017년 9월 27일 이후 취득해 2023년 1월 1일 전에 사용을 시작한 적격 자산의 특별 감가상각률이 50% 에서 100% 로 올랐습니다.', u: U.irs }
        ] }
    ]
  };
  window.RW_X1 = { en, ko };
})();
