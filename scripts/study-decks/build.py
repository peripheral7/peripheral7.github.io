"""python scripts/study-decks/build.py  → public/study/{bf,ia,econ2e1,econ2e2,econ2e3,metrics1,metrics2}/index.html"""
import importlib, pathlib, re, sys
here = pathlib.Path(__file__).parent; sys.path.insert(0, str(here)); sys.dont_write_bytecode = True
for c in sys.argv[1:] or ['bf', 'ia', 'econ2e1', 'econ2e2', 'econ2e3', 'metrics1', 'metrics2']:
    d = importlib.import_module(c).deck
    f = here.parent.parent / 'public' / 'study' / c / 'index.html'
    f.parent.mkdir(exist_ok=True); f.write_text(d.html(), encoding='utf-8', newline='\n')
    idx = f.parent.parent / 'index.html'; n = 1                # 목차의 장 링크(#번호)도 맞춘다
    t = idx.read_text(encoding='utf-8')
    for key, _, _, sl in d.groups:
        t = re.sub(rf'href="{c}/#\d+" data-ch="{key}"', f'href="{c}/#{n}" data-ch="{key}"', t); n += len(sl)
    idx.write_text(t, encoding='utf-8', newline='\n')
    print(f, sum(len(g[3]) for g in d.groups), 'slides')
