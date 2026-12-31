from kit import Deck
import importlib

deck = Deck('Investment Analysis — Final map', 'ia', home='/study/|학습자료')
for m in ('ia0', 'ia6', 'ia7', 'ia8', 'ia9', 'ia10', 'ia11', 'ia15'):
    importlib.import_module(m).add(deck)
