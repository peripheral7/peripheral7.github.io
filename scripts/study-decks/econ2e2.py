from kit import Deck
import importlib

deck = Deck('Econ II — Exam 2 map', 'econ2e2', home='/econ2/en/|Econ II', gate=False)   # Econ2 대문에서 학생들이 바로 연다(2026-12-13)
for m in ('econ2e2_0', 'econ2e2_c29', 'econ2e2_c30', 'econ2e2_c33', 'econ2e2_c28'):
    importlib.import_module(m).add(deck)
