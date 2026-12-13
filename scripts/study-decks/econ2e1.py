from kit import Deck
import importlib

deck = Deck('Econ II — Exam 1 map', 'econ2e1', home='/econ2/ko/|Econ II')
for m in ('econ2e1_0', 'econ2e1_c23', 'econ2e1_c24', 'econ2e1_c25', 'econ2e1_c26'):
    importlib.import_module(m).add(deck)
