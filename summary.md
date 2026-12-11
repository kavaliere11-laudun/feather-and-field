# Test suite

4515 scenarios passed, 7 failed, in 242 runs (133 tests, English and French).

| Area | Passed | Failed |
|---|---|---|
| Coops: building, moving, looks | 239 |  |
| Ducks, peafowl, geese and the dog | 284 |  |
| Farm moments, pond and nature | 610 | 1 |
| Garden, fields and land | 292 |  |
| Hens: eggs, chicks, cuddles, breeds | 535 | 1 |
| Orders, jobs and decorations | 316 |  |
| Other | 58 |  |
| Screens and controls | 395 |  |
| Seasonal buildings and dresses | 333 | 3 |
| Shop and real money | 290 |  |
| Shows, training and games | 539 |  |
| Start, story and settings | 394 | 2 |
| The farmer | 230 |  |

## Farm moments, pond and nature
- fishtest (fr): a tap outside the green: a try gone ("Missed! 2 tries left"), still on

## Hens: eggs, chicks, cuddles, breeds
- cuddletest (fr): trusting birds trot to the front fence to greet the farmer when he stops by

## Seasonal buildings and dresses
- snowchecktest (en): speed: the snow lying takes no longer to draw (within the test browser's unevenness: a quarter, +2 ms)
- snowchecktest (en): the snow lying, nothing moving: the farm rests (fewer frames, on purpose)
- snowchecktest (fr): the snow lying, nothing moving: the farm rests (fewer frames, on purpose)

## Start, story and settings
- accounttest (en): C: Delete my account (two taps): the farm online gone, signed out, the farm stays here
- agetest (en): stopped with an error

Not run here: decortest (the old test village's decorations, no longer placed there: the game's own, bought, are in dectest and grandtest (5 Dec)), emutest (needs the Firebase emulators), rulestest (needs the Firebase emulators), switchtest (needs the old and the new site).
