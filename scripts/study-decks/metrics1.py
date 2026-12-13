from kit import Deck
import importlib

deck = Deck('Econometrics — Midterm map', 'metrics1', home='/study/|학습자료')
for m in ('metrics1_0', 'metrics1_c2', 'metrics1_c3', 'metrics1_c4', 'metrics1_c5', 'metrics1_c6'):
    importlib.import_module(m).add(deck)
