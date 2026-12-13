from kit import Deck
import importlib

deck = Deck('Econ II — Exam 3 map', 'econ2e3', home='/econ2/ko/|Econ II', gate=False)   # Econ2 대문에서 학생들이 바로 연다(2026-12-13)
for m in ('econ2e3_0', 'econ2e3_c35', 'econ2e3_c31', 'econ2e3_c32'):
    importlib.import_module(m).add(deck)
