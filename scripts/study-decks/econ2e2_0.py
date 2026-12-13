from econ_kit import *


def add(d):
    d.ch('front', '', 'Econ II')
    d.add('Course map', 'Introduction to Economics II on one page', '전체 구조. 흐린 부분은 Exam 1, 3 범위',
      econ2_map(2))

    d.add('How it connects', 'Money in the long run, then the short run', '네 장이 이어지는 방식',
      flow([('29 What is money, and who makes it?', 'The central bank and banks together'), ('30 What does more money do in the long run?', 'Only prices rise: money is neutral'),
            ('33 And in the short run?', 'Output and jobs move too, until prices adjust'), ('28 Why are some always jobless?', 'Search takes time, some wages stay too high')]),
      tbl(['The same idea appears twice', 'First', 'Again'], [
        ['The money supply', 'Ch 29: multiplier × reserves', 'Ch 30 and 33: a vertical line the central bank moves'],
        ['Open-market operations', 'Ch 29: buying bonds adds reserves', 'Ch 33: more money, lower interest rate, AD shifts right'],
        ['Money demand', 'Ch 30: depends on the price level', 'Ch 33: depends on the interest rate'],
        ['The interest rate', 'Ch 30: nominal = real + inflation, long run', 'Ch 33: balances money supply and demand, short run'],
        ['Money is neutral', 'Ch 30: real variables do not respond to M', 'Ch 33: so the long-run supply curve is vertical'],
        ['Expected and actual prices', 'Ch 30: surprise inflation moves wealth', 'Ch 33: P above the expected level raises output'],
        ['The natural rate', 'Ch 33: output Y_N at natural unemployment', 'Ch 28: frictional + structural unemployment']], w=['24%', '36%', '40%']))

    d.add('Easily confused', 'Pairs that are easy to confuse', '헷갈리기 쉬운 짝',
      tbl(['Ch', 'This', 'Not this', 'Tell them apart by'], [
        ['29', '**Commodity money**: has intrinsic value', '**Fiat money**: money by decree', 'Is it worth anything as a good?'],
        ['29', '**Reserve requirement**: against deposits', '**Capital requirement**: owners’ funds', 'Paying depositors today, or absorbing losses'],
        ['29', '**Discount rate**: the Fed lends to banks', '**Federal funds rate**: banks lend to banks', 'Who is the lender'],
        ['29', '**Creating money**: a loan adds deposits', '**Creating wealth**: it does not', 'The borrower owes exactly as much'],
        ['30', '**Nominal variable**: in money', '**Real variable**: in goods', 'Only nominal ones move with M in the long run'],
        ['30', '**Expected inflation**: built into the rate', '**Surprise inflation**: redistributes', 'Debtors gain only from a surprise'],
        ['30', '**Shoeleather cost**: holding less money', '**Menu cost**: changing prices', 'Who bears it: money holders or firms'],
        ['33', '**Movement along AD**: P changed', '**Shift of AD**: C, I, G or NX changed', 'Did anything but the price level change?'],
        ['33', '**AD shock**: P and Y move together', '**Supply shock**: P up, Y down', 'Stagflation needs a supply shock'],
        ['33', '**SRAS shift**: expected prices, costs', '**LRAS shift**: L, K, N or technology', 'LRAS shifts carry SRAS along, not the reverse'],
        ['28', '**Frictional**: searching for the right job', '**Structural**: fewer jobs than workers', 'Would more time searching fix it?'],
        ['28', '**Unemployed**: looked in the last 4 weeks', '**Not in the labor force**: stopped looking', 'A discouraged worker lowers the rate']], w=['5%', '31%', '31%', '33%']))
