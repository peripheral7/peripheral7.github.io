# 2026-12-09 검토에서 나온 고칠 곳을 한 번에 반영한다(한 번만 돌린다).
import io, json, re
G = 'public/econ2/graphs/'
def rd(p): return io.open(G + p, encoding='utf-8', newline='').read()
def wr(p, s): io.open(G + p, 'w', encoding='utf-8', newline='').write(s)
def sub(p, pairs, need=True):
    s = rd(p); n = 0
    for a, b in pairs:
        c = s.count(a)
        if need and not c: print('  없음:', p, a[:50])
        n += c; s = s.replace(a, b)
    wr(p, s); print(p, n)

# 한다체 → 합니다체 (한국어 글에만 걸린다)
def polite(t):
    t = re.sub(r'아니다(?=[.)\'"\]]|$)', '아닙니다', t)
    t = re.sub(r'(?<=[A-Za-z0-9%)"*′’])( ?)다(?=[.)]|$)', lambda m: m.group(1) + '입니다', t)
    return t

# exam3.js
sub('exam3.js', [
    ("rs: T('ε ↑ 1.25', 'ε ↑ 1.25')", "rs: 'ε = 1.25'"), ("rs: 'NX ↓ −10'", "rs: 'NX = −10'"), ("rs: 'NCO ↓ −10'", "rs: 'NCO = −10'"),
    ('SRPC 위 이동', 'SRPC 상의 이동'), ('NCO 곡선 위 이동', 'NCO 곡선상의 이동'), ('NCO 곡선 위의 이동', 'NCO 곡선상의 이동'), ("T('NCO 곡선 위', 'Along NCO')", "T('NCO 곡선상', 'Along NCO')"),
    ("xTitle: T('자국 통화량', 'Quantity of domestic currency')", "xTitle: T('외화로 바꾸는 자국 통화', 'Domestic currency exchanged')"),
    ('Korean goods relatively dearer', 'Korean goods relatively more expensive'),
    ("Object.assign(A.COND, EN ? {} : {\n      '외국 관광객이 한국 화장품 구매'".replace('\n', '\r\n'),
     ("Object.assign(A.COND, EN ? {\n"
      "      'A foreign tourist buys Korean cosmetics': 'If a foreign tourist buys Korean cosmetics,', 'A Korean student subscribes to a U.S. streaming service': 'If a Korean student subscribes to a U.S. streaming service,',\n"
      "      'Hyundai builds a plant in the U.S.': 'If Hyundai builds a plant in the U.S.,', 'A Korean buys U.S. stock': 'If a Korean buys U.S. stock,', 'A Japanese pension fund buys Korean bonds': 'If a Japanese pension fund buys Korean bonds,',\n"
      "      'National saving rises': 'If national saving rises,', 'The won appreciates': 'If the won appreciates,', 'Korean prices rise faster than foreign prices': 'If Korean prices rise faster than foreign prices,',\n"
      "      'Foreign prices rise faster': 'If foreign prices rise faster,', 'Bank of Korea expands money (PPP)': 'If the Bank of Korea expands the money supply and PPP holds,',\n"
      "      'Korean prices +4% a year, U.S. +1% (PPP)': 'If Korean prices rise 4% and U.S. prices 1% and PPP holds,'\n"
      "    } : {\n      '외국 관광객이 한국 화장품 구매'").replace('\n', '\r\n')),
])
# exam1.js
sub('exam1.js', [
    ('Consumers switch away from goods that got dearer', 'Consumers switch away from goods that got more expensive'),
    ('Imported consumer goods get dearer', 'Imported consumer goods get more expensive'),
    ('Domestically made factory machines get dearer', 'Domestically made factory machines get more expensive'),
    ("rs: T('CPI ↑ 125', 'CPI ↑ 125')", "rs: 'CPI = 125'"),
])
# 한국어 app.js: 결과 문장을 합니다체로, GDP · C · G 는 '증가/감소'
sub('app.js', [
    ("const last = k === toks.length - 1, end = last ? '다.' : t.partEnd ? '며,' : '고';", "const last = k === toks.length - 1, end = last ? '니다.' : t.partEnd ? '며,' : '고';"),
    ("(qty(t.n) ? '감소' : '하락')) + (last ? '한' : '하') : '그대로' + (last ? '이' : '이');", "(qty(t.n) ? '감소' : '하락')) + (last ? '합' : '하') : '그대로' + (last ? '입' : '이');"),
    ("const qty = (n) => /^(Y|L|U|", "const qty = (n) => /^(Y|L|U|GDP|명목 GDP|실질 GDP|"),
    ("|| /^[SI]$/.test(n);", "|| /^[SICG]$/.test(n);"),
    ('주가 ↑ → 부 ↑ → C ↑', '주가 ↑ → 자산(부) ↑ → C ↑'), ('주가 ↓ → 부 ↓ → C ↓', '주가 ↓ → 자산(부) ↓ → C ↓'),
])
sub('en/app.js', [('1/P, P recover', '1/P and P return')])
sub('index.html', [('(부 효과 · 이자율 효과 · 환율 효과)', '(자산효과 · 이자율 효과 · 환율 효과)'), ('<h3>곡선 위 이동 <small>· AD 변화</small></h3>', '<h3>SRPC 상의 이동 <small>· AD 변화</small></h3>'),
    ('app.js?v=20261205a', 'app.js?v=20261209a'), ('quiz-data.js?v=20261205a', 'quiz-data.js?v=20261209b'), ('quiz.js?v=20261209a', 'quiz.js?v=20261209b'), ('real-ko.js?v=20261205a', 'real-ko.js?v=20261209a')])
sub('en/index.html', [('what got dearer', 'what got more expensive'), ('app.js?v=20261205a', 'app.js?v=20261209a'), ('quiz-data.js?v=20261205a', 'quiz-data.js?v=20261209b'), ('quiz.js?v=20261209a', 'quiz.js?v=20261209b')])
sub('quiz.js', [('quiz-bank.json?v=20261209a', 'quiz-bank.json?v=20261209b')])
sub('quiz-data.js', [('합시입니다', '합시다'), ('어떻게 움직이는가(점 B)?', '어떻게 움직입니까(점 B)?'), ('물건이 아니다.', '물건이 아닙니다.')])

# real-ko.js: 용어 · 문체
s = rd('real-ko.js'); t = polite(s)
for a, b in (('실망실업자', '구직단념자'), ('늘었을까(', '늘었을까요('), ('달러 지수(broad)', '광범위 달러 지수'), ('같은 금액만큼 줍니다', '같은 금액만큼 줄어듭니다')): t = t.replace(a, b)
wr('real-ko.js', t); print('real-ko.js', sum(1 for x, y in zip(s.split('\n'), t.split('\n')) if x != y), '줄')

# quiz-bank.json: 한국어 쪽(쌍의 첫째)만
s = rd('quiz-bank.json'); tail = s[len(s.rstrip()):]; d = json.loads(s); n = [0]
def ko(p):
    v = polite(p[0]).replace('SRPC 위 이동', 'SRPC 상의 이동').replace('dearer', 'more expensive')
    if v != p[0]: n[0] += 1; print('  ', p[0][-40:], '→', v[-44:])
    p[0] = v; p[1] = p[1].replace('dearer', 'more expensive')
for c in d['ch']:
    for m in c['mc']:
        ko(m['q']); [ko(o) for o in m['opts']]; [ko(x) for x in m['sol']]
        if m.get('trap'): ko(m['trap'])
        if m.get('term'): ko(m['term'])
wr('quiz-bank.json', json.dumps(d, ensure_ascii=False, separators=(',', ':')) + tail); print('quiz-bank.json', n[0])
