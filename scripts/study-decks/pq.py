"""강의에서 계산형 Practice Problem(BF: Practice Question · Your turn, IA: Practice Problem · Practice Question)으로 나온 내용을 다루는 슬라이드의 태그(사용자 2026-12-13).
{(과목, 장 key, 슬라이드의 짧은 이름): 문제가 있는 강의 슬라이드 쪽}. '이름|쪽'이면 Practice problem 대신 그 이름을 쓴다.
강의에 연습문제가 없는 장(BF 10, IA 8 · 9 · 10 · 15)에는 없다. 본문의 예제(Example)만 있는 슬라이드에도 붙이지 않는다."""
PQ = {
 ('bf', 'c8', 'NPV'): '7', ('bf', 'c8', 'Payback and AAR'): '10', ('bf', 'c8', 'IRR'): '16, 23', ('bf', 'c8', 'Exclusive projects'): '25',
 ('bf', 'c9', 'In or out'): '21', ('bf', 'c9', 'Pro forma to NPV'): '21', ('bf', 'c9', 'NWC'): '21', ('bf', 'c9', 'Depreciation'): 'Mini case|31', ('bf', 'c9', 'Full case'): 'Mini case|31',
 ('bf', 'c11', 'One asset'): '9',
 ('bf', 'c12', 'Equity'): '18', ('bf', 'c12', 'Debt, preferred'): '18', ('bf', 'c12', 'WACC'): '18',
 ('bf', 'c13', 'Leverage'): '15', ('bf', 'c13', 'M&M, no taxes'): '15', ('bf', 'c13', 'Taxes'): '21', ('bf', 'c13', 'Optimum'): '30',
 ('bf', 'c14', 'Cash dividend'): '9', ('bf', 'c14', 'Repurchase'): '21', ('bf', 'c14', 'Splits, evidence'): '30, 34',
 ('ia', 'c6', 'Two assets'): '48', ('ia', 'c6', 'CAL'): '48', ('ia', 'c6', 'Index model'): '48', ('ia', 'c6', 'P* and time'): '44, 48',
 ('ia', 'c7', 'Beta and SML'): '43, 47', ('ia', 'c7', 'Alpha'): '45, 49', ('ia', 'c7', 'Evidence'): '51', ('ia', 'c7', 'APT'): '53',
 ('ia', 'c11', 'Duration'): '10, 12', ('ia', 'c11', 'Convexity'): '36, 38, 40', ('ia', 'c11', 'Immunization'): '21, 23, 25', ('ia', 'c11', 'Matching'): '23, 29',
}


def tag(course, ch, short):
    v = PQ.get((course, ch, short))
    if not v: return ''
    name, pages = v.split('|') if '|' in v else ('Practice problem', v)
    return f'<span class="pq">{name}</span><span class="pq sl">Lecture slide{"s" if "," in pages else ""} {pages}</span>'   # 사각형 두 개: 연습문제 | 강의 쪽수
