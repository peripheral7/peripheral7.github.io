(function () {
  'use strict';
  const $ = (s, r) => (r || document).querySelector(s);
  const KEY = 'econ2.mode', DK = 'econ2.dock', root = document.documentElement;
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const get = () => { try { return localStorage.getItem(KEY); } catch (e) { return null; } };
  const put = (v) => { try { localStorage.setItem(KEY, v); } catch (e) {  } };

  const FED = 'https://www.federalreserve.gov/';
  const CASES = { 29: [
    {
      m: /^Reserve ratio cut/, when: 'March 2020 · United States', title: 'The Fed cut the reserve requirement to 0%',
      q: 'In March 2020 the Fed cut the required reserve ratio to 0%. In the model, the multiplier 1/R would explode. What happened to the money multiplier (M2 ÷ monetary base) over the next month?',
      opts: ['Shot up', 'Rose a little', 'Fell'], ans: 2,
      v: 'Unlike the model, it fell — from 4.5 (Feb 2020) to 3.5 (Apr 2020).',
      chart: { k: 'mult', from: '2017-01', to: '2022-12', hl: ['2020-02', '2020-04'], vline: ['2020-03', '0% requirement'], marks: [['2020-02', 0, '4.5'], ['2020-04', 0, '3.5']], y: 'M2 ÷ monetary base', cap: 'M2SL ÷ BOGMBASE, monthly' },
      th: 'The rule was not binding. In Feb 2020 banks held ==$1.73 trillion of reserves but only $0.21 trillion was required==, so the R that matters — the share of deposits banks choose to hold as reserves — did not move when the rule went to 0%. At the same time the Fed created reserves fast (monetary base +40%, Feb → Apr), and banks kept them.',
      src: [
        { k: 'News', d: 'Mar 15, 2020', by: 'Federal Reserve', t: 'Reserve requirements cut to zero', s: 'The Board set all reserve requirement ratios to 0% from March 26, saying requirements no longer play a significant role now that it runs an "ample reserves" system.', u: FED + 'newsevents/pressreleases/monetary20200315b.htm' },
        { k: 'Research', d: '2020', by: 'Ihrig & Wolla, Federal Reserve Board', t: 'Let\'s close the gap: Revising teaching materials to reflect how the Federal Reserve implements monetary policy', s: 'Textbooks still teach the reserve-requirement and money-multiplier story, but the Fed now steers interest rates mainly through the interest it pays on reserves.', u: FED + 'econres/feds/lets-close-the-gap-revising-teaching-materials-to-reflect-how-the-federal-reserve-implements-monetary-policy.htm' }
      ]
    },
    {
      m: /^Banks hold more excess reserves/, when: '2008–2014 · United States', title: 'Banks piled up excess reserves',
      q: 'After the 2008 crisis, bank reserves grew from $46 billion to $2.8 trillion (Aug 2008 → Aug 2014) — far more than required. What happened to the money multiplier (M2 ÷ monetary base)?',
      opts: ['Rose', 'Stayed near 9', 'Fell'], ans: 2,
      v: 'As the model predicts, it fell — from 9.2 to 2.8.',
      chart: { k: 'mult', from: '2000-01', to: '2019-12', hl: ['2008-08', '2014-08'], band: ['2008-09', '2014-10'], marks: [['2008-08', 0, '9.2'], ['2014-08', 0, '2.8']], y: 'M2 ÷ monetary base', cap: 'M2SL ÷ BOGMBASE, monthly' },
      th: 'Just as the model says: when banks hold more reserves, the reserve ratio R rises and the multiplier 1/R falls. Banks held them because ==lending looked risky in the crisis and, from October 2008, the Fed paid interest on reserves==.',
      src: [
        { k: 'News', d: 'Oct 6, 2008', by: 'Federal Reserve', t: 'The Fed starts paying interest on reserves', s: 'The Board announced it would pay interest on banks\' required and excess reserves — so simply holding reserves at the Fed now earned a return.', u: FED + 'newsevents/pressreleases/monetary20081006a.htm' }
      ]
    },
    {
      m: /^Fed buys/, when: 'Nov 2008 – Oct 2014 · United States', title: 'Quantitative easing: the Fed bought trillions in bonds',
      q: 'Bond purchases (QE) raised the monetary base from $0.85 trillion to $4.08 trillion (Aug 2008 → Aug 2014). With the 2008 multiplier of 9.2, the textbook predicts M2 rises by about $30 trillion. How much did M2 actually rise?',
      opts: ['About +$30 trillion', 'About +$10 trillion', 'About +$3.7 trillion'], ans: 2,
      v: 'Far less than the model predicts: about +$3.7 trillion ($7.8T → $11.5T). The base grew ×4.8, M2 only ×1.47.',
      chart: { k: 'qe', from: '2006-01', to: '2016-12', hl: ['2008-08', '2014-08'], band: ['2008-11', '2014-10'], marks: [['2014-08', 0, '×4.8'], ['2014-08', 1, '×1.47']], names: ['Monetary base', 'M2'], y: 'Index, Aug 2008 = 100', cap: 'BOGMBASE and M2SL, monthly, Aug 2008 = 100' },
      th: 'Step one of the model worked: buying bonds added reserves dollar for dollar. Step two — banks lending the new reserves out again and again — mostly did not happen. ==The reserves stayed at the Fed as excess reserves== (see "Banks hold more excess reserves").',
      src: [
        { k: 'News', d: 'Nov 25, 2008', by: 'Federal Reserve', t: 'The Fed launches large-scale purchases of mortgage-backed securities', s: 'The start of QE1: the Fed said it would buy debt issued by Fannie Mae, Freddie Mac and the Federal Home Loan Banks, plus mortgage-backed securities they guarantee.', u: FED + 'newsevents/pressreleases/monetary20081125b.htm' },
        { k: 'Research', d: '2009', by: 'Keister & McAndrews, New York Fed Staff Report 380', t: 'Why are banks holding so many excess reserves?', s: 'The total amount of reserves is set by the Fed\'s own actions; banks as a group cannot lend it away. A huge stock of reserves does not by itself mean banks stopped lending.', u: 'https://www.newyorkfed.org/research/staff_reports/sr380.html' }
      ]
    },
    {
      m: /^Fed lends/, when: 'March 2023 · United States', title: 'Silicon Valley Bank run: banks borrow from the Fed',
      q: 'Silicon Valley Bank failed on March 10, 2023 after depositors rushed to pull their money. Other banks borrowed heavily from the Fed, and the monetary base rose $250 billion from February to March. In the model, new reserves are lent out again and again, so with a multiplier of about 4 the money supply should rise about $1 trillion. What happened to M2 from February to March?',
      opts: ['Rose about $1 trillion', 'Rose a little', 'Fell about $300 billion'], ans: 2,
      v: 'The opposite of the model: M2 fell $309 billion ($21.24 trillion → $20.93 trillion, monthly averages) and another $195 billion in April. Meanwhile discount-window loans jumped from $4.6 billion to a record $152.9 billion in one week, above the 2008 crisis peak of $110.7 billion.',
      chart: { k: 'dw', from: '2019-01-01', to: '2024-06-30', hl: ['2023-03-15'], marks: [['2020-03-25', 0, 'COVID $51B'], ['2023-03-15', 0, 'SVB $153B']], y: 'Discount-window loans, $ billion', cap: 'WLCFLPCL (primary credit), weekly' },
      th: 'The first step of the model happened: loans from the Fed added reserves and raised the monetary base. The multiplier step did not, because ==banks borrowed to pay depositors who were leaving, not to make new loans==. Deposits kept flowing out, so M2 shrank even as the base grew. The Fed acted as lender of last resort: it kept deposits — and the money supply — from collapsing, rather than expanding them.',
      src: [
        { k: 'News', d: 'Mar 12, 2023', by: 'Treasury, Federal Reserve and FDIC', t: 'Joint statement on Silicon Valley Bank and Signature Bank', s: 'All depositors of the two failed banks would be protected, and the Fed opened a new Bank Term Funding Program lending to banks for up to one year.', u: FED + 'newsevents/pressreleases/monetary20230312a.htm' }
      ]
    }
  ], 30: [
    {
      m: /^Fed doubles/, when: '2020–2022 · United States', title: 'Pandemic money surge, then a 40-year high in inflation',
      q: 'M2 grew 27% in the year to February 2021 — the fastest since records began in 1959. In the model, more money means a higher price level. When did CPI inflation peak?',
      opts: ['Right away, in 2020', 'About 4 months later (mid-2021)', 'About 16 months later (mid-2022)'], ans: 2,
      v: 'As the model predicts, prices followed the money — but more than a year later: inflation peaked in June 2022 at 9.0% (9.1% before seasonal adjustment), the highest since 1981.',
      chart: { k: 'grow', from: '2015-01', to: '2025-12', hl: ['2022-06'], marks: [['2021-02', 0, '27%'], ['2022-06', 1, '9.0%']], names: ['M2 growth', 'CPI inflation'], y: '% change from a year earlier', cap: 'M2SL and CPIAUCSL, monthly, % change from a year earlier' },
      th: 'Direction: right — ==money grew fast and prices followed, with a lag of more than a year==. Size: smaller than M × V = P × Y alone suggests. From Feb 2020 to Feb 2022 M2 rose 40% but consumer prices only 10%, because V fell: people held on to the extra money (see "Credit cards spread").',
      src: [
        { k: 'News', d: 'Jul 13, 2022', by: 'U.S. Bureau of Labor Statistics', t: 'Consumer Price Index — June 2022', s: 'The all-items CPI rose 9.1% over the 12 months to June 2022, the largest 12-month increase since 1981.', u: 'https://www.bls.gov/news.release/archives/cpi_07132022.htm' },
        { k: 'Research', d: '1995', by: 'McCandless & Weber, Minneapolis Fed Quarterly Review', t: 'Some Monetary Facts', s: 'Using up to 30 years of data for 110 countries, long-run money growth and inflation move almost one for one — the quantity theory works best over long periods.', u: 'https://www.minneapolisfed.org/research/qr/qr1931.pdf' }
      ]
    },
    {
      m: /^Fed cuts the money supply/, when: '2022–2023 · United States', title: 'M2 shrank for the first time on record',
      q: 'From March 2022 to October 2023, M2 fell 4.9% — its first decline since records began in 1959. In the model, less money means a lower price level. What happened to consumer prices (CPI)?',
      opts: ['Fell about 5%', 'Stayed about the same', 'Kept rising, about +7%'], ans: 2,
      v: 'Unlike the model, prices kept rising: +7.0%. What fell was inflation, from 9% to about 3%.',
      chart: { k: 'grow', from: '2021-01', to: '2024-12', hl: ['2022-03', '2023-10'], marks: [['2023-04', 0, '−4.7%', 'left'], ['2023-06', 1, '3.1%']], names: ['M2 growth', 'CPI inflation'], y: '% change from a year earlier', cap: 'M2SL and CPIAUCSL, monthly, % change from a year earlier' },
      th: 'The model compares long-run levels. In reality ==the 5% cut came right after a 40% rise==, so money was still far above its 2020 level and the earlier surge was still reaching prices. What the cut changed was the trend: inflation fell from 9% to about 3% — the growth rate of P, not its level.',
      src: [
        { k: 'News', d: 'May 4, 2022', by: 'Federal Reserve', t: 'Plans for reducing the size of the Federal Reserve\'s balance sheet', s: 'From June 1, 2022 the Fed began letting its bonds mature without replacing them — the reverse of quantitative easing, shrinking the monetary base.', u: FED + 'newsevents/pressreleases/monetary20220504b.htm' }
      ]
    },
    {
      m: /^Credit cards spread/, when: '1960–2026 · United States', title: 'The velocity of money is not constant',
      q: 'Between 1960 and 1997, credit cards, ATMs and money-market funds spread. In the model people then hold less money for the same spending, so V = P × Y ÷ M rises. What happened to M2 velocity?',
      opts: ['Rose', 'Stayed the same', 'Fell'], ans: 0,
      v: 'As the model predicts, it rose, from 1.82 to 2.19 (1997). But unlike the "stable V" shortcut, it then fell for two decades and hit a record low of 1.13 in 2020.',
      chart: { k: 'vel', from: '1960-01', to: '2099-12', hl: ['1960-01', '1997-07'], marks: [['1960-01', 0, '1.82'], ['1997-07', 0, '2.19'], ['2020-04', 0, '1.13']], y: 'M2 velocity = nominal GDP ÷ M2', cap: 'M2V, quarterly' },
      th: 'The direction holds — ==easier payments raised V for decades==. But the shortcut "V is stable" did not: V fell after 1997 as interest rates dropped (holding money cost less), and collapsed in 2020 when people saved instead of spending. That is why the 2020 money surge raised prices far less than M2 alone suggested.',
      src: [
        { k: 'Data', d: 'quarterly since 1959', by: 'Federal Reserve Bank of St. Louis (FRED)', t: 'Velocity of M2 Money Stock (M2V)', s: 'Velocity is nominal GDP divided by M2: how many times a year the average dollar is spent on final goods and services.', u: 'https://fred.stlouisfed.org/series/M2V' }
      ]
    },
    {
      m: /^Fed doubles/,
      cc: 'KR',
      when: '2020–2022 · Korea',
      title: 'Korea: money grew 11% a year, prices followed a year later',
      q: 'Korea’s M2 grew 11.1% in 2020 and 11.4% in 2021 (annual averages) — about 24% in two years. In the model, more money means a higher price level. How much did consumer prices rise in 2021?',
      opts: ['About 24%','About 11%','Only 2.5%'],
      ans: 2,
      v: 'Prices followed the money as in the model, but late and much less: only 2.5% in 2021. They jumped a year later: 5.1% in 2022, the highest since 1998, peaking at 6.3% (July 2022, from a year earlier).',
      chart: {k: 'kr_money',from: '2018-01',to: '2023-12',hl: ['2021-01', '2021-12'],marks: [['2020-07',0,'12.3%'],['2022-07',1,'6.3%','left']],names: ['M2 growth','CPI inflation'],y: '% change from a year earlier',cap: 'M2 average balance (161Y006) and CPI (901Y009), monthly',src: 'ecos'},
      th: 'Direction: right — money grew fast and prices followed, a year later. Size: much smaller. M2 rose about 24% from 2019 to 2021, but consumer prices only 7.7% from 2020 to 2022. M × V = P × Y explains the gap: V (nominal GDP ÷ M2) fell from 0.78 in 2019 to 0.69 in 2021, because ==households and firms held the extra money instead of spending it==.',
      src: [{k: 'News',d: 'Dec 30, 2022',by: 'Statistics Korea',t: 'Consumer Price Index in December 2022',s: 'Consumer prices in 2022 were 5.1 percent higher than in 2021; December was up 5.0 percent from a year earlier.',u: 'https://mods.go.kr/board.es?mid=a20109020000&bid=11751&act=view&list_no=422841&tag=&nPage=5&ref_bid='},{k: 'Data',d: 'monthly and annual',by: 'Bank of Korea, ECOS',t: 'Economic Statistics System',s: 'M2 average balance (161Y006), consumer price index (901Y009) and nominal GDP (200Y101): the chart, and V = nominal GDP ÷ M2.',u: 'https://ecos.bok.or.kr/'}]
    }
  ], 33: [
  {
    m: /^Stock market crash/, when: '2022 · United States', title: 'The 2022 stock slide: the Nasdaq lost a third, consumers kept spending',
    q: 'From its peak close on November 19, 2021 to the end of 2022 the Nasdaq index fell 35% (16,057 → 10,466). In the model, lower stock prices cut household wealth, so consumption falls and AD shifts left. What happened to real consumer spending from November 2021 to December 2022?',
    opts: ['Fell about 5%', 'Rose about 1%', 'Rose about 8%'], ans: 1,
    v: 'Unlike the model, spending did not fall: it rose 1.1% (15,118 → 15,279 billion inflation-adjusted dollars, annual rate). Households saved less instead — the saving rate fell from 6.9% to 2.4% (June 2022).',
    chart: { k: 'c33_stock22', from: '2021-01', to: '2023-12', hl: ['2021-11', '2022-12'], marks: [['2022-10', 0, '−32%', 'below'], ['2022-12', 1, '+1.1%']], names: ['Nasdaq', 'Real consumer spending'], y: 'Index, Nov 2021 = 100', cap: 'NASDAQCOM (monthly average of daily closes) and PCEC96, monthly, Nov 2021 = 100' },
    th: 'The wealth effect exists, but in 2022 something bigger pushed the other way: ==households were sitting on extra savings built up from pandemic transfers, and jobs were plentiful==. Fed economists put those excess savings at about $2.3 trillion at their 2021 peak, and households still held most of them in mid-2022. So the stock slide trimmed spending growth rather than reversing it. Stocks are also owned mostly by richer households, who spend a small share of a change in wealth.',
    src: [
      { k: 'Research', d: 'Oct 21, 2022', by: 'Aladangady, Cho, Feiveson & Pinto, FEDS Notes (Federal Reserve Board)', t: 'Excess Savings during the COVID-19 Pandemic', s: 'Record government transfers raised household income while social distancing held spending down, leaving households with savings far above the pre-pandemic trend.', u: 'https://www.federalreserve.gov/econres/notes/feds-notes/excess-savings-during-the-covid-19-pandemic-20221021.html' },
      { k: 'Data', d: 'monthly since 1959', by: 'Federal Reserve Bank of St. Louis (FRED)', t: 'Personal Saving Rate (PSAVERT)', s: 'Saving as a share of disposable income: 6.9% in November 2021, 2.4% in June 2022.', u: 'https://fred.stlouisfed.org/series/PSAVERT' }
    ]
  },
  {
    m: /^Income tax cut/, when: 'March 2021 · United States', title: '$1,400 relief checks: income jumped 23%, spending rose 4%',
    q: 'In March 2021 the American Rescue Plan sent most Americans a $1,400 payment. Real disposable income jumped 22.8% from February to March. In the model, higher disposable income raises consumption. How much did real consumer spending rise that month?',
    opts: ['About 23%', 'About 4%', 'It fell'], ans: 1,
    v: 'Spending rose as the model predicts, but far less than income: +4.3%. The saving rate doubled from 13.0% to 26.2%, and income fell back 15.1% in April once the checks had gone out.',
    chart: { k: 'c33_check21', from: '2020-07', to: '2021-12', hl: ['2021-03'], marks: [['2021-03', 0, '+22.8%', 'side'], ['2021-03', 1, '+4.3%', 'below']], names: ['Disposable income', 'Consumer spending'], y: '% change from the previous month', cap: 'DSPIC96 and PCEC96, monthly, % change from the previous month' },
    th: 'Direction right, size far smaller. A one-time check raises income for a month, not for a lifetime, so ==most of it was saved or used to pay down debt at first==. Part of the 4.3% also came from reopening as vaccines spread. Using household survey data, Parker, Schild, Erhard and Johnson found that people spent only about 10% of the first (2020) payments on nondurable goods and services within three months, and even less of the later rounds — less than after the 2001 and 2008 rebates. The saved money did not vanish: it financed spending in 2022 (see "Stock market crash").',
    src: [
      { k: 'Research', d: '2022 (Brookings Papers on Economic Activity)', by: 'Parker, Schild, Erhard & Johnson, NBER Working Paper 30596', t: 'Economic Impact Payments and Household Spending During the Pandemic', s: 'Across the three rounds of payments, households spent less in the first months than after the 2001 and 2008 rebates; households with little cash on hand spent more.', u: 'https://www.nber.org/papers/w30596' },
      { k: 'Data', d: 'monthly since 1959', by: 'Federal Reserve Bank of St. Louis (FRED)', t: 'Real Disposable Personal Income (DSPIC96)', s: 'Income after taxes and transfers, adjusted for inflation; the spikes in January and March 2021 are the $600 and $1,400 payments.', u: 'https://fred.stlouisfed.org/series/DSPIC96' }
    ]
  },
  {
    m: /^Government purchases rise/, when: '2023 · United States', title: 'Government spending kept growing — and the predicted recession never came',
    q: 'In 2023 real government purchases (federal, state and local) grew 5.5% (2022 Q4 → 2023 Q4), while the Fed raised its policy rate above 5%. In March 2023 the Fed staff forecast a mild recession starting later that year. In the model, higher government purchases shift AD right. What happened to real GDP in 2023 (Q4 to Q4)?',
    opts: ['Fell about 1% (recession)', 'Grew about 1%', 'Grew about 3.4%'], ans: 2,
    v: 'As the model predicts, output kept growing: real GDP rose 3.4% (2022 Q4 → 2023 Q4), and unemployment stayed between 3.4% and 3.9% all year.',
    chart: { k: 'c33_gov23', from: '2022-01', to: '2025-10', hl: ['2022-10', '2023-10'], marks: [['2023-10', 0, '5.5%'], ['2023-10', 1, '3.4%', 'below']], names: ['Gov. purchases', 'Real GDP'], y: '% change from a year earlier', cap: 'GCEC1 (real government consumption expenditures and gross investment) and GDPC1, quarterly, % change from a year earlier' },
    th: 'A clear recent match. ==State and local governments spent pandemic aid and strong tax revenue (+6.5%), and federal purchases grew 3.8%== — together adding roughly 0.9 percentage point to GDP growth just as tight money was pushing AD the other way. Government was not the only support: households were still spending their pandemic savings. By July 2023 the Fed staff had dropped its recession forecast.',
    src: [
      { k: 'News', d: 'Apr 12, 2023', by: 'Federal Reserve (FOMC minutes, March 21–22 meeting)', t: 'Minutes of the Federal Open Market Committee, March 21–22, 2023', s: 'Given the banking stress, the staff projected a mild recession starting later in 2023, followed by a recovery over the next two years.', u: 'https://www.federalreserve.gov/monetarypolicy/fomcminutes20230322.htm' },
      { k: 'News', d: 'Aug 16, 2023', by: 'Federal Reserve (FOMC minutes, July 25–26 meeting)', t: 'Minutes of the Federal Open Market Committee, July 25–26, 2023', s: 'With spending and jobs stronger than expected, the staff no longer forecast a recession.', u: 'https://www.federalreserve.gov/monetarypolicy/fomcminutes20230726.htm' }
    ]
  },
  {
    m: /^Turmoil abroad/, when: '2014–2016 · United States', title: 'The strong dollar: exports stalled while imports kept growing',
    q: 'From June 2014 to March 2015 the broad trade-weighted dollar index rose 14%. In the model, a stronger dollar makes U.S. goods dearer abroad, so net exports fall and AD shifts left. How much did real U.S. exports grow from 2014 Q3 to 2016 Q3?',
    opts: ['They fell about 5%', 'They barely grew: +1.5%', 'They rose about 10%'], ans: 1,
    v: 'As the model predicts, net exports weakened: real exports rose only 1.5% (2,288 to 2,321 billion inflation-adjusted dollars), while real imports rose 6.8% (2,623 to 2,801).',
    chart: { k: 'c33_nx', from: '2012-01', to: '2017-10', hl: ['2014-07', '2016-07'], vline: ['2014-07', 'Dollar rises'], marks: [['2015-10', 0, '−1.5%', 'left'], ['2015-01', 1, '6.7%', 'below']], names: ['Real exports', 'Real imports'], y: '% change from a year earlier', cap: 'EXPGSC1 and IMPGSC1, quarterly, % change from a year earlier; dollar: DTWEXBGS' },
    th: 'The direction is right: ==exports stalled and imports kept growing==, so net exports dragged on GDP. A Fed Vice Chairman estimated that net exports lowered GDP growth by almost ¾ of a percentage point over the year to late 2015, close to what the Fed\'s model predicted. Two things the simple model hides: GDP still grew 4.3% over those two years, since other parts of demand kept growing; and the trade deficit measured in dollars hardly changed (−$489 billion in 2014 Q3, −$481 billion in 2016 Q3), partly because a stronger dollar lowers the dollar price of each import.',
    src: [
      { k: 'News', d: 'Nov 12, 2015', by: 'Stanley Fischer, Federal Reserve Vice Chairman', t: 'The Transmission of Exchange Rate Changes to Output and Inflation', s: 'A stronger dollar raises the foreign price of U.S. goods and lowers exports; the effect on imports is weaker, so net exports fall and GDP is pushed down.', u: 'https://www.federalreserve.gov/newsevents/speech/fischer20151112a.htm' },
      { k: 'Data', d: 'daily since 2006', by: 'Federal Reserve Bank of St. Louis (FRED)', t: 'Nominal Broad U.S. Dollar Index (DTWEXBGS)', s: 'A trade-weighted average of the dollar against the currencies of major U.S. trading partners; higher means a stronger dollar.', u: 'https://fred.stlouisfed.org/series/DTWEXBGS' }
    ]
  },
  {
    m: /^Oil price spike/, when: '2022 · United States', title: 'The 2022 energy shock: inflation hit 9%, unemployment stayed at 3.5%',
    q: 'After Russia invaded Ukraine on February 24, 2022, crude oil rose from $72 (December 2021) to $115 a barrel (June 2022). In the model, an oil shock shifts SRAS left: prices rise and output falls, so unemployment rises (stagflation). What happened in 2022?',
    opts: ['Inflation rose to 9%, unemployment rose to about 6%', 'Inflation rose to 9%, unemployment stayed at 3.5–3.7%', 'Inflation fell, unemployment rose'], ans: 1,
    v: 'Only half like the model: CPI inflation peaked at 9.0% (June 2022), but unemployment stayed between 3.5% and 3.7% from March to December. Real GDP dipped only in 2022 Q1 (−1.0% at an annual rate).',
    chart: { k: 'c33_oil22', from: '2021-01', to: '2024-12', hl: ['2022-03', '2022-12'], vline: ['2022-02', 'Invasion'], marks: [['2022-06', 0, '9.0%'], ['2022-12', 1, '3.5%', 'below']], names: ['CPI inflation', 'Unemployment rate'], y: '% (inflation: change from a year earlier)', cap: 'CPIAUCSL and UNRATE, monthly; oil price: WTISPLC' },
    th: 'The price half fits: ==energy and food price shocks plus shortages drove most of the inflation surge==, as Bernanke and Blanchard found. The output half did not, because SRAS was not the only curve moving: AD was still strong (pandemic savings, reopening, record job openings), so firms kept hiring. The U.S. had also become a net petroleum exporter in 2020, so dearer oil raised incomes in oil-producing states as well as costs elsewhere. Compare the 1973–74 oil shock, when unemployment rose to 9.0%.',
    src: [
      { k: 'Research', d: 'June 2023', by: 'Bernanke & Blanchard, NBER Working Paper 31417', t: 'What Caused the U.S. Pandemic-Era Inflation?', s: 'Most of the 2021–22 surge came from price shocks — energy, food and shortages in some sectors — rather than an overheated labor market; tight labor markets matter more for how long inflation lasts.', u: 'https://www.nber.org/papers/w31417' },
      { k: 'Data', d: 'updated yearly', by: 'U.S. Energy Information Administration', t: 'Oil and petroleum products explained: imports and exports', s: 'In 2020 the U.S. exported more petroleum than it imported over a full year, for the first time since at least 1949.', u: 'https://www.eia.gov/energyexplained/oil-and-petroleum-products/imports-and-exports.php' }
    ]
  },
  {
    m: /^Technological progress/, when: '2023–2025 · United States', title: 'Productivity sped up — and inflation came down without a recession',
    q: 'From the end of 2022 to the end of 2025, U.S. output per hour in the business sector grew 2.8% a year, almost twice the 1.5% pace of 2007–2019. In the model, higher productivity shifts SRAS (and LRAS) right: more output at lower prices. Unemployment stayed between 3.4% and 4.5%. What did inflation do?',
    opts: ['Climbed above 6%', 'Fell from 6.4% to about 3%', 'Turned negative (deflation)'], ans: 1,
    v: 'As the model predicts, prices rose more slowly while output kept growing: CPI inflation fell from 6.4% (December 2022) to 2.9% (December 2024) and 2.7% (December 2025), with no recession.',
    chart: { k: 'c33_tech23', from: '2021-01', to: '2026-04', hl: ['2022-10', '2025-10'], marks: [['2023-10', 0, '3.5%'], ['2022-04', 1, '8.6%']], names: ['Productivity growth', 'CPI inflation'], y: '% change from a year earlier', cap: 'OPHNFB (output per hour, nonfarm business) and CPIAUCSL (quarterly average), quarterly, % change from a year earlier' },
    th: 'The direction fits: ==faster productivity growth let output grow while inflation fell== — the "soft landing" many forecasters doubted. Two cautions. The cause is not clearly new technology: San Francisco Fed economists find that much of the swing is the usual cycle (productivity jumps in a recession and falls back), and the 2023–24 gains partly made up for the 2022 drop (−2.1%); AI was still too new to show up much. And inflation also fell because energy prices dropped and supply chains healed, alongside the Fed’s rate increases.',
    src: [
      { k: 'Research', d: 'Nov 25, 2024', by: 'Fernald, Li, Meisenbacher & Yalcin, FRBSF Economic Letter 2024-31', t: 'Productivity During and Since the Pandemic', s: 'Productivity rose sharply in 2020, fell back to its slow pre-pandemic trend as the economy recovered, and by mid-2024 was only a little above that trend.', u: 'https://www.frbsf.org/wp-content/uploads/el2024-31.pdf' },
      { k: 'Data', d: 'quarterly since 1947', by: 'Federal Reserve Bank of St. Louis (FRED)', t: 'Nonfarm Business Sector: Real Output Per Hour of All Persons (OPHNFB)', s: 'An index of how much output the business sector produces per hour worked.', u: 'https://fred.stlouisfed.org/series/OPHNFB' }
    ]
  }
], '28w': [
    {
      m: /^Wage above equilibrium/, when: 'April 2024 · California', title: 'California’s $20 fast-food wage: a big raise, a small change in jobs',
      q: 'On April 1, 2024 California set a $20 minimum wage for workers at large fast-food chains, up from the $16 state minimum — a 25% jump. In the model a wage above equilibrium cuts employment, and a raise this large should cut it a lot. What have studies found for fast-food employment, compared with places without the raise?',
      opts: ['A drop of about 15–20%', 'Between no change and about −3%', 'A rise of about 10%'], ans: 1,
      v: 'Much smaller than the model suggests for a 25% raise: a Berkeley study found no job loss, and an NBER study found about 1.5–3% fewer jobs after one year. The debate is over a few percent, not a collapse.',
      th: 'Direction: the NBER estimate points the way the model predicts, the Berkeley one does not, but both find ==a small employment change next to an 18% rise in average pay==. Employers adjusted in other ways: menu prices rose about 3.7% once (about 15 cents on a $4 burger). Labor is only about 30% of a fast-food restaurant’s costs, so a big wage rise is a smaller cost shock — in the model, labor demand here looks steep (inelastic).',
      src: [
        { k: 'Research', d: 'Sept 2024', by: 'Reich & Sosinskiy, UC Berkeley IRLE', t: 'New study analyzes impact of California’s $20 minimum wage for fast food workers', s: 'Average pay of non-managerial fast-food workers rose about 18%, employment was not adversely affected, and prices rose about 3.7% one time.', u: 'https://irle.berkeley.edu/publications/press-release/new-study-analyzes-impact-of-californias-20-minimum-wage-for-fast-food-workers' },
        { k: 'Research', d: 'July 2025 (revised)', by: 'Clemens, Edwards, Meer & Nguyen, NBER Working Paper 34033', t: 'Employment Effects of California’s Fast Food Minimum Wage: Evidence from the QCEW and QWI', s: 'Relative to a counterfactual built from the rest of the country, California fast-food employment was about 3% (QCEW) and 1.5% (QWI) lower after one year, and about 3.5% lower after two.', u: 'https://www.nber.org/papers/w34033' }
      ]
    },
    {
      m: /^Wage above equilibrium/,
      cc: 'KR',
      when: '2018 · Korea',
      title: 'Korea: the minimum wage rose 16.4% — low-wage industries shed jobs',
      q: 'In January 2018 Korea raised its minimum wage 16.4%, from 6,470 to 7,530 won an hour — the largest rise in 17 years. In the model, a wage above equilibrium cuts employment. Total employment still rose in 2018, by 97,000. What happened to employment in accommodation & food services and in wholesale & retail, where many minimum-wage workers work?',
      opts: ['It rose with total employment', 'It hardly changed', 'It fell by 117,000 together'],
      ans: 2,
      v: 'As the model predicts for these industries, employment fell: accommodation & food −45,000 and wholesale & retail −72,000 from 2017. Total employment grew by only 97,000, the smallest rise since 2009.',
      chart: {k: 'kr_minwage',from: '2017-01',to: '2019-12',hl: ['2018-01', '2018-12'],band: ['2018-01', '2018-12'],marks: [['2018-10',0,'−97k','side'],['2018-08',1,'−123k','left']],names: ['Accommodation & food','Wholesale & retail'],y: 'Change in employment from a year earlier, thousands',cap: 'Economically Active Population Survey (901Y027), employed by industry, not seasonally adjusted, monthly',src: 'ecos'},
      th: 'Direction: as the model predicts, ==employment fell in the industries where minimum-wage jobs are concentrated==. The cause is harder to pin down. Accommodation & food jobs were already falling from mid-2017, before the rise; weak consumer demand and self-service kiosks hit the same industries; and in 2019, after a further 10.9% rise to 8,350 won, accommodation & food employment grew again (+60,000). Studies of 2018 disagree on how much of the loss the minimum wage caused.',
      src: [{k: 'Data',d: 'monthly and annual',by: 'Bank of Korea, ECOS',t: 'Economic Statistics System',s: 'Economically Active Population Survey (901Y027): employed by industry — the chart, and annual totals (2017 26.725 million, 2018 26.822 million).',u: 'https://ecos.bok.or.kr/'},{k: 'Data',d: '2017–2019',by: 'Minimum Wage Commission',t: 'Minimum wage by year',s: 'Hourly minimum wage: 6,470 won (2017), 7,530 won (2018, +16.4%), 8,350 won (2019, +10.9%).',u: 'https://www.minimumwage.go.kr/'}]
    },
    {
      m: /^Labor demand falls/, when: 'March – May 2020 · United States', title: 'COVID-19: labor demand collapsed, but average wages rose',
      q: 'Between March and April 2020 U.S. payroll employment fell by about 20.5 million, and the unemployment rate jumped from 3.5% (Feb) to 14.8% (Apr). In the model the wage is stuck at W_E in the short run, then falls. What happened to average hourly earnings (production and nonsupervisory workers) compared with a year earlier?',
      opts: ['Rose by almost 8%', 'Stayed about the same', 'Fell by about 5%'], ans: 0,
      v: 'Unlike the model, they rose: $25.14 in April 2020 versus $23.33 in April 2019, +7.8% (it was +3.6% in February).',
      chart: { k: 'c28_covid', from: '2019-01', to: '2021-12', hl: ['2020-04'], marks: [['2020-04', 0, '14.8%'], ['2020-04', 1, '+7.8%', 'below']], names: ['Unemployment rate', 'Hourly earnings'], y: '% (earnings: change from a year earlier)', cap: 'UNRATE and AHETPI (% change from a year earlier), monthly' },
      th: 'Stage 1 fits: demand fell and unemployment jumped while firms did not cut wages. Stage 2 (the wage falls to a new equilibrium) did not appear. The average rose because, as BLS noted, ==the jobs lost were mostly low-paid, so the ones left were higher paid== — a composition effect. Also 18.1 million of the unemployed said they were on temporary layoff, expecting to be recalled, so this looked more like a pause than a permanent shift of D.',
      src: [
        { k: 'News', d: 'May 8, 2020', by: 'U.S. Bureau of Labor Statistics', t: 'The Employment Situation — April 2020', s: 'Payrolls dropped by 20.5 million in April and the number on temporary layoff rose about ten-fold; BLS said the rise in average earnings largely reflects job loss among lower-paid workers.', u: 'https://www.bls.gov/news.release/archives/empsit_05082020.htm' },
        { k: 'Data', d: 'monthly since 1964', by: 'Federal Reserve Bank of St. Louis (FRED)', t: 'Average Hourly Earnings of Production and Nonsupervisory Employees, Total Private (AHETPI)', s: 'The series used in the chart, collected by BLS from employers\' payroll records.', u: 'https://fred.stlouisfed.org/series/AHETPI' }
      ]
    }
  ], '28u': [
    {
      m: /^Laid off, searching/, when: '2007–2010 · United States', title: 'Looking for work took far longer in the Great Recession',
      q: 'In the model a laid-off worker who searches counts as unemployed until a job is found. In November 2007 the median unemployed person had been looking for 8.6 weeks. By June 2010, how long was the median spell?',
      opts: ['About 12 weeks', 'About 25 weeks', 'About 17 weeks'], ans: 1,
      v: 'Far longer than the model\'s "short stop between jobs": about 25 weeks (25.2), nearly three times as long as in 2007.',
      chart: { k: 'c28_dur', from: '2004-01', to: '2016-12', hl: ['2007-11', '2010-06'], marks: [['2007-11', 0, '8.6 wks', 'left'], ['2010-06', 0, '25.2 wks'], ['2009-10', 1, '10.0%', 'below']], names: ['Median weeks', 'Unemployment rate'], y: 'Weeks / percent', cap: 'UEMPMED (median duration of unemployment, weeks) and UNRATE, monthly' },
      th: 'Direction is right: a laid-off searcher is counted as unemployed. But the model treats this as a short stop between jobs. ==In 2010 searching often lasted half a year==, and the duration kept rising for months after the unemployment rate peaked (10.0% in Oct 2009). In April 2010 the long-term unemployed (27 weeks or more) made up 45.5% of all unemployed, a record share in the BLS data.',
      src: [
        { k: 'Research', d: '2018', by: 'U.S. Bureau of Labor Statistics, Monthly Labor Review', t: 'Great Recession, great recovery? Trends from the Current Population Survey', s: 'Median unemployment duration rose from 8.6 weeks in Nov 2007 to 25.2 weeks in June 2010, and long-term unemployment was 45.5 percent of the unemployed in April 2010.', u: 'https://www.bls.gov/opub/mlr/2018/article/great-recession-great-recovery.htm' },
        { k: 'Data', d: 'monthly since 1967', by: 'Federal Reserve Bank of St. Louis (FRED)', t: 'Median Duration of Unemployment (UEMPMED)', s: 'The series used in the chart: the middle value of how long unemployed people have been looking, in weeks.', u: 'https://fred.stlouisfed.org/series/UEMPMED' }
      ]
    },
    {
      m: /^Laid off, gives up searching/, when: 'February – April 2020 · United States', title: 'Millions left the labor force in the COVID-19 shock',
      q: 'The model says a laid-off worker who stops searching leaves the labor force, so participation falls and the unemployment rate rises less. From February to April 2020 the unemployment rate rose from 3.5% to 14.8%. By how many percentage points did the labor force participation rate fall (63.3% in Feb)?',
      opts: ['About 0.5 points', 'About 1.5 points', 'About 3.2 points'], ans: 2,
      v: 'As the model describes, participation fell — by 3.2 points, to 60.1% — about 6.4 million people left the labor force from March to April.',
      chart: { k: 'c28_lfp', from: '2020-01', to: '2022-12', hl: ['2020-02', '2020-04'], marks: [['2020-04', 0, '−3.2', 'below'], ['2020-04', 1, '+11.3']], names: ['Participation', 'Unemployment rate'], y: 'Change since Feb 2020, percentage points', cap: 'CIVPART and UNRATE, monthly, change from Feb 2020' },
      th: 'The flow is real: people who stop looking drop out of the labor force, which keeps the official rate from rising even more. But ==the label "gives up" fits only a few of them==. BLS counted 574,000 discouraged workers in April, against 9.9 million people outside the labor force who said they wanted a job. By definition none of them had searched in the last 4 weeks, so none counted as unemployed.',
      src: [
        { k: 'News', d: 'May 8, 2020', by: 'U.S. Bureau of Labor Statistics', t: 'The Employment Situation — April 2020', s: 'Reports the drop in participation, 9.9 million people not in the labor force who wanted a job, and 2.3 million marginally attached.', u: 'https://www.bls.gov/news.release/archives/empsit_05082020.htm' },
        { k: 'Data', d: 'Current Population Survey definitions', by: 'U.S. Bureau of Labor Statistics', t: 'Concepts and definitions: discouraged workers and people who want a job now', s: 'Explains that people who want a job now but have not searched in 4 weeks are outside the labor force, and that discouraged workers are a subset of them.', u: 'https://www.bls.gov/cps/definitions.htm' }
      ]
    },
    {
      m: /^Discouraged workers/, when: 'April 2020 · United States', title: 'The official rate vs the broadest measure (U-6)',
      q: 'The model shows how recounting people between "unemployed" and "not in the labor force" changes the official unemployment rate (U-3). BLS also publishes U-6, which adds people who want a job but stopped searching, plus part-timers who want full-time work. In April 2020 U-3 was 14.8%. What was U-6?',
      opts: ['About 23%', 'About 19%', 'About 16%'], ans: 0,
      v: 'As the model shows, the counting rule matters: U-6 was 22.9%, 8.1 points above the official rate that month.',
      chart: { k: 'c28_u6', from: '2015-01', to: '2024-12', hl: ['2020-04'], marks: [['2020-04', 1, '22.9%'], ['2020-04', 0, '14.8%', 'below']], names: ['U-3 (official)', 'U-6 (broadest)'], y: '% of labor force', cap: 'UNRATE and U6RATE, monthly' },
      th: 'The model is right that the rule for who counts as unemployed changes the rate — U-6 is a different rule. It adds the marginally attached (2.3 million) and people working part time for economic reasons (10.9 million) in April 2020. The gap is large even in normal times: ==in Feb 2020 U-3 was 3.5% and U-6 7.0%, twice as high==. So the official rate counts active searchers; it is not a full measure of slack.',
      src: [
        { k: 'Data', d: 'Current Population Survey definitions', by: 'U.S. Bureau of Labor Statistics', t: 'Concepts and definitions: alternative measures of labor underutilization (U-1 to U-6)', s: 'U-3 is the official rate; U-6 is the broadest, adding groups that the official rate leaves out.', u: 'https://www.bls.gov/cps/definitions.htm' },
        { k: 'News', d: 'May 8, 2020', by: 'U.S. Bureau of Labor Statistics', t: 'The Employment Situation — April 2020', s: 'Gives the April 2020 counts of marginally attached workers and people working part time for economic reasons, and defines U-6.', u: 'https://www.bls.gov/news.release/archives/empsit_05082020.htm' }
      ]
    },
    {
      m: /^Laid off, gives up searching/,
      cc: 'KR',
      when: 'April 2020 · Korea',
      title: 'Korea: 476,000 fewer jobs, yet the unemployment rate fell',
      q: 'In April 2020 the COVID-19 shock left Korea with 476,000 fewer employed people than a year earlier. In the model, laid-off workers who keep searching count as unemployed; those who stop searching leave the labor force. The unemployment rate was 4.4% in April 2019. What was it in April 2020?',
      opts: ['About 6%','About 5%','4.2%, lower than a year earlier'],
      ans: 2,
      v: 'Just as the model\'s "stop searching" flow implies, the rate did not rise: it fell to 4.2%, down 0.2 points. The number of unemployed fell by 73,000, while the population outside the labor force rose by 831,000.',
      chart: {k: 'kr_jobs',from: '2019-01',to: '2021-12',hl: ['2020-04'],marks: [['2020-04',1,'+831k'],['2020-04',0,'−73k','below']],names: ['Unemployed','Not in labor force'],y: 'Change from a year earlier, thousands',cap: 'Economically Active Population Survey (901Y027), not seasonally adjusted, monthly',src: 'ecos'},
      th: 'The flow in the model is real, and in Korea it dominated: ==the people who lost work mostly did not search, so they were counted outside the labor force, not as unemployed==. That is why the unemployment rate fell while jobs disappeared. The employment rate (59.4%, down 1.4 points) and the participation rate (62.0%, down 1.6 points) showed the shock; the unemployment rate did not.',
      src: [{k: 'News',d: 'May 13, 2020',by: 'Statistics Korea',t: 'Economically Active Population Survey in April 2020',s: 'Employment fell by 476,000 from a year earlier; the unemployment rate was 4.2%, down 0.2 points; the economically inactive population rose by 831,000.',u: 'https://mods.go.kr/board.es?mid=a20105020000&bid=11732&act=view&list_no=382428&tag=&nPage=8&ref_bid='}]
    }
  ], 35: [
    {
      m: /^Money supply up/, when: '1961–1970 · United States', title: 'The 1960s: unemployment fell to 3.4% as inflation climbed',
      q: 'In the 1960s monetary and fiscal policy kept aggregate demand growing fast. Unemployment fell from 6.0% (December 1961) to 3.4% (December 1968). In the model, higher AD moves the economy up along the SRPC. CPI inflation was 0.7% in December 1961. What was it in December 1968?',
      opts: ['Still about 0.7%', 'About 2%', '4.7%'], ans: 2,
      v: 'As the model predicts, lower unemployment came with higher inflation: 0.7% → 4.7%. Then the trade-off got worse: in December 1970 unemployment was back at 6.1%, but inflation was 5.6%.',
      chart: { k: 'c35_great', from: '1961-01', to: '1971-12', hl: ['1961-12', '1968-12'], marks: [['1961-12', 0, '0.7%', 'below'], ['1968-12', 0, '4.7%', 'left'], ['1968-12', 1, '3.4%', 'below'], ['1970-12', 1, '6.1%']], names: ['CPI inflation', 'Unemployment rate'], y: '% (inflation: change from a year earlier)', cap: 'CPIAUCSL (% change from a year earlier) and UNRATE, monthly' },
      th: 'Short run: a movement up along the SRPC, as in the model. Long run: also as the model says. ==Once people came to expect higher inflation, the SRPC shifted right==: in 1970 unemployment was as high as in 1961, with inflation about five points higher. Friedman and Phelps had warned of exactly this in the late 1960s: there is no permanent trade-off between inflation and unemployment.',
      src: [
        { k: 'Research', d: 'Nov 22, 2013', by: 'Michael Bryan, Federal Reserve History', t: 'The Great Inflation', s: 'In the 1960s policymakers believed in a stable Phillips-curve trade-off and aimed for low unemployment. Phelps and Friedman warned that expectations would shift the curve, and inflation and unemployment then rose together.', u: 'https://www.federalreservehistory.org/essays/great-inflation' },
        { k: 'Data', d: 'monthly since 1948', by: 'Federal Reserve Bank of St. Louis (FRED)', t: 'Unemployment Rate (UNRATE)', s: 'The unemployment series used in the chart: 6.0% in December 1961, 3.4% from September 1968 to May 1969, 6.1% in December 1970.', u: 'https://fred.stlouisfed.org/series/UNRATE' }
      ]
    },
    {
      m: /^Tight money · disinflation/, when: '1979–1984 · United States', title: 'The Volcker disinflation: inflation fell 10 points, unemployment reached 10.8%',
      q: 'In October 1979 the Fed under Paul Volcker began to tighten money sharply. CPI inflation peaked at 14.6% (March 1980) and was down to 3.8% by December 1982. In the model, tight money moves the economy down along the SRPC: lower inflation, higher unemployment. Unemployment was 6.0% in October 1979. How high did it go?',
      opts: ['About 6.5%', 'About 8%', '10.8%'], ans: 2,
      v: 'As the model predicts, the disinflation was costly: unemployment reached 10.8% (November and December 1982), almost five points higher. (The 14.6% is seasonally adjusted; 14.8% before adjustment.)',
      chart: { k: 'c35_volcker', from: '1978-01', to: '1986-12', hl: ['1979-10', '1982-12'], marks: [['1980-03', 0, '14.6%'], ['1982-12', 1, '10.8%'], ['1982-12', 0, '3.8%', 'below']], names: ['CPI inflation', 'Unemployment rate'], y: '% (inflation: change from a year earlier)', cap: 'CPIAUCSL (% change from a year earlier) and UNRATE, monthly' },
      th: 'Both halves of the model appear. Short run: down along the SRPC — inflation fell about 10 points while unemployment rose almost 5. Long run: ==as expected inflation came down, the SRPC shifted left==, so unemployment could fall back (7.3% in December 1984) with inflation staying near 4%. It was not the costless "credible disinflation": people did not believe the Fed at first, so expectations fell slowly and the sacrifice was large.',
      src: [
        { k: 'Research', d: 'Nov 22, 2013', by: 'Bill Medley, Federal Reserve History', t: 'Volcker\'s Announcement of Anti-Inflation Measures', s: 'On October 6, 1979 the FOMC switched from targeting the federal funds rate to targeting bank reserves. The funds rate reached a record 20% in late 1980, a deep recession followed, and the Fed\'s credibility was restored.', u: 'https://www.federalreservehistory.org/essays/anti-inflation-measures' },
        { k: 'Research', d: 'Nov 22, 2013', by: 'Tim Sablik, Federal Reserve History', t: 'Recession of 1981–82', s: 'Tight money used to break inflation produced the worst downturn since the Great Depression up to that time; unemployment reached nearly 11% in late 1982.', u: 'https://www.federalreservehistory.org/essays/recession-of-1981-82' }
      ]
    },
    {
      lab: '1973 · U.S.', m: /^Oil price spike/, when: '1973–1975 · United States', title: 'The 1973 oil embargo: the first stagflation',
      q: 'On October 6, 1973 war broke out between Israel and its Arab neighbors. When the United States resupplied Israel, Arab oil producers cut off oil sales to the U.S. on October 19, and the price of oil rose from $2.90 a barrel to $11.65 by January 1974. In the model, an oil shock shifts the SRPC right. In October 1973 CPI inflation was 8.1% and unemployment 4.6%. What happened next?',
      opts: ['Inflation rose, unemployment fell', 'Both rose: inflation to 12.2%, unemployment to 9.0%', 'Inflation fell, unemployment rose'], ans: 1,
      v: 'As the model predicts, both rose: inflation reached 12.2% (November 1974) and unemployment 9.0% (May 1975).',
      chart: { k: 'c33_oil', from: '1972-01', to: '1977-12', hl: ['1973-10', '1975-05'], marks: [['1974-11', 0, '12.2%'], ['1975-05', 1, '9.0%', 'below']], names: ['CPI inflation', 'Unemployment rate'], y: '% (inflation: change from a year earlier)', cap: 'CPIAUCSL (% change from a year earlier) and UNRATE, monthly' },
      th: 'This is the event that gave the textbook its supply-shock case: ==higher inflation and higher unemployment at the same time==, which no movement along a single SRPC can produce. Until then policymakers had thought in terms of one stable trade-off. It also showed that a foreign-policy decision by a group of oil producers could move prices and jobs across the world. The policy dilemma was real: fighting inflation would raise unemployment further, fighting unemployment would raise inflation further. Even in December 1976 inflation was 5.0% with unemployment at 7.8%.',
      src: [
        { k: 'Research', d: 'undated', by: 'Office of the Historian, U.S. Department of State', t: 'Oil Embargo, 1973–1974', s: 'Arab members of OPEC imposed the embargo during the 1973 Arab-Israeli War in response to the U.S. decision to resupply Israel; exports were banned and production cut, and oil prices first doubled, then quadrupled. The embargo was lifted in March 1974.', u: 'https://history.state.gov/milestones/1969-1976/oil-embargo' },
        { k: 'Research', d: 'Nov 22, 2013', by: 'Michael Corbett, Federal Reserve History', t: 'Oil Shock of 1973–74', s: 'The embargo began on October 19, 1973 and hit an economy already near capacity with high inflation. Oil went from $2.90 a barrel to $11.65 in January 1974.', u: 'https://www.federalreservehistory.org/essays/oil-shock-of-1973-74' }
      ]
    },
    {
      cc: 'EU', lab: '2022 · Euro area', m: /^Oil price spike/, when: '2022 · Euro area', title: 'Europe\'s 2022 energy shock: record inflation, record-low unemployment',
      q: 'Russia invaded Ukraine in February 2022, and gas and oil prices in Europe soared: in October 2022 energy cost 41.5% more than a year earlier in the euro area. In the model, an energy shock shifts the SRPC right, so inflation and unemployment both rise. In January 2022 euro-area inflation was 5.1% and unemployment 6.9%. What were they in October 2022?',
      opts: ['Inflation 10.6%, unemployment 9%', 'Inflation 10.6%, unemployment 6.6%', 'Inflation 3%, unemployment 9%'], ans: 1,
      v: 'Only half like the model: inflation reached 10.6%, the highest since the euro began, but unemployment fell to 6.6% — a record low.',
      chart: { k: 'c35_euro22', from: '2021-01', to: '2023-01', hl: ['2022-01', '2022-10'], vline: ['2022-02', 'Invasion'], marks: [['2022-10', 0, '10.6%', 'left'], ['2022-10', 1, '6.6%', 'below']], names: ['Inflation (HICP)', 'Unemployment rate'], y: '% (inflation: change from a year earlier)', cap: 'CP0000EZ19M086NEST (HICP, % change from a year earlier) and LRHUTTTTEZM156S, monthly' },
      th: 'The price half fits the model; the unemployment half does not. ==A supply shock raises unemployment only if demand does not move==, and in 2022 it did: the economy was still reopening after the pandemic, spending on services rose sharply, and firms that were short of workers kept hiring while costs rose. Compare 1973, when the same kind of shock came with no such offset and unemployment almost doubled.',
      src: [
        { k: 'News', d: 'Nov 17, 2022', by: 'Eurostat', t: 'Annual inflation up to 10.6% in the euro area', s: 'Euro-area annual inflation was 10.6% in October 2022, up from 9.9% in September and 4.1% a year earlier; energy prices were 41.5% higher than a year before.', u: 'https://ec.europa.eu/eurostat/web/products-euro-indicators/-/2-17112022-ap' },
        { k: 'Research', d: 'Dec 2022', by: 'European Central Bank', t: 'Economic Bulletin, Issue 8/2022', s: 'Growth was strong in the first half of 2022 as the economy reopened, led by spending on services. The labour market stayed robust, with firms holding on to workers amid labour shortages, and unemployment reached a new historical low in October.', u: 'https://www.ecb.europa.eu/pub/economic-bulletin/html/eb202208.en.html' }
      ]
    },
    {
      m: /^Imported oil gets cheaper/, when: '1985–1986 · United States', title: 'The 1986 oil price collapse: the 1970s in reverse',
      q: 'In November 1985 Saudi Arabia stopped holding back its output and began selling oil at whatever price the market would pay. Crude oil (WTI) fell from $30.81 a barrel (November 1985) to $11.58 (July 1986). In the model, cheaper oil shifts the SRPC left: lower inflation at each unemployment rate. In November 1985 U.S. CPI inflation was 3.5% and unemployment 7.0%. What were they in December 1986?',
      opts: ['Inflation 1.2%, unemployment 6.6%', 'Inflation 1.2%, unemployment 9%', 'Inflation 6%, unemployment 6.6%'], ans: 0,
      v: 'As the model predicts for a favorable supply shock: inflation fell to 1.2% and unemployment to 6.6% — lower inflation with no rise in unemployment.',
      chart: { k: 'c35_oil86', from: '1984-01', to: '1988-12', hl: ['1985-11', '1986-12'], marks: [['1986-12', 0, '1.2%', 'below'], ['1986-12', 1, '6.6%']], names: ['CPI inflation', 'Unemployment rate'], y: '% (inflation: change from a year earlier)', cap: 'CPIAUCSL (% change from a year earlier) and UNRATE, monthly; oil price: WTISPLC' },
      th: 'The mirror image of 1973: ==the same producers who raised prices then let them fall, and the SRPC shifted left==. Two cautions. Unemployment did not fall at once — it was 7.2% in the spring of 1986 — so the gain showed up first in prices. And the shift was temporary: as oil recovered to $17, inflation was back at 4.3% by December 1987. For oil importers such as Korea, cheap oil was one of the "three lows" (low oil prices, low international interest rates, a low dollar) behind the large current account surpluses of 1986–88.',
      src: [
        { k: 'Research', d: '1986', by: 'Dermot Gately, Brookings Papers on Economic Activity 1986:2', t: 'Lessons from the 1986 Oil Price Collapse', s: 'Crude fell to about $12 a barrel in the first half of 1986, back to its 1974 level, after Saudi Arabia began in November 1985 to sell its full quota at market-related prices.', u: 'https://www.brookings.edu/articles/lessons-from-the-1986-oil-price-collapse/' },
        { k: 'Data', d: 'monthly since 1946', by: 'Federal Reserve Bank of St. Louis (FRED)', t: 'Spot Crude Oil Price: West Texas Intermediate (WTISPLC)', s: 'Monthly oil price: $30.81 in November 1985, $11.58 in July 1986, $17.24 in December 1987.', u: 'https://fred.stlouisfed.org/series/WTISPLC' },
        { k: 'Research', d: '1994', by: 'Bon Ho Koo and Won-Am Park, in Ito and Krueger (eds.), Macroeconomic Linkage (NBER / University of Chicago Press)', t: 'Perspectives on Korea\'s External Adjustment: Comparison with Japan and Taiwan', s: 'Korea ran large current account surpluses in 1986–88, due mostly to the "three lows": a low dollar, low oil prices and low international interest rates. The surpluses faded after 1989.', u: 'https://www.nber.org/system/files/chapters/c8528/c8528.pdf' }
      ]
    },
    {
      m: /^Credible disinflation/, when: '2022–2024 · United States', title: 'Inflation fell from 9% to 3% and unemployment barely rose',
      q: 'CPI inflation peaked at 9.0% in June 2022. The Fed raised its policy rate from near 0% to above 5% and kept saying it would bring inflation back to 2%. Inflation was down to 3.0% by June 2024. In an ordinary disinflation the economy moves down along the SRPC and unemployment rises. Unemployment was 3.6% in June 2022. What was it in June 2024?',
      opts: ['About 8%, as in the Volcker years', 'About 6%', '4.1%'], ans: 2,
      v: 'Close to the model\'s credible-disinflation case: inflation fell six points while unemployment rose only from 3.6% to 4.1%. In the Volcker disinflation it rose almost five points.',
      chart: { k: 'c33_oil22', from: '2021-01', to: '2024-12', hl: ['2022-06', '2024-06'], marks: [['2022-06', 0, '9.0%'], ['2024-06', 0, '3.0%', 'below'], ['2024-06', 1, '4.1%']], names: ['CPI inflation', 'Unemployment rate'], y: '% (inflation: change from a year earlier)', cap: 'CPIAUCSL (% change from a year earlier) and UNRATE, monthly' },
      th: 'The outcome looks like the credible case: ==expected inflation stayed anchored, so inflation could fall without a long period of high unemployment==. Fed Chair Powell named anchored expectations as one reason in August 2024. But credibility was not the only cause. He also credited the unwinding of pandemic supply problems — and a favorable supply shift moves the SRPC left as well (see "Imported oil gets cheaper"). The data alone cannot separate the two.',
      src: [
        { k: 'News', d: 'Aug 23, 2024', by: 'Jerome H. Powell, Federal Reserve Chair', t: 'Review and Outlook', s: 'Inflation fell while unemployment stayed low. Powell credited the unwinding of pandemic distortions to supply and demand, restrictive monetary policy, and anchored inflation expectations.', u: 'https://www.federalreserve.gov/newsevents/speech/powell20240823a.htm' }
      ]
    }
  ], 32: [
    {
      lab: '1980s · U.S.', m: /^Larger budget deficit/, when: '1981–1987 · United States', title: 'The twin deficits of the 1980s',
      q: 'After the 1981 tax cuts and higher defense spending, the U.S. federal budget deficit grew from 2.5% of GDP (1981) to 5.7% (1983). In the model, a larger deficit lowers national saving, raises the real interest rate, cuts net capital outflow, and makes the currency appreciate. What happened to the dollar against major currencies from January 1980 to March 1985?',
      opts: ['Fell about 20%', 'Hardly changed', 'Rose about 50%'], ans: 2,
      v: 'As the model predicts, the dollar appreciated: about 51% (trade-weighted index 95 → 144). Net exports fell from −0.4% of GDP (1981) to −3.0% (1987) — a budget deficit and a trade deficit together, the "twin deficits".',
      chart: { k: 'c32_twin', from: '1978-01', to: '1991-12', hl: ['1981-06', '1987-06'], marks: [['1983-06', 0, '−5.7%', 'below'], ['1987-06', 1, '−3.0%', 'below']], names: ['Budget balance', 'Net exports'], y: '% of GDP', cap: 'FYFSGDA188S (federal surplus or deficit) and A019RE1A156NBEA (net exports), annual, % of GDP; dollar: TWEXMMTH' },
      th: 'Each link of the model appeared: ==budget deficit ↑ → real interest rate ↑ → NCO ↓ (capital flowed in) → dollar ↑ → net exports ↓==. Two cautions. The Fed\'s tight money in 1979–82 also raised interest rates, so the deficit was not the only cause. And the dollar turned down after March 1985 — helped by the Plaza Accord of September 1985 — while the trade deficit kept widening until 1987: trade responds to the exchange rate with a lag.',
      src: [
        { k: 'Research', d: '1986', by: 'Martin S. Feldstein, NBER Macroeconomics Annual 1986', t: 'The Budget Deficit and the Dollar', s: 'Higher expected future U.S. budget deficits strongly raised the dollar against the German mark; a one-point rise in the real interest differential went with about a 5% rise in the dollar.', u: 'https://www.nber.org/books-and-chapters/nber-macroeconomics-annual-1986-volume-1/budget-deficit-and-dollar' },
        { k: 'News', d: 'Sept 22, 1985', by: 'Finance ministers and central bank governors of France, Germany, Japan, the U.K. and the U.S.', t: 'Announcement of the Ministers of Finance and Central Bank Governors (Plaza Accord)', s: 'The five countries said exchange rates did not reflect economic fundamentals and that further orderly appreciation of the other currencies against the dollar was desirable; the U.S. pledged to cut its budget deficit.', u: 'https://www.g7.utoronto.ca/finance/fm850922.htm' }
      ]
    },
    {
      cc: 'UK', lab: '2022 · U.K.', m: /^Larger budget deficit/, when: 'September 2022 · United Kingdom', title: 'The U.K. "mini-budget": interest rates jumped, but the pound fell',
      q: 'On September 23, 2022 the U.K. government announced tax cuts worth about £45 billion a year, to be paid for by borrowing. In the model, a larger budget deficit raises the interest rate, cuts net capital outflow, and makes the currency appreciate. The pound was worth $1.127 on September 22. Where was it two trading days later, on September 26?',
      opts: ['Up, at about $1.18', 'About the same', 'Down, at $1.070'], ans: 2,
      v: 'Half like the model. Interest rates did jump — the 30-year government bond yield rose 1.6 percentage points in a few days, to above 5%. But unlike the model, the pound fell 5%, to $1.070.',
      chart: { k: 'c32_gbp22', from: '2022-08-01', to: '2022-11-30', fit: true, hl: ['2022-09-22', '2022-09-26'], marks: [['2022-09-22', 0, '$1.127'], ['2022-09-26', 0, '$1.070', 'side']], y: 'U.S. dollars per pound', cap: 'DEXUSUK, daily (lower = weaker pound)' },
      th: 'The model assumes investors still see the country\'s assets as just as safe as before. Here they did not: ==doubts about the plan made U.K. assets look riskier, which works like capital flight== — NCO shifts right, so the interest rate rises and the currency falls together. The Bank of England began emergency bond purchases on September 28, the government reversed most of the tax cuts on October 17, and the pound was back at $1.14. Compare the United States in the 1980s, where a larger deficit came with a stronger dollar.',
      src: [
        { k: 'News', d: 'Sept 23, 2022', by: 'HM Treasury', t: 'The Growth Plan 2022', s: 'The plan\'s tax measures added up to about £45 billion a year by 2026–27.', u: 'https://www.gov.uk/government/publications/the-growth-plan-2022-documents/the-growth-plan-2022-html' },
        { k: 'News', d: 'Sept 28, 2022', by: 'Bank of England', t: 'Bank of England announces gilt market operation', s: 'To restore orderly market conditions the Bank would buy long-dated government bonds from September 28 to October 14, on whatever scale was necessary.', u: 'https://www.bankofengland.co.uk/news/2022/september/bank-of-england-announces-gilt-market-operation' }
      ]
    },
    {
      cc: 'KR', lab: '1997 · Korea', m: /^Capital flight/, when: 'Late 1997 · Korea', title: 'The 1997 crisis: capital fled Korea and the won lost almost half its value',
      q: 'In late 1997 foreign lenders and investors pulled their money out of Korea. In the model, capital flight shifts NCO right: the real interest rate rises and the currency depreciates, which raises net exports. The won averaged 929 per U.S. dollar in October 1997. Where was it in January 1998?',
      opts: ['About 950 won', 'About 1,200 won', 'About 1,700 won'], ans: 2,
      v: 'As the model predicts: 1,707 won per dollar in January 1998, so the won lost about 46% of its dollar value in three months. The 3-month interbank rate rose from 13.8% to 23.1%, and the current account swung from −$10.8 billion (1997) to +$40.1 billion (1998).',
      chart: { k: 'c32_won', from: '1996-01', to: '1999-12', hl: ['1997-10', '1998-01'], marks: [['1997-10', 0, '929', 'left'], ['1998-01', 0, '1,707']], y: 'Won per U.S. dollar', cap: 'EXKOUS, monthly average (higher = weaker won)' },
      th: 'All three markets moved as in the model: ==NCO ↑ → interest rate ↑ and won ↓ → net exports ↑==. What the model leaves out is why it hurt so much. Korean banks and firms owed short-term debt in dollars, so the weaker won made those debts heavier, and the trade balance improved largely because imports fell sharply as domestic demand contracted. On December 4, 1997 the IMF approved a $21 billion loan, part of a rescue package announced as $55 billion.',
      src: [
        { k: 'News', d: 'Dec 4, 1997', by: 'International Monetary Fund', t: 'IMF Approves SDR 15.5 Billion Stand-by Credit for Korea', s: 'A three-year credit of about $21 billion, with up to $10 billion from the World Bank, $4 billion from the Asian Development Bank, and a second line of more than $20 billion from other countries.', u: 'https://www.imf.org/en/News/Articles/2015/09/14/01/49/pr9755' },
        { k: 'Research', d: 'Nov 22, 2013', by: 'Carson & Clark, Federal Reserve History', t: 'Asian Financial Crisis', s: 'Capital inflows to East Asia reversed after Thailand devalued the baht on July 2, 1997. Korea came to the brink of default until foreign banks agreed in late December to roll over their short-term loans.', u: 'https://www.federalreservehistory.org/essays/asian-financial-crisis' },
        { k: 'Research', d: 'Nov 1999', by: 'Reserve Bank of Australia, Statement on Monetary Policy, Box A', t: 'Recent Developments in Asian Trade', s: 'In the crisis economies of East Asia, much of the first adjustment of current accounts came through a sharp decline in imports, mainly because domestic demand contracted.', u: 'https://www.rba.gov.au/publications/smp/1999/nov/pdf/box-a.pdf' },
        { k: 'Research', d: '2003', by: 'IMF Independent Evaluation Office, The IMF and Recent Capital Account Crises, Annex 2', t: 'Korea', s: 'The package announced on December 4, 1997 was $55 billion, including a second line of defense of more than $20 billion.', u: 'https://www.imf.org/external/np/ieo/2003/cac/pdf/Kor.pdf' }
      ]
    },
    {
      cc: 'MX', lab: '1994 · Mexico', m: /^Capital flight/, when: 'December 1994 · Mexico', title: 'The Mexican peso crisis: the textbook case of capital flight',
      q: 'After a year of political turmoil, investors began pulling money out of Mexico. On December 20, 1994 the government devalued the peso by about 15%, and two days later it let the peso float. In the model, capital flight shifts NCO right: the interest rate rises and the currency depreciates, which raises net exports. The peso averaged 3.44 per U.S. dollar in November 1994. Where was it in March 1995?',
      opts: ['About 3.6 pesos', 'About 4.5 pesos', 'About 6.8 pesos'], ans: 2,
      v: 'As the model predicts: 6.78 pesos per dollar in March 1995, so the peso lost about half of its dollar value. The Treasury bill rate rose from 13.7% (November 1994) to 74.8% (April 1995), and the current account deficit shrank from $29.7 billion (1994) to $1.6 billion (1995).',
      chart: { k: 'c32_peso', from: '1994-01', to: '1996-06', hl: ['1994-11', '1995-03'], marks: [['1994-11', 0, '3.44', 'left'], ['1995-03', 0, '6.78']], y: 'Pesos per U.S. dollar', cap: 'EXMXUS, monthly average (higher = weaker peso)' },
      th: 'This is the example Mankiw uses, and all three markets moved as in the model: ==NCO ↑ → interest rate ↑ and peso ↓ → net exports ↑==. What the model leaves out is the cost: real GDP fell 5.9% in 1995, and the trade balance improved mostly because Mexicans could no longer afford imports. The United States ($20 billion) and the IMF ($17.8 billion) led a rescue to stop the flight — the same pattern seen in Korea three years later.',
      src: [
        { k: 'Research', d: 'Feb 23, 1996', by: 'U.S. General Accounting Office, GAO/GGD-96-56', t: 'Mexico\'s Financial Crisis: Origins, Awareness, Assistance, and Initial Efforts to Recover', s: 'On December 20, 1994 Mexico widened the peso\'s trading band, in effect devaluing it by about 15%, and floated it on December 22. The 1994 current account deficit was $29.4 billion; the rescue included up to $20 billion from the U.S. and $17.8 billion from the IMF.', u: 'https://www.gao.gov/products/ggd-96-56' },
        { k: 'News', d: 'Feb 1, 1995', by: 'International Monetary Fund', t: 'IMF Approves US$17.8 Billion Stand-By Credit for Mexico', s: 'An 18-month credit of about $17.8 billion, alongside $20 billion from the United States and $10 billion from other central banks.', u: 'https://www.imf.org/external/np/sec/pr/1995/pr9510.htm' }
      ]
    },
    {
      lab: '2018–19', m: /^Import quota or tariff/, when: '2018–2019 · United States', title: 'The 2018 tariffs: the trade deficit did not shrink',
      q: 'In 2018 the United States put tariffs on steel and aluminum and on about $250 billion of imports from China. In the model, a tariff does not change saving or investment, so NCO and net exports stay the same; only the real exchange rate rises. The U.S. trade deficit in goods and services was $498 billion in 2017. What was it in 2019?',
      opts: ['Smaller: about $400 billion', 'About the same: $500 billion', 'Larger: $535 billion'], ans: 2,
      v: 'As the model predicts, the tariffs did not shrink the trade deficit: $498 billion (2017) → $557 billion (2018) → $535 billion (2019) in today\'s revised data. The figures published at the time show the same thing: $552 billion → $621 billion → $617 billion.',
      chart: { k: 'c32_tariff', from: '2016-01', to: '2019-12', hl: ['2017-12', '2019-12'], vline: ['2018-07', 'China tariffs'], marks: [['2017-12', 0, '−498', 'left'], ['2018-12', 0, '−557', 'below'], ['2019-12', 0, '−535', 'left']], y: 'Trade balance, sum of the last 12 months, $ billion', cap: 'BOPGSTB (goods and services trade balance), sum of the last 12 months' },
      th: 'The model\'s main point held: ==the trade balance follows saving and investment (NX = NCO), not trade barriers==. The deficit with China fell ($419 billion → $346 billion), but imports from other countries replaced part of it, and the dollar rose about 8% during 2018, which holds back exports. One thing the model does not predict: the overall deficit grew, because national saving fell at the same time (the 2017 tax cut widened the budget deficit — see "Larger budget deficit").',
      src: [
        { k: 'Research', d: 'Fall 2019', by: 'Amiti, Redding & Weinstein, Journal of Economic Perspectives 33(4)', t: 'The Impact of the 2018 Tariffs on Prices and Welfare', s: 'The 2018 tariffs were passed through almost completely into U.S. domestic prices, so U.S. buyers bore the cost; real income fell by about $1.4 billion a month by the end of 2018.', u: 'https://www.aeaweb.org/articles?id=10.1257/jep.33.4.187' },
        { k: 'News', d: 'Feb 5, 2020', by: 'U.S. Census Bureau and Bureau of Economic Analysis', t: 'U.S. International Trade in Goods and Services, December 2019', s: 'The 2019 goods and services deficit was $616.8 billion, against $627.7 billion in 2018; the goods deficit with China fell to $345.6 billion.', u: 'https://www.bea.gov/news/2020/us-international-trade-goods-and-services-december-2019' }
      ]
    },
    {
      lab: '2025', m: /^Import quota or tariff/, when: '2025 · United States', title: 'The 2025 tariffs: the dollar fell instead of rising',
      q: 'On April 2, 2025 the United States announced a 10% tariff on almost all imports, plus higher rates for many countries. By June the average tariff rate was 15.6%, the highest since 1937. In the model, a tariff leaves net exports unchanged and makes the currency appreciate. The broad dollar index stood at 126.4 on April 1, 2025. Where was it on June 30?',
      opts: ['About 133 (+5%)', 'About 126 (unchanged)', '119.4 (−5.6%)'], ans: 2,
      v: 'Unlike the model, the dollar fell: 126.4 → 119.4 by June 30, and 119.7 at the end of the year. The trade deficit did not shrink over the year: $932 billion in 2025 against $885 billion in 2024 in today\'s revised data (as first published: $901.5 billion against $903.5 billion).',
      chart: { k: 'c32_tariff25', from: '2024-01', to: '2025-12', vline: ['2025-04', 'Tariffs'], marks: [['2025-03', 0, '−133', 'side'], ['2025-10', 0, '−37']], y: 'Trade balance, monthly, $ billion', cap: 'BOPGSTB (goods and services trade balance), monthly; dollar: DTWEXBGS' },
      th: 'The net-exports half of the model held: ==over the whole year the trade deficit did not fall==. Its timing moved instead — importers rushed goods in before the tariffs (a $375 billion deficit in January–March 2025, against $189 billion a year earlier) and bought less afterwards ($557 billion in April–December, against $696 billion). The exchange-rate half failed. The model changes only trade policy. In 2025 something else moved as well: according to the BIS, investors outside the United States who held dollar securities sold dollars to hedge their currency exposure, and that selling pushed the dollar down.',
      src: [
        { k: 'News', d: 'Apr 2, 2025', by: 'The White House, Executive Order 14257', t: 'Regulating Imports with a Reciprocal Tariff to Rectify Trade Practices that Contribute to Large and Persistent Annual United States Goods Trade Deficits', s: 'An additional 10% duty on imports from April 5, 2025, with higher country-specific rates from April 9.', u: 'https://www.whitehouse.gov/presidential-actions/2025/04/regulating-imports-with-a-reciprocal-tariff-to-rectify-trade-practices-that-contribute-to-large-and-persistent-annual-united-states-goods-trade-deficits/' },
        { k: 'News', d: 'Feb 19, 2026', by: 'U.S. Census Bureau and Bureau of Economic Analysis', t: 'U.S. International Trade in Goods and Services, December and Annual 2025', s: 'As first published, the 2025 goods and services deficit was $901.5 billion, $2.1 billion less than in 2024; the goods deficit grew by $25.5 billion.', u: 'https://www.bea.gov/news/2026/us-international-trade-goods-and-services-december-and-annual-2025' },
        { k: 'Research', d: 'June 1, 2025', by: 'The Budget Lab at Yale', t: 'State of U.S. Tariffs: June 1, 2025', s: 'The average effective U.S. tariff rate reached 15.6%, the highest since 1937.', u: 'https://budgetlab.yale.edu/sites/default/files/page_to_pdf/828/publication_828.pdf' },
        { k: 'Research', d: 'June 20, 2025', by: 'Shin, Wooldridge and Xia, Bank for International Settlements, BIS Bulletin No 105', t: 'US dollar\'s slide in April 2025: the role of FX hedging', s: 'Currency hedging by non-U.S. investors holding U.S. dollar securities appears to have contributed importantly to the dollar\'s weakness in April and May 2025. The largest falls came during Asian trading hours.', u: 'https://www.bis.org/publ/bisbull105.htm' }
      ]
    }
  ], '31x': [
    {
      lab: '2019–25 · Türkiye', m: /^Bank of Korea expands money/, when: '2019–2025 · Türkiye', title: 'Türkiye: prices rose six times faster than in the U.S., and the lira fell sevenfold',
      q: 'From September 2021 Türkiye\'s central bank cut interest rates even though inflation was rising, and inflation reached 85.5% in October 2022. From January 2019 to April 2025, consumer prices in Türkiye rose 6.0 times as much as in the United States. PPP predicts that the exchange rate changes by the same factor. How many times more lira did one dollar cost in April 2025 than in January 2019?',
      opts: ['About 2 times', 'About 7 times', 'About 20 times'], ans: 1,
      v: 'Close to PPP: 7.1 times, against a price ratio of 6.0 times. The currency of the country with faster inflation depreciated by about as much as prices diverged.',
      chart: { k: 'c31_ppp', from: '2019-01', to: '2025-04', hl: ['2025-04'], vline: ['2021-09', 'Rate cuts begin'], marks: [['2025-04', 0, '×7.1', 'left'], ['2025-04', 1, '×6.0', 'below']], names: ['Lira per dollar', 'Prices: Türkiye ÷ U.S.'], y: 'Index, Jan 2019 = 100', cap: 'CCUSMA02TRM618N (lira per dollar) and TURCPIALLMINMEI ÷ CPIAUCSL, monthly, Jan 2019 = 100' },
      th: 'Over six years PPP explains most of the move: ==where money and prices grow faster, the currency falls by about the same factor==. Month by month it does not hold. At the end of 2023 a dollar cost 5.4 times as many lira as in 2019, while the price ratio had risen only 3.8 times: the exchange rate ran ahead, and prices caught up later. PPP is a long-run anchor, not a short-run forecast.',
      src: [
        { k: 'News', d: 'Sept 23, 2021', by: 'Central Bank of the Republic of Türkiye', t: 'Press Release on Interest Rates (2021-42)', s: 'The bank cut its one-week repo rate from 19% to 18%, describing the rise in inflation as temporary and driven by supply factors.', u: 'https://www.tcmb.gov.tr/wps/wcm/connect/EN/TCMB+EN/MPC/MPC+Meeting+Decisions/ANO2021-42' },
        { k: 'Research', d: '2023', by: 'International Monetary Fund, Country Report No. 2023/303', t: 'Republic of Türkiye: 2022 Article IV Consultation', s: 'Successive interest-rate cuts from the fall of 2021 led to a run on the lira in December 2021, and inflation reached 85% in October 2022.', u: 'https://www.imf.org/en/publications/cr/issues/2023/08/17/republic-of-trkiye-2022-article-iv-consultation-press-release-and-staff-report-538023' }
      ]
    },
    {
      cc: 'DE', lab: '1923 · Germany', m: /^Bank of Korea expands money/, when: '1914–1923 · Germany', title: 'The German hyperinflation: prices and the dollar both rose a trillion-fold',
      q: 'After World War I Germany paid its bills by printing money. By December 1923 wholesale prices were 1.26 trillion times their 1913 level. PPP predicts that the exchange rate changes by the same factor as prices. Before the war one U.S. dollar cost 4.2 marks. About how many marks did a dollar cost in November 1923?',
      opts: ['4.2 million', '4.2 billion', '4.2 trillion'], ans: 2,
      v: 'Close to PPP: 4.2 trillion marks — a trillion times the pre-war rate, the same order as the rise in prices.',
      th: 'The most extreme test of PPP, and it passes: ==when money growth dwarfs everything else, prices and the exchange rate move together==. It is the example Mankiw uses for both the quantity theory (Ch30) and PPP (Ch31). The inflation ended in November 1923 with a new currency, the Rentenmark, worth one trillion paper marks.',
      src: [
        { k: 'Research', d: '1982', by: 'Thomas J. Sargent, in Hall (ed.), Inflation: Causes and Effects (NBER)', t: 'The Ends of Four Big Inflations', s: 'German wholesale prices in December 1923 were 1.26 trillion times their 1913 level; the mark\'s gold parity had been about 4.2 per dollar, and one Rentenmark replaced one trillion paper marks.', u: 'https://www.nber.org/system/files/chapters/c11452/c11452.pdf' },
        { k: 'Research', d: 'Oct 2023', by: 'Deutscher Bundestag (in German)', t: 'Hyperinflation in Deutschland 1923', s: 'At the peak in November 1923 one U.S. dollar cost 4.2 trillion marks.', u: 'https://www.bundestag.de/parlament/geschichte/100-jahre-weimar/hyperinflation-970722' }
      ]
    },
    {
      m: /^Big Mac/, when: 'July 2026 · Korea and the United States', title: 'The Big Mac index: a Korean Big Mac costs $3.84',
      q: 'In July 2026 a Big Mac cost 5,700 won in Korea and $6.22 in the United States, and the exchange rate was 1,486 won per dollar. If PPP held for Big Macs, what would the exchange rate be?',
      opts: ['About 916 won per dollar', 'About 1,486 won per dollar', 'About 2,000 won per dollar'], ans: 0,
      v: 'PPP rate = 5,700 ÷ 6.22 ≈ 916 won per dollar. At the actual rate a Korean Big Mac cost only $3.84, so by this measure the won was 38% undervalued.',
      th: 'PPP does not hold for a Big Mac, and the theory says why: ==arbitrage needs goods that can be traded==. Nobody can buy burgers in Seoul and resell them in New York, and much of the price is local wages and rent. PPP works better for traded goods and over long periods (see "Bank of Korea expands money (PPP)").',
      src: [
        { k: 'Data', d: 'July 2026', by: 'The Economist', t: 'The Big Mac index', s: 'Compares the price of a Big Mac across countries as a rough test of purchasing-power parity. July 2026: Korea 5,700 won, United States $6.22; the won 38.3% below its Big Mac PPP rate.', u: 'https://www.economist.com/big-mac-index' }
      ]
    },
    {
      m: /^The won appreciates/, when: '2016–2018 · United Kingdom', title: 'The Brexit vote: the pound fell 18%, the trade balance barely moved',
      q: 'This is the event in reverse — a depreciation. On June 23, 2016 the U.K. voted to leave the European Union. The pound fell from $1.480 to $1.364 the next day and to $1.22 by October. In the model, a depreciation makes a country\'s goods cheaper abroad, so net exports rise. The U.K. trade deficit was 1.2% of GDP in 2015. What was it in 2017?',
      opts: ['It turned into a surplus', 'About the same: 1.2%', 'It doubled to 2.4%'], ans: 1,
      v: 'Much less than the model suggests: the deficit was 1.6% of GDP in 2016, 1.2% in 2017 and 1.0% in 2018 (current ONS data).',
      chart: { k: 'c31_brexit', from: '2016-01-04', to: '2016-12-30', fit: true, vline: ['2016-06-23', 'Referendum'], marks: [['2016-06-23', 0, '$1.480', 'left'], ['2016-10-28', 0, '$1.216', 'below']], y: 'U.S. dollars per pound', cap: 'DEXUSUK, daily (lower = weaker pound)' },
      th: 'The direction is right but slow and small. ==Exporters mostly kept their foreign-currency prices and took higher profits in pounds== — the sterling prices of U.K. goods exports rose 12% during 2016 — so foreign buyers saw little change. Imports kept rising too. And the cause of the fall mattered: firms that expected worse access to the EU market had less reason to expand exports. The real exchange rate ε moves net exports only when prices abroad actually change.',
      src: [
        { k: 'News', d: 'Mar 23, 2017', by: 'Ben Broadbent, Bank of England Deputy Governor', t: 'Brexit and the pound', s: 'The fall in sterling followed the referendum result and created a "sweet spot" for exporters; the sterling prices of goods exports rose 12% through 2016.', u: 'https://www.bankofengland.co.uk/-/media/boe/files/speech/2017/brexit-and-the-pound.pdf' },
        { k: 'Data', d: 'July 31, 2018', by: 'Office for National Statistics', t: 'UK Balance of Payments, The Pink Book: 2018', s: 'The trade deficit narrowed from 1.6% to 1.3% of GDP between 2016 and 2017 (later data: 1.6% and 1.2%).', u: 'https://www.ons.gov.uk/economy/nationalaccounts/balanceofpayments/bulletins/unitedkingdombalanceofpaymentsthepinkbook/2018' }
      ]
    }
  ], '31f': [
    {
      m: /^National saving rises/, when: '2024 · Korea', title: 'Korea 2024: a $99 billion surplus, and $95 billion of foreign assets bought',
      q: 'In 2024 Korea\'s current account surplus was $99.0 billion (Bank of Korea, first release) — the country sold far more abroad than it bought. In the model NX = NCO: what a country earns from net exports it must use to buy foreign assets. By how much did Korea\'s net holdings of foreign assets rise in 2024 (the financial account)?',
      opts: ['About $10 billion', 'About $50 billion', '$95.2 billion'], ans: 2,
      v: 'As the identity says: $95.2 billion, almost the same as the $99.0 billion surplus. The gap is statistical error and small items. (The surplus was later revised to $99.97 billion.)',
      th: 'NX = NCO is not a prediction that can fail; it is accounting, and the data show it. ==Every dollar Korea earned from selling more than it bought ended up as a foreign asset== — U.S. stocks bought by households and the national pension fund, factories built abroad, foreign bonds and deposits. It also means S > I: Korea saved more than it invested at home. One difference from the textbook: the current account is a little broader than NX, because it adds income earned abroad, such as dividends and interest.',
      src: [
        { k: 'News', d: 'Feb 6, 2025', by: 'Bank of Korea', t: 'Balance of Payments during December 2024 (preliminary)', s: 'The current account surplus was $99.04 billion for 2024, and net assets in the financial account increased by $95.21 billion.', u: 'https://www.bok.or.kr/eng/bbs/E0000634/view.do?nttId=10089673&menuNo=400423' }
      ]
    },
    {
      m: /^Hyundai builds a plant/, when: '2022–2025 · Korea and the United States', title: 'Hyundai\'s Georgia plant: $5.5 billion of foreign direct investment',
      q: 'In May 2022 Hyundai Motor Group announced a $5.54 billion electric-vehicle and battery plant in the U.S. state of Georgia; production began in October 2024. How does this investment enter Korea\'s accounts?',
      opts: ['Korea\'s NCO rises — foreign direct investment', 'Korea\'s NCO falls — capital flows into Korea', 'Korean exports rise by $5.54 billion; NCO is unchanged'], ans: 0,
      v: 'A Korean firm acquires an asset abroad, so Korea\'s net capital outflow rises. Because Hyundai owns and runs the plant, it is foreign direct investment, not portfolio investment.',
      th: 'The same transaction is seen from both sides: ==Korea\'s NCO rises and the United States\' NCO falls by the same amount== (for the U.S. it is a capital inflow). If a Korean had instead bought shares of a U.S. carmaker without running it, that would be portfolio investment — NCO rises just the same. The state of Georgia now puts the project at $7.59 billion.',
      src: [
        { k: 'News', d: 'May 20, 2022', by: 'Office of the Governor of Georgia', t: 'Gov. Kemp: Hyundai Motor Group to Invest $5.54 Billion in Georgia at First Fully Dedicated Electric Vehicle and Battery Manufacturing Facility', s: 'A $5.54 billion investment with about 8,100 jobs and capacity for 300,000 vehicles a year.', u: 'https://gov.georgia.gov/press-releases/2022-05-20/gov-kemp-hyundai-motor-group-invest-554-billion-georgia-first-fully' },
        { k: 'News', d: 'Mar 27, 2025', by: 'Hyundai Motor Group', t: 'Hyundai Motor Group Metaplant America Celebrates Grand Opening, Powering U.S. Economic Growth', s: 'Production began on October 3, 2024; capacity of 300,000 vehicles a year is to be raised to 500,000.', u: 'https://www.hyundai.com/worldwide/en/newsroom/detail/0000000920' }
      ]
    }
  ] };

  const GLOSS = [
    [/required reserve ratio|reserve requirements?/, "Reserve requirement: the minimum share of deposits a bank must, by law, keep as reserves (cash in the vault or deposits at the central bank)."],
    [/excess reserves/, "Excess reserves: reserves a bank holds above the legal minimum."],
    [/monetary base/, "Monetary base: currency in circulation plus bank reserves, the money the central bank creates directly."],
    [/money multiplier/, "Money multiplier: how many dollars of money (here M2) exist per dollar of monetary base. In the simple model it equals 1/R."],
    [/\bM2\b/, "M2: a broad measure of money: currency, checking and savings deposits, small time deposits and retail money-market funds."],
    [/ample reserves/, "Ample-reserves system: since 2008 reserves are so plentiful that the Fed steers interest rates by the rate it pays on reserves, not by making reserves scarce."],
    [/interest (?:it pays )?on reserves/, "Interest on reserves: interest the Fed pays banks on the reserves they keep at the Fed. A higher rate makes holding reserves more attractive than lending them out cheaply."],
    [/quantitative easing|\bQE\b/, "Quantitative easing (QE): the central bank buys large amounts of long-term bonds with newly created reserves to push long-term interest rates down."],
    [/mortgage-backed securities/, "Mortgage-backed securities: bonds backed by a pool of home loans; holders receive the borrowers’ payments."],
    [/Fannie Mae, Freddie Mac/, "Fannie Mae and Freddie Mac: government-sponsored U.S. companies that buy home loans from lenders and package them into securities."],
    [/[Dd]iscount-window loans?/, "Discount window: the Fed’s standing facility that lends to banks against collateral, usually overnight or for a few weeks."],
    [/lender of last resort/, "Lender of last resort: the central bank’s role of lending to sound banks in a panic, so that a run does not force them to fail."],
    [/Bank Term Funding Program/, "Bank Term Funding Program (BTFP): an emergency Fed program (March 2023 to March 2024) that lent to banks for up to a year, valuing their Treasury and similar bonds at face value."],
    [/\bCPI\b/, "CPI (Consumer Price Index): the price of a fixed basket of goods and services that households buy, compared with a base period."],
    [/velocity/, "Velocity of money (V): how many times a year the average dollar is spent on final goods and services; V = P × Y ÷ M."],
    [/money-market funds/, "Money-market funds: funds that hold short-term, safe debt and let investors take money out almost like a bank account."],
    [/Nasdaq index/, "Nasdaq index: a stock index of companies listed on the Nasdaq exchange, heavy in technology firms."],
    [/[Rr]eal disposable income/, "Real disposable income: household income after taxes and government transfers, adjusted for inflation."],
    [/saving rate/, "Saving rate: the share of disposable income that households do not spend."],
    [/nondurables/, "Nondurables: goods used up quickly, such as food and gasoline. Durables (cars, appliances) last for years."],
    [/Great Society/, "Great Society: President Johnson’s 1960s domestic programs, such as Medicare, Medicaid and anti-poverty spending."],
    [/trade-weighted dollar index/, "Trade-weighted dollar index: the dollar’s average value against the currencies of U.S. trading partners, weighted by how much the U.S. trades with each."],
    [/net exports/, "Net exports: exports minus imports."],
    [/Arab oil embargo/, "1973 Arab oil embargo: after the October 1973 war, Arab oil producers stopped selling oil to the U.S. and some other countries and cut output."],
    [/stagflation/, "Stagflation: rising prices together with falling output and rising unemployment."],
    [/[Oo]utput per hour/, "Output per hour (labor productivity): how much is produced per hour worked."],
    [/[Gg]rowth accounting/, "Growth accounting: splitting output growth into the parts due to more labor, more capital and better technology."],
    [/payroll employment|[Pp]ayrolls/, "Payroll employment: the number of jobs on employers’ payrolls outside farming, from the BLS survey of businesses."],
    [/temporary layoff/, "Temporary layoff: laid off but expecting to be recalled; counted as unemployed even without searching."],
    [/composition effect/, "Composition effect: an average changes because the mix of the group changes, not because anyone’s own value changes."],
    [/production and nonsupervisory workers/, "Production and nonsupervisory workers: about four in five private employees: everyone except managers and supervisors."],
    [/long-term unemployed/, "Long-term unemployed: people who have been looking for work for 27 weeks or more."],
    [/discouraged workers/, "Discouraged workers: people who want a job and searched in the past year, but not in the last 4 weeks because they think no job is available. They are not in the labor force."],
    [/marginally attached/, "Marginally attached: people who want a job, are available, and searched in the past 12 months but not in the last 4 weeks, for any reason. Discouraged workers are a subset."],
    [/part time for economic reasons|part-timers who want full-time work/, "Part time for economic reasons: people who want full-time work but work part time because business is slack or they cannot find a full-time job."],
    [/Card and Krueger/, "David Card and Alan Krueger: labor economists. Card shared the 2021 Nobel Prize partly for this kind of natural-experiment research."],
    [/American Rescue Plan/, "American Rescue Plan: a $1.9 trillion U.S. relief law signed on March 11, 2021, including $1,400 payments to most people."],
    [/excess savings/, "Excess savings: savings above what households would have built up on the pre-pandemic trend."],
    [/net petroleum exporter/, "Net petroleum exporter: a country that exports more crude oil and oil products than it imports."],
    [/soft landing/, "Soft landing: bringing inflation down without causing a recession."],
    [/\bSRPC\b/, "SRPC: the short-run Phillips curve — the trade-off between inflation and unemployment for a given expected inflation rate."],
    [/\bWTI\b/, "WTI (West Texas Intermediate): the benchmark price of U.S. crude oil."],
    [/trade-weighted index/, "Trade-weighted index: the dollar's average value against other currencies, weighted by trade. Here, the Fed's index against major currencies."],
    [/Plaza Accord/, "Plaza Accord: a September 1985 agreement among the U.S., Japan, West Germany, France and the U.K. to bring the dollar down."],
    [/interbank rate/, "Interbank rate: the interest rate banks charge each other on short-term loans."],
    [/current account/, "Current account: net exports of goods and services plus net income and transfers from abroad. A surplus means the country as a whole is lending to the rest of the world."],
    [/repo rate/, "Repo rate: the interest rate at which the central bank lends to banks for a short period against securities — Türkiye's policy rate."],
    [/\bPPP\b/, "PPP (purchasing-power parity): the theory that a unit of currency should buy the same amount of goods in every country."],
    [/arbitrage/, "Arbitrage: buying where something is cheap and selling where it is dear, which pushes the two prices together."],
    [/\bHICP\b/, "HICP (Harmonised Index of Consumer Prices): the consumer price index measured the same way in every EU country; the ECB's inflation target is defined on it."],
    [/foreign direct investment/, "Foreign direct investment: buying or building a business abroad and running it, as opposed to portfolio investment (buying stocks or bonds without control)."],
    [/financial account/, "Financial account: the part of the balance of payments that records purchases and sales of assets across borders. Its net balance is the data counterpart of NCO."],
    [/broad dollar index/, "Broad dollar index: the Fed's average of the dollar's value against the currencies of U.S. trading partners, weighted by trade (January 2006 = 100)."],
    [/\bBLS\b/, "BLS (Bureau of Labor Statistics): the U.S. government agency that publishes jobs, wages and price data."]
  ];
  const KO = document.documentElement.lang === 'ko' && window.RW_KO;
  const HOME = KO ? 'KR' : 'US';
  const CS = KO ? KO.cases : CASES;
  { const x1 = window.RW_X1 && (KO ? window.RW_X1.ko : window.RW_X1.en); if (x1) Object.assign(CS, x1); }   // Exam 1 사례(real-exam1.js)
  const G = KO ? KO.gloss || [] : GLOSS;
  const UI = KO ? {
    swLab: '보기', swC: '개념 설명', swR: '현실 문제', tag: '현실 연결', cc: { US: '미국', KR: '한국' }, ccLabel: '나라', sourceKr: '출처: 한국은행 ECOS — ',
    skip: '바로 보기', right: '✓ 정답.', wrong: '✗ 오답.', retry: '다시 골라 보세요.', theory: '이론과 현실',
    source: '출처: FRED — ', got: ' · 받은 날 ', band: ' · 노란 칸: 사건 기간', hl: ' · 초록 선: 정답', ans: '정답', prevQ: '이전', nextQ: '다음', qWord: ' 문제', nodata: '데이터를 불러오지 못했습니다.', dockHide: '단계 해설 내리기', dockShow: '단계 해설 올리기', qz: '퀴즈', mon: (y, m, full) => (full ? y + '년 ' : '') + (m + 1) + '월', mode: '모드', basic: '기본', rw: '현실 연결'
  } : {
    swLab: 'View', swC: 'Concept', swR: 'Real case', tag: 'Real world', cc: { US: 'U.S.', KR: 'Korea' }, ccLabel: 'Country', sourceKr: 'Source: Bank of Korea ECOS — ',
    skip: 'Just show me', right: '✓ Right.', wrong: '✗ Not quite.', retry: 'Pick again.', theory: 'Theory vs reality',
    source: 'Source: FRED — ', got: ' · retrieved ', band: ' · shaded: event period', hl: ' · green line: answer', ans: 'Answer', prevQ: 'Prev', nextQ: 'Next', qWord: ' question', nodata: 'Data could not be loaded.', dockHide: 'Hide the steps', dockShow: 'Show the steps', qz: 'Quiz', mon: (y, m, full) => ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][m] + (full ? ' ' + y : ''), mode: 'Mode', basic: 'Basic', rw: 'Real world'
  };

  const W = 640, R = 18, B = 30;
  const COL = ['#1f6fd1', '#1f2537'], ANS = '#1d8a4a';
  const yr = (d) => { const p = d.split('-').map(Number); return p[0] + (p[1] - 1) / 12 + ((p[2] || 1) - 1) / 365; };
  function nice(max) { const s = Math.pow(10, Math.floor(Math.log10(max / 4))); return [1, 2, 2.5, 5, 10].map((k) => k * s).find((k) => max / k <= 5); }
  const tw = (t) => [...t].reduce((w, ch) => w + (ch.charCodeAt(0) > 127 ? 22 : 13), 0);
  const wrapY = (t) => {
    if (tw(t) * 1.4 <= 540) return [t];   // 좁은 화면에서는 글자가 1.4배쯤 커진다
    const mid = t.length / 2;
    for (const sep of [', ', ' ']) {
      let k = -1;
      for (let i = t.indexOf(sep); i >= 0; i = t.indexOf(sep, i + 1)) if (k < 0 || Math.abs(i - mid) < Math.abs(k - mid)) k = i;
      if (k > 0 && Math.abs(k - mid) < t.length * 0.3) return [t.slice(0, k + sep.length - 1).trim(), t.slice(k + sep.length).trim()];
    }
    return [t];
  };
  function chart(c, data) {
    const rows = data[c.k].filter((r) => r[0] >= c.from && r[0] <= c.to);
    const n = rows[0].length - 1, xs = rows.map((r) => yr(r[0]));
    let ymax = c.fit ? -Infinity : 0, ymin = c.fit ? Infinity : 0; rows.forEach((r) => { for (let j = 1; j <= n; j++) { ymax = Math.max(ymax, r[j]); ymin = Math.min(ymin, r[j]); } });
    // fit: 0 을 포함하지 않고 자료 범위에 맞춘다(환율처럼 0 에서 먼 값의 작은 변화를 볼 때)
    const step = nice((ymax - ymin) * (c.fit ? 1.3 : 1.08)), top = c.fit ? Math.ceil((ymax + step * 0.35) / step) * step : Math.ceil(ymax * 1.15 / step) * step, bot = c.fit ? Math.floor((ymin - step * 0.2) / step) * step : -Math.ceil(-ymin * 1.08 / step) * step;

    // 범례 없는 차트의 y 설명이 길면(긴 영문) 두 줄로 나누고 그만큼 위를 비운다
    const yl = c.names ? [] : wrapY(c.y);
    const T = (c.hl ? 46 : 30) + Math.max(0, yl.length - 1) * 24, H = 260 + T;
    const x0 = Math.min(xs[0], c.hl ? yr(c.hl[0]) : Infinity), x1 = Math.max(xs[xs.length - 1], c.hl ? yr(c.hl[c.hl.length - 1]) : -Infinity);
    const L = Math.max(52, 14 + 13 * Math.max(String(+top.toFixed(2)).length, String(+bot.toFixed(2)).length));
    const X =(x) => L + (x - x0) / (x1 - x0) * (W - L - R), Y = (y) => T + (top - y) / (top - bot) * (H - T - B);
    let s = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(c.y) + '">';
    if (c.band) s += '<rect x="' + X(yr(c.band[0])) + '" y="' + T + '" width="' + (X(yr(c.band[1])) - X(yr(c.band[0]))) + '" height="' + (H - T - B) + '" fill="#fff3b0" opacity=".7"/>';
    for (let v = bot; v <= top + 1e-9; v += step) s += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + Y(v) + '" y2="' + Y(v) + '" stroke="' + (bot < 0 && Math.abs(v) < 1e-9 ? '#8d93a0' : '#e3e6ea') + '"/><text x="' + (L - 8) + '" y="' + (Y(v) + 6) + '" text-anchor="end" class="ax">' + (+v.toFixed(2)) + '</text>';
    const span = x1 - x0, ys = span > 40 ? 10 : span > 12 ? 4 : span > 6 ? 2 : 1;
    // 1년 반이 안 되는 짧은 구간은 달 눈금(첫 눈금과 1월에는 연도를 붙인다)
    if (span < 1.5) { const ms = span < 0.6 ? 1 : 2, m0 = Math.ceil(x0 * 12 - 1e-6); let first = true;
      for (let m = m0; m / 12 <= x1 + 1e-6; m++) { if ((m - m0) % ms) continue; const yy = Math.floor(m / 12), mm = m % 12, px = X(m / 12), lab = UI.mon(yy, mm, first || mm === 0); first = false;
        s += '<line x1="' + px + '" x2="' + px + '" y1="' + (H - B) + '" y2="' + (H - B + 5) + '" stroke="#8d93a0"/><text x="' + px + '" y="' + (H - 6) + '" text-anchor="' + (px - 40 < L ? 'start' : px + 40 > W ? 'end' : 'middle') + '" class="ax">' + lab + '</text>'; } }
    else for (let y = Math.ceil(x0); y <= x1; y++) if (y % ys === 0) s += '<line x1="' + X(y) + '" x2="' + X(y) + '" y1="' + (H - B) + '" y2="' + (H - B + 5) + '" stroke="#8d93a0"/><text x="' + X(y) + '" y="' + (H - 6) + '" text-anchor="' + (X(y) - 30 < L ? 'start' : X(y) + 30 > W ? 'end' : 'middle') + '" class="ax">' + y + '</text>';
    s += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + (H - B) + '" y2="' + (H - B) + '" stroke="#1f2537" stroke-width="1.5"/>';
    if (c.vline) { const vx = X(yr(c.vline[0])); s += '<line x1="' + vx + '" x2="' + vx + '" y1="' + T + '" y2="' + (H - B) + '" stroke="#c8352e" stroke-width="2" stroke-dasharray="5 4"/><text x="' + (vx + 6) + '" y="' + (T + 14) + '" class="vl">' + esc(c.vline[1]) + '</text>'; }

    if (c.hl) {
      // 정답 구간은 위 · 아래 선까지 닫힌 직사각형(한 시점이면 세로선 하나). 글자 표지는 두지 않는다 — 그림 설명 줄이 "초록 선: 정답"을 알려 준다
      const a = X(yr(c.hl[0])), b = X(yr(c.hl[c.hl.length - 1])), top = T - 7;
      if (b - a > 1) s += '<rect x="' + a + '" y="' + top + '" width="' + (b - a) + '" height="' + (H - B - top) + '" fill="none" stroke="' + ANS + '" stroke-width="2.5"/>';
      else s += '<line x1="' + a + '" x2="' + a + '" y1="' + top + '" y2="' + (H - B) + '" stroke="' + ANS + '" stroke-width="2.5"/>';
    }
    for (let j = 1; j <= n; j++) s += '<polyline fill="none" stroke="' + COL[j - 1] + '" stroke-width="' + (j === 1 ? 3 : 2.5) + '" stroke-linejoin="round" points="' + rows.map((r, i) => X(xs[i]).toFixed(1) + ',' + Y(r[j]).toFixed(1)).join(' ') + '"/>';

    let lx = L + 10;
    if (c.names) s += c.names.map((nm, j) => { const x = lx; lx += 70 + tw(nm); return '<line x1="' + x + '" x2="' + (x + 24) + '" y1="' + 18 + '" y2="' + 18 + '" stroke="' + COL[j] + '" stroke-width="3"/><text x="' + (x + 30) + '" y="' + 24 + '" class="lg">' + esc(nm) + '</text>'; }).join('');
    else s += '<text x="' + L + '" y="' + 20 + '" class="lg">' + yl.map((t, i) => '<tspan x="' + L + '"' + (i ? ' dy="1.25em"' : '') + '>' + esc(t) + '</tspan>').join('') + '</text>';
    (c.marks || []).forEach((mk) => {
      const r = rows.find((q) => q[0].indexOf(mk[0]) === 0); if (!r) return;

      const px = X(yr(r[0])), py = Y(r[mk[1] + 1]), pos = mk[3], left = pos === 'left' || px + 14 + tw(mk[2]) * 1.2 > W - 4;
      const ty = pos === 'below' ? py + 28 : pos === 'side' ? py + 8 : py - 10, tx = px + (left ? -10 : pos === 'side' ? 14 : 10);
      s += '<circle cx="' + px + '" cy="' + py + '" r="6" fill="#fff" stroke="' + COL[mk[1]] + '" stroke-width="3"/><text x="' + tx + '" y="' + ty + '" text-anchor="' + (left ? 'end' : 'start') + '" class="mk">' + esc(mk[2]) + '</text>';
    });
    return s + '</svg>';
  }

  let data = null;
  const fmtT = (s) => esc(s).replace(/==(.+?)==/g, '<mark>$1</mark>');

  function gloss(html, used) {
    return html.split(/(<[^>]+>)/).map((p) => {
      if (p[0] === '<') return p;
      let out = '';
      for (;;) {
        let best = null;
        G.forEach((g, i) => { if (used.has(i)) return; const m = g[0].exec(p); if (m && (!best || m.index < best.m.index)) best = { m, i }; });
        if (!best) return out + p;
        used.add(best.i);
        out += p.slice(0, best.m.index) + '<button type="button" class="rwterm" data-g="' + best.i + '" aria-expanded="false">' + best.m[0] + '</button>';
        p = p.slice(best.m.index + best.m[0].length);
      }
    }).join('');
  }

  function termClick(e) {
    const b = e.target.closest('.rwterm'); if (!b) return;
    const i = b.getAttribute('data-g'), host = b.closest('p, li');
    const off = () => document.querySelectorAll('.rwterm[aria-expanded="true"]').forEach((x) => x.setAttribute('aria-expanded', 'false'));
    let box = document.querySelector('.rwdef');
    if (b.getAttribute('aria-expanded') === 'true') { if (box) box.remove(); off(); return; }
    off();
    const d = G[+i][1], k = d.indexOf(': '), html = k > 0 ? '<b>' + esc(d.slice(0, k)) + '</b> ' + esc(d.slice(k + 2)) : esc(d);
    if (box && box.previousElementSibling === host) {
      box.classList.remove('swap'); void box.offsetWidth; box.classList.add('swap');
    } else {
      if (box) box.remove();
      box = document.createElement('div'); box.className = 'rwdef';
      host.after(box);
    }
    box.setAttribute('data-g', i); box.innerHTML = html;
    b.setAttribute('aria-expanded', 'true');
  }

  // 답을 누르면 카드 머리(시기 · 제목 · 문제 · 보기 · 정답 줄)가 화면 맨 위에 오도록 올린다.
  // 넓은 화면은 그림 칸(.fig)이 따로 스크롤되고, 좁은 화면은 창이 스크롤된다 → 실제로 스크롤되는 가장 가까운 조상을 찾는다
  function toTop(card) {
    const smooth = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
    requestAnimationFrame(() => {
      let sc = card.parentNode;
      while (sc && sc !== document.body && sc !== document.documentElement) {
        const oy = getComputedStyle(sc).overflowY;
        if ((oy === 'auto' || oy === 'scroll') && sc.scrollHeight > sc.clientHeight + 4) break;
        sc = sc.parentNode;
      }
      const r = card.getBoundingClientRect();
      if (sc && sc !== document.body && sc !== document.documentElement) {
        // 창이 내려가 있으면 그림 칸이 화면에 다 보이도록 창부터 올리고, 그림 칸 안에서 카드를 맨 위로
        if (window.scrollY > 0) window.scrollTo({ top: 0, behavior: smooth });
        sc.scrollTo({ top: sc.scrollTop + r.top - sc.getBoundingClientRect().top - 8, behavior: smooth });
      } else {
        const bar = $('.top'), h = bar && getComputedStyle(bar).position !== 'static' ? bar.offsetHeight : 0;
        window.scrollTo({ top: window.scrollY + r.top - h - 8, behavior: smooth });
      }
    });
  }

  function render(card, c, list) {
    card.hidden = !c || c === 'none';   // 사건을 고르기 전에는 카드를 띄우지 않는다
    if (card.hidden) { card.innerHTML = ''; return; }
    const used = new Set(), q = gloss(esc(c.q), used), vh = gloss(esc(c.v), used);
    const cc = list && list.length > 1 ? '<span class="rwcc" role="group" aria-label="' + UI.ccLabel + '">' + list.map((x, i) => '<button type="button" data-c="' + i + '" aria-pressed="' + (x === c) + '">' + esc(x.lab || UI.cc[x.cc || 'US']) + '</button>').join('') + '</span>' : '';
    const ecos = c.chart && c.chart.src === 'ecos';
    card.innerHTML =
      '<div class="rwhd"><span class="rwtag">' + UI.tag + '</span>' + cc + '<span class="rwwhen">' + esc(c.when) + '</span></div>' +
      '<h3>' + esc(c.title) + '</h3>' +
      '<p class="rwq">' + q + '</p>' +
      '<div class="rwopts">' + c.opts.map((o, i) => '<button type="button" data-i="' + i + '">' + esc(o) + '</button>').join('') + '<button type="button" class="rwskip" data-i="-1">' + UI.skip + '</button></div>' +
      '<div class="rwans" hidden>' +
      '<p class="rwv"></p>' +
      (c.chart ? '<figure class="rwfig">' + (data ? chart(c.chart, data) : '<p class="rwnote">' + UI.nodata + '</p>') + '<figcaption>' + (ecos ? UI.sourceKr : UI.source) + esc(c.chart.cap) + (data ? UI.got + esc(ecos ? data.fetched_kr : /^c3[125]_/.test(c.chart.k) && data.fetched_exam3 || /^c2[3-6]_/.test(c.chart.k) && data.fetched_exam1 || data.fetched) : '') + (c.chart.band ? UI.band : '') + (c.chart.hl ? UI.hl : '') + '</figcaption></figure>' : '') +
      '<p class="rwth"><span class="lb">' + UI.theory + '</span>' + gloss(fmtT(c.th), used) + '</p>' +
      '<ul class="rwsrc">' + c.src.map((x) => '<li><span class="lb">' + x.k + '</span><div><a href="' + esc(x.u) + '" target="_blank" rel="noopener">' + esc(x.t) + '</a><small>' + esc(x.by) + ' · ' + esc(x.d) + '</small><p>' + gloss(esc(x.s), used) + '</p></div></li>').join('') + '</ul>' +
      '</div>';
    card.querySelectorAll('.rwopts button').forEach((b) => b.addEventListener('click', () => {
      // 보기를 잠그지 않는다: 언제든 다른 보기를 다시 고를 수 있다. 틀리면 정답 · 해설은 감추고 다시 고르게, 맞히거나 '바로 보기'면 해설을 연다
      const i = +b.getAttribute('data-i'), ok = i === c.ans, show = i < 0 || ok;
      card.querySelectorAll('.rwopts button').forEach((x) => { const k = +x.getAttribute('data-i'); x.classList.toggle('ok', k === c.ans && show); x.classList.toggle('no', k === i && !ok && i >= 0); });
      const was = !$('.rwans', card).hidden;
      $('.rwv', card).innerHTML = (i < 0 ? '' : ok ? '<b class="ok">' + UI.right + '</b> ' : '<b class="no">' + UI.wrong + '</b> ') + (show ? vh : UI.retry);
      $('.rwans', card).hidden = !show;
      if (!show) { $('.rwans', card).before($('.rwv', card)); } else if ($('.rwv', card).parentNode !== $('.rwans', card)) $('.rwans', card).prepend($('.rwv', card));
      if (show && !was) { card.dispatchEvent(new CustomEvent('rwanswer')); toTop(card); }
    }));
    card.querySelectorAll('.rwcc button').forEach((b) => b.addEventListener('click', () => card.dispatchEvent(new CustomEvent('rwcountry', { detail: list[+b.getAttribute('data-c')] }))));
  }

  const SPOT = { '31f': ['#p31f .fig', '#o31f'], 35: ['#c35 .fig', '#c35 .side'], '31x': ['#p31x .fig', '#o31x'], 32: ['#c32 .fig', '#c32 .side'], 29: ['#c29 .fig', '#o29'], 30: ['#c30 .fig', '#o30'], 33: ['#c33 .fig', '#c33 .side'], '28w': ['#p28w .fig', '#o28'], '28u': ['#p28u .fig', '#o28s'], '23c': ['#p23c .fig', '#o23c'], '23r': ['#p23r .fig', '#o23r'], '24c': ['#p24c .fig', '#o24c'], '24a': ['#p24a .fig', '#o24a'], 25: ['#c25 .fig', '#o25'], 26: ['#c26 .fig', '#c26 .side'] };

  const redo = [];
  const VK = 'econ2.rwview';
  // 현실 문제 카드는 기본 화면(그래프 · 식 · 표) 아래에 함께 둔다. 예전의 개념 | 현실 전환은 쓰지 않는다(VIEW 'b' = 둘 다)
  let VIEW = 'b';

  const rwText = (o) => { const out = []; (function walk(v, k) { if (typeof v === 'string') { if (k !== 'u' && !/^https?:/.test(v)) out.push(v); } else if (Array.isArray(v)) v.forEach((x) => walk(x)); else if (v && typeof v === 'object' && !(v instanceof RegExp)) Object.keys(v).forEach((kk) => walk(v[kk], kk)); })(o); return out.join(' ').replace(/<[^>]+>/g, ' '); };

  function attach(key, cases) {
    const fig = $(SPOT[key][0]), scope = $(SPOT[key][1]);
    if (!fig || !scope) return;
    const card = document.createElement('div'); card.className = 'rwcard'; card.id = 'rw' + key; card.setAttribute('aria-live', 'polite');
    fig.appendChild(card);
    card.addEventListener('click', termClick);
    let cur = null, list = null;
    // 사건마다 그림 자리에 무엇을 둘지 고르는 탭: 개념 설명(그래프 · 식) 또는 현실 문제(카드). 고른 쪽은 다른 사건 · 챕터에서도 이어진다
    const sw = document.createElement('div'); sw.className = 'rwsw'; sw.setAttribute('role', 'group'); sw.setAttribute('aria-label', UI.swLab); sw.hidden = true;
    sw.innerHTML = '<button type="button" data-v="c">' + UI.swC + '</button><button type="button" data-v="r">' + UI.swR + '</button>';
    fig.insertBefore(sw, fig.firstChild);
    sw.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; VIEW = b.getAttribute('data-v'); try { localStorage.setItem(VK, VIEW); } catch (er) { } document.dispatchEvent(new Event('econ2rwview')); });

    const casesOf = (b) => cases.filter((c) => c.m.test(b.textContent.trim())).sort((x, y) => (y.cc === HOME) - (x.cc === HOME));
    const caseOf = (b) => casesOf(b)[0] || null;
    scope.querySelectorAll('li button').forEach((b) => { const cs = casesOf(b); if (!cs.length) return; b.parentNode.classList.add('hasrw'); b.setAttribute('data-rw', rwText(cs)); });
    card.addEventListener('rwcountry', (e) => { cur = e.detail; render(card, cur, list); });

    const host = fig.closest('.panel') || fig.closest('.ch'), ch = fig.closest('.ch'), player = host && $('.player', host);
    const wide = window.matchMedia('(min-width:901px)');
    let hd = null;
    const sync = () => {

      if (!player || host.hidden || !ch.classList.contains('on')) return;
      const qz = root.classList.contains('qz'), low = host.classList.contains('rwlow') || root.classList.contains('nodock'), h = player.offsetHeight, on = wide.matches && host.classList.contains('rwdock') && !player.classList.contains('idle') && !low;
      if (hd) { hd.classList.toggle('low', low); hd.setAttribute('aria-label', low ? UI.dockShow : UI.dockHide); hd.title = low ? UI.dockShow : UI.dockHide; }
      host.style.setProperty('--dockh', (wide.matches ? h : player.scrollHeight) + 'px');

      host.style.setProperty('--dockv', wide.matches && !qz ? (on ? h + 54 : 64) + 'px' : '0px');
    };

    const navQ = (d) => {
      const rw = document.documentElement.classList.contains('rw');
      const ns = scope.closest('.uni') ? $(':scope > .side', scope.closest('.ch')) || scope : scope;   // 목록을 하나로 합친 챕터(uni.js)는 두 묶음을 이어서 넘긴다
      const all = Array.prototype.filter.call(ns.querySelectorAll('li button'), (x) => !x.closest('[hidden]') && x.offsetParent !== null && (!rw || x.parentNode.classList.contains('hasrw')));
      if (!all.length) return;
      const at = all.findIndex((x) => x.getAttribute('aria-pressed') === 'true');
      const k = at < 0 ? (d > 0 ? 0 : all.length - 1) : (at + d + all.length) % all.length;
      if (k !== at) all[k].click();
    };

    const qbtn = (d) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'spdb rwqb ' + (d < 0 ? 'rwqp' : 'rwqn'); const w = '<span class="qw">' + UI.qWord + '</span>'; b.innerHTML = d < 0 ? '« ' + UI.prevQ + w : UI.nextQ + w + ' »'; b.setAttribute('aria-label', (d < 0 ? UI.prevQ : UI.nextQ) + UI.qWord); b.addEventListener('click', () => navQ(d)); return b; };
    if (player) {

      const pb = $('.pbar', player);
      pb.insertBefore(qbtn(1), pb.firstChild); pb.insertBefore(qbtn(-1), pb.firstChild);
      // 답을 누르면 하단 단계 탭을 내려 카드(문제 · 정답 · 그래프)에 자리를 준다. 막대의 '단계 보기'로 다시 올린다
      // 손잡이: 하단 단계 탭의 오른쪽 위. 내리면 다른 예시 · 다른 챕터에서도 내려간 채로 있다(localStorage)
      const anim = () => { root.classList.add('dockanim'); clearTimeout(anim.t); anim.t = setTimeout(() => root.classList.remove('dockanim'), 320); };   // 띠는 손잡이로 올리고 내릴 때만 미끄러진다(탭을 바꿀 때 떴다 내려가지 않게)
      hd = document.createElement('button'); hd.type = 'button'; hd.className = 'dockh';
      hd.innerHTML = '<svg viewBox="0 0 20 12" aria-hidden="true"><path d="M3 3l7 6 7-6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
      hd.addEventListener('click', () => {
        const low = host.classList.contains('rwlow') || root.classList.contains('nodock'); anim();
        host.classList.remove('rwlow'); root.classList.toggle('nodock', !low);
        try { localStorage.setItem(DK, low ? 'show' : 'hide'); } catch (e) { }
        document.dispatchEvent(new Event('econ2dock'));
      });
      pb.appendChild(hd);
      pb.addEventListener('click', (e) => { if (e.target === pb && wide.matches && !player.classList.contains('idle')) hd.click(); });   // 막대의 빈 곳을 눌러도 올리고 내린다
      document.addEventListener('econ2dock', sync); document.addEventListener('econ2mode', sync);
      card.addEventListener('rwanswer', () => { if (!player.classList.contains('idle')) { anim(); host.classList.add('rwlow'); sync(); } });
      if (window.ResizeObserver) new ResizeObserver(sync).observe(player);
      new MutationObserver(sync).observe(player, { childList: true, subtree: true });
      wide.addEventListener && wide.addEventListener('change', sync);
    }

    const place = () => { if (wide.matches || !player || host.classList.contains('rwv')) { if (card.parentNode !== fig) fig.appendChild(card); } else { const u = fig.closest('.panel') || fig.closest('.ch'); if (card.parentNode !== u) u.appendChild(card); } };
    place(); wide.addEventListener && wide.addEventListener('change', place);
    const view = () => {
      const has = !!cur && cur !== 'none';
      sw.hidden = true; host.classList.toggle('rwv', has && VIEW === 'r'); card.classList.toggle('rwoff', has && VIEW === 'c');
      sw.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b.getAttribute('data-v') === VIEW)));
      place(); requestAnimationFrame(sync);
    };
    document.addEventListener('econ2rwview', view);
    ['(max-width:900px)', '(max-width:639px)'].forEach((q) => { const m = window.matchMedia(q); m.addEventListener && m.addEventListener('change', () => setTimeout(place, 0)); });   // lay.js 가 카드를 옮긴 뒤에 다시 자리를 잡는다
    requestAnimationFrame(place);
    const dock = () => { if (!host) return; host.classList.remove('rwlow'); host.classList.toggle('rwdock', !!cur); requestAnimationFrame(sync); };

    const read = () => {
      const b = Array.prototype.find.call(scope.querySelectorAll('button[aria-pressed="true"]'), (x) => !x.closest('[hidden]'));
      const all = b ? casesOf(b) : null, c = b ? all[0] || 'none' : null;
      if (c !== cur) { cur = c; list = all; render(card, cur, list); dock(); view(); }
    };
    scope.addEventListener('click', (e) => { if (e.target.closest('li button')) { cur = undefined; read(); } });
    const tabs = fig.closest('.ch') && $('.sub', fig.closest('.ch'));
    if (tabs) tabs.addEventListener('click', () => setTimeout(() => { read(); sync(); }, 0));
    render(card, cur);
    redo.push(() => { if (cur && cur !== 'none' && $('.rwans', card).hidden) render(card, cur, list); });
  }
  function init() {
    try { if (localStorage.getItem(DK) !== 'show') root.classList.add('nodock'); } catch (e) { }   // 하단 단계 띠는 처음에 접혀 있다(펼친 적이 있으면 그대로)
    Object.keys(CS).forEach((k) => attach(k, CS[k]));
    if (/[?&]rwtest/.test(location.search)) window.RW_TEST = { cases: CS, chart: (c) => chart(c, data), ready: () => !!data };
    fetch('/econ2/graphs/real-data.json?v=20261209c').then((r) => r.json()).then((d) => { data = d; redo.forEach((f) => f()); }).catch(() => {});

    const links = $('.top .links'), tg = document.createElement('div');
    tg.className = 'rwtog'; tg.setAttribute('role', 'group'); tg.setAttribute('aria-label', UI.mode);
    // 기본 · 현실 모드는 단추 하나(켜면 현실 모드). 퀴즈 단추는 숨겨 둔다(퀴즈는 /econ2/quiz/examN.html 따로)
    tg.classList.add('one');
    tg.innerHTML = '<button type="button" data-m="rw"><span class="sw" aria-hidden="true"></span>' + UI.rw + '</button>';   // 퀴즈 단추는 숨겨 둔다(퀴즈는 /econ2/quiz/examN.html 따로)
    links.parentNode.insertBefore(tg, links);
    const set = (m) => {
      root.classList.toggle('rw', m === 'rw'); root.classList.toggle('qz', m === 'qz');
      tg.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b.getAttribute('data-m') === m)));
    };
    // 퀴즈는 시험별 따로 된 페이지(/econ2/quiz/examN.html)로 간다. 지금 보는 챕터의 시험을 연다
    const exNow = () => { const h = (location.hash.match(/^#(ch\d+)/) || [])[1], t = (h && $('.tabs button[data-ch="' + h + '"]')) || $('.tabs button[aria-selected="true"]'); return (t && t.getAttribute('data-ex')) || '1'; };
    const toQuiz = () => { location.href = '/econ2/quiz/exam' + exNow() + '.html'; };
    tg.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; const m = b.getAttribute('aria-pressed') === 'true' ? 'basic' : 'rw'; put(m); set(m); document.dispatchEvent(new Event('econ2mode')); const mn = $('main'); if (mn) { mn.classList.remove('modefx'); void mn.offsetWidth; mn.classList.add('modefx'); } });   // 모드를 바꾸면 화면이 흰 바탕에서 빠르게 다시 나타난다
    // ?mode=quiz 로 들어오면 퀴즈 모드로 열고, 주소에서는 그 표시를 지운다(새로 고쳐도 사용자가 고른 모드가 남게)
    if (/[?&]mode=quiz/.test(location.search)) { put('basic'); setTimeout(toQuiz, 0); return; try { history.replaceState(null, '', location.pathname + location.search.replace(/[?&]mode=quiz/, '').replace(/^&/, '?') + location.hash); } catch (e) { } }
    const m0 = get();
    set(m0 === 'rw' ? m0 : 'basic');
  }
  init();
})();
