# Test suite

940 scenarios passed, 6 failed, in 36 runs (31 tests, English and French).

| Area | Passed | Failed |
|---|---|---|
| Coops: building, moving, looks | 12 |  |
| Ducks, peafowl, geese and the dog | 44 | 1 |
| Farm moments, pond and nature | 47 |  |
| Hens: eggs, chicks, cuddles, breeds | 13 |  |
| Orders, jobs and decorations | 73 |  |
| Other | 30 |  |
| Screens and controls | 169 |  |
| Seasonal buildings and dresses | 110 | 3 |
| Shows, training and games | 197 |  |
| Start, story and settings | 197 | 2 |
| The farmer | 48 |  |

## Ducks, peafowl, geese and the dog
- dogplaytest (fr): bridge2b: the game of fetch over within 100 s, three fetches, no going round in circles, the ball where he can get it

## Seasonal buildings and dresses
- snowchecktest (en): the snow lying, nothing moving: the farm rests (fewer frames, on purpose)
- snowchecktest (fr): speed: the snow lying takes no longer to draw (within the test browser's unevenness: a quarter, +2 ms)
- snowchecktest (fr): the snow lying, nothing moving: the farm rests (fewer frames, on purpose)

## Start, story and settings
- agetest (en): stopped with an error
- notetest (en): the eggs waiting (one or two days): from the hens' own laying

Not run here: decortest (the old test village's decorations, no longer placed there: the game's own, bought, are in dectest and grandtest (5 Dec)), emutest (needs the Firebase emulators), rulestest (needs the Firebase emulators), switchtest (needs the old and the new site).
