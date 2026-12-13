from econ_kit import *


def add(d):
    d.ch('front', '', 'Econ II')
    d.add('Course map', 'Introduction to Economics II on one page', '전체 구조. 흐린 부분은 Exam 2, 3 범위',
      econ2_map(1))

    d.add('How it connects', 'Each chapter answers the question the last one left', '네 장이 이어지는 방식',
      flow([('23 How big is the economy?', 'GDP: total income = total spending'), ('24 How much of it is prices?', 'CPI and the deflator take inflation out'),
            ('25 Why are some countries rich?', 'Productivity, which needs capital'), ('26 Where does capital come from?', 'Saving, through the financial system')]),
      tbl(['The same idea appears twice', 'First', 'Again'], [
        ['Take inflation out', 'Ch 23: real GDP uses base-year prices', 'Ch 24: real interest rate, dollars of another year'],
        ['Fixed basket or current output', 'Ch 23: the deflator prices what is produced now', 'Ch 24: the CPI prices a fixed consumer basket'],
        ['Investment means new capital', 'Ch 23: I in GDP, never stocks and bonds', 'Ch 26: the demand for loanable funds'],
        ['Y – C – G', 'Ch 23: what is left of spending after C and G', 'Ch 26: national saving, equal to I when NX = 0'],
        ['Transfers are not purchases', 'Ch 23: left out of G', 'Ch 26: T is taxes minus transfers'],
        ['Capital per worker', 'Ch 25: raises Y/L, with diminishing returns', 'Ch 26: a deficit crowds out I, so growth slows']], w=['28%', '34%', '38%']))

    d.add('Easily confused', 'Pairs that are easy to confuse', '헷갈리기 쉬운 짝',
      tbl(['Ch', 'This', 'Not this', 'Tell them apart by'], [
        ['23', '**GDP**: produced inside the borders', '**GNP**: earned by the nation’s residents', 'Where it is made, or who earns it'],
        ['23', '**Investment**: new capital, housing, inventory', '**Buying stocks or bonds**', 'Was anything new produced?'],
        ['23', '**Government purchases**: goods and services', '**Transfer payments**: Social Security', 'Did the government get something back?'],
        ['23', '**Nominal GDP**: current prices', '**Real GDP**: base-year prices', 'Only real GDP isolates quantities'],
        ['24', '**CPI**: fixed basket, imports included', '**GDP deflator**: current domestic output', 'Imported jeans against a domestic tractor'],
        ['24', '**Nominal rate**: growth of dollars', '**Real rate**: growth of purchasing power', 'Real = nominal – inflation'],
        ['25', '**Technological knowledge**: shared by all', '**Human capital**: tied to one person', 'Does everyone’s productivity rise?'],
        ['25', '**Diminishing returns**: more K alone', '**Constant returns to scale**: all inputs', 'One input or every input'],
        ['25', '**Foreign direct investment**: foreign-run', '**Portfolio investment**: foreign-financed', 'Who operates the capital'],
        ['26', '**Private saving**: Y – T – C', '**Public saving**: T – G', 'Their sum is national saving'],
        ['26', '**Saving incentive**: supply shifts', '**Investment tax credit**: demand shifts', 'Interest rate falls, or rises']], w=['5%', '31%', '31%', '33%']))
