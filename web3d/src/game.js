// The game itself (the new game play, Audrey's brief of 24 Oct 2026: claude/game-plan-v2.md), release 1 step 1: a new
// farm. The farm's state and its rules so far, saved on the phone with checks on every load (Audrey: "Take security of the
// game into account please"), and the game's words in English and French. The 3D village (main.js) draws it.
//
// The farm: coins, XP (the level always comes from the XP, never from the save), the farmer (him or her, and a name),
// the fields owned, the coops (a breed, how far it's been done up: 0 rustic .. 4 Deluxe, where it stands on your land, the
// eggs waiting in its nest, its feeder) and the birds: each breed's forever trio, a rooster
// and two hens with three different personalities, who stay for good and earn experience and trust.
//
// Step 3, eggs and feed: each hen lays twice a day on the phone's own clock, once in the morning and once in the
// afternoon, at times of her own that change from day to day, while her coop's feeder has food in it and its nest has
// room. Tap the nest and the eggs are sold. The feeder goes down as the trio eats; fill it for a few coins. Away from the
// game, the eggs of the last two days are there when you come back; a clock put back gives nothing.
//
// Step 5, levels and land: the XP fills the level ring; a new level's card once, saying what it brings. The farm is split
// into fields along its lanes and the stream; the home field is yours from the start and one more can be bought at each
// level, nearest first, from 100 coins at level 2 to 10,000 at level 30; the rest is wild meadow, fenced off. Then coops
// where you like: each stands where you put it on your land (its middle and which way it faces), moved whenever you like;
// trees, bushes and rocks where it goes are cleared, for good.
//
// Step 6, new breeds by level: the Buff Orpingtons at level 5, the Silkies (white) at 6, the Cream Legbars at 11, the Light
// Brahmas at 17, each a forever trio with its own rustic coop. At its level the level card offers to place it at once;
// otherwise it waits in Your coops (a red dot on the little barn in the top bar) till the player places it. A breed's
// coop only once its level has come, and one each.
//
// Step 8, the Breed Book: a page for each breed (bookPages), found once its coop is on the farm. Nothing new is saved.
//
// Step 4, chicks: now and then a hen goes broody (each morning at 7, a good mum more often than the others; one brood at a
// time in a coop, a day's rest after one, never on the farm's first day). She sits on her eggs for a day (laying none for
// sale), they hatch the next morning (2 or 3 chicks, a good mum 3 or 4) and she raises them; two days later, late in the
// morning, they're grown and go to a new farm, and their coins are yours. Each youngster is a young hen or rooster with a
// rating, 1 to 5 stars, from its parents' experience (stars) and a little luck, and a better one sells for more (Audrey,
// 24 Oct: "In the logic that the chickens from the coop gains experience and produce better and better babies"); a brood
// gives its parents experience.

import { PACKS, LOCALE, langOk, phoneLang, register, tr, ordinal, elide, frSpaces, deIn } from './lang.js';      // (elide: French "d’Olive")
export const SAVE_KEY = 'ff3d.farm';
const SAVE_V = 1;

// ---- the words
export const TEXT = {
  en: {
    brand: 'Feather & Field', tagline: 'A flock to love for good',
    level: 'Level', coins: 'Coins', settings: 'Settings', close: 'Close',
    welcome_title: 'Welcome to your farm',
    welcome_body: 'Three Rhode Island Reds are waiting for you: a rooster and two hens. They’re yours for good, so get to know them!',
    lang: 'Language',
    your_farmer: 'Your farmer', him: 'Him', her: 'Her', name: 'Name', start: 'Start my farm',
    hint_start: 'Tap a bird to meet it. Drag to look around, pinch to zoom.',
    hint_move: 'Drag to look around, pinch to zoom, tap a bird.',
    turn_tip_phone: 'Best played sideways: turn your phone', turn_tip_tablet: 'Best played sideways: turn your tablet',
    hen: 'Hen', rooster: 'Rooster', duck: 'Duck', drake: 'Drake', peahen: 'Peahen', peacock: 'Peacock',
    forever_h: 'In your flock for good', forever_r: 'In your flock for good',
    personality: 'Personality', experience: 'Experience', trust: 'Trust',
    exp_none: 'Just arrived: experience grows with time on the farm and with the love you give.',
    trust_lv0: 'Shy', trust_lv1: 'Friendly', trust_lv2: 'Trusting', trust_lv3: 'Best friend',
    trust_body: 'Cuddles build trust: one counts every 6 hours.',
    exp_how: 'Stars come with time on the farm, cuddles and raising chicks.', exp_top: 'All five stars!',
    exp_eggs: 'Each star makes her eggs {n} coins dearer: {p} coins an egg now.', exp_chicks: 'The more stars, the better his chicks.', exp_ducklings: 'The more stars, the better his ducklings.', exp_peachicks: 'The more stars, the better his peachicks.',
    trust_next: '{n} more cuddles to “{level}”', trust_next1: '1 more cuddle to “{level}”', trust_greets: 'Comes to the fence to greet {farmer}.',
    cuddle_btn: '♥ Cuddle', happy_left: 'Happy after a cuddle: {when} left', cuddle_night: 'Cuddles in the morning: everyone here is asleep.',
    cuddle_done: '{farmer} gives {name} a cuddle ♥ +{xp} XP', trust_up1: '{name} is getting friendly with {farmer}.',
    trust_up2: '{name} trusts {farmer} now, and comes to the fence to say hello.', trust_up3: '{name} and {farmer} are best friends! +{xp} XP',
    star_up: '★ {name} has earned a new star!',
    lives_in: 'Lives in: {coop}', since: 'On your farm since {date}',
    coop_rustic: '{coop} (rustic)',
    level_title: 'Level {n}', level_xp: '{xp} of {need} XP to level {next}', level_top: 'Top level!',
    level_how: 'Look after your birds to earn XP.',
    level_up: 'Level {n}!', level_up_sub: 'Your farm is growing.', road50: 'Now 50 levels: a new level comes more often.', level_new: 'New at this level', level_gift: 'A gift for your new level: +{c} coins',
    land_new: 'A field is ready to restore: {c} coins', land_show: 'See the field', level_next_land: 'At level {n}: another field to restore',
    land_count: 'Your land: {n} fields', land_count1: 'Your land: 1 field', land_all: 'All the land is yours!',
    land_title: 'An overgrown field', land_body: 'This field is part of your farm, but it has gone wild: brambles, nettles and old odds and ends. Restore it and it’s ready for your coops, for good.',
    land_buy: 'Restore for {c} coins', land_broke: 'Not enough coins yet ({c})', land_bought: 'The field is restored!', land_wild: 'Overgrown field · to restore at level {n}',
        sale_sign: 'TO RESTORE', bub_sale: 'To restore',
    coop_lives: '{names} live here.', and: 'and', rustic: 'rustic',
    look_rustic: 'Rustic', look_mended: 'Mended', look_snug: 'Snug', look_cosy: 'Cosy', look_deluxe: 'Deluxe',
    up_next: 'Upgrade to {look}', up_btn: 'Upgrade · {c} coins', up_broke: 'Not enough coins ({c})', up_top: 'The finest coop on the farm.',
    up_rir_mended: 'A little shed, half painted red, in a bigger pen.', up_rir_snug: 'The Red Barn, in a roomier pen.',
    up_rir_cosy: 'A porch with a bench, lanterns, flowers, and a bigger garden with a swing, a sand bath and a cabbage to peck.',
    up_rir_deluxe: 'A second floor, a copper roof with a cupola, a fountain, a xylophone, a sandbox and the biggest garden, with white pickets and roses.',
    up_orp_mended: 'A little woven hazel hut, half daubed with clay, under new thatch, in a bigger pen.', up_orp_snug: 'The Thatched Cottage, in a roomier pen.',
    up_orp_cosy: 'Hollyhocks, roses, a bench under a rose arch, a lantern, and a bigger garden with a swing, a tin bath of sand and a cabbage to peck.',
    up_orp_deluxe: 'A taller cottage in Suffolk pink with windows in its thatch and a straw pheasant on the roof, a pump and trough, a sand pit under a thatched parasol, a xylophone and the biggest garden, with white pickets and roses.',
    up_sil_mended: 'A little bamboo hut with a roof of split bamboo, half painted in its colour, in a bigger pen.', up_sil_snug: 'The Pagoda Coop, in a roomier pen.',
    up_sil_cosy: 'A cherry tree in blossom, a stone lantern, paper lanterns, and a bigger garden with a swing under a little red gate, a glazed bowl of sand and a cabbage to peck.',
    up_sil_deluxe: 'Three tiers with little gold bells, a koi pond, a zen garden of raked sand, a bamboo xylophone and the biggest garden, with white pickets and roses.',
    up_leg_mended: 'A little stone hut with its roof slated half way and a new door, in a bigger pen.', up_leg_snug: 'The Stone Cottage, in a roomier pen.',
    up_leg_cosy: 'Duck-egg blue windows, wisteria, a dovecote, blue hydrangeas, and a bigger garden with a swing from an apple tree, a wheelbarrow of sand and a cabbage to peck.',
    up_leg_deluxe: 'A storey taller with dormers, a slate porch and two chimneys, a little blue boat full of sand, a water butt, a xylophone and the biggest garden, with white pickets and roses.',
    up_bra_mended: 'A little cabin of new peeled logs under a roof of rough boards, in a bigger pen.', up_bra_snug: 'The Timber Lodge, in a roomier pen.',
    up_bra_cosy: 'A woodpile under its own little roof, a wreath on the door, a birdhouse, toadstools and ferns, and a bigger garden with a swing on log posts, a half log full of sand and a cabbage to peck.',
    up_bra_deluxe: 'A storey taller with a gable over the door, a chimney of river stones and a carved bear, a crib of logs full of sand, water from a log flume, a xylophone and the biggest garden, with white pickets and roses.',
    up_pol_mended: 'Its brick rebuilt, a stubby pine tower half painted and a first pair of sails turning, in a bigger pen.', up_pol_snug: 'The Little Windmill, in a roomier pen.',
    up_pol_cosy: 'Painted Dutch green under red tiles, striped sails, tulips, clogs by the door, and a bigger garden with a swing, a giant clog full of sand and a cabbage to peck.',
    up_pol_deluxe: 'A taller mill in cream and Delft blue with a copper cap and a gallery, a tiled sandbox, a canal with a drawbridge, a windmill feeder, a xylophone and the biggest garden, with white pickets and roses.',
    up_aya_mended: 'Walls of woven bamboo on a stone base and new clay tiles half laid, in a bigger pen.', up_aya_snug: 'The Javanese House, in a roomier pen.',
    up_aya_cosy: 'Green glazed tiles, a frangipani in flower, a banana plant and orchids, and a bigger garden with a swing under a tiled roof, a woven tray of sand and a cabbage to peck.',
    up_aya_deluxe: 'Taller, black and gold, with cream walls, red posts and ceremonial umbrellas, a sand pit of temple stone, a water jar, a little gamelan and the biggest garden, with white pickets and roses.',
    up_coc_mended: 'The lattice wall bare under a new plain roof, a roll of new felt waiting by the wall, in a bigger pen.', up_coc_snug: 'The Round Yurt: white felt with a blue band, a red door with gold diamonds and a red crown ring, in a roomier pen.', up_coc_cosy: 'A blue roof with gold ropes, a carpet at the door, lanterns and a line of bright cloths, and a bigger garden with a swing under a little blue roof, a brass basin of sand and a cabbage on a blue post.', up_coc_deluxe: 'Taller, with a second little red roof and a gold ball on top, a blue-and-white porcelain fountain, a red chest of sand, brass pipes to ring, a little yurt of a feeder and the biggest garden, with white pickets and roses.',
    up_ara_mended: 'New bare wooden shingles going up and a sawhorse by the wall, in a bigger pen.', up_ara_snug: 'The Mountain Hut: shingle walls the blue-green of her eggs, a red door and a woven band under the eaves, in a roomier pen.', up_ara_cosy: 'A veranda on red posts with peppers drying, a blanket and clay pots, a monkey puzzle tree, and a bigger garden with a swing under a little shingle roof, a log trough of sand and a cabbage on a red post.', up_ara_deluxe: 'A storey taller with a balcony and white diamonds in the shingles, a mountain spring, sand ringed with stones, a pan flute of canes to play, a little hut of a feeder and the biggest garden, with white pickets and roses.',
    up_mar_mended: 'The walls being rendered cream from the top down and a new roof of bright round tiles, a mason’s trestle and a bucket of lime, in a bigger pen.', up_mar_snug: 'The French Farmhouse: cream walls, pale blue shutters and a roof of round tiles, in a roomier pen.', up_mar_cosy: 'A wisteria pergola across the front, a bread oven, geraniums and lavender, and a bigger garden with a swing under a blue arbour, a wine crate full of sand and a cabbage hung from a street lamp.', up_mar_deluxe: 'A storey taller with a dovecote tower and two white doves, a stone fountain, a game of boules in the sand, green bottles to ring, a dovecote feeder and the biggest garden, with white pickets and roses.',
    up_sus_mended: 'New boards half painted and a new roof of stone slates, the ladder still up, in a bigger pen.', up_sus_snug: 'The Village Cottage of honey-coloured stone, in a roomier pen.', up_sus_cosy: 'A stone porch with climbing roses, window boxes and a lantern, and a bigger garden with a swing under a little lych-gate, a trug full of sand and a cabbage on a signpost.', up_sus_deluxe: 'A storey taller with a dormer and two chimneys, a village well, a blue wagon of sand, milk bottles to ring, a pillar-box feeder and the biggest garden, with white pickets and roses.',
    up_call_mended: 'New pine boards half painted duck-egg blue, half a roof of new shingles, its pond cleaned and stones being laid, in a bigger pen.', up_call_snug: 'The Floating House on its raft, in a roomier pen.',
    up_call_cosy: 'A little yellow houseboat with a curved teal roof, bunting, flower boxes, a rowing boat, a wider pond and a beach ball to play with.',
    up_call_deluxe: 'White and navy under a red roof, a little lighthouse, Monet’s green bridge to the door, a fountain, water lilies everywhere, a beach ball and the biggest garden, with white pickets and roses.',
    up_pea_mended: 'New brick half plastered, the marble arches in and the dome a bamboo frame under a blue sheet, in a bigger pen.', up_pea_snug: 'The Garden Pavilion under its turquoise dome, in a roomier pen.',
    up_pea_cosy: 'Pink as Jaipur under a rose dome, marigold garlands, jasmine in brass pots, and a bigger garden with a swing under a little dome, a sandstone basin of sand and a cabbage on a brass lamp-post.',
    up_pea_deluxe: 'White marble inlaid with flowers, a white and gold dome, four slender minarets, a marble pool with a fountain, a marble basin of sand, porcelain cups to ring and the biggest garden, with white pickets and roses.',
    up_next_l: 'Next look', upic_mended: '🥚 More eggs', upic_snug: '🥚 Eggs every day', upic_cosy: '🥚 Evening eggs · 🐣 better chicks', upic_deluxe: '🥚 More evening eggs · 🐣 better chicks', cuddle_short: '♥ Cuddle all', cuddle_in: '♥ in {when}', cuddle_sleep: '♥ In the morning', inside_short: 'Look inside', theme_winter_l: '❄️ Winter', theme_in: 'Move in', theme_out: 'Move out',
    fish_full: 'Bag full', tin_tomorrow: 'Tomorrow',
    groom_title: 'Getting {name} ready', groom_wash: 'Wash', groom_brush: 'Brush', groom_shine: 'Shine', groom_tip_wash: 'Rub the muddy patches with the sponge', groom_tip_brush: 'Brush the ruffled feathers, head to tail', groom_tip_shine: 'Polish the dull spots with the cloth', groom_ready: 'Show-ready', groom_chance: 'Chance of a rosette', groom_go: 'Off to the show · {fee}', groom_skip: 'Enter without grooming', groom_done: 'All ready!',
    shop_noapple: 'The shop can’t reach Apple just now.', shop_again: 'Try again',
    upfx_mended: 'Fewer days without an afternoon egg.', upfx_snug: 'Two eggs a day, every day.',
    upfx_cosy: 'Now and then an evening egg too. Chicks a little better. A cuddle counts again after 5 hours.',
    upfx_deluxe: 'An evening egg every other day. Better chicks. A cuddle counts again after 4 hours.',
    up_room: 'Its bigger pen needs more room here: move the coop first.', up_done: '{coop} is now {look}! +{xp} XP', up_busy: '{farmer} is in the pen: try again in a moment.',
    toy_ice: 'Ice patch', toy_igloo: 'Igloo', toy_den: 'Cake den', toy_spin: 'Roundabout', toy_bounce: 'Bouncer', toy_chute: 'Slide', toy_train: 'Toy train', toy_roll: 'Snowball', toy_soak: 'Warm bath', toy_lift: 'Chairlift', toy_striker: 'Strength game', toy_mirror: 'Ice mirror', toyl_ice: 'They slide across it on their feet.', toyl_igloo: 'A hen pops in and peeks out of the door.', toyl_den: 'A hen pops in and peeks out of the door.', toyl_spin: 'A hen hops on and goes round and round.', toyl_bounce: 'A hen jumps on and bounces.', toyl_chute: 'Up the steps, and down she slides.', toyl_train: 'A hen rides it round the track.', toyl_roll: 'A hen pushes it along and it grows.', toyl_soak: 'A hen settles in for a warm soak.', toyl_lift: 'A hen rides the chair up and back.', toyl_striker: 'A peck on the pad, and up goes the puck to the bell.', toyl_mirror: 'The peacock shows off his fan to it.', toy_who: 'Who’ll have a go?', toy_need: '{lv} ♥♥ or more: they’ll have a go.', toy_night: '💤 They’re asleep: in the morning.', toy_none: 'Nobody about just now.', toy_go_ok: '{name} has a go: {toy}!', toy_go_no: '{name} isn’t sure yet: more trust needed (♥♥).', toy_busy: '{name} is busy just now.', next_toy: 'cheering {name} on',
    up_toys: 'New in the garden', set_sec_game: 'Game', set_sec_farm: 'My farm', set_sec_about: 'About', up_watch: '▶ Watch them play', up_watch_later: 'They’re busy just now: they’ll play with it in a little while.', toy_swing: 'Swing', toyl_swing: 'A hen hops on and rides it.', toy_dust: 'Dust bath', toyl_dust: 'They roll in it to clean their feathers.', toy_cabbage: 'Treat on a string', toyl_cabbage: 'They peck it and set it spinning.', toy_ladder: 'Perch ladder', toyl_ladder: 'They climb up for a look round.', toy_xylo: 'Xylophone', toyl_xylo: 'Each peck plays a note.', toy_ball: 'Beach ball', toyl_ball: 'The ducks nudge it across the pond.',
    move_body: 'Put it anywhere on your land. Trees, bushes and rocks in the way are cleared.', move_btn: 'Move this coop',
    move_hint: 'Drag the coop, or tap where it should go.', move_ok: 'A good spot!', move_clear: 'A good spot! What’s in the way will be cleared.',
    move_land: 'Only on your own land.', move_lane: 'Not on a lane or in the water.', move_room: 'Not enough room here.', move_grow: 'Not enough room here for its bigger pen later: the dotted line shows how big it grows.', move_small: 'It fits for now, but its bigger pen won’t fit here later (the dotted line).', move_coop: 'Too close to another coop.',
    move_gate: 'Its gate would be shut in here.', move_turn: 'Turn', move_cancel: 'Cancel', move_place: 'Put it here', moved: 'The coop is in its new place!',
    move_busy: 'One moment: it’s busy at this coop. The move will start by itself as soon as it’s free.',
    coops_title: 'Your coops', coops_aria: 'Your coops', coops_waiting: 'A new coop is waiting for you', coops_new: 'New!', trio_new: 'New breed: {breed}!', trio_new_col: 'New Silkie colour: {col}!',
    trio_body: 'A rooster and two hens to join your farm, with their own coop. Put it anywhere on your land.', trio_body_duck: 'A drake and two ducks to join your farm, with their own house on a pond. Put it anywhere on your land.', trio_body_pea: 'A peacock and two peahens to join your farm, with their own garden pavilion. Put it anywhere on your land.',
    place_now: 'Place their coop now', later: 'Later', later_note: 'It waits for you in your Book, for whenever you like.', place_btn: 'Place it',
    move_short: 'Move', coops_next: 'At level {n}: {breed}', coops_all: 'Every breed is on your farm!',
    no_room: 'No room on your land for another coop yet: restore the next field.', welcome_trio: 'Welcome, {names}!',
    book_title: 'Breed Book', book_btn: '📖 Breed Book', book_found: '{n} of {all} breeds found', book_found1: '1 of {all} breeds found',
    book_on_farm: 'On your farm: {names}', book_at_level: 'Comes at level {n}', book_waiting: 'Their coop is ready: place it whenever you like',
    book_price: '{p} coins an egg, plus a coin for each star of the hen', book_price_duck: '{p} coins an egg, plus a coin for each star of the duck', book_price_pea: '{p} coins an egg, plus a coin for each star of the peahen', book_coop: '{coop}, rustic to start', book_more: 'More pages to come.',
    shows_title: 'Shows', shows_aria: 'Shows', shows_new: 'a new show is open',
    shows_how1: 'Enter one bird in each show. The judge looks at its stars, and at how calm it is in the judge’s hands (trust). A Diva shines a little more.',
    shows_how2: 'Results the next morning at 7:00. 1st, 2nd and 3rd win a rosette, coins and XP, and the rosette stays on the bird’s card for good.',
    shows_how3: 'A win at the County show or the National Championship makes your bird a champion.',
    shh_judge: 'Stars, trust, grooming', shh_judge_l: 'What the judge looks at. 👑 A Diva shines more.', shh_when: 'Judged next morning', shh_when_l: 'One bird in each show', shh_seven: '7:00', shh_prize: 'Top 3: a rosette, coins, XP', shh_prize_l: 'The rosette stays on her card', shh_champ: 'Win County or National', shh_champ_l: 'Your bird becomes a champion',
    show_v: '{town} Village Show', show_c: '{county} County Show', show_n: 'National Poultry Championship',
    show_any: 'Any breed can enter', show_only: '{breed}s only', show_locked: 'From level {n}',
    show_when: 'Results at 7:00, in {when}', show_prizes: 'Prizes: 1st {a} · 2nd {b} · 3rd {c} coins',
    show_chance: '{name} · chance of a rosette: {word} ({p}%)', chance0: 'slim', chance1: 'fair', chance2: 'good', chance3: 'great',
    show_enter: 'Enter {name} · {fee}', show_other: 'Choose another bird', show_pick: 'Enter',
    show_in: '{name} is entered: results at 7:00, in {when}', show_none_breed: 'None of your birds is a {breed}.',
    show_none_busy: 'All your birds are entered in other shows.', show_broke: 'Not enough coins: the entry is {fee}',
    show_entered: '{name} is entered in the {show}!', show_card_in: 'In the {show}: results at 7:00, in {when}',
    results_title: 'Show results', res_place: '{name} came {place} in the {show}!', res_none: '{name} didn’t place in the {show} this time ({place} of {of}). Time on the farm and cuddles will help.',
    res_champ: '{name} is a champion now!', res_in: 'The show results are in!',
    rosettes: 'Rosettes', ros_none: 'No rosettes yet: tap Shows to enter one.', tier_v: 'Village', tier_c: 'County', tier_n: 'National',
    shop_title: 'The farm shop', shop_coins: 'Coins come from your eggs, your grown chicks, shows and jobs. Spend them on your farm:',
    dec_flowers: 'Cottage flower bed', dec_birdbath: 'Bird bath', dec_beehives: 'Beehives', dec_duckhouse: 'Duck house', dec_greenhouse: 'Greenhouse', dec_windmill: 'Windmill', dec_bandstand: 'Bandstand', dec_statue: 'Golden cockerel', dec_fountain: 'Golden Egg Fountain', dec_rose_arbour: 'Rose Arbour', dec_dovecote: 'Dovecote', dec_tractor: 'Red Tractor', dec_orchard: 'Little Orchard', dec_tree_house: 'Tree House', dec_hot_air_balloon: 'Hot-Air Balloon', dec_clock_tower: 'Clock Tower', dec_topiary_garden: 'Topiary Garden',
    decl_flowers: 'Butterflies come to it.', decl_birdbath: 'Little birds drop in for a bath.', decl_beehives: 'Bees busy over the lavender, and honey to sell: a jar every 8 hours.', decl_duckhouse: 'The ducks sleep in it, on the pond.', decl_greenhouse: 'Tomatoes under glass: one ripens every 90 minutes, for your pantry.', decl_windmill: 'Its sails turn in the wind.', decl_bandstand: '{farmer} comes to play the fiddle here of an evening, and the village band on Sunday afternoons.', band_play: '🎻 A tune, please', band_late: 'It’s night: ask {farmer} for a tune in the morning.', band_here: '🎺 The village band has come to play at the bandstand!', band_hi: 'Afternoon, {farmer}!', band_bye: 'See you next Sunday!', decl_statue: 'He catches the sun.', decl_fountain: 'Water falls and sparkles, and little birds come to drink.', decl_rose_arbour: 'Petals drift down, butterflies visit, and its lantern glows at night.', decl_dovecote: 'White doves fly round it now and then and land on its ledges.', decl_tractor: 'Now and then its engine putters: a little shake and puffs of smoke.', decl_orchard: 'Apples drop into the grass and a blackbird comes to peck. Watch out for your Glutton hens!', decl_tree_house: 'A rope swing that sways in the breeze, a red squirrel scampering up and down, and its window glows at night.', decl_hot_air_balloon: 'It bobs gently on its ropes, its pennant flutters, and now and then its burner puffs a flame that glows at night.', decl_clock_tower: 'Its four clocks keep your farm’s time, its bell swings on the hour, and its lamp glows at night.', decl_topiary_garden: 'A big green hen clipped from box, her comb of red roses, with butterflies and little birds on the hedge.',
    dec_buy: 'Buy and place · {c}', dec_buy_pond: 'Buy · {c}', dec_level: 'Comes at level {n}', dec_broke: 'Not enough coins yet', dec_owned: 'On your farm', dec_move: 'Move', dec_xp: '+{xp} XP',
    dec_place_hint: 'Drag it, or tap where it should go.', dec_ok: 'A good spot!', dec_ok_clear: 'A good spot! What’s in the way will be cleared.', dec_bad_land: 'Only on your own land.', dec_bad_lane: 'Not on a lane or in the water.', dec_bad_steps: 'Its steps need open ground in front, away from the water.', dec_bad_room: 'Not enough room here.', dec_bad_grow: 'This ground is kept for a coop to grow into.', dec_bad_way: 'It would block the way to a coop.',
    dec_placed: 'New on the farm: {name}! +{xp} XP', dec_moved: '{name}: moved!', dec_hop: '{name}: hopped aside to make room', dec_new: 'New to buy: {names}', dec_card_body: 'Move it anywhere on your land.', dec_new_where: 'You’ll find it in the Shop.', dec_no_room: 'No room for it on your land just now: restore the next field, or move things about.', dec_pond_hint: 'Your duck house is on the pond! The ducks will sleep in it tonight.',
    shop_decor: 'Decorations', shop_outfits: 'Outfits', outfits_note: 'New clothes for {farmer}. Each one gives XP when you buy it.',
    shop_seasons: 'Seasons', seasons_note: 'Dresses for your coops: each on sale in its season, then yours in every season.',
    dress_xmas: 'Christmas dress', dressl_xmas: 'A garland with coloured lights along the fence, wreaths at the gate, fairy lights on the roof, a gold star and a little tree with presents.',
    dress_when_xmas: 'On sale from 1 December to 6 January.', dress_owned: 'It’s yours: dress a coop from its card.', dress_buy: 'Buy · {c}',
    dress_bought: 'The {name} is yours (+{xp} XP)! Tap a coop to dress it.', dress_on: '🎄 Put on the {name}', dress_off: 'Take off the {name}',
    dress_done: 'Merry Christmas! {coop} is in its {name}.', dress_gone: '{coop} has its everyday look again.', dress_card: 'It wears the {name}.',
    res_dress: 'And a prize on top: the {name}!',
    shop_hens: 'Chickens', shop_coops: 'Seasonal coops', coops_coll_winter: '❄️ The winter collection', coops_sub: 'Seasonal coops: a whole new building for one of your breeds, with its Deluxe garden and its own toys.', shop_yours: 'Yours', coops_until: 'On sale until {d}', coops_back: 'Back on {d}', coops_place: 'Place its coop first', coops_shelf: 'The breed comes from the collector’s shelf', prev_turn: 'Drag to turn', prev_360: '360° view', prev_trio: '🐔 A rooster and two hens, with their own coop', prev_garden: '🏡 With its Deluxe garden and its own toys', prev_keep: '✓ Yours: move in or out whenever you like', shop_animals: 'Animals', ani_geese: 'Gertrude and Hector, the geese', anil_geese: 'A pair of geese for the pond: they graze, swim, honk at everything and squabble now and then.',
    ani_dog: '{name}, the farm dog', anil_dog: 'A Border Collie with his kennel and his ball: he does his rounds of the coops, plays, teases the geese, and you choose his name.',
    ani_dog_owned: 'On your farm', ani_see_dog: 'See him', ani_move_kennel: 'Move his kennel', ani_rename: 'Rename', kennel_name: 'Kennel',
    dog_came: '{name} has come to live on your farm! +{xp} XP', kennel_moved: '{name}’s kennel: moved!',
    ani_buy: 'Buy · {c}', ani_owned: 'At the pond', ani_see: 'See them',
    geese_sub: 'Embden goose and Toulouse gander · by the pond', geese_visit: 'Visit them',
    geese_lv0: 'Cross', geese_lv1: 'Wary', geese_lv2: 'Curious', geese_lv3: 'Friends',
    geese_b0: 'They don’t like {farmer} yet: they hiss and chase him out of their field.', geese_b1: 'They put up with {farmer} now, from a distance, and eat the corn once he steps back.',
    geese_b2: 'They eat corn from {farmer}’s hand. Cuddles come next!', geese_b3: 'They let {farmer} cuddle them, come to the fence to say hello, and chase Rusty off quicker.',
    geese_next: '{n} more days of visits to “{level}”', geese_next1: '1 more day of visits to “{level}”', geese_how: 'A visit counts once a day.',
    geese_today: 'Today’s visit has counted: come back tomorrow.', geese_lost1: '💔 They missed {farmer}: a heart has faded.', geese_lost: '💔 They missed {farmer}: {n} hearts have faded.', geese_fade_today: '💔 Come today, or a heart fades tomorrow.', geese_fade_rule: '💔 3 days without a visit: −1 ♥', geese_fade_s: 'Visit today', geese_night: 'Visits in the morning: {farmer} is asleep.',
    geese_visited: '{farmer} goes to see Gertrude and Hector. +{xp} XP', geese_again: '{farmer} goes to see Gertrude and Hector again (today’s visit has already counted).',
    geese_up1: 'Gertrude and Hector are getting used to {farmer}. +{xp} XP', geese_up2: 'Gertrude and Hector are curious about {farmer} now. +{xp} XP', geese_up3: 'Gertrude and Hector trust {farmer} now! +{xp} XP',
    geese_cuddled: '{farmer} gives Gertrude and Hector a cuddle ♥ +{xp} XP', geese_happy: 'Happy after a cuddle: {when} left', geese_gate: 'The geese’s gate',
    fox_title: 'Last night on the farm', fox_watch: '🎞 Watch it', fox_ok: 'OK',
    fox_eggs: 'Rusty the fox found the door of {hen}’s coop open and took {n} eggs from the nest. The hens are fine, just a little ruffled.',
    fox_eggs1: 'Rusty the fox found the door of {hen}’s coop open and took an egg from the nest. The hens are fine, just a little ruffled.',
    fox_empty: 'Rusty the fox found the door of {hen}’s coop open, but the nest was empty: {hen} pecked him on the nose and he went home.',
    fox_shut: 'Rusty the fox came for the eggs, but the doors were shut. He went home empty-handed.',
    fox_stuck: 'An automatic door stuck open last night.',
    fox_geese: 'Rusty the fox came for the eggs in {hen}’s coop, but the geese heard him and chased him all the way home!',
    fox_dog: 'Rusty the fox came for the eggs in {hen}’s coop, but {dog} heard him and chased him all the way home!',
    fox_team: 'Rusty the fox came for the eggs in {hen}’s coop, but the geese and {dog} heard him and chased him all the way home!',
    fox_farmer: 'Rusty the fox came for the eggs in {hen}’s coop, but {farmer} came out with the torch and sent him home!',
    fox_tip: 'To keep the eggs safe, shut the coops’ doors at night (tap the moon over each door), or get the geese (the shop, Animals).',
    fox_new: 'From now on Rusty the fox may come at night for the eggs: shut the coops’ doors, or get the geese.', geese_came: 'Gertrude and Hector have come to live by the pond! +{xp} XP', geese_hello: 'Tap a goose to say hello.',
    of_classic: 'Classic', of_market: 'Market day', of_garden: 'Garden party', of_winter: 'Winter woollies', of_rodeo: 'Rodeo', of_show: 'Show day',
    ofd_classic: 'Straw hat and a checked shirt.', ofd_market: 'Tweed flat cap and a blue checked shirt.', ofd_garden: 'Flowery sun hat and a yellow gingham shirt.', ofd_winter: 'Bobble hat and a green jumper.', ofd_rodeo: 'Cowboy hat, chambray shirt and a neckerchief.', ofd_show: 'Top hat, white shirt and a prize rosette.',
    out_buy: 'Buy and wear · {c}', out_wear: 'Wear', out_wearing: 'Wearing', out_bought: '{farmer} tries on the {name} outfit! +{xp} XP', out_worn: '{farmer} is wearing the {name} outfit.', out_new: 'New outfit for {farmer}: {names}',
    away_title: 'While you were away', away_for: 'You were away {t}.', away_paused: 'You were away more than 2 days: your hens laid for the last two.',
    away_eggs: '{n} eggs are waiting in your nests', away_eggs1: 'An egg is waiting in a nest', away_full: '{n} nests are full', away_full1: 'A nest is full',
    away_hatched: '{name} hatched {n} chicks', away_grown: '{name}’s chicks have grown up', away_honey: '{n} jars of honey in the hives', away_honey1: 'A jar of honey in the hives', away_feathers: '{n} peacock feathers to pick up', away_feathers1: 'A peacock feather to pick up', away_apple_egg: '{n} apple eggs under the apple trees', away_apple_egg1: 'An apple egg under the apple tree',
    away_wheat: 'Your wheat is ripe', away_wheat_grow: 'Your wheat is growing: ripe in {t}', away_feed: '{coop}: the feeder is empty', away_feed_low: '{coop}: the feeder is low',
    away_show: 'The show results are in: they’re next', away_jobs: 'New jobs for today', away_jobs_ready: '{n} job rewards to collect', away_jobs_ready1: 'A job reward to collect',
    away_collect: 'Collect all eggs ({n})', away_ok: 'Off to the farm', away_sold: '{n} eggs sold · +{c} coins',
    intro_1: 'Your forever flock', intro_1b: 'Your three Rhode Island Reds are yours for good, and each has a personality of its own: a Diva, a Rebel, a Glutton… Cuddle them: they trust you more, earn stars and lay better eggs.',
    intro_2: 'Eggs and chicks', intro_2b: 'Each hen lays about two eggs a day: collect them to sell. Now and then a hen raises chicks; grown up, they leave for a new farm and you earn coins.',
    intro_3: 'Land and new breeds', intro_3b: 'Each level, another field of the farm can be restored, and new breeds arrive as trios with their own coop. Put everything where you like.',
    intro_4: 'Shows, honey and more', intro_4b: 'Win rosettes at shows, go fishing in the pond and the river, grow wheat for the feeders, decorate your farm and sell honey. At your own pace: a little each day.',
    intro_5: 'Rusty the fox', intro_5b: 'From level 5, Rusty may come by at night for the eggs; he never harms a bird. Shut the coops’ doors at dusk, or let a Brave hen, the geese or your dog chase him off.',
    intro_next: 'Next', intro_go: 'Let’s go!', intro_skip: 'Skip',
    story_1: 'Grandma has left you her farm, with a letter: “Look after my hens. The rest will come, one step at a time.”',
    story_2: 'Feather & Field is yours now. Her three Rhode Island Reds are waiting at the gate.',
    story_3: 'Every field is yours, but the weeds have taken them back. Each one needs work, and coins, to bring it back to life.',
    story_4: 'Collect the eggs, care for your hens, and bring the farm back to life, field by field.',
    settings_story: '📜 The farm’s story',
    guide_n: 'First day · {n} of {of}', guide_feed: 'Your hens are hungry: tap 🌾 over their feeder.', guide_feed_card: 'Grandma left you a sack of grain: tap “{b}”. Fed hens lay eggs!', guide_next: '🎁 At level {n}, a new breed joins you for free: {breed}', wl_sow: 'Sow', wl_wait: '4 hours', wl_cut: 'Harvest', wl_feed: 'Feeds your hens', come_t: 'Coming to your farm', come_l: '🎁 Free: three new birds and their coop, each at its level.', come_lv: '🎁 Level {n}', 
    learn_n: 'New · {what}', ln_harvest: 'Harvest', ln_order: 'Village orders', ln_fish: 'Fishing',
    ln_run: 'Races', ln_show: 'Shows', ln_door: 'Bedtime', ln_sell: 'The Pantry', ln_garden: 'Your garden', ln_pick: 'Ripe vegetables', ln_treat: 'Treats', ln_mile: 'Milestones', ln_fete: 'The Sunday fête', le_night: 'Rusty the fox may come at night: tap Goodnight and every coop door is shut.', le_sell: 'Your eggs are in the Pantry: tap it to sell them.', le_sell2: 'Tap Sell: eggs turn into coins!', le_garden: 'Grow treats for your hens: tap your vegetable garden.', le_garden2: 'Carrots are the quickest: tap them to sow.', le_pick: 'Your vegetables are ripe: tap them to pick.', le_pick2: 'Tap Pick: they go into your basket.', le_treat: 'You have a treat to give: tap a hen.', le_treat2: 'Tap Treat: it’s for her whole coop.', le_treat3: 'Tap Give it: more eggs to come!', le_mile: 'You’ve reached a milestone: tap your Book.', le_mile2: 'Tap Milestones.', le_mile3: 'Tap Collect: coins for you!', le_fete: 'It’s fête day! Tap here to play.', le_fete2: 'Start with the hen race: enter a hen.', le_fete3: 'The Village race is free: off she goes!', fd_s: 'Enter a hen|Play her race|Win coins and medals', tg_new_t: 'New: the training ground', tg_new_b: 'Free! Put it down from the Shop, under Decorations.', le_harvest: 'Your wheat is golden: tap it to harvest!',
    le_order: 'A villager’s basket is ready: tap Orders.', le_order2: 'Everything’s in it: tap “{b}”.', le_fish: 'Fancy a catch? Tap the wooden dock on the pond.', le_fish2: 'Tap “{b}”, then tap the water to cast.',
    le_run: 'Your hens love to run: tap the training ground.', le_run2: 'Pick the hen who’ll run.', le_run3: 'Choose a run: you’ll tap in time to help her.', le_show: 'There’s a show today: tap Shows.',
    le_show2: 'Enter your hen: the results come tomorrow morning.', le_door: 'Night is falling: tap the coop’s little door to shut it.', how_t: 'How to play', how_hint: '❓ How to play is always in Settings ⚙️',
    hw_feed: 'Feeding', hw_wheat: 'Wheat', hw_eggs: 'Eggs & coins', hw_love: 'Cuddles',
    hw_chicks: 'Chicks', hw_new: 'New breeds', hw_fox: 'Rusty the fox', hw_more: 'More to do', hw_run: 'Races', hn_run: 'Your hens must be Friendly to run: 3 cuddles each, a few hours apart.', hs_run: 'Tap the training ground|Pick a hen and a run|Tap at the right moment|She gets faster for Sunday’s race', go_run: 'Here’s the training ground: tap it.', tg_s: 'Pick a hen|Pick a run|Tap at the right moment|She gets faster for Sunday’s race', tg_love: 'The more a hen loves you, the faster she learns.', tg_how: 'How it works', tg_shy: 'First, 3 cuddles make a hen Friendly, a few hours apart. Then she can run!', tg_s0: '3 cuddles, a few hours apart|Pick a run|Tap at the right moment|She gets faster for Sunday’s race',
    hs_feed: 'Tap the feeder|Fill it|Three days of food|They lay eggs', hs_wheat: 'Tap the field to sow|Wait 4 hours|Harvest|Free food for your hens', hs_eggs: 'Tap the egg over the nest|It goes to your Pantry|Sell it, or fill an order|Coins!', hs_love: 'Tap a hen|Tap ♥ Cuddle|She trusts you more|She earns stars',
    hs_chicks: 'A hen sits on her eggs|Look after her|Chicks the next day|Grown up: coins for you', hs_new: 'Everything earns XP|You reach a new level|A field to restore|A new breed, free!', hs_fox: 'From level 5, at night|Shut the coop doors|Rusty goes home hungry', hs_more: 'Fishing|Village orders|Shows|Sunday fête',
    hn_feed: 'Hungry hens stop laying, but they never come to harm.', hn_wheat: 'Your own grain is used first; without any, feed costs coins.', hn_eggs: 'Village orders open at level 3 and pay more.', hn_love: 'Cuddle each hen every day.',
    hn_chicks: 'Look for 🪺 over a coop: look after her, and her chicks are born better.', hn_new: 'See who’s next: Shop, then Chickens.', hn_fox: 'He only wants eggs. He never hurts a bird.', hn_more: 'They open one by one as you level up, and we’ll show you how.',
    go_feed: 'This is the feeder: tap it.', go_wheat: 'This is your wheat field: tap it.', go_eggs: 'Eggs appear here, over the nest: tap them.', go_love: 'Tap a hen.',
    guide_skip: 'Skip', guide_show: 'Show me',
    guide_eggs: 'Collect your first egg: tap the egg over the Red Barn.', guide_eggs_wait: 'Your first egg is on its way: a hen will go in to lay in a moment.',
    guide_cuddle: 'Give a hen a cuddle: tap a hen, then ♥ Cuddle.', guide_cuddle_card: 'Now tap ♥ Cuddle.',
    guide_sow: 'Grain for your hens grows in your wheat field: tap its sign.', guide_sow_card: 'Tap Sow: your wheat becomes grain for the feeders.',
    guide_jobs: 'Today’s jobs: tap the clipboard on the right.', guide_shop: 'Tap Shop: see the chickens you’ll get next.',
    guide_did: 'Well done! +{c} coins, +{x} XP', guide_done: 'Your first day is done! +{c} coins, +{x} XP',
    jobs_title: 'Today’s jobs', jobs_aria: 'Today’s jobs', jobs_new: 'new jobs today', jobs_ready: '{n} to collect',
    job_eggs: 'Collect {n} eggs', job_eggs1: 'Collect an egg', job_cuddle: 'Give {n} cuddles', job_cuddle1: 'Give a cuddle', job_feed: 'Fill a feeder', job_show: 'Enter a bird in a show',
    job_reward: '+{c} coins · +{xp} XP', job_claim: 'Collect', job_paid: 'Done ✓', jobs_note: 'New jobs every day at midnight.',
    job_done: 'Job done: {job}! Collect your reward in Today’s jobs.', job_claimed: '+{c} coins · +{xp} XP',
    show_sign_v: 'Village Show', show_sign_c: 'County Show', show_sign_n: 'National Championship',
    showday_title: 'Show day!', showday_body: 'The results of the {show} are in: the judge is looking at the birds.', showday_watch: 'Watch the judging', showday_results: 'Just the results', skip: 'Skip',
    sd_arrive: '{farmer} brings {name} to the show…', sd_judge: 'The judge looks at every bird…', sd_rosettes: 'And now, the rosettes!',
    champ_c: 'County champion', champ_n: 'National champion', show_new_c: 'The County show: entry {f}, 1st prize {p} coins', show_new_n: 'The National Championship: entry {f}, 1st prize {p} coins',
    book_sil: 'White Silkie', egg_rir: 'Brown eggs', egg_orp: 'Light brown eggs', egg_sil: 'Cream-tinted eggs', egg_leg: 'Blue eggs', egg_bra: 'Light brown eggs', egg_pol: 'White eggs', egg_aya: 'Cream eggs', egg_sus: 'Cream eggs', egg_mar: 'Chocolate-brown eggs', egg_ara: 'Turquoise eggs', egg_coc: 'Light brown eggs', egg_call: 'Pale green duck eggs', egg_pea: 'Big cream peafowl eggs',
    coins_body: 'Coins come from your eggs and your grown chicks. You’ll spend them on feed, land, coops and more.',
    settings_music: 'Music', settings_sounds: 'Sounds', settings_easy: 'Easier timing', settings_easy_note: 'More time for every tap: the track dash, the obstacle course, fishing and grooming.', music_on: 'On', music_off: 'Off', settings_music_note: 'The music comes now and then, by day and of an evening.',
    settings_lang: 'Language', settings_new: 'Start a new farm', settings_new_sure: 'Tap again to start again from nothing',
    settings_edited: 'This farm was changed outside the game: everything in it has been checked.',
    settings_version: 'Version {v}',
    credits: 'Music: {music}. Sounds: {sounds}. The peacock’s call: {peacock} ({lic}), cleaned up.',                   // (Settings: thanks to whose music and sounds these are; the peacock's recording asks for it, CC BY)
    saved_here: 'Your farm is saved on this phone.',
    code_t: 'Your farm code', code_how: 'Copy your farm code and keep it somewhere safe (Notes is fine). Paste it here on another phone, or after clearing Safari, to carry on where you left off.', code_how_app: 'Copy your farm code and keep it somewhere safe (Notes is fine). Paste it here on another phone, or after reinstalling the game, to carry on where you left off.', notes_shows: "Shows", notes_crops: "Garden, wheat & honey", nt_garden_t: "The garden is ripe 🥕", nt_garden: "Your {crop} are ready to pick.", notes_chicks: "Chicks", notes_eggs: "Eggs", nt_eggs_t: "Fresh eggs 🥚", nt_eggs: "{n} eggs are waiting in the nests.", nt_hatch_t: "Chicks! 🐣", nt_wheat_t: "The wheat is ripe 🌾", nt_wheat: "Your wheat is golden and ready to harvest.", nt_honey_t: "Honey 🍯", nt_honey: "The beehives are full: {n} jars of honey to collect.", nt_show_t: "Show results 🏆", nt_show: "The judge has been! Come and see where {name} was placed.", nt_miss_t: "Your farm misses you", nt_miss: "{names} miss you! Come and say hello.", settings_notes: "Reminders", notes_note: "Choose the ones you’d like. Never at night, two a day at most; and if you’re away for 3 days, a note from your hens.", notes_denied: "Notifications are turned off for Feather & Field on your phone: Settings > Notifications.", notes_ask_t: "Reminders?", notes_ask: "Shall I let you know when eggs are waiting, chicks hatch, the wheat or the honey is ready, and when the show results are in? Never at night, two a day at most.", notes_yes: "Yes please", notes_no: "Not now", notes_ask_note: "You can choose which ones, or turn them off, any time in Settings.",
    code_copy: 'Copy my farm code', code_paste: 'Paste a farm code here', code_load: 'Load this farm', code_load_sure: 'Tap again to replace this farm', code_note: 'Loading a farm replaces the one on this phone.',
    code_copied: 'Farm code copied. Paste it into Notes to keep it safe.', code_select: 'Here is your farm code: select it all and copy it.', code_bad: 'That farm code doesn’t work. Copy it again, all of it.',
    code_old: 'That code is from the first Feather & Field: this new farm starts fresh.', code_loaded: 'Farm loaded: level {n}. Welcome back!',
    first_t: 'The first Feather & Field', first_how: 'Your farm from the first game is kept just as it was. Open it whenever you like.', first_open: 'Open the first game',
    welcome_first: 'Your farm from the first game is safe in Settings.',
    // My account (release 7: account.js): the farm saved online with a Google account
    acct_t: 'My account', acct_how: 'Sign in with Google to save your farm online too: you won’t lose it if you change phones or clear Safari, and you can play it on another phone.',
    acct_apple: 'Sign in with Apple', acct_how_app: 'Sign in with Apple or Google to save your farm online too: you won’t lose it if you change phones, and you can play it on another phone.', acct_privacy_app: 'Your farm is kept on Google’s Firebase servers in Europe, linked to the account you sign in with. Only you can open it, and the game never sees your password.', acct_who_apple: 'Apple account: {name}', acct_in_apple: 'Signed in with Apple', nudge_how_app: 'Sign in with Apple or Google and your farm is saved online too. You won’t lose it if you change phones, and you can play it on another phone.', acct_other: 'An account with this email was made with the other button: please sign in with that one.',
    free_t: 'Free coins', free_l: 'Watch a short video: +{n} coins.', free_left: '{n} left today', free_none: 'Come back tomorrow for more', free_kids: 'The videos are for players aged 13 and over.', free_btn: '🎬 Watch', free_wait: 'Getting a video…', free_done: '+{n} coins for watching!', free_stop: 'The video stopped before the end: no coins this time.', free_noad: 'No video just now. Please try again in a little while.', ad_choices: 'Ad privacy choices', ad_choices_t: 'Videos for free coins', ad_choices_l: 'Google shows the videos. Contextual only: nothing about you is used to choose them.',
    acct_google: 'Sign in with Google', acct_privacy: 'Your farm is kept on Google’s Firebase servers in Europe, linked to your Google account. Only you can open it, and the game never sees your password.',
    age_q: 'What year were you born?', age_year: 'Year', age_ok: 'OK', age_note: 'Only your age group is kept, on this phone.', acct_kids: 'Saving a farm online is for players aged {n} and over. Your farm stays safe on this phone.',
    acct_who: 'Google account: {name}', acct_saved: 'Saved online: {when}', acct_saving: 'Saving online…', acct_offline: 'Not saved online just now: no connection. It will be as soon as you’re back online.',
    acct_empty: 'Nothing saved with this account yet: your new farm will be saved online once it’s started.',
    acct_out: 'Sign out', acct_out_done: 'Signed out. Your farm stays on this phone.', acct_del: 'Delete my account', acct_del_sure: 'Tap again to delete your account and your farm online',
    acct_deleted: 'Your account is deleted, with your farm online. Your farm stays on this phone.', acct_failed: 'Signing in didn’t work. Please try again.',
    acct_popup: 'Your browser blocked Google’s window: allow pop-ups for this site, then try again.', acct_new_sure: 'Tap again to start again from nothing, here and online',
    two_t: 'Which farm to keep?', two_how: 'This phone and your account each have a different farm. Choose the one to keep: it replaces the other.',
    two_here: 'On this phone', two_here_tab: 'On this tablet', two_how_tab: 'This tablet and your account each have a different farm. Choose the one to keep: it replaces the other.', two_online: 'Saved online', two_farmer: '{name}’s farm', two_sum: 'Level {lv} · {c} coins', two_when: 'Last played: {when}', two_keep: 'Keep this farm',
    nudge_t: 'Keep your farm safe', nudge_how: 'Sign in with Google and your farm is saved online too. You won’t lose it if you change phones, and you can play it on another phone.',
    nudge_later: 'Not now', nudge_note: 'It’s up to you: you can sign in any time in Settings.', welcome_signin: 'Have a farm saved online? Sign in',
    privacy: 'Privacy',                                            // (the privacy page: privacy.mjs)
    licences: 'Licences',                                          // (the licences page: privacy.mjs, licences/)
    loading: 'Loading your farm…', sideways: 'Turn your phone sideways to play', sideways_tab: 'Turn your tablet sideways to play', sideways_wide: 'Make the window wider to play',
    eggs: 'Eggs', lays: 'Lays about 2 eggs a day, {p} coins each.', lays_sil: 'Lays about an egg a day, {p} coins each: Silkies are better mums than layers.',
    eggs_sold1: '1 egg sold · +{c} coins', eggs_sold: '{n} eggs sold · +{c} coins',
    eggs_fresh1: '1 fresh egg sold · +{c} coins · +{xp} XP', eggs_fresh: '{n} eggs sold · +{c} coins · {f} fresh: +{xp} XP',
    no_eggs: 'No eggs yet', laying: '{name} is laying…',
    first_egg: '{name} has laid your first egg! Tap the nest to collect it.',
    nest_full: 'The nest is full: collect the eggs so your hens can lay again.',
    feeder_title: 'Feeder · {coop}', feed_full: 'Full', feed_pct: '{p}% full', feed_empty: 'Empty',
    feed_hours: 'Enough for about {h} hours.', feed_hour: 'Enough for about an hour.', feed_days: 'Enough for about three days.',
    feed_empty_line: 'Your hens stop laying until it’s filled.', feed_empty_line_duck: 'Your ducks stop laying until it’s filled.', feed_empty_line_pea: 'Your peahens stop laying until it’s filled.',
    feed_how: 'Your hens lay while there’s food in it. Full, it feeds your trio for three days.', feed_how_duck: 'Your ducks lay while there’s food in it. Full, it feeds your trio for three days.', feed_how_pea: 'Your peahens lay while there’s food in it. Full, it feeds your trio for three days.',
    fill_grain: 'Fill it with your grain (free)', fill_grain_c: 'Fill it · {c} coins + your grain', feed_grain: 'Your grain from the wheat field: {n} (used first).',
    filled_grain: 'Feeder filled with your own grain', farmer_grain: '{farmer} is on the way with your grain',
    // the first-time tips (14 Dec 2026, Audrey: "When you start the game, are all the features guided?", her "First-time tip cards"): each once
    // the Show barn (18 Dec 2026)
    barn_name: 'Show barn', barn_wild: 'Show barn · from level {n}', barn_buy_t: '🎀 A Show barn in the paddock', barn_buy_b: 'Show your birds off to the village, one in each pen for the day. Visitors come every day (more at weekends) and leave coins in the box by the gate.',
    barn_buy_go: 'Build it · {c} coins', barn_broke: 'Not enough coins yet: it’s {c}', barn_built: '🎀 Your Show barn is built! · +{x} XP',
    barn_title: '🎀 Your Show barn', barn_pens: 'Today’s show pens', barn_empty: 'Free', barn_empty_l: 'A free pen: choose who goes in', barn_add: '+ A pen · {c}', barn_add_l: 'Another show pen for {c} coins', barn_added: '🎀 A new show pen! · −{c} coins', barn_add_broke: 'Another pen: {c} coins',
    barn_box: '🪙 {c} in the box', barn_box_none: 'The box is empty for now', barn_take: 'Take them', barn_took: '🪙 +{c} coins from the Show barn · +{x} XP',
    barn_visits: 'Visitors today: {n} · more at weekends', barn_visits_we: 'Visitors today: {n} · it’s the weekend!', barn_hours: 'Open from 8 am to 6 pm', barn_shut_eve: 'Closed for the night: back tomorrow at 8',
    barn_pick_t: 'Who goes to the Show barn today?', barn_pick_none: 'None of your chickens can go just now.', barn_go: '🎀 To the Show barn', barn_go_l: 'Show {name} off at the Show barn today, home at 6 pm',
    barn_shown: '🎀 {name} is at the Show barn for the day', barn_at: '🎀 At the Show barn today', barn_back: 'Bring {name} home', barn_backed: '{name} is home again',
    barn_why_shut: 'The Show barn opens at 8 am', barn_why_full: 'All the show pens are taken today', barn_why_busy: '{name} can’t go today', barn_home_all: '🌙 Your show birds are home for the night',
    barn_see: 'See it', barn_lv_t: 'New: the Show barn', barn_lv_b: 'In the paddock: show your birds off to the village for the day. Visitors leave coins in the box. {c} coins to build.',
    barn_say_1: 'What a beauty!', barn_say_2: 'Lovely feathers!', barn_say_3: 'Isn’t that grand!', barn_say_box: 'For the birds!',
    tip_barnnew_t: 'New: the Show barn', tip_barnnew_b: 'In the paddock: show your birds off to the village for the day. Visitors leave coins in the box. {c} coins to build.',
    tip_barn_t: 'Your Show barn', tip_barn_b: 'Tap the barn, then a free pen, to show a chicken off for the day (or from her card: 🏆 Shows). Villagers come every day, more at weekends, and leave coins in the box by the gate: tap it.',
    tip_ok: 'Got it', tip_rarefish_t: 'Rare fish and legends', tip_rarefish_b: 'Some fish bite only at certain hours: your Book shows when. At weekends the rare ones bite at any hour. Legends like Big Bertha are rarer still: keep casting!',
    tip_goldegg_t: 'A golden egg to find', tip_goldegg_b: 'Every day one of your hens hides a golden egg somewhere on the farm: by a coop, in the grass, under a bush. Find it for coins, and more for each day in a row.',
    tip_tricks_t: '{name} trusts you completely', tip_tricks_b: 'Teach her tricks: open her card, then Tricks. Follow me, Up you come, Come here: lesson by lesson, she learns.',
    tip_apple_t: '{name}’s apple tree', tip_apple_b: '{name} the Glutton slips out for its apples. Now and then she lays an apple egg under it: tap it to sell it, or keep it for an order.',
    tip_honey_t: 'Honey from your bees', tip_honey_b: 'Your bees make honey every day. Tap the hives to collect the jars: sell them, or keep them for the villagers’ orders.',
    tip_jobs_t: '{farmer} can do the rounds', tip_jobs_b: 'With three coops, {farmer} can cuddle everyone, fill every feeder, and give treats and worms from everyone in one go. Tap {farmer}, then Jobs.',
    tip_mile_t: 'Milestones', tip_mile_b: 'Your farm earns keepsakes as it grows. See them in your Book, under Milestones, and collect their coins.',
    wheat_title: 'Your wheat field', sunf_title: 'Your sunflower field', sunf_wild: '🌻 Sunflower field · from level {n}', sunf_soil: 'Raked and ready to sow.', sunf_sown: 'Sown: the first shoots soon.', sunf_sprouts: 'The first green shoots.', sunf_growing: 'Tall and leafy, the buds still green.', sunf_ripe: 'In flower and ready to cut!', sunf_left: 'In flower in {t}', sunf_store: 'Sunflower seeds in your pantry: {n} of {max}', sunf_sow: 'Sow · {c} coins', sunf_cut: 'Cut them', sunf_broke: 'Not enough coins to sow yet', sunf_sowed: '🌻 Sunflowers sown · −{c} coins. In flower in 6 hours.', sunf_done: '🌻 {n} sunflower heads cut: their seeds to your pantry · +{xp} XP', sunf_full: '🌻 No room in your pantry for more sunflower seeds: use some, then cut them.', wheat_soil: 'Ploughed and ready to sow.', wheat_sown: 'Sown: the first shoots soon.', wheat_sprouts: 'The first green shoots.', wheat_growing: 'Growing tall and green.', wheat_ripe: 'Golden and ready to harvest!',
    wheat_how: 'Sow it for {c} coins; 4 hours later it’s ripe. Harvested, it gives {g} grain for your feeders (they use it before coins) and {xp} XP.',
    wheat_left: 'Ripe in {t}', wheat_store: 'Grain in store: {n} of {max}', wheat_sow: 'Sow · {c} coins', wheat_harvest: 'Harvest', wheat_move: 'Move the field', wheat_broke: 'Not enough coins to sow yet',
    bub_sow: 'Sow', bub_harvest: 'Harvest', wheat_sowing: '{farmer} is on the way to sow the wheat · −{c} coins', wheat_sowed: 'Wheat sown · −{c} coins. Ripe in 4 hours.',
    wheat_cutting: '{farmer} is on the way to harvest the wheat', wheat_done: 'Wheat harvested: +{g} grain for the feeders · +{xp} XP', wheat_full: 'Wheat harvested · +{xp} XP (your grain store is full)',
    honey_title: 'Honey', honey_jars: '{n} jars of honey', honey_jar: 'A jar of honey', honey_none: 'No honey yet: the next jar in {t}.', honey_going: '{farmer} is on the way to the beehives',
    feather_sold1: 'A peacock feather sold · +{c} coins',
    apple_tree: '🍎 {n} apples on {name}’s tree', apple_tree1: '🍎 An apple on {name}’s tree', apple_tree0: '🍎 No apples on {name}’s tree yet: the next one in {t}',
    apple_egg_wait: '🍎 An apple egg is waiting under {name}’s tree: tap it', apple_laid: '🍎 Two apples, and {name} laid an apple egg! Tap it to sell it',
    apple_egg_sold: 'An apple egg sold · +{c} coins · +{xp} XP', apple_planted: '🍎 An apple tree for {name} the Glutton, just outside her coop: watch her slip out for its apples', apple_none: '🍎 No apple tree here: a coop gets one only when a Glutton hen lives in it',
    apple_line: '🍎 Now and then she slips out over the fence to her apple tree and hops for its apples: after two, she lays an apple egg, worth three eggs.',
    apple_line0: '🍎 She’d love an apple tree just outside her coop: it’s planted as soon as there’s room on one side of it (your own land, clear of lanes and other coops).',
    honey_sold: '{n} jars of honey sold · +{c} coins', honey_sold1: 'A jar of honey sold · +{c} coins',
    // fishing (release 5)
    fish_rudd: 'Rudd', fish_roach: 'Roach', fish_perch: 'Perch', fish_tench: 'Tench', fish_golden_tench: 'Golden tench', fish_koi: 'Koi', fish_big_bertha: 'Big Bertha', fish_bream: 'Bream', fish_crucian: 'Crucian carp', fish_sunfish: 'Pumpkinseed',
    fish_bleak: 'Bleak', fish_barbel: 'Barbel', fish_rainbow_trout: 'Rainbow trout',
    fish_netted: 'Into the keep net 🧺 · worth {c} coins', catch_title: 'Your keep net', catch_sub: 'Sell your catch, or keep some in the fish box for the villagers’ orders.', catch_keep: 'Keep', catch_kept: 'Kept ✓', catch_sell: 'Sell · +{c} coins', catch_sell0: 'Put them in the fish box', catch_box: 'Fish box: {n} of {max}', catch_box_note: 'Fish in the box go to the villagers’ orders that ask for fish.', catch_box_sell: 'Sell the box · +{c} coins', catch_sold: '{n} fish sold · +{c} coins', catch_sold1: '{n} fish sold · +{c} coins', catch_boxed: '{n} in the fish box', catch_open: '🧺 Keep net: {n} to sell', catch_none: 'Your keep net is empty.', fish_tin_tomorrow: 'One tin a day: another tomorrow', book_fish_am: 'Bites early in the morning (6 to 10)', book_fish_noon: 'Bites around midday (11 to 3)', book_fish_eve: 'Bites in the evening (from 5)', book_fish_legend: 'Only once every other fish here is caught',
    fish_minnow: 'Minnow', fish_gudgeon: 'Gudgeon', fish_dace: 'Dace', fish_chub: 'Chub', fish_brown_trout: 'Brown trout', fish_grayling: 'Grayling', fish_old_snapjaw: 'Old Snapjaw',
    fish_new: 'Fishing at the pond: tap its dock', fish_new_river: 'Fishing in the river: tap its jetty (the big blue fish)', fish_show_river: 'Show me the river',
    book_tab_birds: 'Breeds', book_tab_shelf: 'Shelf', shelf_t: 'The collector’s shelf', hens_all: 'All', hens_special: 'Special breeds', hens_rare: 'Rare breeds', shelf_l: 'Special breeds, each with their own coop.', shelf_lv: 'Level {n}', shelf_had: 'On your farm', shelf_more: 'More breeds are coming to the shelf.', shelf_new: 'On the collector’s shelf: {breed}', shelf_see: 'See the shelf', shelf_got: '✨ {breed}: yours · −{c} coins. Place their coop!', shelf_paid: '✨ {breed}: they’re yours. Thank you! Place their coop!', book_tab_fish: 'Fish', book_fish_found: '{n} of {all} fish caught', book_fish_pond: 'The pond', book_fish_river: 'The river',
    fish_rare0: 'Common', fish_rare1: '✦ Rare', fish_rare2: '✦✦ Legendary', book_fish_caught: 'Caught {n} times · your biggest {cm} cm', book_fish_caught1: 'Caught once · {cm} cm',
    book_fish_not: 'Not caught yet', book_fish_level: 'Fishing here opens at level {n}', book_fish_size: '{a} to {b} cm', book_fish_price: 'about {c} coins', book_fish_photo: 'its photo {c} coins', fish_going_river: '{farmer} is off to the river’s jetty',
    river_title: 'Fishing in the river', river_body: 'Minnows, gudgeon, dace and chub live in the river, and rarer fish that bite only at certain hours. Your catch goes into a keep net: sell it when you stop, or keep some for the villagers’ orders.', fish_show: 'Show me the pond',
    dock_title: 'Fishing at the pond', dock_body: 'Rudd, roach, perch and tench live in the pond, and rarer fish that bite only at certain hours. Your catch goes into a keep net: sell it when you stop, or keep some for the villagers’ orders.',
    fish_worms: '{n} worms', fish_worms1: '1 worm', fish_worms0: 'No worms left', fish_hens: 'Your chickens who love {farmer} find worms every day: tap one and ask.', fish_gift: 'A tin of {n} worms to start with 🪱', fish_go: 'Go fishing',
    fish_noworms: 'No worms left: ask your chickens who love {farmer} (tap one), or buy a tin at the dock.',
    worms_ask: 'Ask for worms · 🪱 {n}', worms_given: '🪱 {name} found worms for {farmer} today. More tomorrow!',
    worms_shy: '🪱 {name} is still shy: no worms for {farmer} yet. Cuddles help.', worms_how: 'Worms found each day: Friendly 1 · Trusting 2 · Best friend 3.',
    worms_done: '{name} is finding {n} worms for {farmer} 🪱', worms_done1: '{name} is finding a worm for {farmer} 🪱', worms_night: '{farmer} is asleep: worms in the morning', fish_level: 'Fishing opens at level {n}.',
    // farm moments (20 Nov 2026): a hen out
    mom_hen: '🐔 A hen is out!', mom_hen_hint: '{name} has slipped out of her pen. Find her on the farm and tap her!',
    mom_hen_found: '✨ You found {name}! {farmer} carries her home. +{c} coins, +{x} XP', mom_hen_back: '{name} went back to her pen by herself for the night.', mom_orch: '🍎 Apple thief!', mom_orch_hint: '{name} has slipped into the orchard after the apples! Tap her and {farmer} will run after her.', mom_tree_hint: '{name} has slipped out to the apple trees! Tap her and {farmer} will run after her.', mom_orch_found: '🍎 Off runs {name}, {farmer} after her! +{c} coins, +{x} XP', mom_orch_back: '{name} has gone home by herself, full of apples.',
    busy_stray: '{farmer} is bringing {name} home.', next_stray: 'bring {name} home',
    mom_chick: '🐣 A chick is lost!', mom_chick_hint: 'One of {name}’s chicks has wandered off. Follow the peeps and tap it!', mom_peep: 'peep!',
    mom_chick_found: '✨ You found the chick! {farmer} takes it back to {name}. +{c} coins, +{x} XP', mom_chick_back: 'The lost chick found its way back to {name} by itself.',
    mom_snow: '❄️ It’s snowing!', mom_snow_hint: 'Snow is falling on the farm: the hens leave their footprints in it.', mom_snow_end: 'The snow has stopped. The farm stays white for a while.',
    mom_rain: '🌧️ It’s raining!', mom_rain_hint: 'Worms are coming up in the rain. Tap them before the hens do!',
    mom_rain_end: 'The rain has stopped. Worms caught: {n} 🪱', mom_rain_end0: 'The rain has stopped.', mom_rain_full: '🪱 Bag full · +{c} coins',
    mom_visit: '{e} {name} is here!', mom_visit_hint: '{name} is at your farm stall by the farmhouse with a quick order. Tap her!',
    vis_ask: '“Could I have these, dear? I’m in a hurry, so I’ll pay double!”', vis_have: 'you have {n}', vis_pay: '🪙 +{c} coins (double!) · +{x} XP',
    vis_wait: '⏱ She can wait {t} more', vis_give: 'Give her {n} {i}', vis_need: '{n} more {i} needed: collect them while she waits.', vis_no: 'Not today',
    vis_given: '{e} {name} paid you double! +{c} coins, +{x} XP', vis_bye: '{name} couldn’t wait any longer. She’ll come again another day.', vis_bye_no: '{name} will come again another day.',
    vis_say_hi: 'Yoo-hoo! Anyone home?', vis_say_thanks: 'Thank you, dear!', vis_say_bye: 'Never mind, dear. Another time!',
    // the daily egg hunt (7 Nov 2026)
    bk_title: 'Mrs Potts’ basket', bk_text: 'Mrs Potts left a basket by your stall: “A little something for you, dear!”', bk_day: 'Day {n}', bk_take: 'Take {what}', bk_note: 'One basket each day you play. Missed a day? The next one waits for you.', bk_got: '🧺 From Mrs Potts: {what}', bk_t_gold: 'Golden egg', bk_w_coins: '{n} coins', bk_w_worms: '{n} worms', bk_w_carrot: '{n} carrots', bk_w_straw: '{n} strawberries', bk_w_grain: 'a sack of grain (+{n})', bk_w_gold: 'a golden egg (+{n} coins)',
    bk_w_lettuce: '{n} lettuces', bk_w_pump: '{n} pumpkins',
    xa_title: 'Christmas stocking', xa_text: 'Day {n} of 24: a little something for you!', xa_take: 'Take {what}', xa_note: 'A gift each day you play until Christmas Eve. Missed a day? The next one waits.', xa_got: '🎄 From your stocking: {what}', xa_done: '🧦 Opened today. Another gift tomorrow!', xa_last: 'That was the last one. See you on Christmas morning!', xa_pill: '🧦 Your stocking is full!',
    xm_title: 'Merry Christmas!', xm_text: 'A present for you, by the farmhouse door.', xm_snowman: 'A snowman to keep', xm_eggs: 'One more egg from every hen', xm_open: 'Open it', xm_got: '+{c} coins, and every hen lays one more egg today.', xm_put: 'Put the snowman down', xm_later: 'Later', xm_wait: '⛄ Your snowman waits on the Decorations shelf.', xm_pill: '🎁 A present for you!', xm_back: '⛄ Your snowman is back for the winter!',
    dec_snowman: 'Snowman', decl_snowman: 'Christmas morning’s keepsake: a jolly snowman with a robin on his arm. He’s there while the snow lies, and back every winter.', xm_kept: 'Yours to keep, from Christmas', xm_placed: '⛄ Your snowman is up: he’s there while the snow lies.',
    book_tab_eggs: 'Eggs', eggs_hens: 'Your hens’ eggs · {n} of {all}', eggs_rare: 'Rare finds · {n} of {all}', eggs_rare_note: 'About once a week a rare egg turns up in a nest, each at its own special moment.', eggs_keep: 'Every egg you find counts towards two milestones, with keepsakes for your shelf.', egg_new: '🥚 New in your egg collection: {breed} · {egg}', rare_found: '✨ {hen} laid {what}{why}! +{c} coins', cele_egg: '{egg}!', rare_found_new: '✨ {hen} laid {what}{why}! +{c} coins · new in your egg collection', rare_sp: 'Speckled', rare_dy: 'Double yolk', rare_fy: 'Fairy egg', rare_gold: 'Golden', rare_apple: 'Apple egg', rare_ht: 'Heart egg', rare_sp_a: 'a speckled egg', rare_dy_a: 'a double-yolk egg', rare_fy_a: 'a tiny fairy egg', rare_why_ht: ' after her cuddle', rare_why_sp: ' on a rainy day', rare_why_sp_snow: ' on a snowy day', rare_why_dy: ' on her favourite feed', rare_why_fy: ', one of her very first', rare_ht_a: 'a heart egg', rare_sp_d: 'From a brown-egg hen on a rainy or snowy day', rare_dy_d: 'From a hen on her favourite feed', rare_fy_d: 'From a new hen, in her first days on the farm', rare_gold_d: 'Found in the daily egg hunt', rare_apple_d: 'From the apple tree of a Glutton hen', rare_ht_d: 'From a best friend, on a day she’s had a cuddle', mile_eggbook: 'Egg collector', mile_eggbook_d: 'Breeds’ eggs in your collection', mile_rarefind: 'Rare finds', mile_rarefind_d: 'Kinds of rare egg found',
    tricks_t: 'Tricks', trick_follow: 'Follow me', trick_follow_d: 'Follows {farmer} on a walk round the farm', trick_hop: 'Hop up', trick_hop_d: 'Hops up onto {farmer}’s arms', trick_come: 'Come here', trick_come_d: 'Runs over when {farmer} calls', trick_try: 'Try it', trick_teach: 'Lesson {n}', trick_lesson_of: 'Lessons: {n} of 3', trick_tomorrow: 'Next lesson tomorrow', trick_les1: '🎓 Lesson 1 of 3: {name} isn’t quite sure yet! Another lesson tomorrow. +{xp} XP', trick_les2: '🎓 Lesson 2 of 3: nearly! {name} will get it next time. +{xp} XP', trick_lock: '🔒 {level}', trick_new: '🎓 {name} has learned a new trick: {trick}! +{xp} XP', trick_well: '{name}: {trick} ✓', busy_trick: '{farmer} is doing a trick with {name}.', busy_toy: '{farmer} is cheering {name} on.', next_trick: 'a trick with {name}',
    arr_t: '✨ New on your farm: {line}', arr_l: '{names} are waiting in the basket by the fire. Put down their Pagoda and they move straight in.', arr_go: 'Put down their Pagoda', arr_more: 'Then: {n} more trios to put down',
    fete_title: 'Sunday fête', fete_sub: 'This week’s goals, for the village fête on Sunday.', fete_left: '{n} days left', fete_last: 'Last day: until midnight', fete_keep_t: 'This week’s keepsake: {name}', fete_keep_l: 'For your farm, to keep: {n} of the 5 goals win it.', fete_won: 'Won! Yours to keep.', fete_put: 'Put it down', fete_prize_t: 'This week’s prize: {c} coins', fete_prize_l: '{n} of the 5 goals win it.', fete_note: 'Missed a week? Nothing lost: new goals every Monday.', fete_goal: '🎪 {goal}: done! {n} of 5', fete_got_keep: '🎪 Four goals done! {name}: yours to keep.', fete_got_coins: '🎪 Four goals done: +{c} coins!', fete_jobs: 'Sunday fête · {n} of 5 goals', fete_see: 'See the goals', fete_win_it: '🎪 Win it at the Sunday fête', fete_kept: '🎪 Won at the Sunday fête', fete_new: 'New goals for this week!', fete_eggs: 'Collect {n} eggs', fete_cuddle_all: 'Cuddle every bird once', fete_cuddle: 'Cuddle {n} different birds', fete_groom: 'Groom a bird for a show', fete_fish: 'Catch {n} fish', fete_orders: 'Deliver {n} village orders', fete_veg: 'Pick {n} vegetables', fete_wheat: 'Harvest the wheat {n} times', fete_hunt: 'Find the golden egg on {n} days', fete_trick: 'Do {n} tricks with your birds', fete_feed: 'Fill a feeder {n} times', dec_fete_bunting: 'Fête bunting', decl_fete_bunting: 'Ribboned maypole posts, bunting in the fête’s colours and a cake on a straw bale. Won at the Sunday fête.', fete_placed: '🎪 {name}: up on your farm!',
    fd_pill: '🎪 The fête is on!', fd_title: 'The fête is on!', fd_sub: 'On the show field, till 9 pm.', fd_race: 'Hen race', fd_race_l: 'Tap to cheer her on!', fd_race_go: 'Pick a runner', fd_raced: 'Raced today: {medal} {name}', fd_pick: 'Pick a runner', fd_pick_l: 'The quickest first.', fd_go_her: 'Race her', fd_place_1: '{name} came first!', fd_place_2: '{name} came second!', fd_place_3: '{name} came third!', fd_place_4: '{name} came fourth: well run!', fd_paid: '+{c} coins · +{xp} XP', fd_ok: 'Back to the farm', fd_ready: 'Ready, steady…', fd_go: 'Go! Tap to cheer {name} on!', fd_won: 'Hooray, {name}!', fd_well: 'Well run, {name}!', fd_sign: 'Sunday fête', fd_sign_sub: 'Hen race',
    fd_bis: 'Best in show', fd_bis_l: 'Judged at 7 pm', fd_bis_go: 'Enter {name}', fd_bis_in: '{name} is entered · judged at 7 pm', fd_bis_late: 'Judged at 7 pm: see you next Sunday', fd_bis_said: '🏆 {name} is entered for Best in show: judged at 7 pm', fd_bis_t: 'Best in show!', fd_bis_b: 'It’s 7 o’clock at the fête: the judge is choosing Best in show.', fd_bis_1: '{name} is Best in show!', fd_bis_2: '{name} came second!', fd_bis_3: '{name} came third!', fd_bis_4: '{name}: highly commended!', fd_bis_sash: '🎗️ A Best in show sash for {name}’s card', bis_sash: 'Best in show at the Sunday fête', fd_bis_card_in: 'Entered for Best in show: judged at 7 pm',
    fd_help_t: 'How the hen race works', fd_help_1: 'Your hen races three village hens to the red ribbon.', fd_help_2: 'Tap anywhere on the screen to cheer her on: every tap is a burst of speed.', fd_help_3: 'The faster you tap, the better her place and the bigger the prize.', fd_help_go: 'Let’s race!', fd_tip_ready: 'Get ready to tap!', fd_tip_go: '👆 Tap anywhere to cheer {name} on!',
    tr_sign: 'Training ground', tr_ready: 'Off she goes, {name}!', tr_go: 'Tap as the ring turns green!', tr_great: 'What a jumper!', tr_good: 'Well done, {name}!',
    tr_part: 'Race training', tr_fit: 'Fitness', tr_need: 'Friendly hens can train and race: cuddle her more.', tr_done_today: 'Trained today: again tomorrow.', tr_day: 'Training is by day.', tr_left: '{n} laps left today', tr_left1: '1 lap left today', tr_btn: 'Train her', tr_res: '{name}: {c} clean jumps of {n}', tr_help_t: 'How training works', tr_help_1: 'Round the circuit, four hurdles a lap: about a minute.', tr_help_2: 'A ring closes round each hurdle: tap as it turns green and she jumps it. No tap, no jump: she goes round it.', tr_help_3: 'Her first run of the day raises her level. Every run uses energy: a tired hen slips more.', tr_help_go: 'Let’s train!', tr_tip_ready: 'Get ready…', tr_tip_go: '👆 Tap as the ring turns green!', fd_pick_none: 'No hen is Friendly enough to race yet: cuddle them!', fd_pick_train: 'Train them to make them faster: tap your training ground on the farm, or Training on her card.',
    coins_more: '{n} more',
    feed_h: '{h} h left', fill_free: 'Fill it (free)', fill_fav: 'Fill + 3 {crop}', fav_short: 'Their favourite: one more egg a day each, for 3 days',
    dog_line: 'Your Border Collie. He loves his ball, and the farmer.', dog_asleep: 'Asleep in his kennel. Come back in the morning to play.', dog_fetch: 'Play fetch', dog_pat: 'Pat him',
    wardrobe_t: '{farmer}’s outfits', outfit_tip_t: 'Change outfits any time', outfit_tip: 'Tap {farmer} on the farm to choose what to wear.',
    crop_tomato: 'Tomatoes', crop_l_tomato: 'tomatoes', ord_tomato: 'Tomatoes', treat_tomato: 'An extra egg from each hen, and a little experience for every bird.', gh_ripe: '{n} ripe tomatoes', gh_ripe1: 'A ripe tomato', gh_none: 'No ripe tomatoes yet: the next in {t}.', gh_full: 'the plants are full', gh_pick: 'Pick them', gh_picked: '🍅 {n} tomatoes to your pantry', gh_picked1: '🍅 A tomato to your pantry',
    bird_tab_care: 'Care', bird_tab_about: 'About', bird_tab_train: 'Training', bird_tab_shows: 'Shows', worms_s: 'Worms · {n}', treat_s: 'Treat', bird_morning: 'In the morning', worms_none_s: 'None yet',
    dec_training_ground: 'Training ground', decl_training_ground: 'A little circuit with hurdles: tap it to train a hen for the fête’s race.', tg_free: '🏁 Free, for the race', rn_pick_t: 'Which run for {name}?', rn_left: '{e}% left', rn_left_l: '{name} has {e}% energy left (full again every morning)', rn_hurdles: 'Hurdle dash', rn_slalom: 'Cone slalom', rn_stones: 'Stepping stones', rn_agility: 'Agility course', rn_easy: 'Easy', rn_medium: 'Medium', rn_hard: 'Hard', rn_laps: '{n} laps', rn_ready: 'Ready for a run today.', rn_slalom_1: 'Six cones a lap: about a minute.', rn_slalom_2: 'A ring shows which side of each cone she\'s to pass: tap it. The other side, or no tap, and the cone wobbles.', rn_stones_1: 'Two little streams a lap, three stones in each.', rn_stones_2: 'Tap as each stone\'s ring turns green and she hops onto it. No tap: splash! She wades across.', rn_agility_1: 'A jump, the tunnel, the seesaw and the weave poles, each lap.', rn_agility_2: 'Jump: tap on the green. Tunnel: tap on the green and hold till she\'s out. Seesaw: tap as she\'s at the top. Poles: tap-tap-tap-tap!', rn_help_3: 'Ten levels, opened by her Course level. Every run raises it (more on a higher level, more if she loves you) and uses energy; a tired hen slips more.', rn_tip_side: '👆 Tap the ring on the side she\'s to pass!', rn_tip_hold: '👆 Tap on the green, then hold!', rn_tip_tip: '👆 Tap as she reaches the top!', rn_tip_weave: '👆 Tap-tap-tap-tap through the poles!', rn_res: '{name}: {c} of {n} spot on', rn_m1: 'Bronze', rn_m2: 'Silver', rn_m3: 'Gold', rn_new: 'New!', rn_tip_hop: '👆 Tap as each stone\'s ring turns green!', rn_tip_go: '👆 Each obstacle its own way: watch the rings!', rn_arcade: 'Farm track dash', rn_arcadetag: 'Arcade', ar_secs: '45 seconds', ar_go: 'Go, {name}!', ar_tip_ready: 'Ready? Tap to hop, hold to jump high, swipe down to duck!', ar_tip_ctrl: '👆 Tap: hop · Hold: big jump · 👇 Swipe down: duck', ar_help_1: '30 to 60 seconds along the farm track, faster and faster.', ar_help_2: 'Tap: hop over logs, bales and puddles. Hold: a big jump over buckets and stacked bales. Swipe down (finger kept down: she stays low): duck under branches and the washing line.', ar_help_3: '10 levels, each scored out of 100, opened by her Dash level. Every run raises it (more on a higher level, more if she loves you), earns XP for your farm (a better score, more XP) and uses energy. Bumps never hurt her.', ar_res: '{name}: {c} of {n} cleared', ar_newbest: 'New best!', ar_best: 'Best: {n}', ar_lv: 'Level {n}', ar_lv_s: 'Lv {n}', ar_lvs: '10 levels · {n} open', ar_pick_t: 'Which level for {name}?', ar_unlocked: 'Level {n} unlocked!', ar_togo: '{n} more to unlock level {m}', ar_togo10: '{n} more to pass', ar_practice: 'Practice: she\'s already trained today, so no ⚡ this time.', ar_note: 'Her own scores, out of 100. 🏆 the farm’s best.', ar_bestw: 'her best', ar_topass: '{n} to pass', ar_needs: 'train her to {b}', ar_first: 'pass {n} first', fm_title: 'Form {n}', fm_love: '♥ Cuddle her to raise her form.', fm_train: '⚡ Train her to raise her form.', fm_food: '🌾 Keep her feeder full and mix her favourite feed.', fm_treat: '🥕 Give her coop a treat today.', fm_safe: '🛡️ Shut her door at night (or have the geese or Biscuit).', sg_sub_day: 'Three games till 9 pm. Each game once in each class: Village, County, National.', sg_why_taken: 'done today', sg_full: 'Done for today', sg_next: 'Next: {cls}', sg_race: 'Hen race', sg_course: 'Obstacle course', sg_dash: 'Track dash', sg_course_l: 'Jumps, tunnels and more', sg_dash_l: 'Hop and duck along the track', sg_enter: 'Enter a hen', sg_crown_t: 'Triple crown', sg_crown_l: 'one hen wins all three: prizes ×3 and her champion\'s sash', sg_crown_got: 'won today!', sg_sweep_t: 'Clean sweep', sg_sweep_l: 'three different hens win one each: prizes ×2', sg_sweep_got: 'won today!', sg_who: 'who\'s going?', sg_none: 'No hen can go in yet: she must be Friendly first. Cuddle your hens!', sg_mix: 'Her score out of 100: 60% how you play, 40% her form.', sg_fee: 'Entry 🪙 {c}', sg_free: 'Free', sg_first: '1st 🪙 {c}', sg_riv: 'Rivals about {n}', sg_need: 'needs {b}, {love}', sg_why_short: 'not yet for her', sg_why_coins: 'not enough coins', sg_why_closed: 'Sundays 8 am to 9 pm', sg_why_hen: 'Friendly hens only', sg_go: 'Enter {name} · {cls}', sg_in: 'She\'s in this one', sg_pick: 'Pick a hen', sg_res: 'Your play {p} · her form {f}', sg_you: 'you', sg_crown_won: 'Triple crown for {name}! +{c} 🪙 and her champion\'s sash', sg_sweep_won: 'Clean sweep! +{c} 🪙', sg_skipped: '{name} didn\'t run: her entry fee is back.', sg_crowns: '🏆 Triple crown ×{n}', go_back: 'Back', rn_runs: '{n} runs · {o} open for her', rn_best: 'Best: {m}', rn_opens: 'Opens when her fitness is {b}: train her', sg_row: '{p} in {cls}', sg_p1: '1st', sg_p2: '2nd', sg_p3: '3rd', sg_p4: '4th', dress_l_xmas: '🎄 Christmas', dress_on_s: 'Put it on', dress_off_s: 'Take it off', ar_newrec: 'New farm record!', ar_rec: 'Farm best: {n}', theme_winter_sus: 'Village Post Office', themel_winter_sus: 'A little post office at Christmas: a red shopfront, a clock in the gable, a lit window full of parcels, a pillar box and the postman’s sledge. In its garden a parcel slide: up a stack of parcels and down the mail chute into a heap of letters.', theme_winter_mar: 'Pâtisserie', themel_winter_mar: 'A little French cake shop at Christmas: a pistachio shopfront, a pink striped awning, a zinc roof with round windows, a cake table with a Christmas cake, macarons and a bûche de Noël, a café table in the snow. In its garden a giant bûche de Noël to walk into and peek out of.', theme_winter_ara: 'Star Observatory', themel_winter_ara: 'A little stone observatory on a winter’s night: a silver dome with a brass telescope looking at the stars, a woven band, a turquoise door, paper star lanterns, gold constellations on its side, a monkey-puzzle tree in lights. In its garden a planet roundabout to ride round.', theme_winter_coc: 'Lantern Pavilion', themel_winter_coc: 'A little lacquered pavilion on a winter’s night of lanterns: red walls, a green roof with swept-up gold corners, a glowing lantern tower on top, red paper lanterns all round, a plum tree in winter blossom. In its garden a big red festival drum to bounce on.', fj_hug: 'Cuddle', fj_visit: 'Visit', fj_geese_play: 'Play with the geese', fj_geese_l: 'A game of chase', fj_geese_play_h: '{farmer} is off to play chase with the geese!', dec_clean_sweep: 'Clean Sweep trophy', decl_clean_sweep: 'A silver cup with a little gold hen on its lid, on a plinth with the three games’ rosettes. Won when three of your hens each win one game on the same Sunday; a gold star on it for each Clean sweep, up to five.', sw_win_it: '🎪 Win it with a Clean sweep at the Sunday games', sw_kept: '🏆 Won · {n} ★', sg_sweep_trophy: '🏆 The Clean Sweep trophy is yours, for your farm!', sg_sweep_star: '⭐ A new gold star on your trophy: {n} ★', en_t: 'Energy', sk_counts: 'Every run counts; her energy is the limit.', sk_both: 'Both counted today: more runs are just for fun.', sk_today_y: 'Counted today: more runs are just for fun.', sk_today_n: 'Her first run today counts towards her level.', sk_needs: 'at her level {n}', sk_done: 'Counted today', sk_first: 'Today’s first run counts', sk_fun: 'Counted already today: this one was for fun', sk_up: 'Level {n}!', sk_upto: 'Level {a} → {b}!', rn_worn: '😴 {name} is worn out: she rests till tomorrow.', rn_worn_s: '😴 Worn out till tomorrow', rn_low: '⚠️ Not enough energy for a whole run', rn_low_l: '⚠️ Not enough energy for a whole run: she’ll get clumsy, learn very little and be a little upset.', rn_cost: '🔋 {c}% a run', sk_next: '{n} to level {m}', sk_top: 'Top level!', sk_love: '♥ +{n} for her love', sk_out: '😵 She ran out of energy: clumsy, she learned very little, and she’s a little upset. A cuddle makes up.', tr_worn: '😵 {name} is worn out: she’s getting clumsy', ar_tip_ready_k: 'Ready? Space to hop (hold it to jump high), ↓ to duck!', ar_tip_ctrl_k: 'Space: hop · Hold: big jump · ↓: duck', ar_cue_duck: '👇 Swipe down to duck!', ar_cue_duck_k: '⬇️ Press ↓ to duck!', ar_cue_big: '✋ Hold for a big jump!', ar_cue_big_k: '✋ Hold Space for a big jump!', ar_pj: 'Cleared', sk_farm: 'Your farm · level {n}', en_low: 'Tired', show_pick_t: 'Pick a bird', show_pick_leg: '🎀 chance of a rosette (top 3) · 🥇 chance of winning', tg_f_d: '🏃 Dash to do today', tg_f_c: '🚧 Course to do today', tg_f_e: '🔋 Rested', tg_f_none: 'No hen here right now.', fj_tab: 'Jobs', fj_tab_wear: 'Outfits', fj_cuddle: 'Cuddle everyone', fj_cuddle_n: '{n} waiting for a cuddle', fj_cuddle_n1: '1 waiting for a cuddle', fj_cuddle_none: 'All cuddled', fj_cuddle_go: 'Cuddle', fj_cuddle_went: '{farmer} is off to cuddle everyone ♥ {n} birds · +{xp} XP', fj_cuddle_done: 'A cuddle for everyone ♥ {n} birds · +{xp} XP', fj_cuddle_none_h: 'Everyone has had a cuddle for now.', fj_night_cuddle: 'Cuddles in the morning: everyone’s asleep.', fj_night: 'In the morning', fj_feed: 'Fill every feeder', fj_feed_n: '{n} feeders to fill', fj_feed_n1: '1 feeder to fill', fj_feed_none: 'All full', fj_feed_go: 'Fill', fj_treat: 'Treat everyone', fj_worms: 'Worms from everyone', fj_worms_n: '{n} worms to collect', fj_worms_go: 'Collect', fj_lock_s: 'From {n} coops', fj_b_cuddle: '{n} waiting', fj_b_feed: '{n} to fill', fj_b_treat: '{n} coops', fj_b_treat1: '1 coop', fj_b_worms: '{n} worms', fj_s_veg: 'Garden first', fj_s_done: 'All done today', fj_s_full: 'Tin full', fj_worms_none: 'All collected today', fj_worms_full: 'Your worm tin is full', fj_worms_lock: 'Comes with fishing', fj_worms_done: '🪱 +{n} worms in your tin ({w})', fj_dog_shop: 'In the shop: 🪙 {c}', fj_dog_see: 'Shop', book_fish_wkd: ' · any time at weekends', fj_treat_n1: '1 coop waiting for a treat', fj_treat_n: '{n} coops waiting for a treat', fj_treat_none: 'All had their treat today', fj_treat_veg: 'Pick vegetables in the garden first', fj_treat_go: 'Treat', fj_treat_done: 'Treats for {n} coops: more eggs to come!', fj_treat_done1: 'A treat for 1 coop: more eggs to come!', fj_feed_some: 'Fill some', fj_feed_none_h: 'Every feeder is full.', fj_feed_done: '{farmer} filled {n} feeders · −{c} coins', fj_feed_done_g: '{farmer} filled {n} feeders with grain from the wheat field', fj_lock: 'From {n} coops · you have {have}', fj_dog0: 'Get a dog', fj_geese_get: 'Get the geese', fj_dog: 'Play with {name}', fj_dog_l: 'A game of fetch', fj_dog_asleep: '{name} is asleep', fj_play: 'Play', fj_geese0: 'The geese',
    tg_tap: 'Tap a hen to train her. Every run counts; every run uses energy.', tr_lap: 'Lap {n} of {m}', tr_skipped: 'Training skipped: nothing counted for {name}, no energy used. She can try again later.', tg_pick_t: 'Who’s training?', tg_none: 'No hen can train just now: she must be {level}. Once a day each.',
    tr_done_s: 'Trained today',
    cuddle_s: '♥ Cuddle',
    hunt_hint: '🥚✨ {hen} has hidden today’s golden egg somewhere on your farm. Can you find it?', hunt_found: '✨ You found {hen}’s golden egg! +{c} coins, +{x} XP',
    hunt_streak: '{n} days in a row', hunt_total: 'golden eggs found: {n}', hunt_lv_t: 'New: a golden egg to find every day', hunt_lv_b: 'Each day one of your hens hides a golden egg somewhere on your farm. Find it for coins and XP, more for each day in a row.',
    // the vegetable garden (7 Nov 2026)
    garden_title: 'Your vegetable garden', garden_how: 'Sow a bed for a few coins and pick it when it’s ripe: carrots grow fastest, pumpkins slowest. Your birds love them as treats, and the villagers ask for them too.',
    crop_carrot: 'Carrots', garden_wild: 'Kitchen garden · from level {n}', fav_t: 'Their favourite: {crop}', fav_how: 'Mix 3 {crop} into their grain: for 3 days they each lay one more egg a day.', fav_btn: 'Mix it in · 3 {crop}', fav_have: 'In your pantry: {n}', fav_on: 'On their favourite feed for {t} more: one more egg a day each.', fav_lock: '{crop} come at level {l}.', fav_done: '{farmer} mixes in the {crop} · one more egg a day each, for 3 days', crop_lettuce: 'Lettuces', crop_l_lettuce: 'lettuces', ord_lettuce: 'Lettuces', treat_lettuce: 'An extra egg from each hen, soon after.', crop_peas: 'Peas', crop_l_peas: 'peas', ord_peas: 'Peas', treat_peas: 'An extra egg from each hen, and a little experience for every bird.', crop_corn: 'Sweetcorn', crop_l_corn: 'sweetcorn', ord_corn: 'Sweetcorn', treat_corn: 'An extra egg from each hen, and a little experience for every bird.', crop_beet: 'Beetroot', crop_l_beet: 'beetroot', ord_beet: 'Beetroot', treat_beet: 'An extra egg from each hen, and a little experience for every bird.', crop_sunf: 'Sunflower seeds', crop_l_sunf: 'sunflower seeds', ord_sunf: 'Sunflower seeds', treat_sunf: 'Two extra eggs from each hen, and a little experience for every bird.', crop_next: 'Next: {crop} from level {l}', crop_straw: 'Strawberries', crop_pump: 'Pumpkins', bed_n: 'Bed {n}', bed_empty: 'Ready to sow. What shall we grow?', bed_sow: '{c} coins · {t}',
    bed_sown: 'Just sown: the first shoots soon.', bed_shoots: 'The first little shoots.', bed_growing: 'Growing well.', bed_ripe: 'Ripe! {n} to pick.', bed_pick: 'Pick',
    basket_title: 'Your basket', basket_how: 'Tap one of your birds to give their coop a treat. Villagers’ orders take from your basket too.', garden_move: 'Move the garden',
    garden_sowing: '{farmer} is on the way to sow the {crop}', garden_sowed: '{e} {crop} sown · −{c} coins. Ripe in {t}.', garden_broke: 'Not enough coins for the seeds yet',
    garden_picking: '{farmer} is on the way to pick the {crop}', garden_picked: '{e} +{n} {crop} in your pantry · +{xp} XP', garden_part: '{e} +{n} {crop} in your basket (it’s full of them now) · +{xp} XP',
    garden_full: 'No room left for {crop} in your pantry. Sell some, or keep them for an order.', crop_l_carrot: 'carrots', crop_l_straw: 'strawberries', crop_l_pump: 'pumpkins',
    bub_pick: 'Pick', bub_plant: 'Sow', garden_lv_t: 'New: your vegetable garden', garden_lv_b: 'By the farmhouse: grow carrots, strawberries and pumpkins. Treats your birds love, and the villagers will ask for them.',
    treat_btn: '🍓 A treat for the coop', treat_title: 'A treat for {coop}', treat_body: 'Something from the garden! One treat a day for each coop.',
    treat_carrot: 'An extra egg from each hen, soon after.', treat_straw: 'An extra egg from each hen, and a little experience for every bird.', treat_pump: 'Two extra eggs from each hen, and a little experience for every bird.',
    treat_have: 'It takes {need} · in your basket: {n}', treat_give: 'Give it', treat_none: 'Nothing in your basket yet: grow some in your vegetable garden.',
    treat_had: '🍓 They’ve had their treat today. Another one tomorrow!', treat_given: '{farmer} brings them a treat · extra eggs coming soon', treat_given_x: '{farmer} brings them a treat · extra eggs coming soon, and a little experience for every bird',
    ord_carrot: 'Carrots', ord_straw: 'Strawberries', ord_pump: 'Pumpkins', ord_veg_have: '(in your pantry: {n})', ord_sub_veg: 'Everything comes from your pantry.',
    away_garden: 'Your vegetable garden is ready to pick', away_garden1: 'A garden bed is ready to pick', garden_aria: 'The vegetable garden',
    // village orders (7 Nov 2026)
    ord_q: '“{l}”', ord_title: 'Village orders', ord_sub: 'Villagers ask for a basket. Fill it and deliver it for coins.',
    ord_eggs: 'Eggs', ord_apple: 'Apple eggs', ord_apple_how: '🍎 Tap an apple egg under the apple tree', apple_egg_order: '🍎 An apple egg set aside for {name} · +{xp} XP', ord_fish: 'Fish', ord_honey: 'Jars of honey', ord_grain: 'Grain', ord_grain_have: '(in your pantry: {n})',
    ord_pay: '{c} coins · {x} XP', ord_surprise: '🎁 A surprise inside!', ord_deliver: 'Deliver the basket', ord_mix: 'Mixed basket · pays half as much again', ord_decline: 'Not this one',
    ord_none: 'No orders just now.', ord_next: 'The next one comes in {t}.', ord_ready: '🧺 The basket for {name} is ready: tap the stall to deliver it', ord_readyb: 'Ready!',
    ord_new: '📜 A new order from {name}', ord_new2: '📜 {n} new village orders: tap the basket', ord_set: '🧺 {n} for {name}', ord_fish_set: 'For {name}’s order 🧺',
    ord_done: 'Delivered to {name}: +{c} coins, +{x} XP', ord_sp_worms: '🎁 Surprise: a tin of {n} worms!', ord_sp_grain: '🎁 Surprise: a sack of {n} grain!', ord_sp_coins: '🎁 Surprise: {c} coins more!',
    ord_declined: 'Turned down: what was set aside for it sold · +{c} coins', ord_declined0: 'Turned down: another order will come along',
    ord_lv_t: 'New: village orders', ord_lv_b: 'Villagers ask for baskets of eggs, fish, honey or grain, and pay well: tap the stall by the farmhouse.',
    ord_aria: 'Village orders', ord_stall: 'The farm stall', ord_on_way: '{farmer} is taking the basket to the stall',
    vil_potts: 'Mrs Potts', vil_potts_s: 'Mrs Potts', vil_potts_r: 'the baker', vil_potts_l: 'For my sponge cakes, if you please!',
    vil_finch: 'Mr Finch', vil_finch_s: 'Mr Finch', vil_finch_r: 'the aquarium shop', vil_finch_l: 'Something for the big tank in my window.',
    vil_lily: 'Lily', vil_lily_s: 'Lily', vil_lily_r: 'the tea room', vil_lily_l: 'Warm scones need the very best!',
    vil_tom: 'Old Tom', vil_tom_s: 'Old Tom', vil_tom_r: 'the miller', vil_tom_l: 'My mill’s been quiet all week.',
    vil_amara: 'Dr Amara', vil_amara_s: 'Dr Amara', vil_amara_r: 'the vet', vil_amara_l: 'A treat for me, and one for my cat Pudding.',
    vil_clara: 'Miss Clara', vil_clara_s: 'Miss Clara', vil_clara_r: 'the village school', vil_clara_l: 'It’s cooking class on Friday!',
    vil_marco: 'Marco', vil_marco_s: 'Marco', vil_marco_r: 'the café', vil_marco_l: 'My breakfasts are famous thanks to you.',
    vil_fete: 'The fête', vil_fete_s: 'the fête', vil_fete_r: 'the village committee', vil_fete_l: 'Prizes for the tombola, please!',
    fish_tin: 'A tin of {n} worms', fish_tin_buy: 'Buy · {c} coins', fish_tin_bought: '{n} worms in the tin · −{c} coins',
    fish_going: '{farmer} is off to the dock', fish_night: '{farmer} is asleep: fishing in the morning', fish_busy: '{farmer} is busy: try again in a moment',
    fish_cast: 'Tap the water to cast', fish_wait: 'Watch the float…', fish_pull: '💪 A strong one! Tap in the green again', fish_bite: 'Tap when the marker is in the green!', fish_soon: 'Not yet: wait for a bite',
    fish_missed: 'It got away with the worm', fish_reel: 'Hold to reel in. Keep the line in the green',
    fish_snap: 'Too hard: the line snapped and it swam off', fish_slip: 'Left alone, it swam away', fish_stop: 'Stop fishing', fish_keep: 'Keep fishing', fish_stop1: 'Stop',
    // (9 Nov 2026) one job at a time: what the farmer's doing, over the buttons that wait for him
    busy_cuddle: '{farmer} is giving {name} a cuddle.', busy_worms: '{farmer} is collecting {name}’s worms.', busy_fill: '{farmer} is filling a feeder.',
    busy_treat: '{farmer} is taking a treat to a coop.', busy_fish: '{farmer} is fishing.', busy_geese: '{farmer} is visiting the geese.',
    busy_sow: '{farmer} is sowing the wheat.', busy_harvest: '{farmer} is harvesting the wheat.', busy_honey: '{farmer} is collecting the honey.',
    busy_garden: '{farmer} is in the vegetable garden.', busy_order: '{farmer} is taking a basket to the stall.', busy_cheer: '{farmer} is seeing the youngsters off.',
    busy_fox: '{farmer} is chasing Rusty away.', busy_work: '{farmer} is busy.', busy_wait: 'Ask for anything else: it’ll be done next (up to 3 jobs).',
    busy_wait_fish: 'Ask for another job and the rod is put down for it.',
    next_list: 'Next: {list}.', next_added: 'Added to {farmer}’s list ({n}): {job}.', next_full: '{farmer}’s list is full: {n} jobs waiting.', next_already: 'Already on {farmer}’s list.',
    visit_soon: '{farmer} will be there as soon as possible', next_hugall: 'a cuddle for everyone', next_cuddle: 'a cuddle for {name}', next_worms: '{name}’s worms', next_fill: 'a feeder', next_treat: 'a treat', next_fish: 'fishing', next_geese: 'the geese',
    // (a hen on her eggs, looked after; her chicks born: 27 Dec 2026)
    brood_t: '{name} is sitting on {n} eggs!', brood_when: 'They hatch in about {when}.', brood_way: 'She sits for a day|Look after her|Little ones hatch|Grown up: coins', brood_care: 'Look after {name}', brood_gain: 'Look after her: her little ones will be born better, and sell for more.', brood_done: 'Well looked after! Her little ones will be born better, and sell for more.', brood_see: 'See her', born_t: '{name} is a mum!', born_b: '{n} little ones have hatched, from the eggs she was sitting on.', born_way: 'She sat on her eggs|They hatched|They grow up|New home: coins', born_care: 'You looked after her: they’re born better, and will sell for more.', born_tip: 'Next time, look after her while she sits: they’ll be born better.', born_ts: '{n} little ones are born!', born_cares: 'Mums looked after: their little ones are born better, and worth more.', congrats_subs: '{n} babies have grown up', congrats_aways: 'While you were away, {n} babies grew up', born_see: 'See them', care_go: '{farmer} is off to look after {name} · +{xp} XP', care_got: '{name} is well looked after · +{xp} XP', care_short: 'Look after her', care_ok: 'Looked after', next_care: 'a visit to {name} on her eggs', busy_care: '{farmer} is looking after {name}.', away_brood: '{name} is sitting on {n} eggs', away_growns: '{n} babies have grown up', away_broods: '{n} hens are sitting on eggs', away_hatcheds: '{n} little ones have hatched', away_feeds: '{n} feeders are empty', away_feed_lows: '{n} feeders are low', care_go_all: '{farmer} is off to look after {n} hens · +{xp} XP', care_short_all: 'Look after them all', congrats_care: 'You looked after their mum: +{c} coins',
    gate_shut: '{coop}’s gate is shut in: move the coop a little.',
    next_dog: 'a game with {name}', busy_dog: '{farmer} is playing with {name}.', next_band: 'a tune', busy_band: '{farmer} is playing a tune.',
    next_sow: 'sowing the wheat', next_harvest: 'the wheat harvest', next_honey: 'the honey', next_garden: 'the garden', next_order: 'a basket for the stall',
    // (9 Nov 2026) fishing: what to do now, on its panel; how to fish, its card
    fish_casting: 'Casting…', pay_buy: 'Or have it now · {p}', pay_all: 'All {n} winter buildings · {p}', pay_all_s: 'All {n} · {p}', pay_restore: 'Restore purchases', pay_done: '❄️ {name}: it’s yours. Thank you!', pay_all_done: '❄️ All {n} winter buildings are yours. Thank you! Put each one up from its coop’s card.', wt_t: '❄️ Thank you!', wt_l: 'All {n} winter buildings are yours.', wt_q: 'Move your coops in now?', wt_all: '❄️ Move them all in', wt_one: '❄️ Move it in', wt_pick: 'Or tap the ones you want.', wt_go: '❄️ Move in · {n}', wt_none: 'Each coop can move in from its card, whenever you like.', wt_ok: 'OK', theme_all_in: '❄️ {n} coops have moved into their winter buildings!', theme_all_room: '{names}: not yet, it needs more room. Move its coop somewhere roomier, then move in from its card.', theme_all_busy: '{names}: not yet, {farmer} is in the pen. Move in from its card in a moment.', pay_wait: 'Waiting for approval. It will be yours as soon as it comes.', pay_fail: 'The purchase did not go through. Nothing was paid.', pay_back: 'Purchases restored.', pay_none: 'No purchases to restore.', pay_note: 'Bought with money: kept on your Apple account, on every iPhone you play on.', pay_busy: 'One moment…', pay_trio: '✨ {names} have arrived: they’re waiting in the basket by the fire, in your Breed Book. Put down their Pagoda from there', pay_trios: '✨ Your {n} new trios have arrived: they’re waiting in the basket by the fire, in your Breed Book. Put down their Pagodas from there', pay_coins: '🪙 +{n} coins. Thank you!', theme_winter_call: 'Ice-Fishing Hut', themel_winter_call: 'A red fishing hut on its raft, snow on the roof, a rod set over the water and little fish drying. The whole garden is a frozen lake, with fishing holes and flags, open water round the hut and a giant fishing float they nose round it. On the ice, a curling stone they push from one target to the other, and long belly slides.', theme_winter_pol: 'Snow Globe', themel_winter_pol: 'A giant snow globe: a polished wooden base with a wind-up key, and under the glass a tiny snowy village where it never stops snowing. In its garden a snowball to roll that grows as it goes, until it bursts.', theme_winter_aya: 'Barrel Sauna', themel_winter_aya: 'A great cedar barrel on its side, snow on top and steam from its chimney, towels on the rail. In its garden a hot spring to soak in, steam rising all round.', theme_winter_pea: 'Winter Carousel', themel_winter_pea: 'A fairground carousel house under a great red and white canopy, gold all over, bulbs at every point. In its garden a carousel that turns to music, a strength game with a bell to ring, and an ice mirror for the peacock to admire himself in.', theme_winter_bra: 'Cable-Car Station', themel_winter_bra: 'A mountain station: concrete and teal under a tipped-up roof deep in snow, the big wheel turning, a red gondola coming in on its cables. In its garden a chairlift that carries a hen up over the snow and back.', theme_winter_leg: 'Santa’s Toy Factory', themel_winter_leg: 'A tall toy factory: a clock tower with a blue spire, a crooked chimney, a saw-tooth roof with lit skylights, and a yellow chute where the presents slide out. In its garden a little toy train to ride round and round, sometimes two friends together, and Santa’s sleigh full of snow to bathe in.', theme_winter_sil: 'Ice Palace', themel_winter_sil: 'A little palace cut from blue ice: turrets under crystal spires, lit windows, a snowflake on its tallest tip. In its garden an ice slide to whoosh down into a heap of snow, a frozen pond and raked snow to bathe in.', theme_winter_orp: 'Gingerbread Cottage', themel_winter_orp: 'A cottage baked of gingerbread: an icing roof covered in sweets, candy canes, lollipops. In its garden a peppermint roundabout, a gumdrop to bounce on and a giant mug of hot chocolate to bathe in.', theme_room: 'It comes with a Deluxe garden, which needs more room here: move the coop somewhere roomier first.', theme_own: 'Its own coop: {look}.', theme_winter: 'Winter', theme_winter_rir: 'Snow Chalet', themel_winter_rir: 'A little alpine chalet deep in snow: icicles, a balcony of red hearts, a snowman in the garden. Snow underfoot that keeps their footprints, a frozen puddle to slide on and an igloo to peek out of.', theme_t: 'Themed buildings', theme_buy: '{name} · {c} coins', theme_broke: '{name} · {c} coins (not enough yet)', theme_on: 'Move in: {name}', theme_off: 'Back to its own coop', theme_wears: 'They live here: {name}.', theme_when_winter: 'In the shop in winter.', theme_bought: '❄️ {name}: yours · −{c} coins', theme_done: '{coop} has moved in: {name}.', theme_gone: '{coop} is its own coop again.', theme_note: 'A themed building is a Deluxe coop while they live in it: the big garden and its toys, and a Deluxe coop’s eggs, chicks and cuddles. Back in its own coop, it has the look you had reached. Yours once bought: switch whenever you like.', star_next: '{n} / 100 to the next star', star_toast: '{name} has {n} stars!', star_toast1: '{name} has a first star!', star_eggs: 'Eggs worth {p} coins each now', star_kids: 'Better chicks from now on', mile_ready: '🏅 {name}: milestone reached! +{c} coins are waiting in your Book.', mile_ready_n: '🏅 {n} milestones reached! Their rewards are waiting in your Book.', mile_love_seen: '💞 You saw them! A secret milestone: +{c} coins and a keepsake are waiting in your Book.', catch_pantry1: '🐟 1 fish to your pantry', catch_pantry: '🐟 {n} fish to your pantry', dock_pantry: '🐟 Fish in your pantry: {n} of {max}', wheat2_title: 'Your second wheat field', wheat2_more_t: 'A second wheat field', wheat2_more: 'Add this field · {c} coins', wheat2_more_broke: 'Add this field · {c} coins (not enough yet)', wheat2_bought: '🌾 Your second wheat field is ready to sow · −{c} coins. Move it from its card if you like.', bed_more_t: 'Bed {n}: a new one', bed_more: 'Add this bed · {c} coins', bed_more_broke: 'Add this bed · {c} coins (not enough yet)', bed_more_lv: 'From level {l}, for {c} coins.', bed_bought: '🟫 Bed {n} is yours · −{c} coins. Sow it whenever you like.', bed_bought_moved: '🟫 Bed {n} is yours · −{c} coins. The garden moved a little to have room for its second row.', bed_noroom: 'No room here for a second row of beds: move the garden somewhere roomier first.', garden_all: 'See all the beds', replay_bad: 'Rusty took {n} eggs last night · Watch', replay_bad1: 'Rusty took an egg last night · Watch', apple_wait: '🍎 No room for the apple tree beside the bigger pen: it’s safe in its tub and comes back by itself when the coop has room at its side (move the coop to give it some).', book_coop_wait: 'A coop is waiting: {breed}', book_see: 'See', coop_waits: '🏠 A new coop is waiting in your Book: place it whenever you like.', cuddle_all_done: 'A cuddle for everyone here ♥ +{xp} XP', sound_test: 'Test the sound', sound_test_ok: 'Two notes just played, then a farm sound and one of your hens. If you didn’t hear the notes, turn the volume up with the side buttons while the game is open.', sound_test_wait: 'The sound is waking up: tap once more.', sound_test_none: 'This device gives the game no sound.', nav_book: 'Book', nav_coops: 'Coops', nav_orders: 'Orders', nav_jobs: 'Jobs', nav_shows: 'Shows', move_snapped: 'Nudged to where it fits, with room to grow.', coop_inside: 'Look inside', eggs_pantry_f1: '🥚 1 fresh egg to your pantry · +{xp} XP', eggs_pantry_f: '🥚 {n} eggs to your pantry, {f} fresh · +{xp} XP',
    pantry_btn: 'Pantry', pantry_title: 'Your pantry', pantry_sub: 'Everything you collect is kept here. Sell it when you like, or keep it for the villagers’ orders.', pantry_orders: '🧺 {n} kept for orders', pantry_sell: 'Sell {n} · +{c} coins', pantry_sell_kept: 'Sell anyway · +{c} coins', pantry_grow: 'Your shelves get bigger as your farm levels up.', pantry_sold: 'Sold: {n} · +{c} coins', pantry_empty: 'Empty', pantry_full: 'Full', eggs_pantry1: '🥚 1 egg to your pantry · +{xp} XP', eggs_pantry: '🥚 {n} eggs to your pantry · +{xp} XP', pantry_over: '🧺 Pantry full, sold: {n} {e} → +{c} 🪙', honey_pantry1: '🍯 1 jar of honey to your pantry', honey_pantry: '🍯 {n} jars of honey to your pantry', pantry_grain: 'Your feeders use this grain first.', pantry_big_t: 'Bigger shelves', pantry_big_d: 'Half as much room again on every shelf.', pantry_big_on: 'Bigger shelves: yours ✓', pantry_first: 'Your eggs wait here. Tap Sell to turn them into coins.',
    shop_btn: 'Shop',
    hist_more: 'Learn more',
    hist_less: 'Show less',
    hist_rir: 'Bred in the 1850s in Rhode Island and Massachusetts, in the United States, from local farm hens and birds brought by ship from Asia. Hardy and dependable, it became one of the world’s best-loved layers and is the state bird of Rhode Island.',
    hist_orp: 'Created in 1886 by William Cook in the village of Orpington, in Kent, England. He wanted a bird that laid well and looked handsome too. Big, fluffy and gentle, Orpingtons soon won hearts all over the world.',
    hist_sil: 'A very old breed from Asia, most likely China. In the 1200s the traveller Marco Polo wrote of hens with “hair like cats”. Under the fluff, Silkies have dark skin and five toes on each foot, and they make devoted mothers.',
    hist_aya: 'From the island of Java, in Indonesia, where “ayam” simply means chicken. It is black all over: feathers, beak, skin and even bones. In Java it has long been thought to bring good luck.',
    hist_coc: 'From China, where it was known as the Shanghai fowl; it reached England in the 1840s and set off a craze for keeping hens. A great soft ball of feathers right down to the toes; the Partridge hen is finely pencilled, every feather ringed in black.',
    hist_ara: 'From the south of Chile, where the Mapuche people kept hens that lay blue eggs. Its British cousin keeps its tail, with tufts of feathers on its cheeks and a beard; the Lavender is a soft, even grey with a hint of lilac.',
    hist_mar: 'From the little town of Marans, near La Rochelle in the west of France, where it was bred more than a hundred years ago. Famous for its very dark, chocolate-brown eggs; the Black Copper is black with a green sheen and a copper neck.',
    hist_sus: 'From the county of Sussex, in the south of England, where it has been raised for more than a hundred years. A calm, friendly hen and a good layer; the Speckled is deep mahogany, each feather tipped with white.',
    hist_call: 'A tiny duck bred in the Netherlands, probably from birds that first came from Asia. Hunters once used its loud, clear call to draw wild ducks closer, which is how it got its name. Today it is kept for its charm.',
    hist_leg: 'From Tuscany, in Italy. It takes its name from the port of Livorno, called Leghorn in English, where the birds were loaded onto ships for America in the 1800s. Light and lively, it is a champion layer of white eggs.',
    hist_pol: 'Despite its name, the Polish most likely comes from the Netherlands, where it appears in paintings from the 1600s. Its name may come from an old Dutch word for “head”, after its splendid crest.',
    hist_bra: 'Bred in the United States in the 1840s from very large birds brought from Shanghai, in China, and named after the Brahmaputra river. In 1852 a few were sent to Queen Victoria. Huge but gentle, it is called the “King of Chickens”.',
    hist_pea: 'The Indian peafowl comes from India and Sri Lanka, and is the national bird of India. People have kept peafowl in their gardens for more than two thousand years. Only the peacock has the great train, which he fans out to impress the peahens.',
    catch_want: '🧺 For an order', catch_orders: 'Villagers’ orders still need {n} fish. Keep the ones marked.', catch_orders1: 'A villager’s order still needs 1 fish. Keep the one marked.', catch_orders0: 'No order needs fish right now.',
    mile_tab: 'Milestones', mile_sub: 'Keepsakes on your shelf: {n} of {all}', mile_collect: 'Collect · +{c} coins', mile_got: '🏅 {name}: +{c} coins, +{xp} XP', mile_keep: '🏅 {name}: +{c} coins, +{xp} XP, and a keepsake for your shelf!', mile_all: 'All done ✓', mile_secret: '???', mile_secret_d: 'A secret of the pond. Keep your eyes open…', mile_shelf: 'Your keepsakes', mile_fish: 'Angler', mile_fish_d: 'Different fish caught', mile_friends: 'Best friends', mile_friends_d: 'Birds who are your best friends', mile_chicks: 'Nursery', mile_chicks_d: 'Chicks raised', mile_gold: 'Golden eggs', mile_gold_d: 'Golden eggs found', mile_eggs: 'Egg basket', mile_eggs_d: 'Eggs collected', mile_wheat: 'Harvest', mile_wheat_d: 'Wheat harvests', mile_veg: 'Kitchen garden', mile_veg_d: 'Vegetables picked', mile_orders: 'Village friend', mile_orders_d: 'Orders delivered', mile_ros: 'Show star', mile_ros_d: 'Rosettes won', mile_night: 'Goodnight', mile_night_d: 'Goodnight rounds done', mile_coins: 'Nest egg', mile_coins_d: 'Coins earned', mile_foxfirst: 'A visitor in the night', mile_foxfirst_d: 'Rusty’s first visit', mile_foxin: 'Oops!', mile_foxin_d: 'Rusty got to the eggs', mile_rusty: 'Fox-proof', mile_rusty_d: 'Nights Rusty went home with nothing', mile_love: 'Love at the pond', mile_love_d: 'You saw the salmon and the little frog', gn_btn: 'Goodnight', gn_done: 'Goodnight, everyone! Every door will shut for the night · +{c} coins · +{xp} XP', dawn_worms: '🪱 {n} worms found this morning', job_claim_all: 'Collect all', jobs_bonus: 'All three jobs done: +{n} worms 🪱', jobs_note2: 'Finish all three for {n} worms.', cuddle_all: '♥ Cuddle everyone here', cuddle_all_go: '{farmer} is off to cuddle everyone here ♥ +{xp} XP', cuddle_all_none: 'Everyone here has had a cuddle for now.', cuddle_all_wait: 'Everyone here has had a cuddle. The next one in {when}.',
    fish_try2: 'Missed! 2 tries left', fish_try1: 'Missed! Last try', find_farmer: 'Find {farmer}', find_home: '{farmer} is at home', fish_again: 'It let go… it’ll bite again', fish_watch: 'Wait for a bite…', fish_nibble: 'A nibble… not yet!',
    fish_r_hold: 'Hold your finger down to reel in', fish_r_good: 'Got it! In it comes…', fish_r_ease: 'It’s pulling! Let go a moment',
    fish_r_slack: 'Too slack! Hold again',
    fhelp_title: 'How to fish', fhelp_1t: '1. Cast', fhelp_1: 'Tap the water.',
    fhelp_2t: '2. Wait for a bite', fhelp_2: 'Watch the float until it dives.',
    fhelp_3t: '3. Tap in the green', fhelp_3: 'Tap when the marker is in the green. You get 3 tries.',
    fhelp_slack: 'Slack: hold', fhelp_good: 'Blue: hold', fhelp_tight: 'Red: let go', fhelp_first: 'Your first catch will be an easy one.', fhelp_ok: 'Got it!',
    fish_size: '{cm} cm', fish_first: 'New fish for your book!', fish_best: 'Your biggest yet!', fish_xp: '+{xp} XP',
    fish_sold: 'Off to the village aquarium shop, live and well · +{c} coins',
    fish_photo_big_bertha: 'Her photo for your book, then back into the pond she goes. The village paper buys your photo · +{c} coins',
    fish_photo_old_snapjaw: 'His photo for your book, then back into the river he goes. The village paper buys your photo · +{c} coins',
    fish_caught_n: 'Caught {n} times', fish_caught_1: 'Caught once', fish_tap_dock: 'The pond',
    fill_btn: 'Fill it · {c} coins', fill_part: 'Fill what you can · {c} coins', fill_scraps: 'Kitchen scraps (free)', fill_full: 'It’s full', fill_broke: 'Sell some eggs first',
    filled: 'Feeder filled · −{c} coins', filled_scraps: 'Kitchen scraps in the feeder: enough for a few hours.',
    farmer_feed: '{farmer} is on the way with the feed · −{c} coins', farmer_feed_g: '{farmer} is on the way with your grain', filled_g: 'Feeder filled with your grain', farmer_scraps: '{farmer} is on the way with some kitchen scraps',
    bub_low: 'Feed low', bub_empty: 'Feeder empty',
    broody: '{name} has gone broody: she’s sitting on {n} eggs.',
    hatched: '{n} chicks have hatched! {name} is a mum.',
    hatched_duck: '{n} ducklings have hatched! {name} is a mum.', raising_duck: 'Raising {n} ducklings: young ducks and drakes in about {when}.',
    raising_y_duck: 'Raising {n} young ducks and drakes: off to a new farm in about {when}.', no_lay_brood_duck: 'She lays no eggs for sale while she’s busy with her ducklings.',
    duckling: 'Duckling', chick_of_duck: '{breed} · {name}’s duckling', chick_grows_duck: 'A young duck or drake in about {when}.', chick_soon_duck: 'Almost a young duck or drake!',
    young_h_duck: 'Young duck', young_r_duck: 'Young drake', turned_duck: '{name}’s ducklings are turning into young ducks and drakes!',
    congrats_exp_duck: '{mum} and {dad} gain experience: their next ducklings will be even better.', congrats_exp1_duck: '{mum} gains experience: her next ducklings will be even better.',
    away_hatched_duck: '{name} hatched {n} ducklings', away_grown_duck: '{name}’s ducklings have grown up',
    hatched_pea: '{n} peachicks have hatched! {name} is a mum.', raising_pea: 'Raising {n} peachicks: young peahens and peacocks in about {when}.',
    raising_y_pea: 'Raising {n} young peahens and peacocks: off to a new farm in about {when}.', no_lay_brood_pea: 'She lays no eggs for sale while she’s busy with her peachicks.',
    peachick: 'Peachick', chick_of_pea: '{breed} · {name}’s peachick', chick_grows_pea: 'A young peahen or peacock in about {when}.', chick_soon_pea: 'Almost a young peahen or peacock!',
    young_h_pea: 'Young peahen', young_r_pea: 'Young peacock', turned_pea: '{name}’s peachicks are turning into young peahens and peacocks!',
    congrats_exp_pea: '{mum} and {dad} gain experience: their next peachicks will be even better.', congrats_exp1_pea: '{mum} gains experience: her next peachicks will be even better.',
    away_hatched_pea: '{name} hatched {n} peachicks', away_grown_pea: '{name}’s peachicks have grown up',
    sold: '{name}’s {n} chicks have grown up and gone to a new farm · +{c} coins', young_going: '{name}’s youngsters are off to a new farm!',
    sitting: 'Sitting on {n} eggs: they hatch in about {when}.', raising: 'Raising {n} chicks: young hens and roosters in about {when}.',
    raising_y: 'Raising {n} young hens and roosters: off to a new farm in about {when}.',
    hatch_soon: 'Sitting on {n} eggs: they hatch very soon.', grow_soon: 'Raising {n} youngsters: off to a new farm very soon.',
    no_lay_brood: 'She lays no eggs for sale while she’s busy with her chicks.',
    chick: 'Chick', chick_of: '{breed} · {name}’s chick', chick_grows: 'A young hen or rooster in about {when}.',
    chick_soon: 'Almost a young hen or rooster!',
    h: '{n} h', h1: 'an hour', hours: '{n} hours', days1: 'a day', days: '{n} days', min: '{n} min',
    young_h: 'Young hen', young_r: 'Young rooster', young_of: '{breed} · {name}’s {kid}', daughter: 'daughter', son: 'son',
    young_leaves: 'Off to a new farm in about {when}. Her rating comes when she leaves.', young_leaves_r: 'Off to a new farm in about {when}. His rating comes when he leaves.',
    young_soon: 'Off to a new farm very soon.',
    turned: '{name}’s chicks are turning into young hens and roosters!',
    congrats: 'Congratulations!', congrats_sub: '{name}’s babies have grown up', congrats_away: 'While you were away, {name}’s babies grew up',
    congrats_total: '+{c} coins · +{xp} XP', congrats_exp: '{mum} and {dad} gain experience: their next chicks will be even better.',
    congrats_exp1: '{mum} gains experience: her next chicks will be even better.', congrats_ok: 'Lovely!',
    hatched_rare: '{n} chicks have hatched, and one is a rare {line}! ✨', rare_chick: '✨ A rare {line} chick', rare_young_h: '✨ A rare {line}: a young hen', rare_young_r: '✨ A rare {line}: a young rooster',
    rare_keep_h: 'Keep her', rare_keep_r: 'Keep him', rare_sell: 'Sell · {c}',
    rare_kept: '{name} is snug in the basket by the farmhouse fire.', rare_kept_r: '{name} is snug in the basket by the farmhouse fire.', rare_sold: 'Sold for {c} coins', rare_full: 'Your {line} trio is complete: this one is sold for you',
    rare_card_t: 'A rare {line}!', rare_card_body: 'Born in {coop}. Keep her, and she lives in a basket by the farmhouse fire until she has a coop of her own; or sell her for a lot.',
    rare_card_body_r: 'Born in {coop}. Keep him, and he lives in a basket by the farmhouse fire until he has a coop of his own; or sell him for a lot.',
    rare_waiting: 'A rare baby is waiting for your choice', basket_t: 'The basket by the fire', basket_note: 'Build their own coop for {c} coins: they move in, and a rare pair can raise more of their colour.', rare_of: '{line} · {kind}',
    rare_build_free: 'Put down their Pagoda (yours already)', rare_build: 'Build their coop · {c}', rare_build_no: 'Their coop: {c} coins', rare_home: 'Welcome home, {names}!', rare_kept_home: '{name} has joined {coop}.', book_rare: 'Rare: hatched by a {from}', book_or: ' or a ',
    farewell: 'Off you go, and good luck!',
  },
  fr: {
    brand: 'Feather & Field', tagline: 'Une basse-cour à aimer pour toujours',
    level: 'Niveau', coins: 'Pièces', settings: 'Réglages', close: 'Fermer',
    welcome_title: 'Bienvenue dans votre ferme',
    welcome_body: 'Trois Rhode Island Red vous attendent : un coq et deux poules. Ils sont à vous pour toujours, apprenez à les connaître !',
    lang: 'Langue',
    your_farmer: 'Votre fermier', him: 'Lui', her: 'Elle', name: 'Prénom', start: 'Commencer ma ferme',
    hint_start: 'Touchez une volaille pour faire connaissance. Glissez pour regarder, pincez pour zoomer.',
    hint_move: 'Glissez pour regarder, pincez pour zoomer, touchez une volaille.',
    turn_tip_phone: 'Plus agréable à l’horizontale : tournez votre téléphone', turn_tip_tablet: 'Plus agréable à l’horizontale : tournez votre tablette',
    hen: 'Poule', rooster: 'Coq', duck: 'Cane', drake: 'Canard', peahen: 'Paonne', peacock: 'Paon',
    forever_h: 'Dans votre basse-cour pour toujours', forever_r: 'Dans votre basse-cour pour toujours',
    personality: 'Caractère', experience: 'Expérience', trust: 'Confiance',
    exp_none: 'Tout juste arrivé : l’expérience vient avec le temps passé à la ferme et l’affection que vous donnez.',
    trust_lv0: 'Farouche', trust_lv1: 'Sociable', trust_lv2: 'En confiance', trust_lv3: 'Inséparable',
    trust_body: 'Les câlins donnent confiance : un compte toutes les 6 heures.',
    exp_how: 'Les étoiles viennent avec le temps passé à la ferme, les câlins et les poussins élevés.', exp_top: 'Les cinq étoiles !',
    exp_eggs: 'Chaque étoile rend ses œufs {n} pièces plus chers\u00a0: {p} pièces l’œuf maintenant.', exp_chicks: 'Plus il a d’étoiles, meilleurs sont ses poussins.', exp_ducklings: 'Plus il a d’étoiles, meilleurs sont ses canetons.', exp_peachicks: 'Plus il a d’étoiles, meilleurs sont ses paonneaux.',
    trust_next: 'Encore {n} câlins avant « {level} »', trust_next1: 'Encore 1 câlin avant « {level} »', trust_greets: 'Vient saluer {farmer} à la clôture.',
    cuddle_btn: '♥ Faire un câlin', happy_left: 'Heureux après un câlin : encore {when}', cuddle_night: 'Les câlins, ce sera demain matin\u00a0: tout le monde dort ici.',
    cuddle_done: '{farmer} fait un câlin à {name} ♥ +{xp} XP', trust_up1: '{name} devient sociable avec {farmer}.',
    trust_up2: '{name} a confiance en {farmer} et vient lui dire bonjour à la clôture.', trust_up3: '{name} et {farmer} sont inséparables ! +{xp} XP',
    star_up: '★ {name} gagne une nouvelle étoile !',
    lives_in: 'Habite : {coop}', since: 'À la ferme depuis le {date}',
    coop_rustic: '{coop} (rustique)',
    level_title: 'Niveau {n}', level_xp: '{xp} sur {need} XP pour le niveau {next}', level_top: 'Niveau maximum !',
    level_how: 'Prenez soin de vos volailles pour gagner de l’XP.',
    level_up: 'Niveau {n} !', level_up_sub: 'Votre ferme s’agrandit.', road50: 'Maintenant 50 niveaux : un nouveau niveau arrive plus souvent.', level_new: 'Nouveau à ce niveau', level_gift: 'Un cadeau pour votre nouveau niveau : +{c} pièces',
    land_new: 'Un terrain est prêt à être remis en état : {c} pièces', land_show: 'Voir le terrain', level_next_land: 'Au niveau {n} : un autre terrain à remettre en état',
    land_count: 'Vos terrains : {n}', land_count1: 'Votre terrain : 1', land_all: 'Tous les terrains sont à vous !',
    land_title: 'Un terrain en friche', land_body: 'Ce terrain fait partie de votre ferme, mais il est retourné à l’état sauvage : ronces, orties et vieux bric-à-brac. Remettez-le en état et il sera prêt pour vos poulaillers, pour toujours.',
    land_buy: 'Remettre en état : {c} pièces', land_broke: 'Pas encore assez de pièces ({c})', land_bought: 'Le terrain est remis en état !', land_wild: 'Terrain en friche · à remettre en état au niveau {n}',
        sale_sign: 'À RESTAURER', bub_sale: 'À restaurer',
    coop_lives: '{names} vivent ici.', and: 'et', rustic: 'rustique',
    look_rustic: 'Rustique', look_mended: 'Rafistolé', look_snug: 'Confortable', look_cosy: 'Douillet', look_deluxe: 'De luxe',
    up_next: 'Améliorer : style {look}', up_btn: 'Améliorer · {c} pièces', up_broke: 'Pas assez de pièces ({c})', up_top: 'Le plus beau poulailler de la ferme.',
    up_rir_mended: 'Une petite cabane, à moitié peinte en rouge, dans un enclos plus grand.', up_rir_snug: 'La Grange rouge, dans un enclos plus spacieux.',
    up_rir_cosy: 'Un porche avec un banc, des lanternes, des fleurs, et un jardin plus grand avec une balançoire, un bain de sable et un chou à picorer.',
    up_rir_deluxe: 'Un étage de plus, un toit de cuivre et un lanternon, une fontaine, un xylophone, un bac à sable et le plus grand jardin, avec palissade blanche et roses.',
    up_orp_mended: 'Une petite hutte de noisetier tressé, à moitié enduite d’argile, sous un chaume neuf, dans un enclos plus grand.', up_orp_snug: 'La Chaumière, dans un enclos plus spacieux.',
    up_orp_cosy: 'Des roses trémières, des roses, un banc sous une arche fleurie, une lanterne, et un jardin plus grand avec une balançoire, une bassine de sable et un chou à picorer.',
    up_orp_deluxe: 'Une chaumière plus haute, peinte en rose pâle, avec des fenêtres dans le chaume et un faisan de paille sur le toit, une pompe et son abreuvoir, un bac à sable sous un parasol de chaume, un xylophone et le plus grand jardin, avec palissade blanche et roses.',
    up_sil_mended: 'Une petite cabane de bambou au toit de bambous fendus, à moitié peinte de sa couleur, dans un enclos plus grand.', up_sil_snug: 'Le Poulailler pagode, dans un enclos plus spacieux.',
    up_sil_cosy: 'Un cerisier en fleurs, une lanterne de pierre, des lanternes de papier, et un jardin plus grand avec une balançoire sous un petit portique rouge, une coupe de sable et un chou à picorer.',
    up_sil_deluxe: 'Trois toits avec de petites clochettes dorées, un bassin à carpes koï, un jardin zen de sable ratissé, un xylophone de bambou et le plus grand jardin, avec palissade blanche et roses.',
    up_leg_mended: 'Une petite cabane de pierre au toit à moitié couvert d’ardoises et à la porte neuve, dans un enclos plus grand.', up_leg_snug: 'La Maison de pierre, dans un enclos plus spacieux.',
    up_leg_cosy: 'Des fenêtres bleu pâle, une glycine, un pigeonnier, des hortensias bleus, et un jardin plus grand avec une balançoire sous un pommier, une brouette de sable et un chou à picorer.',
    up_leg_deluxe: 'Un étage de plus avec des lucarnes, un auvent d’ardoise et deux cheminées, une petite barque bleue pleine de sable, un récupérateur d’eau, un xylophone et le plus grand jardin, avec palissade blanche et roses.',
    up_bra_mended: 'Une petite cabane de rondins neufs sous un toit de planches brutes, dans un enclos plus grand.', up_bra_snug: 'Le Chalet en rondins, dans un enclos plus spacieux.',
    up_bra_cosy: 'Une pile de bois sous son petit toit, une couronne sur la porte, un nichoir, des champignons et des fougères, et un jardin plus grand avec une balançoire sur des rondins, un demi-tronc plein de sable et un chou à picorer.',
    up_bra_deluxe: 'Un étage de plus avec un pignon au-dessus de la porte, une cheminée de galets et un ours sculpté, un bac de rondins plein de sable, de l’eau qui coule d’une rigole en bois, un xylophone et le plus grand jardin, avec palissade blanche et roses.',
    up_pol_mended: 'Ses briques remontées, une petite tour de pin à moitié peinte et une première paire d’ailes qui tourne, dans un enclos plus grand.', up_pol_snug: 'Le Petit moulin, dans un enclos plus spacieux.',
    up_pol_cosy: 'Peint en vert hollandais sous des tuiles rouges, des ailes rayées, des tulipes, des sabots devant la porte, et un jardin plus grand avec une balançoire, un sabot géant plein de sable et un chou à picorer.',
    up_pol_deluxe: 'Un moulin plus haut, crème et bleu de Delft, au chapeau de cuivre et à la galerie, un bac à sable carrelé, un canal et son pont-levis, une mangeoire en moulin, un xylophone et le plus grand jardin, avec palissade blanche et roses.',
    up_aya_mended: 'Des murs de bambou tressé sur un socle de pierre et des tuiles neuves à moitié posées, dans un enclos plus grand.', up_aya_snug: 'La Maison javanaise, dans un enclos plus spacieux.',
    up_aya_cosy: 'Des tuiles vernissées vertes, un frangipanier en fleurs, un bananier et des orchidées, et un jardin plus grand avec une balançoire sous un petit toit de tuiles, un plateau tressé plein de sable et un chou à picorer.',
    up_aya_deluxe: 'Plus haute, noire et or, aux murs crème, aux piliers rouges et aux ombrelles d’apparat, un bac à sable en pierre de temple, une jarre à eau, un petit gamelan et le plus grand jardin, avec palissade blanche et roses.',
    up_coc_mended: 'Le treillis des murs à nu sous un toit neuf tout simple, un rouleau de feutre neuf qui attend contre le mur, dans un enclos plus grand.', up_coc_snug: 'La Yourte ronde\u00a0: du feutre blanc avec une bande bleue, une porte rouge aux losanges dorés et une couronne rouge, dans un enclos plus spacieux.', up_coc_cosy: 'Un toit bleu aux cordes dorées, un tapis devant la porte, des lanternes et une guirlande de tissus colorés, et un jardin plus grand avec une balançoire sous un petit toit bleu, une bassine de cuivre pleine de sable et un chou sur un poteau bleu.', up_coc_deluxe: 'Plus haute, avec un second petit toit rouge et une boule dorée au sommet, une fontaine en porcelaine bleu et blanc, un coffre rouge plein de sable, des tubes de cuivre à faire tinter, une mangeoire en petite yourte et le plus grand jardin, avec des piquets blancs et des roses.',
    up_ara_mended: 'Des bardeaux de bois neufs qu’on pose et un chevalet contre le mur, dans un enclos plus grand.', up_ara_snug: 'La Cabane des Andes\u00a0: des murs de bardeaux du bleu-vert de ses œufs, une porte rouge et une bande tissée sous l’avant-toit, dans un enclos plus spacieux.', up_ara_cosy: 'Une véranda sur poteaux rouges où sèchent des piments, une couverture et des pots en terre, un désespoir des singes, et un jardin plus grand avec une balançoire sous un petit toit de bardeaux, une auge en rondin pleine de sable et un chou sur un poteau rouge.', up_ara_deluxe: 'Un étage de plus avec un balcon et des losanges blancs dans les bardeaux, une source de montagne, du sable cerclé de pierres, une flûte de Pan en roseaux, une mangeoire en petite cabane et le plus grand jardin, avec des piquets blancs et des roses.',
    up_mar_mended: 'Les murs enduits de crème depuis le haut et un toit neuf de tuiles rondes bien vives, un tréteau de maçon et un seau de chaux, dans un enclos plus grand.', up_mar_snug: 'La Ferme charentaise\u00a0: murs crème, volets bleu pâle et toit de tuiles rondes, dans un enclos plus spacieux.', up_mar_cosy: 'Une pergola de glycine sur la façade, un four à pain, des géraniums et de la lavande, et un jardin plus grand avec une balançoire sous une tonnelle bleue, une caisse à vin pleine de sable et un chou accroché à un réverbère.', up_mar_deluxe: 'Un étage de plus avec un pigeonnier et deux colombes blanches, une fontaine de pierre, une partie de boules dans le sable, des bouteilles vertes à faire tinter, une mangeoire pigeonnier et le plus grand jardin, avec des piquets blancs et des roses.',
    up_sus_mended: 'Des planches neuves à moitié peintes et un toit neuf en lauzes, l’échelle encore posée, dans un enclos plus grand.', up_sus_snug: 'Le Cottage du village en pierre couleur miel, dans un enclos plus spacieux.', up_sus_cosy: 'Un porche de pierre aux roses grimpantes, des jardinières et une lanterne, et un jardin plus grand avec une balançoire sous un petit portail couvert, un panier plein de sable et un chou accroché à un poteau indicateur.', up_sus_deluxe: 'Un étage de plus avec une lucarne et deux cheminées, un puits de village, une charrette bleue pleine de sable, des bouteilles de lait à faire tinter, une mangeoire en boîte aux lettres et le plus grand jardin, avec des piquets blancs et des roses.',
    up_call_mended: 'Des planches de pin neuves à moitié peintes en bleu œuf de cane, la moitié du toit en bardeaux neufs, la mare nettoyée et des pierres qu’on pose, dans un enclos plus grand.', up_call_snug: 'La Maison flottante sur son radeau, dans un enclos plus spacieux.',
    up_call_cosy: 'Une petite péniche jaune au toit arrondi bleu canard, des fanions, des jardinières, une barque, une mare plus large et un ballon de plage pour jouer.',
    up_call_deluxe: 'Blanche et bleu marine sous un toit rouge, un petit phare, le pont vert de Monet jusqu’à la porte, une fontaine, des nénuphars partout, un ballon de plage et le plus grand jardin, avec palissade blanche et roses.',
    up_pea_mended: 'Des briques neuves à moitié enduites, les arcs de marbre posés et le dôme, une armature de bambou sous une bâche bleue, dans un enclos plus grand.', up_pea_snug: 'Le Pavillon de jardin sous son dôme turquoise, dans un enclos plus spacieux.',
    up_pea_cosy: 'Rose comme Jaipur sous un dôme rose, des guirlandes de soucis, du jasmin en pots de laiton, et un jardin plus grand avec une balançoire sous un petit dôme, un bassin de grès plein de sable et un chou à un réverbère de laiton.',
    up_pea_deluxe: 'En marbre blanc incrusté de fleurs, un dôme blanc et or, quatre minarets élancés, un bassin de marbre et sa fontaine, une vasque de marbre pleine de sable, des tasses de porcelaine à faire chanter et le plus grand jardin, avec palissade blanche et roses.',
    up_next_l: 'Prochain style', upic_mended: '🥚 Plus d’œufs', upic_snug: '🥚 Des œufs chaque jour', upic_cosy: '🥚 Œufs du soir · 🐣 meilleurs poussins', upic_deluxe: '🥚 Plus d’œufs du soir · 🐣 meilleurs poussins', cuddle_short: '♥ Câliner tous', cuddle_in: '♥ dans {when}', cuddle_sleep: '♥ Demain matin', inside_short: 'À l’intérieur', theme_winter_l: '❄️ Hiver', theme_in: 'Emménager', theme_out: 'Repartir',
    fish_full: 'Sac plein', tin_tomorrow: 'Demain',
    groom_title: 'On prépare {name}', groom_wash: 'Laver', groom_brush: 'Brosser', groom_shine: 'Faire briller', groom_tip_wash: 'Frottez les taches de boue avec l’éponge', groom_tip_brush: 'Brossez les plumes ébouriffées, de la tête à la queue', groom_tip_shine: 'Faites briller les zones ternes avec le chiffon', groom_ready: 'Prête pour le concours', groom_chance: 'Chances de cocarde', groom_go: 'En route pour le concours · {fee}', groom_skip: 'Inscrire sans toilette', groom_done: 'Fin prête !',
    shop_noapple: 'La boutique n’arrive pas à joindre Apple pour l’instant.', shop_again: 'Réessayer',
    upfx_mended: 'Moins de jours sans l’œuf de l’après-midi.', upfx_snug: 'Deux œufs par jour, tous les jours.',
    upfx_cosy: 'De temps en temps, un œuf le soir aussi. Des poussins un peu meilleurs. Un câlin compte de nouveau au bout de 5 heures.',
    upfx_deluxe: 'Un œuf le soir un jour sur deux. De meilleurs poussins. Un câlin compte de nouveau au bout de 4 heures.',
    up_room: 'Son enclos plus grand a besoin de plus de place ici : déplacez d’abord le poulailler.', up_done: '{coop} passe au style {look} ! +{xp} XP', up_busy: '{farmer} est dans l’enclos : réessayez dans un instant.',
    toy_ice: 'Plaque de glace', toy_igloo: 'Igloo', toy_den: 'Bûche-cabane', toy_spin: 'Tourniquet', toy_bounce: 'Trampoline', toy_chute: 'Toboggan', toy_train: 'Petit train', toy_roll: 'Boule de neige', toy_soak: 'Bain chaud', toy_lift: 'Télésiège', toy_striker: 'Jeu de force', toy_mirror: 'Miroir de glace', toyl_ice: 'Elles glissent dessus sur leurs pattes.', toyl_igloo: 'Une poule s’y glisse et regarde par la porte.', toyl_den: 'Une poule s’y glisse et regarde par la porte.', toyl_spin: 'Une poule monte dessus et tourne, tourne.', toyl_bounce: 'Une poule saute dessus et rebondit.', toyl_chute: 'Elle monte les marches et glisse en bas.', toyl_train: 'Une poule fait le tour du circuit dessus.', toyl_roll: 'Une poule la pousse et elle grossit.', toyl_soak: 'Une poule s’y installe pour un bain chaud.', toyl_lift: 'Une poule monte sur le siège, aller et retour.', toyl_striker: 'Un coup de bec sur le plot, et le palet monte jusqu’à la cloche.', toyl_mirror: 'Le paon y fait la roue.', toy_who: 'Qui veut essayer ?', toy_need: '{lv} ♥♥ ou plus : ils essaient.', toy_night: '💤 Ils dorment : demain matin.', toy_none: 'Personne pour l’instant.', toy_go_ok: '{name} essaie : {toy} !', toy_go_no: '{name} hésite encore : il faut plus de confiance (♥♥).', toy_busy: '{name} a autre chose à faire.', next_toy: 'encourager {name}',
    up_toys: 'Nouveau dans le jardin', set_sec_game: 'Jeu', set_sec_farm: 'Ma ferme', set_sec_about: 'À propos', up_watch: '▶ Les regarder jouer', up_watch_later: 'Elles sont occupées pour l’instant\u00a0: elles y joueront dans un petit moment.', toy_swing: 'Balançoire', toyl_swing: 'Une poule saute dessus et se balance.', toy_dust: 'Bain de poussière', toyl_dust: 'Elles s’y roulent pour nettoyer leurs plumes.', toy_cabbage: 'Friandise suspendue', toyl_cabbage: 'Elles la picorent et la font tourner.', toy_ladder: 'Échelle à perchoirs', toyl_ladder: 'Elles grimpent pour regarder autour.', toy_xylo: 'Xylophone', toyl_xylo: 'Chaque coup de bec joue une note.', toy_ball: 'Ballon de plage', toyl_ball: 'Les canards le poussent sur la mare.',
    move_body: 'Installez-le où vous voulez sur votre terrain. Les arbres, buissons et rochers qui gênent sont dégagés.', move_btn: 'Déplacer ce poulailler',
    move_hint: 'Faites glisser le poulailler, ou touchez l’endroit voulu.', move_ok: 'Bel emplacement !', move_clear: 'Bel emplacement ! Ce qui gêne sera dégagé.',
    move_land: 'Seulement sur votre terrain.', move_lane: 'Pas sur un chemin ni dans l’eau.', move_room: 'Pas assez de place ici.', move_grow: 'Pas assez de place ici pour son futur enclos plus grand : les pointillés montrent jusqu’où il ira.', move_small: 'Il tient pour l’instant, mais son futur enclos plus grand ne tiendra pas ici (les pointillés).', move_coop: 'Trop près d’un autre poulailler.',
    move_gate: 'Sa porte serait bloquée ici.', move_turn: 'Tourner', move_cancel: 'Annuler', move_place: 'Le mettre ici', moved: 'Le poulailler est à sa nouvelle place !',
    move_busy: 'Un instant\u00a0: il y a du monde à ce poulailler. Le déplacement commencera tout seul dès qu’il sera libre.',
    coops_title: 'Vos poulaillers', coops_aria: 'Vos poulaillers', coops_waiting: 'Un nouveau poulailler vous attend', coops_new: 'Nouveau !', trio_new: 'Nouvelle race : {breed} !', trio_new_col: 'Nouvelle couleur de poule soie : {col} !',
    trio_body: 'Un coq et deux poules qui rejoignent votre ferme, avec leur poulailler. Installez-le où vous voulez sur votre terrain.', trio_body_duck: 'Un canard et deux canes qui rejoignent votre ferme, avec leur maison sur une mare. Installez-la où vous voulez sur votre terrain.', trio_body_pea: 'Un paon et deux paonnes qui rejoignent votre ferme, avec leur pavillon de jardin. Installez-le où vous voulez sur votre terrain.',
    place_now: 'Installer leur poulailler', later: 'Plus tard', later_note: 'Il vous attend dans votre Livre, pour quand vous voudrez.', place_btn: 'L’installer',
    move_short: 'Déplacer', coops_next: 'Au niveau {n} : {breed}', coops_all: 'Toutes les races sont dans votre ferme !',
    no_room: 'Pas encore de place sur votre terrain pour un autre poulailler : remettez en état le prochain terrain.', welcome_trio: 'Bienvenue, {names} !',
    book_title: 'Livre des races', book_btn: '📖 Livre des races', book_found: '{n} races trouvées sur {all}', book_found1: '1 race trouvée sur {all}',
    book_on_farm: 'Dans votre ferme : {names}', book_at_level: 'Arrive au niveau {n}', book_waiting: 'Leur poulailler est prêt\u00a0: installez-le quand vous voulez',
    book_price: '{p} pièces l’œuf, plus une pièce par étoile de la poule', book_price_duck: '{p} pièces l’œuf, plus une pièce par étoile de la cane', book_price_pea: '{p} pièces l’œuf, plus une pièce par étoile de la paonne', book_coop: '{coop}, rustique pour commencer', book_more: 'D’autres pages à venir.',
    shows_title: 'Concours', shows_aria: 'Concours', shows_new: 'un nouveau concours est ouvert',
    shows_how1: 'Inscrivez une volaille par concours. Le juge regarde ses étoiles, et son calme quand il la prend en main (la confiance). Une diva brille un peu plus.',
    shows_how2: 'Résultats le lendemain à 7 h. Les 1er, 2e et 3e gagnent une cocarde, des pièces et de l’XP, et la cocarde reste pour toujours sur sa fiche.',
    shows_how3: 'Gagner le concours régional ou le championnat national fait de votre volaille un champion.',
    shh_judge: 'Étoiles, confiance, toilettage', shh_judge_l: 'Ce que regarde le juge. 👑 Une diva brille plus.', shh_when: 'Jugé le lendemain matin', shh_when_l: 'Une volaille par concours', shh_seven: '7 h', shh_prize: 'Top 3 : cocarde, pièces, XP', shh_prize_l: 'La cocarde reste sur sa fiche', shh_champ: 'Gagnez au régional ou au national', shh_champ_l: 'Votre volaille devient championne',
    show_v: 'Concours de {town}', show_v2: 'Concours d’{town}', show_c: 'Concours régional du {county}', show_n: 'Championnat national avicole',
    show_any: 'Toutes les races', show_only: 'Race : {breed} uniquement', show_locked: 'À partir du niveau {n}',
    show_when: 'Résultats à 7 h, dans {when}', show_prizes: 'Prix : 1er {a} · 2e {b} · 3e {c} pièces',
    show_chance: '{name} · chances de cocarde : {word} ({p}\u202f%)', chance0: 'faibles', chance1: 'moyennes', chance2: 'bonnes', chance3: 'excellentes',
    show_enter: 'Inscrire {name} · {fee}', show_other: 'Choisir une autre volaille', show_pick: 'Inscrire',
    show_in: '{name} est inscrit : résultats à 7 h, dans {when}', show_none_breed: 'Aucune de vos volailles n’est de la race {breed}.',
    show_none_busy: 'Toutes vos volailles sont déjà inscrites à d’autres concours.', show_broke: 'Pas assez de pièces : l’inscription coûte {fee}',
    show_entered: '{name} est inscrit au {show} !', show_card_in: 'Au {show} : résultats à 7 h, dans {when}',
    results_title: 'Résultats des concours', res_place: '{name} prend la {place} place au {show} !', res_none: '{name} n’est pas classé au {show} cette fois ({place} sur {of}). Le temps à la ferme et les câlins l’aideront.',
    res_champ: '{name} est champion maintenant !', res_in: 'Les résultats des concours sont arrivés !',
    rosettes: 'Cocardes', ros_none: 'Pas encore de cocarde : touchez Concours pour l’inscrire.', tier_v: 'Village', tier_c: 'Régional', tier_n: 'National',
    shop_title: 'La boutique de la ferme', shop_coins: 'Les pièces viennent de vos œufs, de vos poussins devenus grands, des concours et des tâches. Dépensez-les pour votre ferme :',
    dec_flowers: 'Massif de fleurs', dec_birdbath: 'Bain d’oiseaux', dec_beehives: 'Ruches', dec_duckhouse: 'Maison des canards', dec_greenhouse: 'Serre', dec_windmill: 'Moulin à vent', dec_bandstand: 'Kiosque à musique', dec_statue: 'Coq d’or', dec_fountain: 'Fontaine à l’œuf d’or', dec_rose_arbour: 'Tonnelle de roses', dec_dovecote: 'Pigeonnier', dec_tractor: 'Tracteur rouge', dec_orchard: 'Petit verger', dec_tree_house: 'Cabane dans l’arbre', dec_hot_air_balloon: 'Montgolfière', dec_clock_tower: 'Tour de l’horloge', dec_topiary_garden: 'Jardin de topiaires',
    decl_flowers: 'Les papillons y viennent.', decl_birdbath: 'Les petits oiseaux viennent s’y baigner.', decl_beehives: 'Des abeilles affairées sur la lavande, et du miel à vendre : un pot toutes les 8 heures.', decl_duckhouse: 'Les canards y dorment, sur l’étang.', decl_greenhouse: 'Des tomates sous verre\u00a0: une mûrit toutes les 90 minutes, pour votre garde-manger.', decl_windmill: 'Ses ailes tournent au vent.', decl_bandstand: '{farmer} vient y jouer du violon le soir, et la fanfare du village le dimanche après-midi.', band_play: '🎻 Un air, s’il vous plaît', band_late: 'C’est la nuit : demandez un air à {farmer} demain matin.', band_here: '🎺 La fanfare du village est venue jouer au kiosque !', band_hi: 'Bonjour, {farmer} !', band_bye: 'À dimanche prochain !', decl_statue: 'Il attrape le soleil.', decl_fountain: 'L’eau coule et scintille, et les petits oiseaux viennent y boire.', decl_rose_arbour: 'Des pétales tombent doucement, les papillons viennent, et sa lanterne brille la nuit.', decl_dovecote: 'De temps en temps, des colombes blanches volent autour et se posent sur ses rebords.', decl_tractor: 'De temps en temps son moteur pétarade : il tremble un peu et crache des petits nuages de fumée.', decl_orchard: 'Des pommes tombent dans l’herbe et un merle vient les picorer. Gare à vos poules gourmandes !', decl_tree_house: 'Une balançoire qui se balance au vent, un écureuil roux qui monte et descend, et sa fenêtre s’allume la nuit.', decl_hot_air_balloon: 'Elle se balance doucement au bout de ses cordes, son fanion flotte, et de temps en temps son brûleur lance une flamme qui brille la nuit.', decl_clock_tower: 'Ses quatre horloges donnent l’heure de votre ferme, sa cloche se balance à chaque heure et sa lanterne brille la nuit.', decl_topiary_garden: 'Une grande poule verte taillée dans le buis, sa crête en roses rouges, avec des papillons et des petits oiseaux sur la haie.',
    dec_buy: 'Acheter et placer · {c}', dec_buy_pond: 'Acheter · {c}', dec_level: 'Arrive au niveau {n}', dec_broke: 'Pas encore assez de pièces', dec_owned: 'Dans votre ferme', dec_move: 'Déplacer', dec_xp: '+{xp} XP',
    dec_place_hint: 'Faites-le glisser, ou touchez l’endroit voulu.', dec_ok: 'Bel emplacement !', dec_ok_clear: 'Bel emplacement ! Ce qui gêne sera dégagé.', dec_bad_land: 'Seulement sur votre terrain.', dec_bad_lane: 'Pas sur un chemin ni dans l’eau.', dec_bad_steps: 'Il faut un terrain dégagé devant ses marches, loin de l’eau.', dec_bad_room: 'Pas assez de place ici.', dec_bad_grow: 'Cet endroit est gardé pour qu’un poulailler puisse s’agrandir.', dec_bad_way: 'Cela bloquerait le chemin d’un poulailler.',
    dec_placed: 'Nouveau dans la ferme : {name} ! +{xp} XP', dec_moved: '{name} : c’est déplacé !', dec_hop: '{name} : un peu plus loin, pour faire de la place', dec_new: 'Nouveau à acheter : {names}', dec_card_body: 'Déplacez-le où vous voulez sur votre terrain.', dec_new_where: 'À retrouver dans la Boutique.', dec_no_room: 'Pas de place sur votre terrain pour l’instant : remettez en état le prochain terrain, ou déplacez des choses.', dec_pond_hint: 'Votre maison des canards est sur l’étang ! Les canards y dormiront ce soir.',
    shop_decor: 'Décorations', shop_outfits: 'Tenues', outfits_note: 'De nouveaux habits pour {farmer}. Chacun rapporte de l’XP à l’achat.',
    shop_seasons: 'Saisons', seasons_note: 'Des parures pour vos poulaillers : chacune en vente pendant sa saison, puis à vous en toute saison.',
    dress_xmas: 'parure de Noël', dressl_xmas: 'Une guirlande de lumières de couleur le long de la clôture, des couronnes au portail, des guirlandes lumineuses sur le toit, une étoile dorée et un petit sapin avec des cadeaux.',
    dress_when_xmas: 'En vente du 1er décembre au 6 janvier.', dress_owned: 'C’est à vous : parez un poulailler depuis sa fiche.', dress_buy: 'Acheter · {c}',
    dress_bought: 'La {name} est à vous (+{xp} XP) ! Touchez un poulailler pour la lui mettre.', dress_on: '🎄 Mettre la {name}', dress_off: 'Retirer la {name}',
    dress_done: 'Joyeux Noël ! {coop} porte sa {name}.', dress_gone: '{coop} retrouve son allure de tous les jours.', dress_card: 'Il porte la {name}.',
    res_dress: 'Et en prime : la {name} !',
    shop_hens: 'Poules', shop_coops: 'Poulaillers de saison', coops_coll_winter: '❄️ La collection d’hiver', coops_sub: 'Poulaillers de saison\u00a0: un tout nouveau bâtiment pour l’une de vos races, avec son jardin De luxe et ses propres jeux.', shop_yours: 'À vous', coops_until: 'En vente jusqu’au {d}', coops_back: 'De retour le {d}', coops_place: 'Placez d’abord son poulailler', coops_shelf: 'La race vient de la vitrine du collectionneur', prev_turn: 'Glissez pour tourner', prev_360: 'Vue 360°', prev_trio: '🐔 Un coq et deux poules, avec leur poulailler', prev_garden: '🏡 Avec son jardin De luxe et ses propres jeux', prev_keep: '✓ À vous\u00a0: emménagez ou repartez quand vous voulez', shop_animals: 'Animaux', ani_geese: 'Gertrude et Hector, les oies', anil_geese: 'Un couple d’oies pour l’étang : elles broutent, nagent, cacardent après tout le monde et se chamaillent de temps en temps.',
    ani_dog: '{name}, le chien de la ferme', anil_dog: 'Un border collie avec sa niche et sa balle : il fait le tour des poulaillers, joue, taquine les oies, et c’est vous qui choisissez son nom.',
    ani_dog_owned: 'Dans votre ferme', ani_see_dog: 'Le voir', ani_move_kennel: 'Déplacer sa niche', ani_rename: 'Renommer', kennel_name: 'Niche',
    dog_came: '{name} vient vivre dans votre ferme ! +{xp} XP', kennel_moved: 'La niche de {name} : c’est déplacé !',
    ani_buy: 'Acheter · {c}', ani_owned: 'À l’étang', ani_see: 'Les voir',
    geese_sub: 'Oie d’Embden et jars de Toulouse · au bord de l’étang', geese_visit: 'Leur rendre visite',
    geese_lv0: 'Fâchés', geese_lv1: 'Méfiants', geese_lv2: 'Curieux', geese_lv3: 'Amis',
    geese_b0: 'Ils n’aiment pas encore {farmer} : ils sifflent et le chassent de leur pré.', geese_b1: 'Ils tolèrent {farmer} maintenant, de loin, et mangent le grain quand il s’éloigne.',
    geese_b2: 'Ils mangent dans sa main\u00a0!', geese_b3: 'Ils se laissent câliner par {farmer}, viennent dire bonjour à la clôture et chassent Rusty plus vite.',
    geese_next: 'Encore {n} jours de visites avant « {level} »', geese_next1: 'Encore 1 jour de visites avant « {level} »', geese_how: 'Une visite compte une fois par jour.',
    geese_today: 'La visite d’aujourd’hui a compté : revenez demain.', geese_lost1: '💔 {farmer} leur a manqué : un cœur en moins.', geese_lost: '💔 {farmer} leur a manqué : {n} cœurs en moins.', geese_fade_today: '💔 Venez aujourd’hui, sinon un cœur s’en va demain.', geese_fade_rule: '💔 3 jours sans visite : −1 ♥', geese_fade_s: 'À voir aujourd’hui', geese_night: 'Les visites, ce sera demain matin : {farmer} dort.',
    geese_visited: '{farmer} va voir Gertrude et Hector. +{xp} XP', geese_again: '{farmer} retourne voir Gertrude et Hector (la visite d’aujourd’hui a déjà compté).',
    geese_up1: 'Gertrude et Hector s’habituent à {farmer}. +{xp} XP', geese_up2: 'Gertrude et Hector s’intéressent à {farmer} maintenant. +{xp} XP', geese_up3: 'Gertrude et Hector ont confiance en {farmer} ! +{xp} XP',
    geese_cuddled: '{farmer} fait un câlin à Gertrude et Hector ♥ +{xp} XP', geese_happy: 'Heureux après un câlin : encore {when}', geese_gate: 'Le portail des oies',
    fox_title: 'La nuit dernière à la ferme', fox_watch: '🎞 Le voir', fox_ok: 'OK',
    fox_eggs: 'Rusty le renard a trouvé ouverte la porte du poulailler {dehen} et a pris {n} œufs dans le nid. Les poules vont bien, juste un peu ébouriffées.',
    fox_eggs1: 'Rusty le renard a trouvé ouverte la porte du poulailler {dehen} et a pris un œuf dans le nid. Les poules vont bien, juste un peu ébouriffées.',
    fox_empty: 'Rusty le renard a trouvé ouverte la porte du poulailler {dehen}, mais le nid était vide : {hen} lui a pincé le nez et il est rentré chez lui.',
    fox_shut: 'Rusty le renard est venu pour les œufs, mais les portes étaient fermées. Il est rentré bredouille.',
    fox_stuck: 'Une porte automatique est restée coincée ouverte cette nuit.',
    fox_geese: 'Rusty le renard est venu pour les œufs du poulailler {dehen}, mais les oies l’ont entendu et l’ont chassé jusque chez lui !',
    fox_dog: 'Rusty le renard est venu pour les œufs du poulailler {dehen}, mais {dog} l’a entendu et l’a chassé jusque chez lui !',
    fox_team: 'Rusty le renard est venu pour les œufs du poulailler {dehen}, mais les oies et {dog} l’ont entendu et l’ont chassé jusque chez lui !',
    fox_farmer: 'Rusty le renard est venu pour les œufs du poulailler {dehen}, mais {farmer} est sorti avec sa lampe et l’a renvoyé chez lui !',
    fox_tip: 'Pour protéger les œufs, fermez les portes des poulaillers la nuit (touchez la lune au-dessus de chaque porte), ou prenez les oies (la boutique, Animaux).',
    fox_new: 'Désormais, Rusty le renard peut venir la nuit chercher les œufs : fermez les portes des poulaillers, ou prenez les oies.', geese_came: 'Gertrude et Hector viennent vivre au bord de l’étang ! +{xp} XP', geese_hello: 'Touchez une oie pour lui dire bonjour.',
    of_classic: 'Classique', of_market: 'Jour de marché', of_garden: 'Garden-party', of_winter: 'Lainages d’hiver', of_rodeo: 'Rodéo', of_show: 'Jour de concours',
    ofd_classic: 'Chapeau de paille et chemise à carreaux.', ofd_market: 'Casquette en tweed et chemise à carreaux bleus.', ofd_garden: 'Chapeau fleuri et chemise vichy jaune.', ofd_winter: 'Bonnet à pompon et pull vert.', ofd_rodeo: 'Chapeau de cow-boy, chemise en chambray et foulard.', ofd_show: 'Haut-de-forme, chemise blanche et cocarde de champion.',
    out_buy: 'Acheter et porter · {c}', out_wear: 'Porter', out_wearing: 'Portée', out_bought: '{farmer} enfile la tenue {name} ! +{xp} XP', out_worn: '{farmer} porte la tenue {name}.', out_new: 'Nouvelle tenue pour {farmer} : {names}',
    away_title: 'Pendant votre absence', away_for: 'Vous étiez loin de la ferme pendant {t}.', away_paused: 'Plus de 2 jours loin de la ferme : vos poules ont pondu pour les deux derniers.',
    away_eggs: '{n} œufs vous attendent', away_eggs1: 'Un œuf vous attend dans un pondoir', away_full: '{n} pondoirs sont pleins', away_full1: 'Un pondoir est plein',
    away_hatched: '{name} a fait éclore {n} poussins', away_grown: 'Les poussins de {name} ont grandi', away_honey: '{n} pots de miel dans les ruches', away_honey1: 'Un pot de miel dans les ruches', away_feathers: '{n} plumes de paon à ramasser', away_feathers1: 'Une plume de paon à ramasser', away_apple_egg: '{n} œufs du pommier sous les arbres', away_apple_egg1: 'Un œuf du pommier sous l’arbre',
    away_wheat: 'Votre blé est mûr', away_wheat_grow: 'Votre blé pousse : mûr dans {t}', away_feed: '{coop} : la mangeoire est vide', away_feed_low: '{coop} : la mangeoire est presque vide',
    away_show: 'Les résultats des concours sont là', away_jobs: 'De nouvelles tâches aujourd’hui', away_jobs_ready: '{n} récompenses de tâches à récupérer', away_jobs_ready1: 'Une récompense de tâche à récupérer',
    away_collect: 'Ramasser les œufs ({n})', away_ok: 'À la ferme', away_sold: '{n} œufs vendus · +{c} pièces',
    intro_1: 'Votre basse-cour pour toujours', intro_1b: 'Vos trois Rhode Island Red sont à vous pour toujours, et chacune a sa personnalité : une Diva, une Rebelle, une Gourmande… Faites-leur des câlins : elles vous font davantage confiance, gagnent des étoiles et pondent de meilleurs œufs.',
    intro_2: 'Œufs et poussins', intro_2b: 'Chaque poule pond environ deux œufs par jour : ramassez-les pour les vendre. De temps en temps, une poule élève des poussins ; une fois grands, ils partent pour une nouvelle ferme et vous gagnez des pièces.',
    intro_3: 'Terres et nouvelles races', intro_3b: 'À chaque niveau, un autre terrain de la ferme peut être remis en état, et de nouvelles races arrivent par trio avec leur poulailler. Placez tout où vous voulez.',
    intro_4: 'Concours, miel et plus encore', intro_4b: 'Gagnez des cocardes aux concours, pêchez dans l’étang et la rivière, cultivez du blé pour les mangeoires, décorez votre ferme et vendez du miel. À votre rythme : un peu chaque jour.',
    intro_5: 'Rusty le renard', intro_5b: 'Dès le niveau 5, Rusty peut venir la nuit chercher les œufs ; il ne fait jamais de mal aux volailles. Fermez les portes des poulaillers à la tombée du jour, ou laissez une poule Courageuse, les oies ou votre chien le chasser.',
    intro_next: 'Suivant', intro_go: 'C’est parti !', intro_skip: 'Passer',
    story_1: 'Mamie vous a laissé sa ferme, avec une lettre : « Prends soin de mes poules. Le reste viendra, pas à pas. »',
    story_2: 'Feather & Field est à vous maintenant. Ses trois Rhode Island Red vous attendent au portail.',
    story_3: 'Chaque terrain est à vous, mais les mauvaises herbes l’ont repris. Chacun demande du travail, et des pièces, pour revivre.',
    story_4: 'Ramassez les œufs, prenez soin de vos poules et redonnez vie à la ferme, terrain après terrain.',
    settings_story: '📜 L’histoire de la ferme',
    guide_n: 'Premier jour · {n} sur {of}', guide_feed: 'Vos poules ont faim : touchez 🌾 au-dessus de leur mangeoire.', guide_feed_card: 'Mamie vous a laissé un sac de grain : touchez « {b} ». Une poule bien nourrie pond !', guide_next: '🎁 Au niveau {n}, une nouvelle race vous rejoint gratuitement : {breed}', wl_sow: 'Semez', wl_wait: '4 heures', wl_cut: 'Récoltez', wl_feed: 'Nourrit vos poules', come_t: 'Bientôt dans votre ferme', come_l: '🎁 Gratuit : trois nouvelles volailles et leur poulailler, chacune à son niveau.', come_lv: '🎁 Niveau {n}', 
    learn_n: 'Nouveau · {what}', ln_harvest: 'La récolte', ln_order: 'Les commandes', ln_fish: 'La pêche',
    ln_run: 'Les courses', ln_show: 'Les concours', ln_door: 'Au lit !', ln_sell: 'Le garde-manger', ln_garden: 'Votre potager', ln_pick: 'Les légumes mûrs', ln_treat: 'Les friandises', ln_mile: 'Les étapes', ln_fete: 'La fête du dimanche', le_night: 'Rusty le renard peut venir la nuit : touchez Bonne nuit et tous les poulaillers sont fermés.', le_sell: 'Vos œufs sont au garde-manger : touchez-le pour les vendre.', le_sell2: 'Touchez Vendre : les œufs deviennent des pièces !', le_garden: 'Faites pousser des friandises pour vos poules : touchez votre potager.', le_garden2: 'Les carottes sont les plus rapides : touchez-les pour semer.', le_pick: 'Vos légumes sont mûrs : touchez-les pour les cueillir.', le_pick2: 'Touchez Cueillir : ils vont dans votre panier.', le_treat: 'Vous avez une friandise à offrir : touchez une poule.', le_treat2: 'Touchez Friandise : c’est pour tout son poulailler.', le_treat3: 'Touchez L’offrir : des œufs en plus bientôt !', le_mile: 'Vous avez franchi une étape : touchez votre Livre.', le_mile2: 'Touchez {b}.', le_mile3: 'Touchez Récupérer : des pièces pour vous !', le_fete: 'C’est la fête ! Touchez ici pour jouer.', le_fete2: 'Commencez par la course de poules : inscrivez une poule.', le_fete3: 'La course du village est gratuite : c’est parti !', fd_s: 'Inscrivez une poule|Jouez sa course|Gagnez pièces et médailles', tg_new_t: 'Nouveau : le terrain d’entraînement', tg_new_b: 'Gratuit ! Installez-le depuis la Boutique, dans Décorations.', le_harvest: 'Votre blé est doré : touchez-le pour le récolter !',
    le_order: 'Le panier d’un villageois est prêt : touchez Commandes.', le_order2: 'Tout y est : touchez « {b} ».', le_fish: 'Envie de pêcher ? Touchez le ponton en bois de l’étang.', le_fish2: 'Touchez « {b} », puis touchez l’eau pour lancer.',
    le_run: 'Vos poules adorent courir : touchez le terrain d’entraînement.', le_run2: 'Choisissez la poule qui va courir.', le_run3: 'Choisissez une course : vous toucherez au bon moment pour l’aider.', le_show: 'Il y a un concours aujourd’hui : touchez Concours.',
    le_show2: 'Inscrivez votre poule : les résultats arrivent demain matin.', le_door: 'La nuit tombe : touchez la petite porte du poulailler pour la fermer.', how_t: 'Comment jouer', how_hint: '❓ « Comment jouer » est toujours dans les Réglages ⚙️',
    hw_feed: 'Nourrir', hw_wheat: 'Le blé', hw_eggs: 'Œufs et pièces', hw_love: 'Les câlins',
    hw_chicks: 'Les poussins', hw_new: 'Nouvelles races', hw_fox: 'Rusty le renard', hw_more: 'Et aussi', hw_run: 'Les courses', hn_run: 'Pour courir, une poule doit être Sociable\u00a0: 3 câlins, à quelques heures d’écart.', hs_run: 'Touchez le terrain d’entraînement|Choisissez une poule et une course|Touchez au bon moment|Elle va plus vite pour la course du dimanche', go_run: 'Voici le terrain d’entraînement : touchez-le.', tg_s: 'Choisissez une poule|Choisissez une course|Touchez au bon moment|Elle va plus vite pour la course du dimanche', tg_love: 'Plus une poule vous aime, plus elle progresse vite.', tg_how: 'Comment ça marche', tg_shy: 'D’abord 3 câlins, à quelques heures d’écart, pour qu’une poule devienne Sociable. Ensuite, elle peut courir !', tg_s0: '3 câlins, à quelques heures d’écart|Choisissez une course|Touchez au bon moment|Elle va plus vite pour la course du dimanche',
    hs_feed: 'Touchez la mangeoire|Remplissez-la|Trois jours de repas|Elles pondent', hs_wheat: 'Touchez le champ pour semer|Attendez 4 heures|Récoltez|Du grain gratuit pour vos poules', hs_eggs: 'Touchez l’œuf au-dessus du nid|Il va au garde-manger|Vendez-le ou servez une commande|Des pièces !', hs_love: 'Touchez une poule|Touchez ♥ Faire un câlin|Elle vous fait confiance|Elle gagne des étoiles',
    hs_chicks: 'Une poule couve ses œufs|Occupez-vous d’elle|Des poussins le lendemain|Une fois grands\u00a0: des pièces', hs_new: 'Tout rapporte des XP|Vous montez de niveau|Un champ à restaurer|Une nouvelle race, gratuite !', hs_fox: 'Dès le niveau 5, la nuit|Fermez les poulaillers|Rusty rentre bredouille', hs_more: 'La pêche|Les commandes du village|Les concours|La fête du dimanche',
    hn_feed: 'Une poule qui a faim ne pond plus, mais il ne lui arrive jamais rien.', hn_wheat: 'Votre grain sert en premier ; sans grain, remplir coûte des pièces.', hn_eggs: 'Les commandes du village s’ouvrent au niveau 3 et rapportent plus.', hn_love: 'Un câlin par poule, chaque jour.',
    hn_chicks: 'Guettez 🪺 sur un poulailler\u00a0: occupez-vous d’elle et ses poussins naîtront plus beaux.', hn_new: 'Pour voir les prochaines : Boutique, puis Poules.', hn_fox: 'Il ne veut que les œufs. Il ne fait jamais de mal aux poules.', hn_more: 'Tout s’ouvre petit à petit avec vos niveaux, et on vous montre comment faire.',
    go_feed: 'Voici la mangeoire : touchez-la.', go_wheat: 'Voici votre champ de blé : touchez-le.', go_eggs: 'Les œufs apparaissent ici, au-dessus du nid : touchez-les.', go_love: 'Touchez une poule.',
    guide_skip: 'Passer', guide_show: 'Montrer',
    guide_eggs: 'Ramassez votre premier œuf : touchez l’œuf au-dessus de la Grange rouge.', guide_eggs_wait: 'Votre premier œuf arrive : une poule va aller pondre dans un instant.',
    guide_cuddle: 'Faites un câlin à une poule : touchez une poule, puis ♥ Faire un câlin.', guide_cuddle_card: 'Touchez maintenant ♥ Faire un câlin.',
    guide_sow: 'Le grain de vos poules pousse dans votre champ de blé : touchez son panneau.', guide_sow_card: 'Touchez Semer : votre blé devient du grain pour les mangeoires.',
    guide_jobs: 'Les tâches du jour : touchez le presse-papiers à droite.', guide_shop: 'Touchez Boutique : voyez vos prochaines poules.',
    guide_did: 'Bravo ! +{c} pièces, +{x} XP', guide_done: 'Votre premier jour est terminé ! +{c} pièces, +{x} XP',
    jobs_title: 'Les tâches du jour', jobs_aria: 'Les tâches du jour', jobs_new: 'nouvelles tâches aujourd’hui', jobs_ready: '{n} à récupérer',
    job_eggs: 'Ramasser {n} œufs', job_eggs1: 'Ramasser un œuf', job_cuddle: 'Faire {n} câlins', job_cuddle1: 'Faire un câlin', job_feed: 'Remplir une mangeoire', job_show: 'Inscrire une volaille à un concours',
    job_reward: '+{c} pièces · +{xp} XP', job_claim: 'Récupérer', job_paid: 'Fait ✓', jobs_note: 'De nouvelles tâches chaque jour à minuit.',
    job_done: 'Tâche faite : {job} ! Récupérez la récompense dans Les tâches du jour.', job_claimed: '+{c} pièces · +{xp} XP',
    show_sign_v: 'Concours de village', show_sign_c: 'Concours régional', show_sign_n: 'Championnat national',
    showday_title: 'Jour de concours !', showday_body: 'Les résultats du {show} sont arrivés : le juge regarde les volailles.', showday_watch: 'Regarder le jugement', showday_results: 'Juste les résultats', skip: 'Passer',
    sd_arrive: '{farmer} amène {name} au concours…', sd_judge: 'Le juge regarde chaque volaille…', sd_rosettes: 'Et maintenant, les cocardes !',
    champ_c: 'Champion régional', champ_n: 'Champion national', show_new_c: 'Le concours régional : inscription {f}, 1er prix {p} pièces', show_new_n: 'Le championnat national : inscription {f}, 1er prix {p} pièces',
    book_sil: 'Poule soie blanche', egg_rir: 'Œufs bruns', egg_orp: 'Œufs brun clair', egg_sil: 'Œufs teintés crème', egg_leg: 'Œufs bleus', egg_bra: 'Œufs brun clair', egg_pol: 'Œufs blancs', egg_aya: 'Œufs crème', egg_sus: 'Œufs crème', egg_mar: 'Œufs brun chocolat', egg_ara: 'Œufs turquoise', egg_coc: 'Œufs brun clair', egg_call: 'Œufs de cane vert pâle', egg_pea: 'Gros œufs de paonne crème',
    coins_body: 'Les pièces viennent de vos œufs et de vos poussins devenus grands. Elles servent à acheter du grain, des terrains, des poulaillers et plus encore.',
    settings_music: 'Musique', settings_sounds: 'Sons', settings_easy: 'Rythme plus doux', settings_easy_note: 'Plus de temps pour chaque geste : le sprint du chemin, le parcours d’obstacles, la pêche et le toilettage.', music_on: 'Oui', music_off: 'Non', settings_music_note: 'La musique vient de temps en temps, le jour et le soir.',
    settings_lang: 'Langue', settings_new: 'Commencer une nouvelle ferme', settings_new_sure: 'Touchez encore pour tout recommencer',
    settings_edited: 'Cette ferme a été modifiée hors du jeu : tout son contenu a été vérifié.',
    settings_version: 'Version {v}',
    credits: 'Musique : {music}. Sons : {sounds}. Le cri du paon : {peacock} ({lic}), nettoyé.',
    saved_here: 'Votre ferme est enregistrée sur ce téléphone.',
    code_t: 'Le code de votre ferme', code_how: 'Copiez le code de votre ferme et gardez-le en lieu sûr (dans Notes par exemple). Collez-le ici sur un autre téléphone, ou après avoir vidé Safari, pour reprendre là où vous en étiez.', code_how_app: 'Copiez le code de votre ferme et gardez-le en lieu sûr (dans Notes par exemple). Collez-le ici sur un autre téléphone, ou après avoir réinstallé le jeu, pour reprendre là où vous en étiez.', notes_shows: "Concours", notes_crops: "Potager, blé et miel", nt_garden_t: "Le potager est mûr 🥕", nt_garden: "Vos {crop} sont prêtes à être récoltées.", notes_chicks: "Poussins", notes_eggs: "Œufs", nt_eggs_t: "Des œufs frais 🥚", nt_eggs: "{n} œufs vous attendent dans les nids.", nt_hatch_t: "Des poussins ! 🐣", nt_wheat_t: "Le blé est mûr 🌾", nt_wheat: "Votre blé est doré et prêt à être moissonné.", nt_honey_t: "Du miel 🍯", nt_honey: "Les ruches sont pleines : {n} pots de miel à récolter.", nt_show_t: "Résultats du concours 🏆", nt_show: "Le juge est passé ! Venez découvrir le classement de {name}.", nt_miss_t: "Votre ferme pense à vous", nt_miss: "Vous manquez à {names} ! Venez leur dire bonjour.", settings_notes: "Rappels", notes_note: "Choisissez ceux que vous voulez. Jamais la nuit, deux par jour au plus ; et si vous vous absentez 3 jours, un petit mot de vos poules.", notes_denied: "Les notifications de Feather & Field sont désactivées sur votre téléphone : Réglages > Notifications.", notes_ask_t: "Des rappels ?", notes_ask: "Voulez-vous un petit mot quand des œufs vous attendent, que des poussins naissent, que le blé ou le miel est prêt, et pour les résultats des concours ? Jamais la nuit, deux par jour au plus.", notes_yes: "Oui, merci", notes_no: "Pas maintenant", notes_ask_note: "Vous pourrez choisir lesquels, ou les désactiver, à tout moment dans les Réglages.",
    code_copy: 'Copier le code de ma ferme', code_paste: 'Collez un code de ferme ici', code_load: 'Charger cette ferme', code_load_sure: 'Touchez encore pour remplacer cette ferme', code_note: 'Charger une ferme remplace celle de ce téléphone.',
    code_copied: 'Code copié. Collez-le dans Notes pour le garder.', code_select: 'Voici le code de votre ferme : sélectionnez-le en entier et copiez-le.', code_bad: 'Ce code ne fonctionne pas. Copiez-le à nouveau, en entier.',
    code_old: 'Ce code vient du premier Feather & Field : cette nouvelle ferme repart de zéro.', code_loaded: 'Ferme chargée : niveau {n}. Bon retour !',
    first_t: 'Le premier Feather & Field', first_how: 'Votre ferme du premier jeu est gardée telle quelle. Ouvrez-la quand vous voulez.', first_open: 'Ouvrir le premier jeu',
    welcome_first: 'Votre ferme du premier jeu est dans les Réglages.',
    acct_t: 'Mon compte', acct_how: 'Connectez-vous avec Google pour enregistrer aussi votre ferme en ligne : vous ne la perdrez pas en changeant de téléphone ou en vidant Safari, et vous pourrez y jouer sur un autre téléphone.',
    acct_apple: 'Se connecter avec Apple', acct_how_app: 'Connectez-vous avec Apple ou Google pour enregistrer aussi votre ferme en ligne : vous ne la perdrez pas en changeant de téléphone, et vous pourrez y jouer sur un autre téléphone.', acct_privacy_app: 'Votre ferme est conservée sur les serveurs Firebase de Google, en Europe, et liée au compte avec lequel vous vous connectez. Elle n’est accessible qu’à vous, et le jeu ne voit jamais votre mot de passe.', acct_who_apple: 'Compte Apple : {name}', acct_in_apple: 'Compte Apple connecté', nudge_how_app: 'Connectez-vous avec Apple ou Google et votre ferme sera aussi enregistrée en ligne. Vous ne la perdrez pas en changeant de téléphone, et vous pourrez y jouer sur un autre téléphone.', acct_other: 'Un compte avec cette adresse e-mail a été créé avec l’autre bouton : connectez-vous plutôt avec celui-là.',
    free_t: 'Pièces gratuites', free_l: 'Regardez une courte vidéo : +{n} pièces.', free_left: 'Encore {n} aujourd’hui', free_none: 'Revenez demain pour d’autres', free_kids: 'Les vidéos sont réservées aux joueurs de 13 ans et plus.', free_btn: '🎬 Regarder', free_wait: 'Une vidéo arrive…', free_done: '+{n} pièces pour avoir regardé !', free_stop: 'La vidéo s’est arrêtée avant la fin : pas de pièces cette fois.', free_noad: 'Pas de vidéo pour le moment. Réessayez dans un petit moment.', ad_choices: 'Vos choix pour les publicités', ad_choices_t: 'Vidéos pour des pièces gratuites', ad_choices_l: 'Google montre les vidéos. Contextuelles uniquement : rien sur vous ne sert à les choisir.',
    age_q: 'Votre année de naissance ?', age_year: 'Année', age_ok: 'OK', age_note: 'Seule votre tranche d’âge est gardée, sur ce téléphone.', acct_kids: 'L’enregistrement en ligne est réservé aux joueurs de {n} ans et plus. Votre ferme reste bien gardée sur ce téléphone.',
    acct_google: 'Se connecter avec Google', acct_privacy: 'Votre ferme est conservée sur les serveurs Firebase de Google, en Europe, et liée à votre compte Google. Elle n’est accessible qu’à vous, et le jeu ne voit jamais votre mot de passe.',
    acct_who: 'Compte Google : {name}', acct_saved: 'Enregistrée en ligne : {when}', acct_saving: 'Enregistrement en ligne…', acct_offline: 'Pas encore enregistrée en ligne : pas de connexion. Elle le sera dès votre retour en ligne.',
    acct_empty: 'Rien n’est encore enregistré avec ce compte : votre nouvelle ferme sera enregistrée en ligne dès qu’elle sera commencée.',
    acct_out: 'Se déconnecter', acct_out_done: 'Compte déconnecté. Votre ferme reste sur ce téléphone.', acct_del: 'Supprimer mon compte', acct_del_sure: 'Touchez encore pour supprimer votre compte et votre ferme en ligne',
    acct_deleted: 'Votre compte est supprimé, avec votre ferme en ligne. Votre ferme reste sur ce téléphone.', acct_failed: 'La connexion n’a pas fonctionné. Veuillez réessayer.',
    acct_popup: 'Votre navigateur a bloqué la fenêtre de Google : autorisez les fenêtres pop-up pour ce site, puis réessayez.', acct_new_sure: 'Touchez encore pour tout recommencer, ici et en ligne',
    two_t: 'Quelle ferme garder ?', two_how: 'Ce téléphone et votre compte ont chacun une ferme différente. Choisissez celle à garder : elle remplacera l’autre.',
    two_here: 'Sur ce téléphone', two_here_tab: 'Sur cette tablette', two_how_tab: 'Cette tablette et votre compte ont chacun une ferme différente. Choisissez celle à garder : elle remplacera l’autre.', two_online: 'Enregistrée en ligne', two_farmer: 'La ferme de {name}', two_sum: 'Niveau {lv} · {c} pièces', two_when: 'Dernière partie : {when}', two_keep: 'Garder cette ferme',
    nudge_t: 'Mettez votre ferme à l’abri', nudge_how: 'Connectez-vous avec Google et votre ferme sera aussi enregistrée en ligne. Vous ne la perdrez pas en changeant de téléphone, et vous pourrez y jouer sur un autre téléphone.',
    nudge_later: 'Plus tard', nudge_note: 'C’est facultatif : vous pouvez vous connecter à tout moment dans les Réglages.', welcome_signin: 'Une ferme enregistrée en ligne ? Connectez-vous',
    privacy: 'Confidentialité',
    licences: 'Licences',
    loading: 'Chargement de votre ferme…', sideways: 'Tournez votre téléphone à l’horizontale pour jouer', sideways_tab: 'Tournez votre tablette à l’horizontale pour jouer', sideways_wide: 'Élargissez la fenêtre pour jouer',
    eggs: 'Œufs', lays: 'Pond environ 2 œufs par jour, à {p} pièces l’œuf.', lays_sil: 'Pond environ un œuf par jour, à {p} pièces l’œuf : les poules soie sont meilleures mères que pondeuses.',
    eggs_sold1: '1 œuf vendu · +{c} pièces', eggs_sold: '{n} œufs vendus · +{c} pièces',
    eggs_fresh1: '1 œuf tout frais vendu · +{c} pièces · +{xp} XP', eggs_fresh: '{n} œufs vendus · +{c} pièces · {f} tout frais : +{xp} XP',
    no_eggs: 'Pas encore d’œufs', laying: '{name} est en train de pondre…',
    first_egg: '{name} a pondu votre premier œuf ! Touchez le nid pour le ramasser.',
    nest_full: 'Le nid est plein : ramassez les œufs pour que vos poules pondent à nouveau.',
    feeder_title: 'Mangeoire · {coop}', feed_full: 'Pleine', feed_pct: 'Pleine à {p} %', feed_empty: 'Vide',
    feed_hours: 'De quoi tenir environ {h} heures.', feed_hour: 'De quoi tenir environ une heure.', feed_days: 'De quoi tenir environ trois jours.',
    feed_empty_line: 'Vos poules ne pondent plus jusqu’à ce qu’elle soit remplie.', feed_empty_line_duck: 'Vos canes ne pondent plus jusqu’à ce qu’elle soit remplie.', feed_empty_line_pea: 'Vos paonnes ne pondent plus jusqu’à ce qu’elle soit remplie.',
    feed_how: 'Vos poules pondent tant qu’elle contient du grain. Pleine, elle nourrit votre trio pendant trois jours.', feed_how_duck: 'Vos canes pondent tant qu’elle contient du grain. Pleine, elle nourrit votre trio pendant trois jours.', feed_how_pea: 'Vos paonnes pondent tant qu’elle contient du grain. Pleine, elle nourrit votre trio pendant trois jours.',
    fill_grain: 'La remplir avec votre grain (gratuit)', fill_grain_c: 'La remplir · {c} pièces + votre grain', feed_grain: 'Votre grain du champ de blé : {n} (utilisé d’abord).',
    filled_grain: 'Mangeoire remplie avec votre propre grain', farmer_grain: '{farmer} arrive avec votre grain',
    // la grange d’exposition (18 déc. 2026)
    barn_name: 'Grange d’exposition', barn_wild: 'Grange d’exposition · à partir du niveau {n}', barn_buy_t: '🎀 Une grange d’exposition dans l’enclos', barn_buy_b: 'Montrez vos oiseaux au village, un dans chaque box pour la journée. Des visiteurs viennent chaque jour (plus le week-end) et laissent des pièces dans la boîte près de la barrière.',
    barn_buy_go: 'La construire · {c} pièces', barn_broke: 'Pas encore assez de pièces : il en faut {c}', barn_built: '🎀 Votre grange d’exposition est construite ! · +{x} XP',
    barn_title: '🎀 Votre grange d’exposition', barn_pens: 'Les box du jour', barn_empty: 'Libre', barn_empty_l: 'Un box libre : choisissez qui y va', barn_add: '+ Un box · {c}', barn_add_l: 'Un autre box pour {c} pièces', barn_added: '🎀 Un nouveau box ! · −{c} pièces', barn_add_broke: 'Un autre box : {c} pièces',
    barn_box: '🪙 {c} dans la boîte', barn_box_none: 'La boîte est vide pour l’instant', barn_take: 'Les prendre', barn_took: '🪙 +{c} pièces de la grange d’exposition · +{x} XP',
    barn_visits: 'Visiteurs aujourd’hui : {n} · plus le week-end', barn_visits_we: 'Visiteurs aujourd’hui : {n} · c’est le week-end !', barn_hours: 'Ouverte de 8 h à 18 h', barn_shut_eve: 'Fermée pour la nuit : réouverture demain à 8 h',
    barn_pick_t: 'Qui va à la grange d’exposition aujourd’hui ?', barn_pick_none: 'Aucune de vos poules ne peut y aller pour l’instant.', barn_go: '🎀 À la grange d’exposition', barn_go_l: 'Montrer {name} à la grange d’exposition aujourd’hui, retour à 18 h',
    barn_shown: '🎀 {name} passe la journée à la grange d’exposition', barn_at: '🎀 À la grange d’exposition aujourd’hui', barn_back: 'Ramener {name} au poulailler', barn_backed: '{name} est de retour au poulailler',
    barn_why_shut: 'La grange d’exposition ouvre à 8 h', barn_why_full: 'Tous les box sont pris aujourd’hui', barn_why_busy: '{name} ne peut pas y aller aujourd’hui', barn_home_all: '🌙 Vos oiseaux exposés sont rentrés pour la nuit',
    barn_see: 'La voir', barn_lv_t: 'Nouveau : la grange d’exposition', barn_lv_b: 'Dans l’enclos : montrez vos oiseaux au village pour la journée. Les visiteurs laissent des pièces dans la boîte. {c} pièces pour la construire.',
    barn_say_1: 'Quelle beauté !', barn_say_2: 'Quel plumage !', barn_say_3: 'Magnifique !', barn_say_box: 'Pour les oiseaux !',
    tip_barnnew_t: 'Nouveau : la grange d’exposition', tip_barnnew_b: 'Dans l’enclos : montrez vos oiseaux au village pour la journée. Les visiteurs laissent des pièces dans la boîte. {c} pièces pour la construire.',
    tip_barn_t: 'Votre grange d’exposition', tip_barn_b: 'Touchez la grange, puis un box libre, pour montrer une poule pour la journée (ou depuis sa fiche : 🏆 Concours). Des villageois viennent chaque jour, plus le week-end, et laissent des pièces dans la boîte près de la barrière : touchez-la.',
    tip_ok: 'Compris', tip_rarefish_t: 'Poissons rares et légendes', tip_rarefish_b: 'Certains poissons ne mordent qu’à certaines heures : votre Livre dit lesquelles. Le week-end, les rares mordent à toute heure. Les légendes comme Grosse Berthe sont plus rares encore : continuez à lancer !',
    tip_goldegg_t: 'Un œuf d’or à trouver', tip_goldegg_b: 'Chaque jour, une de vos poules cache un œuf d’or quelque part sur la ferme : près d’un poulailler, dans l’herbe, sous un buisson. Trouvez-le pour des pièces, et plus encore chaque jour de suite.',
    tip_tricks_t: '{name} a toute confiance en vous', tip_tricks_b: 'Apprenez-lui des tours : ouvrez sa fiche, puis Tours. Suis-moi, Hop dans mes bras, Viens ici : leçon après leçon, elle apprend.',
    tip_apple_t: 'Le pommier de {name}', tip_apple_b: '{name} la Gourmande s’échappe pour ses pommes. De temps en temps, elle pond un œuf du pommier au pied de l’arbre : touchez-le pour le vendre, ou gardez-le pour une commande.',
    tip_honey_t: 'Le miel de vos abeilles', tip_honey_b: 'Vos abeilles font du miel chaque jour. Touchez les ruches pour ramasser les pots : vendez-les, ou gardez-les pour les commandes du village.',
    tip_jobs_t: '{farmer} peut faire la tournée', tip_jobs_b: 'Avec trois poulaillers, {farmer} peut câliner tout le monde, remplir chaque mangeoire, donner les friandises et ramasser les vers en une fois. Touchez {farmer}, puis Tâches.',
    tip_mile_t: 'Objectifs', tip_mile_b: 'Votre ferme gagne des souvenirs en grandissant. Retrouvez-les dans votre Livre, sous Objectifs, et récupérez leurs pièces.',
    wheat_title: 'Votre champ de blé', sunf_title: 'Votre champ de tournesols', sunf_wild: '🌻 Champ de tournesols · à partir du niveau {n}', sunf_soil: 'Ratissé et prêt à semer.', sunf_sown: 'Semé\u00a0: les premières pousses bientôt.', sunf_sprouts: 'Les premières pousses vertes.', sunf_growing: 'Hauts et feuillus, les boutons encore verts.', sunf_ripe: 'En fleur et prêts à couper\u00a0!', sunf_left: 'En fleur dans {t}', sunf_store: 'Graines de tournesol au garde-manger\u00a0: {n} sur {max}', sunf_sow: 'Semer · {c} pièces', sunf_cut: 'Les couper', sunf_broke: 'Pas encore assez de pièces pour semer', sunf_sowed: '🌻 Tournesols semés · −{c} pièces. En fleur dans 6 heures.', sunf_done: '🌻 {n} têtes de tournesol coupées\u00a0: leurs graines au garde-manger · +{xp} XP', sunf_full: '🌻 Plus de place au garde-manger pour les graines de tournesol\u00a0: utilisez-en, puis coupez-les.', wheat_soil: 'Labouré et prêt à semer.', wheat_sown: 'Semé : les premières pousses bientôt.', wheat_sprouts: 'Les premières pousses vertes.', wheat_growing: 'Il pousse, haut et vert.', wheat_ripe: 'Doré et prêt à récolter !',
    wheat_how: 'Semez-le pour {c} pièces ; 4 heures plus tard, il est mûr. Récolté, il donne {g} de grain pour vos mangeoires (utilisé avant les pièces) et {xp} XP.',
    wheat_left: 'Mûr dans {t}', wheat_store: 'Grain en réserve : {n} sur {max}', wheat_sow: 'Semer · {c} pièces', wheat_harvest: 'Récolter', wheat_move: 'Déplacer le champ', wheat_broke: 'Pas encore assez de pièces pour semer',
    bub_sow: 'Semer', bub_harvest: 'Récolter', wheat_sowing: '{farmer} va semer le blé · −{c} pièces', wheat_sowed: 'Blé semé · −{c} pièces. Mûr dans 4 heures.',
    wheat_cutting: '{farmer} va récolter le blé', wheat_done: 'Blé récolté : +{g} de grain pour les mangeoires · +{xp} XP', wheat_full: 'Blé récolté · +{xp} XP (votre réserve de grain est pleine)',
    honey_title: 'Miel', honey_jars: '{n} pots de miel', honey_jar: 'Un pot de miel', honey_none: 'Pas encore de miel : le prochain pot dans {t}.', honey_going: '{farmer} va aux ruches',
    feather_sold1: 'Une plume de paon vendue · +{c} pièces',
    apple_tree: '🍎 {n} pommes sur l’arbre de {name}', apple_tree1: '🍎 Une pomme sur l’arbre de {name}', apple_tree0: '🍎 Pas encore de pomme sur l’arbre de {name} : la prochaine dans {t}',
    apple_egg_wait: '🍎 Un œuf du pommier attend sous l’arbre de {name} : touchez-le', apple_laid: '🍎 Deux pommes, et {name} a pondu un œuf du pommier ! Touchez-le pour le vendre',
    apple_egg_sold: 'Un œuf du pommier vendu · +{c} pièces · +{xp} XP', apple_planted: '🍎 Un pommier pour {name} la Gourmande, juste à côté de son poulailler : regardez-la s’échapper pour ses pommes', apple_none: '🍎 Pas de pommier ici : un poulailler n’en a un que si une poule Gourmande y vit',
    apple_line: '🍎 De temps en temps, elle s’échappe par-dessus la clôture jusqu’à son pommier et saute pour attraper ses pommes : après deux, elle pond un œuf du pommier, qui vaut trois œufs.',
    apple_line0: '🍎 Elle rêve d’un pommier juste à côté de son poulailler : il sera planté dès qu’il y aura de la place d’un côté (sur vos terres, loin des chemins et des autres poulaillers).',
    honey_sold: '{n} pots de miel vendus · +{c} pièces', honey_sold1: 'Un pot de miel vendu · +{c} pièces',
    // la pêche (version 5)
    fish_rudd: 'Rotengle', fish_roach: 'Gardon', fish_perch: 'Perche', fish_tench: 'Tanche', fish_golden_tench: 'Tanche dorée', fish_koi: 'Koï', fish_big_bertha: 'Grosse Berthe', fish_bream: 'Brème', fish_crucian: 'Carassin', fish_sunfish: 'Perche-soleil',
    fish_bleak: 'Ablette', fish_barbel: 'Barbeau', fish_rainbow_trout: 'Truite arc-en-ciel',
    fish_netted: 'Dans la bourriche 🧺 · vaut {c} pièces', catch_title: 'Votre bourriche', catch_sub: 'Vendez votre pêche, ou gardez-en dans le vivier pour les commandes du village.', catch_keep: 'Garder', catch_kept: 'Gardé ✓', catch_sell: 'Vendre · +{c} pièces', catch_sell0: 'Mettre dans le vivier', catch_box: 'Vivier\u00a0: {n} sur {max}', catch_box_note: 'Les poissons du vivier partent dans les commandes du village qui en demandent.', catch_box_sell: 'Vendre le vivier · +{c} pièces', catch_sold: '{n} poissons vendus · +{c} pièces', catch_sold1: '{n} poisson vendu · +{c} pièces', catch_boxed: '{n} dans le vivier', catch_open: '🧺 Bourriche\u00a0: {n} à vendre', catch_none: 'Votre bourriche est vide.', fish_tin_tomorrow: 'Une boîte par jour\u00a0: une autre demain', book_fish_am: 'Mord tôt le matin (6 h à 10 h)', book_fish_noon: 'Mord vers midi (11 h à 15 h)', book_fish_eve: 'Mord le soir (dès 17 h)', book_fish_legend: 'Seulement quand tous les autres poissons d’ici sont pris',
    fish_minnow: 'Vairon', fish_gudgeon: 'Goujon', fish_dace: 'Vandoise', fish_chub: 'Chevesne', fish_brown_trout: 'Truite fario', fish_grayling: 'Ombre', fish_old_snapjaw: 'Vieux Claquemâchoire',
    fish_new: 'La pêche à l’étang : touchez son ponton', fish_new_river: 'La pêche à la rivière\u00a0: touchez son ponton (le gros poisson bleu)', fish_show_river: 'Voir la rivière',
    book_tab_birds: 'Races', book_tab_shelf: 'Vitrine', shelf_t: 'La vitrine du collectionneur', hens_all: 'Toutes', hens_special: 'Races spéciales', hens_rare: 'Races rares', shelf_l: 'Des races à part, chacune avec son poulailler.', shelf_lv: 'Niveau {n}', shelf_had: 'Dans votre ferme', shelf_more: 'D’autres races arrivent bientôt dans la vitrine.', shelf_new: 'Dans la vitrine du collectionneur\u00a0: {breed}', shelf_see: 'Voir la vitrine', shelf_got: '✨ {breed}\u00a0: à vous · −{c} pièces. Installez leur poulailler\u00a0!', shelf_paid: '✨ {breed}\u00a0: ils sont à vous. Merci\u00a0! Installez leur poulailler\u00a0!', book_tab_fish: 'Poissons', book_fish_found: '{n} poissons pêchés sur {all}', book_fish_pond: 'L’étang', book_fish_river: 'La rivière',
    fish_rare0: 'Commun', fish_rare1: '✦ Rare', fish_rare2: '✦✦ Légendaire', book_fish_caught: 'Pêché {n} fois · votre plus gros : {cm} cm', book_fish_caught1: 'Pêché une fois · {cm} cm',
    book_fish_not: 'Pas encore pêché', book_fish_level: 'La pêche ici ouvre au niveau {n}', book_fish_size: 'De {a} à {b} cm', book_fish_price: 'environ {c} pièces', book_fish_photo: 'sa photo {c} pièces', fish_going_river: '{farmer} part au ponton de la rivière',
    river_title: 'La pêche à la rivière', river_body: 'Vairons, goujons, vandoises et chevesnes vivent dans la rivière, et des poissons plus rares qui ne mordent qu’à certaines heures. Votre pêche va dans une bourriche\u00a0: vendez-la en partant, ou gardez-en pour les commandes du village.', fish_show: 'Voir l’étang',
    dock_title: 'La pêche à l’étang', dock_body: 'Rotengles, gardons, perches et tanches vivent dans l’étang, et des poissons plus rares qui ne mordent qu’à certaines heures. Votre pêche va dans une bourriche\u00a0: vendez-la en partant, ou gardez-en pour les commandes du village.',
    fish_worms: '{n} vers', fish_worms1: '1 ver', fish_worms0: 'Plus de vers', fish_hens: 'Vos poules qui aiment {farmer} lui trouvent des vers chaque jour : touchez-en une et demandez.', fish_gift: 'Une boîte de {n} vers pour commencer 🪱', fish_go: 'Aller pêcher',
    fish_noworms: 'Plus de vers : demandez à vos poules qui aiment {farmer} (touchez-en une), ou achetez une boîte au ponton.',
    worms_ask: 'Demander des vers · 🪱 {n}', worms_given: '🪱 {name} a trouvé des vers pour {farmer} aujourd’hui. D’autres demain !',
    worms_shy: '🪱 {name} est encore farouche : pas de vers pour {farmer} pour l’instant. Les câlins aident.', worms_how: 'Vers trouvés chaque jour : Sociable 1 · En confiance 2 · Inséparable 3.',
    worms_done: '{name} cherche {n} vers pour {farmer} 🪱', worms_done1: '{name} cherche un ver pour {farmer} 🪱', worms_night: '{farmer} dort : les vers, ce sera demain matin', fish_level: 'La pêche ouvre au niveau {n}.',
    // les surprises de la ferme (20 nov. 2026) : une poule échappée
    mom_hen: '🐔 Une poule s’est échappée\u00a0!', mom_hen_hint: '{name} s’est échappée de son enclos. Trouvez-la sur la ferme et touchez-la\u00a0!',
    mom_hen_found: '✨ Vous avez retrouvé {name}\u00a0! {farmer} la ramène chez elle. +{c} pièces, +{x} XP', mom_hen_back: '{name} est rentrée toute seule dans son enclos pour la nuit.', mom_orch: '🍎 Voleuse de pommes\u00a0!', mom_orch_hint: '{name} s’est glissée dans le verger pour les pommes\u00a0! Touchez-la et {farmer} lui courra après.', mom_tree_hint: '{name} s’est échappée jusqu’aux pommiers\u00a0! Touchez-la et {farmer} lui courra après.', mom_orch_found: '🍎 {name} file, {farmer} à ses trousses\u00a0! +{c} pièces, +{x} XP', mom_orch_back: '{name} est rentrée toute seule, pleine de pommes.',
    busy_stray: '{farmer} ramène {name} chez elle.', next_stray: 'ramener {name}',
    mom_chick: '🐣 Un poussin s’est perdu\u00a0!', mom_chick_hint: 'Un poussin de {name} s’est éloigné. Suivez les piou-piou et touchez-le\u00a0!', mom_peep: 'piou\u00a0!',
    mom_chick_found: '✨ Vous avez retrouvé le poussin\u00a0! {farmer} le ramène à {name}. +{c} pièces, +{x} XP', mom_chick_back: 'Le poussin perdu a retrouvé {name} tout seul.',
    mom_snow: '❄️ Il neige\u00a0!', mom_snow_hint: 'La neige tombe sur la ferme\u00a0: les poules y laissent leurs empreintes.', mom_snow_end: 'Il ne neige plus. La ferme reste blanche un moment.',
    mom_rain: '🌧️ Il pleut\u00a0!', mom_rain_hint: 'Les vers sortent avec la pluie. Touchez-les avant les poules\u00a0!',
    mom_rain_end: 'La pluie s’est arrêtée. Vers attrapés\u00a0: {n} 🪱', mom_rain_end0: 'La pluie s’est arrêtée.', mom_rain_full: '🪱 Sac plein · +{c} pièces',
    mom_visit: '{e} {name} est là\u00a0!', mom_visit_hint: '{name} attend à votre étal, près de la ferme, avec une commande express. Touchez-la\u00a0!',
    vis_ask: '«\u00a0Pourriez-vous me donner ceci, mon petit\u00a0? Je suis pressée, alors je paie le double\u00a0!\u00a0»', vis_have: 'vous en avez {n}', vis_pay: '🪙 +{c} pièces (le double\u00a0!) · +{x} XP',
    vis_wait: '⏱ Elle peut attendre encore {t}', vis_give: 'Lui donner {n} {i}', vis_need: 'Encore {n} {i}\u00a0: récoltez-les pendant qu’elle attend.', vis_no: 'Pas aujourd’hui',
    vis_given: '{e} {name} vous a payé le double\u00a0! +{c} pièces, +{x} XP', vis_bye: '{name} ne pouvait plus attendre. Elle reviendra un autre jour.', vis_bye_no: '{name} reviendra un autre jour.',
    vis_say_hi: 'Ohé\u00a0! Il y a quelqu’un\u00a0?', vis_say_thanks: 'Merci, mon petit\u00a0!', vis_say_bye: 'Tant pis, mon petit. Une autre fois\u00a0!',
    // la chasse à l’œuf du jour (7 nov. 2026)
    bk_title: 'Le panier de Mme Potts', bk_text: 'Mme Potts a laissé un panier près de votre étal : « Un petit quelque chose pour vous ! »', bk_day: 'Jour {n}', bk_take: 'Prendre {what}', bk_note: 'Un panier chaque jour où vous jouez. Un jour manqué ? Le suivant vous attend.', bk_got: '🧺 De la part de Mme Potts : {what}', bk_t_gold: 'Œuf d’or', bk_w_coins: '{n} pièces', bk_w_worms: '{n} vers', bk_w_carrot: '{n} carottes', bk_w_straw: '{n} fraises', bk_w_grain: 'un sac de grain (+{n})', bk_w_gold: 'un œuf d’or (+{n} pièces)',
    bk_w_lettuce: '{n} salades', bk_w_pump: '{n} citrouilles',
    xa_title: 'Chaussette de Noël', xa_text: 'Jour {n} sur 24\u00a0: un petit quelque chose pour vous\u00a0!', xa_take: 'Prendre {what}', xa_note: 'Un cadeau chaque jour où vous jouez, jusqu’à la veille de Noël. Un jour manqué\u00a0? Le suivant vous attend.', xa_got: '🎄 Dans votre chaussette\u00a0: {what}', xa_done: '🧦 Ouverte aujourd’hui. Un autre cadeau demain\u00a0!', xa_last: 'C’était le dernier. Rendez-vous le matin de Noël\u00a0!', xa_pill: '🧦 Votre chaussette est pleine\u00a0!',
    xm_title: 'Joyeux Noël\u00a0!', xm_text: 'Un cadeau pour vous, devant la porte de la ferme.', xm_snowman: 'Un bonhomme de neige à garder', xm_eggs: 'Un œuf de plus de chaque poule', xm_open: 'L’ouvrir', xm_got: '+{c} pièces, et chaque poule pond un œuf de plus aujourd’hui.', xm_put: 'Installer le bonhomme de neige', xm_later: 'Plus tard', xm_wait: '⛄ Votre bonhomme de neige vous attend sur l’étagère des Décorations.', xm_pill: '🎁 Un cadeau pour vous\u00a0!', xm_back: '⛄ Votre bonhomme de neige est de retour pour l’hiver\u00a0!',
    dec_snowman: 'Bonhomme de neige', decl_snowman: 'Le souvenir du matin de Noël\u00a0: un joyeux bonhomme de neige avec un rouge-gorge sur le bras. Il est là tant que la neige tient, et revient chaque hiver.', xm_kept: 'À vous pour toujours, depuis Noël', xm_placed: '⛄ Votre bonhomme de neige est installé\u00a0: il est là tant que la neige tient.',
    book_tab_eggs: 'Œufs', eggs_hens: 'Les œufs de vos poules · {n} sur {all}', eggs_rare: 'Trouvailles rares · {n} sur {all}', eggs_rare_note: 'Environ une fois par semaine, un œuf rare apparaît dans un nid, chacun à un moment bien à lui.', eggs_keep: 'Chaque œuf trouvé compte pour deux objectifs, avec des souvenirs pour votre étagère.', egg_new: '🥚 Nouveau dans votre collection d’œufs : {breed} · {egg}', rare_found: '✨ {hen} a pondu {what}{why} ! +{c} pièces', cele_egg: '{egg}\u00a0!', rare_found_new: '✨ {hen} a pondu {what}{why} ! +{c} pièces · nouveau dans votre collection', rare_sp: 'Tacheté', rare_dy: 'Double jaune', rare_fy: 'Œuf de fée', rare_gold: 'Œuf d’or', rare_apple: 'Œuf du pommier', rare_ht: 'Œuf cœur', rare_sp_a: 'un œuf tacheté', rare_dy_a: 'un œuf à double jaune', rare_fy_a: 'un minuscule œuf de fée', rare_why_ht: ' après son câlin', rare_why_sp: ' un jour de pluie', rare_why_sp_snow: ' un jour de neige', rare_why_dy: ' avec son mélange préféré', rare_why_fy: ', l’un de ses tout premiers', rare_ht_a: 'un œuf cœur', rare_sp_d: 'D’une poule aux œufs bruns, un jour de pluie ou de neige', rare_dy_d: 'D’une poule nourrie avec son mélange préféré', rare_fy_d: 'D’une nouvelle poule, dans ses premiers jours à la ferme', rare_gold_d: 'Trouvé lors de la chasse à l’œuf du jour', rare_apple_d: 'Du pommier d’une poule gourmande', rare_ht_d: 'D’une meilleure amie, un jour où elle a eu un câlin', mile_eggbook: 'Collection d’œufs', mile_eggbook_d: 'Œufs de races dans votre collection', mile_rarefind: 'Trouvailles rares', mile_rarefind_d: 'Sortes d’œufs rares trouvées',
    tricks_t: 'Tours', trick_follow: 'Suis-moi', trick_follow_d: 'Suit {farmer} en promenade sur la ferme', trick_hop: 'Hop, dans les bras', trick_hop_d: 'Saute dans les bras de {farmer}', trick_come: 'Viens ici', trick_come_d: 'Accourt quand {farmer} appelle', trick_try: 'Essayer', trick_teach: 'Leçon {n}', trick_lesson_of: 'Leçons : {n} sur 3', trick_tomorrow: 'Prochaine leçon demain', trick_les1: '🎓 Leçon 1 sur 3 : {name} n’a pas encore compris ! Nouvelle leçon demain. +{xp} XP', trick_les2: '🎓 Leçon 2 sur 3 : presque ! {name} y arrivera la prochaine fois. +{xp} XP', trick_lock: '🔒 {level}', trick_new: '🎓 {name} a appris un nouveau tour : {trick} ! +{xp} XP', trick_well: '{name} : {trick} ✓', busy_trick: '{farmer} fait un tour avec {name}.', busy_toy: '{farmer} encourage {name}.', next_trick: 'un tour avec {name}',
    arr_t: '✨ Nouveau sur votre ferme : {line}', arr_l: '{names} attendent dans le panier près du feu. Posez leur Pagode et ils s’y installent aussitôt.', arr_go: 'Poser leur Pagode', arr_more: 'Ensuite : encore {n} trios à poser',
    fete_title: 'La fête du dimanche', fete_sub: 'Les objectifs de la semaine, pour la fête du village dimanche.', fete_left: 'Encore {n} jours', fete_last: 'Dernier jour : jusqu’à minuit', fete_keep_t: 'Le souvenir de la semaine : {name}', fete_keep_l: 'Pour votre ferme, à garder : {n} des 5 objectifs le gagnent.', fete_won: 'Gagné ! À garder pour toujours.', fete_put: 'L’installer', fete_prize_t: 'Le prix de la semaine : {c} pièces', fete_prize_l: '{n} des 5 objectifs le gagnent.', fete_note: 'Une semaine manquée ? Rien de perdu : de nouveaux objectifs chaque lundi.', fete_goal: '🎪 {goal} : fait ! {n} sur 5', fete_got_keep: '🎪 Quatre objectifs atteints ! {name} : à vous pour toujours.', fete_got_coins: '🎪 Quatre objectifs atteints : +{c} pièces !', fete_jobs: 'La fête du dimanche · {n} objectifs sur 5', fete_see: 'Voir les objectifs', fete_win_it: '🎪 À gagner à la fête du dimanche', fete_kept: '🎪 Gagné à la fête du dimanche', fete_new: 'De nouveaux objectifs cette semaine !', fete_eggs: 'Ramasser {n} œufs', fete_cuddle_all: 'Câliner chaque oiseau une fois', fete_cuddle: 'Câliner {n} oiseaux différents', fete_groom: 'Pomponner un oiseau pour un concours', fete_fish: 'Pêcher {n} poissons', fete_orders: 'Livrer {n} commandes du village', fete_veg: 'Récolter {n} légumes', fete_wheat: 'Moissonner le blé {n} fois', fete_hunt: 'Trouver l’œuf d’or {n} jours', fete_trick: 'Faire {n} tours avec vos oiseaux', fete_feed: 'Remplir une mangeoire {n} fois', dec_fete_bunting: 'Guirlande de fête', decl_fete_bunting: 'Des mâts enrubannés, des fanions aux couleurs de la fête et un gâteau sur une botte de paille. Gagnée à la fête du dimanche.', fete_placed: '🎪 {name} : installée sur votre ferme !',
    fd_pill: '🎪 C’est la fête !', fd_title: 'C’est la fête !', fd_sub: 'Sur le pré du concours, jusqu’à 21 h.', fd_race: 'Course de poules', fd_race_l: 'Touchez pour l’encourager !', fd_race_go: 'Choisir une coureuse', fd_raced: 'Course du jour : {medal} {name}', fd_pick: 'Choisir une coureuse', fd_pick_l: 'Les plus rapides d’abord.', fd_go_her: 'Elle court', fd_place_1: '{name} est arrivée première !', fd_place_2: '{name} est arrivée deuxième !', fd_place_3: '{name} est arrivée troisième !', fd_place_4: '{name} est arrivée quatrième : belle course !', fd_paid: '+{c} pièces · +{xp} XP', fd_ok: 'Retour à la ferme', fd_ready: 'À vos marques, prêtes…', fd_go: 'Partez ! Touchez pour encourager {name} !', fd_won: 'Hourra, {name} !', fd_well: 'Belle course, {name} !', fd_sign: 'Fête du dimanche', fd_sign_sub: 'Course de poules',
    fd_bis: 'Plus belle volaille', fd_bis_l: 'Jugement à 19 h', fd_bis_go: 'Inscrire {name}', fd_bis_in: 'Inscription : {name} · jugement à 19 h', fd_bis_late: 'Jugement à 19 h : à dimanche prochain', fd_bis_said: '🏆 Inscription de {name} pour la plus belle volaille : jugement à 19 h', fd_bis_t: 'Plus belle volaille !', fd_bis_b: 'Il est 19 h à la fête : le juge choisit la plus belle volaille.', fd_bis_1: '{name} : plus belle volaille de la fête !', fd_bis_2: '{name} : 2e place !', fd_bis_3: '{name} : 3e place !', fd_bis_4: '{name} : mention spéciale du jury !', fd_bis_sash: '🎗️ Une écharpe de plus belle volaille sur la fiche de {name}', bis_sash: 'Plus belle volaille de la fête du dimanche', fd_bis_card_in: 'Inscription à la plus belle volaille : jugement à 19 h',
    fd_help_t: 'La course de poules', fd_help_1: 'Votre poule court contre trois poules du village jusqu’au ruban rouge.', fd_help_2: 'Touchez l’écran n’importe où pour l’encourager : chaque touche lui donne un coup d’accélérateur.', fd_help_3: 'Plus vous touchez vite, meilleure est sa place, et plus le prix est beau.', fd_help_go: 'C’est parti !', fd_tip_ready: 'Préparez-vous à toucher !', fd_tip_go: '👆 Touchez n’importe où pour encourager {name} !',
    tr_sign: 'Terrain d’entraînement', tr_ready: 'C’est parti, {name} !', tr_go: 'Touchez quand le cercle devient vert !', tr_great: 'Quelle sauteuse !', tr_good: 'Bravo, {name} !',
    tr_part: 'Entraînement à la course', tr_fit: 'Forme', tr_need: 'Les poules amicales peuvent s’entraîner et courir : câlinez-la encore.', tr_done_today: 'Entraînée aujourd’hui : à demain.', tr_day: 'L’entraînement se fait de jour.', tr_left: 'Encore {n} tours aujourd’hui', tr_left1: 'Encore 1 tour aujourd’hui', tr_btn: 'L’entraîner', tr_res: '{name} : {c} sauts nets sur {n}', tr_help_t: 'L’entraînement', tr_help_1: 'Le tour du circuit, quatre obstacles par tour\u00a0: environ une minute.', tr_help_2: 'Un cercle se resserre autour de chaque obstacle\u00a0: touchez quand il devient vert et elle saute. Sans toucher, pas de saut\u00a0: elle le contourne.', tr_help_3: 'Sa première course du jour fait monter son niveau. Chaque course use de l’énergie\u00a0: une poule fatiguée rate plus.', tr_help_go: 'À l’entraînement !', tr_tip_ready: 'Prête…', tr_tip_go: '👆 Touchez quand le cercle devient vert !', fd_pick_none: 'Aucune poule n’est encore assez amicale pour courir : câlinez-les !', fd_pick_train: 'Entraînez-les pour qu’elles courent plus vite\u00a0: touchez votre terrain d’entraînement sur la ferme, ou Entraînement sur sa fiche.',
    coins_more: 'encore {n}',
    feed_h: 'encore {h} h', fill_free: 'La remplir (gratuit)', fill_fav: 'Remplir + 3 {crop}', fav_short: 'Leur préféré : un œuf de plus par jour chacune, pendant 3 jours',
    dog_line: 'Votre border collie. Il adore sa balle, et le fermier.', dog_asleep: 'Il dort dans sa niche. Revenez demain matin pour jouer.', dog_fetch: 'Jouer à la balle', dog_pat: 'Le caresser',
    wardrobe_t: 'Les tenues de {farmer}', outfit_tip_t: 'Changer de tenue quand vous voulez', outfit_tip: 'Touchez {farmer} dans la ferme pour choisir sa tenue.',
    crop_tomato: 'Tomates', crop_l_tomato: 'tomates', ord_tomato: 'Tomates', treat_tomato: 'Un œuf de plus de chaque poule, et un peu d’expérience pour chaque oiseau.', gh_ripe: '{n} tomates mûres', gh_ripe1: 'Une tomate mûre', gh_none: 'Pas encore de tomate mûre\u00a0: la prochaine dans {t}.', gh_full: 'les plants sont pleins', gh_pick: 'Les cueillir', gh_picked: '🍅 {n} tomates dans votre garde-manger', gh_picked1: '🍅 Une tomate dans votre garde-manger',
    bird_tab_care: 'Soins', bird_tab_about: 'Portrait', bird_tab_train: 'Entraînement', bird_tab_shows: 'Concours', worms_s: 'Vers · {n}', treat_s: 'Friandise', bird_morning: 'Demain matin', worms_none_s: 'Pas encore',
    dec_training_ground: 'Terrain d’entraînement', decl_training_ground: 'Un petit parcours avec des obstacles\u00a0: touchez-le pour entraîner une poule pour la course de la fête.', tg_free: '🏁 Gratuit, pour la course', rn_left: '{e}\u00a0% restants', rn_left_l: 'Il reste {e}\u00a0% d’énergie à {name} (de nouveau pleine chaque matin)', rn_pick_t: 'Quel parcours pour {name}\u00a0?', rn_hurdles: 'Course de haies', rn_slalom: 'Slalom des plots', rn_stones: 'Pas japonais', rn_agility: 'Parcours d’agility', rn_easy: 'Facile', rn_medium: 'Moyen', rn_hard: 'Difficile', rn_laps: '{n} tours', rn_ready: 'Prête pour un parcours aujourd’hui.', rn_slalom_1: 'Six plots par tour\u00a0: environ une minute.', rn_slalom_2: 'Un cercle montre de quel côté passer chaque plot\u00a0: touchez-le. De l’autre côté, ou sans toucher, le plot vacille.', rn_stones_1: 'Deux petits ruisseaux par tour, trois pierres dans chacun.', rn_stones_2: 'Touchez quand le cercle de chaque pierre devient vert et elle saute dessus. Sans toucher\u00a0: plouf\u00a0! Elle traverse à pied.', rn_agility_1: 'Une barre, le tunnel, la balançoire et le slalom de piquets, à chaque tour.', rn_agility_2: 'Barre\u00a0: touchez sur le vert. Tunnel\u00a0: touchez sur le vert et gardez le doigt jusqu’à sa sortie. Balançoire\u00a0: touchez quand elle est en haut. Piquets\u00a0: tap-tap-tap-tap\u00a0!', rn_help_3: 'Dix niveaux, ouverts par son niveau au parcours. Chaque course le fait monter (plus à un niveau élevé, plus si elle vous aime) et use de l’énergie\u00a0; une poule fatiguée rate plus.', rn_tip_side: '👆 Touchez le cercle du côté où elle doit passer\u00a0!', rn_tip_hold: '👆 Touchez sur le vert, puis gardez le doigt\u00a0!', rn_tip_tip: '👆 Touchez quand elle arrive en haut\u00a0!', rn_tip_weave: '👆 Tap-tap-tap-tap entre les piquets\u00a0!', rn_res: '{name}\u00a0: {c} sur {n} parfaits', rn_m1: 'Bronze', rn_m2: 'Argent', rn_m3: 'Or', rn_new: 'Nouveau\u00a0!', rn_tip_hop: '👆 Touchez quand le cercle de chaque pierre devient vert\u00a0!', rn_tip_go: '👆 Chaque obstacle à sa façon\u00a0: suivez les cercles\u00a0!', rn_arcade: 'Sprint du chemin', rn_arcadetag: 'Arcade', ar_secs: '45 secondes', ar_go: 'Vas-y, {name}\u00a0!', ar_tip_ready: 'Prête\u00a0? Touchez pour sauter, gardez le doigt pour sauter haut, glissez vers le bas pour se baisser\u00a0!', ar_tip_ctrl: '👆 Toucher\u00a0: saut · Garder\u00a0: grand saut · 👇 Glisser vers le bas\u00a0: se baisser', ar_help_1: '30 à 60 secondes sur le chemin de la ferme, de plus en plus vite.', ar_help_2: 'Toucher\u00a0: sauter les bûches, les bottes de foin et les flaques. Garder le doigt\u00a0: un grand saut par-dessus les seaux et les bottes empilées. Glisser vers le bas (doigt posé\u00a0: elle reste baissée)\u00a0: se baisser sous les branches et le fil à linge.', ar_help_3: '10 niveaux, chacun noté sur 100, ouverts par son niveau au sprint. Chaque course le fait monter (plus à un niveau élevé, plus si elle vous aime), rapporte de l’XP à votre ferme (plus avec un bon score) et use de l’énergie. Un choc ne lui fait jamais mal.', ar_res: '{name}\u00a0: {c} sur {n} franchis', ar_newbest: 'Record\u00a0!', ar_best: 'Record\u00a0: {n}', ar_lv: 'Niveau {n}', ar_lv_s: 'Niv. {n}', ar_lvs: '10 niveaux · {n} ouverts', ar_pick_t: 'Quel niveau pour {name}\u00a0?', ar_unlocked: 'Niveau {n} débloqué\u00a0!', ar_togo: 'Encore {n} pour débloquer le niveau {m}', ar_togo10: 'Encore {n} pour réussir', ar_practice: 'Entraînement libre\u00a0: elle s’est déjà entraînée aujourd’hui, donc pas de ⚡ cette fois.', ar_note: 'Ses propres scores, sur 100. 🏆 le record de la ferme.', ar_bestw: 'son record', ar_topass: '{n} pour réussir', ar_needs: 'entraînez-la à {b}', ar_first: 'réussir le {n} d’abord', fm_title: 'Forme {n}', fm_love: '♥ Câlinez-la pour améliorer sa forme.', fm_train: '⚡ Entraînez-la pour améliorer sa forme.', fm_food: '🌾 Gardez sa mangeoire pleine et mélangez son plat préféré.', fm_treat: '🥕 Donnez une gâterie à son poulailler aujourd’hui.', fm_safe: '🛡️ Fermez sa porte la nuit (ou ayez les oies ou Biscuit).', sg_sub_day: 'Trois jeux jusqu’à 21 h. Chaque jeu une fois par catégorie : Village, Régional, National.', sg_why_taken: 'déjà fait aujourd’hui', sg_full: 'Fini pour aujourd’hui', sg_next: 'Ensuite : {cls}', sg_race: 'Course de poules', sg_course: 'Parcours d’obstacles', sg_dash: 'Sprint du chemin', sg_course_l: 'Sauts, tunnels et plus encore', sg_dash_l: 'Sauter et se baisser sur le chemin', sg_enter: 'Inscrire une poule', sg_crown_t: 'Triple couronne', sg_crown_l: 'une poule gagne les trois\u00a0: prix ×3 et son écharpe de championne', sg_crown_got: 'gagnée aujourd’hui\u00a0!', sg_sweep_t: 'Grand chelem', sg_sweep_l: 'trois poules différentes gagnent chacune un jeu\u00a0: prix ×2', sg_sweep_got: 'gagné aujourd’hui\u00a0!', sg_who: 'qui participe\u00a0?', sg_none: 'Aucune poule ne peut participer\u00a0: elle doit d’abord être Sociable. Câlinez vos poules\u00a0!', sg_mix: 'Son score sur 100\u00a0: 60\u00a0% votre jeu, 40\u00a0% sa forme.', sg_fee: 'Inscription 🪙 {c}', sg_free: 'Gratuit', sg_first: '1re 🪙 {c}', sg_riv: 'Rivales vers {n}', sg_need: 'il faut {b}, {love}', sg_why_short: 'pas encore pour elle', sg_why_coins: 'pas assez de pièces', sg_why_closed: 'le dimanche de 8 h à 21 h', sg_why_hen: 'poules sociables seulement', sg_go: 'Inscrire {name} · {cls}', sg_in: 'Elle y est déjà', sg_pick: 'Choisissez une poule', sg_res: 'Votre jeu {p} · sa forme {f}', sg_you: 'vous', sg_crown_won: 'Triple couronne pour {name}\u00a0! +{c} 🪙 et son écharpe de championne', sg_sweep_won: 'Grand chelem\u00a0! +{c} 🪙', sg_skipped: '{name} n’a pas couru\u00a0: son inscription vous est rendue.', sg_crowns: '🏆 Triple couronne ×{n}', go_back: 'Retour', rn_runs: '{n} parcours · {o} ouverts pour elle', rn_best: 'Record\u00a0: {m}', rn_opens: 'S’ouvre quand sa forme physique atteint {b}\u00a0: entraînez-la', sg_row: '{p} en {cls}', sg_p1: '1re', sg_p2: '2e', sg_p3: '3e', sg_p4: '4e', dress_l_xmas: '🎄 Noël', dress_on_s: 'L’installer', dress_off_s: 'La retirer', ar_newrec: 'Nouveau record de la ferme\u00a0!', ar_rec: 'Record de la ferme\u00a0: {n}', theme_winter_sus: 'Bureau de poste du village', themel_winter_sus: 'Un petit bureau de poste à Noël\u00a0: une devanture rouge, une horloge dans le pignon, une vitrine éclairée pleine de colis, une boîte aux lettres et le traîneau du facteur. Dans son jardin, un toboggan à colis\u00a0: on grimpe une pile de colis et on glisse par le toboggan du courrier dans un tas de lettres.', theme_winter_mar: 'Pâtisserie', themel_winter_mar: 'Une petite pâtisserie française à Noël\u00a0: une devanture vert pistache, un store rayé rose, un toit de zinc aux fenêtres rondes, une table de gâteaux avec un gâteau de Noël, des macarons et une bûche, une table de café dans la neige. Dans son jardin, une bûche de Noël géante où l’on entre pour regarder dehors.', theme_winter_ara: 'Observatoire des étoiles', themel_winter_ara: 'Un petit observatoire de pierre par une nuit d’hiver\u00a0: une coupole argentée et une lunette de cuivre tournée vers les étoiles, une bande tissée, une porte turquoise, des lanternes étoiles en papier, des constellations dorées sur le côté, un désespoir des singes illuminé. Dans son jardin, un manège des planètes pour faire des tours.', theme_winter_coc: 'Pavillon des lanternes', themel_winter_coc: 'Un petit pavillon laqué par une nuit d’hiver pleine de lanternes\u00a0: des murs rouges, un toit vert aux coins relevés dorés, une petite tour lanterne illuminée au sommet, des lanternes de papier rouges tout autour, un prunier en fleurs d’hiver. Dans son jardin, un grand tambour de fête rouge pour rebondir.', fj_hug: 'Câlin', fj_visit: 'Visiter', fj_geese_play: 'Jouer avec les oies', fj_geese_l: 'Une partie de chat', fj_geese_play_h: '{farmer} part jouer au chat avec les oies\u00a0!', dec_clean_sweep: 'Trophée du Grand chelem', decl_clean_sweep: 'Une coupe d’argent avec une petite poule dorée sur son couvercle, sur un socle orné des cocardes des trois jeux. Gagnée quand trois de vos poules remportent chacune un jeu le même dimanche\u00a0; une étoile dorée par Grand chelem, jusqu’à cinq.', sw_win_it: '🎪 À gagner avec un Grand chelem aux jeux du dimanche', sw_kept: '🏆 Gagné · {n} ★', sg_sweep_trophy: '🏆 Le trophée du Grand chelem est à vous, pour votre ferme\u00a0!', sg_sweep_star: '⭐ Une nouvelle étoile dorée sur votre trophée\u00a0: {n} ★', en_t: 'Énergie', sk_counts: 'Chaque course compte\u00a0; son énergie est la limite.', sk_both: 'Les deux comptés aujourd’hui\u00a0: les autres courses, c’est pour le plaisir.', sk_today_y: 'Compté aujourd’hui\u00a0: les autres courses, c’est pour le plaisir.', sk_today_n: 'Sa première course du jour compte pour son niveau.', sk_needs: 'à son niveau {n}', sk_done: 'Compté aujourd’hui', sk_first: 'La première du jour compte', sk_fun: 'Déjà compté aujourd’hui\u00a0: pour le plaisir', sk_up: 'Niveau {n}\u00a0!', sk_upto: 'Niveau {a} → {b}\u00a0!', rn_worn: '😴 {name} est épuisée\u00a0: elle se repose jusqu’à demain.', rn_worn_s: '😴 Épuisée jusqu’à demain', rn_low: '⚠️ Pas assez d’énergie pour toute une course', rn_low_l: '⚠️ Pas assez d’énergie pour toute une course\u00a0: elle deviendra maladroite, apprendra très peu et sera un peu fâchée.', rn_cost: '🔋 {c}\u00a0% par course', sk_next: 'Encore {n} pour le niveau {m}', sk_top: 'Niveau maximum\u00a0!', sk_love: '♥ +{n} pour son amour', sk_out: '😵 Elle n’avait plus d’énergie\u00a0: maladroite, elle a très peu appris et elle est un peu fâchée. Un câlin arrangera tout.', tr_worn: '😵 {name} est épuisée\u00a0: elle devient maladroite', ar_tip_ready_k: 'Prête\u00a0? Espace pour sauter (gardez appuyé pour sauter haut), ↓ pour se baisser\u00a0!', ar_tip_ctrl_k: 'Espace\u00a0: saut · Garder\u00a0: grand saut · ↓\u00a0: se baisser', ar_cue_duck: '👇 Glissez vers le bas pour se baisser\u00a0!', ar_cue_duck_k: '⬇️ Appuyez sur ↓ pour se baisser\u00a0!', ar_cue_big: '✋ Gardez le doigt pour un grand saut\u00a0!', ar_cue_big_k: '✋ Gardez Espace appuyé pour un grand saut\u00a0!', ar_pj: 'Réussis', sk_farm: 'Votre ferme · niveau {n}', en_low: 'Fatiguée', show_pick_t: 'Choisir une volaille', show_pick_leg: '🎀 chances de cocarde (dans les 3 premiers) · 🥇 chances de gagner', tg_f_d: '🏃 Sprint à faire aujourd’hui', tg_f_c: '🚧 Parcours à faire aujourd’hui', tg_f_e: '🔋 En forme', tg_f_none: 'Aucune poule ici pour l’instant.', fj_tab: 'Tâches', fj_tab_wear: 'Tenues', fj_cuddle: 'Câlins pour tous', fj_cuddle_n: '{n} attendent un câlin', fj_cuddle_n1: '1 attend un câlin', fj_cuddle_none: 'Tous câlinés', fj_cuddle_go: 'Câliner', fj_cuddle_went: '{farmer} part câliner tout le monde ♥ {n} oiseaux · +{xp} XP', fj_cuddle_done: 'Un câlin pour tout le monde ♥ {n} oiseaux · +{xp} XP', fj_cuddle_none_h: 'Tout le monde a eu son câlin pour l’instant.', fj_night_cuddle: 'Les câlins, ce sera demain matin\u00a0: tout le monde dort.', fj_night: 'Demain matin', fj_feed: 'Remplir les mangeoires', fj_feed_n: '{n} mangeoires à remplir', fj_feed_n1: '1 mangeoire à remplir', fj_feed_none: 'Toutes pleines', fj_feed_go: 'Remplir', fj_treat: 'Friandises pour tous', fj_worms: 'Ramasser les vers', fj_worms_n: '{n} vers à ramasser', fj_worms_go: 'Ramasser', fj_lock_s: 'Dès {n} poulaillers', fj_b_cuddle: '{n} en attente', fj_b_feed: '{n} à remplir', fj_b_treat: '{n} poulaillers', fj_b_treat1: '1 poulailler', fj_b_worms: '{n} vers', fj_s_veg: 'Potager d’abord', fj_s_done: 'Fait pour aujourd’hui', fj_s_full: 'Boîte pleine', fj_worms_none: 'Tous ramassés aujourd’hui', fj_worms_full: 'Votre boîte de vers est pleine', fj_worms_lock: 'Arrive avec la pêche', fj_worms_done: '🪱 +{n} vers dans votre boîte ({w})', fj_dog_shop: 'À la boutique : 🪙 {c}', fj_dog_see: 'Boutique', book_fish_wkd: ' · à toute heure le week-end', fj_treat_n1: '1 poulailler attend sa friandise', fj_treat_n: '{n} poulaillers attendent leur friandise', fj_treat_none: 'Tous ont eu leur friandise aujourd’hui', fj_treat_veg: 'Récoltez d’abord des légumes au potager', fj_treat_go: 'Régaler', fj_treat_done: 'Des friandises pour {n} poulaillers : plus d’œufs à venir !', fj_treat_done1: 'Une friandise pour 1 poulailler : plus d’œufs à venir !', fj_feed_some: 'En partie', fj_feed_none_h: 'Toutes les mangeoires sont pleines.', fj_feed_done: '{farmer} a rempli {n} mangeoires · −{c} pièces', fj_feed_done_g: '{farmer} a rempli {n} mangeoires avec le grain du champ de blé', fj_lock: 'Dès {n} poulaillers · vous en avez {have}', fj_dog0: 'Adopter un chien', fj_geese_get: 'Adopter les oies', fj_dog: 'Jouer avec {name}', fj_dog_l: 'Une partie de balle', fj_dog_asleep: '{name} dort', fj_play: 'Jouer', fj_geese0: 'Les oies',
    tg_tap: 'Touchez une poule pour l’entraîner. Chaque course compte\u00a0; chaque course use de l’énergie.', tr_lap: 'Tour {n} sur {m}', tr_skipped: 'Entraînement passé\u00a0: rien de compté pour {name}, pas d’énergie usée. Elle pourra réessayer plus tard.', tg_pick_t: 'Qui s’entraîne\u00a0?', tg_none: 'Aucune poule ne peut s’entraîner pour l’instant\u00a0: il faut qu’elle soit {level}. Une fois par jour chacune.',
    tr_done_s: 'Entraînée',
    cuddle_s: '♥ Câlin',
    hunt_hint: '🥚✨ {hen} a caché l’œuf d’or du jour quelque part sur votre ferme. Saurez-vous le trouver ?', hunt_found: '✨ Vous avez trouvé l’œuf d’or de {hen} ! +{c} pièces, +{x} XP',
    hunt_streak: '{n} jours de suite', hunt_total: 'œufs d’or trouvés : {n}', hunt_lv_t: 'Nouveau : un œuf d’or à trouver chaque jour', hunt_lv_b: 'Chaque jour, une de vos poules cache un œuf d’or quelque part sur votre ferme. Trouvez-le pour des pièces et de l’XP, davantage chaque jour de suite.',
    // le potager (7 nov. 2026)
    garden_title: 'Votre potager', garden_how: 'Semez un carré pour quelques pièces et récoltez-le quand il est mûr : les carottes poussent le plus vite, les citrouilles le plus lentement. Vos oiseaux en raffolent, et les villageois en demandent aussi.',
    crop_carrot: 'Carottes', garden_wild: 'Potager · à partir du niveau {n}', fav_t: 'Leur préféré : {crop}', fav_how: 'Mélangez 3 {crop} à leur grain : pendant 3 jours, un œuf de plus par jour chacune.', fav_btn: 'Mélanger · 3 {crop}', fav_have: 'Dans votre garde-manger : {n}', fav_on: 'Leur mélange préféré, encore {t} : un œuf de plus par jour chacune.', fav_lock: '{crop} : à partir du niveau {l}.', fav_done: '{farmer} ajoute les {crop} · un œuf de plus par jour chacune, pendant 3 jours', crop_lettuce: 'Laitues', crop_l_lettuce: 'laitues', ord_lettuce: 'Laitues', treat_lettuce: 'Un œuf de plus de chaque poule, peu après.', crop_peas: 'Petits pois', crop_l_peas: 'petits pois', ord_peas: 'Petits pois', treat_peas: 'Un œuf de plus de chaque poule, et un peu d’expérience pour chaque oiseau.', crop_corn: 'Maïs doux', crop_l_corn: 'épis de maïs', ord_corn: 'Maïs doux', treat_corn: 'Un œuf de plus de chaque poule, et un peu d’expérience pour chaque oiseau.', crop_beet: 'Betteraves', crop_l_beet: 'betteraves', ord_beet: 'Betteraves', treat_beet: 'Un œuf de plus de chaque poule, et un peu d’expérience pour chaque oiseau.', crop_sunf: 'Graines de tournesol', crop_l_sunf: 'graines de tournesol', ord_sunf: 'Graines de tournesol', treat_sunf: 'Deux œufs de plus de chaque poule, et un peu d’expérience pour chaque oiseau.', crop_next: 'Ensuite : {crop} au niveau {l}', crop_straw: 'Fraises', crop_pump: 'Citrouilles', bed_n: 'Carré {n}', bed_empty: 'Prêt à semer. Qu’allons-nous faire pousser ?', bed_sow: '{c} pièces · {t}',
    bed_sown: 'Tout juste semé : les premières pousses bientôt.', bed_shoots: 'Les premières petites pousses.', bed_growing: 'Ça pousse bien.', bed_ripe: 'Mûr ! {n} à récolter.', bed_pick: 'Récolter',
    basket_title: 'Votre panier', basket_how: 'Touchez un de vos oiseaux pour offrir une friandise à son poulailler. Les commandes du village se servent aussi dans votre panier.', garden_move: 'Déplacer le potager',
    garden_sowing: '{farmer} va semer les {crop}', garden_sowed: '{e} {crop} semées · −{c} pièces. Mûres dans {t}.', garden_broke: 'Pas encore assez de pièces pour les graines',
    garden_picking: '{farmer} va récolter les {crop}', garden_picked: '{e} +{n} {crop} dans votre garde-manger · +{xp} XP', garden_part: '{e} +{n} {crop} dans votre panier (il en est plein maintenant) · +{xp} XP',
    garden_full: 'Plus de place pour les {crop} dans votre garde-manger. Vendez-en, ou gardez-les pour une commande.', crop_l_carrot: 'carottes', crop_l_straw: 'fraises', crop_l_pump: 'citrouilles',
    bub_pick: 'Récolter', bub_plant: 'Semer', garden_lv_t: 'Nouveau : votre potager', garden_lv_b: 'Près de la ferme : faites pousser carottes, fraises et citrouilles. Des friandises que vos oiseaux adorent, et les villageois vous en demanderont.',
    treat_btn: '🍓 Une friandise pour le poulailler', treat_title: 'Une friandise pour {coop}', treat_body: 'Quelque chose du potager ! Une friandise par jour pour chaque poulailler.',
    treat_carrot: 'Un œuf de plus de chaque poule, peu après.', treat_straw: 'Un œuf de plus de chaque poule, et un peu d’expérience pour chaque oiseau.', treat_pump: 'Deux œufs de plus de chaque poule, et un peu d’expérience pour chaque oiseau.',
    treat_have: 'Il en faut {need} · dans votre panier : {n}', treat_give: 'L’offrir', treat_none: 'Rien dans votre panier pour l’instant : faites-en pousser dans votre potager.',
    treat_had: '🍓 Ils ont eu leur friandise aujourd’hui. Une autre demain !', treat_given: '{farmer} leur apporte une friandise · des œufs en plus bientôt', treat_given_x: '{farmer} leur apporte une friandise · des œufs en plus bientôt, et un peu d’expérience pour chaque oiseau',
    ord_carrot: 'Carottes', ord_straw: 'Fraises', ord_pump: 'Citrouilles', ord_veg_have: '(dans votre garde-manger\u00a0: {n})', ord_sub_veg: 'Tout vient de votre garde-manger.',
    away_garden: 'Votre potager est prêt à être récolté', away_garden1: 'Un carré du potager est prêt', garden_aria: 'Le potager',
    // commandes du village (7 nov. 2026)
    ord_q: '« {l} »', ord_title: 'Commandes du village', ord_sub: 'Les villageois demandent un panier. Remplissez-le et livrez-le contre des pièces.',
    ord_eggs: 'Œufs', ord_apple: 'Œufs du pommier', ord_apple_how: '🍎 Touchez un œuf du pommier sous l’arbre', apple_egg_order: '🍎 Un œuf du pommier mis de côté pour {name} · +{xp} XP', ord_fish: 'Poissons', ord_honey: 'Pots de miel', ord_grain: 'Grain', ord_grain_have: '(dans votre garde-manger\u00a0: {n})',
    ord_pay: '{c} pièces · {x} XP', ord_surprise: '🎁 Une surprise dedans !', ord_deliver: 'Livrer le panier', ord_mix: 'Panier garni · payé moitié plus', ord_decline: 'Pas celle-ci',
    ord_none: 'Pas de commande pour l’instant.', ord_next: 'La prochaine arrive dans {t}.', ord_ready: '🧺 Le panier pour {name} est prêt : touchez l’étal pour le livrer', ord_readyb: 'Prêt !',
    ord_new: '📜 Une nouvelle commande à préparer pour {name}', ord_new2: '📜 {n} nouvelles commandes du village : touchez le panier', ord_set: '🧺 {n} pour {name}', ord_fish_set: 'Mis de côté pour {name} 🧺',
    ord_done: 'Panier livré pour {name} : +{c} pièces, +{x} XP', ord_sp_worms: '🎁 Surprise : une boîte de {n} vers !', ord_sp_grain: '🎁 Surprise : un sac de grain (+{n}) !', ord_sp_coins: '🎁 Surprise : {c} pièces de plus !',
    ord_declined: 'Refusée : ce qui était mis de côté est vendu · +{c} pièces', ord_declined0: 'Refusée : une autre commande viendra',
    ord_lv_t: 'Nouveau : les commandes du village', ord_lv_b: 'Les villageois demandent des paniers d’œufs, de poissons, de miel ou de grain, et paient bien : touchez l’étal près de la ferme.',
    ord_aria: 'Commandes du village', ord_stall: 'L’étal de la ferme', ord_on_way: '{farmer} porte le panier à l’étal',
    vil_potts: 'Mme Potts', vil_potts_s: 'Mme Potts', vil_potts_r: 'la boulangère', vil_potts_l: 'Pour mes gâteaux, s’il vous plaît !',
    vil_finch: 'M. Finch', vil_finch_s: 'M. Finch', vil_finch_r: 'l’animalerie', vil_finch_l: 'De quoi garnir le grand aquarium de ma vitrine.',
    vil_lily: 'Lily', vil_lily_s: 'Lily', vil_lily_r: 'le salon de thé', vil_lily_l: 'Mes scones méritent ce qu’il y a de mieux !',
    vil_tom: 'Le vieux Tom', vil_tom_s: 'le vieux Tom', vil_tom_r: 'le meunier', vil_tom_l: 'Mon moulin est resté bien calme cette semaine.',
    vil_amara: 'Dr Amara', vil_amara_s: 'la docteure Amara', vil_amara_r: 'la vétérinaire', vil_amara_l: 'Un régal pour moi, et un pour ma chatte Praline.',
    vil_clara: 'Mlle Clara', vil_clara_s: 'Mlle Clara', vil_clara_r: 'l’école du village', vil_clara_l: 'Vendredi, c’est l’atelier cuisine !',
    vil_marco: 'Marco', vil_marco_s: 'Marco', vil_marco_r: 'le café', vil_marco_l: 'Mes petits-déjeuners sont célèbres grâce à vous.',
    vil_fete: 'La fête', vil_fete_s: 'la fête', vil_fete_r: 'le comité du village', vil_fete_l: 'Des lots pour la tombola, s’il vous plaît !',
    fish_tin: 'Une boîte de {n} vers', fish_tin_buy: 'Acheter · {c} pièces', fish_tin_bought: '{n} vers dans la boîte · −{c} pièces',
    fish_going: '{farmer} part au ponton', fish_night: '{farmer} dort : la pêche, ce sera demain matin', fish_busy: '{farmer} est occupé : réessayez dans un instant',
    fish_cast: 'Touchez l’eau pour lancer', fish_wait: 'Surveillez le bouchon…', fish_pull: '💪 Il est costaud\u00a0! Touchez encore dans le vert', fish_bite: 'Touchez quand le curseur est dans le vert\u00a0!', fish_soon: 'Pas encore\u00a0: attendez que ça morde',
    fish_missed: 'Il est parti avec le ver', fish_reel: 'Maintenez pour remonter. Gardez la ligne dans le vert',
    fish_snap: 'Trop fort : la ligne a cassé et il s’est sauvé', fish_slip: 'Laissé seul, il s’est sauvé', fish_stop: 'Arrêter de pêcher', fish_keep: 'Continuer', fish_stop1: 'Arrêter',
    busy_cuddle: '{farmer} fait un câlin à {name}.', busy_worms: '{farmer} ramasse les vers de {name}.', busy_fill: '{farmer} remplit une mangeoire.',
    busy_treat: '{farmer} apporte une friandise à un poulailler.', busy_fish: '{farmer} est à la pêche.', busy_geese: '{farmer} rend visite aux oies.',
    busy_sow: '{farmer} sème le blé.', busy_harvest: '{farmer} récolte le blé.', busy_honey: '{farmer} récolte le miel.',
    busy_garden: '{farmer} est au potager.', busy_order: '{farmer} porte un panier à l’étal.', busy_cheer: '{farmer} dit au revoir aux jeunes.',
    busy_fox: '{farmer} chasse Rusty.', busy_work: '{farmer} est occupé.', busy_wait: 'Demandez autre chose\u00a0: ce sera fait ensuite (3 tâches au plus).',
    busy_wait_fish: 'Demandez une autre tâche et la canne sera posée pour la faire.',
    next_list: 'Ensuite\u00a0: {list}.', next_added: 'Ajouté à la liste de {farmer} ({n})\u00a0: {job}.', next_full: 'La liste de {farmer} est pleine\u00a0: {n} tâches en attente.', next_already: 'Déjà sur la liste de {farmer}.',
    // (a hen on her eggs, looked after; her chicks born: 27 Dec 2026)
    brood_t: '{name} couve {n} œufs\u00a0!', brood_when: 'Ils éclosent dans environ {when}.', brood_way: 'Elle couve une journée|Occupez-vous d’elle|Les petits naissent|Puis des pièces', brood_care: 'S’occuper de {name}', brood_gain: 'Occupez-vous d’elle\u00a0: ses petits naîtront plus beaux et se vendront plus cher.', brood_done: 'Elle est bien chouchoutée\u00a0! Ses petits naîtront plus beaux et se vendront plus cher.', brood_see: 'La voir', born_t: '{name} est maman\u00a0!', born_b: '{n} petits sont nés, des œufs qu’elle couvait.', born_way: 'Elle a couvé ses œufs|Ils ont éclos|Ils grandissent|Puis des pièces', born_care: 'Vous avez pris soin d’elle\u00a0: ils sont nés plus beaux et se vendront plus cher.', born_tip: 'La prochaine fois, occupez-vous d’elle pendant qu’elle couve\u00a0: ils naîtront plus beaux.', born_ts: '{n} petits sont nés\u00a0!', born_cares: 'Mamans chouchoutées\u00a0: leurs petits naissent plus beaux et se vendent plus cher.', congrats_subs: '{n} petits ont grandi', congrats_aways: 'Pendant votre absence, {n} petits ont grandi', born_see: 'Les voir', care_go: '{farmer} va s’occuper de {name} · +{xp} XP', care_got: '{name} est bien chouchoutée · +{xp} XP', care_short: 'S’occuper d’elle', care_ok: 'Chouchoutée', next_care: 'une visite à {name} sur ses œufs', busy_care: '{farmer} s’occupe de {name}.', away_brood: '{name} couve {n} œufs', away_growns: '{n} petits ont grandi', away_broods: '{n} poules couvent leurs œufs', away_hatcheds: '{n} petits ont éclos', away_feeds: '{n} mangeoires sont vides', away_feed_lows: '{n} mangeoires sont presque vides', care_go_all: '{farmer} va s’occuper de {n} poules · +{xp} XP', care_short_all: 'S’occuper de toutes', congrats_care: 'Vous avez pris soin de leur maman\u00a0: +{c} pièces',
    gate_shut: '{coop}\u00a0: porte bloquée. Déplacez un peu le poulailler.',
    next_dog: 'un jeu avec {name}', busy_dog: '{farmer} joue avec {name}.', next_band: 'un air de violon', busy_band: '{farmer} joue un air de violon.',
    visit_soon: '{farmer} sera là dès que possible', next_hugall: 'un câlin pour tout le monde', next_cuddle: 'un câlin pour {name}', next_worms: 'les vers de {name}', next_fill: 'une mangeoire', next_treat: 'une friandise', next_fish: 'la pêche', next_geese: 'les oies',
    next_sow: 'semer le blé', next_harvest: 'la moisson', next_honey: 'le miel', next_garden: 'le potager', next_order: 'un panier pour l’étal',
    fish_casting: 'On lance…', pay_buy: 'Ou tout de suite · {p}', pay_all: 'Les {n} bâtiments d’hiver · {p}', pay_all_s: 'Les {n} · {p}', pay_restore: 'Restaurer les achats', pay_done: '❄️ {name} : c’est à vous. Merci !', pay_all_done: '❄️ Les {n} bâtiments d’hiver sont à vous. Merci\u00a0! Installez chacun depuis la fiche de son poulailler.', wt_t: '❄️ Merci\u00a0!', wt_l: 'Les {n} bâtiments d’hiver sont à vous.', wt_q: 'Vos poulaillers emménagent maintenant\u00a0?', wt_all: '❄️ Tous emménagent', wt_one: '❄️ Emménager', wt_pick: 'Ou touchez ceux que vous voulez.', wt_go: '❄️ Emménager · {n}', wt_none: 'Chaque poulailler peut emménager depuis sa fiche, quand vous voulez.', wt_ok: 'OK', theme_all_in: '❄️ {n} poulaillers ont emménagé dans leur bâtiment d’hiver\u00a0!', theme_all_room: '{names}\u00a0: pas encore, il faut plus de place. Déplacez son poulailler vers un endroit plus dégagé, puis emménagez depuis sa fiche.', theme_all_busy: '{names}\u00a0: pas encore, {farmer} est dans l’enclos. Emménagez depuis sa fiche dans un instant.', pay_wait: 'En attente d’approbation. Il sera à vous dès qu’elle arrive.', pay_fail: 'L’achat n’a pas abouti. Rien n’a été payé.', pay_back: 'Achats restaurés.', pay_none: 'Aucun achat à restaurer.', pay_note: 'Acheté avec de l’argent : gardé sur votre compte Apple, sur chaque iPhone où vous jouez.', pay_busy: 'Un instant…', pay_trio: '✨ {names} sont arrivés : ils attendent dans le panier près du feu, dans votre Livre des races. Posez leur Pagode depuis là', pay_trios: '✨ Vos {n} nouveaux trios sont arrivés : ils attendent dans le panier près du feu, dans votre Livre des races. Posez leurs Pagodes depuis là', pay_coins: '🪙 +{n} pièces. Merci !', theme_winter_call: 'Cabane de pêche sur glace', themel_winter_call: 'Une cabane de pêche rouge sur son radeau, de la neige sur le toit, une canne posée au-dessus de l’eau et des petits poissons qui sèchent. Tout le jardin est un lac gelé, avec des trous de pêche et leurs fanions, de l’eau libre autour de la cabane et un bouchon de pêche géant qu’ils poussent du bec. Sur la glace, une pierre de curling qu’ils poussent d’une cible à l’autre, et de longues glissades sur le ventre.', theme_winter_pol: 'Boule à neige', themel_winter_pol: 'Une boule à neige géante\u00a0: un socle de bois verni avec sa clé à remonter et, sous le verre, un minuscule village où il neige sans fin. Dans son jardin, une boule de neige à pousser qui grossit en roulant, jusqu’à éclater.', theme_winter_aya: 'Sauna tonneau', themel_winter_aya: 'Un grand tonneau de cèdre couché, de la neige dessus et de la vapeur à la cheminée, des serviettes sur la barre. Dans son jardin, une source chaude où se prélasser, dans un nuage de vapeur.', theme_winter_pea: 'Manège d’hiver', themel_winter_pea: 'Une maison-manège de fête foraine sous un grand chapiteau rouge et blanc, de l’or partout, une ampoule à chaque pointe. Dans son jardin, un manège qui tourne en musique, un jeu de force avec sa cloche à faire sonner et un miroir de glace où le paon s’admire.', theme_winter_bra: 'Gare du téléphérique', themel_winter_bra: 'Une gare de montagne\u00a0: du béton et du bleu canard sous un toit relevé couvert de neige, la grande roue qui tourne, une cabine rouge qui arrive sur ses câbles. Dans son jardin, un télésiège qui emporte une poule au-dessus de la neige et la ramène.', theme_winter_leg: 'Fabrique de jouets du Père Noël', themel_winter_leg: 'Une haute fabrique de jouets\u00a0: une tour d’horloge à flèche bleue, une cheminée tordue, un toit en dents de scie aux verrières éclairées et un toboggan jaune d’où glissent les cadeaux. Dans son jardin, un petit train pour faire des tours, parfois à deux copines, et le traîneau du Père Noël rempli de neige pour se baigner.', theme_winter_sil: 'Palais de glace', themel_winter_sil: 'Un petit palais taillé dans la glace bleue\u00a0: des tourelles sous des flèches de cristal, des fenêtres éclairées, un flocon tout en haut. Dans son jardin, un toboggan de glace pour filer dans un tas de neige, un bassin gelé et de la neige ratissée pour se baigner.', theme_winter_orp: 'Maison en pain d’épices', themel_winter_orp: 'Une maisonnette en pain d’épices\u00a0: un toit de glaçage couvert de bonbons, des sucres d’orge, des sucettes. Dans son jardin, un tourniquet à la menthe, une boule de gomme pour rebondir et une tasse géante de chocolat chaud pour se baigner.', theme_room: 'Il vient avec un jardin Luxe, qui demande plus de place ici\u00a0: déplacez d’abord le poulailler vers un endroit plus dégagé.', theme_own: 'Son propre poulailler\u00a0: {look}.', theme_winter: 'Hiver', theme_winter_rir: 'Chalet des neiges', themel_winter_rir: 'Un petit chalet alpin sous la neige\u00a0: des glaçons, un balcon à cœurs rouges, un bonhomme de neige au jardin. De la neige au sol qui garde leurs empreintes, une flaque gelée pour glisser et un igloo d’où pointer le bec.', theme_t: 'Bâtiments à thème', theme_buy: '{name} · {c} pièces', theme_broke: '{name} · {c} pièces (pas encore assez)', theme_on: 'Emménager\u00a0: {name}', theme_off: 'Revenir à son poulailler', theme_wears: 'Elles vivent ici\u00a0: {name}.', theme_when_winter: 'En boutique l’hiver.', theme_bought: '❄️ {name}\u00a0: à vous · −{c} pièces', theme_done: '{coop} a emménagé\u00a0: {name}.', theme_gone: '{coop} a retrouvé son poulailler.', theme_note: 'Un bâtiment à thème est un poulailler Luxe tant qu’elles y vivent\u00a0: le grand jardin et ses jeux, et les œufs, les poussins et les câlins d’un poulailler Luxe. De retour dans son poulailler, il a l’allure que vous aviez atteinte. À vous une fois acheté\u00a0: changez quand vous voulez.', star_next: '{n} / 100 vers la prochaine étoile', star_toast: '{name} a {n} étoiles\u00a0!', star_toast1: '{name} a sa première étoile\u00a0!', star_eggs: 'Ses œufs valent maintenant {p} pièces', star_kids: 'De meilleurs poussins désormais', mile_ready: '🏅 {name}\u00a0: objectif atteint\u00a0! +{c} pièces vous attendent dans votre Livre.', mile_ready_n: '🏅 {n} objectifs atteints\u00a0! Leurs récompenses vous attendent dans votre Livre.', mile_love_seen: '💞 Vous les avez vus\u00a0! Un objectif secret\u00a0: +{c} pièces et un souvenir vous attendent dans votre Livre.', catch_pantry1: '🐟 1 poisson dans votre garde-manger', catch_pantry: '🐟 {n} poissons dans votre garde-manger', dock_pantry: '🐟 Poissons au garde-manger\u00a0: {n} sur {max}', wheat2_title: 'Votre deuxième champ de blé', wheat2_more_t: 'Un deuxième champ de blé', wheat2_more: 'Ajouter ce champ · {c} pièces', wheat2_more_broke: 'Ajouter ce champ · {c} pièces (pas encore assez)', wheat2_bought: '🌾 Votre deuxième champ de blé est prêt à semer · −{c} pièces. Déplacez-le depuis sa fiche si vous voulez.', bed_more_t: 'Carré {n} : un nouveau', bed_more: 'Ajouter ce carré · {c} pièces', bed_more_broke: 'Ajouter ce carré · {c} pièces (pas encore assez)', bed_more_lv: 'À partir du niveau {l}, pour {c} pièces.', bed_bought: '🟫 Le carré {n} est à vous · −{c} pièces. Semez-le quand vous voulez.', bed_bought_moved: '🟫 Le carré {n} est à vous · −{c} pièces. Le potager s’est un peu déplacé pour loger sa deuxième rangée.', bed_noroom: 'Pas la place ici pour une deuxième rangée de carrés\u00a0: déplacez d’abord le potager vers un endroit plus dégagé.', garden_all: 'Voir tous les carrés', replay_bad: 'Rusty a pris {n} œufs cette nuit · Voir', replay_bad1: 'Rusty a pris un œuf cette nuit · Voir', apple_wait: '🍎 Plus de place pour le pommier à côté du nouvel enclos\u00a0: il attend dans son bac et reviendra tout seul dès que le poulailler aura de la place sur le côté (déplacez-le pour lui en donner).', book_coop_wait: 'Un poulailler vous attend\u00a0: {breed}', book_see: 'Voir', coop_waits: '🏠 Un nouveau poulailler vous attend dans votre Livre\u00a0: installez-le quand vous voulez.', cuddle_all_done: 'Un câlin pour tout le monde ici ♥ +{xp} XP', sound_test: 'Tester le son', sound_test_ok: 'Deux notes viennent de jouer, puis un bruit de la ferme et l’une de vos poules. Si vous n’avez pas entendu les notes, montez le volume avec les boutons sur le côté, le jeu ouvert.', sound_test_wait: 'Le son se réveille\u00a0: touchez encore une fois.', sound_test_none: 'Cet appareil ne donne pas de son au jeu.', nav_book: 'Livre', nav_coops: 'Poulaillers', nav_orders: 'Commandes', nav_jobs: 'Tâches', nav_shows: 'Concours', move_snapped: 'Déplacé un peu, là où il a la place de s’agrandir.', coop_inside: 'Regarder à l’intérieur', eggs_pantry_f1: '🥚 1 œuf tout frais dans votre garde-manger · +{xp} XP', eggs_pantry_f: '🥚 {n} œufs dans votre garde-manger, dont {f} tout frais · +{xp} XP',
    pantry_btn: 'Garde-manger', pantry_title: 'Votre garde-manger', pantry_sub: 'Tout ce que vous récoltez est gardé ici. Vendez quand vous voulez, ou gardez pour les commandes du village.', pantry_orders: '🧺 {n} gardés pour les commandes', pantry_sell: 'Vendre {n} · +{c} pièces', pantry_sell_kept: 'Vendre quand même · +{c} pièces', pantry_grow: 'Vos étagères s’agrandissent quand votre ferme monte de niveau.', pantry_sold: 'Vendu\u00a0: {n} · +{c} pièces', pantry_empty: 'Vide', pantry_full: 'Plein', eggs_pantry1: '🥚 1 œuf dans votre garde-manger · +{xp} XP', eggs_pantry: '🥚 {n} œufs dans votre garde-manger · +{xp} XP', pantry_over: '🧺 Garde-manger plein, vendu\u00a0: {n} {e} → +{c} 🪙', honey_pantry1: '🍯 1 pot de miel dans votre garde-manger', honey_pantry: '🍯 {n} pots de miel dans votre garde-manger', pantry_grain: 'Vos mangeoires utilisent d’abord ce grain.', pantry_big_t: 'Étagères plus grandes', pantry_big_d: 'Moitié plus de place sur chaque étagère.', pantry_big_on: 'Étagères plus grandes\u00a0: à vous ✓', pantry_first: 'Vos œufs attendent ici. Touchez Vendre pour les changer en pièces.',
    shop_btn: 'Boutique',
    hist_more: 'En savoir plus',
    hist_less: 'Réduire',
    hist_rir: 'Créée vers 1850 dans le Rhode Island et le Massachusetts, aux États-Unis, à partir de poules de ferme locales et d’oiseaux venus d’Asie par bateau. Robuste et fiable, elle est devenue l’une des pondeuses les plus aimées du monde et l’oiseau emblème du Rhode Island.',
    hist_orp: 'Créée en 1886 par William Cook dans le village d’Orpington, dans le Kent, en Angleterre. Il voulait une poule qui ponde bien et qui soit belle aussi. Grandes, toutes rondes et douces, les Orpington ont vite conquis le monde entier.',
    hist_sil: 'Une race très ancienne venue d’Asie, sans doute de Chine. Au XIIIe siècle, le voyageur Marco Polo parlait de poules au «\u00a0poil comme celui des chats\u00a0». Sous leur duvet, les Soies ont la peau sombre et cinq doigts à chaque patte, et ce sont des mères dévouées.',
    hist_aya: 'Elle vient de l’île de Java, en Indonésie, où «\u00a0ayam\u00a0» veut simplement dire poulet. Elle est noire de partout\u00a0: plumes, bec, peau et même les os. À Java, on dit depuis longtemps qu’elle porte bonheur.',
    hist_coc: 'Elle vient de Chine, où on l’appelait la poule de Shanghai\u00a0; arrivée en Angleterre dans les années 1840, elle y a lancé une vraie folie des poules. Une grosse boule de plumes douces jusqu’aux doigts\u00a0; la poule perdrix est finement crayonnée, chaque plume cerclée de noir.',
    hist_ara: 'Elle vient du sud du Chili, où le peuple mapuche élevait des poules aux œufs bleus. Sa cousine anglaise garde sa queue, avec des touffes de plumes sur les joues et une barbe\u00a0; la lavande est d’un gris doux et uniforme, à peine lilas.',
    hist_mar: 'Elle vient de la petite ville de Marans, près de La Rochelle, dans l’ouest de la France, où elle a été sélectionnée il y a plus de cent ans. Célèbre pour ses œufs très foncés, brun chocolat\u00a0; la noir cuivré est noire aux reflets verts, le cou cuivré.',
    hist_sus: 'Elle vient du comté de Sussex, dans le sud de l’Angleterre, où on l’élève depuis plus de cent ans. Une poule calme et familière, bonne pondeuse\u00a0; la tachetée est acajou foncé, chaque plume terminée de blanc.',
    hist_call: 'Un tout petit canard élevé aux Pays-Bas, sans doute à partir d’oiseaux venus d’Asie. Les chasseurs se servaient autrefois de son cri fort et clair pour attirer les canards sauvages\u00a0: c’est de là que vient son nom de canard d’appel. Aujourd’hui, on l’élève pour son charme.',
    hist_leg: 'Elle vient de Toscane, en Italie. Son nom est celui du port de Livourne, «\u00a0Leghorn\u00a0» en anglais, d’où elle embarquait pour l’Amérique au XIXe siècle. Légère et vive, c’est une championne des œufs blancs.',
    hist_pol: 'Malgré son nom, la Polonaise (ou Padoue) vient sans doute des Pays-Bas, où on la voit sur des tableaux du XVIIe siècle. Son nom viendrait d’un vieux mot néerlandais pour «\u00a0tête\u00a0», à cause de sa superbe huppe.',
    hist_bra: 'Créée aux États-Unis dans les années 1840 à partir de très grands oiseaux venus de Shanghai, en Chine, elle porte le nom du fleuve Brahmapoutre. En 1852, quelques-unes furent offertes à la reine Victoria. Immense mais douce, on l’appelle la «\u00a0reine des poules\u00a0».',
    hist_pea: 'Le paon bleu vient d’Inde et du Sri Lanka\u00a0; c’est l’oiseau national de l’Inde. On élève des paons dans les jardins depuis plus de deux mille ans. Seul le mâle porte la grande traîne, qu’il déploie en roue pour séduire les paonnes.',
    catch_want: '🧺 Pour une commande', catch_orders: 'Les commandes du village demandent encore {n} poissons. Gardez ceux qui sont marqués.', catch_orders1: 'Une commande du village demande encore 1 poisson. Gardez celui qui est marqué.', catch_orders0: 'Aucune commande ne demande de poisson pour l’instant.',
    mile_tab: 'Objectifs', mile_sub: 'Souvenirs sur votre étagère\u00a0: {n} sur {all}', mile_collect: 'Récupérer · +{c} pièces', mile_got: '🏅 {name}\u00a0: +{c} pièces, +{xp} XP', mile_keep: '🏅 {name}\u00a0: +{c} pièces, +{xp} XP, et un souvenir pour votre étagère\u00a0!', mile_all: 'Terminé ✓', mile_secret: '???', mile_secret_d: 'Un secret de l’étang. Ouvrez l’œil…', mile_shelf: 'Vos souvenirs', mile_fish: 'Pêche', mile_fish_d: 'Poissons différents pêchés', mile_friends: 'Meilleurs amis', mile_friends_d: 'Volailles devenues vos meilleures amies', mile_chicks: 'Nurserie', mile_chicks_d: 'Poussins élevés', mile_gold: 'Œufs d’or', mile_gold_d: 'Œufs d’or trouvés', mile_eggs: 'Panier d’œufs', mile_eggs_d: 'Œufs ramassés', mile_wheat: 'Moisson', mile_wheat_d: 'Récoltes de blé', mile_veg: 'Potager', mile_veg_d: 'Légumes récoltés', mile_orders: 'Ami du village', mile_orders_d: 'Commandes livrées', mile_ros: 'Star des concours', mile_ros_d: 'Cocardes gagnées', mile_night: 'Bonne nuit', mile_night_d: 'Tournées du soir faites', mile_coins: 'Bas de laine', mile_coins_d: 'Pièces gagnées', mile_foxfirst: 'Un visiteur dans la nuit', mile_foxfirst_d: 'La première visite de Rusty', mile_foxin: 'Oups\u00a0!', mile_foxin_d: 'Rusty a eu les œufs', mile_rusty: 'À l’épreuve du renard', mile_rusty_d: 'Nuits où Rusty est reparti bredouille', mile_love: 'Amour à l’étang', mile_love_d: 'Vous avez vu le saumon et la petite grenouille', gn_btn: 'Bonne nuit', gn_done: 'Bonne nuit, tout le monde\u00a0! Toutes les portes seront fermées pour la nuit · +{c} pièces · +{xp} XP', dawn_worms: '🪱 {n} vers trouvés ce matin', job_claim_all: 'Tout récupérer', jobs_bonus: 'Les trois tâches faites\u00a0: +{n} vers 🪱', jobs_note2: 'Finissez les trois pour gagner {n} vers.', cuddle_all: '♥ Câliner tout le monde ici', cuddle_all_go: '{farmer} part câliner tout le monde ici ♥ +{xp} XP', cuddle_all_none: 'Tout le monde ici a eu son câlin pour l’instant.', cuddle_all_wait: 'Tout le monde ici a eu son câlin. Le prochain dans {when}.',
    fish_try2: 'Raté\u00a0! Encore 2 essais', fish_try1: 'Raté\u00a0! Dernier essai', find_farmer: 'Trouver {farmer}', find_home: '{farmer} est à la maison', fish_again: 'Il a lâché… il va mordre de nouveau', fish_watch: 'Attendez que ça morde…', fish_nibble: 'Ça mordille… pas encore !',
    fish_r_hold: 'Gardez le doigt appuyé pour remonter', fish_r_good: 'Bravo\u00a0! Il arrive…', fish_r_ease: 'Il tire\u00a0! Relâchez un instant',
    fish_r_slack: 'Trop mou ! Appuyez de nouveau',
    fhelp_title: 'Comment pêcher', fhelp_1t: '1. Lancer', fhelp_1: 'Touchez l’eau.',
    fhelp_2t: '2. Attendre que ça morde', fhelp_2: 'Surveillez le bouchon jusqu’à ce qu’il plonge.',
    fhelp_3t: '3. Toucher dans le vert', fhelp_3: 'Touchez quand le curseur est dans le vert. Vous avez 3 essais.',
    fhelp_slack: 'Mou : appuyez', fhelp_good: 'Bleu\u00a0: appuyez', fhelp_tight: 'Rouge\u00a0: relâchez', fhelp_first: 'Votre première prise sera facile.', fhelp_ok: 'Compris !',
    fish_size: '{cm} cm', fish_first: 'Un nouveau poisson pour votre livre !', fish_best: 'Votre plus beau !', fish_xp: '+{xp} XP',
    fish_sold: 'Direction l’animalerie du village, en pleine forme · +{c} pièces',
    fish_photo_big_bertha: 'Sa photo pour votre livre, puis elle retourne dans l’étang. Le journal du village achète votre photo · +{c} pièces',
    fish_photo_old_snapjaw: 'Sa photo pour votre livre, puis il retourne dans la rivière. Le journal du village achète votre photo · +{c} pièces',
    fish_caught_n: 'Pêché {n} fois', fish_caught_1: 'Pêché une fois', fish_tap_dock: 'L’étang',
    fill_btn: 'La remplir · {c} pièces', fill_part: 'Remplir ce que vous pouvez · {c} pièces', fill_scraps: 'Des restes de cuisine (gratuit)', fill_full: 'Elle est pleine', fill_broke: 'Vendez d’abord quelques œufs',
    filled: 'Mangeoire remplie · −{c} pièces', filled_scraps: 'Des restes de cuisine dans la mangeoire : de quoi tenir quelques heures.',
    farmer_feed: '{farmer} arrive avec le grain · −{c} pièces', farmer_feed_g: '{farmer} arrive avec votre grain', filled_g: 'Mangeoire remplie avec votre grain', farmer_scraps: '{farmer} arrive avec des restes de cuisine',
    bub_low: 'Presque vide', bub_empty: 'Mangeoire vide',
    broody: '{name} est devenue couveuse : elle couve {n} œufs.',
    hatched: '{n} poussins sont nés ! {name} est maman.',
    hatched_duck: '{n} canetons sont nés ! {name} est maman.', raising_duck: 'Élève {n} canetons : jeunes canes et canards dans environ {when}.',
    raising_y_duck: 'Élève {n} jeunes canes et canards : ils partent pour une nouvelle ferme dans environ {when}.', no_lay_brood_duck: 'Elle ne pond pas d’œufs à vendre tant qu’elle s’occupe de ses canetons.',
    duckling: 'Caneton', chick_of_duck: '{breed} · caneton de {name}', chick_grows_duck: 'Jeune cane ou jeune canard dans environ {when}.', chick_soon_duck: 'Bientôt une jeune cane ou un jeune canard !',
    young_h_duck: 'Jeune cane', young_r_duck: 'Jeune canard', turned_duck: 'Les canetons de {name} deviennent de jeunes canes et canards !',
    congrats_exp_duck: '{mum} et {dad} gagnent de l’expérience : leurs prochains canetons seront encore meilleurs.', congrats_exp1_duck: '{mum} gagne de l’expérience : ses prochains canetons seront encore meilleurs.',
    away_hatched_duck: '{name} a fait éclore {n} canetons', away_grown_duck: 'Les canetons de {name} ont grandi',
    hatched_pea: '{n} paonneaux sont nés ! {name} est maman.', raising_pea: 'Élève {n} paonneaux : jeunes paonnes et jeunes paons dans environ {when}.',
    raising_y_pea: 'Élève {n} jeunes paonnes et jeunes paons : ils partent pour une nouvelle ferme dans environ {when}.', no_lay_brood_pea: 'Elle ne pond pas d’œufs à vendre tant qu’elle s’occupe de ses paonneaux.',
    peachick: 'Paonneau', chick_of_pea: '{breed} · paonneau de {name}', chick_grows_pea: 'Jeune paonne ou jeune paon dans environ {when}.', chick_soon_pea: 'Bientôt une jeune paonne ou un jeune paon !',
    young_h_pea: 'Jeune paonne', young_r_pea: 'Jeune paon', turned_pea: 'Les paonneaux de {name} deviennent de jeunes paonnes et de jeunes paons !',
    congrats_exp_pea: '{mum} et {dad} gagnent de l’expérience : leurs prochains paonneaux seront encore meilleurs.', congrats_exp1_pea: '{mum} gagne de l’expérience : ses prochains paonneaux seront encore meilleurs.',
    away_hatched_pea: '{name} a fait éclore {n} paonneaux', away_grown_pea: 'Les paonneaux de {name} ont grandi',
    sold: 'Les {n} poussins de {name} ont grandi et partent pour une nouvelle ferme · +{c} pièces', young_going: 'Les jeunes de {name} partent pour une nouvelle ferme !',
    sitting: 'Couve {n} œufs : ils éclosent dans environ {when}.', raising: 'Élève {n} poussins : jeunes poules et coqs dans environ {when}.',
    raising_y: 'Élève {n} jeunes poules et coqs : ils partent pour une nouvelle ferme dans environ {when}.',
    hatch_soon: 'Couve {n} œufs : ils vont éclore très bientôt.', grow_soon: 'Élève {n} jeunes : ils partent très bientôt pour une nouvelle ferme.',
    no_lay_brood: 'Elle ne pond pas d’œufs à vendre tant qu’elle s’occupe de ses petits.',
    chick: 'Poussin', chick_of: '{breed} · poussin de {name}', chick_grows: 'Jeune poule ou jeune coq dans environ {when}.',
    chick_soon: 'Bientôt une jeune poule ou un jeune coq !',
    h: '{n} h', h1: 'une heure', hours: '{n} heures', days1: 'un jour', days: '{n} jours', min: '{n} min',
    young_h: 'Jeune poule', young_r: 'Jeune coq', young_of: '{breed} · {kid} de {name}', daughter: 'fille', son: 'fils',
    young_leaves: 'Part pour une nouvelle ferme dans environ {when}. Sa note viendra à son départ.', young_leaves_r: 'Part pour une nouvelle ferme dans environ {when}. Sa note viendra à son départ.',
    young_soon: 'Part très bientôt pour une nouvelle ferme.',
    turned: 'Les poussins de {name} deviennent de jeunes poules et coqs !',
    congrats: 'Félicitations !', congrats_sub: 'Les petits de {name} ont grandi', congrats_away: 'Pendant votre absence, les petits de {name} ont grandi',
    congrats_total: '+{c} pièces · +{xp} XP', congrats_exp: '{mum} et {dad} gagnent de l’expérience : leurs prochains poussins seront encore meilleurs.',
    congrats_exp1: '{mum} gagne de l’expérience : ses prochains poussins seront encore meilleurs.', congrats_ok: 'Super !',
    hatched_rare: '{n} poussins sont nés, dont un rare : {line} ! ✨', rare_chick: '✨ Un poussin rare : {line}', rare_young_h: '✨ Rare : {line}, une jeune poule', rare_young_r: '✨ Rare : {line}, un jeune coq',
    rare_keep_h: 'La garder', rare_keep_r: 'Le garder', rare_sell: 'Vendre · {c}',
    rare_kept: '{name} est bien au chaud dans le panier près du feu de la ferme.', rare_kept_r: '{name} est bien au chaud dans le panier près du feu de la ferme.', rare_sold: 'Vendu {c} pièces', rare_full: 'Votre trio {line} est complet : celui-ci est vendu pour vous',
    rare_card_t: 'Une {line} rare !', rare_card_body: 'Née à {coop}. Gardez-la : elle vivra dans un panier près du feu de la ferme en attendant son propre poulailler. Ou vendez-la pour beaucoup.',
    rare_card_body_r: 'Né à {coop}. Gardez-le : il vivra dans un panier près du feu de la ferme en attendant son propre poulailler. Ou vendez-le pour beaucoup.',
    rare_waiting: 'Un bébé rare attend votre choix', basket_t: 'Le panier près du feu', basket_note: 'Construisez leur poulailler pour {c} pièces : ils s’y installent, et un couple rare peut avoir d’autres petits de sa couleur.', rare_of: '{line} · {kind}',
    rare_build_free: 'Poser leur Pagode (déjà à vous)', rare_build: 'Construire leur poulailler · {c}', rare_build_no: 'Leur poulailler : {c} pièces', rare_home: 'Bienvenue chez vous, {names} !', rare_kept_home: '{name} rejoint {coop}.', book_rare: 'Rare : naît d’une {from}', book_or: ' ou d’une ',
    farewell: 'Allez, bonne route !',
  },
};
// a word of the game's in a language, outside a game (the onboarding pictures' sale sign: main.js ?intro)
export const gameText = (lang, key) => (TEXT[lang] || TEXT.en)[key] || TEXT.en[key] || key;
// in French "Just arrived" agrees with the bird
export const TEXT_F = { en: { exp_chicks: 'The more stars, the better her chicks.', exp_ducklings: 'The more stars, the better her ducklings.', exp_peachicks: 'The more stars, the better her peachicks.', geese_b0: 'They don’t like {farmer} yet: they hiss and chase her out of their field.', geese_b1: 'They put up with {farmer} now, from a distance, and eat the corn once she steps back.' },
  fr: { exp_none: 'Tout juste arrivée : l’expérience vient avec le temps passé à la ferme et l’affection que vous donnez.', happy_left: 'Heureuse après un câlin : encore {when}',
    exp_chicks: 'Plus elle a d’étoiles, meilleurs sont ses poussins.', exp_ducklings: 'Plus elle a d’étoiles, meilleurs sont ses canetons.', exp_peachicks: 'Plus elle a d’étoiles, meilleurs sont ses paonneaux.',
    show_in: '{name} est inscrite : résultats à 7 h, dans {when}', show_entered: '{name} est inscrite au {show} !',
    res_none: '{name} n’est pas classée au {show} cette fois ({place} sur {of}). Le temps à la ferme et les câlins l’aideront.',
    res_champ: '{name} est championne maintenant !', ros_none: 'Pas encore de cocarde : touchez Concours pour l’inscrire.',
    champ_c: 'Championne régionale', champ_n: 'Championne nationale',
    fox_farmer: 'Rusty le renard est venu pour les œufs du poulailler {dehen}, mais {farmer} est sortie avec sa lampe et l’a renvoyé chez lui !',
    geese_b0: 'Ils n’aiment pas encore {farmer} : ils sifflent et la chassent de leur pré.', geese_b1: 'Ils tolèrent {farmer} maintenant, de loin, et mangent le grain quand elle s’éloigne.',
    fish_busy: '{farmer} est occupée : réessayez dans un instant', busy_work: '{farmer} est occupée.' } };

// the other languages' words (lang.js: German, Spanish, Portuguese, Italian), by the same keys
for (const [L, P] of Object.entries(PACKS)) { TEXT[L] = P.text || {}; TEXT_F[L] = P.textF || {}; }
export { LOCALE };

export const BREED_INFO = {
  rir: { name: ['Rhode Island Red', 'Rhode Island Red'], coop: ['Red Barn', 'Grange rouge'] },
  orp: { name: ['Buff Orpington', 'Orpington fauve'], coop: ['Thatched Cottage', 'Chaumière'] },
  sil: { name: ['White Silkie', 'Poule soie blanche'], kind: ['Silkie', 'Poule soie'], col: ['White', 'blanche'], coop: ['Pagoda Coop', 'Poulailler pagode'] },
  leg: { name: ['Cream Legbar', 'Legbar crème'], coop: ['Stone Cottage', 'Maison de pierre'] },
  bra: { name: ['Light Brahma', 'Brahma herminé'], coop: ['Timber Lodge', 'Chalet en rondins'] },
  // (release 7, Audrey, 29 Oct: "Polish (Recommended)", "Ayam Cemani", at levels 26 and 29, each with its own coop)
  pol: { name: ['Polish', 'Padoue'], coop: ['Little Windmill', 'Petit moulin'] },
  aya: { name: ['Ayam Cemani', 'Ayam Cemani'], coop: ['Javanese House', 'Maison javanaise'] },
  // (21 Nov 2026, Audrey's new breeds: the Speckled Sussex free at level 12 ("Speckled"), its Village Cottage in the Cotswold way)
  sus: { name: ['Speckled Sussex', 'Sussex tachetée'], coop: ['Village Cottage', 'Cottage du village'] },
  // (21 Nov 2026, Audrey: "The Marans (Recommended)", its look "Yes, put it in": free at level 21, its French Farmhouse)
  mar: { name: ['Black Copper Marans', 'Marans noir cuivré'], coop: ['French Farmhouse', 'Ferme charentaise'] },
  // (21 Nov 2026, Audrey: "Carry on", its look "Yes, put it in": on the collector's shelf, its Mountain Hut)
  ara: { name: ['Lavender Araucana', 'Araucana lavande'], coop: ['Mountain Hut', 'Cabane des Andes'] },
  // (21 Nov 2026, Audrey: "Partridge Cochin (Recommended)", its look "Yes, put it in": on the collector's shelf, its Round Yurt)
  coc: { name: ['Partridge Cochin', 'Cochin perdrix'], coop: ['Round Yurt', 'Yourte ronde'] },
  // (22 Nov 2026, Audrey: "Yes, all four", "As proposed", "In their colour": the Polish's laced colours on the collector's shelf,
  // each its own forever trio and Little Windmill in its colour; a line of the Polish (`pol_<colour>`), as the Silkies' colours)
  pol_gold: { name: ['Gold-laced Polish', 'Padoue dorée liserée'], kind: ['Polish', 'Padoue'], col: ['Gold-laced', 'dorée liserée'], coop: ['Little Windmill', 'Petit moulin'] },
  pol_blue: { name: ['White-crested Blue Polish', 'Padoue bleue huppe blanche'], kind: ['Polish', 'Padoue'], col: ['White-crested Blue', 'bleue huppe blanche'], coop: ['Little Windmill', 'Petit moulin'] },
  pol_buff: { name: ['Buff-laced Polish', 'Padoue chamois liserée'], kind: ['Polish', 'Padoue'], col: ['Buff-laced', 'chamois liserée'], coop: ['Little Windmill', 'Petit moulin'] },
  pol_silver: { name: ['Silver-laced Polish', 'Padoue argentée liserée'], kind: ['Polish', 'Padoue'], col: ['Silver-laced', 'argentée liserée'], coop: ['Little Windmill', 'Petit moulin'] },
  // (30 Oct 2026, Audrey's call ducks: "call duck (new type of eggs!)", at level 10 in her own order; their Floating House:
  // "a little wooden house on a raft in the middle of their pond". A drake and two ducks; duck eggs. `duck`: not chickens:
  // no chicken shows (their ducklings: as the hens' chicks, 30 Oct), and Rusty can't reach a house out on a pond)
  call: { name: ['Call duck', 'Canard Call'], coop: ['Floating House', 'Maison flottante'], duck: true },
  // (31 Oct 2026, Audrey's peacock at level 30: "Indian blue (Recommended)", "Peacock + 2 peahens (Recommended)", "Garden
  // pavilion (Recommended)". `pea`: peafowl, not chickens: no poultry shows; the peacock sleeps up on his perch)
  pea: { name: ['Indian Blue peafowl', 'Paon bleu'], coop: ['Garden Pavilion', 'Pavillon de jardin'], pea: true },
  // the other Silkie colours by level (release 2, game-plan-v2.md §4): each its own forever trio and Pagoda Coop with a touch
  // of its colour; a "line" of the Silkie breed (the key `sil_<colour>` on its coop and birds; the white ones keep `sil`)
  sil_black: { name: ['Black Silkie', 'Poule soie noire'], kind: ['Silkie', 'Poule soie'], col: ['Black', 'noire'], coop: ['Pagoda Coop', 'Poulailler pagode'] },
  sil_buff: { name: ['Buff Silkie', 'Poule soie fauve'], kind: ['Silkie', 'Poule soie'], col: ['Buff', 'fauve'], coop: ['Pagoda Coop', 'Poulailler pagode'] },
  sil_blue: { name: ['Blue Silkie', 'Poule soie bleue'], kind: ['Silkie', 'Poule soie'], col: ['Blue', 'bleue'], coop: ['Pagoda Coop', 'Poulailler pagode'] },
  sil_partridge: { name: ['Partridge Silkie', 'Poule soie perdrix'], kind: ['Silkie', 'Poule soie'], col: ['Partridge', 'perdrix'], coop: ['Pagoda Coop', 'Poulailler pagode'] },
  sil_grey: { name: ['Grey Silkie', 'Poule soie grise'], kind: ['Silkie', 'Poule soie'], col: ['Grey', 'grise'], coop: ['Pagoda Coop', 'Poulailler pagode'] },
  // the rare colours (release 2 step 2): only from breeding (RARE_FROM)
  sil_paint: { name: ['Paint Silkie', 'Poule soie pie'], kind: ['Silkie', 'Poule soie'], col: ['Paint', 'pie'], coop: ['Pagoda Coop', 'Poulailler pagode'], rare: true },
  sil_lavender: { name: ['Lavender Silkie', 'Poule soie lavande'], kind: ['Silkie', 'Poule soie'], col: ['Lavender', 'lavande'], coop: ['Pagoda Coop', 'Poulailler pagode'], rare: true },
  sil_red: { name: ['Red Silkie', 'Poule soie rouge'], kind: ['Silkie', 'Poule soie'], col: ['Red', 'rouge'], coop: ['Pagoda Coop', 'Poulailler pagode'], rare: true },
  sil_splash: { name: ['Splash Silkie', 'Poule soie splash'], kind: ['Silkie', 'Poule soie'], col: ['Splash', 'splash'], coop: ['Pagoda Coop', 'Poulailler pagode'], rare: true },
  sil_cuckoo: { name: ['Cuckoo Silkie', 'Poule soie coucou'], kind: ['Silkie', 'Poule soie'], col: ['Cuckoo', 'coucou'], coop: ['Pagoda Coop', 'Poulailler pagode'], rare: true },
};
register('breed', BREED_INFO);                       // (each's name, kind, colour and coop in every language: lang.js, 'breed.sil_black.col')
// ---- rare Silkie babies (release 2 step 2, game-plan-v2.md §4; Audrey: "Every month or two" a Silkie coop, "When it's
// grown"): each rare colour only from breeding, from its own colour; a chick's chance grows a little with her parents' stars
// (rare all the same). She hatches in her colour; grown, she's yours to keep (into the basket by the farmhouse fire, until
// her own coop: the next step) or to sell, for a lot. Up to a trio of each rare colour (a rooster and two hens): one more
// than that is sold for you. A rare one sells for RARE.price plus RARE.starPrice a star
// (30 Oct 2026, Audrey: the Blue, Grey and Red Silkies no longer come, "we might have too many silkies"; the Splash now from
// the Buff, "From the Buff (Recommended)". A Blue or Grey coop already on a farm still raises its rare colour, and the Red
// Silkies already hatched stay: forever birds never leave)
export const RARE_FROM = { sil: 'sil_paint', sil_black: 'sil_lavender', sil_buff: 'sil_splash', sil_partridge: 'sil_cuckoo', sil_blue: 'sil_splash', sil_grey: 'sil_cuckoo' };
const RARE_FROM_29OCT = { ...RARE_FROM, sil_buff: 'sil_red' };      // (before: a Buff coop's rare babies Red, kept if one's on its way)
const rareFrom = (b, line) => line === RARE_FROM[b] || line === RARE_FROM_29OCT[b];
// ---- for real money, in the store app only (14 Nov 2026, Audrey's grid, the winter building's 1.99 its yardstick): bags of
// coins (3,000 / 10,000 / 20,000 / 50,000 for 0.99 / 2.99 / 4.99 / 9.99; bought again and again), a rare Silkie trio
// (a rooster, two hens and their Pagoda free: 6.99; the four colours 19.99; no Red, it no longer hatches), the Pantry's
// bigger shelves (1.99). What's bought is always Apple's word (store.js), never the save's.
export const BAGS = { purse: 3000, basket: 10000, sack: 20000, cart: 50000 };
export const TRIO_LINES = ['sil_paint', 'sil_lavender', 'sil_splash', 'sil_cuckoo'];
export const RARE_LINES = ['sil_paint', 'sil_lavender', 'sil_red', 'sil_splash', 'sil_cuckoo'];
export const RARE = { base: 0.018, star: 0.004, price: 400, starPrice: 50, basket: 15, pending: 6, coop: 2500, bred: 0.4, broody: 0.5 };      // (coop: a rare colour's own coop, release 2 step 3: Audrey, "Buy it, 2,500 coins")
const rareMost = () => RARE.base + RARE.star * 10;      // (the most a chick's chance can be: both parents five stars)
export const rarePrice = stars => RARE.price + RARE.starPrice * stars;
// a line's breed (the Silkie colours are all Silkies: their eggs, chicks, house and shows) and a Silkie line's colour
export const isDuck = k => !!(BREED_INFO[k] && BREED_INFO[k].duck);      // (the call ducks: not chickens)
export const isPea = k => !!(BREED_INFO[k] && BREED_INFO[k].pea);        // (the peafowl: nor these)
export const kindOf = k => isDuck(k) ? 'duck' : isPea(k) ? 'pea' : null;      // (whose words: a duck's, a peafowl's or a chicken's)
export function baseBreed(k) { return typeof k === 'string' && k.startsWith('sil') ? 'sil' : typeof k === 'string' && k.startsWith('pol_') ? 'pol' : k; }      // (22 Nov 2026: the Polish's shelf colours, pol_<colour>, are lines of the Polish as the Silkies' are of theirs)
export function silColour(k) { return k === 'sil' ? 'white' : typeof k === 'string' && k.startsWith('sil_') ? k.slice(4) : null; }
export const POL_COLOURS = ['gold', 'blue', 'buff', 'silver'];
export function lineColour(k) { return silColour(k) || (typeof k === 'string' && k.startsWith('pol_') && POL_COLOURS.includes(k.slice(4)) ? k.slice(4) : null); }      // (a bird's paint: a Silkie's colour, or a Polish's shelf colour; null: the breed's own)

// the five personalities (the 2D game's), with what each is like in a line, for a hen (h) and a rooster (r)
export const PERS = ['mum', 'rebel', 'diva', 'glutton', 'brave'];
export const PERS_INFO = {
  mum: { icon: '🐣', name: { en: ['Good mum'], fr: ['Mère poule'] },
    line: { en: ['A born mother: her chicks are the best looked after.'], fr: ['Une vraie mère : ses poussins sont les mieux soignés.'] },
    duck: { en: ['A born mother: her ducklings are the best looked after.'], fr: ['Une vraie mère : ses canetons sont les mieux soignés.'] },
    pea: { en: ['A born mother: her peachicks are the best looked after.'], fr: ['Une vraie mère : ses paonneaux sont les mieux soignés.'] } },
  rebel: { icon: '🏃', name: { en: ['Rebel', 'Rebel'], fr: ['Rebelle', 'Rebelle'] },
    line: { en: ['Adventurous: she’ll slip out now and then, and may bring something back.', 'Adventurous: he’ll slip out now and then, and may bring something back.'],
            fr: ['Aventurière : elle fera parfois le mur, et rapportera peut-être une trouvaille.', 'Aventurier : il fera parfois le mur, et rapportera peut-être une trouvaille.'] },
    duck: { en: ['Adventurous: always first into the pond, and loves a big splash.', 'Adventurous: always first into the pond, and loves a big splash.'],
            fr: ['Aventurière : toujours la première à l’eau, et adore faire de grandes éclaboussures.', 'Aventurier : toujours le premier à l’eau, et adore faire de grandes éclaboussures.'] } },
  diva: { icon: '👑', name: { en: ['Diva', 'Diva'], fr: ['Diva', 'Diva'] },
    line: { en: ['Loves the limelight, and the best feed.', 'Loves the limelight, and the best feed.'], fr: ['Adore les projecteurs, et la meilleure nourriture.', 'Adore les projecteurs, et la meilleure nourriture.'] } },
  glutton: { icon: '🌽', name: { en: ['Glutton', 'Glutton'], fr: ['Gourmande', 'Gourmand'] },
    line: { en: ['Always first at the feeder.', 'Always first at the feeder.'], fr: ['Toujours la première à la mangeoire.', 'Toujours le premier à la mangeoire.'] } },
  brave: { icon: '🛡️', name: { en: ['Brave', 'Brave'], fr: ['Courageuse', 'Courageux'] },
    line: { en: ['Afraid of nothing: keeps watch over the coop at night.', 'Afraid of nothing: keeps watch over the coop at night.'],
            fr: ['N’a peur de rien : veille sur le poulailler la nuit.', 'N’a peur de rien : veille sur le poulailler la nuit.'] },
    duck: { en: ['Afraid of nothing: keeps watch over the pond.', 'Afraid of nothing: keeps watch over the pond.'], fr: ['N’a peur de rien : veille sur la mare.', 'N’a peur de rien : veille sur la mare.'] } },
};
const HEN_NAMES = ['Henrietta', 'Clover', 'Mabel', 'Peggy', 'Dotty', 'Hazel', 'Maple', 'Willow', 'Nutmeg', 'Poppy', 'Pearl', 'Ginger',
  'Olive', 'Marigold', 'Bramble', 'Truffle', 'Pippa', 'Dumpling', 'Ivy', 'Cosette', 'Margot', 'Brioche', 'Lulu', 'Fern', 'Juniper'];
const DUCK_NAMES = ['Puddle', 'Pebble', 'Dimple', 'Paddle', 'Splash', 'Lily', 'Bubbles', 'Wiggles', 'Button', 'Sunny', 'Daisy', 'Ripple'];
const DRAKE_NAMES = ['Pip', 'Waddles', 'Captain', 'Bramble', 'Puddington', 'Noodle', 'Dabble'];      // (the call ducks')
const PEAHEN_NAMES = ['Saffron', 'Jasmine', 'Opal', 'Lotus', 'Indigo', 'Amber', 'Tansy', 'Kiri', 'Meera', 'Celeste', 'Marigold', 'Topaz'];
const PEACOCK_NAMES = ['Raja', 'Augustus', 'Sapphire', 'Peregrine', 'Kingsley', 'Monsoon', 'Caspian'];      // (the peafowl's)
const ROO_NAMES = ['Rupert', 'Albert', 'Barnaby', 'Chester', 'Percy', 'Reginald', 'Gus', 'Hamish', 'Basil', 'Monty', 'Fergus'];
const FARMER_DEFAULT = register('farmer', { m: ['Arthur', 'Arthur'], f: ['Rosie', 'Rose'] });
// Tricks with trust (28 Nov 2026, Audrey's pick from the ideas to bring players back, drawn first, "Yes, as drawn"): a
// chicken who trusts the farmer learns tricks, done on the farm from her card: Follow me (Trusting: she follows him round
// her yard), Hop up and Come here (Best friend: she hops up onto his arms; she runs over when he calls her). The first time
// each: learned, a little XP; after, for the fun of it. Saved on the bird as tk, a bit for each, checked against her trust
export const TRICKS = { follow: { e: '🐾', trust: 2, xp: 10 }, hop: { e: '💪', trust: 3, xp: 15 }, come: { e: '📣', trust: 3, xp: 15 } };
export const TRICK_IDS = Object.keys(TRICKS);
export const TRICK_LESSON_XP = 3;      // (a lesson before she's got it: a little XP; the third, the trick's own)
export const TRUST_AT = [0, 3, 8, 15];                 // cuddles for Shy, Friendly, Trusting, Best friend
// experience (release 1 step 7): 100 a star, up to 5; it comes with time on the farm (a little each day, up to two and a
// half stars' worth), cuddles (each one that counts while trust is still growing) and raising chicks (the mum more than
// the rooster); a cuddle counts once every 6 hours (the bird's happy meanwhile)
export const EXP_DAY = 5, EXP_TIME_MAX = 250, EXP_CUDDLE = 8, HAPPY_MS = 6 * 3600e3, XP_BEST = 20;
export const MAX_STARS = 5;
// what experience pays (13 Nov 2026, Audrey: "make sure the eggs and the babies are sold for more the most experienced she
// is"; her choice "Much stronger"): each of a hen's stars makes her eggs 3 coins dearer (it was 1: a Rhode Island Red's egg 6
// to 21 coins), and a youngster sells from 0.8 of its breed's price (1 star) to 2.5 times (5 stars; it was 1.6)
export const STAR_EGG = 3;

// ---- levels: the XP to reach each level. The first ones quick (7 Nov 2026, Audrey: "The start is too slow. To keep the
// people going we should have the few first level super easy to reach. And after that it becomes harder"; her choice:
// "Level 5 by day 2"): level 2 in the first minutes, 3 by the end of the first visit, 5 on the second day; then each
// level a little longer to reach than the one before, and the last ones longer than before, so level 30 still comes
// after about a year once a day, with the village orders too (balsim.mjs: day 335; 268 twice a day). Up to level 25 it
// never asks more than the curve before (60 x (level - 1)^2.1), so no farm goes down a level (or loses a field): none
// could be past 25 yet
// (22 Nov 2026, Audrey: "I feel that maybe the game is too slow. wanting to fit 30 levels in a year might not be the right
// approach; also why shouldn't we have more levels?"; her choice "Yes, as drawn" for the plan of 50 levels (the artifact
// "Feather & Field 50 levels"; tools/levels50/plan.py): the same experience to the top (level 50 where level 30 was:
// about day 270 once a day, 215 twice), cut into 50 levels: a level a day the first week, every 2 to 3 days to day 30,
// then about every week (every 9 or 10 days at the very end; every 2 to 3 weeks before). Everything the levels bring comes
// on the same day as before or sooner, never later (each thing at the last new level whose experience is no more than its
// old level's, or a level before it to share out a busy one)
export const TOP_LEVEL = 50;
const XP_AT = [0,  0,  15,  45,  70,  100,  150,  240,  410,  630,  910,  1250,  1650,  2250,  2900,  3650,  4450,  5300,  6300,  7350,  8600,  9750,  11000,  12250,  13750,  15500,  17000,  18750,  20500,  22500,  24250,  26500,  28500,  31000,  33250,  35750,  38250,  41250,  44000,  47000,  50250,  53750,  57250,  60750,  64500,  68500,  73000,  77000,  81500,  86000,  90750];
export function xpFor(level) { return level <= 1 ? 0 : XP_AT[Math.min(TOP_LEVEL, level)]; }
export function levelOf(xp) { let L = 1; while (L < TOP_LEVEL && xp >= xpFor(L + 1)) L++; return L; }
// the road of 30 levels before (7 Nov to 22 Nov 2026): to read a farm saved on it (its last level card, its day's jobs,
// the breeds and shelf of the orders before), and as the pace the game's growing things keep (`pace`)
const XP_AT_30 = [0, 0, 15, 45, 120, 230, 380, 580, 880, 1320, 1950, 2800, 3850, 5100, 6650, 8400, 10550, 13050, 16000, 19350, 23200, 27400, 32100, 37250, 43000, 47450, 56250, 63850, 72100, 81150, 90850];
export function levelOf30(xp) { let L = 1; while (L < 30 && xp >= XP_AT_30[L + 1]) L++; return L; }
export const at30 = L30 => L30 <= 1 ? 1 : levelOf(XP_AT_30[Math.min(30, L30)]);      // (an old level on the new road: the level its experience is now)
// where a level of the new road stands on the old one, in fractions of a level: the day's jobs, the villagers' orders,
// the Pantry's shelves and a moment's coins grow with it as they grew with the old levels (never less than the old level
// any farm at this level could have been at: no shelf or job smaller for a farm moved onto the new road)
export const pace = L => {
  L = Math.max(1, Math.min(TOP_LEVEL, L | 0)); if (L >= TOP_LEVEL) return 30;
  const x = xpFor(L), l = levelOf30(x), f = l >= 30 ? 30 : l + (x - XP_AT_30[l]) / (XP_AT_30[l + 1] - XP_AT_30[l]);
  return Math.max(f, levelOf30(xpFor(L + 1) - 1));
};
// a gift of coins at each new level up to 20 (22 Nov 2026: 150 a level to 15 for the old road's level 15, Audrey's
// "Coins now"; on the new road 100 a level to 20, about the same coins by the same day)
export const levelGift = L => L >= 2 && L <= 20 ? 100 * L : 0;

// ---- land (release 1 step 5): the farm is split into 30 fields along its lanes and the stream (fields.py: models/
// fields.json, each field's number the order it comes up for sale). Field 0, the home field (the first coop and the
// farmhouse), is the farm's from the start; one more can be bought at each level, nearest first (Audrey, 25 Oct: "For me
// it's a full piece of land"; "Fields with natural borders", "One each level"), from 100 coins at level 2 to 10,000 at 30
export const FIELDS = 40;
// (16 Nov 2026, the East Meadow, Audrey: "we need to extend the map... they should not be packed and we need space for
// decoration"; her choice: "East Meadow, 10 new fields"; fields 30 to 39, web3d/meadow.py): forty fields in thirty levels, so
// from level 12 the land comes a little faster than one field a level (field k: level k + 1 up to the twelfth, then
// 12 + 18/28 of a level each, the last at level 29); the meadow's ten cost 11,000 to 20,000 coins)
const TURNS = [0, 45, 90, 135, 180, 225, 270, 315];      // (the ways a coop can face: eighths of a turn since 10 Nov 2026 (main.js Turn); the save and the moves took quarter turns only till 16 Nov, so a coop turned an eighth was not kept)
export const GROOM = { pts: 2, secs: 10 };      // (the grooming game before a show, 17 Nov 2026: up to 2 points (about ten in a hundred more chance at the most) in the judge's eyes for a bird perfectly got ready; each of its three parts lasts 8 seconds)
export const landLevel = k => k + 1;      // (the road of 50 levels, 22 Nov 2026: one field a level, the last (field 39) at level 40; before, forty fields in thirty levels)
export const landMost = L => { let n = 0; while (n < FIELDS && landLevel(n) <= L) n++; return Math.max(1, n); };
// where a coop stands: its middle on the farm (metres, on a quarter-metre grid) and which way it faces (a quarter turn at a
// time); a new farm's first coop in the home field (where the village had its first plot)
export const HOME_COOP = { x: -30, z: -13.75, deg: 90 };      // (13 Nov 2026: where its Deluxe garden fits from the start, fields.py HOME; -28 before)
// the breeds by level (release 1 step 6; game-plan-v2.md): each a forever trio with its own rustic coop, the player's to
// place; the other Silkie colours by level with release 2. Since 30 Oct 2026 (Audrey: the Blue and Grey Silkies no longer
// come, "we might have too many silkies"; then her own order: "1 Rhode Island Red, 3 Buff Orpington, 5 White Silkie, 7 Ayam
// Cemani, 10 Call ducks, 12 Buff Silkie, 15 Cream Legbar, 18 Polish, 21 Partridge Silkie, 24 Light Brahma, 27 Black Silkie,
// 30 Peacock"; the call ducks and the peacock to come)
// (21 Nov 2026: the Speckled Sussex at 12, Audrey's first new free breed. The same day the collector's shelf (SHELF, her
// choice): the Buff and Partridge Silkies leave the level path for it; a farm that had already reached 12 or 21 keeps them)
export const BREED_LEVEL = { rir: 1, orp: 3, sil: 6, aya: 8, call: 12, sus: 15, leg: 19, pol: 25, mar: 31, bra: 37, sil_black: 43, pea: 50 };      // (the road of 50 levels, 22 Nov 2026; on the old road: 1, 3, 5, 7, 10, 12, 15, 18, 21, 24, 27, 30)      // (the Black Copper Marans at 21, 21 Nov 2026: the Partridge Silkies' old level)
// the collector's shelf (21 Nov 2026, Audrey: "The collector's shelf", her prices "As proposed"): breeds had whenever the
// player likes from their level, for coins (every breed can be had without real money) or at Apple's price in the app
// (money: £2.99 a trio); each a forever trio with its own coop, as a level's. `came`: the level it came at on the level
// path before (a farm from before that had reached it keeps the breed, free). The Araucana, the Cochin and the Polish's
// new colours are to join it
export const SHELF = { sil_buff: { level: 9, price: 3000, money: 2.99, came: 12 },      // (24 Nov 2026, the test players: none could reach 5,000 in three weeks; Audrey: "Lower it to 3,000 (Recommended)")
  ara: { level: 11, price: 8000, money: 3.99 }, sil_partridge: { level: 14, price: 9000, money: 2.99, came: 21 }, coc: { level: 17, price: 15000, money: 3.99 },
  pol_gold: { level: 23, price: 20000, money: 3.99 }, pol_blue: { level: 27, price: 20000, money: 3.99, kept: 25 }, pol_buff: { level: 29, price: 28000, money: 3.99 }, pol_silver: { level: 33, price: 40000, money: 4.99 } };      // (the road of 50 levels, 22 Nov 2026; on the old road 8, 10, 12, 14, 18, 18, 20, 22; `came` stays an old road's level, read with levelOf30)      // (22 Nov 2026, Audrey: the Polish's four laced colours, "Yes, all four", "As proposed")      // (in level order: the shelf's tiles; the Lavender Araucana joined the same day, never on the level path)
// (8 Dec 2026, Audrey: "We should not have 2 breeds coming in at the same level tweak that": the Araucana 12 → 11 and the Partridge
// Silkie 15 → 14 (the call ducks at 12, the Sussex at 15), the Gold-laced Polish 25 → 23 and the White-crested Blue 25 → 27 (the
// Polish at 25): every breed, free or on the shelf, at a level of its own. `kept`: a level it came at before, so a farm that had it
// from there keeps it)
export const SHELF_IDS = Object.keys(SHELF);
// (the order before: a coop placed then stays good on a farm that had reached its level then, the Blue and Grey Silkies too)
const BREED_LEVEL_29OCT = { rir: 1, orp: 5, sil: 6, sil_black: 8, leg: 11, sil_buff: 13, sil_blue: 15, bra: 17, sil_partridge: 20, sil_grey: 23, pol: 26, aya: 29 };
const breedCame = (b, xp) => levelOf(xp) >= (BREED_LEVEL[b] ?? Infinity) || levelOf30(xp) >= (BREED_LEVEL_29OCT[b] ?? Infinity);      // (come by the level path now, or by the order before on the old road's levels)
// (the County show's breed of the day: from the breeds themselves, as before the Silkie colours, so a day's show is the same)
const SHOW_BREED_LEVEL = { rir: 1, orp: 5, sil: 6, leg: 11, bra: 17 };
// (and from the day after the Polish and the Ayam Cemani came, release 7, with them: the shows of the days before as they were;
// then from 31 Oct at their new levels)
const SHOW_BREED_LEVEL_7 = { ...SHOW_BREED_LEVEL, pol: 26, aya: 29 }, SHOW_7_FROM = '20261030';
const SHOW_BREED_LEVEL_8 = { rir: 1, orp: 3, sil: 5, aya: 7, leg: 15, pol: 18, bra: 24 }, SHOW_8_FROM = '20261031';
const SHOW_BREED_LEVEL_9 = { ...SHOW_BREED_LEVEL_8, sus: 12, mar: 21 }, SHOW_9_FROM = '20261122';      // (the Speckled Sussex and the Marans from the day after they came)
const spotNum = v => Number.isFinite(v) && Math.abs(v) <= 200 ? Math.round(v * 4) / 4 : null;
export function landPrice(k) { if (k >= 30) return 10000 + 1000 * (k - 29); const p = 100 * Math.pow(100, (k - 1) / 28); return p < 1000 ? Math.round(p / 10) * 10 : Math.round(p / 50) * 50; }      // the k-th field after the home field

// ---- shows (release 1 step 9; the 2D game's shows made the forever birds' own, Audrey: "Shows (Recommended)", "Show day
// on the farm", "Hours later"). Each day at 7:00 a Village show opens (from level 4 a County show too, from level 9 the
// National Championship), open for a day and judged the next morning at 7:00. One bird a show, a bird in one show at a time;
// the fee when she's entered. The judge looks at her stars (experience), how much she trusts you (calm in the judge's hands)
// and a Diva shines a little more, with a little luck of the day; against the day's other entries (the same for everyone,
// from the show's own numbers). 1st, 2nd and 3rd: a rosette (kept on her card for good), coins and XP; a win at the County or
// National makes her a champion. Starting values (the balance is step 11)
export const SHOW_HOUR = 7;
export const SHOWS = {
  v: { level: 1, fee: 10, prize: [40, 20, 10], xp: [5, 3, 1], rivals: 5, mean: 52, sd: 7 },
  c: { level: 5, fee: 30, prize: [120, 60, 30], xp: [15, 8, 4], rivals: 7, mean: 66, sd: 7 },
  n: { level: 11, fee: 100, prize: [300, 150, 75], xp: [35, 18, 9], rivals: 9, mean: 80, sd: 6 },
};
export const SHOW_TIERS = ['v', 'c', 'n'];
// the rivals stronger from the shows opening 4 Dec 2026 (Audrey, 3 Dec: "Make the show progression harder", her choice "Stronger
// rivals"): a new hen rarely places at the Village, the County wants about three stars, the National four or five and a best
// friend (the best birds win it about six times in ten); a show already open keeps the rivals it opened with
export const SHOW_HARD = { from: '20261204', mean: { v: 60, c: 76, n: 90 } };
const showMean = id => (id.slice(1) >= SHOW_HARD.from ? SHOW_HARD.mean[id[0]] : SHOWS[id[0]].mean);
// (the prizes and XP before the balance of 26 Oct (release 1 step 11): a result saved then keeps what it said, unflagged)
const SHOWS_25OCT = { v: { prize: [60, 30, 15], xp: [12, 6, 3] }, c: { prize: [250, 120, 60], xp: [40, 20, 10] }, n: { prize: [1000, 500, 250], xp: [100, 50, 25] } };
const SHOW_LUCK = 10, XP_SHOW = 2, TZ_SLACK = 14 * 3600e3;                     // (the luck of the day either way; a little XP just for taking part)
const TOWNS = ['Thornbury Green', 'Ashwell', 'Marlow Down', 'Kettlewick', 'Bramley Cross', 'Fenwick', 'Oakhurst', 'Saxby Vale', 'Little Hollowby', 'Wexcombe'];
const COUNTIES = ['Wessex', 'Mercia', 'Downland', 'Fenshire', 'Weald'];
// a show's id: its tier and the day it opened (v20261025); when it opens and when it's judged (7:00 that day and the next)
const showDay = id => { const m = /^[vcn](\d{4})(\d{2})(\d{2})$/.exec(id); return m ? [+m[1], +m[2] - 1, +m[3]] : null; };
export function showOpens(id) { const d = showDay(id); return d ? new Date(d[0], d[1], d[2], SHOW_HOUR).getTime() : NaN; }
export function showJudged(id) { const d = showDay(id); return d ? new Date(d[0], d[1], d[2] + 1, SHOW_HOUR).getTime() : NaN; }
function showIdAt(tier, now) {                         // the show of that tier open at now (opened at 7:00 today, or yesterday before 7)
  const d = new Date(now), back = d.getHours() < SHOW_HOUR ? 1 : 0, o = new Date(d.getFullYear(), d.getMonth(), d.getDate() - back);
  return tier + o.getFullYear() + String(o.getMonth() + 1).padStart(2, '0') + String(o.getDate()).padStart(2, '0');
}
// who may enter: the Village and the National, any breed; the County, every other day or so one breed (of those come by
// the player's level, so it can be one of theirs)
function showBreed(id, level) {
  if (id[0] !== 'c' || hash01(id + '|any') < 0.5) return null;
  const SB = id.slice(1) >= SHOW_9_FROM ? SHOW_BREED_LEVEL_9 : id.slice(1) >= SHOW_8_FROM ? SHOW_BREED_LEVEL_8 : id.slice(1) >= SHOW_7_FROM ? SHOW_BREED_LEVEL_7 : SHOW_BREED_LEVEL;
  const come = Object.keys(SB).filter(b => SB[b] <= Math.max(level, SHOWS.c.level));
  return come[Math.floor(hash01(id + '|breed') * come.length)];
}
// the day's other entries (the same for everyone): each a score round the show's middle
function rivalScores(id) {
  const T = SHOWS[id[0]];
  const M = showMean(id);
  return Array.from({ length: T.rivals }, (_, i) => { const u1 = Math.max(1e-6, hash01(id + '|r' + i + 'a')), u2 = hash01(id + '|r' + i + 'b'); return M + T.sd * Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2); });
}
const normCdf = x => { const t = 1 / (1 + 0.2316419 * Math.abs(x)), d = 0.3989423 * Math.exp(-x * x / 2), p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274)))); return x > 0 ? 1 - p : p; };

// ---- daily jobs (release 1 step 9c; the 2D game's farm jobs, Audrey: "Daily jobs (Recommended)"): three small jobs a day
// on the phone's calendar, new at midnight, one of them always an easy one (eggs or cuddles); done, a tap collects the
// reward. What they can be grows with the game (the wheat field, the decorations... when they come). Targets and rewards
// grow a little with the level the day's jobs were set at (`lv`). Starting values (the balance is step 11)
export const JOBS = {
  eggs: { easy: true, n: L => Math.min(30, 4 + 2 * Math.floor(pace(L))) },          // collect eggs (the level's `pace`: as on the old road)
  cuddle: { easy: true, n: L => Math.min(6, 1 + Math.floor(pace(L) / 3)) },      // give cuddles (each bird once every 6 hours)
  feed: { n: () => 1 },                                            // fill a feeder
  show: { n: () => 1 },                                            // enter a bird in a show
};
export const jobReward = L => ({ coins: Math.round(30 + 6 * pace(L)), xp: Math.round(XPV.job + XPV.jobL * pace(L)) });      // (at the old road's pace)      // (22 Nov 2026: was 15 + 5 a level: the day's jobs about twice what they paid at first)
const dayKey = t => { const d = new Date(t); return '' + d.getFullYear() + String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0'); };
// the day's three jobs: one easy, two others, all different (the same for that day and level, from the day's own numbers)
function jobsFor(day, lv) {
  const keys = Object.keys(JOBS), easy = keys.filter(k => JOBS[k].easy);
  const first = easy[Math.floor(hash01(day + '|easy') * easy.length)];
  const rest = keys.filter(k => k !== first).sort((a, b) => hash01(day + '|' + a) - hash01(day + '|' + b)).slice(0, 2);
  return [first, ...rest].map(k => ({ k, n: JOBS[k].n(lv), got: 0, paid: false }));
}

// ---- the Sunday fête (28 Nov 2026, Audrey's pick "3 the Sunday fête" of the eight ideas, drawn as the game's own card →
// "Yes, as drawn"): five goals for the week, new every Monday on the phone's calendar, each counted as the farm goes about
// its play; four of the five win the week's keepsake, a decoration for the farm to keep (FETE.keeps, in order; each
// shown to Audrey first: the fête bunting, "Yes, put it in (Recommended)"); once all are had, coins instead. A week
// missed loses nothing. Goals: the eggs and a cuddle for every bird always, three more from what the farm has opened
// (the week's own numbers choose them). A week begun part way through (the first, or a new farm): its targets for the
// days left (two at least)
const fiveOf = n => Math.max(5, Math.round(n / 5) * 5);
export const BANDDAY = { from: 15, to: 17 };          // (the village band's Sunday afternoon: from 3 pm, till 5)
export const FETE = {
  level: 3, need: 4, start: new Date(2026, 10, 23).getTime(),      // (from level 3, the villagers' fête; the first fête's week: Monday 23 Nov 2026)
  keeps: ['fete_bunting'],
  prize: L => 300 + 30 * L,      // (all the keepsakes had: coins)
  // the fête day itself (29 Nov 2026, Audrey's "Yes, as drawn" and "Tap to cheer her on"): Sundays from 8 to 6 on the show
  // field; the hen race once a Sunday, her place paying a share of the 1st's coins, and some XP
  day: { from: 8, to: 21 },      // (till 9 pm since 13 Dec 2026, for evening players: Audrey's "Sundays for evening players", the January update)
  race: { pay: L => 60 + 12 * L, share: [1, 0.5, 0.25, 0.1], xp: [30, 15, 8, 4] },
  // the race harder, and the training ground (29 Nov 2026, Audrey: "make it harder. Chickens needs to train to be good at
  // it … They also need to love the farmer"; her choices "3 laps a day each", "Friendly to race, love helps", the training
  // ground "Yes, as drawn"): a hen's pace from her fitness (0 to 100: 2 a clean jump, ½ a scrambled one, 12 jumps a day;
  // fading 2 a day after a week untrained), a little from her stars and nature; only a Friendly hen (or more) races and
  // trains; each cheer's burst, and the most it adds up to, bigger the more she loves the farmer
  train: { laps: 3, clean: 2, scramble: 0.5, max: 100, fadeAfter: 7, fade: 2, trust: 1, xp: 2 },      // (Friendly first: every hen for an evening, 25 Dec 2026, then Audrey: "please revert it")
  // the training runs (30 Nov 2026, Audrey: "we need different training runs … different levels on difficulty … fun and entertaining";
  // her picks the cone slalom, the stepping stones, the agility course, "Opened by her ⚡, pay more", and "Make some of them longer"):
  // each opened by her fitness (need: 40 = ⚡⚡, 80 = ⚡⚡⚡⚡), its laps and its moves a lap (per), the fitness a run all spot on
  // gives (full: a scrambled move a quarter of a spot-on one); a medal for a run done well (half spot on: bronze, three quarters:
  // silver, all: gold), her best kept; one run a day each
  // the arcade run's ten levels (30 Nov 2026, evening, Audrey's "10 levels, a target each", "Any time; ⚡ once a day"): each its
  // target (her score to unlock the next) and the scores for two and three stars; max: a little over its best possible (a perfect
  // run: every thing cleared, every corn and egg), for the save's check. Worked out by playing each level perfectly (arcsim.mjs).
  // (30 Nov 2026, 21:52, Audrey: "instead of stars we should have numbers" and "Does a chicken need a certain level to run the level 7"; her
  // choices "A score out of 100", "Her ⚡ opens them"): a run rated out of 100 (its score against the level's perfect run: perfect), 55 to
  // pass (the next level opens); most: the most a save may hold (raw points, a little over all there is); need: the fitness a hen needs for
  // each level (1 to 3 any hen, 4 to 6 ⚡⚡, 7 and 8 ⚡⚡⚡, 9 and 10 ⚡⚡⚡⚡)
  arcade: { perfect: [185, 238, 213, 266, 316, 356, 360, 487, 577, 575], pass: 55, most: [210, 270, 240, 300, 350, 400, 400, 540, 640, 640], need: [0, 0, 0, 40, 40, 40, 60, 60, 80, 80] },
  runs: { arcade: { need: 0, laps: 1, per: 0, full: 36, arcade: true }, hurdles: { need: 0, laps: 3, per: 4, full: 24 }, slalom: { need: 40, laps: 4, per: 6, full: 32 }, stones: { need: 40, laps: 4, per: 6, full: 32 }, agility: { need: 80, laps: 4, per: 4, full: 40 } },      // (arcade: the hop-and-duck dash, 30 Nov 2026: its things cleared of those she met; her farm's best score kept)
  // her two levels and her energy (3 Dec 2026, Audrey: "The chicken wins experience in each type of race (arcade and obstacle) only 1 time
  // a day. The chicken has a different progression for each, and the farmer can decide to specialise his chickens … the level of energy for
  // the 1st game is higher and decreases after … Energy decreases more quickly when the chicken is on a lower level"; the plan "Yes, as
  // drawn", "About 3 days a level", "Overnight only"): a Dash level and an Obstacle course level, 1 to 10 (per: points a level; her first
  // run of the day in each adds up to gain points, for the score out of 100: in full at her top level, low (half) on an easier one); energy
  // 100 every morning, each run (training or Sunday) costing cost[0] at level 1 down to cost[1] at level 10; below tired she's a beat
  // slower (more slips); xp: the farm's for a counted run; mig: her old fitness (0 to 100) times this, in points, into both (since: the day)
  // (26 Dec 2026, Audrey: "each race should make players win some xp to progress level at game level. Not a lot … depend on how good they
  // perform": xpRun: every run's XP for the farm, 3 on level 1 to 12 on level 10; xp: more for her first of the day in each; both times her
  // score out of 100)
  skill: { per: 30, max: 10, gain: 10, low: 0.5, cost: [40, 11], tired: 50, xp: 6, xpRun: [3, 12], mig: 1.2, since: new Date(2026, 11, 3).getTime(),
    // (7 Dec 2026, Audrey: "Each time a chicken runs a game it should gain experience. The higher level the most experience … as long as
    // the chicken has energy … The progression needs to be clear. If the chicken runs out of energy during the race, it will make mistake
    // become clumsy and will loose some love to the farmer … if she runs out during a run she barely wins experience. And there is bonus
    // experience won if the chicken loves the farmer"; her choices "About 2 days a level" played till she's tired, "Clumsy, a little love
    // lost"): every run counts, energy the only limit. A run: base (10 on level 1 to 28 on level 10) times her score out of 100, times her
    // love (love: by her trust level, Friendly 1, Trusting 1.15, Best friend 1.3); run out of energy on the way: out of that, and a cuddle
    // less. need: the points from each level to the next, about two days each at her own level; day: the most a save may gain a day.
    // (per, gain, low: the old points (30 a level, a run's first of the day only): a save from before skv 2 is brought over by them)
    // (29 Dec 2026, Audrey's sister: "c'est un peu long pour passer les niveaux"; her pick "Quicker first levels": level 5 in about five days, were
    // nine; from 6 on as they were. What a hen has stays hers: the same points, never a lower level; `was`: the old top, still allowed in a save)
    need: [18, 22, 30, 55, 80, 140, 150, 210, 310], was: 1110, base: [10, 28], love: [1, 1, 1.15, 1.3], out: 0.15, day: 360 },
  // the obstacle course's ten levels (3 Dec 2026, "Yes, as drawn"): the four runs in steps, quicker and fussier as they go (laps; speed
  // round the oval; green: the ring's moment to tap, as a share of its closing)
  // (4 Dec 2026, Audrey: "The obstacle course should vary per level … Also level 1, 3 laps is too long let's do two": each level now
  // its own mix round the oval (st: train.js runCourse's layout), a new thing brought in every level or two, level 1 two laps; at least
  // about a metre between one thing's end and the next's ring on the farm's oval, so two rings never crowd; the first a second
  // or so after "Go!" (u 0.13 on): the suite's first runs)
  course: [
    { run: 'hurdles', laps: 2, speed: 0.56, green: [0.66, 1.1] },
    { run: 'slalom', laps: 2, speed: 0.58, green: [0.52, 1.1], st: [{ k: 'jump', u: 0.1 }, { k: 'cone', u: 0.24 }, { k: 'cone', u: 0.36 }, { k: 'jump', u: 0.55 }, { k: 'cone', u: 0.74 }, { k: 'cone', u: 0.86 }] },
    { run: 'slalom', laps: 3, speed: 0.6, green: [0.55, 1.1], st: [{ k: 'cone', u: 0.13 }, { k: 'cone', u: 0.25 }, { k: 'cone', u: 0.37 }, { k: 'cone', u: 0.63 }, { k: 'cone', u: 0.75 }, { k: 'cone', u: 0.87 }] },
    { run: 'stones', laps: 3, speed: 0.52, green: [0.7, 1.08], st: [{ k: 'stream', u: 0.25 }, { k: 'jump', u: 0.5 }, { k: 'stream', u: 0.75 }, { k: 'jump', u: 0.92 }] },
    { run: 'stones', laps: 3, speed: 0.56, green: [0.72, 1.07], st: [{ k: 'cone', u: 0.13 }, { k: 'cone', u: 0.23 }, { k: 'stream', u: 0.38 }, { k: 'jump', u: 0.53 }, { k: 'cone', u: 0.65 }, { k: 'cone', u: 0.75 }, { k: 'stream', u: 0.89 }] },
    { run: 'agility', laps: 3, speed: 0.6, green: [0.72, 1.06], st: [{ k: 'jump', u: 0.13 }, { k: 'tunnel', u: 0.3 }, { k: 'cone', u: 0.46 }, { k: 'cone', u: 0.57 }, { k: 'stream', u: 0.75 }, { k: 'jump', u: 0.92 }] },
    { run: 'agility', laps: 3, speed: 0.64, green: [0.74, 1.06], st: [{ k: 'cone', u: 0.13 }, { k: 'cone', u: 0.23 }, { k: 'seesaw', u: 0.41 }, { k: 'jump', u: 0.6 }, { k: 'stream', u: 0.74 }, { k: 'tunnel', u: 0.9 }] },
    { run: 'agility', laps: 3, speed: 0.68, green: [0.76, 1.05], st: [{ k: 'jump', u: 0.13 }, { k: 'poles', u: 0.3 }, { k: 'cone', u: 0.48 }, { k: 'cone', u: 0.58 }, { k: 'tunnel', u: 0.75 }, { k: 'stream', u: 0.92 }] },
    { run: 'agility', laps: 3, speed: 0.72, green: [0.78, 1.045], st: [{ k: 'jump', u: 0.13 }, { k: 'tunnel', u: 0.31 }, { k: 'cone', u: 0.49 }, { k: 'seesaw', u: 0.67 }, { k: 'poles', u: 0.89 }] },
    { run: 'agility', laps: 3, speed: 0.76, green: [0.8, 1.04], st: [{ k: 'jump', u: 0.13 }, { k: 'cone', u: 0.23 }, { k: 'tunnel', u: 0.38 }, { k: 'seesaw', u: 0.56 }, { k: 'stream', u: 0.73 }, { k: 'poles', u: 0.9 }] },
  ],
  pace: { base: 0.40, fit: 0.0025, star: 0.012, spurt: [0.13, 0.05], cap: [0.18, 0.065] },      // (balanced by /tmp racesim: untrained last; fitness 50 and Trusting, 2nd or 1st with quick cheering; 80, first)
  // Best in show (29 Nov 2026, as drawn: "Judged at 4 pm"): her best bird entered (free) till 4; judged at 4 against the
  // village's best five (a little stronger as the farm grows); 1st Best in show (a sash on her card), 2nd, 3rd, the rest
  // highly commended; each paid a share of the 1st's coins, and some XP
  bis: { at: 19, rivals: 5, mean: L => Math.min(74, 56 + 0.35 * L), sd: 7, pay: L => 80 + 15 * L, share: [1, 0.5, 0.25, 0.1], xp: [40, 20, 10, 5] },
  goals: {
    eggs: { e: '🥚', on: () => true, n: g => Math.min(150, fiveOf(3.5 * g.layers())), scale: true, min: 5, max: 300 },
    cuddle: { e: '♥', on: () => true, n: g => Math.max(1, Math.min(40, g.data.birds.length)), min: 1, max: 60 },
    groom: { e: '🎀', on: g => g.level >= SHOWS.v.level, n: () => 1, min: 1, max: 1 },
    fish: { e: '🐟', on: g => g.fishOpen('pond'), n: g => g.level >= 15 ? 8 : 5, scale: true, min: 2, max: 20 },
    orders: { e: '🧺', on: g => g.ordersOpen(), n: g => Math.min(6, 3 + Math.floor(g.level / 12)), scale: true, min: 2, max: 12 },
    veg: { e: '🥕', on: g => g.gardenOpen(), n: g => fiveOf(12 + 4 * g.garden().beds.length), scale: true, min: 5, max: 120 },
    wheat: { e: '🌾', on: g => !!g.data.wheat, n: () => 3, scale: true, min: 2, max: 10 },
    hunt: { e: '✨', on: g => g.huntOpen(), n: () => 3, scale: true, min: 2, max: 7 },
    trick: { e: '🎓', on: g => g.data.birds.some(b => g.tricksOf(b).some(t => t.open)), n: () => 3, min: 2, max: 10 },
    feed: { e: '🌾', on: () => true, n: () => 3, scale: true, min: 2, max: 14 },
  },
};
// her training levels' points (7 Dec 2026, FETE.skill.need): where each level starts, and the level for so many points
const SKILL_AT = FETE.skill.need.reduce((a, n) => (a.push(a[a.length - 1] + n), a), [0]);
const skillLvOf = p => { let L = 1; while (L < FETE.skill.max && p >= SKILL_AT[L]) L++; return L; };
// a save from before (skv 2): its old points (30 a level) brought onto the new levels, the same level and as far through it
const skillFromOld = p => { const S = FETE.skill, L = Math.min(S.max, 1 + Math.floor(p / S.per)); return L >= S.max ? SKILL_AT[S.max - 1] : SKILL_AT[L - 1] + Math.round((p - (L - 1) * S.per) / S.per * S.need[L - 1]); };

export const FETE_IDS = Object.keys(FETE.goals);
// an arcade run out of 100: its points against the level's perfect run (30 Nov 2026, Audrey: numbers, not stars)
export const medalOf = r => r >= 95 ? 3 : r >= 75 ? 2 : r >= 50 ? 1 : 0;      // (a run's medal from its score out of 100: 3 Dec 2026)
export const arcRate = (n, raw) => { const P = FETE.arcade.perfect[n - 1]; return P ? Math.max(0, Math.min(100, Math.round(100 * (raw || 0) / P))) : 0; };
// an arcade run's bests on its levels as kept in a save (the farm's, or a hen's): whole numbers up to each level's most, a level only
// once the one before is passed; null when none
function arcLvOk(x) {
  if (!x || typeof x !== 'object' || Array.isArray(x)) return null;
  const A = FETE.arcade, o = {}; for (let n = 1; n <= 10; n++) { const v = x[n]; if (Number.isInteger(v) && v > 0 && v <= A.most[n - 1]) o[n] = v; }      // (any level: her Dash level opens them since 3 Dec 2026; checkFarm keeps those up to it)
  return Object.keys(o).length ? o : null;
}
// her form for the Sunday games (30 Nov 2026, 21:52, Audrey: "the more your chicken loves you, the more odds, but not only. Training,
// food, treats, safety in the coop matters"; her choices "Play most, form matters" and the Sunday games "Yes, as drawn"): out of 100,
// the even mean of what's open on the farm of: ♥ love (her trust: Friendly 50, Trusting 75, Best friend 100, between by cuddles),
// ⚡ training (her fitness), 🌾 food (her feeder not empty 60, her breed's favourite feed on 40; before favourite feeds, the feeder
// alone), 🥕 a treat today (once the garden's open), 🛡️ safe nights (her coop shut or guarded each of the last seven nights: 25 off a
// night left open, once Rusty comes)
export const FORM = { love: [0, 50, 75, 100], nights: 7, open: 25, parts: ['love', 'train', 'food', 'treat', 'safe'] };
// the Sunday games (30 Nov 2026, 21:52, the drawn plan "Yes, as drawn"): the hen race, the obstacle course (the hurdle dash in Village,
// the stepping stones in County, the agility course in National) and the track dash (the arcade's level 3, 6 or 9), Sundays from 8
// to 6; each hen once a game, in the class she's ready for (Village: Friendly; County: ⚡⚡⚡ and Trusting, 50 coins; National:
// ⚡⚡⚡⚡ and a Best friend, 150 coins); her score out of 100: 60% how it was played, 40% her form; three of the village's hens
// against her (their scores the day's own luck, the same on every phone: about 52 in Village, 66 in County, 78 in National);
// paid by place (a share of the first's prize, bigger by class), some XP; a hen first in all three games the same Sunday wins the
// Triple crown (her three prizes three times over, her champion's sash), three different hens each first in one, the Clean sweep
// (their prizes twice over, the trophy)
export const SUNDAY = {
  games: ['race', 'course', 'dash'], course: { v: 2, c: 6, n: 8 }, dash: { v: 3, c: 6, n: 9 }, classes: ['v', 'c', 'n'],      // (course: its level; 3 Dec 2026: was the run's name)
  // (lv: her level in that game, the race the two together, since 3 Dec 2026 (was her ⚡: fit 0, 60, 80))
  cls: { v: { fee: 0, lv: 1, trust: 1, mean: 57, sd: 8, mult: 1 }, c: { fee: 50, lv: 3, trust: 2, mean: 66, sd: 6, mult: 2.5 },      // (13 Dec 2026, the test players: the Triple crown won 8 Sundays of 10 in Village, no hen at County's level 4 in two weeks; her "County from level 3" and "Village a bit harder": Village's rivals 52 → 57)
        n: { fee: 150, lv: 7, trust: 3, mean: 78, sd: 5, mult: 6 } },
  play: 0.6, pay: L => 60 + 12 * L, share: [1, 0.5, 0.25, 0.1], xp: [30, 15, 8, 4], crown: 3, sweep: 2,
  race: { vMin: 0.28, vMax: 0.92, spurt: 0.35, fade: 0.6 },      // (30 Nov, 23:37, Audrey: "the hen race needs to be a touch longer": about a quarter longer, 7 to 9 seconds)
  owners: ['potts', 'finch', 'lily', 'tom', 'amara', 'clara', 'marco'],
};
// the Monday a week begins (the phone's calendar), as a day's number YYYYMMDD; the days left in it
export const weekKey = t => { const d = new Date(t); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return dayKey(d.getTime()); };
const weekLeft = t => { const d = new Date(t); const m = new Date(d); m.setHours(0, 0, 0, 0); m.setDate(m.getDate() + (7 - ((d.getDay() + 6) % 7))); return Math.max(0, (m.getTime() - t) / 86400e3); };
// the week's five: the eggs, a cuddle for every bird, and three of the others the farm has opened (or as many as it has)
function feteFor(week, g, now) {
  const on = FETE_IDS.filter(k => k !== 'eggs' && k !== 'cuddle' && k !== 'feed' && FETE.goals[k].on(g));
  const pick = on.sort((a, b) => hash01(week + '|' + g.data.made + '|' + a) - hash01(week + '|' + g.data.made + '|' + b)).slice(0, 3);
  while (pick.length < 3) pick.push(pick.includes('feed') ? null : 'feed');
  const f = Math.max(2, Math.min(7, weekLeft(now))) / 7;
  return ['eggs', 'cuddle', ...pick.filter(Boolean)].slice(0, 5).map(k => { const G = FETE.goals[k], n0 = G.n(g); return [k, G.scale && f < 1 ? Math.max(G.min, k === 'eggs' ? fiveOf(n0 * f) : Math.round(n0 * f)) : n0]; });
}

// ---- decorations (release 1 step 9d; the 2D game's eight, Audrey: "Decorations and outfits (Recommended)"): bought with
// coins from the level each comes at, put anywhere on your land (the duck house on the pond), moved later. They only change
// how the farm looks. XP a fiftieth of the price (the 2D game's half). Starting values (the balance is step 11)
export const DECOR = {
  // (the hens' training ground on the farm, 29 Nov 2026, Audrey's choices "Put it where you like, free", "Right there on the
  // farm": free with the fête, from level 3; tapped, the hen to train; her laps there: main.js startTraining; first on the shelf)
  training_ground: { level: 3, price: 0, keep: true, free: true },
  flowers: { level: 3, price: 400 }, birdbath: { level: 5, price: 800 }, beehives: { level: 7, price: 1800 }, duckhouse: { level: 9, price: 3000, pond: true },
  greenhouse: { level: 12, price: 6000 }, windmill: { level: 16, price: 12000 }, bandstand: { level: 21, price: 20000 }, statue: { level: 28, price: 40000 },      // (levels on the road of 50, 22 Nov 2026: 3, 4, 6, 8, 10, 13, 16, 20 before)
  // the grand decorations (24 Nov 2026, Audrey: "Grand decorations (Recommended)", one for each level from 41 to 49, each shown
  // to her as a picture first): the Golden Egg Fountain ("Yes, put it in (Recommended)")
  fountain: { level: 41, price: 40000, grand: true },
  rose_arbour: { level: 42, price: 45000, grand: true },      // ("Yes, put it in (Recommended)", 24 Nov 2026)
  dovecote: { level: 43, price: 52000, grand: true },      // ("Yes, put it in (Recommended)", 24 Nov 2026)
  tractor: { level: 44, price: 60000, grand: true },      // ("Yes, put it in (Recommended)", 24 Nov 2026)
  orchard: { level: 45, price: 70000, grand: true },      // ("Yes put it on but the glouton chickens would go in and try to steal apples and the farmer can run after them", 24 Nov 2026)
  tree_house: { level: 46, price: 80000, grand: true },      // ("Yes, put it in (Recommended)", 24 Nov 2026: its swing, a red squirrel, its window lit at night)
  hot_air_balloon: { level: 47, price: 92000, grand: true },
  // (the Sunday fête's keepsakes, 28 Nov 2026: not sold, won (FETE.keeps); put down free, anywhere on the land)
  fete_bunting: { level: 1, price: 0, keep: true },
  snowman: { level: 1, price: 0, keep: true, xmas: true },      // (Christmas morning's keepsake, 9 Dec 2026: there while the snow lies, back every winter)
  clean_sweep: { level: 1, price: 0, keep: true, sweep: true },      // (the Sunday games' Clean Sweep trophy, 2 Dec 2026, her "Yes, put it in": won with the first Clean sweep; a gold star on it for each, up to five)      // ("Yes, put it in (Recommended)", 24 Nov 2026: bobbing on its ropes, its pennant, its burner's flame)
  clock_tower: { level: 48, price: 105000, grand: true },      // ("Yes, put it in (Recommended)", 24 Nov 2026: the farm's own time on its clocks, its bell on the hour)
  topiary_garden: { level: 49, price: 120000, grand: true },      // ("Yes, put it in (Recommended)", 24 Nov 2026: the last grand decoration; butterflies, little birds on its hedge)
};
export const decorXp = id => Math.round(DECOR[id].price / 50);
// ---- the guardians (release 3, Audrey: "The guardians"): animals bought with coins from their level. The geese first
// (level 4, when the fox's visits are to start): Gertrude and Hector come to live by the pond. Then the dog (level 9), a
// Border Collie with his kennel, placed where you like on your land like a decoration (turned to face you a little to
// the right, as the village's), and named by the player (Audrey, 23 Oct: "People should be able to choose the name of
// the dog, the default can be biscuit"). XP a fiftieth of the price, as the decorations
export const FARM_JOBS = { coops: 3 };      // (from 3 coops since 13 Dec 2026: the test players, Claire with 4 coops tapping 10 to 12 cuddles one by one each visit; Audrey's "Shortcuts from 3 coops")      // (2 Dec 2026: the farmer's card's Cuddle everyone and Fill every feeder, from five coops: her "from 5 coops")
export const ANIMALS = { geese: { level: 5, price: 1200 }, dog: { level: 10, price: 2500, kennel: true } };      // (2,500 since 13 Dec 2026: nobody saved 4,000 for him in the test players' two weeks; her "Dog: clearer, 2,500 coins")      // (the road of 50 levels: 4 and 9 before)
export const DOG_NAME = 'Biscuit', KENNEL_DEG = -20;
// ---- the Show barn (17-18 Dec 2026, Audrey of the empty paddock, "We need to do something with this": her "Show barn", "For
// the day", "Every day, more at weekends", "Level 8, 2,500 coins"; the picture: "Yes, build it"): in the pasture, in the old
// field shelter's place, from level 8 for 2,500 coins; three show pens, three more to buy (up to six). From 8 in the morning
// a chicken of yours can be shown off in each for the day (from her card, or the barn's); home at 6. Villagers come to see
// them: 4 visits a day, 7 at weekends, between 9 and half past 5; each visit leaves coins in the box by the gate for each
// bird shown then (4, and 1 more for each of her stars) and an XP; a tap on the box: they're yours
// (18 Dec 2026, Audrey, "Am I supposed to see some visitors coming?": her "Visitor soon after", "More visits, fewer coins": about
// one an hour, 9 a weekday and 14 at weekends, each leaving 2 coins for each bird shown and 1 more for every two of her stars; a
// bird put in brings the day's next visit to soon after (pull: about 100 s; at most once in 40 minutes; never an extra one))
export const BARN = { level: 8, price: 2500, pens: 3, max: 6, more: [600, 900, 1200], open: 8, close: 18, from: 9, to: 17.5, visits: [9, 14], coins: 2, star: 1, xp: 1, built: 50, pull: 100, rest: 40 };
const barnDay = k => new Date(+k.slice(0, 4), +k.slice(4, 6) - 1, +k.slice(6, 8)).getTime();      // (a day's key: its local midnight)
// the visits of a day (its key): their times (ms), spread through the day, a little different each day
export function barnVisits(k) {
  const t0 = barnDay(k), we = [0, 6].includes(new Date(t0).getDay()), n = BARN.visits[we ? 1 : 0], slot = (BARN.to - BARN.from) / n;
  return Array.from({ length: n }, (_, i) => { const h = BARN.from + slot * (i + 0.15 + 0.7 * hash01('barn|' + k + '|' + i)); return new Date(t0).setHours(Math.floor(h), Math.floor((h % 1) * 60), 0, 0); });
}
// ---- Rusty's night visits (release 3; Audrey: "He takes the nest's eggs", "About twice a week"): from level 4, on about two
// nights in seven (the night's own luck, the same on every phone), between 11 pm and 2:30 am, Rusty slips out of his den
// to a coop: one whose pop door was left open if there is one, else a shut one (he scratches at it and goes home). At an
// open door: with the geese or the dog on the farm they hear him and chase him home first; without them he takes the
// nest's eggs (an empty nest: a peck on the nose). No bird is ever hurt. The doors: shut for the night by the player (the
// moon over each door), open again in the morning
export const FOX = { level: 5, chance: 2 / 7, from: 23, hours: 3.5 };
// a night: the evening's date (a time before noon belongs to the night before)
export const nightKey = t => dayKey(t - 12 * 3600e3);
const prevNight = k => nightKey(nightStart(k) - 1);
const nightStart = k => new Date(+k.slice(0, 4), +k.slice(4, 6) - 1, +k.slice(6, 8), 12).getTime();      // (its noon)
export const foxNight = k => hash01('fox|' + k) < FOX.chance;
// the automatic doors (release 4; Audrey, 27 Oct: "starting at cosy the coop door are automatic. They close automatically
// but sometimes, rarely, it doesn't work and that's when [Rusty] comes"; "About once a month"): a Cosy or Deluxe coop's
// pop door shuts itself at night; about one night in thirty it sticks open, and that night Rusty comes (shut by hand, it
// keeps him out like any other)
export const AUTO_DOOR = { look: 3, stuck: 1 / 30 };
export const autoDoor = c => !!c && lookOf(c) >= AUTO_DOOR.look;
export const doorStuck = (c, k) => autoDoor(c) && hash01('stuck|' + c.id + '|' + k) < AUTO_DOOR.stuck;
const shutFor = (c, k) => c.shut === k || (autoDoor(c) && !doorStuck(c, k));      // (by hand, or by itself)
const foxComes = (coops, k) => foxNight(k) || coops.some(c => doorStuck(c, k));
export const foxAt = k => new Date(+k.slice(0, 4), +k.slice(4, 6) - 1, +k.slice(6, 8), FOX.from).getTime() + Math.floor(hash01('foxt|' + k) * FOX.hours * 60) * 60e3;
const foxSeenFrom = now => new Date(now).getHours() < 12 ? nightKey(now) : prevNight(nightKey(now));      // (a farm from before the visits: none for a night already over)
export const animalXp = id => Math.round(ANIMALS[id].price / 50);
// ---- the geese's trust (release 3; the plan: "The geese don't like the farmer at first. They hiss and chase him (he runs,
// his hat flies off). Visit them regularly and little by little they trust him, until they let him cuddle them"; Audrey:
// "A gate in their fence", "About a week", and for their trust "Cuddles, hearts, a little XP", "They greet him", "Braver
// guards"). A visit counts once a day (the phone's calendar): cross at first (they chase the farmer out of their field),
// wary from the 3rd day's (they hiss from afar and eat the corn once the farmer steps back), curious from the 5th (they
// come and eat by the farmer), friends from the 7th (cuddles, as the hens': one counts every 6 hours; a hello at the fence;
// quicker after Rusty). XP for each visit that counts, and for becoming friends
// Their love fades too (8 Dec 2026, Audrey: "The love of the geese decreases if the farmer doesn't visit often enough"; her
// choices "A heart every 3 days away" and "All the way to Cross"): three whole days without the farmer coming (a visit, a
// cuddle, a game of chase), a heart goes; another every three more days, down to Cross. Worked out from the last day he came
// (`seen`, saved, checked), nothing taken away until then: back again, his visit counts from where their love has got to
export const GEESE_TRUST = { at: [0, 3, 5, 7], visitXp: 3, friendsXp: 20, fade: 3 };
const geeseLevel = n => GEESE_TRUST.at.filter(k => n >= k).length - 1;
const keyDays = k => Math.round(Date.UTC(+k.slice(0, 4), +k.slice(4, 6) - 1, +k.slice(6, 8)) / DAY_MS);      // (a day's key as a count of days)
// ---- the wheat field (release 1 step 9e; the 2D game's, Audrey's own idea; Audrey, 25 Oct: "On your land from the
// start"): sown for 20 coins, ripe 4 hours later; harvested, grain for the feeders (used before coins: a unit of grain is a
// unit of feed) and XP. Starting values (the balance is step 11)
// A second field (12 Nov 2026, Audrey's choice "Buy more, by level"): from level 12, for 1,200 coins (the level and the
// coins both); sown, grown and harvested on its own, like the first. Saved as wheat2 (not there: not bought)
export const WHEAT = { sow: 20, grow: 4 * 3600e3, grain: 20, xp: 12, max: 120, second: { level: 14, price: 1200 } };      // (the second field at 14 on the road of 50: 12 before)
// ---- honey (Audrey, 25 Oct: "Bees are great idea, let’s make sure the farmer can harvest the honey and sell it !"): the
// beehives (a decoration) fill a jar every 8 hours, up to 6; harvested, the jars are sold like eggs
export const HONEY = { every: 8 * 3600e3, max: 6, price: 15, xp: 3 };
// ---- village orders (7 Nov 2026, Audrey: "Just feeding the chickens is not enough"; her choice: "Village orders: villagers
// ask for a basket (eggs, fish, honey, grain): fill it for coins, XP and sometimes a surprise"). From level 3, at most
// three at a time at the farm's stall, a new one every 3 hours (two at once when they start). The eggs, fish and honey
// set aside for them as they come (the oldest order first, instead of being sold), the grain from the store when the
// basket goes; delivered: paid more than selling it all (pay x its worth), and its XP, and one basket in four a surprise
// (a tin of worms, a sack of grain or extra coins). A villager's order: one thing (or two) of what they like, as much as
// the farm's level makes sense of. Never in a hurry: an order waits for you (or "Not this one": another comes in a while)
export const ORDERS = { level: 3, max: 3, every: 3 * 3600e3, first: 2, gap: 30 * 60e3, worth: { eggs: 6, fish: 22, honey: 15, grain: 1.5, carrot: 3, straw: 4, pump: 18, lettuce: 2, peas: 3, corn: 8, beet: 10, sunf: 14, tomato: 5, apple: 24 }, pay: 1.4, most: { eggs: 30, fish: 5, honey: 5, grain: 60, carrot: 18, straw: 18, pump: 4, lettuce: 18, peas: 18, corn: 8, beet: 8, sunf: 6, tomato: 12, apple: 2 },
  more: { level: 15, max: 4 }, mix: { level: 9, chance: 0.22, pay: 1.5, part: 0.7 } };      // (a fourth order at 15, mixed baskets at 9 on the road of 50: 12 and 8 before)
// (15 Nov 2026, Audrey: "a bigger diversity in the village orders": the five new vegetables asked for too; a fourth order at
// a time from level 12; from level 8 a mixed basket now and then: three different things, a little less of each, paying
// half as much again)
export const ordersMax = L => L >= ORDERS.more.level ? ORDERS.more.max : ORDERS.max;
// ---- the pantry (10 Nov 2026, Audrey: "I should be offered to keep it sell I need a storage"; "If the eggs are sold
// instantly, how do I collect them for orders ? They should go to the storage too until u decide to sell or not"; her
// choices: "One pantry", "Limited, bigger shelves can be bought in the shop with real money otherwise they will become
// bigger as levels are going up", eggs "Straight to storage"): one shelf for each thing collected (the eggs and the honey
// new: they were sold as collected; the grain store, the vegetable basket and the fish box are its other shelves). A
// shelf's size: its base, 5% more for each level past 5, half as much again with the bigger shelves bought. Sold from
// there, a shelf at a time (what the open orders still want is kept unless asked); the orders take from it when they go
export const PANTRY = { coins: 5000, coinsLv: 3, base: { eggs: 24, honey: 6, grain: 120, carrot: 30, straw: 30, pump: 10, lettuce: 30, peas: 30, corn: 16, beet: 16, sunf: 12, fish: 12, tomato: 24 }, grow: 0.05, from: 5, bought: 1.5, price: { honey: 15, grain: 1, carrot: 3, straw: 4, pump: 18, lettuce: 2, peas: 3, corn: 8, beet: 10, sunf: 14, tomato: 5 }, eggMax: 40 };
export const PANTRY_IDS = ['eggs', 'honey', 'grain', 'carrot', 'straw', 'pump', 'lettuce', 'peas', 'corn', 'beet', 'sunf', 'tomato', 'fish'];
const shelfSize = (k, level, big) => Math.round(PANTRY.base[k] * (1 + PANTRY.grow * Math.max(0, pace(level) - PANTRY.from)) * (big ? PANTRY.bought : 1));      // (grows at the old road's pace: `pace`)      // (a shelf's size at a level; the save's check: no shelf holds more than its size at the save's own level)
// (14 Dec 2026, Audrey: "I think some orders can ask for an apple egg"; her "Yes, now and then": a Glutton's apple egg,
// once she has her apple tree; tapped while an order wants one, it goes to that order, not sold; worth four eggs there)
export const ORDER_ITEMS = ['eggs', 'fish', 'honey', 'grain', 'carrot', 'straw', 'pump', 'lettuce', 'peas', 'corn', 'beet', 'sunf', 'tomato', 'apple'];
const STORE_ITEMS = ['eggs', 'honey', 'grain', 'carrot', 'straw', 'pump', 'lettuce', 'peas', 'corn', 'beet', 'sunf', 'tomato'];      // (an order's that come from a store when it goes: the grain store, the garden's basket)
export const VILLAGERS = {
  potts: { e: '🧁', wants: ['eggs', 'eggs', 'honey', 'carrot', 'pump', 'beet', 'sunf', 'apple'] }, finch: { e: '🐠', wants: ['fish'] }, lily: { e: '🫖', wants: ['eggs', 'honey', 'straw', 'lettuce', 'tomato', 'apple'] },
  tom: { e: '🌾', wants: ['grain', 'grain', 'eggs', 'corn', 'sunf'] }, amara: { e: '🩺', wants: ['eggs', 'fish', 'carrot', 'lettuce', 'peas', 'beet', 'tomato'] }, clara: { e: '🏫', wants: ['eggs', 'straw', 'carrot', 'peas', 'corn'] },
  marco: { e: '☕', wants: ['eggs', 'fish', 'straw', 'lettuce', 'corn', 'tomato'] }, fete: { e: '🎪', wants: ['eggs', 'fish', 'honey', 'grain', 'pump', 'corn', 'sunf'] },
};
// how much of a thing an order asks for at a level (r: 0..1, a little more or less)
export function orderAmount(k, L, r = 0.5) {
  L = pace(L);      // (the amounts grow at the old road's pace)
  if (k === 'eggs') return Math.max(3, Math.min(ORDERS.most.eggs, Math.round((3 + L / 2) * (0.8 + 0.4 * r))));
  if (k === 'fish') return Math.min(ORDERS.most.fish, 1 + Math.floor(L / 6) + (r > 0.7 ? 1 : 0));
  if (k === 'honey') return Math.min(ORDERS.most.honey, 1 + Math.floor(L / 8) + (r > 0.7 ? 1 : 0));
  if (k === 'corn' || k === 'beet') return Math.min(ORDERS.most[k], 2 + Math.floor(L / 8) + (r > 0.6 ? 1 : 0));
  if (k === 'sunf') return Math.min(ORDERS.most.sunf, 1 + Math.floor(L / 10) + (r > 0.7 ? 1 : 0));
  if (k === 'carrot' || k === 'straw' || k === 'lettuce' || k === 'peas') return Math.max(3, Math.min(ORDERS.most[k], Math.round((3 + L / 4) * (0.8 + 0.4 * r))));
  if (k === 'pump') return Math.min(ORDERS.most.pump, 1 + Math.floor(L / 12) + (r > 0.75 ? 1 : 0));
  if (k === 'tomato') return Math.min(ORDERS.most.tomato, 3 + Math.floor(L / 10) + (r > 0.6 ? 1 : 0));
  if (k === 'apple') return L >= 30 && r > 0.75 ? 2 : 1;
  return Math.min(ORDERS.most.grain, 5 * Math.round((10 + 2 * L) * (0.8 + 0.4 * r) / 5));
}
// what an order pays: its coins and XP (from what it asks for); its surprise, if it has one (worked out from its own number,
// so it's the same whenever it's looked at): 'worms', 'grain' or 'coins'
export function orderPay(o) {
  let w = 0; for (const k of ORDER_ITEMS) w += (o.items[k] || 0) * ORDERS.worth[k];
  const mix = Object.keys(o.items).length >= 3 ? ORDERS.mix.pay : 1;      // (a mixed basket: half as much again)
  return { coins: Math.round(ORDERS.pay * w * mix) + 10, xp: Math.round(w * mix / 12) + 2 };
}
export function orderSurprise(o, fishing) {
  const h = hash01('order|' + o.id + '|' + o.t); if (h >= 0.25) return null;
  const k = Math.floor(h * 12) % 3; return k === 0 && fishing ? 'worms' : k === 1 ? 'grain' : 'coins';
}
export const SURPRISE = { worms: 10, grain: 20, coins: 0.5 };
// ---- the daily egg hunt (7 Nov 2026, Audrey's choice: "Daily egg hunt: each day a hen hides a golden egg somewhere on the
// farm for you to find"): from level 2, one a day (the phone's own day), hidden by one of the farm's hens (who, from the
// day's own number; main.js where, on your land, near a bush, a tree, a rock or something standing about). Found: coins
// and XP, more for each day in a row up to a week (20 + 10 a day: 30 .. 90 coins; 3 + 1 a day XP), and all of them
// counted. Saved: the day the last was found, how many days in a row, how many in all
export const HUNT = { level: 2, coins: 20, coinsDay: 10, xp: 3, xpDay: 1, week: 7 };
// Mrs Potts' basket (28 Nov 2026, Audrey's pick from the ideas to bring players back, her "Yes, as drawn"): from the level
// the villagers come (3), a little basket by the stall each day the farm is played, seven in turn, the seventh a golden egg;
// a day missed loses nothing (the next one waits). Each gift is something the farm already has; where it can't be given
// (fishing or the garden not open yet, a full bag or shelf), coins in its place
export const BASKET = { level: 3, gifts: [
  { k: 'coins', c: 50, cl: 5 }, { k: 'worms', n: 5, c: 40 }, { k: 'carrot', n: 6, c: 40 }, { k: 'grain', n: 30, c: 40 },
  { k: 'coins', c: 80, cl: 8 }, { k: 'straw', n: 4, c: 60 }, { k: 'gold', c: 100, cl: 10, xp: 20 }] };
// ---- Christmas (9 Dec 2026, Audrey's pick "Winter surprises" after the test players' two weeks, as drawn: "Yes, put it in"):
// from 1 to 24 December a stocking on the farmhouse porch, a little gift in it each day you play (coins, worms, vegetables,
// grain, now and then a golden egg; the 24th's a big golden egg); a day missed loses nothing, the next one waits. Christmas
// morning (25 December to 6 January): a present by the farmhouse door: the snowman, to keep (put down free; he's there
// while the snow lies, back every winter), 500 coins, and one more egg from every hen that day
export const ADVENT = { level: 3, days: 24, gifts: [
  { k: 'coins', c: 60, cl: 6 }, { k: 'worms', n: 5, c: 40 }, { k: 'carrot', n: 6, c: 40 }, { k: 'coins', c: 80, cl: 8 }, { k: 'grain', n: 30, c: 40 },
  { k: 'straw', n: 4, c: 60 }, { k: 'gold', c: 100, cl: 10, xp: 20 }, { k: 'coins', c: 100, cl: 8 }, { k: 'worms', n: 8, c: 60 }, { k: 'lettuce', n: 6, c: 50 },
  { k: 'coins', c: 120, cl: 10 }, { k: 'pump', n: 2, c: 80 }, { k: 'gold', c: 120, cl: 10, xp: 20 }, { k: 'grain', n: 40, c: 60 }, { k: 'coins', c: 150, cl: 10 },
  { k: 'worms', n: 10, c: 70 }, { k: 'carrot', n: 8, c: 60 }, { k: 'coins', c: 150, cl: 12 }, { k: 'straw', n: 6, c: 80 }, { k: 'gold', c: 150, cl: 12, xp: 25 },
  { k: 'coins', c: 200, cl: 12 }, { k: 'worms', n: 10, c: 80 }, { k: 'grain', n: 50, c: 80 }, { k: 'gold', c: 300, cl: 20, xp: 40 }] };
export const XMAS = { level: 3, coins: 500, to: 106, eggAt: [30, 150] };      // (the present: 25 December to 6 January; each hen's extra egg 30 to 180 minutes after it's opened)
export const adventOn = now => { const d = new Date(now); return d.getMonth() === 11 && d.getDate() <= ADVENT.days; };
export const xmasOn = now => { const d = new Date(now), k = (d.getMonth() + 1) * 100 + d.getDate(); return k >= 1225 || k <= XMAS.to; };
export const xmasYear = now => { const d = new Date(now); return d.getMonth() === 11 ? d.getFullYear() : d.getFullYear() - 1; };      // (the Christmas a date in its days belongs to)
export const xmasEggAt = (t, henId) => Math.round(t + (XMAS.eggAt[0] + XMAS.eggAt[1] * hash01('xmas|' + henId + '|' + t)) * 60e3);
// ---- farm moments (17 Nov 2026, Audrey's pick from the test players' ideas: "Farm moments"; the first one built 20 Nov,
// "Carry on"): now and then, as the farm opens or the game comes back after a while, a little surprise. The first: a hen
// out of her pen somewhere on the farm; found and tapped, the farmer carries her home (a cuddle's worth of love, a few
// coins). By day (7:30 to 20:00, the farm's own clock), from level 2, one every 3 hours at most, about one time in two
// (the very first time for sure); one not found by 20:30 goes home by herself. Saved: the one going on (which hen, where
// she is, since when), when the last began, how many found
// The second (20 Nov 2026, "Carry on"): a rainy day: a shower of two and a half minutes over the farm, puddles, and worms
// coming up on your land to tap into the worm bag (12 at most a shower; the bag full: 3 coins each instead); the first
// one for sure once fishing's open. One every 2 hours at most (it was 3)
// The third (20 Nov 2026, "Carry on"): a lost chick: while a coop has chicks (their first day), one of them wanders off
// a little way, peeping; found and tapped, the farmer carries it back to its mum (her happy hop; a cuddle's worth of love
// for her, a few coins); the first one for sure once there are chicks
export const MOMENTS = { level: 2, from: 7.5, to: 20, home: 20.5, gap: 2 * 3600e3, chance: 0.5, hen: { coins: 15, coinsL: 2, xp: 3 }, rain: { secs: 150, worms: 12, full: 3 }, chick: { coins: 10, coinsL: 2, xp: 3 },
  visit: { who: 'potts', mins: 10, pay: 2, part: 0.6 },
  // a snowy day (23 Nov 2026, Audrey: "Can we add snow in the game for winter. Please suggest from when to when"; her choices
  // "1 Dec – 28 Feb", "Snowy days now and then"): in place of a rainy day, more often in December and January; three minutes
  // of snowfall, then the farm white for three hours, melting away over its last forty minutes
  snow: { secs: 180, lie: 3 * 3600e3, melt: 40 * 60e3, odds: { 12: 0.75, 1: 0.75, 2: 0.5 },
    // (1 Dec 2026, Audrey: "maybe the snow should stick no? … not early December just yet?"; her choice "Longer mid-winter": from
    // 20 December to the end of January a snowfall stays, white till 1 February (the first then for sure, the rain all snow, fresh falls
    // now and then), then thaws over a day and a half; early December and February: a snowy day melts after its three hours)
    // (6 Dec 2026, Audrey: "the snow should be more present it's December 6th and I have seen it only once. It will be Christmas
    // soon it should be full on": deep winter from 1 December, the farm white all December and January (snowCover), light
    // flurries now and then besides the snowy days (flurry: on for its minutes of every period, by the clock))
    deep: { thaw: 36 * 3600e3 }, flurry: { every: 20, on: 7 } } };
// deep winter: 1 December to 31 January, by the phone's own calendar; its snow lies till 1 February, midnight (deepEnd)
export function deepSnow(now = Date.now()) { const d = new Date(now), k = (d.getMonth() + 1) * 100 + d.getDate(); return k >= 1201 || k <= 131; }
// a light flurry now and then in deep winter (by the clock: the same on every phone at the same time)
export function snowFlurry(now = Date.now()) { const F = MOMENTS.snow.flurry; return deepSnow(now) && Math.floor(now / 60e3) % F.every < F.on; }
export function deepEnd(t) { const d = new Date(t); return new Date(d.getMonth() === 11 ? d.getFullYear() + 1 : d.getFullYear(), 1, 1).getTime(); }
// the snow's season: 1 December to 28 February, by the phone's own calendar
export function snowSeason(now = Date.now()) { const d = new Date(now), k = (d.getMonth() + 1) * 100 + d.getDate(); return k >= 1201 || k <= 228; }      // (a visitor, 21 Nov 2026: who comes, how long she waits, double pay, a little of what an order of it asks)
// ---- the vegetable garden (7 Nov 2026, Audrey's choice: "Vegetable garden: grow carrots, strawberries and pumpkins, which
// grow at different speeds; treats the hens love"): from level 4, three raised beds on your land by the farmhouse (moved
// like a decoration). Sow a bed (its seeds a few coins): carrots are ripe in an hour, strawberries in 3, pumpkins in 8 (also
// while the game's closed); pick it: its vegetables into your basket, and XP. The basket's vegetables are treats for a
// coop's birds (one a day for each coop, by day: each hen lays an extra egg soon after, two after a pumpkin; strawberries
// and pumpkins give every bird there a little experience too) and what the villagers ask for in their orders (from the
// basket when the order goes, as the grain from the store). Saved: where the garden is, each bed's crop and when it's
// ripe, the basket; a coop's last treat
// More beds (12 Nov 2026, Audrey: "we might want to think about extending them and the [wheat] field with levels or money.
// Needs to be relevant as the game cannot become too easy either"; her choice: "Buy more, by level"): a fourth bed from
// level 9 for 400 coins, a fifth from level 14 for 900, a sixth from level 20 for 2,000 (the level and the coins both), in a
// second row behind the first three. Saved: simply how many beds the garden has (never more than the level allows)
export const GARDEN = { level: 4, beds: 3, more: [{ level: 11, price: 400 }, { level: 18, price: 900 }, { level: 29, price: 2000 }, { level: 32, price: 3000 }, { level: 37, price: 4000 }, { level: 43, price: 5000 }, { level: 50, price: 6000 }], max: { carrot: 30, straw: 30, pump: 10 }, eggAt: [20, 50], eggSpread: 10 };
export const bedsMost = level => GARDEN.beds + GARDEN.more.filter(m => level >= m.level).length;
export const CROPS = {
  carrot: { grow: 1 * 3600e3, seed: 5, n: 6, xp: 1, treat: 3, eggs: 1, exp: 0, e: '🥕' },
  straw: { grow: 3 * 3600e3, seed: 10, n: 6, xp: 2, treat: 3, eggs: 1, exp: 8, e: '🍓' },
  pump: { grow: 8 * 3600e3, seed: 20, n: 2, xp: 4, treat: 2, eggs: 2, exp: 8, e: '🎃' },
  // (15 Nov 2026, Audrey: "extend the fields to grow vegetables. Introduce new ones and it becomes a real part of the game":
  // five more, each from its own level (the first three with the garden); claude/vegetables-plan.md)
  lettuce: { grow: 0.5 * 3600e3, seed: 3, n: 6, xp: 1, treat: 3, eggs: 1, exp: 0, e: '🥬', level: 7 },
  peas: { grow: 2 * 3600e3, seed: 8, n: 8, xp: 2, treat: 3, eggs: 1, exp: 8, e: '🫛', level: 11 },
  corn: { grow: 4 * 3600e3, seed: 12, n: 4, xp: 3, treat: 2, eggs: 1, exp: 8, e: '🌽', level: 14 },
  beet: { grow: 5 * 3600e3, seed: 15, n: 4, xp: 3, treat: 2, eggs: 1, exp: 8, e: '🍠', level: 19 },
  sunf: { grow: 6 * 3600e3, seed: 18, n: 3, xp: 4, treat: 2, eggs: 2, exp: 8, e: '🌻', level: 24, field: true },      // (field: grown in the sunflower field since 7 Dec 2026, not the beds: SUNFIELD)
  // (29 Nov 2026, Audrey: "Is the greenhouse doing anything ? It gives the impression that you can grow tomatoes"; her choice
  // "Grow tomatoes in it"): grown in the greenhouse, not the beds (gh), with it (level 12); a vegetable like the rest after
  tomato: { grow: 90 * 60e3, seed: 0, n: 1, xp: 1, treat: 3, eggs: 1, exp: 8, e: '🍅', level: 12, gh: true },
};
// ---- the greenhouse (29 Nov 2026): its four plants ripen a tomato every 90 minutes, up to 12 waiting on them; a tap picks
// them all into the pantry (what doesn't fit is sold), an XP for every two. Saved: tomato { n: ripe at at, at } (as the honey)
export const GREENHOUSE = { every: 90 * 60e3, max: 12 };
// ---- each breed's own feed (15 Nov 2026, Audrey: "The farmer will be able to create food adapted for each breed"; her
// choice: "One more egg a day"): three of a breed's favourite vegetable mixed into its coop's grain: for three days each hen
// there lays one more egg a day (in the afternoon; the feeder must have feed in it, as for any egg). Plain feed works as
// ever. From level 6, and the vegetable's own level. Saved on the coop: fav { t: when mixed, crop }
export const FEEDS = { level: 7, need: 3, ms: 3 * 86400e3, fav: { rir: 'carrot', orp: 'straw', sil: 'lettuce', aya: 'pump', call: 'peas', leg: 'corn', pol: 'sunf', bra: 'beet', pea: 'corn', sus: 'peas', mar: 'pump', ara: 'corn', coc: 'lettuce' } };
export const favOf = breed => FEEDS.fav[baseBreed(breed)] || null;
export const favEggAt = (henId, day) => Math.round(day + (14 + 3 * hash01('fav|' + henId + '|' + day)) * 3600e3);
// (16 Nov 2026, Audrey: "I would like the fields and beds to be part of the initial map and the player just need to unlock
// them"; her choice "Fixed for good"): the kitchen garden and the two wheat fields have their own places by the farmhouse
// (models/village.json 'fixed'; fields.py makes their ground the home field's); they can't be moved, and a save has them there
export const FIXED = { garden: { x: -33, z: -23, deg: 90 }, wheat: { x: -25.25, z: -30.75, deg: 0 }, wheat2: { x: -19.9, z: -32, deg: 0 } };
export const cropLevel = k => (CROPS[k] && CROPS[k].level) || GARDEN.level;
export const CROP_IDS = Object.keys(CROPS);
export const BED_CROPS = CROP_IDS.filter(k => !CROPS[k].gh && !CROPS[k].field);      // (what a bed can grow: not the greenhouse's tomatoes, nor the sunflowers: their own field)
// ---- the sunflower field (7 Dec 2026, Audrey: "There is a sunflower field so let's use that instead of the beds for sunflower"; her
// choices "Like the wheat field" and "Wild, padlock sign"): the village's sunflower bed by the farmhouse, the farm's from level 24 (wild
// with a padlock sign before): sown for 40 coins, it grows six hours (shoots, then leafy stems with green buds, then in flower); a tap
// then cuts its 10 heads, their seeds into the pantry (as many as its shelf has room for: none, and they wait on the plants), XP. The
// beds no longer grow sunflowers (any already growing in one finish). Saved: sunf { ripe } (0: not sown; else when it flowers)
export const SUNFIELD = { level: 24, sow: 40, grow: 6 * 3600e3, heads: 10, xp: 14 };
// a treat's extra egg k from a hen: 20 or 50 minutes after it (and a few minutes of her own)
export const treatEggAt = (t, henId, k) => Math.round(t + (GARDEN.eggAt[k] + GARDEN.eggSpread * hash01('treat|' + henId + '|' + t + '|' + k)) * 60e3);
// Apple's own rating stars, asked for after a win (14 Dec 2026, Audrey: "Ask for a rating after a win", her yes to the
// rules): once the farm has been played on 3 different days, and at most once in 4 months (Apple shows it at most 3 times
// a year itself); never for a player under 13 (main.js asks age.js); the app only (review.js)
export const REVIEW = { days: 3, gap: 120 * 86400e3 };
// the first-time tips (14 Dec 2026, Audrey: "When you start the game, are all the features guided?", her "First-time tip
// cards", "Yes, put them in"): each shown once, at most one a visit (main.js), in this order of need; the ones shown kept
export const TIP_IDS = ['barnnew', 'barn', 'goldegg', 'rarefish', 'tricks', 'apple', 'honey', 'jobs', 'mile', 'sit1', 'sit2', 'born1', 'born2', 'born3'];
export const BROOD_SHOW = { sit: ['sit1', 'sit2'], born: ['born1', 'born2', 'born3'] };      // (a hen on her eggs, her chicks: the card by itself these first times, 27 Dec 2026)      // (barnnew, barn: the Show barn's news for a farm past its level, and how it works once built: 18 Dec 2026)
export const huntPay = streak => { const k = Math.min(HUNT.week, Math.max(1, streak)); return { coins: HUNT.coins + HUNT.coinsDay * k, xp: HUNT.xp + HUNT.xpDay * k }; };          // (the tin's worms, the sack's grain, half again in coins)
// ---- the peacock's feathers (Audrey, 1 Nov: "His dropped feathers (Recommended)"): now and then (one every 12 hours) he
// drops a feather from his train in his yard, three lying there at most; a tap on one: picked up and sold, a fine one
export const FEATHERS = { every: 12 * 3600e3, max: 3, price: 40, xp: 5 };
// ---- the Glutton's apples (6 Nov 2026, Audrey: "Do we still have the apple trees for the gloutons chickens?"; then "Yes,
// with the apple egg", as in the Unity version; then "I'd like the tree outside the coop as the gluton escape to eat"): a
// little apple tree in a tub just outside a chicken coop's pen, on one side of it (side: 'l' or 'r', where there's room:
// main.js), planted the first time a Glutton hen lives there, kept after (it moves with the coop). An apple ripens on it every 3 hours, 4 at most (also while the game's
// closed); while you watch, now and then she hops up, knocks one down and eats it; after two, she lays an apple egg by the
// tree (not while one's waiting there): a tap, and it's sold for 3 of her breed's eggs
// (11 Nov 2026, Audrey: the tree "Grows, and gives more": it holds one more apple from Snug, tier 2, and one more at Deluxe, tier 4)
const appleMost = tier => APPLES.max + (tier >= 2 ? 1 : 0) + (tier >= 4 ? 1 : 0);
export const APPLES = { every: 3 * 3600e3, max: 4, first: 2, perEgg: 2, eggs: 3, xp: 3 };
// ---- fishing (release 5; game-plan-v2.md §8; Audrey, 28 Oct: the fish "Perfect, carry on"; the legendary ones "Photo,
// then let go", "and on top of that each time the farmer fishes a new breed of fish he is happy and does a little
// celebration"): the pond from level 3 (2 since 7 Nov 2026), the river from level 8, seven fish in each (four common, two rare, one legendary
// with a name), drawn by weight (w, out of 100 in each water). A worm a cast: found by the chickens who love the farmer
// (Audrey, 28 Oct: "that would be cute if the chickens get them to the farmer up to 3 a day per chicken if the chicken loves
// the farmer and the farmer goes and asks for it"; then "Replace them", "1, 2 or 3 by love", "One visit, all her worms"):
// Friendly 1 a day, Trusting 2, Best friend 3, all given in one visit; more in tins of ten. (Before: 4 free each morning,
// oldFree: what an older save may still hold of them, kept as worms.)
// A fish caught goes live to the village's aquarium shop (sold there and then, its price a little more the bigger it is);
// a legendary one has its photo taken and goes back into the water (the village paper buys the photo). XP for each, more
// for a fish new to you. Your count and your biggest of each kept (the Breed Book's fish pages)
// free coins for a short video, in the app's shop (24 Nov 2026, Audrey: "Ads before launch"; her 2 Nov choices: "Free coins in
// the shop (Recommended)", "5 a day (Recommended)", "Contextual for everyone (Recommended)"): only when the player chooses to
// watch, ADS.coins once a video has played to the end (the ad company says so: ads.js), ADS.day a day (the save's `ads`
// { d: the day, n: watched that day }, checked)
export const ADS = { coins: 150, day: 5 };
export const FISHING = { strong: 0.65, pond: 2, river: 9, byTrust: [0, 1, 2, 3], oldFree: 4, tin: { n: 10, price: 60 }, box: 12, net: 60, maxWorms: 30, firstXp: 3, gift: 10 };      // (firstXp 10 before 25 Dec 2026: six kinds in the pond took a new farm from level 3 to 5 in one trip; Audrey: "Ralentir un peu")      // (the pond at 2 since 7 Nov 2026, Audrey: "fishing should be quickly available", "Level 2"; gift: a tin of worms to start with, once)
// (9 Nov 2026 night, Audrey: "It needs to take time to fish all the different species", "Introduce more fish species"; her
// choices "Time of day + one tin a day", "Keep net, sell at the end"): twenty fish, ten a water: six common, three rare,
// one legendary. when: the hours a rare one bites ([from, to), the game's clock: early morning or evening); a legendary one
// only once every other fish of its water has been caught. One tin of worms a day (FISHING.tin, the bag's `tin`: the day
// it was bought). A catch goes into the keep net (the bag's `net`), sold at the end of the trip, or kept in the fish box
// (`box`, FISHING.box at most) for the villagers' orders
export const FISH_RULES = {
  rudd: { water: 'pond', rare: 0, w: 22, price: 9, xp: 1, cm: [15, 30] }, roach: { water: 'pond', rare: 0, w: 24, price: 8, xp: 1, cm: [12, 25] },
  perch: { water: 'pond', rare: 0, w: 16, price: 11, xp: 1, cm: [15, 35] }, tench: { water: 'pond', rare: 0, w: 11, price: 14, xp: 2, cm: [20, 45] },
  bream: { water: 'pond', rare: 0, w: 12, price: 13, xp: 2, cm: [25, 50] }, crucian: { water: 'pond', rare: 0, w: 13, price: 12, xp: 1, cm: [12, 30] },
  golden_tench: { water: 'pond', rare: 1, w: 7, price: 70, xp: 6, cm: [20, 40], when: [6, 10] }, koi: { water: 'pond', rare: 1, w: 6, price: 90, xp: 6, cm: [30, 60], when: [17, 22] },
  sunfish: { water: 'pond', rare: 1, w: 7, price: 60, xp: 6, cm: [8, 18], when: [11, 15] },
  big_bertha: { water: 'pond', rare: 2, w: 2.5, price: 300, xp: 25, cm: [85, 95] },
  minnow: { water: 'river', rare: 0, w: 24, price: 6, xp: 1, cm: [5, 10] }, gudgeon: { water: 'river', rare: 0, w: 20, price: 8, xp: 1, cm: [8, 15] },
  dace: { water: 'river', rare: 0, w: 18, price: 10, xp: 1, cm: [15, 25] }, chub: { water: 'river', rare: 0, w: 11, price: 15, xp: 2, cm: [30, 50] },
  bleak: { water: 'river', rare: 0, w: 16, price: 7, xp: 1, cm: [8, 15] }, barbel: { water: 'river', rare: 0, w: 9, price: 18, xp: 2, cm: [35, 70] },
  brown_trout: { water: 'river', rare: 1, w: 7, price: 80, xp: 6, cm: [25, 50], when: [6, 10] }, grayling: { water: 'river', rare: 1, w: 6, price: 90, xp: 6, cm: [25, 45], when: [17, 22] },
  rainbow_trout: { water: 'river', rare: 1, w: 7, price: 70, xp: 6, cm: [25, 55], when: [11, 15] },
  old_snapjaw: { water: 'river', rare: 2, w: 2.5, price: 400, xp: 25, cm: [100, 110] },
};
export const FISH_IDS = Object.keys(FISH_RULES);
export const fishLevel = id => FISHING[FISH_RULES[id].water];
// a fish's price for its size (a legendary one: the photo's fixed price)
export function fishPrice(id, cm) { const R = FISH_RULES[id]; return R.rare === 2 ? R.price : Math.round(R.price * (0.8 + 0.4 * (cm - R.cm[0]) / (R.cm[1] - R.cm[0]))); }
// ---- the first day's guide (release 1 step 10; Audrey: "Scenes from the 3D farm" for the pictures before it): five
// little things to do on a new farm, one at a time, each a few coins; the last a bonus
// (24 Dec 2026, Audrey: "for new players how to feed the hens is not clear, and the field of wheat also needs to be introduced",
// "more explanation and guidance is needed at the start": feeding right after the first egg, then where the grain comes from)
export const GUIDE = ['eggs', 'feed', 'sow', 'cuddle', 'jobs', 'shop'];
// ---- the assisted tasks after the first day (24 Dec 2026, Audrey: "Positive feedback on the first assisted tasks to learn how to
// do things(cuddle etc) so do more of that"): each new thing, the first time it can be done: a little card and the arrow, as
// the first day's guide; its coins and XP when it's done with them. `learn`: those done, or skipped; a farm from before: all
export const LEARN = ['harvest', 'order', 'fish', 'run', 'show', 'door', 'sell', 'garden', 'pick', 'treat', 'mile', 'fete'];      // (sell to fete: 25 Dec 2026, what the three test players were never shown: guidance-review.md)
export const GUIDE_FEED = 0.2, GUIDE_GRAIN = 8;      // (a new farm with the guide: the feeder low, 14 hours' worth, and Grandma's sack of grain, enough to fill it for nothing)
export const GUIDE_COINS = 10, GUIDE_BONUS = 30, GUIDE_XP = 5, GUIDE_XP_BONUS = 10, LEARN_XP = 2;      // (XP since 7 Nov 2026: level 2 during it, 3 by its end)
// ---- seasonal dresses for the coops (release 4; Audrey, 27 Oct: seasonal coops, "The next one will be Christmas and should
// only be a dress for any coop", "In season, kept forever (Recommended)", "1,500 coins (Recommended)", "1 Dec to 6 Jan
// (Recommended)"): on sale in the farm shop in its season (from..to, month and day on the phone's own calendar, both
// days in), or won (a first place at the County show or the National Championship judged in its season); then yours for
// good: put on any coop, or taken off, from its card, any time of year. What it looks like: main.js coopParts
export const DRESSES = { xmas: { price: 1500, from: [12, 1], to: [1, 6] } };
// ---- themed buildings for the coops (13 Nov 2026, Audrey: "a different design with something extravagant, we could create
// themes and collections … once they bought the design can reuse it later and switch between what they own"). Her choices:
// a whole new building in place of the coop; one for each breed in each theme; no levels (one design, whatever the coop's
// look; its pen and toys take the theme's look too); bought in the theme's season only, worn any time once owned. Then
// (17:24): "these exclusive coops are available only in deluxe so if you go for this design and you pay for it you
// immediately upgrade. But … if you revert to the regular design, you will need to upgrade up to the deluxe": a coop in a
// themed building IS a Deluxe coop while it wears it (the Deluxe garden and toys, the Deluxe's eggs, chicks and cuddles:
// its `tier` is 4, the look it had really reached kept in `tier0`), and goes back to its own look when it's taken off.
// 15,000 coins each (her "go with your recommendation": more than the 12,300 the four upgrades cost, so upgrading stays
// the cheaper way). The winter theme first, the Rhode Island Reds' Snow Chalet its first building (the others as they're made:
// `breeds`). Saved: the buildings owned (themes: 'winter_rir', ...), and on a coop the theme it wears (theme)
export const THEMES = { winter: { price: 15000, from: [11, 13], to: [2, 28], breeds: ['rir', 'orp', 'sil', 'leg', 'bra', 'pol', 'aya', 'pea', 'call', 'sus', 'mar', 'ara', 'coc'] } };      // (1 Dec 2026: the Speckled Sussex's Village Post Office, the Marans' Pâtisserie, the Araucana's Star Observatory, the Cochin's Lantern Pavilion)      // (in the shop from mid-November for now, so it can be tried before December)
export function themeInSeason(id, now = Date.now()) {
  const D = THEMES[id]; if (!D) return false;
  const d = new Date(now), k = (d.getMonth() + 1) * 100 + d.getDate(), a = D.from[0] * 100 + D.from[1], b = D.to[0] * 100 + D.to[1];
  return a <= b ? k >= a && k <= b : k >= a || k <= b;
}
export const dressXp = id => Math.round(DRESSES[id].price / 50);
export function inSeason(id, now = Date.now()) {
  const D = DRESSES[id]; if (!D) return false;
  const d = new Date(now), k = (d.getMonth() + 1) * 100 + d.getDate(), a = D.from[0] * 100 + D.from[1], b = D.to[0] * 100 + D.to[1];
  return a <= b ? k >= a && k <= b : k >= a || k <= b;         // (Christmas runs over the new year)
}
// the farmer's outfits (the 2D game's six; the classic one from the start): bought from their level, worn one at a time
export const OUTFITS = { classic: { level: 1, price: 0 }, market: { level: 6, price: 1200 }, garden: { level: 11, price: 3500 }, winter: { level: 15, price: 6000 }, rodeo: { level: 19, price: 10000 }, show: { level: 25, price: 16000 } };      // (the road of 50 levels: 5, 9, 12, 15, 18 before)
export const outfitXp = id => Math.round(OUTFITS[id].price / 50);

// ---- the farm code (release 1 step 9g; the 2D game's, made the new game's own): the whole save as it's kept on the phone
// (the farm and its seal), packed small (gzip where the phone can), to copy into Notes and paste into the game on another
// phone or after clearing Safari. FF3- packed, FF2- plain (the first game's are FF0-/FF1-). Loading one goes the way every
// save does: written as it came, then checked when the farm opens, and an edited one flagged like any other
const b64 = bytes => { let s = ''; for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000)); return btoa(s); };
const unb64 = str => Uint8Array.from(atob(str), c => c.charCodeAt(0));
async function squeeze(bytes, how) {
  const cs = how === 'in' ? new CompressionStream('gzip') : new DecompressionStream('gzip');
  return new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(cs)).arrayBuffer());
}
export async function makeFarmCode(raw) {
  const bytes = new TextEncoder().encode(JSON.stringify(raw));
  if (typeof CompressionStream === 'function') return 'FF3-' + b64(await squeeze(bytes, 'in'));
  return 'FF2-' + b64(bytes);
}
// a pasted code: { raw } (the save, not yet checked), { old: true } (the first game's), or null
export async function readFarmCode(code, now = Date.now()) {
  code = String(code || '').replace(/\s+/g, '');
  if (/^FF[01]-/.test(code)) return { old: true };
  if (code.length < 20 || code.length > 3e6 || !/^FF[23]-[A-Za-z0-9+/=]+$/.test(code)) return null;
  try {
    let bytes = unb64(code.slice(4));
    if (code[2] === '3') { if (typeof DecompressionStream !== 'function') return null; bytes = await squeeze(bytes, 'out'); }
    const raw = JSON.parse(new TextDecoder().decode(bytes));
    if (!raw || typeof raw !== 'object' || !raw.d || typeof raw.d !== 'object' || typeof raw.s !== 'string' || !checkFarm(JSON.parse(JSON.stringify(raw.d)), now)) return null;
    return { raw: { d: raw.d, s: raw.s } };
  } catch (e) { return null; }
}

// ---- names typed by the player: letters, numbers, spaces and a little punctuation, never code
export function cleanName(s, max = 20) {
  if (typeof s !== 'string') return '';
  return s.normalize('NFC').replace(/[\u0000-\u001f\u007f<>&"`\\{}[\]=]/g, '').replace(/\s+/g, ' ').trim().slice(0, max);
}
// every field the save has came through the checks unchanged (fields it didn't have yet, from before a step added them,
// are filled in and don't count as an edit)
// a nest's lay times as saved: whole times, none ahead of now, no more than its eggs (the latest)
function layTimesKept(lt, eggs, now) { const ok = lt.filter(t => Number.isInteger(t) && t > 0 && t <= now); return eggs ? ok.slice(-eggs) : []; }
function fits(c, r) {
  if (c === r) return true;
  if (c === null || r === null || typeof c !== 'object' || typeof r !== 'object') return c === r;
  if (Array.isArray(c) !== Array.isArray(r)) return false;
  if (Array.isArray(c)) return c.length === r.length && c.every((x, i) => fits(x, r[i]));
  for (const k of Object.keys(r)) if (!(k in c) || !fits(c[k], r[k])) return false;
  return true;
}
// where a checked save first differs from the one written (for the tests: kept on the game as editedWhy, never saved)
function misfit(c, r, at = '') {
  if (fits(c, r)) return null;
  if (c === null || r === null || typeof c !== 'object' || typeof r !== 'object' || Array.isArray(c) !== Array.isArray(r)) return at || '.';
  if (Array.isArray(c)) { if (c.length !== r.length) return at + '.length ' + r.length + '>' + c.length; for (let i = 0; i < r.length; i++) { const w = misfit(c[i], r[i], at + '[' + i + ']'); if (w) return w; } return at; }
  for (const k of Object.keys(r)) { if (!(k in c)) return at + '.' + k + ' dropped'; const w = misfit(c[k], r[k], at + '.' + k); if (w) return w; }
  return at;
}
// a seal over the saved farm: an edit made outside the game shows (it is then loaded checked, and flagged)
// what Apple says is owned, written over a farm's note of it; its coops in a building no longer owned back to their own look
function putPaid(d, P) {
  const real = P.keys, was = (d.paid || []).slice().sort(), back = [], shelves = d.shelves === true;
  if (real.length) d.paid = real.slice(); else delete d.paid;
  if (P.shelves || d.shelvesC === true) d.shelves = true; else delete d.shelves;      // (the Pantry's bigger shelves: Apple's word too, or bought with coins: 29 Nov 2026)
  if (d.trios) { d.trios = d.trios.filter(l => P.trios.includes(l)); if (!d.trios.length) delete d.trios; }      // (a trio Apple doesn't know of: forgotten, and its free Pagoda with it; the birds a farm has stay)
  if (d.gift) { d.gift = d.gift.filter(l => (d.trios || []).includes(l)); if (!d.gift.length) delete d.gift; }
  for (const c of d.coops) if (c.theme && !(d.themes || []).includes(c.theme + '_' + baseBreed(c.breed)) && !real.includes(c.theme + '_' + baseBreed(c.breed))) { c.tier = Number.isInteger(c.tier0) ? c.tier0 : c.tier; delete c.tier0; delete c.theme; back.push(c.id); }
  return { back, changed: back.length > 0 || was.join() !== real.join() || shelves !== P.shelves };
}
function seal(str) { let h = 0x811c9dc5; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return ('0000000' + h.toString(16)).slice(-8); }

const int = (v, lo, hi, d = lo) => Number.isFinite(v) ? Math.max(lo, Math.min(hi, Math.round(v))) : d;
const num = (v, lo, hi, d = lo) => Number.isFinite(v) ? Math.max(lo, Math.min(hi, v)) : d;

// ---- eggs and feed (starting values; the year-long balance comes with step 11)
export const NEST_MAX = 12;                           // eggs a nest holds: full, the hens wait for you to collect
export const EGG_PRICE = { rir: 6, orp: 7, sil: 8, leg: 9, bra: 7, pol: 9, aya: 8, call: 10, pea: 14, sus: 8, mar: 10, ara: 10, coc: 9 };        // coins an egg sells for (the Legbar's blue eggs dear; since 30 Oct the Ayam Cemani's, now early, mid-range)
// XP for each egg collected, a feeder filled from empty, a brood hatched, each grown chick (and for each of its stars), and
// each day's job (base and per level); one place for the balance (balsim.mjs can try others: BAL='{"chick":4}')
export const XPV = { egg: 1, fill: 2, hatch: 2, chick: 3, star: 0.5, job: 3.5, jobL: 0.3 };
// The egg collection (28 Nov 2026, Audrey: "Go for the eggs. Let's create a thing about it, each breed lays specific eggs";
// drawn first, her "Yes, as drawn"): each breed's own egg (EGG_LOOK: its shell, a Silkie's smaller, a peafowl's bigger, a
// Marans' dark with darker speckles), in the Book once its first egg is collected, in the order the breeds come; and the
// rare finds: four that turn up in a nest now and then as eggs are collected (at most one at a time; odds an egg, its worth
// in eggs, its XP): a double yolk, a speckled egg (the brown-egg breeds), a fairy egg (tiny: most often a hen's first eggs,
// her first 3 days on the farm), a heart egg (a best friend's); and two found elsewhere, the golden egg (the daily hunt)
// and the apple egg (a Glutton's tree)
export const EGG_LOOK = { rir: { c: '#b97a4f' }, orp: { c: '#dcae7f' }, sil: { c: '#efe4cf', s: 0.85 }, leg: { c: '#a9d4ca' }, bra: { c: '#d9b48c' }, pol: { c: '#f3f0e9' }, aya: { c: '#ecdcc3' }, sus: { c: '#e8d6b6' }, mar: { c: '#6e3f26', dots: '#3e2114' }, ara: { c: '#8fd0c8' }, coc: { c: '#d9b48c' }, call: { c: '#d3e8de' }, pea: { c: '#eadcbc', s: 1.25 } };
const eggLevel = k => BREED_LEVEL[k] || (SHELF[k] && SHELF[k].level) || 99;
export const EGG_IDS = Object.keys(EGG_LOOK).sort((a, b) => eggLevel(a) - eggLevel(b));
export const RARE_EGGS = { sp: { eggs: 2, xp: 2 }, dy: { eggs: 3, xp: 3 }, fy: { eggs: 1, xp: 5 }, gold: {}, apple: {}, ht: { eggs: 4, xp: 5 } };
// (7 Dec 2026, Audrey: "Rare eggs need to actually be rare and each one of them will be layed in different circumstances"; her
// choices "About one a week" and each from its own moment: a fairy egg, a new hen's first days on the farm; a double yolk, a hen
// on her favourite feed; a speckled egg, a brown-egg hen on a rainy or snowy day; a heart egg, a best friend cuddled that day.
// A big farm used to find several a day. Now none for five days after one, then a chance with each egg collected where one of
// those moments is: for someone who plays every day, about one a week)
export const RARE_EGG = { gap: 5 * 86400e3, per: 0.015 };
export const RARE_IDS = Object.keys(RARE_EGGS);
const BROWN_EGGS = ['rir', 'orp', 'bra', 'sus', 'mar', 'coc'];      // (26 Oct, with the Silkie colours and the rare ones' coops: a year to level 30 once a day still)
// rewards for coming back during the day (Audrey, 26 Oct: "people playing multiple times a day should be rewarded a bit
// more"; "A bit quicker"): fresh eggs, collected within 3 hours of being laid, earn more; a cuddle earns a little each time
// (once her happy glow from the last one has worn off, 6 hours)
export const FRESH = { ms: 3 * 3600e3, xp: 2, cuddle: 1 };
export const FEED_DAYS = 3;                           // a full feeder keeps its birds for three days (a unit a bird a day; two till 10 Nov 2026: a once-a-day player found one empty most days)
// ---- milestones (10 Nov 2026, Audrey: "Milestone is good idea. We should put a few in place. Fishing, but also how many
// chickens loves you with different levels, the harvest, the special eggs found, how many chicks you've had", "Yes plus
// keepsake at star. Add something about rusty, first visit, visit where he got in, visit blocked etc. And add something a
// secret one about the frog and salmon love story. That one needs to be hard to get as witnessing it is rare", "Add one
// about money earnt"): each a number the farm has reached, in steps (bronze, silver, gold, star; some a single one);
// a step reached pays coins and XP when collected (MILE_PAY, by step; `pay` its own), the last one a keepsake too (its
// picture on the Milestones shelf). What's counted: the save's tally (eggs, chicks, wheat, veg, night, coins, fox, foxin,
// foxout, love), or the farm as it stands (fish, friends, golden eggs, orders, rosettes). secret: not named till it's won
export const MILES = {
  fish: { e: '🐟', at: [5, 10, 15, 20] }, friends: { e: '💛', at: [1, 5, 10, 20] }, chicks: { e: '🐣', at: [5, 25, 60, 150] },
  gold: { e: '🥚', at: [5, 20, 50, 100] }, eggs: { e: '🧺', at: [50, 500, 2000, 10000] }, wheat: { e: '🌾', at: [5, 25, 75, 200] },
  veg: { e: '🥕', at: [20, 100, 300, 800] }, orders: { e: '🧁', at: [3, 15, 40, 100] }, ros: { e: '🎀', at: [1, 5, 15, 40] },
  night: { e: '🏮', at: [3, 15, 50, 150] }, coins: { e: '🪙', at: [500, 5000, 25000, 100000] },
  foxfirst: { e: '👀', at: [1], pay: [100, 10] }, foxin: { e: '🙈', at: [1], pay: [100, 10] }, rusty: { e: '🦊', at: [1, 5, 15, 40] },
  love: { e: '💞', at: [1], pay: [500, 50], secret: true },
  eggbook: { e: '🪺', at: [3, 6, 9, 13] }, rarefind: { e: '✨', at: [1, 3, 6] },      // (the egg collection: breeds' eggs found, rare finds found)
};
export const MILE_IDS = Object.keys(MILES);
export const MILE_PAY = { coins: [50, 150, 400, 1000], xp: [5, 10, 20, 40] };
const TALLY = ['eggs', 'chicks', 'wheat', 'veg', 'night', 'coins', 'fox', 'foxin', 'foxout', 'love', 'apple'];
export const NIGHT = { from: 18, xp: 5, coins: 10 };      // (the goodnight round: from dusk, once an evening)
export const DAWN_WORMS = 3;                               // (worms found each morning, once fishing is open)
export const JOBS_BONUS = 5;                               // (worms for all three of the day's jobs done)
// ---- the coops' five looks (release 4; Audrey: "Coops to work on", the Red Barn first; "Look nicer and help a little";
// prices "300 / 1,000 / 3,000 / 8,000"): Rustic (0, a new coop), Mended, Snug (the coops of a farm from before: "Snug:
// nothing changes"), Cosy, Deluxe. Each look helps a little: the eggs (Rustic: the afternoon egg missed one day in three,
// Mended one in six; Snug: two a day; Cosy: an evening egg too one day in four, Deluxe one in two), the chicks' ratings
// (a little lower in a Rustic coop, a little higher in a Cosy or Deluxe one), and a cuddle counting again sooner (Cosy 5
// hours, Deluxe 4, else 6). So far the Red Barn, the Thatched Cottage, the Pagoda and the Stone Cottage have their five looks: the others stay as they were
// (their rustic look new, else the plain one; the eggs, chicks and cuddles of a Snug coop) until theirs are made.
export const COOP_LOOKS = ['rustic', 'mended', 'snug', 'cosy', 'deluxe'];
export const UPGRADE = { price: [0, 300, 1000, 3000, 8000], xp: [0, 8, 20, 45, 100], kids: [-0.2, -0.1, 0, 0.15, 0.3], happyH: [6, 6, 6, 5, 4], skip: [1 / 3, 1 / 6, 0, 0, 0], extra: [0, 0, 0, 0.25, 0.5] };
// each breed's looks came with a version of the save (cv): a farm from before them has that breed's coops Snug (nothing
// changes for it); the Red Barn's first (26 Oct), the Thatched Cottage's (27 Oct), the Pagoda's (27 Oct: every Silkie colour's),
// the Stone Cottage's (27 Oct)
// (release 7's breeds came with their looks: no farm can have one of their coops from before, so nothing to change: 1)
export const LOOKS_CV = { rir: 1, orp: 2, sil: 3, leg: 4, bra: 5, pol: 1, aya: 1, call: 1, pea: 1, sus: 1, mar: 1, ara: 1, coc: 1 }, CV = 5;
export const UPGRADES = Object.keys(LOOKS_CV);
export const lookOf = c => c && UPGRADES.includes(baseBreed(c.breed)) ? c.tier : 2;      // (what a coop's look does: Snug till its looks are made)
export const FEED_PRICE = 2;                          // coins a unit of feed
export const CATCH_UP = 2 * 86400e3;                  // away longer than two days: only the last two count
const DAY_MS = 86400e3;
// ---- chicks (starting values)
export const SIT_MS = 24 * 3600e3, GROW_MS = 52 * 3600e3;          // sitting on her eggs (they hatch the next morning); the chicks growing up (grown at 11 two days on)
export const CHICK_PRICE = { rir: 22, orp: 26, sil: 30, leg: 28, bra: 26, pol: 30, aya: 28, call: 32, pea: 45, sus: 28, mar: 30, ara: 30, coc: 32 };   // coins for each grown chick
export const YOUNG_MS = 24 * 3600e3;                                 // a day after hatching, the chicks are young hens and roosters
export const EXP_MUM = 60, EXP_DAD = 30;                             // experience for raising a brood (100 a star)
export const CARE_COINS = base => kidPrice(base, 3) - kidPrice(base, 2), CARE_XP = 2;      // (what a star more is worth: a hen looked after on her eggs, 27 Dec 2026)
export const kidPrice = (base, stars) => Math.round(base * (0.375 + 0.425 * stars));    // 1 star: 0.8 of the price; 5 stars: 2.5 (1.6 before 13 Nov 2026)
const BROODY_AT = 7, BROODY_P = { mum: 0.35, other: 0.12 };          // the morning check (hour), each hen's chance that day
const nextCheck = t => { const d = new Date(t), c = new Date(d.getFullYear(), d.getMonth(), d.getDate(), BROODY_AT).getTime(); return c > t ? c : new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1, BROODY_AT).getTime(); };
// when a hen lays: a morning window (7:30 to 11:30) and an afternoon one (13:00 to 19:00), each day at a time of her own
const LAY_WINDOWS = [[7.5, 4], [13, 6]];
function hash01(str) { let h = 0x811c9dc5; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 0x01000193); } h ^= h >>> 15; h = Math.imul(h, 0x2c1b3c6d); h ^= h >>> 12; return (h >>> 0) / 4294967296; }
const dayStart = t => { const d = new Date(t); return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime(); };
const nextDay = t => { const d = new Date(t); return new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1).getTime(); };
export function layTimes(henId, day) {               // day: a local midnight (ms); the times she lays that day
  const d = new Date(day), key = henId + '|' + d.getFullYear() + '-' + d.getMonth() + '-' + d.getDate();
  return LAY_WINDOWS.map(([at, len], i) => { const h = at + len * hash01(key + '|' + i); return new Date(d.getFullYear(), d.getMonth(), d.getDate(), Math.floor(h), Math.round((h % 1) * 60)).getTime(); });
}
// her lays that day in a coop of look lk (UPGRADE): now and then no afternoon egg in a Rustic or Mended coop, now and then
// an evening one too (19:30 to 21:00) in a Cosy or Deluxe one
function lookLays(henId, day, lk, silkie) {
  const T = layTimes(henId, day).slice(silkie ? 1 : 0), d = new Date(day), key = henId + '|' + d.getFullYear() + '-' + d.getMonth() + '-' + d.getDate();
  if (UPGRADE.skip[lk] && hash01(key + '|skip') < UPGRADE.skip[lk]) T.pop();
  if (UPGRADE.extra[lk] && hash01(key + '|extra') < UPGRADE.extra[lk]) { const h = 19.5 + 1.5 * hash01(key + '|eve'); T.push(new Date(d.getFullYear(), d.getMonth(), d.getDate(), Math.floor(h), Math.round((h % 1) * 60)).getTime()); }
  return T;
}
// a first egg soon after a new farm starts (by day; at night, the next morning)
function firstEggAt(now) {
  const d = new Date(now), h = d.getHours() + d.getMinutes() / 60;
  if (h >= 7 && h < 21.5) return now + 75e3;
  const morning = new Date(d.getFullYear(), d.getMonth(), d.getDate() + (h >= 21.5 ? 1 : 0), 7, 20).getTime();
  return morning;
}

// every field checked: wrong types dropped, numbers clamped, names cleaned, links between coops and birds kept only when
// they make sense (a trio at most: one rooster and two hens of the coop's breed)
export function checkFarm(d, now = Date.now()) {
  if (!d || typeof d !== 'object' || d.v !== SAVE_V) return null;
  const out = { v: SAVE_V, skv: 2 };
  const oldSk = d.skv !== 2;      // (a save from before the new training levels, 7 Dec 2026: its hens' points brought over)
  out.made = int(d.made, 0, now, now);
  out.lang = langOk(d.lang);                                      // (a language the game speaks; else English)
  if (d.music === false) out.music = false;
  if (Array.isArray(d.tips)) { const t = [...new Set(d.tips.filter(x => TIP_IDS.includes(x)))]; if (t.length) out.tips = t; }      // (the tips already shown: only the game's own)
  { const R = d.rv && typeof d.rv === 'object' ? d.rv : null;      // (Apple's rating stars, 14 Dec 2026: days played, the day last counted, when last asked)
    if (R) out.rv = { d: int(R.d, 0, 9999, 0), k: typeof R.k === 'string' && /^\d{8}$/.test(R.k) && R.k <= dayKey(now + TZ_SLACK) ? R.k : '', t: Number.isFinite(R.t) && R.t >= 0 && R.t <= now + TZ_SLACK ? R.t : 0 }; }
  if (d.easy === true) out.easy = true;                           // (Easier timing switched on in the settings, 13 Dec 2026; off unless)                       // (the music switched off in the settings; on unless)
  if (d.sounds === false) out.sounds = false;                     // (the farm's sounds switched off; on unless)
  if (d.acctAsk === 1) out.acctAsk = 1;                            // (My account suggested once, a few days in: account.js nudgeDue)
  out.coins = int(d.coins, 0, 1e9, 0);
  out.xp = int(d.xp, 0, 1e9, 0);
  if (Number.isInteger(d.cv) && d.cv >= 1 && d.cv <= CV) out.cv = d.cv;      // (which breeds' looks the farm has had: load() makes the coops of later ones Snug)
  const look = d.farmer && d.farmer.look === 'f' ? 'f' : 'm';
  out.farmer = { look, name: cleanName(d.farmer && d.farmer.name) };
  // the outfits bought (known ones, once each, from their level) and the one worn (one bought, or the classic)
  const fo = d.farmer && Array.isArray(d.farmer.outfits) ? d.farmer.outfits.filter((x, i, a) => OUTFITS[x] && x !== 'classic' && a.indexOf(x) === i && levelOf(out.xp) >= OUTFITS[x].level) : [];
  if (fo.length) { out.farmer.outfits = fo; out.farmer.outfit = fo.includes(d.farmer.outfit) ? d.farmer.outfit : 'classic'; }
  // the land: the first fields in order, at most one a level (a farm's own purchases never go further)
  const land = Array.isArray(d.land) ? d.land : [];
  out.land = Array.from({ length: Math.max(1, Math.min(land.length, landMost(levelOf(out.xp)), FIELDS)) }, (_, i) => i);
  // a farm saved on the road of 30 levels (before 22 Nov 2026, no `road`): its level numbers moved onto the road of 50 once
  // (its experience is kept: the level it shows now is the level that experience is on the new road); `roadNew`: the next
  // level card says the road is longer now (then forgotten)
  const old30 = d.road !== 50;
  out.lvSeen = int(old30 && Number.isInteger(d.lvSeen) ? at30(d.lvSeen) : d.lvSeen, 1, levelOf(out.xp), levelOf(out.xp));            // (the last level-up card shown; before step 5: none owed)
  out.road = 50;
  if ((old30 && out.xp > 0) || d.roadNew === 1) out.roadNew = 1;
  // the collector's shelf's breeds had (bought with coins or money, in the order bought; each from its level); a farm from
  // before the shelf (no shelfV): the ones it had already come to on the level path, or whose coop it has, kept, free
  const lvNow = levelOf(out.xp);
  let shelf = Array.isArray(d.shelf) ? d.shelf.filter((b, i, a) => typeof b === 'string' && SHELF[b] && a.indexOf(b) === i && lvNow >= Math.min(SHELF[b].level, SHELF[b].kept || 99)) : [];
  if (d.shelfV !== 1) shelf = shelf.concat(SHELF_IDS.filter(b => !shelf.includes(b) && (levelOf30(out.xp) >= SHELF[b].came || (Array.isArray(d.coops) && d.coops.some(c => c && c.breed === b)))));
  out.shelf = shelf; out.shelfV = 1;
  out.coops = [];
  const seen = new Set();
  const themes = Array.isArray(d.themes) ? d.themes.filter((x, i, a) => typeof x === 'string' && a.indexOf(x) === i && Object.keys(THEMES).some(t => THEMES[t].breeds.some(b => x === t + '_' + b))) : [];      // (the themed buildings owned: real ones, once each)
  const realTheme = x => typeof x === 'string' && Object.keys(THEMES).some(t => THEMES[t].breeds.some(b => x === t + '_' + b));
  const paid = Array.isArray(d.paid) ? d.paid.filter((x, i, a) => realTheme(x) && a.indexOf(x) === i) : [];      // (the buildings bought with real money, as last heard from Apple: only a note here, put right from Apple's own record whenever the app's shop answers (store.js); never trusted outside the app)
  const owns = k => themes.includes(k) || paid.includes(k);
  const dresses = Array.isArray(d.dresses) ? d.dresses.filter((x, i, a) => typeof x === 'string' && DRESSES[x] && a.indexOf(x) === i) : [];       // (the seasonal dresses owned: known ones, once each)
  for (const c of Array.isArray(d.coops) ? d.coops.slice(0, 40) : []) {
    if (!c || typeof c !== 'object' || typeof c.id !== 'string' || !/^c\d{1,4}$/.test(c.id) || seen.has(c.id)) continue;
    if (!BREED_INFO[c.breed] || (SHELF[c.breed] ? !shelf.includes(c.breed) : !breedCame(BREED_INFO[c.breed].rare ? 'sil' : c.breed, out.xp)) || out.coops.some(o => o.breed === c.breed)) continue;      // (a shelf breed's: once had from the shelf)      // (a breed's coop once it's come (by this order or the one before), one each; a rare colour's once the Silkies have)
    seen.add(c.id);
    // where it stands (a farm from before coops could be moved: on the village's first plot, the home field's coop; the
    // farm (main.js) then makes sure it's on the farm's own land, clear of everything, and nowhere near another coop)
    const x = spotNum(c.x), z = spotNum(c.z), deg = TURNS.includes(c.deg) ? c.deg : null, at = x === null || z === null || deg === null ? HOME_COOP : { x, z, deg };
    out.coops.push({ id: c.id, breed: c.breed, tier: typeof c.theme === 'string' ? (THEMES[c.theme] && owns(c.theme + '_' + baseBreed(c.breed)) ? 4 : int(c.tier0, 0, 4, 0)) : int(c.tier, 0, 4, 0),      // (in a themed building: Deluxe; one it doesn't own: back to its own look)
      x: at.x, z: at.z, deg: at.deg, ...(Number.isInteger(c.plot) ? { plot: c.plot } : {}), name: cleanName(c.name, 24),
      eggs: int(c.eggs, 0, NEST_MAX, 0), bonus: 0, feed: Number.isFinite(c.feed) ? c.feed : null, fedAt: int(c.fedAt, 0, now, now),
      brood: c.brood && typeof c.brood === 'object' ? { hen: String(c.brood.hen), start: int(c.brood.start, 0, now, now), n: int(c.brood.n, 1, 4, 2), hatched: c.brood.hatched === true, ...(c.brood.care === true ? { care: true } : {}), ...(c.brood.said === 1 || c.brood.said === 2 ? { said: c.brood.said } : {}),      // (care: looked after while she sat; said: 1 her sitting shown, 2 her chicks: 27 Dec 2026)
       
        kids: Array.isArray(c.brood.kids) ? c.brood.kids.slice(0, 4).map((k, i) => ({ sex: k && k.sex === 'r' ? 'r' : 'h', stars: int(k && k.stars, 1, 5, 1), ...(k && k.top === true && c.brood.care === true && k.stars === 5 ? { top: true } : {}),
          ...(k && k.rare && ((rareFrom(c.breed, k.rare) && hash01(String(c.brood.hen) + '|' + c.brood.start + '|' + i + '|rare') < rareMost()) || (k.rare === c.breed && RARE_LINES.includes(c.breed))) ? { rare: k.rare } : {}) })) : null } : null,      // (a rare one: only its own colour's, only where the luck could have given it)
      lastBrood: int(c.lastBrood, 0, now, 0), checked: int(c.checked, 0, now, now),
      ...(typeof c.shut === 'string' && /^\d{8}$/.test(c.shut) && c.shut <= nightKey(now + TZ_SLACK) ? { shut: c.shut } : {}),      // (its pop door shut for that night)
      ...(Array.isArray(c.open) ? (o => o.length ? { open: o } : {})([...new Set(c.open.filter(k => typeof k === 'string' && /^\d{8}$/.test(k) && k <= nightKey(now + TZ_SLACK)))].sort().slice(-FORM.nights)) : {}),      // (the nights it was left open and unguarded, the last seven: her form: 30 Nov 2026)
      ...(typeof c.dress === 'string' && dresses.includes(c.dress) ? { dress: c.dress } : {}),      // (a seasonal dress it wears: one owned)
      ...(typeof c.theme === 'string' && THEMES[c.theme] && owns(c.theme + '_' + baseBreed(c.breed)) ? { theme: c.theme, tier0: int(c.tier0, 0, 4, 0) } : {}),      // (a themed building it wears: one owned for its breed; the look it had really reached)
      ...(Array.isArray(c.lt) ? { lt: layTimesKept(c.lt, int(c.eggs, 0, NEST_MAX, 0), now) } : {}),      // (when its eggs were laid: fresh ones earn more)
      ...(c.breed === 'pea' ? { fe: { n: int(c.fe && c.fe.n, 0, FEATHERS.max, 0), at: int(c.fe && c.fe.at, 0, now, now) } } : {}),      // (the peacock's feathers lying in his yard, and when the last one came: never ahead of now)
      ...(c.ap && typeof c.ap === 'object' && !kindOf(c.breed) ? { ap: { n: int(c.ap.n, 0, appleMost(int(c.tier, 0, 4, 0)), 0), at: int(c.ap.at, 0, now, now), ate: c.ap.egg === true ? 0 : int(c.ap.ate, 0, APPLES.perEgg - 1, 0), egg: c.ap.egg === true,
        ...(c.ap.side === 'l' || c.ap.side === 'r' ? { side: c.ap.side } : {}) } } : {}) });      // (a chicken coop's apple tree: its apples then and when the last one ripened (never ahead of now), the apples eaten towards the next egg (none while one's waiting), an apple egg waiting, which side of the pen it stands)      // (the peacock's feathers lying in his yard, and when the last one came: never ahead of now)
  }
  out.birds = [];
  const ids = new Set();
  for (const b of Array.isArray(d.birds) ? d.birds.slice(0, 200) : []) {
    if (!b || typeof b !== 'object' || typeof b.id !== 'string' || !/^b\d{1,5}$/.test(b.id) || ids.has(b.id)) continue;
    const coop = out.coops.find(c => c.id === b.coop), sex = b.sex === 'r' ? 'r' : b.sex === 'h' ? 'h' : null;
    if (!coop || !sex || b.breed !== coop.breed) continue;
    const mates = out.birds.filter(o => o.coop === coop.id);
    if (sex === 'r' ? mates.some(o => o.sex === 'r') : mates.filter(o => o.sex === 'h').length >= 2) continue;
    const pers = PERS.includes(b.pers) && !(b.pers === 'mum' && sex === 'r') ? b.pers : (sex === 'r' ? 'brave' : 'diva');
    const name = cleanName(b.name) || (sex === 'r' ? ROO_NAMES[0] : HEN_NAMES[0]);
    ids.add(b.id);
    const nb = { id: b.id, name, sex, breed: coop.breed, pers, coop: coop.id, since: int(b.since, 0, now, now), exp: int(b.exp, 0, 1e7, 0), trust: int(b.trust, 0, 15, 0) };
    if (sex === 'h') nb.laid = int(b.laid, 0, now, now);          // (when she last laid, or was due to: never ahead of now)
    nb.happy = int(b.happy, 0, now + HAPPY_MS, 0);                     // (happy after a cuddle till then: at most 6 hours on)
    if (typeof b.worm === 'string' && /^\d{8}$/.test(b.worm) && b.worm <= dayKey(now + TZ_SLACK)) nb.worm = b.worm;      // (the day she last found worms for the farmer: never ahead of today)
    { const lv = TRUST_AT.filter(n => nb.trust >= n).length - 1, ok = TRICK_IDS.reduce((m, id, i) => m | (lv >= TRICKS[id].trust ? 1 << i : 0), 0), tk = int(b.tk, 0, 7, 0) & ok;      // (tricks learned: only those her trust allows; a chicken's)
      if (tk && !kindOf(coop.breed)) nb.tk = tk;
      // her lessons (11 Dec 2026): how many of each trick's three she's had (two bits a trick: 0 to 2, a trick she's learned
      // counts by its `tk`), only for tricks her trust allows and not learned; the day of her last lesson (not ahead of today)
      // and which tricks had one that day
      if (!kindOf(coop.breed)) {
        const tl0 = int(b.tl, 0, 63, 0); let tl = 0;
        TRICK_IDS.forEach((id, i) => { const n = (tl0 >> (2 * i)) & 3; if ((ok >> i) & 1 && !((tk >> i) & 1) && n <= 2) tl |= n << (2 * i); });
        if (tl) nb.tl = tl;
        if (typeof b.td === 'string' && /^\d{8}$/.test(b.td) && b.td <= dayKey(now + TZ_SLACK)) { const tdk = int(b.tdk, 0, 7, 0); if (tdk) { nb.td = b.td; nb.tdk = tdk; } }
      } }
    // her race training (29 Nov 2026): fitness 0 to 100 (no more than 40 a day since she came; 24 till the new runs of 30 Nov), when she last trained (not
    // ahead of now), her laps that day (1 to 3; not ahead of today)
    if (nb.sex === 'h' && !kindOf(coop.breed) && Number.isFinite(b.fit) && b.fit > 0 && Number.isFinite(b.fitAt) && b.fitAt <= now + TZ_SLACK && b.fitAt >= nb.since) {
      nb.fit = Math.min(FETE.train.max, b.fit, (Math.floor((now - nb.since) / DAY_MS) + 1) * 40); nb.fitAt = b.fitAt;      // (40: the most a day, the agility course all spot on)
      if (typeof b.trd === 'string' && /^\d{8}$/.test(b.trd) && b.trd <= dayKey(now + TZ_SLACK) && Number.isInteger(b.trl) && b.trl >= 1 && b.trl <= FETE.train.laps) { nb.trd = b.trd; nb.trl = b.trl; }
    }
    if (nb.sex === 'h' && !kindOf(coop.breed) && b.trm && typeof b.trm === 'object' && !Array.isArray(b.trm)) { const m = {}; for (const k of Object.keys(FETE.runs)) if (Number.isInteger(b.trm[k]) && b.trm[k] >= 1 && b.trm[k] <= 3) m[k] = b.trm[k]; if (Object.keys(m).length) nb.trm = m; }      // (her best medal on each training run, 30 Nov 2026: 1 bronze to 3 gold)
    if (nb.sex === 'h' && !kindOf(coop.breed) && Number.isInteger(b.crowns) && b.crowns > 0 && b.crowns <= 999) nb.crowns = b.crowns;
    if (nb.sex === 'h' && !kindOf(coop.breed)) { const o = arcLvOk(b.arc); if (o) nb.arc = o; }
    // her two levels and energy (3 Dec 2026): points 0 to 270 each, no more than a run's best a day since she came (and her old fitness
    // brought into both for a hen from before); the day each was last counted, her energy and its day (never ahead of today); her bests
    // on the course's levels (out of 100); the arcade's bests only on levels her Dash level has opened
    if (nb.sex === 'h' && !kindOf(coop.breed)) {
      const S = FETE.skill, top0 = S.per * (S.max - 1), today = dayKey(now + TZ_SLACK), days = Math.floor((now - nb.since) / DAY_MS) + 1;
      const old = nb.fit ? Math.round(Math.min(FETE.train.max, nb.fit) * S.mig) : 0, oldArc = nb.arc ? (() => { let n = 1; while (n < 10 && nb.arc[n] && arcRate(n, nb.arc[n]) >= FETE.arcade.pass) n++; return n; })() : 1;
      // (7 Dec 2026: her points on the new levels (skv 2), every run counting: no more than S.day a day since she came, and a hen from
      // before brought over from the old points (her old fitness and arcade levels, and a little over, as they were))
      const room0 = days * S.gain + (nb.since < S.since ? Math.max(old, (oldArc - 1) * S.per) + S.per * 3 : 0), top = Math.max(S.was, SKILL_AT[S.max - 1]);
      const room = days * S.day + (oldSk ? skillFromOld(Math.min(top0, room0)) : 0);
      const sk = {};
      for (const k of ['d', 'c']) { let v = b.sk && b.sk[k]; if (Number.isFinite(v) && v > 0) { if (oldSk) v = skillFromOld(Math.min(top0, room0, v)); sk[k] = Math.min(top, room, Math.round(v)); } }
      if (!b.sk && (old || oldArc > 1)) { if (old) sk.c = skillFromOld(Math.min(top0, old)); const d = Math.max(old, (oldArc - 1) * S.per); if (d) sk.d = skillFromOld(Math.min(top0, d)); }      // (from her old fitness, and the arcade levels she'd opened)
      if (Object.keys(sk).length) nb.sk = sk;
      if (b.skd && typeof b.skd === 'object') { const d = {}; for (const k of ['d', 'c']) if (typeof b.skd[k] === 'string' && /^\d{8}$/.test(b.skd[k]) && b.skd[k] <= today) d[k] = b.skd[k]; if (Object.keys(d).length) nb.skd = d; }
      if (typeof b.end === 'string' && /^\d{8}$/.test(b.end) && b.end <= today && Number.isFinite(b.en)) { nb.end = b.end; nb.en = Math.max(0, Math.min(100, Math.round(b.en))); }
      const dl = skillLvOf(nb.sk && nb.sk.d || 0), cl = skillLvOf(nb.sk && nb.sk.c || 0);
      if (nb.arc) { for (const n of Object.keys(nb.arc)) if (+n > dl) delete nb.arc[n]; if (!Object.keys(nb.arc).length) delete nb.arc; }
      if (Array.isArray(b.crs)) { const c = []; for (let n = 1; n <= 10; n++) { const v = b.crs[n - 1]; c.push(n <= cl && Number.isInteger(v) && v >= 0 && v <= 100 ? v : 0); } if (c.some(v => v)) nb.crs = c; }
      else if (nb.trm) { const c = Array(10).fill(0), at = { hurdles: 2, slalom: 4, stones: 6, agility: 8 }; for (const [k, m] of Object.entries(nb.trm)) if (at[k] && at[k] <= cl) c[at[k] - 1] = [0, 50, 75, 100][m]; if (c.some(v => v)) nb.crs = c; }      // (her old medals onto the levels of those runs)
      delete nb.fit; delete nb.fitAt; delete nb.trd; delete nb.trl;      // (her old fitness: now in her two levels)
    }      // (her own bests on the arcade's levels: 1 Dec 2026)      // (her Triple crowns at the Sunday games: her champion's sash)
    // her rosettes (1st, 2nd, 3rd at the Village, County and National): a show a day at most since she came
    const most = Math.floor((now - nb.since) / DAY_MS) + 1, ros = Array.isArray(b.ros) && b.ros.length === 9 && b.ros.every(n => Number.isInteger(n) && n >= 0) ? b.ros : null;
    nb.ros = ros && ros.reduce((a, n) => a + n, 0) <= most ? ros.slice() : [0, 0, 0, 0, 0, 0, 0, 0, 0];
    // her Best in show sashes (the fête day, 29 Nov 2026): one a Sunday at most, since the fêtes began and since she came
    const sun = Math.min(Math.floor((now - FETE.start) / (7 * DAY_MS)) + 1, Math.floor((now - nb.since) / (7 * DAY_MS)) + 1);
    if (Number.isInteger(b.bis) && b.bis >= 1 && b.bis <= sun && !kindOf(nb.breed)) nb.bis = b.bis;
    out.birds.push(nb);
  }
  // the eggs' star bonus (a coin an egg for each star of the hen who laid it): at most five stars' worth for each egg
  for (const c of out.coops) { const raw = (Array.isArray(d.coops) ? d.coops : []).find(x => x && x.id === c.id); c.bonus = int(raw && raw.bonus, 0, c.eggs * MAX_STARS * STAR_EGG, 0); }
  // each feeder holds at most two days for the birds it feeds (missing: full, as for a farm from before feeders)
  for (const c of out.coops) { const cap = Math.max(1, out.birds.filter(b => b.coop === c.id).length) * FEED_DAYS; c.feed = c.feed === null ? cap : num(c.feed, 0, cap, cap); }
  // a brood: one of the coop's own hens, hatched only once its time has come
  for (const c of out.coops) if (c.brood && (!out.birds.some(b => b.id === c.brood.hen && b.sex === 'h' && b.coop === c.id) || (c.brood.hatched && c.brood.start + SIT_MS > now))) c.brood = null;
  // the trees, bushes and rocks cleared where a coop was put (each once; the village's own: t12, b40, r3)
  out.cleared = (Array.isArray(d.cleared) ? d.cleared : []).filter((k, i, a) => typeof k === 'string' && /^[tbr]\d{1,4}$/.test(k) && a.indexOf(k) === i).slice(0, 400);
  out.next = int(d.next, 1, 99999, 1);
  for (const x of [...out.coops, ...out.birds]) out.next = Math.max(out.next, parseInt(x.id.slice(1), 10) + 1);
  const f = d.first, fh = f && typeof f === 'object' ? out.birds.find(b => b.id === f.hen && b.sex === 'h') : null;
  out.first = fh ? { hen: fh.id, t: int(f.t, 0, now + DAY_MS, now) } : null;
  // the news waiting to be shown: grown youngsters gone to a new farm (the congratulations card)
  out.news = (Array.isArray(d.news) ? d.news : []).slice(-6).filter(n => n && typeof n === 'object' && n.type === 'grown' && out.birds.some(b => b.id === n.hen)).map(n => ({
    type: 'grown', coop: String(n.coop).slice(0, 8), hen: String(n.hen).slice(0, 8), dad: String(n.dad || '').slice(0, 8),
    kids: (Array.isArray(n.kids) ? n.kids : []).slice(0, 4).map(k => ({ sex: k && k.sex === 'r' ? 'r' : 'h', stars: int(k && k.stars, 1, 5, 1), coins: int(k && k.coins, 0, 1000, 0),
      ...(k && RARE_LINES.includes(k.rare) ? { rare: k.rare } : {}), ...(k && k.rare && typeof k.wait === 'string' && /^b\d{1,5}$/.test(k.wait) ? { wait: k.wait } : {}), ...(k && k.rare && k.full === true ? { full: true } : {}) })),
    coins: int(n.coins, 0, 4000, 0), xp: int(n.xp, 0, 4000, 0), t: int(n.t, 0, now, now), seen: n.seen === true, ...(Number.isInteger(n.care) && n.care > 0 && n.care <= 400 ? { care: n.care } : {}) }));
  // the shows: the birds entered (a show open when she was entered, of a tier the level allows, the breed it's for; one a
  // show, a show at a time for each bird) and the results waiting to be seen (each as the show's own numbers make it)
  const sh = d.shows && typeof d.shows === 'object' ? d.shows : {}, L = levelOf(out.xp);
  out.shows = { in: [], res: [], seen: typeof sh.seen === 'string' && /^\d{8}$/.test(sh.seen) ? sh.seen : '' };
  for (const e of Array.isArray(sh.in) ? sh.in.slice(0, 3) : []) {
    if (!e || typeof e.id !== 'string' || !showDay(e.id) || typeof e.bird !== 'string') continue;
    const T = SHOWS[e.id[0]], b = out.birds.find(x => x.id === e.bird), at = int(e.at, 0, now, -1), breed = showBreed(e.id);
    if (!b || L < T.level || at < showOpens(e.id) - TZ_SLACK || at >= showJudged(e.id) + TZ_SLACK || at < b.since || (breed && baseBreed(b.breed) !== breed)) continue;      // (a phone taken across time zones: a little slack)
    if (out.shows.in.some(x => x.id === e.id || x.bird === e.bird)) continue;
    const gr = int(e.g, 0, 100, 0);      // (how well she was groomed for it: 0 to 100)
    out.shows.in.push({ id: e.id, bird: e.bird, at, ...(gr ? { g: gr } : {}) });
  }
  for (const r of Array.isArray(sh.res) ? sh.res.slice(-6) : []) {
    if (!r || typeof r.id !== 'string' || !showDay(r.id) || !out.birds.some(x => x.id === r.bird)) continue;
    const T = SHOWS[r.id[0]], of = T.rivals + 1, place = int(r.place, 1, of, of), t = int(r.t, 0, now, -1);
    if (t < 0 || Math.abs(t - showJudged(r.id)) > TZ_SLACK) continue;
    const O = SHOWS_25OCT[r.id[0]], was = place <= 3 && r.coins === O.prize[place - 1] && r.xp === XP_SHOW + O.xp[place - 1];
    const won = typeof r.dress === 'string' && DRESSES[r.dress] && place === 1 && r.id[0] !== 'v' && inSeason(r.dress, t) && dresses.includes(r.dress);      // (a dress won with it)
    out.shows.res.push({ id: r.id, bird: r.bird, place, of, coins: place <= 3 ? (was ? O : T).prize[place - 1] : 0, xp: XP_SHOW + (place <= 3 ? (was ? O : T).xp[place - 1] : 0), t, seen: r.seen === true, ...(won ? { dress: r.dress } : {}) });
  }
  // the Sunday fête's keepsakes won (28 Nov 2026): in their order, no more than weeks have gone by since the first fête
  { const kp = Array.isArray(d.keeps) ? d.keeps : [], most = Math.max(0, Math.min(FETE.keeps.length, Math.floor((now + TZ_SLACK - FETE.start) / (7 * 86400e3)) + 1)), keeps = [];
    for (let i = 0; i < most && kp[i] === FETE.keeps[i]; i++) keeps.push(kp[i]);
    if (keeps.length) out.keeps = keeps; }
  // Christmas (9 Dec 2026): the stocking (its year, the day last opened (1 to 24 December of that year, never ahead of now), how
  // many opened: no more than that day's date) and Christmas morning's present (its Christmas, when it was opened: in its days,
  // never ahead of now), from their level
  const xa = d.xa;
  if (xa && typeof xa === 'object' && L >= ADVENT.level && Number.isInteger(xa.y) && typeof xa.d === 'string' && /^[0-9]{8}$/.test(xa.d) && Number.isInteger(xa.i)) {
    const dd = +xa.d.slice(6, 8);
    if (+xa.d.slice(0, 4) === xa.y && xa.d.slice(4, 6) === '12' && dd >= 1 && dd <= ADVENT.days && xa.i >= 1 && xa.i <= dd && xa.d <= dayKey(now + TZ_SLACK)) out.xa = { y: xa.y, d: xa.d, i: xa.i };
  }
  const xm = d.xm;
  if (xm && typeof xm === 'object' && L >= XMAS.level && Number.isInteger(xm.y) && Number.isInteger(xm.t) && xm.t > 0 && xm.t <= now + TZ_SLACK && xmasOn(xm.t) && xmasYear(xm.t) === xm.y) out.xm = { y: xm.y, t: xm.t };
  // the decorations bought: each known one once, from its level, where it stands (on the quarter-metre; the duck house on the
  // pond, no spot); the farm (main.js) then makes sure each stands where one can; a keepsake only once it's been won
  out.decor = [];
  for (const x of Array.isArray(d.decor) ? d.decor.slice(0, Object.keys(DECOR).length) : []) {      // (as many as there are: it was 8, the first eight's number, and a ninth bought was lost on a reload, 24 Nov 2026)
    if (!x || !DECOR[x.id] || out.decor.some(o => o.id === x.id) || L < DECOR[x.id].level || (DECOR[x.id].keep && !(DECOR[x.id].free ? L >= FETE.level : DECOR[x.id].sweep ? (Number.isInteger(d.sweeps) && d.sweeps > 0 && d.sweeps <= 999) : DECOR[x.id].xmas ? !!out.xm : (out.keeps || []).includes(x.id)))) continue;      // (the snowman: once a Christmas present's been opened)      // (a keepsake once won; the free training ground from the fête's level)
    const X = spotNum(x.x), Z = spotNum(x.z);
    out.decor.push(DECOR[x.id].pond ? { id: x.id } : { id: x.id, x: X === null ? null : X, z: Z === null ? null : Z });
  }
  // the guardians bought (release 3): each known one from its level, when it came (never ahead of now)
  if (d.animals && typeof d.animals === 'object' && !Array.isArray(d.animals)) {
    out.animals = {};
    for (const id of Object.keys(ANIMALS)) {
      const a = d.animals[id];
      if (!a || typeof a !== 'object' || L < ANIMALS[id].level || !Number.isFinite(a.at) || a.at <= 0) continue;
      out.animals[id] = { at: Math.min(a.at, now) };
      if (ANIMALS[id].kennel) Object.assign(out.animals[id], { name: cleanName(a.name) || DOG_NAME, x: spotNum(a.x), z: spotNum(a.z) });
      if (id === 'geese') {                            // their trust: a visit a day at most since they came, on a day from then to now
        const G = out.animals.geese, days = Math.floor((now + TZ_SLACK - G.at) / DAY_MS) + 2, n = Number.isInteger(a.trust) ? Math.max(0, Math.min(GEESE_TRUST.at[3], days, a.trust)) : 0;
        const day = typeof a.day === 'string' && /^\d{8}$/.test(a.day) && a.day >= dayKey(G.at - TZ_SLACK) && a.day <= dayKey(now + TZ_SLACK) ? a.day : null;
        if (n > 0 && day) { G.trust = n; G.day = day; }
        const h = n >= GEESE_TRUST.at[3] && day ? int(a.happy, 0, now + HAPPY_MS, 0) : 0;      // (happy after a cuddle: friends only, at most 6 hours on)
        if (h) G.happy = h;
        // (the last day the farmer came, for their love to fade from: a day from their coming to today, never before the last
        // counted visit; a farm from before the fading, or a day that isn't: today, so it fades from now on, 8 Dec 2026)
        const today = dayKey(now), seen = typeof a.seen === 'string' && /^\d{8}$/.test(a.seen) && a.seen >= (day || dayKey(G.at - TZ_SLACK)) && a.seen <= dayKey(now + TZ_SLACK) ? a.seen : today;
        G.seen = seen;
      }      // (his name as any name; his kennel on the quarter-metre: the farm puts it where it can stand)
    }
  }
  // the wheat field: where it is (the farm puts it on your land when it has no spot), which way it lies, when it's ripe
  // (0: not sown; never further ahead than it takes to grow); the grain in store
  out.dresses = dresses;                             // (the seasonal dresses owned: after the decorations, as a new farm has them)
  out.themes = themes;                               // (the themed buildings owned: after the dresses, as a new farm has them)
  if (paid.length) out.paid = paid;
  { const trios = Array.isArray(d.trios) ? TRIO_LINES.filter(l => d.trios.includes(l)) : [];      // (the rare trios bought and already given on this farm; their Pagodas still to put down, free; the receipts of coins paid out)
    if (trios.length) out.trios = trios;
    const gift = Array.isArray(d.gift) ? trios.filter(l => d.gift.includes(l) && !out.coops.some(c => c.breed === l)) : [];
    if (gift.length) out.gift = gift;
    const txs = Array.isArray(d.txs) ? d.txs.filter((x, i, a) => typeof x === 'string' && /^\d{1,24}$/.test(x) && a.indexOf(x) === i).slice(-60) : [];
    if (txs.length) out.txs = txs; }
  const wh = d.wheat && typeof d.wheat === 'object' ? d.wheat : {};
  out.wheat = { ...FIXED.wheat, ripe: Number.isFinite(wh.ripe) && wh.ripe > 0 ? Math.min(wh.ripe, now + WHEAT.grow) : 0 };
  // (the second field, bought: only from its level; checked as the first)
  const wh2 = d.wheat2 && typeof d.wheat2 === 'object' ? d.wheat2 : null;
  if (wh2 && levelOf(out.xp) >= WHEAT.second.level) out.wheat2 = { ...FIXED.wheat2, ripe: Number.isFinite(wh2.ripe) && wh2.ripe > 0 ? Math.min(wh2.ripe, now + WHEAT.grow) : 0 };
  // (the sunflower field, 7 Dec 2026: only from its level; when it flowers, never further ahead than it takes to grow)
  const sf = d.sunf && typeof d.sunf === 'object' ? d.sunf : null;
  if (sf && levelOf(out.xp) >= SUNFIELD.level) out.sunf = { ripe: Number.isFinite(sf.ripe) && sf.ripe > 0 ? Math.round(Math.min(sf.ripe, now + SUNFIELD.grow)) : 0 };
  out.grain = Math.round(num(d.grain, 0, shelfSize('grain', levelOf(out.xp), d.shelves === true), 0) * 100) / 100;
  // the pantry's eggs and honey (whole numbers, no more than a shelf can ever hold; the eggs' worth no more than eggs can fetch), the bigger shelves bought
  { const pn = d.pantry && typeof d.pantry === 'object' ? d.pantry : {}, eggs = int(pn.eggs, 0, shelfSize('eggs', levelOf(out.xp), d.shelves === true), 0);
    out.pantry = { eggs, val: int(pn.val, 0, eggs * PANTRY.eggMax, 0), honey: int(pn.honey, 0, shelfSize('honey', levelOf(out.xp), d.shelves === true), 0) }; if (pn.seen === true) out.pantry.seen = true; }
  if (d.shelves === true) out.shelves = true;
  if (d.raceHelp === true) out.raceHelp = true;      // (the hen race's How it works, seen: 29 Nov 2026)
  if (d.trainHelp === true) out.trainHelp = true;      // (the training ground's How it works, seen)
  { // the arcade run's best on each level, the farm's: a whole number up to the level's most; a level only once the one before is passed
    // (arcLvOk); never below a hen's own; who got it (arcWho): a hen of the farm with that very score (1 Dec 2026)
    const o = arcLvOk(d.arcLv) || {}, hens = out.birds.filter(b => b.arc);
    if (!hens.length && Object.keys(o).length && !d.arcWho) {      // (a farm from before each hen had her own: its bests hers, if only one hen ran the arcade)
      const ran = out.birds.filter(b => b.trm && b.trm.arcade); if (ran.length === 1) { ran[0].arc = { ...o }; hens.push(ran[0]); } }
    for (const h of hens) for (const n in h.arc) if (!(o[n] >= h.arc[n])) o[n] = h.arc[n];
    if (Object.keys(o).length) out.arcLv = o;
    const w = d.arcWho && typeof d.arcWho === 'object' && !Array.isArray(d.arcWho) ? d.arcWho : {}, who = {};
    for (const n in o) { const h = hens.find(x => x.id === w[n] && x.arc[n] === o[n]) || hens.find(x => x.arc[n] === o[n]); if (h) who[n] = h.id; }
    if (Object.keys(who).length) out.arcWho = who; }
  if (Number.isInteger(d.sweeps) && d.sweeps > 0 && d.sweeps <= 999) out.sweeps = d.sweeps;      // (the Sunday games' Clean sweeps: the trophy)
  if (Array.isArray(d.runSeen)) { const r = [...new Set(d.runSeen.filter(k => typeof k === 'string' && FETE.runs[k] && k !== 'hurdles'))]; if (r.length) out.runSeen = r; }      // (each new run's How it works, seen)
  if (d.outfitTip === true) out.outfitTip = true;      // (the first new outfit's how-to-change, seen: 29 Nov 2026)
  if (d.shelvesC === true && levelOf(out.xp) >= PANTRY.coinsLv) { out.shelvesC = true; out.shelves = true; }      // (bought with coins, from their level)
  // when the farm was last open (for the welcome-back summary): never ahead of now
  out.lastSeen = Number.isFinite(d.lastSeen) && d.lastSeen > 0 ? Math.min(d.lastSeen, now) : now;
  // the first day's guide: the step reached, done or not (a farm from before it: done)
  const gd = d.guide && typeof d.guide === 'object' ? d.guide : null;
  out.guide = gd ? { step: int(gd.step, 0, GUIDE.length, 0), done: gd.done === true || int(gd.step, 0, GUIDE.length, 0) >= GUIDE.length } : { step: GUIDE.length, done: true };
  if (gd && !out.guide.done && Array.isArray(gd.early)) { const e = GUIDE.filter((k, i) => i > out.guide.step && gd.early.includes(k)); if (e.length) out.guide.early = e; }
  if (Array.isArray(d.learn)) out.learn = LEARN.filter(k => d.learn.includes(k));      // (the assisted tasks done; none: a farm from before them)
  // the day's jobs: a day not ahead of today, set at a level the farm has had, the jobs that day's numbers give, each
  // done at most as far as its target and paid only once done
  const jb = d.jobs && typeof d.jobs === 'object' ? d.jobs : null;
  const jbLv = jb && Number.isInteger(jb.lv) && old30 ? at30(jb.lv) : jb && jb.lv;      // (the day's jobs set on the old road: their level on the new)
  if (jb && typeof jb.day === 'string' && /^\d{8}$/.test(jb.day) && jb.day <= dayKey(now) && Number.isInteger(jbLv) && jbLv >= 1 && jbLv <= L && Array.isArray(jb.list)) {
    const want = jobsFor(jb.day, jbLv);
    out.jobs = { day: jb.day, lv: jbLv, seen: jb.seen === true, list: want.map((w, i) => { const r = jb.list[i] || {}, got = r.k === w.k ? int(r.got, 0, w.n, 0) : 0; return { k: w.k, n: w.n, got, paid: r.paid === true && got >= w.n }; }) };
    if (jb.bonus === true && out.jobs.list.every(j => j.paid)) out.jobs.bonus = true;      // (the worms for all three done: given)
  } else out.jobs = null;
  // the fête day (29 Nov 2026): a Sunday's own record, not ahead of today (its card seen; the race run once, by one of the
  // farm's own hens, her place 1 to 4)
  const fd = d.fd && typeof d.fd === 'object' ? d.fd : null;
  if (fd && typeof fd.d === 'string' && /^\d{8}$/.test(fd.d) && fd.d <= dayKey(now + TZ_SLACK)) {
    const rc = fd.race && typeof fd.race === 'object' && out.birds.some(b => b.id === fd.race.b && b.sex === 'h') && Number.isInteger(fd.race.place) && fd.race.place >= 1 && fd.race.place <= 4 ? { b: fd.race.b, place: fd.race.place } : null;
    const bz = fd.bis && typeof fd.bis === 'object' ? fd.bis : null, bb = bz && out.birds.find(b => b.id === bz.b);
    const bh = bz && Number.isFinite(bz.at) ? new Date(bz.at) : null;
    const bs = bb && !kindOf(bb.breed) && bh && dayKey(bz.at) === fd.d && bh.getHours() >= FETE.day.from && bh.getHours() < FETE.bis.at
      ? { b: bz.b, at: bz.at, ...(Number.isInteger(bz.p) && bz.p >= 1 && bz.p <= 4 ? { p: bz.p } : {}) } : null;      // (entered that Sunday, between 8 and 4, by one of the farm's chickens)
    // the Sunday games that day: each game's entries (one of the farm's hens once a game, a class, numbers out of 100, a place, its pay
    // no more than a first's in that class at the top level), the Triple crown's hen (first in all three), the Clean sweep, one entry under way
    let sg = null; const SG = fd.sg && typeof fd.sg === 'object' && !Array.isArray(fd.sg) ? fd.sg : null;
    if (SG) {
      sg = { race: [], course: [], dash: [] }; const n100 = v => Number.isInteger(v) && v >= 0 && v <= 100;
      for (const g of SUNDAY.games) for (const e of Array.isArray(SG[g]) ? SG[g].slice(0, 60) : []) {
        const bb = e && typeof e === 'object' && out.birds.find(b => b.id === e.b);
        if (!bb || bb.sex !== 'h' || kindOf(bb.breed) || !SUNDAY.classes.includes(e.c) || sg[g].some(x => x.b === e.b) || !n100(e.p) || !n100(e.f) || !n100(e.s) || !(Number.isInteger(e.pl) && e.pl >= 1 && e.pl <= 4)) continue;
        if (!(Number.isInteger(e.pay) && e.pay >= 0 && e.pay <= Math.round(SUNDAY.pay(TOP_LEVEL) * SUNDAY.cls[e.c].mult))) continue;
        sg[g].push({ b: e.b, c: e.c, p: e.p, f: e.f, s: e.s, pl: e.pl, pay: e.pay });
      }
      const won = g => sg[g].filter(e => e.pl === 1).map(e => e.b);
      if (typeof SG.tc === 'string' && SUNDAY.games.every(g => won(g).includes(SG.tc))) sg.tc = SG.tc;
      if (SG.cs === true && won('race').some(a => won('course').some(b => b !== a && won('dash').some(c => c !== a && c !== b)))) sg.cs = true;
      const q = SG.go && typeof SG.go === 'object' ? SG.go : null;
      if (q && SUNDAY.games.includes(q.g) && SUNDAY.classes.includes(q.c) && out.birds.some(b => b.id === q.b && b.sex === 'h') && !sg[q.g].some(e => e.b === q.b || e.c === q.c)) { sg.go = { b: q.b, g: q.g, c: q.c }; if (Number.isInteger(q.e) && q.e >= 0 && q.e <= 100) sg.go.e = q.e; }      // (e: her energy before it, given back if she doesn't finish: 3 Dec 2026)
    }
    out.fd = { d: fd.d, seen: fd.seen === true, ...(rc ? { race: rc } : {}), ...(bs ? { bis: bs } : {}), ...(sg ? { sg } : {}) };
  }
  const br = d.bisr && typeof d.bisr === 'object' ? d.bisr : null;      // (Best in show's last result, kept till it's been shown)
  if (br && typeof br.d === 'string' && /^\d{8}$/.test(br.d) && br.d <= dayKey(now + TZ_SLACK) && out.birds.some(b => b.id === br.b) && Number.isInteger(br.p) && br.p >= 1 && br.p <= 4
    && Number.isInteger(br.c) && br.c >= 0 && br.c <= FETE.bis.pay(TOP_LEVEL) && FETE.bis.xp[br.p - 1] === br.xp) out.bisr = { d: br.d, b: br.b, p: br.p, c: br.c, xp: br.xp, seen: br.seen === true };
  // the Sunday fête's week (28 Nov 2026): a week not ahead of this one, its goals known ones (each once) with targets within
  // reason, how far each has got no further than its target, the birds cuddled for it the farm's own, won only with four done
  const wk = d.wk && typeof d.wk === 'object' ? d.wk : null;
  if (wk && typeof wk.w === 'string' && /^\d{8}$/.test(wk.w) && wk.w <= weekKey(now + TZ_SLACK) && Array.isArray(wk.g) && wk.g.length >= 3 && wk.g.length <= 5) {
    const g = [];
    for (const x of wk.g) { if (!Array.isArray(x) || typeof x[0] !== 'string' || !Object.hasOwn(FETE.goals, x[0]) || g.some(y => y[0] === x[0])) { g.length = 0; break; } const G = FETE.goals[x[0]]; g.push([x[0], int(x[1], G.min, G.max, G.min)]); }
    if (g.length) {
      const ids = new Set(out.birds.map(b => b.id)), c = Array.isArray(wk.c) ? [...new Set(wk.c.filter(v => typeof v === 'string' && ids.has(v)))].slice(0, 200) : [];
      const p = g.map(([k, n], i) => k === 'cuddle' ? Math.min(n, c.length) : int(Array.isArray(wk.p) ? wk.p[i] : 0, 0, n, 0));
      out.wk = { w: wk.w, g, p, c, won: wk.won === true && p.filter((v, i) => v >= g[i][1]).length >= FETE.need, seen: wk.seen === true };
    }
  }
  if (!('first' in d)) {                             // a farm from before eggs: its good mum's first egg too
    const mum = out.birds.find(b => b.pers === 'mum') || out.birds.find(b => b.sex === 'h');
    if (mum) out.first = { hen: mum.id, t: firstEggAt(now) };
  }
  // the honey (only with the beehives): the jars waiting, and when the last one came (never ahead of now)
  if (out.decor.some(o => o.id === 'beehives')) {
    const hn = d.honey && typeof d.honey === 'object' ? d.honey : {};
    out.honey = { n: int(hn.n, 0, HONEY.max, 0), at: Number.isFinite(hn.at) ? Math.min(hn.at, now) : now };
  }
  // the Show barn (18 Dec 2026): only from its level; when it was built (never ahead of now), its pens (3 to 6), the day its
  // birds are for (never ahead of today) and in each pen the bird there (one of the farm's own chickens, each in one pen at
  // most) and since when (never ahead of now); the box: coins and XP from the visits, at most the most a day could bring
  // for each day since it was built; the last visit counted (never ahead of now)
  { const bn = d.barn && typeof d.barn === 'object' ? d.barn : null;
    if (bn && levelOf(out.xp) >= BARN.level) {
      const t = Number.isFinite(bn.t) ? Math.min(bn.t, now) : now, pens = int(bn.pens, BARN.pens, BARN.max, BARN.pens), days = Math.floor((now - t) / DAY_MS) + 1;
      const day = typeof bn.day === 'string' && /^\d{8}$/.test(bn.day) && bn.day <= dayKey(now + TZ_SLACK) ? bn.day : dayKey(now);
      const ok = new Set(out.birds.filter(b => !kindOf(b.breed)).map(b => b.id)), used = new Set(), inn = [];
      for (let i = 0; i < pens; i++) { const x = Array.isArray(bn.in) ? bn.in[i] : null; if (x && typeof x === 'object' && typeof x.b === 'string' && ok.has(x.b) && !used.has(x.b) && Number.isFinite(x.t) && x.t <= now) { used.add(x.b); inn.push({ b: x.b, t: x.t }); } else inn.push(null); }
      const most = days * BARN.visits[1] * BARN.max * (BARN.coins + BARN.star * MAX_STARS);
      // (its visits brought forward: each a day (never ahead of today), one of its visits, a time that day no more than the pull
      // ahead of now, when it was brought (never ahead of now); each visit once)
      const pull = [], seenP = new Set();
      for (const q of Array.isArray(bn.pull) ? bn.pull.slice(0, 40) : []) { if (!q || typeof q !== 'object' || typeof q.k !== 'string' || !/^\d{8}$/.test(q.k) || q.k > dayKey(now + TZ_SLACK)) continue; const i = int(q.i, 0, BARN.visits[1] - 1, -1), k = q.k + '|' + i; if (i < 0 || seenP.has(k) || !Number.isFinite(q.t) || !Number.isFinite(q.at) || q.at > now || q.t > now + BARN.pull * 2000 || q.t < q.at) continue; seenP.add(k); pull.push({ k: q.k, i, t: q.t, at: q.at }); }
      out.barn = { t, pens, day, in: inn, pull, box: int(bn.box, 0, Math.min(most, 1e6), 0), bx: int(bn.bx, 0, days * BARN.visits[1] * BARN.xp, 0), seen: Number.isFinite(bn.seen) ? Math.max(t, Math.min(bn.seen, now)) : now };
    }
  }
  // the greenhouse's tomatoes (only with the greenhouse), as the honey: those ripe, and when the last one came (never ahead of now)
  if (out.decor.some(o => o.id === 'greenhouse')) {
    const tn = d.tomato && typeof d.tomato === 'object' ? d.tomato : {};
    out.tomato = { n: int(tn.n, 0, GREENHOUSE.max, 0), at: Number.isFinite(tn.at) ? Math.min(tn.at, now) : now };
  }
  // Rusty's visits (release 3): the last night looked at (never ahead of now), and the last visit: a night he could have
  // come, a coop of the farm's, the door open or shut, chased off only by animals the farm had then, eggs only from an open
  // door nobody guarded, at most a nest's
  const fx = d.fox && typeof d.fox === 'object' ? d.fox : null;
  out.fox = { seen: fx && typeof fx.seen === 'string' && /^\d{8}$/.test(fx.seen) && fx.seen <= nightKey(now + TZ_SLACK) ? fx.seen : foxSeenFrom(now) };      // (a phone taken across time zones: a little slack)
  if (fx && typeof fx.told === 'string' && /^\d{8}$/.test(fx.told) && fx.told <= out.fox.seen) out.fox.told = fx.told;      // (24 Nov 2026: the last night chased off whose card was shown; never ahead of the nights looked at)
  // the day's free-coins videos (24 Nov 2026): a day never ahead of today, no more than ADS.day
  const ad = d.ads && typeof d.ads === 'object' ? d.ads : null;
  if (ad && typeof ad.d === 'string' && /^\d{8}$/.test(ad.d) && ad.d <= dayKey(now + TZ_SLACK) && Number.isInteger(ad.n) && ad.n >= 0 && ad.n <= ADS.day) out.ads = { d: ad.d, n: ad.n };
  const eg = d.eg;                                                     // (the egg collection: the breeds whose eggs are found, each a breed the farm has had; the rare finds' counts)
  if (eg && typeof eg === 'object') {
    const had = new Set([...out.coops.map(c => baseBreed(c.breed)), ...(out.basket || []).map(b => baseBreed(b.breed))]);
    const b = Array.isArray(eg.b) ? [...new Set(eg.b.filter(k => typeof k === 'string' && EGG_LOOK[k] && had.has(k)))] : [];
    const r = {}; if (eg.r && typeof eg.r === 'object') for (const k of ['sp', 'dy', 'fy', 'ht']) { const v = int(eg.r[k], 0, 1e6, 0); if (v) r[k] = v; }
    const t = Object.keys(r).length ? int(eg.t, 0, now + TZ_SLACK, 0) : 0;      // (when the last rare egg was found: never ahead of now, only with one found)
    if (b.length || Object.keys(r).length) out.eg = { b, ...(Object.keys(r).length ? { r } : {}), ...(t ? { t } : {}) };
  }
  const bk = d.bk;                                                     // (Mrs Potts' basket: the day the last was taken, never ahead of today, and the next of the seven)
  if (bk && typeof bk === 'object' && typeof bk.d === 'string' && /^\d{8}$/.test(bk.d) && bk.d <= dayKey(now + TZ_SLACK) && Number.isInteger(bk.i) && bk.i >= 0 && bk.i < BASKET.gifts.length) out.bk = { d: bk.d, i: bk.i };
  // the Sunday the village band last played (a day, never ahead of today)
  if (typeof d.band === 'string' && /^\d{8}$/.test(d.band) && d.band <= dayKey(now + TZ_SLACK)) out.band = d.band;
  const fl = fx && fx.last && typeof fx.last === 'object' ? fx.last : null;
  if (fl && typeof fl.key === 'string' && /^\d{8}$/.test(fl.key) && fl.key <= out.fox.seen && (foxNight(fl.key) || doorStuck(out.coops.find(c => c.id === fl.coop), fl.key)) && Number.isInteger(fl.t) && Math.abs(fl.t - foxAt(fl.key)) <= TZ_SLACK && fl.t <= now + TZ_SLACK && out.coops.some(c => c.id === fl.coop)) {
    const by = ['geese', 'dog', 'team', 'farmer'].includes(fl.by) && fl.open === true && (fl.by === 'farmer' || (fl.by === 'dog' ? out.animals && out.animals.dog : fl.by === 'geese' ? out.animals && out.animals.geese : out.animals && out.animals.geese && out.animals.dog)) ? fl.by : null;
    out.fox.last = { key: fl.key, t: fl.t, coop: fl.coop, open: fl.open === true, by, eggs: fl.open === true && !by ? int(fl.eggs, 0, NEST_MAX, 0) : 0, hen: cleanName(fl.hen) || HEN_NAMES[0], seen: fl.seen === true, watched: fl.watched === true };
    if (fl.stuck === true && fl.open === true && doorStuck(out.coops.find(c => c.id === fl.coop), fl.key)) out.fox.last.stuck = true;      // (its automatic door stuck open that night)
  }
  // rare babies (release 2 step 2): those waiting for your choice (each from a Silkie coop of the colour it comes from) and
  // those kept, in the basket by the farmhouse fire (rare colours only); at most a rooster and two hens of each colour
  const taken = new Set([...out.coops, ...out.birds].map(x => x.id)), room = (line, sex) => [...(out.basket || []), ...out.birds, ...(out.rare || [])].filter(b => (b.line || b.breed) === line && b.sex === sex).length < (sex === 'r' ? 1 : 2);
  if (Array.isArray(d.rare)) {
    out.rare = [];
    for (const e of d.rare.slice(0, RARE.pending)) {
      const coop = e && out.coops.find(c => c.id === e.coop), sex = e && (e.sex === 'r' ? 'r' : e.sex === 'h' ? 'h' : null);
      if (!coop || !sex || typeof e.id !== 'string' || !/^b\d{1,5}$/.test(e.id) || taken.has(e.id) || (!rareFrom(coop.breed, e.line) && e.line !== coop.breed) || !RARE_LINES.includes(e.line) || !room(e.line, sex)) continue;
      taken.add(e.id);
      out.rare.push({ id: e.id, line: e.line, sex, stars: int(e.stars, 1, 5, 1), coop: coop.id, i: int(e.i, 0, 3, 0), mum: String(e.mum).slice(0, 8), t: int(e.t, 0, now, now) });
    }
  }
  if (Array.isArray(d.basket)) {
    out.basket = [];
    for (const b of d.basket.slice(0, RARE.basket)) {
      const sex = b && (b.sex === 'r' ? 'r' : b.sex === 'h' ? 'h' : null);
      if (!sex || typeof b.id !== 'string' || !/^b\d{1,5}$/.test(b.id) || taken.has(b.id) || !RARE_LINES.includes(b.breed) || !room(b.breed, sex)) continue;
      taken.add(b.id);
      const since = int(b.since, 0, now, now), most = Math.floor((now - since) / DAY_MS) + 1, ros = Array.isArray(b.ros) && b.ros.length === 9 && b.ros.every(n => Number.isInteger(n) && n >= 0) ? b.ros : null;
      out.basket.push({ id: b.id, name: cleanName(b.name) || (sex === 'r' ? ROO_NAMES[0] : HEN_NAMES[0]), sex, breed: b.breed, pers: PERS.includes(b.pers) && !(b.pers === 'mum' && sex === 'r') ? b.pers : (sex === 'r' ? 'brave' : 'diva'),
        since, exp: int(b.exp, 0, 1e7, 0), trust: int(b.trust, 0, 15, 0), happy: int(b.happy, 0, now + HAPPY_MS, 0), ros: ros && ros.reduce((a, n) => a + n, 0) <= most ? ros.slice() : [0, 0, 0, 0, 0, 0, 0, 0, 0] });
    }
  }
  for (const x of [...(out.rare || []), ...(out.basket || [])]) out.next = Math.max(out.next, parseInt(x.id.slice(1), 10) + 1);
  // fishing (release 5): the worms (found by the chickens or from tins; at most a bag's), and of each fish caught (known
  // fish only, from a water the farm's level has opened): how many and the biggest (within its sizes). A farm saved while
  // there were free worms each morning: the day they were given (never ahead of today) and those left (at most a day's),
  // checked as they were, then kept as worms (load)
  const fs = d.fish && typeof d.fish === 'object' ? d.fish : null;
  if (fs) {
    const got = {}, raw = fs.got && typeof fs.got === 'object' ? fs.got : {};
    for (const id of FISH_IDS) {
      const g = raw[id], R = FISH_RULES[id];
      if (Array.isArray(g) && g.length === 2 && Number.isInteger(g[0]) && g[0] >= 1 && g[0] <= 1e6 && Number.isInteger(g[1]) && g[1] >= R.cm[0] && g[1] <= R.cm[1] && L >= fishLevel(id)) got[id] = [g[0], g[1]];
    }
    out.fish = { worms: int(fs.worms, 0, FISHING.maxWorms, 0), got, ...(fs.gift === true ? { gift: true } : {}) };      // (gift: the starting tin given)
    // the keep net and the fish box: known fish (never a legendary one) of an open water, each a size of its own kind's, no
    // more than the net and the box hold; the day the last tin was bought: never ahead of today
    const fishList = (raw, max) => (Array.isArray(raw) ? raw : []).filter(q => Array.isArray(q) && q.length === 2 && typeof q[0] === 'string' && Object.prototype.hasOwnProperty.call(FISH_RULES, q[0]) && FISH_RULES[q[0]].rare < 2 && L >= fishLevel(q[0]) && Number.isInteger(q[1]) && q[1] >= FISH_RULES[q[0]].cm[0] && q[1] <= FISH_RULES[q[0]].cm[1]).slice(0, max).map(q => [q[0], q[1]]);
    const net = fishList(fs.net, FISHING.net), box = fishList(fs.box, shelfSize('fish', levelOf(out.xp), d.shelves === true));
    if (net.length) out.fish.net = net; if (box.length) out.fish.box = box;
    if (typeof fs.dawn === 'string' && /^\d{8}$/.test(fs.dawn) && fs.dawn <= dayKey(now + TZ_SLACK)) out.fish.dawn = fs.dawn;      // (the morning's worms: the day they were last found)
    if (typeof fs.tin === 'string' && /^\d{8}$/.test(fs.tin) && fs.tin <= dayKey(now + TZ_SLACK)) out.fish.tin = fs.tin;
    if ('day' in fs || 'free' in fs) { out.fish.day = typeof fs.day === 'string' && /^\d{8}$/.test(fs.day) && fs.day <= dayKey(now + TZ_SLACK) ? fs.day : dayKey(now); out.fish.free = int(fs.free, 0, FISHING.oldFree, 0); }
  }
  // village orders (7 Nov 2026): only once the farm's level has opened them; at most three, each from a known villager
  // (one order each), asking for one or two known things in amounts an order can, what's set aside for it never more than
  // it asks; when the next comes (never further off than one's time); how many have gone
  const od = d.orders && typeof d.orders === 'object' ? d.orders : null;
  if (od && L >= ORDERS.level) {
    const list = [], ids = new Set(), whos = new Set();
    for (const o of Array.isArray(od.list) ? od.list.slice(0, ordersMax(L)) : []) {
      if (!o || typeof o !== 'object' || typeof o.id !== 'string' || !/^o\d{1,7}$/.test(o.id) || ids.has(o.id) || !Object.hasOwn(VILLAGERS, o.who) || whos.has(o.who)) continue;
      const items = {}, got = {}, it = o.items && typeof o.items === 'object' ? o.items : {}, gt = o.got && typeof o.got === 'object' ? o.got : {};
      for (const k of ORDER_ITEMS) if (Number.isInteger(it[k]) && it[k] >= 1 && it[k] <= ORDERS.most[k]) items[k] = it[k];
      const n = Object.keys(items).length; if (!n || n > 3 || (n === 3 && L < ORDERS.mix.level) || Object.keys(items).some(k => Object.hasOwn(CROPS, k) && L < cropLevel(k))) continue;      // (three: a mixed basket, from its level; no vegetable before its own)
      for (const k of ['eggs', 'fish', 'honey', 'apple']) if (items[k] && Number.isInteger(gt[k]) && gt[k] >= 1) got[k] = Math.min(items[k], gt[k]);
      ids.add(o.id); whos.add(o.who); list.push({ id: o.id, who: o.who, t: int(o.t, 0, now + TZ_SLACK, now), items, got });
    }
    const seq = Math.max(int(od.seq, 1, 1e7, 1), ...list.map(o => parseInt(o.id.slice(1), 10) + 1));
    out.orders = { list, next: int(od.next, 0, now + ORDERS.every + TZ_SLACK, 0), seq, done: int(od.done, 0, 1e7, 0) };      // (a clock put back a little: no matter)
  }
  // the daily egg hunt (7 Nov 2026): the day the last golden egg was found (never ahead of today), the days in a row
  // (at least one, never more than found in all), how many in all; only once the farm's level has opened it
  // the milestones (10 Nov 2026): what's been counted (whole numbers, none below zero), the steps collected of each (no
  // more than it has); the evening the last goodnight round was done (never ahead of tonight)
  const ty = d.tally && typeof d.tally === 'object' ? d.tally : null;
  if (ty) { out.tally = {}; for (const k of TALLY) { const v = int(ty[k], 0, 1e9, 0); if (v) out.tally[k] = v; } }
  const ml = d.mile && typeof d.mile === 'object' ? d.mile : null;
  if (ml) { out.mile = {}; for (const id of MILE_IDS) { const v = int(ml[id], 0, MILES[id].at.length, 0); if (v) out.mile[id] = v; } }
  if (typeof d.gn === 'string' && /^\d{8}$/.test(d.gn) && d.gn <= dayKey(now + TZ_SLACK)) out.gn = d.gn;
  const hu = d.hunt && typeof d.hunt === 'object' ? d.hunt : null;
  if (hu && L >= HUNT.level && typeof hu.last === 'string' && /^\d{8}$/.test(hu.last) && hu.last <= dayKey(now + TZ_SLACK)) {
    const n = int(hu.n, 1, 1e6, 1);
    out.hunt = { last: hu.last, streak: int(hu.streak, 1, n, 1), n };
  }
  // the vegetable garden (7 Nov 2026): only once the farm's level has opened it; where it is (as the wheat field; the farm
  // makes sure it's on your land), each bed's crop (one of the three, or none) and when it's ripe (never further off than
  // its crop takes), the basket's vegetables (whole, up to its most)
  const vgd = d.garden && typeof d.garden === 'object' ? d.garden : null;
  if (vgd && L >= GARDEN.level) {
    const gd = vgd, nb = int(Array.isArray(gd.beds) ? gd.beds.length : GARDEN.beds, GARDEN.beds, bedsMost(L), GARDEN.beds), beds = Array.from({ length: nb }, (_, i) =>      // (as many beds as the save has, never more than its level allows)
      { const b = Array.isArray(gd.beds) && gd.beds[i] && typeof gd.beds[i] === 'object' ? gd.beds[i] : null;
      return b && Object.hasOwn(CROPS, b.crop) && !CROPS[b.crop].gh && L >= cropLevel(b.crop) && Number.isFinite(b.ripe) && b.ripe > 0 ? { crop: b.crop, ripe: int(b.ripe, 1, now + CROPS[b.crop].grow + TZ_SLACK, 1) } : { crop: null, ripe: 0 }; });
    const vg = gd.veg && typeof gd.veg === 'object' ? gd.veg : {}, veg = {};
    for (const k of CROP_IDS) veg[k] = L >= cropLevel(k) && (!CROPS[k].gh || out.tomato) ? int(vg[k], 0, shelfSize(k, levelOf(out.xp), d.shelves === true), 0) : 0;      // (a vegetable's: none before its own level; tomatoes only with the greenhouse)
    out.garden = { ...FIXED.garden, beds, veg };
    // a coop's last treat (when, which): never ahead of now; none before the garden
    for (const c of out.coops) { const r = (Array.isArray(d.coops) ? d.coops : []).find(o => o && o.id === c.id), tr = r && r.treat;
      if (tr && typeof tr === 'object' && Object.hasOwn(CROPS, tr.crop) && L >= cropLevel(tr.crop) && Number.isInteger(tr.t) && tr.t > 0 && tr.t <= now + TZ_SLACK) c.treat = { t: tr.t, crop: tr.crop };
      const fv = r && r.fav;      // (its own feed: its breed's favourite only, mixed no later than now, from the level it opens)
      if (fv && typeof fv === 'object' && L >= FEEDS.level && fv.crop === favOf(c.breed) && L >= cropLevel(fv.crop) && Number.isInteger(fv.t) && fv.t > 0 && fv.t <= now + TZ_SLACK) c.fav = { t: fv.t, crop: fv.crop }; }
  }
  // farm moments (20 Nov 2026): the one going on, a hen out: one of the farm's own hens (not a duck or a peahen), where she
  // is (two numbers on the farm), since when (never ahead of now), only from the level they come; when the last one began
  // (never ahead of now), how many hens found (a whole number)
  const mo = d.moment && typeof d.moment === 'object' ? d.moment : null;
  if (d.moment === null) out.moment = null;      // (one over, as each moment leaves it: kept so, not an edit; 23 Nov 2026, found by the snowy day's test: a reload after any moment had ended flagged the farm as changed outside the game)
  if (mo && mo.k === 'hen' && L >= MOMENTS.level && typeof mo.b === 'string' && out.birds.some(b => b.id === mo.b && b.sex === 'h' && !kindOf(b.breed)) &&
    Array.isArray(mo.at) && mo.at.length === 2 && mo.at.every(v => Number.isFinite(v) && Math.abs(v) < 150) && Number.isInteger(mo.t) && mo.t >= 0 && mo.t <= now + TZ_SLACK)
    out.moment = { k: 'hen', b: mo.b, at: mo.at.map(v => Math.round(v * 100) / 100), t: mo.t };
  if (out.moment && out.moment.k === 'hen' && mo.o === 1 && (out.decor || []).some(x => x.id === 'orchard') && out.birds.some(b => b.id === mo.b && b.pers === 'glutton')) out.moment.o = 1;
  if (out.moment && out.moment.k === 'hen' && mo.o === 2 && out.birds.some(b => b.id === mo.b && b.pers === 'glutton')) out.moment.o = 2;      // (at the farm's own apple trees: a Glutton hen; 22 Dec 2026)
        // (the orchard's apple thief: with the orchard, a Glutton hen)
  // a rainy day: only once fishing's open; begun no later than now, over no later than its length after, the worms caught (a
  // whole number, no more than a shower gives)
  const RN = MOMENTS.rain;
  if (mo && mo.k === 'rain' && L >= Math.max(MOMENTS.level, FISHING.pond) && Number.isInteger(mo.t) && mo.t >= 0 && mo.t <= now + TZ_SLACK && Number.isInteger(mo.until) && mo.until > mo.t && mo.until <= mo.t + RN.secs * 1000 &&
    Number.isInteger(mo.got) && mo.got >= 0 && mo.got <= RN.worms) out.moment = { k: 'rain', t: mo.t, until: mo.until, got: mo.got };
  // a lost chick: one of a hatched brood's (a chicken coop's, not a duck's or a peafowl's), where it is, since when
  const mc = mo && mo.k === 'chick' ? out.coops.find(c => c.id === mo.c) : null;
  if (mc && L >= MOMENTS.level && !kindOf(mc.breed) && mc.brood && mc.brood.hatched && Number.isInteger(mo.i) && mo.i >= 0 && mo.i < mc.brood.n && Array.isArray(mo.at) && mo.at.length === 2 &&
    mo.at.every(v => Number.isFinite(v) && Math.abs(v) < 150) && Number.isInteger(mo.t) && mo.t >= 0 && mo.t <= now + TZ_SLACK) out.moment = { k: 'chick', c: mc.id, i: mo.i, at: mo.at.map(v => Math.round(v * 100) / 100), t: mo.t };
  // a visitor at the farm stall: a villager who asks for that thing in her orders, from the level the orders open; how many
  // (a whole number, no more than an order of it asks at most); begun no later than now, waiting no longer than her time
  // a snowy day: in its season (when it began), from the moments' level; begun no later than now, its snowfall no longer than
  // its length; and the snow lying on the farm after (begun no later than now, gone no later than the fall and its time)
  const SN = MOMENTS.snow;
  if (mo && mo.k === 'snow' && L >= MOMENTS.level && Number.isInteger(mo.t) && mo.t >= 0 && mo.t <= now + TZ_SLACK && snowSeason(mo.t) && Number.isInteger(mo.until) && mo.until > mo.t && mo.until <= mo.t + SN.secs * 1000)
    out.moment = { k: 'snow', t: mo.t, until: mo.until };
  const sl = d.snow && typeof d.snow === 'object' ? d.snow : null;
  if (sl && L >= MOMENTS.level && Number.isInteger(sl.t) && sl.t >= 0 && sl.t <= now + TZ_SLACK && snowSeason(sl.t) && Number.isInteger(sl.until) && sl.until > sl.t && (sl.d === 1 ? deepSnow(sl.t) && sl.until <= deepEnd(sl.t) + SN.deep.thaw : sl.until <= sl.t + SN.secs * 1000 + SN.lie)) out.snow = { t: sl.t, until: sl.until, ...(sl.d === 1 ? { d: 1 } : {}) };      // (deep winter's: lying till 1 February at most, and fallen in deep winter: 1 Dec 2026)
  const VS = MOMENTS.visit, vw = mo && mo.k === 'visit' && typeof mo.who === 'string' && Object.hasOwn(VILLAGERS, mo.who) ? VILLAGERS[mo.who] : null;
  if (vw && L >= ORDERS.level && typeof mo.item === 'string' && vw.wants.includes(mo.item) && Number.isInteger(mo.n) && mo.n >= 1 && mo.n <= (ORDERS.most[mo.item] || 0) &&
    Number.isInteger(mo.t) && mo.t >= 0 && mo.t <= now + TZ_SLACK && Number.isInteger(mo.until) && mo.until > mo.t && mo.until <= mo.t + VS.mins * 60e3)
    out.moment = { k: 'visit', who: mo.who, item: mo.item, n: mo.n, t: mo.t, until: mo.until };
  const ms = d.moments && typeof d.moments === 'object' ? d.moments : null;
  if (ms) { out.moments = { last: int(ms.last, 0, now + TZ_SLACK, 0), hen: int(ms.hen, 0, 1e6, 0) }; const rn = int(ms.rain, 0, 1e6, 0); if (rn) out.moments.rain = rn; const ck = int(ms.chick, 0, 1e6, 0); if (ck) out.moments.chick = ck; const vi = int(ms.visit, 0, 1e6, 0); if (vi) out.moments.visit = vi; }
  if (ms && out.moments) { const oc = int(ms.orchard, 0, 1e6, 0); if (oc) out.moments.orchard = oc; const ap = int(ms.apples, 0, 1e6, 0); if (ap) out.moments.apples = ap; const sn = int(ms.snow, 0, 1e6, 0); if (sn) out.moments.snow = sn; const sa = int(ms.snowAt, 0, now + TZ_SLACK, 0); if (sa) out.moments.snowAt = sa; const ra = int(ms.rainAt, 0, now + TZ_SLACK, 0); if (ra) out.moments.rainAt = ra; }      // (the snowy days: how many; when the last began)
  return out;
}

export class Game {
  constructor(store = (() => { try { return window.localStorage; } catch (e) { return null; } })()) {
    this.store = store; this.edited = false; this.listeners = [];
    this.data = this.load();
    this.lang = this.data ? this.data.lang : phoneLang();
  }
  // ---- words
  t(key, vars = {}, sexF = false) {
    const L = this.lang, s = (sexF && TEXT_F[L] && TEXT_F[L][key]) || (TEXT[L] && TEXT[L][key]) || (sexF && TEXT_F.en[key]) || TEXT.en[key] || key;
    if (vars.farmer === undefined && s.includes('{farmer}') && this.data) { try { vars = { ...vars, farmer: this.farmerName() }; } catch (e) {} }      // (the farmer's own name, unless given)
    const w = elide(L, s, vars).replace(/\{(\w+)\}/g, (m, k) => (vars[k] !== undefined ? vars[k] : m));
    return L === 'fr' ? frSpaces(w) : L === 'de' ? deIn(w) : w;
  }
  dk(key, kind) { const k = kind === true ? 'duck' : kind; return k && TEXT.en[key + '_' + k] ? key + '_' + k : key; }      // (the call ducks' version of a brood word: ducklings, young ducks and drakes; the peafowl's: peachicks, young peahens and peacocks)
  locale() { return LOCALE[this.lang] || 'en-GB'; }                      // (numbers and dates: "1,250", "1 250", "1.250")
  tr(id, vars) { return tr(this.lang, id, vars); }                       // (a registered pair's word: lang.js)
  // names in a list: "Basil, Margot and Ginger" (Spanish: "y" becomes "e" before an "i" sound: "Clover e Ivy")
  andList(names) {
    if (names.length < 2) return names[0] || '';
    const last = names[names.length - 1]; let and = this.t('and');
    if (this.lang === 'es' && and === 'y' && /^h?[iíIÍ](?![aeouáéóú])/.test(last)) and = 'e';
    return names.slice(0, -1).join(', ') + ' ' + and + ' ' + last;
  }
  // how long, in words: "about 6 hours", "a day", "2 days"
  howLong(ms) {
    const h = ms / 3600e3;
    if (h < 1.5) return this.t('h1');
    if (h < 30) return this.t('hours', { n: Math.round(h) });
    const d = Math.round(h / 24);
    return d <= 1 ? this.t('days1') : this.t('days', { n: d });
  }
  breedName(b) { return tr(this.lang, 'breed.' + b + '.name'); }                  // (a line's: "Black Silkie")
  kindName(b) { return tr(this.lang, 'breed.' + b + (BREED_INFO[b].kind ? '.kind' : '.name')); }      // (the breed's: "Silkie", for the shows)
  baseOf(b) { return baseBreed(b); }
  isDuck(b) { return isDuck(b); }
  kindOf(b) { return kindOf(b); }
  coopName(c) { return c.name || tr(this.lang, 'breed.' + c.breed + '.coop'); }
  // a new trio's title: a new breed, or a new Silkie colour
  trioTitle(b) { return silColour(b) && b !== 'sil' ? this.t('trio_new_col', { col: tr(this.lang, 'breed.' + b + '.col') }) : this.t('trio_new', { breed: this.breedName(b) }); }
  // a personality's name and line, for a hen or a rooster (the packs: pers[p].name / .line, [hen, rooster])
  persName(p, sex) { const n = PERS_INFO[p].name[this.lang] || (PACKS[this.lang] && PACKS[this.lang].pers && PACKS[this.lang].pers[p] && PACKS[this.lang].pers[p].name) || PERS_INFO[p].name.en; return n[sex === 'r' && n[1] ? 1 : 0]; }
  persLine(p, sex, kind) {      // (kind: a call duck's (true or 'duck') or a peafowl's ('pea') line, where it's her own: her ducklings, the pond; her peachicks)
    const k = kind === true ? 'duck' : kind, f = k && PERS_INFO[p][k] ? k : 'line', P = PACKS[this.lang] && PACKS[this.lang].pers && PACKS[this.lang].pers[p];
    const n = PERS_INFO[p][f][this.lang] || (P && P[f]) || (f !== 'line' && (PERS_INFO[p].line[this.lang] || (P && P.line))) || PERS_INFO[p][f].en; return n[sex === 'r' && n[1] ? 1 : 0]; }
  farmerName() { const f = this.data ? this.data.farmer : { look: 'm', name: '' }; return f.name || tr(this.lang, 'farmer.' + f.look); }
  defaultFarmer(look) { return tr(this.lang, 'farmer.' + look); }
  // ---- the farm
  get level() { return levelOf(this.data.xp); }
  trustLevel(b) { return TRUST_AT.filter(n => b.trust >= n).length - 1; }
  // ---- levels and land: a new level's card once (lvSeen); the next patch of land (at the level it comes with), for sale
  // once the level allows; bought with coins
  levelNews() { return this.level > (this.data.lvSeen || 1) || this.data.roadNew ? this.level : 0; }      // (a farm moved onto the road of 50: its card once, even with no new level)
  // seen: the coins for each new level since the last card (levelGift), with it; the coins given
  levelGiftDue() { let c = 0; for (let L = (this.data.lvSeen || 1) + 1; L <= this.level; L++) c += levelGift(L); return c; }
  // ---- free coins for a short video (ADS): how many are left today; one watched to the end: its coins (false: none left)
  adsLeft(now = Date.now()) { const a = this.data && this.data.ads; return Math.max(0, ADS.day - (a && a.d === dayKey(now) ? a.n : 0)); }
  adWatched(now = Date.now()) {
    if (!this.data || !this.adsLeft(now)) return false;
    const day = dayKey(now), a = this.data.ads && this.data.ads.d === day ? this.data.ads : { d: day, n: 0 };
    a.n += 1; this.data.ads = a; this.data.coins += ADS.coins; this.save(); return true;
  }
  seenLevel() { const c = this.levelGiftDue(); this.data.coins += c; this.data.lvSeen = this.level; delete this.data.roadNew; this.save(); return c; }
  landNext() { const k = this.data.land.length; return k < FIELDS ? { field: k, price: landPrice(k), level: landLevel(k) } : null; }
  landForSale() { const n = this.landNext(); return n && this.level >= n.level ? n : null; }
  buyLand() {
    const n = this.landForSale(); if (!n) return null;
    if (this.data.coins < n.price) return { ...n, broke: true };
    this.data.coins -= n.price; this.data.land.push(n.field); this.save();
    return n;
  }
  // a coop put somewhere else on the land (main.js checks the spot: the farm's own land, room for it, its gate open), and
  // what was cleared there
  moveCoop(id, x, z, deg, clear = []) {
    const c = this.coop(id), X = spotNum(x), Z = spotNum(z);
    if (!c || X === null || Z === null || !TURNS.includes(deg)) return false;
    c.x = X; c.z = Z; c.deg = deg; delete c.plot;
    for (const k of clear) if (typeof k === 'string' && /^[tbr]\d{1,4}$/.test(k) && !this.data.cleared.includes(k)) this.data.cleared.push(k);
    this.save();
    return true;
  }
  // ---- a coop's next look (null: Deluxe, or a coop whose looks aren't made yet) and the upgrade to it: its price paid, a
  // little XP; what had to be cleared for its bigger pen gone for good (release 4)
  coopNext(c) { if (!c || !UPGRADES.includes(baseBreed(c.breed)) || c.tier >= 4) return null; const t = c.tier + 1; return { tier: t, look: COOP_LOOKS[t], price: UPGRADE.price[t], xp: UPGRADE.xp[t] }; }
  upgradeCoop(id, clear = []) {
    const c = this.coop(id), n = this.coopNext(c);
    if (!n) return 'top';
    if (this.data.coins < n.price) return 'coins';
    this.data.coins -= n.price; c.tier = n.tier; this.data.xp += n.xp;
    for (const k of clear) if (typeof k === 'string' && /^[tbr]\d{1,4}$/.test(k) && !this.data.cleared.includes(k)) this.data.cleared.push(k);
    this.save();
    return 'ok';
  }
  lookName(c) { return this.t('look_' + COOP_LOOKS[Math.max(0, Math.min(4, c.tier))]); }
  // ---- new breeds: the coops waiting to be placed (their level come, none yet on the farm), the next to come
  waitingCoops() { const lv = b => BREED_LEVEL[b] ?? SHELF[b].level; return [...Object.keys(BREED_LEVEL).filter(b => this.level >= BREED_LEVEL[b]), ...this.shelfHad()].filter(b => !this.data.coops.some(c => c.breed === b)).sort((a, b) => lv(a) - lv(b)); }      // (a shelf breed's too, once had)
  // ---- the collector's shelf (21 Nov 2026): the breeds had from it; each with its level, its price, whether it's had (and its
  // coop on the farm), whether its level has come; bought with coins (Apple's purchases: setPaid)
  shelfHad() { return (this.data.shelf || []).filter(b => SHELF[b]); }
  shelfList() { return SHELF_IDS.map(b => ({ breed: b, level: SHELF[b].level, price: SHELF[b].price, had: this.shelfHad().includes(b), placed: this.data.coops.some(c => c.breed === b), open: this.level >= SHELF[b].level })); }
  shelfNew(L, from) { return SHELF_IDS.filter(b => SHELF[b].level > from && SHELF[b].level <= L && !this.shelfHad().includes(b)); }      // (come onto the shelf with these levels: the level card says so)
  buyShelf(b) {
    const S = SHELF[b], d = this.data; if (!S || this.level < S.level || this.shelfHad().includes(b)) return null;
    if (d.coins < S.price) return { broke: true, price: S.price };
    d.coins -= S.price; (d.shelf = d.shelf || []).push(b);
    this.save(); return { price: S.price };
  }
  nextBreed() { const b = Object.keys(BREED_LEVEL).filter(k => BREED_LEVEL[k] > this.level).sort((a, c) => BREED_LEVEL[a] - BREED_LEVEL[c])[0]; return b ? { breed: b, level: BREED_LEVEL[b], breeds: Object.keys(BREED_LEVEL).filter(k => BREED_LEVEL[k] === BREED_LEVEL[b]) } : null; }      // (breeds: all that come at that level: the Sussex and the Buff Silkies at 12)
  newAt(L, from) { return Object.keys(BREED_LEVEL).filter(b => BREED_LEVEL[b] > from && BREED_LEVEL[b] <= L && !this.data.coops.some(c => c.breed === b)); }
  // ---- the Breed Book (release 1 step 8): a page for each breed in level order, found once its coop is on the farm (its
  // birds' names, the rooster first); else the level it comes at, or (its level come) waiting in Your coops. Nothing of it
  // is saved: it all comes from the coops on the farm and the XP
  // (a breed or colour that no longer comes (the Blue and Grey Silkies, the Red: 30 Oct 2026) keeps its page on a farm that has
  // it, at its old place in the order)
  bookPages() {
    const has = b => this.data.coops.some(c => c.breed === b) || this.basket().some(x => x.breed === b) || this.shelfHad().includes(b);      // (a shelf breed: its page once had)
    const lv = b => BREED_LEVEL[b] ?? (BREED_LEVEL_29OCT[b] ? at30(BREED_LEVEL_29OCT[b]) : SHELF[b].level);      // (a shelf breed never on the level path: its shelf level)
    const breeds = [...new Set([...Object.keys(BREED_LEVEL), ...Object.keys(BREED_LEVEL_29OCT), ...SHELF_IDS])].filter(b => BREED_LEVEL[b] || has(b)).sort((a, b) => lv(a) - lv(b));      // (the call ducks' too)
    const from = [...breeds, ...SHELF_IDS.filter(b => !breeds.includes(b))].sort((a, b) => lv(a) - lv(b));      // (who a rare colour hatches from: the shelf's breeds too, had or not, 21 Nov 2026)
    return breeds.map(breed => {
      const coop = this.data.coops.find(c => c.breed === breed);
      const names = coop ? this.birdsIn(coop.id).sort((a, b) => (b.sex === 'r') - (a.sex === 'r')).map(b => b.name) : [];
      return { breed, base: baseBreed(breed), level: lv(breed), found: !!coop, names, waiting: !coop && ((!!BREED_LEVEL[breed] && this.level >= BREED_LEVEL[breed]) || this.shelfHad().includes(breed)), price: EGG_PRICE[baseBreed(breed)] || 6 };
    }).concat(RARE_LINES.filter(l => from.some(b => RARE_FROM[b] === l) || has(l)).map(breed => {      // (the rare colours: from breeding; found once one's yours)
      const coop = this.data.coops.find(c => c.breed === breed), mine = [...(coop ? this.birdsIn(coop.id) : []), ...this.basket().filter(b => b.breed === breed)];
      return { breed, base: 'sil', rare: true, from: from.filter(k => RARE_FROM[k] === breed), found: mine.length > 0, names: mine.sort((a, b) => (b.sex === 'r') - (a.sex === 'r')).map(b => b.name), waiting: false, price: EGG_PRICE.sil };
    }));
  }
  bookName(b) { return this.breedName(b); }
  // a rare colour's own coop (release 2 step 3): to build once one of that colour is in the basket (RARE.coop coins); its
  // birds move in from the basket. A breed's or colour's coop that can be put down now
  rareCoops() { return RARE_LINES.filter(l => this.basket().some(b => b.breed === l) && !this.data.coops.some(c => c.breed === l)); }
  placeable(breed) { return this.waitingCoops().includes(breed) || this.rareCoops().includes(breed); }
  // a waiting breed's coop and trio (or a rare colour's coop and its birds from the basket), ready to place (not on the
  // farm until placeCoop)
  draftCoop(breed, at) {
    if (!this.placeable(breed)) return null;
    if (BREED_INFO[breed].rare) {
      if (!this.coopFree(breed) && this.data.coins < RARE.coop) return null;
      const now = Date.now(), coop = { id: this.id('c'), breed, tier: 0, x: at.x, z: at.z, deg: at.deg, name: '', eggs: 0, bonus: 0, feed: 3 * FEED_DAYS, fedAt: now, brood: null, lastBrood: 0, checked: now };
      return { coop, birds: this.basket().filter(b => b.breed === breed).map(b => ({ ...b, coop: coop.id })), rare: true };
    }
    const now = Date.now(), coop = { id: this.id('c'), breed, tier: 0, x: at.x, z: at.z, deg: at.deg, name: '', eggs: 0, bonus: 0, feed: 3 * FEED_DAYS, fedAt: now, brood: null, lastBrood: 0, checked: now, ...(breed === 'pea' ? { fe: { n: 0, at: now } } : {}) };
    // (28 Nov 2026, Audrey: "I think for a sec I saw a coop with it and it disappeared": the trio drawn the same each time
    // its coop is picked up to place, so one put back and placed again keeps its birds, its Glutton too)
    let k = 0; const seed = breed + '|' + this.data.coops.length + '|' + ((this.data.birds[0] || {}).id || ''), r = () => hash01(seed + '|' + (k++));
    return { coop, birds: this.trio(breed, coop.id, false, r) };
  }
  placeCoop(draft, at, clear = []) {
    const c = draft && draft.coop, X = spotNum(at.x), Z = spotNum(at.z);
    if (!c || !this.placeable(c.breed) || X === null || Z === null || !TURNS.includes(at.deg)) return null;
    const now = Date.now(), rare = BREED_INFO[c.breed].rare;
    if (rare && !this.coopFree(c.breed) && this.data.coins < RARE.coop) return null;
    Object.assign(c, { x: X, z: Z, deg: at.deg, fedAt: now, checked: now }); c.feed = draft.birds.length * FEED_DAYS;       // (its feeder full)
    if (rare) {                                                          // (paid for; its birds from the basket, their time on the farm kept)
      if (this.coopFree(c.breed)) { this.data.gift = this.data.gift.filter(l => l !== c.breed); if (!this.data.gift.length) delete this.data.gift; } else this.data.coins -= RARE.coop;
      const ids = new Set(draft.birds.map(b => b.id));
      // (a rare trio bought or raised comes with its personalities given when it came: never three trios in a row without a
      // Glutton hen all the same, 28 Nov 2026, Audrey: "Just added an extra 2 coops and still no apple glutton"; the basket's
      // birds haven't met the farm yet, so one hen becomes the Glutton, and a Glutton rooster takes her old one)
      const hens = draft.birds.filter(b => b.sex === 'h');
      if (hens.length && !hens.some(b => b.pers === 'glutton') && this.noGlut() >= 2) {
        const h = hens[Math.floor(hash01(hens[0].id + '|glut') * hens.length)], roo = draft.birds.find(b => b.sex === 'r' && b.pers === 'glutton');
        if (roo) roo.pers = h.pers === 'mum' ? 'brave' : h.pers; h.pers = 'glutton';
      }
      this.data.basket = this.basket().filter(b => !ids.has(b.id));
      for (const b of draft.birds) { const nb = { id: b.id, name: b.name, sex: b.sex, breed: b.breed, pers: b.pers, coop: c.id, since: b.since, exp: b.exp, trust: b.trust };
        if (b.sex === 'h') nb.laid = now; nb.happy = b.happy || 0; nb.ros = b.ros || [0, 0, 0, 0, 0, 0, 0, 0, 0]; this.data.birds.push(nb); }
      this.data.coops.push(c);
    } else {
      for (const b of draft.birds) { b.since = now; if (b.sex === 'h') b.laid = now; }
      this.data.coops.push(c); this.data.birds.push(...draft.birds);
    }
    for (const k of clear) if (typeof k === 'string' && /^[tbr]\d{1,4}$/.test(k) && !this.data.cleared.includes(k)) this.data.cleared.push(k);
    this.save();
    return c;
  }
  // ---- experience, cuddles and trust
  expOf(b, now = Date.now()) { return b.exp + Math.min(EXP_TIME_MAX, Math.floor(Math.max(0, now - b.since) / DAY_MS) * EXP_DAY); }
  stars(b, now = Date.now()) { return Math.min(MAX_STARS, Math.floor(this.expOf(b, now) / 100)); }
  starPart(b, now = Date.now()) { return this.stars(b, now) >= MAX_STARS ? 1 : (this.expOf(b, now) % 100) / 100; }      // (on the way to the next star)
  // ---- tricks with trust: hers (a chicken's), each open or not, learned or not; done (the first time: learned, its XP)
  // (11 Dec 2026, Audrey: "For the tricks. I thought there would be some teaching … we could do 3 levels. Needs to be funny";
  // her "Yes, as described"): each trick taught in three lessons, one a day; the first goes wrong in a funny way, the second
  // nearly, the third she gets it (learned: its XP; after that, done as often as you like). lesson: the next lesson (1 to 3;
  // 0 once learned); today: she's had this trick's lesson today
  tricksOf(b, now = Date.now()) {
    if (!b || kindOf(b.breed)) return []; const lv = this.trustLevel(b), day = dayKey(now), had = b.td === day ? b.tdk || 0 : 0;
    return TRICK_IDS.map((id, i) => { const learned = !!((b.tk || 0) & (1 << i)), n = learned ? 3 : ((b.tl || 0) >> (2 * i)) & 3;
      return { id, ...TRICKS[id], open: lv >= TRICKS[id].trust, learned, lessons: n, lesson: learned ? 0 : n + 1, today: !learned && !!(had & (1 << i)) }; });
  }
  trickDone(id, trick, now = Date.now()) {
    const b = this.bird(id), i = TRICK_IDS.indexOf(trick), T = this.tricksOf(b, now)[i]; if (!T || !T.open) return null;
    if (T.learned) { this.feteAdd('trick', 1); this.save(); return { learned: false, lesson: 0, xp: 0 }; }
    if (T.today) return null;      // (one lesson a day)
    this.feteAdd('trick', 1);
    const day = dayKey(now); if (b.td !== day) { b.td = day; b.tdk = 0; } b.tdk |= 1 << i;
    if (T.lesson >= 3) { b.tk = (b.tk || 0) | (1 << i); b.tl = (b.tl || 0) & ~(3 << (2 * i)); if (!b.tl) delete b.tl; this.data.xp += T.xp; this.save(); return { learned: true, lesson: 3, xp: T.xp }; }
    b.tl = ((b.tl || 0) & ~(3 << (2 * i))) | (T.lesson << (2 * i)); this.data.xp += TRICK_LESSON_XP; this.save();
    return { learned: false, lesson: T.lesson, xp: TRICK_LESSON_XP };
  }
  happyLeft(b, now = Date.now()) { return Math.max(0, (b.happy || 0) - now); }
  // ---- shows (release 1 step 9): the shows open now, a show's name, who may enter, a bird's score and chance; entering;
  // the judging (showTick, at 7:00 the next morning, whenever the farm next looks)
  shows() { return this.data.shows || (this.data.shows = { in: [], res: [], seen: '' }); }
  openShows(now = Date.now()) {
    return SHOW_TIERS.map(tier => { const id = showIdAt(tier, now), T = SHOWS[tier]; return { id, tier, locked: this.level < T.level, level: T.level, fee: T.fee, prize: T.prize, opens: showOpens(id), judged: showJudged(id), breed: showBreed(id) }; });
  }
  showName(id) {
    const k = id[0];
    const town = TOWNS[Math.floor(hash01(id + '|town') * TOWNS.length)];
    return k === 'v' ? this.t(this.lang === 'fr' && /^[AEIOU]/.test(town) ? 'show_v2' : 'show_v', { town }) : k === 'c' ? this.t('show_c', { county: COUNTIES[Math.floor(hash01(id + '|county') * COUNTIES.length)] }) : this.t('show_n');
  }
  showPlace(id) { const k = id[0]; return k === 'v' ? TOWNS[Math.floor(hash01(id + '|town') * TOWNS.length)] : k === 'c' ? COUNTIES[Math.floor(hash01(id + '|county') * COUNTIES.length)] : '';  }      // (the town or county a show is at: the Shows card's tile, 3 Dec 2026)
  place(n, sexF = false) { return ordinal(this.lang, n, sexF); }
  // (17 Nov 2026, the grooming game: groom, 0 to 100, how well she was got ready: a few points more in the judge's eyes)
  showScore(b, id, groom = 0) { const s = 50 + 9 * Math.min(MAX_STARS, this.expOf(b, showJudged(id)) / 100) + 2 * this.trustLevel(b) + GROOM.pts * Math.max(0, Math.min(100, groom || 0)) / 100; return b.pers === 'diva' ? s * 1.08 : s; }
  showLuck(id, birdId) { return (hash01(id + '|' + birdId + '|luck') * 2 - 1) * SHOW_LUCK; }
  // her chance of a rosette (and of 1st), over the luck of the day: each of the others beats her with the chance their spread gives
  showChance(b, id, groom = 0) {
    const T = SHOWS[id[0]], S = this.showScore(b, id, groom), n = T.rivals, M = showMean(id); let ros = 0, win = 0;
    const C = (k) => { let c = 1; for (let i = 0; i < k; i++) c = c * (n - i) / (i + 1); return c; };
    for (let i = 0; i <= 40; i++) {
      const L = (i / 20 - 1) * SHOW_LUCK, p = 1 - normCdf((S + L - M) / T.sd), q = 1 - p;
      let r = 0; for (let k = 0; k <= 2; k++) r += C(k) * Math.pow(p, k) * Math.pow(q, n - k);
      ros += r / 41; win += Math.pow(q, n) / 41;
    }
    return { rosette: ros, win, word: ros < 0.15 ? 0 : ros < 0.4 ? 1 : ros < 0.7 ? 2 : 3 };
  }
  showJudgedAt(id) { return showJudged(id); }
  showOf(birdId) { return this.shows().in.find(e => e.bird === birdId) || null; }
  // whether a bird can go in a show: 'ok', or why not ('locked', 'done': you've a bird in it already, 'busy': she's in another
  // show, 'breed', 'coins')
  canEnter(b, s) {
    if (s.locked) return 'locked';
    if (this.shows().in.some(e => e.id === s.id)) return 'done';
    if ((s.breed && baseBreed(b.breed) !== s.breed) || isDuck(b.breed) || isPea(b.breed)) return 'breed';      // (the shows are poultry shows: no ducks, no peafowl)
    if (this.showOf(b.id)) return 'busy';
    if (this.data.coins < SHOWS[s.tier].fee) return 'coins';
    return 'ok';
  }
  // the birds that could go in a show, best chance first
  showBirds(s) { return this.data.birds.filter(b => (!s.breed || baseBreed(b.breed) === s.breed) && !isDuck(b.breed) && !isPea(b.breed) && !this.showOf(b.id)).map(b => ({ b, ch: this.showChance(b, s.id) })).sort((x, y) => y.ch.rosette - x.ch.rosette || y.ch.win - x.ch.win); }
  enterShow(id, birdId, now = Date.now(), groom = 0) {
    const s = this.openShows(now).find(x => x.id === id), b = this.bird(birdId);
    if (!s || !b || this.canEnter(b, s) !== 'ok') return null;
    this.data.coins -= SHOWS[s.tier].fee;
    const gr = Math.round(Math.max(0, Math.min(100, +groom || 0)));
    this.shows().in.push({ id, bird: birdId, at: now, ...(gr ? { g: gr } : {}) });
    s.done = this.job('show', 1, now);
    if (gr > 0) this.feteAdd('groom', 1, null, now);      // (the Sunday fête's "Groom a bird for a show")
    return s;
  }
  // the judging: every show whose morning has come; her place among the others, the prize, a rosette for her card
  showTick(now = Date.now()) {
    const S = this.shows(), out = [];
    for (const e of S.in.slice()) {
      const t = showJudged(e.id); if (t > now) continue;
      S.in.splice(S.in.indexOf(e), 1);
      const b = this.bird(e.bird); if (!b) continue;
      const T = SHOWS[e.id[0]], score = this.showScore(b, e.id, e.g) + this.showLuck(e.id, e.bird), others = rivalScores(e.id);
      const place = 1 + others.filter(r => r > score).length, of = others.length + 1;
      const coins = place <= 3 ? T.prize[place - 1] : 0, xp = XP_SHOW + (place <= 3 ? T.xp[place - 1] : 0);
      const champ0 = this.champion(b);
      if (place <= 3) { b.ros = (b.ros && b.ros.length === 9 ? b.ros : [0, 0, 0, 0, 0, 0, 0, 0, 0]).slice(); b.ros[SHOW_TIERS.indexOf(e.id[0]) * 3 + place - 1]++; }
      this.data.coins += coins; this.data.xp += xp;
      const r = { id: e.id, bird: e.bird, place, of, coins, xp, t, seen: false };
      if (place === 1 && e.id[0] !== 'v') for (const k of Object.keys(DRESSES)) if (inSeason(k, t) && !this.dressOwned(k)) { this.data.dresses.push(k); r.dress = k; break; }      // (a top prize in its season: a seasonal dress)
      S.res = [...S.res, r].slice(-6);
      out.push({ ...r, champ: !champ0 && this.champion(b) });
    }
    if (out.length) this.save();
    return out;
  }
  unseenShows() { return this.shows().res.filter(r => !r.seen); }
  seenShows() { for (const r of this.shows().res) r.seen = true; this.save(); }
  // a new show today that a bird of yours could go in, and the Shows sheet not looked at yet today: the red dot
  showsDot(now = Date.now()) {
    const today = showIdAt('v', now).slice(1);
    if (this.unseenShows().length) return true;
    if (this.shows().seen === today) return false;
    return this.openShows(now).some(s => !s.locked && !this.shows().in.some(e => e.id === s.id) && this.data.birds.some(b => this.canEnter(b, s) === 'ok'));
  }
  lookedAtShows(now = Date.now()) { const k = showIdAt('v', now).slice(1); if (this.shows().seen !== k) { this.shows().seen = k; this.save(); } }
  // ---- decorations: which can be bought (their level come, not yet on the farm), buying one where it goes, moving it
  decorOwned(id) { return (this.data.decor || []).find(x => x.id === id) || null; }
  // the village band (5 Dec 2026, Audrey's pick "Sunday afternoon, Arthur joins in"): with a bandstand on the farm, once a
  // Sunday, from 3 pm till 5 (BANDDAY): due, and played (saved: that Sunday)
  bandDue(now = Date.now()) { const t = new Date(now); return !!this.data && !!this.decorOwned('bandstand') && t.getDay() === 0 && t.getHours() >= BANDDAY.from && t.getHours() < BANDDAY.to && this.data.band !== dayKey(now); }
  bandDone(now = Date.now()) { if (!this.data) return; this.data.band = dayKey(now); this.save(); }
  decorNext(id) { return !this.decorOwned(id) && this.level >= DECOR[id].level && (!DECOR[id].keep || this.keepWon(id)); }      // (a keepsake: once won)
  buyDecor(id, at, clear = []) {
    const D = DECOR[id]; if (!D || !this.decorNext(id) || this.data.coins < D.price) return null;
    const X = at ? spotNum(at.x) : null, Z = at ? spotNum(at.z) : null;
    if (!D.pond && (X === null || Z === null)) return null;
    this.data.coins -= D.price; const xp = decorXp(id); this.data.xp += xp;
    (this.data.decor || (this.data.decor = [])).push(D.pond ? { id } : { id, x: X, z: Z });
    if (id === 'beehives') this.data.honey = { n: 0, at: Date.now() };          // (the first jar 8 hours on)
    if (id === 'greenhouse') this.data.tomato = { n: 0, at: Date.now() };        // (the first tomato ripe 90 minutes on)
    this.cleared(clear); this.save();
    return { price: D.price, xp };
  }
  moveDecor(id, at, clear = []) {
    const o = this.decorOwned(id), X = spotNum(at.x), Z = spotNum(at.z);
    if (!o || DECOR[id].pond || X === null || Z === null) return false;
    o.x = X; o.z = Z; this.cleared(clear); this.save(); return true;
  }
  // the trees, bushes and rocks cleared where something was put (the village's own ids, each once)
  cleared(list) { for (const k of list) if (typeof k === 'string' && /^[tbr]\d{1,4}$/.test(k) && !this.data.cleared.includes(k)) this.data.cleared.push(k); }
  decorName(id) { return this.t('dec_' + id); }
  // ---- the guardians (release 3): which can be bought (their level come, not yet on the farm), buying one
  animalOwned(id) { return !!(this.data.animals && this.data.animals[id]); }
  animalNext(id) { return !!ANIMALS[id] && !this.animalOwned(id) && this.level >= ANIMALS[id].level; }
  buyAnimal(id, now = Date.now(), at = null, clear = []) {
    const A = ANIMALS[id]; if (!A || !this.animalNext(id) || this.data.coins < A.price) return null;
    const X = at ? spotNum(at.x) : null, Z = at ? spotNum(at.z) : null;
    if (A.kennel && (X === null || Z === null)) return null;                // (the dog: where his kennel goes)
    this.data.coins -= A.price; const xp = animalXp(id); this.data.xp += xp;
    (this.data.animals || (this.data.animals = {}))[id] = A.kennel ? { at: now, name: DOG_NAME, x: X, z: Z } : { at: now };
    this.cleared(clear); this.save();
    return { price: A.price, xp };
  }
  animalName(id) { return this.t('ani_' + id, { name: this.dogName() }); }
  // ---- the Show barn (BARN): open from its level, built, its next pen and its price, building it, a pen bought
  barnOpen() { return !!this.data && this.level >= BARN.level; }
  barnBuilt() { return !!(this.data && this.data.barn); }
  barnPenNext() { const B = this.data && this.data.barn; return B && B.pens < BARN.max ? { n: B.pens + 1, price: BARN.more[B.pens - BARN.pens] } : null; }
  buyBarn(now = Date.now()) {
    if (!this.barnOpen() || this.barnBuilt() || this.data.coins < BARN.price) return null;
    this.data.coins -= BARN.price; this.data.xp += BARN.built;
    this.data.barn = { t: now, pens: BARN.pens, day: dayKey(now), in: [null, null, null], box: 0, bx: 0, seen: now }; this.save();
    return { price: BARN.price, xp: BARN.built };
  }
  buyPen() { const n = this.barnPenNext(); if (!n || this.data.coins < n.price) return null; this.data.coins -= n.price; const B = this.data.barn; B.pens = n.n; while (B.in.length < B.pens) B.in.push(null); this.save(); return n; }
  // open now (8 to 6); its birds now (a pen each: { b, t } or null), today's and only while it's open
  barnHours(now = Date.now()) { const d = new Date(now), h = d.getHours() + d.getMinutes() / 60; return h >= BARN.open && h < BARN.close; }
  barnPens(now = Date.now()) { const B = this.data && this.data.barn; if (!B) return []; const on = B.day === dayKey(now) && this.barnHours(now); return Array.from({ length: B.pens }, (_, i) => on && B.in[i] ? B.in[i] : null); }
  barnIn(id, now = Date.now()) { return this.barnPens(now).some(x => x && x.b === id); }
  barnShown(now = Date.now()) { return this.barnPens(now).filter(Boolean).map(x => this.bird(x.b)).filter(Boolean); }
  // whether a bird can go to the barn now, or why not ('barn', 'shut', 'kind', 'in', 'full', 'busy'); in the first free pen
  barnCan(id, now = Date.now()) {
    const b = this.bird(id); if (!this.barnBuilt()) return 'barn'; if (!b || kindOf(b.breed)) return 'kind';
    if (!this.barnHours(now)) return 'shut'; if (this.barnIn(id, now)) return 'in';
    const m = this.moment(); if (m && m.b === id) return 'busy';      // (out on the farm just now: a farm moment)
    const c = this.coop(b.coop); if (c && c.brood && c.brood.hen === id) return 'busy';      // (sitting on her eggs, or her chicks with her)
    return this.barnPens(now).indexOf(null) < 0 ? 'full' : null;
  }
  barnShow(id, now = Date.now(), pen = -1) {
    if (this.barnCan(id, now)) return null;
    this.barnTick(now); const B = this.data.barn, P = this.barnPens(now); if (B.day !== dayKey(now)) { B.day = dayKey(now); B.in = B.in.map(() => null); }
    const i = pen >= 0 && pen < B.pens && !P[pen] ? pen : P.indexOf(null); if (i < 0) return null;
    B.in[i] = { b: id, t: now }; this.barnPull(now); this.save(); return { pen: i };      // (a visitor soon after: barnPull)
  }
  barnHome(id, now = Date.now()) { const B = this.data && this.data.barn; if (!B) return false; const i = B.in.findIndex(x => x && x.b === id); if (i < 0) return false; B.in[i] = null; this.save(); return true; }
  // what a visit at t leaves in the box: for each bird shown then (since before t), 4 coins and 1 more for each of her stars
  barnPay(t) { const B = this.data.barn; if (!B || B.day !== dayKey(t)) return null; const bs = B.in.filter(x => x && x.t <= t).map(x => this.bird(x.b)).filter(Boolean); return bs.length ? { coins: bs.reduce((a, b) => a + BARN.coins + BARN.star * Math.floor(this.stars(b, t) / 2), 0), xp: BARN.xp, n: bs.length } : null; }
  // a day's visits as they are: its own times, those brought forward at theirs
  barnTimes(k) { const B = this.data && this.data.barn, P = B && B.pull ? B.pull.filter(q => q.k === k) : []; return barnVisits(k).map((t, i) => { const q = P.find(x => x.i === i); return q ? q.t : t; }).sort((a, b) => a - b); }
  // a bird just put in: the day's next visit brought to soon after (not one already brought; at most once in 40 minutes)
  barnPull(now = Date.now()) {
    const B = this.data && this.data.barn; if (!B || !this.barnHours(now)) return null; B.pull = (B.pull || []).filter(q => q.k === dayKey(now));
    if (B.pull.some(q => now - q.at < BARN.rest * 60e3)) return null;
    const k = dayKey(now), T = barnVisits(k), i = T.findIndex((t, j) => t > now + BARN.pull * 1000 * 1.5 && !B.pull.some(q => q.i === j)); if (i < 0) return null;
    if (this.barnTimes(k).some(t => t > B.seen && t <= now + BARN.pull * 1000 * 1.5)) return null;      // (one coming soon anyway)
    const q = { k, i, t: now + BARN.pull * 1000, at: now }; B.pull.push(q); return q;
  }
  // time on: the visits since the last counted (into the box, for the birds there then); then, a new day or past 6, its
  // birds home. Returns { visits: [{ t, coins, xp, n }], home: [ids] }
  barnTick(now = Date.now()) {
    const B = this.data && this.data.barn, out = { visits: [], home: [] }; if (!B) return out;
    if (now > B.seen) {
      let k = dayKey(Math.max(B.seen, now - 3 * DAY_MS));
      for (let g = 0; g < 5 && k <= dayKey(now); g++) {
        for (const t of this.barnTimes(k)) if (t > B.seen && t <= now) { const P = this.barnPay(t); if (P) { B.box += P.coins; B.bx += P.xp; out.visits.push({ t, ...P }); } }
        k = dayKey(barnDay(k) + 36 * 3600e3);
      }
      B.seen = now;
    }
    if (B.in.some(Boolean) && (B.day !== dayKey(now) || !this.barnHours(now))) { out.home = B.in.filter(Boolean).map(x => x.b); B.in = B.in.map(() => null); }
    if (out.visits.length || out.home.length) this.save();
    return out;
  }
  barnVisitsToday(now = Date.now()) { const k = dayKey(now); return barnVisits(k); }
  barnCollect() { const B = this.data && this.data.barn; if (!B || !B.box) return null; const r = { coins: B.box, xp: B.bx }; this.data.coins += B.box; this.data.xp += B.bx; B.box = 0; B.bx = 0; this.save(); return r; }
  // the geese's trust: visits counted (one a day), the level (0 cross .. 3 friends), whether today's has counted, visits to
  // the next level, how long they're happy after a cuddle (friends)
  // Their love fading (8 Dec 2026): `lost`, hearts gone since he last came; `fadeIn`, days till the next goes if he doesn't
  // come (1: today's the day to visit), 0 with no heart to lose; `kept`, how many hearts they had when he last came
  geeseTrust(now = Date.now()) {
    const a = this.data.animals && this.data.animals.geese; if (!a) return null;
    const n0 = a.trust || 0, kept = geeseLevel(n0), F = GEESE_TRUST.fade, today = dayKey(now);
    const away = a.seen ? Math.max(0, keyDays(today) - keyDays(a.seen) - 1) : 0, lost = Math.min(kept, Math.floor(away / F));      // (away: whole days missed)
    const level = kept - lost, n = lost ? GEESE_TRUST.at[level] : n0, fadeIn = level > 0 ? F - away % F : 0;
    return { n, level, kept, lost, fadeIn, today: a.day === today, next: level < 3 ? GEESE_TRUST.at[level + 1] - n : 0, happy: level === 3 ? Math.max(0, (a.happy || 0) - now) : 0 };
  }
  // a visit to the geese: counted once a day (XP, and more for becoming friends); friends, a cuddle (counts every 6 hours)
  visitGeese(now = Date.now()) {
    const a = this.data.animals && this.data.animals.geese; if (!a) return null;
    const T = this.geeseTrust(now), was = a.seen; a.seen = dayKey(now);      // (he came: their love fades from today, 8 Dec 2026)
    if (T.lost) { a.trust = T.n; if (T.level < 3) delete a.happy; }      // (the hearts that faded while he was away, gone now)
    if (T.level === 3) {
      if (T.happy > 0) { if (was !== a.seen) this.save(); return { level: 3, cuddle: true, happy: true, left: T.happy, xp: 0 }; }
      a.happy = Math.round(now + HAPPY_MS); const xp = FRESH.cuddle; this.data.xp += xp;
      const done = this.job('cuddle', 1, now); this.save();
      return { level: 3, cuddle: true, xp, done, lost: T.lost };
    }
    if (T.today) { this.save(); return { level: T.level, n: T.n, counted: false, xp: 0, lost: T.lost }; }
    a.trust = T.n + 1; a.day = dayKey(now);
    const level = geeseLevel(a.trust), up = level > T.level ? level : 0, xp = GEESE_TRUST.visitXp + (up === 3 ? GEESE_TRUST.friendsXp : 0);
    if (up === 3) a.happy = Math.round(now + HAPPY_MS);              // (friends: this visit's stroke their first cuddle)
    this.data.xp += xp; this.save();
    return { level, n: a.trust, counted: true, up, xp, lost: T.lost };
  }
  // the dog: his name (the player's, as any name is checked), his kennel moved
  dogName() { const d = this.data.animals && this.data.animals.dog; return d ? d.name : DOG_NAME; }
  renameDog(n) { const d = this.data.animals && this.data.animals.dog; if (!d) return null; d.name = cleanName(n) || DOG_NAME; this.save(); return d.name; }
  kennel() { const d = this.data.animals && this.data.animals.dog; return d ? { x: d.x, z: d.z, deg: KENNEL_DEG } : null; }
  moveKennel(at, clear = []) {
    const d = this.data.animals && this.data.animals.dog, X = spotNum(at.x), Z = spotNum(at.z);
    if (!d || X === null || Z === null) return false;
    d.x = X; d.z = Z; this.cleared(clear); this.save(); return true;
  }
  // ---- Rusty's night visits: the coops' doors for the night, tonight's visit, and each night gone by since the farm was
  // last looked at (the eggs laid before he came in the nest; the last visit kept for the morning's card and film)
  fox() { return this.data.fox || (this.data.fox = { seen: foxSeenFrom(Date.now()) }); }
  doorShut(c, now = Date.now()) { return shutFor(c, nightKey(now)); }
  doorBooked(c, now = Date.now()) { return !!c && c.shut === nightKey(now); }      // (shut for tonight by hand: from dusk, it shuts itself once they're all in)
  autoDoor(c) { return autoDoor(c); }
  doorStuck(c, now = Date.now()) { return doorStuck(c, nightKey(now)); }
  setDoorShut(coopId, shut, now = Date.now()) {
    const c = this.coop(coopId); if (!c) return;
    const k = shut ? nightKey(now) : undefined; if (c.shut === k) return;
    if (k) c.shut = k; else delete c.shut;
    this.save();
  }
  // (he waits, on a new farm, till shutting the doors has been shown, four days at most: 25 Dec 2026, a test player lost two eggs first)
  foxHeld(t) { const d = this.data; return Array.isArray(d.learn) && !d.learn.includes('door') && Number.isFinite(d.made) && t < d.made + 4 * DAY_MS; }
  // tonight's visit, if there's one to come: when, the coop he'll go for (as the doors are now), the night
  foxTonight(now = Date.now()) {
    const k = nightKey(now), F = this.fox();
    if (this.level < FOX.level || k <= F.seen || !foxComes(this.data.coops, k)) return null;
    const t = foxAt(k), c = this.foxHeld(t) ? null : this.foxCoop(k, t);
    return c ? { key: k, t, coop: c.id, open: !shutFor(c, k) } : null;
  }
  foxCoop(k, t) {
    const coops = this.data.coops.filter(c => this.birdsIn(c.id).length && !isDuck(c.breed));      // (not the call ducks' house out on its pond)
    if (!coops.length) return null;
    const order = coops.slice().sort((a, b) => hash01('foxc|' + k + '|' + a.id) - hash01('foxc|' + k + '|' + b.id));
    return order.find(c => !shutFor(c, k)) || order[0];
  }
  // the hen who sees him off in the story: the coop's Brave, else its Rebel, else its first hen
  foxHen(c) { const hens = this.birdsIn(c.id).filter(b => b.sex === 'h'); const h = hens.find(b => b.pers === 'brave') || hens.find(b => b.pers === 'rebel') || hens[0]; return h ? h.name : HEN_NAMES[0]; }
  // what happened at the coop: the door open or shut; open, chased off by the animals the farm had then, else the nest's
  // eggs taken (the result kept; live: the farm's own visit says what happened)
  foxResolve(k, live = null) {
    const t = foxAt(k), c = this.coop(live ? live.coop : '') || this.foxCoop(k, t); if (!c) return null;
    for (const e of this.dueLays(t)) this.layEgg(e.hen, e.t, t);               // (the eggs laid before he came)
    const open = live ? live.open : !shutFor(c, k), A = this.data.animals || {};
    const g = !!(A.geese && A.geese.at < t), dg = !!(A.dog && A.dog.at < t);
    const by = live ? live.by || null : open && (g || dg) ? (g && dg ? 'team' : g ? 'geese' : 'dog') : null;
    let eggs = 0;
    if (live) eggs = open && !by ? live.took || 0 : 0;                          // (taken already, as he went: foxTakeNow)
    else if (open && !by) { eggs = c.eggs; c.eggs = 0; c.lt = []; c.bonus = 0; }
    const last = { key: k, t, coop: c.id, open, by, eggs, hen: this.foxHen(c), seen: false, watched: false, ...(open && doorStuck(c, k) ? { stuck: true } : {}) };
    const F = this.fox(); if (!F.last || F.last.key !== k) { this.tallyAdd('fox', 1, false); this.tallyAdd(open && !by && eggs > 0 ? 'foxin' : 'foxout', 1, false); }      // (the milestones: his visits, those he got the eggs, those he went home with nothing)
    F.last = last; if (k > F.seen) F.seen = k;
    this.save();
    return last;
  }
  // the nights gone by: each one over (his time come and gone) checked once, a visit on those he came (the last two days'
  // only; a night before level 4: nothing). live: tonight's is being played on the farm, left to it
  foxTick(now = Date.now(), live = null) {
    const F = this.fox(), last = nightKey(now); let out = null;
    for (let k = F.seen, n = 0; k < last && n < 60; n++) {
      let next = nightKey(nightStart(k) + DAY_MS); if (next <= k) next = nightKey(nightStart(k) + DAY_MS + 3 * 3600e3);      // (the night after)
      k = next;
      const t = foxAt(k);
      if (t > now || k === live) break;
      if (this.level >= FOX.level && now - t < FORM.nights * DAY_MS) this.nightLog(k, t);      // (her safe nights, for her form)
      if (this.level >= FOX.level && !this.foxHeld(t) && foxComes(this.data.coops, k) && now - t < CATCH_UP) out = this.foxResolve(k) || out;
      if (k > F.seen) { F.seen = k; this.save(); }
    }
    return out;
  }
  // a night gone by: each coop with birds left open and unguarded that night has it noted (the last seven kept: her form's 🛡️)
  nightLog(k, t) {
    const A = this.data.animals || {}, guard = !!((A.geese && A.geese.at < t) || (A.dog && A.dog.at < t));
    if (guard) return;
    for (const c of this.data.coops) if (!isDuck(c.breed) && this.birdsIn(c.id).length && !shutFor(c, k)) { const o = (c.open || []).filter(x => x !== k); o.push(k); c.open = o.slice(-FORM.nights); }
  }
  foxLast() { return this.fox().last || null; }
  // tonight's visit on the farm: the eggs gone from the nest the moment he takes them
  foxTakeNow(coopId) { const c = this.coop(coopId); if (!c) return 0; const n = c.eggs; c.eggs = 0; c.lt = []; c.bonus = 0; this.save(); return n; }
  // the morning's film: from the morning after until the next evening, till it's been watched
  foxFilmable(now = Date.now()) { const l = this.foxLast(); return !!(l && !l.watched && now >= l.t && now - l.t < 20 * 3600e3); }
  foxStory(l = this.foxLast()) {
    if (!l) return '';
    const de = /^[aeiouyàâéèêîôûh]/i.test(l.hen) ? 'd’' + l.hen : 'de ' + l.hen;      // (French: d’Ivy, d’Henrietta, de Willow)
    const k = !l.open ? 'fox_shut' : l.by ? 'fox_' + l.by : l.eggs > 1 ? 'fox_eggs' : l.eggs === 1 ? 'fox_eggs1' : 'fox_empty';
    return (l.stuck ? this.t('fox_stuck') + ' ' : '') + this.t(k, { hen: l.hen, dehen: de, n: l.eggs, dog: this.dogName(), farmer: this.farmerName() }, k === 'fox_farmer' && this.data.farmer.look === 'f');
  }
  // (24 Nov 2026, the test players: with the geese or the dog, every night he comes ends the same, and its card came each
  // morning, 2 or 3 a week; Audrey: "Card now and then (Recommended)": a night he was chased off shows its card at most once a
  // week; the others are seen quietly, their film still in Last night)
  foxQuiet(l = this.foxLast()) {
    if (!l || !l.by) return false;
    const told = this.fox().told; if (!told) return false;
    return nightStart(l.key) - nightStart(told) < 7 * DAY_MS - 3 * 3600e3;
  }
  foxSeen(shown = true) { const l = this.foxLast(); if (l && !l.seen) { l.seen = true; if (shown && l.by) this.fox().told = l.key; this.save(); } }
  foxWatched() { const l = this.foxLast(); if (l && !l.watched) { l.watched = true; l.seen = true; this.save(); } }
  // ---- the wheat field: how far it's grown, sowing it, harvesting it, where it is
  // (k: 0 the first field, 1 the second, once bought)
  wheat(k = 0) { return k ? this.data.wheat2 || null : this.data.wheat || (this.data.wheat = { ...FIXED.wheat, ripe: 0 }); }
  wheatFields() { return this.data.wheat2 ? 2 : 1; }
  // the second field: what it takes (null once it's yours); bought: its coins paid, bare soil, the farm finds it a place
  wheatNext() { const m = WHEAT.second; return this.data.wheat2 ? null : { level: m.level, price: m.price, locked: this.level < m.level, broke: this.data.coins < m.price, can: this.level >= m.level && this.data.coins >= m.price }; }
  buyWheat(at) {
    const m = this.wheatNext(), X = at && spotNum(at.x), Z = at && spotNum(at.z); if (!m || !m.can || X === null || Z === null || X === undefined || Z === undefined) return null;
    this.data.coins -= m.price; this.data.wheat2 = { ...FIXED.wheat2, ripe: 0 }; this.save();
    return { price: m.price };
  }
  wheatStage(now = Date.now(), k = 0) {
    const w = this.wheat(k); if (!w) return 'soil'; if (!w.ripe) return 'soil';
    const u = 1 - (w.ripe - now) / WHEAT.grow;
    return u >= 1 ? 'ripe' : u >= 0.45 ? 'growing' : u >= 0.1 ? 'sprouts' : 'sown';
  }
  wheatLeft(now = Date.now(), k = 0) { const w = this.wheat(k); return w && w.ripe ? Math.max(0, w.ripe - now) : 0; }
  sowWheat(now = Date.now(), k = 0) {
    const w = this.wheat(k); if (!w || w.ripe) return null;
    if (this.data.coins < WHEAT.sow) return { broke: true };
    this.data.coins -= WHEAT.sow; w.ripe = now + WHEAT.grow; this.save();
    return { cost: WHEAT.sow };
  }
  harvestWheat(now = Date.now(), k = 0) {
    const w = this.wheat(k); if (!w || !w.ripe || now < w.ripe) return null;
    const g = this.data.grain || 0, add = Math.max(0, Math.min(WHEAT.grain, this.shelf('grain') - g)), sold = Math.max(0, WHEAT.grain - Math.round(add)), coins = Math.floor(sold * PANTRY.price.grain); this.data.coins += coins;      // (what doesn't fit is sold, as everything else: 29 Dec 2026, Audrey's sister: "sinon c'est de l'argent perdu"; it was simply lost)
    w.ripe = 0; this.data.grain = Math.round((g + add) * 100) / 100; this.data.xp += WHEAT.xp; this.tallyAdd('wheat', 1, false); this.feteAdd('wheat', 1, null, now); this.save();
    return { grain: Math.round(add), xp: WHEAT.xp, store: this.data.grain, sold, coins };      // (a whole number to say: "+4.63 grain" with the store nearly full read oddly)
  }
  sunfOpen() { return this.level >= SUNFIELD.level; }
  sunField() { return this.sunfOpen() ? this.data.sunf || (this.data.sunf = { ripe: 0 }) : null; }
  sunfStage(now = Date.now()) {
    const F = this.sunField(); if (!F) return 'wild'; if (!F.ripe) return 'soil';
    const u = 1 - (F.ripe - now) / SUNFIELD.grow; return u >= 1 ? 'ripe' : u >= 0.45 ? 'growing' : u >= 0.1 ? 'sprouts' : 'sown';
  }
  sunfLeft(now = Date.now()) { const F = this.sunField(); return F && F.ripe ? Math.max(0, F.ripe - now) : 0; }
  sowSunf(now = Date.now()) {
    const F = this.sunField(); if (!F || F.ripe) return null;
    if (this.data.coins < SUNFIELD.sow) return { broke: true };
    this.data.coins -= SUNFIELD.sow; F.ripe = Math.round(now + SUNFIELD.grow); this.save();
    return { cost: SUNFIELD.sow };
  }
  cutSunf(now = Date.now()) {
    const F = this.sunField(); if (!F || !F.ripe || now < F.ripe) return null;
    const B = this.vegBasket(), n = Math.max(0, Math.min(SUNFIELD.heads, this.shelf('sunf') - (B.sunf || 0)));
    if (!n) return { n: 0, full: true };      // (no room for their seeds: left on the plants for now)
    const sold = SUNFIELD.heads - n, coins = Math.floor(sold * PANTRY.price.sunf); this.data.coins += coins;      // (those that don't fit: sold, 29 Dec 2026; they were lost)
    B.sunf = (B.sunf || 0) + n; F.ripe = 0; this.data.xp += SUNFIELD.xp; this.tallyAdd('veg', n + sold, false); this.feteAdd('veg', n + sold, null, now); this.save();
    return { n, xp: SUNFIELD.xp, more: sold > 0, sold, coins };
  }
  placeWheat(at, clear = [], k = 0) {
    const X = spotNum(at.x), Z = spotNum(at.z); if (X === null || Z === null) return false;
    const w = this.wheat(k); if (!w) return false; Object.assign(w, FIXED[k ? 'wheat2' : 'wheat']); this.cleared(clear);      // (fixed for good, 16 Nov 2026)      // (0 or 90 since 6 Nov 2026; 45 or 135 before)
    this.save(); return true;
  }
  placeGarden(at, clear = []) {      // (the vegetable garden, moved: as the wheat field, 0 or 90)
    const X = spotNum(at.x), Z = spotNum(at.z); if (X === null || Z === null || !this.gardenOpen()) return false;
    const G = this.garden(); Object.assign(G, FIXED.garden); this.cleared(clear);
    this.save(); return true;
  }
  // ---- honey: the jars in the hives now, when the next comes, harvesting them (sold)
  honeyAt(now = Date.now()) { const H = this.data.honey; if (!H) return 0; return Math.min(HONEY.max, H.n + Math.floor(Math.max(0, now - H.at) / HONEY.every)); }
  honeyNext(now = Date.now()) { const H = this.data.honey; if (!H || this.honeyAt(now) >= HONEY.max) return 0; return HONEY.every - (Math.max(0, now - H.at) % HONEY.every); }
  collectHoney(now = Date.now()) {
    const H = this.data.honey; if (!H) return null;
    const k = Math.floor(Math.max(0, now - H.at) / HONEY.every), n = Math.min(HONEY.max, H.n + k);
    if (!n) return null;
    H.at = H.n + k >= HONEY.max ? now : H.at + k * HONEY.every; H.n = 0;
    const P = this.pantryBag(), kept = Math.max(0, Math.min(n, this.shelf('honey') - P.honey)), sold = n - kept, coins = sold * HONEY.price, xp = n * HONEY.xp;      // (to the pantry; what doesn't fit is sold)
    P.honey += kept; this.data.coins += coins; this.data.xp += xp; this.save();
    return { n, coins, xp, kept, sold, toOrder: 0, to: [] };
  }
  // ---- the greenhouse's tomatoes: ripe now, when the next is, how far it is (for the plants), picking them (to the pantry)
  tomatoAt(now = Date.now()) { const T = this.data.tomato; if (!T) return 0; return Math.min(GREENHOUSE.max, T.n + Math.floor(Math.max(0, now - T.at) / GREENHOUSE.every)); }
  tomatoNext(now = Date.now()) { const T = this.data.tomato; if (!T || this.tomatoAt(now) >= GREENHOUSE.max) return 0; return GREENHOUSE.every - (Math.max(0, now - T.at) % GREENHOUSE.every); }
  tomatoState(now = Date.now()) { if (!this.data.tomato) return null; const n = this.tomatoAt(now); return { n, k: n >= GREENHOUSE.max ? 0 : 1 - this.tomatoNext(now) / GREENHOUSE.every }; }      // (full: the next one waits green)
  pickTomatoes(now = Date.now()) {
    const T = this.data.tomato; if (!T) return null;
    const k = Math.floor(Math.max(0, now - T.at) / GREENHOUSE.every), n = Math.min(GREENHOUSE.max, T.n + k);
    if (!n) return null;
    T.at = T.n + k >= GREENHOUSE.max ? now : T.at + k * GREENHOUSE.every; T.n = 0;
    const B = this.vegBasket(), kept = Math.max(0, Math.min(n, this.shelf('tomato') - (B.tomato || 0))), sold = n - kept, coins = sold * PANTRY.price.tomato, xp = Math.ceil(n / 2);
    B.tomato = (B.tomato || 0) + kept; this.data.coins += coins; this.data.xp += xp; this.save();
    return { n, coins, xp, kept, sold };
  }
  // ---- village orders: open from level 3; the orders now (new ones as they're due: two when they start, then one every
  // 3 hours while there's room); a new one; things set aside for them as they come; ready (all of it set aside, and the
  // grain in the store); one delivered (paid, the grain taken from the store, its surprise); one turned down (what was set
  // aside for it sold)
  ordersOpen() { return this.level >= ORDERS.level; }
  ordersMost() { return ordersMax(this.level); }
  orderBook() { return this.data.orders || (this.data.orders = { list: [], next: 0, seq: 1, done: 0 }); }
  orders(now = Date.now()) { if (!this.ordersOpen()) return []; this.orderTick(now); return this.orderBook().list; }
  orderTick(now = Date.now(), r = Math.random) {
    if (!this.ordersOpen()) return 0;
    const B = this.orderBook(); let added = 0;
    if (!B.next) { for (let i = 0; i < ORDERS.first && B.list.length < ordersMax(this.level); i++) if (this.newOrder(now, r)) added++; B.next = Math.round(now + ORDERS.every); }
    while (B.list.length < ordersMax(this.level) && now >= B.next) { if (!this.newOrder(Math.min(now, B.next), r)) break; B.next += ORDERS.every; added++; }
    if (added) this.save();
    return added;
  }
  orderCan(k) { return k === 'eggs' || k === 'grain' || (k === 'fish' ? this.fishOpen('pond') : k === 'honey' ? !!this.data.honey : k === 'apple' ? this.data.coops.some(c => c.ap) : this.cropOpen(k)); }
  storeOf(k) { return k === 'eggs' ? this.pantryBag().eggs : k === 'honey' ? this.pantryBag().honey : k === 'grain' ? Math.floor(this.data.grain || 0) : k === 'fish' ? this.fishBox().length : this.vegBasket()[k] || 0; }      // (what's in store for an order)
  newOrder(t, r = Math.random) {
    const B = this.orderBook(), L = this.level, busy = new Set(B.list.map(o => o.who));
    const who = Object.keys(VILLAGERS).filter(v => !busy.has(v) && VILLAGERS[v].wants.some(k => this.orderCan(k)));
    if (!who.length) return null;
    const v = who[Math.floor(r() * who.length) % who.length], wants = VILLAGERS[v].wants.filter(k => this.orderCan(k));
    const pick = [wants[Math.floor(r() * wants.length) % wants.length]], rest = wants.filter(k => k !== pick[0]);
    const kinds = [...new Set(wants)];
    if (L >= ORDERS.mix.level && kinds.length >= 3 && r() < ORDERS.mix.chance) {      // (a mixed basket: three different things, a little less of each)
      pick.length = 0; const pool = kinds.slice(); for (let i = 0; i < 3; i++) pick.push(pool.splice(Math.floor(r() * pool.length) % pool.length, 1)[0]);
    } else if (rest.length && r() < 0.4) pick.push(rest[Math.floor(r() * rest.length) % rest.length]);
    const part = pick.length >= 3 ? ORDERS.mix.part : 1;
    const items = {}; for (const k of ORDER_ITEMS) if (pick.includes(k)) items[k] = Math.max(1, Math.round(orderAmount(k, L, r()) * part));      // (in the save check's order: the same after a reload)
    const o = { id: 'o' + B.seq++, who: v, t: Math.round(t), items, got: {} };
    B.list.push(o); return o;
  }
  // ---- the pantry
  pantryBag() { return this.data.pantry || (this.data.pantry = { eggs: 0, val: 0, honey: 0 }); }
  shelf(k) { return shelfSize(k, this.level, !!this.data.shelves); }
  // the bigger shelves for coins (29 Nov 2026, Audrey: "Bigger shelves should also be bought with game money"; her price,
  // "5,000 coins (Recommended)"), beside Apple's price: from level 3, for good
  shelvesForCoins() { return !this.data.shelves && this.level >= PANTRY.coinsLv; }
  buyShelves() { if (!this.shelvesForCoins() || this.data.coins < PANTRY.coins) return false; this.data.coins -= PANTRY.coins; this.data.shelvesC = true; this.data.shelves = true; this.save(); return true; }
  shelfOpen(k) { return k === 'eggs' ? true : k === 'honey' ? !!this.data.honey : k === 'grain' ? !!this.data.wheat || (this.data.grain || 0) > 0 : k === 'fish' ? this.fishOpen('pond') : this.cropOpen(k) || !!(this.data.garden && this.data.garden.veg && this.data.garden.veg[k] > 0); }
  wantedOf(k) { if (!this.ordersOpen() || !this.data.orders) return 0; return Math.min(this.storeOf(k), this.data.orders.list.reduce((a, o) => a + Math.max(0, (o.items[k] || 0) - (o.got[k] || 0)), 0)); }      // (what the open orders still want of a shelf, of what's on it)
  // what n things off a shelf fetch (the eggs: their share of what they're worth; the fish: the biggest ones, the orders taking the smallest)
  shelfValue(k, n) {
    const have = this.storeOf(k); n = Math.max(0, Math.min(n, have)); if (!n) return 0;
    if (k === 'eggs') { const P = this.pantryBag(); return Math.round(P.val * n / P.eggs); }
    if (k === 'fish') return this.fishBox().map(q => fishPrice(q[0], q[1])).sort((a, b) => b - a).slice(0, n).reduce((a, c) => a + c, 0);
    return Math.floor(PANTRY.price[k] * n);
  }
  pantryTake(k, n) {      // (n off a shelf, not paid: an order's)
    n = Math.max(0, Math.min(n, this.storeOf(k))); if (!n) return 0;
    if (k === 'eggs') { const P = this.pantryBag(), v = Math.round(P.val * n / P.eggs); P.eggs -= n; P.val = P.eggs ? Math.max(0, P.val - v) : 0; }
    else if (k === 'honey') this.pantryBag().honey -= n;
    else if (k === 'grain') this.data.grain = Math.max(0, Math.round(((this.data.grain || 0) - n) * 100) / 100);
    else if (k === 'fish') { const f = this.fishBag(); f.box.sort((a, b) => fishPrice(b[0], b[1]) - fishPrice(a[0], a[1])); f.box.splice(0, n); if (!f.box.length) delete f.box; }
    else { const B = this.vegBasket(); B[k] = Math.max(0, (B[k] || 0) - n); }
    return n;
  }
  // a shelf sold: all that the open orders don't want (all: those too); nothing to sell: null
  // (18 Nov 2026, Audrey: "Would be good to sell just a certain number instead of everything or nothing": count: that many
  // of them, no more than there are to sell)
  sellShelf(k, all = false, count = null) {
    if (!PANTRY_IDS.includes(k)) return null;
    const most = this.storeOf(k) - (all ? 0 : this.wantedOf(k)); if (!(most > 0)) return null;
    const n = count === null || count === undefined ? most : Math.max(0, Math.min(most, Math.floor(+count) || 0)); if (!(n > 0)) return null;
    const coins = this.shelfValue(k, n); this.pantryTake(k, n); this.data.coins += coins; this.save();
    return { k, n, coins };
  }
  pantry() { return PANTRY_IDS.filter(k => this.shelfOpen(k)).map(k => { const n = this.storeOf(k), kept = this.wantedOf(k); return { k, n, max: this.shelf(k), kept, coins: this.shelfValue(k, n - kept), all: this.shelfValue(k, n) }; }); }
  pantryFull() { return this.pantry().filter(r => r.n >= r.max).length; }
  pantrySeen() { const P = this.pantryBag(); if (!P.seen) { P.seen = true; this.save(); } }
  setAside(k, n) {
    if (!this.data.orders || !this.ordersOpen() || !(n > 0)) return { n: 0, to: [] };
    let left = n; const to = [];
    for (const o of this.data.orders.list) {
      const need = (o.items[k] || 0) - (o.got[k] || 0); if (need <= 0 || left <= 0) continue;
      const g = Math.min(need, left); o.got[k] = (o.got[k] || 0) + g; left -= g; to.push({ id: o.id, who: o.who, n: g });
    }
    return { n: n - left, to };
  }
  orderLeft(o, k) { return k === 'fish' ? Math.max(0, (o.items.fish || 0) - (o.got.fish || 0) - this.fishBox().length) : STORE_ITEMS.includes(k) ? Math.max(0, (o.items[k] || 0) - (o.got[k] || 0) - this.storeOf(k)) : Math.max(0, (o.items[k] || 0) - (o.got[k] || 0)); }
  fishWanted() { if (!this.ordersOpen() || !this.data.orders) return 0; return Math.max(0, this.data.orders.list.reduce((a, o) => a + Math.max(0, (o.items.fish || 0) - (o.got.fish || 0)), 0) - this.fishBox().length); }      // (fish the open orders still need, past those in the box)
  orderReady(o) { return ORDER_ITEMS.every(k => !o.items[k] || this.orderLeft(o, k) === 0); }
  ordersReady() { return this.ordersOpen() && this.data.orders ? this.data.orders.list.filter(o => this.orderReady(o)).length : 0; }
  villagerName(v) { return this.t('vil_' + v); }
  villagerIn(v) { return this.t('vil_' + v + '_s'); }      // (the name inside a sentence: "for the fête", "pour le vieux Tom", "für den alten Tom"; the phrases use a word that doesn't run into it, "pour" not "de" or "à", 8 Nov 2026)
  villagerEmoji(v) { return VILLAGERS[v] ? VILLAGERS[v].e : '🧺'; }
  orderPayOf(o) { return { ...orderPay(o), surprise: !!orderSurprise(o, this.fishOpen('pond')) }; }
  orderNextIn(now = Date.now()) { const B = this.data.orders; return this.ordersOpen() && B && B.next ? Math.max(0, B.next - now) : 0; }
  // the words for things set aside for the orders: "🧺 3 for Mrs Potts" (to: setAside's)
  setAsideText(to) { return to.map(x => this.t('ord_set', { n: x.n, name: this.villagerIn(x.who) })).join(' · '); }
  deliverOrder(id, now = Date.now()) {
    const B = this.data.orders, o = B && B.list.find(x => x.id === id); if (!o || !this.orderReady(o)) return null;
    if (o.items.grain) this.data.grain = Math.max(0, Math.round(((this.data.grain || 0) - o.items.grain) * 100) / 100);
    for (const k of ['eggs', 'honey']) if (o.items[k]) this.pantryTake(k, Math.max(0, o.items[k] - (o.got[k] || 0)));      // (the eggs and the honey from the pantry)
    if (o.items.fish) { const need = Math.max(0, o.items.fish - (o.got.fish || 0)), f = this.fishBag(); if (need && f.box) { f.box.sort((a, b) => fishPrice(a[0], a[1]) - fishPrice(b[0], b[1])); f.box.splice(0, need); if (!f.box.length) delete f.box; } }      // (the fish from the box, the smallest first)
    for (const k of CROP_IDS) if (o.items[k]) { const B = this.vegBasket(); B[k] = Math.max(0, (B[k] || 0) - o.items[k]); }      // (the vegetables from the basket)
    const P = orderPay(o), sp = orderSurprise(o, this.fishOpen('pond'));
    let coins = P.coins, worms = 0, grain = 0;
    if (sp === 'coins') coins += Math.round(P.coins * SURPRISE.coins);
    if (sp === 'worms') { const f = this.fishBag(); worms = Math.max(0, Math.min(SURPRISE.worms, FISHING.maxWorms - f.worms)); f.worms += worms; }
    if (sp === 'grain') { const g = this.data.grain || 0; grain = Math.max(0, Math.min(SURPRISE.grain, this.shelf('grain') - g)); this.data.grain = Math.round((g + grain) * 100) / 100; }
    this.data.coins += coins; this.data.xp += P.xp;
    B.list = B.list.filter(x => x !== o); B.done = (B.done || 0) + 1; B.next = Math.max(B.next || 0, Math.round(now + ORDERS.gap));
    this.feteAdd('orders', 1, null, now); this.save();
    return { id, who: o.who, coins, xp: P.xp, surprise: sp, worms, grain: Math.round(grain), extra: sp === 'coins' ? coins - P.coins : 0 };      // (the grain said as a whole number)
  }
  declineOrder(id, now = Date.now()) {
    const B = this.data.orders, o = B && B.list.find(x => x.id === id); if (!o) return null;
    const coins = Math.round((o.got.eggs || 0) * ORDERS.worth.eggs + (o.got.fish || 0) * ORDERS.worth.fish + (o.got.honey || 0) * HONEY.price + (o.got.apple || 0) * APPLES.eggs * ORDERS.worth.eggs);
    this.data.coins += coins; B.list = B.list.filter(x => x !== o); B.next = Math.max(B.next || 0, Math.round(now + ORDERS.gap)); this.save();
    return { coins };
  }
  // ---- Mrs Potts' basket: due once a day from its level; what each of the seven holds (k, n or coins), as it would be
  // given now (where it can't be, its coins); taken: given, the next one tomorrow
  basketDue(now = Date.now()) { return !!this.data && this.level >= BASKET.level && (!this.data.bk || this.data.bk.d !== dayKey(now)); }
  basketNext() { return this.data.bk ? this.data.bk.i : 0; }
  basketGift(i) { return this.giftNow(BASKET.gifts[i]); }
  giftNow(G) {      // (a gift as it would be given now: Mrs Potts' basket's, the Christmas stocking's)
    const L = this.level, coins = (G.c || 0) + (G.cl || 0) * L;
    if (G.k === 'coins') return { k: 'coins', c: coins };
    if (G.k === 'gold') return { k: 'gold', c: coins, xp: G.xp };
    if (G.k === 'worms') { const f = this.fishBag(), n = Math.min(G.n, FISHING.maxWorms - f.worms); return this.fishOpen('pond') && n > 0 ? { k: 'worms', n } : { k: 'coins', c: G.c }; }
    if (G.k === 'grain') { const n = Math.floor(Math.min(G.n, this.shelf('grain') - (this.data.grain || 0))); return n > 0 ? { k: 'grain', n } : { k: 'coins', c: G.c }; }
    const B = this.gardenOpen() ? this.vegBasket() : null, n = B && this.cropOpen(G.k) ? Math.min(G.n, this.shelf(G.k) - (B[G.k] || 0)) : 0;
    return n > 0 ? { k: G.k, n } : { k: 'coins', c: G.c };
  }
  basketWords(G) { return this.t('bk_w_' + G.k, { n: (G.k === 'coins' || G.k === 'gold' ? G.c : G.n).toLocaleString(this.locale()) }); }
  giveGift(g) {
    if (g.k === 'coins' || g.k === 'gold') { this.data.coins += g.c; if (g.xp) this.data.xp += g.xp; }
    else if (g.k === 'worms') this.fishBag().worms += g.n;
    else if (g.k === 'grain') this.data.grain = Math.round(((this.data.grain || 0) + g.n) * 100) / 100;
    else { const B = this.vegBasket(); B[g.k] = (B[g.k] || 0) + g.n; }
  }
  takeBasket(now = Date.now()) {
    if (!this.basketDue(now)) return null;
    const i = this.basketNext(), g = this.basketGift(i);
    this.giveGift(g);
    this.data.bk = { d: dayKey(now), i: (i + 1) % BASKET.gifts.length };
    this.save();
    return { ...g, i };
  }
  // ---- Christmas: the stocking (how many opened this December; due: in its days, from its level, not yet today, not all
  // 24; today's gift; opened) and Christmas morning's present (due once a Christmas; opened: its coins, the snowman to keep,
  // one more egg from each hen soon after)
  adventNext(now = Date.now()) { const A = this.data && this.data.xa; return A && A.y === new Date(now).getFullYear() ? A.i : 0; }
  adventToday(now = Date.now()) { return !!(this.data && this.data.xa && this.data.xa.d === dayKey(now)); }
  adventDue(now = Date.now()) { return !!this.data && this.level >= ADVENT.level && adventOn(now) && !this.adventToday(now) && this.adventNext(now) < ADVENT.days; }
  adventShown(now = Date.now()) { return !!this.data && this.level >= ADVENT.level && adventOn(now); }
  adventGift(i) { return this.giftNow(ADVENT.gifts[Math.max(0, Math.min(ADVENT.days - 1, i))]); }
  takeAdvent(now = Date.now()) {
    if (!this.adventDue(now)) return null;
    const i = this.adventNext(now), g = this.adventGift(i);
    this.giveGift(g);
    this.data.xa = { y: new Date(now).getFullYear(), d: dayKey(now), i: i + 1 };
    this.save();
    return { ...g, i, last: i + 1 >= ADVENT.days };
  }
  xmasDue(now = Date.now()) { return !!this.data && this.level >= XMAS.level && xmasOn(now) && !(this.data.xm && this.data.xm.y === xmasYear(now)); }
  xmasHens() { return this.data.birds.filter(b => b.sex === 'h' && b.coop && !this.brooding(b.id)); }
  takeXmas(now = Date.now()) {
    if (!this.xmasDue(now)) return null;
    const first = !this.data.xm;
    this.data.coins += XMAS.coins; this.data.xm = { y: xmasYear(now), t: Math.round(now) };
    this.save();
    return { coins: XMAS.coins, eggs: this.xmasHens().length, snowman: first || !this.decorOwned('snowman') };
  }
  // ---- the egg collection: the breeds whose eggs are found (in the order they come), a rare find's count, the egg found
  // as a coop's eggs are collected (its breed, the first time: returned), a rare find rolled for (r: the tests); rareFound
  // (not rareCount: the rare Silkie colours' birds have that name)
  eggBook() { return this.data.eg || (this.data.eg = { b: [] }); }
  eggsFound() { return EGG_IDS.filter(k => this.data.eg && this.data.eg.b.includes(k)); }
  rareFound(k) {
    if (k === 'gold') return this.data.hunt ? this.data.hunt.n || 0 : 0;
    if (k === 'apple') return this.tallyOf('apple');
    return (this.data.eg && this.data.eg.r && this.data.eg.r[k]) || 0;
  }
  eggFound(breed) {
    const k = baseBreed(breed); if (!EGG_LOOK[k]) return null;
    const E = this.eggBook(); if (E.b.includes(k)) return null;
    E.b.push(k); return k;
  }
  // (RARE_EGG: each kind only at its own moment, about one a week; one never found yet three times likelier than one already had)
  rareMoments(c, now = Date.now()) {
    const k = baseBreed(c.breed), hens = this.birdsIn(c.id).filter(b => b.sex === 'h'), today = dayKey(now), out = [];
    const young = hens.filter(b => now - (b.since || 0) < 3 * 86400e3);
    const hugged = hens.filter(b => this.trustLevel(b) >= 3 && b.happy && dayKey(b.happy - UPGRADE.happyH[lookOf(this.coop(b.coop))] * 3600e3) === today);      // (cuddled today: her contentment runs that long from a cuddle)
    const fav = this.favState(c, now), wet = this.wetDay(now);
    if (young.length) out.push(['fy', young]);
    if (fav && fav.state === 'on') out.push(['dy', hens]);
    if (wet && BROWN_EGGS.includes(k)) out.push(['sp', hens]);
    if (hugged.length) out.push(['ht', hugged]);
    return out;
  }
  // a rainy or snowy day today ('rain', 'snow' or '')
  wetDay(now = Date.now()) {
    const m = this.data.moment, M = this.data.moments || {}, d = dayKey(now);
    if (m && (m.k === 'rain' || m.k === 'snow') && m.t <= now) return m.k;
    if (M.snowAt && dayKey(M.snowAt) === d) return 'snow';
    if (M.rainAt && dayKey(M.rainAt) === d) return 'rain';
    return '';
  }
  rareRoll(c, n, now = Date.now(), r = Math.random) {
    const k = baseBreed(c.breed); if (kindOf(c.breed) || !EGG_LOOK[k]) return null;      // (the ducks' and the peafowl's eggs: none rare)
    if (typeof window !== 'undefined' && window.__noRare) return null;      // (an automated check counting coins to the egg: none rare)
    const E0 = this.data.eg; if (E0 && E0.t && now - E0.t < RARE_EGG.gap && now >= E0.t) return null;      // (one lately)
    const pick = this.rareMoments(c, now); if (!pick.length) return null;
    if (r() >= 1 - Math.pow(1 - RARE_EGG.per, Math.min(Math.max(1, n | 0), 12))) return null;
    const E = this.eggBook(), w = pick.map(([id]) => (E.r && E.r[id] ? 1 : 3)); let x = r() * w.reduce((a, b) => a + b, 0), j = 0;
    while (j < pick.length - 1 && x >= w[j]) { x -= w[j]; j++; }
    const [id, who] = pick[j], R = RARE_EGGS[id], first = !(E.r && E.r[id]);
    E.r = E.r || {}; E.r[id] = (E.r[id] || 0) + 1; E.t = now;
    const coins = R.eggs * this.eggPrice(c), hen = who.length ? who[Math.floor(r() * who.length)] : null;
    this.data.coins += coins; this.data.xp += R.xp;
    return { k: id, coins, xp: R.xp, first, hen: hen ? hen.name : '', ...(id === 'sp' ? { wet: this.wetDay(now) } : {}) };
  }
  // ---- the daily egg hunt: open from level 2; today's (its day, found or not, the hen who hid it, the days in a row it
  // would make, how many found in all); found (paid, counted)
  huntOpen() { return this.level >= HUNT.level; }
  huntToday(now = Date.now()) {
    const day = dayKey(now), H = this.data.hunt || { last: '', streak: 0, n: 0 }, found = H.last === day;
    const hens = this.data.birds.filter(b => b.sex === 'h' && !kindOf(b.breed)), hen = hens.length ? hens[Math.floor(hash01('hunt|' + day + '|' + this.data.made) * hens.length) % hens.length] : null;
    const streak = found ? H.streak : H.last === dayKey(now - 86400e3) ? H.streak + 1 : 1;
    return { day, found, hen: hen ? hen.name : '', henId: hen ? hen.id : null, streak, n: H.n || 0, seed: hash01('huntspot|' + day + '|' + this.data.made) };
  }
  huntFind(now = Date.now()) {
    if (!this.huntOpen()) return null;
    const T = this.huntToday(now); if (T.found) return null;
    const P = huntPay(T.streak);
    this.data.hunt = { last: T.day, streak: T.streak, n: T.n + 1 };
    this.data.coins += P.coins; this.data.xp += P.xp; this.feteAdd('hunt', 1, null, now); this.save();
    return { ...P, streak: T.streak, n: T.n + 1, hen: T.hen };
  }
  // ---- farm moments: the one going on (a hen out: which, where, since when), if any; whether one may begin now (the farm's
  // own hour): { first } the very first; a hen out (one of the farm's own hens, where she is); found (paid: a few coins, a
  // little XP, and a cuddle's worth if she's due one); gone home by herself
  moment(now = Date.now()) {
    const m = this.data && this.data.moment; if (!m) return null;
    if (m.k === 'hen') return this.bird(m.b) ? m : null;
    if (m.k === 'chick') { const c = this.coop(m.c), br = c && c.brood; return br && br.hatched && m.i < br.n && now < this.youngAt(c) ? m : null; }      // (still a chick of a brood still there)
    return m;
  }
  momentDue(hour, now = Date.now()) {
    if (!this.data || this.level < MOMENTS.level || this.data.moment || hour < MOMENTS.from || hour >= MOMENTS.to) return null;
    const M = this.data.moments; if (M && now - M.last < MOMENTS.gap) return null;
    const sn = snowSeason(now), deep = deepSnow(now), odds = deep ? 1 : MOMENTS.snow.odds[new Date(now).getMonth() + 1] || 0, sl = this.data.snow;
    return { first: !M, rain: this.fishOpen('pond'), firstRain: !!M && !M.rain && this.fishOpen('pond') && !sn,      // (not in the snow's season: there the first rainy day falls as snow, and in deep winter always, so it never came and every moment was snow: 9 Dec 2026, the test players' two weeks from a Christmas launch)
      firstChick: !!M && !M.chick, visit: this.ordersOpen(), firstVisit: !!M && !M.visit && this.ordersOpen(),
      snow: sn, snowOdds: sn ? odds : 0, firstSnow: !!M && sn && (!(M.snowAt && now - M.snowAt < 100 * 864e5) || (deep && !(sl && sl.d && now < sl.until))),      // (deep winter's first fall for sure too)
      orchard: this.orchardThieves().length > 0, firstOrchard: !!M && !M.orchard && this.orchardThieves().length > 0,
      apples: this.appleThieves().length > 0, firstApples: !!M && !M.apples && this.appleThieves().length > 0 };      // (the winter's first snowy day for sure the next time; then, in a rainy day's place, three times in four in December and January, one in two in February)
  }
  // a visitor (21 Nov 2026, the 17 Nov mock-up: "a villager at the gate with a quick order, double pay, ten minutes"): Mrs
  // Potts at the farm stall, from the level the village orders open. What she'd like: one of the things she asks for in
  // her orders that this farm has (something you've enough of now, if there's one; else eggs), a little of it (part of
  // what an order of it asks; eggs two at least); she pays double what an order of it pays; she waits ten minutes. Begun
  // (counted); given her (taken from the pantry, the basket or the fish box; paid); gone (not today, or her time's up)
  visitAsk(who = MOMENTS.visit.who, r = Math.random) {
    const V = VILLAGERS[who]; if (!V || !this.ordersOpen()) return null;
    const kinds = [...new Set(V.wants)].filter(k => this.orderCan(k)); if (!kinds.length) return null;
    const ask = kinds.map(k => ({ k, n: Math.max(k === 'eggs' ? 2 : 1, Math.min(ORDERS.most[k], Math.round(orderAmount(k, this.level, r()) * MOMENTS.visit.part))) }));
    const have = ask.filter(a => this.storeOf(a.k) >= a.n), pool = have.length ? have : ask.filter(a => a.k === 'eggs');
    const a = (pool.length ? pool : ask)[Math.floor(r() * (pool.length || ask.length)) % (pool.length || ask.length)];
    return { who, item: a.k, n: a.n };
  }
  visitPay(m) { const P = orderPay({ items: { [m.item]: m.n } }); return { coins: P.coins * MOMENTS.visit.pay, xp: P.xp }; }
  visitOn(ask, now = Date.now()) {
    const V = ask && VILLAGERS[ask.who]; if (!this.data || this.data.moment || !V || !this.ordersOpen() || !V.wants.includes(ask.item) || !this.orderCan(ask.item)) return null;
    if (!Number.isInteger(ask.n) || ask.n < 1 || ask.n > (ORDERS.most[ask.item] || 0)) return null;
    this.data.moment = { k: 'visit', who: ask.who, item: ask.item, n: ask.n, t: now, until: now + MOMENTS.visit.mins * 60e3 };
    const M = this.data.moments || (this.data.moments = { last: 0, hen: 0 }); M.last = now; M.visit = (M.visit || 0) + 1;
    this.save(); return this.data.moment;
  }
  visitGive(now = Date.now()) {
    const m = this.moment(); if (!m || m.k !== 'visit' || now >= m.until || this.storeOf(m.item) < m.n) return null;
    this.pantryTake(m.item, m.n);
    const P = this.visitPay(m); this.data.coins += P.coins; this.data.xp += P.xp;
    this.data.moment = null; this.save();
    return { who: m.who, item: m.item, n: m.n, coins: P.coins, xp: P.xp };
  }
  visitGone(now = Date.now(), force = false) {
    const m = this.moment(); if (!m || m.k !== 'visit' || (now < m.until && !force)) return null;
    this.data.moment = null; this.save(); return { who: m.who, late: now >= m.until };
  }
  // a rainy day (20 Nov 2026): it begins (its length from now; counted); a worm tapped (into the bag, or 3 coins if it's full;
  // null: none left to catch this shower, or it's over); over (its worms caught)
  rainOn(now = Date.now()) {
    if (!this.data || this.data.moment || this.level < MOMENTS.level || !this.fishOpen('pond')) return null;
    this.data.moment = { k: 'rain', t: now, until: now + MOMENTS.rain.secs * 1000, got: 0 };
    const M = this.data.moments || (this.data.moments = { last: 0, hen: 0 }); M.last = now; M.rain = (M.rain || 0) + 1; M.rainAt = now;      // (rainAt: a rainy day, for the speckled eggs)
    this.save(); return this.data.moment;
  }
  rainWorm(now = Date.now()) {
    const m = this.moment(); if (!m || m.k !== 'rain' || now >= m.until || m.got >= MOMENTS.rain.worms) return null;
    m.got++; const f = this.fishBag(); let r;
    if (f.worms < FISHING.maxWorms) { f.worms++; r = { worm: true, n: f.worms, got: m.got }; } else { this.data.coins += MOMENTS.rain.full; r = { coins: MOMENTS.rain.full, n: f.worms, got: m.got }; }
    this.save(); return r;
  }
  rainOver(now = Date.now(), force = false) {
    const m = this.moment(); if (!m || m.k !== 'rain' || (now < m.until && !force)) return null;
    this.data.moment = null; this.save(); return { got: m.got };
  }
  // a snowy day (23 Nov 2026): it begins (its snowfall; the snow lying after it; counted); its snowfall over; how white the
  // farm is now (0 to 1: settling as it falls, lying, melting away over its last forty minutes)
  snowOn(now = Date.now()) {
    if (!this.data || this.data.moment || this.level < MOMENTS.level || !snowSeason(now)) return null;
    const S = MOMENTS.snow, was = this.data.snow; this.data.moment = { k: 'snow', t: now, until: now + S.secs * 1000 };
    if (deepSnow(now)) { const keep = was && was.d && now < was.until && now >= was.t; this.data.snow = { t: keep ? was.t : now, until: deepEnd(now) + S.deep.thaw, d: 1 }; }      // (deep winter: it stays; fresh on what lies there)
    else this.data.snow = { t: now, until: now + S.secs * 1000 + S.lie };
    const M = this.data.moments || (this.data.moments = { last: 0, hen: 0 }); M.last = now; M.snow = (M.snow || 0) + 1; M.snowAt = now;
    this.save(); return this.data.moment;
  }
  snowOver(now = Date.now(), force = false) {
    const m = this.moment(); if (!m || m.k !== 'snow' || (now < m.until && !force)) return null;
    this.data.moment = null; this.save(); return { t: m.t };
  }
  snowCover(now = Date.now()) {
    const S = MOMENTS.snow;
    if (deepSnow(now)) return 1;      // (deep winter: white all through, from 1 December: 6 Dec 2026)
    const d = new Date(now), feb = new Date(d.getFullYear(), 1, 1).getTime();
    if (now >= feb && now < feb + S.deep.thaw) return 1 - (now - feb) / S.deep.thaw;      // (then it thaws, over a day and a half from 1 February)
    const s = this.data && this.data.snow; if (!s || now >= s.until || now < s.t) return 0;
    return Math.max(0, Math.min(1, (now - s.t) / (S.secs * 800), (s.until - now) / (s.d ? S.deep.thaw : S.melt)));
  }
  snowFlurry(now = Date.now()) { return snowFlurry(now); }
  // (orchard, 24 Nov 2026, Audrey of the Little Orchard: "the glouton chickens would go in and try to steal apples and the
  // farmer can run after them": a Glutton hen out in the orchard; counted)
  // ('trees', 22 Dec 2026, Audrey of the four apple trees: "can we get the glutton chickens to escape and go to these trees
  // sometimes? to eat some apples": a Glutton hen there, no orchard needed; the moment's o: 2; counted)
  henOut(id, at, now = Date.now(), orchard = false) {
    const trees = orchard === 'trees'; if (trees) orchard = false;
    const b = this.bird(id); if (!this.data || this.data.moment || !b || b.sex !== 'h' || kindOf(b.breed) || this.level < MOMENTS.level) return null;
    if (!Array.isArray(at) || !at.every(v => Number.isFinite(v) && Math.abs(v) < 150)) return null;
    if ((orchard && !this.decorOwned('orchard')) || ((orchard || trees) && b.pers !== 'glutton')) return null;
    this.data.moment = { k: 'hen', b: id, at: [Math.round(at[0] * 100) / 100, Math.round(at[1] * 100) / 100], t: now };
    if (orchard) this.data.moment.o = 1; if (trees) this.data.moment.o = 2;
    const M = this.data.moments || (this.data.moments = { last: 0, hen: 0 }); M.last = now; if (orchard) M.orchard = (M.orchard || 0) + 1; if (trees) M.apples = (M.apples || 0) + 1;
    this.save();
    return this.data.moment;
  }
  henFound(now = Date.now()) {
    const m = this.moment(); if (!m || m.k !== 'hen') return null;
    const b = this.bird(m.b), P = MOMENTS.hen, coins = P.coins + Math.round(P.coinsL * pace(this.level));
    this.data.coins += coins; this.data.xp += P.xp;
    const cud = this.cuddle(m.b, now), loved = cud && !cud.happy ? cud : null;      // (a cuddle's worth of love, if she's due one: her trust, the day's cuddles)
    this.data.moment = null; const M = this.data.moments || (this.data.moments = { last: now, hen: 0 }); M.hen = (M.hen || 0) + 1;
    this.save();
    return { id: b.id, name: b.name, coins, xp: P.xp + (loved ? loved.xp : 0), cuddle: loved };
  }
  // the hens who'd go after the orchard's apples: Glutton hens in chicken coops, once the orchard's on the farm
  orchardThieves() { return this.data && this.decorOwned('orchard') ? this.appleThieves() : []; }
  // (and those who'd go to the farm's own apple trees: the same hens, orchard or not)
  appleThieves() { return this.data ? this.data.birds.filter(b => b.sex === 'h' && b.pers === 'glutton' && b.coop && !kindOf(b.breed) && this.coop(b.coop)) : []; }
  henBack() { const m = this.data && this.data.moment; if (!m || m.k !== 'hen') return null; const b = this.bird(m.b); this.data.moment = null; this.save(); return b ? { id: b.id, name: b.name } : null; }
  // a lost chick (20 Nov 2026): one of a coop's chicks (its first day, an hour of it left at least) out on the farm; found
  // (a few coins, a little XP, a cuddle's worth of love for its mum if she's due one); back by itself (or no longer a chick)
  chicksIn(coopId, now = Date.now()) { const c = this.coop(coopId), br = c && c.brood; return br && br.hatched && !kindOf(c.breed) && now < this.youngAt(c) - 3600e3 ? br.n : 0; }
  chickOut(coopId, i, at, now = Date.now()) {
    if (!this.data || this.data.moment || this.level < MOMENTS.level || !Number.isInteger(i) || i < 0 || i >= this.chicksIn(coopId, now)) return null;
    if (!Array.isArray(at) || !at.every(v => Number.isFinite(v) && Math.abs(v) < 150)) return null;
    this.data.moment = { k: 'chick', c: coopId, i, at: [Math.round(at[0] * 100) / 100, Math.round(at[1] * 100) / 100], t: now };
    const M = this.data.moments || (this.data.moments = { last: 0, hen: 0 }); M.last = now;
    this.save(); return this.data.moment;
  }
  chickFound(now = Date.now()) {
    const m = this.moment(now); if (!m || m.k !== 'chick') return null;
    const c = this.coop(m.c), mum = this.bird(c.brood.hen), P = MOMENTS.chick, coins = P.coins + Math.round(P.coinsL * pace(this.level));
    this.data.coins += coins; this.data.xp += P.xp;
    const cud = mum ? this.cuddle(mum.id, now) : null, loved = cud && !cud.happy ? cud : null;
    this.data.moment = null; const M = this.data.moments || (this.data.moments = { last: now, hen: 0 }); M.chick = (M.chick || 0) + 1;
    this.save();
    return { mum: mum ? mum.id : null, name: mum ? mum.name : '', coins, xp: P.xp + (loved ? loved.xp : 0), cuddle: loved };
  }
  chickBack() { const m = this.data && this.data.moment; if (!m || m.k !== 'chick') return null; const c = this.coop(m.c), mum = c && c.brood && this.bird(c.brood.hen); this.data.moment = null; this.save(); return { name: mum ? mum.name : '' }; }
  // ---- the vegetable garden: open from level 4; it (its spot, its beds, the basket); a bed's stage ('empty', 'sown',
  // 'shoots', 'growing', 'ripe') and time left; one sown (its seeds paid: false, not enough coins), one picked (into the
  // basket, as much as there's room for, and XP); the beds ripe now; a treat for a coop (by day, one a day: its vegetables
  // from the basket, every bird there a little experience (strawberries, a pumpkin), its hens' extra eggs to come: dueLays)
  gardenOpen() { return this.level >= GARDEN.level; }
  cropOpen(k) { return this.gardenOpen() && Object.hasOwn(CROPS, k) && this.level >= cropLevel(k) && (!CROPS[k].gh || !!this.data.tomato); }      // (a vegetable: from its own level; the tomatoes with the greenhouse)
  cropNext() { const k = BED_CROPS.filter(c => !this.cropOpen(c)).sort((a, b) => cropLevel(a) - cropLevel(b))[0]; return k ? { crop: k, level: cropLevel(k) } : null; }
  garden() { return this.data.garden || (this.data.garden = { ...FIXED.garden, beds: Array.from({ length: GARDEN.beds }, () => ({ crop: null, ripe: 0 })), veg: Object.fromEntries(CROP_IDS.map(k => [k, 0])) }); }
  vegBasket() { return this.garden().veg; }      // (the vegetables picked; basket(): the rare colours' birds)
  bedStage(i, now = Date.now()) {
    const b = this.garden().beds[i]; if (!b || !b.crop) return 'empty';
    const left = b.ripe - now, g = CROPS[b.crop].grow; if (left <= 0) return 'ripe';
    const u = 1 - left / g; return u < 0.12 ? 'sown' : u < 0.5 ? 'shoots' : 'growing';
  }
  bedLeft(i, now = Date.now()) { const b = this.garden().beds[i]; return b && b.crop ? Math.max(0, b.ripe - now) : 0; }
  sowBed(i, crop, now = Date.now()) {
    if (!this.cropOpen(crop) || CROPS[crop].gh || CROPS[crop].field) return null;      // (the sunflowers: their own field since 7 Dec 2026)
    const b = this.garden().beds[i]; if (!b || b.crop) return null;
    const C = CROPS[crop]; if (this.data.coins < C.seed) return { broke: true };
    this.data.coins -= C.seed; b.crop = crop; b.ripe = Math.round(now + C.grow); this.save();
    return { crop, seed: C.seed, ripe: b.ripe };
  }
  pickBed(i, now = Date.now()) {
    if (this.bedStage(i, now) !== 'ripe') return null;
    const b = this.garden().beds[i], C = CROPS[b.crop], B = this.vegBasket(), crop = b.crop;
    const n = Math.max(0, Math.min(C.n, this.shelf(crop) - (B[crop] || 0)));
    if (!n) return { crop, n: 0, full: true, kept: true };      // (the basket has all of those it can hold: left in the bed for now)
    const sold = C.n - n, coins = Math.floor(sold * PANTRY.price[crop]); this.data.coins += coins;      // (those that don't fit: sold, 29 Dec 2026; they were lost)
    B[crop] = (B[crop] || 0) + n; b.crop = null; b.ripe = 0; this.data.xp += C.xp; this.tallyAdd('veg', n + sold, false); this.feteAdd('veg', n + sold, null, now); this.save();
    return { crop, n, full: sold > 0, xp: C.xp, sold, coins };
  }
  // a bed more (GARDEN.more): the next one (its level, its price, whether it can be bought now: the level and the coins), null
  // with all six; bought: its coins paid, an empty bed added
  bedNext() { const G = this.gardenOpen() ? this.garden() : null, m = G ? GARDEN.more[G.beds.length - GARDEN.beds] : null; return m ? { n: G.beds.length + 1, level: m.level, price: m.price, locked: this.level < m.level, broke: this.data.coins < m.price, can: this.level >= m.level && this.data.coins >= m.price } : null; }
  buyBed() {
    const m = this.bedNext(); if (!m || !m.can) return null;
    this.data.coins -= m.price; this.garden().beds.push({ crop: null, ripe: 0 }); this.save();
    return { n: m.n, price: m.price };
  }
  bedsRipe(now = Date.now()) { return this.gardenOpen() && this.data.garden ? this.data.garden.beds.filter((_, i) => this.bedStage(i, now) === 'ripe').length : 0; }
  vegCount() { const B = this.data.garden ? this.data.garden.veg : null; return B ? CROP_IDS.reduce((a, k) => a + (B[k] || 0), 0) : 0; }
  treatToday(c, now = Date.now()) { return !!(c && c.treat && dayKey(c.treat.t) === dayKey(now)); }
  treatCan(c, crop, now = Date.now()) { return this.gardenOpen() && !!c && !this.treatToday(c, now) && Object.hasOwn(CROPS, crop) && (this.vegBasket()[crop] || 0) >= CROPS[crop].treat && this.birdsIn(c.id).length > 0; }
  giveTreat(coopId, crop, now = Date.now()) {
    const c = this.coop(coopId); if (!this.treatCan(c, crop, now)) return null;
    const C = CROPS[crop], B = this.vegBasket(); B[crop] -= C.treat;
    c.treat = { t: Math.round(now), crop };
    const birds = this.birdsIn(c.id);
    if (C.exp) for (const b of birds) b.exp = Math.min(1e7, (b.exp || 0) + C.exp);
    this.save();
    return { crop, used: C.treat, eggs: birds.filter(b => b.sex === 'h' && !this.brooding(b.id)).length * C.eggs, exp: C.exp, birds: birds.length };
  }
  // ---- the peacock's feathers: how many lie in his yard now; one picked up (sold)
  feathersAt(c, now = Date.now()) { const F = c && c.breed === 'pea' && c.fe; if (!F) return 0; return Math.min(FEATHERS.max, F.n + Math.floor(Math.max(0, now - F.at) / FEATHERS.every)); }
  // ---- the Glutton's apples: her coop's grown Glutton hens; the chicken coops where one lives with no tree beside them
  // (yet, or no room for it where it was); a tree planted on one side of a coop's pen (the first: a couple of apples on it
  // already), or taken off that side (null: no room there any more); the apples on a coop's tree now; one knocked down and
  // eaten by one of its Glutton hens (not while an apple egg's waiting: after two, one is); the apple egg sold
  gluttons(c) { return c && !kindOf(c.breed) ? this.birdsIn(c.id).filter(b => b.pers === 'glutton' && b.sex === 'h') : []; }
  appleWants() { return this.data.coops.filter(c => !(c.ap && c.ap.side) && this.gluttons(c).length); }
  plantApple(coopId, side, now = Date.now()) {
    const c = this.coop(coopId); if (!c || kindOf(c.breed) || (side !== 'l' && side !== 'r')) return null;
    if (!c.ap) c.ap = { n: APPLES.first, at: now, ate: 0, egg: false };
    c.ap.side = side; this.save(); return c.ap;
  }
  appleOff(coopId) { const c = this.coop(coopId); if (c && c.ap && c.ap.side) { delete c.ap.side; this.save(); } }
  appleMax(c) { return appleMost((c && c.tier) || 0); }
  applesAt(c, now = Date.now()) { const A = c && c.ap; if (!A) return 0; return Math.min(this.appleMax(c), A.n + Math.floor(Math.max(0, now - A.at) / APPLES.every)); }
  appleNext(c, now = Date.now()) { const A = c && c.ap; if (!A || this.applesAt(c, now) >= this.appleMax(c)) return 0; return APPLES.every - (Math.max(0, now - A.at) % APPLES.every); }      // (ms till the next one ripens: 0 when it's full)
  eatApple(coopId, birdId, now = Date.now()) {
    const c = this.coop(coopId), A = c && c.ap, b = this.bird(birdId);
    if (!A || A.egg || !b || b.coop !== c.id || b.pers !== 'glutton' || b.sex !== 'h') return null;
    const k = Math.floor(Math.max(0, now - A.at) / APPLES.every), n = Math.min(this.appleMax(c), A.n + k);
    if (!n) return null;
    A.at = A.n + k >= this.appleMax(c) ? now : A.at + k * APPLES.every; A.n = n - 1;
    const egg = ++A.ate >= APPLES.perEgg; if (egg) { A.ate = 0; A.egg = true; }
    this.save();
    return { left: n - 1, egg };
  }
  sellAppleEgg(coopId) {
    const c = this.coop(coopId), A = c && c.ap; if (!A || !A.egg) return null;
    A.egg = false;
    const o = this.ordersOpen() && this.data.orders ? this.data.orders.list.find(x => this.orderLeft(x, 'apple') > 0) : null;      // (an order waiting for one: it goes there)
    if (o) { o.got.apple = (o.got.apple || 0) + 1; this.data.xp += APPLES.xp; this.tallyAdd('apple', 1, false); this.save(); return { coins: 0, xp: APPLES.xp, order: { id: o.id, who: o.who, ready: this.orderReady(o) } }; }
    const coins = APPLES.eggs * this.eggPrice(c), xp = APPLES.xp; this.data.coins += coins; this.data.xp += xp; this.tallyAdd('apple', 1, false); this.save();      // (counted: the egg collection's apple egg)
    return { coins, xp };
  }
  pickFeather(coopId, now = Date.now()) {
    const c = this.coop(coopId), F = c && c.breed === 'pea' && c.fe; if (!F) return null;
    const k = Math.floor(Math.max(0, now - F.at) / FEATHERS.every), n = Math.min(FEATHERS.max, F.n + k);
    if (!n) return null;
    F.at = F.n + k >= FEATHERS.max ? now : F.at + k * FEATHERS.every; F.n = n - 1;
    this.data.coins += FEATHERS.price; this.data.xp += FEATHERS.xp; this.save();
    return { coins: FEATHERS.price, xp: FEATHERS.xp, left: n - 1 };
  }
  // ---- fishing: open at the pond (level 2) and the river (8); the worms (found by the chickens, or from tins);
  // a cast (a worm on the hook: the fish that will bite decided there and then, kept till it's landed or lost); landed
  // (sold live, or a legendary one's photo; the count and the biggest kept); a tin of worms
  fishOpen(water) { return water in FISHING && typeof FISHING[water] === 'number' && this.level >= FISHING[water]; }
  fishBag() { return this.data.fish || (this.data.fish = { worms: 0, got: {} }); }
  // a tin of worms to start with, once, as the pond opens (or on a farm that had it open before): the worms given, or 0
  fishGift() {
    if (!this.fishOpen('pond')) return 0;
    const f = this.fishBag(); if (f.gift) return 0;
    f.gift = true; f.worms = Math.min(FISHING.maxWorms, f.worms + FISHING.gift); this.save();
    return FISHING.gift;
  }
  worms() { return this.data.fish ? this.data.fish.worms : 0; }
  // the worms a bird finds for the farmer each day (by how much she loves him: none while she's shy), whether she's given
  // them today; asked (her card's "Ask for worms"): all of today's at once, into the bag (null: fishing not open yet, shy,
  // or already given today)
  wormsOf(b) { return FISHING.byTrust[this.trustLevel(b)]; }
  wormsGiven(b, now = Date.now()) { return b.worm === dayKey(now); }
  // worms from everyone (13 Dec 2026, the farmer's Jobs; the test players asked bird by bird, Sophie 175 times in two weeks):
  // every bird's worms for the day at once, into the tin; quote: how many, from how many birds, the room in the tin
  wormsAllQuote(now = Date.now()) { const out = { open: this.fishOpen('pond'), n: 0, k: 0, room: 0 }; if (!out.open) return out; out.room = Math.max(0, FISHING.maxWorms - this.fishBag().worms); for (const b of this.data.birds) { const n = this.wormsOf(b); if (n && !this.wormsGiven(b, now)) { out.n += n; out.k++; } } return out; }
  wormsAll(now = Date.now()) { const done = []; if (!this.wormsAllQuote(now).room) return done; for (const b of this.data.birds) { const r = this.askWorms(b.id, now); if (r) done.push({ id: b.id, n: r.n }); } return done; }
  askWorms(id, now = Date.now()) {
    const b = this.bird(id); if (!b || !this.fishOpen('pond')) return null;
    const n = this.wormsOf(b); if (!n || this.wormsGiven(b, now)) return null;
    const f = this.fishBag(); f.worms = Math.min(FISHING.maxWorms, f.worms + n); b.worm = dayKey(now); this.save();
    return { n, worms: f.worms };
  }
  fishGot(id) { const g = this.data.fish && this.data.fish.got[id]; return g ? { n: g[0], best: g[1] } : null; }
  fishName(id) { return this.t('fish_' + id); }
  // who bites now: the common fish always; a rare one in its hours; the legendary one once all the others of its water are in
  fishBites(id, hour, now = Date.now()) { const R = FISH_RULES[id], wkd = [0, 6].includes(new Date(now).getDay()); return R.rare === 2 ? FISH_IDS.every(k => k === id || FISH_RULES[k].water !== R.water || this.fishGot(k)) : !R.when || wkd || (hour >= R.when[0] && hour < R.when[1]); }      // (a rare one any hour at weekends: 13 Dec 2026, Maya after school never met the morning's or midday's; her "Rare fish at weekends any hour")
  fishBox() { return (this.data.fish && this.data.fish.box) || []; }
  fishNet() { return (this.data.fish && this.data.fish.net) || []; }
  tinToday(now = Date.now()) { return !!this.data.fish && this.data.fish.tin === dayKey(now); }
  // the keep net at the end of a trip: those at `keep` (places in the net) into the fish box, while there's room; the rest
  // sold for their sizes' prices: { coins, sold, kept }
  sellCatch(keep = []) {
    const f = this.fishBag(), net = f.net || []; if (!net.length) return null;
    let coins = 0, sold = 0, kept = 0; const box = f.box || [];
    net.forEach((q, i) => { if (keep.includes(i) && box.length < this.shelf('fish')) { box.push(q); kept++; } else { coins += fishPrice(q[0], q[1]); sold++; } });
    delete f.net; if (box.length) f.box = box; this.data.coins += coins; this.save();
    return { coins, sold, kept };
  }
  // the catch straight to the pantry (12 Nov 2026, Audrey: "closed the basket without making any decision and the fishes
  // didn't move from the basket I thought I had lost them. Please if no decision is made they go to storage"; "too many
  // clicks"; her choice "Straight to the Pantry"): every fish of the keep net onto the pantry's fish shelf, as the eggs go;
  // those the shelf has no room for are sold for their sizes' prices: { kept, sold, coins }
  stowCatch() {
    const f = this.data.fish, net = f && f.net; if (!net || !net.length) return null;
    const box = f.box || [], room = this.shelf('fish'); let coins = 0, sold = 0, kept = 0;
    for (const q of net) { if (box.length < room) { box.push(q); kept++; } else { coins += fishPrice(q[0], q[1]); sold++; } }
    delete f.net; if (box.length) f.box = box; this.data.coins += coins; this.save();
    return { kept, sold, coins };
  }
  sellBox() { const f = this.fishBag(), box = f.box || []; if (!box.length) return null; const coins = box.reduce((a, q) => a + fishPrice(q[0], q[1]), 0); delete f.box; this.data.coins += coins; this.save(); return { coins, sold: box.length }; }
  castWorm(water, now = Date.now(), r = Math.random, hour = new Date(now).getHours() + new Date(now).getMinutes() / 60) {
    if (!this.fishOpen(water)) return null;
    const f = this.fishBag(); if (f.worms <= 0) return null;
    f.worms--;
    const list = FISH_IDS.filter(id => FISH_RULES[id].water === water && this.fishBites(id, hour, now));
    let x = r() * list.reduce((a, id) => a + FISH_RULES[id].w, 0), id = list[0];
    for (const k of list) { x -= FISH_RULES[k].w; if (x < 0) { id = k; break; } }
    const R = FISH_RULES[id], cm = Math.round(R.cm[0] + (R.cm[1] - R.cm[0]) * Math.pow(r(), 1.6));
    this.bite = { id, cm, water, rare: R.rare };
    const strong = R.rare > 0 || (cm - R.cm[0]) / Math.max(1, R.cm[1] - R.cm[0]) >= FISHING.strong;      // (a rare one, or big for its kind: it pulls away once: fishing.js)
    this.save();
    return { ...this.bite, strong };
  }
  landFish() {
    const b = this.bite; if (!b) return null;
    this.bite = null; this.feteAdd('fish');
    const R = FISH_RULES[b.id], f = this.fishBag(), g = f.got[b.id], first = !g, best = !first && b.cm > g[1];
    f.got[b.id] = [g ? g[0] + 1 : 1, g ? Math.max(g[1], b.cm) : b.cm];
    // (a legendary one: its photo paid now, and back it goes; any other into the keep net, sold at the end of the trip; the
    // net full: sold there and then)
    const legend = R.rare === 2, worth = fishPrice(b.id, b.cm), full = !legend && (f.net || []).length >= FISHING.net;
    if (!legend && !full) (f.net = f.net || []).push([b.id, b.cm]);
    const coins = legend || full ? worth : 0, xp = R.xp + (first ? FISHING.firstXp : 0);
    this.data.coins += coins; this.data.xp += xp; this.save();
    return { id: b.id, cm: b.cm, water: b.water, rare: R.rare, legend, first, best, coins, worth, net: legend ? 0 : (f.net || []).length, xp, n: f.got[b.id][0], order: null };
  }
  loseFish() { const had = !!this.bite; this.bite = null; return had; }
  buyWorms(now = Date.now()) {
    const T = FISHING.tin, f = this.fishBag();
    if (this.data.coins < T.price || f.worms >= FISHING.maxWorms || f.tin === dayKey(now)) return null;      // (one tin a day; none while the bag is full: 17 Nov 2026, Audrey: "Worms should not build up for ever": the bag holds 30)
    this.data.coins -= T.price; f.worms = Math.min(FISHING.maxWorms, f.worms + T.n); f.tin = dayKey(now); this.save();
    return { n: T.n, price: T.price, worms: f.worms };
  }
  // ---- the assisted tasks: learnt already (or a farm from before them); one done, k, with the card up (helped): its reward, once
  learnt(k) { const L = this.data.learn; return !Array.isArray(L) || L.includes(k) || this.knows(k); }
  // done already on a farm from before that task was there (the six of 25 Dec 2026): nothing to show
  knows(k) {
    const d = this.data, T = d.tally || {}, B = d.garden && d.garden.beds || [];
    if (k === 'sell') return this.level >= 9; if (k === 'garden') return (T.veg || 0) > 0 || B.some(b => b.crop); if (k === 'pick') return (T.veg || 0) > 0;
    if (k === 'treat') return (d.coops || []).some(c => c.treat); if (k === 'mile') return Object.keys(d.mile || {}).length > 0;
    if (k === 'fete') return !!(d.fd && d.fd.sg && Object.values(d.fd.sg).some(x => Array.isArray(x) && x.length));
    return false;
  }
  learnDid(k, helped = false) {
    if (!LEARN.includes(k) || !Array.isArray(this.data.learn) || this.data.learn.includes(k)) return null;
    this.data.learn = LEARN.filter(x => x === k || this.data.learn.includes(x)); const r = helped ? { coins: GUIDE_COINS, xp: LEARN_XP } : { coins: 0, xp: 0 };
    this.data.coins += r.coins; this.data.xp += r.xp; this.save(); return r;
  }
  // a show she could enter now, its fee in hand (the shows' own task)
  showToTry(now = Date.now()) { return this.openShows(now).some(s => !s.locked && !this.shows().in.some(e => e.id === s.id) && this.data.coins >= SHOWS[s.id[0]].fee && this.data.birds.some(b => this.canEnter(b, s) === 'ok')); }
  // ---- the first day's guide: the step now ('eggs', 'cuddle', …, or null: done or skipped); a step done (k: only if it's
  // the one now): its coins, the next; skipped: done, no more coins
  guideStep() { const G = this.data.guide; return G && !G.done && G.step < GUIDE.length ? GUIDE[G.step] : null; }
  guideDid(k) {
    const G = this.data.guide; if (!G || G.done) return null;
    // (25 Dec 2026, the test players: a step done before its turn was forgotten; every hen cuddled already, the guide waited six hours
    // for a cuddle, and all the other help with it: kept now (`early`), and passed when its turn comes)
    if (GUIDE[G.step] !== k) { if (GUIDE.indexOf(k) > G.step && !(G.early || []).includes(k)) { G.early = GUIDE.filter(x => x === k || (G.early || []).includes(x)); this.save(); } return null; }
    let n = 0; do { G.step++; n++; } while (G.step < GUIDE.length && (G.early || []).includes(GUIDE[G.step]));
    if (G.early) { G.early = G.early.filter(x => GUIDE.indexOf(x) > G.step); if (!G.early.length) delete G.early; }      // (as the save check keeps them)
    let coins = GUIDE_COINS * n, xp = GUIDE_XP * n;
    if (G.step >= GUIDE.length) { G.done = true; delete G.early; coins += GUIDE_BONUS; xp += GUIDE_XP_BONUS; }
    this.data.coins += coins; this.data.xp += xp; this.save();
    return { coins, xp, done: G.done, next: G.done ? null : GUIDE[G.step], n: G.step };
  }
  // the first day starts: the feeder low and Grandma's sack, for the feeding step; skipped before it's done: the feeder full, as
  // on a farm without the guide (nobody goes hungry for a step not taken)
  guideStart() { const G = this.data.guide, c = this.data.coops[0]; if (!G || G.done || G.step > 0 || !c) return; c.feed = this.feedCap(c) * GUIDE_FEED; c.fedAt = Date.now(); this.data.grain = Math.max(this.data.grain || 0, GUIDE_GRAIN); this.save(); }
  guideSkip() { const G = this.data.guide, c = this.data.coops[0]; if (G && !G.done) { if (G.step <= GUIDE.indexOf('feed') && c) { c.feed = this.feedCap(c); c.fedAt = Date.now(); } G.done = true; this.save(); } }
  // every breed that comes free with a level, in their order: had, waiting for its coop, or to come (the shop's Chickens shelf)
  comingBreeds() { const wait = this.waitingCoops(); return Object.keys(BREED_LEVEL).sort((a, b) => BREED_LEVEL[a] - BREED_LEVEL[b]).map(b => ({ breed: b, level: BREED_LEVEL[b], placed: this.data.coops.some(c => c.breed === b), wait: wait.includes(b) })); }
  // ---- the welcome-back summary (release 1 step 9f; Audrey: "Welcome-back summary (Recommended)"): after time away (from:
  // when the farm was last open), what's waiting: the eggs in the nests (and full nests), chicks hatched and grown, honey,
  // the wheat, feeders empty or low, show results, the day's jobs
  awaySummary(from, now = Date.now()) {
    const d = this.data, items = [], name = id => { const b = this.bird(id); return b ? b.name : ''; };
    const eggs = d.coops.reduce((a, c) => a + (c.eggs || 0), 0), full = d.coops.filter(c => c.eggs >= NEST_MAX).length;
    if (eggs) items.push({ k: 'eggs', n: eggs });
    if (full) items.push({ k: 'full', n: full });
    // (one row for each kind of news, however many hens or feeders: 29 Dec 2026, Audrey: "Make these 1 row")
    const one = (k, L, all) => { if (L.length === 1) items.push({ k, ...L[0] }); else if (L.length) items.push({ k, many: true, ...all(L) }); };
    one('brood', d.coops.filter(c => this.careDue(c, now)).map(c => ({ name: name(c.brood.hen), n: c.brood.n, ids: [c.id] })), L => ({ n: L.length, ids: L.flatMap(q => q.ids) }));      // (on her eggs: look after her)
    one('hatched', d.coops.filter(c => c.brood && c.brood.hatched && this.hatchAt(c) > from).map(c => ({ name: name(c.brood.hen), n: c.brood.n, duck: kindOf(c.breed) })), L => ({ n: L.reduce((a, q) => a + q.n, 0) }));
    { const N = this.unseenNews().filter(n => n.type === 'grown' && n.t > from); one('grown', N.map(n => ({ name: name(n.hen), duck: kindOf((this.coop(n.coop) || {}).breed) })), () => ({ n: N.reduce((a, n) => a + n.kids.length, 0) })); }
    const h = this.honeyAt(now); if (h) items.push({ k: 'honey', n: h });
    const fe = d.coops.reduce((a, c) => a + this.feathersAt(c, now), 0); if (fe) items.push({ k: 'feathers', n: fe });
    const ae = d.coops.filter(c => c.ap && c.ap.egg).length; if (ae) items.push({ k: 'apple_egg', n: ae });
    { const st = [0, 1].filter(k => this.wheat(k)).map(k => [this.wheatStage(now, k), this.wheatLeft(now, k)]), grow = st.filter(q => q[0] !== 'ripe' && q[0] !== 'soil').map(q => q[1]);      // (either field ripe; else the next one's time)
      if (st.some(q => q[0] === 'ripe')) items.push({ k: 'wheat' }); else if (grow.length) items.push({ k: 'wheat_grow', ms: Math.min(...grow) }); }
    const gr = this.bedsRipe(now); if (gr) items.push({ k: 'garden', n: gr });      // (the vegetable garden: beds ripe)
    { const F = d.coops.map(c => ({ l: this.feedLeft(c, now), coop: this.coopName(c) })), all = L => ({ n: L.length }); one('feed', F.filter(q => q.l <= 0), all); one('feed_low', F.filter(q => q.l > 0 && q.l < 0.25), all); }
    if (this.unseenShows().length) items.push({ k: 'show' });
    const jr = this.jobsReady(now); if (jr) items.push({ k: 'jobs_ready', n: jr }); else if (!this.jobs(now).seen) items.push({ k: 'jobs' });
    return { away: Math.max(0, now - from), paused: now - from > CATCH_UP, eggs, items };
  }
  seenNow(now = Date.now()) { this.data.lastSeen = now; this.save(); }
  // ---- the seasonal dresses: bought in their season (a little XP), kept; a coop dressed, or undressed (id null)
  dressOwned(id) { return (this.data.dresses || []).includes(id); }
  dressNext(id, now = Date.now()) { return !!DRESSES[id] && !this.dressOwned(id) && inSeason(id, now); }
  buyDress(id, now = Date.now()) {
    const D = DRESSES[id]; if (!D || !this.dressNext(id, now) || this.data.coins < D.price) return null;
    this.data.coins -= D.price; const xp = dressXp(id); this.data.xp += xp;
    (this.data.dresses || (this.data.dresses = [])).push(id);
    this.save();
    return { price: D.price, xp };
  }
  dressCoop(cid, id) {
    const c = this.coop(cid); if (!c || (id && !this.dressOwned(id))) return false;
    if (id) c.dress = id; else delete c.dress;
    this.save(); return true;
  }
  dressName(id) { return this.t('dress_' + id); }
  // ---- the themed buildings: which a coop could have (its breed's, made); owned; bought (in season, the coins; worn at once);
  // worn or taken off (theme null: its own look)
  themesFor(c, now = Date.now()) { const b = c ? baseBreed(c.breed) : ''; return Object.keys(THEMES).filter(t => THEMES[t].breeds.includes(b)).map(t => ({ id: t, key: t + '_' + b, owned: this.themeOwned(t, b), season: themeInSeason(t, now), price: THEMES[t].price, on: c.theme === t })); }
  themeOwned(t, breed) { return (this.data.themes || []).includes(t + '_' + breed) || (this.data.paid || []).includes(t + '_' + breed); }
  // ---- bought with real money (the app's shop, store.js): what Apple's own record says this account owns, given here each
  // time the shop answers. The save's note of it is replaced; a coop in a building no longer owned (a refund; a save from
  // elsewhere) goes back to its own look. Returns the coops put back (their ids), for the farm to redraw
  setPaid(keys, o = {}) {
    const real = [...new Set((Array.isArray(keys) ? keys : []).filter(x => typeof x === 'string' && Object.keys(THEMES).some(t => THEMES[t].breeds.some(b => x === t + '_' + b))))].sort();
    this.paidNow = { keys: real, shelves: o.shelves === true, trios: TRIO_LINES.filter(l => Array.isArray(o.trios) && o.trios.includes(l)), breeds: SHELF_IDS.filter(b => Array.isArray(o.breeds) && o.breeds.includes(b)) };      // (Apple's last answer: a farm opened or started again after it is put right by it too)
    return this.applyPaid();
  }
  applyPaid() {
    if (!this.data || !this.paidNow) return [];
    const r = putPaid(this.data, this.paidNow); let changed = r.changed;
    for (const l of this.paidNow.trios) if (this.adoptTrio(l)) changed = true;
    for (const b of this.paidNow.breeds || []) if (this.level >= SHELF[b].level && !this.shelfHad().includes(b)) { (this.data.shelf = this.data.shelf || []).push(b); changed = true; }      // (a shelf breed bought with money: had for good, as one bought with coins (a kind game: never taken back); from its level, so on a younger farm once it gets there)
    if (changed) this.save();
    return r.back;
  }
  // a rare trio bought (once a farm for each colour): a rooster and two hens of the colour, as many as it still lacks
  // (never more than a trio of a colour on a farm), into their colour's coop if it has one, else into the basket by the
  // fire with their Pagoda free to put down. Nothing is ever taken back (a refund leaves the birds: a kind game)
  adoptTrio(line, now = Date.now()) {
    const d = this.data; if (!d || !TRIO_LINES.includes(line) || (d.trios || []).includes(line)) return false;
    (d.trios = d.trios || []).push(line);
    const home = d.coops.find(c => c.breed === line), used = new Set([...d.birds, ...this.basket()].map(b => b.name)), got = [];
    for (const sex of ['r', 'h', 'h']) {
      if (!this.rareRoom(line, sex)) continue;
      const id = this.id('b'), list = (sex === 'r' ? ROO_NAMES : HEN_NAMES), free = list.filter(n => !used.has(n)), name = (free.length ? free : list)[Math.floor(hash01(id + '|name') * (free.length ? free : list).length)]; used.add(name);
      const pers = (sex === 'r' ? ['brave', 'rebel', 'diva'] : PERS)[Math.floor(hash01(id + '|pers') * (sex === 'r' ? 3 : 5))];      // (a rooster never the Glutton: only a hen brings the apple tree, 28 Nov 2026)
      const b = { id, name, sex, breed: line, pers, since: now, exp: 0, trust: 0, happy: 0, ros: [0, 0, 0, 0, 0, 0, 0, 0, 0] };
      if (home) { const nb = { id, name, sex, breed: line, pers, coop: home.id, since: now, exp: 0, trust: 0 }; if (sex === 'h') nb.laid = now; nb.happy = 0; nb.ros = b.ros; d.birds.push(nb); }
      else (d.basket = d.basket || []).push(b);
      got.push(name);
    }
    if (!home && got.length && !(d.gift || []).includes(line)) (d.gift = d.gift || []).push(line);
    this.adopted = (this.adopted || []).concat([{ line, names: got }]);      // (for the farm to say so)
    return true;
  }
  coopFree(line) { return (this.data.gift || []).includes(line); }      // (a bought trio's Pagoda: nothing to pay)
  // a bag of coins bought (Apple's receipt number kept, so one receipt never pays twice); not counted as coins earned
  grantCoins(tx, bag) {
    const d = this.data, n = BAGS[bag]; if (!d || !n || typeof tx !== 'string' || !/^\d{1,24}$/.test(tx)) return 0;
    if ((d.txs || []).includes(tx)) return 0;
    d.txs = [...(d.txs || []), tx].slice(-60); d.coins = Math.min(1e9, d.coins + n); if (this._coins !== undefined) this._coins += n;
    this.save(); return n;
  }
  themeName(t, breed) { return this.t('theme_' + t + '_' + breed); }
  themeLeft(t) { const D = THEMES[t]; return D ? D.breeds.filter(b => !this.themeOwned(t, b)).length : 0; }      // (how many of a collection are still to buy)
  buyTheme(cid, t, now = Date.now(), clear = []) {
    const c = this.coop(cid), D = THEMES[t], b = c ? baseBreed(c.breed) : ''; if (!c || !D || !D.breeds.includes(b) || this.themeOwned(t, b) || !themeInSeason(t, now)) return null;
    if (this.data.coins < D.price) return { broke: true, price: D.price };
    this.data.coins -= D.price; (this.data.themes || (this.data.themes = [])).push(t + '_' + b);
    this.wearTheme(cid, t, clear);
    return { price: D.price };
  }
  // (into a themed building: Deluxe while it's worn, the look really reached kept; out of it: back to that look)
  wearTheme(cid, t, clear = []) {
    const c = this.coop(cid); if (!c || (t && !this.themeOwned(t, baseBreed(c.breed)))) return false;
    if (t) { if (!c.theme) c.tier0 = c.tier; c.tier = 4; c.theme = t; }
    else if (c.theme) { c.tier = Number.isInteger(c.tier0) ? c.tier0 : c.tier; delete c.tier0; delete c.theme; }
    for (const k of clear) if (typeof k === 'string' && /^[tbr]\d{1,4}$/.test(k) && !this.data.cleared.includes(k)) this.data.cleared.push(k);
    this.save(); return true;
  }
  ownLook(c) { return c && c.theme && Number.isInteger(c.tier0) ? c.tier0 : c ? c.tier : 0; }      // (the look its own coop has reached, whatever it wears)
  // ---- the farmer's outfits: bought (and put on at once), worn
  outfitOwned(id) { return id === 'classic' || (this.data.farmer.outfits || []).includes(id); }
  outfitNext(id) { return OUTFITS[id] && !this.outfitOwned(id) && this.level >= OUTFITS[id].level; }
  outfitWorn() { return this.data.farmer.outfit || 'classic'; }
  buyOutfit(id) {
    const O = OUTFITS[id]; if (!O || !this.outfitNext(id) || this.data.coins < O.price) return null;
    const F = this.data.farmer;
    this.data.coins -= O.price; const xp = outfitXp(id); this.data.xp += xp;
    (F.outfits || (F.outfits = [])).push(id); F.outfit = id;
    this.save();
    return { price: O.price, xp };
  }
  wearOutfit(id) {
    if (!OUTFITS[id] || !this.outfitOwned(id)) return false;
    const F = this.data.farmer; if (!F.outfits) { if (id === 'classic') return true; return false; }
    F.outfit = id; this.save(); return true;
  }
  outfitName(id) { return this.t('of_' + id); }
  // ---- daily jobs: today's (new at midnight), progress as things are done (job(k, n)), the reward collected with a tap
  jobs(now = Date.now()) {
    const day = dayKey(now), J = this.data.jobs;
    if (!J || J.day !== day) { this.data.jobs = { day, lv: this.level, seen: false, list: jobsFor(day, this.level) }; this.save(); }
    return this.data.jobs;
  }
  // something done that a job counts: the jobs it finishes (just now)
  job(k, n = 1, now = Date.now()) {
    const J = this.jobs(now), done = [];
    for (const j of J.list) if (j.k === k && j.got < j.n) { j.got = Math.min(j.n, j.got + n); if (j.got >= j.n) done.push(j); }
    this.save();
    return done;
  }
  // ---- the Sunday fête (28 Nov 2026): this week's goals (new on Monday), how each stands; something done that one counts
  // (feteAdd: the goal it finishes just now, and the keepsake, or the coins, once four are done: said by main.js from
  // feteNews); this week's keepsake (the next not yet had; null: coins); the keepsakes won
  layers() { return this.data.birds.filter(b => b.sex === 'h').length; }
  // the fête day (29 Nov 2026): on now (a Sunday, its hours, the fête's level); the Sunday's own record (new each Sunday);
  // a hen's pace in the race (her stars, her nature), the hens fastest first; her place: paid, once a Sunday
  feteDayOn(now = Date.now()) { if (!this.data || !this.feteOpen()) return false; const d = new Date(now), h = d.getHours(); return d.getDay() === 0 && h >= FETE.day.from && h < FETE.day.to; }
  fd(now = Date.now()) { const day = dayKey(now), F = this.data.fd; if (!F || F.d !== day) { if (F && F.bis && !F.bis.p) this.bisTick(now); this.data.fd = { d: day, seen: false }; } return this.data.fd; }      // (an entry not judged yet: judged first)
  // Best in show: open till 4 on the fête day; her chickens, the best first (her stars, her trust: as at the shows); entered;
  // judged at 4 (or as soon as the farm is open after): her place among the village's best, paid, kept to be shown
  bisAt(day) { const m = /^(\d{4})(\d{2})(\d{2})$/.exec(day || ''); return m ? new Date(+m[1], +m[2] - 1, +m[3], FETE.bis.at).getTime() : Infinity; }
  bisOpen(now = Date.now()) { return this.feteDayOn(now) && new Date(now).getHours() < FETE.bis.at; }
  bisScore(b, now = Date.now()) { const s = 50 + 9 * Math.min(MAX_STARS, this.expOf(b, now) / 100) + 2 * this.trustLevel(b); return b.pers === 'diva' ? s * 1.08 : s; }
  bisBirds(now = Date.now()) { return this.data.birds.filter(b => !kindOf(b.breed)).sort((a, c) => this.bisScore(c, now) - this.bisScore(a, now)); }
  bisEnter(id, now = Date.now()) {
    if (!this.bisOpen(now)) return null;
    const F = this.fd(now), b = this.bird(id); if (F.bis || !b || kindOf(b.breed)) return null;
    F.bis = { b: id, at: now }; this.save(); return F.bis;
  }
  bisTick(now = Date.now()) {
    const F = this.data.fd; if (!F || !F.bis || F.bis.p || now < this.bisAt(F.d)) return null;
    const b = this.bird(F.bis.b); if (!b) { delete F.bis; this.save(); return null; }
    const B = FETE.bis, M = B.mean(this.level), key = 'bis' + F.d;
    const rivals = Array.from({ length: B.rivals }, (_, i) => { const u1 = Math.max(1e-6, hash01(key + '|r' + i + 'a')), u2 = hash01(key + '|r' + i + 'b'); return M + B.sd * Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2); });
    const score = this.bisScore(b, this.bisAt(F.d)) + (hash01(key + '|' + b.id + '|luck') * 2 - 1) * SHOW_LUCK;
    const p = Math.min(4, 1 + rivals.filter(r => r > score).length), c = Math.max(5, Math.round(B.pay(this.level) * B.share[p - 1] / 5) * 5), xp = B.xp[p - 1];
    F.bis.p = p; this.data.coins += c; this.data.xp += xp;
    if (p === 1) b.bis = (b.bis || 0) + 1;
    this.data.bisr = { d: F.d, b: b.id, p, c, xp, seen: false };
    this.save(); return this.data.bisr;
  }
  bisUnseen() { const r = this.data.bisr; return r && !r.seen && this.bird(r.b) ? r : null; }
  bisSeen() { if (this.data.bisr && !this.data.bisr.seen) { this.data.bisr.seen = true; this.save(); } }
  raceSpeed(b, now = Date.now()) { const P = FETE.pace; return P.base + P.fit * this.fitness(b, now) + P.star * this.stars(b, now) + ({ rebel: 0.04, brave: 0.03, mum: 0.01, glutton: -0.02 }[b.pers] || 0); }
  raceCheer(b) { const P = FETE.pace, L = Math.max(1, this.trustLevel(b)); return { spurt: P.spurt[0] + P.spurt[1] * L, cap: P.cap[0] + P.cap[1] * L }; }      // (each tap's burst, and the most: her love for the farmer)
  raceRunners(now = Date.now()) { return this.data.birds.filter(b => b.sex === 'h' && !kindOf(b.breed) && this.trustLevel(b) >= FETE.train.trust).sort((a, b) => this.raceSpeed(b, now) - this.raceSpeed(a, now)); }
  raceHens() { return this.data.birds.filter(b => b.sex === 'h' && !kindOf(b.breed)); }
  // the training ground: her fitness now (faded after a week untrained), her laps left today, whether she can train, a
  // session done (her clean and scrambled jumps): fitter, a little XP
  // her two levels and her energy (3 Dec 2026, FETE.skill): k 'd' the Dash, 'c' the Obstacle course
  skillPts(b, k) { return Math.max(0, +(b && b.sk && b.sk[k]) || 0); }
  skillLv(b, k) { return skillLvOf(this.skillPts(b, k)); }
  skillTo(b, k) { const S = FETE.skill, L = this.skillLv(b, k); return L >= S.max ? 1 : (this.skillPts(b, k) - SKILL_AT[L - 1]) / S.need[L - 1]; }      // (her way to the next level, 0 to 1)
  skillLeft(b, k) { const L = this.skillLv(b, k); return L >= FETE.skill.max ? 0 : SKILL_AT[L] - this.skillPts(b, k); }      // (points to her next level)
  skillPtsAt(L) { return SKILL_AT[Math.max(1, Math.min(FETE.skill.max, L | 0)) - 1]; }      // (the points a level starts at: the tests)
  // a run's points (her score out of 100, the level run, her love, whether her energy gave out on the way)
  skillGain(b, level, rate, out = false) { const S = FETE.skill, base = S.base[0] + (S.base[1] - S.base[0]) * (Math.max(1, Math.min(S.max, level)) - 1) / (S.max - 1); return Math.round(base * Math.max(0, Math.min(100, rate)) / 100 * this.skillLove(b) * (out ? S.out : 1)); }
  skillLove(b) { return FETE.skill.love[Math.max(0, Math.min(3, this.trustLevel(b)))]; }
  // her energy as a run of this kind sets off: enough for it all? (no: she'll run out at this share of the way: 0 to 1)
  runOut(b, k, now = Date.now()) { const e = this.energy(b, now), c = this.runCost(b, k); return e >= c ? null : Math.max(0, e / c); }
  skillToday(b, k, now = Date.now()) { return !!(b && b.skd && b.skd[k] === dayKey(now)); }      // (her run in it today already counted)
  skillBoth(b) { return (this.skillLv(b, 'd') + this.skillLv(b, 'c')) / 2; }      // (the hen race's: the two together)
  energy(b, now = Date.now()) { return b && b.end === dayKey(now) ? Math.max(0, Math.min(100, +b.en || 0)) : 100; }      // (full again every morning)
  runCost(b, k) { const S = FETE.skill, L = k === 'r' ? this.skillBoth(b) : this.skillLv(b, k); return Math.round(S.cost[0] - (L - 1) * (S.cost[0] - S.cost[1]) / (S.max - 1)); }
  tired(e) { const T = FETE.skill.tired; return e >= T ? 0 : (T - e) / T; }      // (0 fresh, up to 1 worn out: a beat slower)
  useEnergy(b, k, now = Date.now()) { const e0 = this.energy(b, now), e1 = Math.max(0, e0 - this.runCost(b, k)); b.en = e1; b.end = dayKey(now); return [e0, e1]; }
  // her "fitness" (0 to 100) for the race's pace and her form: her two levels together (since 3 Dec 2026; was her ⚡)
  fitness(b) { return Math.round((this.skillBoth(b) - 1) / (FETE.skill.max - 1) * 100); }
  canTrain(b) { return !!b && b.sex === 'h' && !kindOf(b.breed) && this.feteOpen() && this.trustLevel(b) >= FETE.train.trust; }      // (any time now: her first run of the day in each counts)
  // a training run done (3 Dec 2026): her energy used; her first of the day in this one adds to her level there (her score out of 100:
  // in full at her top level, half on an easier one); her best on that level kept (the course's here, the arcade's by arcDone)
  skillRun(id, k, level, rate, now = Date.now()) {
    const S = FETE.skill, b = this.bird(id);
    if (!b || !this.canTrain(b) || !(k === 'd' || k === 'c') || !(Number.isInteger(level) && level >= 1 && level <= S.max) || level > this.skillLv(b, k)) return null;
    rate = Math.max(0, Math.min(100, Math.round(+rate || 0)));
    const out = this.runOut(b, k, now) !== null;      // (her energy gave out on the way: 7 Dec 2026)
    const L0 = this.skillLv(b, k), p0 = this.skillPts(b, k), first = !this.skillToday(b, k, now), lv0 = this.trustLevel(b), [e0, e1] = this.useEnergy(b, k, now);
    const full = this.skillGain(b, level, rate), gain = Math.max(0, Math.min(SKILL_AT[S.max - 1] - p0, this.skillGain(b, level, rate, out))), bonus = out ? 0 : Math.max(0, full - this.skillGain({ trust: TRUST_AT[1] }, level, rate));
    b.sk = { ...(b.sk || {}), [k]: p0 + gain };
    if (first) b.skd = { ...(b.skd || {}), [k]: dayKey(now) };
    const farm0 = this.farmTo(), xp = Math.round((S.xpRun[0] + (S.xpRun[1] - S.xpRun[0]) * (level - 1) / (S.max - 1) + (first ? S.xp : 0)) * rate / 100); this.data.xp += xp;      // (the farm's XP: every run, by her score: 26 Dec 2026)
    let upset = false; if (out && b.trust > 0) { b.trust--; upset = true; }      // (a little love lost: a cuddle wins it back)
    const counted = true;
    let was = 0;
    if (k === 'c') { const c = Array.isArray(b.crs) ? b.crs.slice(0, 10) : []; while (c.length < 10) c.push(0); was = c[level - 1]; if (rate > was) { c[level - 1] = rate; b.crs = c; } }
    this.save();
    return { k, level, rate, counted, gain, bonus, out, upset, love: this.trustLevel(b), love0: lv0, left: this.skillLeft(b, k), farm0, farm: this.farmTo(), lv0: L0, lv: this.skillLv(b, k), to: this.skillTo(b, k), to0: L0 >= S.max ? 1 : Math.max(0, Math.min(1, (p0 - SKILL_AT[L0 - 1]) / S.need[L0 - 1])), e0, e1, xp, medal: medalOf(rate), best: Math.max(was, rate), newBest: k === 'c' && rate > was && was > 0 };
  }
  farmTo() { const L = this.level, a = xpFor(L), z = xpFor(L + 1); return { lv: L, to: L >= TOP_LEVEL ? 1 : Math.max(0, Math.min(1, (this.data.xp - a) / (z - a))) }; }      // (the farm's level and how far to the next: a run's result)
  courseBest(b, n) { return (Array.isArray(b && b.crs) && b.crs[n - 1]) | 0; }

  // the runs open to her now (her fitness)
  // the arcade run's levels: her best on each (data.arcLv), the stars, the levels open (1, and each after one whose target is
  // reached), a run's score kept
  // (1 Dec 2026, Audrey: "Margot never trained yet. She should not be able to start level 3, each chicken has its own progression and
  // score. Would be good to see best score ever on that arcade + best score of the selected chicken": each hen her own bests (b.arc)
  // and her own levels; the farm's best on each level (data.arcLv) and who got it (data.arcWho))
  themeCount(t) { return (THEMES[t] || { breeds: [] }).breeds.length; }      // (how many buildings a theme's collection has: "All 10")
  arcBest(n, b = null) { return ((b ? b.arc : this.data.arcLv) || {})[n] | 0; }      // (her best on a level, or the farm's (no b): raw points; arcRate: out of 100)
  arcRated(n, b = null) { return arcRate(n, this.arcBest(n, b)); }
  arcRec(n) { const w = (this.data.arcWho || {})[n], h = w && this.bird(w); return { rate: this.arcRated(n), name: h ? h.name : '' }; }      // (the farm's best on a level, and whose)
  arcOpen(b) { return this.skillLv(b, 'd'); }      // (the levels open to her: up to her Dash level, since 3 Dec 2026)
  arcFor(b, n) { return n >= 1 && n <= this.arcOpen(b); }
  arcDone(b, n, score) {
    if (!b || !(n >= 1 && n <= 10) || n > this.arcOpen(b)) return null;
    const A = FETE.arcade, sc = Math.max(0, Math.min(A.most[n - 1], score | 0)), was = this.arcBest(n, b), rec = this.arcBest(n), open0 = this.arcOpen(b);
    if (sc > was) b.arc = { ...(b.arc || {}), [n]: sc };
    if (sc > rec) { this.data.arcLv = { ...(this.data.arcLv || {}), [n]: sc }; this.data.arcWho = { ...(this.data.arcWho || {}), [n]: b.id }; }
    if (sc > was || sc > rec) this.save();
    const rate = arcRate(n, sc), R = this.arcRec(n);
    return { level: n, score: sc, rate, best: this.arcRated(n, b), newBest: sc > was && was > 0, pass: A.pass, opened: 0,
      rec: R.rate, recName: R.name, newRec: sc > rec && rec > 0 };
  }
  // her form (FORM): each part out of 100 (null: not open on this farm yet), and the whole
  formParts(b, now = Date.now()) {
    const c = this.coop(b.coop), L = FORM.love, T = TRUST_AT, tr = Math.max(0, +b.trust || 0);
    let love = 100; for (let i = 0; i < T.length - 1; i++) if (tr < T[i + 1]) { love = L[i] + (L[i + 1] - L[i]) * (tr - T[i]) / (T[i + 1] - T[i]); break; }
    const fs = c ? this.favState(c, now) : null, fed = c && this.feedAt(c, now) > 0 ? 1 : 0, favOn = !!(fs && fs.state !== 'level' && this.level >= FEEDS.level);
    const food = favOn ? 60 * fed + (fs.state === 'on' ? 40 : 0) : 100 * fed;
    const treat = this.gardenOpen() ? (this.treatToday(c, now) ? 100 : 0) : null;
    const k0 = nightKey(now), since = nightKey(now - FORM.nights * DAY_MS), opens = c && this.level >= FOX.level ? (c.open || []).filter(k => k > since && k <= k0).length : 0;
    const safe = this.level >= FOX.level ? Math.max(0, 100 - FORM.open * opens) : null;
    return { love: Math.round(love), train: Math.round(this.fitness(b, now)), food, treat, safe };
  }
  form(b, now = Date.now()) { const P = this.formParts(b, now), v = FORM.parts.map(k => P[k]).filter(x => x !== null); return v.length ? Math.round(v.reduce((a, x) => a + x, 0) / v.length) : 0; }
  // ---- the Sunday games (SUNDAY): today's entries by game ({ b, c, p (play), f (form), s (score), pl (place), pay }), what a hen
  // may enter, the village's three rivals, a game played, the Triple crown and the Clean sweep
  sun(now = Date.now()) { const F = this.fd(now); if (!F.sg) F.sg = { race: [], course: [], dash: [] }; return F.sg; }
  sunHens(now = Date.now()) { return this.data.birds.filter(b => b.sex === 'h' && !kindOf(b.breed) && this.trustLevel(b) >= SUNDAY.cls.v.trust).sort((a, b) => this.form(b, now) - this.form(a, now)); }
  sunEntered(id, game, now = Date.now()) { return this.sun(now)[game].some(e => e.b === id); }
  sunTaken(game, cls, now = Date.now()) { return this.sun(now)[game].some(e => e.c === cls); }      // (that class of that game run today)
  sunCanAny(game, now = Date.now()) { return this.sunHens(now).some(b => SUNDAY.classes.some(c => ['', 'coins'].includes(this.sunWhy(b, game, c, now)))); }      // (a hen of hers can still go in for a class of it today: no coins said in its card)
  sunFull(game, now = Date.now()) { return SUNDAY.classes.every(c => this.sunTaken(game, c, now)); }      // (all three classes run today)
  // why she can't enter this game in this class ('' if she can): the fête on, a hen Friendly or more, not in it yet, the class's ⚡ and love, its fee
  sunWhy(b, game, cls, now = Date.now()) {
    const C = SUNDAY.cls[cls]; if (!C || !SUNDAY.games.includes(game) || !b) return 'no';
    if (!this.feteDayOn(now)) return 'closed';
    if (this.sunTaken(game, cls, now)) return 'taken';      // (each game once a class a Sunday, so three times at most: 13 Dec 2026, Audrey: "each race should be only playable up to 3 times and 1 per level")
    if (b.sex !== 'h' || kindOf(b.breed) || this.trustLevel(b) < SUNDAY.cls.v.trust) return 'hen';
    if (this.sunEntered(b.id, game, now)) return 'done';
    if ((game === 'race' ? this.skillBoth(b) : this.skillLv(b, game === 'dash' ? 'd' : 'c')) < C.lv) return 'fit';      // (her level in that game, 3 Dec 2026)
    if (this.trustLevel(b) < C.trust) return 'love';
    if (this.data.coins < C.fee) return 'coins';
    return '';
  }
  // the village's three in this game and class today: a hen's name, her owner, her score (the day's own luck)
  sunRivals(game, cls, now = Date.now()) {
    const d = dayKey(now), C = SUNDAY.cls[cls], out = [], used = new Set();
    for (let i = 0; i < 3; i++) {
      const h = k => hash01('sun|' + d + '|' + game + '|' + cls + '|' + i + '|' + k), z = Math.sqrt(-2 * Math.log(Math.max(1e-6, h('a')))) * Math.cos(2 * Math.PI * h('b'));
      let o = SUNDAY.owners[Math.floor(h('o') * SUNDAY.owners.length)]; while (used.has(o)) o = SUNDAY.owners[(SUNDAY.owners.indexOf(o) + 1) % SUNDAY.owners.length]; used.add(o);
      out.push({ name: HEN_NAMES[Math.floor(h('n') * HEN_NAMES.length)], who: o, s: Math.max(30, Math.min(97, Math.round(C.mean + C.sd * z))) });
    }
    return out.sort((a, b) => b.s - a.s);
  }
  sunPay(cls, place) { const C = SUNDAY.cls[cls]; return { coins: Math.max(5, Math.round(SUNDAY.pay(this.level) * C.mult * SUNDAY.share[place - 1] / 5) * 5), xp: SUNDAY.xp[place - 1] }; }
  // entering: her fee paid as she goes in (back if she doesn't finish: sunBack)
  // (her energy used as she goes in, 3 Dec 2026; given back with her fee if she doesn't finish)
  sunGo(id, game, cls, now = Date.now()) { const b = this.bird(id); if (this.sunWhy(b, game, cls, now)) return false; this.data.coins -= SUNDAY.cls[cls].fee; const [e0] = this.useEnergy(b, game === 'race' ? 'r' : game === 'dash' ? 'd' : 'c', now); this.sun(now).go = { b: id, g: game, c: cls, e: e0 }; this.save(); return true; }
  sunBack(now = Date.now()) { const S = this.sun(now), q = S.go; if (!q) return; delete S.go; this.data.coins += SUNDAY.cls[q.c].fee; const b = this.bird(q.b); if (b && Number.isFinite(q.e) && b.end === dayKey(now)) b.en = Math.max(b.en | 0, Math.min(100, q.e)); this.save(); }
  // a game played: play out of 100; her form now; her score; her place among the village's three; paid; the Triple crown, the Clean sweep
  sunDone(id, game, cls, play, now = Date.now()) {
    const S = this.sun(now), q = S.go, b = this.bird(id);
    if (!q || q.b !== id || q.g !== game || q.c !== cls || !b || this.sunEntered(id, game, now) || this.sunTaken(game, cls, now)) return null;
    delete S.go;
    play = Math.max(0, Math.min(100, Math.round(+play || 0)));
    const form = this.form(b, now), sc = Math.round(SUNDAY.play * play + (1 - SUNDAY.play) * form), rivals = this.sunRivals(game, cls, now);
    const place = 1 + rivals.filter(r => r.s > sc).length, P = this.sunPay(cls, place);
    S[game].push({ b: id, c: cls, p: play, f: form, s: sc, pl: place, pay: P.coins });
    this.data.coins += P.coins; this.data.xp += P.xp;
    const firsts = SUNDAY.games.map(g => S[g].filter(e => e.pl === 1));      // (each game's winners of hers)
    let crown = null, sweep = null;
    if (!S.tc) { const hen = firsts[0].map(e => e.b).find(x => firsts[1].some(e => e.b === x) && firsts[2].some(e => e.b === x));
      if (hen) { const won = firsts.map(L => L.find(e => e.b === hen)), extra = (SUNDAY.crown - 1) * won.reduce((a, e) => a + e.pay, 0); S.tc = hen; this.data.coins += extra; const h = this.bird(hen); h.crowns = Math.min(999, (h.crowns | 0) + 1); crown = { b: hen, coins: extra }; } }
    if (!S.cs) { const pick = (k, used) => { if (k === 3) return []; for (const e of firsts[k]) if (!used.includes(e.b)) { const r = pick(k + 1, [...used, e.b]); if (r) return [e, ...r]; } return null; }, three = pick(0, []);
      if (three) { const extra = (SUNDAY.sweep - 1) * three.reduce((a, e) => a + e.pay, 0); S.cs = true; this.data.coins += extra; this.data.sweeps = Math.min(999, (this.data.sweeps | 0) + 1); sweep = { hens: three.map(e => e.b), coins: extra, n: this.data.sweeps, trophy: this.data.sweeps === 1, put: !this.decorOwned('clean_sweep') }; } }      // (n: Clean sweeps so far; the first: the trophy's won)
    this.save();
    return { game, cls, play, form, score: sc, place, rivals, ...P, crown, sweep };
  }
  courseOpen(b, n) { return n >= 1 && n <= this.skillLv(b, 'c'); }      // (the course's levels open to her: up to her Course level)
  racePay(place) { const P = FETE.race; return { coins: Math.max(5, Math.round(P.pay(this.level) * P.share[place - 1] / 5) * 5), xp: P.xp[place - 1] }; }
  raceDone(id, place, now = Date.now()) {
    if (!this.feteDayOn(now) && !this.feteDayOn(now - 600e3)) return null;      // (a race begun just before 6: still paid)
    const F = this.fd(now), b = this.bird(id); if (F.race || !b || b.sex !== 'h' || kindOf(b.breed) || !(place >= 1 && place <= 4)) return null;
    const P = this.racePay(place); F.race = { b: id, place }; this.data.coins += P.coins; this.data.xp += P.xp; this.save();
    return { ...P, place };
  }
  feteOpen() { return this.level >= FETE.level; }
  fete(now = Date.now()) {
    const w = weekKey(now), F = this.data.wk;
    if (!F || F.w !== w) { this.data.wk = { w, g: feteFor(w, this, now), p: [0, 0, 0, 0, 0], c: [], won: false, seen: false }; this.save(); }
    return this.data.wk;
  }
  feteGoals(now = Date.now()) { const F = this.fete(now); return F.g.map(([k, n], i) => ({ k, n, have: Math.min(n, F.p[i] || 0), done: (F.p[i] || 0) >= n, e: FETE.goals[k].e })); }
  feteCount(now = Date.now()) { return this.feteGoals(now).filter(x => x.done).length; }
  feteKeep() { const had = this.data.keeps || []; return FETE.keeps.find(k => !had.includes(k)) || null; }
  keepWon(id) { return !!this.data && (DECOR[id] && DECOR[id].free ? this.feteOpen() : DECOR[id] && DECOR[id].sweep ? (this.data.sweeps | 0) > 0 : DECOR[id] && DECOR[id].xmas ? !!this.data.xm : (this.data.keeps || []).includes(id)); }
  sweepStars() { return Math.min(5, (this.data && this.data.sweeps) | 0); }      // (the Clean Sweep trophy's stars)      // (the training ground: free from the fête's level)
  feteText(x) { return x.k === 'cuddle' && x.n >= this.data.birds.length ? this.t('fete_cuddle_all') : this.t('fete_' + x.k, { n: x.n }); }
  feteAdd(k, n = 1, id = null, now = Date.now()) {
    if (!this.data || !this.feteOpen()) return null;
    const F = this.fete(now), i = F.g.findIndex(x => x[0] === k); if (i < 0) return null;
    const need = F.g[i][1], was = (F.p[i] || 0) >= need;
    if (was) return null;
    if (k === 'cuddle') { if (!id || F.c.includes(id)) return null; F.c.push(id); F.p[i] = Math.min(need, F.c.length); }
    else F.p[i] = Math.min(need, (F.p[i] || 0) + n);
    if (F.p[i] < need) return null;
    let won = null;
    if (!F.won && this.feteCount(now) >= FETE.need) {
      F.won = true; const ks = this.feteKeep();
      if (ks) { (this.data.keeps || (this.data.keeps = [])).push(ks); won = { keep: ks }; }
      else { const c = FETE.prize(this.level); this.data.coins += c; won = { coins: c }; }
    }
    const r = { k, text: this.feteText({ k, n: need }), count: this.feteCount(now), won };
    (this.feteNews || (this.feteNews = [])).push(r);
    return r;
  }
  // ---- the milestones: the tally; what each stands at; its steps reached and collected; those with a step to collect;
  // one collected (its next step: coins, XP, and at its last the keepsake)
  tallyAdd(k, n = 1, save = true) { if (!this.data || !(n > 0)) return; const T = this.data.tally || (this.data.tally = {}); T[k] = Math.min(1e9, (T[k] || 0) + n); if (save) this.save(); }
  tallyOf(k) { return (this.data.tally && this.data.tally[k]) || 0; }
  mileValue(id) {
    const d = this.data;
    if (id === 'fish') return d.fish ? Object.keys(d.fish.got).length : 0;
    if (id === 'friends') return d.birds.filter(b => this.trustLevel(b) >= 3).length;
    if (id === 'gold') return d.hunt ? d.hunt.n : 0;
    if (id === 'orders') return d.orders ? d.orders.done || 0 : 0;
    if (id === 'ros') return d.birds.reduce((a, b) => a + (b.ros || []).reduce((x, n) => x + n, 0), 0);
    if (id === 'foxfirst') return Math.min(1, this.tallyOf('fox') || (d.fox && d.fox.last ? 1 : 0));
    if (id === 'rusty') return this.tallyOf('foxout');
    if (id === 'eggbook') return this.eggsFound().length;
    if (id === 'rarefind') return RARE_IDS.filter(k => this.rareFound(k) > 0).length;
    return this.tallyOf(id);
  }
  mileReached(id) { const v = this.mileValue(id); return MILES[id].at.filter(n => v >= n).length; }
  mileClaimed(id) { return Math.min(MILES[id].at.length, (this.data.mile && this.data.mile[id]) || 0); }
  milesReady() { return MILE_IDS.filter(id => this.mileReached(id) > this.mileClaimed(id)).length; }
  milePay(id, step) { const M = MILES[id]; return M.pay ? { coins: M.pay[0], xp: M.pay[1] } : { coins: MILE_PAY.coins[step], xp: MILE_PAY.xp[step] }; }
  claimMile(id) {
    if (!MILES[id]) return null;
    const got = this.mileClaimed(id); if (this.mileReached(id) <= got) return null;
    const P = this.milePay(id, got); (this.data.mile || (this.data.mile = {}))[id] = got + 1; this.data.coins += P.coins; this.data.xp += P.xp; this.save();
    return { id, step: got, ...P, keepsake: got + 1 === MILES[id].at.length };
  }
  // ---- the goodnight round (10 Nov 2026, Audrey's choice for the evening visit): from dusk, once an evening: every coop's
  // door shut for the night, a few coins and XP; done already, or not yet evening: null
  nightDone(now = Date.now()) { return this.data.gn === nightKey(now); }
  nightOpen(now = Date.now(), hour = new Date(now).getHours()) { return hour >= NIGHT.from && !this.nightDone(now); }
  goodnight(now = Date.now(), hour = new Date(now).getHours()) {
    if (!this.nightOpen(now, hour)) return null;
    const k = nightKey(now); let doors = 0;
    for (const c of this.data.coops) if (!isDuck(c.breed) && c.shut !== k) { c.shut = k; doors++; }
    this.data.gn = k; this.data.coins += NIGHT.coins; this.data.xp += NIGHT.xp; this.tallyAdd('night', 1, false); this.save();
    return { doors, coins: NIGHT.coins, xp: NIGHT.xp, n: this.tallyOf('night') };
  }
  // the morning's worms (10 Nov 2026: a child who fishes ran out on her third day): a few each day, the first time the
  // farm is open that day, once fishing is; those found (0: already, or the bag full)
  dawnWorms(now = Date.now()) {
    if (!this.fishOpen('pond')) return 0;
    const f = this.fishBag(), day = dayKey(now); if (f.dawn === day) return 0;
    const first = f.dawn === undefined; f.dawn = day;
    const n = first ? 0 : Math.max(0, Math.min(DAWN_WORMS, FISHING.maxWorms - f.worms)); f.worms += n; this.save();      // (not on the day fishing opens: the tin given then)
    return n;
  }
  jobReward() { return jobReward(this.jobs().lv); }
  jobsReady(now = Date.now()) { return this.jobs(now).list.filter(j => j.got >= j.n && !j.paid).length; }
  claimJob(i, now = Date.now()) {
    const J = this.jobs(now), j = J.list[i]; if (!j || j.got < j.n || j.paid) return null;
    const r = jobReward(J.lv); j.paid = true; this.data.coins += r.coins; this.data.xp += r.xp;
    let worms = 0;      // (all three done: a few worms more, once a day)
    if (!J.bonus && J.list.every(x => x.paid) && this.fishOpen('pond')) { J.bonus = true; const f = this.fishBag(); worms = Math.max(0, Math.min(JOBS_BONUS, FISHING.maxWorms - f.worms)); f.worms += worms; }
    this.save();
    return { ...r, worms };
  }
  claimJobs(now = Date.now()) { const J = this.jobs(now); let coins = 0, xp = 0, worms = 0, n = 0; J.list.forEach((j, i) => { const r = this.claimJob(i, now); if (r) { coins += r.coins; xp += r.xp; worms += r.worms; n++; } }); return n ? { coins, xp, worms, n } : null; }
  jobText(j) { return j.n === 1 && (j.k === 'eggs' || j.k === 'cuddle') ? this.t('job_' + j.k + '1') : this.t('job_' + j.k, { n: j.n }); }
  lookedAtJobs() { const J = this.jobs(); if (!J.seen) { J.seen = true; this.save(); } }
  rosettesOf(b) { return b.ros && b.ros.length === 9 ? b.ros : [0, 0, 0, 0, 0, 0, 0, 0, 0]; }
  champion(b) { const r = this.rosettesOf(b); return r[6] > 0 ? 'n' : r[3] > 0 ? 'c' : null; }
  // a cuddle (the farmer's visit to the pen only shows it): happy for 6 hours; while trust is still growing, one more
  // cuddle's worth of trust and a little experience; best friends: +20 XP
  cuddle(id, now = Date.now()) {
    const b = this.bird(id); if (!b) return null;
    const left = this.happyLeft(b, now); if (left > 0) return { happy: true, left };
    const lv0 = this.trustLevel(b), s0 = this.stars(b, now);
    b.happy = now + UPGRADE.happyH[lookOf(this.coop(b.coop))] * 3600e3;      // (sooner again in a Cosy or Deluxe coop)
    if (b.trust < TRUST_AT[3]) { b.trust++; b.exp = Math.min(1e7, b.exp + EXP_CUDDLE); }
    const lv = this.trustLevel(b), xp = (lv > lv0 && lv === 3 ? XP_BEST : 0) + FRESH.cuddle;
    this.data.xp += xp;
    const done = this.job('cuddle', 1, now); this.feteAdd('cuddle', 1, b.id, now);
    return { trust: b.trust, level: lv, up: lv > lv0 ? lv : 0, xp, star: this.stars(b, now) > s0, done };
  }
  coop(id) { return this.data.coops.find(c => c.id === id); }
  birdsIn(coopId) { return this.data.birds.filter(b => b.coop === coopId); }
  id(k) { return k + (this.data.next++); }
  // a breed's forever trio: one rooster and two hens, three different personalities (only a hen can be a good mum); the very
  // first trio meets the game's characters at once: a brave rooster, a good mum and a rebel. A chicken trio's rooster is
  // never the Glutton (only a hen brings the apple tree), so about one trio in two has a Glutton hen; after two new chicken
  // trios without one, the next has one for sure (28 Nov 2026, Audrey, three collector's breeds bought, none with a Glutton:
  // "What are the odds??"; her choice "Never 3 in a row"). Counted from the farm itself (noGlut): nothing new in the save
  noGlut() {
    let n = 0;
    for (let i = this.data.coops.length - 1; i >= 0 && n < 2; i--) {
      const c = this.data.coops[i]; if (kindOf(c.breed) || c.breed === 'rir') continue;      // (chicken trios given or bought, a rare colour's too: not the first coop)
      if (this.birdsIn(c.id).some(b => b.sex === 'h' && b.pers === 'glutton')) break;
      n++;
    }
    return n;
  }
  trio(breed, coopId, first, r = Math.random) {
    const used = new Set(this.data.birds.map(b => b.name));
    const pick = (list) => { const free = list.filter(n => !used.has(n)); const n = (free.length ? free : list)[Math.floor(r() * (free.length ? free : list).length)]; used.add(n); return n; };
    let pers;
    if (first) pers = ['brave', 'mum', 'rebel'];
    else if (kindOf(breed)) {                                        // (the ducks and the peafowl: as before, no apple tree for them)
      const roo = ['brave', 'rebel', 'diva', 'glutton'][Math.floor(r() * 4)];
      const rest = PERS.filter(p => p !== roo).sort(() => r() - 0.5);
      pers = [roo, rest[0], rest[1]];
    } else {
      const roo = ['brave', 'rebel', 'diva'][Math.floor(r() * 3)];
      const rest = PERS.filter(p => p !== roo);
      for (let i = rest.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [rest[i], rest[j]] = [rest[j], rest[i]]; }      // (an even shuffle)
      if (this.noGlut() >= 2 && !rest.slice(0, 2).includes('glutton')) rest[Math.floor(r() * 2)] = 'glutton';      // (two without: this one has her)
      pers = [roo, rest[0], rest[1]];
    }
    const now = Date.now();
    return [['r', pers[0]], ['h', pers[1]], ['h', pers[2]]].map(([sex, p]) => {
      const duck = isDuck(breed), pea = isPea(breed);
      const b = { id: this.id('b'), name: pick(sex === 'r' ? (duck ? DRAKE_NAMES : pea ? PEACOCK_NAMES : ROO_NAMES) : duck ? DUCK_NAMES : pea ? PEAHEN_NAMES : HEN_NAMES), sex, breed, pers: p, coop: coopId, since: now, exp: 0, trust: 0 };
      if (sex === 'h') b.laid = now;
      b.happy = 0; b.ros = [0, 0, 0, 0, 0, 0, 0, 0, 0];
      return b;
    });
  }
  newFarm({ lang, look, name }) {
    const now = Date.now();
    this.lang = langOk(lang);
    this.data = { v: SAVE_V, skv: 2, made: now, lang: this.lang, coins: 100, xp: 0, cv: CV, farmer: { look: look === 'f' ? 'f' : 'm', name: cleanName(name) }, land: [0], lvSeen: 1, road: 50, shelf: [], shelfV: 1, coops: [], birds: [], cleared: [], next: 1 };
    const coop = { id: this.id('c'), breed: 'rir', tier: 0, ...HOME_COOP, name: '', eggs: 0, bonus: 0, feed: 3 * FEED_DAYS, fedAt: now, brood: null, lastBrood: 0, checked: now };
    this.data.coops.push(coop);
    this.data.birds.push(...this.trio('rir', coop.id, true));
    const mum = this.data.birds.find(b => b.pers === 'mum') || this.data.birds.find(b => b.sex === 'h');
    this.data.first = { hen: mum.id, t: firstEggAt(now) };
    this.data.news = [];
    this.data.shows = { in: [], res: [], seen: '' };
    this.data.decor = [];                              // (in the order the save check gives: a reload the same farm)
    this.data.dresses = []; this.data.themes = [];
    this.data.wheat = { x: null, z: null, deg: 45, ripe: 0 }; delete this.data.wheat2; this.data.grain = 0; this.data.pantry = { eggs: 0, val: 0, honey: 0 }; this.data.lastSeen = now; this.data.guide = { step: 0, done: false }; this.data.learn = [];
    this.edited = false;
    this.applyPaid();                                  // (what was bought with real money, by Apple's last answer: the buildings, the shelves, a trio again on the new farm)
    this.save();
    return this.data;
  }
  // ---- eggs and feed
  bird(id) { return this.data.birds.find(b => b.id === id); }
  feedCap(c) { return Math.max(1, this.birdsIn(c.id).length) * FEED_DAYS; }
  feedRate(c) { return this.birdsIn(c.id).length / DAY_MS; }              // units eaten a millisecond
  feedAt(c, t = Date.now()) { return t <= c.fedAt ? c.feed : Math.max(0, c.feed - this.feedRate(c) * (t - c.fedAt)); }
  feedLeft(c, t = Date.now()) { return this.feedAt(c, t) / this.feedCap(c); }            // 0 empty .. 1 full
  feedHours(c, t = Date.now()) { const r = this.feedRate(c); return r > 0 ? this.feedAt(c, t) / r / 3600e3 : Infinity; }
  eggPrice(c) { return EGG_PRICE[baseBreed(c.breed)] || 6; }
  henEggPrice(b) { return (EGG_PRICE[baseBreed(b.breed)] || 6) + this.stars(b) * STAR_EGG; }                  // (a coin more for each of her stars)
  // the lays due since each hen last laid (her own times, and a new farm's first egg), oldest first; not yet laid: the
  // farm (main.js) has each hen walk in and lay while it's open, or lays them straight away (layEgg)
  dueLays(now = Date.now()) {
    const out = [];
    for (const b of this.data.birds) {
      if (b.sex !== 'h') continue;
      const from = Math.max(b.laid, b.since, now - CATCH_UP);
      if (from >= now || this.brooding(b.id)) continue;                 // (sitting or raising chicks: no eggs for sale)
      const lk = lookOf(this.coop(b.coop));
      for (let day = dayStart(from); day <= now; day = nextDay(day)) for (const t of lookLays(b.id, day, lk, baseBreed(b.breed) === 'sil')) if (t > from && t <= now) out.push({ hen: b.id, coop: b.coop, t });      // (a Silkie lays one a day, in the afternoon: Silkies are better mums than layers)
      const f = this.data.first;
      if (f && f.hen === b.id && f.t > b.laid && f.t <= now) out.push({ hen: b.id, coop: b.coop, t: f.t, first: true });
      const c = this.coop(b.coop), tr = c && c.treat;      // (a treat from the garden: her extra eggs soon after, if she was there for it)
      if (tr && b.since <= tr.t) for (let k = 0; k < CROPS[tr.crop].eggs; k++) { const t = treatEggAt(tr.t, b.id, k); if (t > from && t <= now) out.push({ hen: b.id, coop: b.coop, t, treat: true }); }
      const xm = this.data.xm;      // (Christmas morning's present: one more egg from each hen soon after, 9 Dec 2026)
      if (xm && b.since <= xm.t && !this.brooding(b.id)) { const t = xmasEggAt(xm.t, b.id); if (t > from && t <= now) out.push({ hen: b.id, coop: b.coop, t, xmas: true }); }
      const fv = c && c.fav;      // (her breed's own feed: one more egg a day while it lasts)
      if (fv) for (let day = dayStart(Math.max(from, fv.t)); day <= now; day = nextDay(day)) { const t = favEggAt(b.id, day); if (t > from && t <= now && t > fv.t && t <= fv.t + FEEDS.ms) out.push({ hen: b.id, coop: b.coop, t, fav: true }); }
    }
    return out.sort((a, b) => a.t - b.t);
  }
  // a lay: the egg goes into her coop's nest if its feeder had food then and the nest has room ('laid'), else not
  // ('hungry', 'full'); either way it's done (null: not a lay that's due)
  layEgg(henId, t, now = Date.now()) {
    const b = this.bird(henId);
    if (!b || b.sex !== 'h' || !(t > b.laid) || t > now) return null;
    const c = this.coop(b.coop); if (!c) return null;
    b.laid = t;
    if (this.data.first && this.data.first.hen === henId && t >= this.data.first.t) this.data.first = null;
    let res = 'laid';
    if (this.brooding(henId)) res = 'brooding';
    else if (this.feedAt(c, t) <= 0) res = 'hungry';
    else if (c.eggs >= NEST_MAX) res = 'full';
    else { c.eggs++; c.bonus = (c.bonus || 0) + this.stars(b, t) * STAR_EGG; c.lt = [...(c.lt || []), t].slice(-c.eggs); }      // (when each egg in the nest was laid: fresh ones earn more)
    this.save();
    return res;
  }
  // ---- broody hens and their chicks
  chickPrice(c) { return CHICK_PRICE[baseBreed(c.breed)] || 20; }
  hatchAt(c) { return c.brood ? c.brood.start + SIT_MS : 0; }
  grownAt(c) { return c.brood ? c.brood.start + SIT_MS + GROW_MS : 0; }
  youngAt(c) { return c.brood ? c.brood.start + SIT_MS + YOUNG_MS : 0; }
  // a brood's youngsters, when they hatch: hen or rooster, and a rating from the parents' experience (a good mum's a little
  // better), with a little luck either way
  kidsOf(c, br) {
    const mum = this.bird(br.hen), dad = this.birdsIn(c.id).find(x => x.sex === 'r');
    const base = 1 + ((mum ? this.stars(mum) : 0) + (dad ? this.stars(dad) : 0)) / 2 + (mum && mum.pers === 'mum' ? 0.4 : 0) + UPGRADE.kids[lookOf(c)];      // (the coop's look: a little either way)
    const rl = RARE_FROM[c.breed], own = BREED_INFO[c.breed] && BREED_INFO[c.breed].rare, chance = RARE.base + RARE.star * ((mum ? this.stars(mum) : 0) + (dad ? this.stars(dad) : 0));
    return Array.from({ length: br.n }, (_, i) => {
      const key = br.hen + '|' + br.start + '|' + i;
      const k = { sex: hash01(key + '|sex') < 0.5 ? 'h' : 'r', stars: Math.max(1, Math.min(5, Math.round(base + hash01(key + '|q') * 1.5 - 0.5))) };
      if (br.care) { if (k.stars >= 5) k.top = true; else k.stars++; }      // (looked after while she sat: a star more; at five already, worth what a sixth would be: 27 Dec 2026)
      if (own) k.rare = c.breed;                                      // (a rare pair's chicks: all their colour)
      else if (rl && hash01(key + '|rare') < chance) k.rare = rl;     // (a rare colour: the luck of the day, more likely with stars)
      return k;
    });
  }
  // rare babies: room for one more of that colour (a rooster and two hens at most: the basket, the ones waiting for your
  // choice, and later their own coop), the ones waiting, and keeping or selling one
  rareCount(line, sex) { const d = this.data; return [...(d.basket || []), ...d.birds, ...(d.rare || [])].filter(b => (b.line || b.breed) === line && b.sex === sex).length; }
  rareRoom(line, sex) { return this.rareCount(line, sex) < (sex === 'r' ? 1 : 2); }
  rareWaiting() { return this.data.rare || []; }
  basket() { return this.data.basket || []; }
  keepRare(id, now = Date.now()) {
    const R = this.data.rare || [], k = R.findIndex(x => x.id === id); if (k < 0) return null;
    const e = R[k], used = new Set([...this.data.birds, ...this.basket()].map(b => b.name));
    const names = (e.sex === 'r' ? ROO_NAMES : HEN_NAMES).filter(n => !used.has(n)), name = names.length ? names[Math.floor(hash01(e.id + '|name') * names.length)] : (e.sex === 'r' ? ROO_NAMES : HEN_NAMES)[0];
    const pers = (e.sex === 'r' ? PERS.filter(x => x !== 'mum') : PERS)[Math.floor(hash01(e.id + '|pers') * (e.sex === 'r' ? 4 : 5))];
    const b = { id: e.id, name, sex: e.sex, breed: e.line, pers, since: now, exp: e.stars * 100 - 100, trust: 0, happy: 0, ros: [0, 0, 0, 0, 0, 0, 0, 0, 0] };      // (her rating as a youngster: her stars to start)
    R.splice(k, 1);
    const home = this.data.coops.find(c => c.breed === e.line);
    if (home) {                                                          // (her colour's coop: straight in, as a coop's own bird)
      const nb = { id: b.id, name: b.name, sex: b.sex, breed: b.breed, pers: b.pers, coop: home.id, since: b.since, exp: b.exp, trust: 0 };
      if (b.sex === 'h') nb.laid = now; nb.happy = 0; nb.ros = b.ros; this.data.birds.push(nb); this.save();
      return { ...nb, home };
    }
    (this.data.basket = this.data.basket || []).push(b);
    this.save();
    return b;
  }
  sellRare(id) {
    const R = this.data.rare || [], k = R.findIndex(x => x.id === id); if (k < 0) return null;
    const e = R[k], coins = rarePrice(e.stars);
    R.splice(k, 1); this.data.coins += coins; this.save();
    return { ...e, coins };
  }
  unseenNews() { return (this.data.news || []).filter(n => !n.seen); }
  seenNews(n) { n.seen = true; this.save(); }
  // ---- a hen on her eggs looked after (27 Dec 2026, Audrey: "when a chicken is broody we can put an action in place from the farmer to
  // take care of the hen and if he does that the baby are born better and worth more money"): once for each brood, any time before they
  // hatch; nothing lost by not doing it. careDue: the coop whose hen is waiting for it
  careDue(c, now = Date.now()) { const br = c && c.brood; return !!(br && !br.hatched && !br.care && this.bird(br.hen) && now < this.hatchAt(c)); }
  careFor(coopId, now = Date.now()) { const c = this.coop(coopId); if (!this.careDue(c, now)) return null; c.brood.care = true; if (!c.brood.said) c.brood.said = 1; this.data.xp += CARE_XP; this.save(); return { hen: c.brood.hen, xp: CARE_XP, n: c.brood.n }; }
  // the card about a brood (sitting, then born) opened by itself the first times only (BROOD_SHOW), then from the little sign over the coop
  broodNew(now = Date.now()) {
    for (const c of this.data.coops) { const br = c.brood; if (!br || !this.bird(br.hen)) continue;
      if (!br.hatched && !br.said && now < this.hatchAt(c) && BROOD_SHOW.sit.some(k => !this.tipSeen(k))) return { coop: c, k: 'sit' }; }
    return null;
  }
  // (29 Dec 2026, Audrey: "one popup per coop is too much just do 1 when the player open the game": all the broods just born, for one card)
  bornNew(now = Date.now()) { return BROOD_SHOW.born.some(k => !this.tipSeen(k)) ? this.data.coops.filter(c => c.brood && c.brood.hatched && c.brood.said !== 2 && this.bird(c.brood.hen) && now < this.youngAt(c)) : []; }
  bornSaid(L) { for (const c of L.slice(1)) if (c.brood && c.brood.hatched) c.brood.said = 2; if (L.length) this.broodSaid(L[0].id); }
  broodSaid(coopId) { const c = this.coop(coopId), br = c && c.brood; if (!br) return; const k = br.hatched ? 'born' : 'sit', was = br.said || 0, now = br.hatched ? 2 : 1; if (was >= now) return; br.said = now; const id = BROOD_SHOW[k].find(x => !this.tipSeen(x)); if (id) this.tipMark(id); else this.save(); }
  brooding(henId) { const b = this.bird(henId), c = b && this.coop(b.coop); return !!(c && c.brood && c.brood.hen === henId); }
  // what's happened since: a hen gone broody, chicks hatched, grown chicks gone to a new farm (their coins in), in order
  broodTick(now = Date.now()) {
    const out = []; let dirty = false;
    for (const c of this.data.coops) {
      if (c.checked < now - CATCH_UP - DAY_MS) { c.checked = now - CATCH_UP - DAY_MS; dirty = true; }        // (away long: from two days back)
      for (let guard = 0; guard < 12; guard++) {
        const br = c.brood;
        if (br) {
          const hatch = br.start + SIT_MS, grown = hatch + GROW_MS, hen = this.bird(br.hen);
          if (!br.hatched && hatch <= now) { br.hatched = true; br.kids = this.kidsOf(c, br); this.data.xp += XPV.hatch; out.push({ type: 'hatch', coop: c.id, hen: br.hen, n: br.n, t: hatch }); dirty = true; continue; }
          if (grown <= now) {
            const kids = (br.kids && br.kids.length === br.n ? br.kids : this.kidsOf(c, br)).map((k, i) => {
              if (!k.rare) return { ...k, coins: kidPrice(this.chickPrice(c), k.stars + (k.top ? 1 : 0)) };
              if (this.rareRoom(k.rare, k.sex)) {                         // (a rare one: yours to keep or sell, when you next look)
                const id = this.id('b');
                (this.data.rare = this.data.rare || []).push({ id, line: k.rare, sex: k.sex, stars: k.stars, coop: c.id, i, mum: br.hen, t: grown });
                return { ...k, coins: 0, wait: id };
              }
              return { ...k, coins: BREED_INFO[c.breed].rare ? Math.round(rarePrice(k.stars) * RARE.bred) : rarePrice(k.stars), full: true };     // (the trio of that colour complete: sold for you; a rare pair's own, for less)
            });
            const coins = kids.reduce((a, k) => a + k.coins, 0), xp = Math.round(kids.reduce((a, k) => a + XPV.chick + XPV.star * k.stars, 0)), dad = this.birdsIn(c.id).find(x => x.sex === 'r');
            this.data.coins += coins; this.data.xp += xp; c.lastBrood = grown; c.brood = null; this.tallyAdd('chicks', kids.length, false);
            if (hen) { hen.laid = Math.max(hen.laid, grown); hen.exp = Math.min(1e7, hen.exp + EXP_MUM); }       // (her lays while she was busy don't come back)
            if (dad) dad.exp = Math.min(1e7, dad.exp + EXP_DAD);
            const news = { type: 'grown', coop: c.id, hen: br.hen, dad: dad ? dad.id : '', kids: kids.map(({ top, ...k }) => k), coins, xp, t: grown, seen: false, ...(br.care ? { care: kids.filter(k => !k.rare).length * CARE_COINS(this.chickPrice(c)) } : {}) };
            this.data.news = [...(this.data.news || []), news].slice(-6);
            out.push({ type: 'sold', coop: c.id, hen: br.hen, n: br.n, coins, t: grown, news }); dirty = true; continue;
          }
          break;
        }
        const t = nextCheck(c.checked);                                   // the next morning's check
        if (t > now) break;
        c.checked = t; dirty = true;
        if (t < now - CATCH_UP || t < c.lastBrood + DAY_MS || t < this.data.made + DAY_MS || this.feedAt(c, t) <= 0) continue;
        const day = dayStart(t);
        for (const h of this.birdsIn(c.id).filter(x => x.sex === 'h')) {
          if (hash01(h.id + '|brood|' + day) >= (h.pers === 'mum' ? BROODY_P.mum : BROODY_P.other) * (BREED_INFO[c.breed] && BREED_INFO[c.breed].rare ? RARE.broody : 1)) continue;      // (a rare pair: less often)
          const n = (h.pers === 'mum' ? 3 : 2) + (hash01(h.id + '|n|' + day) < 0.5 ? 1 : 0);
          c.brood = { hen: h.id, start: t, n, hatched: false }; h.laid = Math.max(h.laid, t);
          out.push({ type: 'broody', coop: c.id, hen: h.id, n, t });
          break;
        }
      }
    }
    if (dirty) this.save();
    return out;
  }
  // how many of a nest's eggs are fresh now (laid within 3 hours)
  freshIn(c, now = Date.now()) { return Math.min(c.eggs || 0, (c.lt || []).filter(t => t <= now && now - t <= FRESH.ms).length); }
  // the words for eggs sold (collect's result): fresh ones say so, with the XP
  soldText(r) {      // (eggs collected: to the pantry, the XP; any that didn't fit: sold)
    const t = !r.kept ? '' : r.fresh ? this.t(r.kept === 1 ? 'eggs_pantry_f1' : 'eggs_pantry_f', { n: r.kept, f: Math.min(r.fresh, r.kept), xp: r.xp }) : this.t(r.kept === 1 ? 'eggs_pantry1' : 'eggs_pantry', { n: r.kept, xp: r.xp });
    return r.sold ? (t ? t + '\n' : '') + this.t('pantry_over', { n: r.sold, e: '🥚', c: r.coins }) : t;      // (the sold ones on a line of their own: 6 Dec 2026, Audrey: "make it clear they are sold")
  }
  // tap the nest: its eggs sold, coins and XP
  collect(coopId, now = Date.now()) {
    const c = this.coop(coopId); if (!c || !c.eggs) return null;
    const n = c.eggs, fresh = this.freshIn(c, now), P = this.pantryBag(), kept = Math.max(0, Math.min(n, this.shelf('eggs') - P.eggs)), sold = n - kept;      // (to the pantry, with what they're worth: sold from there; what doesn't fit is sold now)
    const worth = n * this.eggPrice(c) + Math.min(c.bonus || 0, n * MAX_STARS * STAR_EGG), keptVal = Math.round(worth * kept / n), coins = worth - keptVal, xp = n * XPV.egg + fresh * FRESH.xp;
    P.eggs += kept; P.val += keptVal;
    c.eggs = 0; c.bonus = 0; c.lt = []; this.data.coins += coins; this.data.xp += xp;
    this.tallyAdd('eggs', n, false); this.feteAdd('eggs', n, null, now);
    const done = this.job('eggs', n);
    const newEgg = this.eggFound(c.breed), rare = this.rareRoll(c, n, now);
    return { n, fresh, coins: coins + (rare ? rare.coins : 0), xp: xp + (rare ? rare.xp : 0), done, kept, sold, toOrder: 0, to: [], newEgg, rare };
  }
  // what filling the feeder now would cost, and how much it would get: all of it, what the coins can buy, or (no coins and
  // nothing left in it) a free handful of kitchen scraps, a unit, so the hens can always go on laying
  // ---- the farmer's jobs for the whole farm (2 Dec 2026, Audrey: "add a cuddle all after a certain number of chickens or a
  // certain level. Click on the farmer and select go to cuddle them all or feed them all"; her "from 5 coops"): open from
  // five coops on the farm; the birds waiting for a cuddle; what filling every feeder would take (coop by coop, as one by
  // one would: the wheat field's grain first, then coins)
  farmJobsOpen() { return (this.data.coops || []).length >= FARM_JOBS.coops; }
  cuddleDue() { const out = []; for (const c of this.data.coops || []) for (const b of this.birdsIn(c.id)) if (!(this.happyLeft(b) > 0)) out.push(b); return out; }
  // ---- treats for everyone (13 Dec 2026, Audrey: "Maybe we need a shortcut to feed the treats too"): each coop with birds
  // and no treat today gets one from the pantry: what it has most of (enough for a treat), counted down as it goes, so the
  // quote is what Treat them all really gives (n: coops treated, due: coops without a treat today)
  treatAllQuote(now = Date.now()) {
    const out = { n: 0, due: 0, plan: [] }; if (!this.gardenOpen()) return out;
    const B = { ...this.vegBasket() }, ok = k => Object.hasOwn(CROPS, k) && (B[k] || 0) >= CROPS[k].treat;
    for (const c of this.data.coops) {
      if (!this.birdsIn(c.id).length || this.treatToday(c, now)) continue; out.due++;
      const crop = Object.keys(B).filter(ok).sort((a, b) => Math.floor(B[b] / CROPS[b].treat) - Math.floor(B[a] / CROPS[a].treat) || a.localeCompare(b))[0];
      if (!crop) continue;
      B[crop] -= CROPS[crop].treat; out.plan.push({ id: c.id, crop });
    }
    out.n = out.plan.length; return out;
  }
  treatAll(now = Date.now()) { const Q = this.treatAllQuote(now), done = []; for (const q of Q.plan) { const r = this.giveTreat(q.id, q.crop, now); if (r) done.push({ ...q, ...r }); } return done; }
  feedAllQuote(now = Date.now()) {
    const d = this.data; let grain = d.grain || 0, cost = 0, n = 0;
    for (const c of d.coops || []) {
      if (!this.birdsIn(c.id).length) continue;
      const cap = this.feedCap(c), need = cap - this.feedAt(c, now); if (need < cap * 0.05) continue;
      n++; const g = Math.min(grain, need); grain -= g; cost += Math.ceil((need - g) * FEED_PRICE - 1e-9);
    }
    return { n, cost, short: cost > d.coins };
  }
  fillQuote(c, now = Date.now()) {
    const cap = this.feedCap(c), left = this.feedAt(c, now), need = cap - left;
    if (need < cap * 0.05) return { full: true, cost: 0, buy: 0, left: left / cap };
    const grain = Math.min(this.data.grain || 0, need), cost = Math.ceil((need - grain) * FEED_PRICE - 1e-9);      // (the wheat field's grain first)
    if (this.data.coins >= cost) return { cost, buy: need, grain, left: left / cap };
    const units = Math.floor(this.data.coins / FEED_PRICE);
    if (units + grain >= 1) return { cost: units * FEED_PRICE, buy: units + grain, grain, partial: true, left: left / cap };
    if (left < 1) return { cost: 0, buy: Math.min(need, 1), scraps: true, left: left / cap };
    return { cost: 0, buy: 0, broke: true, left: left / cap };
  }
  fillFeeder(coopId, now = Date.now()) {
    const c = this.coop(coopId); if (!c) return null;
    const q = this.fillQuote(c, now);
    if (q.full || q.broke) return q;
    const cap = this.feedCap(c);
    c.feed = Math.min(cap, this.feedAt(c, now) + q.buy); c.fedAt = now;
    this.data.coins -= q.cost;
    if (q.grain) this.data.grain = Math.max(0, Math.round(((this.data.grain || 0) - q.grain) * 100) / 100);
    q.xp = q.scraps ? 0 : Math.round(XPV.fill * q.buy / cap); this.data.xp += q.xp;
    q.level = c.feed / cap;
    q.done = this.job('feed', 1, now); this.feteAdd('feed', 1, null, now);
    return q;
  }
  // a coop's own feed: its favourite vegetable; what mixing it in would take (state: 'on' while it lasts, 'level' before the
  // level, 'short' without three of them, 'can'); mixed: three from the pantry, three days from now
  favState(c, now = Date.now()) {
    const crop = c ? favOf(c.breed) : null; if (!crop) return null;
    const on = !!(c.fav && now < c.fav.t + FEEDS.ms), have = (this.data.garden && this.data.garden.veg && this.data.garden.veg[crop]) || 0, lv = Math.max(FEEDS.level, cropLevel(crop));
    return { crop, have, need: FEEDS.need, level: lv, left: on ? c.fav.t + FEEDS.ms - now : 0, state: on ? 'on' : this.level < lv || !this.gardenOpen() ? 'level' : have < FEEDS.need ? 'short' : 'can' };
  }
  mixFav(coopId, now = Date.now()) {
    const c = this.coop(coopId), s = this.favState(c, now); if (!s || s.state !== 'can') return null;
    this.vegBasket()[s.crop] -= FEEDS.need; c.fav = { t: Math.round(now), crop: s.crop }; this.save();
    return { crop: s.crop, until: c.fav.t + FEEDS.ms };
  }
  setLang(l) { this.lang = langOk(l); if (this.data) { this.data.lang = this.lang; this.save(); } }
  musicOn() { return !this.data || this.data.music !== false; }
  setMusic(on) { if (!this.data) return; if (on) delete this.data.music; else this.data.music = false; this.save(); }
  soundsOn() { return !this.data || this.data.sounds !== false; }
  setSounds(on) { if (!this.data) return; if (on) delete this.data.sounds; else this.data.sounds = false; this.save(); }
  easyOn() { return !!this.data && this.data.easy === true; }      // (Easier timing, 13 Dec 2026: easy.js; off unless)
  setEasy(on) { if (!this.data) return; if (on) this.data.easy = true; else delete this.data.easy; this.save(); }
  // ---- saving: on the phone, sealed; every load checked
  // the first-time tips: shown already; marked shown; the first one due now (and its names), null
  tipSeen(id) { return !!(this.data && Array.isArray(this.data.tips) && this.data.tips.includes(id)); }
  tipMark(id) { if (!this.data || !TIP_IDS.includes(id)) return; const T = Array.isArray(this.data.tips) ? this.data.tips : (this.data.tips = []); if (!T.includes(id)) T.push(id); this.save(); }
  tipDue() {
    const d = this.data; if (!d) return null;
    for (const id of TIP_IDS) {
      if (this.tipSeen(id)) continue;
      if (id === 'barnnew' && this.barnOpen() && !this.barnBuilt()) return { id, v: { c: BARN.price.toLocaleString(this.locale()) } };
      if (id === 'barn' && this.barnBuilt()) return { id };
      if (id === 'goldegg' && this.level >= HUNT.level && !((d.hunt && d.hunt.n) > 0)) return { id };      // (21 Dec 2026, the QA of the journey: not for a farm that finds them already: its level card said so first)
      if (id === 'rarefish' && d.fish && d.fish.got && Object.keys(d.fish.got).length) return { id };
      if (id === 'tricks') { const b = (d.birds || []).find(x => x.sex === 'h' && x.trust >= TRUST_AT[3]); if (b) return { id, v: { name: b.name } }; }
      if (id === 'apple') { const c = (d.coops || []).find(x => x.ap && x.ap.side), h = c && this.gluttons(c)[0]; if (h) return { id, v: { name: h.name } }; }
      if (id === 'honey' && d.honey) return { id };
      if (id === 'jobs' && this.farmJobsOpen()) return { id, v: { farmer: this.farmerName() } };
      if (id === 'mile' && !Array.isArray(d.learn) && this.milesReady() > 0) return { id };      // (a farm with the assisted tasks: shown there)
    }
    return null;
  }
  // the rating stars: a day played counted (once a day, at the farm's saves); due after a win when REVIEW allows; asked
  reviewDay(now) { if (!this.data) return; const R = this.data.rv || (this.data.rv = { d: 0, k: '', t: 0 }), k = dayKey(now); if (R.k !== k) { R.k = k; R.d = Math.min(9999, (R.d || 0) + 1); } }
  reviewDue(now = Date.now()) { const R = this.data && this.data.rv; return !!R && R.d >= REVIEW.days && (!R.t || now - R.t >= REVIEW.gap); }
  reviewAsked(now = Date.now()) { if (!this.data) return; this.reviewDay(now); this.data.rv.t = now; this.save(); }
  save() {
    if (!this.data || !this.store) return;
    this.reviewDay(Date.now());      // (a new day played: counted for the rating stars)
    // (the milestones' "coins earned": every time the purse has grown since the last save)
    if (this._coins !== undefined && this.data.coins > this._coins) { const T = this.data.tally || (this.data.tally = {}); T.coins = Math.min(1e9, (T.coins || 0) + this.data.coins - this._coins); }
    this._coins = this.data.coins;
    const body = JSON.stringify(this.data);
    try { this.store.setItem(SAVE_KEY, JSON.stringify({ d: this.data, s: seal(body) })); } catch (e) { /* storage full or blocked: the farm goes on */ }
    for (const f of this.listeners) f();
  }
  load() {
    if (!this.store) return null;
    let raw = null;
    try { raw = JSON.parse(this.store.getItem(SAVE_KEY) || 'null'); } catch (e) { raw = null; }
    if (!raw || typeof raw !== 'object') return null;
    const d = checkFarm(raw.d);
    if (!d) return null;
    const sealed = raw.s === seal(JSON.stringify(raw.d));
    // (16 Nov 2026: a farm saved before the garden and the wheat fields had their fixed places: put there, not an edit)
    for (const [k, F] of [['wheat', FIXED.wheat], ['wheat2', FIXED.wheat2], ['garden', FIXED.garden]]) if (raw.d && raw.d[k] && typeof raw.d[k] === 'object') Object.assign(raw.d[k], F);
    if (raw.d && raw.d.fish && typeof raw.d.fish === 'object' && raw.d.fish.worms > FISHING.maxWorms && raw.d.fish.worms <= 999) raw.d.fish.worms = FISHING.maxWorms;      // (17 Nov 2026: a bag from before it held 30 at most: not an edit)
    if (raw.d && typeof raw.d === 'object' && raw.d.road !== 50) {      // (22 Nov 2026: a farm saved on the road of 30 levels, its level numbers moved onto the road of 50 as it was checked: not an edit)
      if (Number.isInteger(raw.d.lvSeen) && raw.d.lvSeen >= 1) raw.d.lvSeen = at30(raw.d.lvSeen);
      const J = raw.d.jobs;
      if (J && typeof J === 'object' && Number.isInteger(J.lv) && J.lv >= 1) { J.lv = at30(J.lv); if (d.jobs && Array.isArray(J.list)) J.list.forEach((r, i) => { const w = d.jobs.list[i]; if (r && typeof r === 'object' && w && r.k === w.k && Number.isInteger(r.n)) { r.n = w.n; if (Number.isInteger(r.got)) r.got = Math.min(r.got, w.n); if (r.paid === true && r.got < w.n) r.paid = w.paid; } }); }      // (a job's target follows its level: only that)
    }
    if (raw.d && typeof raw.d === 'object' && raw.d.skv !== 2) {      // (7 Dec 2026: a farm saved before the new training levels, its hens' points brought onto them as it was checked: not an edit)
      if (Array.isArray(raw.d.birds)) for (const b of raw.d.birds) if (b && b.sk && typeof b.sk === 'object') for (const k of ['d', 'c']) if (Number.isFinite(b.sk[k]) && b.sk[k] > 0) b.sk[k] = skillFromOld(Math.min(FETE.skill.per * (FETE.skill.max - 1), b.sk[k]));
      raw.d.skv = 2;
    }
    this.edited = !sealed || !fits(d, raw.d); this.editedWhy = this.edited ? (sealed ? misfit(d, raw.d) : 'seal') : null;
    for (const c of d.coops) delete c.plot;            // (a farm from before coops could be moved: their place now)
    if (d.fish && 'free' in d.fish) { d.fish.worms = Math.min(FISHING.maxWorms, d.fish.worms + d.fish.free); delete d.fish.free; delete d.fish.day; }      // (from when worms came free each morning: those left kept)
    const cv = d.cv || 0;                              // (a farm from before the coops' looks: its coops are Snug, release 4; from before a breed's: that breed's)
    if (cv < CV) { for (const c of d.coops) if (cv === 0 || (LOOKS_CV[baseBreed(c.breed)] || 0) > cv) c.tier = Math.max(2, c.tier); d.cv = CV; }
    if (this.paidNow) putPaid(d, this.paidNow);       // (bought with real money: Apple's last answer, not the save's note; a trio bought: once the farm is open, applyPaid)
    // (a farm from before the egg collection, 28 Nov 2026, its eggs already collected: its breeds' eggs in the collection,
    // quietly, rather than said one by one as each coop's next eggs are collected)
    if (!raw.d.eg && d.tally && d.tally.eggs > 0 && !d.eg) { const b = [...new Set(d.coops.map(c => baseBreed(c.breed)).filter(k => EGG_LOOK[k]))]; if (b.length) d.eg = { b }; }
    return d;
  }
  wipe() { try { this.store && this.store.removeItem(SAVE_KEY); } catch (e) { /* */ } this.data = null; }
  // the farm code for this farm (as saved on the phone, its seal with it); a pasted one put in its place (the page then
  // opens it again: checked as it loads)
  async farmCode() { this.save(); let raw = null; try { raw = JSON.parse(this.store.getItem(SAVE_KEY) || 'null'); } catch (e) { raw = null; } return makeFarmCode(raw || { d: this.data, s: seal(JSON.stringify(this.data)) }); }
  async loadCode(code) {
    const r = await readFarmCode(code); if (!r || r.old) return r;
    try { this.store.setItem(SAVE_KEY, JSON.stringify(r.raw)); } catch (e) { return null; }
    return r;
  }
  onChange(f) { this.listeners.push(f); }
}
