from kit import Deck
import importlib

deck = Deck('Business Finance — Final map', 'bf', home='/study/|학습자료')
for m in ('bf0', 'bf8', 'bf9', 'bf10', 'bf11', 'bf12', 'bf13', 'bf14', 'bf15'):
    importlib.import_module(m).add(deck)
