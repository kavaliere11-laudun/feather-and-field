# Test suite

4768 scenarios passed, 38 failed, in 255 runs (140 tests, English and French).

| Area | Passed | Failed |
|---|---|---|
| Coops: building, moving, looks | 239 |  |
| Ducks, peafowl, geese and the dog | 257 | 26 |
| Farm moments, pond and nature | 608 | 4 |
| Garden, fields and land | 292 |  |
| Hens: eggs, chicks, cuddles, breeds | 551 | 1 |
| Orders, jobs and decorations | 316 |  |
| Other | 230 |  |
| Screens and controls | 395 |  |
| Seasonal buildings and dresses | 336 | 2 |
| Shop and real money | 290 |  |
| Shows, training and games | 557 |  |
| Start, story and settings | 443 | 5 |
| The farmer | 254 |  |

## Ducks, peafowl, geese and the dog
- calltest (en): Cuddle: the card closes, the farmer comes for her (or she turns to you for a happy bob and a quack), the cuddle counted
- calltest (en): no page errors
- calltest (fr): Cuddle: the card closes, the farmer comes for her (or she turns to you for a happy bob and a quack), the cuddle counted
- calltest (fr): no page errors
- duckfarmertest (en): box_call: a cuddle: she comes over, he picks her up and holds her, sets her down on dry land, she's off about her day
- duckfarmertest (en): box_call: her worms: she comes to his side, dabbles them up and drops them in his hand
- duckfarmertest (en): shed_call: a cuddle: she comes over, he picks her up and holds her, sets her down on dry land, she's off about her day
- duckfarmertest (en): shed_call: her worms: she comes to his side, dabbles them up and drops them in his hand
- duckfarmertest (en): house_call: a cuddle: she comes over, he picks her up and holds her, sets her down on dry land, she's off about her day
- duckfarmertest (en): house_call: her worms: she comes to his side, dabbles them up and drops them in his hand
- duckfarmertest (en): cosy_call: a cuddle: she comes over, he picks her up and holds her, sets her down on dry land, she's off about her day
- duckfarmertest (en): cosy_call: her worms: she comes to his side, dabbles them up and drops them in his hand
- duckfarmertest (en): deluxe_call: a cuddle: she comes over, he picks her up and holds her, sets her down on dry land, she's off about her day
- duckfarmertest (en): deluxe_call: her worms: she comes to his side, dabbles them up and drops them in his hand
- duckfarmertest (en): no page errors
- duckfarmertest (fr): box_call: a cuddle: she comes over, he picks her up and holds her, sets her down on dry land, she's off about her day
- duckfarmertest (fr): box_call: her worms: she comes to his side, dabbles them up and drops them in his hand
- duckfarmertest (fr): shed_call: a cuddle: she comes over, he picks her up and holds her, sets her down on dry land, she's off about her day
- duckfarmertest (fr): shed_call: her worms: she comes to his side, dabbles them up and drops them in his hand
- duckfarmertest (fr): house_call: a cuddle: she comes over, he picks her up and holds her, sets her down on dry land, she's off about her day
- duckfarmertest (fr): house_call: her worms: she comes to his side, dabbles them up and drops them in his hand
- duckfarmertest (fr): cosy_call: a cuddle: she comes over, he picks her up and holds her, sets her down on dry land, she's off about her day
- duckfarmertest (fr): cosy_call: her worms: she comes to his side, dabbles them up and drops them in his hand
- duckfarmertest (fr): deluxe_call: a cuddle: she comes over, he picks her up and holds her, sets her down on dry land, she's off about her day
- duckfarmertest (fr): deluxe_call: her worms: she comes to his side, dabbles them up and drops them in his hand
- duckfarmertest (fr): took too long

## Farm moments, pond and nature
- baskettest (en): the card whole on the screen, nothing cut
- baskettest (en): the card mid-week: two taken faded, today lit, nothing cut
- baskettest (fr): the card whole on the screen, nothing cut
- baskettest (fr): the card mid-week: two taken faded, today lit, nothing cut

## Hens: eggs, chicks, cuddles, breeds
- cuddletest (fr): trusting birds trot to the front fence to greet the farmer when he stops by

## Seasonal buildings and dresses
- snowchecktest (en): the snow lying, nothing moving: the farm rests (fewer frames, on purpose)
- snowchecktest (fr): the snow lying, nothing moving: the farm rests (fewer frames, on purpose)

## Start, story and settings
- accounttest (en): C: Delete my account (two taps): the farm online gone, signed out, the farm stays here
- agetest (en): stopped with an error
- gametest (en): the same farm after a reload
- gametest (fr): the same farm after a reload
- soundtest (fr): fading in to its volume, and really sounding

Not run here: decortest (the old test village's decorations, no longer placed there: the game's own, bought, are in dectest and grandtest (5 Dec)), emutest (needs the Firebase emulators), rulestest (needs the Firebase emulators), switchtest (needs the old and the new site).
