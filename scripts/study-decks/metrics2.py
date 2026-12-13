from kit import Deck
import importlib

deck = Deck('Econometrics — Final map', 'metrics2', home='/study/|학습자료')
for m in ('metrics2_0', 'metrics2_c7', 'metrics2_c8', 'metrics2_c15', 'metrics2_c17', 'metrics2_cB', 'metrics2_cC', 'metrics2_cD', 'metrics2_cE'):
    importlib.import_module(m).add(deck)
