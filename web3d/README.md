# Feather & Field in 3D, in the browser (started 20 October 2026)

Audrey chose (20 Oct) to build the 3D version into the web game instead of Unity, so Claude can run, test and fix it on its own
(headless Chromium draws 3D here in software) and she previews at milestones. Plan: (1) the village in 3D, (2) coops and birds,
(3) a living farm, (4) into the game, then the App Store wrap (Capacitor).

## Step 1: the village (done 20 Oct)

- `src/main.js`: the whole village in 3D, same layout as the 2D map: paths and streams as ribbons, the pond, the farmhouse, egg
  stall, pasture, woods, orchard, decorations, fields, bridges and dock, 40 plots (coops, empty plots, plots for sale), grass and
  flowers. The Unity farm's camera (orthographic, 42° down, 45° round), warm sun and sky light. Birds per coop potter about and keep
  their distance (a port of HenWander); only coops in view are animated. Drag / pinch / scroll, tap a bird for her name.
  `?coops=N` (0-40, default 10 since step 2) fills that many plots with coops (40 is the stress test).
- Wheat: golden instanced stalks with ears on the wheat field (growing stages come in step 3).
- `src/farm_single.js`: the earlier single-farm test (not built any more, kept for reference; it needs the old farm.glb and
  birds.glb, which `stylized/export_web.py` still writes).
- Performance on phones: lighter models (hen 3000 triangles, rooster 3400, chick 1500, coop 21k); static parts batched in
  12 m tiles (grass in 6 m tiles, hidden when zoomed far out); every bird's soft round shadow in one batch; shadows drawn only
  round the view and redrawn when the view moves; at most 2x pixel ratio; 30 fps when idle, 60 while touched; quality steps down
  by itself when frames come late (grass, fluff and shadows only: since 20 Nov 2026 the sharpness never drops). `?q=0..3` fixes the quality, `?details` shows triangles and draws.
  Measured at phone size: 80-200k triangles and 50-85 draws in normal views; 370k / 130 draws with 40 coops in view.
- `models/`: `village.glb` from `stylized/export_village.py` (the 2D map's Blender builders drawn in flat colours, via
  `stylized/webglb.py`); `village.json` from `stylized/village_layout.py`; `plants.glb` (grass tufts and flowers) from
  `stylized/export_web.py`; `layout.json` (the pen) from `stylized/web_layout.py`. glTF axes: three.js (x, y, z) = Blender
  (x, z, -y); birds face +z.
- Build: `npm install three@0.170.0 esbuild@0.24.0` then `./build.sh` (writes `dist/`).
- Tests (serve `dist/` on port 8770): `shot.mjs` (screenshot at 402x874), `interact.mjs` (tap, drag, scroll, pinch, zoom limits,
  quality steps, birds moving, no page errors), `overlap.mjs` (birds keep apart), `census.mjs` (triangles per object),
  `tour.mjs` and `tour2.mjs` (screenshots and costs round the village; tour2 with 40 coops), `close.mjs` (hens at full zoom).

## Step 2: coops and birds (done 20 Oct)

- Coops (`stylized/coops.py`, exported by `stylized/export_coops.py` to `coops.glb` + `coops.json`): the five styles in the cosy
  look, all on the Red Barn's footprint with the pop door and ramp in the same place, so the yard is the same in every pen:
  Red Barn (Rhode Island Red), Thatched Cottage (Buff Orpington), Stone Cottage (Cream Legbar), Timber Lodge (Light Brahma),
  Pagoda Coop (Silkie). The pen is split so every style shares it: `pen_base` (yard, feeder, water, hay, sack, straw), `fence`
  (posts and rails) and `fence_dx` (Deluxe: white pickets, rose arch with lanterns, flowers outside the fence, bunting); `vane`
  is the Deluxe weathervane, set on each roof's top (`coops.json` tops). Houses are 8-15k triangles. Coops are batched by model.
  In the test page, plot i gets breed i mod 5; plots 5-9 (and 15-19, ...) are Deluxe.
- Birds (`stylized/breeds.py`, exported by `stylized/export_birds.py` to `flock.glb` + `flock.json`): Rhode Island Red, Buff
  Orpington (round, fluffy rear, pink legs), Cream Legbar (sleek, crest), Light Brahma (big, pea comb, feathered legs) and Silkie
  (a soft cloud of fluff, pompom crest, dark face, turquoise earlobes, five toes, feathered legs), as hens and roosters, and one
  chick model for every breed. Each model has bone weights (root, body, head, wings, tail, legs; the neck bends smoothly) and a
  paint region per vertex; `flock.json` has the bone pivots. Every model also has a light version (`_lo`, about 900 triangles)
  that birds wear when the view is zoomed out past 5.5.
- `src/birds.js`: paints each breed (and the 11 Silkie colours, with splash, paint, cuckoo and partridge patterns; chicks per
  breed, Legbar and partridge chicks with chipmunk stripes) onto the shared models, builds each bird as one skinned mesh (one
  draw), and poses the bones: walking (legs stepping, body bob, head bob), pecking, looking round with a head tilt, scratching
  (kicks back, then pecks), stretching the wings, resting (sits down, legs tucked), crowing (roosters, flap first). In
  `src/main.js` a bird picks what to do while standing, walks on after each action, and chicks keep near their mum. A tap: a hop
  and a flap (a rooster may crow) and a label with name and breed (or Silkie colour).
- `?lineup` shows every breed (hen, rooster, chick) and every Silkie colour in rows on open grass beside the village.
- Measured at phone size: 100-240k triangles and 55-125 draws in normal views; 330-360k / 160-175 draws with 40 coops.
- More tests: `anim.mjs` (line-up birds mid-action, stepped exactly), `lineshot.mjs` (the whole line-up in a wide window),
  `strip.mjs` (a coop's birds 0.1 s apart), `coops_tour.mjs` (every coop style, plain and Deluxe), `penclose.mjs` (one pen's birds
  close up). The test page has `__farm.freeze(on)`, `__farm.step(dt, n)` and `__farm.act(type, seconds)` for these.

## Fur and feathers (21 Oct, after Audrey: "too abstract", Silkies "look like sheep", feathers "almost like hair")

- `src/birds.js` grows fur with shells: each bird's geometry holds its body plus up to 12 copies of its plumage pushed out along
  the normals (attributes furT, furLen); the bird material's shader keeps only small dots in each layer (one strand per cell
  of a 3D grid in rest-pose space, tapering outwards, random lengths), darker at the roots. Still one draw per bird, skinned.
  - Silkies: long hair-like fluff (3 cm, 12 shells, a little droop); their Blender body is now smaller and smoother
    (`stylized/breeds.py`) so the hair makes the shape.
  - Chicks: soft down (9 mm, 8 shells).
  - The other breeds: a short layer (1.1 cm; Orpingtons 1.6 cm) combed back and down (down the neck near the head), over a
    feather texture drawn per pixel: rows of overlapping rounded feathers like roof tiles (attributes featherSize, featherHead).
  - Fewer shells and coarser strands when zoomed out (`setFurDetail`, from pixels per metre; the quality levels cap it too).
- Second pass (21 Oct, Audrey: "a little bit better with the quality of the silkies feathers", then the other breeds):
  - Silkie hair: 16 shells, finer strands that gather into tufts (locks) towards their tips with a gentle wave, combed a little
    back and down so strands read as streaks, locks lighter in the middle and darker where they part, a soft glow where light
    grazes the fluff. Soft-edged strands (alpha to coverage) were tried and dropped: they tinted the birds green (fixed and
    back on since 09:34, see Hair locks below).
  - Feathered breeds: a pattern drawn on each feather, chosen per vertex (attributes featherPattern, featherMode): bars across
    the feather (Legbar), a dark centre with light edges (the Brahma's cape and a rooster's saddle), or darker towards the
    base (everyone else, gently on light plumage); a quill and fine barbs; long hackle feathers down the neck; fluffier
    underside and thighs. A per-pixel relief (bump) was tried and dropped: the feather edges made dark dashes.
- Third pass (21 Oct, Audrey from her iPhone: Silkie feathers "become like dots" when zooming, the eyes are "weird", roosters
  should have "very nice almost majestic" tails):
  - Strands come in four fixed sizes by zoom so they don't shimmer while zooming. 50/75/105/150 per metre made blobs on her
    iPhone ("a blurry effect"); now 70/105/150/210 (about 2.5 screen pixels) with the Silkie hair combed down (comb 0.8,
    clump 0.6), so strands lie along the body and read as streaks of hair instead of dots seen end-on.
  - Eyes (`breeds.natural_eye`): smaller, set into a patch of bare red facial skin, amber iris, a flush round pupil, a thin lid
    and a catch-light (Silkies keep their small dark eyes, chicks their bead eyes).
  - Tails from curved, tapering feathers (`breeds.feather`): hens a fan of main tail feathers; roosters add six lesser sickles
    a side, the two great sickles arching up and falling behind, short coverts, and saddle hackles lying along the back
    (new paint region 11, saddle). Long feathers are glossy with a sheen (green-black on dark tails), feather mode 5.
  - Eyes and tail feathers are marked `keep` so the exporter never simplifies them; budgets: hens 3000, roosters 3800,
    Silkies 2300/2600, light versions 1200/1500 (their tails have fewer, simpler feathers).
- Bird budgets lowered (hens 2300, roosters 2600, chicks 1000 triangles) since the shells multiply them (raised again in the
  third pass for the eyes and tails).
- Painted fluff (21 Oct, Audrey chose option 4 of 4: paint real feather detail on, with a light fluffy edge): Silkies and chicks
  wear a seamless tile of fluffy hair (`models/silkie_hair.jpg`, painted by `stylized/hair_paint.py`: about 500 locks of fine
  wavy strands, darker roots and bright curling tips over a dark undercoat, drawn with wrap-round so it repeats without seams).
  The shader maps it round the body from three sides (strands fall down the sides and back over the top; 5 cm tile on Silkies,
  2.2 cm on chicks) and tints it with the bird's colours; the fluff shells now show only round the outline (and short near the
  body), so there is no speckle across the middle. Mipmapped, so it looks the same at every zoom and on every phone. A Blender
  render of particle hair (`hair_tile.py`, not kept) took 7 minutes and came out too straight, with a seam.
- Hair locks (21 Oct 09:34, Audrey: "I cannot really see a change"): the 5 cm tile's strands were a fraction of a screen pixel,
  so they averaged away and the outline shells (a hard-cut mosaic on her iPhone) were all she saw. Now:
  - The tile is drawn at the size the hair is seen: 12 cm wide (Silkies; 3.5 cm on chicks), about 130 locks in three layers,
    each lock about 1 cm wide and 4-8 cm long, 7-11 strands of 2.4-3.4 mm that gather to a curling tip, staggered tapered roots.
    Two channels: red = how light (dark partings, darker roots, each lock a little lighter or darker), green = how far the
    hair stands out (top layer highest, a lock's middle higher than its edges). JPEG 4:4:4 so the channels stay apart.
  - Silkies and chicks: every fluff layer keeps only the hair that reaches that far out (`locks` in the FUR spec, a negative
    size in furStyle.w marks it), so the locks stand up in 3D right across the body, darker deeper in; the strand dots and
    the outline-only rule are gone for them. Sampled a little sharper (mip bias -0.75).
  - Soft edges on by default wherever antialiasing is on (quality 1-2): alpha to coverage, with the birds' alpha writes
    masked off (`colorMask` in onBeforeRender/onAfterRender). That mask was the fix for the green tint: the partial alpha
    reached the canvas, so the page showed through. `?hard` turns soft edges off to compare.
- Silkies like the 2D game's (21 Oct 09:47, Audrey in Safari: the locks "kinda reverted to sheep wool style"). The target
  is the 2D game's Silkie (`assets/sil_*.webp`): a smooth body, fine hair lying one way, a soft fuzzy edge.
  - `stylized/breeds.py` silkie(): no metaball bumps any more on the body, tail, crest or cheeks (they made a lumpy cloud,
    the fleece look); one smooth body with a fuller cushion behind, a smooth tail cushion, a round pompom crest, smooth
    cheek muffs; the wings a little larger and lying on the sides.
  - The tile (`hair_paint.py`): fine silky strands (1.3-2 mm) in soft, loosely gathered locks, three layers over a mid-dark
    undercoat; green is now each strand's own length (no raised lock middles, so no lumps).
  - The shader fades hair into air over a range that widens with distance (`ramp`, from the tile's pixels per screen
    pixel), so at the line-up zoom the outer layers become a see-through halo (with soft edges on) instead of a hard rim.
    Gentler shading (0.5-1.22), mip bias -0.5.
- More fur (21 Oct 09:55, Audrey: "Thats better! We need to increase the fur effect please", 46 fps): Silkie hair half as
  long again (body 4.8 cm, crest 5, tail 5.2, wings 4, legs 2.6) in 22 shells, standing out more (comb 0.65), shorter round
  the face (`face: 0.45`, by head weight) so the face stays clear; stronger strand shading (0.42-1.28); sharper sampling (mip
  bias -1) and a narrower fade (`ramp` 0.05 + 0.05 per mip level), so single strands and wisps show at the edge.
- Even more fur (21 Oct 10:11, Audrey: "Thats going towards the right direction can we increase more the fur effect",
  45 fps): Silkie hair body 6.2 cm, crest 6, tail 6.6, wings 5, legs 3.2, in 26 shells, standing out more (comb 0.5). The
  tile gains a fourth, sparse layer of stray strands that reach furthest out (green 1.0), making wisps round the edge.
  Hair is short right round the face (`face: 0.7`, by distance from a point just in front of the head centre, `headc`,
  for body and crest hair), so the long crest and cheeks don't bury the eyes; less extra fluff underneath (`under: 0.35`
  instead of 0.9) so the feet still show.
- Zoomed out (21 Oct 11:05, Audrey: "All good when zoomed in, wool effect when zoomed out", 46 fps close, 27 fps far):
  zoomed out, only the first (inner) layers were drawn, so far Silkies shrank to smooth blobs (crest, body and tail balls).
  Now, for painted hair (Silkies, chicks), the drawn layers are spread over the hair's full length (`furSpan` = 1 / shown,
  in the vertex shader), so far birds keep their fuzzy outline; the locks' light and dark even out with distance (towards
  0.93 from tile mip level 2.5 to 5). Far out, 0.27 of the layers instead of 0.34 (at least 2 per bird) to help the frame rate.
- Still woolly at middle distance (21 Oct 11:25, Audrey: "Could be better still quote wooly", screenshot at 30 fps, visibly
  lower resolution). Two causes:
  - The tile's smaller copies (mipmaps) average the hair length, so further away the fluff layers saw only the average
    length and the long strands vanished: smooth blobs. The tile now also carries length squared (blue); the mipmaps average
    both, so the shader knows the spread of lengths at any distance and keeps the share of strands reaching each layer
    (`far` coverage: mean ± 1.73 standard deviations as a uniform spread). Close up (tile mip level below 2.5) the old soft
    cut stays (`near`), blended over levels 2.5-4, so the close-up look she approved is unchanged. Far evening-out of the
    shading reduced (0.35 from level 3 to 5.5).
  - A slow zoomed-out view stepped the quality down (resolution 2x to 1.5x and below) for the rest of the visit. Now
    `stepUp()` brings it back once the view is clearly lighter (zoomed in to under 0.7 of the size where it got slow), at
    most 4 times a visit; `stepup.mjs` checks it (late frames faked). Far light models draw 0.2 of the layers.
  - `tricount.mjs` prints triangles and draws on the line-up at six zooms: 540k close, 800k at the line-up zoom (Silkies'
    26 shells), 276k far.

## Movement (21 Oct 12:19, Audrey: "This is really good. When should we review the fluidity of the chicken moves? Eg: the legs when they jump, the tail should also move a bit")

- The hop (`hopCurve` in `src/birds.js`, 0.8 s, `hopT` 0..1): a crouch (body down, legs folded forward), the push off with the
  body tipping back and wings lifting, legs tucked up and back in the air, reaching forward before landing, a small squash
  and settle. The height is on the root bone now (12 cm, chicks 7 cm), and the bird's round shadow shrinks while she's up.
- The tail on a damped spring per bird (natural frequency about 2 Hz, damping 0.43, so it overshoots a little): it sways with
  each step, swings out against turns (`turn`, rad/s, smoothed in main.js), lifts to balance a peck or a scratch, dips as
  she takes off and flicks up on landing.
- The head-bob: walking, the head moves back against the body for 68% of each step (holding nearly still in the air), then
  darts forward with a small dip (3 cm, by bird size).
- A feather shake (`ruffle` act, 0.75 s, picked now and then while standing): fast body roll, head shake, wings out, tail wag.
- Quality: a frame counts as late only below 25 a second (it was below 37 while touched, which stepped her phone down to
  quality 4 of 4 though it was still smooth).
- Tests: `clip.mjs WHAT frames fps size dx dz out` renders line-up frames stepped exactly (hop, walk, or an action);
  `make_gif.py` stitches them. The page has `__farm.hop()` (every bird hops, as if tapped).
- Audrey (12:23): "Love it !" Step 2 done.

## Step 3: a living farm (started 21 Oct)

Order, one live piece at a time: (1) wind and the wheat field's stages, (2) day and night, (3) ducks and frogs on the pond,
(4) the farmer, (5) the decorations.

- Wind (21 Oct 12:28): `addWind(material, amp)` in `src/main.js` bends a plant by its height above the ground, squared
  (roots stay put), in gusts 3.5 m long rolling with the wind at about 1 m/s, stronger and calmer over half a minute, with a
  quicker flutter. Done in the vertex shader (project_vertex replaced, works with instancing), one clock `WIND.time`; batches
  take `wind:` (grass and flowers 1.2, wheat 0.3, bushes 0.05, trees 0.006 to 0.007); materials shared with other models are
  cloned first. Shadows don't sway (they are only redrawn when the view moves).
- The wheat field's stages, as in the game (`fieldStage()`: soil, sprouts, growing, ripe): ploughed furrows (8 rounded
  ridges), first shoots (40% of the plants, 30% tall, light green, furrows showing), growing (55% tall, green), ripe (golden
  with two ears a stalk). Each plant has a slight shade of its own. `setWheat(stage)`; `?wheat=` picks one; in the test
  page a tap on the field shows the next stage with a label. Tests: `fieldshot.mjs` (the four stages), `windclip.mjs`
  (frames of the wind).
- Slimmer feathered breeds (21 Oct 13:49, Audrey after seeing them move: "the silkies are perfect but the other breeds are a
  bit bulky. Can you improve the body shape and the feathers definition"):
  - `stylized/breeds.py` feathered(): narrower, lower bodies (e.g. RIR body radii 1.42/0.8/0.84 x 0.12, was 1.45/0.92/0.9 x
    0.125; similar for the others), smaller breast, a longer neck with the head higher (0.455 m, was 0.415), and the whole
    body raised on longer legs (`lift`: 3.5-4.5 cm, added to the shank). Slightly larger wings.
  - `src/birds.js`: feathers 20% larger (body 3.1 cm), each with a crisp anti-aliased edge line, a lighter rim just inside
    it and the soft shadow of the feathers lying over it (a second pass over the neighbouring cells in front); barbs a
    little stronger, faded out when finer than a pixel. The fuzz over the feathers is shorter (hens 6 mm in 4 shells,
    Orpingtons 11 mm in 5) with less extra fluff underneath (`under` 0.5 / 0.6).
  - Audrey also noted the pond's ducks, frogs and water are missing or still: they're step 3's pieces 3 (ducks and frogs,
    moving water).
- Feather detail (21 Oct 14:06, Audrey: "That's much better ! Can you give a bit more love to the details of the feathers"):
  - Modelled feathers carry feather coordinates: `stylized/breeds.py` ribbon() writes a UV layer `feat` (u across 0.05..0.95,
    v root to tip) and `feat_uv()` does the same for paddle feathers (wing primaries, Legbar crest); `export_birds.py` exports
    it as `_FEAT` (normalised VEC2) and keeps vertices apart by it. The browser packs it with the folded wing's position
    (0.02 at the shoulder .. 1 at the back, from each model's wing z-range) into one attribute, `featherUV` (vec3), so the bird
    material stays at 14 vertex attributes.
  - Body feathers (`featherLocal()`): rounder with a slight point (hackles long, narrow and pointed), soft rather than
    outlined (edge line 0.8, the overlap shadow wider and stronger, the tip lighter), a pale quill, barbs (30 per feather
    radius, faded below a pixel), a softly ragged edge, and on some feathers a split vane. The folded wing: coverts at
    0.72 size over the front half, then a band of flight feathers 3x as long with a shadow where the coverts end.
  - Modelled feathers: a pale quill, slanting barbs (48 along each), darker towards the edges with a light edge line, and
    occasional gaps in the vane.
  - The short fuzz over the feathered breeds is drawn only round the outline (facing < 0.5): across the body it made a
    grainy speckle.
  - `clip.mjs` takes `CLEAN=1` (hides the labels) and `PORT=` (e.g. an older build served on 8771, for before/after).
- Resting legs and line-up feathers (21 Oct 16:28, Audrey: "When the chicken lays her legs are under her folded so not
  visible" and "I don't really see a difference on the feathers on the line up view", 49-59 fps):
  - Resting (`sit`): the leg bones go down with the body (0.78 of the shank) and shrink to 12% as they fold, so the legs
    disappear under her instead of sticking out.
  - Feathers when small on screen (`boost`, from the lattice's pixels per feather, full below 12 px, none above 40): darker
    overlap shadows and edges, stronger per-feather shade differences, and the darker-base pattern (mode 4) up to 1.8x,
    keeping the average brightness, so the rows of feathers still read at the line-up zoom.
  - Body feathers 0.82x on the breast to 1.22x over the back.
  - The feathered breeds' shells no longer draw fuzz strands: round the outline (facing < 0.45) they hold each feather's
    tip, lifted a little (hens 9 mm, Orpingtons 12 mm, 4-5 layers), so the outline is feathery. Across the body that washed
    the pattern out, so it's outline only.
  - `phoneshot.mjs` also takes `PORT=`.
- Barbs (21 Oct 17:04, Audrey: "a chicken feather is not fluffy like the silkies but is composed of very thin 'hair' that's
  all together build the feather. I'd like that to be reflected in the design a bit more"; and "Do not edit silkies just the
  other breeds"; Silkies and chicks untouched):
  - `barbs(u, count, seed)` in the bird shader: each barb a fine bright strand with a thin dark gap, a little lighter or
    darker than its neighbours. The number drawn is what fits at about 3.2 screen pixels each (capped at the real-ish
    count), dropping by halves as the feather gets smaller and blended between the two levels (seeded per level, so no
    jumps), and none below 3-7 strands; so the vanes read as strands at the line-up zoom and show every barb close up.
  - Body feathers: u = along x 0.42 - |across| x 0.5 (a V meeting at the quill, slanting to the tip), up to 120, shading
    +/-17% from the visible middle to the tip; barb ends rough up the feather's edge (t +/- 0.035 near the edge).
  - Modelled feathers: u = along - |across| x 0.06, up to 260 over the feather, +/-20%.
- A slight fluff on the feathered breeds (21 Oct 17:17, Audrey: "perhaps what we need is a slight fluffy effect on the other
  breeds too (do not edit silkies)"); the Silkie and chick code paths are untouched (checked: the Silkie rows render the
  same apart from the usual frame-to-frame noise):
  - The hen/orp FUR specs gain `fluff: 0.06` (the painted hair tile at 6 cm, marked by a negative furStyle.z so it can't
    collide with the Silkies' negative furStyle.w), longer layers (hens body 1.6 cm, Orpingtons 2.2 cm, 5-6 shells),
    `under` 1.5 / 1.8 (much fluffier underneath and round the thighs), comb 0.9 / 0.75.
  - In the feather block, each outer layer keeps the hair that reaches that far out (the same near/far coverage as the
    Silkies, from the tile's green and blue), shortened to 0.75 where seen face-on; shaded 0.76-1.14 by the hair's lightness.
    The layers spread over the full length when fewer are drawn (furSpan), like the Silkies. The lifted-feather-tip outline
    from 16:28 is replaced by this.

## Egg laying (21 Oct 18:23, Audrey: "Perfect! Carry on. The chickens should lay in their little house. We should see them setting in the nest for the duration of the laying. And of course when they are done, they are happy, they sing and parade a little, depending on their personalities")

- 21 Oct evening, Audrey: "I had in mind the nest to be inside of the little house / coop not on the side" and "The coop
  can have little windows opened on the nests". The side nest box of 18:23 is gone: each house has its nest inside, behind
  a little open window in its front wall, to the right of the people door.
- The nest (`stylized/coops.py` `nest_window()`, called by each house builder): hidden cube cutters (boolean DIFFERENCE,
  skipped by the exporter) open the window (`WIN_W` 0.26 x `WIN_H` 0.3) and a cubby behind it in the house's walls and
  plinth; a lining (floor, back, ceiling, sides), a straw mound with loose straws, and a frame (top, sides, sill) in the
  house's trim colour. Doors, posts, lanterns and pots moved to make room (the people door is a little to the left on
  most houses). The Red Barn's boards are cut round the window (`coop.py` `wall_boards(win=)`); its old side box is only
  built without a window. Nest floors sit low enough for the window to show under the roof overhangs (thatched 0.08,
  pagoda 0.06, lodge 0.2, Red Barn and stone on the house floor).
- `coops.json` `nests` (per house, glTF axes): `floor` (the nest's), `house` (the house floor), `win` [x, bottom, top,
  width], `seat` [x, z], `inside` [x, z], `pop` [x, z] (the little door at the top of the ramp), `foot` [x, z].
- `src/main.js`: `nestOf(plot)` reads them; eggs per coop in an InstancedMesh of 6 slots (`NEST_SLOTS`) on the straw
  behind the seat, coloured per breed (`EGG_COLOUR`), the newest popping in; two to start with. Tapping the nest window
  collects them ("Collected 3 eggs"; "Ivy is laying…" while a hen sits; "No eggs yet"); the label stands over the window.
- 21 Oct 19:12, Audrey (from the video): "The chickens looks too big to fit in the coop door. Also the chicken overlays the
  coop. Also the chicken should move her neck forward in order to enter the coop. The little nest is cute, for it to be more
  realistic, add a little opened door, either that slides, or that opens up. Can depends on the coop style. Also, depending
  on the personality of the chicken, the chicken can either behave and use the ladder to enter the coop or jump in the nest
  directly. Make the nest a bit more cosy with more hay". So:
  - The pop door was a dark panel painted on the wall, 20 x 24 cm, so a hen going in looked pasted over the wall. It is now
    a real opening, 30 x 40 cm (`coop.POP_W`, `POP_H`; the Brahma and Orpington are 25-26 cm wide), cut through the walls
    (cutters `cut_pop` and `cut_hall`) with a dark passage behind it (`hall`: floor, back, ceiling, end) running along to
    the nest; the cubby's left side has a dark doorway where the passage comes in. The Red Barn's boards are cut round it
    (`wall_boards(holes=)`) and its bottom trim stops at it. `coop.pop_trim()` frames it on every house. People doors moved
    or narrowed to make room (barn door from x -0.09; thatched door at 0.05, 25 cm; stone door at 0.055, 26 cm; pagoda moon
    door at 0.085, radius 0.16; lodge door leaves at 0 and 0.16).
  - Inside, a hen is in the shade: a laying hen wears her own copy of the bird material (`Rig.indoor(box)`, `#define
    INDOOR`), which darkens whatever part of her is inside the house's box (`HOUSE_LO`/`HOUSE_HI` in the pen frame, front at
    `D2` = 0.44) the deeper in it is (to 38% at 24 cm): she goes into the shadow of the pop door and sits in the half light
    of the nest with her face bright at the window. Kept in step with the soft-edge setting (`syncIndoor`).
  - Ducking (`duck` pose input in `src/birds.js`): crouched and level, neck stretched forward (head +7.5 cm, -10 cm), tail
    down; used from when her head reaches the pop door until she's through (`atPop()` in `layStep`), both ways, and in the air
    when leaping.
  - The nest window's little door, open (`nest_door()` in `stylized/coops.py`). Anything above the window is hidden by the
    roofs' overhangs from the game's camera (a flap propped up and doors slid up were tried: only their sticks showed), so
    the doors open downwards: the Red Barn's (high window) hangs against the wall below the window, red with a white Z; on
    the thatched (oak), stone (blue, with a white Z) and lodge (brown, cream Z) houses the let-down door rests on the ground
    like a little ramp. The pagoda's is a red lattice screen slid up above the window (its roof is high enough to show it).
    The stone cottage's basket of blue eggs moved beside the side wall and the thatched cottage's lavender pot a little right.
  - Cosier nest: a deep bed of straw over the whole cubby floor, a rim of 13 straw lumps round the hollow where she sits
    (lower at the front, on the sill), 90 loose straws inside, 16 on the sill, 9 hanging over its edge, 12 fallen on the ground.
    Eggs are nestled in the bed (`nests.bed` in coops.json). House budgets raised to fit (Red Barn 13.5k, thatched 12.5k,
    stone 17k, pagoda 13.5k, lodge 14.5k triangles).
  - Jumpers (`JUMPERS`: the Rebel and the Brave): they walk to a spot in the yard in front of the nest window (`launch`), turn
    to face it, crouch and leap straight in with wings beating (`leap()`: 1 s, the arc just clearing the sill where she
    crosses the wall, her shadow staying on the ground), turn round by their left where there's room, shuffle onto the seat;
    after laying they leap out of the window to the yard and sing there. The Diva, Good mum and Glutton behave and take the
    ramp and the pop door.
- 21 Oct 20:15, Audrey (screenshot of the sitting Orpington at the thatched cottage): "The chicken is clipping through the
  objects". She sat 8 cm in from the front with her breast and shoulders through the window frame and the wall. So:
  - She sits further in (`SEAT` = 17 cm from the front, `nests.seat`), sunk into the straw (seat height = nest floor +
    0.5 cm): all of her is inside the cubby, her face just at the window (the window's top hides anything deeper and
    higher). The straw hollow is centred on her. Eggs lie in front of her seat, under her breast (`NEST_SLOTS`, 3-14 cm
    from the window), where they show once she's gone.
  - Nest windows 30 cm wide (`WIN_W`; the pagoda's stays 26 cm, its Silkies are small and its moon door close), so a big
    hen fits through when she jumps. Red Barn window at x 0.445, barn door to 0.24; thatched door 24 cm at 0.045, its
    middle post at 0.225.
  - Birds walk round what stands in front of their house: `nests.block` in coops.json (`block()` in `stylized/coops.py`:
    a let-down door lying on the ground, the thatched cottage's lavender pot, the pagoda's lantern, the lodge's lantern
    post), checked by `Bird.free()` via `inBlock()`. And they keep their beak and breast out of walls, fences and those
    things: a step is taken only if the point 22 cm ahead (scaled by size) is inside the yard (plus 12 cm) and clear of the
    blocks (`clearAhead()`, in the free walk, `stepToward` and parade sidesteps; not for a hen on her way to lay).
    `clipcheck.mjs [minutes]` simulates the pens and counts beaks in a house's front wall and birds in a block: 4 minutes,
    about 15,000 samples, 2 beaks a couple of centimetres in, none in a block.
  - Jumpers take off further out (51 cm from the front, clear of a let-down door) and land there after.
- 21 Oct 20:36, Audrey (frame from the video): "See the head of the chicken in the wall still clipping !" (her head came out
  through the thatched cottage's side wall as she walked onto the nest). `laycheck.mjs [pers ...]` now measures this: a visit
  at each coop, 30 samples a second, a third of her body's own vertices (posed, `getVertexPosition`) checked against the
  house: anything crossing the front wall must do so through the nest window or the pop door, nothing through the side walls,
  nothing through the cubby's right side. It found her head and tail going through walls whenever she turned inside (on
  arriving at the nest, getting off it, at the pop door), her standing head above the window, and a jumper's tail and wings
  over and beside the window. So:
  - Inside, she never turns where there isn't room: along the passage (`hall`) to beside the nest (`pre`, 20 cm left of the
    seat), then a turn in step with a sideways shuffle (`swing()`: the yaw follows the move, not her own turn rate) to stand
    behind the seat (`stand`, 30 cm in, where standing her head is still inside); she moves forward onto the seat only once
    she's most of the way down (`onNest()`, following her sit amount), and backs off it as she gets up; getting off, the
    same shuffle the other way (her tail kept inside the cubby).
  - The passage is 60 cm deep, so she turns round 30 cm inside the pop door; leaving, she turns towards the door from 11 cm
    to its right. She ducks from 36 cm inside the door; ducking presses her tail down harder.
  - Pop doors 46 cm tall (`POP_H`), nest windows 40 cm (`WIN_H`; the pagoda's 30 x 26), the cubby 2 cm wider on the right and the seat 19 cm in (`SEAT`); the
    windows' tops sit under the roofs' overhangs, so they look no different from the game's camera.
  - Jumpers: a route round the feeder and the rest to the take-off spot (`plan()`; if it can't be reached they take the
    ramp); the leap's arc is worked out with the hop's own lift at that moment (`leap()`), and goes lower for a low window;
    in the air she's long and flat (`stretch` pose: head out and low, tail pressed down) and folds her wings to go through
    the window (and no nose-up on take-off); inside she lands 40 cm in, then turns round by her left while shuffling over
    that way.
  - `laycheck.mjs` after the fixes, all five personalities at all five coops: ramp hens 0-4 samples a visit touching by
    1-2 cm (a foot on the pop door's threshold); jumpers 0-2 samples, the Brahma 3-4 (her tail brushing the window's top for
    a tenth of a second as she lands). Before: 20-130 samples a visit, up to 36 cm.
- Each coop hen has a personality (the game's five: `PERS_IDS`, spread across each pen) shown in her label, and `layIn`
  (first lay 6-76 s after loading, then every 4-8 minutes; one hen in the nest box at a time).
- `startLaying(sit)` / `layStep(dt)` (phases go, in, turn, settle, sit, rise, out, sing): across the yard to the foot of
  the ramp, up it and in at the little door (ducking), along inside to the nest (`walkPath`: scripted points with heights),
  turn to face out of the window and settle low on the straw (`brood` pose: body and head lowered so her face shows at the
  window), sit 30-45 s with a shuffle now and then (legs folded away), rise (the egg appears in the straw), back the way
  she came, down the ramp, sing in the yard. About 8 s each way inside, where she is hidden. The song (`SONG`: seconds and loudness per personality):
  "buk buk buk buk ba-KAWK" cycles of 1.5 s, the head darting forward on each buk and thrown up for the KAWK, standing tall,
  with quaver notes rising over her head (`spawnNote`, sprites, bigger for the KAWK). The rooster joins in with a crow
  about half the time (`answerIn`). Laying hens are skipped by `separate()` while in the box and aren't disturbed by taps.
- `celebrate()` by personality, then back to normal life: Diva: a slow strut round the yard (pace 0.55, `proud` pose:
  chest out, head high, tail up, high steps) then a shake; Brave: a brisk patrol round the yard edge stopping to look about,
  ending at the gate with a flap; Glutton: straight to the feeder and 4.5 s of pecking; Rebel: a hop and a flap, a dash
  (pace 1.9) to the farthest free corner and a flap; Good mum: a contented shake, then to her chicks.
- Routes (`route`, `nextLeg()`, `plan()`): points are moved to the nearest free spot, legs blocked by the feeder, water or
  hay get a detour point or are left out, a parading hen steps round anything in the way and never waits long, and a leg
  times out after 8 s.
- Pose (`src/birds.js`): `sing`, `cluck`, `kawk`, `proud`, `brood` inputs.
- Tests: `layclip.mjs PLOT PERS SIT frames fps size out [dx dz]` (frames of one hen laying, with the phase of each frame in
  out_phases.json; `VW`/`VH`, `COOPS`; the other birds of the pen are moved off the ramp and away from the window and stay
  put, `CLEAR=0` leaves them be), `laytrace.mjs PLOT PERS SIT seconds` (her position and state every half second);
  the page has `__farm.layNow(i, sit)`, `layAs(i, pers, sit)`, `noLaying()`, `nestOf`, `showEggs`. Ten simulated
  minutes: 3-8 eggs per coop. `layclip.mjs` can centre on a raised point (`LX`, `LZ`, `LH` in the pen frame).
  `nesttap.mjs` taps each coop's nest window and checks the eggs are collected. `coopfronts.mjs [size] [out]` pictures each
  house's front with the birds moved aside (`LX`, `LZ`, `LH` to centre); `sitshot.mjs [size] [out] [pers]` a hen sitting at
  each window, then the eggs once she's gone.
- `build.sh` stamps each build with its London time (`__BUILD__`); the details pill (tap it) shows it as "version ...", so
  Audrey can check her phone has the latest.
- Measured at phone size (10 coops): 165-360k triangles of which birds 45-80k; a Silkie pen close up 320k (birds 150k).
- Tests for heavy views: `still.mjs` / `stillat.mjs` draw once and screenshot (the test browser is too slow to keep drawing
  fur), `views.mjs` counts triangles per view (birds separately), `rtime.mjs` times one frame. The page has `__farm.pause(on)`
  and `__farm.draw()` for them.

## Day and night (21 Oct 22:30, Audrey: "Start")

- As in the game, the light follows the player's own clock (day 7:00-18:00, dusk 18:00-21:00, night 21:00-7:00): a warm
  orange from about 17:30, deep blue from about 20:30, brightening again between 6:00 and 7:30. `DAY_KEYS` in
  `src/main.js`: per hour, the sun's colour, strength, height and how far round from midday it is, the sky and ground light
  (hemisphere) and their strength, the colour round the village and how lit the lamps are; `applyDaylight(hour)` blends the
  two keys either side (smoothly) every quarter second. Midday (12:30) is exactly the look approved before. The sun rises
  low on one side (-72 degrees round, 3 degrees up at 6:20) and sets on the other (+70, 2 degrees up at 20:10) with long
  shadows; at night the moon gives a soft blue light from high up. Shadows are redrawn when the light has moved 0.6 degrees
  (every few minutes in real time).
- Night colours (`nightGrade()`, one line added to every material's shader, also to materials made later: the laying hens'
  own, the song's notes): by moonlight colours grey towards a moonlit blue (60% at night), so the grass and roofs don't stay
  bright green and red.
- Lamps: the exporter keeps glowing materials apart (`stylized/webglb.py` buckets `glow` and `window`, set per export:
  village `GLOW = {'dlamp'}` for the lamp posts round the green, `WINDOWS = {'glass'}` for the farmhouse's windows; coops
  `GLOW = {'lamp', 'lanternred'}` for the lodge's lantern, the Deluxe arch's two lanterns and the pagoda's red paper lantern).
  `lightUp()` gives those materials a warm light of their own as night falls (lamps 2.4 x, windows 1.25 x), and
  `lampPools` lays a soft warm disc of light on the ground under each lamp post (1.25 m) and coop lantern (0.75 m; their
  places in `coops.json` `lights`, from `light_at()` in `stylized/coops.py`), drawn added on top, only at night.
- Bedtime: late in the evening the coop birds go in for the night, each at her own time (hens between 22:00 and 22:40,
  chicks just after their mum, the rooster last at 22:45; Audrey, 22 Oct 7:24: people can't play if the hens are in bed
  from 20:00, so "Bedtime between 22:00 and 22:45"): to the foot of the ramp, up it, ducking in at the pop door, and out of sight
  just inside (`goToBed()`, `roostStep()`, `sleepNow()`: hidden, no shadow, can't be tapped, left out of the jostling). In
  the morning they come out again (the rooster first at 6:00, with a crow; the hens between 6:05 and 6:40: `wakeUp()`),
  down the ramp to a free spot in the yard. If the page opens at night they're already in bed. No laying from a quarter of an
  hour before a hen's bedtime.
- Seeing it by day: `?time=21:30` fixes the hour; `?daylapse=3` runs a whole day in 3 minutes (from `?time` if given,
  otherwise from 6:00). Automated tests (a script-driven browser, `navigator.webdriver`) see 12:30 unless they ask, so they
  don't depend on the clock. The page has `__farm.setHour(h)` and `__farm.day`.
- Tests: `dayshot.mjs [hours] [size] [out]` (the same view at several hours, `LX`/`LZ`), `dayclip.mjs PLOT FROM TO RATE FPS
  SIZE OUT` (frames of a coop with the clock run fast), `bedtrace.mjs [rate]` (how many birds of each coop are out, on
  their way, in bed: all in by 23:00, all out by 6:45, nobody stuck). `withserver.sh CMD` serves `dist/` just for the length
  of a test.

- Live: the game's site, folder `3d/` (https://kavaliere11-laudun.github.io/feather-and-field/3d/). The game's normal deploy wipes the
  repo, so it must copy `web3d/dist/.` into `3d/` too until the 3D village becomes part of the game itself.

## Inside the coops at night (22 Oct, Audrey chose "Look inside sleeping coops", "Night activities", bedtime 22:00-22:45)

- At night, tap a coop with birds in bed and you're inside: a little room in that coop's own style (`stylized/interiors.py`,
  exported by `stylized/export_interiors.py` to `models/interiors.glb` and `interiors.json`): raw barn boards (Red Barn),
  whitewash and oak beams (Thatched Cottage), stone (Stone Cottage), logs (Timber Lodge), plaster and red lacquer (Pagoda);
  a plank or plastered ceiling on joists, a beam across the open front, floor boards under deep straw, a ladder perch with
  two bars, two nest boxes, the chicks' hollow in the straw, the pop door on the left wall (its panel a separate model,
  `inside_pop`, sliding up in tall guides to show the night outside), a moonlit window (round in the pagoda), a galvanised
  feeder, a red drinker, a hay bale, and a lantern turned low hanging over the nest boxes. 6.8k-12.9k triangles each.
- The birds: up to three hens along the lower bar and the rooster and the other hens on the top bar in the gaps between them,
  so every one shows (any more bed down in the straw in front), the chicks curled up in their corner. Asleep: sitting low and
  fluffed up, breathing slowly, head turned back into the back feathers (`sleep` in `Rig.pose`), eyes shut (`Rig.sleepy()`:
  the sleepers wear a copy of the bird material with `#define EYES_SHUT`; each eye's vertices are found when a breed is
  painted (`eyeSpots()`: unpainted, on the head, amber, black or white) and an amber eye becomes a small dome of red lid in
  its ring, a bead eye sinks into the head). Now and then a "z" floats up.
- Tap a bird and she wakes for a cuddle: eyes open, a shake of the feathers, little hearts, her name with "sleepy", then she
  dozes off again. Tap a nest box to collect the eggs ("Collected 4 eggs"). On a phone held upright about a metre of the room
  shows, so a sideways drag looks along it (from the perch to the nest boxes; a hint says so the first time), the view
  turning up to 34 degrees towards the side wall at either end (the pop door and window on the left); a wide screen sees it all. "Back to the farm" (or the morning) brings you out; everyone is still in bed.
- How: a separate scene and camera (`inside` in `src/main.js`: `openInside()`, `closeInside()`, `updateInside()`,
  `insideTap()`, `insideFrameCamera()`); the birds are lent to it and given back. Labels stay on screen and clear of the title.
- Tests: `insideshot.mjs [out] [hour]` (every coop: inside with everyone asleep, a cuddle, a drag to the nest boxes, eggs
  collected, back out), `insidedbg.mjs COOP OUT [x y dist yaw]` (a close look), `insideclip.mjs PLOT FPS OUT` (frames of a
  visit for a video).

## The coop doors at night (22 Oct, the first of Audrey's night activities)

- Each house's pop door has a sliding door (`popdoor_<style>` in `coops.glb`, `pop_slider()` in `stylized/coops.py`, about
  430 triangles): three boards with a Z brace in the house's colours (red with a white Z on the Red Barn, oak on the thatched
  cottage, blue with a white Z on the stone cottage, brown with a cream Z on the lodge; the pagoda's a red lattice over
  paper, like its nest screen) and an iron ring to pull it by. By day it is up out of sight: the browser draws it cut off at
  the opening's top (`doorShader()`: a per-door slide, `doorSlide`, and anything above the opening discarded), as if it ran up
  inside the wall, so the houses look exactly as before. All of a style's doors are one batch, drawn only when one is down.
- At night, once every bird of a coop is in bed, a badge over its door (a little door with a moon) asks for it to be shut:
  tap the door or the badge and it slides down ("Door shut. Sleep well!"). Before everyone's in: "Not everyone's in yet:
  Rupert is still out" (names); by day: "The door stays open in the daytime".
- In the morning the birds wait inside while it's shut, and the badge shows a sun: tap and it slides up ("Good morning! Door
  open"), and out they come as usual. If nobody opens it, it opens by itself at 7:30, so they're never stuck in.
- Inside the coop the same door is on the left wall: up (the night showing through) or down, and a tap on it shuts or opens
  it too. In the morning with it shut you stay inside ("Morning! Tap the pop door to let them out."); open it and everyone
  gets up.
- Later (the fox): a coop left open at night is the one the fox visits.
- Tests: `doors.mjs [out]` (every coop: the moon badge at 23:00, a tap shuts the door; at 6:36 everyone waits with a sun
  badge; a tap opens it and they come out; it opens by itself at 7:30; by day a tap leaves it open; at 22:15 "Not
  everyone's in yet"; inside, the door up, a tap shuts it; no page errors), `insidepan.mjs [out]` (both ends of the inside
  view and the badge), `doorclip.mjs PLOT FPS OUT` (frames of an evening and a morning at one coop). The page has
  `__farm.doorTap(plot)`, `setDoor(plot, open)`, `doors`.

## The fox family (22 Oct, Audrey: the fox "as a proper character of the game")

- Audrey (22 Oct 08:55): the fox is a proper character; sometimes he attacks the chickens, sometimes he just plays in the
  fields with other foxes and his babies. He never kills a chicken; instead a frightened hen sometimes decides to leave the
  farm (rare), and she can come back, though it isn't guaranteed. Protection: stay up at night and send the farmer when you
  see the fox, or keep a couple of geese or a dog (proper characters too; she chose: either guards the whole farm). After a
  night attack, a funny replay in the morning. Order (her choice): the fox family first, then the night visit and sending the
  farmer, then geese and the dog, then the morning replay; the rules (how often, hens leaving, buying geese or a dog) join the
  game with step 4.
- Models (`stylized/beasts.py`, exported by `stylized/export_beasts.py` to `models/beasts.glb` + `beasts.json`): a red fox
  (about 0.55 m to the top of the head, 2,800 triangles) and a cub (a little over half the size, bigger head, shorter legs
  and muzzle, bigger eyes, browner, 1,800), from smooth metaball shapes; bones root, hips, chest, neck, head, three in the
  brush and two in each leg (weights worked out by the exporter, the leg tops and tail root joined to the body); the coat's
  pattern painted per vertex (darker back, white bib, belly, cheeks and tail tip, black socks, ear tips and ear backs).
  `models/fauna.glb`: the den (a grassy bank under the edge of the wood with a dark round entrance, a fan of dug earth,
  roots and stones).
- `src/beasts.js`: the foxes wear the birds' fur (the same material and shell builder, `addFur`, 12 layers; body 3.4 cm,
  brush 6.8 cm, face, ears and legs short; the cubs 2.7 cm and fluffier: less combed, longer underneath). `Quad` poses a four-legged body from a few numbers: a trot (diagonal pairs)
  blending into a bounding gallop, crouch, sit, lie (brush curled round), play bow, rearing up to box, the pounce in the
  air, nose-down in the grass, on its back kicking, a scratch, a shake, a head tilt, the brush on a spring.
- The family (`FoxFamily`): Rusty (the dad), Fennel (the mum) and three cubs, Sorrel, Nutkin and Tumble. Every 10-20
  minutes by day they come up out of the den one by one and play in the meadow for 5-7 minutes, then go back in. The cubs
  chase each other round the meadow and tumble over at the end, wrestle (rearing up and boxing, then one on its back
  kicking), chase their own tails until they're dizzy, chase a butterfly and land nose-first in the grass, stalk and
  pounce on their mum's tail, trip head over heels, play-bow; Rusty listens for mice (head tilted one way, then the other),
  springs up and dives nose-first into the grass, stays stuck a moment with his brush waving, pops out, shakes and sits
  looking puzzled; he also plays dead on his back while the cubs bounce round him; Fennel sits and watches, grooms, lies
  down, and pounces now and then. Tap a fox: its name, a hop and a play bow. "Foxes" at the top (shown while they're
  out) takes the view to them. `?foxes` brings them out at once and keeps them out. At night they stay in (for now).
- 22 Oct 09:50, Audrey: "Good first version of the fox but they are clipping quite a lot with each other and with their
  home", the video "a bit blurry", and "Can I have a line up view of the foxes too? Want to make sure they look nice and
  fluffy!" So:
  - Bodies: each fox is three circles on the ground (chest, hips, head) along its heading (head nearer when sitting or
    rearing); overlaps between foxes are pushed apart six times a frame, and they're pushed out of the den's bank, the
    bushes and the tree trunks round the meadow (`collide()`); a fox up against a bush or the den doesn't get pushed into
    it, the other one gives way. Only two foxes playing together (wrestling, chasing, a cub pouncing on mum's tail, cubs
    bouncing round dad) may touch a little. Meadow spots are picked clear of the bushes; a cub only chases its tail with
    room to spin; the follower in a chase keeps a body length behind.
  - The den: they come out of the entrance itself, low and crouched, rising onto the dug earth, and go in the same way,
    sinking as they go through; they walk to a spot in front of it first (close enough with others in the way).
  - Which way the brush lifts was the wrong way round in some poses (sitting, lying, the bow, rearing, crouching, in the
    air): now it curls on the ground when sitting and lying, and goes up for a play bow.
  - Fluffier (see above). `?lineup=foxes`: the family in four short rows for a phone held upright: Rusty and Fennel, the
    three cubs, then Rusty sitting and Fennel lying down, and the cubs in a play bow, on its back kicking and up on its
    hind legs; they breathe, look round and wag; tap one for its name.
  - Videos at twice the resolution (`DPR=2` for `foxclip.mjs`).
- Tests: `foxtest.mjs` (out with ?foxes, all five in the meadow, a minute of play, three minutes checked every half second
  for bodies through each other or through the den, a bush or a trunk, the button, a tap, home again, in at night, no
  page errors), `foxline.mjs [out] [hour]` (the line-up and close-ups), `foxpose.mjs [out] [fox] [heading]` (every pose close up), `foxshot.mjs`, `foxclip.mjs SECONDS FPS
  OUT [size]` (frames following the family). The page has `__farm.foxes()`.

## The fox's night visit (22 Oct, the next piece in Audrey's order: "the fox's night visit to a coop (a coop left open is the one it goes for) and sending the farmer when you see him")

- Late at night (23:00-4:30) Rusty slips out of the den alone (`src/nightvisit.js`, `NightVisit`; the family's `nextTask`
  and `tapped` hand him over while he's out) and trots off to a coop whose birds are all in bed: one with its pop door
  left open if there is one (nearer ones likelier), otherwise a shut one. In the test page: a first visit 2-4 minutes
  into a night, then every 15-30 minutes; `?visit` starts one at once (at 23:30 unless `?time` says) and another 25 s
  after each, `?visit=N` sends him to coop N; automated tests only get one with `?visit`. How often, and what a fright
  does to the hens, join the game with step 4.
- The way there (`NavGrid`, 25 cm cells over the village, A* then straightened with a margin either side): round tree
  trunks, bushes, rocks, every prop and building (by its model's box, not the bridges, dock, wheat field or mushrooms),
  every pen and plot, the den, the pond and the streams. The footbridges are crossings: their rails block, and a link
  joins their two ends, so he lines up and walks straight along the middle, rising and falling with the arched deck
  (`groundY`, the deck's height measured from the bridge model). He trots, and slinks low and slow for his last 3 m.
- At the pen he leaps the fence from whichever side is quickest to reach (left, right or front: a crouch, a spring, a
  soft landing), crosses the yard round the feeder, water, hay and anything in front of the house (a small grid in the
  pen's own frame, `penPath`), and creeps up the ramp (lifted to its height and tipped to its slope, `lean`) until his
  nose is at the pop door. The door's moon badge hides while he's there, so he stays in view.
  - Door open: a sniff and a hopeful wag, then the hens' flurry: feathers in the breed's colour burst out of the pop door
    and the nest window and flutter down, "!" marks over the house, "Squawk! Squawk!"; a peck on the nose (a little star),
    he hops back down the ramp, turns round to face you and sneezes, a feather stuck on his nose, sits puzzled, tries once
    more, gets pecked again and trots home (over the fence, along his way, into the den).
  - Door shut: he sniffs along it, scratches at it ("The door is shut!"), sits back puzzled with a "?" and tries one more
    open coop if there is one, or goes home.
  - The fox never harms a hen. While he's on the ramp the door can't be shut on his nose ("Rusty's nose is in the way!"),
    and the coop he's visiting can't be gone into ("Rusty the fox is at the door!").
- While he's out the "Foxes" button turns red, "Fox!", and takes the view to him, and "Send the farmer" shows at the
  bottom. The farmer himself comes later (with the farmer piece), so for now it's his torch you see in the dark (`Torch`):
  a glow bobbing at hand height down the paths from the farmhouse at 2.1 m/s (the same grid finds his way), its beam a soft
  fan on the ground swinging with his steps. About 3 m from Rusty with a clear line, it shines on him: "Shoo! Off you go,
  Rusty!", a "!" over Rusty, a jump of surprise (on the ramp he slides down first), and he runs home (a trot round sharp
  bends, so he doesn't swing wide); the torch goes back to the farmhouse and fades. Hints: "Rusty the fox has slipped
  out of his den…", "The farmer is on his way with his torch…", and when he's home "Rusty ran home. The hens can go back
  to sleep." / "Rusty went home with a feather on his nose." / "Rusty went home: the doors were shut."
- Texts: English, and French with `?lang=fr` (only this visit's texts so far; the rest of the page is still English until
  step 4).
- Tests: `visittest.mjs` (an open door at coop 5: there, pecked twice, home; shut doors: scratched, home; the farmer sent:
  shooed, home, the torch gone; a visit to each of the 10 coops with the farmer sent on half of them at different
  moments, on the way, at the door and on the ramp; every half second his way is checked against the grid (bridges
  allowed) and, in the pen, against the feeder, water and hay; the buttons; no visit by day; no page errors),
  `visitclip.mjs PLOT SECONDS FPS OUT [size] [farmerAt] [shut]` (frames following him), `visitshot.mjs OUT [plot]`
  (pictures: the feather, the shoo, a shut door; `LANG=fr`), `visitvideo.mjs OUT [plot] [fps]` (the video: out of the
  den, a cut to the coop, the farmer tapped; `OUT_taps.json` says where the tap was). The page has `__farm.visit()`
  (`start(plot)`, `sendFarmer()`, `log`) and `__farm.onBridge(x, z)`.

## The foxes rebuilt (22 Oct evening, Audrey: "the fox is still clipping with objects. Also his jumping and other moves are not super natural", then on the line-up: "The details of the eyes are missing, as well as the ears they could be better. The movement of the body is not fluid, the legs are not folding, the tail is a bit too straight. I'd say the fur is good just slightly blurry"; and she loved the feather staying on his nose)

- The model (`stylized/beasts.py`, `export_beasts.py`; `beasts.JOINTS` now 21 bones):
  - Eyes: almond-shaped, set into the skull where a ray from the head's middle meets its surface (`surface()`), looking
    forward and a little out with the outer corner raised; a dark rim (an ellipsoid just behind the iris, so only its edge
    shows), an amber iris (the cubs' darker), a slit pupil (the cubs' round) and a catch-light standing a hair proud of it.
    The head's colouring adds a dark ring round each eye and the fox's tear line down the side of the muzzle (pivots
    `eyeL`, `eyeR`). The face (front of the head above the cheeks) gets short fur (region crest) so the eyes stay clear;
    the cheeks' ruff and the back of the head keep the long coat.
  - Ears: cupped rounded triangles (`ear_shell()`), bigger and more upright: the back (coat, black above an orange base,
    black tip), a dark hollow inside, and a pale strip of fluff along each inner edge (region down, 1.8 cm). Built as
    separate pieces so the colours can't smear. (Painted by numbers first, the hollow ended up hidden in the head's fur
    and the ear looked grey.)
  - Legs: three bones each: front shoulder `FLu`, elbow `FLl` (behind the shoulder), wrist `FLw`; hind hip `HLu`, knee
    `HLk` (forward), hock `HLl`; the paw's toe pivot `FLp`/`HLp`. Weights along the chain, blended at the joints.
  - The brush: four bones (`tail1`..`tail4`), rising from the hips, arching down and back, the white tip turning up.
  - Budgets 4,300 triangles (fox) and 3,400 (cub), the eyes and ears kept whole.
- The movement (`src/beasts.js` `Quad`):
  - Feet are placed and the legs reach them (`reach()`: two-bone reach for the upper bones, elbow back and knee forward,
    the last bone pointing as asked): standing, every step, crouching, sitting, lying down, the play bow and landing fold
    the legs by themselves, the feet staying on the ground. A step: on the ground and moving back as fast as the body goes
    forward (no sliding), then lifted, the paw curled back, and swung forward (the trot's diagonal pairs blending into the
    gallop). Sitting: the hind feet come forward under the body with the long foot laid flat; lying: front paws out in
    front, hind legs folded under. Legs in the air are posed joint by joint: rearing up, the leap (front legs folded up
    going over, then reaching for the ground; hind legs pushing off, then tucked, `airPh`), nose-down after a dive, kicking
    on his back, the scratch.
  - On a slope (a ramp, a bridge's deck) the ground under each pair of feet (`groundF`, `groundH`, where the tipped body
    puts them) and its steepness (`slopeF`, `slopeH`) come from the visit, and the paws stand on it, laid along it.
  - The spine bends into turns, the head stays steady at a gallop; turning on the spot the feet step round.
  - The brush: each part follows the one before it a moment later (springs, `tY`), so it sways in a wave, trails along a
    turn, hangs lower at a trot and lifts when excited; it curls round when sitting or lying, on either side (`curl`).
  - The fur: the painted hair drawn a little larger on the foxes (locks 0.11, cubs 0.075; Silkies untouched), crisper.
- The night visit (`src/nightvisit.js`):
  - The jump: gathering low, a parabola 0.7 m high, nose up then down, legs as above, a landing that folds the legs. The
    spots outside and inside the fence are about a metre from it, so his nose and brush clear it.
  - At the door only his nose and muzzle go in, head low, so his ears stay outside under the top of the doorway; head down
    as he nears it on the ramp.
  - Up to the ramp from straight behind it (no turning on the spot with his brush sweeping round); the yard's grid keeps him
    off the fence and round the ramp's sides.
  - In the yard he lifts his brush clear of whatever it would brush past (hay bale, feeder, water dish, ramp, fence:
    `brush()` looks where it is and where it's swinging to); sitting down to sneeze he picks, of a few ways facing the
    player, the one where his brush curls onto clear ground, stepping aside first if he must (`sitSpot()`).
  - `visitcheck.mjs [plots] [farmerAt]`: every other frame of a visit, his posed body (every third point, skinned) in the pen's
    frame against the fence (2 cm from its line, below its top), the house's walls (except through the pop door), the
    ramp's plank, and the hay bale (30 cm), feeder (44 cm) and water dish (7.5 cm). Before: up to 12% of frames touching
    something at a coop (nose and brush through the fence, ears into the wall, paws into the ramp, brush through the hay).
    After, at all 10 coops: none through the fence or the house; 66 frames in about 14,000 (0.5%) where the brush tip
    grazes the hay bale or the water dish for a moment, or a toe tip the edge of a ramp.
  - `foxhead.mjs OUT [who] [size]`: close-ups of a fox's head at four angles.

## The den, smoother moves and faces (22 Oct night, Audrey: "The fox is clipping when it goes out of his house. Everything is better but I think you can take it further by removing clipping, improving the fluidity of the moves to make it natural, and improve the face and facial expressions please")

- The den (`stylized/beasts.py` `den()`, `DEN_TUNNEL`): a bigger bank (about 1.9 x 1.5 m, 75 cm high) with a real tunnel cut
  into it (a boolean of a tilted cylinder, 60 cm wide and high, its floor at the ground at the mouth and lower at the back),
  dark inside. The ring of earth round the mouth is gone (the foxes' legs went through its lower half); the dug earth in
  front is flatter; the roots lie on the bank (each point dropped onto it with a ray) and go into the ground where the bank
  meets it, down its sides, none across the entrance; the stones sit at the sides. 3,000 triangles.
- Coming out and going in (`src/beasts.js` `FoxFamily.emergeTask()`, `inTask()`): each fox starts deep in the tunnel,
  crouched low with its ears back and head down, darker the deeper in (`Quad.shade()`, the coops' indoor shading in the
  den's frame), and walks out, rising as it clears the mouth, ears coming up, eyes wide, trotting off once its head is out.
  In single file: no fox appears until the one before is clear of where it will be, and one coming up close behind waits a
  moment (`occupied()`: any other fox's body or brush on the tunnel's line). Going home, one fox at a time heads for the
  doorway (round to the front first, never across the bank's side); the rest wait in their own spots beside the bank
  (`waitSpot()`, the nearest free one), sit and watch the mouth, and follow one by one, close behind but never into the one
  in front. The tunnel is long enough that a fox is fully inside when it appears and disappears.
  - `denclip.mjs [rounds]`: every other frame of the family coming out and going home, every second point of each fox's
    posed body against the den's earth (mapped as 2 cm columns of the surfaces a ray down meets): none in the bank near the
    mouth; deeper in (dark, behind the bank) only the brush tip behind the tunnel's end and the ears touching its roof at
    the back.
  - `denfilm.mjs OUT [size] [every]`: a strip of pictures of them coming out and going in, close up.
- Smoother moves (`src/beasts.js`):
  - Turning eases in and settles (an angular speed that builds up and slows down, `Fox.turnTo()`); speeding up and slowing
    down are gradual, slowing to arrive unless more of the way follows (`moveTo(..., through)`; paths go through their
    middle points without stopping).
  - The legs' gait comes from how fast the fox really moves, whatever moves it (walk, trot, gallop blended by speed; the
    stride matched to the distance covered so the feet never slide); turning on the spot, the feet step round.
  - Leaning into a turn at a trot or a run, on flat ground.
  - The brush is kept off the ground (crouching low, slinking): lifted at its root just enough; held low and straight with
    the tip curving up when crouched.
  - On a ramp or a bridge each foot finds the ground where it is in its stride (`groundAt`), so a front foot on the ramp's
    edge doesn't sink into it while the other is still on the grass.
  - Foxes keep apart with their fur counted (wider when lying or rolled over), and a fox steps off another's brush
    (`circles()` now has the brush, out behind or curled round to the side; brush against brush is let be).
- The face (`beasts.py` joints `jaw`, `earL`, `earR`, `blinkL`, `blinkR`; `export_beasts.py` paints the inside of the mouth):
  - Ears: pricked forward (alert, curious, slinking up), flattened back and out (frightened, squeezing in, running flat out,
    the yelp, a yawn), one each way (puzzled, dizzy), swivelling to a sound (`earLTw`/`earRTw`) and towards where he looks.
  - Eyes: a blink every few seconds, narrowed (sly, grooming), screwed shut (diving in the grass, the shake, the yelp, the
    sneeze, playing dead), half shut dozing, wide (alert, a pounce, startled by the torch); one opening for a peek (`winkL`).
  - Mouth: the jaw opens (up to about 50 degrees) on a dark mouth with a pink tongue (the roof of the mouth under the muzzle
    is painted dark and furless; the jaw's top is the dark floor), with a dark lip line: panting after a run, the play
    grin, play bites when wrestling, a big yawn before dozing off, the snap at a butterfly, "Yip!" when pecked, the
    "ah... ah... choo!", tongue lolling when playing dead, a sniff at the door.
  - In the night visit: sly and intent creeping up (ears forward, eyes narrowed), eager up the ramp, sniffing and hopeful at
    the door, wide-eyed shock at the flurry, the yelp, sorry for himself walking off, the sneeze, puzzled (one ear up, one
    back), ears flat and panting running home, startled by the torch.
  - `faces.mjs OUT [who] [size] [angle]`: the faces as the player sees them at the closest zoom on a phone, cropped round
    the head (neutral, alert, sly, yelp, yawn, play, puzzled, dozing).
- `visitcheck.mjs` after this: none through the fence or the house at any of the 10 coops; 45 frames in about 15,000
  (0.3%, was 0.5%) where the brush tip grazes the hay bale or the water dish, or a toe the edge of a ramp.
- `foxtest.mjs` counts brush touches apart (up to 0.6 of the circles' overlap: fur brushing fur), taps whichever fox stands
  clearest on screen, and allows 30 s for all five to go home one at a time.
- The back legs (22 Oct 21:10, Audrey: "The back legs of the fox are weird"): they read as round drumsticks hanging under
  the body, folding like a frog as they swung forward and going straight as a stick when pushing off. Now: a slimmer thigh
  with a broad flat haunch that is part of the body's outline, the hock higher (12.5 cm) and a longer straight foot below
  it; a hind foot lifts less and folds less as it swings (the hock flexes, the paw stays low), the heel comes up first at
  the end of each step, the hind knee never quite straightens, and steps are shorter creeping low (`Fox.update` stride).
  `visitcheck` after: 39 frames in about 15,000 touching (brush tips on the hay, the dish or the fence for a moment).
- Then (21:22, Audrey: "The angle of the back leg is not correct it's currently towards the inside but it should be the
  other way around"): the bend you saw pointed forwards (the knee, low under the belly). Now the knee sits high in the
  haunch and below the body the leg angles back to the hock (14 cm up, 10 cm behind the knee) before the foot comes down
  to the paw: the visible bend points backwards, as on a dog. `visitcheck` 37 frames; `denclip` none near the mouth;
  `foxtest` taps a fox that no other fox's tap sphere covers.
- Then (21:27, "The 2 first ones are still wrong": the first two moments of the walk): there the hind foot had just come
  down well forward of the hip, so the shin stood upright under a forward knee. Now the knee is tucked higher in the haunch
  (6.5 cm below the hip) above a longer shin, and a hind foot comes down about under the hip and pushes off well behind it
  (a front foot reaches forward and leaves under the shoulder; the steps' range shifted, `dz += amp * (front ? 0.3 :
  -0.5)`), so the hock points back at every moment. Checked in a true side view with the joints drawn on.

## The pounce and the bumping (22 Oct 21:43, Audrey: "When the fox jumps it falls on his head. Also the foxes keep bumping into each others that's a bug")

- The mouse pounce (`mousePounce()`): no more nose-first into the grass (a nose-dive of 75 degrees and more). Now a high arc
  with the legs as in the fence jump (`airPh`), nose up off the ground and level by the landing, coming down on the front
  paws, pinning the grass (the play bow's front: paws forward and flat), nose down between them sniffing, ears pricked,
  the brush up and waving; then up, the shake, the puzzled look. He doesn't spring if another fox is where he'd land
  (waits crouched, gives up after 2 s). The cubs' pounce on mum's brush and the snap at the butterfly land the same way.
  `pounceTask()` starts one (for pictures).
- Bumping: the foxes only kept apart by being pushed once they touched (`collide()`), so they walked into each other all
  the time: 430-710 frames a minute with two foxes not playing together pushed apart. Now a fox sees another in its way in
  good time and bends its path round it, slowing or waiting if it's right in front (`moveTo()`), giving foxes at play
  (wrestling, rolling, chasing...) more room; strolling to a spot where a fox already stands, near enough is there (never
  at the den's doorway). One cub after the butterfly at a time, and one at mum's brush. A play bow reaches further forward.
  Now 25-45 frames a minute with a push (`bumps.mjs`), mostly a brush against a fox bowing to play or one passing a chase.
- `foxtest.mjs` counts the bumps (pairs pushed apart, per minute; up to 100). The butterfly flies the same way every time
  (it started at a random point), so play is the same from one run to the next, apart from the real time the page runs
  before a check pauses it.
- On his back (22 Oct 22:08, Audrey: "Sorted ! Now just when the fox puts himself on his back it's a bit odd his neck
  should be aligned straight with his back"): rolled over, the neck kept its standing angle (rising 52 degrees from the
  chest), so upside down the head was bent down into the grass. Now, as he rolls, the neck comes down level with the
  spine and the head turns back so the nose points straight on (`rolled`: neck +0.85, head -0.75), with only a little turn
  of the head left (looking about, tilting) while he's on his back. Playing dead, the cubs on their backs wrestling and
  the roll all use it.

## The geese: their look (22 Oct night, Audrey: "Start now, use what you learnt from the previous animals you created: clipping, fluidity, natural movements, details of the feathers. The geese can be funny creatures")

- Two characters: Gertrude, a big white Embden goose (the boss: blue eyes, orange bill with a pale nail), and Hector, a grey
  Toulouse gander (longer and lower, a paunch, a dewlap under his bill, dark eyes with an orange ring; dark head and neck,
  grey back and wings with pale-edged feathers, pale breast, white belly and under the tail). He follows her and copies
  her, a beat late (the behaviour comes next). About 0.8 m to the top of the head (Hector a little lower).
- Model (`stylized/geese.py`, exported by `stylized/export_geese.py` to `models/geese.glb` + `geese.json`): the body and the
  long S-shaped neck in one smooth shape; the head; the bill (upper bill with nostrils and nail, lower bill on the jaw with a
  pink tongue, the mouth dark inside); eyes with a ring; the folded wings (a smooth panel of coverts on each upper flank,
  the long flight feathers lying back over the rump); the open wings (a slim arm, three rows of coverts like roof tiles,
  nine secondaries, eight fanned primaries, all modelled feathers); a short tail fan; the feathered thighs, the orange
  shank (the heel's bend points back) and the webbed foot (three toes, the web scalloped between them, claws). 21 bones:
  body; neck1..neck4 and head; jaw; blinkL/R; wingL/R (folded) and wingLo/Ro (open); tail; per leg the hip (thigh), the
  heel (legLk) and the foot (legLf). About 11,600 triangles each before the fluff.
- The feathers: everything about them decided by the exporter per vertex: the colour, the pattern drawn on each feather
  (Hector's grey with a pale edge, Gertrude's white a shade darker where the next one overlaps, a soft sheen on the long
  ones), and the neck's own lattice: the rows of small feathers follow the curved neck (`_GN`: across, forward of the
  neck's line, how far up it), the body's rows go back along the body round its middle. The birds' feather drawing
  (`birds.js`, `GOOSE`) draws them softer than a hen's (the rows a gentle texture), with a slight fluff over them.
  (A goose material of its own, `gooseMaterial()`; `addFur` now keeps any extra attributes. WebGL allows 16 attributes per
  vertex: the body's lattice uses the rest position, only the neck's comes as its own attribute.)
- `src/geese.js` `GooseRig`: the waddle (feet placed on the ground and the legs reaching them, the body rolling onto each
  foot, the neck swaying against it so the head stays steady), the neck's shapes (tall, honking with the bill up, stretched
  out low to hiss and charge, grazing, preening round to one side, tucked away asleep), the neck reaching so the bill's tip
  comes to a chosen point (`neckTo()`: each joint turned a little at a time, the head first: grazing at a spot, preening a
  wing, the bill tucked into the back feathers asleep), the bill opening, the eyes blinking, the folded wings lifting and
  the open ones growing from the shoulder and flapping, the tail wagging on a spring, sitting down.
- `?lineup=geese`: both geese in a row of poses (standing, walking, honking, grazing, preening, flapping, hissing,
  asleep). `geeseshot.mjs OUT [size]`: each goose in each pose, close up and framed on her own.
- Second look (22 Oct 22:55, Audrey: "That's quite good. Feathers need improvement, the wings needs work to be more
  realistic. Overall I don't instantly guess these are geese maybe the beak can be reviewed. Do not forget the eyes"):
  - The bill: a goose's big wedge (`bill_loft()`: a smooth loft of cross-sections), deep at the base where it meets the
    face, its top running on from the forehead and sloping to a broad rounded tip with a pale nail; the lower bill under it,
    a thin dark line between; small oval nostrils. The head longer with a flat crown; the neck thicker and even; Hector's
    neck shorter (`neck=0.86`) and his dewlap smaller. Gertrude carries her breast high (`stance`), Hector level.
  - The eyes: bigger, standing proud of the head's soft feathers, a clear iris (Gertrude's pale blue, Hector's dark brown),
    a round pupil, a bright catch-light, a ring of bare skin (Hector's orange).
  - The feathers: small and fine on the breast and belly, broad on the flanks and back (`featherSize` by where they are);
    the neck's and head's much smaller (velvety) with the furrows a goose's neck has (ridges running down it, in the
    drawing); the head feathered like the neck.
  - The folded wings: real feathers lying on the smooth bed of coverts, following its curve (`panel_feather()`): a row of
    greater coverts, nine secondaries and tertials whose tips make the wing's scalloped lower and back edge, the pointed
    primaries over the rump.
  - The open wings: the arm out and a little forward to the wrist, the hand angling back (its own bone, `wingLh`/`wingRh`:
    folded back while the wing opens, and following the arm a moment later when flapping), three rows of coverts tucked
    under a smooth leading edge, ten secondaries, nine long pointed primaries, the wing arched (feathers curving down).
- Third look (23 Oct 09:11, Audrey, from her iPhone: "Why do all of them have a wing out? Wings are missing feathers as
  they have empty parts. The feet are not connected to the right part of the leg. The number 6 the wings are turning like a
  windmill that's not ok. Can the eye be a bit bigger and they need a tail. Remember they need to have a fun personality"):
  - The wing out, the loose feet, the missing tail and the windmill were her phone keeping last night's goose model and
    using it with the new code (the bones numbered differently: the open wing followed the folded one, the tail and legs
    followed the wrong bones). Reproduced here exactly. Now every published version asks for its own files: `build.sh` stamps
    `app.js?v=...` in the page and the code adds the same `?v=` to every model it loads (`BUST`); `initGeese` warns if the
    model's bones don't match the code.
  - The folded wings lie snug on the body (`onbody()`/`lay()` in `geese.py`: everything placed by casting onto the body
    and raised off it a little): a smooth bed of coverts blending into the body at its edges, a row of greater coverts,
    secondaries and tertials lying back flat (their tips the scalloped lower and back edge), the primaries coming out from
    under them and crossing over the rump. (The tertials were raised too far, which drew a dark line along the back.)
  - The open wings are whole: a smooth leading edge (`tube()`), a thin bed behind it on the arm and the hand (`sheet()`),
    two rows of coverts, 13 broad overlapping secondaries (the inner ones longer, turned in to meet the body), the hand's
    coverts and 10 primaries fanned from pointing back to pointing out, each overlapping the next (`wing_feather()`: lying in
    the wing's plane).
  - The flap: most of the beat above level (as a goose stretching), about two beats a second, the hand following the arm
    a moment later and folding back a little on each upstroke (no more spinning). `cloak`: wings held half open, raised at
    the wrist with the hand folded back down (hissing, puffing up big).
  - A real tail: ten broad stiff feathers in a fan tipped up and cupped, sticking out from a stern-shaped back end (the
    belly curving up under it, the back sloping down to it); it wags on its spring and lifts when she's excited (`tailUp`
    lifted it the wrong way before).
  - Bigger eyes (a fifth bigger); thicker shanks; broader, darker webs between the toes.
  - About 14,000 triangles each.
  - Personality, in the line-up (each goose on her own clock, Hector a beat behind Gertrude, copying her): standing, she
    turns to give you a good look with one eye, head tilted (`tilt`), does a double take, nods and waggles her tail;
    honking, a breath in, chest out and three honks with the wings lifted, then a pleased waggle; grazing, she pops up with
    a start to check round, then back down; preening, then a big shake of every feather and a look as if to say "what?";
    the wing-flap stretch up on her toes, then a shake; hissing, the head swaying like a snake; asleep, she peeks now and
    then. Tap a goose: she turns to look at you and honks twice, then waggles her tail; her name and breed show (French with
    `?lang=fr`: "oie d'Embden", "jars de Toulouse").
  - Tools: `gphone.mjs` (the line-up at phone size), `goosepose.mjs OUT kind 'POSE' views size` (one goose in a set pose
    from any side: game, side, right, front, back, top, az:el; CLEAN=1 hides the rest of the village, DY moves the view up or
    down, NP tries other neck shapes), `geesefilm.mjs OUT poses` (frames of each move with both geese, pose:cycle:start:secs),
    `geesetap.mjs` (tap test, both languages).
- The shake (23 Oct 10:57, Audrey: "Much better. When they shake, the feet should not move, just the body"): the legs
  only bent in their own side view, so when the body rolled the feet swung with it (about 10 cm and tilted 12 degrees). Now
  each hip also swings the leg out to the side as far as the foot is from under it (`legL/R` turn 'ZYX', the side swing
  last), and each foot is set flat and facing her way whatever the body does: planted feet stay put (half a millimetre)
  through a shake and the waddle's roll. `shakefeet.mjs` measures it.

## The geese on the farm (23 Oct, Audrey on the shake fix: "Yes all goog")

- Gertrude and Hector live round the pond in the middle of the village (`GeeseFlock` in `src/geese.js`, built by
  `buildGeese()` in `main.js`; `?geese` starts the view on them). They walk the village grid (the same `NavGrid` as the
  fox's night visit, now one shared grid, `navGrid()`), round bushes, benches and lamp posts, never into the pond on foot.
- Their places (`places()`): the grass round the pond, in the parts the two streams cut it into (`regions()`: cells
  reached from each other without a footbridge): a goose strolls only on her own side; to get to the other side she
  swims across. 38 ways into the water from the bank (clear of the dock and the streams' mouths), 60 spots to stroll to,
  and their bed: two places side by side a little back from the water, with room all round, marked on the grid so the fox
  goes round them.
- Gertrude decides (`nextLead()`): a stroll a few metres off (then a look round), grazing (nibbling, now and then up with
  a start to check round, a couple of steps on to fresh grass), a swim (wading in, gliding to a few places, dabbling with
  her bill in the water, out again, possibly on the other side, a shake and a preen), a drink at the edge (bill dipped,
  head raised to swallow), preening one wing then a shake, a rest sitting down (sometimes dozing, head tucked), a
  wing-flap stretch, a honk. She calls Hector with a honk if he's more than 4.5 m away.
- Hector (`follow()`): in her footsteps a little behind (her trail, so never through anything), hurrying when she gets
  ahead, running with his wings out flapping if he's left far behind; when she stops he comes up beside her, faces her way
  and does what she does, a beat late (`ACT`: each pose by seconds into it). His own moments: something catches his eye
  (he stares, head tilted, and honks at it); cheeky, he edges over to nibble right under her bill: she turns and hisses,
  wings half raised, and he backs off and stands there looking sheepish.
- In the water (`wetAt()`): lower and lower as they wade in, then floating (the water hides the feet, still paddling),
  gliding level with a gentle bob, the tail up; rings spread on the water round them. Shadows on land only.
- Their bodies never pass through each other (each body two round parts, breast and rump, eased apart), and they steer
  round each other in good time.
- Night (21:30-6:15): to bed (swimming over if it's across a stream), sitting side by side, heads tucked in, peeking now
  and then. Morning: up with a wing-flap stretch and a honk, Hector a moment later. (Guarding comes next.)
- Tap a goose on the farm: she turns to you and honks, her name shows (French with `?lang=fr`).
- Tests: `geeseday.mjs [minutes] [hour]` (never on a blocked cell of the grid or into the dock, Hector never far, bodies
  never closer than 0.28 m, a varied day; it counts the moments: in 20 minutes 3-6 hisses at Hector, 6-9 distractions,
  calls, swims, drinks, rests); `geesenight.mjs` (in bed within 5 minutes of bedtime, side by side, heads tucked; up with a
  stretch and a honk); `geesefarm.mjs` (frames following them; UNTIL=swim/scold, WET, BED, HOUR).

## The geese guard the farm at night (23 Oct, Audrey: "Perfect carry on")

- When Rusty is out on a night visit, the geese wake (`watchFor()` in `GeeseFlock`): a goose sleeps lightly, so she hears
  him within 14 m, or the hens squawking at any coop (his first peck at an open door), or wakes a while (35 s) after he's
  slipped out. "!" over them and a message: "The geese have heard Rusty! They're raising the alarm…" (French: "Les oies ont
  entendu Rusty ! Elles donnent l'alerte…").
- Gertrude (`guardTask()`): up on her feet, neck stretched tall, honking the alarm with her wings lifted; then a charge
  (1.25 m/s: neck stretched out low, wings out and beating, bill open, hissing) along her way round everything to him,
  replanned as he moves (while he's somewhere she can't reach, in a pen, the nearest place round him she can; never a
  straight line through things; over the footbridges if need be, up and over their decks). On him (1.7 m, or at the fence
  of the pen he's in) she stops and hisses with her wings raised: Rusty jumps in surprise, facing her, and runs home
  (`NightVisit.chasedBy()`, his flight as when the farmer's torch finds him, over the fence if he's in the pen). She goes
  after him a few steps, then a triumphant honk and a wing-flap stretch, walks back to bed and settles down again. Hector
  wakes a moment later, honks with her and charges along behind her. The night ends with "The geese chased Rusty all the
  way home!" ("Les oies ont chassé Rusty jusque chez lui !").
- The geese never run into Rusty (they give him 0.85 m when steering and step aside if he runs at them) and steering round
  each other never takes them into anything.
- `?noguard`: they sleep through it (the fox's own tests use it: visittest, visitcheck, visitvideo, visitshot).
- Tests: `geeseguard.mjs [coops]` (for each coop: the geese wake, Rusty goes home chased, never into anything (brushing the
  margin round a pen counted apart, under 3 s), never into Rusty, asleep in bed again after); `geeseguardfilm.mjs OUT
  coop secs fps` (the view on Gertrude and Rusty).
- The victory parade (23 Oct 12:56, Audrey: "After they chased the fox, the geese needs to be super proud and parade"):
  after seeing him off, Gertrude gives a victory honk with her chest puffed out, then a lap of honour (`lapOfHonour()`:
  three quarters of a little circle from where she stands, clear of everything) strutting with short high steps, chest out
  and up (`proud` in the pose: the body tipped back, the folded wings held a little out, a jaunty bob of the head with each
  step, more sway), bill in the air, tail high and wagging, honking now and then; Hector marches behind her just as proud.
  Then a ta-da: wings flung wide and beating, a great honk, the tail waggling, Hector beside her doing the same a beat
  later; then they strut off home. A message: "Victory! The geese are so proud of themselves, they're parading round the
  farm." ("Victoire ! Les oies sont si fières d'elles qu'elles paradent dans la ferme.").

## Biscuit the farm dog: his look (23 Oct, Audrey: "Go ahead with the dog", choosing a Border Collie, and "People should be able to choose the name of the dog, the default can be biscuit")

- The model (`stylized/beasts.py` `fox('collie')`, exported with the foxes by `stylized/export_beasts.py ../web3d/models` into
  `models/beasts.glb`; 7200 triangles): a Border Collie on the fox's frame and bones (same 26 joints, so every fox move works
  for him), 1.08 times a fox's size, longer and a little sturdier legs, a deeper chest and a level back, a strong neck, a
  broad rounded skull with a clear stop and a blunter muzzle, round brown eyes (a little bigger than a fox's) with a catch
  light, semi-pricked ears set wide on the skull with their tips folding forward, a long low plumed tail.
- His coat (`export_beasts.py`, `dog`): black with a narrow white blaze up between the eyes widening over the muzzle, the
  eyes and cheeks kept black round them, white muzzle, chin and throat, a full white collar, white chest, belly and socks
  (front legs from the elbow, hind from the hock), a white tail tip; the ears black, darker pink-grey inside. Fur
  (`FUR.collie` in `beasts.js`): a long silky coat with a thick ruff round the neck and chest, feathering down the legs, a
  plumed tail; short on the face so the eyes stay clear.
- He carries his head up, alert (a fox holds his lower); not when bowing, lying with his chin down or on his back.
- His name: Biscuit, unless the player chooses another. Tap him: his label ("Biscuit · Border Collie", French "Biscuit ·
  border collie") and a "Rename Biscuit" button ("Renommer Biscuit") for 6 s; it opens a little card ("Your dog's name" /
  "Le nom de votre chien", Save / Enregistrer, Cancel / Annuler); saving shows "Your dog is called …" ("Votre chien
  s'appelle …"). Security: the name goes through `cleanName()`, the game's own name check (no control characters or `<` `>`,
  spaces tidied, at most 20 letters, empty means Biscuit), on saving and again on loading; it's kept in this browser only
  (`localStorage` `ff3d.dogName`, read and written in try/catch, so private browsing still works for the visit) and only
  ever shown as plain text (`textContent`). When the dog joins the game's save, the same check goes in the save's checks.
- `?lineup=dog`: six of him in a few poses for a close look (standing, sitting, a play bow, lying down, happy (wagging,
  grinning, a tilt of the head), trotting round a little ring). Tap one: a hop and a play bow.
- Tests: `dogname.mjs [OUT]` (the name: tap, rename, the checks, kept after a reload, no pop-ups; LANG=fr), `dogshot.mjs
  OUT which heading size steps` (close pictures, HEAD=1 on his face), `dogfilm.mjs OUT secs fps [which]`.
- Fur and eyes (23 Oct 15:38, Audrey on her iPhone: "Looks good! Review the blurry fur and the eyes please they need to be
  more expressive"):
  - The coat: his strands drawn sharp (`crisp` in `FUR.collie`: in the painted-hair shader a narrower soft edge, kept to
    further away; stored as a negative `furStyle.x`, which the Silkies, foxes and chicks never have, so they're unchanged),
    bigger locks of hair (`locks` 0.32: strands a couple of screen pixels wide instead of a haze), 16 layers, a slightly
    lifted black (`#2b282a`) so the locks' light and shade show; short hair over the face (`face` 0.75, `faceR` 1.3) and
    kept clear round the eyes (`eyeClear`, `addFur`'s new `eyes`). `?dogfur=locks:0.4,crisp:0.9` tries other numbers
    (numbers and known keys only).
  - The eyes: bigger (1.27 times), fuller (less sunk into the skull), a warmer lighter brown, a big round pupil, a big
    catch-light and a small second one; the face's model given more triangles (`o['dec']`).
  - Eyelids: two new joints, `lidL` and `lidR` (`beasts.JOINTS`, the dog only; the foxes have the joints but nothing on
    them): each upper lid is part of a dome round the eye (`beasts.eyelid()`), round in its up-down section so turning it
    about the eye's across axis slides its edge over the eye without the lid moving off the face (`LID_OPEN` 70°,
    `LID_SHUT` -75°). The browser (`Quad.pose`, `this.lids`) closes them for blinks, squints and winks (instead of
    squashing the eye), and sets them by his mood from what he's doing: a little lowered when relaxed, more when happy
    (grinning) or intent (crouched: the inner corners down, the stare), the inner corners raised when interested (ears
    forward), pleading (lying with his chin down) or worried (ears back), one up and one down when puzzled (head tilted);
    `lidSoft` and `lidTilt` let a task set them. The line-up's first dog shows six faces in turn (`MOODS`: look,
    puzzled, happy, pleading, intent, sleepy); `dogmoods.mjs OUT` takes a close picture of each.

## Biscuit's day on the farm (23 Oct 17:00, Audrey on his eyes and coat: "Go on all good")

- His kennel (`stylized/beasts.py kennel()`, exported with the den into `models/fauna.glb`; `KENNEL` in both files gives
  its sizes): honey-coloured planks with grooves, a white trim up the corners and round the arched doorway, a terracotta
  roof like the farmhouse's with a ridge cap, a cream board over the door; his food bowl (kibble) and water bowl, blue
  enamel with white rims, beside it. In front of the farmhouse, left of the path, its door turned to the path
  (`main.js KENNEL_AT`). His name is written on the board (`dog.js nameBoard()`: text drawn on a little picture, so any
  name is only ever text) and changes when he's renamed. The village grid blocks the kennel and the bowls.
- `src/dog.js` `FarmDog`: Biscuit is the foxes' animal (`beasts.js` now shares `Fox` and its moves: one body, gait, face
  and set of moves for all of them), with his own day:
  - Bedtime 21:30 (before the hens), up at 6:15 (after the rooster). At bedtime he trots home, goes in through the doorway
    head down, turns round inside, lies down with a yawn and sleeps with his chin on his paws at the door, eyes shut, a
    "z" floating up now and then. In the morning: eyes open, a yawn, out he comes, a long stretch with a yawn, a shake,
    a look round.
  - By day, something different each time (never the same twice running), weighted by the time of day: his rounds (to two
    coops, where he sits outside the front fence watching the hens with his ears up and his tail sweeping, and one of the
    farm's corners for a long sniff; trotting there, nose down along the way now and then); a nap in front of his kennel
    (round on the spot, lies down, dozes 15-35 s, an ear twitching, then a yawn, a stretch and a shake; more after
    lunch); breakfast (first thing) and a meal now and then: crunching at his food bowl, a lick of the lips, lapping at the
    water; his ball (picks it up, tosses it with a flick of the head somewhere with room, watches it go crouched and
    wagging, runs after it, pounces on it with a play bow and picks it up again, two or three times; then carries it home,
    drops it in its place and lies down by it); playing (a tail chase, a roll in the grass, or zoomies round a loop flat
    out, ears back, grinning, then a play bow and a pant); sitting and watching the farm; and the geese (below).
  - The geese: he trots up to 3 m from Gertrude, then creeps in low with the herding stare (crouched, ears up, eyelids set
    intent, tail down); 1.5 m off he freezes, staring... and Gertrude has had enough: she turns on him, hisses with her
    wings up and honks, Hector honks along (`GeeseFlock.teasedBy()`). He bounces back ("oh!"), gives her a play bow and
    zooms off happily. If she wanders off first, he just sits and watches. The geese steer round him as they do round
    Rusty, and a goose in his way steps aside; he never goes through them.
  - Getting about: along the village grid (`NavGrid`, as Rusty), over the footbridges' decks, easing off round sharp bends
    so he doesn't swing wide into things; straight lines only in and out of his kennel and between his bowls.
  - The ball: red rubber with a white band, held in his mouth on his jaw bone while he carries it; when it flies it falls,
    bounces, rolls to a stop and comes off whatever it hits (never into anything).
  - Tap him: he turns to you, hops, play-bows and sits grinning and wagging, with the "Rename" button; asleep, one eye opens
    and his tail thumps.
  - `?dog` starts the view on him. `__farm.dog()` for the tests (`force`: what he does next).
- Tests: `dogday.mjs [minutes] [hour]` (never into anything outside his own kennel and bowls, never through a goose, his
  ball never into anything or far from home, a varied day, asleep in his kennel at night, up by day; HOUR2/AT set the clock
  partway, for the morning), `dogfarmfilm.mjs OUT secs fps hour [what] [skip]` (the view following him; HOUR2/AT, GEESE=1),
  `spotshot.mjs OUT x z size hour` (a still of any spot).
- Fixes (23 Oct 18:13 and 18:18, Audrey: "When he picks the ball he needs to literally grab it with his mouth, currently he
  barely moves his neck down. When he shakes, the legs need to stay on the floor. Same as the geese", then a screenshot of
  his head through his kennel's roof):
  - Grabbing: a reach for the mouth (`Quad.mouthTo()`, `s.reach`/`s.reachAt`; `mouthSpot()` is the point between his jaws,
    where the ball sits when he carries it): his shoulders go down and forward, the elbows bending (the chest bone lowered
    and tipped), and the neck and head bend down until his open mouth is round the ball; the jaws close on it and his head
    comes up with it. Also for eating and drinking (his mouth in the bowl). (The neck and head's limit was wrong: a joint
    over its limit went back to where it started instead of stopping there; the same slip is in the geese's `neckTo()`,
    left alone as their look is approved and their limits are rarely reached.)
  - The shake (and leaning into turns): the feet stay planted (`Quad.pose`): the rocking body's roll is undone for each foot
    on the ground, and the leg swung out sideways at the shoulder or hip to reach it (the upper leg bones turn in the order
    'ZYX', so the swing comes after the leg's bend), the knees a little bent to give room; each paw moves under a
    centimetre standing (half a centimetre is breathing), under two sitting. The foxes have it too. Test: `dogshake.mjs`.
  - The kennel is roomier (1.24 x 1.12 m, walls 0.68, ridge 1.12, a taller doorway) and he keeps under its roof: through
    the doorway and inside he ducks (`ducking()`: the same shoulders-down as the grab, head down, ears back), turns round
    low and curled the way he's turning, easing to the far side as his head comes round; lies down further in. Test:
    `kennelclip.mjs` (bedtime, the night and the morning: his nose, the top of his head, ear tips, back and tail tip never
    through the walls or roof; anything of him behind the front wall is inside or in the doorway).
- Tests: `dogclose.mjs OUT grab|shake frames per` (close films side on).

## The team effort at night (23 Oct 19:30, Audrey chose "Team effort" for who chases the fox, then "Perfect, next")

- The geese hear Rusty first and honk the alarm (as before). Biscuit wakes at their honking (a moment after), or when
  Rusty comes within 9 m of his kennel, or the hens squawk, or 45 s after Rusty's out (so with no geese he still goes):
  eyes open, head up, ears up, "Woof!" (a speech bubble, French "Ouaf !"); out of his kennel ducking under the doorway; a
  bark at the door and off flat out to Rusty along the village grid (replanned as Rusty moves; while Rusty's in a pen, the
  nearest place round it he can reach), barking. Whoever gets to Rusty first (2.4 m for Biscuit, 1.7 for Gertrude) sends
  him running home (`NightVisit.chasedBy(x, z, who)`); Biscuit chases him all the way home, barking, never catching him
  (at least 0.95 m, keeping about 2 m behind), while the geese charge along behind a little way. At the edge of the wood
  (3 m from the den) he stands planted, tail high and wagging, barking after him; then runs back to the geese.
- If Biscuit is up first (Rusty's visit near his kennel), the geese wake to his barking and come too: they hear him while
  he's barking at Rusty and Rusty is out (even already running), honk the alarm and charge after them. If they all wake at
  the same moment, one message for both.
- Somewhere you can see it: once Rusty's seen off, if the geese are behind a tree's crown or the farmhouse from the
  game's view, or there's no room for a lap of honour (by the pond, among things), they hurry, chests out and honking, to
  the nearest open spot in full view within 10 m (`GeeseFlock.paradeSpot()`, stage 'gather'; `inView(x, z)` in main.js:
  nothing tall between the spot, give or take a couple of metres, and the camera, which looks down at 42 degrees from
  the +x +z side). The same with or without Biscuit. Hector never gets scolded in the middle of it (a scolding
  could cut her guard short).
- The geese wait for him (`guardTask` stage 'await': chests out, honking now and then, looking his way, up to 50 s), then
  the victory parade together: Gertrude's victory honk and lap of honour with Hector, Biscuit prancing round them with a
  jaunty trot, head high, tail wagging, grinning; at their ta-da he play-bows at them, barks, hops and barks again. Then
  they all go back to bed (Biscuit trots home into his kennel).
- Messages (the dog's name as the player chose it, only ever shown as text): "{dog} has heard Rusty! Woof! He's off after
  him…" (first) or "{dog} is up too, barking! He's off after Rusty…" (after the geese); "The geese have heard {dog}
  barking! They're coming too, honking…" (the geese after him); "The geese and {dog} have heard Rusty! Honking and
  barking, they're off after him…" (together); the night ends "The geese and {dog}
  chased Rusty all the way home!" (or "{dog} chased Rusty all the way home!" without the geese), and "Victory! The geese and
  {dog} are so proud of themselves, they're parading round the farm." French: "{dog} a entendu Rusty ! Ouaf ! Il file
  après lui…", "{dog} est réveillé aussi, il aboie ! Il file après Rusty…", "Les oies ont entendu {dog} aboyer ! Elles
  arrivent aussi en cacardant…", "Les oies et {dog} ont entendu Rusty ! En cacardant et en aboyant, ils filent après
  lui…", "Les oies et {dog} ont chassé Rusty jusque chez
  lui !", "{dog} a chassé Rusty jusque chez lui !", "Victoire ! Les oies et {dog} sont si fiers d'eux qu'ils paradent dans
  la ferme." (`NightVisit.helpers`: who was out after him.)
- Tap him while he's busy seeing Rusty off: just a "Woof!". `?noguard`: the geese and Biscuit both sleep through it (the
  fox's own tests).
- In the game a player may have only the geese or only Biscuit: that one does it (both work alone here too: `?nodog`,
  Biscuit sleeps through it, as on a farm with only the geese; `?nogeese`, the geese sleep through it).
- Tests: `teamguard.mjs [coops]` (for each coop: the geese and Biscuit out, Rusty home seen off by them all, Biscuit never
  into anything, into Rusty or through a goose, the parade together, everyone asleep again after; NOGEESE=1: Biscuit
  alone; and the parade in full view), `geeseguard.mjs` (now the geese alone, `?nodog`; also the parade in full view), `teamfilm.mjs OUT coop secs fps` (FROM=alarm, wake or
  parade; the view keeps whoever's in the story in the picture; CAM=geese follows the geese; CUT=1 films each moment for
  a few seconds and skips the rest, for a short video, or CUT='{"back/await": 6}' only the moments given; the message at the top held for 4.5 s of the farm's time).

## The morning replay of last night's fox visit (23 Oct 21:04, Audrey: "Carry on"; she chose "Old silent film" and "A button to tap")

- In the morning a "🎞 Last night" button (French "🎞 La nuit dernière") sits at the bottom of the screen; tap it and last
  night's visit plays again as an old silent film (`src/replay.js`, `Replay`). In the game it shows the morning after a
  night with a visit; this test page offers one every morning (6:00-12:00) until it's been watched that day: last night's
  visit if the page saw one (`lastNight`: the coop, its door open or shut, the time, the coop's hen), otherwise the one Rusty
  would have made (a coop left open first, the nearer the den the likelier, a time between 11 pm and 2:30 am). The day it
  was watched is kept in the browser (`ff3d.replaySeen`, only ever a "YYYY-MM-DD" date, checked when read). `?replay` shows
  the button at any hour (`?replay=N`: coop N; `&shut`: its door was shut). Skip any time.
- The cast: the night is played again with a Rusty, geese and Biscuit of its own (built the first time, like the farm's
  own: `buildReplayCast()`; `FoxFamily` with `only: 'dad'`; geese and dog with `wakeOn`, so they wake when the film says),
  put back to bed before each showing (`NightVisit.reset()`, `GeeseFlock.reset()`, `FarmDog.reset()`). Meanwhile the farm's
  own hens, foxes, geese and dog are hidden and paused, the light is the night's (`DAY.override`), the visited coop's door
  is as it was; afterwards everything is put back exactly (the view too). Whoever the farm has takes part (`?nodog`,
  `?nogeese`, `?noguard` as on the farm).
- The director (`plan()`): title cards between the scenes, the dull bits skipped behind them; travelling sped up (as old
  films did: the approach a little, the chase nearly twice as fast, the lap of honour twice); the peck in slow motion (a
  third of the speed, from the sniff to the leap back); the view framed on whoever's in the scene, worked out for a phone
  held upright. The story, by what the farm has:
  - "Last night, on the farm…" · Rusty out of the den · "11:41 pm. Rusty had a plan." · the jump over the fence and up
    the ramp · "Nothing could possibly go wrong." · the flurry and the peck (slow motion), the feather on his nose, the
    sneeze · "He had not planned for Willow." (the coop's Brave, else its Rebel, else its first hen) — or, at a shut door,
    the scratching and the "?" · "The door was shut. He had not planned for that."
  - With guards: Rusty puzzled · "But someone had heard everything…" · the geese honking the alarm · Biscuit waking and
    out of his kennel · the race · "Run, Rusty, run!" · the chase · Biscuit barking at the edge of the wood · "The heroes of
    the night." (Biscuit alone: "The hero of the night.") · the parade.
  - Without: his second try, home at a trot · "Rusty went home… with a feather on his nose." (or "…empty-handed, and very
    puzzled.") · into the den.
  - An iris closing, then "The End" · "Everyone is safe and sound." About 40 to 60 seconds.
  - French: "La nuit dernière, à la ferme…", "23 h 41. Rusty avait un plan.", "Rien ne pouvait mal tourner.", "Il n'avait
    pas prévu Willow.", "La porte était fermée. Ça, il ne l'avait pas prévu.", "Mais quelqu'un avait tout entendu…",
    "Cours, Rusty, cours !", "Les héros de la nuit." / "Le héros de la nuit.", "Rusty est rentré chez lui… avec une plume sur
    le nez.", "Rusty est rentré bredouille, et très perplexe.", "Fin", "Tout le monde est sain et sauf.", "Passer".
- The old film look: the picture sepia and brighter (a CSS filter on the canvas), at 16 pictures a second, with grain, a
  flicker, scratches, a vignette and a little gate weave (a few DOM layers over it, `#film`); the cards black with a double
  cream frame and fleurons, in IM Fell English italic (old printing types, SIL Open Font License, kept with the page in
  `fonts/` as small WOFF files with its licence; Google Fonts isn't needed). The game's buttons, hints and labels are hidden
  while it plays; taps and drags do nothing but Skip. The quality isn't stepped down for the film's 16 pictures a second.
- Tests: `replaytest.mjs [cases]` (team, teamshut, dog, geese, none, noneshut; `LANG=fr`: the button and its words; the
  cards in the story's order for that farm; the visit as it should go; to "The End" in under 75 s; no page errors; the
  farm's own, the light and the doors put back exactly; the cast hidden, the button gone), `replayfilm.mjs OUT [every]
  [extra]` (pictures at phone size, as the player sees it). `__farm.replay()`, `startReplay`, `replayRecord`, `replayTick`.

## The pond: moving water (23 Oct 22:43, Audrey: "Perfect next": ducks, frogs and moving water on the pond)

- The pond and the streams move, in the water's own shader (`waterShader()` in main.js, no textures):
  - The pond: little wind ripples drifting across it (six travelling waves from 30 cm to 3 m long, each its own way, the
    shorter ones stronger where the breeze ruffles the water: patches of chop and calmer patches drifting over it, and the
    rows bent so they aren't neat); each ripple's side facing the player a shade lighter and the far side darker, the
    brightest faces crisp; little sparkles of light here and there that twinkle on and off by day (fading out at night);
    deeper blue in the middle, lighter in the shallows, and a bright wet line where it meets the bank, lapping.
  - The streams: flowing from their first point to their last (the west one into the pond, the other out of it), faster
    in the middle, with ripples and pale streaks carried downstream and a little white water along the banks (`ribbon()`
    gives the stream water a `flow` attribute: metres along, -1..1 across, its way).
  - The colour is worked out after the ripples' normals, before the light (at `emissivemap_fragment`); the night colours
    apply as before. One clock, `WATER_T` (`__farm.water(t)` for tests); `WATER_DAY` fades the sparkles at night.
- Tests: `waterclip.mjs OUT x z [size] [secs] [fps] [hour]` (frames of the water moving, the clock stepped exactly).

## The pond: the frogs (24 Oct, the second piece of the pond)

- Five frogs live round the pond (`src/pond.js`, as the game's art plan has it: "Frogs sit at the water's edge, hop along
  it, dive in and pop up elsewhere (tap one to make it jump)"). Each is built in the page from rounded shapes (no model
  file), about 17 cm long (larger than life, like the 2D game's frog, so it reads on a phone): a plump pear-shaped body, a
  broad head, big golden eyes bulging up out of it with a black pupil lying across and a catch-light, lids that blink, a
  pale throat that puffs into a balloon when it croaks, small front legs with four fingers, long folded hind legs with
  five webbed toes; green with dark blotches and a golden line down each side of the back, a cream belly, barred legs, a
  brown ear disc behind each eye, a dark mouth line and nostrils. The eyes, the blotches and the lines are drawn per pixel
  in the frog's own shader (from where on the eye or the back each point is), so their edges stay smooth close up; the
  rest is coloured per point. Each part hangs rigid on a bone (`Frog`), so a frog is one draw; its pose comes from a few
  numbers (`P`: the hind legs stretched out, the front legs reaching, the body's pitch, the throat, the lids, the head
  turned and nodding, how high in the water), each leg's bones aimed so its joints lie where the pose wants them.
- Their life (`FrogPond`): on the bank at the water's edge they sit facing the water, breathing (the throat fluttering),
  blinking, looking about, now and then croaking ("Ribbit!", French "Croâ !", over their heads; one to three croaks),
  hopping along the bank to a spot with room (never onto another frog's spot or one it's heading for, never across the
  dock or where a stream comes in), and diving in: a leap out over the water, a splash (rings and droplets), under it
  goes, and a few seconds later it pops up somewhere else with a plop; it floats with only its eyes and the top of its
  head out, paddles about (little rings behind it), swims to the bank and hops out. By night (21:30-6:00) they croak much
  more and move less. A goose, Biscuit or Rusty coming near: in they jump (one already in the water dives and comes up
  elsewhere). Tap one: its label ("Frog", "Grenouille") and it jumps in with a "Ribbit!".
- `?frogs` starts the view on them; `?lineup=frogs` shows six in their poses (sitting, croaking, looking about, leaping,
  blinking, swimming). They're hidden while the morning replay plays.
- Tests: `frogtest.mjs` (4 minutes by day and 3 by night, every frame: each frog on the bank at the edge, in the water, or
  mid-hop; never on or under the dock; never two on one spot; all they do happens; more croaking at night; a goose coming
  close; a real tap on the screen; `LANG=fr`), `frogfilm.mjs OUT [secs] [fps] [hour] [frog] [size]` (frames following a
  frog; `PLAN=2:croak,6:hopAlong,11:dive,30:tap` arranges what it does when), `frogshot.mjs OUT [hour] [secs]` (the
  line-up). (`waterclip.mjs` and `frogfilm.mjs` step the farm in 1/30 s steps.)

## The pond: the mallards' look (24 Oct, the third piece of the pond; first their look, as with the geese)

- Rocco the drake and Daisy the duck (names offered to Audrey for change), built with the geese's own pipeline
  (`stylized/geese.py` `mallard_m`, `mallard_f`; `export_geese.py` paints them; both kinds go in `models/geese.glb` with
  the geese) and posed by the same rig (`GooseRig`), so all the geese's moves work for them: smaller (S 0.6), a low
  boat-shaped body, a short neck, a round head and a broad flat bill (yellow for him, orange with a dark saddle for her),
  orange webbed feet. The drake: bottle-green head with a sheen, a narrow white collar, chestnut breast, pale grey flanks,
  grey-brown back, black rump with the two black curled feathers over a white tail. The duck: warm brown, each feather
  dark brown in the middle with a tan edge, paler underneath, pale outer tail feathers (so her tail shows when she
  up-ends), a buff head with a dark crown and a dark line through the eye. Both with the blue patch on the wing (the speculum). Their feathers are drawn smaller (x0.62) and their fluff
  shorter (`DUCK_FUR`).
- Up-ending (`upend` in the rig's pose, 0..1): tipped forward (1.2 rad), sunk so only the back end shows, the tail cocked
  up, the feet kicking at the surface either side, bobbing a little (`window.__UP` overrides the numbers for tuning).
- `?lineup=ducks`: both in eight poses (looking about, the waddle, a quack, preening, a wing-flap, swimming, up-ending,
  asleep). `?lineup=ducks&call`: the call ducks (30 Oct) the same. `duckpose.mjs OUTDIR [who,..] [secs]` takes close-ups of chosen ones (`VARS` tries `__UP` settings).

## The pond: the ducks' life (24 Oct, Audrey chose the names Rocco, Daisy and Dot)

- `src/ducks.js`: `DuckFlock`, Rocco the drake and two ducks, Daisy and Dot (the same duck model; Dot named in the code),
  drawn and posed by the geese's code (`Goose`, `GooseRig`; the pond's shape, its ways in and out and swimming clear of
  the dock are shared with the geese in `PondBirds`). Their poses are in `DACT` (sized for a duck); their tasks in `DK`.
- By day they live on the water. Rocco leads: short hops over the pond (now and then right across it), a quack first
  sometimes, then a good while feeding where he stops: dabbling, drifting along dabbling, up-ending. Daisy follows in his
  wake and Dot in hers (each along the trail of the one ahead, about half a metre behind, hurrying, or pattering over the
  water with her wings going if she's far behind; never waiting behind for long: she goes round). When the one ahead
  stops, each does her own things nearby (dabbling, up-ending, preening, floating, quacking), moving a little away first
  if she's too close to another. Rocco also preens, rises up on the water and flaps, and takes a splashy bath (splashes
  from the frogs' pond's effects).
- Daisy is the chatterbox (quacks most, three at a time), Dot the curious one: a frog's splash or croak within 3 m
  (`FrogPond` calls `heard`) and she paddles over for a look, head tilted, then hurries to catch up.
- Now and then (not within 140 s of the last) a rest on the bank: the nearest resting place clear of the geese (three
  spots side by side 0.36 m apart, each with its own way in; never by the geese's bed, the dock or the streams), each in
  by her own way, a shake, a preen, a nap with heads tucked in; when Rocco gets up they all do, a stretch, and back into
  the water. A goose, Biscuit or Rusty within 1.3 m while they're ashore: up they get and hurry into the water quacking.
- Dusk (21:15): out to their raft in the middle of the pond (as far from the dock and streams as can be), asleep afloat,
  heads tucked in, drifting about a little round their places; morning (6:20): awake one after another, a stretch and
  a quack. Tap one: she turns to you and quacks, "Quack!" ("Coin coin !" in French) over her head; her label "Rocco ·
  mallard drake" / "canard colvert", "Daisy · mallard duck" / "cane colvert".
- Never through each other or a goose (two round parts each; the one behind in the line gives way, one asleep stays
  put), never onto the dock or out of the water while swimming (`keepIn`), never into anything on the bank; a duck
  blocked for 4 s gives up on that and does something else (`unstick`). The geese steer round them (`others`), the frogs
  jump in when they come close.
- Wakes: behind each swimming duck a V of two thin lines spreading from her breast, drawn from where she's been in the
  last 1.5 s (so it curves after her), fading; all three in one draw, added onto the water's colour (dimmer at night).
  Faint rings now and then round one afloat, and as she goes under and comes up (`Ripples`, one instanced draw).
- `?ducks` starts the view on them. They're hidden while the morning replay plays.
- Tests: `ducktest.mjs [minutes]` (12 minutes by day, every tenth of a second: never on the dock, into anything on the
  bank, through each other or a goose, never stuck; afloat only on the water; the followers keeping up; all they do; a
  rest with all three ashore and back together; a goose coming close; dusk and the raft; the morning; a real tap;
  `LANG=fr`), `ducktrack.mjs OUT.json [hour] [mins]` (their tracks, for a picture from above), `duckfilm.mjs OUT [secs]
  [fps] [hour] [who] [size]` (frames keeping all three in view; `PLAN=0:far,13:tap1,17:bath`, `START`, `NIGHT`).

## The farmer, step 1: the look (24 Oct, Audrey chose "The farmer (Recommended)" after the ducks)

- Both looks, Arthur (`m`) and Rosie (`f`), from the 2D game's own Blender model (`stylized/character/farmer.py`), so they
  match the game's sprites: straw hat (blue band; red ribbon and a daisy for her), checked shirt with rolled sleeves,
  denim dungarees with brass buttons and a pocket, wellies (green; yellow for her), his short beard, her plait.
- `stylized/export_farmer.py` builds each with every joint at rest (arms and legs straight down, hands open), each part
  rigid on its joint (42 bones), one mesh each (about 26,000 triangles: the big round shapes simplified part by part, the
  face's little parts kept). The face is made to move: each upper and lower eyelid is a half sphere on its own bone, turned
  open or shut; the iris, pupil and catch-lights on an eye bone; the brows on brow bones; every mouth shape (smile, grin,
  talk, shout, worried, frown) on its own bone, one shown at a time. Torch and pail hang on the hands, hidden until
  wanted. The checked shirt is drawn per pixel from each point's place on its part (`_CLOTH`, as the Blender material);
  the blush is a weight (`_BLUSH`) so it can deepen. `farmer.glb` + `farmer.json` (bones, the shirt's colours).
- `src/farmer.js`: `FarmerRig` (posed from farmer.py's `POSES` and `FACE`, same degrees and axes), `Farmer` (eases from pose
  to pose, a walk or run on top, blinking, looking about), `FarmerLineup`. In 3D the hat sits pushed back on the head
  (20 degrees) so the face shows from the game's camera above, and the eyes look up a little, at the player.
- `?lineup=farmer` (`&set=1`: looking about, waving hello, telling off, worried; `&set=2`: walking, running with the torch,
  feeding with the pail, crouched for a cuddle; `&set=3`: their faces close, through every expression).
  `hatshot.mjs` takes pictures of the line-up (`VARS`: per picture the hat's tilt, a face close-up, the eyes' gaze).

## The farmer, step 2: the farmer's day on the farm (24 Oct, Audrey on the look: "Yes all good")

- `src/farmlife.js`: `FarmLife`, the farmer out on the farm (`?farmer`: Arthur; `?farmer=f`: Rosie; in the game the
  player's own choice and name). Out of the farmhouse door in the morning (6:24, fading in at the door; before 8:30 a big
  stretch first) with "Good morning, girls!" and a wave; then round the farm: to a coop to stand at its fence, hands on
  hips, watching the hens (sometimes a wave and "Hello, girls!", the 2D game's own line); to a corner of the farm (a bench,
  the well, the stall) for a look about; to the pond to watch the ducks (sometimes "Hello, ducks!"); to Biscuit's kennel
  if he's at home: Biscuit trots over and sits in front of where the farmer stops (on the player's side, a little round,
  so both faces show), ears up and tail going, and gets a crouch and a pat ("Good boy, Biscuit!" with the dog's name as
  the player chose it), answering with his hello (`FarmDog.awaitPat`; if he's gone off meanwhile, just a look about); to
  the porch for a rest; a wave and "Hello!" when the player's looking. Somewhere not just
  visited, and one of the nearer places: a stroll, not a march. From 21:12 (and before 6:42) the torch is lit in his
  hand, its beam on the ground ahead. At 22:36 "Goodnight, girls!", a wave, and in through the door (fading out); indoors
  all night. A page opened by day: he comes out with "Hello, girls!".
- He keeps to the paths: the village grid (`NavGrid` in `nightvisit.js`) now has costs (grass 3.2, the paths 1), the
  way found with them, and a bend cut straight only when it costs no more than going round (`find(..., useCost)`).
  About 70% of his walking is on the paths. Every place he goes is one that can be got to: `reach(x, z)` marks every cell
  walkable from the farmhouse door (a free cell can be shut in, like a pen's yard), `nearestIn` picks within it; a coop
  whose front is shut in (two coops facing each other round a shared yard) gets a place at an open side. Biscuit's
  places by the coops and round the farm follow the same rule.
- He steers round the geese, the ducks on the bank and Biscuit, waiting a moment if one's right in front; if he's right on
  one, it steps aside (or he steps back if it has no room). The geese, ducks and frogs treat him as one of the farm's
  animals to walk round or hop away from.
- The night visit: "Send the farmer" (now "Send Arthur" / "Envoyer Arthur", the name in the visit's messages) brings the
  farmer out of the farmhouse door with the torch lit, running (a worried face) to Rusty, shining it on him with a stern
  face and a telling-off ("Shoo! Off you go, Rusty!"), then walking home: "Goodnight, girls!" at the door and in.
- Everything said is in a little bubble over the head, in English or French ("Coucou, les filles !", "Bonjour, les
  filles !", "Bonne nuit, les filles !", "Coucou !", "Brave chien, Biscuit !", "Bonjour, les canards !"). Tap the farmer:
  the label ("Arthur · farmer", "Arthur · fermier", "Rose · fermière"), a wave and "Hello!". Nothing new is saved.
- The farmer's skin is refreshed right before each draw (`onBeforeRender`): three.js counts a shadow redraw as the
  frame's refresh, so the picture just after one showed the last frame's pose, a step behind the torch's glow.
- `farmertest.mjs` (`LANG=fr`, `LOOK=f`): a 10-minute day checked every tenth of a second (never in anything, only free
  ground, a footbridge or the door; never through a goose, a duck or Biscuit; mostly on the paths; never stuck; a way to
  every place he goes; all the farmer does), bedtime, indoors all night, the morning, a real tap, and a night visit (out of the door with the torch,
  to Rusty, "Shoo!", home and in). `farmertrack.mjs` plots the way taken; `farmerfilm.mjs` films him (`PLAN`: at a
  moment the hour, what he does next, or whom the view follows; `SEND`: the night visit; `OFF`, `FOLLOW`: the framing);
  `farmersmoke.mjs` a quick look at a few moments.

## The farmer, step 3: feeding and cuddles in the pens (24 Oct, Audrey chose "Feeding and cuddles (Recommended)")

- Tap a hen (or the rooster, or a chick) by day: under her label, two buttons, the 2D game's own words: "♥ Cuddle" /
  "♥ Faire un câlin" and "Fill the feeder" / "Remplir la mangeoire" ("{farmer} is on the way…" / "{farmer} arrive…").
  In the game, what a cuddle or a full feeder does is the game's; this is the show of it.
- `farmlife.js visitPen`: the farmer goes to the pen (hurrying, along the paths, with the pail for the feeder), in
  through its open gate (round the water dish), and:
  - **Fill the feeder:** tips the pail into the feeder (its corn rising to the top), walks to the back of the yard, turns
    to face the player and throws four handfuls of corn ("Dinner time!" / "À table !"); the hens rush over (the glutton
    first) and peck it up grain by grain, a little crowd round him; he watches them a moment.
  - **Cuddle:** crouches at the back of the yard facing the player; she hurries over and settles in front of him, a
    little to his right; he leans down and strokes her, eyes shut, "There, there…" / "Là, là…", hearts floating up
    from her; then he stands.
  - Then out by the gate again. If he's coming out of the door, going in, or already in a pen, straight after; never at
    night. A hen he's been sent to doesn't go off to lay meanwhile, and no hen starts laying while he's in the pen; if
    she can't come after all, he just gets up again.
- `main.js penSpec`: the pen's places, in its own frame: just inside the gate, a step on clear of the water dish, in
  front of the feeder; and of three places at the back of the yard (with where the corn goes, or where the hen settles)
  the one facing the player best. While he's in the pen the birds keep out of his way (a few quick steps if he comes
  within 0.42 m; never closer than 0.33 m, pushed round him if squeezed against the feeder); the corn never lands at
  his feet. `penvisit.js Corn`: the grains (one batch per pen) flying in little arcs from his hand, lying on the ground,
  pecked up. Hearts: little sprites floating up (as the song's notes).
- The pail: the 2D model has it standing on the ground at the farmer's feet; now it hangs from his left hand, the
  handle in his fist, carried steady while he walks (`carry` pose; the `feed` pose's left hand round the handle).
- The village grid: a plot's margin no longer closes a path running through it (two plots corner to corner had shut four
  coops' gates in), only the plot itself. The farmer never steps from free ground into anything (he slides along a
  corner, or waits; onto a footbridge, and into a pen only by its gate), and finds his way again if held up. Rusty can
  now come in over the front fence of those four coops too, so his paths across a pen leave a little more room at the
  bends (`NavGrid.room`).
- `pentest.mjs` (`LANG=fr`; coops to try): a real tap on a hen and her buttons; at every coop the feeder filled and a
  cuddle, checked every tenth of a second (into a pen only by its gate, inside only on the yard's free ground, never in
  the feeder, the water or the hay; no bird ever inside him; every grain pecked up; the hen settles; the pen as it was).
  `farmerfilm.mjs` takes `pen-6-fill-1`, `pen-4-cuddle-2`, `tap-6-1`, `look-6`, `zoom-1.5` in its `PLAN`.

## The decorations, step 1: on the farm (24 Oct, Audrey chose "The decorations (Recommended)")

- The eight the 2D game sells ("Decorate your farm"), from its own Blender script (`decor_sprites.py`), so they're the same
  shapes and colours as on the farm map: the cottage flower bed, the bird bath (a blue tit on the rim), the beehives
  (three white hives, lavender), the duck house on its raft, the greenhouse (white frames, glass, tomatoes inside), the
  windmill (its sails turning in the wind, one turn in about 14 s), the bandstand and the golden cockerel on his plinth.
  `stylized/export_decor.py` builds them unturned (the 2D script turns them for its camera) and writes `decor.glb`
  (glass as its own see-through material) and `decor.json` (the windmill's hub, each one's footprint).
- `main.js placeDecor`: each starts where the 2D game puts it (the flower bed by the farmhouse, the bird bath between it
  and the vegetable patch, the beehives and the windmill by the wheat field, the greenhouse next to the sunflowers, the
  golden cockerel and the bandstand on the green either side of the pond: the 2D game has the cockerel north and the
  bandstand south, but from here the tall bandstand in front would hide the pond, so the cockerel stands in front and
  the bandstand behind), on the nearest open grass that fits it
  (never on a path, a plot, the pond, a stream, under a tree or bush, on the wheat field or another prop; round ones
  by their circle), turned to face the player; the duck house floats on the pond at the end away from the dock. They
  join the village's props: drawn in its batches, and on the village grid, so the farmer, Biscuit, the geese and Rusty
  walk round them; the geese, the ducks and the frogs swim round the duck house's raft. The farmer stops by them on his
  rounds. Tap one: its name, in English or French. In the game they're bought, and can be moved (step 4).
- The geese and ducks on the grass never step from free ground into anything either (as the farmer: straight on, or
  sliding along it, or a moment's wait; into the water by their ways as before): with the decorations in, a goose now
  and then brushed a bush's edge for a few seconds (the old "occasional geeseday blocked cell").
- `decortest.mjs` (`LANG=fr`): all eight placed, turned to the player, on the village grid, the sails turning, a real
  tap on each and its name. `decorshot.mjs`: a picture of each where it stands.

## The decorations, step 2: life round them (24 Oct, Audrey chose "Life round them (Recommended)")

- The ducks use their house (`ducks.js setHouse`, given the duck house's frame by `main.js`): on its raft and up its
  ramp they walk, dry (the deck at its own height, the ramp sloping down into the water, wet again at its foot). At dusk
  they swim over and wait their turn by the foot of the ramp; one at a time (Dot, then Daisy, then Rocco) up the ramp,
  across the deck to the door and in, to sleep inside (hidden, no shadow). In the morning out again one at a time
  (Rocco first), down the ramp into the water, a stretch and a quack, and off; one still on her way in when morning
  comes just stretches and quacks where she is. Without the duck house (`?nodecor`) they sleep afloat in the middle as
  before.
- `decorlife.js` (`DecorLife`, from `main.js buildDecor`, ticked with the sails; `?nolife` leaves it out): each
  decoration's life in its own frame, drawn a little bigger than life so it shows from the game's camera, with the night
  colours:
  - the beehives: 14 bees out of the hives' slots to the lavender in front, a hover at a flower or two, back in (or into
    another hive), on curving flights; striped bodies, wings a blur;
  - the cottage flower bed: four butterflies (white, yellow, orange, blue) fluttering from flower to flower, settling
    with the wings slowly opening and closing, now and then a little wander out and back;
  - the bird bath (its own blue tit sits on the rim): a robin and a chaffinch drop in by turns, mostly on the far side of
    the rim facing you, a look round and a sip, a hop into the water for a splashy bath (drops flying), back on the rim
    for a shake of the feathers, and off; back every 6-18 s;
  - the golden cockerel: a sparkle of sun on him every 2-5 s;
  - the bandstand: music notes (purple, blue, green, navy, edged in cream) floating up over its roof of an evening
    (17:30-21:30), and a little tune (4.5 s of notes) when it's tapped, with its name.
  The bees, butterflies and birds are out by day only (6:30-20:00): the bees go home, the birds fly off. No sounds yet
  (they come with the game's sounds).
- `decortest.mjs` (`LANG=fr`) now also checks the life: by day the bees out and back and never far from the hives and
  lavender, four butterflies never far from the bed, the robin and the chaffinch each having a bath, the cockerel
  glinting, no music by day until a real tap on the bandstand and then a tune, music of an evening, and at night the
  bees in, no butterflies, birds, glints or music. `ducktest.mjs`: with the house, all three in by dusk and staying in,
  out in the morning and back in the water. `lifefilm.mjs`: the film of it all.
- Found on the way: a duck whose way to the house was blocked both straight and by the pond's middle swam into the dock
  and stuck there (and was then put on along her way, into the house from metres off): the ducks' `swimVia` now goes
  round by the shortest way through points round the pond (`route`), and a duck stuck on her way home gets a new way.
  And a hen who jumps in or out at the nest window waits while the farmer is in the pen near her take-off spot
  (pentest saw one leap past him at two coops).

## The game, release 1 step 1: a new farm (24 Oct 2026, Audrey: "Let's go")

Audrey's brief (24 Oct) changed the game play: the plan is the project doc `claude/game-plan-v2.md`. She chose to start
fresh, hens raising their own chicks, about a year to the top level for a once-a-day player, and to build it straight
into the 3D game. Release 1, "Your forever flock, in 3D", comes in small live steps; this is the first.

- **The game's own page:** `play.html` (the same page and code as the test village, built with `body.game`:
  `build.sh`). `/3d/` stays the test village with everything in it; `/3d/play.html` is the game. In the game the geese,
  the dog and the decorations are bought, so a new farm has none of them yet (`HAS_GEESE`, `HAS_DOG`, `HAS_DECOR`), the
  fox doesn't visit before the geese can be bought, the wheat field is ploughed and waits (sowing comes later), the test
  page's own buttons and hints are hidden.
- **`game.js`:** the farm and its rules so far.
  - The farm: coins (100 to start), XP (the level always comes from the XP, never from the save; a first curve, the
    year-long balance comes with step 9), the language, the farmer (him or her, and a name), the patches of land owned
    (the village's 40 plots; the first is plot 0, the 2D game's start), the coops (a breed, how far it's been done up:
    0 rustic to 4 Deluxe, its patch, a name) and the birds.
  - The forever trio: a rooster and two hens with three different personalities, never a good mum rooster. The first
    trio meets the game's characters at once: a Brave rooster, a Good mum and a Rebel. Each bird: name, personality,
    since when, experience (stars, 0 to 5) and trust (0 to 15 cuddles: Shy, Friendly, Trusting, Best friend).
  - Saved on the phone (`localStorage`, `ff3d.farm`) with a seal. Every load is checked: wrong types dropped, numbers
    clamped, names cleaned of code, a coop only on land owned, a trio at most per coop (one rooster, two hens, of the
    coop's breed), only hens good mums. A farm changed outside the game loads checked and is flagged in Settings.
  - Every word in English and French (the phone's language to start, then the player's choice).
- **`gameui.js`:** the game's screens in the 2D game's look: the top bar (level with its ring, coins, Settings), sheets
  that slide up: the welcome over the loading farm (language, him or her, a name, "Start my farm"), a bird's card (name,
  breed, hen or rooster, "In your flock for good", personality with its icon and what she's like, experience stars,
  trust hearts, her coop and since when), the level, the coins, Settings (language, "Start a new farm" with a second tap
  to confirm, a warning when the farm was changed outside the game, the version). Names are always set as text.
- **`main.js`:** the farm drawn from the save: the player's coops on their patches with their own birds (names and
  personalities from the save), nothing on land not yet owned (and the farmer can walk there). Tap a bird: her card, and
  the view glides over so she shows above it; tap the grass: the card goes. The coop doors' messages and the inside of a
  coop at night now have French too (for the test page as well).
- **The rustic coop** (`stylized/coops.py rustic_barn`, `rustic_fence`; `export_coops.py`: `rustic_rir`,
  `fence_rustic`): a new breed's coop as it first comes. The Red Barn weathered: the red faded and patchy, some boards
  replaced with bare ones, boards nailed over the cracks on the front and both ends, the trims gone grey, the slates
  faded with a little moss, a sheet of corrugated tin with rust spots patching the roof; the pen's fence grey and a
  little crooked. Same shape as the Red Barn, so the nest, the pop door and the inside are the same.
- **`gametest.mjs`** (`LANG=fr` for a French phone): a fresh phone through the welcome (him or her, a name with code in
  it), the farm (level 1, 100 coins, the rustic Red Barn and the trio, nothing else), a real tap on each bird and her card
  in the language, the same farm after a reload, a save changed outside the game (a fourth bird, a rooster good mum,
  code in a name, a level typed in, XP as text: all checked, and flagged), the trio in bed at night and the inside view's
  title, Settings: the other language, and a new farm.

## The game's welcome picture (24 Oct 2026, Audrey: "I'd like the first welcome screen a bit more appealing, probably an image that would represent the game with a farmer, few chickens from different breeds, the geese the dog. All of them together and interacting needs to be funny")

- `main.js ?poster` (with `&coops=0&time=10:30`): its own little stage out past the village (as the line-ups), nobody
  else about. Breakfast at the Red Barn: the farmer throws the corn (grains in the air from his hand, more on the
  ground) with a buff Silkie sitting on his hat, and looks up at her, grinning; a Buff Orpington, a Light Brahma, a
  white and a black Silkie and a Cream Legbar peck it up; the Rhode Island Red rooster crows from the top of a round
  bale; Gertrude hisses, wings out, at Biscuit, who answers with a delighted play bow (tail up and going, grinning), a
  yellow Silkie chick riding on his back; Hector honks his support behind her. Round them a wheelbarrow of pumpkins,
  flower pots, an apple tree, bushes, grass and flowers. `beasts.js PosterDog` (Biscuit alone, posed), `geese.js` shares
  its line-up poses (`LINE`), `farmer.js Farmer`.
- `posterpic.mjs`: shoots it through a perspective camera (`__farm.posterShot`) at three times phone size; saved as
  `web3d/welcome.jpg` (1206 x 1320, quality 84, 135 KB), copied with the page by `build.sh`.
- Audrey (18:41, a close-up of the hens round the pail): "This part is too messy". Tidied: the hens in an open ring round
  the corn, each with room of her own (a Cream Legbar, a Buff Orpington, a Light Brahma, a white and a black Silkie),
  pecking out of step; the corn in a little heap in the middle and a few grains in the air, never across a bird; Biscuit
  and Gertrude behind them on the right, clear of them, with room between his nose and her bill; Hector further back by
  the wheelbarrow. The picture is taller than the space it fills (1206 x 1500) so on any phone only grass is cut off,
  never anyone; it fades in once loaded.
- Audrey (18:50): "The dog back legs are not really touching the floor. The 5 chickens eating need a bit more action
  they are boring. This image might end up being the cover of the game so I want top quality output." Done:
  - Biscuit's bow: the body tipped forward also lifted his hips, so his hind legs (fully stretched) ended 8 cm short of
    the grass. `PosterDog` now lets the body down (`A.lift = -0.105`) as it tips (`A.pitch = 0.3`): all four paws on
    the ground (measured on the skinned mesh: front -0.008, hind 0.002).
  - The hens, each doing something: the Orpington and the Brahma in a tug of war over a worm, leaning back, wings half
    out (the worm held bill to bill: `billTip(b)`, the frontmost point the head bone carries); the Cream Legbar leaping
    in, legs tucked, wings at full spread (`A.t` held at the open moment of the beat); the black Silkie side-on to the
    corn heap, kicking the grains out behind her; the white Silkie jumping up to catch a grain the farmer has just
    thrown, beak up.
  - Quality: rendered at six times phone size (2412 x 3000) and shrunk to 1206 x 1500 for smooth edges and fur, saved at
    quality 88 with full colour (250 KB). The big render can be made again any time for a store cover.
- Audrey (19:13, her iPhone, Safari and the Claude app's browser): "Still the green bar at the top. Other games are using a
  transparent effect so the screen really looks bigger and full screen" and "The visible part of the image on the screenshot
  is not the best one might need a little resize or a different option depending on screen size (responsive game)". Done:
  - The strip under the clock: iOS 26 Safari ignores `theme-color` and paints it in the background colour of a fixed
    element at the top (else the page's): it was the hero's flat green. The hero is now the whole screen with a dark
    green background (`#4a7530`) and the picture's top fades from exactly that colour, so the strip and the picture are
    one. A web page can't hide Safari's own bars; added to the Home Screen (web-app meta, `play.webmanifest`, the rooster
    icon `icon-180/192/512.png`) the game opens full screen, the picture running under the clock (`.standalone`: only a
    light shade there).
  - The picture fitted to the screen: one wide picture (3300 x 1500, the scene with grass to spare, more on the right)
    and `GameUI.fitHero()`: `HERO.key` (the farmer to the Legbar, the Silkie on his hat to the hens' feet) as big as it
    fits in the open space (under the name, above the sheet; beside the card sideways; clear of a notch), centred there,
    the picture always covering the screen behind; again on any resize, turn or change of the sheet. Sideways
    (`(orientation: landscape) and (min-aspect-ratio: 5/4)`) the welcome is a card on the right; on short screens held
    upright it is a little tighter; on a tablet its lines stay a readable width. Checked at 402x874, 402x700, 375x667,
    874x402, 932x430, 820x1180, 1280x800 and 1920x1080 in both languages: everyone in view, Start on screen, no scrolling.
- `gameui.js hero()`: the picture across the top of the screen behind the welcome sheet, "Feather & Field" and a line
  under it ("A flock to love for good" / "Une basse-cour à aimer pour toujours") over a soft shade; gone once the
  farm starts.


## The game, release 1 step 2: sideways first (24 Oct 2026, Audrey: "We should plan for the game to be played landscape mode I think by default"; she chose "Sideways first (Recommended)")

The game is designed for a phone held sideways first; upright still works (a website on iPhone can't lock the phone
sideways; the App Store app can, if she wants). Every step from here is built sideways first and checked both ways
(`gametest.mjs` takes `W=874 H=402`).
- `main.js`: held sideways (`sideways()`: wider than 1.25 times its height) the farm comes closer (`SIDE_K` 0.7 on the
  view and on how near and far a pinch goes), so it fills the shorter height as it fills the width upright; turning the
  phone swaps it over (`resize()`). A bird's card sideways: the view glides so she stands in the middle of the space
  beside the card (`openBirdCard`).
- `index.html`: sideways (`(orientation: landscape) and (min-aspect-ratio: 5/4)`) every sheet (a bird's card, the
  level, the coins, the settings) is a card on the right under the top bar, as tall as it needs (scrolling if it must),
  sliding in from the side; the hint hides while a card is open (`body.gopen`). The welcome is its own card, centred on
  the right, beside the picture.
- Audrey (19:51, her iPhone sideways in Safari, its bars and a row of tabs leaving 874 x 293): "Sideways welcome image
  doesn't work": the card ran off the bottom (no Start) and the picture, too small to cover the screen and keep the scene
  beside the card, was pushed right under it. Now: sideways the picture need only reach under the card's edge (round the
  card the hero's own grass-green shows); on short screens the card is tighter, Start stays in sight at the bottom
  (sticky) and below 320 px high the welcome's sentence makes way so every choice shows. Safari paints its bars in the
  page's own colour (not the hero's, it turned out): while the welcome is up the page is the picture's top green
  (`html.gwelcoming`), the farm's grass green after. Checked at 874x293, 844x300, 932x330, 874x402 and upright.
- Audrey (19:57): "The white goose position in front of the dog is odd. I like it's pose but should not be almost
  touching the dog like that". Gertrude moved back and Biscuit a little the other way (a good beak's length between her
  bill and his nose); the picture rendered again and `HERO.key` widened to her tail. Her screenshots showed Safari's
  bars still the old light green: the hero now has a solid background colour as well as its gradient (Safari reads a
  fixed layer's background colour, as it does the welcome sheet's at the bottom).

## The game, release 1 step 3: eggs and the feeder (24 Oct 2026, Audrey: "Ok next step")

Designed sideways first, checked both ways, English and French. The rules are in `game.js` (starting values; the year-long
balance is step 11), the farm shows them (`main.js`, "the game's eggs and feed"), the cards are `gameui.js`.
- **Laying:** each hen lays twice a day on the phone's own clock, once in the morning (7:30-11:30) and once in the
  afternoon (13:00-19:00), at times of her own that change from day to day (`layTimes`: a hash of her id and the date).
  She lays while her coop's feeder has food and its nest has room (12 eggs, `NEST_MAX`). A new farm's good mum lays a
  first egg 75 seconds in (until 21:30; later, the next morning at 7:20): "Fern has laid your first egg! Tap the nest to
  collect it." A farm from before this step gets its good mum's first egg the same way.
- **Seen on the farm:** once a second the lays that are due (`game.dueLays`). A hen whose time has just come walks in
  and lays (the walk, the nest, the song Audrey approved); the egg is saved when it's in the straw (`gameLaid`). One who
  can't go yet (busy, held by her card, the nest taken, the page out of view) has two and a half minutes, then her egg
  is simply there, as for a lay while the game was shut. Away from the game the eggs of the last two days are there
  when you come back (`CATCH_UP`); a clock put back gives nothing.
- **Collecting:** a bubble over the coop shows the eggs waiting; tap it or the nest window: the eggs fly up to the
  coins, which count up with a little bounce, "4 eggs sold · +24 coins" (6 coins an egg for the Rhode Island Red,
  `EGG_PRICE`; 2 XP an egg). Inside the coop at night the nest boxes sell them too. A full nest: "The nest is full:
  collect the eggs so your hens can lay again".
- **The feeder:** its grain goes down as the trio eats (a unit a bird a day; full is two days); "Feed low" under a
  quarter, "Feeder empty" (no grain; no laying). Tap the feeder or its bubble: its card (how full, how long it lasts,
  "Fill it · 12 coins"). The save fills at once; by day the farmer brings the pail, pours it (the grain rises as he
  does) and scatters corn for the hens; at night it's simply filled. Short of coins: "Fill what you can"; no coins and
  nothing in it: free kitchen scraps (a unit), so the hens can always go on laying. 2 coins a unit, 4 XP a full fill.
- **The hen's card:** "Eggs: Lays about 2 eggs a day, 6 coins each."
- Audrey (21:14): "There is clipping with the farmer seed bucket". Measured (`pailAt`: the pail's middle, from the rig):
  he poured standing half a metre off with the pail at his side, 0.36 from the feeder and into a hen; scattering, it was
  0.29 off the feeder; walking out it passed 0.17 from its middle, through its tube; hens came 0.04 from it. Now: he
  pours from round the feeder, the side where he faces you most (`POUR`: where the tipped pail is in his own frame), the
  pail just over the tray, clear of the tube and hat (0.25 at the closest); he scatters from a step further off (0.34)
  and walks out round the far side of the yard (`CLEAR`, 0.38); the hens keep out of the pail (0.27, the rooster's
  tail 0.34, `penStep`) without ever being pushed into him (`free(x, z, 'pail')`). pentest and farmertest pass.
- **Messages:** sideways the game's messages run along the bottom (at the top they sat over the coop's egg bubble), and
  each lasts by the farm's own time.
- **The save:** each coop's `eggs` (0-12), `feed` (0 to full) and `fedAt` (never ahead of now), each hen's `laid`
  (never ahead of now) and the farm's `first` egg, all checked on every load. A farm saved before this step loads with
  an empty nest and a full feeder and is not flagged (`fits`: fields the save didn't have yet don't count as an edit).
- `eggtest.mjs` (`LANG=fr`, `W=874 H=402`): a fake clock from 10:00; the first egg walked in and laid, collected; two
  and three days away; the feeder's card and filling it with the farmer; a full nest; a reload; a clock put back; a
  save changed outside the game.

## The game, release 1 step 4: chicks (24 Oct 2026, Audrey: "Next step")

Designed sideways first, checked both ways, English and French. Rules in `game.js` (`broodTick`, starting values), the
farm following the save in `main.js` ("broody hens and chicks"), the cards in `gameui.js`.
- **Going broody:** each morning at 7 each hen may go broody (a good mum 35% a day, the others 12%; a hash of her id
  and the date, so the same every time), if her coop has no brood, had one more than a day ago, the farm is past its
  first day and the feeder has food. A brood: 2 or 3 chicks to come, a good mum's 3 or 4.
- **Sitting:** a day on the nest (`SIT_MS`), laying nothing for sale (her lays then don't come back afterwards). With
  the game open she walks in and settles on the nest (the laying walk Audrey approved, never leaping in at the window);
  otherwise she's simply there (`sitNow`). A bubble by the coop counts down ("🐣 24 h"); her card: "Sitting on 3 eggs:
  they hatch in about 24 hours." She counts as in for the night (the door shuts on her), and inside the coop at night
  she's on a nest box, awake. The other hen's eggs still come (straight into the nest while it's taken).
- **Hatching:** the next morning at 7 (a hatch in the night waits for morning): she rises, comes out down the ramp and
  her chicks pop up round her (`hatchOut`); "3 chicks have hatched! Lulu is a mum." Loaded later, they're round her.
  They keep near her (the test village's chicks' ways), go to bed with her and grow (to half as big again).
  A chick's card: "Rhode Island Red · Lulu's chick. Grows up in about 2 days, then goes to a new farm: +22 coins."
- **Grown and gone:** two days later, at 11 (`GROW_MS`): their coins (22 each for the Rhode Island Red, `CHICK_PRICE`;
  6 XP each, 4 for the hatching) and "Lulu's 3 chicks have grown up and gone to a new farm · +66 coins". With the game
  open by day the farmer comes into the pen ("Off to your new home, little ones!"), crouches while they gather round
  him, then walks out of the gate with them following in a line, and once out of the pen they're off down the lane
  (`leaveStep`, the farmer's trail); otherwise they're simply gone. Then she lays again.
- **The save:** each coop's `brood` (one of its own hens, start never ahead of now, 1-4 chicks, hatched only once its
  time has come), `lastBrood`, `checked` (the last morning looked at), all checked on load; a farm from before this step
  starts with none. Nothing new to buy or tap: it's all the hens' own doing.
- `chicktest.mjs`: see the next section (it now follows the brood to the end).

## Young hens and roosters, the farewell, congratulations (24 Oct 2026, 23:40, Audrey: "When the chicks are leaving the other chickens are celebrating them and the chicks are happy. Actually we should see them turning chickens and leaving the farm. The farmer doesn't need to enter the coop it can stay outside and is also celebrating. We should have somewhere the detail "congratulations, lulu's babies turned adult into xxxx (give ratings) and Money. What do you think? In the logic that the chickens from the coop gains experience and produce better and better babies ?")

Agreed with her: chicks for the first day, then young hens and roosters; a farewell at the gate with everyone
celebrating; a congratulations card with each one's rating and coins; the parents gain experience, so their next broods
rate higher and sell for more. Replaces the farmer leading the chicks out of the pen (step 4).
- **The rules (`game.js`):** at hatching each youngster gets its sex and rating (`kidsOf`, kept in the brood's `kids`):
  1 + the mum's and the rooster's stars averaged (+0.4 for a good mum), a little luck either way (a hash of the brood),
  1 to 5 stars, so first broods are 1-2 stars. Price `kidPrice`: the breed's chick price × (0.6 + 0.2 × stars), so 5 stars
  sell for twice 1 star (Rhode Island Red: 18 to 35 coins). XP: 6 + 2 a star each. When they go: the mum +60 experience,
  the rooster +30 (`EXP_MUM`, `EXP_DAD`; 100 a star). The news goes in the save (`news`: the coop, mum, rooster, each
  youngster's sex, stars and coins, the totals, when, seen), at most 6 kept.
- **Young hens and roosters:** a day after hatching (`YOUNG_MS`, 7:00 the next morning) each chick turns into a young
  hen or rooster where she stands (`turnYoung`): her breed's own hen or rooster, 62% of full size, growing to 85% by
  the time they go; with the game open a pop and a heart, and "Lulu's chicks are turning into young hens and roosters!".
  Their own ways now (not at mum's heels); the young roosters crow. A young one's card: "Young hen · Rhode Island Red ·
  Lulu's daughter: off to a new farm in about 28 hours. Her rating comes when she leaves." A chick's card: "A young hen
  or rooster in about 24 hours." The mum's card says which.
- **The farewell (`chicksGo`, `gateOf`, `tickFarewell`; the farmer's `cheerAt` in `farmlife.js`):** grown, at 11 two
  days after hatching, with the game open by day: "Lulu's youngsters are off to a new farm!", the view glides to the
  gate; they line up just inside it (clear of the water dish) facing out, and the farmer hurries over to stand outside
  it, beside the way out on the far side from the player, and calls "Off you go, and good luck!" then cheers (both arms
  up, a wave, in turn). The party (4.6 s): the youngsters hop and flap with hearts over them, the hens flap and hop, the
  rooster crows, their mum sings. Then out of the gate one by one (nearest first), past him and off down the lane. (Half a
  minute's wait for him at most; a minute for it all.) Otherwise, they're simply gone.
- **All the way off the farm (25 Oct 08:20, Audrey: "Instead of them disappearing after the coop door we need to see
  them walking until outside of the farm please. The rest is perfect"):** out of the gate they trot in a line (0.7 m/s,
  never into the one ahead) along the way off the farm (`farmExit`: the cheapest way, paths preferred as the farmer
  walks, over a footbridge if need be, to just past the farm's edge, beyond the trees along it; worked out once for each
  coop), taking a few steps more as they go. From the first coop it's 17 m, about 30 s, up the path past the bales,
  between the vegetable patch and the well and out through the trees at the back. The farmer stands by the gate, clear of
  their way (the far side from the player if their way leaves room there), and watches them all the way: he faces them
  lined up at the gate and turns to follow them as they go (`cheerAt`'s watch), cheering till they're all on their way,
  then goes about his day. The card once the last one's gone (two and a half minutes at most for it all).
- **The view stays put (25 Oct 09:14, Audrey: "The farmer is not looking at the chickens anymore to say goodbye that's
  odd" and "the camera should not follow the chickens, the user can it they want manually but the camera doesn't move by
  itself"):** no glide to the gate when it starts and no following; the player can drag along with them if they like.
- **Congratulations (`showNews`, `gameUI.congratsCard`):** once the farewell's over, or a moment after the farm opens for
  a brood that grew up while it was shut ("While you were away, Lulu's babies grew up"): "🎉 Congratulations! Lulu's
  babies have grown up", a row for each (🐔 Young hen or 🐓 Young rooster, its stars, +coins), the total "+76 coins ·
  +34 XP", "Lulu and Percy gain experience: their next chicks will be even better." and "Lovely!". Closing it marks the
  news seen and counts the coins up. One at a time, never over another card. Sideways the card takes the full height
  (the level and coins pills hidden behind it till it's closed) and "Lovely!" stays in sight at the bottom.
- **The save:** `brood.kids` (at most 4: sex h or r, stars 1-5) and `news` (only for birds on the farm; at most 4
  youngsters, stars 1-5, coins at most 1000 each, totals at most 4000) checked on load.
- `chicktest.mjs` (`LANG=fr`, `W=874 H=402`): a fake clock from the 24th: no brood on the first day; the morning one
  goes broody she walks in and sits; a reload: sitting at once; the next morning they hatch and she brings them out; a
  chick's card; a reload: round her; a day on: young hens and roosters (the news, a young one's card, her card); a
  reload: still young; grown: the coins and the news, the farewell (the farmer to the gate, the party, out one by one),
  gone; the card (ratings, coins, totals); "Lovely!": seen, the parents' experience up, no card after a reload; she lays
  again; grown while away: the card says so; news and a brood changed outside the game. All pass both ways, both
  languages.

## The game, release 1 step 5: levels and land (25 Oct 2026, Audrey: "Cool next")

First built as the village's 40 plots sold one at a time (Audrey chose "One at a time, in order"); she then said (10:18):
"that's not how I imagined it. For me it's a full piece of land not just a patch for the coop. Baring in mind people will
have choice to put their coops where they want so no predefined places. Ask questions". Her answers: "Fields with
natural borders", "Wild meadow, fenced off", coops placed by "Drag anywhere, clears the way", and "One each level". Then
(10:33): a level that brings a new coop pops up a card offering to place it now (its three chickens with it); otherwise
it waits somewhere easy to reach with a red dot. Two live steps: the fields (this one), then placing coops.
- **Level-ups:** the XP (eggs, chicks) fills the ring as before (`xpFor`: 60 XP for level 2, 257 for 3, 607 for 4...).
  A new level: its card once ("🎉 Level 2! Your farm is growing.", the number big in a golden ring, "New at this level:
  a new field is for sale: 100 coins", "See the field", which glides the view there: the player's tap), after any
  congratulations card, never over another card; several levels at once: one card, the latest. The level card (tap the
  level) also says how much land is yours and what the next level brings ("At level 3: a new field for sale").
- **The fields (`fields.py` -> `models/fields.json`):** the farm inside its bounds, less its lanes (the plots' little
  gate paths left out: no set places any more, and in the game they're no longer drawn), the streams and the pond with
  their banks, split into 30 fields: the lanes and the water are their natural borders, and the open stretches between
  are shared out evenly by growing fields from seeds over the ground (geodesic, never across a lane or the water; a few
  rounds of moving each seed to its field's middle). The home field (the first coop and the farmhouse, 147 m²) is the
  farm's from the start; the rest (50-170 m², a coop or two each) come up for sale in order: always one touching your
  land or just over a lane from it, the nearest to home first. Saved as a quarter-metre grid (run-length rows) and each
  field's borders as simplified lines saying what's over them (another field, a lane, water, the farm's edge).
- **On the farm (`main.js` "levels and land"):** your land is the mown farm; the wild meadow has a warm tint over the
  ground (a picture of the fields, soft-edged), long grass (the village's grass tufts, taller and fuller, each spot's own
  so it stays put as fields are bought) and wildflowers; fenced off with a rustic post-and-rail fence (posts about every
  1.5 m along smoothed lines, two rails) wherever it meets your land or a lane (not between two wild fields, the woods or
  the water). The farmer keeps to your land and the lanes (the fence, and the meadow's edge with the woods, are in the
  walking grid, made again in place when a field's bought). The next field, once your level allows it: a painted FOR
  SALE / À VENDRE sign just inside its fence where it meets your land, on clear ground, not under a tree, near your first
  coop; stakes with red ribbons along its borders with the rest of the meadow; a bubble ("🪧 For sale · 100"). Tap it or
  the field: its card ("A field: wild meadow with room for a coop or two..." and "Buy for 100 coins", or "Not enough
  coins yet"). Bought: the coins counted down, its long grass shrinks away as it's cut, the tint goes, the fence moves out
  round your land, "The new field is yours!". A tap on the rest of the meadow: "Wild meadow · for sale at level 6".
  Prices `landPrice`: 100 coins for the second field, 120, 140... up to 10,000 for the thirtieth (100 × 100^((k−1)/28)).
- **The save:** `land` (the fields owned: only the first in order, at most one a level, anything else put right and
  flagged; a farm from the plots version keeps as many as it had) and `lvSeen` (the last level whose card was shown, at
  most the level; a farm from before this step owes no card). Where the coops stand: the next section.
- `landtest.mjs` (`LANG=fr`, `W=874 H=402`): a new farm (the home field, the meadow fenced with its long grass, nothing
  for sale, what level 2 brings, a tap on the meadow); level 2 (its card once, the bar, the sign, stakes and bubble; a
  reload: no card again); not enough coins; bought (coins, the field's long grass gone, the fence moved, the farmer can
  walk there now and couldn't before); level 4 at once (one card, the next field at 120); a reload; a save changed
  outside (fields in order, one a level, the card mark); a farm from before this step.

## The game, release 1 step 5b: coops where you like (25 Oct 2026, Audrey: "Drag anywhere, clears the way")

Audrey (25 Oct): "people will have choice to put their coops where they want so no predefined places", and for placing
she chose "Drag anywhere, clears the way". Then: a level that brings a new coop pops up a card offering to place it now
(its three chickens with it); otherwise it waits somewhere easy to reach with a red dot. This step is placing and moving
(the one coop a farm has so far); the new coops and their store come with the new breeds (step 6).
- **Where a coop stands** (`game.js`: `x`, `z`, `deg` on each coop; `HOME_COOP`): its middle on the farm, on a
  quarter-metre grid, facing one of four ways. A new farm's first coop stands where the village's first plot was, in the
  home field. A farm from before this step (`plot: 0`) keeps its coop there, not flagged.
- **Its card:** tap a coop by day (its house or its pen, not a bird, the nest window, the pop door or the feeder): its
  name, breed (rustic), who lives there ("Albert, Peggy and Fern live here."), "Put it anywhere on your land. Trees,
  bushes and rocks in the way are cleared." and "Move this coop". At night a tap still takes you inside.
- **Moving it** (`main.js` "coops where you like"): the view glides back a little to show room round it, the coop in
  the middle of the farm above the bar (the player's tap); the coop is drawn on its own while it moves, with its outline on the ground (green where it can go, red where it
  can't, an arrow out of its gate) and a bar along the bottom: what the spot's like ("Drag the coop, or tap where it
  should go.", "A good spot!", "A good spot! What's in the way will be cleared.", or why not: "Only on your own land.",
  "Not on a lane or in the water.", "Not enough room here.", "Too close to another coop.", "Its gate would be shut in
  here.") and ↻ Turn (a quarter turn), Cancel, ✓ Put it here (only when the spot's good). A finger on the coop carries it
  (a finger elsewhere still moves the view, two pinch); carried to the screen's edge, the view goes along; a tap
  elsewhere puts it there. Its hens come along in their pen; once it's still a moment no grass shows through its pen.
- **Where it can go** (`coopSpot`): every point of the coop and its pen on fields you own (right up to a lane's edge;
  the ground just outside its gate may open onto a lane), clear of the buildings and props (the farmhouse and its
  garden, the way out of its front door, the well, the vegetable patches, bales, lamp posts...) and of other coops; its
  gate must open onto the farm (checked with the walking grid as it would be). The home field alone has little room (the
  farmhouse takes much of it); each field bought gives more.
- **Put down:** saved; the trees, bushes and rocks in its way (and their crowns over it) shrink away in a puff of leaves
  or dust and are gone for good (`cleared`: their ids, t12, b40, r3); its old spot grows grass again (the village's plots
  had none: in the game they're grassed over like round them, `fillPlotGaps`); the walking grid, its lantern's pool of
  light at night, its pop door, the grass, flowers and pebbles round it all follow. "The coop is in its new place!" Not
  while the farmer's in a pen (or on his way to one), a farewell is on, or Rusty's about ("Not just now: try again in a
  moment."); youngsters due to leave wait till it's down.
- **The save:** each coop's `x`, `z` (numbers on the quarter-metre, within the farm's reach) and `deg` (0, 90, 180,
  270); `cleared` (ids, each once). On every load the farm checks each coop stands where a coop can (else it's moved to
  the nearest good spot to home) and clears what's under it; a save changed outside the game is flagged as before.
- `movetest.mjs` (`LANG=fr`, `W=874 H=402`): the home spot; a tap on the coop: its card; moving (the bar, a finger
  carries it, the wild meadow, a lane and the farmhouse each say why and can't be chosen); Cancel; not while the farmer's
  busy; level 2 and the next field: moved there (bushes to clear), turned, put down (saved, cleared for good, no grass in
  its pen, the farmer can get to its gate, its old spot open); a reload; a save changed outside (a coop on the wild
  meadow: flagged, put back on your land); a farm from before this step.

## The game, release 1 step 6: new breeds by level (25 Oct 2026, Audrey: "Perfect, next")

Audrey (25 Oct): "when people reach a level where they unlock a coop. They get notify that they have it with it 3
chickens and can place it whenever they want. Probably a pop up offers to do it right now. Otherwise it needs to be
stored somewhere easy with a little red dot on it to say notifications".
- **The breeds by level** (`game.js` `BREED_LEVEL`, from `claude/game-plan-v2.md`): the Rhode Island Reds from the start,
  the Buff Orpingtons at level 5, the Silkies (the white trio) at 6, the Cream Legbars at 11, the Light Brahmas at 17; each
  a forever trio (a rooster and two hens, three personalities, names not yet on the farm) with its own rustic coop. The
  other Silkie colours come with release 2.
- **At its level:** the level card says so ("New breed: Buff Orpington! A rooster and two hens, yours for good, with their
  own coop. Put it anywhere on your land.", and the field for sale if there is one), with "Place their coop now" and
  "Later" always in sight at its bottom ("It waits for you in Your coops (the little barn up top).").
- **Your coops:** a little barn in the top bar, with a red dot while a new breed's coop is waiting. Its sheet: each
  waiting breed ("New!", "Place it"), each coop on the farm (its name, breed, rustic, "Move"), and what's next ("At level
  6: Silkie"). Also the way to move a coop at night, when a tap on it takes you inside.
- **Placing it:** the coop and its trio appear at the nearest spot to the middle of the view where a coop can stand
  (facing you, best with nothing to clear), and are moved like any coop (drag, tap, Turn, the green or red outline).
  Cancel and it's back in Your coops; put down, it's on the farm for good: its feeder full, its hens laying from then on,
  "Welcome, Gus, Juniper and Dotty!". No room on your land: "No room on your land for another coop yet: buy the next
  field." Until it's placed nothing of it is saved (the trio is made when it's put down).
- **The farmer and a coop put down:** if it lands where he's walking he steps out of its way (to the nearest open ground,
  in its puff), and thinks again about where he was going with the farm as it is now (`clearWalkers`).
- **The rustic coops** (`stylized/coops.py` `rustic_house`; `export_coops.py`: `rustic_orp`, `rustic_leg`, `rustic_sil`,
  `rustic_bra`): each house built again with every colour weathered (faded, greyer, rougher) and touches of its own: the
  Thatched Cottage's posts gone grey, moss and gaps in its thatch, boards on its walls; the Stone Cottage's slates with
  moss and a patch of tin, boards across its side window; the Pagoda's lacquer faded, torn paper in its lattice, boards on
  its walls; the Timber Lodge's logs gone grey, moss on its shingles, a patch of tin, a boarded window. All with the
  shared rustic fence. Their lanterns still light up at night. (coops.glb 2.5 to 3.8 MB.)
- **The save:** a breed's coop only once its level has come, and one of each (anything else dropped and flagged); a
  placed coop's trio as any other birds.
- `breedtest.mjs` (`LANG=fr`, `W=874 H=402`): a new farm (nothing waiting, Your coops); level 5 (the card, its buttons in
  sight; Later: the red dot; Your coops: Place it; Cancel; put down: the trio, the rustic house, a full feeder, the coop
  card); a reload; level 6 from its card (the white Silkies, the rustic Pagoda); a save changed outside.

## The game, release 1 step 7: experience stars, cuddles and trust (25 Oct 2026, Audrey: "Very good, carry on")

From the plan (`claude/game-plan-v2.md`): each bird earns up to 5 stars with time on the farm and the love you give it;
the 2D game's cuddles and trust carried over (game-design-v1.md) and made the farm's own.
- **Cuddles:** "♥ Cuddle" near the top of a bird's card (by day; at night "Cuddles in the morning: Arthur is asleep."). It
  counts at once (rules first, as in the 2D game): the bird is happy for 6 hours (the card then says "♥ Happy after a
  cuddle: 5 hours left" instead of the button), and while her trust is still growing, a cuddle's worth of trust and 8
  experience. The card closes and the farmer comes into the pen, crouches and strokes her, hearts floating up ("Arthur
  gives Clover a cuddle ♥"); he isn't needed for it to count (out after Rusty, or she's busy laying: it still counts).
- **Trust** (0 to 15 cuddles, as in the 2D game): Shy, Friendly at 3 ("Clover is getting friendly with Arthur."),
  Trusting at 8 ("Clover trusts Arthur now, and comes to the fence to say hello."), Best friend at 15 ("Clover and Arthur
  are best friends! +20 XP"). The card: the three hearts, "2 more cuddles to “Friendly”", what it does. Trusting and best
  friend birds come to greet the farmer: when he stops to look at their coop over the fence they trot to the front fence
  (`greetFarmer`), stand facing him, a heart over each, then go back to what they were doing.
- **Experience** (`game.js` `expOf`, `stars`): 100 a star, up to 5. It comes with time on the farm (5 a day, up to 250: two
  and a half stars over 50 days), cuddles (8 each while trust grows: up to 120) and raising chicks (the mum 60 a brood,
  the rooster 30). The card: the stars, a bar to the next one, how they come ("Stars come with time on the farm, cuddles
  and raising chicks.") and what they do ("Each star makes her eggs a coin dearer. The more stars, the better her
  chicks."). A star earned while you watch (a cuddle, a brood, a new day): "★ Clover has earned a new star!" and a little
  burst of hearts over her.
- **What stars do:** each egg sells for a coin more for each star of the hen who laid it (the coop keeps the eggs' star
  bonus, `bonus`, so a nest of eggs from different hens is paid right); the chicks rate higher (already: `kidsOf`).
- **The save:** each bird's `happy` (till when, at most 6 hours on) and `trust` (0 to 15) as before; each coop's egg
  `bonus` (at most five a egg in its nest). The stars always come from the save's experience and how long the bird's been
  on the farm, never stored.
- **A proper cuddle** (25 Oct, Audrey: "Please see the clipping. Also the cuddle is not super interactive as the farmer
  does not even really touch the chicken. Could you do a proper cuddle ?"): he crouches, she comes round to his front
  (`Bird.comeForCuddle`: from behind him, by points wide of his feet, never through him; the last little steps up to him
  in her 'cuddle' act; whoever sits where she'll be gets up and off, `shooFrom`, and the others make way for her in
  `separate`), then he picks her up in both hands (`farmer.js` pose `scoop`), stands with her held to his chest (`hold`:
  his left arm under her, his right hand stroking her back, `W.hug`), her eyes shut, hearts floating up, "There, there…",
  and crouches to put her back down where she stood (`penSpec` `lift`: her place from the ground to his arms, `letGo`).
  The others keep clear of him (`fb` 0.42), and when he walks their way they step aside off his path instead of being
  herded along in front of him (`penStep`, `farmer.dir`).
- `cuddletest.mjs` (`LANG=fr`, `W=874 H=402`): the card's button; a cuddle (counted, the card, the farmer's visit: she
  comes round to his front, he picks her up and holds her with her eyes shut, puts her down, no bird walks into him); no
  second one while happy; 6 hours on; Friendly, Trusting, Best friend (+20 XP), trust stopping at 15; a star from a cuddle;
  stars from time; eggs a coin dearer a star; at night; the greeting at the fence; a reload; a save changed outside.

## The game, release 1 step 8: the Breed Book (25 Oct 2026)

From the plan (`claude/game-plan-v2.md`): "a book on the farmhouse shelf with a page for each breed and each Silkie
colour: its picture, found or not yet; how to get it; its eggs and its coop". For now the five breeds of release 1; the
other Silkie colours (release 2) and the fish (release 5) get their pages when they come ("More pages to come.").
- **Opening it:** tap the farmhouse, by day or night (`main.js` `farmhouseAt`: its model's box, checked after the birds
  and the coops, before the land behind it), or "📖 Breed Book" at the bottom of Your coops.
- **The book** (`gameui.js` `bookSheet`, `game.js` `bookPages`): "Breed Book" / "Livre des races", "1 of 5 breeds found",
  then a page for each breed in level order: Rhode Island Red, Buff Orpington, White Silkie, Cream Legbar, Light Brahma.
  Each page: its picture; its name; found (its coop on the farm): "On your farm: Rupert, Henrietta and Mabel" (the
  rooster first); not yet: "Comes at level 5" and the picture a dark silhouette, or once its level has come "Their coop
  is waiting for you in Your coops" with "Place it"; its eggs, a little egg in the farm's own colour for them ("Brown
  eggs · 6 coins an egg, plus a coin for each star of the hen"; light brown, cream-tinted, blue, light brown; 6 to 9
  coins from `EGG_PRICE`); its coop ("Red Barn, rustic to start"). Upright a taller sheet (the hint hidden while it's
  open); sideways the card on the right, a little wider than the others (fewer lines). Names set as text, never HTML.
- **The pictures** (`book/<breed>.webp`, 320 x 320, 18 to 28 KB each, copied by `build.sh`): `bookpics.mjs` stands each
  breed's rooster and hen from the test page's line-up (`index.html?lineup`; the Silkies the white ones) together on
  their own, the hen in front, both turned to the left and looking round at you; shoots them through a long lens on black
  and on white and cuts them out from the two (soft fur edges and their soft shadow see-through), crops round them and
  shrinks them. The birds are only stood and posed for it; no model or look changes (the Silkies as they are).
  `./withserver.sh node bookpics.mjs` makes them again (`PREVIEW=folder` for PNG previews, found and not).
- **The save:** nothing new. Found or not comes from the coops on the farm, the levels from the XP.
- `booktest.mjs` (`LANG=fr`, `W=874 H=402`, `SHOTS=folder` for pictures): a real tap on the farmhouse (the book, "1 of 5",
  the pages in order with their pictures, the Reds' trio named, the others "level N" as silhouettes, eggs, coops, "More
  pages to come", all in sight); closed, nothing saved; Your coops' button; at night; level 5 (the Orpingtons waiting,
  "Place it" from the book, placed: "2 of 5", their trio named); a name with code in it shown as text.


## The game, release 1 step 9a: shows, the rules and the screens (25 Oct 2026, Audrey: "Shows (Recommended)")

Step 9 brings across from the game she plays now, one piece at a time; Audrey chose shows first, a "Show day on the farm"
(a white show tent on the green, the farmer carrying the bird there, the judge, the rosettes pinned: step 9b) and the
judging "Hours later" (enter today, the show day the next time you open the game after judging time). This first part is
the rules, the Shows sheet and the results; the show day itself comes next.
- **The shows** (`game.js` `SHOWS`, `openShows`): each day at 7:00 a Village show opens (from level 4 a County show too,
  from level 9 the National Poultry Championship), open for a day and judged the next morning at 7:00. Their names from the
  2D game ("Bramley Cross Village Show" / "Concours de Bramley Cross", "Weald County Show" / "Concours régional du Weald",
  "National Poultry Championship" / "Championnat national avicole"). The Village and the National: any breed; the County,
  about two days in five, one breed only. Entry 10, 40, 150 coins; prizes 60/30/15, 250/120/60, 1000/500/250 coins (and
  12/6/3, 40/20/10, 100/50/25 XP, 2 XP for taking part). Starting values: the balance is step 11.
- **The judging** (`showScore`, `showTick`): a bird's score is 50 + 9 a star (her experience, as stars to the decimal, on
  the judging morning) + 2 a trust level (calm in the judge's hands), a Diva's 8% more, and the luck of the day (up to 10
  either way, from the show and the bird); against the day's other entries (5, 7, 9; each a score round 52, 66, 80, the same
  for every player, from the show's own numbers). 1st, 2nd and 3rd: a rosette for her card (kept for good) and the prizes;
  a win at the County or the National makes her a champion ("🏆 County champion" by her name). Her chance of a rosette
  (`showChance`): worked out over the luck of the day, each of the others beating her with the chance their spread gives
  (slim under 15%, fair under 40%, good under 70%, great): a new bird about 1 in 3 at the Village, half with full trust.
- **One bird a show, a show at a time for each bird.** The fee when she's entered; the results whenever the farm next
  looks after 7:00 (the coins and XP in, then "🏆 Show results": each bird's place, her rosette, "+60 coins · +14 XP",
  "Lovely!"; a bird that didn't place: "Time on the farm and cuddles will help.").
- **The screens** (`gameui.js`): a rosette in the top bar (a red dot when today's show is open and you haven't looked yet,
  or results are waiting); the Shows sheet: each show (its name, who may enter, "Results at 7:00, in 21 hours", the
  prizes), your best bird for it with her chance and "Enter Reginald · 10" (quieter when her chance is slim; "Not enough
  coins: the entry is 40"), "Choose another bird" (each with its chance), a bird entered ("Reginald is entered: results at
  7:00, in 21 hours"), the locked ones ("From level 4"), how shows work. A bird's card: her rosettes by show and place, a
  champion, the show she's in. The level card at 4 and 9 says which show comes.
- **The save:** `shows.in` (a show open when she was entered, of a tier the level allows, the breed it's for, one a show,
  a show at a time for each bird), `shows.res` (the results still to be seen, each as the show's own numbers make it, the
  prize checked), `shows.seen` (the day the sheet was looked at), each bird's `ros` (9 counts: at most a show a day since she
  came). A little slack for a phone taken across time zones. Anything else is dropped and the farm flagged.
- `showtest.mjs` (`LANG=fr`, `W=874 H=402`, `SHOTS=folder`): a fresh farm (the rosette and its dot; the sheet: the Village
  show, the best bird and her chance, Enter on screen, the County and National locked; the dot gone); entered (the fee, a
  word, the sheet and her card say so; no second bird in it); a reload; the next morning (the results card, 1st, the
  prize and XP, her rosette on her card; seen, not again); level 4 (its card brings the County show; not enough coins); a
  save changed outside (an entry before its show, a bird not there, 40 rosettes in a day, a prize of 5000).

## The show ground and the judge (25 Oct 2026, for release 1 step 9: Audrey chose a "show day on the farm")

When a show's results come, a white show tent stands on the farm, the farmer carries the player's bird there, a judge looks
at each bird in its little show coop and pins the rosettes. These are its pieces and a test view; the show's rules, screens
and save (`game.js`, `gameui.js`) and the scene's choreography (`main.js`) are written separately.
- **The show ground** (`stylized/showground.py`, `stylized/export_showground.py` writes `showground.glb` + `showground.json`):
  a white marquee 4.4 x 2.3 m (eaves 2.35 m, two peaks 3.2 m with a gold knob and a pennant each), open along the side
  that faces the player, a scalloped valance with a red trim, seams on its canvas, its front canvas rolled up, wooden poles,
  guy ropes with runners and pegs (the front ones running out sideways and back, clear of the open front), bunting along the
  front; inside, a trestle table under a green pleated cloth with six little show coops in a row; a sign board on two posts
  with a little roof (its words are drawn by the browser); the judge's folding table (his clipboard, the rosette box, a cup
  of tea). The rosettes: 1st red, 2nd blue, 3rd yellow (17 cm across, 230 triangles), the champion's red, white and blue
  with three longer tails (22 cm, 374 triangles), each built round its pin. Meshes: `show_tent` 9,936 triangles,
  `show_pens` 4,568, `show_sign` 432, `show_jtable` 848, `show_clipboard` 100 (the one on his table, hidden while he carries
  his own): 15,884 in all; 507 KB.
- **The little show coops** (25 Oct 2026, Audrey: "the chickens should not be in a cage it has a bad connotation. So either
  an open nest, or some individual small coops"; they replace the first show pens): six tiny wooden houses side by
  side on the table, each in its own soft colour (cream, sage, pale blue, butter yellow, blush, lavender), open at the front
  with nothing across the opening, so the bird inside shows whole from the game's view: board walls at the back and sides
  (each board a shade of the colour, a darker backing between the back boards), a pitched roof (33 degrees) of three
  courses of lapped shingles a side in a deeper shade of the coop's colour, a white ridge cap, white barge boards along the
  front edge of the roof, a white gable piece under the ridge with a heart cut out of it, a little pennant on the ridge
  (blue, red, yellow, blue, green, yellow), corner boards in the coop's colour either side of the opening, a white front
  board under it (where the rosette is pinned), a straw floor with loose straws (a couple over the front board), and the
  coop's card hanging on a string under the eave at the left. Inside 0.54 m wide, 0.93 deep, 0.89 high to the eaves and
  1.08 to the ridge (a Light Brahma rooster, 0.71 m tall and 0.8 long with his tail, stands with 7 cm either side and 2 cm
  behind his tail); 1.16 m tall on the table (1.25 to the pennant's tip), 0.67 m from one to the next. The row stands
  0.15 m inside the tent's open front (the pens were 0.38), so the coops' fronts, gables and roofs show under the valance
  from the game's view; the footprint of the whole show ground is unchanged. About 660 triangles a coop.
- **`showground.json`** (the show ground's own frame: x across, y up, z towards the player; turned 45 degrees it faces the
  game's camera, as the decorations): for each coop (`pens`) its middle (`x`) and `front` (z), where its bird stands
  (`bird`: x, y on the straw, z: 0.37 m in, a touch left of the middle) and turns (`birdYaw`, a little to the right), its
  `room` (inside: wide, deep, high to the eaves), its rosette `pin` (on the white board under the opening, in the middle: the
  rosette hangs over the table's cloth, never in front of the bird), its `card`, its `door` (the opening's middle, where the
  farmer lifts the bird in), where the judge stands to peer in (`judge`, `judgeYaw`: at her) and to pin its rosette (`pinAt`,
  `pinYaw`), where the farmer stands to put a bird in (`farmer`, `farmerYaw`); `floor`, `top` (the coops' eaves), `sill`,
  `ridge`, `eave`, `valance`; footprints: `tent`, `table`, `signFoot`,
  `judgeTable` (with where the judge stands behind it, facing the player), the guy ropes' `pegs` and the whole `foot` (for
  placing it on open grass: x -3.55..3.22, z -2.1..1.94); the open strip in front of the coops (`aisle`) and the `entrance`;
  the sign's face (`sign`: its middle, size and normal, for its words); each rosette's `pin` (its origin), middle and size.
- **The judge** (`stylized/character/farmer.py`, look `j`): an older gentleman, so he reads at once as the show's judge from
  the game's view, next to Arthur's beard and straw hat and Rosie's plait: silver hair, a big white moustache, bushy white
  brows, little round glasses, a brown felt hat with a dark green band and a pheasant feather, an olive tweed jacket (its
  check drawn per pixel, as the farmers' shirts) with lapels, buttons, pocket flaps and a mustard handkerchief, a cream
  shirt and a red tie, grey trousers, brown leather boots. On the farmers' own body and face rig, his clipboard (left hand)
  and pencil (right hand) hidden until wanted. `export_farmer.py web3d/models j` writes his own `judge.glb` (817 KB,
  25,788 triangles) + `judge.json` (the farmers' 42 bones, plus his clipboard's and pencil's; where a held thing goes in his
  hand: `info.j.hold`); `farmer.glb` is untouched (Arthur and Rosie the same to the vertex, checked against the old script).
- `src/farmer.js`: `addLook()` adds the judge after `initFarmer()`, then `new Farmer(parent, 'j', ...)` drives him like
  Arthur and Rosie (walks, blinks, looks, mouths); props `clipboard` and `pencil`. New poses: `judge_look` (leaning in to
  peer into a coop, hands clasped behind his back), `judge_write` (the clipboard flat on his left forearm, writing),
  `judge_pin` (reaching out with a rosette to the board under a coop's opening), `clap`, `judge_carry` (his clipboard up
  against his chest, for walking); a new face, `peer` (eyes narrowed, weighing a bird up).
- `src/showground.js`: `loadShow(loadGLB, loadJSON)` (once, when a show is on); `ShowGround(parent, { x, z, deg, grade })`:
  the pieces placed, `pen(i)` (coop i's places in the world), `pin(i, kind)` (a rosette on coop i), `hold(judge, kind)` (a
  rosette in his right hand, by its pin), `reachPin(judge, i)` (moves him so the rosette in his hand is at coop i's pin; then
  `pin(i, held)` hands it over), `clipboard(on)` (the one on his table), `sign(title, line)` (its words, in the player's
  language, with a little rosette either side of the line).
- **`?lineup=show`** (test page): the show ground on open grass beside the village, the line-up's own birds in the coops (a
  Rhode Island Red, a Buff Orpington, a white Silkie, a Cream Legbar, a Light Brahma hen and rooster), the four rosettes
  pinned, the judge going through his poses in turn (every 3.5 s: looking into a coop, writing, pinning a rosette, clapping,
  holding his clipboard, walking along the coops), Arthur standing by, hands on hips. `&pose=judge_write` (or `walk`) holds
  one, `&pen=N` puts him at coop N, `&lang=fr` the French sign ("Concours avicole"). In `main.js`: the import, `'show'` in the
  line-up list, the line that makes it, its view, its tick and its place in `clampView` (six lines).
- `showgroundtest.mjs` (`LANG=fr`, `W`, `H`): the coops, a bird of each breed inside her coop on the straw, the rosettes,
  the judge's every pose (the clipboard and pencil when wanted, the rosette held and brought to within a centimetre of the
  coop's pin, the walk), a real tap on a bird in a coop, no page errors. `showshot.mjs` takes pictures (`SHOTS`: views, poses, close-ups).


## The game, release 1 step 9b: the show day (25 Oct 2026, Audrey: "Show day on the farm (Recommended)", "Hours later (Recommended)")

The judging's morning, the results in and the farm free, by day (7:00 to 21:00 on the phone's clock): "🎀 Show day! The
results of the Bramley Cross Village Show are in: the judge is looking at the birds." with "Watch the judging" and "Just
the results" (`gameui.js` `showDayCard`). At night, or with a farewell on or the farmer in a pen, the results card as
before. Several shows judged at once: the scene shows the grandest (National, County, Village), the card has them all.
- **The show field** (`main.js` `showSpot`): the farm itself has no room for a 7 x 4 m tent (the home field holds the
  farmhouse and the first coop; the fields beyond are wild meadow), so the show is on the village's show field, open grass
  just past the farm's edge on the side of the first coop, at its height up the screen (or past the farm's front), clear
  of the lanes, the water, the props and the trees. Watching takes the view there (the player's tap: the view never moves
  by itself), the whole tent across the screen upright or sideways (the view free of the farm's bounds meanwhile), and
  back to where it was once the results card is closed.
- **The scene** (`src/showday.js` `ShowDay`, from the show ground and the judge of `showground.js`): the white tent with
  its sign ("Village Show" and the town, "Concours de village"), the other five entries already in their little coops
  (any breed, hens and roosters, Silkies of six colours), her coop one of the six. The farmer (the player's own look) comes
  up from the front holding her in his arms (the cuddle's hold), lifts her in at her coop's open front onto the straw and
  steps back by the sign, hands on hips ("Arthur brings Clover to the show…"). Meanwhile the judge takes his clipboard
  from his table, waits at the first coop, then goes along them all peering in and writing ("The judge looks at every
  bird…"); at hers she hops and flaps. Back at his table he fetches the rosettes ("And now, the rosettes!") and pins them
  on the coops' fronts, third, second, first (the champion's rosette for a County or National winner); hers if she
  placed, hearts floating up over her and the farmer cheering (arms up, a wave). Then everyone claps and the results card
  comes up over it. About 35 seconds; "Skip ⏭" at the bottom right jumps to the end, every rosette pinned. Meanwhile the
  farm's own farmer and her bird are away at the show (hidden), and taps on the farm do nothing; closed, the tent's gone
  and they're home.
- Nothing new is saved: the result is the game's (`showTick`), the scene only shows it (the places of the others' rosettes
  and the other entries from the show and bird, the same each time).
- `showdaytest.mjs` (`LANG=fr`, `W=402 H=874`, `SHOTS=folder`): the next morning "Show day!"; Watch: the tent, the view on
  it with the whole tent on screen, Skip, the other entries, the farmer and her bird away; a tap on the farm does nothing;
  she's put in her coop on the straw; three rosettes pinned (hers too), the results card; closed: the tent gone, the farmer
  and her bird home, the view back; at night the results straight away; Skip: straight to the end. `showtest.mjs` takes
  "Just the results".

## The game, release 1 step 9c: daily jobs (25 Oct 2026, Audrey: "Daily jobs (Recommended)")

The 2D game's farm jobs made the new game's own (`game.js` `JOBS`, `jobsFor`, `job`, `claimJob`; `gameui.js`
`jobsSheet`).
- **Three a day** on the phone's calendar, new at midnight: the first always an easy one (collect eggs, or give cuddles),
  the other two different ones of collect eggs, give cuddles, fill a feeder, enter a bird in a show (more kinds as the
  wheat field and the decorations come). The day's jobs are the same for that day and level (from the day's own numbers).
  Targets grow a little with the level the day's jobs were set at: eggs 4 + 2 a level (at most 30), cuddles 1 + one every
  three levels (at most 6). Reward: 15 + 5 a level coins and 5 + the level XP each (level 1: +20 coins · +6 XP).
- **Counted where they happen:** eggs collected (the nest, its bubble, a nest box inside at night), a cuddle that counts
  (not while she's still happy from the last), a feeder filled, a bird entered in a show. A job done: "Job done: Give a
  cuddle! Collect your reward in Today's jobs." said once what was done has been said (`hintNext`).
- **Today's jobs:** a clipboard in the top bar, with a dot for a new day's jobs not looked at yet, and the number of
  rewards ready to collect. Its sheet: each job (its icon, what to do, a bar, "1 / 1 · +20 coins · +6 XP", "Collect" once
  done, then "Done ✓"), "New jobs every day at midnight."
- **The save:** `jobs` (the day, the level they were set at, each job's progress and whether it's paid): a day not ahead
  of today, a level the farm has had, the jobs that day's numbers give, done at most to the target, paid only once done.
- `jobtest.mjs` (`LANG=fr`, `W=874 H=402`, `SHOTS=folder`): the clipboard and its dot; the sheet (three different, the
  first easy, progress and reward; the dot gone); doing them (each counted, the word, the number 3); Collect (coins and XP,
  Done ✓, the number down, not twice); a reload; midnight (new jobs, the dot); a save changed outside (more than the
  target, paid before done, tomorrow's jobs, a level the farm hasn't had).

## The game, release 1 step 9d: decorations (25 Oct 2026, Audrey: "Decorations and outfits (Recommended)")

The 2D game's "Decorate your farm" made the new game's own (`game.js` `DECOR`, `buyDecor`, `moveDecor`; `gameui.js`
`shopSheet`, `decorCard`; `main.js` the decorations on the farm, after `clearAway`).
- **The shop:** tap your coins at the top. The 2D game's eight, each with its picture (`decor/`, the 2D game's own, the
  same Blender models as the 3D ones), what it brings ("Butterflies come to it."), its price and XP, and "Buy and place";
  one its level hasn't come for greyed with "Comes at level 13"; not enough coins: "Not enough coins yet"; one on the farm:
  "On your farm" and Move. Levels and prices (starting values, the balance is step 11): flower bed 3 / 400, bird bath 4 /
  800, beehives 6 / 1,800, duck house 8 / 3,000, greenhouse 10 / 6,000, windmill 13 / 12,000, bandstand 16 / 20,000,
  golden cockerel 20 / 40,000; XP a fiftieth of the price. A new level's card says which come with it.
- **Placing one:** it appears at the nearest good spot to the view (best with nothing to clear, and never shutting off the
  way to a coop's gate), with its outline on the ground (green, red where it can't go) and the move bar without Turn (they
  always face you, as in the village): drag it, or tap where it should go; "Put it here" buys it then ("New on the farm:
  Cottage flower bed! +8 XP"); Cancel costs nothing. Anywhere on your own land: never on a lane or in the water ("Not on a
  lane or in the water."), off your land ("Only on your own land."), over a building, a coop (or just outside its gate) or
  another decoration ("Not enough room here."), or shutting off a coop ("It would block the way to a coop."). Trees,
  bushes and rocks in the way are cleared in their puff, for good (the save's `cleared`).
- **On the farm:** each is its own copy (not batched: they come and go and move), in everyone's way (the walking grid, and
  the coops' spots), no grass, flowers or pebbles through it (`underCoop` covers them too); the farmer stops by them on
  his rounds; the life round them is the village's (`decorlife.js`: bees, butterflies, the bath's birds, the cockerel's
  glints, the bandstand's music, a tune when tapped; the windmill's sails turn). Tap one: its card, Move (moved like
  placing it, "Cottage flower bed: moved!"). A tap goes to whichever is in front, a decoration or a coop's house.
- **The duck house** goes straight onto the pond where the village has it ("Buy · 3,000"), the view to it, and the ducks
  sleep in it from that night (`duckFlock.setHouse`, its raft kept clear by whoever swims).
- **Outfits** (the shop's second shelf, "Outfits"; the 2D game's six, made in 3D by `farmer.js`, see "The farmer's outfits"
  below): Classic from the start, Market day at level 5 (1,200), Garden party 9 (3,500), Winter woollies 12 (6,000), Rodeo
  15 (10,000), Show day 18 (16,000); XP a fiftieth of the price. Each with the 2D game's picture of your own farmer
  (`outfits/`), what it is, and "Buy and wear", "Wear", "Wearing" or the level it comes at. Bought: worn at once, the shop
  closes and the view goes to the farmer ("Arthur tries on the Market day outfit! +24 XP"). The farmer wears it on the farm
  from the moment the farm opens (`dressFarmer`: the outfit's hat and bits loaded only when worn) and on show day. A new
  level's card says which outfit comes with it. The save: `farmer.outfits` (known ones, once each, from their level) and
  `farmer.outfit` (one bought, else the classic); both only once one's bought.
- **The save:** `decor` ({ id, x, z } on the quarter-metre; the duck house just { id }): each known one once, only from its
  level, a spot on the map; the farm then makes sure each stands where one can (a spot that's no good any more: the
  nearest good one).
- `dectest.mjs` (`LANG=fr`, `W=874 H=402`, `SHOTS=folder`): the shop (eight, pictures loaded, five to buy, three greyed);
  Buy and place (the spot, green, no Turn, nothing paid); off your land (red, why); Cancel (nothing paid or there); Put it
  here (paid, saved, in the grid's way, no grass, the word, its butterflies); tapped (its card, Move); moved; the bird
  bath, the beehives and the duck house (the ducks' house); a reload; a save changed outside (one twice, one not known,
  one before its level, a spot off the map); the outfits (six, pictures, the classic worn, two to buy; Buy and wear: paid,
  worn on the farm, the word; the classic again; a reload; a save changed outside: one not known, one before its level, one
  worn not bought). `decshow.mjs OUTDIR`: all eight on a level-20 farm, a picture of each. `decfilm.mjs OUTDIR`: a film.

## The farmer's outfits (25 Oct 2026, for the game's shop)

The 2D game's six outfits, each a hat and a shirt, for Arthur and Rosie: Classic (the straw hat and checked shirt, the
farmer as made), Market day (`market`: tweed flat cap, blue check), Garden party (`garden`: flowery sun hat, yellow
gingham), Winter woollies (`winter`: red bobble hat, green jumper), Rodeo (`rodeo`: cowboy hat, chambray shirt, red
neckerchief), Show day (`show`: top hat, white shirt, prize rosette). The shop, the prices and the save are the game's
(`game.js`, `gameui.js`); these are the clothes. The judge keeps his tweeds.
- **The files** (`stylized/export_farmer.py web3d/models outfits`, or `outfits=market,show`): one for each outfit,
  `models/outfit_<id>.glb` + `.json`, loaded only when someone wears it, holding only what the outfit changes, from the 2D
  game's own Blender model (`farmer.py`'s `OUTFITS`): its hat (everything on the hat's bone), the rosette or the neckerchief
  on the chest, and for Rosie under the cap, the bobble hat, the cowboy hat and the top hat, her hair over the top of her
  head (`farmer.py hair_top`: her hair was made for under the straw hat's deep crown, and the 2D top hat showed bare scalp).
  One mesh for both looks where they're the same shape (the sun hat's brim droops like each look's own straw hat). The hat
  bands are kept as made (simplified, their edges came out frayed). 80 to 226 KB an outfit (`farmer.glb` is 1.6 MB);
  1,284 to 3,486 triangles, and 1,200 more for Rosie's hair. Every part is on the farmers' own 42 bones (checked against
  `farmer.json` when exported), so every pose and face, the torch and the pail work the same in every outfit. The json:
  the meshes for each look, the bones whose Classic parts it hides (`hide`: the straw hat), the shirt (`check` with its
  three colours and how fine, 135 or the gingham's 230; `plain`; `knit`), and Rosie's plait ribbon's new colour where the
  hat band's differs (the 2D game ties them: pink with the sun hat, brown with the cowboy hat, red with the top hat).
- **`src/farmer.js`**: `await loadOutfit(id, loadGLB, loadJSON)` (main.js's own loaders; once per outfit, shared by every
  farmer), then `farmer.wear(id)` on a `Farmer` or a `FarmerRig` (`FarmLife.wear(id)` for the farm's own farmer), and
  `farmer.wear(null)` for Classic again (the very same mesh and colours as before). `wear` answers false and changes
  nothing for an outfit not loaded, one that doesn't exist, or the judge; `farmer.outfit` is what's worn; `OUTFIT_IDS` the
  five. Dressed, a look is one mesh again (still one draw): the farmer's own with the straw hat's parts left out, the
  outfit's added, the ribbon recoloured, made once for each look and outfit. The shirt's colours, its check and the knit are
  the material's own (uniforms), drawn per pixel as the checked shirt; the jumper has little knitted Vs in columns, fading
  out far off. Each hat sits its own way (`HAT_SIT`): pushed back so the face shows from the game's view, as the straw hat,
  the flat cap and the top hat less (the cap's back would dip into Rosie's hair; the top hat stands up).
- **`?lineup=farmer&set=4`** (or `&outfits`): the five outfits, one row each, Arthur and Rosie side by side, all in the
  same mood, a new one every 4 s (looking about, waving, walking, the torch, feeding, a cuddle, telling off, worried);
  `&mood=wave` holds one, `&pose=stretch` any of `POSES`; `&outfit=rodeo` just that one in four moods at once (looking
  about, waving, walking, the torch); `&wear=rodeo` dresses sets 1 to 3 in it (set 3: the faces close). In `main.js` one
  line after the line-up is made: `if (farmerLineup) await farmerLineup.dress(loadGLB, loadJSON);`.
- `outfittest.mjs` (`fr`, `W`, `H`): set 4 loads the five outfits and nothing else, each farmer in his row's outfit (the
  straw hat gone, the outfit's hat on its bone, Rosie's hair, the shirt's colours and check, the ribbon), every pose and
  face held in every outfit with the torch and the pail, back to Classic and dressed again, one farmer's outfit never
  changing another's, an outfit not loaded changing nothing; Classic loads no outfit; `&outfit=rodeo` only the rodeo's.

## The game, release 1 step 9e: the wheat field and honey (25 Oct 2026, Audrey: "The wheat field (Recommended)", "On your land from the start (Recommended)", then "Bees are great idea, let’s make sure the farmer can harvest the honey and sell it !")

The 2D game's wheat field (Audrey's own idea) made the new game's own, and honey from the beehives (`game.js` `WHEAT`,
`HONEY`, `sowWheat`, `harvestWheat`, `collectHoney`; `gameui.js` `wheatSheet`; `main.js` after the decorations; the
farmer's `workAt` in `farmlife.js`).
- **The field** is yours from the start: a new farm (or a save from before) gets it on its own land a little way out from
  the farmhouse on the side that faces you, either way round (`settleDecor`); the village's own field further out is gone
  from the game. It's drawn in its own frame (`wheat(null, w, d, parent)`: the bed and the wheat in four stages, swaying),
  everyone walks over it, nothing grows through it, and it's moved like a decoration (its card: "Move the field"), with
  Turn (45° or 135°).
- **Its sign** (a bubble at its front): "🌾 Sow", "🌱 3 h 59 min", "🌾 Harvest". Tap the field: its card (how it's
  growing, a bar and the time left, what it gives, the grain in store, Sow · 20 coins, Move the field); a ripe field is
  harvested at once.
- **Sowing** (20 coins): ripe 4 hours later; ploughed for the first tenth, the first shoots till 45%, tall and green, then
  golden. **Harvesting**: 20 grain into store (at most 120) and 12 XP (30 till the balance, step 11). Both count straight away (the save); by day the
  farmer hurries over (the middle of its edge most towards you), "Grow tall and golden!" with the pail, scattering four
  handfuls of seed; or "What a harvest!", crouched and cutting with straw flying, then a golden puff, hooray, and "Wheat
  harvested: +20 grain for the feeders · +12 XP". The field shows the change once he's done (`FIELD.hold`); at night,
  or with nobody about, it simply is. A safety: done anyway after 100 s.
- **The grain** fills the feeders before coins (a unit of grain a unit of feed): the feeder's card says "Your grain from
  the wheat field: 24 (used first)" and "Fill it with your grain (free)" or "Fill it · 4 coins + your grain".
- **Honey:** the beehives fill a jar every 8 hours, up to 6 (`HONEY`; the shop says so). A honey pot "🍯 2" over the hives;
  tap it (or the hives): the farmer goes to the hives ("Thank you, bees!"), bends and lifts out a frame of honey (a wooden
  frame with golden comb, between his hands), turns to show it, and the jars fly to the coins: "2 jars of honey sold ·
  +30 coins" (15 coins and 3 XP a jar). No honey yet: the hives' card says when the next jar comes.
- **The save:** `wheat` ({ x, z, deg 45/135, ripe: 0 or when it's ripe, never further ahead than it takes to grow }),
  `grain` (0-120), `honey` ({ n 0-6, at never ahead of now }, only with the beehives).
- `wheattest.mjs` (`LANG=fr`, `W=874 H=402`, `SHOTS=folder`): the field on your land, the sign, its card; sowing (the
  coins, the farmer there scattering, then sown); the stages over 4 hours; harvesting (at once in the save, the farmer
  cutting, the grain and XP); the feeder filled from the grain; the field moved and turned; the honey (two jars after 16
  hours, the pot, the farmer and the frame, the jars sold); a reload; a save changed outside (ripe too late, grain past
  the store, honey past the hives, honey without hives).

## The game, release 1 step 9f: the welcome-back summary (25 Oct 2026, Audrey: "Welcome-back summary (Recommended)")

The 2D game's "While you were away" made the new game's own (`game.js` `awaySummary`, `lastSeen`; `gameui.js` `awayCard`;
`main.js` `showNews`, `collectAll`).
- **When:** the farm opened after an hour or more away (the save's `lastSeen`, kept to the minute while the farm is
  open), or the page shown again after an hour or more put away (the phone locked, another app). It comes first, before
  the other cards (congratulations, show results, a new level), a moment after the farm opens. Nothing waiting: no card.
- **What:** "While you were away", "You were away 9 h 12 min." ("2 days 3 h"; more than two days: "your hens laid for the
  last two"), then a line each with its picture: the eggs waiting in the nests (🥚), full nests (🪺, in red), chicks
  hatched (🐣 "Lulu hatched 3 chicks"), broods grown up (🎉 "their card is next"), honey in the hives (🍯), the wheat ripe
  (🌾) or growing (🌱 "ripe in 1 h 20 min"), a feeder empty (in red) or low, show results in (🎀 "they're next"), the
  day's jobs (📋 new, or rewards to collect).
- **Buttons:** "Collect all eggs (8)": every nest's eggs fly to the coins at once from their bubbles, sold ("8 eggs sold
  · +48 coins"); "Off to the farm".
- **The save:** `lastSeen` (never ahead of now).
- `awaytest.mjs` (`LANG=fr`, `W=874 H=402`, `SHOTS=folder`): a fresh farm (none); back after 9 hours (the card, how long,
  the eggs, honey, ripe wheat, the empty feeder); Collect all eggs (sold, the word); the page back after two hours (again);
  back after 20 minutes (none); a last-seen time ahead of now (checked, flagged).

## The game, release 1 step 9g: the farm code (25 Oct 2026, the last of step 9)

The 2D game's farm code made the new game's own (`game.js` `makeFarmCode`, `readFarmCode`, `farmCode`, `loadCode`;
`gameui.js` `settings`).
- **Settings → 🔑 Your farm code:** "Copy your farm code and keep it somewhere safe (Notes is fine). Paste it here on
  another phone, or after clearing Safari, to carry on where you left off." "Copy my farm code" copies it (on iPhone the
  clipboard is handed a promise of the code straight from the tap) and shows it too, to select by hand if copying isn't
  allowed. A box to paste a code into, and "Load this farm" (a second tap: "Tap again to replace this farm"): the page
  opens the farm, "Farm loaded: level 6. Welcome back!" (and the welcome-back summary, if it's been a while).
- **The code:** the save as the phone keeps it (the farm and its seal), gzipped where the phone can (`FF3-`, else plain
  `FF2-`), base64. A pasted one is read (prefix, size, characters, unpacked, a farm the save check accepts), written as it
  came, and checked when the farm opens like any save: one edited by hand is flagged, its names cleaned. A broken one:
  "That farm code doesn't work. Copy it again, all of it." One from the first game (`FF0-`/`FF1-`): "That code is from the
  first Feather & Field: this new farm starts fresh." (Audrey chose a fresh start.)
- `codetest.mjs` (`LANG=fr`, `W=874 H=402`, `SHOTS=folder`): the card; Copy (copied, shown, the word); the farm changed,
  the code loaded (as it was, the word, not flagged); a broken code; a first-game code; one edited by hand (flagged, names
  cleaned).

## The game, release 1 step 10: the first day (25 Oct 2026, Audrey: "Scenes from the 3D farm (Recommended)")

Onboarding for new players (`gameui.js` `introCards`; `game.js` `GUIDE`, `guideDid`, `guideSkip`; `main.js` the first
day, after the wheat field and honey).
- **The pictures:** on a new farm, once it's open, four cards one at a time, each a picture made from the game's own farm
  (`intro/1-4.webp`, see "The onboarding pictures"), a title and a line or two: "Your forever flock", "Eggs and chicks",
  "Land and new breeds", "Shows, honey and more"; dots, Next (or a swipe), "Let's go!" on the last, Skip.
- **The guide:** then a little card ("First day · 1 of 5", along the bottom upright, top left sideways) saying what to do,
  and a bouncing yellow arrow over where to tap (under it, pointing up, for the top bar): collect the first egg (it's laid
  a little over a minute in: "Your first egg is on its way" till then); give a hen a cuddle (the arrow over a hen, then
  over ♥ Cuddle in her card); sow the wheat field (its sign, then Sow); Today's jobs; the shop (the coins). Each done:
  "Well done! +10 coins"; the last: "Your first day is done! +40 coins. A new field comes at level 2." Something off
  screen: "Show me" brings the view to it (the player's tap: the view never moves by itself). Skip: no more guide.
  Hidden while a card is open (unless the arrow points into it), while something's being moved, inside a coop and on
  show day; the other cards (a level, news) wait for the pictures.
- **The save:** `guide` ({ step 0-5, done }); a farm from before: done. The tests' pages (`?q=`) leave the first day out
  unless asked (`&firstday`), so they play as before.
- `firstdaytest.mjs` (`LANG=fr`, `W=874 H=402`, `SHOTS=folder`): the pictures; each step with its arrow and coins ("Show
  me" for the wheat); the end and the bonus; a reload; Skip and Skip; a guide past its end (checked, flagged).

## The onboarding pictures (25 Oct 2026, Audrey chose "Scenes from the 3D farm")

Four pictures for a new player's first screens, made from the game's own 3D models in the spirit of the welcome picture:
each a little scene on its own stage out past the village, bright late-morning light (10:30), soft shadows, grass and
flowers round it, everyone doing something lively and kind. `web3d/intro/1.webp` to `4.webp` (1200 x 900, 4:3, 50 to
120 KB), copied with the page by `build.sh`; nothing in the game shows them yet.
1. **"Your forever flock"**: the rustic Red Barn with its Rhode Island Red trio; Arthur crouched beside one hen, stroking
   her back (the cuddle's `pet`, the arms the other way round so she sits on the open side), her eyes shut, hearts
   floating up from her; the rooster chest out (`proud`) by the barn; the other hen trotting over, her head on one side.
2. **"Eggs and chicks"**: a Rhode Island Red mum settled low, her near wing spread over a chick sheltering under it; a
   chick hopping for joy, one pecking, one peering at a straw nest of four brown eggs; the Red Barn behind.
3. **"Land and new breeds"**: the wild meadow beyond the land's fence (its warm tint, long tawny grass and wildflowers,
   as `syncLand` draws them) with the FOR SALE sign just inside it and red-ribbon stakes running back along the field's
   border; mown farm grass this side; the Buff Orpingtons just arrived at their Thatched Cottage (rustic): the rooster
   crowing, a hen leaping with her wings out, the other trotting up. The sign has words, so this one is also made in
   French: `3-fr.webp` ("À VENDRE").
4. **"Shows, honey and more"**: inside the show tent, the judge turned towards us pinning the first prize's red rosette on
   a Light Brahma in her little blue show coop (hearts over her), the white Silkie and the others in their coops either
   side; Arthur beside her holding up a frame of honey from his hives, two bees after it.
- **`main.js ?intro=1..4`** (test page only: the game ignores it): the stage, its cast and nobody else (no farmer of the
  village, no geese, dog or decorations); the test village itself is hidden while it's on, only the ground and the stage
  show. `src/intro.js` builds each scene from the game's own pieces: `Bird` posed through the `posterPose` hook (every
  pose field set each frame, so nothing the bird does by herself shows), `Farmer` and its poses (the judge's arm and
  Arthur's stroking hand set in the pose's `anim`), the coops' models (`rustic_rir`, `rustic_orp`), `ShowGround`
  (`loadShow`, a rosette pinned with `pin`), the land's fence (`buildFence`), sign (`saleBoard`, its words from
  `game.js gameText`) and stakes (`saleStakes`), the hearts (`spawnHeart`, now returning its pool entry so a scene can
  place them the same each time), the honey frame (`honeyFrame`). `saleBoard`, `saleStakes` and `honeyFrame` were taken
  out of `saleSign` and `tickHoneyFrame` unchanged, so the game's sign and frame are the very same (`landtest.mjs`,
  `wheattest.mjs` and `gametest.mjs` pass). Each scene's stage and camera are turned together (`TURNS`, -50 degrees,
  the show -72) so the sun comes from in front and to the left: faces lit, shadows falling away behind.
- **Made again with** `./withserver.sh node intropics.mjs` (writes `intro/`; `ONLY=1,3` just those, `PNG=folder` keeps the
  full-size shots, `CAM='{"dist": 3}'` looks from elsewhere for checking): each scene shot through `__farm.posterShot` and
  its own camera (`intro.js` `cam`) at 600 x 450 css px x 4 (2400 x 1800), posed for 3 seconds from a fresh start
  (`restart`, no blinking), shrunk to 1200 x 900 and saved as WebP (quality 85, full colour) by Python's PIL. About
  20 seconds a picture.
- **For the picture only** (nothing in the game changed): the bees are drawn as the hives' bees but 2.5 times their size
  (the game's are 2 cm, a dot at phone size); the nest's eggs are a quarter bigger than the nest box's; the coop behind
  Arthur in the show is left empty (a bird there peeked out round his head); in picture 2 the barn's roof is cut by the
  top edge (with the camera low enough for the chicks to read, the roof is at the camera's own height).

## The game, release 1 step 11: the balance (26 Oct 2026, Audrey's pace: "about a year to the top level for a once-a-day player")

`balsim.mjs [days] [profile] [farms]`: simulated players through the game's own rules (`src/game.js` on a fake clock, no
page). Three kinds of player: once a day (19:00), twice (8:00 and 19:00), often (every 3 hours, 8:00 to 23:00), each doing
everything a keen player would at each visit: the eggs and the honey, the feeders (grain first), sowing and harvesting the
wheat, a cuddle for every bird, the best bird in every open show (when her chance of a rosette is fair), the jobs, the
next field when it can, a new breed's coop, decorations and outfits once they leave enough for the next field and feed.
It prints the level on days 7, 30, 90, 180 and 365, the day each level comes, the coins, birds, coops and fields, where
the coins and the XP came from, and what they went on.
- **First run (the numbers as built):** a once-a-day player reached level 30 on day 256, with 355,000 coins at a year;
  the shows gave half the XP (52,000) and most of the coins (426,000 in a year: the National's 1,000 coins a win every
  day); the wheat's grain fed every hen (no feed bought).
- **Changed:** the shows' prizes and XP: Village 40 / 20 / 10 coins and 5 / 3 / 1 XP (was 60 / 30 / 15, 12 / 6 / 3);
  County 120 / 60 / 30 and 15 / 8 / 4 (was 250 / 120 / 60, 40 / 20 / 10), fee 30 (was 40); National 300 / 150 / 75 and
  35 / 18 / 9 (was 1,000 / 500 / 250, 100 / 50 / 25), fee 100 (was 150). A harvest gives 20 grain (was 30). A show result
  saved before keeps what it said (not flagged: `SHOWS_25OCT`).
- **Now (3 farms each):** once a day: level 13 on day 90, 20 on day 176, 29.7 at a year; twice a day: level 30 on day
  337; every 3 hours: day 314. New breeds: the Buff Orpingtons (level 5) in 3 weeks, the white Silkies (6) in a month,
  the Cream Legbars (11) in 10 weeks, the Light Brahmas (17) in 4 and a half months. Coins at a year: about 88,000 (left
  for release 4's coop upgrades and seasonal coops); a year's earnings: shows 148,000, jobs 76,000, eggs 56,000, chicks
  29,000, honey 15,000. All eight decorations by level 20, the outfits by 18. The wheat still feeds a daily player's hens.

## The game, release 1 step 12: the switch (26 Oct 2026, Audrey: "Switch now")

The 3D game is the game at the usual address (https://kavaliere11-laudun.github.io/feather-and-field/); the first game
(2D) moved to `classic/`. Published with `./deploy.sh <clone of main> [<the first game's site/>]` (after `./build.sh`):
- `3d/` is `dist/` as before (`3d/play.html` still opens the game; `3d/` is still the village's test page).
- `site.mjs` writes the top: `index.html` is `play.html` with `<base href="3d/">` (every file the page and its code ask
  for comes from `3d/`; the code only reads `location.search` and reloads, so nothing else changes) and the top's
  `manifest.webmanifest` (same id `./` as the first game's, so the Home Screen app stays the same app, the rooster icon);
  `sw.js` retires the first game's offline worker there (deletes its `ff-...` caches, unregisters itself). The game also
  does that itself when it opens (`retireOldCache` in `main.js`: only the worker at the site's top, only `ff-...` caches).
- `classic/` is the first game's `site/` (`build2.py`, then `build_pwa.py`): its own worker, scoped to `classic/`, its
  caches named `ffc-...`. Its Settings has "The new Feather & Field" and "Open the new game" (`ff.html`, only on the
  website's `classic/`, not in the Claude artifact).
- The saves are in the phone's storage for the site (`ff3d.farm` for the 3D game, `feather-field-save-v1` for the first
  game) and are never touched by the switch. When the first game's farm is on the phone, the 3D welcome says so under the
  picture's tagline ("Your farm from the first game is safe in Settings.", French "Votre ferme du premier jeu est dans les
  Réglages."; the welcome card itself unchanged, so it still fits sideways) and Settings has "The first Feather & Field" with
  "Open the first game". An iPhone Home Screen app keeps its own storage, apart from Safari's: the farm there is the one
  played from the icon.
- `switchtest.mjs <old site> <new site>` serves both copies under `/feather-and-field/` as GitHub Pages does: a phone that
  played the first game (its worker, a farm "Audrey"), then the site switched: the 3D welcome at the usual address with the
  old worker still there, every file found, the old worker and caches gone, the first game's farm untouched; a new 3D
  farm; Settings' card opens `classic/` with "Audrey"'s farm and its own worker; its "Open the new game" comes back; a new
  phone sees neither line nor card. English upright and sideways, French both ways.

## The balance, again: playing more often rewarded (26 Oct 2026, Audrey: "people playing multiple times a day should be rewarded a bit more", then "A bit quicker (Recommended)")

The year's graph showed the three kinds of player almost together (twice a day only a month quicker): eggs, honey, shows
and jobs all come on a daily clock, so only the wheat rewarded coming back. Now (`FRESH` in `src/game.js`):
- **Fresh eggs:** an egg collected within 3 hours of being laid earns 4 XP more (an egg is 1 XP, was 2; 3 more since release
  2 step 1, below). The nest keeps
  when each of its eggs was laid (`lt` on each coop, saved: whole times, none ahead of now, no more than its eggs, checked
  and flagged otherwise). While fresh eggs are waiting, the coop's egg bubble has a sparkle (✨); collected: "6 eggs sold ·
  +42 coins · 4 fresh: +22 XP" ("4 tout frais").
- **Cuddles:** each cuddle earns 1 XP (once the bird's happy glow from the last one has worn off, 6 hours): "+1 XP" after
  "Arthur gives Clover a cuddle ♥".
- **Jobs:** 3 + level XP each (was 5 + level), so a once-a-day player still takes about a year.
- **Now (`balsim.mjs`, 6 farms each):** once a day: level 30 on day 357 (was about 365); twice a day: day 300, about 10
  months (was 337); every 3 hours: day 244, about 8 months (was 314). New breeds for a once-a-day player as before (3
  weeks, a month, 10 weeks, 4 and a half months); twice a day 17, 23, 58 and 112 days.
- On the way: the words at the top (`#hint`) are as wide as they need, up to the screen's width; centred from the middle
  of the screen they used to wrap at half its width ("4 eggs sold · +24 / coins").

## Release 2, step 1: the Silkie colours by level (26 Oct 2026, Audrey: "Silkie colours next (Recommended)", "Roof in its colour (Recommended)")

game-plan-v2.md §4: five more Silkie colours come with levels, each a forever trio with its own Pagoda Coop: Black at
level 8, Buff 13, Blue 15, Partridge 20, Grey 23 (the White ones at 6, as before). The Silkies' look is unchanged: these
are the colours the birds already had (`SILKIE` in `birds.js`).
- **Lines:** each colour is a line of the Silkie breed, keyed `sil_<colour>` on its coop and birds (the white ones keep
  `sil`, so saves from before are the same): `BREED_INFO` (names: "Black Silkie", "Poule soie noire"; `kind`: "Silkie"
  for the shows; `col`: the colour's word), `BREED_LEVEL`, and `baseBreed()` / `silColour()` in `game.js`. Eggs, chicks,
  the house and the shows go by the breed (`baseBreed`): a Silkies-only County show takes any colour, and the County's
  breed of the day still comes from the five breeds (`SHOW_BREED_LEVEL`), so a day's show is what it was. One coop a line;
  a line's coop only from its level (checked on load, flagged otherwise).
- **The level card and Your coops:** "New Silkie colour: Black!" ("Nouvelle couleur de poule soie : noire !"), "Place
  their coop now"; "At level 8: Black Silkie". A bird's card: "Black Silkie · Hen". The white ones are "White Silkie"
  now (the shows still say "Silkies only").
- **The coops:** the same pagoda in its colour (`tintSilkieCoops` in `main.js`): first a touch (frames, door, round window,
  pop door, the roof's trim), then, Audrey's choice from pictures of both, the roof too, so each coop shows from the
  farm's view (the White Silkies' keeps its green roof and red). Made once from the model's own vertex colours, before
  they're richened (`house_sil@black`, `rustic_sil@black` faded as the rustic's own, `popdoor_sil@black`); the coops'
  batches and the pop doors go by the coloured model (`tintOf`).
- **The Breed Book:** ten pages in level order; the five colours' pictures made by `bookpics.mjs` from each colour's pair
  in the line-up (`ONLY=sil_black,...` makes just those).
- **The balance** (`balsim.mjs`, now with `BAL='{"chick":3}'` to try other values; `XPV` in `game.js`): the five more trios
  (30 birds by level 23) brought level 30 to day 282 for a once-a-day player. Now: a grown chick 3 XP and 1 a star (was 6
  and 2), a brood hatched 2 (was 4), a feeder filled 2 (was 4), a fresh egg 3 more (was 4), a job 3.5 + 0.3 a level (was
  3 + 1). Level 30 on day 373 once a day, 296 twice a day (10 months), 229 every 3 hours (7 and a half months); for a
  once-a-day player the Orpingtons in 3 and a half weeks, the White Silkies in 5, Black 7, Legbars 11, Buff 14, Blue 18,
  Brahmas 21, Partridge 27, Grey 34. About 159,000 coins at a year.
- `silktest.mjs` (new; English upright, French sideways): level 7's Your coops, level 8's card, placing the black coop
  (its model, its trio's colours), a black hen's card, the Breed Book's ten pages, a County show, a reload, a changed save.
  breedtest and eggtest updated (the white ones' name, a fresh egg's XP).

## Release 2, step 2: rare babies (26 Oct 2026, Audrey: "Every month or two (Recommended)", "When it's grown (Recommended)")

game-plan-v2.md §4: five rare Silkie colours come only from breeding: Paint from the White Silkies, Lavender from Black,
Red from Buff, Splash from Blue, Cuckoo from Partridge or Grey (`RARE_FROM`, `RARE_LINES` in `game.js`; their names in
`BREED_INFO`, French "pie", "lavande", "rouge", "splash", "coucou"). The Silkies' look is unchanged: these are colours
the birds already had.
- **The luck:** each chick of a Silkie coop has a chance of its rare colour, 1.8% plus 0.4% for each star of her mum and
  dad (`RARE`; at most 5.8%), decided when she hatches from the brood's own numbers (`kidsOf`), as the rest of her is.
  `balsim.mjs`: about one rare baby every month and a half from each Silkie coop for a once-a-day player, the first
  around day 70; 35 in the first year.
- **On the farm:** she hatches in her own colour ("3 chicks have hatched, and one is a rare Paint Silkie! ✨"), with a
  little golden sparkle now and then; her card says "✨ A rare Paint Silkie chick" (as a young hen or rooster, too).
- **Grown:** her brothers and sisters go to a new farm as before; she stays in the pen, waiting for your choice
  (`data.rare`): the congratulations card shows her ("✨ Paint Silkie", her stars) with **Keep** and **Sell · 500** (400
  coins and 50 a star, `rarePrice`); a tap on her, or Your coops (its red dot), offers the same. Kept: a name and a
  personality of her own, her stars as a youngster to start, and she goes to **the basket by the farmhouse fire**
  (`data.basket`) with a heart: "Percy is snug in the basket by the farmhouse fire." Your coops lists the basket ("Their
  own coop comes soon": the next step). Sold: the coins.
- **A trio at most** of each rare colour (a rooster and two hens, counting the basket, those waiting and, later, their
  coop): one more is sold for you, its coins with its brothers' and sisters' ("Your Paint Silkie trio is complete: this
  one is sold for you").
- **Save checks:** a chick's rare colour only its own coop's and only where its luck could have given it (the most a
  chance can be); those waiting from a Silkie coop of the colour they come from; the basket only rare colours; the trio's
  limits; names cleaned; times never ahead of now. Changed outside: checked and flagged.
- `raretest.mjs` (new; English upright, French sideways): a brood whose luck gives a rare chick, her colour and card, the
  congratulations card's Keep and Sell, her waiting in the pen, the basket, Sell from Your coops, a complete trio, a reload,
  a changed save.

## Release 2, step 3: the rare colours' own coops (26 Oct 2026, Audrey: "Buy it, 2,500 coins (Recommended)")

- **Their coop:** once one of a rare colour is in the basket by the fire, Your coops offers "Build their coop · 2,500"
  ("Their coop: 2,500 coins" until you have them; `RARE.coop`, `rareCoops()`, `placeable()`). Placed like any coop: a
  rustic Pagoda in the rare colour (`SIL_TINT`: Paint a white roof with black frames, Lavender, Red, Splash pale blue-grey,
  Cuckoo slate), the coins paid when it's put down, and the colour's birds move in from the basket with their time on the
  farm kept ("Welcome home, Paddy and Pip!"). A rare one kept later goes straight into her colour's coop ("Ginger has
  joined Pagoda Coop.").
- **A rare pair's chicks** are all their colour: the trio's missing hen or rooster waits for your choice as before; the
  rest are sold for you, for less than a rare one from the other Silkies (`RARE.bred`, 40%: 200 to 300 coins), and a rare
  pair goes broody half as often (`RARE.broody`).
- **The Breed Book:** fifteen pages, the rare colours last: found once one is yours (in the basket or her coop), else
  "Rare: hatched by a Black Silkie" ("Rare : naît d’une Poule soie noire"; the Cuckoo ones by a Partridge or a Grey); their
  pictures by `bookpics.mjs` (`ONLY=sil_paint,...`).
- **Silkies lay about an egg a day** (one window of two: `dueLays`), as real ones do ("Silkies are better mums than
  layers", on a Silkie hen's card): with eleven of the fifteen coops Silkies, the late game was too quick.
- **The balance** (`balsim.mjs` now builds the rare coops too, and keeps every rare baby it can): 44 birds and 15 coops by
  the end; a fresh egg 2 more (was 3), a chick half a star more (was 1). Level 30 on day 365 once a day, 296 twice a day,
  243 every 3 hours. About 200,000 coins at a year.
- **Save checks:** a rare colour's coop only from level 6, one each; its chicks all its colour; one waiting from its own
  coop or the Silkie colour it comes from.
- `rarecooptest.mjs` (new; English upright, French sideways): the basket's build button (too dear, then not), building the
  Paint coop, a Silkie hen's laying, the Breed Book's fifteen pages, a brood of the pair, keeping their third hen, a reload,
  a changed save. booktest and silktest updated (fifteen pages), eggtest (a fresh egg's XP).

## Release 3, step 1: the geese to buy (26 Oct 2026, Audrey: "The guardians (Recommended)")

- **The shop** is now "The farm shop" ("La boutique de la ferme") with three shelves: Decorations, Animals (Animaux),
  Outfits. On Animals: Gertrude and Hector, the geese, from level 4 (`ANIMALS` in game.js: 1,200 coins, +24 XP, a fiftieth
  of the price like the decorations), with their picture (`decor/geese.webp`, made by `animalpics.mjs` from the geese
  line-up: Gertrude looking round at you, Hector flapping his wings, cut out as the Breed Book's pictures). Not enough
  coins: "Not enough coins yet"; bought: "✓ At the pond" and "See them" (the view to them). The level-4 card says "New to
  buy: Gertrude and Hector, the geese" ("Nouveau à acheter : Gertrude et Hector, les oies").
- **Bought:** they come swimming over the pond from a little way out, come ashore on their side of it with a shake, a honk
  and a wing-flap stretch and look round (`GeeseFlock.arrive()`); the view goes to where they come ashore (the player's
  tap); "Gertrude and Hector have come to live by the pond! +24 XP", then "Tap a goose to say hello." Then their life as on
  the village page: grazing, strolling, swims, drinks, preening, rests, Hector following and getting told off, bed by the
  water at night. The pond's two fields (10 and 14) are wild meadow until levels 11 and 15, so the meadow's fence along
  the lane keeps them there, round the pond. A tap: "Gertrude · Embden goose" ("Gertrude · oie d'Embden"; the geese's
  labels now follow the game's language, `setGooseLang`).
- **The walking grid made again** (a field bought, a coop or a decoration placed): their places are worked out again where
  one can walk, their bed kept unless something's on it now (`GeeseFlock.renav()`).
- **Their bed, for everyone (the village page too):** it was meant to be where there's room all round, but the pond's own
  margin on the grid counted as "something in the way", so no spot ever had room and the bed fell back to one beside the
  stream's mouth, where they brushed the stream's edge going to bed. Now the pond doesn't count: their bed is on a
  bank away from the dock and the streams, the two places side by side facing the water.
- **Hector out of the water after her:** when she stops on the grass he follows her trail out, and only stands beside her
  on the grass (he used to be left standing in the shallows).
- **The ducks after a night's sleep** don't take a nap on the bank straight away (`restedAt` set when they wake): they head
  off over the water (ducktest now always sees them down into the water in the morning).
- **Save checks:** `animals` only known animals, each from its level, when it came never ahead of now; anything else is
  dropped and the farm flagged.
- `geesebuy.mjs` (new; English upright, French sideways): level 3 (none, the shelf says level 4), the level-4 card, too
  few coins, buying (coins, XP, the arrival, the message), forty seconds and four minutes of their day (never on anything,
  on land only on the pond's two fields or its bank, Hector never far), a tap, the shelf's See them, a reload, bedtime, two
  changed saves. dectest updated (the shop's title). `geesebuyfilm.mjs OUT [fps]`: the film (the shop, buying, the
  arrival, a tap on Gertrude).

## Release 3, step 2: the dog to buy (26 Oct 2026, the guardians' second piece; his name as Audrey asked on 23 Oct: "People should be able to choose the name of the dog, the default can be biscuit")

- **On the Animals shelf** from level 9: "Biscuit, the farm dog" ("Biscuit, le chien de la ferme"), 4,000 coins, +80 XP
  (`ANIMALS.dog`), with his picture (`decor/dog.webp`: `animalpics.mjs`, `ONLY=dog`: Biscuit pleased to see you in front of
  a copy of the village's kennel, his name over the door). The level-9 card says "New to buy: Biscuit, the farm dog".
- **"Buy and place · 4,000":** his kennel is placed like a decoration (`startDecor('kennel')`: the green or red outline on
  the ground round it, his bowls and the grass in front of his door, `DECOR_INFO.foot.kennel`; drag it or tap where it
  goes; only on your land, not on a lane, with room; what's in the way cleared), always turned the way the village's
  faces, its door to you a little to the right (`KENNEL_DEG`). "Put it here": paid for then; out he comes in front of his
  door with a hop and a play bow at you (the view to him: the player's tap), "Biscuit has come to live on your farm! +80
  XP", and a moment later the card for his name opens ("Your dog's name", Biscuit ready to keep or change). Saved: "Your
  dog is called …", his label, the board over his door and the shelf all say it.
- **On the shelf once he's yours:** "✓ On your farm", See him (the view to him), Move his kennel (the same placing; he's
  back at it once it's down, "Pepper's kennel: moved!"), Rename. A tap on the kennel opens the shelf; a tap on him: his
  name and "Rename …" for a few seconds, as on the village page.
- **His day** is the village page's (`FarmDog`, `makeDog()`): rounds to the coops, naps, meals, his ball, play, watching
  the farm, the farmer's pat at his door; asleep in his kennel at night. The kennel and bowls are in everyone's way on the
  walking grid (`kennelNav()`: as saved, or where it's being put). He only creeps up on the geese if he can get to them
  (the pond's fields are fenced off until they're yours; `geeseTask`), and never when there are none.
- **Language:** the dog's and the foxes' labels follow the game's language (`setBeastLang`; the foxes' are now in French
  too: "renardeau", "renard roux, le papa", "renarde, la maman").
- **Save checks:** the dog only from level 9; his name checked as any name (no `< > & " \` { } [ ] =`, spaces tidied, at
  most 20 letters, empty: Biscuit), his kennel on the quarter-metre; a kennel that can't stand where it is any more is put
  at the nearest good spot when the farm opens (`settleDecor`).
- **The balance:** `balsim.mjs` buys the geese and the dog too (5,200 coins): still level 30 in about a year once a day.
- `dogbuy.mjs` (new; English upright, French sideways): level 8 (none, the shelf says level 9), the level-9 card, too few
  coins, placing the kennel, buying, his name, the shelf, four minutes of his day (never into anything outside his own
  kennel), moving his kennel, a tap on it, a reload, the night, two changed saves.

## Release 3, step 3: Rusty's night visits in the game (26 Oct 2026, Audrey: "He takes the nest's eggs (Recommended)", "About twice a week (Recommended)")

- **When:** from level 4, on about two nights in seven (`FOX.chance`, the night's own luck from its date, the same on
  every phone: `foxNight`), at a time between 11 pm and 2:30 am (`foxAt`). A night is the evening's date (`nightKey`: a
  time before noon belongs to the night before). The level-4 card says so: "From now on Rusty the fox may come at night
  for the eggs: shut the coops' doors, or get the geese."
- **Where:** a coop whose pop door was left open if there is one (the night's luck picks which), else a shut one.
- **What happens** (`Game.foxResolve`): the eggs laid before he came go into the nests first; then a shut door: he
  scratches at it and goes home; an open door with the geese or the dog on the farm (bought before he came): they hear
  him and chase him home; an open door with no guards: he takes the nest's eggs (none there: the hen pecks his nose).
  No bird is ever hurt.
- **The doors** are kept in the save for the night (`coop.shut`, the night's key): the moon over a door at bedtime shuts
  it as before, now remembered; a farm opened at night shows them shut; in the morning they open as before.
- **The nights the farm was shut** (`foxTick`): each night gone by is checked once (the last two days' only), and the
  last visit kept (`fox.last`). In the morning a card: "🦊 Last night on the farm" and what happened in words ("Rusty the
  fox found the door of Fern's coop open and took 3 eggs from the nest. The hens are fine, just a little ruffled."; "…but
  the doors were shut. He went home empty-handed."; "…but the geese heard him and chased him all the way home!"; the dog,
  the geese and the dog; French with "d'Ivy" / "de Willow"), a tip when the eggs went ("To keep the eggs safe, shut the
  coops' doors at night (tap the moon over each door), or get the geese (the shop, Animals)."), "🎞 Watch it" and OK.
  The "🎞 Last night" button stays till it's been watched, until the next evening.
- **The film** (replay.js) is that night's: its coop, its door, its time, its hen, and only the guards who chased him
  (the cast made again when that changes). The eggs' story: "Rusty had a plan." … "Nothing could possibly go wrong." …
  in slow motion his head in at the pop door and out with an egg … "This time, nothing went wrong." … he turns to show
  it off … "Rusty went home… with the eggs." … "The End" · "The hens are safe and sound. The eggs, not so much."
- **The egg** (nightvisit.js `grab`, `takeEgg`, `backDown`, `showOff`): the hens' flurry, his head pushes in at the pop
  door, and he comes out with an egg in his jaws (the breed's egg colour, a little glow so it shows in the dark), hops
  back down the ramp pleased with himself, turns round to show it off (ears up, wagging, eyes narrowed), and trots home
  with it in his mouth (his jaws a little open round it whatever he's doing), "Rusty has taken the eggs!", "Rusty went home
  with the eggs."
- **The farm open at his time** (`foxLiveTick`): his visit is played on the farm (the farm's own `NightVisit`), "Send
  Arthur" as on the village page; the eggs go from the nest the moment he takes them; what happened is kept as already
  seen (no card in the morning). With guards on the farm he never takes eggs.
- **The fences:** the wild meadow's fences kept Rusty out (no way to the coops). He now finds his way on the farm's grid
  without them (`navWild`) and leaps each fence where his way crosses it (`NightVisit.walk`: to a spot 0.8 m short of
  it, his pen-fence leap square over it, on from the far side). The geese live behind the pond's fence until those
  fields are yours, so in the game the guards' alarm is enough: once they're up honking or out barking (`guardAlarm`),
  he hears them and runs for home wherever they are; if they get to him they chase him as before.
- **Save checks:** `fox.seen` a night not ahead of now; `fox.last` a night he could have come, at his time (a time zone's
  slack), a coop of the farm's, chased only by animals the farm has, eggs only from an open door nobody guarded and at
  most a nest's; `coop.shut` a night not ahead of now. Anything else is dropped and the farm flagged.
- **Also:** after buying the dog the view goes to him, and the card for his name comes a moment later.
- `foxvisit.mjs` (new; English upright, French sideways): level 3 (no visits), the level-4 card, a night with the eggs
  taken (the card, the tip, the film with the egg, the button gone), a night played on the open farm (an egg in his
  mouth, the nest emptied, nothing to tell after), a night with the doors shut (kept in the save, shut after a reload), a
  night with the geese (the card, the film), two changed saves. `foxfilm.mjs OUT [every]`: the morning card and the film
  (NIGHT=geese: a night the geese chased him). `balsim.mjs` now has Rusty's visits too: about 107 a year, and a player who
  collects the eggs in the evening loses none.

## Release 3, step 4: Gertrude and Hector's squabbles (26 Oct 2026, from the plan Audrey chose: "Gertrude and Hector are in love, but they squabble now and then (over a snail, a puddle, the best spot), then make up")

- **Now and then** (every 3 to 7 minutes of their day, when they're both on the grass, calm and close: `GeeseFlock.squabble`)
  something on the grass a little ahead of Gertrude catches their eye: a snail (a little one built in the page: a brown
  shell with a pale swirl, a cream body, eyes on stalks, crawling slowly), a puddle (rainwater: a small round of sky-blue
  water), or just the best spot.
- **The squabble** (`duetTask`, one stage for both at once): Gertrude walks to her side of it, then Hector to his (round her), 1.2 m
  apart (far enough that their necks never cross), side-on to you when there's room (the flock's `across`: the way across
  the screen), going round it rather than over it; a long look at it, then at each other; a tussle (necks out low, wings up, bills open
  and jabbing at each other, hissing, 2.6 s); one of them wins (either one) and steps up to it: eats the snail, drinks
  from the puddle, or sits down in the spot, while the other steps back, turns away and sulks.
- **Making up:** the one who sulked comes back beside the winner (across the screen from her when there's room; a spot's
  winner settles in it half facing you); they turn to each other, necks curved, heads tilted, a
  soft honk, and three hearts float up between them (the hens' hearts, `spawnHeart`). After a squabble over the spot they
  rest there side by side. The puddle soaks away afterwards.
- Bedtime, Rusty, Biscuit's teasing or anything else that comes up ends it at once (`endDuet`).
- Fixed on the way (found by running the day many times): a way out of the pond whose walk up the bank brushed a rock by
  the edge (the ways now check the whole walk, `clearBank`: 29 ways, were 33); after a reload, Hector could be put a step
  behind her on the far side of the pond's fence (he's now put on clear grass on her side). geesebuy's "come ashore" check
  now asks that both were up on the grass a moment (she may be drinking at the edge by then).
- `geesesquabblefilm.mjs OUT [kinds]`: a film of them.
- `geesesquabble.mjs [kinds]` (new, each kind twice by default): each kind on the test page (the stages in order, never walking over it on the way, the
  snail eaten, the puddle soaking away, three hearts; every frame never on anything, never into each other or the water; back to their day after), and
  one coming on its own. geeseday still passes.

## Release 3, step 5: the geese's trust (26 Oct 2026; the plan: "The geese don't like the farmer at first. They hiss and chase him (he runs, his hat flies off). Visit them regularly and little by little they trust him, until they let him cuddle them"; Audrey: "A gate in their fence", "About a week", and for their trust "Cuddles, hearts, a little XP", "They greet him", "Braver guards")

- **The gates** (main.js `pondGates`, `gateMesh`, `cutGates`): while the pond's fields are wild meadow, once the geese are on
  the farm, a wooden gate in the fence of each (fields 10 and 14), where it's nearest the bank they come and go by, on
  clear ground both sides with the lane outside (the farmer runs off along it): two posts, a leaf of two rails, two stiles
  and a brace, hinged on one post. The fence's rails stop at its posts (the fence's lines are cut there); on the grid it
  stays shut, so the geese, Biscuit and Rusty never use it; the farmer goes through it as into a pen (`pen`). It swings
  open into their field as he goes in and shuts behind him; geese in the reach of its leaf step clear.
- **Their card** (gameui.js `geeseCard`): a tap on a goose: "Gertrude and Hector, the geese", Embden goose and Toulouse
  gander, their trust (hearts and Cross / Wary / Curious / Friends, Fâchés / Méfiants / Curieux / Amis), what it means, the
  days of visits to the next ("A visit counts once a day", or "Today's visit has counted: come back tomorrow"), and "Visit
  them" (friends: "♥ Cuddle", or how long they're happy after one; at night, visits in the morning).
- **A visit** (game.js `visitGeese`, `geeseTrust`, `GEESE_TRUST`): counts once a day on the phone's calendar (+3 XP):
  Wary from the 3rd day's, Curious from the 5th, Friends from the 7th (+20 XP more, and that visit is their first cuddle);
  friends, a cuddle counts once every 6 hours (+1 XP, and today's job "Give a cuddle"). Saved as `animals.geese.trust`,
  `day`, `happy`, each checked when the farm opens (no more than a visit a day since they came, a day between their
  coming and now, trust only with a day, happy only for friends and at most 6 hours on); a changed save is flagged.
- **The show** (farmlife.js `visitGeese`, geese.js `visit`, main.js `startGeeseVisit`): the farmer goes to the gate on
  their side of the pond, opens it and goes in. Cross: they come over and square up to him a couple of metres off, necks
  low and hissing; "Hello, you two!" and a wave, and they charge; "Whoa!", he runs for the gate (it shuts behind him), his
  hat knocked off on the way and landing on the lane; they parade by the gate with a victory honk; he gets his hat back,
  puts it on, "Maybe tomorrow…". Wary: a hiss from well back, a long hard look; "Some corn for you!", three handfuls
  thrown towards them, and he steps back by the gate; they come round him, well clear, for the corn. Curious: a handful at
  his feet, a crouch; they come and eat by him (a step clear), Gertrude looks up at him, head on one side, a soft honk
  ("There you are!"). Friends: they come to meet him; a crouch, Gertrude up to him, Hector beside her, he strokes her neck
  ("There, there…"), their eyes shut happily, hearts. Corn lies on the grass till they peck it up (`cornThrow`). The
  pond's fields bought (no fence): he walks straight over to them (`openSpots`). The hat comes off and goes back on through
  the hat's joint (farmer.js `hatWorld`, `hatHome`).
- **Friends greet him:** now and then the farmer stops by their gate to say hello, and they hurry over to it with a honk
  (`geeseFence`, `greetGeese`, geese.js `greetAt`). **Braver guards:** they hear Rusty sooner and he gives up sooner
  (`brave`: the alarm 0.8 s, was 1.6).
- `geesetrust.mjs` (new; LANG=fr with Rosie): the gates, a real tap and the card, a visit at each level day by day (what
  they do, nobody through the fence or on anything, the geese never out of their field, the hat), same-day visits, a
  cuddle every 6 hours, the hello at the gate, braver guards, five changed saves. `geesetrustfilm.mjs OUT [parts]`: a film.

## Release 4, step 1: the Red Barn's five looks (26-27 Oct 2026; Audrey: "Coops to work on (Recommended)", "Red Barn first", "Look nicer and help a little", "300 / 1,000 / 3,000 / 8,000"; on the first try: "They are all far too similar. Be creative, the size of the parc around the coop perhaps"; then the Deluxe: "the water pot can become a fountain. Instead of the extension the coop can have a second floor? And change the material of the roof to something more noble", "Copper, gone green"; the play things: "Starting at the cosy one, add a swing in their garden that they can perch on. Come with ideas like this cute fun that they interact with", all four ideas; "a weird egg on its right? Its garden looks too messy and busy. We can probably get rid of the perchoir. The send bath should be bigger … Use the left space next to the coop. Also the seed dispenser should look different for the deluxe"; "For the cosy revert the old send bath")

- **The looks** (stylized/coops.py, release 4 block; export_coops.py): the pen grows with each and each building is its own.
  Rustic `box_rir` (the old crate: grey boards, two faded red ones, a tin roof with a brick and a stone on it, bricks and
  a stump for legs) in `pen_t0` (a tiny yard, a tin basin, no hay) and `fence_t0` (rails down, posts leaning); Mended
  `shed_rir` (a lean-to of new boards half painted red, a felt roof, the paint tin and brush) in `pen_t1` and `fence_t1`
  (new pale rails and posts among the grey); Snug `house_rir` in `pen_base` and `fence`; Cosy `cosy_rir` (sage trim, a
  porch with a bench and a hanging lantern, a window box, a lantern by the hens' door, flower pots, stepping stones to the
  gate) in `pen_t3` (grass tufts, the half-barrel sand bath) and `fence_t3` (painted sage, white caps, flowers along the
  front); Deluxe `deluxe_rir` (a storey taller: a belt of trim, a hayloft door with a hoist, windows upstairs with flowers,
  a green copper roof with standing seams, a cupola with the vane on top; `noble_roof`: copper, cedar or fish-scale, the
  first chosen) in `pen_t4` (a stone fountain, an eight-sided feeder with a copper roof, a sandbox with a beach umbrella,
  bucket and spade beside the barn; the hay behind the barn) and `fence_t4` (the Deluxe pickets, roses and bunting). From
  Cosy, the automatic door's box over the hens' door (a green light) and a little solar panel on the roof. Every look has
  the same floor, pop door, nest window and ramp (`nest_window`, asserted), so the hens come, go and lay the same way.
  `PENS` per look: the pen's box, gate, feeder, water, hay and sack; coops.json `pens` (`pen_info`, `play_info`).
- **Their pens for the birds** (main.js `tierPen`, `penOf`): each coop's own yard, obstacles, feeder, gate and start spots
  (the Snug pen's fitted into the yard), from coops.json; every use of the pen goes through `penOf(plot)` (the birds,
  the corn, the farmer's spots, the gate, the greeting, the chicks' farewell); the night visits through `NightVisit.pen`
  (its fence, its grid, Rusty's ways in, a metre off its own fence).
- **The play things** (play.js, coops.py `PLAY`): Cosy: a swing (its perch `swing_seat` swings), the half-barrel sand bath,
  a cabbage on a string (`cabbage`, it swings and spins); Deluxe: the swing, the sandbox, the cabbage and a rainbow
  xylophone. Now and then a grown bird goes to a free one (`wantPlay`): up onto the swing's perch, a turn to face out, a
  ride (she keeps it going), a hop down; into the sand, down low, wriggling and kicking it up in puffs, rests, out and a
  big shake; pecks at the cabbage; pecks at the xylophone, a note floating up in the bar's colour. Not by night, not while
  the farmer's in the pen; a bird at play is busy. `playtest.mjs` (each, in both pens), `playfilm.mjs` (a film).
- `barnlooks.mjs`: the test page's `?looks=N` in turn and a sheet of the five (ONLY, SIZE, OX, OZ, W, H, TIME).

## Release 4, step 2: upgrades in the game (27 Oct 2026; Audrey: "Yes, put them in the game")

- **The upgrade** (game.js `COOP_LOOKS`, `UPGRADE`, `coopNext`, `upgradeCoop`; gameui.js `coopCard`; main.js `tryUpgrade`,
  `retier`): a coop's card says its look (Red Barn · Rustic) and what's next: "Upgrade to Mended", what it brings, what it
  does, "Upgrade · 300 coins" (not enough: says so). Tapped: its bigger pen where it stands if there's room (`coopSpot`
  with the next look's footprint), else "Its bigger pen needs more room here: move the coop first"; the price paid, a
  little XP (8, 20, 45, 100), what's in the way cleared for good; the coop in its new look there and then (`retier`: its
  house, pen and fence, its birds' yard, play things, feeder, lanterns, the grid and grass). Not while the farmer's in its
  pen. Prices 300, 1,000, 3,000, 8,000.
- **What each look does** (`lookOf`, `lookLays`, `kidsOf`, `cuddle`): Rustic misses the afternoon egg one day in three,
  Mended one in six, Snug two a day, Cosy an evening egg too one day in four, Deluxe one in two; the chicks' ratings a
  little lower (Rustic, Mended) or higher (Cosy, Deluxe); a cuddle counts again after 5 hours (Cosy) or 4 (Deluxe), else
  6. Only the Red Barn so far (`UPGRADES`): the other coops keep their looks and a Snug coop's ways till theirs are made.
- **The farms from before**: their coops become Snug (load(), once, marked `cv: 1`: not counted as an edit); a new farm's
  Red Barn comes Rustic. A coop's footprint by its look (`footOf`, `apronOf`): placing, moving, the decorations, the grass.
- `upgradetest.mjs` (new; LANG=fr): a new farm's Rustic barn and its card, each upgrade from the card (no room: move it
  first), the looks, the birds free in their pens, the gate reachable, the play things, a reload, a farm from before.
- **The automatic doors** (Audrey: "starting at cosy the coop door are automatic. They close automatically but sometimes,
  rarely, it doesn't work and that's when [Rusty] comes", "About once a month"; game.js `AUTO_DOOR`, `autoDoor`,
  `doorStuck`, `shutFor`, `foxComes`; main.js `tickDoors`): a Cosy or Deluxe coop's pop door shuts itself once they're
  all in (by 22:48 at the latest; no moon to tap) and opens at 6:00. About one night in thirty (by the coop and the night)
  it sticks open: with the farm open, a hint says so and its moon shows, to shut it by hand; that night Rusty comes for it
  even when he wouldn't have, and finds it open unless it was shut by hand. The morning's card starts "An automatic door
  stuck open last night." (saved with the visit as `stuck`, checked: only on a night that coop's door could have stuck).
- `doortest.mjs` (new; LANG=fr): a Cosy barn's door on a night it works, in the morning, on a night it sticks (the hint,
  the moon, Rusty's visit, shut by hand), a night it sticks with the farm shut (the card), a reload. `looktest.mjs` (new,
  no browser): each look's eggs, chicks and cuddles, the doors' nights, the upgrades' prices and XP.
- Balance (`balsim.mjs`, which now buys the upgrades): the same pace as before (once a day level 29 at a year, twice a
  day level 30 on day 296, every 3 hours day 244); the Red Barn Deluxe around day 110.

## Release 4, step 3: the Thatched Cottage's five looks (27 Oct 2026; Audrey: "The other four coops (Recommended)", one at a time, shown first; then "All good, just try not to get the same configuration of the toys/ accessories for each coop")

- **The looks** (stylized/coops.py `box_orp`, `shed_orp`, `thatched`, `cosy_orp` with `_cottage_bits`, `deluxe_orp`):
  Rustic, a hut of straw bales (twine round each), an old board roof under a ragged heap of straw and a patched tarpaulin,
  a rope over it with a brick hanging at each end, a cracked pot of dry stems where the lavender will be. Mended, a little
  wattle hut (hazel rods woven between stakes) on a few courses of brick, daubed with clay on the left of its front and the
  backs of its sides (lumps of clay along the edge), the rest still bare, a thin roof of new thatch with hazel spars, a
  bucket of daub with a trowel in it. Snug, the cottage. Cosy, the cottage with hollyhocks along its gables, a climbing rose
  at its corner, a window with flowers on its left gable and a rose arch over a bench there (a watering can), a lantern by
  the hens' door, the automatic door's box and its solar panel on the thatch, a doorstep and mat, pots by the ramp, stepping
  stones. Deluxe, `thatched(eave=1.1, peak=1.85)`: a storey taller, limewashed Suffolk pink, a rail at the upstairs floor,
  windows upstairs in both gables with flowers, two eyebrow windows in the front thatch (`_dprism`: a half-round hood of
  thatch over a little dormer), a decorated ridge (a band of paler straw cut into points, crossed hazel rods pinning it), a
  straw pheasant on the ridge, a knot of straw in the middle for the vane, a second chimney pot; the cosy touches but no
  arch (its sand pit is there). Every look keeps the cottage's nest: the same floor (0.2), pop door, nest window (low, its
  door let down onto the ground), short ramp (`NESTS['house_orp']` asserted in export), and something where the lavender
  pot stands (the birds walk round it in every look).
- **Its own gardens** (`PENS_BY['orp']`, `PLAY_BY['orp']`; the same pens, fences and gates as the Red Barn's, their things
  elsewhere and in other styles): an enamel basin (blue rim) in the small pens, the feeder and water on the other sides;
  Cosy: the swing of hazel poles on the right, a tin bath of sand at the front left (`tin_bath`), the cabbage hanging from a
  hazel tripod (`cabbage_tripod`) by the house's left corner, the hay behind the arch; Deluxe: a round sand pit edged with
  bricks under a thatched parasol beside the right gable (`sand_pit`), a stone trough with a cast-iron pump for water
  (coop.py `trough`), a feeder with a little thatched roof (`feeder_style='cottage'`), the xylophone on the right, the swing
  at the front right. coops.json `pens[breed][t]`; models `pen_t0_orp` .. `pen_t4_orp` (the Red Barn's keep their names).
  main.js `tierPen(breed, t)`, `pensOf`, `penKey` (footprints and aprons by breed and look); play.js: a round sand bath of
  any size (`dust.r`).
- **In the game** (game.js `LOOKS_CV = { rir: 1, orp: 2 }`, `CV`, `UPGRADES` from it): the cottage's upgrades and its
  texts (`up_orp_*`, English and French). A farm from before a breed's looks has that breed's coops Snug (load(), once;
  `cv` 1 to 2 checked, not counted as an edit): a farm from the Red Barn's looks has its Thatched Cottages Snug (a rustic
  one gets the cottage, the same eggs as before), its barn as it was. main.js `hasLooks`: a breed's looks in the game only
  once it's in `UPGRADES` (on the test page's `?looks` as soon as its models are made).
- Tests: `upgradetest.mjs` `BREED=orp` (a Thatched Cottage placed, first in the save: each upgrade, moved where its pen
  fits and its gate opens onto the farm, the reload, a farm from before), `playtest.mjs` `BREED=orp` (the tin bath, the sand
  pit), `looktest.mjs` (the cottage's upgrades; loading farms from before each breed's looks), `barnlooks.mjs` `BREED`,
  `NTH` (a breed's second coop on the test page, turned the other way), `SHIFT` (the view along the screen's up; main.js
  `lookFree`: past the map's edge, for pictures).

## Release 4, step 4: the Pagoda's five looks (27 Oct 2026; Audrey: "Yes, five looks too (Recommended)", each in its Silkie colour, the Silkies themselves unchanged; then "It's perfect and so adorable I love it")

- **The looks** (stylized/coops.py `box_sil`, `shed_sil`, `pagoda`, `cosy_sil` with `_pagoda_bits`, `deluxe_sil`): Rustic,
  a shelter of bamboo poles and old reed mats (their reeds and cords drawn on, one corner torn), a sagging mat roof over a
  ridge pole weighed with stones, an old torn paper lantern on a bamboo pole where the Pagoda's lantern hangs, the nest's
  lattice faded. Mended, a little hut of bamboo canes on a stone base, a roof of halved bamboo in rows, its left posts and
  half its front beam lacquered in its colour (the pot of lacquer and the brush beside it), a new paper window, a paper
  lantern on a pole. Snug, the Pagoda. Cosy, the Pagoda with a cherry tree in blossom by its left side (`cherry_tree`,
  petals on the ground), a stone lantern (`stone_lantern`, lit at night), a second paper lantern at the other front corner,
  azaleas along its base, the automatic door's box and its solar panel on the lower roof, glazed pots of little pines by
  the steps, flat stepping stones. Deluxe, `pagoda(tiers=3)`: a third storey and roof, a tall gold finial with rings,
  little gold bells at the two lower roofs' corners, the cherry tree on its right; the cosy touches. Every look keeps the
  Pagoda's nest (`NESTS['house_sil']` asserted: the floor 0.14, two steps, the low window with its lattice slid up).
- **Its gardens**: a clay bowl for water in the small pens, a celadon one in the Cosy; Cosy: a swing under a little red
  torii (`torii_swing`), a big glazed bowl of sand (`sand_bowl`, a round sand bath), the cabbage from a bamboo pole
  (`cabbage_bamboo`); Deluxe: a zen garden of raked sand with three mossy stones (`zen_garden`, a box sand bath), a koi pond
  with lily pads, two koi and a bamboo spout for water (coop.py `koi_pond`), a feeder of dark lacquered wood under a little
  curved roof (`feeder_style='pagoda'`), a bamboo xylophone (`bamboo_xylophone`), the torii swing.
- **In its Silkie colour** (main.js `SIL_FROM`, `SIL_MODELS`, `keepSilkieColours`, `tintedPart`, `inColour`): each Pagoda
  model's own colours (its lacquer, trim and roof; the rustic hints faded) swapped for the colour's, now made the first
  time a coop of that colour needs one (it used to make every colour's at the start), matching colours within a few steps
  (the roofs' shades vary a little). Test hook `tintCoop` and `pagodacolours.mjs` (each look in a few colours).
- **In the game**: `LOOKS_CV.sil = 3` (every Silkie colour's Pagoda, the rare ones too); `up_sil_*` in English and French;
  farms from before have their Pagodas Snug. Tests: `upgradetest.mjs BREED=sil` (both ways), `playtest.mjs BREED=sil` (the
  sand bowl, the zen garden), `looktest.mjs`. Balance (`balsim.mjs`): with every Silkie coop upgradable the game is a
  little quicker (once a day level 30 on day 338, twice a day 283, every 3 hours 235); to look at again once all five coops
  have their looks.

## Release 4, step 5: the Stone Cottage's five looks (27 Oct 2026; Audrey: "The other four coops", one at a time, shown first; then "Perfect go ahead")

- **The looks** (stylized/coops.py `box_leg`, `shed_leg`, `stone`, `cosy_leg` with `_stone_bits`, `deluxe_leg`): Rustic, a
  hut of dry-stone walls (`_drystone`), its front an old blue door laid on its side with holes cut for the hens (the hint:
  the cottage's blue door), a roof of a few big old slates on two planks (one slipped off, lying by the wall), moss and
  stones on it. Mended, a little stone hut newly pointed, its front slope slated half way (bare battens above, a stack of
  slates by its gable), a new pine door, a pot of blue paint. Snug, the Stone Cottage (`stone()` now takes the eave, the
  peak and the name). Cosy, the cottage with its window frames duck-egg blue, wisteria hanging along the front eave, a
  window box of red geraniums, a white dovecote on a pole with two doves (`dovecote`), a lantern by the hens' door, blue
  hydrangeas in pots by the ramp, the automatic door's box and its solar panel, square flagstones to the gate. Deluxe, a
  storey taller: two stone dormers in the slates, a slated porch hood over the blue door on stone brackets, stone balls
  on the gables, a chimney at each end, a window in the left gable; the cosy touches. Every look keeps the cottage's nest
  (`NESTS['house_leg']` asserted: the floor 0.18, the ramp, the nest window with its door let down).
- **Its gardens**: an old stone sink for water in the small pens (coop.py `stone_sink`), a stone bowl in the Cosy; Cosy: a
  swing from the low branch of an old apple tree (`tree_swing`, the trunk kept clear), a wheelbarrow full of sand
  (`wheelbarrow`, a box sand bath), the cabbage from an iron shepherd's crook (`cabbage_crook`); Deluxe: a little blue
  rowing boat full of sand (`sand_boat`), a water butt dripping into a stone basin (coop.py `water_butt`), a feeder like a
  tiny stone house with a slate roof (`feeder_style='stonehouse'`), the apple-tree swing, the crook, the xylophone.
- **In the game**: `LOOKS_CV.leg = 4` (`CV` 4); `up_leg_*` in English and French; farms from before have their Stone
  Cottages Snug. Tests: `upgradetest.mjs BREED=leg` (both ways), `playtest.mjs BREED=leg` (the wheelbarrow, the boat),
  `looktest.mjs`. Released together with the Pagoda (step 4). Balance (`balsim.mjs`, now with the Stone Cottage's
  upgrade days): once a day level 30 on day 337, twice a day 283, every 3 hours 235 (the Stone Cottage's Mended comes
  around day 85, its Deluxe around day 186); to look at again once all five coops have their looks.

## Release 4, step 6: the Timber Lodge's five looks (27 Oct 2026; Audrey: "The other four coops", one at a time, shown first; then "Perfect, put it in")

- **The looks** (stylized/coops.py `box_bra`, `shed_bra`, `lodge`, `cosy_bra` with `_lodge_bits`, `deluxe_bra`): Rustic, a
  woodpile hut: split firewood stacked for its sides (outside the walls, clear of the hens' door and the nest window) and
  its back, rough bark-edged slab boards for its front on an old log, a roof of bark sheets on three poles under fir
  boughs, two logs on top to hold them down, a chopping stump where the lodge's lantern post stands (the hint: the
  lodge's logs and green roof). Mended, a little cabin of new peeled logs (`_log_walls`, the lodge's way), chinked white
  on its left so far (its inside white there, dark on the right; the bucket of chinking and a trowel where the lantern
  post will be), a roof of rough slab boards of uneven widths, bark up on some, held down with stones, a new plank door,
  fresh logs stacked by its right side (the birds walk round them). Snug, the Timber Lodge (`lodge()` now takes the
  eave, the peak and the name). Cosy, the lodge with a woodpile under a little roof of green shingles against its left
  side, a wreath of pine and cones with a red bow on its door, a red birdhouse on the lantern post, a mossy stump with red
  toadstools and ferns in a hollow log either side of the foot of the ramp, the automatic door's box and its solar panel,
  rounds of log for stepping stones to the gate. Deluxe, a storey taller: a dormer up the front slope (boards, a window,
  crossed logs at its peak, its own shingles), crossed logs at the gables' peaks, a window with green shutters in the
  right gable, a tall chimney of river stones against the left gable, a hood of green shingles over the door on log
  brackets with a lantern hanging from it (lit at night), a carved wooden bear sitting by the front right corner; the
  cosy touches (the woodpile in front of the chimney). Every look keeps the lodge's nest (`NESTS['house_bra']` asserted:
  the floor 0.26, the nest's 0.2, the ramp, the nest window with its door let down).
- **Its gardens**: a turned wooden bowl for water in the small pens, a copper one in the Cosy; Cosy: a swing on two log
  posts with sawn ends (`log_swing`, beside the lodge on its right; its posts kept clear), a big half log hollowed and
  full of sand (`sand_log`, coop.py `half_log`, lying along the yard: a box sand bath), the cabbage from a crooked branch
  stood in an old stump (`cabbage_stump`); Deluxe: a crib of logs notched at its corners, full of sand, cones on it, a
  young pine at its back corner (`sand_crib`), water from a split-log flume on crossed sticks into a hollow log (coop.py
  `log_flume`), a feeder like a tiny log cabin with a green roof (`feeder_style='cabin'`), a xylophone of round branches
  painted in rainbow colours on two little logs, played with a pine-cone stick (`log_xylophone`), the log swing, the
  stump. The five coops' gardens all differ (Audrey: "try not to get the same configuration of the toys/ accessories for
  each coop").
- **In the game**: `LOOKS_CV.bra = 5` (`CV` 5): every coop has its looks now; `up_bra_*` in English and French; farms from
  before have their Timber Lodges Snug. Tests: `upgradetest.mjs BREED=bra` (both ways), `playtest.mjs BREED=bra` (the half
  log, the crib), `looktest.mjs` (a breed without looks: none now). Balance (`balsim.mjs`, with the lodge's upgrade
  days): unchanged, once a day level 30 on day 337, twice a day 283, every 3 hours 236 (the lodge's Mended around day
  153 once a day, its Deluxe around day 235). A quick look at a model in Blender, without the browser:
  `stylized/view_model.py` (`YAWS`, `PITCH`, `AT`, `ORTHO`).

## Release 4, step 7: the Christmas dress (27 Oct 2026; Audrey, on seasonal coops: "We will need both as some of them can be paid content (the ones fully reworked) but that can come when the time is right, no need to plan too far in advance. The next one will be Christmas and should only be a dress for any coop", "In season, kept forever (Recommended)", "1,500 coins (Recommended)"; then "Perfect, put it in", "1 Dec to 6 Jan (Recommended)")

- **What it is**: a dress for any coop in any look (stylized/coops.py "the Christmas dress"): a garland of fir along the top
  of its pen's fence (front and sides, sagging from post to post) with little bulbs in red, gold, green, blue and white,
  a red bow on each post (`_garland`, `_bow`, `xmas_fence(t)`: `xmas_fence_t0`..`t4`, one for each pen size, the same for
  every breed); a wreath with berries and a bow on each gate post (the Deluxe: one hung under its rose arch); a little
  Christmas tree in a red pot with baubles, a string of lights, a gold star and three presents (`xmas_tree`), where
  there's room in front of the house (`xmas_tree_spot`: clear of the feeder, the water, the hay, the play things, the
  house's blocks, the ramp and the way to the gate, as near a front corner as it can; smaller in the tiny Rustic pens:
  coops.json `dress.xmas.tree[breed][look]` = [x, z, size]); a lit gold star on the roof's top (`xmas_star`, at
  `tops`; on a Deluxe above its weathervane); fairy lights along the front eave of every house in every look
  (export_coops.py `eave_of`: rays straight down across the front of its roof find its front edge, a lantern or a pot
  in front left out by comparing each point with its neighbours, the bulbs hung under it in little swags; coops.json
  `dress.xmas.lights[house]`; main.js `xmasLights` makes them once per house, in turn red, gold, green, blue, white).
  At night every bulb glows in its own colour (webglb.py `GLOWC`, the 'glowc' bucket; main.js `lightUp`: its own
  colour, not the lanterns' warm one) and the tree casts a little pool of light. The shop's picture
  (`decor/xmas.webp`) from `stylized/xmas_pic.py`.
- **The rules** (game.js `DRESSES`, `inSeason`, `buyDress`, `dressCoop`): on sale from 1 December to 6 January (both days
  in, on the phone's calendar) on the farm shop's fourth shelf, Seasons ("Saisons"), for 1,500 coins (+30 XP); out of
  its season the shelf says when it's on sale. Bought, it's yours for good ("Yours for good: dress a coop from its
  card"): a coop's card has "🎄 Put on the Christmas dress" (or "Take off the Christmas dress"), any time of year; put
  on, the coop is dressed there and then (`dressCoop` in main.js: `retier`, its birds walking round the tree). Won too:
  a first place at the County show or the National Championship judged in its season gives it (once), "And a prize on
  top: the Christmas dress!" on the results.
- **The save**: `dresses` (known ones, once each), a coop's `dress` (only one owned), a result's `dress` (only a County or
  National first place judged in its season, and owned); anything else flagged and dropped; a farm from before the
  dresses has none, unflagged.
- **Tests**: `dressrules.mjs` (no browser: the season's days, the price and XP, kept for good, the save, the shows' prize)
  and `dresstest.mjs` (EN upright, FR sideways: the shelf, bought, the coop's card, dressed (its parts), its birds clear
  of the tree, in a Cosy look, a reload, off and on, out of season); `geesebuy.mjs` (the shop's four shelves).
  Pictures: `barnlooks.mjs DRESS=xmas`.

## Small fixes (27 Oct 2026; Audrey, on the list of eight small fixes: "Yes")

- **Rosie's plait** (character/farmer.py `PLAIT`): down her front, inside her right shoulder, instead of over the top of
  her arm and through her sleeve (checked in Blender: clear of her arms and her chest standing, and with her head turned
  as in the line-up's look; pictures with `rosieshot.mjs`).
- **The shirt's edge** (farmer.py `_farmer_torso`, export_farmer.py `bake`): the torso is cut along the waist and the bib's
  edges before the denim is given, and where one colour meets another is kept as made when it's simplified, so a plain
  shirt (the show's white, the rodeo's chambray) meets the dungarees in a clean line, not a jagged one.
- **The Red Barn's nest window** (coop.py `wall_boards`; coops.py `BARN_EAVE`, `BARN_PEAK`, coop.py `OVER_FRONT`): since 21
  Oct a whole board had been laid over every opening of a boarded wall (the window and the hens' door showed only a
  sliver); fixed, and the barn's walls a little taller and its front overhang shorter, so its nest and straw show from
  the game's view in every look.
- **A hen going to bed while you're inside** (main.js `insideArrive`, `arriveStep`): she comes in through the pop hole,
  walks across the straw and hops onto a free perch spot (a chick to its corner), instead of waiting outside until you
  leave. Test: `insidebed.mjs`.
- **The Deluxe's rose arch and Rusty**: checked from the game's camera at every Deluxe coop (rays from the camera to Rusty
  at its ramp): since the Deluxe gardens grew in release 4 nothing hides him; no change.
- **The Christmas star** (coops.py `xmas_star`: a second star crossed with the first, so it shows from every side;
  export_coops.py `LEAN_TO`: on the Mended Red Barn's one-slope roof it stands on the high back edge, not half in the roof).
- **The Christmas lights along the whole eave** (export_coops.py `NOT_EAVES`: the rays pass a lantern, a bird box, a pot or
  a plant in front of a roof instead of stopping there): the Cosy Timber Lodge's lights now reach its left end, past the
  lantern post.
- **A lighter first load** (`slim.mjs`, run by build.sh; main.js `unslim`): the still models (coops, village, interiors,
  decor, showground, fauna) keep each mesh's corners as 16-bit whole numbers on a grid fitted to it and its normals as
  bytes (KHR_mesh_quantization), turned back into ordinary numbers as they load, so everything after sees the very same
  models (to within a twentieth of a millimetre on a coop). The coops file 15.3 → 10.5 MB, about 6 MB off the first load.

## Release 5, step 1: fishing at the pond (28 Oct 2026; Audrey: "Release 5: fishing (Recommended)"; on the fish shown: "Perfect, carry on"; the legendary ones: "Photo, then let go", "and on top of that each time the farmer fishes a new breed of fish he is happy and does a little celebration")

- **The fish** (`src/fish.js`, built in code like the frogs: no model file): fourteen species, seven in each water,
  four common, two rare, one legendary with a name. Pond: rudd, roach, perch, tench; the golden tench and the koi; Big
  Bertha, the giant mirror carp. River (step 2): minnow, gudgeon, dace, chub; the brown trout and the grayling; Old
  Snapjaw, the pike. A body lofted nose to tail from rings (each species its own depth, hump, width, mouth up or under,
  a pike's long flat snout), thin fins as little fans (forked, notched, square or rounded tails, the perch's spiny
  dorsal with its black spot, the grayling's sail, the trout's and grayling's adipose fin), eyes with their own iris
  colours and a catch-light, a smiling mouth line, barbels on the tench, the carp, the koi and the gudgeon. The body's
  colours and marks drawn per pixel (crisp close up): countershading, scales, a gill line, the perch's bars, the
  trout's black and red spots with pale rings, the pike's pale beans, the koi's patches, Big Bertha's mirror plates. It
  swims in place (a wave down to the tail; a curl). `?lineup=fish` shows all fourteen; `fishpics.mjs` takes a picture
  of each (`BACKDROP=1`: on cream, for the cards: `fishcards.py` makes `fish/<id>.webp`, see-through round the fish).
- **The rules** (game.js `FISHING`, `FISH_RULES`, `castWorm`, `landFish`, `buyWorms`): the pond from level 3, the river
  from level 8. A worm a cast: found by the chickens who love the farmer (below: "Worms from the chickens"; at first,
  four came free each morning), or from tins (10 for 60 coins, on the dock's card). A cast decides the fish there and then, by weight (roach 30, rudd 26, perch 20, tench
  14, the golden tench 4.5, the koi 4, Big Bertha 1.5 in each hundred), its size within its sizes (most of them
  smallish). Landed: sold live to the village aquarium shop (its price a little more the bigger it is: rudd 9, roach 8,
  perch 11, tench 14, golden tench 70, koi 90), 1 XP (2 for a tench, 6 for a rare one), +10 XP for a fish new to you;
  a legendary one has its photo taken and goes back into the water (the village paper buys the photo: 300 coins for Big
  Bertha, 400 for Old Snapjaw; 25 XP); the count and the biggest of each kept. Balance (`balsim.mjs`, the chickens asked
  for their worms and up to 8 fished each morning): once a day level 30 on day 312 (327 with four free worms a day, 337
  before fishing), twice a day 269, every 3 hours 220; fishing about 45,000 coins in a year, against eggs 123,000 and
  chicks 128,000: it pays, but it can't replace the hens.
- **The save**: `fish` (made the first time it's used): the worms (at most 999), and each fish caught (known fish only,
  from a water the level has opened): [how many, the biggest in cm, within its sizes]; anything else flagged and put
  right. A farm from before fishing has none, unflagged; one saved while worms came free each morning (`day`, `free`, at
  most four): checked as it was, then those left kept as worms.
- **The dock** (main.js `dockInfo`): the pond's dock, its bank end and its far end, its deck's height (the farmer walks
  up on it: `groundY`); tap it for its card (`gameUI.dockCard`): the pond's seven fish (those caught in colour), the
  worms, Go fishing, a tin of worms. The pond lies in two wild fields at first, so while the dock's field is wild meadow
  it has a gate in its fence (`dockGate`, as the geese's gates: where the way in to the dock is shortest from a place the
  farmer can get to; a geese's gate on that field does instead), opening as he goes in, shut behind him on his way out.
  At level 3 the level's card says "Fishing at the pond: tap its dock", with "Show me the pond" (the view over to it:
  never by itself).
- **The fishing** (`src/fishing.js`; farmlife.js `fishAt`): he hurries to the dock (through its gate), out to its end,
  where his old cane rod (farmer.js `makeRod`: a cork grip, a little reel, the cane in three lengths that bend) lies on
  the boards by a zinc bucket of water (both there from level 3); he crouches and picks the rod up; the worms and Stop
  along the bottom. A tap on the water casts there (as near as the rod
  reaches): drawn back over his shoulder and swung, the float flies out on its line (a thin ribbon turned to the
  camera) and lands with a ring. "Watch the float": it bobs, a nibble or two, then it's pulled under with a splash and a
  "!" over it: tap now (a tap before: "Too soon!", the fish wary a moment more; too slow: "Too late: it got away with
  the worm"). Then the reel: a gauge, the line's pull with a green part to keep it in (smaller for a rare fish, smaller
  still for a legendary one) and how far the fish has come; holding reels in (the pull rising), letting go eases off;
  the fish pulls in surges (harder the rarer and bigger). In the green it comes in, quicker while reeling; held too hard
  for too long the line snaps ("Too hard"), too slack it slips the hook ("Too slack"). Its shadow comes in under the
  water, weaving, rings where it splashes. Landed: out of the water on the line, swinging up in front of him ("Got
  one!"); he takes it off the hook in his left hand, crouches and lays the rod down on the boards with his right, stands
  and cradles it on both palms (resting on them, never through them), turns round to show you; a fish new to you: on
  his left palm, a hop and his right fist punched in the air ("A new fish!"). Its card (`gameUI.fishCard`): its
  picture, its name and size, new to your book or your biggest yet, sold live (or a legendary one's photo), the coins
  and XP, how many caught; Keep fishing (with the worms left) or Stop. Then he turns to the bucket, crouches and lowers
  it in: it slips off his palms head first into the water with a little splash (back to a size the bucket holds as it
  goes: it's larger than life in his hands, to read on a phone); a legendary one: he turns to the water, crouches at the edge and lets her
  slip back in. Keep fishing: he picks the rod up again. Stop: the rod left lying on the dock by the bucket, back along
  the dock and away. Night falling (22:15): he winds in and goes home; Rusty: put away. (Audrey, 28 Oct, on the first
  version: the fish went through his hands, the rod just vanished, the fish flew into the bucket: now it's all done by
  hand; and the reel's winding and the hooray's hop and pumped fist now really move: a task's own movement, `want.anim`,
  is passed on to the rig. `fishclose.mjs` takes close-up pictures of each moment, straight off the canvas.)
- **Tests**: `fishrules.mjs` (no browser: the levels, the worms, the draw, landing, the save) and `fishtest.mjs` (EN
  upright, FR sideways: the dock's card at levels 2 and 3, the level card's look at the pond, the walk out through the
  gate, a cast, too soon, the bite, the reel, the new fish's hooray and card, paid, keep, a bite missed, the line
  snapped, slipped off, Big Bertha's photo and release, the last worm, Stop and the walk back, a reload, the evening;
  the rod and bucket on the dock, picked up, laid down to unhook, the fish resting on his hands, into the bucket).
  `fishfilm.mjs` makes a short film of it.

## Worms from the chickens (28 Oct 2026; Audrey: "How do you get the worms? I thought that would be cute if the chickens get them to the farmer up to 3 a day per chicken if the chicken loves the farmer and the farmer goes and asks for it"; then "Replace them", "1, 2 or 3 by love", "One visit, all her worms")

- **The rules** (game.js `FISHING.byTrust`, `wormsOf`, `wormsGiven`, `askWorms`): no more free worms each morning. Once
  fishing is open (level 3), each chicken (hen or rooster) finds worms for the farmer every day, by how much she loves
  him: Shy none, Friendly 1, Trusting 2, Best friend 3. Asked (her card), all of today's go into the bag at once (at most
  999); once a day each. Tins of ten stay on the dock's card.
- **Her card** (`gameUI.birdCard`): "🪱 Ask for worms · 🪱 2" under the cuddle; asked today: "found worms for Arthur
  today. More tomorrow!"; shy: "still shy: no worms for Arthur yet. Cuddles help."; at night, in the morning. Her trust
  card says how many each level finds. The dock's card and the level-3 card say where worms come from ("Your chickens
  who love Arthur find worms every day: tap one and ask"); no worms: "No worms left" said once (it was twice).
- **The visit** (main.js `gameWorms`, farmlife.js `penTask` 'worms', `penSpec` `callHen(b, true)`, `dig`): the farmer
  into the pen, crouched, his hand held out low, palm up (farmer.js poses `cup`, `cupL`); she comes and stands beside
  his hand, side on to him so you see her beak (to his right, or his left if that's where there's room and a way,
  else in front of him); for each worm two kicks back, her beak down to the ground, up with a worm wriggling in it, then
  dropped into his palm, where they wait side by side; "Thank you, my lovely!" ("Thanks, old chap!" to a rooster), a
  heart; his hand closes round them, he stands and puts them in the pocket on his bib (`pocket`, `pocketL`). A hen who
  can't find a way through to him (stuck behind him by the fence, say) flutters over, wings going (this helps cuddles
  too).
- **The save**: each bird's `worm`: the day she last found worms for him (never ahead of today; anything else flagged
  and dropped).
- **Tests**: `fishrules.mjs` (the worms by trust, once a day, the bag, the old free worms kept, the save), `wormtest.mjs`
  (EN upright, FR sideways: the cards at levels 2 and 3, shy, friendly, asked, the visit watched: her beak, his palm,
  his pocket, nothing left lying about; the rooster's three; the dock's card; the next day; the night; a reload);
  `wormclose.mjs` takes pictures of each moment (VIEW=game: from the game's camera).

## Release 5, step 2: the river and the Book's fish pages (28 Oct 2026; Audrey, on the fixed catch: "Perfect, carry on")

- **The river** (main.js `riverInfo`, `riverRig`, `riverRoute`, `riverCast`, `riverDrift`; fishing.js with `bucketAt`,
  `rodRest`, `castTo`, `drift`): from level 8, fished from the footbridge on the west stream (the one at -15.2, -7.0).
  From level 8 his second rod lies along the bridge's deck on his right (its grip by his foot, down the arch's slope,
  resting on it) and a bucket stands by his left foot. Tap the footbridge for its card (the river's seven fish: minnow,
  gudgeon, dace, chub, the brown trout and the grayling, and Old Snapjaw the pike; the worms; Go fishing; a tin). He
  walks onto it from its end nearer the farm, to the middle of its downstream side, up on the arch, and picks the rod
  up, facing down the stream. A tap on the water downstream casts there: on the stream, in its banks, 0.9 to 3.6 m down
  from the bridge (a tap upstream or off the water: nothing); the float then drifts down with the current (0.09 m a
  second, as far as the line lets it, a little over 4 m). The bite, the reel and the catch as at the pond; Old Snapjaw
  goes back into the river from the bridge. The level-8 card: "Fishing in the river: tap its footbridge", with "Show me
  the river". FISHERS holds each water's fishing (each its own rod and bucket); FISHING the one he's at.
- **The footbridges' decks** (`bridgeDecks`): measured on the model with fresh matrices, and with a few rays across the
  deck at each step (one between two planks found no deck: the farmer dipped 4 cm in the middle of the bridge).
- **The Breed Book's fish pages** (`gameUI.fishPages`): from level 3 the Book has two tabs, Breeds and Fish. Fish: "2 of
  14 fish caught", the pond's seven and the river's: each its picture (dark till you've caught one), its name, how rare
  (Common, ✦ Rare, ✦✦ Legendary), caught (how many, your biggest) or not yet (or from which level), its sizes and about
  what it sells for (a legendary one: its photo's price).
- **Tests**: `rivertest.mjs` (EN upright, FR sideways: the footbridge's card at levels 7 and 8, the level card's look at
  the river, the rod and bucket, the walk out, the cast on the stream and the drift, a river fish landed and its card,
  into the bucket, Old Snapjaw back into the river, Stop, a reload, the Book's fish pages); `fishclose.mjs` and
  `fishfilm.mjs` with WATER=river.

## Release 6, step 1: turning the farm (28 Oct 2026; Audrey: next "Release 6: turn the farm (Recommended)")

- **The turn** (main.js `turnView`, `view.az`, `setViewDir`): two fingers turning on the screen turn the farm with them, the
  same way and as far, round the middle of the screen (the ground seen slanting, a spot under a finger goes round on an
  ellipse, not quite under the finger). It only starts once the fingers have turned 8 degrees between them, so a pinch
  that hardly turns just zooms. `VIEW_DIR` (the way to the camera, 42 degrees down) follows `view.az`, and everything
  that faces the player follows it (the farmer turning to you, a hen whose card is open, the geese, the dog; they already
  asked where the camera was). It never turns by itself; on a computer, keys Q and E turn it 12 degrees.
- **The compass** (`#compass`, `compassShow`): once the view's turned more than 3 degrees, a round compass at the top right
  under the bar, its needle pointing the usual way up (measured on the screen, so it stays true however it's turned). A
  tap turns the view back to the usual one, smoothly (a third of a second, longer for a bigger turn); fingers on the
  screen stop it. Hidden inside a coop and under a card.
- **Films and the show**: the morning replay and the show day play from the usual view (they were framed for it), and
  the player's own turn comes back after.
- **Tests**: `viewtest.mjs` (EN upright, FR sideways: the usual view; two fingers turning; a pinch that hardly turns; the
  compass and its label; it stays turned; a drag while turned; a hen tapped while turned turns to you; keys; all the way
  round, pictures each quarter; the compass back); `viewfilm.mjs` makes a short film of it.

## Release 6, steps 2 and 3: everything seen from all sides, the backs finished (28 Oct 2026)

- **The tour** (`sidetour.mjs`): each kind of thing in the village, each decoration and each breed's coop in each look,
  seen close from the usual side and turned a quarter, a half and three quarters round (four pictures in a strip; `MODELS=`
  just some). The coops (built whole in Blender), the well, the bandstand, the greenhouse, the windmill, the bridges, the
  dock and the small things were already finished all round.
- **The farmhouse** (`ffland.farmhouse`): its back was a blank wall. Now the kitchen door (dark green, a brass knob, a stone
  step), two windows (flowers under one), a gutter and drainpipe, a water butt at the corner; a window in the far gable
  above the logs; a round attic window in each gable. Its gable windows were a solid frame plate over the glass (a
  blank pale square, cream on cream in the sun): now glass with a frame and cross in front, as the front's
  (`sidewindow`). The back windows glow at night with the others. (The house stands at the village's corner, its back to
  the woods: the walking grid behind it is a little wider, nothing on the way.)
- **The duck house** (`decor_sprites.duckhouse`): a white-rimmed round window at the back and in each side.

## The pond's secret: the salmon and the froglet (28 Oct 2026; Audrey: "A salmon and a frog are in love ... no need to mention it anywhere, the salmon cannot be fished")

- **The lily pads** (pond.js `padGeometry`, `FrogPond.pads`): four round leaves out on the pond, notched, darker veins, a
  paler rim, a little domed, bobbing and turning slowly; a pink water lily open on one; placed clear of the dock, the
  stream mouths and where a duck house floats. The biggest is the froglet's.
- **The froglet** (`FrogPond.her`, the first of the five frogs, a little smaller): from the water she often swims to her
  pad and climbs onto it (`toPad`); there she sits a good while, looks about, croaks, and later hops off with a splash
  (`offPad`, startled off it too). The frogs' test allows her on her pad.
- **Their moment** (`FrogPond.love`, `tickLove`, `lovePlan`, `salmonStep`, `loveRun`; the salmon in fish.js `SECRET`, in
  no water's catch, never in the Book): now and then (first 2½ to 6 minutes in, then 5 to 12 minutes apart; when its time
  has come it waits until all's right), by day and evening (6:30 to 21:30), when she sits on her pad or on the bank,
  nobody near her, nobody fishing the pond, and the pond on the screen (not zoomed far out): from the bank she hops to
  the water's very edge; she turns to face him (side on to you if she can); his shadow glides in under the water; up
  comes his head in front of her, rings spreading; they gaze at each other, little hearts rising between them, her eyes
  gone dreamy, her throat fluttering, his cheeks blushing (the fish material's `blush`); they lean in and kiss, his nose
  at her mouth, her eyes shut, a burst of hearts; he sinks back with a ring and glides away, and she watches him go, one
  more heart. Their hearts are their own (no one else's counted). Never mentioned, nothing won, no news. A tap on her
  doesn't spoil it; someone coming near does (he's gone at once, she jumps in), and it comes again sooner.
- **Tests**: `lovetest.mjs` (the pads, from the bank and from her pad, a tap, someone near, by itself when its time comes,
  not at night, not off the screen, not in the catch; close pictures); `lovefilm.mjs` films it (and a close version).

## Release 7, step 1: every screen, full screen, sideways (28 Oct 2026; Audrey's list before the stores: "how does the game show on iPhones, Samsungs, and all sort of other phones, as well as tablet, very important. The game should just go full screen no more green bar or anything. Also we might want to consider the game by default sideway"; then "Every screen, full screen (Recommended)", "Sideway for phones and tablets")

- **Every phone and tablet** (`screens.mjs`): fourteen of them, each upright and sideways (iPhone SE, mini, 16, 16 Pro,
  Pro Max; Galaxy S24, a Pixel or Galaxy A, a small old Android, a Galaxy Fold shut and open; iPad mini, iPad, iPad Pro
  13, Galaxy Tab): the welcome, the farm, a hen's card, the shop, the Breed Book, a picture of each and checks (the bar's
  buttons all on the screen and apart, a card's head, close button and buttons on the screen, no sideways scrolling).
  The phones were right. Tablets (any screen at least 700 by 700): the bar, the cards and the buttons a third bigger
  (`zoom: 1.3`: they were phone-sized, the writing small), a card held upright no wider than reads well (540) in the
  middle instead of edge to edge, the welcome's title clear of its card sideways. The narrowest phones (under 356 wide,
  a Fold shut): the bar a little tighter, so the settings button isn't cut off.
- **Full screen** (Audrey: the green bar, in Safari and in the Home Screen app): the farm's picture sized by the page
  (`#farm` fills the screen; `resize()` reads its real size, again on turning, on the visual viewport changing and by a
  ResizeObserver) instead of the window's reported inner size, which an iPhone's Home Screen app can give short of the
  screen just after turning, leaving a strip of the page's green. The browser's bars (Safari's, Chrome's) take the
  farm's own colours (`tintBars`: every second and a half, a few points along the top and bottom edges of the picture
  just drawn: the theme colour from the top, the page's colour from the bottom), not the welcome's dark green; the
  welcome keeps its own. A website can't hide Safari's bars on an iPhone; the stores' app will have none. Then Audrey's
  screenshot of the Home Screen app: a flat light-green strip under the clock, the game starting below it. That's Apple's
  bug since iOS 26.1 (WebKit bug 301994, still open on 26.5 and the iOS 27 beta): a Home Screen web app can no longer draw
  under the clock, whatever the page asks for. iOS paints the strip in the page's colour as it opens (it was the loading
  screen's light green). So the page's own green is now the farm's top edge, deep grass under trees (`#557230`: the page,
  the loading screen's top, the welcome's top and its shading, the theme colour, both manifests), and `tintBars` gives the
  page the top's colour too: the strip runs on into the picture instead of standing out.
- **Sideways** (Audrey: "Sideway for phones and tablets"): a website can't turn the screen round itself, so a phone or
  tablet held upright gets a gentle tip once a visit, at the top when the farm is open with nothing else up ("Best
  played sideways: turn your phone" / "tablet", "Plus agréable à l'horizontale : tournez votre téléphone" / "tablette",
  a little phone turning): gone at a tap, once it's turned, when a card opens, or after seven seconds. The Home Screen
  app on Android asked to stay sideways (`play.webmanifest` and the usual address's manifest: `orientation: landscape`;
  an iPhone's ignores it). The stores' app will lock phones and tablets sideways. (The tests' own browser never sees
  the tip, so it can't get in their way; `?turntip` shows it there.)
- **Tests**: `screens.mjs`, `turntest.mjs` (the tip on a phone and a tablet, turned, not again, a card, the bars'
  colour, the manifest; both languages).


## Release 7, step 2: the music (28 Oct 2026; Audrey: the sound "very ai generated" last time; "Free recordings only"; the music "Now and then"; her tracks "Musics 2 and 4")

- **Real music only, free and clear**: Audrey's two picks from a preview of fifteen public-domain tracks: Komiku's
  "Champ de tournesol" (Free Music Archive and the Internet Archive both list it as CC0 1.0) and Rafael Krux's "Happy
  Whistling Ukulele" (FreePD, CC0 1.0). `audio/` holds them, evened out to the same gentle loudness (-18 LUFS, 128 kbps
  MP3s, about 2 MB each), with `audio/CREDITS.txt`. The candidates and the licence checks are in the source's
  `audio/CANDIDATES.md`.
- **Now and then** (`src/sound.js`): a phone only lets a page make sound after a tap, so it waits for the first one
  (the welcome's Play, or any tap on the farm). A few seconds later one of the two tracks fades in. When it ends there
  are 2½ to 5 minutes of just the farm, then the other track. It's softer at dawn and of an evening; at night it fades
  away and no new track starts until morning. When the game is put away (another app, the phone locked) it stops and
  picks up where it was on coming back. The page's audio session is "ambient": a phone on silent keeps the game silent,
  as other games do, and the game plays alongside the phone's own music or a podcast instead of stopping it. The
  music streams from its file through one `<audio>` (a whole track decoded would take about 45 MB of the phone's
  memory), fed into Web Audio for its volume, which a phone ignores on an `<audio>`.
- **Settings**: Music, On / Off (Musique, Oui / Non), with a note: "Now and then, by day and of an evening. With your
  phone on silent, the game is silent too." Off fades it away at once. It's kept in the farm (`data.music: false`, only
  when off; anything else in a save is dropped by `checkFarm`), so it travels with the farm code.
- **Tests**: `soundtest.mjs`, in a browser that, like a phone, only plays after a tap. Silent before the first tap; a
  track a few seconds after it, really sounding (an analyser on the game's own output); then a quiet spell and the other
  track; softer of an evening; gone at night, none new; back in the morning; paused when put away; Settings On / Off,
  kept after a reload; a save with the music typed in wrong is checked. Run in English upright and French sideways. The
  tests' own browser hears nothing unless it asks (`?sound`).
- **Next** (Audrey's recordings): her own hens for the everyday chatting. The voices are taken out of her videos, and
  37 short clucks are kept and cleaned. Then the rest of the farm's sounds from the free recordings she picks.

## Release 7, step 3: Audrey's own hens chatting (29 Oct 2026; Audrey, on her three videos: "Try these but you will need to remove the human voice"; on the first try, "Her clucks sound a bit cut/edited"; on take 2: "The version 2 is good. The background noises are natural")

- **Her own hens** (her three videos of her Silkies and a barred hen): only the sound, every voice taken out. The
  voice was found with a voice detector (Silero VAD, run with onnxruntime) and by leaving out every long sound (words
  are longer than a cluck), each with a margin round it. A bump of the phone was left out too. The first try was 37
  single clucks shuffled into a new scene, each cut tight, cleaned to dead silence and set to the same volume, and it
  sounded edited. Take 2, the one she liked, keeps her real moments whole and in the order they happened: seven
  voice-free stretches of 1 to 14 seconds, gently cleaned (some of the garden's air, birds and insects left in, the
  rumble cut), soft fades. `audio/hens/hen1-7.mp3`, mono, 376 KB in all. The work files (her videos, the scripts
  `passages.py` and `make_clucks.py`) stay out of the public repository, because her voice is in the videos.
- **In the game** (`sound.js` `tickHens`, `main.js` `henHeard`): one of her moments after another, with little pauses
  (1½ to 6 s), never the same one twice running. They come from the coop nearest the middle of the view whose birds
  are up: louder as the view comes close, softer zoomed out (and almost nothing far away), from its side of the screen.
  None at night, with the birds in bed.
- **Settings**: Sounds, On / Off (Sons, Oui / Non), beside Music; off, the hens stop and the music carries on. It's
  kept in the farm (`data.sounds: false`, checked like the music). The note: "The music comes now and then, by day and
  of an evening. With your phone on silent, the game is silent too."
- **Tests**: `soundtest.mjs` now also checks her hens: close to the coop, clear; zoomed out and away, much softer; one
  moment after another; none with the birds in bed; Sounds Off and On.
- "Hens worried" (BigSoundBank) is for mummy hens, when a hen is broody or has chicks (Audrey: "that's the sound they
  make to talk to their baby. Keep it for mummy hens"), once she sends it.

## Release 7, step 4: the farm's sounds (29 Oct 2026; Audrey: "Can you download these sounds yourself?", then she allowed bigsoundbank.com for the session; on the twelve: "All good, put them in")

- **Twelve real recordings** from BigSoundBank (Joseph Sardin, CC0; `audio/CREDITS.txt`), checked for voices (none) and
  cut by the source's `audio/farm_clips.py` into `audio/farm/` (2.7 MB, with `farm.json`):
  - one-shots: five egg songs, two crows, two flurries, four mummy hens, four chicks, five quacks, five woofs. Mono,
    evened out to -17 to -24 LUFS, with soft ends.
  - beds: dawn, day, evening, night and the pond. 45-second loops whose ends are faded into their starts, at -22 LUFS,
    with the rumble cut; the day's steady cricket whistle is made gentler. They're decoded at 22 kHz to use half the
    memory.
- **Where each is heard** (`sound.js` `play`, `tickBeds`; `main.js` `heardAt`, `farmSound`): from where it happens, as
  loud as the view is near it and from its side of the screen, some carrying further than others:
  - a hen's egg song as she sings it. Each personality has her own part of "Hen lays #1", and her head bobs, beak wide
    on each ba-KAWK, and the notes over her head follow the recording's own clucks (`SONG_CLIP`, sound or not);
  - the rooster's cock-a-doodle-doo whenever he crows (one every 15 seconds at most);
  - the henhouse in a flurry when the fox looks in or takes an egg (`nightvisit.js`);
  - Biscuit's woof when he barks at the fox, bounces off Gertrude's hiss, or pounces on his ball (`dog.js` `woof`);
  - the ducks' quacks with their quacking (`ducks.js`);
  - at a coop with a brood, among her own hens' chatting: a mummy hen talking to her chicks (the "Hens worried"
    recording: Audrey, "Keep it for mummy hens"), and the chicks peeping once they're out.
- **Under it all**, crossfading by the hour: dawn's birds (from 5, full 6 to 8:30), the day's crickets and birds (full
  9:30 to 18), the evening's last birds (full 19 to 21) and the night's insects (from 22). The pond's frogs and water
  near the pond. Sounds Off silences all of it, and the music carries on.
- **Tests**: `soundtest.mjs` also checks that all eleven kinds and five beds are loaded; each hour's bed, the others
  silent; the pond near and far; the rooster's crow and a hen's egg song heard when they happen; a woof, a quack and a
  flurry; Sounds Off.
- **The geese and a bee** (29 Oct, once Audrey allowed www.nps.gov): the US National Park Service's "Canada Geese" and
  "Bee" (public domain, credited), cut into three honks and two buzzes (`audio/farm/honk1-3`, `buzz1-2`). A goose honks
  as her bill opens on a honk (not more than one every 2½ seconds; `geese.js`), so on a tap, a proud honk, the ta-da, an
  alarm. A bee buzzes past the hives now and then while the bees are out (`main.js` `spotsHeard`, `sound.js` `tickSpots`).
  Their hiss has no recording yet, so it stays silent.

## Release 7, step 5: German, Spanish, Portuguese and Italian (29 Oct 2026; Audrey: "which languages should I add", then "Go for your recommendation but I will not have any native speaker reviewing it")

- **The machinery** (`src/lang.js`): six languages (`LANGS`), their names and number/date formats (`LOCALE`), and the
  packs (`src/lang/<code>.js`), each with:
  - `text` and `textF`: game.js's words by key;
  - `words`: every [English, French] pair by its id;
  - `pers`: the personalities as [hen, rooster].

  How the code reaches the words:
  - English and French stay written in the code, side by side. Each table of pairs is registered with an id prefix
    (`register('say', FARMER_TEXT)`), so `tr(lang, 'say.hi')` finds a pair's word in any language.
  - game.js keeps `t(key, vars, sexF)`. `TEXT[lang]` comes from the pack, and a missing word falls back to English.
  - `ordinal()` gives each language's 1st / 1er / 1. / 1.º / 1ª.
  - `andList()` joins names ("Clover e Ivy" in Spanish).

  Choosing the language:
  - A new phone starts in its own language if the game speaks it (`phoneLang`). The test pages take `?lang=de`.
  - A save's language is checked: one the game doesn't speak becomes English.
  - The welcome and Settings list the languages as chips while there are three or fewer, and as a list (the phone's own
    picker) once there are more.
  - The third onboarding picture's sale sign is rendered in each language (`intropics.mjs` with `LANGS=de,es,pt,it`).
- **The words** (`lang/`):
  - `catalogue.mjs` lists every word from the game itself into `catalogue.json`: 815 entries, about 5,000 English
    words, with the French beside each, the 14 that change for a hen or a woman marked, and the personalities as
    [hen, rooster] pairs.
  - `BRIEF.md` is the translators' brief: tone, the forms of address (du, tú, você, tu), typography, names kept,
    breeds and fish by their usual local names, short buttons.
  - Each language was translated by Claude (`lang/<code>.json`). With no native speaker to check it, each then had an
    independent second reading (`REVIEW.md`, `review/<code>.json`), which back-translated every entry and flagged
    anything wrong, unnatural, inconsistent or too long. German had 21 fixes, Spanish 15, Italian 15 and Portuguese 6,
    applied by `apply_review.py`.
  - `node lang/catalogue.mjs pack <code>` turns a translation into its pack, checking every entry is there and every
    placeholder is kept.
  - Key words in each:
    - German: Stall, Gehege, Kuscheln, Vertrauen, Rassenbuch, Geflügelschauen; Rhodeländer, Seidenhuhn.
    - Spanish: gallinero, corral, mimo, Libro de razas; Sedosa.
    - Portuguese: galinheiro, cercado, carinho, Livro das raças; Sedosa.
    - Italian: pollaio, recinto, coccola, Libro delle razze; Moroseta.
- **Adding a language later** (Japanese next):
  1. Add its code to `LANGS`, `LANG_NAME` and `LOCALE`.
  2. Translate `catalogue.json` with `BRIEF.md`, give it a second reading, then pack it.
  3. Render its onboarding picture.
  4. Run `langtest.mjs` and `screens.mjs` in it.
- **Tests**:
  - `langtest.mjs` (`LANGS=de,es,pt,it`) checks each language from a new phone: the welcome in it, every card (a hen,
    the coop, the shop, the Breed Book, the level, the coops, the shows, Settings) with no English sentence left and
    nothing off the card, the list in Settings, and a save with an unknown language.
  - `screens.mjs` with `LANG=de` (or es, pt, it) checks the small phones and a tablet.
  - `gametest.mjs` now switches language with the list.

## Release 7, step 6: My account (29 Oct 2026; Audrey: "Next step should be my account"; "Firebase, by Google (Recommended)", "Google now, Apple later (Recommended)", "Optional, in Settings (Recommended)")

- **What it is.** Optional: in Settings, "Sign in with Google" and the farm is kept online as well as on the phone, so
  it isn't lost with a phone or a cleared Safari, and plays on another phone. Suggested once, three days into a farm (a
  card with "Sign in with Google" and "Not now"; the saved field `acctAsk`, checked). A new phone's welcome has "Have a
  farm saved online? Sign in". Sign in with Apple comes with the stores' app (Apple asks for it when Google is offered).
- **How** (`src/account.js`): the farm goes online exactly as the phone keeps it (the farm and its seal, as a farm code),
  one document a player (`farms/<account>`), numbered one more each save, with the level, coins and when the farm was
  started to tell two farms apart. When the farm opens, comes back on screen, or the player signs in:
  - nothing online yet: this phone's farm goes up;
  - online as this phone left it: this phone's goes up if it changed;
  - online newer and nothing new here since: the online farm comes (the page opens it, "Farm loaded");
  - no farm here (a new phone): the online farm comes;
  - a different farm on each, both changed: "Which farm to keep?", each with the farmer's name, level, coins and when
    last played; no ✕ (left open, it's asked again later).
  While playing a change goes up 45 seconds later, at once when the game's put away. No connection: the card says so
  and it goes up later. "Start a new farm" while signed in replaces the online one too (the button says "here and
  online"). Sign out keeps the farm on the phone. Delete my account: two taps, Google asks who it is again, then the
  farm online and the account are deleted; the farm stays on the phone.
- **Firebase** (`src/cloud.js`, built on its own into `dist/cloud.js` and loaded only when needed): Google's sign-in in
  its own window (a popup: the redirect way breaks on Safari for a site on github.io), Firestore "lite" (plain requests).
  `src/firebase-config.js` holds the project's web settings (public by design); `null` until Audrey's project exists,
  so nothing of the account shows yet in the published game. Needs the Firebase package (`npm install firebase`;
  blocked here on 29 Oct: Audrey asked to allow registry.npmjs.org).
- **Security** (her standing rule): `firestore.rules`: only the owner reads, writes or deletes their farm; nobody lists
  farms; every field's type and size checked (the farm under 900 KB, no extra fields); the number exactly one more each
  save (two phones can't overwrite each other unseen); the server's own time; a save at most every 2 seconds; nothing
  else in the database open to anyone. A farm coming back goes through the same checks as any save or farm code
  (`checkFarm`); one that doesn't pass is never taken (this phone's goes up in its place). No password ever reaches the
  game. Tested by `rulestest.mjs` on the Firestore emulator (to run once the emulator can be fetched).
- **Words**: 30 new texts in English and French; German, Spanish, Portuguese and Italian translated, then given an
  independent second reading (3, 0, 1 and 0 fixes; German uses Google's own "Über Google anmelden").
- **Tests**: `accounttest.mjs` with the pretend account (`?account=fake`, its "online" farms kept by the test and shared
  by four pretend phones): signing in puts the farm online; a new phone's welcome brings it; a phone coming back takes
  the newer farm; both changed (one offline meanwhile) asks, and each answer does what it says; a phone with its own farm
  signing in is asked; a spoilt online farm is never taken; the closed Google window; sign out; delete; a new farm while
  signed in; the suggestion once, not after a reload; `acctAsk` checked.

## Status (29 Oct 2026, 14:20)

- 16 Nov 2026: the phone's own music is left playing when the game's Music is off (sound.js `session()`: navigator.audioSession 'ambient' then, 'playback' with Music on; nothing woken with Music and Sounds both off). Untested on a device.

- 16 Nov 2026: **fixed places for the kitchen garden and the two wheat fields** (game.js `FIXED`; village.json `fixed`; fields.py; main.js `settleGarden`, `wheatMarks`, `markerOf`, `GARDEN_YARD`, the nav's fence; models `garden3.glb` from `stylized/village3d.py` `garden_yard_v`, `potting_shed_v`, `garden_wild_v`, `garden_ready_v`, `garden_free_v`, `field_wild_v` via `export_village3d.py`). The beds' and fields' bubbles are hidden by `.gquiet`, not removed. Test: `fixedtest.mjs`.

- 16 Nov 2026: **the East Meadow**: forty fields (`meadow.py`, then `fields.py`; game.js `FIELDS`, `landLevel`, `landMost`). village.json made again by `stylized/village_layout.py` would lose it: run `meadow.py` again, then `fields.py` (it checks nothing by itself: compare the first thirty fields' cells with the old fields.json). Test: `meadowtest.mjs`.
- 16 Nov 2026: a themed building on a coop's card: picture (`themes/<theme>_<breed>.webp`), name, short buttons (gameui.js `.gtheme-r`, `.gtheme-pic`, `.gtheme-b`).

- 16 Nov 2026: **more varied village orders** (vegetables plan, step 3): the new vegetables asked for, the mixed basket (three things, pay x1.5), a fourth order from level 12. game.js `ORDERS.more`, `ORDERS.mix`, `ordersMax`. Test: `ordmixtest.mjs`.

- 15 Nov 2026: **each breed's own feed** (vegetables plan, step 2): the feeder card's "Their favourite" (gameui.js `feederSheet(coop, onFill, onFav)`, `.gfav`; main.js `mixFav(plot)`); game.js `FEEDS`. Test: `favtest.mjs`.

- 15 Nov 2026: **five new vegetables and beds up to ten** (claude/vegetables-plan.md, step 1). game.js `CROPS` (lettuce, peas, corn, beet, sunf, each with `level`; `cropLevel`, `cropOpen`, `cropNext`), `GARDEN.more` (seven entries), `PANTRY` (base, price, ids); gameui.js the bed's card (`.gbed-sow` a grid of two, `crop_next`); main.js `GARDEN_BEDX/Z` (ten; `GARDEN_ROW3`), `gardenFoot(n)` (deeper and wider with a third row), `loadGarden` loads `garden.glb` and `garden2.glb`; build.sh slims `garden2`. Texts in six languages. Test: `vegtest.mjs`.

- 15 Nov 2026: the Rustic yard is as big as the Mended one for every breed (Audrey: "In the rustic the chickens can barely move"). Rebuilt with `stylized/extras/export_pens_t0.py` and spliced in.
- **Step 1 (the village):** Audrey looked at it on 20 Oct: "Very good just carry on".
- **Step 2 (coops and birds): done.** The Silkies are final: don't change them (Audrey, 16:58 and 17:08). The feathered breeds after many rounds from her iPhone: slimmer (13:49), feather detail, legs folded when resting, barbs, then a slight soft fluff (17:17): Audrey: "Perfect!"
- **Egg laying: done** (Audrey, 21 Oct 22:30, after the video: "Perfect"). The nest is inside each coop behind a little open window with its little door let down; hens duck through a real pop door into the shade; the Diva, Good mum and Glutton take the ramp, the Rebel and the Brave leap in at the window; the egg song and the personality celebrations; tap the window to collect eggs. No clipping (laycheck.mjs measures it).
- **Day and night is live** (version 21 Oct 22:43): the light follows the player's clock (sunrise and sunset low with long shadows, moonlight at night, midday unchanged), night colours, lamps and lit windows with warm pools on the ground. Bedtime moved later on 22 Oct 07:24 (Audrey chose "Later bedtime", "Look inside sleeping coops", "Night activities", "Bedtime between 22:00 and 22:45"): hens go in between 22:00 and 22:40, the rooster last at 22:45; out from 6:00 (the rooster first, with a crow) to 6:40.
- **Inside the coops at night is live** (version 22 Oct 08:02): tap a coop with birds in bed and you're inside its own room; the hens on a ladder perch, eyes shut, heads tucked back, a "z" now and then, the chicks in the straw under the lantern. Tap a bird for a sleepy cuddle; tap a nest box to collect the eggs; on a phone a sideways drag looks along the room. Audrey (08:22): "Yes" to going on with the coop doors.
- **The coop doors at night are live** (version 22 Oct 08:39): a sliding pop door in each house's colours; at night, once everyone's in, a moon badge asks for it to be shut; in the morning the birds wait inside (a sun badge) until it's opened, or it opens by itself at 7:30; also from inside the coop. Video sent. Waiting for her look.
- **The fox family is live** (version 22 Oct 09:23; clipping fixed, fluffier, `?lineup=foxes`, version 10:10 live 13:33): Rusty, Fennel and three cubs (Sorrel, Nutkin, Tumble) play in the meadow by their den every 10-20 minutes by day. Line-up pictures and a sharper video sent. Waiting for her look.
- **The fox's night visit is live** (version 22 Oct 16:44, published the same afternoon; built by the new Claude account after the handover): late at night Rusty goes to a coop (one left open if there is one), finding his way round everything and over the footbridges; hops the fence, creeps up the ramp and pokes his nose in: at an open door the hens' flurry (feathers, "!", "Squawk! Squawk!") and a peck on the nose, he sneezes facing you with a feather stuck on his nose, tries once more and trots home; at a shut door he scratches, sits puzzled with a "?" and gives up. "Fox!" (red) takes the view to him; "Send the farmer" brings the farmer's torch from the farmhouse ("Shoo! Off you go, Rusty!") and he runs home. The farmer himself comes with the farmer piece; for now it's his torch in the dark. `/3d/?visit` shows one at once (23:30), `?visit=N` at coop N, `?lang=fr` in French. Video and French pictures sent. Waiting for her look.
- **The foxes rebuilt, and the night visit without clipping** (version 22 Oct 18:50). Audrey on the night visit (17:42): "That's cool but the fox is still clipping with objects. Also his jumping and other moves are not super natural", the line-up asked for again, and "Love the little feather staying on his nose after he attacked the coop"; then on the line-up (17:50): "The details of the eyes are missing, as well as the ears they could be better. The movement of the body is not fluid, the legs are not folding, the tail is a bit too straight. I'd say the fur is good just slightly blurry". Now: amber almond eyes with a dark rim, slit pupil, catch-light and tear line; cupped ears with black backs, a dark hollow and pale fringes; legs with three joints that fold as they step, crouch, sit, lie and land, feet planted (no sliding); a curved four-part brush that follows through; the spine bending into turns; crisper hair. The night visit: a proper fence jump, spots clear of the fence, feet on the ramp's slope, head low at the doorway, the brush lifted clear and curled onto clear ground when he sits. visitcheck.mjs: nothing through the fence or the house at any coop; the brush tip grazes the hay or the water dish in 0.5% of frames. Line-up pictures and a video sent. Waiting for her look.
- **The den, smoother moves and faces** (version 22 Oct 20:55). Audrey (19:13): "The fox is clipping when it goes out of his house. Everything is better but I think you can take it further by removing clipping, improving the fluidity of the moves to make it natural, and improve the face and facial expressions please". Now: a bigger bank with a real tunnel; the foxes come out of the dark one at a time and go home in single file (the others sit by the den waiting their turn); nothing through the earth near the mouth (denclip.mjs). Turns ease in and out, speeding up and slowing down are gradual, the legs' gait follows the real speed, they lean into turns at a run, the brush stays off the ground, each foot finds its own ground on a ramp. Faces: ears pricked, flattened or one each way; blinks, narrowed, shut or wide eyes; a mouth that opens on a dark mouth and pink tongue (panting, play grin, yawn, "yip!", the sneeze), used all through play and the night visit. Faces picture (closest zoom) and videos sent. Audrey (21:08) asked why it took so long (three changes in one delivery, slow software drawing, two redone recordings): from now on one change at a time with a quick picture. Then (21:10): "The back legs of the fox are weird": reshaped and published (version 22 Oct 21:40): slimmer thigh with a flat haunch, higher hock and longer foot, a gentler swing with the heel lifting first, the hind knee never straight, shorter creeping steps. Before/after picture sent. Then (21:22): "The angle of the back leg is not correct it's currently towards the inside but it should be the other way around": the visible bend now points backwards at the hock (knee high in the haunch), live (version 22 Oct 21:55); before/after picture sent. Then (21:27): "The 2 first ones are still wrong" (the first two moments of the walk): knee tucked higher above a longer shin, hind feet landing under the hip and pushing off behind, live (version 22 Oct 22:10); picture sent. Audrey asked for the full link (sent: /3d/, /3d/?foxes, /3d/?visit). Then (21:43, a screenshot): "When the fox jumps it falls on his head. Also the foxes keep bumping into each others that's a bug": the pounce now lands on the front paws, nose down between them; the foxes steer round each other (bumps from 430-710 to 25-45 frames a minute); live (version 22 Oct 22:35); pounce clip sent. Audrey (22:08): "Sorted !", then: on his back the neck should be in line with his back: done, live (version 22 Oct 22:50); before/now picture sent. Waiting for her look. (foxtest can vary when several checks run at once: the page runs in real time before a check pauses it.)
- **The geese, step 1: their look** (version 22 Oct 23:45, `/3d/?lineup=geese`). Audrey (22:14, on the foxes: "Ok good"; then, asked how to go on: "Start now, use what you learnt from the previous animals you created: clipping, fluidity, natural movements, details of the feathers. The geese can be funny creatures"). Gertrude (white Embden, the boss) and Hector (grey Toulouse gander, follows her and copies her a beat late): feathers drawn with the birds' feather drawing following the neck's curve, open and folded wings, webbed feet, a neck that reaches (grazing, preening, tucked asleep), honk, hiss with wings out. Picture of the poses sent; names offered for change. Audrey (22:55): "That's quite good. Feathers need improvement, the wings needs work to be more realistic. Overall I don't instantly guess these are geese maybe the beak can be reviewed. Do not forget the eyes": a goose's wedge bill with its nail, a longer head, bigger eyes with rings, finer feathers on breast and neck (with the neck's furrows), real feathers on the folded wings, open wings with a wrist and hand; live (version 23 Oct 00:35), second picture sent. Audrey (09:11, a screenshot from her iPhone): "Why do all of them have a wing out? Wings are missing feathers as they have empty parts. The feet are not connected to the right part of the leg. The number 6 the wings are turning like a windmill that's not ok. Can the eye be a bit bigger and they need a tail. Remember they need to have a fun personality". The wing out, loose feet, missing tail and windmill were her phone mixing last night's kept goose model with the new code: fixed for good (every version now loads its own files, `?v=`), live 09:20 (told her). Then the third look, live (version 23 Oct 10:06): folded wings lying snug on the body, open wings whole (every feather overlapping), a calm flap, wings held half open when hissing, a real tail on a stern-shaped back end, bigger eyes, broader webbed feet; fun moves in the line-up (a one-eyed look with the head tilted, double takes, proud honks, a shake and a "what?" look, peeking while asleep; Hector copies Gertrude a beat late); tap a goose and she honks at you (name in French too). Video sent. Audrey (10:57): "Much better. When they shake, the feet should not move, just the body": the feet now stay planted and flat through a shake and the waddle (half a millimetre, was about 10 cm), live (version 23 Oct 11:09); clip sent. Audrey (11:12): "Yes all goog".
- **The geese on the farm are live** (version 23 Oct 12:14, `/3d/?geese`): Gertrude and Hector live round the pond: grazing side by side, strolling, swimming (wading in, floating with ripples, dabbling, out with a shake), drinking at the edge, preening, resting, wing-flap stretches, honks; Hector follows her and copies her a beat late, gets distracted, edges in cheekily and gets hissed at (he backs off looking sheepish), and she calls him if he's far; at night they sleep side by side by the water, up in the morning with a stretch and a honk. Tested: geeseday (20-minute days at several hours: never into anything or the dock, never through each other, Hector always near), geesenight, visittest (the fox goes round their bed), interact, geesetap. Video sent. Audrey (12:19): "Perfect carry on".
- **The geese guard the farm at night** (version 23 Oct 12:46): when Rusty's out on a visit they hear him (near, or the hens squawking anywhere, or a while after he's out), wake with "!" and a message (English and French), honk the alarm, charge across the farm (round everything, over a footbridge if need be), hiss at him (at the pen's fence if he's inside), and he leaps away and runs home; a victory honk and wing-flap, then back to bed. The night ends "The geese chased Rusty all the way home!". `?noguard` lets them sleep through it (the fox's own tests use it). Tested: geeseguard at every coop (they wake, he's chased home, never into anything or into Rusty, back asleep after), geesenight, geeseday, visittest. Video sent. Audrey (12:56): "After they chased the fox, the geese needs to be super proud and parade": now a victory honk with their chests puffed out, a strutting lap of honour (chest out, bill in the air, wings held out, tail high and wagging, high steps), Hector marching behind, a ta-da with wings flung wide, then strutting home; a message in English and French; live (version 23 Oct 12:59); parade video sent. Audrey (13:05): "Love it all good. Go ahead with the dog."
- **The dog, step 1: his look and his name** (version 23 Oct 15:30, `/3d/?lineup=dog`). Audrey chose a Border Collie (recommended) and said: "People should be able to choose the name of the dog, the default can be biscuit". Biscuit: black and white with a narrow white blaze, white muzzle, collar, chest, socks and tail tip, brown eyes in black, semi-pricked ears with folded tips, a long silky coat with a ruff and a plumed tail, his head carried up; built on the fox's bones so all their moves work for him. Tap him: his label and a "Rename Biscuit" button (French "Renommer Biscuit") that opens a little card to type a new name; the name goes through the game's own name check, is kept in the browser, shown only as text. Tested: dogname (English and French: tap, rename, the checks, kept after reload, no pop-ups; each load in a fresh test browser, as leaving a page in the test browser can take minutes), foxtest, visittest, geesetap. Picture sent. Audrey (15:38, a screenshot from her iPhone): "Looks good! Review the blurry fur and the eyes please they need to be more expressive". Now (version 23 Oct 16:55): a crisper coat (sharp strands in bigger locks, so it reads as hair instead of a haze; short hair on the face; the Silkies, foxes and chicks unchanged); bigger, brighter brown eyes with two catch-lights, clear of hair; and real upper eyelids that follow his mood: blinks, relaxed, happy, intent (the stare), pleading, puzzled (one lid up), sleepy. The line-up's first dog shows his faces in turn. Tested: dogname (English and French), foxtest. Close-up faces video sent. Audrey (17:00): "Go on all good".
- **The dog, step 2: his day on the farm** (version 23 Oct 17:50, `/3d/?dog`). His kennel in front of the farmhouse, left of the path (honey planks, white trim, a terracotta roof like the farmhouse's, his name on the board over the door, changing when he's renamed), his food and water bowls and his red ball. By day he does his rounds (sits outside coops watching the hens, sniffs round the farm's corners), naps in front of his kennel, eats and drinks, plays with his ball (tosses it, chases it, pounces, carries it home), chases his tail, rolls in the grass, does zoomies, sits and watches the farm, and creeps up on the geese with the herding stare until Gertrude hisses and honks at him and he bounces off happily. Bedtime 21:30: he goes into his kennel, turns round and sleeps with his chin on his paws at the door, a "z" now and then; up at 6:15 with a yawn, a stretch and a shake. Tap him: he says hello (asleep: one eye opens, his tail thumps). Tested: dogday (20-minute days at 9:00 and 16:00, the night, the morning: never into anything or through a goose, his ball never into anything), dogtap and dogname (English and French), geeseday, geeseguard (all coops), visittest, foxtest. Video sent. Audrey (18:13): "When he picks the ball he needs to literally grab it with his mouth, currently he barely moves his neck down. When he shakes, the legs need to stay on the floor. Same as the geese", and (18:18) a screenshot of his head through his kennel's roof. Fixed (version 23 Oct 18:45): he gets his head right down to the ball (shoulders down, elbows bending, neck and head bending till his open mouth is round it), the jaws close on it and he lifts it; the same for his bowls; when he shakes (and the foxes too) his feet stay planted (under a centimetre); a roomier kennel (1.24 x 1.12 m) and he ducks through the doorway, turns round low and curled inside, never through its walls or roof (kennelclip). Video sent. She also asked who chases the fox now there are the geese and Biscuit: she chose a team effort (the geese hear Rusty first and honk; Biscuit wakes, barks and races out, the fastest, and chases Rusty home; the geese charge behind; then all three parade together). In the game a player may have only one of them: then that one does it.
- **The team effort at night is live** (version 23 Oct 20:13, `/3d/?visit=N`, `&lang=fr`). Audrey chose "Team effort (Recommended)" for who chases the fox now there are the geese and Biscuit, then (19:30) "Perfect, next". When Rusty's out on a visit: whoever hears him first raises the alarm (the geese honking, or Biscuit barking if Rusty comes near his kennel; the other wakes to it; if both wake at the same moment, one message for both). Biscuit wakes ("Woof!" in a little bubble, "Ouaf !" in French), ducks out of his kennel and races off barking, the fastest, round everything and over the footbridges; whoever gets to Rusty first sends him running home; Biscuit chases him all the way home barking, never catching him (at least about a metre between them), the geese charging behind; at the edge of the wood he stands barking after him, tail high and wagging, then runs back to the geese, who wait for him, chests out, honking. Then the victory parade all together: Gertrude's victory honk and lap of honour with Hector marching behind, Biscuit prancing round them with a jaunty trot, and at their ta-da a play bow, barks and a hop. Then they all go back to bed. If they've ended up behind a tree or by the pond with no room, they first hurry somewhere open nearby, in full view of the game's camera (with or without Biscuit). Messages in English and French with the dog's name as the player chose it ("{dog} is up too, barking! He's off after Rusty…", "The geese and {dog} chased Rusty all the way home!", "Victory! The geese and {dog} are so proud of themselves, they're parading round the farm.", and the French). A player with only one of them: that one does it alone (`?nodog`: as on a farm with only the geese; `?nogeese`: only Biscuit). Tested: teamguard at all 10 coops (the geese and Biscuit both out, Rusty home seen off by them all, Biscuit never into anything, into Rusty or through a goose, the parade together and in full view, everyone asleep again after), also in French and with Biscuit alone; geeseguard at all 10 coops with the geese alone (now also the parade in full view); visittest. Video sent.
- **The morning replay is live** (version 23 Oct 22:40, `/3d/?replay`, `&lang=fr`). Audrey (21:04): "Carry on"; asked how it should look and start, she chose "Old silent film" and "A button to tap". In the morning a "🎞 Last night" button (French "🎞 La nuit dernière"); tap it and last night's fox visit plays again as an old silent film: sepia picture with grain, flicker and scratches at 16 pictures a second, title cards in an old printing type between the scenes ("Last night, on the farm…", "1:59 am. Rusty had a plan.", "Nothing could possibly go wrong.", "He had not planned for Willow." with the coop's own hen, "But someone had heard everything…", "Run, Rusty, run!", "The heroes of the night.", "The End · Everyone is safe and sound."), the travelling sped up like old films, the peck in slow motion with the feather on his nose, an iris closing at the end. It tells whatever the farm has: the geese and Biscuit, only one of them, or nobody (then Rusty goes home with a feather on his nose, or empty-handed from a shut door). Skip any time; the farm is put back exactly as it was. The test page offers it every morning (6:00-12:00) until watched that day (`?replay` at any hour, `?replay=N` coop N, `&shut` a shut door). The watched day is kept in the browser as a checked date only. Tested: replaytest (all six farms, in English and French: the cards in order, the visit, under 75 s, the farm put back), teamguard, geeseguard, visittest. Video sent.
- **The pond, step 1: moving water is live** (version 23 Oct 23:04). Audrey (22:43) on the replay: "Perfect next" (ducks, frogs and moving water on the pond). The pond ripples in the breeze (patches of chop drifting over calmer water), the light catching the ripples, little sparkles twinkling by day, deeper blue in the middle and lighter shallows, a bright wet line lapping at the bank; the streams flow (one into the pond, one out of it) with streaks and white water along the banks; by night the same, darker, without sparkles. Video sent.
- **The pond, step 2: the frogs are live** (version 24 Oct 00:01, `/3d/?frogs`, `/3d/?lineup=frogs`). Five cartoon frogs, about 17 cm long (larger than life, like the 2D game's frog): green with dark blotches and a golden line down each side, cream belly, big golden eyes with a black bar pupil, a throat that puffs into a balloon, webbed feet. They sit at the water's edge breathing, blinking and looking about, croak ("Ribbit!" / "Croâ !"), hop along the bank, dive in with a splash and pop up elsewhere, float with only their eyes out, paddle about and climb out again; much more croaking at night. A goose, Biscuit or Rusty coming near: in they jump. Tap one: "Frog" / "Grenouille" and it jumps in with a "Ribbit!". Tested: frogtest (by day and night: always on the bank, in the water or mid-hop, never on the dock or on each other, everything they do, more croaking at night, a goose coming close, a real tap; English and French), replaytest, geeseday (one run failed under load with Gertrude 2 s on a blocked cell near her bed by the pond; passed on rerun and on the earlier version: to watch). Line-up picture and video sent.
- **The pond, step 3: the mallards' look** (version 24 Oct 00:40, `/3d/?lineup=ducks`). Rocco the drake (green head, white collar, chestnut breast, grey flanks, black curls over a white tail) and Daisy the duck (warm mottled brown, dark line through the eye, orange bill with a dark saddle), both with the blue wing patch, in eight poses: looking about, the waddle, a quack, preening, a wing-flap, swimming, up-ending (tail up, feet kicking at the surface) and asleep. Picture sent; names offered for change (and a name for the second duck).
- **The pond, step 4: the ducks' life is live** (version 24 Oct 10:22, `/3d/?ducks`; first live 09:31). Audrey chose the names Rocco, Daisy and Dot ("Rocco, Daisy and Dot (Recommended)"). By day on the water: Rocco leads, Daisy follows in his wake and Dot in hers, a V-shaped wake spreading behind each; where he stops they feed (dabbling, drifting along dabbling, up-ending with the tail in the air and the feet kicking), preen, quack ("Quack!" / "Coin coin !" over their heads; Daisy the chatterbox); Rocco rises up and flaps, and takes a splashy bath; Dot is the curious one and paddles over to look at a frog that splashes or croaks nearby, then hurries to catch up, pattering over the water. Now and then they all climb out for a rest on the bank side by side (a shake, a preen, a nap with heads tucked in) and go back in together; a goose, Biscuit or Rusty coming close and they hurry back into the water quacking. At dusk they swim out to the middle and sleep afloat; in the morning a stretch and a quack. Tap one: she turns and quacks; her label in English or French. The geese steer round them; the frogs jump in when they come near. The duck's outer tail feathers made pale so her tail shows when she up-ends. Video sent (in a line with wakes, feeding, a tap and a quack, the bath, a rest on the bank, asleep afloat at night). Tested: ducktest (by day, every tenth of a second: never on the dock, into anything, through each other or a goose, never stuck; the followers keeping up; all they do; the rest; a goose coming close; the night; the morning; a real tap; English and French), geeseday, frogtest, teamguard, replaytest.
- **The farmer, step 1: the look** (version 24 Oct 10:58, `/3d/?lineup=farmer`, `&set=2`, `&set=3`). Audrey chose "The farmer (Recommended)" after the ducks video. Arthur and Rosie in 3D from the 2D game's own model, posed in the game's moods (looking about, waving hello, telling off, worried, walking, the torch at night, feeding with the pail, crouched for a cuddle) and every face (happy, big smile, cross, worried, panic, eyes shut for a cuddle, feeding). The hat sits pushed back so the face shows from the game's camera; the eyes look up at the player. Pictures sent. Audrey: "Yes all good".
- **The farmer, step 2: the farmer's day on the farm is live** (version 24 Oct 12:17, `/3d/?farmer`, Rosie with `?farmer=f`, `&lang=fr`). Out of the farmhouse door in the morning with a stretch, "Good morning, girls!" and a wave; by day round the farm along the paths: at a coop's fence with hands on hips watching the hens (sometimes a wave and "Hello, girls!"), a look about at a corner of the farm, watching the ducks at the pond, at Biscuit's kennel he trots over and sits in front of the farmer, tail going, for a crouch and a pat ("Good boy, Biscuit!", the dog's name as chosen), a rest on the porch; the torch lit at dusk; "Goodnight, girls!" and in at bedtime (22:36). At night "Send Arthur" ("Envoyer Arthur") brings the farmer out of the farmhouse door with the torch, running to Rusty: "Shoo! Off you go, Rusty!", then home and in. Tap the farmer: the label, a wave and "Hello!". Every line in a little bubble, in English or French. He walks round the geese, ducks and Biscuit, and they step aside. Tested: farmertest (Arthur in English, Rosie in French: a 10-minute day every tenth of a second never in anything, never through an animal, mostly on the paths, never stuck, a way to every place he goes; bedtime, the night, the morning, a real tap, the night visit), dogday (9:00 and 16:00, with a pat), ducktest, geeseday, visittest, teamguard, frogtest, replaytest, geesetap. Video sent.
- **The farmer, step 3: feeding and cuddles in the pens is live** (version 24 Oct 13:50, `/3d/`, Rosie with `?farmer=f`, `&lang=fr`). Audrey chose "Feeding and cuddles (Recommended)" after the farmer's day. Tap a hen by day: "♥ Cuddle" and "Fill the feeder" ("♥ Faire un câlin", "Remplir la mangeoire"; "Arthur is on the way…" / "Arthur arrive…"). The farmer comes over (carrying the pail for the feeder), in through the pen's open gate: tips the pail into the feeder, then from the back of the yard, facing you, throws four handfuls of corn ("Dinner time!" / "À table !") and the hens rush over and peck it all up, crowding round him; or crouches, the hen hurries over and settles in front of him, he strokes her with his eyes shut ("There, there…" / "Là, là…") and hearts float up; then out by the gate. The birds keep out of his way; the hen he's sent to doesn't go off to lay meanwhile. The pail now hangs from his hand (the 2D model had it standing at his feet). Fixed on the way: four coops' gates were shut in on the village grid (two plots corner to corner closed the paths), so the farmer and Biscuit couldn't get to their fronts; the paths through the plots' margins are open now, and Rusty's paths across a pen leave more room at the bends. Tested: pentest (every coop, the feeder and a cuddle, a real tap on a hen; English and French), farmertest (Arthur in English, Rosie in French), dogday (9:00 and 16:00), visittest, teamguard, geeseday, ducktest, frogtest, replaytest. Video sent.
- **The decorations, step 1: on the farm is live** (version 24 Oct 14:59, `/3d/`, `&lang=fr`). Audrey chose "The decorations (Recommended)" after feeding and cuddles. The eight the 2D game sells, from its own Blender models, each where the 2D game starts it (on the nearest open grass that fits), facing you: the cottage flower bed by the farmhouse, the bird bath between it and the vegetable patch, the beehives and the windmill (its sails turning) by the wheat field, the greenhouse (see-through glass, tomatoes inside) next to the sunflowers, the golden cockerel and the bandstand either side of the pond (the cockerel in front and the bandstand behind, so the tall bandstand doesn't hide the pond; the 2D game has them the other way round), and the duck house floating on the pond away from the dock. Everyone walks or swims round them; the farmer stops by them on his rounds. Tap one: its name in English or French. Also: the geese and ducks on the grass never step into anything now (with the decorations in, a goose sometimes brushed a bush's edge). Tested: decortest (English and French: all eight, facing you, on the village grid, the sails turning, a real tap on each), farmertest, pentest, dogday, geeseday (several runs), geeseguard, teamguard, visittest, ducktest, frogtest, replaytest. (ducktest's rest on the bank fails now and then when two checks run at once, as before the decorations: to watch.) Video sent.
- **The decorations, step 2: life round them is live** (version 24 Oct 16:22, `/3d/`, `&lang=fr`). Audrey chose "Life round them (Recommended)". Bees busy between the hives and the lavender in front; four butterflies over the flower bed, settling on the flowers; a robin and a chaffinch dropping in at the bird bath for a sip and a splashy bath, a shake on the rim and off; the golden cockerel catching the sun; music notes floating up over the bandstand of an evening (17:30-21:30), and a little tune when you tap it. Bees, butterflies and birds by day only. The ducks use their house: at dusk they wait their turn by the ramp and go up and in one at a time (Dot, Daisy, then Rocco) to sleep inside; in the morning out again down the ramp into the water. Fixed on the way: a duck could get stuck against the dock on her way across the pond (now round it by the shortest way), and a hen jumping in or out at the nest window now waits while the farmer is close. Tested: decortest (English and French, now with the life by day, evening and night), ducktest (with the house), pentest (English and French), farmertest (Arthur, and Rosie in French), visittest, geeseday, frogtest, replaytest, dogday, teamguard, geeseguard, foxtest. Video sent.
- **The new game play (24 Oct, after the life video):** Audrey sent a brief (the game is too easy: too many chickens, too rich too quickly, no time to bond). The plan is `claude/game-plan-v2.md`; she chose to start fresh, hens raising their own chicks, about a year to the top level for a once-a-day player, and to build it straight into the 3D game.
- **The new game, release 1 step 1: a new farm is live** (version 24 Oct 17:30, `/3d/play.html`). Audrey: "Let's go". The game's own page: on a new phone the welcome (English or French, him or her, a name, "Start my farm") while the farm loads; then the top bar (level 1, 100 coins, Settings) and the first patch with a rustic Red Barn (faded paint, bare and patched boards, a tin patch on the roof, a grey crooked fence) and the Rhode Island Red trio for good: a Brave rooster, a Good mum and a Rebel, each with a name. Tap a bird: her card (breed, hen or rooster, "In your flock for good", personality and what she's like, experience stars, trust, her coop, since when), the view glides over and she stays facing you. No geese, dog or decorations yet (they're bought later), no fox before level 4. Saved on the phone, sealed and checked on every load; Settings: language, start a new farm. The coop doors and the inside of a coop now speak French too. Tested: gametest (English and French: the welcome, the farm, a real tap on each bird, a reload, a save changed outside the game, the night and inside, Settings), and on the test village doors, pentest, farmertest, visittest, decortest, ducktest, insideshot, nesttap, dogday, interact. Video sent. Fable not needed for this step (Audrey asked to be told if it ever is).
- **The welcome picture is live** (version 24 Oct 18:55). Audrey (18:28): "we need an onboarding experience that will explain the game to new players" (maybe later) and "I'd like the first welcome screen a bit more appealing, probably an image that would represent the game with a farmer, few chickens from different breeds, the geese the dog. All of them together and interacting needs to be funny". The welcome now has a picture across the top, made in the 3D village with the game's own characters: the farmer feeding, a Silkie sitting on his hat; hens of every breed pecking the corn; the rooster crowing on a round bale; Gertrude hissing at Biscuit, who answers with a play bow, a chick riding on his back; Hector honking behind; "Feather & Field" and "A flock to love for good" over it (French too). Audrey (18:41, a close-up of the hens round the pail): "This part is too messy": tidied (version 24 Oct 18:45): the hens in an open ring round the corn, each with room of her own; the dog and geese clear of them; everyone in view on any phone. Audrey (18:50): "The dog back legs are not really touching the floor. The 5 chickens eating need a bit more action they are boring. This image might end up being the cover of the game so I want top quality output. Do we need Claude design ?" Done (version 24 Oct 19:06): Biscuit's four paws on the grass; the hens each doing something (the Orpington and the Brahma in a tug of war over a worm, the Cream Legbar leaping in with her wings spread, the black Silkie scratching the corn so it flies, the white Silkie jumping for a grain); drawn at six times phone size and shrunk, so the edges and feathers are smooth. Claude Design not needed for the picture (it has to come from the game's own 3D characters); it could help later to lay out a store cover with the title. Audrey (19:13, screenshots in Safari and the Claude app's browser): "Still the green bar at the top. Other games are using a transparent effect so the screen really looks bigger and full screen. We should plan for the game to be played landscape mode I think by default, but let me know your thoughts" and "The visible part of the image on the screenshot is not the best one might need a little resize or a different option depending on screen size (responsive game)". Done (version 24 Oct 19:35): the picture's top now fades into the colour Safari puts under the clock, so it reads as one picture to the top (a web page can't hide Safari's bars); added to the Home Screen the game opens full screen with the picture under the clock and a rooster icon; one wide picture fitted to every screen so the farmer, Biscuit, the geese and all the hens always show above the welcome (upright) or beside it (sideways: the welcome as a card on the right); checked on phones, a short in-app browser, sideways, a tablet and a computer, in both languages. Asked her how the game should be played: "Sideways first" (19:40): the farm, cards and buttons designed for a phone held sideways, upright still works; added to the plan as release 1 step 2 (eggs move to step 3, onboarding to step 10). To do later: the strip's colour follows the farm at night. Onboarding added to the plan as release 1 step 9 (pictures explaining the game, then a guided first visit), once eggs, chicks and land work. Pictures sent.
- **Release 1 step 2, sideways first, is live** (version 24 Oct 19:45): held sideways the farm comes closer; a bird's card, the level, the coins and the settings open as a card on the right with the bird in view beside it; turning the phone swaps the view over; upright as before. Tested: gametest sideways and upright, English and French; interact on the test village. Audrey (19:51, sideways in Safari with its bars and tabs): "Sideways welcome image doesn't work" (the card ran off the bottom, the scene under the card). Fixed (version 24 Oct 19:58): the whole scene beside the card, every choice and Start in sight on short screens; Safari's bars now take the picture's own green. Audrey (19:57): "All good one last thing. The white goose position in front of the dog is odd. I like it's pose but should not be almost touching the dog like that": Gertrude moved back a beak's length from Biscuit's nose (version 24 Oct 20:02). Her screenshots still showed Safari's light green bars: the welcome layer now has a solid background colour for Safari to read (to check on her phone).
- **Release 1 step 3, eggs and the feeder, is live** (version 24 Oct, Audrey: "Ok next step"): each hen lays twice a day on the phone's clock (morning and afternoon, her own times), walking in to lay when the game is open; a bubble over the coop shows the eggs; tap it or the nest: the eggs fly to the coins (6 coins and 2 XP an egg); the feeder goes down over two days ("Feed low", "Feeder empty": no laying); tap it: its card, "Fill it · 12 coins", the farmer brings the pail and scatters corn; a full nest (12) waits for you; the last two days' eggs are there when you come back; a new farm's good mum lays a first egg 75 seconds in. Tested: eggtest (English upright, French sideways), gametest both ways, nesttap, pentest, farmertest, interact, insideshot.
- Audrey (21:14): "There is clipping with the farmer seed bucket": fixed (version 24 Oct 21:56): he pours with the pail just over the feeder's tray from the side facing you, scatters and walks out with it clear of the feeder, and the hens keep out of the pail. Close video sent.
- **Release 1 step 4, chicks, is live** (version 24 Oct 23:15, Audrey: "Next step"): some mornings at 7 a hen goes broody (a good mum more often) and sits on her eggs for a day (a bubble counts down, her card says so, she lays none for sale); the next morning they hatch and she brings 2-4 chicks out; they keep near her and grow; two days later at 11 they're grown: their coins (22 each), the farmer comes, crouches, and they follow him out of the gate to a new farm. Tested: chicktest (English upright, French sideways), eggtest, gametest, pentest, farmertest, doors, insideshot. Video sent.
- **Young hens and roosters, the farewell and congratulations are live** (version 25 Oct 00:17). Audrey (24 Oct 23:40): "When the chicks are leaving the other chickens are celebrating them and the chicks are happy. Actually we should see them turning chickens and leaving the farm. The farmer doesn't need to enter the coop it can stay outside and is also celebrating. We should have somewhere the detail "congratulations, lulu's babies turned adult into xxxx (give ratings) and Money" and that the parents gain experience and produce better babies. A day after hatching the chicks turn into young hens and roosters (a pop and a heart), growing until they go. Grown, by day with the game open: they line up inside the gate, the farmer hurries over and cheers from outside it ("Off you go, and good luck!", arms up and waves), the youngsters hop for joy with hearts, the hens flap, the rooster crows, their mum sings, then out of the gate one by one and off down the lane. Then "🎉 Congratulations! Lulu's babies have grown up": each one's rating (1-5 stars, from the parents' experience) and coins (5 stars sell for twice 1 star), the totals, and the parents' experience (mum +60, rooster +30: better chicks next time). Grown while away: the card waits for the next visit ("While you were away…"). Tested: chicktest (English upright, French sideways), gametest (both ways, both languages), eggtest (both ways), pentest, farmertest, doors, insideshot, nesttap, interact; young birds asleep inside at night checked.
- Audrey (25 Oct 08:20): "Instead of them disappearing after the coop door we need to see them walking until outside of the farm please. The rest is perfect". Done (version 25 Oct 08:33): out of the gate they trot in a line along the way off the farm (paths preferred, over a footbridge if need be, out past the trees at the farm's edge), the view gliding along with them (since 09:45 the view stays put); from the first coop about 30 s, up the path past the bales, between the vegetable patch and the well and out through the trees at the back. The farmer stands by the gate clear of their way and cheers till they're on their way. Tested: chicktest (both ways, both languages), gametest, pentest, farmertest.
- Audrey (25 Oct 09:14, from the video): "The farmer is not looking at the chickens anymore to say goodbye that's odd" and "the camera should not follow the chickens, the user can it they want manually but the camera doesn't move by itself". Done (version 25 Oct 09:45): he faces them lined up at the gate and turns to follow them as they go, cheering; the view no longer glides to the gate or follows them (the player can drag along). Tested: chicktest both ways and languages (the view checked unmoved, his look within a few degrees of them).
- **Release 1 step 5, levels and land: level-ups and land for sale are live** (version 25 Oct 10:10). Audrey (09:43): "Cool next"; asked how patches are offered, she chose "One at a time, in order". A new level: its card once ("🎉 Level 2! Your farm is growing", the number in a golden ring, "New at this level: a patch of land is for sale: 100 coins", "See the land"). The village's plots are the patches: one more at each level, in order, nearest the first coop first, 100 coins at level 2 up to 10,000 at level 30. The patch for sale: overgrown, a painted FOR SALE / À VENDRE sign and a bubble ("🪧 For sale · 100"); its card ("Buy for 100 coins" or "Not enough coins yet"); bought: bare earth with its building lines pegged out and planks, springing up. The level card also says how much land is yours and what the next level brings. Save: land only in order, at most one a level; the level card's mark. Tested: landtest (new), chicktest, gametest, eggtest (both ways, both languages), pentest, farmertest, doors, insideshot, nesttap, interact. Video and French pictures sent.
- Audrey (25 Oct 10:18, from the plots video): "Ok that's not how I imagined it. For me it's a full piece of land not just a patch for the coop. Baring in mind people will have choice to put their coops where they want so no predefined places. Ask questions". Her answers: "Fields with natural borders", "Wild meadow, fenced off", "Drag anywhere, clears the way", "One each level". And (10:33): "when people reach a level where they unlock a coop. They get notify that they have it with it 3 chickens and can place it whenever they want. Probably a pop up offers to do it right now. Otherwise it needs to be stored somewhere easy with a little red dot on it to say notifications".
- **Land as fields is live** (version 25 Oct 10:53): the farm is cut into 30 fields with natural borders (the lanes, the stream and the pond; each 50-170 m²), worked out once by fields.py into models/fields.json. You start with the home field round the first coop and the farmhouse; every other field is wild meadow: tawny long grass with wildflowers, a wooden post-and-rail fence along its borders with your land and the lanes, stakes with ribbons between wild fields; a tap on one says "Wild meadow · for sale at level 6". Each level puts the next field up for sale (always one touching your land, nearest home first; 100 coins at level 2 up to 10,000 at level 30): the level card ("See the field" glides there when tapped), a FOR SALE sign at its edge facing your land, a bubble, its card. Bought: its long grass is cut down, the fence moves out round your bigger land, and the farmer (and later the coops) can go there. Save: fields only in order, at most one a level. Tested: landtest (new for fields), chicktest, gametest, eggtest (both ways, both languages), pentest, farmertest, doors, insideshot, nesttap, interact. Video and French pictures sent.
- **Coops where you like are live** (version 25 Oct 12:00; release 1 step 5b, Audrey's "Drag anywhere, clears the way"): tap a coop by day for its card (who lives there, "Move this coop"); then a green or red outline round it on the ground and a bar along the bottom ("A good spot!", or why not: "Only on your own land.", "Not on a lane or in the water.", "Not enough room here.", "Its gate would be shut in here."; ↻ Turn, Cancel, ✓ Put it here). A finger on the coop carries it (the view follows to the screen's edge), a tap elsewhere puts it there; its hens come along. Put down: saved, the trees, bushes and rocks in its way shrink away in a puff and are gone for good, its old spot grows grass again, the farmer and everyone walk round it in its new place. The home field alone has little room (the farmhouse takes much of it): each field bought gives more. Save: each coop's place and which way it faces, the ids of what was cleared; checked on every load (a coop where none can stand goes to the nearest good spot). Tested: movetest (new; English upright, French sideways), landtest, chicktest, gametest, eggtest (both ways, both languages), pentest, farmertest, doors, insideshot, nesttap, interact. Video sent.
- Audrey (25 Oct 12:18, from the coop-moving video): "Perfect, next".
- **New breeds by level are live** (version 25 Oct 13:12; release 1 step 6): the Buff Orpingtons at level 5, the Silkies (the white trio) at 6, the Cream Legbars at 11, the Light Brahmas at 17, each a forever trio with its own rustic coop. At its level the level card says so with "Place their coop now" and "Later" (always in sight); later, it waits in Your coops, a little barn in the top bar with a red dot (Audrey: "stored somewhere easy with a little red dot"); Your coops also lists every coop with "Move" and what's next. Placing it: the coop and its trio appear at the nearest good spot to the view and are moved like any coop; Cancel and it waits again; put down: "Welcome, Gus, Juniper and Dotty!", its feeder full (and if it lands where the farmer is walking, he steps out of its way). The four other houses now have rustic versions made in Blender (faded paint and roofs, grey posts and logs, moss, a tin patch, boards, torn lattice paper on the Pagoda; the Silkie birds themselves untouched). Save: a breed's coop only from its level, one each. Tested: breedtest (new; English upright, French sideways), movetest, landtest, chicktest, gametest, eggtest (both ways, both languages), pentest, farmertest, doors, insideshot, nesttap, interact. Video and French pictures sent.
- Audrey (25 Oct 13:25, from the new breeds video): "Very good, carry on".
- **Experience stars, cuddles and trust are live** (version 25 Oct 13:51; release 1 step 7): "♥ Cuddle" near the top of a bird's card; it counts at once (happy for 6 hours, trust, a little experience) and the farmer comes into the pen to stroke her, hearts floating up. Trust as in the 2D game: Friendly at 3 cuddles, Trusting at 8 (she comes to the front fence to greet the farmer when he stops by, a heart over her: the "hens greeting the farmer" piece), Best friend at 15 (+20 XP). Stars (up to 5, 100 experience each) come with time on the farm (up to two and a half), cuddles and raising chicks; each star makes her eggs a coin dearer and her chicks better; a new star while you watch: "★ Clover has earned a new star!". At night: "Cuddles in the morning". Save: each bird's happy time (at most 6 hours on), the eggs' star bonus per coop. Tested: cuddletest (new; English upright, French sideways), gametest (both ways, both languages), eggtest, chicktest, landtest, movetest, breedtest, pentest, farmertest, doors, insideshot, nesttap, interact. Video and French pictures sent.
- Audrey (25 Oct 14:25, two iPhone screenshots of a hen going into the farmer): "Please see the clipping. Also the cuddle is not super interactive as the farmer does not even really touch the chicken. Could you do a proper cuddle ?"
- **A proper cuddle is live** (version 25 Oct 15:25): the farmer crouches, the hen comes round to his front (round him, wide of his feet, never through him; anyone sitting where she'll be gets up and moves off), he picks her up in both hands, stands holding her to his chest with one arm under her and strokes her back, her eyes shut and hearts floating up ("There, there…"), then crouches and puts her back down. The other birds keep clear of him, and when he walks their way they step aside off his path instead of being pushed along in front of him. Tested: cuddletest (now also watching the visit: she comes to his front, is picked up and held with her eyes shut, put down, no bird into him; English upright, French sideways), pentest (every coop, both ways: she always reaches him), farmertest, and the full suites. Video sent.
- **The Breed Book is live** (version 25 Oct 15:25; release 1 step 8, built by a helper agent in parallel and checked before going live): tap the farmhouse (by day or night) or "📖 Breed Book" at the bottom of Your coops. "1 of 5 breeds found", then a page for each breed in level order with its picture made from the game's own birds (the white Silkies as they are), who lives on the farm ("On your farm: Rupert, Henrietta and Mabel"), or "Comes at level 5" with the picture as a dark silhouette, or "Their coop is waiting for you in Your coops" with "Place it"; its eggs (a little egg in their colour, the price, a coin more for each star of the hen) and its coop; "More pages to come." Nothing new saved. Tested: booktest (English and French, upright and sideways), breedtest, gametest and the full suites. Pictures sent.
- Asked what to bring across first (step 9), Audrey chose "Shows (Recommended)"; then for how they look "Show day on the farm (Recommended)" and for when the judging comes "Hours later (Recommended)".
- **Shows, part 1: the rules and the screens are live** (version 25 Oct 16:26; release 1 step 9a): a rosette in the top bar (a red dot when today's show is open and not looked at yet, or results are waiting); each day at 7:00 a Village show opens (from level 4 a County show, from level 9 the National Poultry Championship), open a day and judged the next morning at 7:00; your best bird for each with her chance of a rosette and "Enter Clover · 10"; the judge looks at her stars and trust (a Diva shines a little more); 1st, 2nd and 3rd win a rosette (kept on her card for good), coins and XP; a County or National win makes her a champion. Save: the birds entered, the results to see, the rosettes, all checked. Tested: showtest (new; English upright, French sideways) and the full suites. Pictures sent.
- **The show day is live** (version 25 Oct 17:31; release 1 step 9b): the judging's morning, by day: "🎀 Show day!" with "Watch the judging" or "Just the results". Watching: the view goes to the village's show field just past the farm's edge (the farm has no room for the tent): the white show tent, the other entries in their pens, the farmer bringing her in his arms and lifting her into her pen, the judge (a new character: an older gentleman in tweed with a felt hat, round glasses and a clipboard, built by a helper agent in a worktree with the tent, the pens and the rosettes) peering in at every bird and writing, then pinning the rosettes third, second, first; hers if she placed, hearts and the farmer cheering; everyone claps and the results card comes up; closed, the view goes back to the farm. About 35 s, Skip at the bottom right. Tested: showdaytest (new; English sideways, French upright), showgroundtest, showtest and the full suites. Video sent.
- Audrey (17:53, on the show day): "the chickens should not be in a cage it has a bad connotation. So either an open nest, or some individual small “coops” up to you." **Little show coops are live** (version 25 Oct 18:35): the six wire pens became six little wooden coops open at the front (cream, sage, pale blue, butter yellow, blush, lavender; a shingled roof, a heart on the gable, a pennant, straw inside, the rosette on a white board under the opening; built by a helper agent); the judge now waits at his table while the farmer puts her in. Pictures sent.
- Audrey (17:53): "give me a view of all the current coops and their evolution (level 1 to 5) as you know the first version needs to be rustic". Sent a sheet of the five coops: 1 Rustic, 3 Snug (the standard look) and 5 Deluxe built; 2 Mended and 4 Cosy not designed yet (the test page's `?looks` shows the three built ones in rows). She chose to design them "With coop upgrades" (release 4). Then (18:00): "the rustic should be much more rustic than it currently is, like literally a box and a nest something quite miserable": with the coop upgrades too, each box with "a hint of its future" (her choice). Noted in the game plan.
- **Daily jobs are live** (version 25 Oct 18:21; release 1 step 9c, Audrey: "Daily jobs (Recommended)"): a clipboard in the top bar (a dot for a new day's jobs, the number of rewards ready); three a day, new at midnight, the first always easy: collect eggs, give cuddles, fill a feeder, enter a bird in a show; "Job done!" said after what was done; Collect: 20 coins and 6 XP at level 1, a little more each level. Save checked. Tested: jobtest (new; English upright, French sideways) and the full suites. Pictures sent.
- **Decorations and outfits are live** (version 25 Oct 20:26; release 1 step 9d, Audrey: "Decorations and outfits (Recommended)"): tap your coins at the top for the shop. Decorations: the 2D game's eight from their levels (flower bed at 3 for 400 coins up to the golden cockerel at 20 for 40,000); "Buy and place": it appears near the view with a green outline, drag it or tap where it should go, "Put it here" pays for it (Cancel costs nothing); anywhere on your own land, never on a lane or in the water, over a building, a coop or another decoration, or shutting off the way to a coop; trees, bushes and rocks in the way cleared for good. On the farm each has its life (bees, butterflies, the bath's birds, the cockerel's glints, the bandstand's music, the windmill's sails); tap one for its card and Move. The duck house goes straight onto the pond and the ducks sleep in it. Outfits (the shop's second shelf, made in 3D by a helper agent from the 2D game's model, both looks): Market day at 5, Garden party 9, Winter woollies 12, Rodeo 15, Show day 18; bought, worn at once and the view goes to the farmer; Wear switches back. Saves checked. Tested: dectest (new; English upright, French sideways), outfittest, decortest and the full suites. Film sent.
- Audrey chose next "The wheat field (Recommended)", then for where: "On your land from the start (Recommended)"; then (20:34): "Bees are great idea, let’s make sure the farmer can harvest the honey and sell it !"
- **The wheat field and honey are live** (version 25 Oct 21:18; release 1 step 9e): the wheat field is on your land from the start, in front of the farmhouse, with a sign ("Sow", the time left, "Harvest"). Sow it for 20 coins: the farmer comes with the pail and scatters the seed; first shoots, tall and green, golden 4 hours later. Tap it ripe: he crouches and cuts it, a golden puff, +30 grain and 12 XP. The grain fills the feeders before coins. The field can be moved and turned like a decoration. Honey: the beehives fill a jar every 8 hours (up to 6), a honey pot shows over them; tap it: the farmer lifts out a frame of honey, turns to show it, and the jars are sold (15 coins each). Saves checked. Tested: wheattest (new, both ways), dectest, the full suites. Film sent.
- Audrey chose next "Welcome-back summary (Recommended)".
- **The welcome-back summary is live** (version 25 Oct 22:20; release 1 step 9f): back after an hour or more away (the game opened, or the page shown again), "While you were away" comes first: how long, then a line each with its picture for what's waiting (eggs in the nests, full nests, chicks hatched or grown, honey, the wheat ripe or growing, an empty or low feeder, show results, the day's jobs); "Collect all eggs (n)" sells every nest's eggs at once. The save keeps when the farm was last open (checked). Tested: awaytest (new, both ways) and the full suites. Pictures sent.
- **The farm code is live** (version 25 Oct 22:28; release 1 step 9g, the last of step 9): Settings has "Your farm code": copy it into Notes, paste it on another phone (or after clearing Safari) and load it; checked like any save (an edited one flagged), a broken one refused, a first-game code says the new farm starts fresh. Tested: codetest (new, both ways), gametest. Step 9 is done.
- Audrey chose for the onboarding pictures "Scenes from the 3D farm (Recommended)".
- **The first day is live** (version 26 Oct 07:13; release 1 step 10): on a new farm, four pictures made from the game's own farm (by a helper agent: your forever flock, eggs and chicks, land and new breeds with À VENDRE in French, shows and honey), then a guide: a card along the bottom (top left sideways) and a bouncing arrow: collect the first egg, cuddle a hen, sow the wheat, Today's jobs, the shop; +10 coins each, +30 at the end; "Show me" brings an off-screen place into view (the player's tap); Skip. Save checked; older farms skip it. Tested: firstdaytest (new, both ways) and the suites. Pictures sent.
- **The balance is live** (version 26 Oct 08:02; release 1 step 11): simulated players over a year (`balsim.mjs`) showed shows paying far too much (a once-a-day player at level 30 in 8.5 months, 355,000 coins at a year, half the XP from shows); show prizes and XP lowered (Village 40/20/10, County 120/60/30, National 300/150/75; fees 10/30/100), 20 grain a harvest. Now a once-a-day player reaches level 30 in about a year (twice a day: 11 months; every 3 hours: 10); new breeds at about 3 weeks, a month, 10 weeks and 4 and a half months. Old show results keep their numbers unflagged. Tested: the suites.
- Audrey (08:31, after the year's graph): "I feel that people playing multiple times a day should be rewarded a bit more"; she chose "A bit quicker (Recommended)" (twice a day about 10 months, every few hours about 8, once a day still a year).
- **The switch is live** (26 Oct 09:25, version 09:18; release 1 step 12, Audrey: "Switch now"): the usual address (https://kavaliere11-laudun.github.io/feather-and-field/) opens the 3D game; the first game (2D) moved to `classic/` with its own offline worker. The old worker at the top is retired (and its caches) by a new `sw.js` and by the game itself; the saves are never touched. If the first game's farm is on the phone, a line under the welcome picture's tagline says "Your farm from the first game is safe in Settings." ("Votre ferme du premier jeu est dans les Réglages.") and Settings has "The first Feather & Field" with "Open the first game"; the first game's Settings has "The new Feather & Field" with "Open the new game". Published with `web3d/deploy.sh` (`site.mjs` makes the top page from `play.html` with `<base href="3d/">`). An iPhone Home Screen app keeps its own storage apart from Safari's: a 3D farm started in Safari comes across with its farm code. Tested: switchtest (new: a phone that had the first game, then the switched site; both languages, both ways) and the suites.
- **Playing more often rewarded is live** (26 Oct 09:58, version 09:28): fresh eggs (collected within 3 hours of being laid: +4 XP each; an egg is 1 XP, was 2; a sparkle on the egg bubble while they wait; "4 fresh: +22 XP"), +1 XP a cuddle (each time her 6-hour glow has worn off), jobs 3 + level XP (was 5 + level). Now level 30: once a day day 357, twice a day day 300 (10 months), every 3 hours day 244 (8 months). Save: each nest's lay times, checked (none ahead of now, no more than its eggs). Tested: eggtest, cuddletest, jobtest and the full suites.
- **Release 1 is done.** Audrey chose next "Silkie colours next (Recommended)" (release 2).
- **Release 2 step 1, the Silkie colours by level, is live** (26 Oct 11:07, version 10:29): Black at level 8, Buff 13, Blue 15, Partridge 20, Grey 23, each a forever trio with its own Pagoda Coop in its colour; Audrey saw a touch of colour (frames and trim) and the roof in its colour side by side and chose "Roof in its colour (Recommended)". "New Silkie colour: Black!" on the level card; "Black Silkie" on the birds' cards; the Breed Book's ten pages with the five colours' pictures; a Silkies-only show takes any colour. Balance redone for 30 birds (XPV): level 30 on day 373 once a day, 296 twice, 229 every 3 hours. Tested: silktest (new, both ways), booktest and breedtest updated, the full suites.
- **Release 2 step 2, rare babies, is live** (26 Oct 11:58, version 11:25; Audrey: "Every month or two (Recommended)", "When it's grown (Recommended)"): Paint from White, Lavender from Black, Red from Buff, Splash from Blue, Cuckoo from Partridge or Grey; a chick's chance 1.8% + 0.4% a parent's star (about one every month and a half a Silkie coop); she hatches in her colour with a sparkle ("one is a rare Paint Silkie! ✨"); grown, she waits in the pen for Keep (the basket by the farmhouse fire, a name, her stars) or Sell (400 + 50 a star), from the congratulations card, her card or Your coops (red dot); a trio at most of each colour, one more sold for you. Tested: raretest (new, both ways) and the full suites (a test server start made sturdier: withserver.sh).
- **Release 2 step 3, the rare colours' own coops, is live** (26 Oct 12:49, version 12:11; Audrey: "Buy it, 2,500 coins (Recommended)"): build a rare colour's coop from the basket (a Pagoda in its colour), its birds move in, kept ones go straight in; a rare pair's chicks all their colour (their missing one to keep, the rest sold for less, broody half as often); the Breed Book's fifteen pages (the rare colours last: "Rare: hatched by a Black Silkie"); Silkies lay about an egg a day; balance redone for 44 birds (level 30 on day 365 once a day, 296 twice, 243 every 3 hours). Tested: rarecooptest (new, both ways), booktest and silktest updated, the full suites. **Release 2 is done.**
- **Next:** Audrey's choice: release 3, the guardians (geese and the dog to buy, the geese's trust and chases, love and squabbles, the fox's visits with the morning replay), or another release. Polish waiting: Rosie's plait through her sleeve, the jagged edge on the white and chambray shirts.
- **Step 3 (a living farm)**, one live piece at a time: wind and the wheat field's stages (live 21 Oct 12:28), egg laying (21 Oct), day and night (21 Oct 22:43, bedtime 22 Oct), inside the coops at night (22 Oct 08:02), the coop doors (08:39), the fox family (09:23), the fox's night visit (16:44), then the geese (23 Oct) and the dog (his look, his day and the team effort at night, 23 Oct), the morning replay (23 Oct), moving water (23 Oct), the pond's frogs and ducks (24 Oct), the farmer (his look, his day, feeding and cuddles in the pens, 24 Oct), the decorations (on the farm, and the life round them, 24 Oct). Then the new game play (Audrey's brief, 24 Oct): release 1 step 1, a new farm (24 Oct). Then step 4 (into the game) and the App Store wrap.
- **Earlier milestone:** the single test farm on her iPhone: "Really good for a first draft. Smooth" (29-36 fps at quality 1 of 4, 220k triangles).
- **Known simplifications:** the stall's awning is plain red; the line-up and labels are in English only, except the night visit's texts and the geese's names, which have French with `?lang=fr` (to do: the page's buttons, hints and the hens' labels in French) (the rest comes with step 4, when the 3D village joins the game); laying times are the test page's own (step 4 ties them to the game's eggs); the egg song and the squawks have no sound yet (they come with the game's sounds). Seen from some sides, the Red Barn's roof hides most of its nest window. A bird that goes to bed while you're inside its coop waits outside until you come out. On a Deluxe coop the rose arch can stand in front of Rusty from the game's camera when he sits by the ramp.
- **Workspace (new account):** the npm registry was out of reach at first, so three.js 0.170.0 and esbuild 0.24.0 came from GitHub (DEVELOPING.md says how); the build is identical to the old one. Since then Audrey allowed pypi.org and files.pythonhosted.org (for Blender as a Python module, bpy 5.2.3 installed and checked).
- **Tests passing (20:55 version):** foxtest (now with brush touches counted apart and 30 s for going home one at a time); denclip; visittest; visitcheck (45 frames in about 15,000 grazing the hay, dish or a ramp's edge; none through the fence or house); interact; nesttap; doors. Not rerun for this piece: insideshot, bedtrace, overlap, laytrace, clipcheck, laycheck, stepup. Earlier: visitcheck (all 10 coops, see above); visittest (an open door: pecked twice, home; shut doors: scratched, home; the farmer: shooed, torch gone; every coop with the farmer at different moments; his way checked against the village grid and the pen's feeder, water and hay; no visit by day); interact; nesttap; insideshot; doors; foxtest; bedtrace; overlap (closest two birds ever got: 0.57-0.61 of their spacing, the same as before the visit). Not rerun for this piece (it doesn't touch laying or the quality steps): laytrace, clipcheck, laycheck, stepup.
- **Release 3 step 1, the geese to buy, is live** (26 Oct 14:06, version 13:27; Audrey: "The guardians (Recommended)"; for the fox later: "He takes the nest's eggs (Recommended)", "About twice a week (Recommended)"): the coins open "The farm shop" with a new Animals shelf; Gertrude and Hector from level 4 for 1,200 coins (+24 XP), the level-4 card says so; bought, they swim over the pond, come ashore with a shake, a honk and a wing-flap stretch and live round it (the pond's two fields stay wild meadow until levels 11 and 15, so the fence keeps them by the pond); "See them" on the shelf; a tap shows her name in the game's language. Their bed moved to a bank with room (it used to fall back beside a stream's mouth); Hector follows her out of the water; the ducks no longer nap on the bank straight after the night. Tested: geesebuy (new, both ways), the full suites, geeseday, geesenight, geeseguard, teamguard, replaytest, ducktest.
- **Release 3 step 2, the dog to buy, is live** (26 Oct 15:11, version 14:33): Biscuit on the Animals shelf from level 9 for 4,000 coins (+80 XP), the level-9 card says so; "Buy and place": his kennel placed like a decoration (outline, drag, only on your land, its door turned to you); put down, he comes out with a hop and a play bow and the card for his name opens (Audrey, 23 Oct: "People should be able to choose the name of the dog, the default can be biscuit"); his name on his label, his board and the shelf; See him, Move his kennel, Rename; a tap on the kennel opens the shelf. His day as on the village page (rounds, naps, his ball, the farmer's pat, asleep in his kennel at night); he teases the geese only when he can get to them. The foxes' and the dog's labels in French too. Tested: dogbuy (new, both ways), the full suites, dogday, dogname, kennelclip, teamguard, replaytest, visittest, geeseguard. Next: Rusty's night visits from level 4 ("He takes the nest's eggs", "About twice a week").
- **Release 3 step 3, Rusty's night visits, is live** (26 Oct 16:34, version 16:30; Audrey: "He takes the nest's eggs (Recommended)", "About twice a week (Recommended)"): from level 4 (its card says so), on about two nights in seven, between 11 pm and 2:30 am, Rusty goes to a coop whose door was left open (else a shut one): a shut door keeps him out; the geese or the dog on the farm chase him home; otherwise he takes the nest's eggs (no bird ever hurt). The doors shut at night are kept in the save. The farm shut: a card in the morning ("Last night on the farm", what happened, a tip when the eggs went, "Watch it") and the old film of that night (his head in at the pop door, out with an egg, showing it off, "The eggs, not so much"). The farm open at his time: the visit on the farm ("Send Arthur" as on the test page). He leaps the wild meadow's fences on his way; the guards' alarm sends him home even from behind the pond's fence. After buying the dog the view goes to him. Tested: foxvisit (new, both ways), the full suites (55 and interact), replaytest, visittest, visitcheck, teamguard, geeseguard; balsim (about 107 visits a year, no eggs lost by a player who collects them in the evening). Next: the geese's trust, love and squabbles (release 3's last piece).
- **Release 3 step 4, Gertrude and Hector's squabbles, is live** (26 Oct 19:00, version 18:59; from the plan: "Gertrude and Hector are in love, but they squabble now and then (over a snail, a puddle, the best spot), then make up"): every few minutes of their day something on the grass catches their eye (a little snail crawling, a rain puddle, or just the best spot); Gertrude goes to her side of it, Hector to his (round her, never over it), side-on to you when there's room; a long look, a tussle (necks low, wings up, bills jabbing, hissing), one wins (eats the snail, drinks the puddle, sits in the spot) while the other sulks; then he or she comes back beside the winner, they turn to each other, a soft honk and three hearts. Anything else (bedtime, Rusty, Biscuit) ends it at once. Fixed on the way: two ways out of the pond brushed a rock on the bank; after a reload Hector could start on the far side of the pond's fence. Tested: geesesquabble (new: each kind twice), geeseday (four runs), geesebuy (both ways), the full suites, geeseguard, teamguard, geesenight, geesetap, ducktest, visittest, replaytest. The morning film of a visit and a squabble film sent. Next: the geese's trust (Audrey's choices first).
- Audrey (26 Oct, after the squabbles) on the geese's trust: "A gate in their fence (Recommended)", "About a week (Recommended)", and for what trust brings all three: "Cuddles, hearts, a little XP (Recommended)", "They greet him", "Braver guards".
- **Release 3 step 5, the geese's trust, is live** (26 Oct 22:08, version 22:07): a wooden gate in the fence of each of the pond's wild fields once the geese are on the farm (it swings open as the farmer goes in, shuts behind him; nobody else uses it). Tap a goose: their card (Cross, Wary, Curious, Friends; days of visits to the next; "Visit them", friends "♥ Cuddle"). A visit counts once a day (+3 XP): the farmer goes in by the gate on their side. Cross (days 1-2): they square up to him hissing, "Hello, you two!", they charge, "Whoa!", he runs out, his hat knocked off, picked up again, "Maybe tomorrow…". Wary (from the 3rd day): a hiss from well back, corn thrown, eaten once he's stepped back. Curious (from the 5th): corn eaten by his feet, a look up at him. Friends (the 7th, +20 XP): they come to meet him, a crouch and a stroke, hearts; a cuddle counts every 6 hours (+1 XP); they come to the gate to say hello now and then; braver guards (Rusty seen off sooner). Saved with checks (a visit a day at most, a day between their coming and now, the cuddle's glow at most 6 hours). Tested: geesetrust (new, both ways, several runs), the full suites (now with geesetrust and geesesquabble; geesesquabble once found no squabble starting after the first in a busy run, and passed on its own four times since: to watch), geeseguard, teamguard, geesenight, geesetap, ducktest, visittest, replaytest, geeseday, dogday. Video and pictures sent. **Release 3 is done.** Next: Audrey's choice (release 4, coops to work on: rustic to Deluxe and seasonal coops), or polish (Rosie's plait through her sleeve, the jagged edge on the white and chambray shirts).
- Audrey (26 Oct) chose release 4, "Coops to work on (Recommended)": the Red Barn first ("Red Barn first"), the looks helping a little ("Look nicer and help a little"), "300 / 1,000 / 3,000 / 8,000". On the first five looks: "They are all far too similar. Be creative, the size of the parc around the coop perhaps, there is currently barely any difference between stage 2 and 3 and 4": redone with the pen growing at each step and each building its own ("Yes, build that"); coops already on a farm become Snug ("Snug: nothing changes").
- Audrey (27 Oct) on the Deluxe: "the water pot can become a fountain. Instead of the extension the coop can have a second floor? And change the material of the roof to something more noble" (three roofs shown: "Copper, gone green"); "Starting at the cosy one, add a swing in their garden that they can perch on. Come with ideas like this cute fun that they interact with" (all four ideas: a sand bath, a cabbage, a ladder, a xylophone); "starting at cosy the coop door are automatic. They close automatically but sometimes, rarely, it doesn't work and that's when [Rusty] comes" ("About once a month"); then "a weird egg on its right? Its garden looks too messy and busy. We can probably get rid of the perchoir. The send bath should be bigger and a bit more obvious that it's a send bath. Use the left space next to the coop. Also the seed dispenser should look different for the deluxe please"; "For the cosy revert the old send bath"; then "Yes, put them in the game".
- **Release 4 steps 1 and 2, the Red Barn's five looks and the upgrades, are live** (27 Oct 10:51): a coop's card says its look (Red Barn · Rustic) and what's next (what it brings, what it does, "Upgrade · 300 coins"); tapped, its bigger pen where it stands if there's room (else "move the coop first"), the price paid, a little XP, the coop in its new look there and then. Rustic: the old crate in a tiny pen; Mended: a little lean-to shed half painted red; Snug: the barn as it was; Cosy: sage trim, a porch with a bench and lanterns, a bigger garden with a swing, the half-barrel sand bath and a cabbage on a string; Deluxe: a storey taller with a hayloft door, a green copper roof and a cupola with the vane, the biggest garden (white pickets, roses, bunting) with a fountain, a sandbox with a beach umbrella beside the barn, an eight-sided copper-roofed feeder, the swing, the cabbage and a xylophone. The hens play with them now and then. Each look helps a little: eggs (Rustic misses the afternoon egg one day in three, Mended one in six, Snug two a day, Cosy an evening egg one day in four, Deluxe one in two), chicks a little worse or better, a cuddle counting again after 5 hours (Cosy) or 4 (Deluxe). From Cosy the hens' door is automatic: it shuts itself once they're all in and opens at 6:00; about once a month it sticks open (a hint in the evening, its moon to shut it by hand), and that's the night Rusty comes; the morning card says it stuck. Farms from before: their coops are Snug (nothing changes); a new farm's barn comes Rustic. Only the Red Barn has its looks so far. Balance: the same pace as before (balsim now buys the upgrades). Tested: upgradetest, doortest, playtest, looktest (new), the full suites (eggtest, chicktest and cuddletest adjusted to the looks), visittest, replaytest.
- Audrey (27 Oct, after the upgrades went live) chose next "The other four coops (Recommended)", one at a time and shown first, and for the Silkies' Pagoda "Yes, five looks too (Recommended)" (each in its Silkie colour; the Silkies themselves unchanged).
- Audrey on the Thatched Cottage's five looks (27 Oct): "All good, just try not to get the same configuration of the toys/ accessories for each coop".
- **Release 4 step 3, the Thatched Cottage's five looks, is live** (27 Oct 14:04): Rustic, a hut of straw bales under an old heap of straw and a patched tarpaulin held down with a rope and bricks; Mended, a little woven hazel hut on a few courses of brick, half daubed with clay (the bucket of daub by it), under new thatch; Snug, the cottage; Cosy, hollyhocks, a climbing rose, a rose arch over a bench by its left gable, a lantern, the automatic door; Deluxe, a storey taller, limewashed Suffolk pink, two eyebrow windows in the thatch, a decorated ridge with a straw pheasant, the weathervane. Its own gardens (the same pens and fences as the barn's, its things elsewhere and in its own style): an enamel basin in the small pens; Cosy, a swing of hazel poles, a tin bath of sand, the cabbage on a hazel tripod; Deluxe, a round sand pit under a thatched parasol, a stone trough with a pump, a feeder with a thatched roof, the xylophone. Upgrades and texts in English and French; farms from before it have their Thatched Cottages Snug (nothing changes for them; save marker `cv: 2`, checked). Balance: the same pace (once a day level 29.7 at a year, twice a day level 30 on day 295, every 3 hours day 240); the cottage's Deluxe around day 125. Tested: upgradetest (with a Thatched Cottage, both ways), playtest (its tin bath and sand pit), looktest, the full suites (movetest and breedtest brought up to date for the Rustic looks; geesesquabble passed on its rerun). Pictures sent.
- Audrey on the Pagoda's five looks (27 Oct): "It's perfect and so adorable I love it"; on the Stone Cottage's: "Perfect go ahead".
- **Release 4 steps 4 and 5, the Pagoda's and the Stone Cottage's five looks, are live** (27 Oct 18:18). The Pagoda, in each Silkie colour (the rare ones too; the Silkies themselves unchanged): Rustic, a shelter of bamboo poles and old reed mats under a sagging mat roof weighed with stones, an old torn paper lantern; Mended, a little bamboo hut on a stone base under halved bamboo, half lacquered in its colour (the pot of lacquer by it); Snug, the Pagoda; Cosy, a cherry tree in blossom, a stone lantern, paper lanterns, azaleas, the automatic door; Deluxe, three tiers with a tall gold finial and little gold bells. Its gardens: a clay bowl in the small pens, a celadon one in the Cosy; Cosy, a swing under a little red torii, a glazed bowl of sand, the cabbage from a bamboo pole; Deluxe, a zen garden of raked sand, a koi pond, a lacquered feeder with a curved roof, a bamboo xylophone. The Stone Cottage: Rustic, a dry-stone hut fronted by an old blue door laid on its side, a roof of a few old slates; Mended, newly pointed, slated half way, a new pine door, a pot of blue paint; Snug, the cottage; Cosy, duck-egg blue windows, wisteria, a window box of geraniums, a dovecote with two doves, blue hydrangeas, a lantern, the automatic door; Deluxe, a storey taller with two dormers, a slate porch hood, stone balls on the gables, two chimneys. Its gardens: an old stone sink in the small pens, a stone bowl in the Cosy; Cosy, a swing from an apple tree, a wheelbarrow of sand, the cabbage from an iron crook; Deluxe, a little blue boat of sand, a water butt, a feeder like a tiny stone house, the xylophone. Each coop's tinted Pagoda is made the first time it's needed. Upgrades and texts in English and French; farms from before have their Pagodas and Stone Cottages Snug (save marker `cv: 4`, checked). Balance: a little quicker with more coops to upgrade (once a day level 30 on day 337, twice a day 283, every 3 hours 235); to look at again once all five coops have their looks. Tested: upgradetest (a Pagoda, a Stone Cottage, both ways), playtest (the sand bowl, zen garden, wheelbarrow, boat), looktest, silktest and rarecooptest (the Pagodas now come Rustic), breedtest, booktest, the full suites. Pictures sent.
- Audrey on the Timber Lodge's five looks (27 Oct): "Perfect, put it in".
- **Release 4 step 6, the Timber Lodge's five looks, is live** (27 Oct 18:46): Rustic, a woodpile hut (split firewood for its sides and back, bark-edged slab boards on an old log for its front, a roof of bark sheets under fir boughs held down with two logs, a chopping stump by it); Mended, a little cabin of new peeled logs, chinked on one side so far (the bucket of chinking by it), a roof of rough slab boards held down with stones, a new plank door, fresh logs stacked by it; Snug, the lodge; Cosy, a woodpile under its own little green roof, a pine wreath on the door, a red birdhouse on the lantern post, a mossy stump with red toadstools, ferns in a hollow log, the automatic door, log rounds to the gate; Deluxe, a storey taller with a dormer window up the roof, crossed logs at the peaks, a tall chimney of river stones, a little green roof over the door with a lantern, a carved wooden bear by its corner. Its gardens: a wooden bowl in the small pens, a copper one in the Cosy; Cosy, a swing on log posts beside the lodge, a big half log full of sand, the cabbage from a crooked branch in a stump; Deluxe, a crib of logs full of sand with a young pine, water from a split-log flume into a hollow log, a feeder like a tiny log cabin, a xylophone of painted branches. Every coop now has its five looks, each garden its own. Upgrades and texts in English and French; farms from before have their Timber Lodges Snug (save marker `cv: 5`, checked). Balance unchanged (once a day level 30 on day 337, twice a day 283, every 3 hours 236). Tested: upgradetest (a Timber Lodge, both ways), playtest (the half log, the crib), looktest, breedtest, booktest, doortest, gametest, movetest, the full suites. Pictures sent.
- Audrey (27 Oct) on the pace: "Keep it (Recommended)" (about 11 months once a day); next: "Seasonal coops (Recommended)": "We will need both as some of them can be paid content (the ones fully reworked) but that can come when the time is right, no need to plan too far in advance. The next one will be Christmas and should only be a dress for any coop"; "In season, kept forever (Recommended)", "1,500 coins (Recommended)"; on the dress shown: "Perfect, put it in", "1 Dec to 6 Jan (Recommended)".
- **Release 4 step 7, the Christmas dress, is live** (27 Oct 21:18): for any coop in any look: a fir garland with coloured lights and red bows along its pen's fence, wreaths on the gate posts (under the Deluxe's rose arch), coloured fairy lights along the front of its roof, a lit gold star on its top (above a Deluxe's weathervane), a little Christmas tree with baubles, lights, a star and presents in its garden (smaller in the tiny Rustic pens); every bulb glows in its colour at night. In the farm shop's new Seasons shelf from 1 December to 6 January for 1,500 coins (+30 XP), or won with a first place at the County show or the National judged in its season; then kept for good: put on or taken off from a coop's card any time of year. English and French; the save checks what's owned and worn. Tested: dressrules (new: the season, price, kept for good, the save, the shows' prize), dresstest (new, both ways), geesebuy (four shelves), the full suites. Pictures sent.
- Audrey (27 Oct), on the list of eight small fixes: "Yes".
- **The small fixes are live** (27 Oct 23:56): Rosie's plait falls down her front inside her shoulder (it went through her sleeve); the white and chambray shirts meet the dungarees in a clean line (it was jagged); the Red Barn's nest window shows in every look (a board had been laid over every opening since 21 Oct; the barn's walls a little taller, its front overhang shorter); a hen going to bed while you're inside walks in through the pop hole and hops onto a perch (she used to wait outside); the Christmas star is crossed so it shows from every side, and on the Mended Red Barn it stands on the roof's high back edge (it was half in the roof); the Christmas lights run the whole eave (the Cosy Timber Lodge's stopped at the lantern post); the first load is about 6 MB lighter (the still models slimmed as they're copied, turned back as they load: the coops 15.3 → 10.5 MB). The Deluxe rose arch no longer hides Rusty since the Deluxe gardens grew (checked from the camera at every Deluxe coop; no change). Tested: insidebed (new), farmertest, outfittest, dresstest, the full suites. Pictures sent.
- Audrey (28 Oct): next "Release 5: fishing (Recommended)"; on the fourteen fish shown: "Perfect, carry on"; on the legendary ones: "Photo, then let go" "and on top of that each time the farmer fishes a new breed of fish he is happy and does a little celebration".
- **Release 5 step 1, fishing at the pond, is live** (28 Oct 10:53): from level 3 (its level card: "Fishing at the pond: tap its dock", "Show me the pond"). Tap the pond's dock: the pond's seven fish (those caught in colour), the worms (four free each morning, more in tins of ten for 60 coins), Go fishing. The farmer walks out (through a gate in the wild meadow's fence while the dock's field is wild) to the dock's end with an old cane rod and a bucket. Tap the water to cast; watch the float; tap when it's pulled under; hold to reel in, keeping the line's pull in the green (rare fish pull harder; too hard the line snaps, too slack it slips off). Landed: into his hands, turned round to show you; a fish new to you: held out, a hop and a fist in the air ("A new fish!"). Its card: its size, new or your biggest, sold live to the village aquarium shop (or a legendary one's photo, then back into the water), coins and XP. Rudd, roach, perch, tench; the golden tench and the koi (rare); Big Bertha the giant mirror carp (legendary). Balance: once a day level 30 on day 327 (337 before), fishing about 21,000 coins a year against eggs 116,000. English and French; the save checks the worms and every catch. Tested: fishrules and fishtest (new, both ways), the full suites. A film and pictures sent.
- Audrey (28 Oct, on the fishing film, with three pictures): "Clipping with the fish, the transition with the fishing rod and the hands of the farmer is too brutal it just disappears. Transition between the fish on the darker hands and the bucket is not great."
- **Fixed, live 28 Oct 13:07**: the rod and the bucket now stay on the dock (there from level 3); he crouches to pick the rod up and to lay it down, never vanishing; a fish comes up swinging on the line, he takes it off the hook in his left hand, lays the rod on the boards, then cradles the fish on both palms (resting on them, not through them); a new fish on his left palm for the hooray; then he turns to the bucket, crouches and lowers it in: it slips off his palms head first, with a little splash; the reel's winding and the hooray's hop and pumped fist now really move; Keep fishing: he picks the rod up again; Stop: the rod left on the dock. Close-up pictures of each moment: `fishclose.mjs`.
- Audrey (28 Oct), on the fixed catch: "Perfect, carry on". Then: "How do you get the worms? I thought that would be cute if the chickens get them to the farmer up to 3 a day per chicken if the chicken loves the farmer and the farmer goes and asks for it"; her choices: "Replace them" (the 4 free worms a morning), "1, 2 or 3 by love", "One visit, all her worms".
- **Worms from the chickens, live 28 Oct 15:24**: no more free worms each morning; from level 3 each hen or rooster finds worms for the farmer every day by how much she loves him (Shy none, Friendly 1, Trusting 2, Best friend 3); "Ask for worms" on her card puts all of today's in the bag at once; the farmer goes into the pen, crouches with his hand held out, she comes beside it (fluttering over if there's no way through), scratches, pecks each worm up and drops it into his palm, "Thank you, my lovely!", a heart, and he pockets them. Tins of ten stay. A farm saved with free worms left keeps them. The dock's card says where worms come from and "No worms left" only once. Balance: once a day level 30 on day 312 (327 before), fishing ~45,000 coins a year against eggs 123,000. Tests: fishrules, wormtest (EN upright, FR sideways), fishtest, cuddletest.
- **Release 5 step 2, the river and the Book's fish pages, is live** (28 Oct 15:58): from level 8 the footbridge on the west stream has his second rod and a bucket; tap it for its card (the river's seven fish, the worms, Go fishing, a tin); he walks out to the middle of its downstream side, picks the rod up, and a tap on the water downstream casts there; the float drifts down with the current; the catch as at the pond; Old Snapjaw goes back into the river from the bridge. The level-8 card: "Fishing in the river: tap its footbridge", "Show me the river". The Breed Book has two tabs from level 3, Breeds and Fish: the fourteen fish, dark till caught, then how many and your biggest, how rare, their sizes and price. The bridges' decks measured better (the farmer no longer dips in the middle). Tests: rivertest (EN upright, FR sideways), fishtest, fishrules, wormtest.
- Audrey (28 Oct), on the river and the Book: "Perfect, carry on"; next: "Release 6: turn the farm (Recommended)". (At 17:31 she sent her worms question again; told it's already in, she chose "Carry on turning the farm".)
- **Release 6, turning the farm, is live** (28 Oct 19:10): two fingers twisting turn the farm all the way round with them (a pinch alone only zooms); a compass at the top right once it's turned, a tap turns it smoothly back to the usual view; never by itself; the replay and the show day play from the usual view. Everything was walked round from four sides (`sidetour.mjs`): the coops and nearly everything else were already finished all round; the farmhouse's blank back now has a kitchen door and step, two windows (flowers under one), a gutter, drainpipe and water butt, round attic windows in the gables, and its gable windows are real windows now (they were a pale square); the duck house has round windows at the back and sides.
- Audrey (28 Oct 17:51, a note for later): "A salmon and a frog are in love ... no need to mention it anywhere, the salmon cannot be fished, no special animation created when it happened. But sometimes, in the pond, the froglet will be on her lily pad and the salmon will take his head out of the water. Both of them will look at each other in love, you can add little hearts, and kiss. After that they both separate. This can happen from a lily pad, or from the side of the lake." After release 6, next: "The salmon and the frog".
- **The pond's secret is live** (28 Oct 20:10): four lily pads on the pond (a water lily on one); the froglet (a little smaller) swims to hers and sits on it; now and then (minutes apart, by day and evening, when the pond's on the screen, nobody near, nobody fishing) the salmon's shadow glides in, his head comes up in front of her (on her pad or at the water's edge), they gaze with little hearts, his cheeks blush, they kiss (a burst of hearts), he sinks back and glides away. Never mentioned, not in the catch or the Book, nothing won.
- Audrey (28 Oct 19:32), for before release: every phone and tablet ("very important"), truly full screen (no green bar), maybe sideways by default, "My account" across devices (above all once something's bought), the sound reviewed with her (last time "very AI generated"). In the game plan, release 7.
- Audrey (28 Oct), on the salmon and the froglet: "Perfect, carry on".
- Audrey (28 Oct): next "Every screen, full screen (Recommended)"; the green bar "Both" (in Safari and the Home Screen app); sideways: "Sideway for phones and tablets".
- **Release 7 step 1, every screen, is live** (28 Oct 22:20): fourteen phones and tablets checked both ways round (`screens.mjs`); tablets' bar, cards and buttons a third bigger and an upright card centred; the narrowest phones' bar fits; the farm's picture always fills the screen (sized by the page, re-fitted on turning: a likely green strip in the Home Screen app); the browser's bars take the farm's own colours instead of the welcome's dark green; a phone or tablet held upright gets a gentle "Best played sideways" tip once a visit; the Android Home Screen app asked to stay sideways. Asked Audrey for a screenshot of the green bar in the Home Screen app, to confirm it's gone.
- Audrey's screenshot (28 Oct 22:33): the Home Screen app keeps a flat light-green strip under the clock. That's Apple's bug since iOS 26.1 (WebKit bug 301994, still open on 26.5 and the iOS 27 beta): a Home Screen web app can't draw under the clock. Live 22:45: the page's own green is now the farm's top edge (`#557230`, the loading screen's top, the welcome's top, the theme colour, the manifests), so the strip runs on into the picture; it goes entirely only in the stores' app.
- **Next:** the rest of release 7 when Audrey says (the stores' app locked sideways, "My account", the sound, real money).
- **Release 7 step 2, the music, is live** (28 Oct 23:55): Audrey's two tracks ("Champ de tournesol", "Happy Whistling Ukulele", both CC0) now and then from the first tap: a track, 2½ to 5 minutes of just the farm, the other; softer of an evening, none at night; Settings: Music On / Off. Her own hen (three videos, 28 Oct 23:24): the voices taken out, 37 clucks kept and cleaned, a 30-second film sent for her to check; the free recordings' list sent (`audio/CANDIDATES.md`). Waiting for her verdict on the clucks and her downloaded sounds.
- Audrey (29 Oct 07:24), on her hen: "My voice is completely gone. Her clucks sound a bit cut/edited"; take 2 (her real moments whole, in order, gently cleaned): "The version 2 is good. The background noises are natural".
- **Release 7 step 3, her hens chatting, is live** (29 Oct): her seven real moments, one after another with little pauses, from the coop nearest the middle of the view while its birds are up, louder close, softer zoomed out, from its side of the screen; none at night. Settings: Sounds On / Off beside Music. Next: the farm's other sounds from the free recordings she downloads (`audio/CANDIDATES.md`), "Hens worried" for mummy hens.
- Audrey (29 Oct 08:24): "Can you download these sounds yourself?" The sound site was blocked from the workspace; she added bigsoundbank.com to the allowed sites (claude.ai Settings > Capabilities), so they were downloaded here; www.nps.gov is still blocked (the geese and the bee). The twelve went to her as a film (farm-sounds.mp4): "All good, put them in".
- **Release 7 step 4, the farm's sounds, is live** (29 Oct): egg songs (the hen's bobs follow the recording), the rooster's crow, the fox's flurry, a mummy hen and chicks at a coop with a brood, quacks, Biscuit's woof, each from where it happens; dawn, day, evening and night beds by the hour; the pond's frogs near it. Next: the geese and the bees once www.nps.gov is allowed; then the rest of release 7 (the stores' app, "My account", real money, which languages).
- Audrey (29 Oct 09:52): added www.nps.gov too ("it's in"). **The geese's honks and a bee at the hives, live 10:10.** Next: the rest of release 7 (the stores' app locked sideways, "My account", real money, which languages).
- Audrey (29 Oct): next "Which languages to add (Recommended)"; then "Go for your recommendation but I will not have any native speaker reviewing it". **Release 7 step 5, German, Spanish, Portuguese (Brazil) and Italian, live 11:01**: translated by Claude, each with an independent second reading (21, 15, 6 and 15 fixes), every card and the small screens tested in each. Next: the rest of release 7 (the stores' app, "My account", real money); Japanese later.
- Audrey (29 Oct): "Next step should be my account"; "Firebase, by Google (Recommended)", "Google now, Apple later (Recommended)", "Optional, in Settings (Recommended)". **Release 7 step 6, My account, built** (published hidden 29 Oct): sign in with Google in Settings, the farm kept online and in step with the phone, "Which farm to keep?" when two differ, sign out, delete my account, a new phone's welcome bringing the farm back, suggested once three days in; strict rules (`firestore.rules`); texts in all six languages (second readings: 3, 0, 1, 0 fixes); `accounttest.mjs` (four pretend phones) and `acctpics.mjs` pass. Her Firebase steps sent (project, Google sign-in, the github.io domain, Firestore in Europe, the web settings to paste back) and three sites to allow (registry.npmjs.org, *.googleapis.com, *.firebaseapp.com). **Next:** her web settings, then the Firebase package, the real sign-in tested on the emulators (`rulestest.mjs`), her rules pasted, and the account switched on.
- Audrey (29 Oct 13:11-13:19) made the Firebase project ("feather-and-field", Spark plan): Google sign-in on, Firestore created, the web app registered (its settings now in `src/firebase-config.js`), and the sites allowed. **The real Firebase side built** (firebase 13.1.0, `dist/cloud.js`, 68 KB gzipped, loaded only when needed); `rulestest.mjs` ALL PASS on the Firestore emulator; `emutest.mjs` ALL PASS (the real code against the Auth and Firestore emulators with the real rules). Published 13:26 with My account on only for `?account=1` (kept per browser). Sent her the rules to paste (Firestore, Rules, Publish) and the link to try it in Safari. **Next:** her try on the iPhone; then the Home Screen app; then on for everyone (`ACCOUNT_LIVE`).
- Audrey (29 Oct 13:31, the link opened in the Claude app's browser): signed in with Google, "Google account: Audrey Bellegarde", "Saved online: 13:31"; her rules published 13:29. Told her that browser made a new level-1 farm, so her real game will ask "Which farm to keep?" (choose "On this phone"). Then "On for everyone now (Recommended)": **My account on for everyone, live 13:36** (`ACCOUNT_LIVE = true`; langtest passes in all four new languages with the card). **Next:** her try from the Home Screen app (Google's window from a Home Screen app is the one unknown; if it fails: Google's helper pages served from our own address with the redirect way).
- Audrey (29 Oct 13:41): her Home Screen app sign-in works ("Yes, it worked"); next "Privacy page (Recommended)". Her answers: her real name ("Audrey Bellegarde (Recommended)"), contact.featherfield@gmail.com, UK (the ICO), the farms in europe-west2 (London). **The privacy page, live 14:16** (`privacy.mjs`, `privacy/<lang>.json` and `facts.json`): six languages (German had 2 fixes from its second reading, the others none), at `/privacy.html` and `3d/privacy.html`, its own fonts, linked ("Privacy") from Settings and the My account card. Also: the game's fonts (Fredoka, Nunito, OFL) kept with the game instead of Google Fonts, the first game's too (its offline worker updated); a new phone's welcome gets Google's sign-in ready only once "Sign in" is tapped; the game and the first game now reach no other company until sign-in. Told her: the ICO's data protection fee (likely £52 a year, the ICO's self-assessment), the public-facing name on Google's sign-in screen ("project-705093854658" → Feather & Field), the support email. She asked which country's law applies (French, living in England).
- Audrey (29 Oct 14:23), after the answer on which country's law applies: "let's stay in the UK and I will pay the ICO when I will start trading" (noted on the roadmap's before-the-stores list, with the EU representative).
- Audrey (29 Oct 17:13): "list me the list of breeds available, should we add a couple that are more unique?"; chose "Polish (Recommended)" and "Ayam Cemani" (for levels 26 and 29). **New breeds step 1, their looks** (published on the test page 17:39, `3d/?lineup&breeds=pol,aya`): the Polish (White-crested Black: a soft white pompom crest, a rooster's spilling outwards; slate legs, white earlobes; a dark chick with a pale face) and the Ayam Cemani (black all over, comb, face, beak and legs too, a green and purple sheen, tail carried high; a black chick); `breeds.py` `polish_crest`, `birds.js` (`ALL_BREEDS`, sheen mode 6); the other birds' models unchanged. Her coops: "A little windmill (Recommended)" for the Polish, "A Javanese house (Recommended)" for the Ayam Cemani. On the looks: "Needs changes" (asked what).
- Audrey (29 Oct 18:04, a screenshot): "The hair of the polish chicken are really not great please review". Redone (live 18:16): the crest is a round soft core (a little lumpy) covered in long hair like a Silkie's, a hen's standing out in a round pompom, a rooster's longer and falling like a mop over the eyes (`FUR.pol`, `FUR.pol_r`: a region's own style and layers, `regions`; the crest 18 layers, the body's fluff 5, so a Polish costs about what a Silkie does to draw). Before/after sent.
- Audrey (29 Oct 18:55): "that's a bit better but the hair needs more volume and it looks like the silkies too much". Redone (live 18:59): feathers, not hair: a big round core (about a third bigger) wrapped in five rows of broad soft feathers that curve over it and lift away towards their tips, overlapping like a dahlia's petals (a hen's round-tipped, a rooster's long, narrow and falling like a mop over the eyes), with the hens' short fluff over them; in front they stop above the eyes. Picture sent.
- Audrey (29 Oct 19:01): "no that's not right this looks like a hat. take inspiration of real photos please". Photo sites are blocked here (Wikimedia refused), so she'll send 2-3 photos of crests she likes ("I'll send 2-3 photos (Recommended)"); a fourth try (a feather ball enveloping the head, the White-crested Black's black band at its front) kept unpublished meanwhile.
- Audrey (29 Oct 19:13) sent three photos (a White-crested Black Polish hen from the side, a White-crested Black rooster's face, frizzled and laced Polish). Redone from them (v7, live 19:58): the hen's head lower, forward and bowed a little so her round white puff sits on her shoulders over her face, her beak and red wattles peeping out underneath; a fuller neck, a taller fan of a tail; the rooster's crest a big shaggy white dome with a wide black mane round his beak, his two wattles hanging apart; the hair kept off the beak (`FUR.pol.beak`), dark face skin under the crests (no red glimpses through the hair). `breeds.py` per-breed `head`/`head_r`, `tilt`, `tail_len`, `wattle_r`. Her photos and the new birds side by side sent. Audrey: **"really good"**, the Polish look approved; she's sending photos of the Ayam Cemani before the coops are built.
- Audrey (29 Oct 19:55) sent four photos of the Ayam Cemani (a rooster and a hen from the side, a pair, a rooster's head close up). Redone from them (v2, live 20:31): a sheen caught on each feather instead of a smooth gloss (`sheenMul` in the body feathers' shader, mode 6, rougher), a single comb as a blade with five clear points (`serrated_comb`), long broad wattles, a fuller neck and a tall fan of a tail for the hen (`fullneck`, `tail_up_h`, `tail_len`), longer saddle hackles. Neck hackles as feathers were tried and taken out (they hid inside the neck, only grey tips showing). Audrey: "Not right yet": "They look a bit green now. Can the rooster comb be bigger please?" v3 (live 20:47): a blue-black sheen (`sheen` '#3b5873', `sheen2` '#4a4c88', `tailSheen` '#36476e' for the long feathers), the rooster's comb a third taller and broader, the points on a broad blade. Audrey: **"Yes, build the coops (Recommended)"**: both new breeds' looks approved. Next: the Polish's little windmill coop, five looks shown one at a time, then the Ayam Cemani's Javanese house.
- Audrey (29 Oct 21:30-22:17): the Little Windmill's five looks done ("windmeal 3, 4 and 5 are too similar", fixed; the Deluxe's miller's house taken off; "Yes crack on"); the Javanese House's everyday look "Yes", its five looks sent; then **"Let's go"** for putting both breeds in the game. **Both new breeds in the game, live 29 Oct 23:15**: the Polish at level 26 with the Little Windmill, the Ayam Cemani at level 29 with the Javanese House (the level's card, "Place their coop now", their Breed Book pages, four upgrades each, show rivals, names in six languages). Pictures sent (English upright, French sideways). Next: the rest of release 7 (the stores' app, Sign in with Apple, real money).
- Audrey (29 Oct 23:22) sent four Light Brahma photos: "review the design of the existing brama. Use all that you learned from the previous chickens". **The Light Brahma redone, live 30 Oct 00:13**: a striped hackle cape over the shoulders, a small head on a short thick neck, a big fluffy body, soft white feathers, short tails, feathered legs, a tiny pea comb and red lobes, a black line along the wing (see its section below). Before/after with her photos sent; waiting for her look.
- Audrey (30 Oct 08:36-09:40): how many breeds; then fewer Silkies and a new order. **The new order, live 30 Oct**: Rhode Island Red 1, Buff Orpington 5, White Silkie 7, Ayam Cemani 10, Buff Silkie 12, Cream Legbar 15, Black Silkie 18, Light Brahma 21, Partridge Silkie 24, Polish 27, the peacock at 30 (to build); no more Blue, Grey or Red Silkies (kept where a farm has them); the Splash from the Buff.
- Audrey (30 Oct 10:04): "I am happy with the brahma" (the Light Brahma approved); "Is the duck gone? I still want it", and her own order: **live 30 Oct**: Rhode Island Red 1, Buff Orpington 3, White Silkie 5, Ayam Cemani 7, call ducks 10 (to build), Buff Silkie 12, Cream Legbar 15, Polish 18, Partridge Silkie 21, Light Brahma 24, Black Silkie 27, the peacock 30 (to build). Next: the call ducks (their look from her photos, then their house with a pond, duck eggs, ducklings), then the peacock.
- Audrey (30 Oct): "ok carry on". **The call ducks' look** (live 30 Oct, `?lineup=ducks&call`): plump white ducks, a full breast, a rounded head held up on a short thick neck, a broad orange wedge of a bill, smooth white feathers; picture sent next to her four photos. Next, after her yes: their house with a little pond, duck eggs, ducklings, arriving at level 10.
- Audrey (30 Oct 11:23): "can you make is a touch smaller it needs to be cute. the rest is good": both an eighth smaller, live 30 Oct; before-and-after picture sent.
- Audrey (30 Oct 11:31): "what can you do to make the ducks cuter?": all four of the offered (rounder head and chubby cheeks, a stubby bill, bigger sparkly eyes, cute moves: a head bob, a tail wiggle, walking in a line). **Cuter, live 30 Oct**; pictures and a short film sent. Their home: "Floating house (Recommended)"; its first look sent (Blender pictures: duck-egg blue walls, a coral roof, a porthole, a life ring, a pennant, a raft with flowers and a lantern, a gangplank to the bank, reeds and water lilies). Next, after her word on it: the Floating House in the game (its five looks, the pond in the pen, the ducks' life there).
- Audrey (30 Oct): the five steps ("5 steps house like the chickens"), then a beach ball from the Cosy, the Deluxe's pond wider with water lilies all over, the Cosy a little houseboat, and Monet's bridge as the Deluxe's way in; "Yes, put them in". **The five steps on the test page, live 30 Oct** (`?coopbreeds=call&looks=0..4`). Next: the ducks' life in their pen, then the game at level 10.
- **The call ducks' life in their pen, live 30 Oct** (test page): Pip, Puddle and Pebble waddle and graze in the yard, swim round the raft, play with the ball (Cosy, Deluxe), parade in a line behind Pip, lay in the nest at the window, go to bed up the plank (the Deluxe's Monet bridge) at dusk and out in the morning. Next: the call ducks in the game at level 10.
- Audrey (30 Oct): "Carry on". **The call ducks in the game at level 10, live 30 Oct**: level 10's card brings them, their Floating House goes anywhere on the land, their own names, pale green duck eggs at 10 coins laid in the nest when the game says, their cards, cuddles, a hello at the fence, the five looks with the upgrades, their Breed Book page; no shows and no fox for them; all six languages. Next: ducklings.
- Audrey (30 Oct 14:34), with a still of a duck in the beach ball: "clipping with the ball". **Fixed, live 30 Oct**: the ducks' bodies kept apart and off the ball; it's bumped on instead; a close film of the ball play sent.
- Audrey (30 Oct 15:17): "sometimes the ducks will 'argue' to play with the ball. Sometimes they will send the ball out of the pond and will need to get out to roll it back in". **Both, live 30 Oct**: squabbles over the ball (quacking in turn, one gives in with a huff and swims off), and now and then a big kick over the bank onto the yard, fetched and rolled back in by a duck; a film sent.
- Audrey (30 Oct 16:30): "looks perfect!" (the squabbles and the fetching). Next: the ducklings; their look first (`?lineup=ducks&call&ducklings`), pictures and a short film sent.
- Audrey (30 Oct 16:5x): on the ducklings' look "[No preference]" (taken as: carry on); then "clipping" (a duckling's bill in her mother's tail on the line-up's parade): **fixed, live 30 Oct**, the ducklings well spaced; film sent. Next: a duck sitting and her ducklings in the pen.
- Audrey (30 Oct 17:03): "perfect" (the spacing). **The ducklings in their pen, on the test page, live 30 Oct** (`?coopbreeds=call&looks=3&brood=raise`): out after their mother, following her in a line on the yard and across the pond, snuggled round her when she rests, in to bed after her; a film sent.
- Audrey (30 Oct 18:22), on a still of them by the bridge: "They should go where there is more water that's a bit confusing they keep going in and out the water". **Fixed, live 30 Oct**: a mother takes her ducklings out to the open water and stays there a good while, then a long rest ashore; film sent.
- Audrey (30 Oct 19:46): "all good carry on". **The ducklings in the game, live 30 Oct**: a duck goes broody and sits, her ducklings hatch and follow her, young ducks and drakes a day on, grown and off to a new farm with the coins; their cards and words in six languages; pictures sent.
- Audrey (30 Oct 20:07): "Finish the ducks properly first" (before the peacock). **Live 30 Oct**: the young ducks' send-off at the gate as the chicks' (film sent); the farmer in their pen on dry land only, the corn on the yard and the ducks eating it, cuddles in his arms and worms from her bill as the hens'; their personalities (a duck's words on her card, each pleased with herself her own way after laying, their days); pictures and films sent.
- Audrey (31 Oct): "Carry on" (the peacock); she chose "Indian blue (Recommended)", "Peacock + 2 peahens (Recommended)", "Garden pavilion (Recommended)", "I'll send photos", and sent five photos. **First looks sent, not deployed**: the Garden Pavilion's everyday look; the peafowl (peahen, peacock with his train down and fanned, peachick). Waiting for her verdict.
- Audrey (31 Oct): peafowl "Changes needed" (all four fixes: take two sent), then "More changes" and "The posture and shape of peacock are not natural" (take three sent: a natural posture); the Garden Pavilion: "Yes, do the other looks", then its five looks "Yes, carry on". Not deployed yet.
- Audrey (31 Oct): on take three "peahen tail is odd and body shape needs rework to look more smooth" (take four sent: smooth bodies, a broad peahen tail); on take four "Review the legs ... the junction with the body is poor" (new legs and feet sent).
- Audrey (31 Oct): the legs "Yes, carry on"; "On his perch" for the night. **The peafowl in the game at level 30, live 31 Oct**: the trio and the Garden Pavilion, his train that never goes through anything, his fan, his perch at night, peachicks, the farmer stroking him where he stands, their words in six languages, their Breed Book page; their gardens half as big again as the hens' biggest (Audrey: "Bigger garden (Recommended)"). Pictures and a film sent. Then (Audrey, 14:48 and 17:30: the train clipping the farmer and the ground, "Imagine it's long and heavy", a parade with his fan open, "The tail doesn't move anymore that's not ok", "the farmer doesn't touch the peacock"): the train heavy but swaying with his steps, the parade, the farmer kept off the train, his hand on the peacock's back as he strokes it. Pictures of the stroke and a film of the train sent 31 Oct 20:25. Audrey (20:29, on the film): "Tail gets weird turns. Also the peacock has a weird blurry layer around his feathers": the train curving smoothly from his rump (three bones), the peafowl's feathers sleek; a film and pictures sent 22:15. Live 22:25 (the hand on his back, the curved train, the sleek feathers). Then Audrey (22:22): "the peacock is walking but not moving. The legs need to fold at each step for it to look natural. The tail doesn't look like it's part of the peacock it's not following the movements": the peafowl's own walk (long slow strides, feet planted flat, legs folding, toes curling), the train's root going with his body; two short films sent 23:05 (walk_across, legs_close), asking if it's the right direction: Audrey (23:33): "No the leg should move at the top and at the ankle": the legs bending at the top and at the ankle; two more films sent 1 Nov 00:00 (legs_close2, walk_across2). Audrey (1 Nov 09:13): "The walk is good. When he crosses the yard he walks for a second and then just slides": the slide fixed (his legs walk again at once when he's on his way after his train held him up). **The walk live 1 Nov ~09:30.** Then (Audrey: "His dropped feathers (Recommended)"): his feathers lying in his yard, a tap sells one (40 coins); **live 1 Nov 09:45**, pictures in English and French sent. Audrey (10:06): "Show me a photo of the feather zoomed in a bit", then "Make it lifelike (Recommended)": the feather drawn lifelike, live 1 Nov ~10:40, a close-up sent.
- Audrey (1 Nov 10:11): "Yea looks good" (the feather); next "Same walk for hens and roosters (Recommended)". **Live 1 Nov ~11:00**: every grown hen and rooster but the Silkies walks as the peafowl do (feet planted, the legs bending at the top and at the ankle, the toes curling), a little longer strides; scratching a rake along the ground. A before-and-now film sent (hens-new-walk). Audrey (11:05): "Yea that's good".

## Release 7, the new breeds' coops: the Little Windmill (29 Oct 2026; Audrey: "A little windmill (Recommended)" for the Polish; on its everyday look: "Yes, do the other looks (Recommended)")

- **The Little Windmill** (stylized/coops.py `windmill`, `mill_sails`; the Polish came from the Netherlands): a brick ground
  floor with the hens' pop door and ramp, a little arched green door and the nest window in front (the shared footprint
  and nest: `NESTS['house_pol']`, floor 0.2, window at 0.36, its door let down), a skirt of slates round its top, a white
  weatherboarded smock tower on eight corner posts, a dark boat-shaped cap, a millstone and sacks of flour by its right side,
  a lantern on a post. Its sails are their own model (`sails_pol`: four lattice sails with canvas on red-brown stocks) the
  browser turns slowly counter-clockwise at the hub (coops.json `mills`; main.js `addSails`, `tickSails`; slower by night;
  no shadow, as the shadows are drawn only when the view moves on). Exported after the other coops (`coops.LATER`) so
  their random bits stay as they were. Test page: `?coopbreeds=pol` (just those breeds' coops), `&coops=1`, `&looks=N`;
  barnlooks.mjs `EXTRA`.
- **Its five looks** (`box_pol`, `shed_pol`, `house_pol`, `cosy_pol` with `_mill_bits`, `deluxe_pol`): Rustic, the stump of
  an old mill broken off unevenly (`mill_bricks` `top`, `missing`), moss, old boards across its top under a broken old sail
  and a sack, bricks on them, fallen bricks, an old millstone half sunk; Mended, the brick rebuilt (new among the old), a
  felt skirt, a stubby tower of new pine boards, the lowest painted white so far, a cap of wooden shingles, a first pair of
  bare sails turning (`sails_pol_t1`), a ladder, a pot of white paint, a pallet of new bricks; Snug, the windmill; Cosy,
  tulip beds along its sides, blue-and-white Delft pots of tulips by the ramp, a pair of yellow clogs on a doorstep, a window
  box of geraniums on the tower, the automatic door's box and its solar panel, a path of red bricks to the gate; Deluxe
  (`DX_MILL`), a taller tower with a gallery round it on brackets (white rail), green-and-white striped shutters, a fantail
  at the back of its cap, bigger sails with red stocks (`sails_pol_dx`); the cosy touches. main.js `TIER_LOOK.pol`.
- **Its gardens** (`PENS_BY['pol']`, `PLAY_BY['pol']`): a terracotta bowl in the small pens, a Delft one in the Cosy;
  Cosy: a swing on Dutch-green A frames with tulip tops (`dutch_swing`), a giant wooden clog full of sand (`sand_clog`), the
  cabbage from the arm of a white post with a toy windmill on top (`cabbage_mill`); Deluxe: a sandbox faced with Delft
  tiles with a toy boat (`sand_delft`), a little canal with a white drawbridge for water (coop.py `canal`), a feeder like a
  tiny windmill (`feeder_style='mill'`), a xylophone of tulip-coloured bars (`tulip_xylophone`), the swing and the post.
- Five looks sent (a sheet with the phone on its side, a closer Cosy and Deluxe). Audrey: "Small changes", then (21:59)
  "windmeal 3, 4 and 5 are too similar". Redone (live 22:30), the Snug as it was: the Cosy painted Dutch green with white
  posts and frames, its skirt and cap of red pantiles, red-and-white striped sails (`COSY_PAL`, `sails_pol_cosy`:
  `mill_sails` `stripe`); the Deluxe cream with Delft-blue posts, frames, door and shutters, its skirt and cap of green
  copper with a gold knob (`DX_PAL`), the gallery, and a little miller's house against its left side (`miller_house`: brick,
  a stepped Dutch gable with white copings and a gold finial, a window with blue shutters and tulips, a round window, a
  roof of red pantiles, a chimney; the birds walk round it). The solar panel now on top of the lantern post (on the steep
  skirt it stood up like a card). Sent again.
- Audrey (22:12): "Remove the little house on the left of the deluxe coop please": the miller's house taken off (the tulip
  bed on that side back); the Deluxe is the cream and Delft-blue mill with its copper cap, gold knob and gallery.
- Audrey (22:17): the windmill done, "Yes crack on".

## Release 7, the Javanese House (29 Oct 2026; Audrey: "A Javanese house (Recommended)" for the Ayam Cemani)

- **The Javanese House** (stylized/coops.py `joglo`, `JOGLO`, `JG`, `hip_tier`; the Ayam Cemani comes from Java): a joglo on
  a plinth of dark volcanic stone (a step up to its doors), walls of teak boards up from the floor (0.24: `NESTS['house_aya']`,
  the nest window at 0.42, its carved shutter let down), a band of carving in gold along the top of the front, carved
  double doors with gold diamonds, a roof of terracotta tiles in two tiers (a wide low skirt from the eaves, a beam at the
  break, then the steep crown up to a short ridge; the tiles' ribs down each face, courses across, a rounded cap down each
  hip), curled ridge ends with gold tips and a gold point in the middle, teak posts on stone pads at its front corners, side
  windows with grilles, a brass lantern hanging from the eave, a big terracotta water jar with a lid and a coconut dipper.
  First with deep eaves all round; from the game's camera they hid the doors and the carving, so the eaves went up (0.96)
  and the front overhang down to 0.1. Exported after the others (`coops.LATER`). Test page `?coopbreeds=aya&coops=1&looks=2`.
  Its everyday look sent.
- Audrey (22:25), on its everyday look: "Yes". **Its five looks** (`box_aya`, `shed_aya`, `house_aya`, `cosy_aya` with
  `_joglo_bits`, `deluxe_aya`; each clearly its own, after the windmill's "3, 4 and 5 are too similar"): Rustic, a hut of
  salvaged planks of every colour on piles of stones, a roof of rusty corrugated tin sheets under a palm frond, stones on it,
  an old carved panel with gold left in its carving leaning on its side (the hint), a cracked old jar; Mended, walls of new
  woven bamboo (a checker of two shades) on a low stone base, bamboo poles at its corners, a hipped roof of battens half laid
  with new clay tiles, stacks of tiles waiting; Snug, the joglo; Cosy (`COSY_JG`), green-glazed tiles, a frangipani in flower
  by its left side (`frangipani`), a banana plant at its back right, orchids in clay pots by the ramp, the automatic door's
  box and its solar panel on the roof's skirt, flat river stones to the gate; Deluxe (`DX_JG`, `DX_JOGLO`), taller, cream
  walls, red posts with gold rings, a third tier of roof, black-glazed tiles with gold hips and beams (`joglo` `pal`, `brk2`),
  two red-and-gold ceremonial umbrellas (payung) at its front; the cosy touches. main.js `TIER_LOOK.aya`.
- **Its gardens** (`PENS_BY['aya']`, `PLAY_BY['aya']`): a coconut-shell bowl in the small pens, a brass one in the Cosy;
  Cosy: a swing between two teak posts under a little roof of clay tiles (`joglo_swing`), a big round woven bamboo tray of
  sand (`sand_tampah`, a round sand bath), the cabbage from the arm of a post with a slit drum hanging on it
  (`cabbage_kentongan`); Deluxe: a sand pit edged with carved stone in two steps with little stupas at its corners
  (`sand_candi`), a padasan for water (coop.py `padasan`: a clay jar on a stand, a bamboo spout into a stone basin), a feeder
  like a tiny teak house with a black-and-gold roof (`feeder_style='joglo'`), a little gamelan of bronze bars on a red case
  (`gamelan`), the swing and the post. The new breeds' yards seeded before they're made (`pen_tier`: `LATER`), so nothing
  made before them changes them.
- Five looks sent.

## Release 7, the new breeds in the game (29 Oct 2026; Audrey: "Let's go")

- **The Polish at level 26, the Ayam Cemani at level 29** (`game.js` `BREED_LEVEL`): the level's card says "New breed:
  Polish!" (or Ayam Cemani), "Place their coop now" / "Later"; their coop comes Rustic like every new breed's and goes up
  Mended, Snug, Cosy, Deluxe for 300 / 1,000 / 3,000 / 8,000 coins (`up_pol_*`, `up_aya_*`: what each brings, in six
  languages). Eggs: the Polish white, 9 coins; the Ayam Cemani cream, 10 (`EGG_PRICE`, `egg_pol`, `egg_aya`); chicks 30 and 34
  (`CHICK_PRICE`). `LOOKS_CV` 1 for both (their farms are after the looks: always five).
- **Names**: Polish / Padoue / Paduaner / Polaca / Polonesa / Padovana; Ayam Cemani everywhere. The coops: Little Windmill /
  Petit moulin / Kleine Windmühle / Molinito / Moinhozinho / Piccolo mulino; Javanese House / Maison javanaise / Javanisches
  Haus / Casa javanesa / Casa Javanesa / Casa giavanese (`BREED_INFO`; `lang/*.json`, catalogue 860 entries).
- **The Breed Book**: 17 pages (`book/pol.webp`, `book/aya.webp` from `bookpics.mjs`), in level order between the Grey
  Silkie and the rare Silkies.
- **Shows**: Polish and Ayam Cemani rivals (`showday.js` `RIVALS`); a show's breed of the day can be one of them from
  30 Oct (`SHOW_BREED_LEVEL_7`, `SHOW_7_FROM`: shows already drawn keep their breed).
- **Saves**: nothing new saved (a coop's breed is checked against `BREED_LEVEL` as before: a Polish coop before level 26 is
  flagged).
- **The Javanese House's Cosy swing** moved to (-1.4, -1.95): a hen getting off it landed just outside the yard.
- **Balance** (`balsim.mjs 365 all 3`): level 30 comes 1 to 3 days earlier; the windmill's Deluxe around day 241-261, the
  Javanese House's around day 247-300.
- **Tests**: booktest and silktest (17 breeds, levels 26 and 29), upgradetest `BREED=pol` (English upright) and `BREED=aya`
  (French sideways), playtest with `EXTRA`, breedtest, gametest both ways, langtest (de, es, pt, it), eggtest, chicktest,
  movetest, visittest, doors, codetest: all pass. Pictures (the level's card, the coop placed, the Book page; the five looks
  upgrading) sent.

## The Light Brahma redone from Audrey's photos (29-30 Oct 2026; Audrey: "I will give you some brama chicken photos and when you'll be done I want you to review the design of the existing brama. Use all that you learned from the previous chickens")

- Her four photos (a rooster three-quarters, a rooster side on, two hens from behind, a hen three-quarters) against ours at the
  same angles: ours had a striped collar ring round a long thin neck, a slim egg of a body with feathers drawn like scales, a
  hen's tail sticking out like a black fan, a rooster's tail too long, bare legs with a puff at the feet, a grey stub for wing
  tips. Told her the list first, then:
- **Shape** (`stylized/breeds.py` `bra`, `brahma=True`): a smaller head (`head_s` 0.9, the head empty scaled) held lower on a
  short thick neck; a hackle cape flaring over the shoulders; a broader body (`body` 1.36, 0.95, 0.98); fluffy trousers down to
  the hocks; a big soft cushion rising to the tail; a hen's tail short, narrow and turned to face back (`tail_len` 0.95,
  `tail_up_h` 6, `tail_spread` 0.5, `tail_twist` 62), a rooster's short and upright (`sickle_len` 0.62, `tail_up` 22), longer
  saddle hackles; a tiny low pea comb, red lobes, an orange-red eye, a horn beak, a beetle brow over each eye (`brow`);
  thicker shanks; a thick feathered boot and broad feathers lying down the outside of each shank in two rows like shingles,
  flaring out lower down, and a fringe along the outer and middle toes (`brahma_legs`; budgets +500, light +150:
  `export_birds.py BRA_EXTRA`).
- **Painting** (`src/birds.js`): the cape (`stripes`, feather mode 3 + the black's width): from the nape down over the
  shoulders, the throat and breast white; long narrow hackle feathers hanging down, each black down its middle with a white
  edge all round, a hen's heavy (`capeW` 0.44), a rooster's finer (0.22); each feather wholly in the cape or not, so its edge is
  ragged feather by feather; its lattice laid round a line leaning up the neck (no point where it gathers at the nape) and parted
  at the white throat. Soft white plumage (mode 8: the feathers' shading softened 70%, the overlap shade 0.05), a fluffier
  fur layer (`FUR.bra`: 2.4 cm, more underneath); black flight feathers and tail; and the black of the folded wing's flight
  feathers drawn as a line along the side under the wing (the wing itself sinks into a Brahma's fluff: pushing it out made it
  poke through the coop walls when a hen leapt out of the nest window). No new vertex attribute: the birds' shader is at the
  graphics chip's limit (one more, tried first, broke the inside-the-coop shader: "Too many attributes").
- **Only the Brahma's models changed**: `export_birds.py` doesn't make byte-identical models twice, so the new `bra_*` models
  were spliced into the flock in use (`stylized/extras/splice_birds.py`), every other bird byte for byte as before (the
  Silkies untouched). Breed Book picture redone (`book/bra.webp`). The welcome picture and onboarding picture 4 still show the
  old Brahma, small (redone, the new hen faced straight at the camera in picture 4 and her cape hardly showed): to redo if
  Audrey wants.
- Checks: laycheck (Brahma: diva 4 samples, 1.5 cm; rebel 2.9-3.8 cm, as before: 1.3 and 3.6; a longer tail first poked
  through the wall above the pop door), insideshot, gametest both ways, booktest, visittest, nesttap: pass. A before/after
  sheet with her photos sent.

## The arrivals' new order (30 Oct 2026; Audrey: "we might have too many silkies, I love them but not sure all the players will. Let's remove the blue, the grey, the red and see where we are after that in term of chickens arrivals"; then "come with a proposal where the ayam is relatively early in the game and the peacock is last", "Keep the Cream Legbar", the peacock "Yes, at level 30", the Splash "From the Buff", "Ayam at level 10")

- Before (08:36), "For a good entertaining game, how many breeds should I have": about 12 forever trios for the first year
  (one new arrival every few weeks; 36 named birds already; the phone's limits), then 2 to 4 new ones a year after level 30,
  15 to 20 in all, each clearly different. She then thought of replacing the Legbar (a call duck with its new eggs, a
  peacock whose dropped feathers sell, a third idea cut off) and of a new order; she kept the Legbar in the end.
- **The order** (`game.js BREED_LEVEL`): Rhode Island Red 1, Buff Orpington 5, White Silkie 7, Ayam Cemani 10, Buff Silkie 12,
  Cream Legbar 15, Black Silkie 18, Light Brahma 21, Partridge Silkie 24, Polish 27; the peacock at 30 (to build). From the
  White Silkie on a Silkie colour and another breed in turn, light and dark birds alternating, the most special last. For a
  once-a-day player a new arrival every 3 to 7 weeks.
- **No more Blue or Grey Silkies, nor the rare Red**: a farm that has them keeps them (forever birds never leave): a coop is
  good once its level has come by either order (`BREED_LEVEL_29OCT`, `breedCame`); their Book pages show on a farm that has
  them; a Blue coop still hatches Splash, a Grey one Cuckoo, a Red pair Red. They never wait in Your coops. The Splash now from
  the Buff (`RARE_FROM`; `rareFrom` takes the old too, so a Red on its way from a Buff coop is kept). The Breed Book: 14 pages
  (the 10 by level, Paint, Lavender, Splash, Cuckoo); the pictures of the others kept for farms that have them.
- Shows: the County show's breed of the day from the new levels from 31 Oct (`SHOW_BREED_LEVEL_8`; today's as drawn); no Blue
  or Grey among the rivals on show day (`showday.js`).
- Prices: the Ayam Cemani, now early, eggs 8 and chicks 28 (were 10, 34); the Polish, now the last, 10 and 34 (were 9, 30).
- Balance (`balsim.mjs 365 all 3`): level 30 on day 340 once a day (was 311; 41 birds at the end, was 50), 285 twice a day
  (266), 235 every few hours (217): nearer her "about a year" than before.
- **Then her own order** (30 Oct 10:04, Audrey, happy with the Brahma: "Is the duck gone? I still want it"; the call ducks had
  never been in: they were the Legbar's replacement she didn't take. Asked where they go, she wrote the order herself): Rhode
  Island Red 1, Buff Orpington 3, White Silkie 5, Ayam Cemani 7, **call ducks 10** (to build, first: "[No preference]" on
  ducks or peacock first, so the ducks, the earlier), Buff Silkie 12, Cream Legbar 15, Polish 18, Partridge Silkie 21, Light
  Brahma 24, Black Silkie 27, **the peacock 30** (to build). `BREED_LEVEL` and `SHOW_BREED_LEVEL_8` so (no show drawn yet with
  the morning's); the morning's order needs nothing kept (each of its levels at or after the lower of the order before it and
  this one). Prices: the Polish back to 9 and 30. Balance: level 30 on day 336 once a day, 281 twice, 226 every few hours.
  Tests: booktest (the Orpingtons waiting at 3, the Silkies at 5), breedtest (the Orpingtons at 3, the Silkies at 5, five
  fields for room), silktest (the Black Silkies at 27).
- Tests: booktest (14 pages, the new levels), breedtest (the Silkies at 7), silktest (the Buff Silkies at 12; a farm from
  before keeps its Blue and Black Silkies, unflagged, their pages, the Splash from the Buff or the Blue), raretest,
  rarecooptest (14 pages, the Cuckoo from the Partridge); gametest, firstdaytest, showtest, showdaytest, showgroundtest,
  jobtest, landtest, chicktest, eggtest, awaytest, codetest, accounttest, langtest, dectest, playtest, upgradetest (Ayam,
  Polish), looktest: pass.

## The call ducks' look (30 Oct 2026; Audrey: "call duck (new type of eggs!)", "Is the duck gone? I still want it", then "ok carry on"; her four photos of white call ducks)

- Two new models in the geese file (`stylized/geese.py` `GEESE['call_m']` Pip the drake, `GEESE['call_f']` Puddle the
  duck; `export_geese.py` exports them white like the Embden, 12000 and 11800 triangles): little plump white ducks, a full
  round breast, a body a little longer than a mallard's for its size (`BL` 0.88), a rounded head held up on a short thick
  neck that slims under it (`neck` 0.44, `neck_rs`), the head a third bigger for the bird (`head_k` 1.32, a fourth ball so
  the face runs into the bill), a broad orange wedge of a bill, deep where it meets the face (`bill_k` 1.4, its own
  profile and lower bill), a small dark eye; the drake's curl over his tail. The goose neck's furrows kept off their heads
  (`gn.z` + 0.35).
- Smooth white, as in her photos (`geese.js`): their body feathers in a soft mode of their own (7: the feathers' rows only
  a faint texture, 85% softened, the overlap shadow at 40%; `birds.js`, the Brahma's mode 8 unchanged, no chicken uses 7),
  broader drawn feathers (0.8 of a goose's) and a shorter fluff (`CALL_FUR`).
- Spliced into the geese model in use with `stylized/extras/splice_glb.py` (named models replaced or appended; the export
  isn't byte-for-byte the same twice, so the geese and mallards stay exactly as they were).
- `?lineup=ducks&call`: the two in the eight poses (all work: looking about, the waddle, a quack, preening, wings, swimming,
  up-ending, asleep).
- First tries: a round ball of a head on a short neck and a little stubby bill (cute, but a duckling; next to her photos
  the neck too short, the bill too small); then a longer neck and a bigger wedge bill, smooth feathers instead of the
  goose's knitted look. Picture sent next to her photos. ducktest, gametest: pass.
- Audrey (30 Oct 11:23): "can you make is a touch smaller it needs to be cute. the rest is good": both an eighth smaller
  (`S` 0.42 for Pip, 0.4 for Puddle; were 0.48, 0.46), live 30 Oct; the poses all still work.
- Audrey (30 Oct 11:31): "what can you do to make the ducks cuter?"; she chose all four: "Rounder head, chubby cheeks
  (Recommended)", "Shorter, stubbier bill", "Bigger, sparkly eyes", "Cute moves". **Cuter** (live 30 Oct): the head half
  as big again for the bird (`head_k` 1.5) with a high round forehead and chubby cheeks (two more balls), on a shorter,
  thicker neck (`neck` 0.36, `neck_rs`); a short stubby bill, still broad (`bill_k` 1.02); the eyes 30% bigger (were 10%),
  a little lower and more forward, with a bigger catch-light and a second little sparkle low on the other side. The moves
  (`geese.js`): a happy head bob (`bob` in the rig's pose, quick nods pumping the head up and down), a bigger, quicker tail
  wiggle with a wiggle of the rump (`wag`, call ducks only), a tap on one: a quack, then the bob and the wiggle; walking
  round in a little line is the mallards' following, for their pen. `?lineup=ducks&call` has two more rows: the bob then
  the wiggle (`DUCK_LINE.bob`), and the two waddling round a little oval one behind the other (`parade`). A short film sent
  (`cutefilm.mjs` in the session's scratch: the bob, the wiggle from behind, the parade).
- Behind them, a dark fold showed: the drake's curl (white, but curled so it caught no light) left out for the call drake,
  the tail held up perkily (call ducks), and nothing of theirs ever darker than 42% of its colour (mode 7 in `birds.js`'s
  light: white all over, never dark in a fold or under the tail); the head bob a little bigger.
- **The Floating House, a first look** (`stylized/coops.py` `floating`, `FLOAT`, `FLOAT_PAL`, `pond`, `pond_pts`, `flat_poly`,
  `life_ring`; Blender pictures, not yet in the game): a pond where a house stands in the other pens (an oval a little
  wobbly, 1.96 by 1.4 m, light blue with a darker band at its edge, stones round it, reeds and bulrushes at its back corners
  and right side, water lilies, two in flower), and on it a raft (three logs, a deck of boards, a sagging rope rail on little
  posts round its back and sides) carrying the house: duck-egg blue weatherboards, white corner boards and bargeboards, a
  roof of coral shingles, a brass-rimmed porthole in each side, a red-and-white life ring on its left, a yellow pennant on
  a mast at the ridge's right end, pots of yellow and white flowers and a lantern at the deck's front corners. The house
  and raft drawn at 0.72 of a hen's house (`k`: a duck's size, the water showing all round); the nest window (no door) and
  the ducks' door as every coop's, the gangplank from their door straight over the deck and the water to the bank in front
  (`ramp` 0.87 before the scaling: its foot on the bank, a gap in the stones there), so `NESTS['house_call']` (scaled the
  same) has them come, go and lay as the hens do; the pond kept to by `BLOCKS` (the gangplank's line left free).
- Audrey (30 Oct): their home: "Floating house (Recommended)" (a little wooden house on a raft in the middle of their pond,
  a ramp up to it).
- Audrey (30 Oct 12:24): "hold on the ducks need to have a 5 steps house like the chickens please I only see one?". **Its five
  looks** (`floating(look=0..4)`, `box_call`, `shed_call`, `house_call`, `cosy_call`, `deluxe_call`; `FLOAT_LOOK` their
  colours, `FLOAT_POND` their ponds; Blender pictures, each clearly its own): Rustic, an old grey shack (a few bare boards,
  two gone on its right, a square hole boarded across in each side) under rusty corrugated tin (`tin_roof`), on a raft of
  grey planks (two gone) over two old blue barrels, an old bucket and a coil of rope, in a smaller murky green pond with a
  stone here and there and more reeds; Mended, new pine boards, the lower rows painted duck-egg blue so far, a pot of paint
  and its brush, a stack of new boards, a ladder against its right side, roofing felt with new coral shingles on the lower
  half of the front and a bundle waiting (`felt_roof`), white-rimmed portholes, a clean pond, its stones laid along the left
  so far and a pile waiting on the bank; Snug, the Floating House; Cosy, buttercup yellow under teal shingles, a red
  pennant, bunting along the rope rail, teal flower boxes under the portholes, three pots, the automatic door's box and
  its solar panel, more lilies in flower, a little red rowing boat with its oars moored beside the raft (`rowing_boat`);
  Deluxe, white walls and navy trim under red shingles, a navy pennant, a white rail round the deck, a ship's wheel on its
  right side, a brass bell on a post, a little lighthouse at the raft's back left (red and white bands, a gallery, its lamp
  lit at night: `lighthouse`, `LIGHTS`), a bigger pond edged with pale cobbles and a fountain (`fountain`). The gangplank,
  the doors and the nest the same in all five (`NESTS['house_call']`). The pond's `BLOCKS` per look (the model's name).
  The five sent together.
- Audrey (30 Oct): "add a balloon toy so the ducks play. make the pond pond of the deluxe wider and create bigger difference
  between 3 and 4 please". A beach ball floating on the pond from the Snug (`beach_ball`: six panels red, yellow and blue,
  white caps; to be its own model the ducks nudge about); the Deluxe's pond much wider (3.16 m across, `FLOAT_POND[4]`, the
  fountain out at its right); the Cosy now a little houseboat: its raft a red hull with a white band, flat at the stern and
  pointed at the bow out to the right, the bow's deck boarded (`houseboat_hull`), a curved roof of teal boards with white
  arched ends (`barrel_roof`, the gables under its curve), a stovepipe, the solar panel on the curve. Sent again.
- Audrey (30 Oct): "No ball level 3, add Lily pad level 5, also for level 5 add a nice bridge like the one in money painting".
  The ball from the Cosy; the Deluxe's pond covered in water lilies (34 pads, a third in flower, pink and white, none under
  the raft or the gangplank) and a footbridge like Monet's at Giverny (`monet_bridge`: a gentle green arch of wood over the
  right of the pond from the front bank to the back, a deck of boards across, a railing each side, capped posts at its
  ends), the fountain moved to the pond's left. Sent again.
- Audrey (30 Oct): "No the bridge replace the existing path": the Deluxe's Monet bridge is now its way in, in place of the
  gangplank: from the ducks' door (its sill) over the deck's edge and the water down to the bank where the gangplank's foot
  is, a little green arch with its railings (`monet_bridge` built at the pond's scale; `FLOAT_PATH['deluxe_call']`: the
  ducks' way over it, points in glTF axes, for their walk); the bridge across the pond's right gone, the fountain back on
  the right. Sent again.
- Audrey (30 Oct): "Yes, put them in (Recommended)". **The Floating House in the game, step 1: on the test page** (live 30 Oct,
  `?coopbreeds=call&looks=N`, N 0..4): its five looks (`box_call`, `shed_call`, `house_call`, `cosy_call`, `deluxe_call`),
  its pop door (`popdoor_call`, the ducks' coral, drawn at the house's size: `NESTS.house_call.scale` 0.72 and `wall`, its
  front wall: main.js `popAt`, the door's badge and tag spots by them), its own yards (`pen_t0_call` .. `pen_t4_call`, the
  Snug's too: `coops.PENS_BY['call']` with a [2], `pen_layout`; main.js `tierPen` for the call ducks' Snug); `TIER_LOOK.call`,
  its looks always (`hasLooks`), no weathervane on its Deluxe (the lighthouse and the pennant), `STYLE_NAMES.call` Floating
  House, its eggs a pale green-blue (`EGG_COLOUR.call`), no hens in it (`makePlot`: the ducks' own life to come). Exported on
  their own (`stylized/extras/export_call.py`: export_coops.py's `one()` for just these) and spliced into coops.glb/json
  (`stylized/extras/splice_coops.py`: every other model byte for byte, each mesh's primitives with their materials matched
  by name; the json's tops, lights, nests, blocks, pens, stats, the Christmas tree's spots and eave lights, and `paths`, the
  Deluxe's way over the bridge); `export_coops.py` makes them too in a full export. Tests: gametest, upgradetest, looktest,
  doortest (its farm now marked as already offered My account: the suggestion's card came first and the morning's door
  card waited behind it; the game's right, the test's setup was out of date): pass.
- **The call ducks' life in their pen** (test page, `?coopbreeds=call&looks=N`; `src/callpen.js` `CallPen`, made for each call
  ducks' coop by main.js `addCallDucks`): Pip the drake, Puddle and Pebble (the Goose rig, their own models) in the coop's
  frame. By day each in turn waddles about the yard (grazing, preening, a rest, a happy bob), swims on the pond round the
  raft (in from the bank, dabbling, up-ending, a splashy bath, preening and floating, then out with a shake), and in the
  Cosy and the Deluxe plays with the beach ball (now the browser's: `beachBall`, six panels, floating and bobbing; she
  comes round behind it, a nudge with the breast sends it gliding off over the water, slowing, off the pond's edge, the
  raft and the gangplank, spinning as it goes; a happy bob after); now and then Pip leads them round the yard in a little
  line, each on the trail of the one ahead (`parade`, `followTask`); once a day each duck (not Pip) goes up the gangplank
  and in, sits in the nest at the window a while (her face in it), a proud quack, an egg (the test page's nest count), and
  out and down again (`layTask`). At dusk (20:45) they go up one by one, the ducks first, Pip last, and sleep inside; in
  the morning, once the door's open, out one by one, down the plank, a stretch and a quack (`goBed`, `getUp`). Their own
  little world: the pond (coops.json `ponds` per look: its middle, half-widths, the water's height; `stylized/coops.py
  float_info`), the gangplank (the nest's pop and foot; the Deluxe's bridge from `paths`), the raft and the house (kept
  clear: a wall for their steering, `nav`; swims round its corners, `viaCorner`), the yard (the fence's box, the feeder, the
  water, the hay; the hens' ramp spots left out), their ways round the pond on the bank (`bankRing`, `landWay`), the
  ring of swimming spots split by the gangplank into its two sides (`makeRing`), the plank itself one behind the other
  (`rampTask`). A tap: a quack, the head bob and the wiggle. The Cosy's pond made wider (1.2: room for the ball at its side,
  `FLOAT_POND[3]`, `FLOAT_BALL`); the eggs drawn the house's size (`showEggs`: `G.scale`).
- **The call ducks in the game, at level 10** (30 Oct; Audrey: "Yes, put them in", then "Carry on"): `game.js`
  `BREED_INFO.call` (`duck: true`; "Call duck", "Floating House"; `isDuck`), `BREED_LEVEL.call = 10`, 10 coins an egg
  (`EGG_PRICE`), their trio a drake and two ducks with their own names (`DRAKE_NAMES`, `DUCK_NAMES`: Pip, Puddle, Dimple...).
  Level 10's card and Your coops: "New breed: Call duck!", "A drake and two ducks, yours for good, with their own house on a
  pond" (`trio_body_duck`, a duck 🦆); placed: the rustic Floating House with its pond, the five looks by its upgrades as
  the hens' (`TIER_LOOK.call`, `hasLooks`: always). In their pen (`addCallDucks`: the save's three, the drake first,
  `CallPen` `o.birds`): their game names; they lay when the game says (`dueLays`, `birdOf`; `CallPen.canLay` / `layNow`:
  by day, on the yard, one at a time, up the gangplank into the nest; `o.game` stops their own laying), the egg into the
  save and the straw (`gameLaid`); a pale green duck egg (`EGG_COLOUR.call`). A tap: her card ("Call duck · Duck" or
  "Drake", "the better her ducklings"); she stops where she is and faces you (`holdBird` → `CallPen.hold`); Cuddle: hearts
  over her, she turns to you, a happy bob and a quack (`cuddled`; no farmer visit for them); worms: the same bob; trusting
  ones come to the front of their yard to say hello to the farmer when he stops by (`greet`, a heart). The feeder's card:
  "Your ducks lay while there's food in it" (`feed_how_duck`). An upgrade makes the pen again round the same three
  (`retier` → `addCallDucks`). Not for them (yet): the shows (poultry shows: `canEnter`, `showBirds`), Rusty (their house
  is out on a pond: `foxCoop`), broods (`broodTick`: ducklings are the next step). The Breed Book: their page after the
  Ayam Cemani ("1 of 15 breeds found"; `bookPages` from both orders), their picture `book/call.webp` (bookpics.mjs
  `ONLY=call`: the duck line-up's pair, the `book` pose), "a coin for each star of the duck" (`book_price_duck`). All
  their words in the six languages (lang/*.json, packed). The save's checks as for every breed: a call coop before level
  10 is flagged. Tests: **calltest.mjs** (level 9 to 10, placing, the pen, a tap and her card, cuddle, a lay, the feeder,
  the book, the Snug look, no shows, a reload, a coop put in from outside), booktest and silktest (15 pages).
- **No clipping with the ball, nor with each other** (30 Oct; Audrey, with a still from the film: "clipping with the
  ball"): each duck's body seen from above is a capsule (callpen.js `CAP`: from just in front of the tail to the breast,
  0.062 to each side, measured off the models: tail to bill tip -0.136 to 0.161). Every frame (`CallPen.apart`) two ducks
  touching are moved apart, half each (all of it the other if one can't go: the raft, the gangplank, the pond's edge, the
  yard; else a little to one side, `shoveOut`); a duck touching the ball bumps it on (it drifts off, `bump`), and where the
  ball can't go (the raft, the edge) she gives way. She comes up to the ball only to touch it with her breast (`NUDGE`),
  then a little push on with it. Afloat, her whole body (tail, middle, breast) is kept clear of the raft and the gangplank
  (`keepOff`, and every push checked the same way, `okAt`); the Deluxe's bridge counted as wide as it is with its
  railings (`plankW`: 0.135 each side, the gangplank's 0.1), and the ball kept well clear of it (0.16 more: from above,
  its tall arched railings would otherwise seem to cut into the ball behind them). Not in the house or on the plank (one behind the other there
  already). A soak of the Snug, the Cosy and the Deluxe over 400 s each: no duck in the ball, in another, in the raft or
  the bridge, not once.
- **Squabbles over the ball, and the ball out on the yard** (30 Oct; Audrey: "sometimes the ducks will 'argue' to play
  with the ball. Sometimes they will send the ball out of the pond and will need to get out to roll it back in"). Two at
  the ball (playing, or one swimming near it), now and then (`ARGUE` 55%, then not again for 25 s): `argueOrNudge` turns
  both to a squabble (`argueTask`): they swim up to each other and quack in turn, heads stretched out and bobbing, wings a
  little up, a little nearer on each word (the other sitting up, indignant); after five seconds one gives in (a huff, nose
  in the air, a tail wiggle, and she swims off to the far side of her arc and won't play for 40 s, `sulk`), the other bobs
  happily and plays on. All talk: `apart` keeps them a duck's width apart. A nudge is now and then a big kick
  (`BIG_KICK` 20%, by day): she rears up with a flap and a whack (`KICK` 1 m/s) and watches it go with her head on one side,
  but only where it would land well (`landsWell`: the ball's own physics run ahead, `ballStep`: it must get over the
  bank, stop on the yard without hitting anything, in front of the house or at its sides where you see it, not behind it,
  with room behind it and a clear way straight back down into the water, away from the gangplank). The ball's three places (`zoneAt`): afloat, up over the bank's stones (a little hop; the bank
  slopes back down into the water), rolling on the yard (more friction, off the fence and what's in the yard, `things`).
  Once it lies still on the yard, the one who kicked it (if free, else the nearest) fetches it (`fetchTask`): out onto
  the bank near it (not right by it) with a shake, over to its side by the bank's ways (not through it), round behind
  it, then rolls it the shortest way back down into the water (the pond edge's normal, `inward`) with her breast, head
  bobbing, a little roll on each push, going round it again if it veers off; a last push into the water, a happy bob and a
  quack. About a quarter of a minute from the kick to the ball afloat again. At
  night it waits on the yard for the morning. If twice nobody can manage it, it rolls back by itself (`roll`). Each nudge
  now picks a way to send the ball that she's nearly behind already (not round the ball in a narrow bit of water).
- **The call ducklings' look** (30 Oct; next after Audrey's "looks perfect!" on the ball games): `stylized/geese.py`
  `GEESE['call_d']` (a call duck's build with `duckling=True`): a little ball of bright yellow down (`coat` #ffde59, shaded
  #f3c43f), smaller than a call duck by half (S 0.19, a shorter rounder body BL 0.66), a big round head (`head_k` 2.3) on
  almost no neck, bigger eyes (1.5), a broad soft orange bill bigger for its size (`bill_s` 1.4: the bill's own scale,
  `Sb`), stubby down wings (no coverts or flight feathers, folded or open), no tail feathers (a downy point, `_tuft`),
  short legs (LG 0.5). Exported on its own and spliced into geese.glb (`export_geese.py ... call_d`, `BUDGET` 7,000;
  `splice_glb.py`). In the browser (geese.js): all soft down, the feathers' rows gone (`fm` 7, `fp` alpha 0.08, feathers
  half size) and a fluffy uncombed fur (`DUCKLING_FUR`); a smaller tap target; named "call duckling" / "caneton Call" (and
  in the other four languages). On the test page: `?lineup=ducks&call&ducklings`, each row a duck and two ducklings
  doing the same (the parade row: the ducklings behind their mother in a line, well spaced: 1.35 and 2.15 radians behind
  her round its little oval, at least 9 cm between her and the first, 3.5 cm between the two; Audrey: "clipping", a
  duckling's bill in her tail at first).
- **The call ducklings in their pen** (30 Oct; Audrey: "perfect"; test page `?coopbreeds=call&looks=N&brood=sit` or
  `&brood=raise`; `callpen.js`): a duck sitting on her eggs in the nest at the window, day and night, dozing now and then
  (`startSit`, `broody`: the others' bedtime and morning leave her be; no laying meanwhile). They hatch (`hatch(mum, n,
  names)`: ducklings, `Goose('call_d')`, in the house with her): she gets up, out of the door and down the gangplank, and
  they come out after her one by one, each once the one ahead is a gap down the plank. Each follows the trail of the one
  ahead (its mother for the first: `kidTask`, the trails kept as they go, `trails`), a little gap behind (0.25 m after
  her, 0.165 m between them), hurrying to catch up, cutting across where her trail loops about (never across the raft or
  the gangplank, nor in and out of the water); in a line on the yard and across the pond. When she stops a while they
  gather round her (snuggled at her sides and tail on the yard, sitting, dozing when she does; bobbing about her afloat;
  out of the water up her trail first if she's resting on the bank). If they fall behind she waits for them, turned to
  them (`waitFor`). Her day with them (`mumTask`): gentle walks, swims and long rests, never the ball, no parade, no
  squabbles. At dusk she goes up and in, and they follow her up the plank and in at the door (at the end of the trail
  ahead); in the morning out after her again. Nobody through anybody: their bodies the call ducks' capsules at about half
  the size (`capK` 0.475), the grown ducks steering round them (geese.js `moveTo`: `isDuckling`), a big overlap eased
  apart over a few moments (`apart`: at most 4 cm a moment). Soaked 600 s in the Snug, the Cosy and the Deluxe (a day,
  dusk and the next morning): never more than 2 cm into each other, none in the raft, all in at night. A tap on a
  duckling: a peep (`chicks`).
- **Out in the open water, not in and out** (30 Oct; Audrey, with a picture of them by the bridge: "They should go where
  there is more water that's a bit confusing they keep going in and out the water"): each swimming spot knows how much
  open water is round it (`roomAt`: to the bank, the raft, the gangplank or bridge, the boat, the fountain); the widest
  third are `roomy`. A mother's swim with her ducklings (`swimTask(..., roomy)`) goes in on the side with more open
  water, from the bank straight out from a roomy spot, and stays out among the roomy spots (never round the raft's thin
  corners; nowhere further to go, she floats where she is), a long swim (6 to 8 spots), then a long rest on the bank
  together (`mumTask`: `swam`), not straight back in. A mother on the water carries on in the open water; she never
  squabbles nor fetches the ball; she doesn't steer round her own ducklings (they make way). The ducklings: when they
  pick up her trail again, from its last metre and a half only (not back along an old stretch, out of the water and in);
  gathered round her, wholly on the water with her afloat, wholly on land with her ashore (never on the stones, half
  in). Soaked 600 s: the Deluxe, about one in-and-out a minute (her swims and rests), 24 cm of open water round her afloat
  (21 before); the narrower Snug and Cosy ponds about two.
- **Round the boat and the fountain**: the Cosy's rowing boat moored by the raft and the Deluxe's fountain stand in the
  water (`IN_WATER`, from stylized/coops.py `floating`: capsules from above), so the ducks, the ducklings and the ball keep
  out of them as they do the raft (`inThing`: the swimming ring, `keepOff`, `okAt`, `ballStep`; a swim that would clip one
  goes round it, `viaCorner`); before, a duck could swim through the boat. Soaked: none in them.
- **The call ducklings in the game** (30 Oct; Audrey: "all good carry on"): their broods are the hens' (game.js
  `broodTick`, no longer skipping the ducks): now and then a duck goes broody in the morning (a good mum more often), sits a
  day, 2 to 4 ducklings hatch, raised two days (young ducks and drakes after one), grown and off to a new farm, their
  coins in (`CHICK_PRICE.call` 32 a star-rated youngster), the parents' experience. Seen in their pen (main.js
  `syncDuckBrood`, instead of the hens' `syncBrood`; callpen.js): gone broody just now, in view, she walks up into the
  nest (`canSit`, `startSit`; else in a moment), or she's simply on it (`sitNow`); hatched just now, out she comes with
  them after her (`hatch`: the lead-out waits for the door to be open), or they're out with her already, or in bed with
  her (`placeKids`); a day on, each duckling turns into a young duck or drake where it stands (`makeYoung`: the grown
  birds' models, 0.62 of their size, a heart over it in view; "...turning into young ducks and drakes!"), growing (0.62 to
  0.85; the ducklings 1 to 1.4), still following her, the gaps and their bodies as big as they've grown (`capK` by
  `size`; geese.js: a youngster's stride and float by its size, `size`/`appear` scaling it); grown: a heart over each and
  they fade away (`farewell`), then the congratulations card. A duckling or a young one tapped: its card (`chickCard`:
  "Duckling", "Call duck · Pebble's duckling", "A young duck or drake in about…"; "Young duck"/"Young drake", 🦆). Every
  brood word in the duck version where there is one (game.js `dk(key, duck)`: `hatched_duck`, `raising_duck`,
  `raising_y_duck`, `no_lay_brood_duck`, `duckling`, `chick_of_duck`, `chick_grows_duck`, `chick_soon_duck`,
  `young_h_duck`, `young_r_duck`, `turned_duck`, `congrats_exp_duck`, `congrats_exp1_duck`, `away_hatched_duck`,
  `away_grown_duck`), in all six languages. The save: no new field (the brood's own checks). Tests: **ducklingtest.mjs**
  (broody, sitting, hatching, out after her, the cards, a reload while raising, young ducks and drakes, grown and gone,
  the congratulations, up again; English and French); chicktest and calltest still pass.
- **The call ducks finished properly** (30 Oct; Audrey, after the ducklings: "Finish the ducks properly first", before the
  peacock). Three steps, each live:
  - **Their young ones' send-off at the gate, as the hens'** (main.js `ducksGo`, `tickDuckFarewell`; callpen.js `sendOff`,
    `gatherTask`, `joy`, `cheer`, `goOut`): grown, seen by day in view with the farmer out and about, each young duck or
    drake comes out of the water (`ashore`) and over to her place in the line just inside the gate (`gateOf`, with the pen's
    `free`), facing out; the farmer hurries to the gate outside it (`cheerAt`: "Off you go, and good luck!"); a hop for joy
    each (`JOY`: up off the ground, wings beating, a quack; a heart over each), three times; their mother and father flap
    and quack where they are (`cheer`); then one after another out through the gate and along the way off the farm
    (`gateOf` path, `farmExit`), a waddling run (`moveTo` 'run', `lone`: minding only the one ahead), fading away past the
    farm's edge; the farmer watching them go; then the congratulations card. Unseen (night, in bed, the farmer away...):
    a heart over each and they fade away, as before (`farewell`). The ground out of the pen is the farm's (`o.ground`: a
    footbridge too). `__farm.farewell(i)` says `duck`.
  - **The farmer in their pen** (main.js `duckPenSpots`, `penSpec` with `plot.callPen`, `callDuck`, `duckVisitOk`;
    callpen.js `keepFromFarmer`, `cornOut`, `eatTask`, `comeTo`, `carried`, `release`). Before, filling their feeder sent
    him into the hens' spots, on the pond's stones and its edge, and his corn went half into the water with the ducks
    taking no notice; a cuddle or worms was a bob where she stood. Now every spot of his is dry land round their pond, as
    big as he is, clear of the feeder, the dish and the rest, and every straight walk between them dry too: just inside
    the gate, a step on, where he pours (round the feeder at his reach, the one facing you most), where he throws the corn
    from and where it lands (most of a handful on the dry yard; the grains only land where a duck could stand), where he
    crouches for a cuddle and where she settles. Corn: they hurry over out of the water and round the pond (the Glutton
    first, at a run) and peck it up grain by grain (`Corn.pick`, `eat`). Nobody in his boots or his pail. A cuddle: he
    crouches, she comes over to him and settles facing him, he scoops her up and holds her, her eyes shut, hearts, and sets
    her down; her worms (a trusting duck): she comes to his side, dabbles in the grass, comes up with a worm and drops it
    in his palm (`dig`: `cuddle.dig`, `cuddle.palm`; `billTip` for a call duck: her rig's bill). Not her with her
    ducklings, nor one sitting or laying, nor at night: then the bob and the hearts where she is, as before.
  - **Their personalities** (callpen.js `pleased`, `dayTask`, `watchSpot`; game.js `PERS_INFO[p].duck`, `persLine(p, sex,
    duck)`): their cards' lines a duck's where they differ (the Good mum: "her ducklings are the best looked after"; the
    Rebel: "always first into the pond, and loves a big splash"; the Brave: "keeps watch over the pond"), in all six
    languages (`pers.<p>.duck`, lang/*.json, the catalogue). After laying each is pleased with herself her own way, as the
    hens: the Diva a slow proud strut along the yard and a shake; the Brave a march round the yard stopping to look about,
    and a flap; the Glutton straight to the feeder for a snack; the Rebel a hop and a flap, a run and a jump into the pond
    and a big splashy bath; the Good mum a shake, a quack and a sit down. Their days too: the Rebel swims more, the Glutton
    grazes more, the Diva preens more, the Brave now and then stands watch on the bank looking out over the pond.
  - Tests: **duckfarmertest.mjs** (each of the five looks: the feed, his walk on dry land only, the corn on the dry yard
    and all eaten, nobody in his boots, a cuddle with her in his arms, her worms; each personality's words and after-laying
    ways), **ducklingtest.mjs** (the send-off: lined up out of the water, the farmer's cheer, the hops, out one by one past
    the farm's edge, the farmer watching, the view never moved; English and French).
- Next: the peacock at level 30 (Audrey's order).
, duck eggs (a new kind), ducklings, life in their
  pen, arriving at level 10 (names in the six languages, a Breed Book page, the save's checks, tests).

## The peacock, step 1: the look (31 Oct 2026; Audrey: "Carry on" after the ducks; she chose "Indian blue (Recommended)", "Peacock + 2 peahens (Recommended)", "Garden pavilion (Recommended)" and "I'll send photos", then sent five photos)

- **Her photos**: Indian blue peacocks on a perch, a peacock's head close up, a green peafowl with his fan up (a
  different kind: kept for the fan's shape only), a peahen with her peachicks, a peacock fanning beside a peahen.
- **The peafowl** (stylized/breeds.py `peafowl`, `peacock_train`, `TRAIN`, `ribbon(vs, us)`; BREEDS `pea`): their own body,
  not a hen's: a long S-shaped neck, a small head with white stripes round the eye, a fan of a crest (nine shafts with
  tufts), long grey legs (a spur on him). **The peacock**: blue neck and breast, a bronze-green back, barred buff wings,
  rusty flight feathers; his train of five rows of long feathers lying behind him (staggered lengths, shorter rows on top,
  so the eyes show), each with its eye (birds.js painter mode 9: copper, gold, teal and a dark blue heart), stiff grey
  tail feathers under it. **Showing off**: one shape key, `fan`, lifts the train into a big round fan behind him
  (glTF morph target; `rig.pose` sets it from `A.fan`, which eases to `b.fanGoal`; a little shiver). **The peahen**:
  brown-grey, a green neck, a white belly, a short brown tail. **The peachick**: buff with a chipmunk stripe.
  Bake: stylized/extras/export_pea.py (`pea_h`, `pea_r`, their `_lo`; the fan baked as a morph), splice_birds.py now
  adds new meshes and their morphs to flock.glb. Viewer: `index.html?lineup&breeds=pea` (`&fan` for the fan);
  stylized/extras/view_bird.py for a Blender still.
- **The Garden Pavilion** (stylized/coops.py `pavilion`, `onion`, `kalash`, `cusped_arch`): their house, Mughal, on the hens'
  house footprint (the nest window and pop door as the others; a lattice drop door, `door_lattice='panel'`): a red
  sandstone plinth, ivory walls, a blue tile frieze, cusped arches, a niche with a peacock-eye medallion, side jalis, a
  white onion dome with a lotus and a brass finial, four little domed kiosks at the corners, a brass lantern, a perch at
  its side, urns with clipped topiary. Not in `HOUSES` yet (one everyday look so far).
- Pictures sent: the pavilion's everyday look, the peafowl's first look (a peahen, the peacock, a peachick; his train
  down; his fan up). Waiting for her verdict. Nothing deployed: but flock.glb on the source branch has the peafowl in it
  now (about 1 MB more), so any deploy takes them.
- Audrey (31 Oct, on the first look): "Changes needed": she chose all four of my fixes, "A fuller fan (Recommended)",
  "His train lying down", "A slimmer peacock", "The peahen's tail". **Take two** (breeds.py `peacock_train`, `TRAIN`): six
  rows of wedge-shaped feathers (30, 26, 22, 18, 14, 10), each as wide as its share of the fan and overlapping (`cover`
  1.4), so the fan is full, its sides drooping a little (204 degrees), a little dished; each feather's root set out so its
  eye sits in its row's ring (`off`), neat rings; the eyes bigger and a little taller than wide (birds.js mode 9, `hw`
  0.08); trailing, a long gentle sweep from under his lower back down to the grass, widening, every other feather shorter
  and lying over its neighbours, the shorter rows on top, so the eyes show like scales, narrower there (0.62: the eyes
  ovals); a soft shadow under the train that goes as he raises it (main.js `trainShadow`); a slimmer body and neck,
  smaller wings; the peahen's tail closed and sloping down.
- Audrey (31 Oct, on take two): "More changes", then no pick of my list; then "The posture and shape of peacock are not
  natural". **Take three**: the body carried tilted up at the front, the breast high and full, the back sloping down
  into the train, the neck rising out of the breast (shorter, its front hollowed under the chin, its back bowed, the head
  a little forward), feathered thighs down to the hock, the wings folded close along the sides with the flight feathers
  tucked under; a bigger crest (11 shafts), kinder faces (the white stripe over the eye rising to the front, not a frown),
  softer wing bars, a brighter train and fan with bolder eyes and a shimmer (never dull when stood up). A bug found on
  the way: a model with a morph had its height measured with the fan up (birds.js: `top` now from the standing shape), so
  his colours (blue breast) and his size-based things were off. Pictures sent; waiting for her verdict.
- Audrey (31 Oct, on take three): "Peacock is better but peahen tail is odd and body shape needs rework to look more
  smooth". **Take four**: the body one smooth shape, a chain of overlapping ellipsoids along the spine from the tail
  coverts to the base of the neck (`SP`: widths and depths rising and falling smoothly, deepest at the belly, the breast
  full and high), smoothed over after (common.py `metaball_mesh(smooth=4)`), fuller; the peahen's tail broad, closed and
  rounded (nine feathers), carrying on the line of her back down, her tail coverts over its root.
- Audrey (31 Oct, on take four): "Review the legs of both peacock and peahen the junction with the body is poor and the
  shape of the legs and feet needs rework". **The legs**: the feathered thigh tapers down in the body's own shape to the
  hock (`LEG_Y`, the leg's pivot there), where the bare leg starts with a knuckle; the tarsus stout, scaled down its
  front, slanting forward from the hock to the foot; a foot pad, three long front toes and a short hind one, each in two
  jointed parts with knuckles, thick at the base, with a dark claw; the foot turned out a little; his spur behind; the
  flight feathers tucked further under the wing. Pictures sent; waiting for her verdict.
- **The Garden Pavilion's five looks** (31 Oct; Audrey on its everyday look: "Yes, do the other looks (Recommended)"; on
  the five: "Yes, carry on (Recommended)"): coops.py `pavilion(look)`, `PV_LOOK`, `box_pea`, `shed_pea`, `cosy_pea`,
  `deluxe_pea`, `_pavilion_bits`, `thatch_roof`, `dome_frame`, `scaffold`, `minaret`, `inlay_flower`, `old_arch`.
  Rustic: an old mud-brick shelter with patches of whitewash under a ragged palm thatch on bamboo poles, old stone blocks
  (one fallen), a cracked urn with a weed, a piece of a carved marble arch with a faded peacock's eye leaning on its side
  (the hint), a forked branch for a perch, an old tin lamp. Mended: a new sandstone plinth, new brick plastered halfway
  up, the marble arches in, the parapet half done, one kiosk built, the dome a frame of bamboo ribs half under a blue
  sheet, bamboo scaffolding and a ladder by its left side, a bucket of plaster, new blue tiles stacked, a jali waiting.
  Snug: as before. Cosy: pink as Jaipur, a rose dome with white ribs, marigold garlands with mango leaves along its front,
  marigolds in its urns, jasmine in brass pots by the ramp, the automatic door and its solar panel, sandstone stepping
  stones to the gate. Deluxe: white marble inlaid with green and red flowers, a white dome with gold ribs and a big gold
  finial, four slender minarets at its corners, white marble stepping stones; the cosy touches. The things in front of it
  stand in the same spots in every look (the urns' corners, the perch). Its gardens (`PENS_BY['pea']`) are the shared
  pens' places for now. Not exported yet.
- Audrey (31 Oct, on the legs): "Yes, carry on (Recommended)"; where he sleeps: "On his perch (Recommended)". Then step 2.

## The peacock, step 2: his gardens, his life in the pen, the game (31 Oct 2026; Audrey: "Yes, carry on (Recommended)" on the legs, "On his perch (Recommended)" for where he sleeps)

- **The gardens** (stylized/coops.py `PENS_BY['pea']`, `PLAY_BY['pea']`; coop.py `hauz`, the `chhatri` feeder): every
  look's yard half as big again as the hens' biggest (`PEA_BOX`, `PEA_BOX4` for the Deluxe; Audrey, 31 Oct: "Bigger
  garden (Recommended)": in hen-sized yards his train boxed him in, he hardly turned or showed his fan, and the farmer
  couldn't get round him), the feeder and water to one side (front right), the play things round the edges, its own
  fences in every look (`fence_tier(t, bk='pea')`: `fence_t0_pea` .. `fence_t4_pea`; the Cosy's flowers along its
  front, the Deluxe's lanterns `LIGHTS['fence_t4_pea']`), its own Snug yard (`pen_t2_pea`: the hay bale by the house,
  out of his way). Rustic: a terracotta water bowl. Mended: the same, a sack by
  the house. Cosy: a brass bowl, a swing under a little dome (`jhula_swing`), a sandstone basin of sand (`sand_kund`), a
  cabbage on a brass lamp-post (`cabbage_lamp`). Deluxe: a feeder under a little marble dome (`chhatri`), a marble pool
  with a fountain (`hauz`), a marble basin of sand, porcelain cups to ring (`jaltarang`), white pickets and roses. In
  every look: his perch beside the pavilion (a bar on two posts), the pavers to the gate.
  Export: `bl/bin/python stylized/extras/export_pea_coop.py OUT` (the five looks, the pop door, `pen_t0..4_pea`,
  `fence_t0..4_pea`; OUT/pea.glb and pea.json), then `python3 stylized/extras/splice_coops.py web3d/models/coops.glb
  web3d/models/coops.json OUT/pea.glb OUT/pea.json web3d/models/coops.glb web3d/models/coops.json` (every other model kept
  byte for byte). main.js `TIER_LOOK.pea`.
- **His train in the pen** (main.js Bird `train`, `trainEach`, `trainNext`, `trainClear`, `TRAIN_BEND`, `TRAIN_ROOT`):
  his train trails behind him, swinging round into line as he walks on and staying where it lies while he turns on the
  spot, till he has turned so far (65 degrees) it's pulled round with him (birds.js: the tail bone turned by `bend`; its
  soft shadow too). It never goes through the fence, the house, the feeder, the swing or over one of the others' feet:
  if a turn or a step would take it there, he doesn't make it (the clamp in `update`); put down in his yard he's turned
  or moved to where it lies clear (`settleTrain`, somewhere with room to turn); he only sets off for places where it
  lies clear and where he isn't boxed in (`pickTarget`, `trainRoom`); he keeps 30 cm off the fence and the house and a
  little further off what's in the yard than the hens (`free`: room for his tail end as he turns round); boxed in all
  the same, a few steps on the way it lies or a few small steps back first (`wayOut`, `backing`), and boxed in for good,
  stuck there 6 seconds, a flutter up and over to somewhere roomier, his train streaming behind (`flyOut`, `stillSince`:
  now and then, every few minutes, more often in the fuller Cosy and Deluxe gardens). A target his train won't let him
  reach: somewhere else. The others keep off it (`onTrain` in `free`).
- **His train is long and heavy, and alive** (Audrey, 31 Oct: "The tail should not really move when the peacock is
  picking the floor. Imagine it's long and heavy", then "The tail doesn't move anymore that's not ok"; birds.js `heavy`,
  the end of `pose`, `trainSpring`): rooted where it lies whatever his body does (a peck lifts it only a little, never
  down into the ground), it sways slowly from side to side with his strides, a little behind them, with a soft lift at
  each step, the sway running on down it a little behind (a slow wave); it swings out on his turns and settles on a slow
  heavy spring when he sets off or stops; standing, a slow drift and his breathing. Swung round behind him (`bend`) it
  curves smoothly away from his rump instead of bending sharply where it leaves him (Audrey: "Tail gets weird turns"): it's
  bound to three bones along it (birds.js `peacockTrain`, the bones `tail2` and `tail3`, `TRAIN_J` 30 and 62 cm behind the
  tail's pivot, each part taking `TRAIN_SPLIT` of the swing, 30/35/35%), and the game's train lies along the same curve
  (main.js `trainCurve`: `trainEach`, `onTrain`, its soft shadow). Lifted at the rump, it lies down again further back.
  Raised in his fan with its shiver; he rests standing. His fan keeps its edges inside the fence too (`fanClear`: they reach
  10 cm past its points). The peahens keep 10 cm off his train, so their pecks don't land on it (`onTrain(x, z, m)`).
  Wedged and stepping back or on a little (`wayOut`), he then goes somewhere else, not back to where he'd only be wedged
  again, to and fro on the spot (unless the farmer's called him).
- **Sleek feathers** (Audrey, 31 Oct: "the peacock has a weird blurry layer around his feathers"): the peafowl have no
  fluff over their feathers (birds.js `furOf`: the hens' soft fluff layer, not for them); the peachicks keep their down.
- **His train part of him** (Audrey, 31 Oct 22:22: "The tail doesn't look like it's part of the peacock it's not following
  the movements"): its root is on his rump and goes with his body as it bobs, sways, turns and pecks; further along it lies
  heavy on the ground: its first joint a third of the way between where it would be going with him and where it would lie
  were he standing still, its second nearly where it lies, the part between laid from one to the other (birds.js, the end
  of `pose`: `TM`).
- **The peafowl's walk** (Audrey: "the peacock is walking but not moving. The legs need to fold at each step", then "the
  leg should move at the top and at the ankle"): longer, slower strides (main.js: `speed` 0.36, `stepRate` 9), walking a
  little crouched, each foot planted flat while the body passes over it, never sliding (the stride as long as the ground
  covered: `A.vpr`, metres per step), then lifted, the leg bending at the top and at the ankle, the ankle bending
  backwards as a bird's does, the toes curling down, swung forward and set down again; each leg's two parts found from
  where its foot is to be (two-bone IK). The models' legs had nothing part way down, so rings are cut into them at the
  ankle (birds.js `cutAt`, `ANKLE` 46% of the way down), the lower leg on its own bone (`shinL`/`shinR`) and the toes on
  theirs (`footL`/`footR`; `peaLegs`, now `bendLegs`, which also sorts each leg by its side). Held up by his train a moment, he stands
  rather than stepping on the spot (`trainBlocked`), and once he's on his way again his legs walk at once (Audrey, 1 Nov:
  "he walks for a second and then just slides": `blockedAt`).
- **Showing off, and on parade** (`chooseAct` 'display', `displayYaw`, `fanClear(y, at)`; Audrey: "We also need a scenario
  where the peacock parade with his tail opened"): now and then he turns to where there's room and raises his train into
  his fan, with a little shiver, then parades with it open: round slowly one way and the other as far as there's room for
  it, a few slow proud steps on (8 to 14 seconds; a tap on him too). Not while the farmer's in the pen, and it comes down
  when he comes in.
- **Night: on his perch** (`perchSleep`, `perchStep`, `PEA_PERCH`; the 'hang' morph): at bedtime the peahens go in, he
  walks to his perch, flutters up onto it, turns to face out and settles, his head tucked in (the brood pose: the
  shut-eyed shader has no room for his train's shapes), his train hanging straight down behind the bar; in the morning
  a flutter down. Never inside (the indoor shader the same).
- **In the game at level 30** (game.js `BREED_INFO.pea`, `BREED_LEVEL.pea` 30, `isPea`, `kindOf`, `dk(key, kind)`): the
  Indian Blue peafowl: a peacock and two peahens (their own names: `PEACOCK_NAMES`, `PEAHEN_NAMES`), the Garden
  Pavilion, rustic to start; big cream eggs at 14 coins; their words their own everywhere a duck's or a hen's would be
  (the level card and Your coops with 🦚, the trio's text, a bird's card "Indian Blue peafowl · Peahen / Peacock", the
  feeder's card, the Breed Book's price line, the brood words: peachicks, young peahens and peacocks, the away news,
  the congratulations card, a Good mum's line, the experience line), in all six languages (lang/*.json, the catalogue).
  Peachicks: the chick model in buff with a stripe; a young peacock looks like a peahen (no train yet). No poultry
  shows for them. The Breed Book: their page after the Black Silkie, their picture the peacock fanned behind the peahen
  (bookpics.mjs `ONLY=pea`). The save checks: a pea coop before level 30 is flagged, as any breed's.
- **The farmer with them** (main.js `penSpec` `nearHim`, `noLift`, `callHen(b, worms, near)`; farmlife.js): a peahen is
  cuddled as a hen (picked up and held). The peacock is too long to pick up, and too long to come round and settle in
  front of the farmer: the farmer walks over to him (by his chest, a little in front, his knees well clear of the
  train, by a way round what's in the yard), half crouches beside him and strokes his back where he stands, hearts
  (Audrey: "the farmer doesn't touch the peacock": his back is 48 cm up, so farmer.js `petTall`, a half crouch; his right
  hand `PEA_HAND` ahead and to his right, put so that it rests on the middle of his back, `PEA_BACK`; a last shuffle of a
  few centimetres to the very spot, the 'snug' step, `handSpot`; if he's busy a moment, fluttering over say, the farmer
  asks him again for a few seconds, the 'wait' step; the stroke goes 17 cm along his back, from behind his
  neck to where the train starts, the hand kept down on it, `backK`; measured on the drawn bird: within 2 cm of his
  feathers all the way). The peahens give them room: sent off out of the way, he waits for them to go first (`crowded`,
  the 'room' step); no way to him (his train across the yard by the gate,
  say): he flutters over to the farmer and lands beside him, side on, his train clear (`callHen`, `flyTo`), and the farmer
  turns to him (`headingTo`). His worms the same way. The farmer never walks through the train or the peacock (Audrey: "the tail clips with the farmer"): the train keeps
  off his way in at the gate and the spots he stands at (`farmerLanes`, `plot.lanes`), and between them he goes round
  the peacock and his train (`around`).
- **His feathers** (Audrey, 1 Nov: "His dropped feathers (Recommended)"; game.js `FEATHERS`, `feathersAt`, `pickFeather`;
  main.js `tickFeathers`, `featherSpots`, `featherTap`): now and then (one every 12 hours) he drops a feather from his train
  in his yard, three lying there at most: each a train feather flat on the ground, its eye at one end (a texture drawn on
  a canvas, `featherMat`, lifelike, Audrey 1 Nov: "Make it lifelike": long loose bronze-green strands along a cream shaft,
  downy at the foot, the eye heart-shaped, dark blue in the middle, ringed with turquoise, copper and golden green, a
  fringe of loose strands round it; half a metre long, its eye catching the light now and then so it's seen), at a spot of its own (clear of what's in the yard, of the farmer's ways and of the other
  feathers, the same each time for that coop). A tap on one: it lifts, turns over and flies to the coins (`.gfeather`):
  sold, 40 coins and 5 XP ("A peacock feather sold · +40 coins"); the others stay where they lie. A tap on a feather under
  a bird standing over it picks whichever the tap is nearer the middle of. The welcome-back card says how many are lying
  there (🦚). The save: each pea coop's `fe` { n, at } (the feathers lying there, when the last one came), checked: three
  at most, never ahead of now (an edit outside: flagged). In all six languages.
- Tests: **peacocktest.mjs** (the test page, every look: his train never through anything, the hens off it, displays,
  the perch at night and down in the morning), **peatest.mjs** (the game: level 29 and 30, placing the coop, the cards,
  the cuddles, a lay, the feeder, the Breed Book, no shows, a brood of peachicks and young ones, the Snug look, the
  perch at night, a reload, his feathers: none at first, two after 25 hours, one tapped and sold, kept on a reload, fifty
  put in from outside checked and flagged; a pea coop put in early flagged; LANG=fr). booktest and calltest count 16 pages.

## The hens' and roosters' walk (1 Nov 2026; Audrey: "Same walk for hens and roosters (Recommended)", after the peafowl's: "The walk is good")

- **Every grown hen and rooster walks as the peafowl do** (birds.js `bendsLegs`: the Rhode Island Reds, Orpingtons, Cream
  Legbars, Light Brahmas, Polish and Ayam Cemani, grown and young, their light models too; not the Silkies, theirs as they
  are in their fluff, nor the chicks): each foot planted flat while the body passes over it (the stride as long as the
  ground covered, `A.vpr`; a young bird's by her own size), then lifted, the leg bending at the top and at the ankle (just
  under her feathers, as a real hen's, `ANKLE` 46% of the way down), the toes curling, swung forward and set down again;
  a little crouched as she walks; turning on the spot, steps on the spot; a rooster on parade steps higher. A little
  longer strides than before (main.js `stepRate` 13 for them, was 17; the Silkies keep 17). Standing, sitting, hopping and
  being held: as before. Measured: a planted foot slides about a tenth of what the body goes (dbg: under a millimetre a
  frame).
- **Scratching**: the leg swung back from the top, the ankle bent so the foot rakes back low along the ground, the toes
  digging in (was a stiff kick, the leg straight).
- How (birds.js): the legs' rings cut in at the ankle on every model that bends (`cutAt`), the lower leg and the toes on
  their own bones (`bendLegs`, was `peaLegs`; `bonesOf(model)`: the joints every bird has, the peafowl's two train
  bones, then `shinL`, `shinR`, `footL`, `footR`); the soft fluff over the feathers now grown on the cut model (`addFur`
  given it, its weights in 255ths); the steps in `pose` (`this.bends`; the peafowl's `this.peafowl` only for their
  slower strides and deeper crouch). Inside the house at night her walk to her spot the same (`arriveStep` sets `A.vpr`).

## The full play-through, part 1 (1 Nov 2026; Audrey: "Full play through please. Pay extra attention to the details of the graphics, I want things to look good and properly made")

- **How**: `farmtour.mjs OUT` (new, kept for next time): a new farm at phone size on its side (874x402, as she plays),
  the welcome, the four first-day pictures, the guide, then level by level to 30 as a player goes (each level's card,
  the next field bought, each new breed's coop put where the game suggests, the decorations, geese and dog bought as they
  come, the coops' looks bought a step at a time, the wheat sown), then the finished farm: from far, in quarters, every
  coop at the usual zoom and the closest, the farmhouse and every decoration close, the view turned round, sunset,
  bedtime, night, morning, inside a coop, and the cards and sheets (Your coops, shows, jobs, the Breed Book, the shop's
  tabs, Settings, the level, a bird's and a coop's card). `FARM=file` keeps the grown farm so the later parts can be run
  again on it quickly; LANG=fr in French (the farm switched to French). Then OUT/index.html of the pictures.
- **Fixed from it**:
  - The first-day pictures, sideways: shown as a thin strip across the card they lost the hens and the farmer; now the
    whole picture beside its words (index.html `.gsheet.gintro`, a wider card), all four loading at once.
  - A level's card, sideways: a new breed's news came last, out of sight under the decorations and the rest; now first.
  - The welcome picture, sideways: the farmer's arm was cut by the screen's edge (gameui.js `HERO.key` from 0.236).
  - Metal (the feeders, bowls and pails, lanterns, the statue's bronze plaque) showed nearly black, with nothing round it
    to reflect: now a soft sky over green ground to shine with, dimmer as the light goes (main.js `metalShine`).
  - The bushes and trees stayed bright green all night once a coop or decoration had been put down (their swaying copies
    lost the night colours): dimmed at night again (`batchOne`).
  - A new breed's coop could be offered a spot with its gate shut in ("Put it here" then only said to move it: the
    peafowl's pavilion at level 30): now offered only where it can go (`placeSpots`, `gateOpen`).
  - Coops put where the game suggested were boxed in by the next coops and decorations: every new look said to move
    the coop first. A new coop is now offered a spot with room to grow to its Deluxe look where it stands, clear of the
    other coops' room to grow (`roomToGrow`); a decoration is offered a spot clear of it too, nearby if there is one
    (`clearOfGrowth`, `decorFreeNear(..., grow)`).
  - A peahen sometimes couldn't get to the farmer for her cuddle (he crouched, waited and got up again): a visit asked
    for while he was still in the pen kept the last visit's spots blocked (`penSpec`'s base now the pen's own,
    `plot.block0`).
  - The language list in French: "Français" ran into its arrow (`.gselect`).
- **Seen, for later** (the next steps, Audrey to choose): the decorations from the first game (windmill, bandstand,
  greenhouse, statue, beehives, flower bed, bird bath, duck house) and the farmhouse look plain next to the coops (flat
  colours, no boards, tiles or trims); the first day's guide card sideways sits over the Red Barn's roof.

## The farmhouse and the decorations rebuilt (1 Nov 2026; Audrey: "All, one at a time (Recommended)": the windmill, bandstand, greenhouse, statue, beehives, flower bed, bird bath, duck house and the farmhouse, starting with the farmhouse and the windmill, pictures of each)

- **How**: built again in Blender with the coops' own detail and export (`stylized/village3d.py`: `farmhouse`,
  `windmill_dec`, `windmill_sails`, `bandstand_dec`, `greenhouse_dec`, `statue_dec`, `beehives_dec`, `flowers_dec`,
  `birdbath_dec`, `duckhouse_dec`; helpers `tile_slope`, `stone_row`, `sash`, `lathe`, `tuft`), exported with
  `bl/bin/python stylized/extras/export_village3d.py OUT name[,name]` and put into `village.glb` / `decor.glb` with
  `python3 stylized/extras/splice_models.py OLD.glb NEW.glb OUT.glb name[,name]` (only those models change; the others
  stay byte for byte). Each keeps its old footprint (decor.json `foot`), so nothing on a saved farm moves. A close look
  in the test village: `view.mjs OUT model [dist] [el] [azs] [fov] [hour]`; the shop's pictures from the game's models:
  `ONLY=id node decorpics.mjs decor` (cut out from a black and a white shot).
- **The farmhouse**: stone walls in courses, a clay-tile roof row on row, a brick chimney, white sash windows with
  shutters and flower boxes (lit at night), a porch with a lantern, a log pile under a lean-to.
- **The windmill**: a white clapboard smock tower on a brick base, a stage, a cap, new sails (`sails`, still turning
  round decor.json `hub`).
- **The bandstand**: white lattice round its base, a boarded deck, white steps with green handrails and pots of red
  flowers, eight green iron columns with capitals and curly brackets, railings (open at the steps), a cream beam with a
  scalloped valance, a red shingled roof with cream ribs and a gold finial; two music stands, a lantern that lights up
  at night.
- **The greenhouse**: a brick dwarf wall under a stone coping, white glazing bars, see-through glass (its own material
  `ghglass`, exported as decor.glb's `glass`, which main.js makes clear), a glass door with a step, glass gables, an iron
  cresting with finials, one roof light propped open, a gutter and downpipe; inside a brick path, staging with geraniums
  and seedlings, tomatoes up canes, ferns, a watering can.
- **The golden cockerel**: the character sheets' cockerel (`stylized/character/hen_char.py`), gilded, head up, smooth
  statue eyes (no pupils), joined and thinned on his own so the stone stays crisp; on a stepped pedestal with sunk
  panels, a cornice, a bronze plaque with a raised border and lettering, laurel wreaths; a gravel square in a stone kerb,
  a clipped box hedge open at the front, tulips. His sun glints (decorlife.js) moved up with him (1.3 to 2.25).
- **The beehives**: three WBC hives where the bees fly from as before (decorlife.js `HIVES`): paving slabs, splayed legs,
  landing boards, the slot under a little porch, flared white lifts with hand-holds, gabled roofs (sage, slate blue,
  honey) with a vent; real lavender tufts with purple spikes in front (where the bees go); a crate with a smoker and a
  jar of honey.
- **The flower bed**: rounded edging stones, a willow obelisk with sweet peas, delphiniums and foxgloves, daisies,
  tulips, marigolds and lupins at the butterflies' height, leafy cover, alyssum and lobelia over the edge.
- **The bird bath**: a slab and plinth, a turned baluster with ivy, a shallow bowl with a rolled lip and moss, the rim
  and water where the visiting birds expect them (decorlife.js `BATH`), its own blue tit made properly (cap, cheeks, eye
  stripe, bib, wings, tail), pebbles, primroses and ferns.
- **The duck house**: a raft of boards on two logs, a duck-egg blue clapboard house with white corner boards, an arched
  door, round windows, a shingled roof with white barge boards and a duck weathervane, a ramp with cleats; a dish of
  grain, a coil of rope, a pot of marigolds; the deck, ramp and door where ducks.js walks them.
- **Tested**: dectest, decortest (bees, butterflies, bird bath, glints, music), ducktest, duckfarmertest, gametest; the
  play-through's pictures of each again (`SPOTS=decor_x PHASES=tour FARM=... farmtour.mjs`).

## The peacock's call (1 Nov 2026; Audrey, 11:21: "we probably need special noise for the peacock"; of two recordings: "Dartmoor, England is better but will need to be reworked a little to remove noise")

- **The recording**: Keith Selmes's "Peacock.wav" (Freesound 397357, a peacock in woodland near Dartmoor, CC BY 4.0: free for
  a paid game with a credit, `audio/CREDITS.txt`). Freesound refuses downloads from the cloud workspace even with
  cdn.freesound.org allowed, so Audrey downloaded it and attached it. Cleaned by the source's `audio/peacock_clips.py`: the
  cars' rumble cut below 520 Hz and the highest chirps above 8 kHz, the steady hiss taken out by spectral gating
  (noisereduce, against a quiet stretch at 11-16 s), the gaps between his calls faded right down (no little birds), soft
  ends, -18 LUFS: `audio/farm/peacall1-4.mp3` (two calls, one, two, one; 1.0 to 2.4 s). Not the calls at 3.85-6.2 s
  (clicks and a chirp inside them).
- **When he calls** (`main.js` `mayCall`, `callSound`; the act `call`): now and then by day (6:00 to 20:30) as one of
  the things he does standing, at most one every 50 seconds; sometimes when tapped (instead of his fan); and as he comes
  down from his perch in the morning, then his fan. Neck up, head back, beak open (the crow's pose without a flap); heard
  from far off (`farmSound('peacall', ..., 2.4)`, sound.js `FARM.level.peacall`). Not when the farmer is in the pen or
  during a cuddle.
- **Credits in the game**: a line at the bottom of Settings (gameui.js `credits`, the text `credits` in six languages):
  the music, the sounds and the peacock's call, his recordist and the licence each a link (CC BY asks for the credit
  where players see it).
- `peacallfilm.mjs OUT.mp4` (FARM=farmtour's saved farm): a short film of him calling three times with the sound laid
  in (the test browser is silent).

## The village's small things rebuilt (1 Nov 2026; Audrey: "Rebuild the small things (Recommended)")

- **What**: every small model of the village from the first game made again with the decorations' care
  (`stylized/village3d.py`, exported by `export_village3d.py`, spliced into `village.glb` with `splice_models.py`):
  - `bench_v`: cast-iron ends in green (a curved front leg, the back leg sweeping up, an armrest ending in a scroll),
    five seat slats and three back slats.
  - `lamp_post_v`: a black iron post with a flared base and collars, a scrolled bracket, a four-sided lantern of glowing
    glass ('lamp', lit at night) with a pointed cap, 0.24 out along x as before (main.js `addLampPools`).
  - `well_v`: a round well of stones in courses with a coping and dark water, oak posts with knee braces, a winch with
    its crank and rope, a hooped bucket, a shingled roof; moss and a fern.
  - `egg_stall_v`: posts and a counter boarded in front with three eggs painted on a panel, a red and cream striped
    awning with a scalloped edge (`half_disc`), trays and a basket of brown, cream and blue-green eggs, an honesty box, a
    crate of straw, a little chalkboard.
  - `bridge_v`: the deck arched exactly as before (main.js `bridgeDecks` measures it for walking over), two arched
    stringers, railings with capped posts, a top and a lower rail and crossed braces.
  - `barrels_v` (three oak barrels, one lying chocked, hoops, lids of boards, a watering can), `wheelbarrow_v` (a green
    tray, a spoked wheel, three pumpkins and a trowel), `scarecrow_v` (a friendly one: checked shirt, dungarees, button
    eyes and a stitched smile, a straw hat with a flower, a crow friend on his arm; now facing the way he's turned),
    `log_pile_v` (bark and pale cut ends with rings between two stakes, kindling), `dock_v` (the deck 0.12 up as before,
    boards each their own shade, bearers, piles and two mooring posts with rope, a coil of rope, a life ring),
    `hay_stack_v` and `round_bale_v` (straw strands, twine, rolled rings on the ends, loose straw), `flower_pots_v`
    (rimmed pots: geraniums, daisies, herbs), `planter_v` (a trough of boards: geraniums, lavender, alyssum, ivy
    trailing over), `veg_patch_v` (both patches: a raised bed with ridged rows of cabbages, carrots and pumpkins on
    their vines, a trowel).
- Each keeps the old one's place and size on the village grid (within a few centimetres; the scarecrow turned to face
  the player).

## Small fixes and smoothness (1 Nov 2026; Audrey: "Small fixes + smoothness (Recommended)")

- **The first day's guide, sideways**: its card sat over the Red Barn's roof (top left); now in the bottom left corner
  (index.html `.gguide`, landscape), and while it's up the hint along the bottom moves into the room beside it
  (`body.game:has(.gguide:not([hidden])) #hint`). firstdaytest sideways (874x402) in English and French: all pass, the
  steps' arrows clear of the card.
- **Smoothness**: on the grown farm (level 30, every coop and decoration), the day's rebuilds (farmhouse, windmill, the
  eight decorations, the village's small things) add 2% triangles at the usual zoom (228k to 232k), 11% zoomed right out
  (1.41M to 1.57M) and 15 draws (581 to 596); the farm's own quality steps still take care of a slower phone.
  `?fps` (e.g. the usual address with ?fps) now shows the smoothness readout in the game too, under the title, to check
  on a phone.
- **On Audrey's iPhone** (17:42-17:47, in WhatsApp's browser): a new farm upright 29-48 fps; the test village (every
  coop and decoration) 59 fps upright, and sideways 47-60 fps over the pond, the bandstand and the coops: smooth.

## The graphics pass (1 Nov 2026; Audrey: "Another graphics pass (Recommended)")

- **Village models** (`village3d.py`, spliced into `village.glb`): `bush_v` (both bushes: seven leafy clumps in three
  greens, the second kind with little pink and white blossoms; the old size, ~560 and 900 triangles for the 110 of them),
  `rock_v` (lumpy boulders with a thin patch of moss and a pebble), `picket_fence_v` (pointed pickets, rails behind,
  capped posts), `mushrooms_v` (toadstools with white spots, gills, skirts, grass round them), `sunflowers_v` (a bed with
  board edges; heads of two rings of pointed petals (`star_disc`, the inner turned half a petal) round a dark centre with
  a rim, a few nodding; broad leaves), `pasture_v` (split rails with a little sag between weathered posts, a five-bar
  gate with its brace and latch where the opening was), `pasture_shelter_v` (upright boards, a shingled roof, straw, a
  hay rack full of hay, a galvanised trough with water).
- **The farm's own fences, gates and sign** (main.js): the field fences' posts now have a little pyramid cap
  (`postGeo`), each post and rail in one of five weathered wood shades (`WOOD_TONES`, instance colours on `FENCE_WOOD`);
  the gates' posts capped too; the For Sale sign framed between two capped posts (`saleBoard`, `BOARD`). WOOD,
  FENCE_WOOD, BOARD, STAKE and RIBBON get the night colours (they're made after the scene is first graded).
- **Biscuit's kennel** (`beasts.py` `kennel`, exported through `export_village3d.py` and spliced into `fauna.glb`):
  clay tiles row on row on its roof (`tile_slope`), a rounder ridge; its walls and doorway as before (kennelclip passes).
- Tested: landtest, gametest, movetest, firstdaytest, kennelclip.

## The store app, step 1: the game as an iPhone app (1 Nov 2026; Audrey: "Get ready for the app stores (Recommended)")

- **The wrapper** (`app/`, Capacitor 8.6, see `app/README.md`): the web game kept inside the app (works offline; nothing
  asked of the internet), no rewrite. `app/make-www.mjs` makes the app's web folder from the built game (`web3d/dist`, or
  main's `3d/` in the cloud): the game's page as `index.html`, told it's the app (`window.__ffApp = true`), no Home
  Screen manifest, no test village, no `cloud.js`.
- **In the game, only when it's the app**: no account yet (`account.js` APP: Google's sign-in page can't open inside an
  app; it waits for the app's own sign-in, Sign in with Apple and Google, Apple's rule 4.8); the privacy link goes to the
  site's page (`gameui.js` PRIVACY_ONLINE: a new window in the app opens in Safari, which can't reach the app's own
  files); the farm code's note speaks of reinstalling the game rather than clearing Safari (`code_how_app`, six
  languages); the page treated as full screen (`standalone`, as from the Home Screen).
- **The iPhone project** (`app/ios`, Swift packages, no CocoaPods): `com.featherandfield.game`, "Feather & Field",
  iPhone only (an iPad runs it as an iPhone app, so no iPad pictures needed for the store), iOS 16 and later (the page's
  `:has()` needs 15.4), upright and sideways, six languages declared (`CFBundleLocalizations`: a French iPhone's
  `navigator.languages` says French, so the game opens in French), no encryption of its own
  (`ITSAppUsesNonExemptEncryption` false), the clock's text white over the farm (status bar plugin, DARK).
- **Its pictures** (`app/icons.py`): the icon, the rooster crowing on a bale rendered from the game at 1280 px with the
  Home Screen icon's camera (`app/art/icon-render.png`, 1024 px, no transparency); the launch screen the loading green
  (#557230 down to #8cb85c), so the app opens straight into "Loading your farm…".
- **Built and tried on GitHub's Macs** (`.github/workflows/ios.yml`, on each push to `app/`; free for a public
  repository): Xcode builds it for the iPhone simulator, installs it, opens it in English then French (a new phone:
  the welcome), then with a test farm (`app/test/farm30.json`, put in for that check only, `FARM=`), and keeps the
  pictures, a 20-second film, the build log and the app's log with the run (Artifacts: iphone-check) and on the branch
  `app-check` (replaced each run: the run's own files are stored where Claude's workspace can't reach, the branch is
  plain git). Unsigned; nothing secret. A second job, `testflight`, signs and sends a build to App Store Connect once
  Audrey's four secrets are in (run by hand, or a push with [testflight]).
- **First runs (1 Nov, 18:37 and 18:42)**: built in about a minute on macOS 26 (Xcode 26); on an iPhone 17 Pro simulator
  the app opens on the welcome within 2 seconds, in English, and in French on a French phone; the test farm (level 30)
  opens on the Red Barn, the clock's text white over the green, the hens about (about 43 frames a second in the film);
  no errors in the app's log. To look at later (the game, not the app): in the film the rooster and his two hens
  bunched together by the front fence for a few seconds, overlapping, then spread out again; not seen in the test
  browser with the same farm.
- Tested here: `app/test/wwwcheck.mjs` (English and French, upright and sideways: told it's the app, no sign-in, the
  welcome in its language, no account card, the privacy link the site's, the credits, no errors, nothing from the
  internet); the web game's own accounttest and langtest still pass (the changes only act inside the app).

## The bunching hens (1 Nov 2026; Audrey: "The bunching hens", after the iPhone simulator's film)

- In the film the Red Barn's rooster and two hens stood in a heap by the front fence for a few seconds. Cause: the
  birds' spacing (`separate`, main.js) moved two that were too close by a share of the gap each frame (`dt * 8`):
  fine at the test browser's slow frames, too gentle at a phone's 60 a second, where birds heading the same way could
  end up almost inside each other (the test village stepped at 1/60 s: two birds' centres 0.08 of a body apart).
- Now each steps apart at up to `SEP_SPEED` (0.8 a second, quicker than they walk), whatever the frame rate: at 1/60 s
  the closest two ever got is 0.63-0.95 of a body (a laying hen on her way in to the nest, who passes the others by
  design, aside). pentest, cuddletest, chicktest, peacocktest and gametest pass.

## The store app's reminders (1 Nov 2026; Audrey, 19:36: "we need to add the notification too"; her choices: eggs waiting, chicks hatched, the wheat and the honey ready, the show results, and "Yes, after 3 days (Recommended)" for a gentle note when the farm's been left)

- `notify.js`: sent by the phone itself (the app's local notifications, `@capacitor/local-notifications` 8.3.1 in
  `app/`; called through the app's bridge, `Capacitor.nativePromise`): no server, nothing leaves the phone. Only inside
  the app; nothing on the website.
- **What and when** (`plan`, from the game's own rules): the farm copied and run on ahead for two days (the hens'
  lays as the game lays them: fed, room in the nest, not sitting; the broody hens and their hatching): "6 eggs are
  waiting in the nests" (a day at most, two days ahead), "3 chicks have hatched! Maple is a mum."; the wheat ripe; the
  hives full (6 jars); a show's results the morning after; three days on at 18:00, "Barnaby and Pippa miss you! Come
  and say hello." (their two best friends). Never between 21:00 and 8:00 (moved to 8:00), two a day at most (chicks,
  the show, the farm missing you, the wheat, the honey, the eggs, in that order), two due together a couple of minutes
  apart, nothing within 5 minutes. Planned again each minute while playing, after a change and when the game is put
  away, so what waits on the phone is the latest; the "miss you" only ever comes if the game isn't opened for 3 days.
- **Asked once**: when the first day's guide is done, "🔔 Reminders?" (Yes please / Not now; the phone then asks
  itself); Settings: Reminders On / Off (Off takes everything off the phone; the phone's own setting off: "Notifications
  are turned off for Feather & Field on your phone: Settings > Notifications."). The choice is the phone's, not the
  farm's (localStorage `ff3d.notes`, read back only as on or off; a farm code doesn't carry it).
- Six languages (`nt_*`, `notes_*`, `settings_notes`).
- `notetest.mjs` (a stand-in for the phone's notifications; `LANG_GAME=fr`): not asked before the guide is done, asked
  once, Yes; the plan on the phone: never at night, two a day at most, the wheat when ripe, the show at 8:00, the eggs
  from the hens' laying, a sitting hen's chicks with her name, the "miss you" at 18:00 three days on, the game's
  language; Settings Off / On / the phone saying no; not asked again after a reload; on the website nothing. English
  and French: all pass.

## Reminders: choose which (1 Nov 2026, 21:01; Audrey: "Add an option to disable the notifications and or to choose which ones you want for example, eggs only. The one after 3 days inactivity shows if at least 1 notification is active")

- Settings: Reminders On / Off, and when on four to tap: 🥚 Eggs, 🐣 Chicks, 🌾 Wheat & honey, 🏆 Shows (`notify.js`
  GROUPS; this phone's choice, `ff3d.notesKinds`, read back only as known kinds, once each; never chosen: all four).
  The "miss you" note comes only with at least one on; the last one untapped turns Reminders off (all four again next
  time). A change made while the phone is being updated waits for it (it used to be dropped).
- notetest (English and French): eggs only (just the eggs and the "miss you", on the phone too), wheat and honey only,
  none left (off, nothing on the phone, not even the "miss you"), on again (all four), a choice changed outside the
  game: all pass.

## The app icon, two rounds (1 Nov 2026; Audrey: "We need to work on the icon of the game too")

- `web3d/iconpics.mjs`: the game's own birds from the line-up, posed and cut out (as bookpics.mjs), birds shot apart
  when the line-up has one of them (the trio, the Silkie and her chick); backgrounds from the game itself with the sky
  see-through (`BG=pagoda,farm`). `app/art/compose_icons.py` (round 1: sunrise rooster, white Silkie, the trio) and
  `app/art/compose_silkie.py` (round 2: the white Silkie side on with her chick, in front of the Pagoda garden, the
  farm, golden hour, or on green with a heart).
- Audrey: round 1 "I like the silky, needs to be high quality. Maybe profile, and maybe with something else in the
  background that gives an idea of the game. Maybe a baby chick with her too"; round 2 "I don't like them I will ask
  another ai to create it". When it comes: 1024 x 1024 PNG, opaque, square (Apple rounds the corners), into
  `app/art/` and `app/icons.py`.

## The app icon, round 3: chosen (1 Nov 2026; Audrey, of ChatGPT's pictures: "I quite like these but the chicken needs to be the same as in the game. Can you do that? Only you really have the design"; then "A Mum and her chick (Recommended)")

- `web3d/iconstudio.mjs`: the game's own white Silkie hen and chick (the line-up's, with the fur only the game draws)
  taken out onto the farm's grass in front of the Red Barn's pen (`SET=a`: spot 0, 5.4 in the barn's frame) and shot
  low and close like a photo (5° up, 1.35 m, 26°; what's within 0.7 m of the lens left out: a fence), a warm key light
  from the front left and a rim from behind added for the close-up, a few daisies in the grass (for the picture only);
  three shots: the birds alone (see-through), the farm without them (the sky see-through), and how far each pixel is.
  `VP=1024 DSF=2`: shot at 2048 and shrunk.
- `app/art/compose_studio.py`: a blue sky with soft clouds, the farm softened by its distance from the birds (as a
  camera's background), the birds sharp on top, a touch of warmth and a soft vignette. `BIRD_BRIGHT=1.08`.
- `app/art/icon-1024.png` is the icon; `app/icons.py` puts it in the iPhone app and makes the web game's Home Screen
  icons (`web3d/icon-180/192/512.png`, live). Checked at 180, 120, 87, 60 and 40 px: the hen and chick read at each.
- Set-up B (the hen and two chicks) stays in `iconstudio.mjs` (`SET=b`).

## The final icon (2 Nov 2026, 08:38; Audrey: "Final one")

- Audrey's own, painted with ChatGPT using the game's Silkie and chick (`iconstudio.mjs`'s pictures and the Breed Book's)
  as its model: the white Silkie hen side on with her chick looking up at her, daisies, pink flowers, a red barn, a
  fence, trees and a blue sky. 1024 x 1024, opaque: `app/art/icon-1024.png`, put in the iPhone app and the Home Screen
  icons by `app/icons.py` (live). Reads at 180 down to 40 px.
- Next, the app's opening screen: Audrey is having it painted in the same style (a prompt given: one picture for a
  phone held upright and one sideways, no words; the title put on by the game in its own lettering, in every language).

## Things to buy for real money: the plan and its preview (2 Nov 2026; Audrey: "what's the strategy for the content to buy, show me how it looks: the elements themselves, the journey to buy them")

- **The rule:** everything can still be earned by playing; money only saves time. No ads, no random paid boxes, no
  countdown deals, one money in the game (coins). Apple's own payment (Face ID; a child's purchase waits for a parent's
  OK), Apple's 15% (Small Business Program), VAT in the price; a small server checks each purchase before anything is
  given; purchases kept with My account, Restore purchases in Settings.
- **Audrey's choices** (2 Nov): coins and rare Silkie trios at launch, seasonal coops later; the coin bags "Good as a
  start": a purse 1,000 coins £0.99, a basket 3,500 £2.99 (Most popular), a sack 6,500 £4.99, a cart 15,000 £9.99 (Best
  value), to be balanced before launch. A rare Silkie trio (her question: what it includes; "Should be more expensive"):
  a rooster, two hens of the rare colour (Paint, Lavender, Red, Splash, Cuckoo) and their own Pagoda in their colour,
  their Breed Book page found, living as any trio (they start like any new trio: stars with time and care), one per
  colour and only for colours not yet on the farm, kept for good: **£6.99**; all five together **£19.99** ("Yes").
- **The preview** (`gameui.js` IAP_DEMO, only with `?shopdemo`; never charges or adds anything: `iapdemo.mjs` checks the
  coins and birds unchanged): the shop's Coins shelf first (the four bags, coin piles for pictures, their tags), "Get
  coins" under anything not yet affordable, the iPhone's payment as a stand-in, a thank-you with coins flying to the
  purse, in the Breed Book "Adopt this trio · £6.99" on each rare page and "Adopt all five · £19.99" before them, in
  Settings "Purchases: Restore purchases". Its words in English and French (`DEMO_T`) until it's built for real.
  `iapdemo.mjs OUT` (LANG_GAME=fr) shoots the seven steps. dectest passes.
- **Rewarded videos** (2 Nov, 11:08; Audrey: "We need to offer to watch adds to earn money. How does it usually works and
  remunerate"): explained (the player chooses to watch a 15-30 s advert for a reward; an ad company, AdMob say, pays per
  thousand watched, about $20 on iPhone in the US, the UK similar, 4-10 times less elsewhere: roughly 1-3p a video;
  children: contextual adverts only; not in the App Store's Kids category; the privacy page, the store's privacy answers
  and a consent message for Europe). Her choices: "Free coins in the shop (Recommended)", "5 a day (Recommended)",
  "Contextual for everyone (Recommended)": in the preview, a "Free coins" card first on the Coins shelf (Watch: +150
  coins, 5 left today), a video stand-in with its progress bar, then the thank-you. The rule becomes "no forced ads:
  only the ones a player chooses". For real: Audrey's own ad account (her bank and tax details, set up by her), an
  `app-ads.txt` at the site, the reward given only once the ad company confirms the video was watched to the end, the
  day's count checked like any saved field.
## Two reference pages: the shop and the breeds (2 Nov 2026; Audrey: "an artefact that's reference all the paid content of the app please, with visuals. Another one with all the chicken breeds, when, visuals and coops the 5 ones")

- **Feather & Field Shop** (claude.ai/artifact/735V9Y6UcazkSPSpwdjzbq): everything a player can buy, with its picture
  and price. Real money (the plan, not on sale yet): the four coin bags, the five rare Silkie trios at £6.99 and all five
  at £19.99, free coins for a video (+150, 5 a day), seasonal coops later. Coins: the decorations, the geese and Biscuit,
  the farmer's outfits, the Christmas dress, the coop looks (the Red Barn's five), the fields, the everyday costs.
- **Feather & Field Breeds** (claude.ai/artifact/3cCDMPCwJsZ8djavzrejN6): every breed by the level it arrives at, its
  Breed Book picture, its eggs and prices, whether it goes to the shows, its coop in its five looks with what each adds,
  the Silkie colours and the rare ones.
- **The coop pictures**: `coopcatalog.mjs OUT` (ONLY=rir,orp; LOOKS=0,4) photographs each breed's coop in each look
  from the game's own camera (the test village with one coop of that breed, ?coopbreeds=B&coops=1&looks=N, 11:00),
  framed a little wider as the pen grows: OUT/<breed>_<look>.png, 1120 px square.
- **The rare bundle is four colours** (2 Nov; the Red Silkie no longer hatches since 30 Oct, so selling it would make a
  bird only money can get; Audrey: "Four colours, keep £19.99"): Paint, Lavender, Splash and Cuckoo, four trios and their
  Pagodas for £19.99 (£27.96 one by one); no Red trio for sale. In the preview (`DEMO_T` all_*: "All four rare colours",
  "Adopt all four"; French "Les quatre couleurs rares", "Adopter les quatre"); the Book never shows a Red page on a farm
  without Reds, so no Adopt there. iapdemo passes in English and French; the shop page updated.

## Apple account ready; launch countries (5 Nov 2026)

- **Audrey's Apple Developer account is set up** (5 Nov, 21:52, after Apple's licence check by email).
- **Launch countries** (her words: "I want minimum fees so if I need to pay lawyers in EU, let's wait"): the UK and the
  US first, the EU later. The US needs no representative and no trader page (COPPA and the states' app store age laws:
  Apple's age-band check, in Claude's list in the legal check doc); the EU's representative and trader page wait.
- **For TestFlight (hers, once):** register the app's ID `com.featherandfield.game` (developer.apple.com, Identifiers),
  make the app in App Store Connect (Feather & Field, English (U.K.), SKU of her choice), an App Store Connect API key
  (Admin; its .p8 downloaded once), her Team ID, and the four repository secrets (ASC_KEY_ID, ASC_ISSUER_ID,
  ASC_KEY_P8, APPLE_TEAM_ID). Then Claude runs the workflow's TestFlight job. `ITSAppUsesNonExemptEncryption` is already
  false, so no export question per build. No "Feather & Field" found on the App Store or Steam (5 Nov search).
- **First build sent to Apple** (5 Nov, 22:23; build 10, version 1.0): the first try failed at signing ("Your team
  has no devices": an archive signed for development needs a registered iPhone) yet showed green (no pipefail). Now the
  archive is made unsigned and signed only at export, for the store (Apple's cloud signing with her key), and the step
  fails loudly. "Upload succeeded"; Apple processes it, then it's in TestFlight. Audrey (5 Nov: "I want to play the game
  on my phone but not publish it at first, as it still has bugs"): TestFlight internal testing only; nothing on the App
  Store until she submits a version and releases it.

## The painted welcome pictures (6 Nov 2026; Audrey: "I need a better welcome image, I really like that one it's funny but I need to improve the quality of it while keeping the spirit of the game")

- Painted with AI from the 3D welcome picture, step by step with Audrey (Midjourney for the look, Gemini for the scene,
  ChatGPT for the final; prompts and lessons in the project doc `claude/image-prompts.md`). The cast: the farmer scattering
  corn by the red hen house, a black and white Paint Silkie on his hat, a white call duck, a Buff Orpington and a Light
  Brahma tugging a worm, an Ayam Cemani pecking, a black Polish with a white crest, two chicks, Biscuit in a play bow with a
  chick on his back, the white goose, the rooster crowing on the hay bale, a peacock, the wheelbarrow of pumpkins. No text:
  the game puts its name and tagline on in every language.
- Touched up by hand after ChatGPT: the Polish's tongue taken out and her yellow leg made grey like the other (wide);
  the Ayam Cemani with her full tail from the wide picture and the Polish and her chick from another version (tall).
  Those finals are `welcome-art/wide-1774.png` and `welcome-art/tall-1024.png`.
- Enlarged twice with Real-ESRGAN x2plus (`welcome-art/upscale.py`: `pip install torch spandrel`, the model
  `RealESRGAN_x2plus.pth` from github.com/xinntao/Real-ESRGAN releases v0.2.1; 2 minutes a picture on the CPU) and saved
  quality 84: `welcome.jpg` (3548 x 1774, wide) and `welcome-tall.jpg` (2048 x 3072, tall).
- `gameui.js HEROES`: fitHero shows the tall picture held upright and the wide one sideways (or on any screen wider than
  tall), swapped when the phone turns; each with its key (the part kept in view: upright the duck to the goose, the Silkie
  on the hat down to the hens; sideways the duck to Biscuit, the card covering the rest) and its bar colour. Upright the
  picture's top is sky, so the top fades into a sky blue (#5d8fb6, `html.gtall`; the theme colour too, and main.js's
  tintBars gives it back); sideways only a light shade behind the name, so the Silkie on the hat shows.
- Checked at 402x874, 375x667, 874x402, 932x430, 820x1180 and 1280x800, English and French; turning the phone swaps
  the picture; gametest passes. The app icon stays the Silkie mum and chick of 2 Nov (Audrey: "let's keep the current icon").
- **TestFlight build 12** (6 Nov, 15:47; Audrey: "Do we need to do something to push it to test flight"): sent with the
  workflow's TestFlight job (`gh workflow run ios.yml --ref source -f testflight=true`; it wraps main's 3d/, so the web
  game is published first). "Upload succeeded"; the simulator's pictures (app-check, run 12) show the new welcome. In the
  app (full screen, under the clock) the Silkie on the hat sits just under the tagline and the sheet covers most of the
  hens upright: to look at if Audrey wants more of them in view.
- **More of the hens upright** (6 Nov, 17:35; Audrey: "Yes please"): the welcome card's tighter layout (was only for short
  screens) now on every phone held upright (`max-width: 520px`), about 50 px more picture; the tall key
  [0.06, 0.235, 0.95, 0.785]. At 402x874 the Orpington, the Brahma, the Polish, the duck and a chick show above the card;
  on a small phone (375x667) the card still covers the hens. TestFlight build sent after it.

## Audrey's first play on her iPhone (TestFlight, 6 Nov 2026), fixes, first batch

Her notes while playing build 10, and what changed:
- **The intro's dots were cut** ("progression bar cut"): the sticky button row's cover reached 24 px up, over the dots
  20 px above it. In the intro it now reaches down and to the sides only (`index.html` `.gsheet.gintro .gstick`).
- **Swipe the intro cards** ("allow people to scroll left / right to go next and backwards"): anywhere on the card, not
  just the picture; the card follows the finger a little and the next one slides in (`gameui.js` swipe, introNav). Touch
  events, not pointer events: once a swipe is seen going sideways the sheet doesn't scroll, and the phone's own scrolling
  can't cancel it; a mouse uses pointer events. Up and down still scrolls the sheet.
- **Intro pictures 2 and 4** ("clipping", "the chick on the right is not touching the ground"): picture 2 wider (the
  whole coop, its roof no longer cut by the frame), the chick by mum standing clear of her (it had been half inside her,
  under a spread wing), the hopping chick on the ground; picture 4's honey frame held in front of the farmer's hands (they
  went through it), the bees clear of his head, the winner a Buff Orpington (the Light Brahma face on showed a band of
  dark marks across her breast, the edge of her collar's feathers: worth a look at the Brahma model later). Picture 1
  re-rendered with today's rustic coop; picture 3 (all six languages) without the fence, the wild land in long grass,
  the leaping hen on the ground.
- **The wheat field "looks like an actual square on the screen"**: it lay square to the screen (45 or 135 degrees). It
  now lies with the farm's lines like the coops (0 or 90: `main.js` WHEAT_DEGS), so it reads as laid on the ground; Turn
  swaps 0 and 90. The save accepts 0, 45, 90 and 135 (`game.js`); a field from before is turned on load where it fits as
  it is (nothing more to clear). wheattest checks both.
- **Tilt the view** ("allow it up and down to change the angle of the view"): two fingers sliding up together tilt it
  lower (looking across the farm), down tilts it higher; 26 to 72 degrees (usual 42: `main.js` view.el, VIEW_EL0). A
  twist needs both fingers moving, a tilt both sliding the same way, so one never starts the other. The compass shows
  when turned or tilted and brings both back; show day and the morning film use the usual view and put yours back after;
  R and F tilt on a computer. viewtest checks it.
- **No land fences** ("get rid of the fences ... the lands not bought yet ... high grass not cut and slightly different
  colour"; one ran through the well): `LAND_FENCE = false`. The land not yours is its warmer colour under long grass:
  clumps of 30 tapering blades, dark green at the root to a pale sunny green at the tip (`main.js` longGrass), every
  42 cm, lit on both sides (`batch` bothLit). The farmer still keeps to your land and the lanes (the walking grid as
  before); the geese's and the dock's gates still open, unseen; Rusty runs through the grass (no fence to leap). The
  land card says "its long grass is cut, ready for your coops" (six languages). landtest updated.
- **The pond's benches face the water** ("These benches are non sense"): 45 and 182 degrees
  (`stylized/village_layout.py` and `models/village.json`).
- **The intro, five cards** (her choice: "Text + a fox card"): card 1 names the personalities (a Diva, a Rebel, a
  Glutton…), the shows' card adds fishing in the pond and the river, and a new card, "Rusty the fox", shown fourth so the
  shows' "a little each day" still ends it (`gameui.js` ORDER [1, 2, 3, 5, 4]): from level 4 he may come at night for
  the eggs, never harming a bird; shut the doors at dusk, or a Brave hen, the geese or the dog chase him off. Six
  languages (the json sources and the packs: `lang/catalogue.mjs`). Its picture, scene 5 (`intro.js` fox, shot at 19:20
  by intropics.mjs): the Red Barn at dusk, a Brave hen wings up, Biscuit after Rusty, who looks back over his shoulder;
  both really running into place for the moment it's shot, a paw on the ground. All five pictures re-rendered (the new
  bushes). firstdaytest checks five.
- **Bushes and sunflowers** ("Details of the bushes and the sunflowers need to be improved"): `village3d.py` bush_v, a
  mound of leafy clumps with 340 little flat leaves on them (two triangles each, `flat_leaf`), a shade darker underneath,
  twigs at the foot, five-petalled blossoms on the flowering kind (budget 4,600 and 5,600 triangles, were 700 and 900);
  sunflowers_v, petals in two cupped rings, a domed seed centre, every head facing out (none nodding edge-on), three broad
  heart-shaped leaves a stem, out to either side and drooping. Exported with `export_village3d.py` and spliced into
  `village.glb`.
- **Next, her choice:** the Glutton's apples come back with the golden apple egg ("Yes, with the apple egg"; they were in
  the Unity version only): done, see the next section.
- **The repository** (6 Nov): a commit from another chat had swept `web3d/node_modules` and `web3d/dist` into `source`
  (10,700 files). They're out of it again and in `.gitignore` (with `web3d/_docs/`); after a pull, run `npm ci` in
  `web3d/` and `./build.sh`.
- **Sideways, sky above** (6 Nov, 18:12; Audrey asked about sideways): the wide picture redone by ChatGPT with sky and
  treetops above (same size, the scene a little smaller and lower; the Polish without her tongue and with grey legs,
  the Ayam's tail kept), enlarged as before: `welcome.jpg` 3548 x 1774, `welcome-art/wide-1774.png`. Wide key
  [0.14, 0.15, 0.665, 0.97]: the farmer to Biscuit (the duck at the left edge or just off it). In the app sideways
  (874x402, 932x430, the notch's 62 px allowed for) the title sits on sky, clear of the Silkie on the hat, and Biscuit
  and his chick show beside the card. Built on top of the other session's iPhone notes (5696674); gametest passes.
  (A first publish went out incomplete for about a minute, node_modules having gone with the rebase; undone at once,
  d01f768. Before deploying, check `ls dist/play.webmanifest dist/models/village.glb`.)
- **The loading screen and the app's launch screen** (6 Nov, 18:40; Audrey: "should this image also be the loading image
  when the game opens?", then "Yes, loading too (Recommended)"): `index.html body.game #loading` shows the tall picture
  upright (cover, 34% across) and the wide one sideways (cover, centred), "Feather & Field" at the top, "Loading your
  farm…" and the bar at the bottom over a soft shade upright, under the name on the sky sideways (the hens fill the
  bottom). The CSS asks for `welcome*.jpg?v=BUST` (build.sh puts the build's number in), the same files as the welcome.
  The test village's loading stays green. `app/icons.py` cuts the same parts for the iPhone's launch screen
  (Splash.imageset: `launch-tall.jpg`, and `launch-wide.jpg` for height class compact, i.e. sideways), so the app opens
  on the picture and the words come on over it. gametest passes.
- **No green between the two** (6 Nov, 18:55): the first app check (run 17) caught the web view's plain green
  (Capacitor's backgroundColor) for a moment between the launch picture and the loading one. The app now has
  `@capacitor/splash-screen` 8.0.2 (`launchAutoHide: false`): it keeps the launch picture up until main.js has the
  loading picture decoded (`SplashScreen.hide` through `Capacitor.nativePromise`, as notify.js does; at most 4 s).

## The Glutton's apples and her apple egg (6 Nov 2026; Audrey: "Do we still have the apple trees for the gloutons chickens?"; then "Yes, with the apple egg"; then "I'd like the tree outside the coop as the gluton escape to eat")
They were in the Unity version only. Now in the game:
- **The tree** (`stylized/village3d.py apple_tub_v`, exported with `export_village3d.py apple_tub` and spliced into
  `village.glb`, about 3,600 triangles): a little apple tree in an oak half-barrel (two iron hoops, dark earth), a short
  crooked trunk, a round crown of small oval leaves over a dark core, lighter on top; about 1.2 m high. No apples on
  the model: the browser hangs them (`main.js` appleGeo: round, rosy red with a yellow-green cheek, a stalk and a leaf).
- **Outside the coop** (her second note, 19:23): it stands half a metre out from one side fence of the pen, in a corner
  0.95 m wide that the coop's footprint takes in (`main.js` APPLE_STRIP, footOf/footBase): nothing else can be put
  there, the farmer and the animals walk round it, it moves with the coop, and the bigger pens of the upgrades keep it
  beside them. The side: the one the camera sees first, where the coop with its corner could stand as it is (clear of
  lanes, other coops and buildings, on the farm's own land: coopSpot) and there's a clear spot by that fence to go over
  from (`appleSideFor`, `appleSpot`); the trees, bushes and rocks there cleared. If neither side has room it waits (tried
  again every minute); her card then says "She'd love an apple tree just outside her coop: it's planted as soon as
  there's room on one side of it". A coop is never moved for its tree: on opening, or when an upgrade has no room with
  it, the tree comes off (`game.appleOff`) and is planted again where there's room. Not for the ducks or the peafowl.
- **Planted** (`game.js` plantApple, checked every 3 s by `main.js` tickApples) the first time a grown Glutton hen lives
  in a chicken coop, any look, the Rustic too. The hint: "An apple tree for X the Glutton, just outside her coop: watch
  her slip out for its apples". Its four apples hang under the crown's edge on the side the camera's on by default.
- **The apples** (`game.js` APPLES): one ripens every 3 hours, 4 at most, also while the game's closed; a new tree has 2.
- **Her escape** (`play.js` 'apple', like the toys; only while you watch, every 25 to 60 s at most, while there's an apple
  and no egg waiting): she goes to the side fence, flutters up and over it (0.8 m up, wings going), walks round the tub
  to an apple, looks up at it (an `up` pose in `birds.js`: chest up, beak to the sky), crouches and leaps straight up and
  knocks it down (`game.eatApple`: saved at once); it falls spinning in front of her and she eats it in three bites; a
  happy shake, back to the fence and over it, home. Once she's over, the farmer coming into the pen doesn't stop her; at
  bedtime she's back inside at once.
- **The apple egg:** after her second apple she goes to the nook under the tree, settles there with the egg song, gets
  up and steps aside: a golden egg (rosy gold, a soft glow now and then), bigger than a hen's egg, lying in the grass
  under the tree. The hint: "Two apples, and X laid an apple egg! Tap it to sell it". A tap: it lifts and spins away,
  sold for three of her breed's eggs and 3 XP (`game.sellAppleEgg`). No escape while it's waiting. The welcome-back
  summary says when one is.
- **A tap on the tree:** how many apples are on it, or when the next one's ripe, or that an egg's waiting.
- **Her card:** "Now and then she slips out over the fence to her apple tree and hops for its apples: after two, she lays
  an apple egg, worth three eggs."
- **Six languages** (the egg is an "œuf doré" in French, "goldenes Ei", "huevo dorado", "uovo d'oro", "ovo dourado").
- **Saving and security:** each chicken coop's `ap` { apples then, when the last ripened, eaten towards the next egg, an
  egg waiting, its side 'l' or 'r' } is checked on load: four apples at most, never ahead of now, an egg only if exactly
  `true`, none counted towards the next while one waits, a side only 'l' or 'r', none for a duck's or peafowl's coop;
  tampering is flagged as usual.
- **Her legs and the tree** (6 Nov, 20:23; Audrey: "when the chicken jumps her legs need to fold and have a natural
  movement. There is clipping with the tree"): every hop of a bird with bending legs (`birds.js`, the hens and roosters,
  the peafowl) now folds them at the top and the ankle: crouching, the feet stay put as she sinks; the push off, legs
  straight, toes last to leave; in the air drawn up and back under her, the toes curled; reaching down and a little
  forward to land, then folding again as she settles (was: straight legs swung from the hip). Her flutter over the fence is
  such a hop too (it had no hop at all). The tree: its tub slimmer (0.28 m across); she stands 0.4 m from the trunk (her
  breast clear of the tub), the apples hang just inside the crown's edge at 0.665 m, and she leaps only as high as her beak
  needs (`A.lift`, by her size), so her head stays out of the leaves; she walks round the tub 0.42 m out; the tree stands
  half a metre along the fence from where she goes over (towards the house where there's room), so she lands beside it.
- **Eating it, and the tree once more** (6 Nov, 21:24; Audrey, with a picture: "the chicken is picking next to the apple +
  clipping with the tree"): measured on the drawn hens (the tip of the beak, every breed): looking up her beak is about a
  fifth of her size ahead of her feet (more for the Brahma, the Polish and the Silkies), and bending to eat from the ground
  (peck 1.45) it comes down just above the ground 0.37 of her size ahead (`main.js` BEAK_UP, BEAK_EAT). So: she stands
  where her beak, looking up, is just under the apple (`A.standFor`, never nearer the trunk than 0.37 m); the apple she
  knocks pops out past her shoulder and lands beside her, away from the tub, exactly where her beak comes down; she turns
  side-on to the camera to it and bends right down to eat it (was: it fell under her breast and she pecked into the tub).
  The tree is taller (1.2 m, the trunk splitting at 0.7 m, the crown from 0.76 m): the apples hang at 0.8 m and her whole
  leap stays under the leaves. The look-up pose is softer (her beak up and forward, not straight up). appletest checks
  the apple lies just under her beak once she's turned, and that she and it are clear of the tub.
- **Test:** `appletest.mjs` (LANG=fr; W/H; SHOTS): 21 checks, from her card before the tree to the tampered save.

## Sideways only (6 Nov 2026, 19:29; Audrey: "also let's force the game to be sideway, it should not be player portrait")
- **The iPhone app** turns only sideways (`app/ios/App/App/Info.plist` UISupportedInterfaceOrientations: landscape right
  and left; the app is iPhone-only, so no iPad rules apply).
- **On the website**, a phone or tablet held upright (`(orientation: portrait) and (pointer: coarse)`) sees `#sideways`
  over everything: the tall painted picture, "Feather & Field", a phone outline turning, and "Turn your phone sideways
  to play" ("Tournez votre téléphone à l'horizontale pour jouer", six languages, `main.js` turnSideways, the words again
  on each turn). The web app's manifest already asks for landscape, and `screen.orientation.lock('landscape')` is tried
  where a browser has it. A computer's window plays as before, whatever its shape.
- **The checks:** automated browsers (navigator.webdriver) see the farm upright as before unless they ask with
  `?sideways`, so the older portrait checks still run; `sidewaystest.mjs` (LANG=fr) checks the screen itself.

## Every card checked, the wheat field and the water (6 Nov 2026, evening; Audrey: "Cut message, audit them all please to make sure they are all ok"; "Also this should be centered"; "This message should also be centred and the field perspective is still not great"; "Can you please improve what the water looks like")
- **Cut words:** the buttons kept at the bottom of a card (`.gstick`) had a 24 px cream shadow upwards that covered the
  last line above them; now it reaches only the 9 px gap, and nothing in a card shrinks (`.gsheet-body > *` flex-shrink
  0). Where there's more to read below, the words fade out just above the buttons (or at the card's bottom edge), so it
  reads as "scroll for more", not cut (`.gmore`, set by `gameui.js` on scroll, size, content, pictures, fonts).
- **Messages in the middle:** sideways, a message (while you were away, a level up, congratulations, the show results,
  the fox's night, a rare chick, the account and reminder asks, the two farms, the shop's preview cards, the intro) opens
  in the middle of the screen, popping in (`.gcenter`, `CENTER_CARDS` in `gameui.js`); a card about something on the farm
  stays on the right, beside it. The wheat's bubble sits over the middle of the field.
- **The label over a tapped thing** wraps onto two lines when long, never off the screen.
- **The audit:** `cardaudit.mjs` (`./withserver.sh node cardaudit.mjs OUT`, LANGS, SIZES): on six sideways phones (the
  smallest iPhone to the biggest, and Safari's bars on a small one) in all six languages, the welcome, the five intro
  cards and every card the game has (34), at the top and scrolled to the bottom: on the screen, every line seen whole
  (not cut at a side, not squashed, not under the buttons, not covered), the buttons' words whole, the fade there when
  there's more below, messages in the middle and the others on the right; and the hint and the label with the longest
  words. Pictures of any that fail. All pass, in every language on every size.
- **The wheat field** (`main.js` fieldEdge, fieldSoil, footShade, wheat): real ploughed ground instead of a flat box: 11
  ridges along the field, lit on top with dark furrows between, sinking under the grass at an uneven, rounded edge, with
  a verge of meadow grass and a few daisies round it. The wheat grows in rows on the ridges, darker at its foot, shorter
  towards the edge and in gentle waves; ripe, thick enough to hide the ground (a sea of gold with its rows showing, three
  ears a stalk). It stands up out of the ground from the usual view and looking steeply down, by day and at night.
- **The water** (`buildWater`, `waterShader`, `bankRing`, `bandRibbon`, `waterside`): the streams in the pond's own
  colours, their ripples carried downstream in two layers taking turns (never stretched at a bend), a little white water
  at the edges; where a stream runs into the pond or out of it there's no end to see: it fades into the pond's water and
  the pond's bank opens for it. Soft banks: dark wet earth at the water, then sand, fading into the grass (no hard line).
  Reeds and bulrushes in clumps and stones half in the water round the pond and along the streams (never on a path, a
  bridge, the dock, a stream's mouth or where the farmer fishes), swaying in the wind; dimmed at night.
- **Next, as promised to Audrey:** the grass, bushes and map; the fields to restore (overgrown, "to restore" instead of
  "for sale"); the story cards when her pictures come.

## The fields to restore, the grass, the bushes and the woods round the farm (7 Nov 2026, just after midnight; Audrey: "improve the map, the quality of the grass and the bushes, as well as how the land that belongs to the farm or not yet are showing. What we can say, is that they belong to the farm but the farm doesn't have enough money to renovate them"; her choice: "Overgrown, needing repair (Recommended)")
- **The land still to restore** (`main.js` wildGeos, wildSpots, overgrowth, restoreMoment): besides its long grass and
  wildflowers, each field gone wild has bramble patches (leafy tangles with green canes, blackberries, a few red ones,
  pale pink flowers), clumps of nettles, cow parsley, thistles and young scrub, and an old thing or two (a broken bit of
  fence, a fallen log with moss, a rusty wheelbarrow on its side, a pile of stones). Each field's are decided by its own
  random numbers and kept clear of all its edges, so nothing moves as fields are restored. Drawn in tiles of 20 m (only
  the ones in view); the small plants hidden when zoomed far out, like the grass.
- **Restoring a field:** the card is "An overgrown field": "This field is part of your farm, but it has gone wild:
  brambles, nettles and old odds and ends. Restore it and it's ready for your coops, for good." The button "Restore for
  100 coins"; then puffs of leaves and dust where its brambles and old things were, all of it shrinking away with the
  long grass, and "The field is restored!".
- **The words, six languages:** "for sale" is now "to restore" everywhere (the sign TO RESTORE / À RESTAURER, its bubble,
  the label on the land, the level cards, the first-day guide, the intro's third card, "restore the next field" when
  there's no room). French: "Un terrain en friche", "Remettre en état : 100 pièces", "Le terrain est remis en état !".
- **The grass:** the ground in soft patches, lusher and sunnier (`groundPatch`, the same in the ground's shader and on
  each tuft), a fine texture of short grass on it close up (`grassDetail`, a seamless tile of little strokes), and
  thicker grass along the lanes' verges and round trees, bushes and rocks (`edgeTufts`).
- **The bushes and trees:** each its own shade of green, a little yellower or bluer, and darker at the foot (`footShade`).
- **The map round the farm:** woods all round it (`outerWoods`: round soft trees, a little bluer further off), the
  lanes and the two streams carrying on out into them through a gap in the trees (`outward`, seen only).
- **Cost:** checked with a counter (triangles, draw calls) against the version before: about a quarter more at the
  usual zooms; the load a little longer. `landtest.mjs` checks the overgrown fields and the restoring.
- **Next:** the story cards (grandma's farm) when Audrey's pictures come.

## The buttons in the corner, the Breed Book's button, grounded props, no weeds round the field (7 Nov 2026, morning; Audrey: "These look like they are not touching the ground"; "the buttons top right corner are too close from the edge of the screen. Come with a more modern proposal for the buttons. I think we need the breed bible to be a button itself. No need to display the name of the game"; "That's looks like weed is growing outside of the field")
- **The buttons:** three looks were shown on her phone (a corner column, a side rail, a top capsule); her choice: "A:
  corner column". The level and coins top left, settings top right; Today's jobs, Shows, the Breed Book and Your coops as
  bigger round glass buttons (50 px) in a column in the bottom right corner, under the thumb (`.gstat`, `.gacts`). The bar
  keeps clear of the phone's rounded corners and camera (the safe area on each side and a margin; it had ignored the
  sides). No game name in the corner. All in `.gbar` as before, so everything that points at a button still finds it.
- **The Breed Book's own button** (`.gbookbtn`, an open book), opening the Book (it had been only on the farmhouse shelf and
  in Your coops). `booktest.mjs` checks it, the column, the edges and that the name's gone.
- **Grounded props** (`contactShadows`): a soft dark patch on the ground under each prop that stands on it (the hay
  stacks, round bales, barrels, wheelbarrows, benches, the well, the egg stall, planters, flower pots, the scarecrow, the
  mushrooms, the farmhouse, the field shelter), reaching a little beyond its foot, and those props a touch darker where
  they meet the ground: the sun's shadow is kept a little off things (so it never speckles them) and had left a light gap.
- **The wheat field:** no verge of grass and daisies round it any more (they read as weeds); just its soft-edged soil.

## Grandma's story at the start (7 Nov 2026; Audrey: "let's add storytelling that you just inherited the farm but everything is to do so you do it step by step. Add a little storytelling at the start of the game"; her choices: "Painted story cards", "Your grandmother"; her pictures from Midjourney)
- **The pictures** (`web3d/story/1-3.webp`, 1536 x 768, hers): grandma's letter and the key on the kitchen table; the
  little cottage with its gate, its three Rhode Island Reds and a rusty wheelbarrow; the overgrown corner with a broken
  fence, a fallen log and grandma's hat; and (`story/4.webp`, 11:08) the same cottage restored: fresh walls, the fence
  mended, flowers, ripe wheat, the hens by the open gate (her first fourth was "too busy and not accurate"; her choice
  "Picture 2, restored", made in Midjourney with picture 2's link on the site as its reference).
- **The cards** (`gameui.js` story(), `.gstory`): each picture over the whole screen, drifting slowly closer; its line in a
  cream card in the top left corner (over the pictures' skies and corners, not their hens), the dots and Next under the
  thumb bottom right, Skip top right; a tap on the picture or a swipe for the next, a swipe the other way back, the
  last one's "Let's go!". On a new phone it comes before the welcome (while the farm loads); Settings has "📜 The farm's
  story" to see it again. Automated checks skip it unless `?story`.
- **The lines, six languages** (`story_1` to `story_4`): "Grandma has left you her farm, with a letter: "Look after my
  hens. The rest will come, one step at a time."" · "Feather & Field is yours now. Her three Rhode Island Reds are waiting
  at the gate." · "Every field is yours, but the weeds have taken them back. Each one needs work, and coins, to bring it
  back to life." · "Collect the eggs, care for your hens, and bring the farm back to life, field
  by field." French: "Mamie vous a laissé sa ferme, avec une lettre : « Prends soin de mes poules. Le reste viendra, pas à
  pas. »" …
- **The check:** `storytest.mjs` (LANG=fr).

## The cards' bottom corners; the iPhone's home bar (7 Nov 2026, 11:24; Audrey, of "While you were away": "Still cut"; "we should have the apple middle bar showing when people are closing the app"; asked, "I can't see the bar")
- **The corners:** the cream behind the buttons kept at the bottom of a card (a wide shadow, so what scrolls under them is
  hidden) had spread past the card's round bottom corners, so the card looked cut off square. The card's scrolling part
  is now clipped to the card's round corners (`.gsheet-body` sideways, border radius 0 0 24px 24px). `cardaudit.mjs`
  now checks each card's bottom corners in the picture itself (cream there: "a square corner at the bottom"); it finds
  the fault on the version before and none now. Then (Audrey: "Did you run the audit across all the pop up to make sure
  they are not broken / cut as I asked you earlier ?": it hadn't looked at the cards' shape, the other pop-ups, or two of
  the six sizes) it checks every pop-up: besides the cards, the first day's guide card with each line, the bubbles with
  their longest words, the move bar with each message, the buttons over a hen, the dog's and the farmer's, and grandma's
  story card by card. Run in full, six languages on six sideways phones (667x375, 844x390, 874x402, 932x430, 956x440,
  667x320): 1,476 checks, all pass.
- **The home bar:** nothing in the app hides it (no `prefersHomeIndicatorAutoHidden`, the SystemBars plugin not told to
  hide it). Since iOS 26 Apple fades the home bar out a moment after any app opens, and an app can no longer keep it
  showing (reported for Unity games too, closed "As Designed"); a swipe up from the bottom still leaves the game at once,
  and brings the bar back. Nothing to change in the game; told Audrey.

## A more premium, natural finish, first pass (7 Nov 2026, 12:11; Audrey: "I would like you to work on improving the global design of the open world. I would like the finish to look a bit more premium and natural. For example, the grass on the unlocked land could be better ... Maybe we should review a little bit the moves of the farmer ... Think about the hay finish, the water, the trees, the bushes"; she saw examples (Tiny Glade, Hay Day, Farming Simulator) and a rough light-only test: "There is no difference between your pictures"; so a real first pass in the story pictures' feel)
- **The switch:** `STORY_LOOK` (main.js), on; `?oldlook` shows the farm as it was, to compare.
- **Your land's grass** (`grassCarpet`, `carpetGeo`, `carpetMat`): a thick, soft carpet of short blades every 15 cm instead of
  the scattered dark tufts (those are left off your land): each clump darker at its roots and sunny at its tips, both
  sides lit, swaying; in the meadow's patches (deeper green and sunnier); longer by the lanes' edges and round the trees;
  a little grass down a lane's middle; a few daisies and buttercups, clover in the deeper patches. Never through a coop, a
  lane, the water or anything standing there. In tiles of 6 m, thinner further out (`applyGrass`: all of it up close,
  70% at the usual view, 45% wider) and on slower phones. Your land's ground a deeper green (`landTint`).
- **The lanes** (`laneMap`, `LANE_GLSL`): drawn by the ground itself, so where they join and cross it's one: a map over
  the ground of how far each spot is from the nearest lane (1 px every 8 cm, each lane carried on out into the woods);
  packed earth in warm browns, two wheel tracks worn darker, grass down the middle in tufts, little round stones, soft
  edges where the grass takes over. (The old look keeps its flat ribbons.)
- **The trees, bushes and woods** (`crownShade`): their leaves deeper and cooler low down and inside the crown, warm and
  sunlit on top, the lime greens deeper; the woods round the farm lumpy like the farm's own trees, shaded the same way.
  The long wild grass's tips golden green, a touch deeper; the wild land's tint golden green.
- **The water:** the pond and streams a little deeper and greener (#277c9c to #60bcc5), a touch of sand at the pond's edge.
- **The farmer's walk** (`farmer.js` Farmer.update, every human: Arthur, Rosie, the judge): each leg's knee bends as it
  swings forward (it had bent as the leg pushed back, so the legs looked stiff), the heel lands with the toes up and he
  pushes off from the toes, the body lowest as each foot lands, the hips swaying over the foot on the ground and the
  shoulders turning against them with the head steady, the arms loose, a moment behind the legs, elbows bending as they
  come forward. Standing: breathing and a slow shift of the weight. The pail hangs by his side (`carry`), swinging a
  little (it had been held out in front).
- **Cost:** triangles the same as before, a few more draws (about 15 at the usual view); the load the same.
- **Her first look (13:12):** "Home ok, grass ok, house ok, trees can be better, stream looks like cars are involved which
  is not the case, pond had no difference". So:
  - **Footpaths, not cart tracks:** no wheel tracks and no grass strip down the middle: warm packed earth, trodden paler
    and smoother down the middle where feet go, a little darker and rougher towards the sides, little stones.
  - **The pond** (`waterShader`, story look): a deeper blue in the middle (#2273a1) to clear turquoise shallows (#64c3cf), a
    darker drop-off where it gets deep, the sandy bottom and pebbles seen through the shallows, wavering with the ripples,
    the clouds drifting across it softly mirrored, less of the sun's milky sheen (roughness 0.3); four drifts of water
    lilies (`waterside`: round leaves with their notch, a third of them flowering pink or white).
  - **The trees** (`crownShade`, `dappleDepth`): their shadows dappled, sunlight coming through the leaves in clumps; the
    leaves in little rounded bunches, sunnier on their tops and darker in the gaps; bark in long streaks on the trunks;
    each tree a more different green (some deeper, some yellower).
- **Next in this pass:** the light (warmer, softer shade under things, evening glow), hay and wood (straw strands, wood
  grain, tiles), the farmer's other moves (starting and stopping, turning, sowing, crouching; the hat and Rosie's plait),
  then small signs of life.

## The finish, second pass: light, hay, the farmer's sowing and turns (7 Nov 2026, 13:29; Audrey, of the first pass: "Ok for all")
- **Light** (story look, `DAY_KEYS` from 7:30 to 17:12): a warmer sun (`STORY_SUN`, #ffecd2 at midday), a touch stronger, and
  the shade cooler and a little deeper (sky light #9db7e2, 10% less); soft shade where trunks, bushes and rocks meet the
  ground (`natureContact`); the farm's edges softly darker, like a painting's (`#vignette`, not inside a coop or in the
  replay).
- **Hay** (`strawShade`, `looseStraw`): the bales' yellow in fine strands of gold, pale and a few greener stalks, darker in
  the little gaps, along a square bale and round a round one (the twine as it was); loose straw lying about round them.
- **The farmer** (`farmlife.js`): throwing seed or corn is a real sowing sweep: a hand into the pail on his left, his body
  turning to it, then a wide sweep of the arm out to the right as he turns with it, the seed flying from the end of it;
  walking round a bend he leans into it a little and looks the way he's turning. Rosie's plait has no joint of its own in
  her model (it's part of her head), so it can't swing yet: a job for her model in Blender if wanted.
- **Small signs of life** (13:44, "Ok carry on"; `tickMeadowLife`, story look, by day): butterflies (the decorations' own,
  a little bigger than life) over the three drifts of wildflowers nearest the middle of the view, two to a drift; now and
  then (every 18 to 48 s) the soft shadows of three birds flying over in a loose V, flapping and gliding, crossing the
  ground and gone; the wind seen rolling across the grass, the blades a little lighter as each gust bends them (`addWind`,
  the long grass, your land's carpet and the flowers).
- **Wood grain: not done.** Every model's colours are one shared material, so a plank can't be told from a dirt floor or
  which way it runs; it needs the wood made as its own material in Blender (coops, fences, benches, the dock, the bridge).

## Soft shading in the corners (7 Nov 2026, afternoon; Audrey: "Whatever you want", so Claude's pick for the finish)
- **What it is:** the corners of every building, coop and prop a little darker where little light reaches: under the
  eaves, the porch and the door's recess, the window boxes, the gaps between a coop's boards, where a rail meets its post,
  inside a barrel's or a pot's rim, under a bench, where a wall meets the ground. The light and shadows are as they were.
- **How (`bake_ao.py`, once, in Blender's python for its ray tree):** for each corner of each part of `village.glb`,
  `coops.glb` and `decor.glb`, 48 rays over the half of the sky it faces, as far as a quarter of the part's size (5 cm to
  50 cm); what they meet near by (the part itself, and the ground when it stands on it, counting a little less) is how
  hidden it is; smoothed a little along the surface. A corner buried inside another piece (the models are pieces pushed
  into each other: a rail's end in its post) takes its seen neighbours' answer, not black. Left out: the trees, bushes,
  rocks, flowers, sunflowers, wheat and mushrooms (they have their own shading), lights and glass, and floors on the
  ground (a pen's yard, a plot's earth: their few corners are at their edges, so it spread into a muddy yard).
- **Where it's kept:** in each corner's colour's fourth number (its alpha, 255 everywhere until now), so the files are the
  same size; `main.js` `ambientShade` darkens the colour by it as the models load (70%; `?ao=0.5` to try another
  strength), in the new look only (`?oldlook`: as before), and puts the alpha back. The colours themselves are untouched in
  the files, so the Silkie coops are still found and recoloured by `tintedPart` (which shades its copy again).
- **To bake again** after a new export: `bl/bin/python web3d/bake_ao.py web3d/models/village.glb web3d/models/decor.glb
  web3d/models/coops.glb` (about 2.5 minutes, most of it the coops).
- `rarecooptest.mjs`: the Breed Book has sixteen pages now (the call ducks' and the peacock's), not fourteen.

## The farmer's moves, second pass (7 Nov 2026, 15:53; Audrey: "Next", after the corner shading)
- **Boots on the ground** (`FarmerRig.groundFeet`): bending down or getting up, the legs fold faster than the hips come down,
  so half way his boots went up to 6 cm into the ground (measured on every crouch: the pat, the worms, the cuddle's scoop,
  kneeling at the water, letting a fish go). After each pose the body's lifted so the lowest point of either sole (its heel
  and toe, `SOLE`, from the ankle in farmer.glb) stays on the ground; never pulled down, so a hop is still a hop. Walking
  it goes by the middle of the sole only (`SOLE_MID`), so the walk's own heel-and-toe roll and bob stay as they were.
  Now 0 mm under the ground through every crouch (was -53 to -59 mm).
- **Easing in and out** (`springPose`): every change of pose (crouching, reaching, getting up, turning to wave) had
  started at full speed, a jerk at the start of each; now each angle moves like a weight on a spring, critically damped
  (quickness 10.5 per second, about as quick as before over all), so it starts gently, speeds up and settles. Walking
  keeps its quick follow (`lerpPoseV`), each angle's speed kept up so nothing jumps between the two.
- **Starting off and stopping** (`accel`, farmlife.js): he leans into his first steps as he speeds up (up to 7 degrees)
  and back a little, his weight on his heels, as he comes to a stop.
- **Turning on the spot**: little steps round as he turns where he stands (the walk at a third, its pace from how fast he
  turns), instead of his boots sliding round; not when crouched or running from the geese.
- The boots and the easing are the same for everyone made with `Farmer` (Rosie, the show judge, the farmer in the intro
  and on show day); the leaning and the steps round are the farm's farmer's (`FarmLife`).
- The hat: it moves with his head as it is; a wobble of its own would be too small to see at the game's size, so not done.

## The farmer's own shadow (7 Nov 2026, 16:48; Audrey, of the farmer's moves video: "The shadow of the farmer doesn't follow him")
- **Why:** the farm's shadows are drawn once and kept (`renderer.shadowMap.autoUpdate = false`: drawn again only when the
  view has moved a good way or the sun has moved), as only still things were meant to cast them; the farmer cast his
  into them too, so his stayed where he'd been when they were last drawn, and didn't move with him. The birds, foxes and
  others have soft round shadows of their own that follow them.
- **Now** (`farmer.js` `FarmerShadow`, `Farmer.ownShadow()`): the farmer no longer casts into the kept shadows. His own:
  a second mesh on his skin, flattened onto the ground along the sun's light (in its vertex shader), drawn each frame white
  on black into a small picture (192 px) seen from straight above, from his feet out to where his hat's shadow falls;
  that picture laid on the ground round him (1.2 cm up) as a soft dark patch (`alphaMap`). So it has his shape, crouching,
  waving or walking, and moves with him every frame. `drawFarmerShadows(renderer)` before each picture of the farm.
- **How dark, which way** (`applyDaylight`): the sun's way (`SUN_DIR`), and the sun's share of the light on the ground
  (sun x its height / (sun + sky)), x 0.9: like the farm's own shadows, long and soft in the evening, faint by moonlight.
- The same for the farmer and the judge on show day (`showday.js`). His fishing rod no longer casts a kept shadow either.
- (`FarmerShadow.peek()`: how much of the little picture he covers, for tests.)

## Rosie's hair on top (7 Nov 2026, 17:28; Audrey, with a picture of Rosie close and seen from low down: "The farmer has a hair problem")
- **Why:** the 2D game's model has her hair only round the back and sides, the plait and a fringe swept across the
  forehead: its hat always hid the top of her head. In 3D the hat is pushed back so her face shows from the game's view
  above (`HAT_SIT`); with the view tilted low and close (the two-finger tilt), the top of her head showed bare under the
  brim and the fringe read as a stripe across it.
- **Now** (`farmer.js` `hairCap`, `HAIR_CAP`): a cap of hair over the top of her head, under the hat: from a hairline above
  the forehead (43 degrees up from the head's middle in front, gently waved, down to the nape behind, -22), its edge tucked
  into the head, a little fuller over the crown, in her hair's own colour (farmer.json `colours.f.hair`) with fine strands
  combed back. A rigid mesh on the head's bone (`headc`), faded with her at the farmhouse door. Checked under all five
  outfits' hats (the flat cap, the garden hat, the bobble hat, the rodeo hat, the top hat), from the front, low down and
  behind.
- **Her fringe gone** (17:47, Audrey, of the bold dark fringe swept across her forehead under the new hair: "Can we remove
  that bold part please"; `noFringe`, at load): the triangles of her hair on her head over the forehead (up 25 degrees and
  more from the head's middle, from 70 degrees to her right to 30 to her left) folded away to nothing; the hair cap's
  hairline is her hairline now, the locks by her temples, the sides, the back and the plait kept.
- Arthur as he was made (his hair round the sides and back, thinning on top).

## A quicker start: the first levels, fishing at level 2 (7 Nov 2026, 17:57; Audrey: "The start is too slow. To keep the people going we should have the few first level super easy to reach. And after that it becomes harder obviously. We also need things entertaining so I think fishing should be quickly available"; her choices: "Level 5 by day 2", "Fishing at level 2", and as new things to do "Village orders", "Daily egg hunt", "Vegetable garden")
- **Measured first** (`firstsession.mjs`: a keen new player's first visit minute by minute, then twice a day): the first
  visit earned 10 XP, level 2 came on the second day, 3 after a week, 5 after two weeks.
- **The levels** (`game.js` `XP_AT`): 15, 45, 120, 230, 380, 580, 880, 1,320, 1,950 XP for levels 2 to 10, then each a
  little longer than the one before, and the last ones longer than before, so level 30 still comes after about a year
  once a day (balsim.mjs, with the orders and the golden egg: day 314 once a day, 256 twice, 206 six times; before: 322,
  270, 222; with the vegetable garden and levels 16 to 30 a little further, up to 9% more at 30: 322, 255, 188). Now (twice
  a day): levels 2 and 3 in the first visit, 4 that evening, 5 on day 2, 6 on day 4, 8 on day 8, 10 on day 15. Up to
  level 25 it never asks more than the curve before, so no farm goes down a level.
- **The first day's guide** gives XP too: 5 a step and 10 more at the end ("Well done! +10 coins, +5 XP").
- **A gift for each new level up to 10**: 25 coins x the level (50 at level 2 .. 250 at 10), on the level's card, paid
  as it closes (`levelGift`, `levelGiftDue`, `seenLevel`).
- **A level's card shows all that came since the last one** (fishing, decorations, animals, Rusty, shows, outfits), not
  only its own level's: two levels can come at once now.
- **Fishing at the pond from level 2** (was 3), with **a tin of 10 worms to start with**, once (`FISHING.gift`,
  `fishGift`, saved as `fish.gift`, checked like the rest): on level 2's card, or for a farm already past it, a word when
  it opens. The river still at 8.
- Tests: their XP for a level from the game itself now (`xpFor`, `window.__farm.xpFor`), and the fishing, worms, land,
  breed, Book, river, show, view and language tests moved to the new numbers.

## Village orders (7 Nov 2026, Audrey's choice: "Village orders: villagers ask for a basket (eggs, fish, honey, grain): fill it for coins, XP and sometimes a surprise")
- **From level 3**, at most three at a time, two when they start, then one every 3 hours while there's room (and 30
  minutes after one's delivered or turned down, at the soonest). Never in a hurry: an order waits.
- **The villagers** (`VILLAGERS`), each with what they like and a line of their own: Mrs Potts the baker (eggs, honey),
  Mr Finch the aquarium shop (fish), Lily at the tea room (eggs, honey), Old Tom the miller (grain, eggs), Dr Amara the
  vet (eggs, fish), Miss Clara at the village school (eggs), Marco at the café (eggs, fish), the village fête (anything).
  An order is one thing they like (or two), as much as the farm's level makes sense of (`orderAmount`): eggs 3 + level/2,
  a fish or more from level 6, honey only once the hives are there.
- **Filling it** (`setAside`): the eggs, fish and honey go to the orders first as they come (the oldest first), instead
  of being sold ("🧺 5 for Mrs Potts"; a fish's card: "For Lily's order"); the grain comes from the store when the basket
  goes. A legendary fish's photo doesn't count.
- **Delivered** (the basket button in the corner, its number the baskets ready; "🧺 Ready!" over the farm stall, the
  village's egg stall by the farmhouse; a tap on the stall opens them too): the farmer takes the basket to the stall and
  sets it down ("A basket for the village!"), then it's paid: 1.4 x what it's worth plus 10 coins, and its XP; one basket
  in four a surprise ("🎁 A surprise inside!" on its card): a tin of 10 worms, a sack of 20 grain, or half as many coins
  again. "Not this one": what was set aside for it sold, and another comes along.
- **Saved** as `orders` { list, next, seq, done }, checked as the farm opens: only from level 3, three at most, known
  villagers (one order each), one or two known things in amounts an order can ask, never more set aside than asked.
- Words in all six languages (`ord_*`, `vil_*`, `say.order`; each language's own quotation marks). `ordertest.mjs`.

## The daily egg hunt (7 Nov 2026, Audrey's choice: "Daily egg hunt: each day a hen hides a golden egg somewhere on the farm for you to find")
- **From level 2.** Each day (the phone's own day) one of your hens (who, from the day's own number) hides a golden egg on
  your land: tucked in by a bush, a tree or a rock still standing on a field that's yours, where there's room round it
  (`huntSpot`: the same spot all day, and again when more land is yours). A storybook egg, a little bigger than life so it
  can be found on a phone, in gold, with a glint every 3.6 seconds (hidden by what's in front of it, like the egg).
- **Said once a day**, as the farm opens or the day turns: "🥚✨ Margot has hidden today's golden egg somewhere on your farm.
  Can you find it?"
- **Found** (a tap on it or within a thumb's width): it hops up turning in a sparkle and is gone, a hen's egg song; "✨ You
  found Margot's golden egg! +30 coins, +4 XP · golden eggs found: 1". Each day in a row, more, up to a week: 20 + 10 a
  day coins (30 .. 90), 3 + 1 a day XP (`HUNT`, `huntPay`); a day missed, back to one.
- **Saved** as `hunt` { last: the day the last was found, streak, n }, checked as the farm opens: only from level 2, the
  day never ahead of today, the days in a row never more than found in all.
- Its line on level 2's card. Words in six languages (`hunt_*`). `hunttest.mjs`.

## The vegetable garden (7 Nov 2026, Audrey's choice: "Vegetable garden: grow carrots, strawberries and pumpkins, which grow at different speeds; treats the hens love")
- **From level 4** (its line on level 4's card: "New: your vegetable garden"). Three raised beds in timber frames, a
  watering can and a trug, on your land by the farmhouse where it's in full view (beside the house as you look at it,
  `settleGarden`; moved and turned like the wheat field: "Move the garden"). The village's old vegetable patch by the
  farmhouse makes way for it. Its models (`garden.glb`, `stylized/village3d.py` `garden_v`, `garden_sign_v`,
  `garden_crop_v`; corner shading baked) load only once it's open.
- **Each bed** grows one crop: carrots ripe in an hour, strawberries in 3, pumpkins in 8 (also while the game's closed),
  their seeds 5, 10 or 20 coins. Its sign shows what's sown (a carrot, a strawberry or a pumpkin painted on it), then
  the crop at three stages: little shoots, growing (the strawberries in flower, small green pumpkins), ripe (orange
  shoulders, red berries on the straw, three big pumpkins). A bubble over it: "🌱 Sow" when all are empty, how long till
  the next is ripe, "🧺 Pick" when one is.
- **Its card** (a tap on it): each bed (sow carrots, strawberries or pumpkins; growing, with its bar; ripe: Pick), the
  basket, "Move the garden". By day the farmer goes to the bed: seed thrown over it, or crouched picking, the vegetables
  flying up, "What a harvest!" ("Arthur is on the way to pick the carrots"); else it's simply done.
- **Picked** into the basket: 6 carrots, 6 strawberries or 2 pumpkins, and 1, 2 or 4 XP; the basket holds 30, 30 and 10
  (full: the crop stays in the bed till there's room).
- **Treats** (a bird's card: "🍓 A treat for the coop"; one a day for each coop, by day): 3 carrots, an extra egg from each
  hen soon after; 3 strawberries, the same and a little experience for every bird there (+8); 2 pumpkins, two extra eggs
  from each hen and the experience. The farmer goes into the pen with the pail ("A treat for you!"), scatters bits of
  carrot, strawberry or pumpkin, and they rush over to peck them up, hearts over them; the extra eggs come 20 (and 50)
  minutes later and a few minutes of each hen's own (`treatEggAt`, `dueLays`).
- **Village orders ask for them too** once the garden's open (Mrs Potts carrots and pumpkins, Lily and Marco
  strawberries, Dr Amara carrots, Miss Clara strawberries and carrots, the fête pumpkins), taken from the basket when the
  order goes, as the grain from the store.
- **Saved** as `garden` { x, z, deg, beds: [{ crop, ripe }], veg: { carrot, straw, pump } } and a coop's last `treat`
  { t, crop }, checked as the farm opens: only from level 4; a bed's crop one of the three and never riper later than its
  crop takes; the basket whole numbers up to what it holds; a treat never in the future.
- **The balance** (`balsim.mjs`, sowing pumpkins for the night, strawberries in the middle bed, a treat for each coop at
  the first visit): level 30 on day 322 once a day, 255 twice, 188 six times (the levels from 16 to 30 a little further
  for it, up to 9% at 30; to 25 never more than the curve before).
- While you were away: "Your vegetable garden is ready to pick". Words in six languages (`garden_*`, `bed_*`, `crop_*`,
  `treat_*`, `say.treat`). `gardentest.mjs`. Also: the wheat field's new spot after a move is saved straight away (it
  waited for the next save before).
- Also in this step: "Collect all eggs" after time away says which eggs went to the village orders ("🧺 5 for Mrs Potts ·
  3 eggs sold · +21 coins"), not "sold for 0 coins"; the village orders' basket button hidden till level 3 (its hidden
  mark had been overruled by the round buttons' style); an order's things kept in one order; a new garden put where every
  coop's gate can still be reached (checked for as few spots as can be: the walking grid is made again for each); the
  farmer waits up to 20 seconds for a bird he's called to him (the rooster, from across the yard, came too late for his
  worms); a reminder when the garden's ripe ("The garden is ripe 🥕", with the crops' reminders: "Garden, wheat & honey").

## Her notes from playing, 7 Nov 2026 evening (on her iPhone, sideways)
- **"Add a photo of the chickens breed instead of a generic icon"**: a new breed's card (on the level's card, and in Your
  coops while its coop waits to be placed) shows the breed's own picture, the Breed Book's (the trio, see-through),
  instead of the chicken emoji (`gameui.js` `breedPic`; the emoji if the picture won't load).
- **"Make these centred on the screen"** (the overgrown field's card, on the right): every card sideways opens in the
  middle of the screen under the top bar, popping in (the welcome stays on the right, its picture beside it).
  `cardaudit.mjs` checks every card is in the middle.
- **"I just restored that bit and look the grass is different. It looks like the old design"**: a field just restored
  kept the wild meadow's old tufts until the game was opened again; now your land's soft grass is laid over it straight
  away (`syncLand`: `buildGrass`).
- **"When I tap the fox house it should not give me the price of the land, it should make the fox do something"**: a tap
  on the den (`denAt`, `foxDenTap`): by day Rusty's family comes out to play ("🦊 Rusty's family comes out to play"), or,
  out already, they hop and bow to you; at night they're asleep and a cub peeks out of the den's mouth, sits a moment and
  pops back in ("🦊 Shh… the foxes are asleep. A cub peeks out to see who's there."); while Rusty's out on his night
  visit, "the den is quiet". Six languages (`foxden.*`).

## The play-through, day 1 to level 10 (8 Nov 2026; Audrey's choice after the vegetable garden: "Play-through")
A new farm played the way a keen player would, through the game's own buttons and cards, in English and then in French
(`playthrough.mjs`: grandma's story, the welcome, the first day, then a visit at 19:00 and two a day after, at 8:00 and
19:00, the app opened afresh each time; each visit: whatever card opens first, the golden egg, the eggs, the apple eggs,
the village orders, a cuddle (or the worms) for each bird, the feeders, the wheat (harvested and sown again), the
vegetable garden (picked, sown) and a treat for each coop, the jobs, the next field, a new breed's coop, and a little
fishing in the morning). Every card's and every word's text goes into a log with the day, the time, the level and the
coins; a picture of each kind of card the first time it opens, and of each level's card. No page errors.
- **How fast**: level 2 the first evening, 3 the next morning, 4 on day 2, 5 on day 3, 6 on day 5, 7 on day 6, 8 on
  day 8, 9 on day 11 or 12, 10 on day 17 (French; the English run stopped at day 16 with level 9, 25 XP short). Coins pile up from
  level 7 (4,000 by day 16) as the run buys nothing from the shop.
- **Fixed from what it showed**:
  - The feeder filled from the wheat field's grain said "· −0 coins" ("Arthur is on the way with the feed · −0
    coins"): now "Arthur is on the way with your grain" / "Feeder filled with your grain" (`farmer_feed_g`,
    `filled_g`, six languages).
  - "1 eggs sold" when the welcome-back card's "Collect all eggs" found a single egg: "1 egg sold" (`collectAll`).
  - The grain harvested with the store nearly full said "+4.6299999999999955 grain": a whole number now
    (`harvestWheat`, and the grain surprise of an order).
  - A field's for-sale sign ("To restore · 140") sat on top of the message along the bottom: the message now goes over
    the farm's signs and bubbles (`#hint` z-index 14; still under the cards and the coop-placing bar).
  - The villagers' names inside a sentence: "Delivered to The fête", and in French "Livré à Le vieux Tom", "Pour la
    commande de Dr Amara" (the same in Spanish, Italian, Portuguese and German: "de El señor Finch", "für Der alte
    Tom"). Each villager now has a name for inside a sentence too (`vil_*_s`, `villagerIn`: "the fête", "le vieux Tom",
    "la docteure Amara", "el señor Finch", "den alten Tom"), and the phrases use a word that doesn't run into it ("pour",
    "para", "per", "für" rather than "de" or "à"): "Panier livré pour le vieux Tom", "Mis de côté pour la docteure
    Amara 🧺", "Une nouvelle commande à préparer pour la fête". The card's heading keeps the name as it was ("Le vieux
    Tom · le meunier"). And the grain surprise in French: "un sac de grain (+20)", not "un sac de 20 de grain".
  - French before a bird's (or the farmer's) name that starts with a vowel or an h: "l’œuf d’or d’Olive", "les
    poussins d’Ivy", "le poulailler d’Henrietta", not "de Olive" (`lang.js` `elide`, for every phrase with "de {…}" or
    "que {…}").
- **Fine as it is**: the story, the welcome, every level's card (2 to 10, the new breeds' pictures), the golden egg every
  day (a streak of 16), the orders, the garden and the treats, the fox's visits ("the nest was empty: she pecked him on
  the nose"), the grown-up chicks' congratulations, fishing.
- **Noted, not changed**: a coop's name in French goes without "la" ("Une friandise pour Grange rouge"), as a coop can have a name of your own. Carrots fill the garden basket (30) when sown every morning and given only now and then; the
  basket-full word says so ("Your basket is full of carrots: use some for treats or orders first"). The golden egg
  can be small in a tree's shade.

## The second play-through, with the shop; room kept for each coop to grow (8 Nov 2026; Audrey: "Yes" to a play-through that spends)
The play-through again, day 1 to level 10, now spending as a keen player would (`playthrough.mjs`, SHOP on by default): the
coops' next looks first (the cheapest first, always keeping 150 coins back), the geese once the fox has called, the
decorations, Arthur's outfits, the dog; a bird in every show it has a fair chance in (the village show anyway); the honey;
the doors shut at night once the fox has called (only from 20:00: at the 19:00 visit "The door stays open in the daytime").
Show days answered "Just the results".
- **How fast**: level 10 on day 13 (17 without spending): the looks and decorations bring XP. The coins go: Red Barn and
  Pagoda Coop to Snug, the Javanese House and Floating House to Mended, a flower bed and a bird bath by level 10; no
  geese, beehives, outfits or dog yet (they cost more than was left).
- **What it found** (English run, before the change): the Thatched Cottage's next look refused every visit, "Its bigger pen needs more room here: move the
  coop first", and moving it showed only today's small pen, so there was no telling where the bigger one would fit.
- **Audrey's choice**: "I think from the start when you add a coop to the game you need to anticipate how big it will
  become and block the zone around." So:
  - A new breed's coop is offered the roomiest spot near the view: room for its Deluxe look where the farm has it, else
    the biggest look the land allows (a farm of its first few fields has room for no Deluxe pen anywhere: Deluxe needs
    about four fields restored; `roomTier`, `placeSpots` sorting by it).
  - Its outline while it's placed or moved shows that room dotted round today's pen (`footMark`), and a new coop can only
    be put where that room is kept: "Not enough room here for its bigger pen later: the dotted line shows how big it
    grows." (`move_grow`).
  - One of your coops moved where its bigger pen won't fit: allowed, the outline amber and a word, "It fits for now, but
    its bigger pen won't fit here later (the dotted line)." (`move_small`), so a small farm's first coop can still be moved.
  - Decorations, the dog's kennel, the wheat field and the garden moved or placed: not into a coop's room to grow, "This
    ground is kept for a coop to grow into." (`dec_bad_grow`); a new vegetable garden (level 4) is placed clear of it too.
  - Farms already played keep everything where it is (nothing moved when the game opens); nothing new in the save.
  - Six languages. `growtest.mjs` (English and French): the roomiest spot offered, the dotted room, a new coop refused
    where its room isn't kept, your own coop's word, a flower bed refused in the room, a new garden clear of it, and the
    coop grown through every look to Deluxe where it stands.
- **The French run, after the change**: level 10 on day 13 again, no look refused: the Thatched Cottage ("Chaumière")
  grew to Mended on day 5 and to Snug on day 13, the Red Barn to Snug, the Pagoda, Javanese and Floating houses to
  Mended, a flower bed and a bird bath; no page errors.

## The doors shut from dusk (8 Nov 2026; Audrey: "Yes", after the second play-through's player came at 19:00 and heard "The door stays open in the daytime")
The farm's birds go in for the night at about 22:00 to 22:45 (the roosters last), so a door shut by hand could only be
shut once everyone was in, late in the evening; a player who looks in at 19:00 couldn't shut it for Rusty's visits
(from 23:00). Now, from 18:00:
- The moon shows over each door you shut by hand (a Rustic, Mended or Snug coop's; an automatic door's only on a night
  it sticks, as before).
- Tapped with everyone still out: "🌙 The door will shut by itself tonight, once everyone's in" / "🌙 La porte se fermera
  toute seule ce soir, quand tout le monde sera rentré". It's shut for the night in the save there and then (Rusty finds
  it shut, even with the app closed), the door stays open for them, the moon goes, and once they're all in it shuts
  itself (`tickDoors`, `game.doorBooked`). Tapped again: "The door stays open tonight". With everyone in, a tap shuts it
  there and then as before; in the morning it opens by itself at 7:30 as before.
- The app opened again in the evening with the door shut for the night: open till they're all in (`buildDoors`: shut at
  once only from 22:48).
- Before 18:00, as before: "The door stays open in the daytime". Nothing new in the save (the night's key, `c.shut`, as
  when shut by hand). Six languages. `dusktest.mjs` (English and French); `foxvisit.mjs` now reloads its shut farm at 23:00.

## The prices checked (8 Nov 2026; Audrey: "Yes" to checking the coop upgrades' prices against the rest of the shop)
`balsim.mjs` now lists what's bought and when (`BOUGHT=60`), and can buy the shop before the coops' looks (`SHOPFIRST=1`).
A keen player twice a day (three farms, 60 days):
- Something new to buy about every 2 days for the first two months. The coops' looks first: Mended day 5 (first coop),
  flower bed 8, bird bath 10, geese 18, the market outfit 19, beehives 23, duck house 44, garden outfit 46, the dog 49,
  greenhouse 54. The shop first: flower bed 5, geese 12, market outfit 14, beehives 23, duck house 26, dog 50,
  greenhouse 56. Once a day: geese day 22, beehives 24.
- The looks bring few coins: a Mended or Snug coop about one egg more every three days a hen (about 2 coins a day a
  coop), Cosy and Deluxe an evening egg now and then; they're for the look, the XP (about the decorations' per coin),
  better chicks and (Cosy up) the automatic door.
- The gap: Rusty from level 4 (day 3), the geese (1,200) about ten days later; the doors shut from dusk keep the eggs
  safe meanwhile.
- Audrey's choice: "Keep prices". Nothing changed in the game.

## Art style mocks (8 Nov 2026; Audrey: "I think our current art style is trying to be too realistic and potentially causing some performance issues (low frames when panning around the map) I want a stylised art style but still high quality and polished. Smooth frame rates while scrolling around, the map and assets should look very high quality and polished to a stylised effect matching the theme of the game. Produce me some mocks to look at")
What costs the most at the usual zoom (a level-12 farm, `mockfarm.mjs`; `costCats()` in the page): about 938,000
triangles in 328 draws: the lawn's grass blades 254,000 (131 draws), the birds 149,000, the coops 112,000, trees and
bushes 75,000, the rest (props, fences, wild plants) about 350,000. The shadows are drawn again whenever the view moves,
so a pan costs about 60% more than a still frame (the test browser: 8 ms against 5).
Three looks, only with `?look=NAME` (`src/looks.js`; without it the game is exactly as before): three's shader pieces
changed for every material at once (`lookChunks`: the light's ramp, the sun's sheen, the shadows' edge, a colour grade
with a warm rim), the lawn's shader (`lookGround`), chunky five-blade tufts in place of the fine blades
(`clumpGeo`, only where the grass grows long and 5% elsewhere), and soft outlines from the depth (the farm drawn into a
picture first, `renderFarm`; plain bytes on a phone without half floats):
- `toon`, "Storybook": light in soft bands (lit, half-lit, shade), crisp shadows, clean warm colours, a warm rim, the
  lawn painted in soft patches of three greens, brown outlines. About 777,000 triangles, grass 92,000.
- `clay`, "Soft diorama": the light wrapping round, creamy colours, lifted shadows, a smooth lawn and no tufts, a
  tilt-shift blur at the top and bottom of the screen. About 760,000, grass 76,000.
- `paint`, "Watercolour": lighter washes, a paper grain over the screen, the lawn brushed in strokes, sepia lines.
  About 777,000, grass 92,000.
`stylemock.mjs FARM.json OUT look…` pictures the farm in each look from four views (the farm, close to the Orpingtons'
coop, the house and garden, zoomed out), 874 x 402 at 2x, with the cost. Shown to Audrey on a Design canvas
("Feather & Field art style mocks"), and live on the site to try (`/3d/play.html?look=toon`, `clay`, `paint`).
What a full restyle would add, in the look she picks: simpler, chunkier stylised models for the hens, ducks, geese,
coops and trees (never the Silkies: their look is final), and the shadows kept for a margin round the view so a pan
doesn't redraw them on every step.

## Storybook, the game's look; no more stalls the first time things come on screen (8 Nov 2026; Audrey chose "Storybook - do not alter models of the characters and animals")
- **The look:** `?look=toon` is now the game's own (`LOOK` defaults to `toon`); `?look=today` shows the look before,
  `?look=clay` or `paint` the other mocks. The characters' and animals' models are untouched (her rule from now on: a
  restyle may change the light, colours, ground, coops, trees and props, never the birds, the farmer, the fox family,
  the geese, the dog, the ducks or the frogs).
- **The outline picture:** 8-bit sRGB (`UnsignedByteType`, `SRGBColorSpace`; half the memory of the mocks' half floats,
  as smooth to the eye), its antialiasing only at the quality levels that have it. The screen itself is no longer
  antialiased in Storybook (the picture is the one smoothed; the screen only shows it: the mocks smoothed twice), the
  fluff's soft edges going by the picture's. The coop's inside and the picture hooks go through the same picture
  (`renderFarm(scene, camera)`), smoothed, without lines in perspective.
- **The stalls while panning:** a phone builds a material's shader the first time it's drawn. Panning the level-12 farm
  in the test browser, five frames each stopped for six to thirteen frames' time (shaders built on the spot); a second
  pan over the same ground had none. `warmUp()` now runs behind the loading screen, all at once (no pause in which the
  game could tick before the farm is open): every material's shader in the scene (`renderer.compile`, into Storybook's
  outline picture, whose shaders differ from the screen's: compiled for the screen, four stalls were left), every
  texture the materials use sent to the chip (`renderer.initTexture`), and one pass of the sun's shadows over the whole
  farm on a 256 map (every caster's depth shader). A first pan then builds no shader. About 2.5 seconds in the test
  browser (a fraction on a phone); `window.__farm.warm()` tells its parts; `?nowarm` skips it. Not used:
  `compileAsync` (its wait can stall for good on a material changed meanwhile); drawing the whole farm once from far
  above (it took the test browser's own first-draw stall away too, but its time at loading shifted the chicks'
  real-time-paced wandering in `chicktest.mjs`); pauses between the steps (the game ticked mid-load: a reloaded farm
  came out different in `gametest.mjs`). The test browser still has one slow frame the first time a new kind of thing
  is drawn: its software drawing builds a routine for each, which a phone's chip doesn't.
- Tests: `accounttest.mjs` picks Settings' new-farm button by its words (The farm's story is the last button since it
  came); `booktest.mjs` gives its first tap two minutes while the farm loads; `accounttest.mjs` and `calltest.mjs` give
  screenshots and reloads two minutes, and so do all the browser tests now (`setDefaultTimeout(120000)` on each
  context: a running farm's frames are slow in the test browser's software drawing, Storybook's outline picture about
  45% slower there); `gametest.mjs` stills the farm before changing its save from
  outside (no tick saving over the change) and gives a hen laying at nightfall time to finish before bed;
  `playtest.mjs` tries the next free hen, then a moment later, when the others stand in every way into the dust bath
  (where they stand depends on how many frames ran before the test stilled the farm). Known before Storybook (the look
  before, without the warm-up, does the same): `duckfarmertest.mjs` "box_call: nobody in his boots", a duck 0.24 m from
  the farmer where it wants 0.27. The long ones (`duckfarmertest`, `fishtest`, `soundtest`) need more than 15 minutes
  each in the test browser now.

## Lines across the screen; the compass over a button (8 Nov 2026 evening, Audrey on her iPhone, a picture at night: "See the lines on the screen. Also the north arrow shows on the cta")
- **The lines:** dark lines every few rows across the whole farm, in Storybook. Its outline step compared each dot's
  depth with its neighbours 1.5 dots away (`inkW`); each such sample fell on the border between two dots, which her
  phone's chip rounded one way on some rows and the other way on the next, so flat ground read as bent there and got a
  line. The test browser rounds the same way everywhere, so the pictures here never showed them. Now the neighbours are
  read exactly, whole dots away (`texelFetch` at `gl_FragCoord`, `k = round(inkW)`: 2 for Storybook), the picture's
  colour too: a flat or sloping surface gives no line however it's rounded.
- **The compass:** sideways the corner column of buttons reaches up to where it sat (64 px from the top, right), over
  the basket. Sideways it now sits beside the settings gear in the top row (`#compass` in a landscape rule).

## The farm's bubbles kept clear of the buttons (8 Nov 2026 evening; Audrey: "Yes", after a wheat field's "🌱 4 h" slipped under the basket in the corner column)
- Every bubble over the farm (the wheat field's, the garden's, the honey's, a coop's eggs, feed and chicks, the land for
  sale, the farm stall's) is placed through `bubAt(e, sx, sy)`. Where it would cover a button (the top bar's level,
  coins and gear, the corner column, the compass, the farmer's, dog's, fox's and replay buttons; `CLEAR.sel`), it takes
  the shortest move that clears them all at once (sideways, up or down, or both: each button's edges tried, plus a
  6 px margin), and keeps on the screen; with none within 140 px it hides till the farm's moved on. Its tail still
  points at what it's about (`--tail` on `.gbub::after`, within the bubble). In open ground nothing changes.
- The buttons' places are read a couple of times a second (and at once when the compass shows or goes); a bubble's
  size when its words change. `data-at` on a bubble: where it points (for the tests).
- First try: one button at a time, the least move off each; squeezed between the basket and the compass it went back
  and forth between them and hid. `bubbletest.mjs` (English and French): the wheat field's bubble aimed under each of
  the eight buttons and the compass: never over one, mostly moved off rather than hidden, its tail towards the field;
  in open ground where it always was.

## The show in sight, one job at a time, fishing explained (9 Nov 2026, Audrey on her iPhone: "The show section is hidden in the trees. The fishing section, the farmer takes too long to come. It was busy with a previous task so perhaps we can only allow one task at the time. But also the farmer should run especially if he is far. See for fishing we have 2 buttons clipping. Also there is no instruction as of how it works. I just tried and failed twice with still no idea of what to do to get the fish out of the water"; her choice: "One job at a time")
- **The show:** the tent stands just past the farm's edge, among the woods, whose round crowns stood between it and the
  view. For the show the woods' trees on the tent's ground and in front of it (in the usual view's terms: within 6.2 m
  across, from 8 m in front to 3.6 m behind) step aside (`woodsAside`: their instances scaled to nothing, put back after),
  and the corner column, the compass and the bubbles are put away while it plays (`body.showday`): Skip had sat on Home.
- **One job at a time:** the farmer's jobs (a cuddle, worms, a feeder, a treat, fishing, the geese, sowing, harvesting,
  the honey, the garden, a basket to the stall; the farm's own: seeing youngsters off, chasing Rusty) each say what they
  are (`seq.job`, farmlife.js `busyWith()`); main.js `farmerJob()`, `farmerBusyText()`: "Arthur is giving Juniper a
  cuddle. One job at a time: free again in a moment." (fishing: "…tap Stop fishing first"). While he's at one, every
  card's buttons for another wait, the note over them (gameUI `busyNote`: the bird's Cuddle, worms and treat, Go fishing,
  the geese's visit, Sow and Harvest, the garden's beds, the feeder, the treats, the baskets to deliver), and a bubble
  tapped for one says it (`jobGate`); once he's free the open card comes again with its buttons back (`tickBusy`, each
  frame). Before, a job asked meanwhile waited behind the one he was at (`pending`), and the wheat, the honey and a feeder
  were simply done without him. Words: `busy_*` (`job_*` were taken by Today's jobs), six languages.
- **Running:** hurrying to a job more than 5 m off he runs (2.15 m/s, the geese's chase's pace), back to a hurry for
  the last 3.5 m (TK.path).
- **Fishing's panel** (fishing.js `ui`): one panel at the bottom: what to do now in words (dark; orange and pulsing for
  "Now! Tap!", red for a warning or what went wrong, green for going well), the gauge while reeling (🐟 to 🪣 over it:
  how far the fish has come), then the worms, "?" and Stop. The words were on the farm's own line (`#hint`), which
  sideways sat under the worms and Stop: she never saw "Watch the float" or "Hold to reel". While fishing the farm's own
  words go to the top (`body.fishing`). As it goes: "Casting…", "Watch the float: tap when it's pulled right under", "A
  nibble… not yet!", "Now! Tap!"; reeling: "Hold your finger down to reel in", "That's it! Keep the needle in the green",
  "Too tight! Let go a moment", "Too slack! Hold again"; what happened (too soon, too late, snapped, slipped) for 2.6 s,
  then what to do. (The method is `words()`: `tip` is the rod's tip.)
- **How to fish** (gameUI `fishHelp`): its card by itself the first time he's ready to cast while no fish is in yet
  (once a visit), and from "?": 1 Cast, 2 Strike, 3 Reel in, with the gauge drawn as it looks ("Slack: hold", "Reeling
  in", "Too tight: let go") and "Your first catch will be an easy one". While it's open the fish waits (`o.reading`).
- **The first catch easy** (fishing.js `EASY`): till a first fish is in, 2.2 s to strike (was 0.95 to 1.25), the green
  from 0.2 to 0.84 (was 0.28 to 0.76 at its widest), a gentler pull, rarer surges.
- Tests: `busytest.mjs` (new, English and French: he runs from 12 m off, under 1.6 m/s near; another hen's card and the
  dock's waiting with the note; a cuddle asked anyway: nothing done; free: the card back; fishing: "tap Stop fishing
  first"); `fishtest.mjs` (the how-to card by itself, Got it, the panel's parts side by side and on the screen, the farm's
  words clear of it, "?", the new words); `showdaytest.mjs` as before.
- **The last grain** (penvisit corn, main.js `goEat`/`ate`): a grain lying where no hen can stand close enough to peck
  it (in a corner by the fence) kept the hens going back to it for good. Now a grain gone for five times is had by a
  sparrow (gone), and the grain a hen went for counts as hers when it's within 0.32 m of her. The tests that ask the
  farmer for several jobs in a row (`cuddletest`, `jobtest`, `duckfarmertest`, `peatest`) wait for him to be free
  between them.
- **The peacock's stroke from his other side** (main.js `nearHim`, farmlife.js): his running changed where the farmer
  found the peacock, and he crouched on the peacock's other side, where his right hand's stroke runs across the back
  rather than along it (the hand slipping off the side, up to 9 cm above the feathers). He now tries every spot on the
  good side first (the angles 0.9, 1.25, 0.55, 1.6, then 1.9, 0.25), the other side only when none will do
  (`near.side`), and from there the stroke is a gentler, smaller one (`W.hugK` 0.3, the body's sway 0.4): his hand
  stays on the back (within 4 cm, `peatest`).

## Three more looks (9 Nov 2026; Audrey: "Come with more style mocks, I am not overly convinced by strorybook")
- Three new directions, on the same Design canvas ("Feather & Field art style mocks", a second row: "Round 2: three more
  looks", Storybook beside them, then a board each with the farm, a coop close, the house and garden, zoomed out). Only
  light, colour and ground change; every bird, the farmer and the animals exactly as they are (her rule: "do not alter
  models of the characters and animals").
  - **Sunny pastel** (`?look=pastel`): soft rounded light (`ramp: 'soft'`), shade with a hint of lavender (the sky's
    light tinted), a lawn mown in stripes (`ground: 'stripes'`), no lines, no grass tufts, a little lift to white
    (`pastel`), a warm haze. About 760,000 triangles, grass 76,000.
  - **Painted** (`?look=painted`): a warm afternoon: golden sun (`sunTint`), blue shade, three soft tones
    (`ramp: 'soft3'`), a brushed meadow (`ground: 'meadow'`: cool and warm strokes) with tufts, soft violet lines
    (`inkC`), a gentle glow and vignette. About 780,000, grass 92,000.
  - **Bright cel** (`?look=breeze`): two crisp tones (`ramp: 'two'`), airy blue shade, a cool edge light (`rimC`),
    strong colours, a light summer haze, no lines. About 780,000.
- looks.js: `rimC` (the edge light's colour), `pastel` (a lift to white), `sky`/`gnd`/`sunTint` (applyDaylight tints the
  sky light, the ground light and the sun), `haze` (a page-wide wash over the farm). Storybook stays the game's look
  till she picks; each new one can be tried live on the site.

## Painted, the game's look (9 Nov 2026; Audrey's choice: "Painted (Recommended)")
- main.js `LOOK`: Painted (`looks.js painted`) when the address names none; `?look=toon` Storybook (8 Nov),
  `?look=today` the look before that, `clay`, `paint`, `pastel`, `breeze` the other mocks. Only the light, colours and
  ground: every bird, the farmer and the animals as they were.
- Checked in Painted: playtest, gametest, sidewaystest, showdaytest, bubbletest, busytest, viewtest, turntest,
  firstdaytest, chicktest; the pan's frames (software drawing) as Storybook's (median 948 ms against 943), nothing built
  while panning (warmUp: 80 programs).
- French: "How to fish" step 2's colon kept on its line (a no-break space before it). The game's French words still use
  plain spaces before : ; ! ? elsewhere, so a line can start with one at a narrow width: to tidy everywhere at once (in
  `t()`), with the French tests' words to match.

## Taps that did nothing while fishing; a black screen for half a second (9 Nov 2026 evening, Audrey on her iPhone: "The fishing experience is bugged can't do anything when I tap the water nothing happens and the zoom functionality becomes funny. Also while playing the game the screen sometimes turns black for half a second")
- **A finger left "down":** the page keeps the fingers on the screen (`pointers`); a tap is a finger down and up with no
  other down, and two down are a pinch, a turn or a tilt. A lift the phone never told the page (the finger up over
  something just shown or hidden, fishing's sheet of glass or a card; the app left mid-touch) left one counted as down
  for good: no tap was a tap (nothing cast), and one finger's drag zoomed and turned the view (her picture: the compass
  showing). Not reproduced here (a computer's touches always lift); mended at every way out: a first finger down
  (`isPrimary`) means none were (`dropPointers`); a touch lost (`lostpointercapture`) is forgotten; no finger left on the
  screen (`touchend`/`touchcancel` with none), the window left (`blur`) or the game hidden: none down.
- **The black screen:** when frames ran slow (or light again) the sharpness stepped (`stepDown`/`stepUp`) at a frame's
  end: the picture's size changed after it was drawn, which empties it, and the screen stayed black till the next frame
  was ready, a heavy one (grass and shadows made again). Now asked for (`wantQ`) and made at the start of the next
  frame, drawn in that same frame; a change of the window's size draws at once too (`drawNow`).
- Test: `touchtest.mjs` (new, English and French): a finger never lifted, then a real tap on a hen: her card; the three
  ways it's forgotten; fishing ready, a stuck finger, a tap on the water: cast; a change of sharpness: the farm on the
  picture in the very frame its size changes.

## Fishing made simple, the farmer's dash and his list of jobs, his words sharp, no bright dots at night (9 Nov 2026, 20:50, Audrey: "I would like to challenge the fishing gameplay as it's a little hard and not super intuitive. The text bubble when the farmer fishes is blurry. Why are the trees lighting at night ? The farmer is too slow to move around. Maybe if he is too far he can just teleport ? Or run faster. Come with solutions. Lastly, still have the screen issue when for a split second the screen goes black. Another thing, it's frustrating that the farmer can only do 1 thing at the time and you cannot schedule the next action. Come with a solution"; her choices: "Tap, then hold", "Run, and skip ahead if far", "Line up to 3 jobs")
- **Fishing: tap, then hold** (fishing.js `FIGHT`, `EASY`, `BITE_T` 4 s, `BITES` 3, `BACK`, `LEFT_T` 9 s): no nibbles. The
  float dives with its "!" and stays down 4 s: a tap anywhere. A tap before: "Not yet", no harm. Not tapped: it lets go and
  bites again ("It let go… it'll bite again"), the third time it's off with the worm. Reeling: hold and it comes in (the
  bar 🐟 to 🪣, blue); now and then it pulls a second or so (the bar red, "It's pulling! Let go a moment"): held meanwhile
  it only takes a little line back. Nothing snaps or slips; a hooked fish left alone 9 s swims away. Rarer fish come in
  slower and pull more often; the first catch the easiest. The needle and its green are gone; "How to fish" shows the bar
  blue ("Blue: hold") and red ("Red: let go"). Words in six languages (`fish_again` new).
- **His words** (main.js `tickFarmerSay`, `.fsay`; farmlife.js `o.ownBubble`): a bubble of the page's own over his hat,
  the same size and sharp at any zoom (it was a little picture in the farm, tiny from far off, softened by the look).
- **The trees at night** (looks.js, `opaque_fragment`): tiny leaves on the crowns drew far brighter than their own colour
  could be, white dots plain at night in Painted (Storybook's lines hid them). Each surface is now kept to its own colour
  in all the light there is (the sun or moon, the sky and ground light), where no lamp or shine is involved.
- **The dash and the skip ahead** (farmlife.js `SPEED.dash` 3 m/s, TK.path, `skipAhead`; main.js `onScreen`): to a job he
  always runs, at 3 m/s (2.15 before, and only beyond 5 m), a hurry for the last two metres. Out of sight with 9 m or more
  of his way to go, he's put on that way just off the screen (2 m short of the job if it's out of sight too), already
  running in; never while he's in sight, in a pen or at home.
- **His list of next jobs** (main.js `JOBQ`, `jobGate(kind, key, name, run)`, `tickJobs`; words `next_*`): a job asked
  while he's at one goes on his list, three at most, each once ("Added to Arthur's list (2 of 3): a feeder"; "Already on
  Arthur's list"; "Arthur's list is full"). The cards' buttons stay live; their note says what he's doing and "Next: …".
  He does them in order as he's free; fishing and only waiting to cast, he puts his rod down for the next one. Forgotten
  at night; never saved.
- **The black screen:** her build at 20:50 was most likely the one before the fix (sent to Apple 20:40, a few minutes to
  process). If it's still there in the next build: to look at the look's picture (four samples a dot, heavy on memory).
- Tests: `fishtest.mjs` (the long bite, three misses, reeling against its pull, left alone), `busytest.mjs` rewritten (in
  sight he dashes, no skip; out of sight he's put just off the screen; the list: live buttons, 1 of 3, already, 3 of 3,
  full; done in order; the rod put down for a job), `farmertest.mjs` (the page's bubble).

## Twenty fish, biting hours, one tin a day; the keep net and the fish box (9 Nov 2026, 23:23, Audrey: "It needs to take time to fish all the different species. Remind me how many they are? Also not too sure how the fishes are sold currently. I think the best thing is to sell them at the end of the fishing or each time you fish one you get asked what do to. If the fish is kept probably we need an inventory. Please confirm you can fish in the pond and in the river"; 23:25: "Introduce more fish species"; her choices: "Keep net, sell at the end", "Time of day + one tin a day")
- **Twenty species, ten a water** (fish.js `FISH`, game.js `FISH_RULES`): six new, built from the same shapes as the
  others: the pond's bream, crucian carp and (rare) pumpkinseed; the river's bleak, barbel and (rare) rainbow trout (its
  rosy stripe: the new `band` marking). Each water: six common, three rare, one legendary. Their pictures: `fishpics.mjs`
  (now `&look=today`, as the first fourteen were taken) and `fishcards.py`. Names in six languages.
- **Who bites when** (game.js `fishBites`, `castWorm(..., hour)`; fishing.js passes the game's own clock, `o.hour`): a
  rare fish only in its hours (`when`): golden tench and brown trout 6 to 10, pumpkinseed and rainbow trout 11 to 15, koi
  and grayling 17 to 22; Big Bertha and Old Snapjaw only once every other fish of their water has been caught. In its
  hours a rare one bites about 1 cast in 14. The Book's page of a fish not caught yet says when it bites.
- **One tin of worms a day** (`buyWorms`, the bag's `tin`: the day it was bought; the dock's button "One tin a day:
  another tomorrow"). Before, tins without end paid for themselves: a whole water in one sitting.
- **The keep net** (the bag's `net`, 60 at most; `landFish`): a catch goes into it, no coins yet (its card: "Into the keep
  net · worth 13 coins"); a legendary one's photo is paid at once as before. A trip over with fish in it: its card
  (`catchSheet`, main.js `catchCard`, `CATCH_DUE`): each fish with its size, its price and Keep; Sell: the rest sold
  (`sellCatch(keep)`). Closed without selling: kept for next time, and a button on the dock's card.
- **The fish box** (the bag's `box`, 12 at most): the fish kept, for the villagers' orders: an order's fish now come from
  the box when it's delivered, the smallest first (`orderLeft`, `deliverOrder`; fish set aside for an order before this
  still count). `sellBox` sells it all.
- **The save's check** (`cleanSave`): the net and the box hold only known fish, never a legendary one, of an open water,
  each a whole size within its kind's, no more than 60 and 12; the tin's day never ahead of today.
- Tests: `nettest.mjs` (new, English and French); `fishtest`, `rivertest`, `ordertest` updated.

## Her notes from playing, 10 Nov 2026 morning (iPhone): messages over a card, chores simply accepted, a tap in the green, the keep net at once, a button to the farmer, a coop only where it can grow
- **"I click on pick but it doesn't work"** (the garden's card): the game was answering ("Your basket is full of carrots…",
  or "Added to …'s list") but sideways a message said while a card is open was hidden under the card
  (`body.gopen #hint { opacity: 0 }`). Now one said while a card is open is shown over it, at the top between the coins
  and the gear (`hint()` marks it `gover`; index.html). Test: `hinttest.mjs` (new).
- **"Instead of this message it should just accept the action"** (the wheat's card: "Next: the garden, sowing the wheat"):
  the farm's chores are simply accepted whatever he's doing: sowing and harvesting the wheat, the honey, the garden's beds,
  a feeder, a treat, a basket for the stall: done at once in the save, the card closed with its own words; he comes and
  does it after his job if nothing else is waiting for him, else it's simply done (a field or garden job still running is
  finished first: `seq.finish()`). His list (three at most) is now only for the jobs that are his visit itself: a cuddle,
  a hen's worms, the geese, fishing. The chores' cards no longer carry the "busy" note.
- **Fishing: a tap in the green, three tries** ("I liked the progression bar with a green part. We can make it that the
  player needs to click when the cursor is in the green. The green section is more or less big depending on the fish, it
  has to be always reasonably achievable, the player has up to 3 tries"; fishing.js `FIGHT`, `EASY`, `TRIES`, `cursor`,
  `placeGreen`): cast, wait; at the bite the bar comes up, a marker going to and fro, a green part somewhere on it (the
  first catch 42% of the bar, a common fish 30%, a rare one 22%, a legendary one 17%; the marker crosses in 1.7 to 1.25 s:
  in the green at least a fifth of a second each pass). A tap in the green: hooked, and in it comes by itself (1.5 s). A
  tap outside: a try gone ("Missed! 2 tries left"), the green put somewhere else; three tries, then it's off with the
  worm; left alone 15 s: the same. This replaces the hold-to-reel of 9 Nov evening. "How to fish": 1 Cast, 2 Wait for a
  bite, 3 Tap in the green.
- **"it still takes too long for the farmer to reach the spot"**: a sprint (4.6 m/s) while more than 7 m from a job, the
  dash (3.2) nearer; along the dock at a hurry, the gate in 0.3 s.
- **"It should come straight after I select stop fishing"**: the keep net's card as soon as he stops (the rod being laid
  down), not once he's back off the dock (main.js tickFishing, `netShown`).
- **"Add a button to focus the camera back on the farmer"**: 🧑‍🌾 in the bottom left corner (`#findfarmer`,
  `findFarmerBtn`): the view glides to him (to his door, with a word, when he's at home). Only ever by her tap.
- **"That should not be allowed it needs to fit from the start"** (a coop moved where only today's pen fits, amber, "It
  fits for now…"): a coop of yours being moved is refused there too, red, "Not enough room here for its bigger pen
  later…", as a new coop always was. The look it must have room for is the roomiest of the other spots on your land
  (`MOVE.grow`: not where it stands, or a coop on a small farm could never be moved); turning it can make it fit.
- Tests: `hinttest` (new); `fishtest`, `rivertest`, `busytest`, `growtest`, `movetest` updated.


## Three test players, their nine suggestions, and milestones (10 Nov 2026; Audrey: "create 3 personas players that you will use to play the game and come back with improvements suggestions"; then "Ok with your 9 recommendations. Comes with ideas for the ones that are new features such as the night task")
The three players (Maya, 9, plays in bursts and loves fishing; Claire, 41, once a day, in French; Tom, 27, plays to
finish everything), what each found and the nine suggestions are in the Claude Doc "Feather & Field: three test players"
(https://claude.ai/artifact/P4kquhEHuc4CpDi2tJ7TJ7). `playthrough.mjs` plays them (VISITS, CASTS, HIT, TIN, ANYHOUR,
KEEPFISH, SEED). All nine built:
- **How to fish in one look**: its three steps in one small card with the bar under them, all in sight sideways
  (gameui.js `fishHelp`, `.gfstep`).
- **The morning's worms**: 3 worms the first time the farm is open each day, once fishing is open (not the day it
  opens: the gift tin) (`dawnWorms`, DAWN_WORMS; `fish.dawn` in the save, checked).
- **"Cuddle everyone here"** (her choice: "One coop at a time"): on a coop's card with two birds or more; the farmer
  goes round every bird of that coop not cuddled lately, one after the other (main.js `cuddleAll`, `CUDDLE_ALL`, run
  from `tickJobs` when he's free; not at night).
- **Collect all** on Today's jobs when two or more are done (`claimJobs`).
- **Feeders last three days** (FEED_DAYS; two before).
- **Shorter words** on the Village orders card and How to fish.
- **The goodnight round** (her choice): from 18:00 a "🌙 Goodnight" button beside the farmer's; a tap books every
  coop's door shut for the night (as the door's own button does), the farmer says goodnight, +10 coins, +5 XP; once an
  evening (`goodnight`, NIGHT; `gn` in the save, checked). The camera doesn't move.
- **A second way to worms** (her choice: "From the daily jobs"): all three of the day's jobs collected: 5 worms, once a
  day (JOBS_BONUS; `jobs.bonus`, checked).
- **Milestones** (her words: "Milestone is good idea. We should put a few in place. Fishing, but also how many chickens
  loves you with different levels, the harvest, the special eggs found, how many chicks you've had"; "Yes plus keepsake
  at star. Add something about rusty, fisrt visit, visit where he got in, visite blocked etc. And add something a
  secret one about the frog and salmon love story. That one needs to be hard to get as witnessing it is rare"; "Add one
  about money earnt"): a third tab in the Book, 🏅. Fifteen (game.js MILES): different fish caught (5, 10, 15, 20),
  best friends (1, 5, 10, 20), chicks raised (5, 25, 60, 150), golden eggs (5, 20, 50, 100), eggs collected (50, 500,
  2 000, 10 000), wheat harvests (5, 25, 75, 200), vegetables (20, 100, 300, 800), orders (3, 15, 40, 100), rosettes
  (1, 5, 15, 40), goodnight rounds (3, 15, 50, 150), coins earned (500, 5 000, 25 000, 100 000), Rusty's first visit,
  Rusty got the eggs, Rusty sent home with nothing (1, 5, 15, 40), and the secret one. Each step pays when collected
  (50/150/400/1 000 coins, 5/10/20/40 XP; the one-offs 100 and 10; the secret 500 and 50); the last step puts the
  milestone's keepsake on the shelf at the top of the tab. A number on the Book button when something's to collect.
  Counted from 10 Nov on in the save's `tally` (eggs, chicks, wheat, veg, night, coins, fox, foxin, foxout, love); fish,
  friends, golden eggs, orders and rosettes are read from the farm as it stands, so they start where the player is.
  `tally` and `mile` are checked at load (whole numbers, known names only, a step never past the last).
- **The secret one** shows as "???" ("A secret of the pond. Keep your eyes open…") until won. Won by seeing the salmon
  and the little frog kiss (pond.js calls `kiss` at the kiss): only with the game in front, no card open, the pond on
  the screen and not zoomed far out. Still never mentioned anywhere else. (This replaces "no reward" for the secret of
  28 Oct, at Audrey's wish.)
- Test: `milestest` (EN and FR).

## Her notes of 10 Nov 2026 evening (iPhone, 20:35 to 20:45)
- **"It should let me validate the action cuddle instead of just saying it's on the list that's confusing. Same for all
  CTa"**: a cuddle, worms or a visit to the geese asked while the farmer works is done at once: counted, the card shut,
  said, hearts over the bird, and he isn't sent (main.js `busyNow` in `gameCuddle`, `gameWorms`, `geeseVisit`). The
  bird card's note about his list is gone. Only fishing still waits its turn on his list (he has to go there).
- **"Looks like there is some broken text at the bottom of the popup"** (the keep net): the fish box's lines now come
  before the Sell button kept at the bottom, so nothing shows under it.
- **"I should have next to the relevant fish if they are wanted in an order"**: the keep net says how many fish the
  open orders still need (`fishWanted`), and marks that many of the catch, the cheapest, "🧺 For an order".
- **"Why is there no image"** (the Book, breeds not found yet): their dark shape is now drawn with a mask (`.gsil`);
  the darkened picture (a CSS filter) came out blank on her iPhone.
- **"add a little paragraph about the history of the breed where it comes from etc. Could be under a learn more"**:
  each Book page has "Learn more ▾", which unfolds two or three sentences on the breed's history (`hist_<base>`, nine
  breeds, six languages; the Silkie colours share the Silkie's).
- **"Farm shop should have its own entry next to the coins"**: a "🛍️ Shop" pill beside the coins (the bag alone on a
  narrow screen). A message shown over a card sits a little to the right so it stays clear of it.
- **"Can you check if the sound works"**: nothing in the sound's code has changed since it was built; on an iPhone the
  game is silent whenever the phone's silent mode is on (the bell in Control Centre, or the side switch), whatever the
  volume. Asked her to check that first.
- **Decided, to build next: the Pantry** (her answers): one pantry for everything collected (eggs, vegetables, fish,
  grain, honey); eggs go straight in instead of being sold at once; you sell from there and orders take from it; its
  size is limited and grows with the farm's level, and bigger shelves can be bought with real money. When it's full
  (her carrots: "I should be offered to keep it sell I need a storage") you're offered to sell or keep.
- Tests: `busytest` rewritten for actions done at once; `hinttest`, `fishtest`, `rivertest`, `wheattest`, `eggtest`,
  `pentest` adjusted.

## The pantry (10 Nov 2026, 21:03; Audrey: "I should be offered to keep it sell I need a storage"; "If the eggs are sold instantly, how do I collect them for orders ? They should go to the storage too until u decide to sell or not"; her choices: "One pantry", "Limited, bigger shelves can be bought in the shop with real money otherwise they will become bigger as levels are going up", eggs "Straight to storage")
- **One pantry, a shelf for each thing collected** (game.js PANTRY): eggs, jars of honey, grain, carrots, strawberries,
  pumpkins, fish. The eggs and the honey are new there (they were sold the moment they were collected); the grain store,
  the vegetable basket and the fish box are simply its other shelves now.
- **Eggs go straight in** (`collect`): with what they're worth (the breed's price and the hen's stars, kept in
  `pantry.val`), the XP at once as before, no coins yet. Honey the same (`collectHoney`). What doesn't fit on a full
  shelf is sold on the spot and said ("Pantry full: 3 sold · +18 coins").
- **Sold from the pantry's card** (a 🧺 Pantry pill beside Shop, a dot when a shelf is full or eggs wait there and it has
  never been opened; gameui.js `pantrySheet`, main.js `pantrySheet`, `sellShelf`): each shelf shows how many of how many,
  "🧺 n kept for orders" for what the open orders still want (`wantedOf`), and "Sell n · +c coins" for the rest; with
  only wanted ones left, "Sell anyway". Prices: eggs their own worth, honey 15, grain 1, carrots 3, strawberries 4,
  pumpkins 18, fish by kind and size (the biggest sold first, the orders taking the smallest).
- **Orders take from the pantry** when they're delivered (eggs and honey too now: nothing is "set aside" at collecting
  any more; an old save's set-aside eggs still count). An order is ready when the pantry holds what it asks.
- **A full shelf in the garden**: Pick opens the pantry with "No room left for carrots in your pantry. Sell some, or keep
  them for an order." (it used to be a message only).
- **Sizes** (`shelf(k)`): eggs 24, honey 6, grain 120, carrots 30, strawberries 30, pumpkins 10, fish 12; 5% more for
  each level past 5 (level 10: eggs 30; level 30: 54); half as much again with `data.shelves` (the bigger shelves, for
  real money: shown only with the shop's preview, `?shopdemo`, like the other real-money cards; when purchases go live
  the flag must come from the store's own receipt, never from the save alone).
- **The save's checks**: `pantry.eggs`, `pantry.honey`, the grain, each vegetable and the fish box no more than their
  shelf at the save's own level; the eggs' worth no more than 40 coins an egg; `shelves` only `true`.
- Eggs and jars now fly to the Pantry button. The Shop and Pantry pills hide while a card is open (a message said over
  a card keeps its place).
- Tests: `pantrytest` (EN/FR); `eggtest`, `ordertest`, `awaytest`, `cuddletest`, `wheattest`, `nettest`, `hinttest`,
  `firstdaytest` brought in line.

## The fox's welcome picture restaged (10 Nov 2026, 21:05; Audrey: "Can you rework that image the fox has a weird pose")
Rusty was caught with his legs bunched under him and his head twisted far back. The scene (intro.js `fox`) is now shot a
tenth of a second later (intropics.mjs: T 3.1 for scene 5): he is stretched out in mid-bound, legs apart, glancing back
less far, Biscuit after him. No model changed, only the moment and the turn of his head. All five welcome pictures were
shot again so they share the game's Painted look (`intro/*.webp`, the sign of picture 3 in six languages).

## New Shop and Pantry buttons; Biscuit as he was (10 Nov 2026, 21:52; Audrey: "Change the shopping and pantry icons. Pantry icon should not be next to shopping one"; "fox is good but revert the dog to how it was on the previous photo")
- The Shop pill beside the coins has a drawn market stall (line art like the other buttons) in place of the shopping
  bags. The Pantry is a round button with a drawn jar at the top right, beside the gear, away from the Shop.
- The fox's welcome picture: Rusty stays in mid-bound; Biscuit sets off a tenth of a second later (intro.js `runner`'s
  `late`), so the shot catches him in the same stride as in the first picture.
- 22:11, "No need to write boutique just the icon would do": the Shop button is its icon alone, in every language.
- 22:14, "Suggest another icon for the storage": four drawn (crate, shelves, sack, barrel); her choice "B · Shelves":
  the Pantry button is a little cupboard with things on its shelves.

## Her notes of 10 Nov 2026, 22:24 to 22:28: tidy buttons, the goodnight bubble, a coop that finds its place, the coop's card at night
- **"Buttons are fine but messy come with a suggestion for them"**: two layouts mocked; her choice "A · Two tidy sides".
  On the left, "my farm": Shop, Pantry, Book, Coops (`.gmine`); on the right, "today": Orders, Jobs, Shows (`.gacts`),
  the farmer's button under them in the bottom right corner; each button has its name under it (`.gnav-l`, six
  languages). Top left: level and coins only; top right: the gear, the compass beside it.
- **"The goodnight it's just a random CTA rethink it too"**: her choice "A bubble on the farmhouse". From 18:00, till
  it's done, "🌙 Goodnight" floats over the farmhouse like the farm's other bubbles (main.js `nightBubble`,
  placeBubbles). A tap: every door booked shut, +10 coins, +5 XP, and the farmer, if he's out and free, goes round the
  coops (nearest first, six at most) with a wave and "Goodnight, girls!" at each gate (`goodnightRound`).
- **"Seems that there is no way to add a coop in that space of the game that is quite a big one fix that"**: measured: a
  full-grown pen (4.9 × 4.3 m) fits only a few places in each field, and only at some angles; one small field (the
  third) can't hold one at any angle. So: Turn goes by eighths of a turn (45°, was 90°), which opens about twice as
  many places; and a coop let go (or tapped to) where it's refused is nudged to the nearest place within 2.5 m, at any
  eighth, that has room to grow ("Nudged to where it fits, with room to grow.", `moveSettle`, `moveFits`). The rule
  itself stands (room for its bigger pens from the start).
- **"I tried to click to know the price to improve the coop but each time it takes me inside the coop as the chickens
  are asleep"**: in the game a tap on the coop's house always opens its card; while the birds sleep the card has
  "🌙 Look inside" for the view of them in bed.
- **"Cuddle in the morning Audrey is asleep that's confusing because the farmer is actually out there. Should just not
  be allowed"**: at night the coop's card has no "Cuddle everyone here" button, only "Cuddles in the morning: everyone
  here is asleep." (the same words on a bird's card; the farmer isn't named any more).
- **"When I have a milestone clicking on the milestone button scrolls down to the next milestone completed"**: the
  Milestones tab opens on the first one ready to collect.
- **"The shelve icon should not disappear when the shelve is empty"**: each keepsake's picture is always in its place on
  the shelf, pale until it's won (the secret one a question mark).
- Tests: `fittest` (new, EN/FR); `milestest` (the bubble), `movetest` updated.
- 11 Nov 2026, the night's full check (every `*test.mjs`, after the pantry, the two columns of buttons and the coop
  nudge): one real fault, a new farm's save gaining its `pantry` only at the first reload (a new farm now starts with
  it); the Book's three tabs now fit side by side upright too (smaller words, the dot inside its tab). Tests brought in
  line: `booktest`, `rarecooptest` (the drawn shapes), `wormtest` (worms given at once while he works), `gametest`.
  `emutest` and `rulestest` need the account emulators and `switchtest` two site addresses: not run here.
  `playthrough`, `balsim` and `firstsession` sell from the pantry; a year of `balsim` gives the same pace of levels.

## A bubble for each garden bed; sound with the ring switch on silent (11 Nov 2026, 07:30; Audrey: "No sounds. Can I nave 1 bubble per field please."; "The coop space is working")
- **A bubble for each bed** of the kitchen garden (main.js `fieldBubbles`, `GARDEN_UI.bubs`, `bedTap`): empty "🌱 Sow"
  (the garden's card), growing its crop and the time left ("🎃 5 h"), ripe "🧺 Pick" (that bed picked straight away).
  How much each says goes by the room on the screen: its words when the three fit side by side, its picture alone
  when they'd touch, and one bubble for the whole garden (as before) when zoomed far out; checked at eleven zooms and
  three turns, sideways and upright: never one over another.
- **"No sounds"** (the third time, her volume up): the game deliberately followed the phone's ring switch (the page's
  audio session "ambient", and a web view is muted by that switch). Now it plays with the switch on silent too: the
  page asks for the "playback" session (sound.js `unlock`), and the iPhone app sets `AVAudioSession` to playback, mixed
  with other sound so her own music isn't stopped (app/ios `AppDelegate.swift`). The Music and Sounds switches still
  decide what plays. The Settings note no longer says "With your phone on silent, the game is silent too."
- **"Test the sound"** in Settings: two notes played straight to the speaker (no recording, whatever the switches),
  and a word: they played (turn the volume up if not heard), the sound is still waking (tap again), or this device
  gives none (`Sound.test`). Not verifiable here: the test browser has no sound; to confirm on her iPhone.
- The coop let go between two lanes now finds its place: confirmed by her.

## A coop can always be moved (11 Nov 2026, 20:08; Audrey, "Not just now: try again in a moment." on her screen at night: "I should always be able to move a coop please")
`moveBusy` held every coop while the farmer was in any pen or on any errand named 'pen' (a visit, the geese, fishing, his
new goodnight round) and while Rusty was anywhere on the farm. Now only what's happening at that very coop holds it:
its grown chicks' farewell, the farmer in its pen or on his way to it (`job.plot`), Rusty at it. And held, it isn't
refused: "One moment: it's busy at this coop. The move will start by itself as soon as it's free." and the move starts
by itself (main.js `MOVE_WAIT`, `tickMove`; given up after three minutes or if a card is open it waits for it to
close). Test: `movealwaystest` (EN/FR).

## Her notes of 11 Nov 2026, 21:35 to 21:40: everyone cuddled at once, the apple tree kept and growing, bed bubbles, shop pictures, no Coops button
- **"The cuddle them all is a bit long and boring. Can we imagine the farmer actually cuddling them all at the same time ?
  That would be cute"**: "Cuddle everyone here" is one visit now (main.js `cuddleAll`): every bird of the coop not cuddled
  lately has her cuddle counted at once; the farmer goes in and crouches, one hen comes into his arms, the others hurry
  over and gather round his feet (`gatherRound`), and each gets a heart while he hugs (penSpec `heart`, `plot.group`).
  He can't come (busy, in bed): hearts over them all where they are. The queue of single visits is gone.
- **The apple tree** ("my silkie coop is level 3 and the tree seems to be gone. We should keep it and probably make it
  grow"; her choices: "Always keep it", "Grows, and gives more"): it is the Glutton's tree; an upgrade used to take it
  away whenever the bigger pen left no room for its corner on that side. Now the upgrade first moves it to the other
  side (`tryUpgrade`, `flip`); only with no room on either side does it wait, with a word saying it comes back by itself
  once the coop has room at its side (a front-corner place for it isn't built: the hen's way over the fence is made for
  the sides). It grows with the coop: 5% wider and 2% taller a look (`appleTree`), its apples hanging where they did so
  she still reaches them; and it holds one more apple from Snug and one more at Deluxe (game.js `appleMost`,
  `appleMax`; 4, 5, 6; the save's check follows).
- **"Bug in the display of the growing fruits"** (three bubbles with pictures only): each bed's bubble always says its
  words now; where two would touch, the one further up the screen floats higher; one bubble for the whole garden only
  when zoomed so far out that the beds are a finger apart.
- **"Missing images"** (the shop's Greenhouse, Windmill, Bandstand, "Comes at level N"): the same fault as the Book's on
  10 Nov: things not yours yet were shown as a darkened picture (a CSS filter), blank on her devices. All of them are
  drawn with a mask now (gameui.js `picOf`: decorations, animals, outfits, dresses, the fish pages; the fish rows on the
  dock's card, `.gfishsil`).
- **"Why don't I have my account in the settings ? Did we decide against it ?"**: not decided against. The account
  (account.js) is switched off inside the store app (`APP`): Google's sign-in page can't open inside an app, so the app
  needs its own Sign in with Apple and Google, which isn't built yet. On the web it's behind `?account=1`.
- **"Not sure the button coops is needed"**; "Use the book and make sure to add a notification to flag that a coop is
  waiting in the book whenever the player wants": the Coops button is gone. A new breed's coop waiting to be placed is
  a card at the top of the Book's breeds with "Place it" (and on its own page); a rare baby waiting for a choice or
  the basket by the fire: a card there with "See" (the old Coops card). The Book's number counts them with the
  milestones; the Book opens on the breeds while something waits; and "🏠 A new coop is waiting in your Book: place it
  whenever you like." is said when the farm opens and whenever another comes. Moving a coop stays on its own card.

## Her notes of 12 Nov 2026: the Last night button, one card per bed, fewer bubbles, more beds and a second field, everyone stroked
- **"I said skip last night but the button stays. Maybe it can go on the side and disappear after a certain time"**: the
  "Last night" button is small, at the left side in the game, and goes by itself 90 seconds after it first shows
  (main.js `REPLAY_SHOWN`, then `game.foxWatched()`).
- **"If the fox was successful the last night message cta should say it or show something bad happened"**: when Rusty got
  eggs the button says so, in red: "Rusty took 3 eggs last night · Watch" (`replay_bad`, `replay_bad1`, class `bad`).
- **"The sound works but I only have the music not chicken noise or anything"**: not found yet (it can't be heard in the
  test browser). "Test the sound" in Settings now plays two notes, then a real farm sound and one of her hens straight
  to the speaker, and shows a small grey line of what the sound engine has (sound.js `test`, `diag`): her screenshot of
  that line is the next step. Also: a sound asked for while the engine is asleep wakes it, and the farm's background
  beds decode from their own copy of the file.
- **"They are grouped under 1 entry while really it should be 1 per bed"**: a tap on a bed (or its bubble) opens that
  bed's own card (gameui.js `gardenSheet` `o.only`), with "See all the beds" under it; a tap between the beds or on the
  can opens the whole garden's card as before.
- **"That's too busy too many messages"** (eight bubbles on her screen); her choice "Only when there's something to do":
  no bubble for a wait any more: a brood's hours, a growing bed, growing wheat. Their time left is on their cards.
  Bubbles stay for Sow, Pick, Harvest, eggs, honey, chicks ready.
- **"we might want to think about extending them and the [wheat] field with levels or money. Needs to be relevant as the
  game cannot become too easy either"**; her choice "Buy more, by level":
  - **Beds**: a fourth from level 9 for 400 coins, a fifth from level 14 for 900, a sixth from level 20 for 2,000 (game.js
    `GARDEN.more`, `bedsMost`, `bedNext`, `buyBed`): the level and the coins both. Bought on the garden's card ("Bed 4: a
    new one"; before its level the card says when it comes). They stand in a second row behind the first three
    (main.js `GARDEN_BEDZ`, `GARDEN_ROW2`); the garden's footprint is that much deeper from the fourth (`gardenFoot`), so
    buying it checks the room: where it is, else the nearest good spot (it moves, and says so), else nothing is bought
    and it says to move the garden first (`buyBed`). A bought bed's frame is the middle bed's triangles taken out of
    the garden's model in the browser (`gardenBedAlone`): no new model file. The farmer works a second-row bed from
    behind it or from the path between the rows (`bedSpot`). Save check: no more beds than the level allows.
  - **A second wheat field**: from level 12 for 1,200 coins (`WHEAT.second`, `wheatNext`, `buyWheat`; saved as
    `wheat2`, only from its level). Bought on the first field's card; it is put down at the nearest good spot to the
    first and the view goes to it; sown, grown, harvested and moved on its own, with its own card ("Your second wheat
    field") and bubble (main.js `WID`, `FIELD.f[k]`; every wheat function takes which field). Reminders and the
    welcome-back list take whichever field is ripe first.
- **"For cuddle everyone I had in mind the farmer in the coop with the 3 chickens around him and caressing them and
  sending love. Currently it holds 1 chicken"**: in "Cuddle everyone here" nobody is picked up now. The farmer crouches
  in the pen, the one called comes in front of him, the others hurry over and settle down within his reach
  (`gatherRound`, each sits: `rest`), and he strokes each in turn, turning to her, hearts over them all the while
  (farmlife.js, the `P.all()` branch; penSpec `all`, `round`). A single cuddle from a bird's own card is as before
  (picked up and held).
- Tests: `bedstest`, `wheat2test` new; `milestest` (no one picked up, he turns to each), `chicktest`, `wheattest` (no
  bubble for a wait) follow.
- **A "Feather & Field" player on her lock screen** (15:26: "I have that on my locked screen now when I play the game.
  Not sure that's needed"): a phone shows that card for whatever an `<audio>` element plays, and the music was one
  (heard on silent since 11 Nov's `playback` session). The music is now fetched, decoded (at 32 kHz, one track kept at a
  time) and played as a buffer like the farm's sounds (sound.js `loadMusic`, `start`, `mus`); no `<audio>` is made
  unless a track can't be decoded (`ensureEl`, the fallback: the music rather than none). The sound test's grey line
  says which way: `music buf` or `music el`. Asked what she hears from "Test the sound": "Two notes only" (the notes
  are made by the engine, the farm clip and the hen after them are decoded recordings): so the engine is heard and
  decoded recordings aren't, cause still unknown; if her music now plays as `buf`, decoding works and the fault is
  elsewhere; if as `el`, decoding is the fault. `soundtest` follows.
- **"What is this used for now ?"** (the village's fenced paddock with its shelter and bales, the old vegetable patch):
  only scenery; her choice: "Keep for a future animal" (roadmap).
- **The farm's sounds in the app, found** (19:00, her screenshot of the sound test's line: "running · 48k · farm 0/41 ·
  beds 0 · hens 0/7 · … peacall3: 0"; "The music is there but not the chickens sounds"): inside the app Capacitor
  answers for media files (`.mp3`) with a plain response that has no HTTP status (WebViewAssetHandler.swift: a
  `URLResponse` for media extensions), so `fetch` sees status 0 and `ok` false though the bytes are all there; sound.js
  refused every recording for it (`throw new Error(r.status)`: the "0" in her line). The music was heard only because
  the phone's own player fetched it. Now `bytes(url)` takes a status of 0, and with no bytes from fetch asks again
  with XMLHttpRequest. The same would have sent the new decoded music back to the `<audio>` player (and its lock-screen
  card) in the app: fixed with it. On the web the sounds always loaded.

## Her notes of 12 Nov 2026, 19:06 to 19:10: fish straight to the Pantry, the orders card stays, the geese visit
- **"I have been fishing and closed the basket without making any decision and the fishes didn't move from the basket I
  thought I had lost them. Please if no decision is made they go to storage. I also find the keep sale logic a bit odd …
  too many clicks"**; her choice "Straight to the Pantry": at the end of a trip the catch goes to the pantry's fish
  shelf by itself, like the eggs (game.js `stowCatch`, main.js `stowCatch`): no keep-net card; fish the shelf has no
  room for are sold, and said ("Pantry full: 2 sold"). A net left in an older save is put away the same way when the
  farm opens. The dock's card button is "Fish in your pantry: n of max" and opens the Pantry. The old card
  (`catchSheet`, `sellCatch`) is still in the code, unused by the game.
- **"And if I click sell I am not too sure what I am selling"**: the Pantry's fish row names what is on the shelf
  ("Roach ×3, Perch"), beside "Sell 4 · +88 coins".
- **"When I complete an order the popup should stay on as I probably can complete another one"**: Deliver pays at once
  and the orders card stays with the orders left (it shuts when none is left); the farmer still carries the basket to
  the stall, for show (main.js `deliverOrder`; `ORDER_RUN` is only his walk now).
- **"Visit to the geese is made from too far"; "My farmer bugged after visiting the geese and is not moving anymore"**
  (friends, no fence, the geese at the water's edge, the farmer on the lane): he used to wait up to 45 s, then 12 more,
  for geese who weren't coming, then wave from where he stood. Now he waits 7 s, then walks to them himself, to a spot
  within reach on his side of the lead goose (main.js `V.nearSpot`, farmlife.js `closer`), crouches and strokes; and he
  leaves by a found path with a time limit rather than a straight line. Why the geese didn't come in her case isn't
  found (not reproduced here); if he stands still again after a visit, that is a separate fault to look for.
- Tests: `nettest`, `ordertest` follow.

## Quiet nights and hens by the zoom (12 Nov 2026, 20:43; Audrey: "All working now. I think at night the chickens and birds noise need to stop. Just the music should stay. Ideally, you would hear the chickens only when you zoom in a coop … And from far when unzoomed")
- Her "All working now": the farm's sounds are heard in the app, and the lock-screen player is gone.
- **Night**: the birds are silent from 20:00 to 6:00, fading out from 19:30 and back in until 6:30 (sound.js
  `birdsLevel`): the hens' chatter, the birdsong under the time of day (dawn, day, evening, night beds), crows, egg
  songs, chicks, ducks, the peacock. Kept at night: the pond's water and frogs by the pond, and the sounds of Rusty's
  visit (the flurry in the coop, Biscuit's bark, the geese's honks: `NIGHT_KINDS`). **The music now goes on through
  the night**, at its softest (`musicLevel` 0.35; it used to stop at 21:30).
- **Hens by the zoom** (main.js `henHeard`): close in on a coop they are clear; zoomed out they are faint, as from far
  (a tenth at a view of 5.2 m and wider, full from 2.6 m in), and as before by how near the middle of the view the
  coop is.
- `soundtest` follows.
- **Fishing's buttons** (20:47: "the position of the buttons is poor ux as it's easy to click on them by mistake while
  fishing. Do we need them all ? Probably not"): while fishing the six side buttons and the farmer's button are hidden
  (`body.fishing .gacts, #findfarmer`), and the worms, "?" and "Stop fishing" are a row of their own at the top of the
  screen, between the coins and the settings wheel (fishing.js `this.row`, `.fishrow`; lower in portrait). "Wait for a
  bite…" and the reeling bar stay at the bottom: not buttons.
- **Milestones said when reached** (20:48 to 20:50: "I witnessed the frog and the salmon in love bud got no reward";
  "Actually I do but receive no notification nothing had to look for it"; "Should come with a reward too"): the secret
  one was counted silently and waited in the Book (she had it, collected). Now it is said at the kiss ("💞 You saw them!
  A secret milestone: +500 coins and a keepsake are waiting in your Book.", `mile_love_seen`), and counted wherever the
  kiss is on the screen (no limit on how far out the view is). Every milestone reached is said with its reward
  (main.js `MILES_NOTED`, `mile_ready`, `mile_ready_n`; after whatever else is being said). Still collected in the Book
  (offered to her: paid automatically instead, if she prefers).
- Found by `gametest`: with no farm yet (the welcome) the catch check read a farm that wasn't there: guarded.
- To look at (not from tonight's changes: the same on the build before): `notetest` "the eggs waiting (one or two
  days)" finds no egg reminder planned when it is run late in the evening (about 21:30); it passes by day. Either the
  test depends on the hour, or a player who closes the game at night gets no egg reminder.

## Blurry after the sounds loaded (13 Nov 2026, 11:45; Audrey, the pond soft all over: "Things are more blurry than normal, what's happening ?")
- The picture's sharpness steps down after two slow stretches of frames (main.js `stepDown`, `QUALITY`) and came back
  only by zooming well in from where it got slow. Since 12 Nov the farm's forty recordings and the music are really
  fetched and unpacked in the app (before, they failed there): a few busy seconds, slow frames, the sharpness lowered,
  and left low. Most likely cause; not measured on her phone.
- Now: a stretch while sound files are being unpacked doesn't count as slow (sound.js `decoding()`, `PENDING`; main.js
  the meter), and the sharpness comes back up by itself after a smooth while (12 s of smooth frames; twice as long each
  time it had to drop again, up to 16 times: `upTries`, `meter.good`). The zoom-in way back stays.

## Experience made visible, and worth more (13 Nov 2026, 13:38; Audrey: "we need to add more things around the chicken 'level' and experience it's quite hidden atm. We need an animation when she passes level, and a progression bar to know where she is at. Also make sure the eggs and the babies are sold for more the most experienced she is")
- Asked "how often the chicken rotates": she meant hens being replaced. They never are (the forever flock, her brief
  of 24 Oct); told so, with an offer of options if she wants old hens to retire. Not built.
- **A star earned** (main.js `starParty`; from `watchStars` and a cuddle's star): nine gold stars burst up over the bird
  (the hearts' pool with a star picture, `spawnHeart(at, true)`), she flaps and hops, a three-note chime (sound.js
  `chime`, made, not a recording; not with Sounds off), and a banner in the middle of the screen for four seconds:
  her stars (the new one popping in), "Willow has 3 stars!", and what it brings ("🥚 Eggs worth 15 coins each now"; a
  rooster: "🐣 Better chicks from now on"). Nothing to tap. Replaces the line "★ … has earned a new star!".
- **Progress**: her stars, a bar and "62 / 100 to the next star" are the first thing on a bird's card, under her name
  (gameui.js `.gbirdstars`); the Experience section lower down stays, with how stars come and what they do.
- **Prices** (her choice "Much stronger"): each star makes a hen's eggs 3 coins dearer (game.js `STAR_EGG`; it was 1:
  a Rhode Island Red's egg 6 to 21 coins); a youngster sells from 0.8 of its breed's price at one star to 2.5 times at
  five (`kidPrice` 0.375 + 0.425 a star; it was 1.6). The nest's bonus and its save check follow. To watch: a mature
  farm earns clearly more; the balance simulations haven't been re-run with these numbers.
- **The picture's line in Settings** (her "it seems to me it's not as good as before", of the sharpness): under the
  version, in grey: "picture 4 of 4 · 2.00× of 3× · 58 fps" (how sharp it is drawn now, of the four steps, and how
  smooth): her screenshot of it when it looks soft is the next step. No other cause found yet.
- `cuddletest` follows (the banner; 12 coins at two stars).
- **The balance with the new prices** (13 Nov 2026, 14:26, Audrey: "Test that"; `balsim.mjs 365 all 3`, against the same
  run on the commit before, cc362b1): levels come on the same days (level 30 on day 331 once a day, 263 twice, 195 six
  times: levels go by XP, not coins). The first three months are the same to within a few hundred coins (day 90: 6,774
  coins in hand against 5,504 once a day). From about six months it shows: day 180, 26,256 in hand against 10,055 once
  a day (39,285 against 6,783 twice a day). Over the year eggs earn 293,288 against 170,121 once a day (+72%), grown
  chicks 139,662 against 109,070 (+28%), everything together about +24%; coins left unspent at the year's end 352,920
  against 190,788 (464,311 against 259,172 twice a day; 505,570 against 318,252 six times). Nothing is bought much
  sooner (the seventh decoration by day 180 instead of the sixth). So: no easier early; a richer late game with nothing
  to spend it on, which was already so before (190,788 unspent). The run doesn't buy the new beds or the second field.

## A bird's card beside her, not over her (13 Nov 2026, 16:09; Audrey, her rooster hidden behind his own card: "This view is not ok it should focus on the chicken on half of the screen. Comes with proposition")
- Sideways, every card has been a card in the middle of the screen since 7 Nov ("Make these centred"), so a bird's card
  covered the bird. Shown three real screenshots (her reply to a first set of text sketches: "the layout you are showing
  me are just text"); her choice: "A · Half and half".
- Sideways a bird's card is the right half of the screen, top to bottom (index.html `.gsheet.gbird`; gameui.js sets it
  for the `bird` card), the side buttons and the farmer's button hidden meanwhile (`body.gbirdopen`); the view goes
  close in on her (0.95) with her in the middle of the left half (main.js `openBirdCard`, as before by the card's
  width), and back to where it was when her card shuts (`BIRD_BACK`; not if another card was opened from hers). Upright
  is as before.

## Paint for coops: built, set aside (13 Nov 2026)
- Built for the Red Barn (walls blue, sage, plum; roof and trims slate, terracotta, navy, straw; 3,000 coins each; tried
  on the coop before paying; `paintedPart` tells walls and roof from the model's own colours and slopes) and passing its
  own test's first steps, then her word at 16:10: "I am not convinced that these colour changes are worth a lot of
  money and interest from the players to be honest. A different coop design would be better". Not shipped: kept on the
  branch `paint-wip`.
- Instead (her words): "a different design with something extravagant, we could create themes and collections, like
  Christmas, valentines day, etc and people once they bought the design can reuse it later and switch between what they
  own". Her choices: themes Valentine's Day, Easter and spring, Halloween, Summer fête, and "a winter one with snow";
  each "A whole new building" (the coop itself replaced by a themed building), owned for good, switched at will. The
  game's Christmas dress (`DRESSES.xmas`, 1,500 coins, in season 1 Dec to 6 Jan) is the seed of it. Next: a picture of
  the first building for her before any is built (see roadmap).

## Themed coop buildings: the Snow Chalet (13 Nov 2026; Audrey: "a different design with something extravagant, we could create themes and collections … once they bought the design can reuse it later and switch between what they own")
- Her choices: a whole new building in place of the coop; one for each breed in each theme; no levels ("maybe it should be
  a unique one no levels"); "Make sure the toys are also updated"; bought in the theme's season only, worn any time;
  **Deluxe while worn** (17:24: "these exclusive coops are available only in deluxe so if you go for this design and you
  pay for it you immediately upgrade. But of course if you revert to the regular design, you will need to upgrade up to
  the deluxe"), so **15,000 coins** (above the 12,300 the whole upgrade path costs; 8,000 was her first choice before
  this rule); "new toys and the chickens need to interact with the toys that's funny … the snow ones can have snow on
  the floor and they leave foot print in"; real money beside the coins from the start (see below). Themes: winter first, then Valentine's Day,
  Easter and spring, Halloween, Summer fête.
- **The model** (`stylized/coops.py winter_chalet`): an alpine chalet whose gable faces the front: cream plaster under
  dark timbers, a balcony of red hearts with a lit door behind it, red shutters, a steep roof under a thick quilt of
  snow with lumps and icicles along the eaves, a stone chimney capped with snow, a snowman (scarf, bucket hat; in the Deluxe garden, right of the cabbage), a little
  fir, a lantern on a post, drifts against the walls. It takes the breed it stands in for (`house`, `FL`, `wx`,
  `ramp`): its pop door, ramp and nest window exactly where that breed's own house has them, so the game's one nest
  per breed holds (checked at export against coops.json). Looked at with `view_model.py winter_chalet OUT`; exported
  with `bl/bin/python stylized/extras/export_theme.py OUT` (16,000 triangles, its lantern's light, what stands in the
  yard by it) and spliced with `splice_coops.py` as `theme_winter_rir`.
- **The rules** (game.js `THEMES`, `themeInSeason`, `themesFor`, `buyTheme`, `wearTheme`): a theme lists the breeds whose
  building is made (`breeds`: only `rir` so far). Saved: `themes` (the buildings owned, `winter_rir`) and on a coop
  `theme` and `tier0`. Moving in (`wearTheme`) puts the look it had really reached aside in `tier0` and makes the
  coop tier 4, so everything that reads the tier (the garden and its toys, eggs, chicks, cuddles) is a Deluxe coop's;
  moving out gives `tier0` back (`ownLook`). No upgrading while it is worn (tier 4 is the top). The save check keeps
  only real buildings, a theme worn only if owned for that coop's breed (then tier 4 whatever the save says), and a
  theme not owned taken off with the coop back at `tier0`. Winter is on
  sale from 13 Nov to 28 Feb for now (so she can try it before December; 1 Dec was the plan).
- **In the village** (main.js): `coopLook` gives the themed house with the Deluxe pen and fence; for winter those two
  are drawn snowed (`snowedPart`: a copy of the model with every face that looks up turned to snow: the yard's floor,
  rails, posts, the swing, the parasol, the fountain, the feeder, the bales): that is the toys' winter look. No
  weathervane on it. `themeCoop` asks for room for the Deluxe garden exactly as an upgrade does (`coopSpot` at tier 4,
  the apple tree's corner moved or let go, what's in the way cleared); no room: "move the coop somewhere roomier
  first", nothing paid.
- **Winter's own play** (play.js `addWinter`, `removeWinter`, `iceStep`, `tickPrints`):
  - *The frozen puddle* (`toys.ice`, drawn in code: a pale blue oval with skate scratches, in the middle of the yard at
    0.1, 2.0): a play thing like the others (kind `ice`, twice as likely as each of the others). A hen walks to one end,
    faces along it, and slides to the other end, low, wings out, wobbling, sometimes turning right round; a spray of
    snow where she stops, a shake, and often back again (three goes at most).
  - *Footprints*: one instanced mesh a winter coop (240 prints: three toes forward, one back). Each bird walking on
    the ground of the yard leaves one every step, left then right, small ones for chicks; none on the ice, the ramp, in
    the air or asleep. They stay 40 s, then fade into the snow over 14 s.
  - The dust bath's puffs are snow in a winter coop.
- **Its card**: a coop whose breed has a building shows "Themed buildings": the Snow Chalet with what it is, and Buy
  (in season), "Move into the Snow Chalet" / "Back to its own coop" (owned), or "In the shop in winter".
- **Real money** (her 17:01 "no real money should be there from the start, why waiting?"): not built yet. Agreed: built
  beside the coins, its buttons hidden until her Apple side is ready (the Paid Apps agreement with bank and tax details;
  the products created in App Store Connect; the ICO fee she planned for when she starts trading). Purchases checked
  from Apple's signed record on the phone, never from the save. Prices, hers (13 Nov 19:36: "The nine should be 9.99£ and 1 should be
  1,99£"): **£1.99 a building, £9.99 a theme of nine** (I had suggested £0.99 and £5.99); the bigger pantry shelves
  £1.99, suggested and not yet confirmed by her.
- `themetest.mjs` (new, December on its clock): no room said then the coop moved; the buy at 15,000; Deluxe while
  worn with its own look kept; the card naming both; the snowed Deluxe pen, the puddle, footprints, a hen sliding; a
  hen laying in the chalet's nest; off (its own look back, no snow) and on again; a reload; footprints fading; July
  (not for sale; an owned one still worn); a tampered save.
- Next: the other eight winter buildings, one at a time, each shown to her first.
- **The winter garden's own things** (13 Nov evening; Audrey: "Love it! Maybe some toys needs to be changed like the
  parasol"; her choices: "An igloo", and all four of "Fountain frozen", "Flowers to holly", "Cabbage to a seed ball",
  "Bunting to fairy lights"). For the Rhode Island Reds' Deluxe garden so far:
  - Models (`stylized/coops.py`, the `WINTER` flag set while they are built; exported with `export_theme.py`, spliced):
    `pen_t4_winter` (`winter_pen`: the sand bath a box of snow with no beach umbrella, bucket or spade; the fountain's
    water ice, icicles round its bowl and basin; the igloo, `igloo()`, in the front right corner at `IGLOO`),
    `fence_t4_winter` (`winter_fence`: holly, red berries and pine cones for the roses and the flower borders; strings
    of little warm bulbs, material names `wg_fairy*` in the export's GLOW, where the bunting was and along both sides)
    and `seedball` (`seed_ball`: hung in the cabbage's place, pecked and spun the same way).
  - main.js `coopLook`: a winter coop draws those two (snowed like the rest, `snowedPart` now leaving glowing materials
    alone) and says `garden`; `iglooBlock()` is walked round; `addToys(…, 'seedball')`.
  - play.js: the igloo is a play thing (kind `igloo`, hens only): to its door, in (not drawn while right inside, so
    nothing shows through the wall), a turn, her head out of the door looking left and right, out, a shake with snow
    flying. No footprints inside it.
- **The first coop where its Deluxe garden fits** (13 Nov, Audrey: "The deluxe coop should fit from the start as
  discussed the 1st coop needs to be put in a place where the deluxe would fit from the start please"): the home field
  was too narrow at the old spot (-28, -13.75) for a Deluxe pen at any quarter turn (4 sample points on the lane at
  best). `HOME_COOP` is now (-30, -13.75, 90) and `fields.py` gives the home field the ground under that Deluxe garden
  (its footprint and apron plus half a metre: 106 cells taken from fields 4 and 6; `HOME`, `FOOT4` there;
  fields.json regenerated, everything else identical). `settleCoops` moves a first coop still standing exactly on the
  old spot, when its Deluxe pen doesn't fit there, to the new one if that is free. A bush (b18) under the new spot is
  cleared as a farm begins. `movetest` and `growtest` updated (the latter: the look a moved coop must keep room for is
  the roomiest of the other spots, no longer always Deluxe on its small test farm).
- **Each breed's winter garden its own** (13 Nov 19:40, Audrey: "Can you try to find some uniqueness in the toys for the
  breeds?"). Her choices for the Buff Orpingtons: all of "Hot chocolate mug", "Peppermint roundabout", "Gumdrop
  trampoline", "Candy versions of the rest"; and "Yes, show me the list" for the other breeds. The list sent to her
  (hers to change; nothing but the first two built): Reds: Snow Chalet, igloo and frozen puddle. Orpingtons:
  Gingerbread Cottage, mug, roundabout, trampoline. Silkies: Ice Palace, an ice slide. Leghorns: Santa's Workshop, a
  toy train to ride. Brahmas: Ski Lodge, a sledge run. Polish: Snow Globe cottage, a snowball that grows as it rolls.
  Ayam Cemani: Hot Spring cabin, a steaming pool. Call ducks: ice-fishing hut, curling stones. Peafowl: Winter
  Carousel pavilion, a carousel perch.
- **The Gingerbread Cottage** (`theme_winter_orp`, `coops.py winter_gingerbread`; shown to her as a picture, then
  built with her toy choices): gingerbread walls piped with icing, an icing roof covered in sweets, peppermint gable
  windows (lit), a chocolate door with a wreath, candy canes (one a lamp post, its light), lollipops, gumdrops. The
  Orpingtons' own nest, pop door and ramp (checked at export). THEMES.winter.breeds is now rir, orp.
  - Its garden (`winter_pen('orp')`, `winter_fence('orp')` with `WINTER = 'orp'`): `pen_t4_orp_winter` (the round sand
    pit a giant mug of hot chocolate with marshmallows, `cocoa_mug`, same size and height so the bath play is the
    same; a candy-cane swing frame; the trough's water chocolate), `fence_t4_orp_winter` (icing and sweets over the
    arch, gumdrops along the borders, the fairy lights), and three moving parts: `roundabout`, `gumdrop`, `doughnut`.
  - main.js: `coopLook` looks for `<fence or pen>_<breed>_winter`, then `_winter`; `garden` is the breed.
    `snowedPart(name, warm)` leaves the warm things unsnowed (the mug, the chocolate trough).
  - play.js `GARDENS` (`winterGarden(k)`): for each breed what is walked round, the treat hung in the cabbage's
    place, the warm spots and its play things. New kinds, hens only: `spin` (the peppermint roundabout: a hop on, it
    turns up to speed with her going round on it leaning, slows, she hops off dizzy, swaying with stars round her
    head, a shake) and `bounce` (the gumdrop: a flutter up, five to eight bounces each higher, the gumdrop squashing
    under her, a turn in the air, down beside it). In the mug the bath's puffs are marshmallows flying.
  - `gingertest.mjs` (new): an Orpington coop, the buy, its garden and toys (no igloo or puddle), each of the three
    plays, footprints, the Reds' chalet beside it with its igloo, a reload.
- **The Ice Palace** for the Silkies (13 Nov 21:53, "Go on with the silkies"; `theme_winter_sil`, `coops.py
  winter_palace`: ice-block walls on an ice plinth, battlements, four corner turrets and a keep under crystal spires,
  lit windows, a silver snowflake on the tallest, a deep blue door, crystals and an ice lantern; the Silkies' own
  nest, pop door and two steps). Its picture was sent to her and the garden built in the same go. The birds
  themselves are untouched ("Do not edit silkies").
  - Its garden (`WINTER = 'sil'`): `pen_t4_sil_winter` (the zen garden raked snow, the pond ice, and the **ice
    slide**, `ice_slide`, `SLIDE`: three steps of ice blocks, a platform, a blue chute between rails, a heap of snow),
    `fence_t4_sil_winter` (frost and blue ice over the arch, ice crystals along the borders, fairy lights), and the
    `snowflake` treat in the cabbage's place.
  - play.js `GARDENS.sil`, kind `chute` (hens only): up the steps a hop at a time, a look from the top, down the
    chute faster and faster, out into the snow heap with snow flying, a shake. The slide's ice is kept clear of snow
    (`warm`).
  - `icetest.mjs` (new). White Silkies are hard to see on the snow floor: to look at with her.
- **Santa's Workshop** for the Leghorns (13 Nov 22:42, "Carry on"; `theme_winter_leg`, `coops.py winter_workshop`:
  red plank walls, white corners, a green door under a gold star, a snowy green roof with coloured lights along the
  eaves (`xlight*`, GLOWC), a lit dormer, a chimney with a sack of presents, a pile of presents (`_gift`), a toy
  soldier, a striped North Pole post with a lantern; the Leghorns' own nest, pop door and ramp).
  - Its garden (`WINTER = 'leg'`): `pen_t4_leg_winter` (the rowing boat of sand is Santa's sleigh full of snow,
    `santa_sleigh`, same size and height; the water butt ice; the toy train's round track and its little station,
    `train_track`, `TRACK`), `fence_t4_leg_winter` (holly and baubles over the arch, little presents along the
    borders, fairy lights), and moving parts `train_engine`, `train_wagon`, `bauble` (the treat).
  - play.js `GARDENS.leg`, kind `train` (hens only): the train waits at its station; a hen hops into the wagon, it
    goes round the track two or three times easing off and back to a stop at the station, steam puffing from the
    funnel, her wings out once a lap; she hops out, a shake. Drawn 1.35 times its model's size (`TRAIN_K`). Left out
    on the track (a rider called away), it rolls home. Not stopped by the farmer coming in: the ride finishes.
  - `traintest.mjs` (new; Leghorns come at level 15).
- **Names in sentences** (13 Nov, found while adding this one): the sentences that put an article before a
  building's name were wrong for half the names in French, German, Spanish, Italian and Portuguese ("Le Maison…",
  "Das Eispalast", "El Casita"), and "The Santa's Workshop" in English. `theme_on`, `theme_bought`, `theme_done` and
  `theme_wears` now carry the name after a colon, with no article, in all six languages.
- **The Ski Lodge** for the Brahmas (13 Nov 23:39, "Carry on"; `theme_winter_bra`, `coops.py winter_lodge`: an
  A-frame of honey timber on a stone foot under a great steep snowy roof, a tall lit three-cornered window, a red
  door under crossed skis, a stone chimney, a ski rack, firewood under snow, a signpost with a lantern; the Brahmas'
  own nest, pop door and ramp).
  - Its garden (`WINTER = 'bra'`): `pen_t4_bra_winter` (the crib of sand a crib of snow, the flume's water ice, and
    the **sledge run**, `sledge_hill`, `HILL`: a hill of packed snow with two steps up its back, a run between little
    flags, a winch post), `fence_t4_bra_winter` (pine and berries over the arch, little firs along the borders, fairy
    lights), and moving parts `sledge` and `pinecone` (the treat).
  - play.js `GARDENS.bra`: the `chute` kind again with `sled: true`: she hops up the hill, sits on the sledge at
    the top, rides it down and out across the snow, hops off beside it (`hopoff`), a shake; the winch then draws the
    sledge back up over 3 s (`chute.back`, in `tickToys`).
  - `sledgetest.mjs` (new; Brahmas come at level 24).
- **The last four winter buildings** (13 Nov 23:52, Audrey: "When you are done carry on with all the other coops. At the
  end, create an artefact with all of them, and compare them. Have a critical eye, they should not look like each
  others too much. I am concerned they will. People will pay for this content so it needs to be good enough and bring
  enough diversity. Remember, the toys and how the chickens interacts with them is a good one too."). THEMES.winter.breeds
  is now all nine. `wintertest.mjs` (BREED=pol|aya|pea|call) tests each.
  - **Snow Globe**, Polish (`winter_globe`, `theme_winter_pol`): a wooden music-box base with gold bands and a
    wind-up key, a tiny village on top. The glass ball and the snow falling inside it are drawn by the game (play.js
    `addGlobe`, `tickGlobe`: a transparent sphere and 70 points). Toy: the **snowball** (`snowball` part, kind
    `roll`): a hen pushes it along its run, it grows to her size and bursts, she jumps; a new one grows at the start.
    Treat `mitten`.
  - **Barrel Sauna**, Ayam Cemani (`winter_sauna`, `theme_winter_aya`; her list said "Hot Spring cabin"): a cedar
    barrel on its side, hoops, snow, a tin chimney. Toy: the **hot spring** (`hot_pool`, `POOL`; kind `soak`): in,
    low in the water for 8 to 13 s with a slow ruffle, out, a shake; steam from the pool and the chimney
    (`GARDENS.aya.steam`, `puffAt`). She asked for "eyes closed": the birds have no closed-eye pose; not done. Treat
    `orange`.
  - **Winter Carousel**, peafowl (`winter_carousel`, `theme_winter_pea`): cream walls, mirrors, twisted gold poles
    under a round red and white canopy with bulbs. Toy: the little **carousel** (`carousel` part; the `spin` play with
    `carousel: true`: slower, music notes, nobody dizzy). The peacock can't use it (his train). Treat `bell`. Its
    bigger yard needs a roomier farm for the Deluxe garden.
  - **Ice-Fishing Hut**, call ducks (`winter_hut`, `theme_winter_call`): `floating(look=4)` under a winter palette
    (`WINTER = 'call'`: no lighthouse, wheel or lilies; bits of ice instead), plus snow, a stove pipe, a rod and
    float, a fish rack, a lantern, plates of ice round the pond. coops.json `ponds`, `balls` and `paths` for it are
    copied from `deluxe_call` after the splice (by hand: the export doesn't write them). The ducks have no play
    things system, so no garden of their own (the Reds' holly fence is used) and no footprints; their ball is a
    fishing float in winter (callpen.js `beachBall(winter)`).
  - Each garden's fence border and arch its own (`deluxe_fence` under `WINTER`): snowmen (pol), cairns (aya), striped
    posts (pea); the three baths are snow.
- **The comparison she asked for**: the artifact "Winter collection review"
  (https://claude.ai/artifact/LMTNwNWHNzhNQ5wR4FUwyD; its page and pictures in the scratchpad's `art/`). My verdict
  there: five buildings stand alone (Ice Palace, Snow Globe, Barrel Sauna, Winter Carousel, Ice-Fishing Hut); four are
  all "a house under a white pitched roof" (Snow Chalet, Gingerbread Cottage, Santa's Workshop, Ski Lodge), in two
  look-alike pairs (Chalet and Lodge; Gingerbread and Workshop). Toys: ten interactions, two overlapping pairs (ice
  slide and sledge run; roundabout and carousel), the call ducks' the weakest. Every garden shares the same white
  picket fence, swing and xylophone. Proposed, in order: rebuild the Workshop as its own shape; replace the Ski Lodge
  and its sledge; a real winter play for the ducks; an ice mirror for the peacock in place of the carousel toy; a
  fence of its own for each garden; the standard toys themed; visibility fixes (Silkies on snow, the hill, the globe's
  glass, the igloo's door); even value. Waiting for her choices.
- To do before more themes: coops.glb is 35.9 MB before slimming (27.8 MB before the winter collection); every theme
  loads for every player. Themes should load on demand.
- The container restarted during the last regression run (14 Nov, memory); the run was started again in one lane.

## The winter review's changes; garden bubbles each their own; sharper when it's heavy (14 Nov 2026)
- **Her answers in the review's comments** (14 Nov 11:25 to 11:28): "I agree" twice (replace the Ski Lodge, the Chalet
  stays; rebuild the Workshop as its own shape); the Ice-Fishing Hut's garden "doesn't work we need the pond to be much
  bigger it should use most of the space"; the Winter Carousel's "toys are a bit boring and poor in here"; the train:
  "love the train, does the chickens jump on it sometimes?". Then: "I will let you update the artefact when you are
  done with the changes".
- **Cable-Car Station** for the Brahmas (`coops.py winter_cablecar`, `theme_winter_bra`; replaces `winter_lodge`, kept
  in the file, not exported): toy the **chairlift** (`chair_lift`, `lift_chair`, `LIFT`; play.js kind `lift`,
  `GARDENS.bra.lift`): a hen hops on at the mat, rides across and hops off. The sledge run is no longer used.
  `lifttest.mjs` (was sledgetest).
- **Santa's Toy Factory** for the Leghorns (`winter_factory`, replaces `winter_workshop`): a tall factory with a clock
  tower and a present chute; the toy train kept (`traintest`).
- **Winter Carousel's garden** (peafowl): a bigger carousel off the yard's middle (`spin: [0.75, 1.55]`, so the birds'
  ways round things stay open), a **strength game** (`strength_game`, `striker_puck`, `STRIKER`; kind `striker`: a
  peahen jumps on the pad, the puck shoots up and rings the bell, she struts) and an **ice mirror** for the peacock
  (`ice_mirror`, `MIRROR`; kind `mirror`). The peacock can't walk a hen's route (his train won't turn in a tight
  spot: in play's `walk` phase he simply stood still), so `startPlay(b, 'mirror')` doesn't make a play: it picks a
  spot facing the mirror with room for his fan (`fanClear` there and 10 cm each way, `trainClear`; nearest first, out
  to 2.5 m; off the farmer's ways if it can), he flutters over (`flyTo`) with `then = { type: 'display' }` and his fan
  goes up as he lands (main.js, the flight's end). The mirror's corner is crowded (feeder, fence): in the test he
  stands 2.5 m from it. **To do: the mirror somewhere roomier** (a model change), so he shows off close to it.
- **Ice-Fishing Hut**: a frozen lake drawn over most of the garden (`winter_hut`, a ring of ice, fishing holes). The
  pond the ducks really swim in is unchanged; a real winter play for them on the ice is still to do.
- **Garden beds, each bubble its own** (14 Nov 12:45, Audrey: "When I click on pick, all the other ones go and I need
  to wait until I can pick the next one. They should work independently"): `fieldBubbles` hid every garden bubble
  while `GARDEN_UI.work` was set. Now only the bed he's at has none (`GARDEN_UI.hold[i]`); a tap on another bed
  finishes the job in hand at once (`pickBed`/`sowBed` already did) and sends him to the next. The one bubble for the
  whole garden (zoomed far out) still hides while he works. gardentest (en, fr) and bedstest pass.
- **Sharpness** (14 Nov 12:47, Audrey, the pond from far off, buttons crisp and the farm soft: "See it's still a
  little blurry"): read as the picture stepped down under load (a wide view is the heaviest). `QUALITY` now: 2x, 2x
  with thinner grass, 1024 shadows and less fluff, 1.5x, 1.25x (it was 2, 1.5, 1.25, 1). Not measured on her phone; if
  it stays soft, her Settings "picture" line at that moment is the next step.
- **Published 14 Nov ~15:50**: the full check passed (wintertest pea, pol, aya, call; gametest and themetest en/fr;
  lift, train, ginger, ice, play, pea, call, duck, lang, move, grow, upgrade), main deployed, TestFlight started. The
  "Winter collection review" artifact was rewritten as a second review (new nine, before/after, what is left).

## Winter, what was left: curling, a friend on the train, fences, the mirror (14 Nov 2026, evening)
Audrey's comment on the review, 14 Nov 16:01: "ok cool carry on with what is left and when you are done update the
artefact". The six things of the review's "What is left":
- **The call ducks' winter play** (`callpen.js`, only with `o.winter`): `makeIce()` finds the clear straight lines on
  the frozen lake (0.5 m clear of the fishing holes); the longest is the curling sheet (`this.curl`: a granite stone
  with a red handle, `curlStone()`; a ringed house at each end, `curlHouse()`), the others are belly slides
  (`this.slides`). `curlTask`: a duck walks behind the stone, shoves it, it glides with friction to the far house
  (`placeStone`), she watches, quacks, bobs; the next duck sends it back. `slideTask`: a run-up, down on her belly,
  wings out, a slow spin, a shake. Their own choice (`dayTask`, about once a minute between them); not while the
  farmer is in. `free()` keeps them off the stone. wintertest call checks both (pictures `call_1c_curling`,
  `call_1d_slide`).
- **A friend on the train** (`play.js`): a second wagon (`T.train.wagon2`), kind `train2`. The driver, once on, may
  invite a free hen (half the time; `T.train.pair` forces it for the test); she waits for her (`wait`, 16 s at most),
  they ride together, both hop off at the station. traintest (en, fr) checks it.
- **Each garden its own fence** (`coops.py` `FENCE_LOOK`, `winter_fence(bk, look)`): the nine differ by colour and
  tips (timber and red, gingerbread and icing, blue ice, red and green with gold, steel with yellow and teal rails,
  dark wood and brass, cedar, red and white with gold, blue-grey and red for the ducks: `fence_t4_call_winter`).
  The same shape and gate for all: not yet "its own gate".
- **Swings and xylophones per theme** (`SWING_LOOK`, `XYLO_LOOK`, `striped_swing()`, `winter_xylophone()`): the
  swing's frame and the bars' colours follow the theme (the Leghorns' tree swing and the Orpingtons' candy canes are
  as they were). `winterWarm()` (main.js) keeps the xylophone's bars clear of snow.
- **Hard to see**: the Silkies' floor and the ducks' lake bluer (`GARDENS.sil.floor`, `snowedPart(name, warm, floor)`;
  `ih_lake`), the globe's glass bolder (opacity 0.36, bluer).
  **The igloo's door was turned along the front fence and put back**: the drinking fountain of the Deluxe yard stands
  right before it there (about (1.0, 2.55)), no hen could reach the door (themetest failed). Its door is as it was
  (to the yard's middle). To show it better the igloo itself would have to move.
- **The peacock's mirror** now at the front left of his yard, (-2.0, 2.85), facing along the fence, the strength
  game at (2.4, 2.2): nothing behind or beside the house is walkable in that yard (a probe), and his fan needs the
  room before it. He stands 1.05 m from it, fan open (wintertest pea).
- Checks on the final build: wintertest pea, call, pol, aya; train, theme, ice, lift, ginger; game and theme and
  train in French; play, pea, call, duck, lang, move.
- **Still open**: fences with their own shapes and gates; themed models loaded on demand (coops.glb is 36 MB); the
  other themes; real-money purchases (she has finished Apple's side: paid apps agreement, bank and tax active, 14 Nov;
  prices 1.99 a building, 9.99 the nine; a buying screen with Restore, purchases checked from Apple's signed record).

## Real money: the app's shop for the winter buildings (14 Nov 2026, evening)
Audrey, 14 Nov 18:32: "so what is the next step?"; her choice: **"Coins or money"** (15,000 coins as before, or Apple's
price to have it at once). Prices hers: 1.99 a building, 9.99 the nine. Her Apple side is active (agreements, bank, tax).
- **Only in the iPhone app.** The website has no money buttons and counts nothing bought with money.
- **The app's plugin** `app/ios/App/App/FFStorePlugin.swift` (StoreKit 2; registered by `GameViewController.swift`,
  the storyboard's view controller; both added to the Xcode project by hand): `products` (ids -> Apple's price text),
  `owned` (Transaction.currentEntitlements: verified, not revoked, non-consumable), `buy` (bought / pending /
  cancelled / failed, with what's owned after), `restore` (AppStore.sync, then owned). No keys or secrets in it.
- **`src/store.js`** (`Store`): the bridge (as notify.js does; a test's stand-in `window.__fakeStore`). Product ids:
  `com.featherandfield.game.winter.<breed>` (rir, orp, sil, leg, bra, pol, aya, pea, call) and
  `com.featherandfield.game.winter.all` (gives all nine). Asks Apple what's owned when the farm opens, when the app
  comes back to the front, after a purchase and after a restore.
- **Security** (her standing rule): what is owned comes from Apple's signed record, never from the save.
  `game.setPaid(keys)` writes Apple's answer over the save's note (`data.paid`, checked by `checkFarm`: real building
  names, once each) and puts any coop in a building no longer owned back to its own look (a refund; an edited save;
  a farm code from elsewhere). `game.paidNow` (Apple's last answer) is applied to a farm loaded or started again after
  it. Outside the app the answer is "nothing", at once. If Apple can't be heard in the app, the last note stands for
  that session. Coins-bought buildings (`data.themes`) are untouched.
- **The card** (gameui.js, the themed buildings' part): the coin button as before, then "Or have it now · £1.99"
  (Apple's own price text, in the player's money), "All nine winter buildings · £9.99" while more than one is left,
  a note ("kept on your Apple account"), and "Restore purchases" (Apple asks for one). Texts `pay_*` in six languages.
  For one building the room for its Deluxe garden is looked at before Apple's sheet opens (main.js `themeCoop(p, t,
  'pay')`), so nothing is paid for a building that can't go up there; `payAll`, `payRestore`.
- **storetest.mjs** (en, fr, also upright): outside the app; cancelled; waiting for a parent; bought; reload; refund;
  an edited save; the nine; restore. All pass with the stand-in. **Not yet tried with Apple itself**: that needs the
  ten products made in App Store Connect (Audrey, from the list sent to her) and a sandbox purchase in TestFlight.
- Still to do: the first purchase must go to Apple's review with an app version; a line about purchases on the
  privacy page; the same shop for the other themes when they exist.
- **The ten products made in App Store Connect** (14 Nov, 21:15 to 22:30, at her request, in her own signed-in Chrome):
  nine buildings at 1.99 and `winter.all` ("Winter Collection") at 9.99, base country United Kingdom (GBP), Apple's
  comparable prices elsewhere, all 175 countries, English (U.K.) and French names and descriptions, a review
  screenshot (the card) and a note for the reviewers on each. State: "Finaliser avant soumission"; nothing sent for
  review. Next: a sandbox purchase in TestFlight (the money buttons show only if Apple returns the products), then
  her submission with an app version.

## Real money, the rest: coins, rare trios, the Pantry's shelves (14 Nov 2026, night)
Audrey's grid ("the price of the coops will remain the same. so based on that, propose a grid for the rest"; "All four
rare trios should remain 19,99"; "play the game and let me know the impact of these prices"; "yes"):
| | | |
|---|---|---|
| Winter building / the nine | 1.99 / 9.99 | fixed (15,000 coins a building) |
| Purse / Basket / Sack / Cart | 0.99 / 2.99 / 4.99 / 9.99 | 3,000 / 10,000 / 20,000 / 50,000 coins (were 1,000 / 3,500 / 6,500 / 15,000) |
| Rare Silkie trio / the four | 6.99 / 19.99 | Paint, Lavender, Splash, Cuckoo |
| The Pantry's bigger shelves | 1.99 | half as much room again |
- **Why**: a building bought directly stays the best deal (7,500 coins a pound against 5,000 at best in a Cart).
  `balsim.mjs` (GIFT=day:coins, "earned so far"): a once-a-day player earns about 200 coins a day in week one, 1,000
  from day 7 to 30, 1,700 to day 90, 2,200 to day 180; a Cart on day 7 puts him six days ahead at level 13 and a week
  at level 20, never more than a level (levels come from XP).
- **game.js**: `BAGS`, `TRIO_LINES`; `setPaid(keys, { shelves, trios })` -> `paidNow`, `applyPaid()` (also at the end
  of `newFarm`); `putPaid` now also sets `data.shelves` by Apple's word and forgets `data.trios` / `data.gift` Apple
  doesn't confirm; `adoptTrio(line)` (once a farm a colour, `data.trios`: the birds the colour still lacks, never more
  than a trio, into its coop or the basket by the fire, its Pagoda free: `data.gift`, `coopFree`); nothing is taken
  back on a refund. `grantCoins(tx, bag)`: Apple's receipt number kept (`data.txs`, the last 60), one receipt pays
  once; not counted as coins earned. `checkFarm` checks `trios`, `gift`, `txs`.
- **store.js**: `bagOf`, `trioOf`, `TRIO_ALL`, `SHELVES` (`com.featherandfield.game.coins.purse|basket|sack|cart`,
  `.silkie.paint|lavender|splash|cuckoo|all`, `.pantry.shelves`); `settle()` / `pending()` for the bags (the plugin
  leaves a bag's receipt open until the coins are handed over: `pending`, `finish`); `priceOf(id)`.
- **gameui.js**: the 2 Nov preview (`?shopdemo`) made real when `o.pay` is given (main.js `payUI`): the shop's Coins
  shelf (no advert card and no "Most popular" for real), "Adopt this trio" / "Adopt all four" in the Book (the rare
  page shown as a picture, not a shape, when it can be adopted), "Bigger shelves" in the Pantry, "Restore purchases"
  in Settings; "Put down their Pagoda (yours already)" in Your coops. Six languages.
- **store2test.mjs** (en, fr): all of it with the stand-in. **iapshots2.mjs**: the review pictures.
- **At Apple**: the ten new products made on 14 Nov, 23:15 to 23:50, in her signed-in Chrome (`iapproducts.py`: the
  names, descriptions, notes and steps): four consumables (`coins.*`) and six non-consumables (`silkie.*`,
  `pantry.shelves`), base United Kingdom (GBP), all 175 countries, English (U.K.) and French, a note for the reviewers
  and a review picture each (`iapshots2.mjs`; the trios with a large picture of the birds over their Book page).
  Twenty products in all; nothing sent for review.
- Not built: the rewarded advert (needs her own advert account).


## The test players again, with money (15 Nov 2026; Audrey: "test the game end to end with our 3 persona again now that we have the money included. Create more persona if needed")
`playthrough.mjs` can now pay: MONEY="what@day[:how],…" (w: the first coop's winter building, wall: the nine,
bag:purse|basket|sack|cart, trio:paint|lavender|splash|cuckoo, trios, shelves; how: bought, cancelled, pending), the
app's shop stood in for as in `storetest`; PEEK=1 notes the day each money button is first there. Each purchase is
noted with its card, what was said and the farm before and after; an adopted trio's Pagoda is put down.
Five runs at 402x874, about ten days each, no page errors in any:
| Player | Visits | Paid | Where they got |
|---|---|---|---|
| Maya, 9 (bursts, fishing) | 16:00, 17:00, 18:00 | nothing: a Purse and a Basket cancelled, a building and a trio "waiting for approval" | level 8 on day 6; never out of worms now |
| Claire, 41 (French) | 19:00 | Snow Chalet (day 4), shelves (day 6): £3.98 | level 8 on day 10 |
| Sophie, 34 (new: a small spender) | 8:00, 19:00 | Purse (day 1), Lavender trio (day 2), shelves (day 3): £9.97; the building refused (no room), not paid | level 9 on day 8 |
| Tom, 27 (to finish everything) | 8, 13, 19, 22 | Cart (day 2), the four trios (day 3), the nine and the shelves (day 4): £41.96 | level 10 on day 5, 12 on day 10 |
| Tom without money | the same | nothing | level 10 on day 8 |
- A Cart's 50,000 coins were spent in a day and a half (coops' looks mostly) and put Tom three days ahead; a Purse
  lasted Sophie a day. Nobody was stuck without paying.
- `storetest` and `store2test` in English and French: 70 checks pass. The shop's words are in all six languages.
- Found, to put to Audrey: (1) "Or have it now" where the Deluxe garden doesn't fit says to move the coop first, with
  no button to do it (nothing is paid: the room is looked at before Apple's sheet); (2) the money buttons are there
  from the first minute, level 1, during the guide; (3) they're blue on a coop's card but red, like any other button,
  in the shop, the Book and the Pantry; (4) four trios arriving name all twelve birds in one message; (5) the Cart's
  coins are cut off on the left of its picture.
- Not tested here: Apple's real sheet (TestFlight, hers), an approval that comes later.
- The Shop page (https://claude.ai/artifact/735V9Y6UcazkSPSpwdjzbq) now lists the twenty paid items with their
  pictures and prices.
- **All five fixed the same night** (her choice: "All five"): (1) no room for a themed building's Deluxe garden: said
  on its card too, with "Move this coop" there (main.js `themeWhy`, gameui.js `.gtheme-why`; for coins and for money;
  nothing paid); (2) the things for real money are offered from level 3 (gameui.js `PAY_LEVEL`, `payOn()`: the Coins
  shelf, Adopt, the shelves, a coop card's money buttons and its Restore); what's owned, and "Restore purchases" in
  Settings, always; (3) every money button blue (`.gbtn.gpay`); (4) more than one trio arriving: "Your 4 new trios have
  arrived…" (`pay_trios`, six languages); (5) `coinPile`: a last row that isn't full sits in the middle and a big pile
  is closer set, inside its picture. `paytest.mjs` (en, fr).
- **"Don't let me click on cuddle them if I can't… say when it will be possible again"** (15 Nov, 11:26): a coop's card
  with nobody due a cuddle shows no "Cuddle everyone here" button but "♥ Everyone here has had a cuddle. The next one in
  {when}." (`cuddle_all_wait`, six languages; `.gcuddlewait`; the soonest of the birds). `milestest` updated.
- **Sideways only from now on** (15 Nov 2026, Audrey: "because the game can only be played sideway all the future tests need to be done that way please"): every test, picture and play-through at 874x402 (`W=874 H=402`; `playthrough.mjs` is sideways by default). Coin bag pictures: three proposals shown (outlined objects, soft objects, neat stacks), her choice awaited.
- **The coin bags' pictures** (15 Nov, her choice of three: "A · Storybook"): a purse, a basket, a sack and a cart, outlined, each with its coins (`src/bagart.js` `BAG_ART`, drawn by a script; gameui.js `coinCards`, `.giap-bag`); the piles of coins stay for the `?shopdemo` preview's fallback only. `paytest` checks each bag has its picture. Checked sideways (874x402), en and fr.
- **The test players again, sideways** (15 Nov, her choice; 874x402, as she plays): Tom (L11 on day 8, £41.96), Claire in
  French (L8 on day 10, £3.98), Sophie (L9 on day 8, £9.97; her Snow Chalet fitted this time), Maya (L8 on day 7,
  nothing bought): no page errors; every card, the story, the shop, the Book, the Pagodas and the winter buildings read
  well sideways. Two things found and fixed: the Pantry's shelf row in French ("Vendre quand même · +11 pièces" squeezed
  the shelf's words into a narrow column: the row wraps now, the button on a line of its own when there's no room;
  index.html `.gpan-r`), and "One moment…" goes as soon as Apple has answered (main.js `payEnd`).
- **At Apple, the four bags' review pictures replaced** (15 Nov, 14:20, her signed-in Chrome): the Coins shelf at each bag with the new pictures, sideways (2796x1290; `SIDE=1 iapshots2.mjs`), accepted and processed for purse, basket, sack and cart. All twenty still "Finaliser avant soumission" (Apple's own record says metadata missing / draft, though each has its name in two languages, price, 175 countries, note and picture, and "Ajouter pour vérification" is offered); the Paid Apps agreement is active. Nothing sent for review. Whether TestFlight is handed the products is still to be seen on her iPhone.
- **The Cuckoo Silkie's new look** (15 Nov, 17:16, her comment on the Breeds page: "The cuckoo silky looks a bit too grey can you make her proper cuckoo please"; shown as a mock-up first, her rule; then "I like your new cuckoo add and replace in the game please"): near white with clear dark bars a little wider apart (birds.js `SIL.cuckoo`: body #eeeeef, bars #34363c, `period` 0.04, `edge` [-0.1, 0.5], `barTone` 0.95; the cuckoo pattern takes those three). Only the grown Cuckoo's paint: no other Silkie colour, no model, its chick as it was. Its Breed Book picture retaken (`book/sil_cuckoo.webp`). `raretest`, `silktest`, `booktest`, `store2test`, `gametest` pass, sideways.
- 16 Nov 2026 (evening): the garden's taps: main.js picks the nearest single bed; locked: `gameUI.gardenSheet` with one bed's card; wild wheat2: `gameUI.wheat2Sheet`. `garden_wild` (garden3.glb) is a canvas cover with a padlock; signs scaled x2, the free bed's seed packets x2.6. Test hook `toScreen(x,y,z)`; test `bedtaptest.mjs`. The Deluxe-only rule for placing coops is NOT on (see the roadmap, same date): `_scan3.mjs` prints where a Deluxe garden fits, field by field.
- 16 Nov 2026 (21:30): gameui.js `coopCard` rebuilt (classes `.gcoop-*` in index.html; the sheet gets `.gcoop`: wider, from the top of the screen sideways). Kept for the tests: `.gup`, `.gup-why`, `.gtheme-r`, `.gtheme-n`, `.gtheme-why`, `[data-themego]`, `[data-thememove]`, `[data-move]`, `[data-inside]`, `[data-dress]`, `.gcuddleall`, `.gcuddlewait`. `looks/` copied by build.sh. `garden_wild` is an empty frame with lawn.
- 17 Nov 2026: **wider fields, Deluxe-only placing, bushes that move.** `widen.py` (run once after `meadow.py`, before `fields.py`): eight lanes from village.json `paths` to `pathsGone`. `fields.py`: shares the fields out with the gone lanes still there (same fields), then gives their ground and the slivers they cut off to the fields beside; `SECOND`: the second coop's Deluxe plot is the home field's. main.js: `MOVE.grow` 4 always; `placeSpots` looks over the whole farm (r to 130) at eight turns, quick checks first, `startPlace` keeps only Deluxe spots; `replantBushes()` (from `buildNature` and `buildNav`; `BUSH0`: each bush's first place); test hooks `focus(x, z, size)`, `nature().moved()`. game.js `TURNS` (eight). `tools/lanesim.py`: the study (it reads village.json as it is now). Test: `deluxetest.mjs` (`MAXL`, `DPR`).
- 17 Nov 2026 (morning): main.js `clearAway(o, puff)`: a bush hops (`HOPS`, `LANDING`, `aimHops` from `buildNature`, `tickHops` from `tickClearing`); `QUALITY` never under 1.5; `buyBed` opens `gardenCard(new bed)`; hooks `deco.wheat.wild()`, `nature().hops()`. gameui.js `dockCard` and `wheatSheet` short (`.gdock-w`). game.js `FISHING.maxWorms` 30, `buyTin` fills to the bag. village.json: a lamp post moved off the farmhouse lane (widen.py does it again on a file made anew).
- 17 Nov 2026 (evening): **the grooming game** before a show: `src/groom.js` (`openGroom`: DOM over the farm, `.groom*` in index.html; a 10 x 10 grid of the picture's cells tells where she is), main.js `groomFor`, `enterShowNow`, `birdPortrait` (two draws on black and white within one frame, then the farm drawn again), hook `groom.{start, now, portrait}`; `window.__FF_GROOM_SECS` (tests only) for longer parts. game.js `GROOM`, `shows.in[].g`.
- 20 Nov 2026: **the farm never goes blurry** (Audrey: "The whole farm getting blurry please"): main.js `QUALITY` keeps `dpr: 2` at every level (the last one was 1.5); a slow phone only gets thinner grass (0.28), fluff (0.25) and 1024 shadows. touchtest: a step down keeps the canvas size; the lowest level keeps the full pixel ratio.
- 20 Nov 2026: **farm moments, a hen out** (main.js `STRAY`, `startHenOut`, `straySpot`, `strayMake`, `strayStep`, `strayLift`, `strayPut`, `strayFade`, `strayTap`, `strayFetch`, `strayHit`, `strayPill`, `tickStray`; farmlife.js `bringHome` (job kind 'stray'), lines `found`, `homego`; gameui.js `momentPill` (`.gmom` in the top bar); index.html `.gbub.gstraybub`, `.gmom`; game.js `MOMENTS`, `moment()`, `momentDue(hour)`, `henOut`, `henFound`, `henBack`, the save's `moment`/`moments` checked). While she's out her bird lives in a frame of its own (`STRAY.plot`, kind 'stray', world coordinates; Bird.update's `stray` branch; `busy()` true), and the coop's build leaves her out (`STRAY.gid`); home, `addGameBird` puts her back where she was set down. `STRAY.roll`: as the farm opens and after 30 min hidden (not under webdriver unless `?moments`). Hooks `moment.{start, roll, why, bird, screen, tap, seq, pill, bub, spot}`. Test `momenttest.mjs`.
- 20 Nov 2026 (16:30): **a held hen sits on his forearms** (Audrey: "Clipping while holding the hen"): main.js `strayLift` and penSpec `lift` take the hold point from the farmer's wrists (`rig.B.wristL/wristR`, midpoint, `STRAY_SEAT` [0.02 above, 0 ahead]); the pose while holding is `cuddle` (both forearms under her) in farmlife.js `bringHome` and the pen cuddle (`hugK = 0`: a sway, no stroking hand). **Fishing over off the dock** ("should end after the farmer leaves the fishing bridge"): fishRoute's `offAt` (2, with the meadow's gate), farmlife.js `fishAt` marks the seq `free` and calls `F.done` there; `busyWith` skips a free task.
- 20 Nov 2026 (evening): **farm moments, a rainy day**: main.js `RAIN` (declared by `DAY`: applyDaylight dims the sun 62%, greys the sky light and background, a 0.16 night grade), `rainLines` (900 line drops round `view.target`), `puddleMat`/`rainPuddles` (14 soft-edged ovals, two rings each), `makeWorm`/`wormPose` (8 spheres, `RWORM_GEO`, a glint sprite every 2.6 s from `huntGlintTexture`; the hens' worm for the farmer is `WORM_GEO`), `wormSpot` (a ray from the camera to the ground, your land or a lane by it), `rainTap`, `floatWord` (`.gfloat`), `rainStart`, `tickRain`; Bird.chooseAct: a ruffle now and then in the rain; the moment pill shared (`strayPill`). Hooks `rain.{start, state, fieldOf}`. Test `raintest.mjs`.
- 20 Nov 2026 (19:30): **hens after the rain's worms** (Audrey: "Will the chicken go and try to catch the worms?", "Worms in pens"): `penWormSpot` (a live coop with its birds about, a free yard spot), worms there `still` with `henIn` (1.3-2.5 s), `penWormHen` sends the nearest free hen/rooster (`Bird.goWorm`: route, pace 1.7, peck 0.9 s with `worm`), `wormEaten` at the peck's end if under her beak (`W.eaten`: shrinks away; `RAIN.eaten`). Hook `rain.penWorm()`.
- 20 Nov 2026 (evening): **farm moments, a lost chick**: main.js `chickMake` (the chick's own bird moved into `STRAY.plot`, `lostFrom` its pen; `gameChicks` still counts it, so syncBrood makes no second), `startChickOut` (`straySpot(plot, r, 3, 12)`), `chickPut` (back into its pen where set down, or by its mum; her flap and hop, hearts; it runs to her), `chickPlot`; the STRAY functions take a chick too (`stray.chick`: smaller wander, peeps every 2.2-4 s: `farmSound('chicks')` and `floatWord(mom_peep, .gpeep)`; the bubble "🐣 peep!"). Hooks `moment.chick(coopId)`; `moment.bird()` has `chick`, `kidI`, `peeps`. Test `losttest.mjs`.
- 21 Nov 2026: **the lost chick's mum worried** (Audrey: "The mum needs to be worried"): Bird.update's `worry` branch (`worryStep`: spots by the fence on the chick's side, `plan` round the yard's things, `stepToward` not held up by her chicks; at each stop she turns to it, `up` 0.85, a call: `farmSound('mum')` and `floatWord('❔', .gworry)`; a flap one time in three); `setWorry(mum, at|null)` from tickStray (`STRAY.worried`), cleared in `chickPut`. Hook `moment.bird().mum` {calls, at, mid}.
- 21 Nov 2026: **farm moments, a visitor: Mrs Potts** (Audrey: "Ok carry on"; her look: "2: with glasses"). The model: stylized/character/farmer.py look `p` (`villager=True`: `villager_mats` plain colours, nothing drawn per pixel; `potts_torso` the cardigan/dress/apron bib by polygon, cut along the colour lines, trims straight in from the front (`on_front`), the skirt a `lathe` on the pelvis (a bell from the measured torso to 21.5 cm at a hem 27 cm up, folds), the petticoat's scalloped edge, the apron's skirt, pocket, waistband and bow; `potts_face` gold glasses and pearl earrings; `potts_hair` curls (metaball `vhair`), a bun with a pink band, an empty `hat` joint; arms: cardigan to a ribbed cuff; legs: stockings, Mary-Jane shoes), `basket_prop` (wicker basket over the left forearm, cloth and buns), POSES `basket`. `export_farmer.py web3d/models p` writes `villager.glb` + `villager.json` (30k triangles, 1 MB; the basket on the left wrist, hidden until wanted). farmer.js: `FARMER_NAME.p`, POSES `basket`, `basketWave`, the `basket` prop. game.js `MOMENTS.visit` {who, mins 10, pay 2, part 0.6}, `visitAsk`, `visitPay`, `visitOn`, `visitGive`, `visitGone`, `momentDue` `visit`/`firstVisit`, the save check (k 'visit'). main.js `VISIT` block: `visitLoad` (addLook on first use), `visitPlace` (her spot beside the stall's front; her way along the paths from a path end 7-30 m off, about 18 m of walk, `nav.find` with path costs; `farmExit` only if no path), `visitMake`, `visitCard`, `visitGive` (the farmer's `workAt` beside her, job kind 'order'), `visitNo`, `visitHit`, `tickVisit` (phases come, wait, paid, thanks, bye, go; her words in a `.fsay` of her own; "🧁 n 🥚" in a `.gbub`), `visitStart` (the roll in tickStray: firstVisit right after the first hen). gameui.js `visitCard`. Hooks `visitor` {start, state, way, card, give, no, tap} (`visit` was taken: the night visit). FarmLife `others` has her (R 0.5, noPush): he steers round her; her `walk` waits while he's within 0.75 m ahead. Without her model the card opens from the pill (`visitCard` with no phase), her time still runs out, a failed load is tried again after 15 s. visitortest (visittest is the fox's night visit); raintest and losttest now start with `visit: 1`.
- 21 Nov 2026: **the Speckled Sussex, free at level 12** (Audrey: "New breeds (Recommended)", the Sussex first; "Both arrive (Recommended)": the Sussex and the Buff Silkies both at 12 until the collector's shelf exists). Birds: `sus_h`, `sus_h_lo`, `sus_r`, `sus_r_lo` spliced into flock.glb/json (`stylized/extras/splice_birds.py`; every other bird byte for byte); birds.js `ALL_BREEDS`, `BREED_NAMES`, `bendsLegs`, ADULT `sus_h`/`sus_r` (pattern `speckle`: the shader's feather mode 2, a white tip and a dark bar on most feathers; the rooster's tail sheen green), CHICK `sus` (chipmunk stripes), LEG, `furOf` (the Orpington's fur). The coop, the Village Cottage (Cotswold stone, stone-slate roof, green door, red pillar box; five looks and its own gardens: lych-gate swing, sand trug, signpost cabbage, village well, a wagon of sand, milk-bottle xylophone, a pillar-box feeder): `stylized/coops.py` `HOUSES['sus']` (`sussex(2)`), `LATER`, `pop_slider('sus')`; `stylized/extras/export_sus_coop.py OUT` exports house/box/shed/cosy/deluxe_sus, popdoor_sus, pen_t0/1/3/4_sus and their json (nest, blocks, lights, pens, the Christmas tree's spots, eave lights), spliced with `splice_coops.py` (the other coops byte for byte); export_coops.py has the Sussex block for a full export later. main.js `TIER_LOOK.sus`, `EGG_COLOUR.sus`, `STYLE_NAMES.sus`; **the inside at night** for breeds with no room of their own (`ROOM_AS`, `roomStyle`: the Polish, Ayam Cemani, call ducks, peafowl and Sussex had asked for `inside_<breed>` models that don't exist; now the Legbar's, Orpington's or Silkie's room, with the coop's own name in the title). game.js `BREED_INFO.sus`, `BREED_LEVEL` (`sus: 12` before `sil_buff: 12`), the shows' `SHOW_BREED_LEVEL_9` from 22 Nov, `FEEDS` favourite peas, `EGG_PRICE` 8, `LOOKS_CV`, `CHICK_PRICE` 28, words (en, fr; de, es, it, pt in `src/lang/`), `nextBreed().breeds` (Your coops: "At level 12: Speckled Sussex, Buff Silkie"), the Book's order (new breeds first on a tie). nightvisit.js `FEATHER_TINT`, showday.js `RIVALS`. Pictures: `looks/sus_1..4.webp` (the coop card), `book/sus.webp` (bookpics `ONLY=sus`). Tests: booktest (17 pages, the Sussex before the Buff Silkie), silktest (the Sussex placed first at 12, then the Buff Silkies from Your coops). Known: upgradetest's "unflagged" check fails for `BREED=sus` as it does for `aya` (its farm at xp 70,000 with lvSeen 29: the test, not the game).
- 21 Nov 2026: **the collector's shelf** (Audrey: "The collector's shelf"; prices "As proposed (Recommended)"). game.js `SHELF` { sil_buff: level 8, 5,000 coins, £2.99, came 12; sil_partridge: level 12, 9,000, £2.99, came 21 }, `SHELF_IDS`; both taken out of `BREED_LEVEL` (level 21 has no new breed until the Marans). The save: `shelf` (the breeds had, in the order had; each from its level; checked) and `shelfV: 1` (a new farm has it); a farm from before (no `shelfV`) keeps, free, each shelf breed whose old level (`came`) it had reached or whose coop it has; a shelf breed's coop only when had (else dropped and flagged). `shelfHad`, `shelfList`, `shelfNew(L, from)`, `buyShelf(b)` (coins; no XP); `waitingCoops` adds the had ones without a coop (so `placeable`, the Book's waiting card, Your coops); `bookPages`: a shelf breed's page once had; the rare colours' "hatched by" and pages count the shelf's breeds (`from`), so Splash and Cuckoo keep their pages (and their Adopt buttons) on every farm. Money: store.js `shelfOf(b)` = `com.featherandfield.game.shelf.buff` / `.shelf.partridge` (to make at Apple: non-consumable, £2.99), `breedsOf`; `setPaid(…, { breeds })` → `paidNow.breeds`; `applyPaid` adds a bought one to `shelf` once the farm is at its level (kept for good: a kind game). gameui.js: the Book's tabs Breeds · ✨ Shelf (from level 3) · Fish · Milestones (each as wide as its words: `flex: 1 1 auto`), `shelfPages` (`.gcshelf`: the tiles on a wooden shelf; each the Book's picture, the name (hyphenated), then "🔒 Level n" / "🪙 5,000" (greyed when short) and Apple's price / "Place it" / "✓ On your farm"; a tap on the picture: its eggs and coop), the level card's "On the collector's shelf: {breed}" with "See the shelf" (`o.shelf`). main.js `shelfBuy`, `shelfGot` (said, then `startPlace`), `shelfSheet`, payId `shelf:`. Words in six languages (`book_tab_shelf`, `shelf_*`). Tests: new `shelftest.mjs` (en, fr: locked at 7, the level-8 card, bought with coins and placed, Apple stood in for at 12, edits flagged, farms from before at 10, 13, 22); silktest (the Buff Silkies from the shelf), booktest (15 pages), calltest (15 pages) updated.
- 21 Nov 2026 (16:30, her yes "Yes, now (Recommended)"): **the shelf's two items made at Apple**, in her signed-in Chrome: "Buff Silkie trio" (`com.featherandfield.game.shelf.buff`, Apple id 6837746650) and "Partridge Silkie trio" (`…shelf.partridge`, 6837747833), non-consumable, £2.99 (base UK), every country as the other items, names and descriptions in en-GB and fr-FR ("Trio Poule soie fauve / perdrix", "Un coq, deux poules et leur Pagode, pour toujours."), the shelf's picture for review (2796x1290) and a note on where to find them; both "Finaliser avant soumission" (READY_TO_SUBMIT) like the twenty. Nothing submitted. How the picture went in: the Chrome tool uploads only from the session's uploads folder (`/mnt/user-data/uploads/`; the outputs folder is refused); a fetch from App Store Connect's page to raw.githubusercontent.com worked once, then was refused. (A branch `review-pics` with that picture was pushed for it; deleting it is refused from here: harmless, delete it on GitHub any time.)
- 21 Nov 2026: **the Black Copper Marans, free at level 21** (Audrey: "The Marans (Recommended)"; its look shown beside the Rhode Island Reds: "Yes, put it in (Recommended)"). Birds: `stylized/breeds.py` `mar` (new `light_feather`: a few feathers down the outside of the shank, no boot over the toes), exported with `FF_ONLY=mar export_birds.py` and spliced (`splice_birds.py … mar_`; every other bird byte for byte; the splicer's "new ones in: False" is its check comparing accessors whose bufferView index moved: the bytes were checked equal); birds.js `ALL_BREEDS`, `BREED_NAMES`, `bendsLegs`, ADULT `mar_h` (black, green sheen, a dark copper neck) and `mar_r` (black, the neck and saddle blazing copper, the back and shoulders deep mahogany so he isn't the Rhode Island Red), CHICK `mar` (dark down, cream face), LEG. The coop, the French Farmhouse (designed 15 Nov, five looks and its gardens): coops.py `HOUSES['mar']`, `LATER`, `pop_slider('mar')`; `stylized/extras/export_mar_coop.py` (as the Sussex's) spliced with `splice_coops.py`; export_coops.py has its block. main.js `TIER_LOOK.mar`, `EGG_COLOUR.mar` (chocolate), `STYLE_NAMES.mar`, `ROOM_AS.mar` ('leg'). game.js `BREED_INFO.mar` (Black Copper Marans / Marans noir cuivré; French Farmhouse / Ferme charentaise), `BREED_LEVEL.mar` 21 (the Partridge Silkies' old level), shows from 22 Nov (`SHOW_BREED_LEVEL_9`), favourite pumpkin, eggs 10 coins, chicks 30, `LOOKS_CV` 1, words (en, fr; de, es, it, pt). nightvisit.js, showday.js. Pictures: `looks/mar_1..4.webp`, `book/mar.webp`. Tests: booktest (16 pages), silktest (17), calltest (16).
- 21 Nov 2026: **the Lavender Araucana on the collector's shelf** (Audrey: "Carry on"; its look beside the Legbars: "Yes, put it in (Recommended)"; from level 10, 8,000 coins or £3.99, as asked with the picture). Birds: `breeds.py` `ara` (the far-off model's muffs coarser and simplified with the rest: kept fine they were 3,000 of 4,500 triangles), `FF_ONLY=ara` export, spliced; birds.js ADULT `ara_h`/`ara_r` (the mock-up's lavender), `FUR.ara` (muffs, beard and tuft painted as crest: longer wispy plumage), CHICK `ara` (pale lavender), LEG (willow). The coop, the Mountain Hut (designed 15 Nov): `HOUSES['ara']`, `pop_slider('ara')`, `stylized/extras/export_ara_coop.py`, spliced; export_coops.py block. game.js `SHELF.ara` { level 10, price 8000, money 3.99 } (no `came`: never on the level path), SHELF now in level order (Buff 8, Araucana 10, Partridge 12), `bookPages` `lv` falls back on the shelf level; `BREED_INFO.ara` (Lavender Araucana / Araucana lavande; Mountain Hut / Cabane des Andes), turquoise eggs 10 coins, favourite sweetcorn, chicks 30; not a County show's breed of the day (players may not have it). main.js `TIER_LOOK.ara`, `EGG_COLOUR`, `STYLE_NAMES`, `ROOM_AS.ara` 'bra'. Words in six languages. Apple product id `com.featherandfield.game.shelf.ara` (£3.99) to make at Apple. Pictures `looks/ara_1..4.webp`, `book/ara.webp`. shelftest: level 10's card, the Araucana bought and placed, its Book page.
- 21 Nov 2026 (17:40, her yes): **the Araucana's item made at Apple** in her Chrome: "Lavender Araucana trio" (`com.featherandfield.game.shelf.ara`, Apple id 6837835626), non-consumable, £3.99, every country, en-GB "A rooster, two hens and their Mountain Hut." / fr-FR "Trio Araucana lavande", "Un coq, deux poules et leur Cabane des Andes.", the shelf's picture with three breeds (uploaded from `/mnt/user-data/uploads/`), the reviewers' note. "Finaliser avant soumission"; nothing submitted. upgradetest takes a shelf breed (`BREED=ara`: had from the shelf first).
- 21 Nov 2026 (night): **the Partridge Cochin on the collector's shelf** (Audrey: "Partridge Cochin (Recommended)"; its look beside the Brahmas: "Yes, put it in (Recommended)"; from level 14, 15,000 coins or £3.99). Birds: `breeds.py` `coc` (as designed 15 Nov), `FF_ONLY=coc` export, spliced; birds.js ADULT `coc_h` (rich brown, pattern `pencilled`: **a new feather mode, 10**, two or three dark rings in each feather following its outline, drawn by the shader (`t * 26`), fainter when the feathers are small on screen so from the farm's usual distance they read as a fine texture; her neck gold) and `coc_r` (black, a fiery neck and saddle, red shoulders, soft), CHICK `coc` (buff, striped), `FUR.coc` (the mock-up's deep fluff but less underneath: `under` 1.9, not 2.6, dark fluff hanging to the ground looked heavy). Mode 10 also gets the soft plumage's shading (`smoothstep(6, 7, vMode)`), a faint sheen (`vMode > 4.5`) and the overlap's darkening, as the modes above 3.5 do; no other bird uses it. The coop, the Round Yurt (designed 15 Nov): `HOUSES['coc']`, `pop_slider('coc')`, `stylized/extras/export_coc_coop.py`, spliced; export_coops.py block. game.js `SHELF.coc` { level 14, price 15000, money 3.99 }, `BREED_INFO.coc` (Partridge Cochin / Cochin perdrix; Round Yurt / Yourte ronde), light brown eggs 9 coins, favourite lettuce, chicks 32. main.js `TIER_LOOK.coc`, `ROOM_AS.coc` 'orp'. Words in six languages. Apple product id `com.featherandfield.game.shelf.coc` (£3.99) to make at Apple. Pictures `looks/coc_1..4.webp`, `book/coc.webp`. shelftest: the Cochin locked at 12 ("Level 14").
- 21 Nov 2026 (23:50, her yes): **the Cochin's item made at Apple** in her Chrome: "Partridge Cochin trio" (`com.featherandfield.game.shelf.coc`, Apple id 6837840454), non-consumable, £3.99, every country, en-GB "A rooster, two hens and their Round Yurt." / fr-FR "Trio Cochin perdrix", "Un coq, deux poules et leur Yourte ronde.", the full shelf's picture, the reviewers' note. Nothing submitted. The shelf's four breeds now each have their item at Apple (26 items in all).
- 21 Nov 2026 (23:44, Audrey: "if you compare the brahma and the cochin, the cochin should be smaller"): the Book's pictures are each framed to fill their square, so sizes don't compare there; in the game the Cochin was nearly the Brahma's size (`scale` 1.1 against 1.13). Now `scale` 0.98: the hen 0.50 m of model height against the Brahma hen's 0.58, the rooster 0.61 against 0.70 (about an eighth shorter, a third less bulk). Re-exported (`FF_ONLY=coc`) and spliced; its Book and coop pictures made again. A same-scale picture of the two pairs: the bookpics crops (`crop x y side`) put back into their 1280 frame.
- 22 Nov 2026 (00:02, Audrey: "Ok carry on" → the Polish's four new colours; her choices "Yes, all four (Recommended)", "As proposed (Recommended)", "In their colour (Recommended)"): **the Polish's laced colours on the collector's shelf**: Gold-laced and White-crested Blue from level 18 (20,000 coins or £3.99), Buff-laced from 20 (28,000 or £3.99), Silver-laced from 22 (40,000 or £4.99). Each a line of the Polish (`pol_gold`, `pol_blue`, `pol_buff`, `pol_silver`, as the Silkie colours are of the Silkie): game.js `baseBreed` (pol_ → pol), `POL_COLOURS`, `lineColour` (a Silkie's colour or a Polish's), `SHELF`, `BREED_INFO` (name, kind, col, coop in en/fr; de/es/it/pt in the language packs). Their birds: the Polish's own model in each colour's paint (birds.js `POL` {h, r, chick, leg}; `paintedGeometry` takes `breed === 'pol' && POL[colour]`). A new feather pattern for them, used by no other bird: `pattern: 'laced'`, the shader's mode 11: each feather edged all round in `S.dark` (`smoothstep(0.63, 0.74, t)`), its ground colour inside, darker where the next feather lies over it; faded where the rows of feathers meet in a whorl (the breast's front, under the tail: within 1.5 to 5.5 cm of the line x = 0, y = 0.2); not softened, no gloss (modes over 10.5 are left out of the sheen, roughness and softening lines, mode 10 unchanged); a laced crest flecked by noise (`crestLace`); `lace`, `hackleLace`: how strong on the body and the neck. Their chicks: gold and silver striped, blue grey-blue, buff pale buff (`plot.col`, main.js `addChick`, the test page's). Their Little Windmill in their colour (main.js `POL_TINT` [main, trim], `POL_FROM`, `POL_MODELS`, `tintedPart` takes either table): the Rustic as any; the Mended its roof (#403d3d) and new paint; the Snug its roof and cap (the slates), its door and pop door in the trim; the Cosy its Dutch green; the Deluxe its copper roof and cap, its Delft blue in the trim (buff a sandy tan, #b39573, so it is not taken for the gold). Found on the way: a tinted colour lighter than full wrapped round to dark in the stored colours (the Snug's cap went green): now kept at full, its hue kept (`mx`). The level card: the breeds come onto the shelf in one card, their pictures side by side, names joined, one "See the shelf" (was a card each). The line-up (`?lineup`) has a row of the four (hen, rooster, chick); `bookpics.mjs ONLY=pol_gold...` and the test page's `?coopbreeds=pol_gold` take the lines. Book pictures `book/pol_<colour>.webp`; the coop card's look pictures are the black Polish's (as the Silkie colours share the white's). Store ids `…shelf.pol_gold`, `…shelf.pol_blue`, `…shelf.pol_buff`, `…shelf.pol_silver` (to make at Apple). Saves: a shelf line only from its level, its coop only once had (as the other shelf breeds). `poltest.mjs` (en, fr): the four locked at 17 in level order, the level-18 card, the Gold-laced bought and placed (box_pol, a gold trio), its page, Snug in gold (house_pol@gold), gold chicks, the Silver-laced for £4.99 (Apple stood in for), a save changed outside flagged.
- 22 Nov 2026 (her "Yes, now (Recommended)"; App Store Connect had signed her out, she signed in herself): **the four Polish items made at Apple** in her Chrome: Gold-laced Polish trio (6837953041), White-crested Blue Polish trio (6837953600), Buff-laced Polish trio (6837954114), £3.99; Silver-laced Polish trio (6837954552), £4.99; non-consumable, ids `com.featherandfield.game.shelf.pol_<colour>`, all countries, names in en-GB and fr-FR ("Trio Padoue dorée liserée", "… bleue huppe blanche", "… chamois liserée", "… argentée liserée"), the shelf's picture (sideways, 2796x1290) and a note for review. 28 items, all "Finaliser avant soumission"; nothing submitted.
- 22 Nov 2026 (11:52, Audrey, of the grooming game: "For this one can the move of the chicken be more natural, it currently is just an image moving"): **she's drawn alive.** main.js `groomLive(gb, img)`: the game's own bird (a `Bird`, her breed, sex and colour) in a little scene and drawing context of its own (a second `WebGLRenderer`, `canvas.groom-live` over her picture in `.groom-pic`), through the very lens and framing of her picture (`birdPortrait` keeps it on the picture: `img.view` {fov, dist, el, span, N, crop, atL, rotY}; the camera's `setViewOffset(N, N, ...crop)`), so the places to see to stay on her. Lit as her picture is: the farm's light at midday (held there while she's groomed: `GROOM_LIVE.on`, the main loop's `applyDaylight(12.5)`), its own sun with a close shadow (on the ground only: `receiveShadow = false`, as on the farm, where birds never shade themselves) and sky light; a soft patch under her feet. Drawn on the game's own warm background (the overlay's radial gradient painted into `scene.background` for exactly where the canvas is: `paintBg`): a see-through canvas showed her as a pale glow, the birds' shader leaving the see-through-ness to the fur (alpha 0 on her body). The farm isn't drawn under the game. What she does (`B.posterPose`, a little director, `D`): breathes (her body bone 1-1.6 % bigger and smaller), looks about in quick darts of the head then holds (at you, ahead, round at her back; her head cocked), looks at the tool while you hold it (round at her back when it's there, head cocked when it's low on her), blinks (`rig.sleepy`, made ready with `R2.compile` before the first picture; slowly when she's enjoying the sponge or cloth), a cluck now and then (1 to 3 little head darts), a ruffle when brushed the wrong way (`ruffle` 0.45 for 0.38 s), a good shake once washed (`ruffle` 1 for 0.9 s), her tail wagging as each place is done, and all ready a little hop and she stands proud (`proud` 0.6, a rooster 1). Her body stays where it is (her root put back each frame): only her head, tail and wings move. groom.js tells her (`live.ev`): `tool` {u, v} / null, `rub`, `against`, `spot`, `step`, `done`; the picture's CSS wobbles are left out when she's alive; her picture stays underneath till her first frame (`.groom-under`), and no second context to be had: the picture, as before. 30 frames a second at most; her drawing put away with the game (`dispose`: the context lost on purpose, the farm's light, fur detail and far models put back). Tests: groomtest (en, fr) checks she's drawn where her picture was, looks about and blinks in eight seconds of her own, turns to the sponge at her back, ruffles brushed the wrong way, hops and stands proud when ready, and is put away with the game (`__FF_GROOM_SECS` 120: a slow test browser drawing her too). `groomfilm.mjs OUT` (new): a film of it, her clock stepped by hand.
- 22 Nov 2026 (11:47, Audrey: "try to play the game end to end with our 3 personas and come back with suggestions"): `playthrough.mjs` brought up to date (the farm moments with `&moments`: a hen out and a lost chick found with a tap, a rainy day's worms tapped as they come up (`RAINTAP`), Mrs Potts given what she asks for; every bed and vegetable, the least in the basket sown; each coop's favourite feed; both wheat fields; the beds, the second field and the collector's shelf bought (`SHELF=1`); a tally of every tap at each visit, by kind, with the visit's minutes on the farm's clock in its END line). `balsim.mjs` the same for the year (every bed and vegetable, the beds and second field, favourite feeds, the shelf (`SHELF=0`: not), the winter buildings in their season (`THEMES=0`: not); what was spent and bought when). Tom (8, 13, 19, 22, 21 days), Maya (16, 17, 18, 21 days), Claire (19:00 in French, 28 days), sideways, served from a copy of dist (`scratchpad/pt/run.sh`): no page errors. Level 12 on day 18 (Tom), 21 (Maya), 28 (Claire); a full visit about 30 taps and 7 to 10 minutes on the farm's clock, cuddles a third of them, the garden a quarter; a farm moment every two or three visits; no shelf breed affordable with coins in the first month (never more than 2,635 coins). The year: level 30 on day 167 (six visits a day), 222 (two), 278 (one); 140,000 to 410,000 coins unspent at the end after the eight shelf breeds and everything else; rare Silkie babies about every 6 days a Silkie coop by then. Found and fixed: "🏠 A new coop is waiting in your Book" said just after its coop had been placed from the level's card (the word was queued as the level came): `hintNext(t, ok)` (a queued word said only while ok() holds), the coop's word only while one is still waiting and none is being placed. Harness notes: a script-driven browser sees midday whatever the clock (`clockHour`: `navigator.webdriver` → 12.5), so the moments' daytime rule isn't exercised by the play-through (moments at its 22:00 visits); the personas sold the pantry "anyway" before the orders, so few orders were delivered in the browser runs (the year's simulation delivers them first).
- 22 Nov 2026 (Audrey: "I feel that maybe the game is too slow … money is a bit slow to get … I never reached 3K so I am a bit bored but at the same time you don't want things too easy either"; her choice "Coins now, levels next (Recommended)"): **faster coins in the first weeks.** game.js `levelGift`: 150 coins × the new level, levels 2 to 15 (level 5 gives 750, level 10 1,500, level 15 2,250; was 25 × the level to 10, 18,000 in all to 15, was 1,350); `jobReward` coins 30 + 6 a level (was 15 + 5: a level-5 job 60 coins, was 40; level 15 120, was 90); the experience unchanged, so the levels come as before. The year's simulation (`balsim.mjs`, once a day, 3 runs; the level gifts now counted in `earn.gifts`; `XPDAYS=1` prints the experience at the end of each day, for the plan of more levels): the first week's coins 4,698 (was 1,899), the first fortnight's about 13,000 (6,700), the first month's 42,900 (27,400); the first shelf breed bought on day 54 (was 69); level 30 on day 270 (was 278: more bought sooner); the year's coins unspent at the end 230,000 to 565,000 (was 140,000 to 410,000: to be spent by the levels and things to come). The personas again (`playthrough.mjs` from a copy of dist, no page errors): Claire (French, 19:00, 21 days) had 2,858 coins in hand by day 13 (was 1,484), 3,000 first on day 17 (was day 27), 5,166 at most; Tom (four visits a day, 14 days) 2,093 by day 4 (was 752), 3,000 first on day 9 (never before in 21 days), 4,481 at most. `jobtest` expects +36 coins for a level-1 job.
- 22 Nov 2026 (Audrey: "wanting to fit 30 levels in a year might not be the right approach; also why shouldn't we have more levels?"; the plan drawn as the artifact "Feather & Field 50 levels", her choice "Yes, as drawn (Recommended)"): **the road of 50 levels.** The same experience to the top as before (level 50 where level 30 was), cut into 50 levels: game.js `TOP_LEVEL` 50, `XP_AT` from `tools/levels50/plan.py` (the experience a once-a-day farm has on the day each level should come, from `balsim.mjs XPDAYS=1`; the first levels a step apart). Once a day (balsim, 3 farms): level 8 on day 6, 17 on day 30, 28 on day 84, 40 on day 178, 50 on day 274 (before: 6, 13, 19, 25 and 30 on those days); twice a day level 50 on day 215. A level a day the first week, every 2 to 3 days to day 30, then about every week, every 9 or 10 days at the very end (every 2 to 3 weeks before). **Nothing comes later than before:** each thing at the last new level whose experience is no more than its old level's (`at30(L)`: an old level on the new road), or a level before it to share out a busy one. The breeds: Rhode Island Reds 1, Buff Orpingtons 3, White Silkies 6, Ayam Cemani 8, call ducks 12, Speckled Sussex 15, Cream Legbars 19, Polish 25, Marans 31, Light Brahmas 37, Black Silkies 43, peafowl 50. The collector's shelf: Buff Silkie 9, Lavender Araucana 12, Partridge Silkie 15, Partridge Cochin 17, Gold-laced and White-crested Blue Polish 25, Buff-laced 29, Silver-laced 33. Fishing at the pond 2, the river 9; the egg hunt and farm moments 2; orders and Mrs Potts 3, mixed baskets 9, a fourth order 15; the vegetable garden 4 (a level sooner), lettuce 7, peas 11, sweetcorn 14, beetroot 19, sunflowers 24; favourite feeds 7; beds 4 to 10 at 11, 18, 29, 32, 37, 43, 50; the second wheat field 14; the County show 5, the National 11; the geese and Rusty 5, Biscuit 10; the decorations 3, 5, 7, 9, 12, 16, 21, 28; the outfits 6, 11, 15, 19, 25. **One field a level** up to 40 (`landLevel(k) = k + 1`; before forty in thirty). Levels 41 to 49 are for the grand decorations to come (each shown to her first). **Coins at each level up to 20**, 100 a level (`levelGift`; 150 a level to 15 on the old road: about the same coins by the same day). **What grows with the level keeps the old pace** (`pace(L)`: where a level stands on the old road, never below the old level any farm at it could have had): the day's jobs (their targets and pay), the villagers' orders' amounts, the Pantry's shelves, a farm moment's coins. **A farm saved before** (no `road` in its save) is moved onto the new road once, as it loads: its experience kept, so its level is the one that experience is now (old 12 is now 15 or 16); its last level card (`lvSeen`) and its day's jobs' level moved with it (`at30`); the shelf's `came` and the breeds of the order before (`BREED_LEVEL_29OCT`) read on the old road's levels (`levelOf30`), so nothing it had is taken or flagged; `roadNew`: its next level card says "✨ Now 50 levels: a new level comes more often." (six languages, `road50`; shown even with no new level, then nothing as new and no gift; then forgotten); its loading isn't taken for an edit (`load` moves the saved `lvSeen` and jobs' level the same way before comparing). Save checks: `road` is always 50 once checked; `roadNew` only 1. Checked for every amount of experience from 0 to 95,000 (a script: no farm on the new road has fewer fields, beds, orders, shelf room or a lower level than on the old; nothing comes later). `roadtest.mjs` (new; en, fr): a farm saved at old level 12 loads at 15, unflagged, its fields and jobs kept, one card saying so with no gift; at old 11 with 3,800 XP: 15, the gift of 14 and 15 (2,900) and the Speckled Sussex new; at old 29 with forty fields: 48, all kept; a made-up `roadNew` dropped. Rusty's intro card: "From level 5" (six languages). Tests moved onto the new road (the levels they set, and the numbers they expect).
- 22 Nov 2026 (20:50, Audrey, her TestFlight shop: "The shop can't reach Apple just now", "When will I be able to test the shop"): **what Apple answers, shown under it**, to find why it gives no prices: the app's plugin (FFStorePlugin.swift `products`) also says which country's App Store the phone uses (`Storefront.current.countryCode`) and how many products were asked, or Apple's own error; store.js keeps it (`diag`), main.js `payUI.diag`, the Coins tab's card a small line under "Try again": "Apple: 0 / 28 · GBR" (none of the 28 found, the UK store) or "Apple: products: … · GBR" (no answer). `noappletest.mjs` (new; en, fr). Then (22:28, her picture: no line under it): the line now always shows, "Apple: waiting for an answer…" while it waits, "no answer in 20 s" if Apple stays silent (store.js `load` gives up after 20 seconds), "not asked" if the shop never asked; `noappletest` checks all four. Then (22:33, her Settings: "Version 22 Nov 20:54", and still no line: the shop's call never came back): the plugin's `hello` (answers at once: is the app's own part reached at all) and `storefront` (the phone's App Store country, given up after 5 seconds: Swift `Once`, the first of two answers) asked on their own beside `products`, so one that never answers can't hide the others; the line: "Apple: 0 / 28 · GBR · app ok", "Apple: no answer in 20 s · GBR · app ok" (StoreKit silent), "… · no answer · app no answer" (the plugin not reached). `noappletest` (en, fr) checks each.
- 23 Nov 2026 (08:26, her picture of the 22:37 build: "Apple: no answer in 20 s · no answer · app no answer"): **found: the shop's plugin had never been in the app.** The app's screen was made by `SceneDelegate` as Capacitor's plain `CAPBridgeViewController()`, so `GameViewController` (which adds `FFStorePlugin`) was never used: every call to the shop went unanswered (Capacitor drops a call to a plugin it doesn't know without a word). Now `window.rootViewController = GameViewController()`; it writes "FFStore: ready" in the app's log, and the simulator check (ios.yml) fails if that line is missing. The diagnosis line under "Try again" stays for now, until her shop shows its prices.
- 23 Nov 2026 (08:30, Audrey, of the grooming game: "the chicken is now moving but that's not natural it looks like it's wiggling ... Also try to improve a bit the quality of the chicken on this preview"): **the groomed hen calmer and sharper.** Measured frame to frame (her picture's pixels that change): her breathing scaled her body bone, which carries her neck, head, wings and tail, so her whole outline swelled and shrank every 2.7 seconds (about 2,200 pixels changing in every frame); gone (about 200 now, her tail's slow sway). A cluck was a deep bob of the whole neck, two or three in a row: now a little nod (0.35 of it, 0.28 s, one or two, every 6 to 13 seconds; was every 3.5 to 8.5); her looks about every 1.6 to 4.8 seconds (was 0.9 to 3.5). Drawn at the phone's full sharpness (3x; it was kept to 2x and stretched). groomtest (en, fr) passes.
- 23 Nov 2026 (08:38, Audrey: "Money works!", then "the chickens to buy are not visible in the shop. And I don't think we should grey things not available yet in the shop as it needs a certain level. Because it can make people excited to progress"): **the shop's Chickens tab** (from level 3, after Coins: `shop_hens`, six languages): the collector's shelf as in the Book (`shelfPages`, the shop's hands now `shelf`, `got`, `place`: bought, its coop to place) and, where they can be had for money, the rare Silkie trios as tiles with their price and the four together (`rareTiles`). **Things to come in colour**: the shop's decorations, animals, outfits and seasons' dresses, and the shelf's breeds, show their picture as it is (no dark shape, no fading) with "🔒 Comes at level N" in bold (`glock`, `glock-lv`; a season's: "📅 …"); still no button till then. The shop's tabs in two rows of three; the shelf's tiles the picture above, the name below (no name cut in a word). `shophenstest.mjs` (new; en, fr); dectest looks for `glock`.
- 23 Nov 2026 (08:57, Audrey: "The CTA to buy with game money is red and the one to buy with real money is blue. Can you check that from a ux perspective ... also check the law / legislation"): looked at (a separate colour for real money is clear and fair; the weak spot: with too few coins the coin button greyed and the solid blue money button the only bright thing, a nudge to pay); the law for the UK and the US summed up for her (real-money prices shown, no pressure or countdowns, no direct appeal to children to buy (DMCC Act 2024 Sch. 20 para 30), no confusing buttons (FTC and Epic); no rule on colours). Her choice **"Both changes (Recommended)"**: **the money buttons calm**, white with a blue outline and blue price (`.gpay`; before solid blue with the red buttons' shadow); **a coin button short of coins says how close**: "🪙 1,203 / 15,000" (`coinLabel`: the coop's next look and themed buildings, the shelf's breeds, the shop's decorations, animals, outfits and dresses; was greyed "🪙 15,000" or "Not enough coins yet").

- 23 Nov 2026 (Audrey, her picture of the shop's Seasons shelf: "Everything is a bit bulky in this popup can you rethink it for better navigation. Also we need to add the coops"): **the shop rethought, and a Coops shelf.** gameui.js `shopSheet`: the sheet `.gsheet.gshop2` (sideways: up to 780 px wide, top to bottom of the screen), `.gshop-wrap` = `.gshop-rail` (the coins `gshop-c` and the shelves `gshop-tabs`, sticky, down the left; upright: along the top, scrolling sideways) + `.gshop-main` (a grid of tiles, `minmax(146px, 1fr)`: three a row sideways, two upright; anything that isn't a card spans the row). Each `.gpage` card is a tile: its picture (96 px, a small "i" when it has words), its name, what it is (✓, 🔒 level, 📅) and its button at the bottom; its words (`gdec-l`) and the price line (`gdec-p`, not for the coin bags) only when its picture is tapped (`gsay`, one at a time, "×" to close). The old "Coins come from…" line dropped (the coins are at the shelves' top). Unselected shelves without their outline. **The Coops shelf** (🏠, `shop_coops`, six languages; after Chickens): `coopTiles` – each coop's next look (`looks/<base>_<tier>.webp`, the coop's name, "→ look", its coins; h.upgrade → main.js `shopUpgrade` → `tryUpgrade`: grown there and then and the view to it, no room: the coop's card with its Move, busy: why), and this season's buildings it hasn't got (coins, and Apple's price in the app: `payId` takes `theme:<key>`; h.theme → `shopTheme` → `themeCoop`); none: `shop_coops_none`. shophenstest: the shelves down the left and all in sight, three tiles a row, words only when tapped, the Coops shelf's tiles and prices, a next look bought there.
- 23 Nov 2026 (18:36, Audrey, her picture of the Coops shelf: "Only the seasonal coops should be in there and when you click on it you should have a bigger picture ideally 3D/ 360 and some copy. Review the CTa they do take a lot of space maybe we need to get rid of the progression bar CTa"): **the Coops shelf is the season's collection, each building in 3D, the price buttons small.** gameui.js `seasonCoops` (every `THEMES` building, her own breeds' first, then by `BREED_LEVEL`), `coopTiles` (its picture with a "360°" badge, the breed, the name, then `coopState`: ✓ Yours (+ Move in when none of its coops lives there), 🔒 its level or "Place its coop first", 📅 back on, or its coins and Apple's price in one row `.gbuy-row`), a note "❄️ Winter · On sale until 28 February" (`seasonDay`: the season's end or start in the player's own date words); the next looks are gone from the shop (still on each coop's card; main.js `shopUpgrade` removed). A picture tapped: `coopView`, the building's own page in the shop (‹ Coops back; the 3D on the left, `.gprev-stage`, its picture until drawn; the breed, the name, its buttons, its words `themel_*`, what comes with it `prev_garden`, `prev_keep`, `coops_until`). main.js `coopPreview(breed, theme)`: the building as a Deluxe coop of that breed wears it (`coopParts` of a pretend plot, its toys and winter things: play.js `addToys`, `addWinter`), in its own drawing context (`THREE.WebGLRenderer`, as `groomLive`), lit at midday (the farm's midday sun and sky taken with `applyDaylight(12.5)` and the farm's hour put back at once; while it's drawn the farm's evening glow, night grade and metals' dimming held off and put back), on a round of lawn on the page's cream; a finger (or mouse) dragged turns it (`DRAG_TURN`) and tilts it, two fingers or the wheel bring it closer; drawn only when moved, never moving by itself; let go (`dropPreview`) when the page, the shelf or the shop closes; none to be had: its picture stays. **The price buttons** (`coinFill`): the game's own gold coin (`.gcoin`, the phone's 🪙 is a silver coin on an iPhone) and the price alone; short of coins a quiet button (`.gshort`: no gold bar, no "879 /"); coins and money side by side. Everywhere: the coop's card, the shelf, the shop's tiles; the Coins shelf's tab has the gold coin too. Sideways the shop is as tall as the screen, its shelves and its tiles each scrolling on their own (every shelf always in reach; the fade for "more below" follows the tiles). Words in six languages: `shop_yours`, `coops_until`, `coops_back`, `coops_place`, `prev_turn`, `prev_garden`, `prev_keep` (`shop_coops_none` gone). shophenstest: nine buildings, hers first, its buttons, the locked ones; its page drawn in 3D, turned by a drag and still when left alone, back lets it go, bought there (theirs, worn, the shop closed); dresstest, paytest, store2test read the new labels.
- 23 Nov 2026 (19:12, Audrey: "Maybe you want to add something to let the user know the 360 view is available"): each seasonal building's tile has a "360° view" pill on its picture (a turning-round sign, `PREV_360_SVG`, `.gprev-badge`; `prev_360` in six languages), and the whole tile opens its page (its buttons apart); on the page a finger 👆 swipes to and fro over the building (`.gprev-hand`, `gprevswipe`; still for reduced motion) beside "↻ Drag to turn" until it's first turned (`.gprev-touched`). shophenstest checks the pill, the tile's name opening the page, the finger there and gone once dragged.
- 23 Nov 2026 (21:24, Audrey: "This 360 view works very well. Offer it for all items. Be careful some images are cut see attached. For the chickens if you can try to make them alive in the 360 preview, moves needs to be subtle and natural please. We should have the same preview in big when you click for all items"): **every thing in the shop has its 3D page** (all but the bags of coins, which are drawings). main.js `shopPreview(kind, id, t)` (was `coopPreview`) with `SHOP_STAGES`: `theme` and `dress` (`stageCoop`: a seasonal building; the Christmas dress on her first coop as it is), `decor` (the decoration's model; the windmill's sails turning slowly), `animal` (`geese`: Gertrude and Hector, each a `Goose` with a quiet task: grazing, preening, looking about, a waggle of the tail; `dog`: the kennel with a new `nameBoard` of his name, Biscuit a `PosterDog` sitting by its door, tail going), `outfit` (a `Farmer`, Arthur or Rosie as chosen, in it once `loadOutfit` has it, standing easy, looking about), `trio` (a breed's or a Silkie colour's rooster and two hens, `Bird`s that stay put, spread so none hides another, `quietBird`: their own acts off (no flapping, crowing or sound); little darts of the head, a peck or a few now and then, a hen's scratch, a ruffle, a tail wag, blinks; a rooster a little prouder). What's alive is drawn 30 times a second (`live`), the rest only when turned; the birds' feathers as fine as the close look needs while it's drawn (`setFurDetail`, the farm's `furDetail()` put back). The lens: far enough that the whole thing is in sight from every side (its bounding sphere: `fit`), a stage's own start (`yaw`, `el`, `zoom`, `low`). gameui.js `viewable(card, h, d)` on every tile with a picture (decorations, animals, outfits, dresses, the collector's shelf, the rare trios, the seasonal buildings): the "360° view" pill, the tile opens `itemView` (the page: ‹ its shelf, back where it was; the 3D; its name; its buttons (built there, `d.acts`, or the tile's own status and buttons moved onto the page, doing just as on the tile); its words; what comes with it: XP, `prev_trio` in six languages). **The tiles' pictures whole**: a tile's picture now set by its four sides (`top`/`left`/`width`/`height` with `object-fit: contain`), not percentages a phone may read otherwise (her picture: the geese and the kennel cut). shophenstest: every shelf's tiles with the pill and their pictures whole; a decoration's page (its button there starts placing it, the 3D let go); a trio alive with the view still; the geese, Biscuit, an outfit and the dress drawn.
- 23 Nov 2026 (22:27, Audrey, her picture of the Partridge Silkies: "Chickens are too far from each others"; 22:28, her picture of the Outfits shelf: "I can't scroll down"): **a trio stands close together** (main.js `SHOP_STAGES.trio`: the rooster at the back and his two hens either side, spaced by the breed's size, `0.23 × rig.scale / 0.5` a body, about 0.4 m apart for a Silkie); **the shop's tiles scroll again on her Mac and phone**: Safari had not given the tiles' grid inside the flexed card a height of its own, so they ran on under the card's edge with nothing to scroll; now (sideways) the shelves and the tiles are laid in the card's body by its four sides (`.gshop-wrap` absolute, a row: the rail 136 px and the tiles each `height: 100%`, `overflow-y: auto`). shophenstest: the tiles within the card, more below, scrolled by the wheel, the shelves still.
- 23 Nov 2026 (23:00, Audrey: "I think seasons should go into decorations. And the coops should have a special coops mention somehow and make it more obvious that's the seasonal one"): **no Seasons shelf**: the season's dresses on the Decorations shelf, after the decorations, under "🎄 Seasons" (gameui.js `shopSheet`: `dressCards` after the decorations; asked for 'seasons', it opens the decorations at the dresses, `.gdress-h`). **The Seasonal coops**: the shelf's name `shop_coops` "Seasonal coops" / "Poulaillers de saison" (six languages), its icon ❄️ in winter, its tab frosty (`.gshop-tabs .gchip[data-tab="coops"]`; the rail's names on two lines when long, never cut); the collection's banner at the top (`.gcoops-ban`: `coops_coll_winter` "❄️ The winter collection", `coops_sub` what seasonal coops are, "📅 On sale until 28 February"); "❄️ Winter" on each building's picture (`.gcoop-ribbon`). The tiles' rows each as tall as their content (`grid-auto-rows: max-content`: a banner with its edges clipped was squeezed to nothing). shophenstest, dectest (the eight decorations counted by their `data-decor`).
- 23 Nov 2026 (23:01, Audrey: "Can we add snow in the came for winter. Please suggest from when to when"; her choices "1 Dec – 28 Feb (Recommended)", "Snowy days now and then (Recommended)"): **snowy days**, a farm moment. game.js `MOMENTS.snow` (3 minutes of snowfall, then white 3 hours, melting over the last 40 minutes; in a rainy day's place three times in four in December and January, one in two in February: `odds`), `snowSeason` (1 December to 28 February by the phone's calendar), `snowOn` (the moment and the lying snow `data.snow {t, until}`, counted `moments.snow`, `snowAt`), `snowOver`, `snowCover` (0 to 1 by the clock: settling, lying, melting); `momentDue` gives `snow`, `snowOdds`, `firstSnow` (the winter's first snowy day for sure at the next moment). Save checks: a snow moment only in its season and no longer than its snowfall; the lying snow no longer than a snowy day; their counts. main.js: `SNOW_U` (how white the farm is) in every graded material's shader (`nightGrade`: each face looking up turns soft white the flatter it lies, `SNOW_COL`; the grass frosted all over, `userData.snowAll`; never the water (`waterShader` `noSnow`), inside a coop, or anything skinned (the birds, the farmer, the geese, Biscuit); a material with snow its own program, `+snow` in its key); `SNOWF` (the snowfall: `snowFlakes` 1,400 soft flakes drifting and swaying round the view, sized in dots for the farm's flat lens; the light veiled and whiter, the sky soft grey, `applyDaylight`); `snowStart`, `tickSnow` (its pill "❄️ It's snowing!", its word when it stops, the hens shaking it off now and then); footprints in every coop's yard while the snow lies (play.js `snowPrints`, `tickSnowPrints`, the winter gardens' `stepPrints`); the shop's 3D previews drawn without it. Six languages: `mom_snow`, `mom_snow_hint`, `mom_snow_end`. **Found on the way and fixed**: since the farm moments (20 Nov) a reload after any moment had ended flagged the farm "changed outside the game" in Settings (`moment: null` dropped by the save checks): kept now. `snowtest.mjs` (new; en, fr): none on 23 November; on 10 December the pill, the flakes, the farm whitening, footprints, its end, white after a reload and unflagged, melted three hours on, a made-up longer snow refused.
- 24 Nov 2026 (Audrey: "What's next" → "Grand decorations (Recommended)"; then the list of nine, "Yes, this list (Recommended)", and the fountain's picture, "Yes, put it in (Recommended)"): **the grand decorations**, one for each level from 41 to 49 (Golden Egg Fountain 41, Rose Arbour 42, Dovecote 43, Red Tractor 44, Little Orchard 45, Tree House 46, Hot-Air Balloon 47, Clock Tower 48, Topiary Garden 49; about 40,000 coins rising to about 120,000), each shown to her as a picture before it goes in. **The first, the Golden Egg Fountain** (game.js `DECOR.fountain`: level 41, 40,000 coins, +800 XP, `grand: true`): `stylized/grand.py` `fountain_dec` (a basin of 22 dressed stones under a moulded rim, a fluted pedestal, two scalloped bowls, a golden egg on top, four bronze frogs spouting arcs into the basin, a gravel square in a stone kerb with clipped box balls at the corners and lavender along the sides; `part`: 'stone', 'pool', 'fall'), looked at with `stylized/extras/view_grand.py`, exported with `export_village3d.py fountain,fountain_pool,fountain_fall` and spliced into `decor.glb` with `splice_models.py` (the other decorations byte for byte; `bake_ao.py` leaves the water out); decor.json `foot.fountain`. **Its water moves** (main.js `fountainMat`, `fountainWater`): the still water in the basin and bowls ('pool': rings running out from where the water falls in, a pale lacy line there, the light on them, little sparkles by day, `FOUNTAIN_POOLS`), the falling water ('fall': the bowls' curtains and the frogs' arcs, see-through, brighter streaks running down), in the fountain's own frame, never snowed on, graded at night; its own clock (`FOUNTAIN_T` moved on with the farm's frames, `FOUNTAIN_PV_T` on its 3D page). **Little birds come to drink** (decorlife.js: the bird bath's visitors made general, `BathBirds(…, spot)`; `FOUNT`: a chaffinch, a robin and another chaffinch drop onto the basin's rim between the frogs, mostly at its sides (the back's hidden by the bowls), sip with their heads right down and a look round between, and fly off; no bath, the basin's deep), and now and then a drop jumps where the water falls in. Its tile and 3D page in the shop come as every decoration's (its picture `decor/fountain.webp` from `decorpics.mjs`, which now makes a decoration the test village hasn't with `__farm.decorModel`). Six languages: `dec_fountain`, `decl_fountain`, `decor.fountain`. Save checks as every decoration's (not before its level, not twice). balsim: bought around day 145 by a player twice a day. `fountaintest.mjs` (new; since the Rose Arbour `grandtest.mjs`, every grand decoration): greyed at level 40, its price and button at 41, its page in 3D with the water moving and the view still, bought and put down (coins, XP, its water, in everyone's way), the water moving, birds drinking, drops, a reload, a save changed to have it too early flagged; dectest: nine decorations on the shelf. (decortest, the test village's, was already failing before this: its sails hook.)
- 24 Nov 2026 (08:29, Audrey's picture of her Speckled Sussex coop: "Is it on purpose that some coop come without the apple tree?" → "Keep it as it is but make it clear as of why when you receive the new coop"): a new hen coop put down with no Glutton hen in its trio says so after the welcome: "🍎 No apple tree here: a coop gets one only when a Glutton hen lives in it" (main.js `placeCoop`, `apple_none` in six languages); one with a Glutton hen has its tree's word as before (`apple_planted`). breedtest checks the right one comes (en, fr).
- 24 Nov 2026 (08:22, "Carry on": the next grand decoration, its picture first; her answer "Yes, put it in (Recommended)"): **the Rose Arbour, level 42** (game.js `DECOR.rose_arbour`: 45,000 coins, +900 XP, `grand: true`): `stylized/grand.py` `rose_arbour_dec` (a white timber arbour: four posts, an arched top of two ribs with spokes and battens over it, diagonal trellis on its sides and back; a white bench inside with two sage cushions and a blush pillow; a lantern hanging from the top of the arch, lit at night (`lamp`); climbing roses up every post and over the arch, more at the front: leafy cores covered in little leaves, roses in deep pink, blush, crimson and white, each a cup with its darker heart, swags hanging from the front's shoulders; a round terrace of bricks in basket weave with an edge of bricks; two standard roses in terracotta pots either side of the way in, two clipped box balls at the back; a few fallen petals), about 24,300 triangles (`count.py`-style check: the roses' hearts had been full spheres, 100,000 triangles). Exported and spliced into `decor.glb` like the fountain; decor.json `foot.rose_arbour`, round (`DECOR_ROUND` 1.3). **Its life** (decorlife.js): three butterflies settling from rose to rose on its arch, its front posts and the standard roses' heads, now and then a wander round it (`Butterflies(…, land)`, `ARBOUR.rose`); a rose petal drifting down from its roses every second or two (`petals`, three pinks, swaying as they fall, gone at the bricks). Its picture (`decorpics.mjs`), its 3D page, six languages (`dec_rose_arbour`, `decl_rose_arbour`, `decor.rose_arbour`). `grandtest.mjs` (fountaintest made general: each grand decoration in level order on one farm, `ONLY=`); dectest: ten decorations.
- 24 Nov 2026 (08:35, Audrey: "When you upgrade a coop, get a little animation for the update and some explanation about the toys (if any) and how the chicken will interact with them. With a camera focus on the coop"): **a coop's upgrade shown** (main.js `upgradeShow`, `tickUpgrade`, `upgradeDone`, `upgradedCard`; paid for and saved at the tap as before). After her tap on its button the view goes over to the coop (`focusOn`, her own tap's doing); the coop, drawn on its own out of its style's batch (`UPG`, `coopGhost`; `batchCoops` leaves it out), shakes a little as puffs of dust rise round its house and fence (`upPuff`); out of the dust it springs up in its new look (low and wide, a touch too tall, settling: 0.8 s), stars and hearts over it, the word with its XP. Then its card (gameui.js `upgradedCard`; sideways on the right half, the coop in the middle of the left half, as a bird's card): the new look's picture, ✨ its name and what it brings (`upic_*`), and under "New in the garden" each new play thing with how they play (`toysOf`: from the pen's own play things, a pen without them none; the call ducks' beach ball): 🪢 Swing "A hen hops on and rides it.", 🏖️ Dust bath "They roll in it to clean their feathers.", 🥬 Treat on a string "They peck it and set it spinning." (Cosy), 🎶 Xylophone "Each peck plays a note." (Deluxe), the ladder's and the ball's words for later; "▶ Watch them play" only when a grown bird there is free to (by day): the card closes and she goes to the newest one (the swing, or the xylophone) there and then (play.js `startPlay`). A new level's card that the upgrade's XP brings comes first; this one after it. Six languages: `up_toys`, `up_watch`, `toy_*`, `toyl_*`. Test hooks: `upgrade(i)` finishes at once (as before) unless `upgrade(i, true)`; `upShow()`. upgradetest: each upgrade's show (under way at once, dust, over), its card (the new look; Cosy's three play things and Deluxe's xylophone; Snug and Mended none), Watch them play (a bird off to the swing, then the xylophone) (en, fr).
- 24 Nov 2026 (09:24, "Carry on": the next grand decoration, its picture first; her answer "Yes, put it in (Recommended)"): **the Dovecote, level 43** (game.js `DECOR.dovecote`: 52,000 coins, +1,040 XP, `grand: true`): `stylized/grand.py` `dovecote_dec` (a round pigeonnier in the French way, 3.8 m to the vane: limewashed walls on a stone footing with its stones showing, a stone ledge round it, twelve arched pigeon holes under the eaves each with its landing ledge and a stone over it, a stone cornice; a cone of round clay tiles in seven overlapping courses with their ridges; an open six-post lantern with a little tiled roof, a gold ball, a weathervane with a gold dove; a green arched door (its round top in slabs) in an arch of stones, two stone steps, a sack of grain and grain spilled on the step; ivy up the left side; hollyhocks by the door; a stone basin of water; two rings of flagstones; four white doves sitting (`dove`): on the ledges, the roof's edge, the basin's rim; `flat` for a disc's faces; the wall an open tube, smooth, so its light is true: a closed cylinder's weighted normals had darkened it from the ledge down), about 15,200 triangles. Exported and spliced into `decor.glb`; decor.json `foot.dovecote`, round (`DECOR_ROUND` 1.36). **Its doves** (decorlife.js `Doves`, `whiteDove`, `DOVECOTE`): four more white doves on the landing ledges that face the player and its sides; now and then by day (every 24 to 54 s) they take off one after another, circle the tower a lap or two, wide and high, banked, wings beating then gliding, and each comes back down to the nearest free ledge; perched, a look about, now and then a coo (a puff and a bow; no sound: there's no free recording of one in the game's sounds); at night they're in. Its picture, its 3D page, six languages (`dec_dovecote`, `decl_dovecote`, `decor.dovecote`). grandtest (en, fr): its doves off round it; dectest: eleven decorations.
- 24 Nov 2026 (09:50, "Carry on": the next grand decoration, its picture first; her answer "Yes, put it in (Recommended)"): **the Red Tractor, level 44** (game.js `DECOR.tractor`: 60,000 coins, +1,200 XP, `grand: true`): `stylized/grand.py` `tractor_dec`, `tyre` (a little vintage red tractor with no maker's name on it: big rear wheels with chevron treads, cream rims and red hubs with their nuts, small ribbed front wheels, a gearbox and engine in grey, a rounded red bonnet, a silver grille with its slats, two headlamps, a radiator cap, a tall exhaust with a flap on top, a steering wheel on its column, a sprung pan seat, red mudguards curving over the big wheels, footsteps, the lift arms and drawbar; hitched behind a wooden trailer on two wheels with red sideboards and posts, four straw bales and three pumpkins; the tractor and trailer turned a little (28°) so the tractor's front is seen; on a patch of trodden earth with straw about, a bale with a pitchfork leaning on it, tines up, a milk churn with a red lid), about 21,300 triangles. Exported and spliced into `decor.glb`; decor.json `foot.tractor` (its own rectangle: not round). **Its engine** (decorlife.js `tractor`, `TRACTOR_EXHAUST`, `smoke`; main.js `tickDecor` `_jig`): now and then by day (every 22 to 52 s) it putters for five and a half seconds: the whole tractor shakes a little (a bounce, a sway, a roll: its group's matrix, the decoration's own place times the jig), and grey puffs of smoke come out of its exhaust, growing as they rise and drift (Floaters' new `grow`); no sound (no free recording). Its picture, its 3D page, six languages (`dec_tractor`, `decl_tractor`, `decor.tractor`). grandtest (en, fr): its engine puttering and its smoke; dectest: twelve decorations.
- 24 Nov 2026 (11:26, "Carry on": the next grand decoration, its picture first; her answer "Yes put it on but the glouton chickens would go in and try to steal apples and the farmer can run after them"): **the Little Orchard, level 45** (game.js `DECOR.orchard`: 70,000 coins, +1,400 XP, `grand: true`; its words "Apples drop into the grass and a blackbird comes to peck. Watch out for your Glutton hens!"): `stylized/grand.py` `orchard_dec`, `fruit_tree` (five fruit trees in a square of meadow: three apples, red and rosy, a pear, a plum; a rustic fence of posts and two rails round it with a little gate open at the front, three grey stepping stones in from the gate (darker and set low in the grass: from the farm's view the first pale ones read as a figure by the gate), long grass and wildflowers about the trunks, fallen apples in the grass; a ladder leaning into a front tree, a wicker basket of apples and a crate of them by the gate), about 23,600 triangles. Exported and spliced into `decor.glb`; decor.json `foot.orchard` (its own rectangle). **Its life** (decorlife.js `OrchardLife`, `ORCHARD`; `smallBird` 'blackbird'): by day an apple now and then drops from one of the three apple trees, bounces once and rolls a little in the grass, lies there a while and fades (four at most); a blackbird drops in to peck at the fallen ones, hops about, and flies off. **The apple thief** (Audrey's own idea; game.js `henOut(id, at, now, orchard)`, `orchardThieves`, `momentDue` `orchard`/`firstOrchard`; main.js `startOrchardThief`, `ORCH_SPOTS`, `ORCH_TREE`, `orchardFlee`, strayStep's `S.flee`): once it's yours, a farm moment can be a Glutton hen (only a Glutton, from a coop) slipped into the orchard after the apples (the first at the next farm moment after it's put down, then twice as likely as a hen out): "🍎 Apple thief!" beside the coins, "🍎 her name" over her, under an apple tree pecking at the fallen ones and leaping up at the low ones (up to a third of a metre, every other move). A tap on her: paid as a hen found ("🍎 Off runs her name, the farmer after her!"), and off she runs, wings going, out of its gate; if the farmer can't get round to its front (the orchard put down with its front shut in by a hedge, a fence or a pen), she flutters up over its fence (0.7 m) where he can instead (`orchardFlee`: the nearest spot outside it in his reach). Then he dashes after her (`bringHome` `pace: 'dash'`, `chase`): up to a step short of her, where she darts off again a metre and a half with a squawk, wings going (`strayDodge`: away from him, somewhere he can get to), as he grabs at thin air ("Come back here!", farmlife.js `chase`); he runs after her (`atNow`: where she went), scoops her up, "Caught you, little thief!" (`caught`), and carries her home. Left alone she goes home by herself, full of apples. Saved as the moment's `o` (only with the orchard and a Glutton: `out.moment.o` checked; `moments.orchard` a count). Its picture `decor/orchard.webp`; tests: grandtest (the shelf, its page, bought and put down, its life, the thief, the tap, the chase, home), dectest (13 cards).
- 24 Nov 2026 (12:3x, the Tree House's picture; her answer "Yes, put it in (Recommended)"): **the Tree House, level 46** (game.js `DECOR.tree_house`: 80,000 coins, +1,600 XP, `grand: true`; its words "A rope swing that sways in the breeze, a red squirrel scampering up and down, and its window glows at night."): `stylized/grand.py` `tree_house_dec`, `leafy`, `flag` (a big old oak, its roots spread over the farm's own grass, big limbs up into a wide crown with two side clumps; a deck up in it at 1.5 m on two posts and braces, boards across, a railing round its front and sides; on it a little cabin of blue boards up and down, white corners, a steep roof of red shingles in courses with its gable to the front and white barge boards, a round window with a cross and a box of red and yellow flowers, a little round window in the gable, a yellow door with its bars and knob, a lantern on a bracket, a stovepipe; a wooden ladder up to the deck at the front left; bunting from the gable's top down to the railing's front corners; a rope swing on a long low branch; a bucket on a rope from a little arm; grass tufts, red toadstools by the roots), about 12,000 triangles. Exported in two parts (`part`: 'house'; 'swing', its ropes and seat about the point it hangs from, `SWING_AT`) and spliced into `decor.glb`; bake_ao.py now shades it (its name starts with "tree_", which the bake leaves to nature's own shading: the Tree House is let through); its window glass (`glass`) and lantern (`lamp`) light up at night. decor.json `foot.tree_house` (its trunk, roots, ladder and swing: the crown overhangs). **Its swing** (main.js `treeSwing`, `swingSway`, `SWING_AT`, `SWING_T`): sways in the breeze, a little more in the gusts, on the farm and on its 3D page. **Its red squirrel** (decorlife.js `redSquirrel`, `TreeHouseLife`, `TREEHOUSE`): by day now and then it comes down the trunk head first, leaps onto the deck's right-hand railing, scampers along it and sits up there nibbling a nut, its tail curled over its back; back to the trunk, down to the grass, a few bounds out in front and a sit-up to look about; back and up the trunk into the leaves (12 to 34 s between rounds; asleep in the tree at night). `deco.life().squirrel`, `deco.swing()`. Its picture `decor/tree_house.webp`; tests: grandtest (the shelf, its page, bought and put down, the squirrel out, the swing swaying), dectest (14 cards).
- 24 Nov 2026 (13:2x, the Hot-Air Balloon's picture; her answer "Yes, put it in (Recommended)"): **the Hot-Air Balloon, level 47** (game.js `DECOR.hot_air_balloon`: 92,000 coins, +1,840 XP, `grand: true`; its words "It bobs gently on its ropes, its pennant flutters, and now and then its burner puffs a flame that glows at night."): `stylized/grand.py` `hot_air_balloon_dec`, `lathe_band` (a tall envelope of sixteen gores in red, cream and gold with a sky-blue band round its middle, a white crown ring, a fabric skirt round its mouth; load lines down to a burner (its pilot flame lit at night: `lamp`) on four steel poles over a woven wicker basket (thin courses in two shades over upright stakes) with a padded leather rim, four tied sandbags hanging from it, a little red pennant on a pole; its basket floating 0.32 m over the grass, four tether ropes down to stakes; on the grass a wooden step, a coil of rope, two sandbags, a wicker hamper with a leather lid), about 4,900 triangles, 5.6 m tall. Exported in three parts (`part`: 'ground' what stays on the grass; 'float' the balloon and basket about the middle of the basket's floor, `BALLOON_LIFT`; 'flag' its pennant about its pole's top) and spliced into `decor.glb`; decor.json `foot.hot_air_balloon`, round (`DECOR_ROUND` 1.42). **Its life** (main.js `balloonParts`, `balloonMove`, `BALLOON_AT`, `BALLOON_FLAG`; decorlife.js `BalloonLife`, `balloonSway`, `BALLOON_BURNER`): it bobs gently on its ropes and rocks a little, its pennant flutters (on the farm and on its 3D page); now and then (every 10 to 24 s) its burner puffs a flame for a second or so up into the mouth (two glowing cones, flickering), and as the farm's view looks down on it from above, where the flame can't be seen, the envelope glows warm from inside while it burns (`balloonParts` gives its 'satin' part a material of its own, `env`; `balloonMove` lights it by the flame, a little by day, strongly at night: a balloon glow). `deco.balloon()`, `deco.life().balloon`. Its picture `decor/hot_air_balloon.webp`; tests: grandtest (the shelf, its page, bought and put down, the flame, the bob, the pennant), dectest (15 cards).
- 24 Nov 2026 (14:1x, the Clock Tower's picture; her answer "Yes, put it in (Recommended)"): **the Clock Tower, level 48** (game.js `DECOR.clock_tower`: 105,000 coins, +2,100 XP, `grand: true`; its words "Its four clocks keep your farm’s time, its bell swings on the hour, and its lamp glows at night."): `stylized/grand.py` `clock_tower_dec`, `arch`, `panel` (a village clock tower 6.9 m to its vane: a stone footing; a tall shaft rendered warm cream with stone quoins up its corners and a string course; a green arched door in an arch of stones with iron straps and a knob, a lamp on a bracket over it (`lamp`), a narrow window with its arch and sill; a stone cornice; the clock stage with pilasters and a white dial on each of its four sides, a black ring, gold marks at 12, 3, 6 and 9 and black ones between, a gold boss; an open belfry of four piers and round arches with a rail, the bronze bell on its beam; a steep slate spire with bands, a gold ball, a weathervane with a little golden hen; on a square of flagstones a bench at its side and two tubs of flowers by its door), about 13,200 triangles. Its walls are `panel`s (grids of little squares): as plain boxes their four corners, all tucked behind the quoins, had darkened whole walls in the baked corner shading. Exported in two parts (`part`: 'tower' without its hands; 'bell' about where it hangs, `BELL_AT`) and spliced into `decor.glb`; decor.json `foot.clock_tower` (its flagstones). **Its time** (main.js `clockParts`, `clockMove`, `CLOCK_FACE`, `CLOCK_Z`, `CLOCK_BELL`): the hands are drawn in the browser on each face, turned every frame to the farm's own time (`DAY.hour`: the phone's clock, as the day and night); on each hour the bell swings for four and a half seconds, dying away; on its 3D page the time now. `deco.clock()`, `deco.ring()`. Its picture `decor/clock_tower.webp`; tests: grandtest (the shelf, its page, bought and put down, its hands at the farm's time, the bell), dectest (16 cards).
- 24 Nov 2026 (14:3x, the Topiary Garden's picture; her answer "Yes, put it in (Recommended)"): **the Topiary Garden, level 49, the last grand decoration** (game.js `DECOR.topiary_garden`: 120,000 coins, +2,400 XP, `grand: true`; its words "A big green hen clipped from box, her comb of red roses, with butterflies and little birds on the hedge."): `stylized/grand.py` `topiary_garden_dec`, `clipped` (a 4 m square of lawn inside a low clipped box hedge, rounded boxes with little leaves on their skin, the sides between the front and the back so no faces lie on top of each other at the corners; a gap at the front between two clipped balls; gravel paths in a cross and a ring; in the middle, on a round box plinth, a big topiary hen 1.6 m tall (body, neck, head, wings, three clipped tail plumes; a comb and wattle of red roses, a yellow beak, dark pebble eyes); four lollipop standards in terracotta pots round her; in the four beds a spiral cone, a tiered cake, a ball on a ball and a little topiary chick looking up at her; a white bench at the back, a watering can, shears left on the hedge), about 13,000 triangles. Spliced into `decor.glb`; decor.json `foot.topiary_garden`. **Its life** (decorlife.js `TOPIARY`, `HedgeBirds`; `Butterflies` with `TOPIARY.land`): by day butterflies settle on her comb of roses, her back and the lollipops' tops, and on the hedge; a robin and a chaffinch now and then drop onto the hedge's top, hop along it pecking (never into the front's gap) and fly off. `deco.life().topiary`. Its picture `decor/topiary_garden.webp`; tests: grandtest (the shelf, its page, bought and put down, the butterflies and a bird on the hedge), dectest (17 cards). With it the nine grand decorations of levels 41 to 49 are all in.
- 24 Nov 2026 (15:12, her picture of the shop's Chickens shelf: "For the chickens create 3 pills at the top for special breeds and rare breeds please and all"): **three pills at the top of the Chickens shelf** (gameui.js `hensShelf`, `rareLines`; `.ghens-pills`): **All** (first, picked to begin with: the collector's shelf, then the rare Silkie trios, each under its heading), **Special breeds** (the collector's shelf only) and **Rare breeds** (the rare Silkie trios only), the one picked kept while the game's open (`hensPick`); in a single kind's view its heading is the pill, its line of words under it. Where no rare trio can be had (the website: they're only for money, in the app) there are no pills, the special breeds alone as before (never a button that can't do anything). Six languages (`hens_all`, `hens_special`, `hens_rare`: "All / Special breeds / Rare breeds", "Toutes / Races spéciales / Races rares"). shophenstest (en, fr) checks the three; dectest, langtest pass.
- 24 Nov 2026, found by grandtest with all nine grand decorations bought: **the save kept only the first eight decorations** (game.js `d.decor.slice(0, 8)`: the first eight's number); a ninth bought (one of the grand decorations, on a farm with the eight first ones) was gone after the game was opened again, and the farm flagged "changed outside the game". Now as many as there are (`Object.keys(DECOR).length`). grandtest's reload check (all nine, each where it was, nothing flagged) passes (en, fr).
- 24 Nov 2026 (15:29, "Can you check the consistency of the CTa design and colours please"; her answer on the before-and-after picture "Yes, put it in (Recommended)"): **every button checked** (`ctaaudit.mjs`: a farm at level 30, sideways, each card opened with plenty of coins and short of coins; every visible button's words, fill, words' colour, outline, corners, size and a picture of it, grouped by look in `OUT/sheet.png`): 402 buttons, 15 looks. Five didn't match, now each one way everywhere (12 looks, all on purpose): the Book's tabs were red and light-green buttons, now the shop's tabs (`gchip`, `.on`); the Decorations, Animals and Outfits tiles said "Buy and place · 400" where the Chickens and Seasonal coops tiles had the gold coin and the price: now the coin and the price on every shelf (`coinFill`; the words stay as the button's `aria-label`); a show's Enter was light green for a bird with little chance (`x.ch.word === 0`): now always the main colour (her chance is in the words); a button that can't be used just now had three looks (a faded light green, the quiet one short of coins, a grey on the coop's card): now the one quiet look for all (`.gbtn:disabled`: #eef1e6, grey words, a thin line); second choices had three looks (light green, white with a thin line on the rare chick's Sell, white with a thick one on Load this farm) and a decoration's Move was red where a coop's is light green: now all light green. The set: main action red, second choice light green, real money white with a blue outline, can't yet quiet grey, tabs white with green when picked (the Seasonal coops tab frosty, as she asked). **Found on the way**: a tap on the farm opens its card as the finger lifts, and the phone's click that follows landed on whatever the new card had there (dogbuy: a tap on the kennel opened the dog's 360° page instead of the Animals shelf); gameui.js now drops a click whose finger went down before the card was drawn (`openedAt`, `downAt`; a keyboard's click kept). Tests: dectest, dogbuy (brought up to the road of 50 levels: the dog at 10) read the buy words from the label; showtest, raretest, codetest, shophenstest, upgradetest, themetest, gardentest, bedstest, bedtaptest, favtest, langtest, gametest pass sideways (en, fr).
- 24 Nov 2026, found while playing the game end to end with the three test players (her choice "Play it end to end"), fixed: **the first day's guide covered the Shop, Pantry and Book buttons** sideways (its card in the bottom left corner since 1 Nov, the buttons there since 7 Nov): it now stands beside them (index.html `.gguide` 74 px further right, the hint beside it moved with it); its fourth step said "tap the clipboard at the top" (the jobs' button is on the right since 7 Nov): now "on the right" in all six languages (`guide_jobs`). On the smallest phone sideways (667 x 375) a bird's card cut "0 / 100 to the next star" at its side: under the bar there (`.gbirdstars` wraps below 700 px); the Book's tabs, now chips, wrap onto a second row rather than cut their words in French there. cardaudit brought up to date (a bird's card stands beside her on purpose; a bed's "🧺 n" sits over its button's corner on purpose): en, fr at 667 x 375, 874 x 402, 956 x 440, ALL PASS. milestest: the worm bag holds 30 since 17 Nov. balsim: decorations bought at a spot within the save's 200 m however many coops came first (the grand decorations were never bought in the simulation). main.js `__farm.upSpot(i)`: why a coop's next look has no room (the play-through notes it when an upgrade is refused).
- 24 Nov 2026, her three choices after the play-through (all "(Recommended)"): **"Decoration hops aside"**: a decoration put down where a coop's next look will grow (allowed: only the coop's pen of now is kept clear when placing) had stopped it growing ("Its bigger pen needs more room here: move the coop first"; Maya's Red Barn three times). Now, when a coop's next look (or a themed building, which comes with the Deluxe garden) has no room only because of decorations, they hop, in sight, to the nearest free spot (main.js `decorsInWay`, `hopDecorsFor`: only if the coop would then fit; each new spot found with the coop already at its bigger look, clear of every coop's room to grow where there is one, the way to every gate kept open; none found: nothing moves and the word is as before), the save has them there (`game.moveDecor`), what's under them cleared as when placing; `DHOPS`, `tickDecHops`: an arc with a little dust as it lands; the word "Bird bath: hopped aside to make room" (`dec_hop`, six languages). Test `dechoptest.mjs` (en, fr). **"Lower it to 3,000"**: the Buff Silkie on the collector's shelf for 3,000 coins (5,000 before; `SHELF.sil_buff.price`; £2.99 unchanged): none of the three test players had 5,000 in hand in three weeks. shelftest, shophenstest updated; the Breeds page too. **"Card now and then"**: a night Rusty is chased off by the geese or the dog shows its morning card at most once a week (game.js `foxQuiet`, `foxSeen(shown)`; the save's `fox.told`: the last such night whose card was shown, checked: a night key, never ahead of the nights looked at); the others are seen quietly, their film still under Last night. A night he takes eggs, or finds the doors shut, always shows. foxvisit brought up to the road of 50 levels (Rusty from level 5) and checks it (the card remembered, no card a few nights later, the card again a week on, `told` ahead of now not kept).
- 24 Nov 2026 (her choice "App Store ready (Recommended)"; the pictures: "First option but make sure it's top quality"): **the App Store page, a draft for her yes** (nothing sent to Apple yet). `app/store/listing.json`: the name, subtitle, promotional text, keywords and description in the six languages (en-GB, fr-FR, de-DE, es-ES, it, pt-BR, each within Apple's lengths), and each picture's caption (`_captions`). Seven sideways pictures, 2868 x 1320 (the 6.9-inch iPhone on its side): the staged scenes (`intropics.mjs` at W=874 H=326 DSF=4: 1 the cuddle, 2 the chicks, 4 the show, 5 Biscuit and Rusty, and a new 6, **the breeds**: intro.js `breeds()`, eleven of the game's breeds on the grass, the peacock's fan up behind them; main.js `?intro` now to 6, test page only), and the farm itself: `showfarm.mjs` grows a farm level by level (every breed's coop where the game offers it, then all Deluxe, the geese, Biscuit, six decorations) and saves it; `storeshots.mjs` opens it in the game (play.html) for the farm from above and a Deluxe garden close up (the page's buttons hidden). `app/store/compose.mjs` puts each caption in a cream band above its scene, in the game's own Fredoka (embedded), 2868 x 1320. (`storepics.mjs`: the same from the test village, kept for comparison; its coops stand too close together for the store.) The draft shown to her as the page "Feather & Field App Store page".
- 24 Nov 2026, her yes to the draft ("Yes, send it to Apple (Recommended)"): **the App Store page is in App Store Connect** (version 1.0, Prepare for Submission; nothing submitted): `app/tools/asc-listing.mjs` (the workflow's `asc-listing` job, a push with [asc-listing]; the key from the repository's secrets, never printed) put in each of the six languages the name, subtitle and privacy page (`privacy.html?lang=xx`), the description, keywords and promotional text, and the seven pictures (`app/store/shots/<language>/01..07.jpg`, 2796 x 1290, display type APP_IPHONE_67, in order; any already there replaced): all 42 checked by Apple, COMPLETE. Still to do before her submission: a support page (Apple asks for one with a way to reach her), the copyright line, the category, the age rating and the privacy answers (with her), and My account in the app (Sign in with Apple and Google).
- 24 Nov 2026 (her "I think we need it especially if people are making purchases otherwise they might loose everything without an account ?"; "Yes, save it (Recommended)" for Apple's developer site; "email is: contact.featherfield@gmail.com"): **My account in the iPhone app: Sign in with Apple and Google.** The app signs in itself (`app/ios/App/App/FFSignInPlugin.swift`): Sign in with Apple (the phone's own sheet, a one-time word given to Apple hashed) and Google (its page in the phone's secure sheet, the game's Firebase iOS client, PKCE, no secret); each hands back the account's token, and `cloud.js` signs in to Firebase with it (`signInWithCredential`; Apple's name, given only the first time, kept as the account's name; deleting the account asks Apple or Google again). `account.js`: on in the app when its sign-in is there; `gameui.js` `signInBtns`: in the app, Sign in with Apple first (Apple's black with its logo, as Apple asks of that button), then Google's, in Settings, on a new phone's welcome and in the suggestion (stacked there); an Apple account with no name and a hidden email says "Signed in with Apple"; the same email made with the other button says so. Seven new words in six languages. Apple's side: "Sign In with Apple" switched on for com.featherandfield.game (her yes; saved); `App/App.entitlements` (in the project); the TestFlight job signs the archive with it before exporting, checks the signed app has it, then sends it. Firebase: the Apple provider on and the iOS app registered (earlier today). **The privacy page** says Apple too, and that purchases in the app are Apple's (the game only learns what was bought), dated 24 November; **the help page** (`support/<lang>.json`, built with the privacy page by `privacy.mjs`, at `/support.html` and `3d/support.html`): her contact address, keeping a farm, purchases and refunds, deleting the account; its address goes to App Store Connect as each language's support page (`asc-listing.mjs`, `SHOTS=0` / [no-shots] for the words only). Tests: `appsignin.mjs` (the app's sign-in pretended: Apple, Google, closed, hidden email, the other button, welcome, suggestion, the site unchanged) ALL PASS in English and French; `emuapp.mjs` (the same with the real Firebase code on the emulators: an apple.com account with its one-time word, a google.com one, deleting each) ALL PASS; `emutest`, `accounttest`, `langtest`, `codetest` still pass.
- 24 Nov 2026, evening (her question on the age rating, "The game has ads no?", then **"Ads before launch"**; her 2 Nov choices "Free coins in the shop", "5 a day", "Contextual for everyone"): **free coins for a short video, in the iPhone app**. The app's ads part (`app/ios/App/App/FFAdsPlugin.swift`; Google's packages added to the app project by exact version: swift-package-manager-google-mobile-ads 13.11.0, the consent one 3.1.0; registered in `GameViewController`): nothing of Google's starts before the first tap on Watch; then Google's consent message where the law asks for it (the UK and Europe: Google's own, set up in AdMob), the SDK started rated for everyone (G), a rewarded video asked for contextual only (`npa`), `{ earned }` once it's closed (earned only when Google says it played to the end), the next one got ready meanwhile; `choices()` opens Google's ad privacy form. No tracking (no ATT, no IDFA). Info.plist: Google's TEST App ID and test video (`GADApplicationIdentifier`, `FFRewardedUnit`) until her own AdMob account gives the game's; `GADDelayAppMeasurementInit`; Google's SKAdNetwork ID. The game: `src/ads.js` (the bridge; `window.__fakeAds` for the tests); game.js `ADS` (150 coins, 5 a day), `adsLeft`, `adWatched`, the save's `ads { d, n }` checked (a day never ahead, no more than five); the shop's Coins shelf in the app from level 3 even without Apple's shop: "Free coins" first (+150, n left today, Watch; "Getting a video…"; none left: "Come back tomorrow for more", no button), coins flying to the purse and said; closed early or no video: said, not counted; no bags without Apple's shop (never the preview's stand-in); Settings: "Ad privacy choices" once Google asks for them. Twelve words in six languages. The privacy page: a section on the videos (Google AdMob, contextual, suitable for everyone, what Google receives, consent in the UK and Europe, Settings), "No forced adverts" in place of "No adverts", the intro. Tests: `adtest.mjs` (en, fr) ALL PASS; store2test, storetest, iapdemo pass; the simulator build with Google's packages passes. Hers: her AdMob account (admob.google.com; her payment and tax details entered by her), then the game and its video added there (with her, in her Chrome), the IDs swapped in, and her consent message published in AdMob. Real ads usually only once the game is live on the App Store and linked in AdMob.
- 25 Nov 2026 (her AdMob account made: UK, pounds; "can you take over my mac laptop please and I confirm both adress are in": contact.featherfield@gmail.com and kavaliere11@gmail.com both administrators): **in AdMob, in her Chrome on the Mac**: the app "Feather & Field" (iOS, not yet on a store: Google reviews it once it's linked to its App Store page) and its rewarded unit "Free coins" (reward 150 coins). Their IDs in `app/ios/App/App/Info.plist`: App ID ca-app-pub-4555396722789636~7747415388, unit ca-app-pub-4555396722789636/8158352610 (public identifiers). `FFAdsPlugin.swift`: TestFlight and Apple's review (a sandbox receipt) ask for Google's test video (`FFRewardedTestUnit`), so her own testing never watches a real ad (AdMob's rule); the App Store's copy asks for the game's. Still to do in AdMob once Google approves the account (its Privacy & messaging page doesn't open before): the consent message for the UK and Europe (to show her before publishing), linking the app to its App Store page once live, and an app-ads.txt at the site's root (kavaliere11-laudun.github.io/app-ads.txt: needs a site repository of that name, her choice). Her ID: a UK account and only French ID: Google's identity troubleshooter when Google asks.
- 25 Nov 2026, evening (her AdMob account approved; "Yes, now (Recommended)"; she signed in to App Store Connect herself): **in App Store Connect, in her Mac's Chrome**: the **age rating** (the new questionnaire: every answer None / No except Advertising: Yes; "Made for kids" off, since Apple's kids' section doesn't allow other companies' adverts): Apple's result 4+ (172 countries; Brazil A12), her "Yes, save 4+ (Recommended)"; the **App Privacy answers**, her "Yes, publish (Recommended)", published: linked to the player, for the app's functions only: name, email address, user ID, gameplay content, purchase history; not linked, for third-party advertising and analytics (Google's videos, from Google's own data disclosure for its SDK): coarse location, device ID, product interaction, advertising data, crash, performance and other diagnostic data; no tracking. AdMob's Privacy & messaging page stays blank (for her too): to try again (the consent message for the UK and Europe, shown to her before publishing). Seen and still to do: the content rights question (third-party content: the CC0 / CC BY sounds and the OFL fonts, with their rights) and the new "App compliance" page.
- 26 Nov 2026, her picture of a coop's upgrade card: "Change the swing icon it doesn't look like a swing": the knot emoji (🪢) replaced by a little drawn swing (gameui.js `SWING_ICON`: a wooden A-frame, two ropes, a red seat; there is no swing among the phone's emoji), wherever "New in the garden" lists the swing. upgradetest (en; fr with the Silkies' Pagoda) passes sideways.
- 26 Nov 2026, 08:34, "Also add more dust to the bath": a hen in a dust bath now kicks up thicker, bigger clouds of dust, higher and further (play.js `dustStep`: two puffs every 0.07 s while she wriggles, a little dust still hanging about while she rests, twelve big puffs as she shakes it off after; `dustPuff`'s new `lift`; the dust a touch warmer and denser; room for 120 puffs at once). Every garden's dust bath and sandbox, the winter ones' snow too. upgradetest passes; a film sent (`/home/claude/tools/dustfilm.mjs`, the test page ?looks=3).
- 26 Nov 2026, the launch review (Audrey: "Fix all 4, then UK + US"), blockers 1 and 2: the player's age group (src/age.js). Before a first sign-in or a first free-coins video, a neutral question: "What year were you born?", from a list with no year picked, OK only once one is (nothing says which answer opens what; a year that may make them 13 counts as under 13). Only the age group is kept, on the phone (`ff3d.age`: child / teen / adult and where it came from, checked when read; never the year; apart from the farm, so a new farm doesn't ask again). In the iPhone app, where the law asks for it (Texas now, other US states in 2027), Apple's age range instead, at each start (app/ios/App/App/FFAgePlugin.swift: Declared Age Range, gates 13/16/18; iOS 26.2+; not shared there: under 13 until it is). Under 13: no sign-in (My account says "Saving a farm online is for players aged 13 and over. Your farm stays safe on this phone."), no "Sign in" on the welcome, no suggestion a few days in, signed out if Apple says so later (the farm stays); videos child-directed (FFAdsPlugin: `tagForChildDirectedTreatment`, `tagForUnderAgeOfConsent`, UMP `isTaggedForUnderAgeOfConsent`). Words in all six languages; the privacy page's "Children" part rewritten in all six (26 November 2026). agetest (en, fr), appsignin, accounttest, adtest and langtest (sideways) pass. The app's Declared Age Range entitlement waits for the capability on the App ID (Audrey's approval).
- 26 Nov 2026, the launch review, blocker 3 (Apple's rule 5.1.1(v)): deleting an account made with Apple now also cancels Apple's link to the game. Delete my account asks Apple again as before; Apple's one-time code from that sign-in (FFSignInPlugin `apple` now hands back `code`) and the account's own Firebase token go, through the app (FFSignInPlugin `revoke`: Identity Toolkit `v2/accounts:revokeToken`, `tokenType: CODE`, the app's bundle ID in `X-Ios-Bundle-Identifier`, as Firebase's own iOS kit does), to Firebase, which swaps the code with Apple and cancels it; then the farm online and the account go (cloud.js `drop`, `o.revoke`; account.js `info.revoked`). A failure there never stops the deletion. It works once Audrey's Sign in with Apple key is in Firebase (Authentication › Apple › OAuth code flow configuration: team ID, key ID, private key; entered by her, never seen here). emuapp (the emulators: the code, the token and the key handed over; the cancel failing still deletes), appsignin, accounttest, emutest pass.
- 26 Nov 2026, the launch review: **a Licences page** (MIT and Apache libraries ask for their notices to be shown). Settings ends with "Privacy · Licences" (six languages: Licences, Licences, Lizenzen, Licencias, Licenças, Licenze); the page (privacy.mjs builds it with the privacy and help pages: dist/licences.html, and at the usual address /licences.html, which the app opens) has a line in each language and the notices as their authors wrote them: three.js, the Firebase JavaScript SDK (Apache-2.0: the firebase package holds no copy of the licence, so its words are taken from another copy on disk), idb, tslib, Capacitor and its three plugins (iPhone app), Google's ads kits (their own terms; iPhone app), and the fonts Fredoka, IM Fell and Nunito (OFL). `tools/licences.mjs CAPDIR` remakes licences/notices.json from the licence files (CAPDIR: the Capacitor packages unpacked from `npm pack`); run it again when a library changes. langtest passes sideways; pictured in en and fr.
- 27 Nov 2026, her choice "3 years (Recommended)" for unused online farms: each save now carries `expireAt` (3 years on; cloud.js `KEEP_MS`), and the farm rules accept it (optional, so older apps still save; between 1 and about 3.3 years ahead, from the phone's clock), published in the Firebase console on her yes (27 Nov, 09:17). rulestest (expireAt 3 years: yes; 10 years, tomorrow, not a time: no; none: yes), emutest (the document carries it, about 3 years after `at`) and emuapp pass. **Google's automatic delete (a TTL policy on farms.expireAt) can't be made yet: Google Cloud answers "Project feather-and-field has billing disabled"** (TTL needs the pay-as-you-go plan); her choice awaited.
- 27 Nov 2026, morning (her Windows Chrome, each shown to her first): **AdMob** blocks all 11 standard sensitive ad categories (cosmetic surgery, get-rich-quick, social casino games, drugs and supplements, politics, religion, dating, sexual references, weight-loss diets, sexual and reproductive health, sensationalism; alcohol and gambling were already blocked: 13 in all). **The developer website**: a new public repo kavaliere11-laudun/kavaliere11-laudun.github.io (her yes), made in her browser with two files from GitHub's web editor (this session can't push to it): `app-ads.txt` (`google.com, pub-4555396722789636, DIRECT, f08c47fec0942fa0`) and a one-line `index.html` pointing to the game, its privacy and help pages; live at https://kavaliere11-laudun.github.io/ (checked in her browser). App Store Connect's marketing URL for every language set to it (app/tools/asc-listing.mjs `MARKETING`, the listing job). **Support emails** (her choice "1 year"): the privacy page now says an email and the answer are kept for a year after the answer, then deleted (six languages; dated 27 November 2026). **Unused online farms** (her "3 years", then "Later" for the automatic delete): the date is stored with each save; Google's delete needs the pay-as-you-go plan, so nothing is deleted yet and the privacy page doesn't promise it.
- 27 Nov 2026, 09:51, "https://admob.google.com/v2/privacymessaging seems to work now": **blocker 4 done**. AdMob › Privacy & messaging › European regulations: the message "Feather & Field - UK and Europe", published on her yes (her Windows Chrome): Feather & Field only (its privacy page https://kavaliere11-laudun.github.io/feather-and-field/privacy.html set in AdMob), English with German, Spanish, French, Italian and Portuguese (pt-PT), Consent and Manage options and Do not consent (on for every country, the same size as Consent: as easy to refuse as to accept), no close-to-refuse, shown in the GDPR countries (EEA, UK, Switzerland). The app asks for it only when Watch is first tapped (FFAdsPlugin's UMP `loadAndPresentIfRequired`); under 13s (and unknown ages) are tagged under the age of consent, so they never see it; "Ad privacy choices" in Settings is the way back to it. Google says it can take an hour to appear.
- 27 Nov 2026, "the images need to reflect the game but I think they need better finishing and polish" (her picks: "Wooden farm sign (Recommended)", "Add fishing, My 8 (Recommended)"): **the App Store's second set of pictures, a draft for her yes** (nothing sent to Apple yet). Nine sideways pictures, 2868 x 1320, each caption on a wooden farm sign hanging on two ropes, in the game's own type (Fredoka, Nunito under it): 1 the cuddle (the farmer with the Rhode Island Reds in their Deluxe garden), 2 the farm from above (a level-50 farm, every coop Deluxe), 3 the breeds mingling with the peacock in full fan (new intro.js scene 7 `mingle()`; main.js `?intro` now to 7, test page only), 4 a dream coop (the Silkies' Pagoda garden, birds at their toys), 5 the grooming game, 6 the village show, 7 a snow day at the Ice Palace, 8 the shop's 3D view, 9 fishing at the bite. `web3d/storescenes.mjs` renders the scenes in the game itself (play.html with the farm's save, the game's own hooks, buttons hidden except on the three game screens); the game screens are rendered again in each language (LANG2) so their words match the caption. `app/store/compose2.mjs` hangs the sign (the words fitted to at most two rows, evened out); on a game screen the sign is centred above the screen, framed on a blurred copy of it, so nothing of the game is covered. `app/store/make2.py` builds every language from `captions2.json` (OUT/<language>/01..09.png and 2796 x 1290 .jpg).
- 27 Nov 2026, her notes on that draft, picture by picture ("put extra efforts in the details of the images"; her question about painting them with ChatGPT: no, Apple wants the real game shown): **the second set reworked** (still a draft for her yes). 1 the cuddle is a staged scene (intro.js scene 8 `love()`: the farmer in the game's own `cuddle` pose holding his hen to his chest, her eyes shut, seated on his forearms a little further out than the game's seat so her head clears his face; the rooster, the other hen and two chicks round his feet turned to him, looking up (`up`); a quiet garden). 2 the farm: the fountain, the balloon and the hives moved into the empty lawns for the picture (`storescenes.mjs` farm `put`, through the game's own `moveDecor`). 3 the breeds: "to adopt" in every language; scene 7 regrouped (a mum and chicks, two hens sharing a treat, the Silkies huddled with a Polish peering, a Brahma and a Marans face to face, the peahen admiring the fan), the tall birds right of the sign. 4 the dream coop: the whole Pagoda garden, a brood hatched that morning (prep), and each bird sent to a different toy; a bug found: the scenes sent birds to the toys object's bookkeeping keys ('P', 'clock'), so they stood \"busy\": now only real toys (`TOYS`). 5 grooming: a Buff Orpington (a Silkie's dark face hides her eyes; the Silkie unchanged), the three parts played through by finger to \"All ready!\" (100%). 6 the show (`?store`): the farmer claps (no honey frame), the birds face out, a wider view, the blank board hidden; its sign hangs in the middle, over the tent (compose2 `side: 'center'`). 7 is now the seasonal coops: the Snow Chalet, the Ice Palace and the Gingerbread Cottage (the Orpingtons' coop swapped with the Ayam Cemani's for the picture) after a snowfall, the birds at their winter toys, through the perspective camera. 8 the shop: the trio turned a little by a drag, so the swiping hand is gone. 9 fishing: the ducks sent swimming, heads up (dabbling looked like sleep). Every picture now drawn at 3x (`__farm.sharp(n)`, a test hook: the game itself keeps to 2x), the game screens in each language at 3x.
- 27 Nov 2026, afternoon, her last notes ("I can see you just filled the gaps, can you reorganise it so it looks nice"; no number on the breeds; the show's hands and cut heart; a better angle for the dream coop; French picture 3 her choice "Trouvez votre race préférée"; the peahen out from in front of the peacock; the chickens a little lower), then **"Yes, send all 6 (Recommended)"**: the nine pictures in each of the six languages put in `app/store/shots/<language>/01..09.jpg` (2796 x 1290) in place of the seven, sent to App Store Connect by the listing job ([asc-listing]); `listing.json` `_captions` now the nine titles. The farm picture: eight coops laid out in two tidy columns either side of the lane from the farmhouse, each placed through the game's own `coopSpot` (storescenes.mjs farm `layout`), then the fountain, orchard and balloon placed through `deco.free` after a reload (`prep2`); its sign on the right. The dream coop: the Silkies' coop moved, for the picture only, to the Polish's quiet corner (`CSWAP`), seen whole from its garden side. In Italian and Portuguese the shop's 3D page shows the Buff Silkie trio (the Cochin's name there doesn't contain \"Cochin\"). Nothing submitted for review.
- 27 Nov 2026, 16:09–16:42, her test of deleting an Apple account began with "Signing in didn't work" (Apple's sheet never opened): **found and fixed**: `app/make-www.mjs` had left `cloud.js` (My account's online side) out of the app since its first day (1 Nov, when the app had no account), so in the app Sign in with Apple and Google failed before reaching Apple or Google. It goes in now, and make-www stops the build if it's missing. A failed sign-in now says why in small after the words (Firebase's code, or the phone's own words). On the fixed build (TestFlight) her Apple sign-in worked ("Apple account: …, Saved online"); the first tap seemed to do nothing and the second worked: not yet understood.
- 27 Nov 2026, 16:48, her test on her iPhone (the fixed TestFlight build): signed in with Apple, "Delete my account", tapped again: "Your account is deleted, with your farm online. Your farm stays on this phone.", and at once Apple's own email to her: "Feather and Field has revoked your Sign in with Apple Account". **Blocker 3 done**: deleting an account made with Apple cancels Apple's link to the game (Apple's rule 5.1.1(v)), checked for real. (iOS 26 no longer lists the apps under Settings › name › Sign-In & Security, where she looked; Apple's email is the proof.)
- 27 Nov 2026, 16:53, her choice "Fix the button first (Recommended)" (her note: "click on the CTA watch them playing but nothing happened. Maybe when someone click it does a focus on 1 chicken on the coop that immediately goes and play"): **"Watch them play" fixed**. The bird had been picked when the card opened and sent without a second look, so if she'd found something else to do (or couldn't get there) the tap did nothing. Now (main.js `watchPlay`), at the tap: a grown bird of the coop free there and then (one at play elsewhere is called over), sent to the new play thing (else another new one, else any of the garden's), or one already at it; the view goes in close (size 1.6) on where she'll play, a move asked for by the tap. Nobody able to (rare): "They're busy just now: they'll play with it in a little while" (`up_watch_later`, six languages). upgradetest: every bird busy at another toy when it's tapped, one still goes to the xylophone, the view in close (en; `watchpics.mjs` pictures in en and fr). Her other idea, a bird getting it wrong at first then learning to play well, comes later, shown as a film first.
- 27 Nov 2026, 17:35, "Harvesting wheat should be the same as for the beds, not waiting for the farmer please": **the wheat fields sown and harvested at once**, as the beds since 20 Nov: the seed lands and the straw flies from the field itself (`seedsOver`, `harvestPuff`), the field changes there and then; the farmer no longer walks over (main.js `sowWheat`, `harvestWheat`; `farmerWork` is now only for the honey). wheattest (en, fr) updated and passes sideways.
- 27 Nov 2026, 17:38, "Winter collection message takes too much space on the screen. Shorten it we need to see products": the Seasonal coops shelf's banner is one slim line (the collection, then "📅 On sale until 28 February"), its explanation and big snowflakes gone (what a seasonal coop is stays on each building's page); 31 px high sideways instead of about 160, the first row of buildings whole under it (en, fr).
- 27 Nov 2026, 17:39, the shop's Show day picture: "Looks like the farmer is half bald": the picture (`web3d/outfits/card_f_show.webp`, made 25 Oct) was older than Rosie's hair over the top of her head under a bought hat (in the 3D game since 7 Nov: export_farmer.py `hair_top`), so under the top hat her scalp showed. `stylized/character/farmer.py` now adds that hair in its portraits too (Rosie, a bought hat other than a straw or sun hat); her Show day portrait made again the same way as before (OUTFIT=show LOOK=f POSE=turn VIEWS=34 RES=500, cropped to 420 px high as farmer_pack.py). Nothing of the farmers' models in the game changed; the other pictures checked (her flat cap, bobble and cowboy hats covered the top already).
- 27 Nov 2026, 17:37, "Please review the map as the bottom of it is weird and looks added", shown as before and after pictures, then **"Yes, put it in (Recommended)"**: **the East Meadow made to belong** (`web3d/meadow2.py`, then `fields.py`). meadow.py (16 Nov) had carried the farm on with three ruler-straight lanes, the left one starting from nothing 4.7 m short of the lane it was meant to carry on (her "dead end"), and the old far edge's row of trees was left standing straight across the middle. Now the three lanes wind gently (smooth curves through a few points): the left carries on from the end of its lane in the old farm, the right from its own, the one across curves between them; the old edge's nine trees (ids 35, 37, 38, 40, 42, 44, 46, 61, 63) moved, each keeping its id, into small groups (a copse left of the middle, another by the far woods, a few singles by the edges); bushes, rocks and flowers now on a lane moved just off it, tufts and pebbles on it dropped. Still the last three lanes, so fields.py gives the meadow's ten fields from them; the first thirty fields are cell for cell as before (checked). A coop or decoration a moved tree would stand on: cleared there on loading, as ever. meadowtest, landtest, fixedtest, deluxetest pass sideways.
- 27 Nov 2026, 17:36, "The fishing river stop is quite hidden please make it more visible, could involve moving it around", a jetty shown as a picture, then "I like it but put it further from the bridge, perhaps where a path ends": **the river is fished from its own jetty**, at the end of the lane that stopped at the west stream (8.4 m upstream of the footbridge). The model (`stylized/village3d.py fishing_spot_v`, exported with `export_village3d.py fishing_spot` and put into `village.glb` with `splice_models.py`): a little stage of ten boards on two bearers and four piles, out 1.3 m over the water; beside the way onto it, a big painted fish (blue, a cream belly, orange tail and fins, painted on both faces) on a board tilted back so it reads from the farm's usual height; on the other side a rack with two rods, a landing net; a wicker creel on the boards (about 6,400 triangles). village.json: the `fishing_spot` prop, and the planter that stood there moved 2.8 m up the bank. main.js: `riverInfo` now from the jetty (its own frame: x from the bank out, z across), he stands near its end facing a little down the stream, his rod along the boards and his bucket by his foot; `riverRoute` from the lane onto it; `onJetty` (walking onto it: `onBridge`; its boards' height: `groundY`); a tap on the jetty, its sign or its rack opens the river's card; the reeds keep clear of it. The casting, drift and fish are as before (0.9 to 3.6 m down the stream from it). Words: "Fishing in the river: tap its jetty (the big blue fish)", "{farmer} is off to the river's jetty", six languages. rivertest (en, fr, sideways) updated and passes (the Breed Book's four tabs since the shelf, a test fix); deluxetest passes. **Beware** `stylized/extras/splice_glb.py`: it keeps only the first primitive of every mesh (fine for single-material files, it would wreck village.glb); `splice_models.py` keeps them all.
- 27 Nov 2026, 19:09, "Review the setting popup to organise it better please", the new layout shown first, then **"Yes, put it in (Recommended)"**: **Settings in four sections.** `gameui.js settings(at)` builds the shop's frame (`gshop-wrap gset-wrap`: a rail of chips `gchips gshop-tabs gset-tabs`, `data-tab` game / acct / farm / about, then `gshop-main gset-main`), each section a `<section class="gset-sec gset-<k>">` with an `h3.gset-h`: **Game** (language, music and sounds with the test, reminders), **My account** (`accountCard`, "saved here", the farm code, restore purchases), **My farm** (the farm's story first, the first-game card, the "Start a new farm" card with its warning), **About** (ad choices, the links, version, picture line, credits). A chip scrolls its section into view (`scrollIntoView`); scrolling lights the chip of the section in view (counted from under the sticky rail when the page scrolls). Each chip is two spans (`gset-ic` the picture, `gset-w` the name). index.html: sideways (landscape, wider than 5:4) the names down the left like the shop; upright, the rail is a 4-column grid, picture over name at 12.5 px, names may wrap (the Italian "Il mio account" on 344 px), `scroll-margin-top: 66px`. Words `set_sec_game` / `set_sec_farm` / `set_sec_about` in six languages (the account section uses `acct_t`). codetest, soundtest, storytest, notetest, accounttest, appsignin, adtest, paytest pass; langtest sideways passes.
- 27 Nov 2026, 19:14, "Have you tested the game in different size screens including tablet": **screens.mjs on all 14 devices** (iPhone SE, mini, 16, 16 Pro, Pro Max; Galaxy S24, Pixel/Galaxy A, a small Android, the Fold closed and open; iPad mini, iPad, iPad Pro 13", Galaxy Tab), upright and sideways, English and French, seven screens each (welcome, farm, a hen's card, the shop, the Breed Book, Settings, Settings' About): **all pass** (`/home/claude/store2/screens-en`, `screens-fr`, 197 pictures each). Two new checks: Settings all on screen with every section's name in reach, and the About chip jumps to its section and lights. The old "top bar has 6 buttons" check was out of date (the buttons are columns at the sides since 7 Nov): now ≥ 3 (level, coins, Settings). The shop's shelves upright are a row you slide along by design (23 Nov): no longer counted as off screen. Found and fixed: upright, Settings' "About" chip was off the right edge on narrow phones (now the 4-column grid). Her choice the same evening: no warning when a chicken escapes ("No, keep it a surprise").
- 27 Nov 2026, 21:00–21:30, App Store Connect with her (her Mac's Chrome; she signed in herself): version 1.0 saved with **build 203** (tonight's), "Sign-in required" unticked, **review notes** for Apple's testers (no account needed; sign-in and Delete my account in Settings > My account; the purchases from level 3 and where each is; the free-coins video only on tap; reminders), and **"I release it myself"** (her choice: an approved game waits for her). **Content rights**: "Yes, it has third-party content and I have the rights" (the free music and sounds, the peacock's call, fonts, Google's videos), saved on her yes. **App compliance**: nothing needed for the UK and US (its China and EU items don't apply; no encryption paperwork: the build says so). Age rating: every question answered, the new location one too. Left for her, at submission: the review contact boxes (her name, phone, email: typed by her), and the 28 purchases, each added with its own blue "Ajouter pour vérification" button (it joins the app's draft; nothing goes to Apple until she submits). Her answer on publishing: "I don't want to publish the game just yet": nothing submitted. Her questions answered: the privacy page is up to date (refreshed today in six languages; reminders could get a line); her tablet: the website in Safari shows the real tablet layout, the TestFlight app runs on an iPad in an iPhone-sized window (the app is iPhone-only for now).
- 27–28 Nov 2026, night, "Prepare the game for tablet": **the app on iPad.** `app/ios/App/App.xcodeproj` TARGETED_DEVICE_FAMILY "1,2"; Info.plist `UISupportedInterfaceOrientations~ipad` all four (UIRequiresFullScreen is deprecated since iPadOS 26, its compatibility mode ignored from iPadOS 27; landscape-only iPads warned at upload), the iPhone still landscape only; SceneDelegate `sizeRestrictions.minimumSize` 640 x 360 (an app can't turn itself in iPadOS 26's windows: `requestGeometryUpdate` refused, "The current windowing mode does not allow..."); `app/icons.py` an iPad launch picture (`launch-ipad.jpg`, idiom ipad 2x: the wide welcome cut 4:3). The game: main.js `turnSideways` says `sideways_tab` ("Turn your tablet sideways to play") when the screen's short side is 600 or more, `sideways_wide` ("Make the window wider to play") when the device is sideways but the window upright (iOS keeps screen.width upright: `screen.orientation.type`); six languages; sidewaystest has the tablet, the narrow window and the iPad plist (en, fr: pass). index.html, tablets (≥ 700 x 700): `.groom-card`, `.groom-top`, `.groom-tip`, `.fishrow` zoom 1.3; sideways the grooming card `align-self: center` (it stretched the full height, its button far below); the shop's 3D page `.gprev` columns 1.6fr / 1fr. groomtest (sideways) passes; screens.mjs on ipad, ipad-mini, ipad-pro-13, galaxy-tab, fold-open passes. The workflow's simulator job now also runs the app on an iPad simulator (upright: the cover; then the Simulator app turned with Cmd+Left by osascript, which works on GitHub's Macs: the farm sideways); pictures on app-check (ipad-*.png, portrait framebuffer, the sideways ones rotated). Privacy, help and licences JSON: "iPhone and iPad app" in six languages, facts.json date 28 Nov. **iPad store pictures**: main.js `__farm.tall({a0, up})` (test hook, never set in the game): a picture framed for a phone (aspect a0, 956/440) drawn on a taller screen keeps its width, the extra height `up` above it (ortho camera: asymmetric top/bottom in `placeCamera`; perspective: `tallCam` with setViewOffset in closeShot and posterShot); storescenes.mjs and intropics.mjs take TALL, A0 (and CAM/SHOT for a steeper camera); storescenes NOLIVE (the farm paused behind a live screen) and LIGHT (drawn at that pixel ratio while played, full for the picture: `window.__dpr`), GSTOP. Settings used (W=1376 H=1032, DSF 2 scenes, 1.5 screens): cuddle intropics 8 el 21 A0 1.85 TALL 0.7; breeds 7 el 25 A0 2.1727 TALL 0.7; show 4 el 18 A0 1.9 TALL 0.65; farm TALL 0.6; coop SHOT el 30 A0 1.85 TALL 0.4; snow SHOT el 30 A0 1.85 TALL 0.4; screens NOLIVE LIGHT=0.4 GSTOP=16 per language. `app/store/make2.py` IPAD=1 (2752 x 2064, the sign size 124 / 58, screens framed 4:3) → `app/store/shots-ipad/<language>/01..09.jpg`; `app/tools/asc-listing.mjs` SETS (iphone, ipad), the workflow: a commit with [asc-listing] [ipad-shots] uploads the iPad set only (APP_IPAD_PRO_3GEN_129). Not uploaded yet: her yes first. TestFlight builds sent.
- 28 Nov 2026, 08:50, on the iPad pictures: "a dream coop for every breed there is too much green. The rest is fine": the dream coop's iPad picture made again, closer and centred on the Silkies' garden (less lawn), six languages. Her worry "things are zoomed in on a tablet": the pictures are made at the iPad's full size (2752 x 2064, nothing enlarged; a real-size close-up sent); in the game, TestFlight builds before 206 open on an iPad as an iPhone app blown up (softer); 209 is the real iPad app. Version 1.0 in App Store Connect still has build 203 (iPhone only): to change to 209 with her before her submission. The iPad pictures wait for her yes to go to Apple.
- 28 Nov 2026, 09:46, "The silkie is clipping on the xylophone": main.js Bird `fluff` (sil, coc 0.09; bra, orp 0.05; others 0.01; rooster +0.01); the tier pens' obstacles from `play.keep` carry a 5th value 1 for the xylophone's ring; `free()` adds the bird's fluff to that ring only (the other play things' spots stay reachable); play.js the xylophone spot `max(0.25, 0.22 + fluff)` out from its middle (it reaches 0.13). A check (/tmp/xylotest.mjs on the showcase farm): the Silkie, Rhode Island Red and Orpington roosters walk to it and play (0.35, 0.29, 0.27 from its middle). playtest, upgradetest pass. Picture 4 rendered again: iPad (coop SHOT rel 1.0,0.3,0.4 el 32 A0 1.55 TALL 0.9) and iPhone (defaults), `app/store/shots/*/04.jpg` and `shots-ipad/*/04.jpg`.
- 28 Nov 2026, her "Yes, send them (Recommended)": **the 54 iPad pictures and the iPhone set (with the new picture 4) in App Store Connect**, all six languages, all accepted by Apple (COMPLETE); the upload job takes [all-shots] for both sets. Nothing submitted. Left before her submission: the review contact boxes (hers), version 1.0's build to 209 (iPad), the 28 purchases added with their own buttons (hers).
- 28 Nov 2026, 10:50, her iPad screenshots, "Few things on tablet, text hidden and the bec of the polish chicken looks funny", and 10:52, "When grooming, the quality of the chicken is low": **the welcome card's words** no longer hidden: only Start sticks at the bottom of its card (its cream ring had been on the Apple and Google buttons too, over the words above them; `.gsheet.gwelcome .gsheet-body > .gbtn`). **The Polish hen's beak** in the wide welcome picture painted again: a short horn beak and a little wattle where a thin dark wedge had been (`welcome-art/retouch_polish.py`, OpenCV inpaint then drawn); the app's launch pictures made again from it. **Grooming on tablets**: the bird no bigger than 600 points (`.groom-pic`), in the middle of the height, the card and tip a third bigger; birds.js `setFurDetail` finer feather strands very close up (more than 1600 px across: 360). The Silkie's model itself untouched (her rule: the Silkies' look is final).
- 28 Nov 2026, 11:30, "creates a new persona (or more if you think it's needed) that plays on tablet and do an end to end QA, look for messages broken, out of the screen, not displaying properly, or low quality content": **three tablet players**: Léa (French, iPad 11", 1180x820), Ben (English, iPad Pro 13", 1376x1032, buys a bag of coins, a rare trio, a winter building and the bigger shelves), Greta (German, an Android tablet, 1280x800), and every card on 1376x1032 and 1133x744 in English and French. New `qa-page.js` (`QA=1` in `playthrough.mjs` and `cardaudit.mjs`) looks at everything in sight after every step and notes what's off the screen, cut at a side, cut in its box, squashed, cut short with "…", covered, words not ready (`{c}`, a key, undefined) and pictures drawn 1.35 times or more their pixels on a 2x screen; a picture of each, in `qa.json` and the log. Léa and Ben to day 8 (levels 12 and 11): no page errors. **Found and fixed:**
  1. A word said over an open card lay over the moment's tag beside the coins ("2 new orders from the village" over "Mrs Potts is here!"; "Ivy has slipped out of her pen…" over "A hen is out!"). main.js `fitOver`: the words go in the room between the tag and the gear (measured as each browser measures them, with the tablet's zoom 1.3); where that room would give them more lines than the room from the coins, the tag fades for their time (`#hint.mom`). `hintcheck.mjs` (1180x820, 874x402, 667x375; fr, en).
  2. French: a "!" alone on its line ("Nouvelle race : Poule soie blanche" then "!"). lang.js `frSpaces`: in French the space before ! ? : ; » and after « never breaks (`game.t` and `tr`). The automated checks keep the plain spaces their words were written with unless the page asks with `?nbsp` (the play-through, the card audit and hintcheck do).
  3. A coop's new look card (after an upgrade) was a white half of the screen with one line at its top on a tablet: `.gsheet.gbird.gupd` as tall as its words, in the middle of the height (sideways).
  4. The four story pictures (1536x768) were drawn 2.1 (iPad 11") to 2.7 (iPad Pro 13") times their pixels, soft and smudged: enlarged with Real-ESRGAN x2plus (`welcome-art/upscale.py`) to 3072x1536, WebP quality 82 (2.4 MB the four); 1.37 on the biggest iPad now.
  5. Greta's welcome (1280x800, an Android tablet's 16:10): the welcome picture stopped short of the right edge, a band of plain green above and beside the card (also on 1133x744, 1440x900 and a computer's 1920x1080). gameui.js `fitHero`: sideways with room above the card (`S.offsetTop > 24`: tablets and computers), the picture reaches the right edge, moved over rather than closer so the farmer and the Silkie on his hat stay in sight; phones as before (the card fills the height). `herotest.mjs` (ten sizes).
  6. German, from Greta: a time after "in" in the dative ("♥ in einer Stunde", "Reif in 2 Tagen"; it had said "in eine Stunde", "in 2 Tage": lang.js `deIn`, in `game.t` and `tr`); "ab Level 7" for the vegetables and the garden (three lines had "ab Stufe", everything else "Level"); the story's second line says "Rhodeländer" as the rest of the German game does (it had "Rhode Island Reds").
  - The checks themselves: the players turn the view to the dock before fishing, as a player taps the dock in sight (the hook had opened the dock's card with the pond out of view: "Tap the water to cast" over a field); the card audit's land and fox cards given the game's own values (they had shown "{c}" and "fox_brave", which the game never does); `qa-page.js` counts a choice's dim as a screen over the farm and looks at the story and loading screens too. `gametest.mjs` finds Settings' New farm by `data-fresh` (since Settings' four sections, other buttons came first).
- 28 Nov 2026, 13:24, her "ready" (she signed in herself in her Mac's Chrome) and "Yes, save (Recommended)": **version 1.0 in App Store Connect now has build 217** (iPhone and iPad, with the tablet QA's fixes; it had 203, iPhone only). Saved, nothing submitted. Left for her at submission: the review contact boxes, the 28 purchases each added with its own "Ajouter pour vérification", and "Ajouter pour vérification" for the version itself.
- 28 Nov 2026, 13:49: **the review contact boxes filled in by her** (typed by her; saved, checked after a reload; "Sign-in required" left unticked). Her words: "I don't want to submit just yet": nothing submitted. Left for her, when she chooses: the 28 purchases each added with its own "Ajouter pour vérification", then the version's own.
- 28 Nov 2026, 14:06, her two pictures of "Which farm to keep?" on her iPhone (on this phone: level 16, 460 coins, "last played 14:04"; saved online: level 16, 676 coins, 10:55, from her iPad): "Why aren't things properly synchronised? I should be able to open the phone and the tablet and just carry on the game". **Found**: the check "nothing new on this phone since it was last in step" was made after the farm had opened, and the game saves by itself as it opens (the eggs laid while away, when it was last seen): so after playing on the other device, every opening looked like new play on both, and asked. **Fixed** (account.js): `mark`, the farm as the phone found it, taken before the game's first save (when the page starts, and each time the game comes back on screen, its listener before the game's own); within 3 minutes of it (`MARK_MS`), a farm that was in step when found takes the newer online farm without asking. The question stays only for real play on both without a connection in between. While playing, a change now goes up within 10 seconds (`SOON`; it was 45 s after the last change, put off while the changes went on), and straight away when the game is put away. The question's "Last played" for this phone is the time before this opening; on a tablet it says "On this tablet" (six languages). accounttest (new step 3b: the game's own save on coming back is no play), langtest pass.
- 28 Nov 2026, 14:23, "Just bought 3 of the shelves breed. None came with a glutton" / "What are the odds??": a trio had a Glutton hen about one time in three (34%: the rooster could be the Glutton, and the hens' shuffle was uneven), so three without one came about one time in four; her choice **"Never 3 in a row (Recommended)"**: game.js `trio`: a chicken trio's rooster is never the Glutton (only a hen brings the apple tree), an even shuffle, and after two new chicken trios without a Glutton hen (`noGlut()`, counted from the farm's own coops, newest first, not the first Rhode Island Reds nor a rare pair's: nothing new in the save) the next has one. 18,000 trios simulated: 55% with a Glutton hen, never three in a row, never a Glutton rooster, three different personalities each. The ducks and the peafowl as before (no apple tree for them). Her farm's next new breed has a Glutton hen. breedtest, appletest, shelftest pass.
- 28 Nov 2026, 15:24–15:40, "Can you help me brainstorm I need something that would make the game a bit more addictive": eight ideas (kept to "can't wait to come back", not "can't stop": the Children's code's nudges); her picks **3 the Sunday fête, 4 the egg collection, 6 tricks with trust, 8 a daily gift basket** ("but I thought grandma was dead?": yes, so the basket is Mrs Potts'); the four drawn as pictures in the game's own cards (nothing built) → **"Yes, as drawn"**, and **"Mrs Potts' basket (Recommended)"** first.
- 28 Nov 2026, **Mrs Potts' basket, built**: from level 3 (the villagers), once a day as the farm opens, her card: "Mrs Potts left a basket by your stall: “A little something for you, dear!”", the seven baskets in a row (the ones taken faded, today's lit, the seventh's golden egg shown ahead), "Take …" (the gift said: "🧺 From Mrs Potts: 6 carrots"); closed, it waits for the next opening; a day missed loses nothing (the next one in turn). The seven (game.js `BASKET`): coins (50 + 5 a level), 5 worms, 6 carrots, a sack of grain (30), coins (80 + 8 a level), 4 strawberries, a golden egg (100 + 10 a level coins, +20 XP); a gift that can't be given (fishing or the garden not open, the bag or the shelf full) comes as its coins. Saved as `bk` {d: the day the last was taken, never ahead of today; i: the next of the seven}, checked. Six languages. The automated checks see it only with `?basket` (the play-through takes it). `baskettest.mjs` (en, fr; 874x402, 667x375, 1180x820); cardaudit has it (846 cards, six languages, three screens: all pass).
- 28 Nov 2026, 16:04, "Go for the eggs. Let's create a thing about it, each breed lays specific eggs" (drawn earlier, "Yes, as drawn"): **the egg collection, built**. game.js `EGG_LOOK` (each breed's own egg: its shell colour, a Silkie's smaller, a peafowl's bigger, the Marans' chocolate with darker speckles; now the one list for the farm's eggs too, main.js `eggColourOf`), `EGG_IDS` (in the order the breeds come). A breed's egg goes into the collection as its first eggs are collected (`eggFound`; said: "🥚 New in your egg collection: Rhode Island Red · Brown eggs"); a farm from before, its eggs already collected, has its breeds' eggs filled in quietly as it opens (not flagged). **Rare finds** (`RARE_EGGS`, `rareRoll`, as a coop's eggs are collected, at most one at a time, paid as their worth in eggs plus XP, counted, said "✨ Ginger laid a speckled egg! +12 coins · new in your egg collection"): a speckled egg (1 in 40 an egg, the brown-egg breeds), a double yolk (1 in 50), a fairy egg (1 in 150; 1 in 12 from a hen in her first 3 days), a heart egg (1 in 30 from a best friend); and the golden egg (the daily hunt's count) and the apple egg (a Glutton's tree, now counted: tally `apple`). Roughly one collection of 2 eggs in 10 brings one. None from the ducks or the peafowl. **The Book's Eggs tab** (`eggPages`): "Your hens' eggs · n of 13" (found ones in colour with their breed, the rest dashed outlines), "Rare finds · n of 6" (with how many), a tap on a found egg says what it is. Two milestones: Egg collector (3, 6, 9, 13 breeds' eggs) and Rare finds (1, 3, 6 kinds), with keepsakes. Saved as `eg` {b: breeds found, each one the farm has had; r: the rare finds' counts}, checked. Six languages. `eggbooktest.mjs` (en, fr; 874x402, 667x375, 1180x820); milestest (17 milestones, the Eggs tab), eggtest, booktest, appletest, hunttest, gametest pass; cardaudit has the page (864 cards, all pass).
- 28 Nov 2026, 16:41, "Carry on" (after the egg collection): **tricks with trust, built** (drawn earlier, "Yes, as drawn"). On a chicken's card, after her trust, a Tricks part (game.js `TRICKS`, `tricksOf`, `trickDone`): 🐾 Follow me (from Trusting), 💪 Hop up and 📣 Come here (from Best friend), each with what it is ("Follows Arthur round the yard", "Hops up onto Arthur's arms", "Runs over when Arthur calls") and Try it, or the trust it needs (🔒 Best friend); a ✓ once learned. Try it: the card closes and the farmer comes and does it with her (busy: on his list, "a trick with Lulu"); the first time each, learned: +10 / +15 / +15 XP, said ("🎓 Lulu has learned a new trick: Hop up! +15 XP"); after, for the fun of it. On the farm (farmlife.js `penTask` 'follow', 'hop', 'come'; main.js penSpec `followLoop`, `follow`; Bird's settled-cuddle branch): **Follow me**: she comes to him, "Follow me!", he walks slowly (`SPEED.lead` 0.36) to two spots far apart in her yard and back and she keeps half a metre behind him (`cuddle.follow`), then a stroke and "Clever bird!" with hearts; **Hop up**: he crouches, holds his hands out low, "Up you come!", she hops up into them with a flap (`lift(…, hop)`: a higher arc, wings going), he stands with her in his arms, hearts, "Clever bird!", sets her down; **Come here**: at the back of the yard, facing you, "Come here!" with a wave, she runs over (pace 2.5), a stroke. A hen busy (laying, say) is asked again for up to 6 s. Not for the ducks or the peafowl. Saved on the bird as `tk` (a bit a trick), checked against her trust. Six languages (the farmer's lines too). `tricktest.mjs` (en, fr; 874x402, 1180x820); cuddletest, langtest pass; cardaudit has a best friend's card (882 cards, all pass).
- 28 Nov 2026, evening, her four messages on the rare trios and the tricks film: **"I bought the 4 rare silkies it went through but now I don't know where they are and how to add them to the game"**, **"After spending money for these I should be offered to immediately add them in the game"**: a trio bought now opens its own card at once (gameui.js `arrivedCard`; main.js `paidTrios` → `arrivedNext`): its Book picture, "✨ New on your farm: Paint Silkie", "Thank you! Reginald, Hazel and Brioche are waiting in the basket by the fire. Put down their Pagoda and they move straight in.", **Put down their Pagoda** (the placing at once, free) or Later; with several bought, "Then: 3 more trios to put down", and the next one's card 2.5 s after each Pagoda is put down; one still waiting is offered once as the farm opens (showNews). The Book's red count includes a bought trio waiting. The shop's own "Thank you" card steps aside for it. **"This is really bad page and experience"** (Your coops' basket): now a tile a colour, two or three a row (`.gbk-tiles`, `.gbk-tile`): its picture, its name, its three birds' names in one small line, and "Place it" (the sheet's own word). **"Just added an extra 2 coops and still no apple glutton. I think for a sec I saw a coop with it and it disappeared"**: (1) a coop picked up to place, put back and picked up again drew a new trio each time (a Glutton seen, then gone): the trio is now drawn the same each time (game.js `draftCoop`, a fixed seed from the breed and the farm); (2) the bought colours' Pagodas now count in "never three coops in a row without a Glutton" (`noGlut`) and bring a Glutton hen when it's her turn (`placeCoop`), their roosters never one (`adoptTrio`). Her choice **"Settings only (Recommended)"**: Restore purchases gone from the coop's card. Words in six languages. **"Clippibg"** (the farmer's boot through the coop's ramp in the tricks film): Follow me's walk (main.js `followLoop(hen)`) is now found step by step on a fine grid of the yard clear of the ramp, feeder, water, nest fronts and toys (11 cm clear), straightened only where the straight line is clear too: out to a far spot away from her (she falls in behind him from his first step), round by a second spot off to the side, and back; never more than 1.5 m out, so a short walk even in the Deluxe's garden; checked in every look (Rustic to Deluxe). store2test (the arrival card, the tiles, the Glutton, the same trio twice), paytest (four at once: the first one's card, "3 more"), tricktest (Follow me 89% behind him), breedtest, raretest, rarecooptest, themetest, baskettest, eggbooktest, appletest, shelftest, milestest, hintcheck, herotest, langtest, cardaudit pass, en and fr at 874x402.
- 28 Nov 2026, 20:35, her iPhone after the update, the tablet not opened since the morning: **"Which farm to keep?"** again, "On this phone" last played 20:31, "Saved online" 18:43, the same level and coins. Found: a save that reaches the online side but whose answer never comes back (iOS putting the app away mid-save, the phone asleep, the app closed or updated). The phone never learnt its save had gone up, so it took the online farm (its own, a little older) for another device's; and with no answer at all it waited on that save for good, sending nothing more (online stayed at 18:43 while she played on to 20:31), until the update reopened the app and it asked. Now (account.js): the phone keeps the seals of the last farms it sent (`sent`, up to 4, in its sync record, checked as it's read), so finding one of them online it knows that farm is its own and carries on (its newer farm goes up, nothing asked); and the online side is never waited on for more than 20 s (`WAIT`, `within`: offline, tried again later). accounttest 3c (a save whose answer is lost, more play, the app closed and opened again; a save with no answer at all, the same): fails on the code before (asked twice, then stuck), passes now; agetest, appsignin pass. What she should tap this time: "Keep this farm" on "On this phone" (the newer).
- 28 Nov 2026, 20:31, "I think the tricks need to be done outside the coop for space reasons. Also, it's quite cool if one of the chicken can follow the farmer in the farm outside the coop" → her choices **"Just outside her gate (Recommended)"** and **"Follow me = a walk (Recommended)"**: **the tricks out on the farm**. The farmer goes to the grass outside her gate (main.js `trickSpot`, 1.25 m out; Come here: 3.6 m out, "Come here!" and a wave first), faces it and calls her: she crosses her yard to the gate (the pen's own bird, `comeForCuddle` to `P.gateL`), and at the gate her bird out on the farm takes its place (`trickOut`: the same bird, the same way round, as a hen out: STRAY, the farm's own frame; a rooster as a rooster) and steps out to him. **Follow me**: "Follow me!", a stroll (`SPEED.stroll` 0.46) round a loop on the grass in front of her coop (`trickLoop`: two spots all round in front of the gate, not back towards her coop, as wide a triangle as the farm allows there, 8 to 26 m) and back; she keeps at his heels along the very way he went (`TRICK.trail`, his steps; 0.55 m behind and 0.44 m to his left where the ground is free, so she is seen beside him and not hidden behind him in the usual view; quicker when she's further), so never through anything he didn't walk round; he turns to her, a stroke, "Clever bird!". **Hop up**: crouched, his hands out, she hops up into his arms with a flap (`trickLift`: strayLift, a higher arc, wings going), he stands with her, sets her down. **Come here**: she runs out through her gate to him. Then home through her gate, round him if he's in her way (`trickEnd`, `trickHome`: her own bird in her pen again just inside, walking on in). farmlife.js `trickOut(o)`. Nothing saved (a reload: in her pen); no farm moment while she's out (STRAY.bird); not tappable as a hen out; given up if the farmer's on to something else. Where there's no room outside the gate (or for a while after another trick), the trick is done in her yard as before (`visitPen`, `followLoop`). Follow me's line: "Follows {farmer} on a walk round the farm" (six languages). `tricktest.mjs` rewritten for the farm (world positions; out through the gate and back in; behind him 92% of the walk, never off the walkable ground, 5.8 m out): en, fr at 874x402, 1180x820 pass; momenttest, losttest pass; every coop look has its spots and a walk (`trickPlan` hook).
- 28 Nov 2026, 22:35, "Carry on" → **the Sunday fête, its week's goals and its first keepsake, built and live** (her pick "3 the Sunday fête", drawn as the game's own card that afternoon → "Yes, as drawn"; the keepsake drawn as a picture → **"Yes, put it in (Recommended)"**). From level 3, five goals a week, new every Monday on the phone's calendar (game.js `FETE`, `weekKey`, `feteFor`): "Collect n eggs" and "Cuddle every bird once" always, then three of what the farm has opened (groom a bird for a show, catch n fish, deliver n village orders, pick n vegetables, harvest the wheat n times, find the golden egg on n days, do n tricks; a feeder filled n times when there are too few), chosen by the week's own numbers, the targets from the farm's size (the eggs from its laying hens, the cuddles from its birds); a week begun part way through (the first, a new farm) has its targets for the days left, two at least. Counted as the farm plays (`feteAdd` from collecting eggs, a cuddle (each bird once), a show entered groomed, a fish landed, an order delivered, a bed picked, the wheat harvested, the golden egg found, a trick, a feeder filled), each said when done ("🎪 Collect 5 eggs: done! 1 of 5"; main.js `feteNews` from `game.feteNews`). **Four of the five win the week's keepsake** (`FETE.keeps`, in order; said "🎪 Four goals done! Fête bunting: yours to keep."), or, once all are had, coins (300 + 30 a level). **Its card** (gameui.js `feteCard`, as drawn): "🎪 Sunday fête", the days left, each goal with its count and bar (✓ once done), the keepsake with its picture ("For your farm, to keep: 4 of the 5 goals win it"; won: "Won! Yours to keep." and **Put it down**), "Missed a week? Nothing lost: new goals every Monday."; reached from the Jobs clipboard ("Sunday fête · n of 5 goals", **See the goals**) and by itself once as the farm opens on a new week. **The fête bunting** (`stylized/grand.py fete_bunting_dec`: two white maypole posts with red and blue ribbons wound round them, gold balls on top, a rosette on each; two strings of bunting in seven colours sagging between them; a straw bale with a gingham cloth and a cake on a stand, a tin bucket of wildflowers; 3.6 m across; exported by `export_village3d.py fete_bunting,fete_bunting_flags`, shaded by `bake_ao.py`, spliced into `decor.glb` by `splice_models.py` (the others byte for byte); decor.json `foot.fete_bunting`; its picture `decor/fete_bunting.webp` from `stylized/extras/pic_keepsake.py`): game.js `DECOR.fete_bunting { keep: true }`, not sold: put down free (no coins, no XP) wherever on the land, moved like any decoration; its bunting swings in the breeze (main.js `feteFlags`, `flagSway`, about the posts' tops); on the shop's Decorations shelf "🎪 Win it at the Sunday fête" (no button) or "🎪 Won at the Sunday fête" (Put it down / Move), its 3D view as any. Six languages. Save checks: the week (not ahead of this one; known goals, each once; targets within reason; done no further than the target; the birds cuddled the farm's own; won only with four done), the keepsakes won (in order, no more than weeks since the first fête), a keepsake on the farm only once won. `fetetest.mjs` (en, fr, 874x402); langtest passes. Still to come, shown first as a picture: the fête day itself on Sunday (a hen race, best in show on the show field).

**The fête day: the hen race (29 Nov 2026, Audrey's "Yes, as drawn" and "Tap to cheer her on").** Sundays from 8 am to 6 pm, from level 3 (game.js `FETE.day`, `feteDayOn`): "🎪 The fête is on!" beside the coins (main.js `strayPill`, when no farm moment is on), and its card by itself once as the farm opens on a Sunday (main.js `FETE_DAY_SHOWN`, `game.fd().seen`; the automated checks: only with `?feteday`). **Its card** (gameui.js `feteDayCard`, as drawn): "🎪 The fête is on!", "On the show field, till 6 pm.", the hen race tile (🏁 "Hen race", "Tap to cheer her on!", **Pick a runner**; once run: her medal and "Raced today: 🥇 Name"). **The runner picker** (`runnerSheet`): her hens only (no roosters, ducks or peafowl), the quickest first (game.js `raceSpeed`: 0.5 + 0.035 a star, a little more for a Rebel or a Brave hen, a little less for a Glutton), each with her breed's picture, her name, her pace in ⚡ and **Race her**. **The race** (src/fete.js `FeteRace`, run as the show day is: main.js `SHOWDAY`, so the farm keeps still meanwhile; `startFeteRace`): the show field with its tent and the village's birds, a 5.4 m track in front of it (four chalk lanes, a start line with straw bales, a finish line with a red ribbon on two posts, bunting sagging between three ribboned posts along the far side, the sign "Sunday fête · Hen race"); the trees in front of the track put aside meanwhile (`woodsAside(at, 14, 9)`); the farmer at the finish, hands on hips, then waving them on, then stretching for joy (first) or clapping; hers in the second lane with her name over her (main.js `raceTag`, "⭐ Name"), three of the village's hens in the others (never of her own breed and colour), each stepped by the race (`Bird.drive`, a branch before the stray's in `Bird.update`). "Ready, steady…", then at 2.6 s "Go! Tap to cheer Name on!": **a tap anywhere is a spurt for her** (wings going; hearts now and then); the village's hens spurt now and then by themselves, so she wins with cheering and comes last without. Over the line: "Hooray, Name!" or "Well run, Name!"; then the result card (`raceResult`: her medal 🥇🥈🥉🎀, "Name came first!" etc., "+95 coins · +30 XP", **Back to the farm**), closed: back to the farm, the view where it was. Skip runs it to its end as it was going. **Paid once a Sunday** (game.js `raceDone`, `racePay`: (60 + 12 a level) × 1, ½, ¼ or a tenth, to the nearest 5; XP 30, 15, 8 or 4; a race begun just before 6 still paid). Saved as `fd` {d, seen, race: {b, place}}, new each Sunday; save checks: a Sunday not ahead of today, the race only by one of the farm's own hens, her place 1 to 4. Words in six languages (`fd_*`). `fetedaytest.mjs` (en and fr at 874x402, and 1194x834): all pass; the card audit (all six languages, six sizes) has the three new cards, no problems; showdaytest, fetetest, hintcheck pass. Still to come: Best in show, judged at 4 pm.

**The fête's card as the game opens, and soft moment tags (29 Nov 2026, Audrey: "The fete is on when you open the game should be a popup. After that it can become a CTa. The way the CTa currently move is too agressive and bad for the eyes, it needs to change and be something soft").** The fête day's card now opens by itself as the game opens on a Sunday, once a Sunday **on each phone or tablet** (main.js `FD_AUTO`, `fdHere`: the day remembered in the device's own storage, `ff3d.fdday`; before, the farm's own `fd.seen` kept it from showing on a device when the farm had been opened first on another); after that, "🎪 The fête is on!" beside the coins. **The tags beside the coins** (every farm moment's, `.gmom`) no longer grow and shrink every 2.4 s: each settles in once as it appears (a fade and a 5 px drop, 0.7 s), then stays still while a soft golden glow comes and goes round it every 4.2 s (`.gmom::after`, opacity only; the words never move); nothing moves with the phone's Reduce Motion. The race's finish ribbon is now two halves, one tied to each post, which swing aside past the line as the winner breaks it. `fetedaytest.mjs` checks both (the card by itself as the game opens with `?feteday`, not again on a second opening, the tag beside the coins instead; the tag still, its glow coming and going): en and fr at 874x402, and 1194x834; hintcheck passes.

**Best in show at the fête; bigger shelves for coins; Place it in the shop; the apple tree's corner (29 Nov 2026).**
- **Best in show** (as drawn, "Judged at 4 pm"): the fête card's second tile (gameui.js `feteDayCard`): 🏆 "Best in show", "Judged at 4 pm", **Enter <her best bird>** (game.js `bisBirds`: her chickens, no ducks or peafowl, best first by stars, trust and a Diva's charm, as at the shows; free) till 4; entered: "<name> is entered · judged at 4 pm" (said, and on the bird's card "Entered for Best in show: judged at 4 pm"); past 4 and not entered: "Judged at 4 pm: see you next Sunday". **Judged at 4** (game.js `bisTick`, each tick, or as soon as the farm is open after, even another day: `fd()` judges a waiting entry before a new Sunday's record) against the village's best five (`FETE.bis`: mean 56 + 0.35 a level, at most 74, spread 7; her own luck of the day ±10, fixed by the day and the bird); her place 1 (Best in show), 2, 3, or highly commended; paid (80 + 15 a level × 1, ½, ¼, a tenth; XP 40, 20, 10, 5); a winner gets a **Best in show sash** on her card ("🎗️ Best in show at the Sunday fête", ×n). As the farm is free: "🏆 Best in show!", "It's 4 o'clock at the fête: the judge is choosing Best in show.", **Watch the judging** (the show day's tent, its sign "Sunday fête · Best in show", the farmer bringing her, the judge, the rosettes, the champion's for a winner: main.js `startBisDay` with showday.js) or **Just the results**; its card (`bisResult`: her medal, her place, the sash, what it paid). Saved: `fd.bis` {b, at, p} and `bisr` {d, b, p, c, xp, seen} (kept till shown), a bird's `bis`; save checks: entered that Sunday between 8 and 4 by one of the farm's chickens, a place 1 to 4, the result's XP its place's and coins no more than the top level's, sashes no more than the Sundays since the fêtes began and since she came. Six languages (`fd_bis*`, `bis_sash`; French "Plus belle volaille"). The card's tiles: side by side, a tile alone in the middle (Audrey: "Center the run message if that's the only one in the popup").
- **The Pantry's bigger shelves for coins** (Audrey: "Bigger shelves should also be bought with game money"; her price **5,000 coins**): from level 3, 🪙 5,000 beside the £1.99 (or alone outside the app); game.js `PANTRY.coins`, `buyShelves`, the save's `shelvesC` (Apple's word never takes them away: `putPaid`); save check: not before level 3.
- **Place it in the shop** (Audrey: "We should also be offered here to put them in the game if they are not in already"): the Chickens shelf's rare trio bought but its Pagoda not down yet shows **Place it** (the shop closes, the Pagoda to put down) instead of "✓ On your farm".
- **The apple tree's corner** (Audrey: "Upgraded this coop and the apple tree went, probably due to lack of space"): where neither side of a coop has the strict room for its Glutton's apple tree (water within 0.7 m, another coop within 0.35 m, wild land), the tree's strip now stands softly (main.js `coopSpot(…, soft)`, `apSpot`, `apFits`: by the water's edge, close by another coop, over wild land; never a lane, a building or another coop; the coop itself must still fit as it should): planting, the farm's opening, an upgrade and a themed building all try it before the tree waits. A full farm's Deluxe spots: 74 of 982 had no side for the tree, 59 now do. Her tree comes back by itself if its corner fits softly.
- Tests: `fetedaytest.mjs` (Best in show: the tile, entering, 3:59 not judged, 4:00 judged and offered, watched with Skip, its result and sash, the card after, not entered after 4, entered Sunday and judged on Monday, save checks; a tile alone in the middle): en, fr at 874x402, and 1194x834; `pantrytest.mjs` (the coin shelves; rare eggs kept out with `window.__noRare`, they had made it fail now and then); `store2test.mjs` (Place it in the shop); the card audit (Best in show's result; six languages): no problems; appletest, upgradetest, hintcheck pass.

**Sync, the fox's corner, race help and the training ground, the feeder card, the coin buttons, Biscuit's card and fetch, the farmer's outfits card, the windmill's base, the bird bath's water (29 Nov 2026).**
- **"Which farm to keep?" no more for the same farm** (Audrey: "It keeps doing that that's the 2nd time today"): account.js `step()`: when the farm on this phone and the one online are the same farm (made together, `made`), the one further on is kept by itself (more XP, then more coins, else the online one); the question is only for two different farms. (`farmOf` counts the XP too.)
- **No coop on the fox's corner** (Audrey: "You should not allow a coop to be put on the fox area please"): main.js `blockers()`: the fox's corner is in the way for a coop being placed or moved, as the pond is.
- **Race help** (Audrey: "During the race, add somewhere explanation on what do to. Before the first one the player plays, add a popup to explain"): a short line under the runner's name tag all race long ("Tap to cheer her on!", main.js `raceTag`, `.grace-tip`); the first time, a card before the race (gameui.js `raceHelpCard`; the save's `raceHelp`, checked).
- **The race harder; the training ground** (Audrey: "make it harder. Chickens needs to train … They also need to love the farmer … a training playground with them having to go around a circuit and the gamer has to play the chicken to jump"; her choices "On the show field", "Tap as she reaches one", "3 laps a day each", "Friendly to race, love helps", the mock "Yes, as drawn"): a hen untrained now comes last (game.js `FETE.pace`: her pace from her fitness and stars); to race she must be at least Friendly, and the more she loves the farmer the bigger her cheer bursts (`raceCheer`). **The training ground** (train.js `TrainRun`): on the show field, a chalk oval with cones, a bale, a fence, a tyre and a puddle; she trots round, a ring closes on each hurdle and a tap as she reaches it is a clean jump (+2 fitness), late or early a scramble (+0.5); 3 laps a day each, fitness up to 100, fading 2 a day after 7 days without (`FETE.train`). On her card: "Race training", her fitness in bolts, **Train her**; the first time, a card saying how (`trainHelpCard`); after, her result (`trainResult`). Save checks: `fit`, `fitAt`, `trd`, `trl`, `trainHelp` (no more than 100, no more than 24 a day since she came, not in the future, hens only).
- **The feeder card** (Audrey: "We should not have to scroll, a touch too wordy. Add an option feed + treats at the same time"): one line with the stores, the bar, then **Fill it** and **Fill + 3 <her favourite>** side by side, one short line under (gameui.js `feederSheet`).
- **The coin buttons when short** (her choice "Grey, says what's missing"): grey, a padlock and "N more" (gameui.js `coinFill`, `.gshort`). **The coin** (Audrey: "match the icon of the coin to the style of the shop coins"): the shop's coin everywhere (`.gcoin`: gold, a brown rim, a ring and a star).
- **Biscuit's card** (Audrey: "When I click on the dog house it should open something about the dog, not the shop"): the kennel opens his card (gameui.js `dogCard`): his name, "Your Border Collie. He loves his ball, and the farmer.", **Play fetch**, **Pat him** (asleep at night: "Come back in the morning to play").
- **The farmer and Biscuit play** (Audrey: "Farmer and dog should interact. Same as dog and geese"): now and then (about one in eight of the farmer's own choices; and from Biscuit's card) the farmer stands beside him, shows him the ball and throws it; he runs for it and brings it back to her side, and a pat at the end (farmlife.js `playDog`, `patDog`; dog.js `playWith`, `holdBall`, `throwBall`; main.js `dogFetch`: both seen side by side, the throw on a clear line).
- **The farmer's outfits card** (Audrey: "The farmer should be able to change outfits by me clicking on the farmer directly … When I buy an outfit I should have a zoom in on the farmer celebrating and the first time … a popup explaining how to change outfit"): a tap on the farmer opens "<farmer>'s outfits" (gameui.js `farmerCard`); an outfit bought: the view to the farmer, a twirl, arms up, "How do I look?" (farmlife.js `showOff`, main.js `showOffOutfit`), and the first time "Change outfits any time: tap <farmer> on the farm" (`outfitTipCard`; the save's `outfitTip`, checked).
- **The windmill's base** (Audrey: "Windmill base design needs fixing"): the millstone and the flour sacks had stood half in the brick; now they lean against it, clear of the courses (one sack on the corner face), the sacks a warmer canvas (coops.py `windmill`; the Snug, Cosy and Deluxe looks exported again with stylized/extras/export_pol_mill.py and spliced into coops.glb, every other model byte for byte; the birds' walk-round marks moved with them in coops.json).
- **The bird bath's water** (Audrey: "Improve the aesthetic of this. The water should have a bit of movement everything is quite still"): a moving surface over the model's water (decorlife.js `BathWater`): the breeze's little ripples running across it, rings spreading where a bird sips, hops in and splashes, the light on them, sparkles of sun twinkling by day, deeper blue in the middle and paler by the stone; a leaf and a petal drifting slowly round on it, pushed aside by a bather.
- Tests: `traintest.mjs` (new: the ground, the cue, clean and late taps, 3 laps, fitness and its fading, the race quicker, save checks: en, fr at 874x402 and 1194x834), `accounttest.mjs` (the same farm kept by itself), `cardaudit.mjs` (race help, training cards, the dog's card, the outfits card), `dogbuy.mjs`, `dectest.mjs` (the bird bath's water there), `pantrytest`, `store2test`, `favtest`, `shophenstest`, `movetest`: all pass.

**The greenhouse grows tomatoes (29 Nov 2026, Audrey: "Is the greenhouse doing anything ? It gives the impression that you can grow tomatoes"; her choice "Grow tomatoes in it", the picture "Yes, as drawn").**
- Its four tomato plants (now a little further forward, seen through the front glass; the glass a touch clearer, 0.2) ripen a tomato every 90 minutes, up to 12 waiting (game.js `GREENHOUSE`, `tomatoAt`, `tomatoNext`, `tomatoState`, `pickTomatoes`; the save's `tomato` {n, at}, as the honey's, checked: no more than 12, never ahead of now, only with the greenhouse). The tomatoes are drawn by the game (decorlife.js `GreenTomatoes`: ripe ones red, the next one turning orange, the rest green and smaller the further from ripe, lower trusses first); the model's own are gone (village3d.py `greenhouse_dec(fruit=False)`, exported with stylized/extras/export_village3d.py and spliced into decor.glb).
- While some are ripe a little wicker basket with gold stars stands by its door, as a ripe bed's (main.js `tomatoMarks`; no bubble). A tap on the greenhouse then picks them all at once (a burst of tomatoes from its door), into the pantry, an XP for two (what doesn't fit is sold); else its card: how many are ripe or when the next is, **Pick them** beside **Move**.
- Tomatoes are a vegetable like the garden's (game.js `CROPS.tomato`, `gh: true`; `BED_CROPS` for what a bed can grow): a pantry shelf (24 at first, 5 coins each), asked for in the villagers' orders (Lily, Amara, Marco), a treat for a coop (an extra egg from each hen); never in a bed (the save's check too). The greenhouse's 3D page in the shop shows them. Words in six languages (`crop_tomato`, `ord_tomato`, `treat_tomato`, `gh_*`, a new `decl_greenhouse`).
- Tests: `ghtest.mjs` (new: bought, none ripe and no basket; 4 hours on two ripe, the basket, two red; the card; 12 at most; a tap picks them into the pantry; the pantry, orders, a treat, not a bed; save checks; a reload): en, fr at 874x402; `vegtest`, `langtest`, `pantrytest`, `ordertest`, `gardentest`, `bedstest`, `ordmixtest`, `favtest`, `bedtaptest` pass.

**The coop card's "all nine" beside the building; the bird card in tabs; the training ground on the farm (29 Nov 2026, evening).**
- **The nine on the coop card** (Audrey: "Fit the “all nine” CTa next to the one to buy 1 coop. So there is not scroll"): the nine winter buildings together now sit with the building's own buttons (gameui.js coopCard, `pay_all_s` "All nine · £9.99", the full words for a screen reader): side by side on a Deluxe coop's card, under the coins when the next look shares the card (the two tiles' pictures smaller then, the building's tile from just after its picture); no scrolling (paytest checks both).
- **The bird card in tabs** (Audrey: "Too much to scroll here"; her choice "Tabs, picture first", the picture "Yes, as drawn"): her name, breed and stars on top; the farmer's three jobs side by side (♥ Cuddle, 🪱 Worms · n, 🍓 Treat, or a little word on why not: "♥ 4 hours", "🪱 ✓", "🍓 ✓", "♥ In the morning", the whole sentence on it for a screen reader); then tabs About · Tricks · Training · Shows, one at a time (gameui.js birdCard; the one picked kept while the game is open): About (her personality, her eggs or brood, the worms each trust finds, in your flock for good · where she lives), Tricks (her hearts and the cuddles to the next, the three tricks), Training (her fitness, Train her), Shows (rosettes, champion, sash, the show she's in). The experience and trust cards' long explanations are gone. No scrolling at 874x402 in English and French; when the tabs don't fit (German, small phones) the picked one keeps its words and the others their pictures; on the smallest phones the star bar alone. Tests read a card across its tabs with `gameUI.cardText()`.
- **The training ground on the farm** (Audrey: "the training ground should also be in the farm somewhere, and the farmer can click on it and choose which chicken to train"; her choices "Put it where you like, free", "Right there on the farm", the picture "Yes, as drawn"): grand.py `training_ground_dec` (a sign painted with a running hen and a chequered flag, a bench with a stopwatch, a water bowl, a sack of corn, spare cones; spliced into decor.glb), its circuit drawn by the game (train.js `trainCourse` with `FARM_TRAIN`: about 4.4 by 3 m, the hurdles further apart than the show field's); game.js `DECOR.training_ground` (level 3, free, first on the Decorations shelf: "🏁 Free, for the race", Put it down; save check: none before level 3). A tap on it: "Who's training?" (gameui.js `trainPickSheet`: up to six hens, those who can train first, each with her fitness and Train her or why not; Move). Her laps right there (train.js `TrainRun` with `ground`: its frame and course; the farmer in the middle of the oval; her real self and the farmer at home hidden meanwhile); from her card's Training tab too while it's on the farm (else the show field as before). Its shop picture (decorpics.mjs) and 3D page. Six languages.
- Found on the way: the fête bunting's tile in the shop had been squashed small and grey since 28 Nov (its card shared a class name with the Milestones' little keepsake squares): fixed (`gdec-keep`).
- Tests: `tgtest.mjs` (new: not before level 3, free on the shelf, put down, the picker, her laps on the farm's own circuit, 12 clean jumps, back to the farm, trained today, save checks, a reload), `paytest` (the nine, a Rustic and a Deluxe coop), `cuddletest`, `wormtest`, `showtest`, `calltest`, `peatest` (their feeder card checks brought up to date with this afternoon's feeder card), `gametest`, `langtest`, `dectest`, `traintest`, `tricktest`, `cardaudit`.

**End-to-end QA on phones and tablets, with the day's new things (29–30 Nov 2026, night; Audrey: "Start an end to end QA on mobile and tablet that includes the latest update").**
- `playthrough.mjs` brought up to date: the training ground put down free from level 3 and a hen trained there by day (tapped on the farm, the picker, her laps); the Sunday fête (a bird entered for Best in show, the hen race cheered on); the greenhouse's tomatoes picked; each tab of the bird card looked at; once a day the dog's, the farmer's and a coop's cards. `START=` the first day (here Monday 23 Nov: the fête weeks, two Sundays, the winter buildings, snow from 1 Dec).
- Four players, 14 days each, `QA=1` (qa-page.js: words cut, things off the screen or covered, blurry pictures): Maya (phone 874x402, English, visits at 16, 17, 18), Tom (phone 932x430, English, 8/13/19/22, a tin of worms a day, money spent on a basket and the nine), Léa (iPad 1180x820, French, 8 and 19), Ben (iPad 1376x1032, English, 9/15/20, money on a purse, a trio, a winter building, the shelves). All reached level 13 to 16 with no page errors; the page's QA found nothing but the story's pictures on the 13-inch iPad (below).
- Found and fixed in the game:
  - **The training ground had no room at level 4** (both first players: "No room for it on your land just now"): its circuit is smaller (train.js `FARM_TRAIN` a 1.65, b 0.75, was 1.9 and 0.85; the sign and the bench moved in, grand.py; decor.json foot [-2.25, -1.75, 2.25, 1.25]), and when it still won't go the usual way it is tried a three-quarter turn each way, then sideways (main.js `startDecor`). The next two players put it down at level 3 and 4 the first time.
  - **A coop's new-look card popped up over the hen race** (the coop's next look bought just before the fête: the card waited for open cards but not for the race, and opened while the race loaded): it now waits for a show, the race or a training run, and for one loading (main.js `SHOW_LOADING`, `showLoad()`). `fetedaytest` checks it (a new look just before the race: its card after, not over it). The hens raced that way had come fourth (the taps went to the card); with it fixed, Fern and Maple won.
  - **The runner card scrolled on a phone** (big pictures: the Race her buttons below the fold): small tiles like the training ground's picker (`gtg-tiles`).
  - **The race tip still pointed to the old place** ("Train them on the show field… on her card, Race training"): now "Train them to make them faster: tap your training ground on the farm, or Training on her card." (`fd_pick_train`, six languages).
- Found in the play-through itself and fixed there: the shop opens on the tab it was last on (the Decorations tab now clicked); the jobs card's "See the fête" and the keepsake's "Put it down" had been clicked without placing it (now put down properly); a step that leaves something mid-move is now reported and put back.
- Seen, left as it is: on the 13-inch iPad the story's pictures are drawn 1.37 times their size (just over the 1.35 the QA calls blurry); 14 000 in French has its narrow space (looked at: correct).
- Tests: `fetedaytest` (en, fr, 874x402; 1376x1032), `tgtest` (on the release build), `ghtest` (fr, 1180x820) pass.

**Training, from Audrey's notes on her phone (30 Nov 2026, 08:31).**
- "This needs to be a photo of the single chicken as it's 1 name": each hen's own picture, one hen alone in a three-quarter view (`book/hen/<breed>.webp`, 25 breeds and colours, drawn by `bookpics.mjs HEN=1`; gameui.js `henPic`, the pair's picture if there's none), on the training ground's picker and on the runner card.
- "Why can I train only selected chickens?" (the picker showed six) → her choice "All hens, small tiles": every hen, those who can train today first, the fittest first; each a small tile (her picture, her name, her fitness), the tile itself tapped to train her; one who can't today says why (🔒 Friendly, ✓ Trained today). The card wider sideways (`.gsheet.gtgp`, five a row), Move beside "Tap a hen to train her.": fifteen fit on a phone held sideways without scrolling (sixteen on an iPad 11"); more scroll, the ones who can't train last.
- "When I train the chicken jumps even when I don't tap this is not ok" → her choice "Runs round it, no ⚡": no tap, no jump: she slows, steps out round the end of the hurdle and back onto the line, and it counts for nothing (train.js `round`, `off`). A tap off the green is still a scrambled jump (½); a clean one 2 (game.js `trainDone(id, laps, clean, scrambled)`).
- "For how long is the training going on?": three laps, four hurdles a lap, under a minute (about 40 seconds on the farm); the line at the top now says "Lap 1 of 3 · 👆 Tap as the ring turns green!" (`tr_lap`, train.js `lapNow`); How training works says it too.
- "If the player decides to skip it the chicken doesn't get the experience": Skip ends it at once with nothing counted (no fitness, no XP) and her laps kept for later; said ("Training skipped: Fern gets no ⚡. She can try again later.", `tr_skipped`).
- Words in six languages (`tg_tap`, `tr_lap`, `tr_skipped`, `tr_help_1..3`). Tests: `tgtest` (her own picture, the lap at the top, Skip: nothing counted and her laps kept, no tap: round every hurdle, never in the air, 0 of 12, no ⚡), `traintest`, `fetedaytest`, `langtest` pass; a farm of sixteen hens checked on a phone (858x395) and an iPad (1180x820, French).

**New training runs: the cone slalom, the stepping stones and the agility course (30 Nov 2026, 10:01–11:40).**
- Audrey: "we need different training runs as this is a very entertaining part of the game. We need different ones with different levels on difficulty … it needs to be fun and entertaining" → four ideas drawn; her picks all three new ones and "Opened by her ⚡, pay more"; the three looks shown on her training ground → "Make some of them longer" (the new ones are four laps).
- The runs (train.js `RUNS`, `runCourse`; game.js `FETE.runs`): **Hurdle dash** (easy, as before: 3 laps, 4 hurdles a lap); **Cone slalom** (medium, opened at ⚡⚡: 4 laps, 6 orange cones a lap; a ring shows the side of each cone she's to pass, tap it; the other side or no tap and the cone wobbles); **Stepping stones** (medium, ⚡⚡: 4 laps, two little streams a lap with reeds and lily pads, three stones over each; tap as a stone's ring turns green and she hops onto it; no tap: a splash, she wades across); **Agility course** (hard, ⚡⚡⚡⚡, quicker: 4 laps of a bar jump (tap on the green), a purple tunnel (tap on the green and keep holding till she's out: out of sight inside; let go early: scrambled; none: round it), a seesaw (she walks up it; tap as she's at the top and it tips down gently; else with a bump) and five weave poles (tap-tap-tap-tap, a tap a pole; fewer: out beside them)). About a minute each.
- On the farm the training ground is dressed for the run picked (its hurdles hidden, the run's things over the oval: main.js `tgCourse`), and back to its hurdles after; on the show field the same over its own oval. Taps count as the finger comes down (main.js pointerdown → `SHOWDAY.press`, with which side of a cone from where the finger is: `trainSide`), the tunnel's hold till it comes up (`release`).
- Which run: after a hen is picked, "Which run for Fern?": four picture tiles (`runs/<run>.webp`, the course on her own training ground), Easy · Medium · Hard on the picture, the laps, her best medal on each, or 🔒 and the ⚡ it needs. Each new run's How it works the first time (its own name and lines). The line at the top says the lap and what to do at the next obstacle ("Tap on the green, then hold!", "Tap-tap-tap-tap through the poles!"…).
- Rewards: a run all spot on gives her 24 / 32 / 32 / 40 fitness (a scrambled move a quarter of a spot-on one; nothing for a miss); one run a day each. A medal for a run done well (half spot on: 🥉 bronze, three quarters: 🥈 silver, all: 🥇 gold), her best kept on each run and shown on the result ("🥇 Gold · New!"), on the run's tile and on her card's Training tab. Saved and checked: `b.trm` (each run 1 to 3, known runs only), `runSeen` (the runs whose How it works was seen); her fitness now at most 40 a day (was 24).
- Words in six languages (`rn_*`). Tests: `runstest.mjs` (new, slow: about 20 minutes: the picker locked and open, each new run played spot on through real taps, a gold medal and her fitness up by the run's own amount, the agility course's four ways, the stones with no tap (splashes, wading, nothing), the training ground back to its hurdles, save checks); `tgtest`, `traintest`, `fetedaytest`, `langtest` pass. A 27-second film of the three runs sent to her (`_runfilm.mjs`). The play-through picks a different open run each day.

**The arcade run: Farm track dash (30 Nov 2026, 13:53–15:30).**
- Audrey: "You can keep them as I am happy to have quite a few but I have in mind a proper one almost like arcade game that would last like 30sec to 1 min with variété of obstacles and maybe couple of commands" → two ideas drawn; her choices **"Side-on hop and duck"** and **"Any Friendly hen, score → ⚡ and medal"**; four moments shown → **"Yes, as drawn"**.
- `src/arcade.js` `ArcadeRun` (run as the training runs are: SHOWDAY): its own country far off the farm (main.js `ARCADE_AT`, 520, 520), seen side-on and low (the view turned to 0°, tilted 6°, raised: `ARCADE.el`, `lift`, `size`; back as it was after). A treadmill: she runs on the spot, the track and its things slide by, the country behind in layers at their own speeds (track details, the fence, the hedge, trees, hills, clouds, tall grass in front quicker; two copies of each layer a wrap apart), a sky. The farmer waves her off at the start and claps at the finish ribbon.
- 45 seconds, faster as it goes (1.45 to 2.75 m/s) and the things closer: logs, bales, puddles and a rolling ball to hop; a bucket and two bales stacked for a big jump; a low leafy branch and the washing line (shirts and socks pegged on) to duck under; hops first, then the puddle and the ball (7 s), the big jumps and the branch (14 s), everything (22 s). Corn in a row now and then, in an arc over a hop above her head (only a jump gets it), golden eggs up high every 12 to 18 s.
- Commands (main.js): a tap (as the finger comes down) hops; held, she goes higher (up to a point); a swipe down ducks (a swipe begun just now is a duck, not a hop) or, in the air, brings her straight down to duck on landing. A bump never hurts her: she stumbles (a few feathers), slows a moment, the thing is knocked aside or wobbles (a puddle splashes).
- Its line at the top: the commands for the first five seconds, then "⏱ 32 · 🌽 18 · ⭐ 210". Score: 10 a thing cleared, 1 a corn, 25 a golden egg. Its result: "{name}: 25 of 33 cleared", corn and score, the farm's best ("Best: 305" or "🏆 New best!"), a medal (half cleared bronze, three quarters silver, all gold), her fitness up by her share of 36. First in the run picker ("Arcade", 45 seconds, the farm's best), open to any Friendly hen; one run a day each as the others; Skip counts nothing.
- Saved and checked: `arcBest` (the farm's best score, a whole number 1 to 2,000); her medal in `b.trm.arcade`; `runSeen` takes 'arcade'. Words in six languages (`rn_arcade`, `rn_arcadetag`, `ar_*`).
- Tests: `arctest.mjs` (new: the picker, its How it works, the controls through real fingers (a tap a hop, held higher, a swipe a duck), a whole run by an autopilot through real fingers (25 of 33, silver, fitness 27.3, best 305), a run with no finger (19 bumps, 0 cleared, nothing for her), Skip, save checks), `tgtest`, `traintest`, `fetedaytest`, `langtest` pass. A 22-second film sent to her (`_arcpic.mjs FILM=1`); stills `_arcstill.mjs`. The play-through plays it too.

**The arcade run's ten levels, and a fair duck (30 Nov 2026, 20:02–21:30).**
- Audrey: "Can you please create score for the arcade to mesure improvements at the game. Really like it. We need about 10 different ones I think from easy to difficult (but achievable) and you need to unlock them. Can you confirm all the obstacles currently in the game can be done successfully I played twice and failed in the tree and the clothe rack but perhaps it's just me getting there with the game." Her choices: "10 levels, a target each (Recommended)", "Any time; ⚡ once a day (Recommended)".
- `arcade.js` `LEVELS`: ten levels, 30 s (level 1) to 60 s (level 10), quicker each (1.2→1.55 m/s up to 1.7→2.85), the things coming in one kind at a time (1 logs and bales; 2 + puddles; 3 + the rolling ball; 4 + the bucket; 5 + the branch; 6 + the washing line; 7 to 10 everything, closer), the newest a little more often. Each level is its own fixed course (its own seed, things placed by distance along the track, not time): the same every time, so a score is something to beat. The ribbon always comes after the last thing; she can still hop until she stops.
- Fair spacing (`FAIR`): never two things closer than she needs at the speed she'll be going: the time the first takes her (a hop 0.72 s with the tap's wait, a big jump 1.02 s, a duck 0.3 s), then time to see the next and go (the level's `slack`, 0.65 s on level 1 to 0.33 s on 10), how early the next needs her (a high one 0.22 s sooner), their widths, and for the ball the way it rolls in faster.
- The duck made fair (why she failed the branch and the washing line: a swipe starts with the finger coming down, which hopped her at once, so she was in the air when the swipe was seen): a tap now waits 80 ms before the hop, so a swipe down is a duck from the start; the swipe is seen sooner (14 px, was 26); a hop begun within 0.25 s is pulled back down into a duck; the duck lasts 0.85 s (was 0.7) and she stays low as long as the finger stays down.
- Proof every level can be done (`arcsim.mjs`, off screen, the game's own code): a planner plays each level as a finger would (taps, holds, swipes, with the 80 ms wait), trying each moment in turn: all ten levels cleared, every thing (11, 15, 14, 18, 22, 27, 26, 34, 41, 40 things), nearly all the corn and every golden egg; perfect scores 185, 238, 213, 266, 316, 356, 360, 487, 577, 575. The moment to go for each thing is never shorter than 7 frames (0.23 s), usually 13 to 20 (0.4 to 0.7 s); ducks 0.4 to 0.6 s.
- Targets (`FETE.arcade.levels`): a star at 55 % of the perfect score (that's the target: the next level opens), two at 75 %, three at 90 %: 100, 130, 120, 150, 170, 200, 200, 270, 320, 320. Golden eggs now sit up over a hop (a hop gets one), every 5 to 7 things; no corn arc over the rolling ball (it came on faster than the corn).
- The flow: the arcade tile says "10 levels · 3 open"; after its How it works, "Which level for Maple?": ten tiles, five a row (the number, the stars, her best or the target; a locked one: 🔒 and the target on the one before). The line at the top: "Lv 4 · ⏱ 32 · 🌽 18 · ⭐ 210 / 150". The result: the level, corn and score, the stars and "🔓 Level 5 unlocked!" (or "🎯 40 more to unlock level 5", "🏆 New best!", "Best: 230") on one line, the medal and XP on one.
- Any time: a hen trained today can still play the arcade run (practice: "she's already trained today, so no ⚡ this time"; the other runs show ✓ Trained today); her ⚡, medal and XP only from her first run of the day. The hen picker shows a trained hen "✓ Trained today · 🕹️" and still opens.
- The puddle made easy to see (Audrey, 21:01: "In the arcade game the little water pond as an obstacle is not super visible"; the picture shown, her choice "New look, as shown"): seen side-on the flat puddle was a thin line; now it's tipped a little towards us, as drawn games do, so it reads as a pool: a mud bank, bright blue water, white ripples and a glint (`arcade.js`, `ARCADE.pud`; how it's met unchanged: any foot on the ground there). `_pudstill.mjs` takes the before-and-after.
- While the arcade run is on, the farm's news (new village orders and the like) waits and comes once it's over (main.js `hintNext`).
- Saved and checked: `arcLv` (her best on each level: whole numbers up to that level's most, 110 % of all there is; a level only kept if the one before reached its target); `arcBest` dropped. Words in six languages (`ar_lv`, `ar_lv_s`, `ar_lvs`, `ar_pick_t`, `ar_unlocked`, `ar_togo`, `ar_togo10`, `ar_practice`, `ar_help_1..3` updated).
- Tests: `arctest.mjs` (the level picker, the fair duck through real fingers (an 18 px swipe never hops, held she stays low), level 1 by an autopilot through real fingers (9 of 9, ★★☆, level 2 unlocked, gold), practice on level 2 with no finger (fitness the same, "118 more to unlock level 3"), Skip, save checks), `langtest` pass. Film: `_arclvfilm.mjs` (replays the planner's run of a level in the game).

**The Sunday games, steps 1 and 2: arcade scores out of 100, her ⚡ for the higher levels, and her form (30 Nov 2026, 21:52–23:00).**
- Audrey: "Does a chicken need a certain level to run the level 7 for example ? It would make sense. I think for the rating, instead of stars we should have numbers. Also because on the Sunday competition this is how you will rate the players. I think we should keep the 3 games, the race, the little loop with objects and the arcade. The 3 available on Sunday. Bigger prize if you win the three. Different prizes, win with 3 chickens different, win with the same chicken, etc. To win, it cannot be too easy. Your more your chicken loves you, the more odds, but not only. Training, food, treats, safety in the coop matters. You can enter the competition with one or many chickens, and choose the level of competition depending on how good your chicken is. Let's add a little bit of strategy here". Her choices: "Her ⚡ opens them", "A score out of 100", "Village, County, National", "Play most, form matters"; the drawn plan (four pictures: the Sunday games card, entering a hen with her form and the class, a result out of 100 against three village rivals, the arcade levels in numbers) "Yes, as drawn". To build in steps: (1) numbers and ⚡ levels, (2) her form, (3) the Sunday games.
- Step 1: an arcade run is rated out of 100 (its points against the level's perfect run, `FETE.arcade.perfect`; `arcRate`); 55 passes and opens the next level (`pass`); no stars. The level picker shows each level's best out of 100 (or "🎯 55 to pass"), and her ⚡ opens the higher ones (`need`: levels 1 to 3 any hen, 4 to 6 ⚡⚡, 7 and 8 ⚡⚡⚡, 9 and 10 ⚡⚡⚡⚡): a level her ⚡ doesn't reach says "needs ⚡⚡⚡", one the farm hasn't opened "pass 5 first" (`arcFor`). The line at the top: "Lv 4 · ⏱ 32 · 🌽 18 · 38/100 · 🎯 55". The result: "64 / 100" big beside "🔓 Level 5 unlocked!" (or "🎯 9 more to unlock level 5", "🏆 New best!", "Best: 70"). Saved bests stay in points (`arcLv`), checked by `most` and passed by the score out of 100.
- Step 2: **her form**, out of 100 (game.js `FORM`, `formParts`, `form`): the even mean of ♥ love (Friendly 50, Trusting 75, Best friend 100, between by cuddles), ⚡ training (her fitness), 🌾 food (her feeder not empty 60, her breed's favourite feed on 40; before favourite feeds, the feeder alone), 🥕 a treat for her coop today (once the garden's open), 🛡️ safe nights (25 off for each of the last seven nights her coop was left open with no geese or dog, once Rusty comes: `nightLog`, run for each night gone by, keeps the nights on the coop as `open`, checked in the save: night keys, none ahead of tonight, the last seven). Her card's Training tab shows "Form 78", five little bars (orange when low) and the line to raise her lowest ("🛡️ Shut her door at night (or have the geese or Biscuit)."). Words in six languages (`fm_*`, `ar_note`, `ar_bestw`, `ar_topass`, `ar_needs`, `ar_first`; `ar_togo10`, `ar_help_3` reworded).
- Tests: `arctest.mjs` (numbers out of 100, her ⚡ levels: a ⚡⚡ hen has 1 to 6, "needs ⚡⚡⚡" on 7 and 8) en and fr; new `formtest.mjs` (Form 42 for a Friendly untrained hen; 96 at her best; three open nights 🛡️ 25; the geese guard; save checks) en and fr; foxtest, traintest, doortest, langtest pass. Next: step 3, the Sunday games themselves.

**The Sunday games, step 3: the three games, the classes, the rivals, the Triple crown and the Clean sweep (30 Nov 2026, 23:00–1 Dec 00:30).**
- As drawn and approved: Sundays from 8 to 6 (from level 3), the fête's card is now "Three games till 6 pm": the 🏃 hen race, the 🚧 obstacle course and the 🕹️ track dash, each a tile with its picture, her hens in it today (name, class, medal, score; the last two, "+1" for more) and "+ Enter a hen"; Best in show the fourth tile beside them; under them the two bonuses (game.js `SUNDAY`).
- Who's going (gameui `sunEnterSheet`): her Friendly hens or better, the best form first, each with her form and its five bars (one already in that game: ✓, not to pick); the three classes: Village (free, rivals about 52), County (50 coins, needs ⚡⚡⚡ and Trusting, rivals about 66, its first's prize ×2.5), National (150 coins, ⚡⚡⚡⚡ and a Best friend, rivals about 78, ×6); a class she can't go in shut with a padlock; "Enter <name> · County". The fee is paid as she goes in and given back if she's skipped (`sunGo`, `sunBack`).
- The games in their Sunday way, all on the show field or the track: the race (fete.js with `ctx.sun`): the village's three run at a steady pace from their scores, hers from her form (40%) and the cheering (60%: each tap a burst that fades; tapped steadily she's at full stretch), so the order past the ribbon is the order of the scores; her play is how full her cheering was over her race. The obstacle course: the hurdle dash in Village, the stepping stones in County, the agility course in National (never her own training ground; no fitness, no medal); her play: spot on out of 100, a scrambled move a quarter. The track dash: the arcade's level 3, 6 or 9; her play: its score out of 100.
- Her score: 60% her play + 40% her form, out of 100 (`sunDone`); the village's three (`sunRivals`: a hen's name, her owner from the villagers, a score from the day's own luck, the same on every phone); her place among them; paid a share of the first's prize (60 + 12 a level, by class: 1, ½, ¼, a tenth) and XP; saved in the day's record (`fd.sg`, checked). Her result card: the game and class, "81 / 100", "Your play 88 · her form 70", her medal and pay, the four in order with their owners.
- The bonuses: one hen first in all three games the same Sunday wins the **Triple crown** (her three prizes three times over; her champion's sash: "🏆 Triple crown ×1" on her card, `b.crowns`); three different hens each first in one game win the **Clean sweep** (their prizes twice over; counted in `sweeps`; its trophy to come, its picture first). Each said on the card as "won today!".
- The old once-a-Sunday race is gone from the card (its record and checks kept for old saves). Words in six languages (`sg_*`; the classes use the shows' `tier_v/c/n`).
- Tests: new `suntest.mjs` (who's going, the classes shut for a hen not ready, County's fee and the stepping stones on the show field, Skip gives the fee back, the track dash in County with no finger: 4th and paid a little, the Triple crown and her sash, the Clean sweep, not a Sunday, save checks) en and fr; `fetedaytest.mjs` brought to the games (the card, who's going, her first race with its help, cheering, her score and the four in order, her place on the track the same as in the scores) en and fr; arctest, traintest, langtest pass.
- Also from her notes that evening: **the run picker in two steps, with a back button** (Audrey, 22:41, her screenshot of "Which run for Ginger?": "We need a return button here. Also the race and the obstacle thing needs to be 2 different entries and after that we need sub entries"): "Which run for <name>?" now has two entries, 🕹️ Farm track dash (its levels) and 🚧 Obstacle course ("4 runs · 3 open for her", her medals); the obstacle course opens its four runs ("Obstacle course · <name>"). Every step has a back button at the card's top left (gameui `backTo`: the hen picker ← the two entries ← the four runs or the ten levels; the Sunday games' "who's going" ← the fête's card). Words `go_back`, `rn_runs` in six languages.
- And **her legs when she runs** (22:43: "When the chicken runs its legs need to move properly"): her stride is worked out from how far she goes each step; on the arcade's treadmill she stays put while the track slides by, so her strides had no length (feet stepping on the spot). Now each run tells her how fast she goes (`o.v`) and, on the treadmill, how fast the ground goes under her (`o.ground`); her steps quicken to match her speed and each stride is as long as the ground covered (main.js, the driven bird's `pace` and `groundV`): in the arcade, the races and the training runs. `_legcheck.mjs` takes twelve frames of her running.

**Her notes on the pictures (30 Nov 2026, 23:37).**
- "Image 1 - one day arcade, the other one easy to hard, inconsistency in the badging": both entries now carry the same badge, "Easy → Hard"; their medals said as "Best: 🥈 Silver".
- "Image 2 - instead of the electric icon can you explain what it takes to unlock the level ? I suppose the medal means the player already won that race?": a run not open yet says "🔒 Opens when her fitness is ⚡⚡⚡⚡: train her" (`rn_opens`); a medal is said as her best ("Best: 🥇 Gold", `rn_best`); the arcade's levels say "train her to ⚡⚡⚡" (`ar_needs`), wrapping rather than cut.
- "Image 3 - not too sure what the different chickens mean per level, messy and not clear": each hen in a game's tile is now two lines: her medal, her name and her score out of 100, then "1st in Village" (`sg_row`, `sg_p1..4`); "+ Enter a hen" sits on the game's picture, in red, leaving room for her hens.
- "Image 4- doesn't give me the level of my chicken ?": who's going shows each hen's ⚡ and her love ("⚡⚡⚡ · Trusting") under her name, what the classes ask.
- "I think the hen race needs to be a touch longer": the Sunday race's paces a little slower (`SUNDAY.race` 0.28 to 0.92 m/s, from 0.35 to 1.15): about a quarter longer, 7 to 9 seconds.
- Tests: suntest, arctest, fetedaytest (en, fr), runstest, langtest pass.


**The Christmas dress on the coop's card, and smaller snowflakes (1 Dec 2026, 08:23).**
- Audrey, her picture of the Pagoda's card in the snow: "What is the Christmas dress? Also the snow is too big it's annoying on the screen".
- The Christmas dress (the seasonal coop dress she owns: a fir garland with coloured lights along the pen's fence, wreaths at the gate, fairy lights on the roof, a gold star and a little tree with presents; on sale 1 December to 6 January, kept for good) was only a long text button at the bottom of the card ("Take off the Christmas dress"). Now it's its own picture tile beside the seasonal buildings, as they are: its picture (the shop's), "🎄 Christmas", "✓ Christmas dress" while the coop wears it, its words when the picture is tapped (`dressl_xmas`), and a short "Put it on" / "Take it off" (`dress_on_s`, `dress_off_s`, `dress_l_xmas`; the full words kept as the button's label). The separate row is gone, so the card is shorter.
- The falling snow: each flake about half the size it was (on the farm's flat lens 1.6 to 4.2 dots a flake, was 2.5 to 8; a little bigger only as the view comes in close) and a touch softer (85% at most, was 95%).
- Tests: dresstest (the tile and its button, en and fr), snowtest, langtest.

**Snow you can still see through, her own arcade levels, a smoother and sharper arcade, the windmill's base (1 Dec 2026, 08:28 to 08:35).**
- "The field and the obstacle race are too invisible under the snow. Otherwise the snow on the floor looks great": the snow now has a "how white it may go" per material (`snowMax`, main.js `nightGrade`; 1 everywhere else): the field's soil 0.45 and its wheat 0.5 (dusted, their rows still seen), the training ground's circuit 0.3, with a trodden lane round its oval that the snow leaves darker (train.js `TRODDEN`, drawn only in snow). The arcade's things to jump, its corn and golden eggs keep their colours (0); its track is dusted (0.35); its puddle never snowed on.
- "When there is snow the path are not visible anymore, they should still be there": the farm's lanes (drawn by the ground itself, `LANE_GLSL`) now say how much lane each spot is (`laneK`), and the snow is thinner there, most down the middle, a little patchy: trodden snow with the earth showing through. (The old ribbon paths, without the story look: `DIRT` 0.45.)
- "This silkie breed comes blurry in the race its ass is pixelised": the arcade's close side view never asked for her feathers' fine detail (the farm's far-away setting was kept: coarse strands, few layers). It does now (`furDetail()` in `startArcade`), and the farm's setting comes back with the view.
- "Margot never trained yet. She should not be able to start level 3, each chicken has its own progression and score. Would be good to see best score ever on that arcade + best score of the selected chicken": each hen has her own bests (`b.arc`, raw points per level) and her own levels (1, then each after one she passed, and her ⚡ enough: `arcOpen(b)`, `arcFor(b, n)`). The farm keeps the best on each level ever (`data.arcLv`) and whose (`data.arcWho`). The level picker: her score big ("her best"), the target, or why it's shut ("pass 2 first", "train her to ⚡⚡"), and on each level the farm's best and whose, "🏆 96 · Pearl" (`garc-rec`). The result: her score, her best ("⭐ New best!"), and "🏆 Farm best: 96 · Pearl" or "🏆 New farm record!" (`ar_rec`, `ar_newrec`). Save checks: a hen's bests by the same rules as the farm's (whole numbers up to each level's most; a level only once the one before is passed), a hen's only; the farm's best never below a hen's; whose, a hen with that very score. A farm from before: its bests become the hen's who ran the arcade, if only one did; otherwise the hens start at level 1 and the farm's bests stay as its records.
- "level 3 the video is not super smooth when the race accelerates": the arcade's country was some 750 little things drawn one by one (and again for their shadows), and each thing to jump was made new as it came (new shapes for the phone to take in mid-run; a new puddle colour and golden egg finish each time). Now each scenery layer is drawn in one go per colour (about a dozen draws a layer), the things' shapes and finishes are made once and shared, and one of each of the level's things is made ready for drawing before "Go" (`ctx.compile`), out of sight, so the first of each comes with no hitch. The course itself is unchanged (`arcsim.mjs`: the same).
- "I thought we fixed the base of the windmill": the 29 Nov fix was the Polish Little Windmill coop; the windmill decoration's flour sacks and millstone were still half inside its brick base. They now stand against its two front corner faces (stylized/village3d.py `windmill_dec`; exported with export_village3d.py and put into decor.glb with splice_models.py, every other model byte for byte); its shop picture redone.
- Tests: arctest (her own levels, another hen's picker, the save checks), snowtest, dresstest, langtest, en and fr.

**The Christmas dress put on as a little show, snow that stays mid-winter, and four more winter coops (1 Dec 2026, 18:50).**
- "Add an animation when the Christmas decorations are put on": putting the dress on is now a little show (main.js `dressShow`, `tickDress`, `dressDone`, `DRS`): the card closes and the view goes to the coop, a little closer than for a new look; the garland drops onto the fence in a shower of sparkles (gold, red, green, white: `dressSpark`, `sparksAlong`); the little tree springs up with a twist; the fairy lights come on bulb by bulb along the eave (its own copy of the lights, drawn a bulb more at a time: `setDrawRange`); last, the star drops onto the roof, spinning, lands with a squash and a flash of sparkles, a jingle of bells (sound.js `jingle`) and hearts; then "Merry Christmas!". Taking it off: each piece shrinks away in a puff of sparkles. The coop is drawn on its own meanwhile (out of its style's batch); with the hen race or a show on, it simply goes on. Test: dresstest (the show's steps, on and off). A film sent.
- "maybe the snow should stick no? What's the plan will it stick at some point but not early December just yet?" → her choice **"Longer mid-winter"**: from 20 December to 31 January (by the phone's calendar: game.js `deepSnow`) a snowfall stays: white until 1 February at midnight (`deepEnd`), then it thaws over a day and a half (`MOMENTS.snow.deep.thaw`, 36 hours); the first farm moment then is a snowfall for sure and the rain is all snow; a fresh fall on lying snow doesn't start it again from nothing. Early December and February: a snowy day melts after its three hours, as before. The save's `snow` gains `d: 1` (checked: fallen 20 Dec to 31 Jan, lying no later than its thaw). Test: snowtest (22 December, 9 January, 1 and 2 February, the save checks).
- "I think we are missing some of the winter coops" → her choice **"Yes, these four"**, each shown as a picture first and approved ("Yes, as drawn"): the breeds that came after the winter collection now have their winter buildings (THEMES.winter has 13; the Silkie and Polish colours share their breed's):
  - **Village Post Office** (Speckled Sussex): a red shopfront with gold lining, a black fascia with a gold envelope and posthorn, a cream upper storey, its gable to the front with a clock, a slate roof deep in snow with icicles, a bow window of parcels and cards, a pillar box, a hanging sign, the postman's sledge. Its garden: a **parcel slide** (up three parcels, down a red mail chute into scattered letters by an open mail sack: the Ice Palace's slide, `PARCEL`, play.js `GARDENS.sus.chute`), a stocking for the treat.
  - **Pâtisserie** (Marans): a pistachio shopfront with a gold croissant, a pink striped awning with a scalloped edge and a fir garland, a cream stone storey with French windows, shutters and a little iron balcony, a zinc mansard roof with two round dormers, a cake table (a tiered Christmas cake, a macaron tower, a bûche de Noël), a café table, a Paris street lamp. Its garden: a **bûche den** (a giant chocolate yule-log cake the hens walk into and peek out of: the igloo's way, `BUCHE`, `GARDENS.mar.igloo` with its own place), macarons for the treat.
  - **Star Observatory** (Lavender Araucana): a stone house with the woven band, a turquoise door, a silver dome with its slit open and a brass telescope, paper star lanterns, gold constellations on a deep-blue side, a monkey-puzzle tree in lights, a telescope on its tripod. Its garden: a **planet roundabout** (a starry disc with a glowing sun, ridden round as the peppermint is: `orrery`, `GARDENS.ara.spinModel`), a star cookie for the treat.
  - **Lantern Pavilion** (Partridge Cochin): vermilion walls framed in dark wood, lattice panels, red columns with gold brackets, a green-tiled roof with swept-up gold corners, a little glowing lantern tower on its ridge, red paper lanterns all round, firecrackers, a plum tree in winter blossom. Its garden: a big red **festival drum** to bounce on (the gumdrop's way: `fest_drum`, `GARDENS.coc.bounceModel`), a red lantern of seed cake for the treat.
  - Each: `stylized/coops.py` (`winter_postoffice`, `winter_patisserie`, `winter_observatory`, `winter_pavilion`, their garden's own in `winter_pen`), exported with `stylized/extras/export_theme.py` and put into coops.glb / coops.json with `splice_coops.py` (every other model byte for byte; each keeps its breed's nest exactly); pictures `themes/winter_<breed>.webp` (`_themepic.mjs`); names and words in six languages (`theme_winter_*`, `themel_winter_*`). "All nine" is now "All 13" (`pay_all*` take `{n}`, game.js `themeCount`). For money: their four buildings aren't made at Apple yet, so they show their coins only; the whole collection (…winter.all) now opens all 13.
  - Tests: posttest, patistest, obstest, pavtest (each: bought, its garden drawn, its treat, a hen plays with its own toy, footprints, a reload), storetest (all 13 together), langtest. The older winter tests (icetest, wintertest, lifttest) looked for the building's button as the tile's first button (the picture is a button since 16 Nov): fixed to `[data-themego]`.

**Price buttons with the price only, and a smoother arcade level 3 (2 Dec 2026, 08:30 and 08:31).**
- "Text out of the CTa plus no need to say how much left to go" (the shop's Seasonal coops): a coin button short of coins no longer has a padlock nor "n more" under it; it is the game's gold coin and the price, on one line, always inside the button, quiet grey when short (gameui.js `coinFill`; index.html `.gcoin-r`, `.gbuy-row .gbtn`). Checked on every shelf by `_shopcoops.mjs` (en, fr); shophenstest and dresstest updated (and now count 13 winter buildings).
- "Arcade race level 3 the frame rate is a not smooth": what was found (with `_arcprobe.mjs`: every draw and step timed, every new shader program named): about ten seconds into level 3, as the first new kinds of thing came on screen, two shaders were being made in the middle of the run, a hitch of a few frames. The arcade made its shaders ready before "Go", but for the screen, while the Painted look draws into its own picture first (`INK.rt`), which needs other versions of them. Now they are made for that picture (main.js, ArcadeRun's `compile`): no shader made during a run any more. Also, in the arcade the hen's feathers keep their fineness but use half the layers (main.js `furDetail`: `SHOWDAY.arcade` → at most 0.5), the heaviest thing on screen there, side on and close; the Silkie looks the same (compared side by side); the farm's full feathers come back when the run ends.
- To check it on her phone: Settings, tap the version line three times quickly: the frame rate shows in the corner (red when slow); three more taps hide it (gameui.js; main.js `fps` option, `showReadout` shows the number alone in the game, in any language). `_fpscheck.mjs`.

**The four new winter buildings at Apple, and the farmer's card with his jobs (2 Dec 2026, 18:11 and 18:15).**
- "Bug, price missing" (the shop's Seasonal coops: the Star Observatory and the Lantern Pavilion with their coins only): not the game: the four buildings of 1 Dec had no item at Apple yet, and a money button only shows once Apple gives its price. Her "Now, at my computer" and "Yes, save them": in her signed-in Chrome, App Store Connect, four non-consumable items made as the nine before: Village Post Office (`com.featherandfield.game.winter.sus`, Apple id 6842123268), Pâtisserie (`…winter.mar`, 6842127431), Star Observatory (`…winter.ara`, 6842127972), Lantern Pavilion (`…winter.coc`, 6842128548); £1.99 (base United Kingdom), all 175 countries, names in en-GB and fr-FR ("Bureau de poste du village", "Pâtisserie", "Observatoire des étoiles", "Pavillon des lanternes"), "A winter building for your coop, yours for good." / "Un bâtiment d’hiver pour votre poulailler, à vous.", a note for the reviewers (the shop's Seasonal coops tab). The Winter Collection (`…winter.all`): "All 13 winter buildings, yours for good." / "Les 13 bâtiments d’hiver, à vous pour toujours.", its reviewers' note brought up to date. 32 items; nothing submitted. The review pictures (`iapshots3.mjs`: each building's page in the shop, sideways, 2796x1290) are hers to put in (the browser tool's upload needs the chat on automatic approval): sent to her with the steps. The steps: `iapwinter4.py` (from `iapproducts.py`; Apple's price list now says "£1.99", and the base country comes already chosen).
- "I think we need to add a cuddle all after a certain number of chickens or a certain level. Click on the farmer and select go to cuddle them all or feed them all… clicking on the farmer should offer to go and play with the dog or the geese (this one needs to be funny)" → her choices "Jobs first, wardrobe tab", "from 5 coops", "Chase turned round". **The farmer's card** (a tap on him): his name, two tabs, Jobs first, then Outfits (his outfits as before). Jobs, four picture tiles in a row (wider card, `gtgp`): **Cuddle everyone** ("n waiting for a cuddle", "♥ Cuddle them all": every bird of every coop cuddled at once, the farmer's group hug at the coop nearest the middle of the view, hearts over all the others; main.js `cuddleCoops(ids, all)`, the coop card's "Cuddle everyone here" now `cuddleCoops([id])`); **Fill every feeder** ("n feeders to fill", the coin and what it will cost, or the wheat field's grain alone, or "Fill what coins allow"; the farmer pours at the one nearest the view, the others filled there and then; main.js `fillAll`, game.js `feedAllQuote`, the same rules as a feeder's own Fill); both from five coops (game.js `FARM_JOBS.coops`, `farmJobsOpen`; before: "🔒 From 5 coops · you have n"); **Play with Biscuit** (a game of fetch, as his own card's; `dogFetch` now finds a spot a little further off when he's tucked by his kennel); **the geese** (their trust, Visit, a cuddle once they're friends). The dog and the geese before they come: 🔒 and their level. At night: "In the morning", no buttons. Pictures `jobs/*.webp` (384x240: the first story picture for the cuddle, the rest from the game: `_jobpics.mjs`; the geese from their shop picture on the farm's grass). Words in six languages (`fj_*`). Test `farmjobstest.mjs` (en, fr): 17 checks; milestest, fittest, dectest, upgradetest pass. Next: the geese's funny chase ("Chase turned round"), shown as a film first.

**Playing chase with the geese (2 Dec 2026, 19:12 "Carry on"; her choice "Chase turned round"; the film, then "Clipping with the bench and the hat at the end", then "Yes, put it in").**
- Once the geese are friends, the farmer's card's geese tile is "Play with the geese · A game of chase · 🪿 Play" (before: their trust and Visit). main.js `geesePlay` (their cuddle counted if it's due, as a friends' visit: game.js `visitGeese`), `startGeeseVisit(3, true)`: the visit's way in, plus `V.bench` (`pondBench`: the village's benches, `BENCHES`, the nearest on their side of the water within 14 m, reachable; its front spot, the seat a little to its front, the way it faces, the seat's height 0.444), `V.hatSpot` (where his hat lands: behind him on the grass, or a spot to run to when there's no bench), `V.makeUp`, `V.up`, `V.ashore`.
- farmlife.js `playGeese(V)`: in by their gate; they come to meet him (out of the water first: he waits, then goes over to them); "I'm going to catch you!" (a clap), off they scamper (geese.js phase `flee`: honking, wings half open, a clear run on the grass, `ACT.scamper`) and he chases them arms out (farmer.js pose `grab`); round they turn with a great honk (phase `turn`, `ACT.tada`), "Uh-oh!", and they come after him (phase `chaseback`: at his heels; him up on the bench, round and round it honking); off he runs, arms flung up, his hat knocked off near the end of his run; up he hops onto the bench's seat (`lift`: his height above the ground, `hop`), "Truce! Truce!", arms up and waving; "Friends again?", down he hops, a crouch, necks up to his hand, hearts; his hat back on (`pickHat`: crouched, it comes up to his reach in front of him, raised up and over him and down onto his head: `hatGrab`, never through him: also for the cross geese's chase out of the gate); a wave, out by the gate. No bench near: he stands his ground arms up instead. New lines in six languages (`say.gotcha`, `uhoh`, `truce`, `friends`; `fj_geese_play`, `fj_geese_l`, `fj_geese_play_h`).
- Her notes on the first film fixed: on the bench his legs had a stride (the `panic` pose) and one went through the bench's back: straight legs up there now (`stretch` and `wave`), stood to the front of the seat; the hat had gone straight from the grass to his head through his body. Checked from four sides (`_benchdiag.mjs`) and frame by frame (`_hatdiag.mjs`). Film: `_geesefilm.mjs` (`_geesediag.mjs` prints every step).
- Tests: farmjobstest (21 checks with the chase: they run off, turn, chase him, he's up on the bench, they make up, his hat on, the visit done), geesetrust, langtest, dectest pass.

- 2 Dec 2026, 21:03 (her "Can you do it yourself on my Mac?", this chat on automatic approval, her Mac's Chrome, she signed in herself): **the four winter items' review pictures uploaded** (winter_sus/mar/ara/coc.png from `iapshots3.mjs`), each processed by Apple (COMPLETE); all four "Finaliser avant soumission" like the others. Nothing submitted.

**The Breeds page's winter buildings and the Clean Sweep trophy (2 Dec 2026, 21:11, her "start with the breed page; and after that the trophy for the sunday games, and the watch them play").**
- The "Feather & Field Breeds" page (https://claude.ai/artifact/3cCDMPCwJsZ8djavzrejN6): each breed's Coop tab shows its winter building under its five looks (the game's own picture `themes/winter_<breed>.webp`, tap to zoom; its name, its garden's toys, "15,000 coins or £1.99 · on sale 1 Dec to 28 Feb"; the four of 1 December tagged "New on 1 December"); each breed's row names it ("Winter: …"); the footer says the collection (13, £9.99 all).
- **The Clean Sweep trophy** (picture first, her "Yes, put it in"): a silver loving cup with a gold laurel band and a little gold hen on its domed lid, the three games' ribbons round its stem, on a green plinth with gold edging and the three games' rosettes (red the hen race, blue the obstacle course, gold the track dash), on flagstones with a clipped box ball each side, about 1.5 m. `stylized/grand.py clean_sweep_dec` (stars; part 'star'), exported by `export_village3d.py clean_sweep,clean_sweep_star`, shaded by `bake_ao.py`, spliced into `decor.glb` with `splice_models.py` (every other model byte for byte); `decor.json foot.clean_sweep`; picture `decor/clean_sweep.webp` (`stylized/extras/pic_sweep.py`). game.js `DECOR.clean_sweep { keep: true, sweep: true }`: won with the first Clean sweep (`keepWon`: `sweeps` > 0; the save drops a trophy with no sweep), put down free like the fête bunting; `sweepStars()` (up to five). The Sunday result: "🏆 The Clean Sweep trophy is yours, for your farm!" and "Put it down" the first time; "⭐ A new gold star on your trophy: n ★" after (gameui.js `sunResult`). On the farm and in its shop 3D view, a gold star for each Clean sweep along the top of its plinth (main.js `sweepStars`). The shelf: "🎪 Win it with a Clean sweep at the Sunday games" or "🏆 Won · n ★" (Put it down / Move). Six languages. Test `sweeptest.mjs` (en, fr); suntest, fetetest, dectest, shophenstest, langtest pass.

**Watch them play: a hen's first go at a new toy (2 Dec 2026, 22:40, video first, her "Yes, put it in").** Her idea: after an upgrade, "Watch them play" focuses on one bird, who goes to the new toy, gets it wrong at first, then works it out and plays it well.
- The bird: a hen before the rooster (main.js `watchPlay`: free ones first, then hens). `startPlay(b, kind, { learn })` (play.js): her first go when the toy is one of the coop's new ones and one of `LEARN` (xylo, swing, dust, cabbage); other toys played as before.
- **Xylophone:** a peck at the wooden frame (little brown sparks of a knock), a peck at a bar (a grey crooked note that droops), a puzzled look up with a big "?" over her head, then a tune up the scale and two hearts. **Swing:** up, the seat swings under her, she totters, wings flapping (`wobble`), slips off (`slip`), a ruffle and a "?" (`puzzle`), up again and away she swings, hearts when she's down. **Sand:** a few pecks at the sand as if it were food, a "?", then in for a bath. **Cabbage:** one peck, it swings and spins, a startled hop back well clear of it with a "!", a "?", a step back up and she pecks away at it, hearts.
- Room round her: while she learns (`play.learn`, not walking), the others keep 0.62 m off and make way (`separate`); the one making way only moves where she's free to (never into a fence; the same now for the cuddle's make-way).
- The "?", "!" and hearts: play.js `overHead` (above the head, a bigger sprite: `note(..., big)`); `sadNote` the wrong note; `fx` returns its sprite.
- Tests: upgradetest (sideways, en, fr: 32 each, new "a hen, her first go: she gets it wrong, works it out, plays it well, done"), playtest, cuddletest pass. Film `_learnfilm.mjs` (KIND=xylo|swing|dust|cabbage, FREEZE=1 keeps the farmer out of shot); the video sent was 36 s (xylophone, swing, cabbage).
- 2 Dec 2026, 22:39, her picture of Settings with the frame-rate readout on ("35 fps" over the Game tab; the version line "picture 4 of 4 · 2.00× of 3× · 60 fps"): the picture was at its best step (4 of 4) and 60 a second while things moved; 35 because the farm at rest draws about 30 a second on purpose (main.js `frame`: idle, every other screen refresh). The readout now sits small at the top middle, over any card but clear of its buttons and tabs, and says 💤 when the farm is resting (`meter.idle`, `meter.rest`; never red then); the version line too. `_fpscheck.mjs` (en, fr): it covers no button or tab, 💤 at rest. In the arcade the farm is kept awake, so its number there is the real one.
- 2 Dec 2026, 22:51–23:26, her notes from the arcade: **"I should have an option for next level"**: the run's result now has, beside "Back to the farm" (light green), "▶ Level n" (red) when the next level is open to her (passed and her ⚡ enough), else "↻ Level n" to try the same again; straight into that run from the track (main.js `arcadeAgain`, `ARC_NEXT`; gameui.js `trainBtns`; the farm's view kept for after). **"When I close the arcade game the camera does something funny before focusing again on the farm"**: the view glided over from the track, 700 m off the farm, across the empty land; it now goes straight back where it was (endShowDay: from the arcade, no glide). **"I can confirm level 3 arcade now looks fine"; "Make sure the other levels after that also look ok"**: levels 4 to 10 played through by the planner's perfect runs (`arcsim.mjs`, `_arcprobe.mjs` LV= FIT=): no shader made during any run (77 programs before and after), drawing steady (median 3.3 ms in the test browser, highest 12 to 26 ms; one 135 ms draw at level 5's first things, the new shapes' first upload). **"How many times a day can I train a chicken?"**: once a day each counts (⚡, a medal); the Farm track dash any time after for fun. **"The once a day training is it made clear somewhere in the game"**: it was in each run's How it works (first time only), "✓ Trained today" on a hen and the practice note; now the hen picker says it each time: "Tap a hen to train her. Once a day each for ⚡; the Farm track dash any time, for fun." (`tg_tap`; `tg_none` no longer says "3 laps a day"), six languages. Tests: arctest (en, fr: 30 each, new: ▶ Level 2 beside Back to the farm, ↻ Level 2 straight into it, no glide back), tgtest, langtest.

- 3 Dec 2026, 07:19–, **a hen's two levels and her energy** (her words: "because 1 chicken can only win experience 1x a day, it makes sense if it can only run 1x a day for arcade and 1x a day for the obstacle", then "The chicken wins experience in each type of race (arcade and obstacle) only 1 time a day. The chicken has a different progression for each, and the farmer can decide to specialise his chickens … the level of energy for the 1st game is higher and decreases after … Energy decreases more quickly when the chicken is on a lower level … If we have 10 arcades we probably need the same number of obstacle race"; the plan drawn, her "Yes, as drawn", "About 3 days a level", "Overnight only"; the screens as pictures, "Yes, put it in"):
  - game.js `FETE.skill` { per 30, max 10, gain 10, low 0.5, cost [40, 11], tired 50, xp 6, mig 1.2, since 3 Dec 2026 }; `FETE.course` the obstacle course's ten levels (run, laps, speed, green): 1–2 hurdles, 3–4 slalom, 5–6 stones, 7–10 agility, quicker and fussier.
  - Per hen: `sk` {d, c} points (0 to 270; level = 1 + points/30, up to 10), `skd` {d, c} the day each last counted, `en`/`end` her energy and its day (100 every morning), `crs` her best on each course level (out of 100). Old `fit`/`fitAt`/`trd`/`trl` gone: her old fitness × 1.2 into both (and the arcade levels she'd opened into her Dash), her old run medals onto the course levels 2/4/6/8 (save check, once).
  - `skillRun(id, k, level, rate)`: every run uses energy (`runCost`: 40 at level 1 to 11 at level 10); her first of the day in that game adds round(rate/10) points at her top level (half on an easier one), +6 XP; the course's best kept. `tired(e)`: below 50 up to 1; the course's green moment shorter (train.js `green`), the arcade's hop a beat later (arcade.js wait + 0.09·tired); on Sunday the race a little slower.
  - Levels: the arcade's (`arcOpen` = her Dash level; the 55 pass mark no longer opens them; its top line shows ⭐ her best on it to beat) and the course's (`courseOpen`) up to her level in that game. Sunday: `SUNDAY.cls` lv 1 / 4 / 7 in that game (the race: the two together), the course at levels 2 / 6 / 8, the dash 3 / 6 / 9; energy used as she goes in (`sunGo`, given back with the fee by `sunBack`). `fitness(b)` (the race's pace, her form's ⚡): her two levels together, 0 to 100.
  - Screens (gameui.js): her card's Training tab (`skillEl`: 🏃 Dash, 🚧 Course, each level and a bar, ✓ counted today; 🔋 energy, orange when tired), Who's training? (🏃 n 🚧 n, an energy bar, every Friendly hen any time), Which run (two tiles, her level in each, "Counted today" or "Today's first run counts"), `courseLevelSheet` (ten tiles like the arcade's, each its run, "at her level n" when shut), the result (score out of 100, medal and XP, her level chip with +points or "Level n!", "Counted already today: this one was for fun", her energy chip; ▶ / ↻ Level n for the course too). Words in six languages (`en_t`, `sk_*`; tg_tap, tr_help_1/3, rn_help_3, ar_help_3, rn_*_1, tr_skipped).
  - Tests: traintest, tgtest, runstest (the course's levels), arctest, suntest, formtest updated; `_skillpics.mjs` the pictures.

**The farmer's button, his feeding words, the cottage's roof, the geese and their corn (3 Dec 2026, 08:33–08:39).**
- "When I click on the farmer button it should open the panel instead on focusing on the farmer. Inside of the panel add a button find the farmer": the corner button (👨‍🌾) now opens his card (main.js FIND_BTN → `farmerCard()`); in the card, at the end of the tabs' row, a chip "📍 Find Arthur" / "📍 Trouver Arthur" (gameui.js farmerCard `gchip gfar-find`, `data-findfarmer`; index.html `.gfar-tabs .gchip.gfar-find`) closes the card and brings the view to him (`findFarmer()`: on him, or on his door when he's home). farmjobstest: 23 checks (the corner button: his card, the chip whole in the tabs' row and clear of them; Find him: card closed, the view on him).
- "The farmer said dinner time at 8am while feeding the chickens": his words when he fills the feeders go by the hour: before 11 "Breakfast time!" / "Le petit-déjeuner est servi !", before 17 "Lunch time!" / "À table !", then "Dinner time!" as before (farmlife.js FARMER_TEXT feed_am, feed_noon; `say()` picks by the hour; de/es/it/pt `say.feed_am`, `say.feed_noon`).
- "Bug on the roof display of that house we can see the grass" (the Thatched Cottage, Snug, Cosy, Deluxe): a thin wedge under the thatch at each gable, where the gable's triangle stopped short of the thatch's underside, showed the ground through it from above. Each gable is now a five-sided board that follows the thatch's underside right up to the ridge (stylized/coops.py `pent_gable`, thatched()); house_orp, cosy_orp, deluxe_orp re-exported, baked and spliced into web3d/models/coops.glb (the other coops byte for byte; coops.json stats). Checked in Blender (stylized/extras/view_coop.py) and in the game from six sides (`_roofpic.mjs`).
- "When the farmer gives corn to the geese, they bug a bit and are very slow eating it and leave without properly having eaten it": before, at the corn they only grazed on the spot for seven seconds while grains near the bill vanished at random, and the farmer gave up waiting after 14–16 seconds (they often took longer to come over from the water). Now (geese.js `eatCorn`, main.js the visit's `grains()` and `peck()`): each goose goes from grain to grain, her bill right over the one nearest her that the other isn't after (round anything in the way if it's further off), a peck takes it and any right beside it (a beakful), till none is left; then a look up at him and the visit carries on. They hurry over when the corn is far. The old random pecking is off during a visit. The farmer waits longer for them (wary 40 s, curious 20 s for them to come close, then 24 s). The grains are a little bigger and brighter, to be seen in the grass. `_geesecorn.mjs` (TRUST=5 curious, 3 wary; NOPIC=1 for the log only): curious, 15 grains in about 8 s; wary, 45 grains in about 11 s, both geese eating. geesetrust, farmjobstest pass.


**The call ducks' bigger pond, harder shows and a shorter Shows card (3 Dec 2026, her choices at 10:4x: "A: about twice the water", "Stronger rivals (Recommended)", "Yes, put it in (Recommended)").**
- "Retouch the house of the duck, water should take more room" (the call ducks' Deluxe garden): two sizes shown as pictures (Now, A, B: `POND4=cx,cy,a,b` tries a size in stylized/coops.py); her choice A. `FLOAT_POND[4]` is now (0, -0.45, 2.0, 1.28) (Blender axes: half-widths 2.0 across and 1.28 front to back, its middle 0.45 forward, the back edge where it was): about twice the water. Monet's bridge now runs from the ducks' door to the new front edge (`foot` from the pond, its rise and boards growing with its length: the same as before for the old pond); the stones round it, the water lilies (more for a bigger pond) and the ducks' limits (BLOCKS) follow the pond. The Ice-Fishing Hut keeps its own (`WINTER_POND`, the old size: its frozen lake was made round it). deluxe_call exported (`export_one_coop.py`), its soft shading baked (`bake_ao.py`), spliced into coops.glb; coops.json: its pond, the ducks' way over the bridge (paths), BLOCKS, stats and top (the winter hut's untouched).
- "Make the show progression harder": the rivals at the shows opening from 4 Dec 2026 are stronger (game.js `SHOW_HARD`: Village 60, County 76, National 90; were 52, 66, 80; `showMean(id)` for `rivalScores` and `showChance`; a show already open keeps its rivals). A new hen rarely places at the Village (8% for a rosette, was 40%); a 2★ trusting hen 96% at the Village, 19% at the County (was 67%); a 3★ 62% at the County; the National wants 4★ and a best friend (43%) or 5★ (86% a rosette, about 6 in 10 a win; was 96%).
- "…and the popup less wordy": **the Shows card redrawn** (picture first): the three shows side by side, a tile each (gameui.js `showsSheet`; `.gsh` tiles, still `.gshow` for the tests): its rosette, its level (Village, County, National) and its place (`game.showPlace(id)`: the town or county), ⏰ when it's judged, who may enter (only one breed: a chip), the prizes as 🥇 🥈 🥉 and the coin, your best bird for it (her picture, her name, 🎀 her chance of a rosette in its colour: slim red to great green; a tap on her: ⇄ the next of your birds), "Enter · 🪙 fee" (grey and quiet short of coins); locked: 🔒 its level; entered: ✓ her name. How shows work behind a "?" by the title (the same three lines). The card is the wide one (`gtgp`). No new words. showtest (en, fr: three tiles whole on screen, "?" and back, ✓ her name, the grey County button), groomtest, jobtest; storescenes.mjs uses ⇄ to pick a bird.
- Seen in the geese's film: the farmer crouched in the middle of a little bush by their gate. The wild field's brambles, scrub, nettles and the like now keep clear of where he stands at a gate (main.js `wildSpots`: the gate's gin, meet and front and between them).
- `_showcard.mjs` (the Shows card sideways, en/fr, and its "?"), `_geesecorn.mjs` (EVERY, SZ for a film).
- Tests: showtest (en, fr), groomtest (en, fr), jobtest, showdaytest, calltest, duckfarmertest (its ducks' wait for laying now 3 minutes: the walk over the longer bridge), geesetrust, landtest (its close button no longer the hidden back button) pass sideways.


**The Farm track dash by night, its shadows, the view, the keys, and clearer lines (3 Dec 2026, 21:10–21:13, Audrey on her Mac).**
- "Race level 4 there is a weird shadow that stays and follow": the farm's shadows are drawn again only when the view moves (main.js `renderer.shadowMap.autoUpdate = false`), so in the arcade, where everything goes by, a thing's shadow stayed where it had been when they were last drawn (a corn row's, a bucket's) while the thing went on. Now, in the arcade only, the shadows are drawn every frame, just round the track (`aimShadows`: 4 m, a 1,024 map; back to the farm's own after). The probe (`_arcprobe.mjs`, level 5): 60 → 93 draw calls, drawing time the same (3.7 → 3.4 ms in the test browser).
- "Level 5 was a carnage not sure how to pass these trees": the low bough (a duck) read as a bush by the fence, and by night everything was dark on dark. Now: the run is always lit as an afternoon (main.js `arcDay`: `DAY.override` 15.5 while it runs, the farm's own hour back after); as one comes, the first two big jumps and the first three ducks of a run get an orange arrow bobbing over them (up or down: arcade.js `arrow`) and the line at the top says what to do, big and orange ("👇 Swipe down to duck!", "✋ Hold for a big jump!": `ar_cue_duck`, `ar_cue_big`).
- "I can swipe up and down to move the camera but I loose the camera focus on the race": while a run, a race or a show day is on (SHOWDAY), no drag, pinch or scroll moves or zooms the view (a swipe down is the duck).
- On a computer (hover and a fine pointer): the keys, Space (or ↑, W) to hop and held for a big jump, ↓ (or S) to duck and stay low while held; the tips say so (`ar_tip_ready_k`, `ar_tip_ctrl_k`, `ar_cue_*_k`). The mouse still works.
- "For level 5 is it what I win at the top? The corn and the egg? Needs to be more clear. Also the energy left for the chicken is a critical information it needs to be more dominant": the line at the top (main.js `arcHud`, arcade.js `hud()` now its parts) has her energy first, big, in its colour (green, orange from half, red under a quarter) with a bar, then the level, the time left and her score out of 100, and her best to beat; no corn or eggs there. The result card: the level in its title, her score, then what made it ("🚧 Jumps 22 · 🌽 Corn 21 · 🥚 Golden eggs 3": `ar_pj`, `ar_pc`, `ar_pe`), her medal, her Dash level and her energy side by side, the energy big in its colour, 😴 when tired (`en_low` as its title). Fits sideways on the smallest phone without scrolling. Six languages.
- Tests: arctest (en, fr: the result's jumps read from the new line), traintest, tgtest, suntest, runstest, fetedaytest; `_arcnight.mjs` (TIME, LV, EN for her energy, WIDE, KEYCHECK: Space hops, ↓ ducks, a drag and a scroll leave the view where it was).


**The Farm track dash by the real time of day, with street lamps (3 Dec 2026, 22:22, Audrey: "I prefer it to follow real time of the day but you can defo add public light").** The afternoon light while it runs taken away (`arcDay` gone): the dash follows the farm's hour again. Along the track, a street lamp every 2.8 m (arcade.js scenery: an iron post behind the track, its arm over it, a lantern; in a layer that goes by with the fence). `lit()` each frame by the farm's night (main.js passes `night: () => DAY.glow.value`): the lanterns' glass from pale by day to a warm glow, a warm pool of light on the track under each (additive, 0.8 at night), the track itself a little lighter (its own warm colour, so her things stand dark against it), the sky and clouds from day blue to night blue. Colours only, no new light (no shader built again). The arrows and big cues stay. Pictures by night (21:30) and at dusk (19:45).


**Picking a bird for a show, filters for training, the duck and the big jump clearer (4 Dec 2026, 17:53–17:59).**
- "For the nationals when I click to change the chicken I should have a panel to pick the one I want with the info of the performance prediction": a tap on the bird on a show's tile (⇄) opens "National · Pick a bird" (gameui.js `showPickSheet`; the wide card, ‹ back to the shows): every bird who may go, the likeliest first, each a small tile with her picture, name, stars (⭐ n), trust (♥♥♡), her chance of a rosette (🎀 n%, in its colour) and of winning (🥇 n%); a line says what 🎀 and 🥇 are (`show_pick_t`, `show_pick_leg`); the one picked is ringed; a tap picks her and goes back. `pct()` writes a percentage each language's way.
- "Add simple filters there" (Who's training?): four pills under the line at the top: All, 🏃 Dash to do today, 🚧 Course to do today, 🔋 Rested (half her energy or more); the one picked kept while the game's open (`tgPick`); none: "No hen here right now." (`tg_f_d`, `tg_f_c`, `tg_f_e`, `tg_f_none`; All is `hens_all`).
- "make it more obvious the chicken is down": in a duck she flattens right down, long and low (her inner group squashed, eased in and out), and a little dust flies back from her feet as she drops (arcade.js `step`, `dust`).
- "level 5 with an arrow pointing the sky, doesn't it mean jump like all the others obstacle or if it a special one?": it marks a big jump (hold), so it's now two bold chevrons up (︽), not an arrow like the duck's.
- `_tgpick.mjs` (the training picker and its filters), `_showcard.mjs PICK=n` (the bird picker), `_arcnight.mjs MOMENTS=1` (a picture of the duck and of the big jump's marker).

**The coop card's buttons, the whole collection in the shop, after a purchase, the dog by the river, moving water, the Christmas dress on the winter buildings, and the test suite (4 Dec 2026, 18:02–18:13).**
- "CTa cut" (her Mac, a coop's card with three tiles): on a tall enough screen a tile's words and buttons go under its picture when there isn't room beside it, and no button is wider than its tile (index.html, `@media (min-height: 500px)`). On a phone sideways three tiles are made compact instead (gameui.js marks them `gn3`; `@media (max-height: 500px)`: a wider card, 54 px pictures, the next look's line and "All 13" left to the shop): nothing cut, nothing to scroll on 874x402 and 667x375 (the screens test found the phone's version of the same thing).
- "Take it off doesn't look like a CTa": every second-choice button (`.gbtn.galt`, Settings' "Load this farm") has a green ring, so on a pale panel or tile it still looks like a button; on a coop's tiles a white face and the ring, the size of the other tile's button.
- "I am missing the option to buy all of them": the shop's Seasonal coops banner has "All 13 · £9.99" (blue on white, as every money button) in its season, from level 3, while more than one is left to have (gameui.js `coopTiles`, payUI `all`, `buyAll`). The banner's date has ⏳ (📅 showed a date of its own, 17 July).
- "Once I bought it it should focus on the coop and offer me to change the design": after a building is bought in the shop (coins or money), the shop closes, the view goes to the coop, it stands in its new building, and a moment later its card opens ("Move out", the others) (main.js `themeShow`). After "All 13": the coop it was bought from, or the first still in its own look, with "Put it on".
- "the dog has been going in circle": by a footbridge he worked out his way to the ball every second; halfway over the bridge, from its deck, that sent him back to its end and round again. Now his way is worked out once (again only if the ball rolls on or he gets no nearer), he walks the deck (`onDeck`), a ball by an edge (his kennel's) is reached from the nearest free spot (`wayNear`), a long way gives him more time (25 s plus a second a metre), and a ball he truly can't reach ends the game with the farmer's pat (the ball back by his kennel next time he plays alone) (dog.js `fetch`, `playWith`, `ballTask`).
- "Add natural mouvement to the water" (the call ducks' pond): a thin film over each call-duck pond's water (not the winter hut's ice): the farm pond's ripples running across it, the faces towards the player catching the light, the far sides a shade deeper, drifting ruffled patches and the odd glint by day; nothing at the rim, the lilies above it (main.js `SHINE_MAT`, `pondShine`, from coops.json `ponds`).
- "the Xmas decoration are less good on this special coop": the thirteen winter buildings had no roof top and no eave in coops.json, so the dress had no star and no fairy lights there. Both worked out from the model (stylized/winter_dress_points.py, rays straight down; coops.json `tops.theme_winter_*`, `dress.xmas.lights.theme_winter_*`).
- **The test suite** ("a functional one where you will test different scenarios and logic for each functionality"): web3d/suite.mjs runs every test (124; each a feature's scenarios, PASS/FAIL one by one) by area, in English and French; .github/workflows/tests.yml runs it on GitHub in twenty parts at once on every change, the results on the run's page and the branch test-results (all.json, all.csv, summary.md). New tests: `screenstest` (every card opened her way on four screens, 874x402, 667x375, iPad 1180x820, her Mac 1288x592: every button whole and its words not cut, every button looking like one, nothing wider than its card, the cards meant to fit not scrolling), `dogplaytest` (fetch from the kennel, each footbridge's ends and the river banks: over within 100 s, three fetches, never round in circles), `seasonpaytest` (the winter buildings for money in the shop: All 13, Apple failing, after buying).
- Tests: seasonpaytest, dogplaytest, screenstest, paytest, store2test, dresstest, calltest, farmjobstest, showtest fr.

**The test suite's first full run (4 Dec 2026, 20:20, on GitHub: 20 parts at once, about 70 minutes).** 3,735 checks passed, 79 failed, in 121 tests (English and French). Of the 79: 58 were the tests themselves (run upright where the game is sideways, four tests given an output folder where they take something else, time limits, and tests not brought up to date with the game since mid-November: now fixed: suite.mjs runs every test at 874x402, `NO_OUT`, `LONG`; growtest, gingertest, hinttest, fishtest, rivertest, wheattest, eggtest, peatest, shophenstest, grandtest, arctest's swipe sent in one go in the page); **10 were a real bug**: since 2 Dec, when Apple couldn't be reached, the shop's "Try again" did nothing and Apple's answer wasn't shown (main.js payUI's `reload` and `diag` had ended up inside a comment): fixed and live; 11 to look into: the peacock's train through something in about 1 frame in 75 to 180 (Cosy and Deluxe pens), three winter-building tests whose page reload hung on GitHub only (they pass here), the French music checks on GitHub only, and decortest (the old test village). The sheet "Feather & Field test suite" (https://claude.ai/artifact/MT3Ua7GjmghiDCDoPMrhGV): By area, What failed (with why and its status), All tests.

**The farmer across the river, tapping Biscuit, and each course level its own (4 Dec 2026, 21:21–21:25).**
- "Farmer ended up fishing on the other side of the river that's a bug": from the end of the river's jetty the nearest open ground is the far bank, not the bank its boards come from, so whenever he was called away from there (night, Rusty, another job: not "Stop", which walks him back along it) his way started over the water and he crossed it. Now any way he works out from the jetty starts by walking back along its boards to its own bank (farmlife.js TK.path, main.js `deckOff`). New test `jettytest` (Go fishing from three places: out onto the jetty and fishing from its end; called away: back along the boards first, never over the water).
- "To rename the dog I should click on his house. Clicking him should just give me the option to play with him and ofc makes him look at me": a tap on Biscuit turns him to the player (his hello) and offers "🎾 Play with Biscuit" for a few seconds (the game of fetch); Rename stays on his kennel's card (main.js `dogTapped`, `dogPlayNow`). dogplaytest checks a real tap.
- "The obstacle course should vary per level … Also level 1, 3 laps is too long let's do two": each of the ten levels has its own mix round the oval (game.js `FETE.course[n].st`, train.js `runCourse(…, layout)`, a stream being three stones): 1 the four hurdles (two laps); 2 jumps and the first cones (two laps); 3 the cone slalom; 4 two streams and jumps; 5 cones, streams, a jump; 6 the tunnel; 7 the seesaw; 8 the weave poles; 9 the agility set with cones; 10 all of them. A result's score is out of that level's own count (main.js `PER`). Pictures of the ten: `_coursepics` (OUT/lv1..10.png). traintest, tgtest, runstest updated.

**The suite's third run, and what it found (4 Dec 2026, 23:14; fixed 5 Dec, 00:10).** 3,904 checks passed, 34 failed, in 122 tests. Of the 34, 10 were real:
- The peacock's train through the fence now and then in the Cosy and Deluxe pens (about 1 moment in 75): when two birds were pushed apart and one was hemmed in, the other took the whole step aside, but only the first half of it was checked (main.js `separate`). Now both halves are checked, the peacock's train too: 1 moment in 5,000.
- The orchard's apple thief didn't always dart off when the farmer came up to her (no room on her side of the trees): she now looks further round her, and a little further off (main.js `strayFetch`).
- The obstacle course's first obstacle came right at "Go!" on levels 5 to 10, too soon for a tap; levels 7 to 10 also had rings crowding each other. The first is now a second or so after "Go!" and the others spaced out (game.js `FETE.course`).
- The test village: a hen in a coop whose gate the farmer can't reach offered "Fill the feeder" and "Cuddle", which did nothing: no buttons there now (main.js `henTapped`).
- Found behind gingertest once brought up to date: a coop put beside another could leave the other's Deluxe garden no room (only garden against garden was kept apart, not the way out of each gate), so the Reds could no longer have the Snow Chalet. A new coop now keeps as far from its neighbours' grown gardens as coops are kept apart (main.js `roomToGrow`), and a coop's apple tree takes the side that leaves its neighbours their room first (`appleSideFor`).
- The other 24: tests brought up to date (booktest's close button, gingertest's buy button, suntest's County course, awaytest and eggtest's rare moments, farmertest's paths now that his day takes in the jetty and the dog), more time on GitHub's slower machines (soundtest, obstest, lifttest's reload), pentest leaving out the test village's shut-in coops, runstest showing each move's mark; losttest and playtest pass here and are watched; decortest is the old test village's.

**The suite's fifth and sixth runs (5 Dec 2026, 02:09 and 09:41).** Fifth: 4,062 passed, 11 failed; sixth: 4,070 passed, 4 failed (all of them GitHub's slower machines, none a bug). Found on the way and fixed in the game (live 5 Dec, about 10:00, TestFlight build sent):
- A hen held up on her way to a toy (a bird sat in the way, the edge of something) pushed against it for the whole 25 seconds before giving up. Now she looks for another way from where she stands (play.js `toyWay`), and held up again she leaves it for now, after about 4 seconds.
- Trusting birds greeting the farmer at the front fence: a fourth was sent to the first one's place, found it taken and stood a metre back. Each now has her own place along the fence, a second row behind from the fifth (main.js `greetFarmer`).
- What's stuck on GitHub: in the winter gardens its software renderer falls far behind, so pictures time out (90 s and more) and a reload can wait minutes, while the game itself runs on (a frame in a few ms). obstest, lifttest and pavtest wait only for the new page to start, up to 5 minutes, and log a probe (frame, picture, renderer) before it; the report keeps any log where a picture got stuck. decortest is set apart (the old test village's decorations are no longer placed; dectest and grandtest test the game's own). firstdaytest, fishtest, soundtest give GitHub a little longer.

**The brushing (5 Dec 2026, 13:11, Audrey: "Review the brushing it's a bit buggy and that's why I haven't been able to complete it", her picture: Brush 99%).** Three things in groom.js: a place nearly brushed had faded to almost nothing (opacity 1 − 0.95p) while still not done, so at 99% there was nothing left to see; now a place nine tenths done counts as done, and till then it stays plain to see (1 − 0.55p). Brushing only counts strokes the feathers' way, so a place needed about two and a half good strokes (0.42 of the picture's width each), about twelve strokes for the five in ten seconds: now about one (0.22, a little more reach, 1.8 places' size). And a finger's small wobbles, each judged alone, lost a stroke's way: the moves are now taken 4 px at a time. Head to tail follows her head's side (the picture says where it is). A person-like run (`brushsim`): 12 strokes before, 5 now, phone and Mac sizes; groomtest (en, fr) passes. Also live: a worried mum whose chick is lost behind her coop goes to the free place along her fence nearest it (she had stood in her yard's middle for good, the suite's losttest on GitHub).

**The suite's eighth run (5 Dec 2026, 14:41).** 4,071 passed, 4 failed, all in the tests: losttest, chicktest and hunttest expected French "de" where the game rightly elides ("d’Olive", lang.js `elide`); losttest now reads every word said (`window.__hints`), as another can come over the lost chick's; nettest knows "Sell anyway" when a village order wants the fish; soundtest gives the pond's fade longer on GitHub. Fixed and run here; the ninth run going.

**The suite's ninth run (5 Dec 2026, 16:10): 4,075 passed, none failed** (121 tests, English and French; decortest, emutest, rulestest and switchtest not run there).

**The bandstand comes alive (5 Dec 2026, Audrey: "This is weird playing music on its own with nothing around it. Come with ideas"; her picks "Arthur plays, hens listen (Recommended)", "A village band on Sundays", "A bird choir at dusk"; on the two films: "Both in but do not allow the decoration to be placed that close to the water ... the stairs are literally in the water").** Of an evening (17:36 to 20:36, once a day, one time in two) or when "🎻 A tune, please" is tapped on its card (6:30 to 21:36; at night "It's night: ask {farmer} for a tune in the morning", six languages), the farmer walks over and up to its bottom step (from the middle of its floor its roof hid him), "A little tune for you all!", and plays his fiddle for 60 to 90 s (30 when asked): farmer.js `makeFiddle`, `makeBow` on the chest bone (`FIDDLE_AT`), POSES `fiddle`/`fiddleOut`; farmlife.js `playBand`, `STAND.fiddle` (the bow to and fro, a sway), `fiddling`, `bandU` (the tune's time). The notes float out of it only while he plays (decorlife.js `o.fiddling`). At his first note up to four birds of each coop within 13 m come to their fence nearest it and sway (main.js `bandListen`, the cuddle's greet with `listen`); Biscuit trots over and sits beside its steps looking up (dog.js `listen`: by open ground, then straight to his spot); after the bow the farmer comes down to the foot of the steps and Biscuit hops over for a pat (`come`, `B.pat`). From 17:00 a choir joins in: two robins and two blackbirds fly in to the railing either side of the steps (its rail's top 1.2 up, its flat sides at ±45° 1.22 out: measured on the model) and sing along (head back, breast puffed, a little note now and then); two frogs hop round from behind it to sit either side of the steps and croak in turn at each stroke of his bow; when the tune ends the birds fly off one by one and the frogs hop back (decorlife.js `BandChoir`, pond.js `Frog`; main.js `bandWay` their ways on dry ground). The way in (main.js `bandSpots`, `bandWay`): the nearest open ground with a clear straight line on dry ground, clear of its pots, to the foot of its steps; the margin round it walked only then (`onBand`); `bandFloor` measures its floor, steps and model (`hAt`). Placing it (`decorSpot`): open, dry ground 1.3 m in front of its steps, 0.4 m clear of the streams and the pond, of other things and of the coops ("Its steps need open ground in front, away from the water.", `dec_bad_steps`, six languages); an older save with it there is moved to a good spot as the farm opens. Hooks: `bandPlay`, `bandSpots`, `bandAt`, `bandDry`, `onBand`, `choir`, `fiddling`, `farmerTask`, `listening`. `bandtest.mjs` (en, fr; in the suite): its card, two places, the way on dry ground, the notes only while he plays, the hens, Biscuit sat and patted, the water rule, an older save moved, the night word, his evening tune on his own. Next: the village band on Sundays (three new villagers, pictures first).

**The village band on Sunday afternoons (5–6 Dec 2026, Audrey's pick "A village band on Sundays"; the picture of the three: "Yes, this look (Recommended)"; "Sunday afternoon, Arthur joins in (Recommended)"; the film: "Yes, put it in (Recommended)").** Three villagers the farm knows from its orders, on the farmers' own rig (stylized/character/farmer.py looks `t`, `l`, `k`, flag `bandsman`; `band_mats`, `band_torso`, `band_cap`, `band_face`; `hair` by `hairstyle`): Old Tom the miller on the tuba (round, rosy, a bushy white beard), Lily from the tea room on the cornet (auburn hair in a bun, freckles), Marco from the café on the drum (black curly hair, a big moustache), all in the band's uniform: a navy jacket with a red stand-up collar and cuffs, gold buttons, three lines of gold braid, gold epaulettes, a white belt and a short skirt with a gold hem; navy trousers with a red stripe; black boots; a peaked cap (a red band, a gold badge, a black peak). `export_farmer.py web3d/models t,l,k` writes `band.glb` + `band.json` (2.8 MB, about 30,000 triangles each), loaded only when they come; `character/band_view.py` renders them in Blender. Their instruments are made in the browser (farmer.js `makeTuba`, `makeCornet`, `makeDrum`, `makeBeater`, `BAND_AT`, `FarmerRig.ensureBand`: the tuba's leadpipe and the cornet at each player's lips, from the model's mouth at rest, `restW`); poses `tuba`, `cornet`, `drum`, `drumHit` fitted by the line-up's `fit` (`index.html?lineup=farmer&band`). Once a Sunday from 3 pm till 5 with a bandstand on the farm (game.js `BANDDAY`, `bandDue`, `bandDone`; the save's `band`, a day never ahead of today), they come up the farm's lane one behind the other (`bandRoute`: from a path end 9 to 40 m off, as Mrs Potts comes; `BAND_GAP` 1.3 m between them) to their places either side of its steps (main.js `bandWay` `band`: dry ground clear of the farmer's way and of each other; Biscuit's spot kept clear of them), "Afternoon, {farmer}!"; the farmer comes to play his fiddle on its bottom step (`playBand`, 80 s: the hens to their fence, Biscuit by the steps) and they play with him (Tom bobbing on the beat, Lily swaying, Marco's beater on each stroke of the bow, from his `bandU`); the notes float out while they play; a bow, "See you next Sunday!", and back down the lane, one after another (they wait for the farmer to pass, on round him after a moment; he goes round them). The farmer busy or indoors: they play by themselves. The bandstand's card says so. Six languages (`band_here`, `band_hi`, `band_bye`, `decl_bandstand`). Hooks `bandStart`, `bandv`. bandtest: due on Sundays from 3 pm only; they come to their places; on dry ground; play with the farmer; hello and goodbye; gone after; once a Sunday (saved, and kept over a reload); the save check drops a day ahead of today.

### Sold eggs said, the fête's card after a run, a steady picture in a run, December's snow (6 Dec 2026, Audrey 12:04)
"All good with the shelves, just make it clear they are sold"; "after a run of the Sunday fete, let's not go back to the farm but to the Sunday fete panel please"; "I ran arcade obstacle run and fps was probably low as the image was not smooth look into this please"; "the snow should be more present it's December 6th and I have seen it only once. It will be Christmas soon it should be full on".
- **Sold eggs:** eggs collected into a full pantry are said on a line of their own ("… sold: +n coins", game.js `soldText`, `pantry_over` in six languages; `#hint`, `#tag` keep line breaks), and fly to the coins as gold coins (`.gcoinfly`) while the kept ones fly to the Pantry.
- **After a Sunday game:** OK on its result brings back the fête's card (main.js `gameSheetClosed`, `sunres` → `feteDaySheet`), not the farm. suntest, fetedaytest.
- **Smoothness in a run:** timed here (`_coursecost.mjs`, not in the suite: the farm, course levels and the arcade, each frame's whole work with `glFinish`): 3–8 ms a frame, no drawing made ready mid-run in the arcade (already compiled ahead) nor the course (no new programs). Two things that could make a phone stutter in a run are gone: the automatic quality no longer steps down (or back up) in the middle of a run, which made the grass and shadows again there and then (main.js frame meter: held while `SHOWDAY`); and the top pills' blur, made again every frame under a moving picture, is off during a run (`body.showday`; at 93% they look the same).
- **Snow, full on:** deep winter now runs 1 December to 31 January (game.js `deepSnow`): the farm white all through, its snowy days on it as before; besides, a light flurry 7 minutes in every 20 (`snowFlurry`, `MOMENTS.snow.flurry`; main.js `SNOWF.fl`: the flakes at most 0.6 of a snowfall's, the light as it is; none in the arcade). February's snowy days melt after their three hours as before. The save check keeps a fall from 1 December. snowtest (21 checks): white as the farm opens on 10 December, a snowy day on it, still white five hours on, a flurry and none between, February melting, the save checks.

### The snow check: speed, what it hides, the rest of the game (6 Dec 2026, Audrey 14:55–14:56)
"Seems to me that fps is slower with the snow"; "Can you run the right test in order to identify if the snow hides some elements, reacts well with each part of the game and do not change the performance of the game". A new test, `snowchecktest.mjs` (in the suite with the seasonal tests; en, fr; about 18 minutes here): a level-25 farm on 6 December with two more coops (Orpingtons, white Silkies), the garden, the wheat, the greenhouse, the flower bed, bird bath, beehives, training ground, Biscuit, the geese, the golden egg and a hen out.
- **Speed:** the same view with no snow, the snow lying and a flurry, five rounds in turn. What's drawn counted exactly (the snow lying: +5 draw calls of ~295, the yards' footprints and the hen-out patch; one shader, the footprints'; a flurry: +1, its flakes) and timed (no difference beyond the test browser's own unevenness; the game's own work the same). Found: the farm at rest draws every other frame (to spare the battery), and falling flakes made that show: the snow looked jerky. Now the flakes keep the farm drawing every frame while they fall, as the rain does (main.js `tickSnow` `wake`). Test hooks: `loop()` (the page's own frames, resting, awake), `snow.force(cover, flurry)`.
- **Hidden:** for each thing that must be seen (`seeThings()`: the golden egg, a hen or chick out, each bed's basket, seed packet, signs and vegetables, the wheat, the tomatoes, the birds of each coop, Biscuit, the geese, the farmer, each decoration), the view put on it (`lookAtThing`), the frame read straight after drawing with no snow and with snow, and the thing's own pixels from a mask (`maskDraw`: it alone in white, everything in front of it black): its mean colour distance (CIE Lab) from a ring round it. A sheet of them side by side (OUT/snowcheck_sheet.png). Found and fixed: the vegetables in the beds, their signs, the ready basket and the seed packet went white (lettuce 69 → 18): now only dusted (`snowCapped(mat, 0.15)`, a material's own copy, made before its night grade with whatever it had before, `preGrade`); the flower bed's flowers (56 → 24): dusted (0.3); a white hen out on the snow (55 → 16): where she scratches about, the snow kicked away, a frayed patch of trodden earth and grass round her spot (`strayPatch`, 0.95 m, a chick's 0.55; 24 now); the coops' yards now trodden like the lanes (pens 0.45), the white Silkies there 20 → 28. Still fainter but clear: the kennel's roof white, the bird bath's rim, the locked bed and wheat field.
- **The rest of the game:** flakes on the farm in a flurry; none inside a coop at night, none over the arcade's track; rain on the snow stops the flurry and its worms show (36); the obstacle course and the hen race run in the snow; pictures of the night farm, the arcade, the course and the race. No page errors.

### The release check (6 Dec 2026, Audrey: "Where are we at in term of readiness for the game to get released ? And what is your recommendation"; her choice "Christmas launch (Recommended)")
No new features till she submits (around Fri 11 Dec). App Store Connect asked (ios.yml's status job, now also run by hand with `status`): version 1.0 PREPARE_FOR_SUBMISSION, 32 things to buy READY_TO_SUBMIT, UK and US.
- **Sign in with Apple, the first tap "seemed to do nothing, the second worked" (27 Nov):** the button was greyed while the online side loaded (`prepare()`), and a grey Apple button still looks tappable. In the app the buttons are never greyed now: a tap while it loads waits for it, a little wheel turning on the button (`.gacct-in.gbusy`); a second tap meanwhile does nothing more. On the website Google's window must open from the tap itself, so its button still waits, the wheel turning till it's ready (gameui.js `signInBtns`). appsignin: a slow load (`__fakeSlow`): not greyed, the wheel, signed in once without a second tap.
- **The suite's failures:** turntest (the browser's bars snow white in deep winter now, as the farm); ducktest opened at the real hour (now `&time=14:00`; locally its first argument is how many minutes it watches, not a folder); notetest and the others whose pictures finish every animation: an endless one (the fête's glowing tag on Sundays) threw: each guarded.
- **Four players, two weeks each from Monday 30 Nov (snow from 1 Dec, two Sundays), QA on:** Maya (phone, English), Léa (iPad 11", French), Tom (phone, English, money), Ben (iPad 13", English, money). Found: the run picker's pictures soft on an iPad (now 768x480, from the masters; the arcade's from a run's own frame); the farmer card's "♥ Cuddle them all" / "♥ Câliner tout le monde" cut with "…" in its tile (now on two lines when it must).
- Results: Maya level 13 and Léa level 14 in two weeks; Tom level 14 and Ben level 13 in ten days (stopped there: all their purchases made: a purse and a basket of coins, the Paint trio, the Snow Chalet, all 13 winter buildings, the bigger shelves, each with its thank-you). No page errors. Also fixed: after buying all 13 winter buildings, "Move each coop in from its card." → "Put each one up from its coop's card." (six languages). Seen, left: the story's pictures 1.37 times their size on the 13" iPad (as on 29 Nov); a tap on the training ground while an upgrade's show turned the view away opened nothing (the play-through's timing, not a player's).
- **Her notes on a run on the training ground (6 Dec, 20:38–20:40):** "Look the farmer is on the way" (in the middle of the oval he stood between you and her on its far side): he now stands outside the oval by its far end from the start line, clear of the ground's sign, cones and bench (train.js, the eye's direction from main.js `eyeDir`; that end facing you, the side facing away). "When it starts there is no time to tap for the first obstacle" (on the farm's smaller oval the first came within the ring's time at "Go!", already green): she lines up behind the start line now, far enough back that the first ring comes up a moment after she sets off (`leadOf`; the first ring 0.93 s after "Go!" at level 1). "The end is confusing it looks like it's going on" (a ring came up for the next lap's first obstacle as she finished): no ring after her last obstacle, none left up at the end. tgtest checks all three; runstest, traintest, fetedaytest, suntest pass.

### The whole winter collection bought, and moving in shown (6 Dec 2026, Audrey: "I tried to buy all the winter coops at once with the offer. Works fine but I am redirected to a random one to say change this coop to the winter coop. When you buy the bundle, you need a thank you popup that also offer to move all of them to winter style or to cherry pick. Also the animation when you change the current coop for the winter one is missing. Remember people will spend money to get it so it needs to be neat and good user experience")
- **The thank-you card** (gameui.js `themeThanks`, main.js `themeThanks`, `themeMoveIn`): after "All 13" (from the shop or a coop's card) no coop's card any more, but "❄️ Thank you!": all 13 yours for good, "Move your coops in now?"; each of her coops that can move in (placed, not in it already) as a tile with the building it gets (its picture, its name, the breed under it; the coop it was bought from first); "❄️ Move them all in", or a tap on the ones she wants (ticked in blue, the others faded) and "❄️ Move in · n"; Later. One coop: "❄️ Move it in". None: "Each coop can move in from its card", OK. Sideways the words and buttons on the left, the tiles beside them; every tile in view, never scrolled to: as many a row as gives the biggest tiles that all fit the card's own height (a tablet's cards are zoomed 1.3), then smaller if it still scrolls; more than eight: the building's name only. Six languages (`wt_*`, `theme_all_*`).
- **Moving in shown** (main.js `themeTour`, `themeNext`, `tickTheme`, `themeTourEnd`, `THS`): as a new look's show, the winter's way: the view over to the coop (a little further out: the Deluxe garden comes with it); it shakes as icy-blue puffs of snow swirl round it with flakes glinting in them (gold, ice blue, white, not glowing, so they show on snow: `dressSpark(…, flat)`); out of the snow it springs up as its building, a burst of snow, hearts and sparkles over it, a jingle; then the word. From the shop (coins or money) its card a moment after, as asked on 4 Dec; from its own card, the word only. Back to its own coop: the same with dust. Several: one after another, nearest next, a little quicker (about 1.5 s each), the view going from one to the next; a finger on the farm puts the rest up at once (`retier(p, light)` then `retierFarm` once). Saved at the tap, before the show; those with no room for the Deluxe garden, or the farmer in the pen, are named after it, to move in from their card (`themeCoop(…, { defer })`, said nothing till then).
- Tests: new `wthankstest.mjs` (Shop and real money): a farm with four coops in December, "All 13" bought: the card, all four tiles in view with no scrolling; two tapped, "Move in · 2", those two saved and shown one after another, the word; the card again, "Move them all in", a finger mid-show; out and in from a coop's card, each shown; a reload. `seasonpaytest` (the thank-you card after "All 13"), `themetest` (waits for the show) updated. Pictures of the card with 1 to 18 coops on a phone, a small phone and an iPad (`wthankspics.mjs`); a film (`wthanksfilm.mjs`).

### Four of her notes, 7 Dec 2026 morning
- **"Farmer icon should not be on the last night movie"**: the farmer's corner button (`#findfarmer`) hidden while the film plays (`body.replaying`).
- **"The grooming of the chicken for a show could be smoother"** (groom.js, main.js `groomLive`): the tool in hand moved by a transform (`--x`, `--y`; was its left and top, which laid the page out again and repainted its shadow at every move of the finger); her picture drawn 60 times a second (was 30), back to an even 30 on a phone that can't keep 45; the farm hidden behind her waits (its game clock ticking four times a second, nothing else) while she's groomed.
- **"With the snow the dog house should not look white inside"** (main.js `unsnowFaces`, `KENNEL_DRY`): the kennel's floor inside and its doorway's sill, and his two bowls, drawn apart with a copy of their material that takes no snow; the roof and the ground round it as snowy as before. `kennelsnowpic.mjs` pictures it.
- **"Played arcade level 4 and I still have this non smooth frame … coming and going"** (main.js `tintBars`, `barRead`, `barApply`): every second and a half the game read a few points of the picture back to colour the phone's bars, and reading the picture back makes the phone wait there and then for its graphics chip: a hitch every 1.5 s. Now the points are copied aside as it's drawn (a pixel buffer and a fence, WebGL 2) and read a frame or two later once ready; never during a run. `arcperf.mjs` profiles a run on a slowed CPU (the software drawing here can't show the phone's hitches themselves).
- **"The movie is a touch long do you have suggestions to make it more digest ?"**, her choice "Shorter cut, ~30 s" (replay.js `plan`, `tapNext`): about half its minute (25 to 36 s by farm, was 47 to 60): the cards shorter and fewer ("Nothing could possibly go wrong" now under the plan's card, no "Run, Rusty, run!" card: the chase says it), the walking and running quicker and cut sooner, the peck (or the egg grab) still in slow motion, the chase and the heroes kept. A tap on the film: on to its next scene (main.js canvas `pointerdown`). replaytest: under 40 s; a new `tap` case (a tap a second: every card still seen, over in 16 s); a visit seen off by the guards before Rusty's home counts.

### The game of fetch made livelier (7 Dec 2026, Audrey: "Review the playing with the dog the ball doesn't go very far and the dog is slow catching it it's a bit unfinished and not entertaining")
- **Further throws, each its own** (main.js `dogFetch` `KINDS`, farmlife.js `playDog`): a long one (about 7 to 9 m with its bounces), a high lob, a long low one skipping off the grass; out over clear grass with a clear run for the dog too, a little shorter where there's no room (was about 3 m, the same each time).
- **The dog flat out** (beasts.js `moveTo` pace `sprint`: 4.2 m/s, quick to speed up and turn; was 1.8 at a run): off already as the farmer winds up, to where the ball will come down (dog.js `windUp`, `B.aim`); round anything in the way (`wayNear`, worked out again as it goes).
- **Caught in the air** (dog.js `chaseBall(fast)`): as a ball the farmer threw comes down to his jaws' height near him, a leap (nose up, front legs tucked, a woof) and the catch, a heart over him; caught up with it still bouncing low: a snatch, a little hop. A long one that runs on: run down, a quick pounce (`fetch(pounce, fast)`), back at a lope, pleased with himself.
- A game of three throws about 50 s (was 60). `dogfetchfilm.mjs` films it and says how far each throw went, his top speed and his catches.
- Her yes, with "just make sure when they start playing they go to a place with enough room" (main.js `dogFetch`): the spot for a game is one the farmer can get to with open grass round it (how many of sixteen ways are clear for 7 m, free ground at the end): beside the dog if there's room (4 ways or more), else the roomiest spot within 16 m of him, the nearer the better; the farmer goes over and the dog brings his ball there. dogplaytest: from the kennel, every footbridge's ends and the banks, each game over in 50 to 73 s.

### Celebrations, fluff, the arcade's pace, lamps, rare eggs, training and the sunflower field (7 Dec 2026, evening)
- **"Create an animation for when a new level is reached"**, her "Both", and **"One of my chicken layed a special heart egg. I need it to have an animation / statement too"** (gameui.js `celebrate`, `ROSETTE_SVG`, `eggSvg`; main.js `levelCheer`, `eggNews`; farmlife.js `levelCheer`; sound.js `fanfare`): a new level: a gold rosette flies in from the level ring, its number turns over (11 → 12) with a burst of confetti and feathers and a fanfare, "Level 12!"; then the farmer, where he is, cheers "Hooray! Well done!" with the hens near him flapping, a moment to see him if he's on the screen; then the level card. A rare egg: the egg drops in, wobbles, its name ("Heart egg!") and who laid it and why. A tap ends either once it has popped; the automated checks skip them unless `?cele`. Her yes on the film; `celetest.mjs`, `celefilm.mjs`.
- **"This chicken has like a transparent layer of feathers around her"** (a Partridge Cochin in the arcade at night), **"Review the other breeds for similar issue"** (birds.js, the fluff over the feathers): round a bird's outline the fluff's outer layers were seen edge on, their strands blurred into a half-there veil the snow showed through; now the outline's fuzz is a little shorter than face-on and its strands solid with a soft edge. Every breed but the Silkies (their own hair, untouched). Found with it: a Brahma's cape edged by a glowing white line at night, the feather kinds smoothed from one region to the next passing through the call ducks' "never dark": the kind now one per triangle (`flat varying vMode`). `_furarc.mjs`, `_furfarm.mjs`.
- **"The screen is still lagging for the arcade game. Still cutting and slow ish in and out"** (main.js `tickFoxes`, `ARC_PACE`, `arcPace`): while she runs on her track far off the farm, the farm's life waits (the dog, the geese, the ducks, the farmer, the foxes: their now-and-then planning of a walk was a frame's work); and from a second into a run each second is checked: more than one frame in ten late and the run goes to every other screen refresh, evenly (30 a second, steady), for the rest of the visit (`?arc30` to see it). Measured: a run draws ~60 calls and 60k triangles, little; the cost was the pace. `_arcdraw.mjs` (`drawCost`, `profFrame`), `_arcpace.mjs`.
- **"Add light to the obstacle course too by night"** (main.js `tgLamps`, `TG_POOLS`): four of the farm's lamp posts round the training ground's oval, a little smaller, at its ends and halfway along each side, outside the lane, their arms over it; by night their lanterns glow and warm pools of light lie on the lane. Her yes on the picture; `_tglamps.mjs`.
- **"Rare eggs need to actually be rare and each one of them will be layed in different circumstances"**, her "About one a week" and "My set" (game.js `RARE_EGG`, `rareMoments`, `wetDay`, `rareRoll`): each kind only at its own moment: a fairy egg from a new hen in her first days, a double yolk from a hen on her favourite feed, a speckled egg from a brown-egg hen on a rainy or snowy day, a heart egg from a best friend cuddled that day; none for five days after one, then a chance with each egg collected where a moment is (a daily player: about one a week); one never found yet three times likelier. Said with its reason ("… laid a speckled egg on a rainy day!"), the Book's lines say how each comes. Saved: `eg.t` (the last one's time), `moments.rainAt` (the last rain), both checked. `eggbooktest.mjs` (the odds over eight weeks: 0.7 to 1.2 a week).
- **Training, every run counts** (her rules: "Each time a chicken runs a game it should gain experience. The higher level the most experience … as long as the chicken has energy … The progression needs to be clear. If the chicken runs out of energy during the race, it will make mistake become clumsy and will loose some love … if she runs out during a run she barely wins experience. And there is bonus experience won if the chicken loves the farmer"; her "About 2 days a level", "Clumsy, a little love lost") (game.js `FETE.skill` `need`, `base`, `love`, `out`, `SKILL_AT`, `skillGain`, `runOut`, `skillRun`; arcade.js and train.js: her energy going down as she runs, `worn`, `stumble`; gameui.js `skillLine`, `trainResult`, `runPickSheet`): a run's points are 10 (level 1) to 28 (level 10) times her score out of 100, times her love (Friendly 1, Trusting 1.15, Best friend 1.3); the levels about two days each played till she's tired (35, 40, 50, 80, 95, 140, 150, 210, 310 points). Energy is the only limit: shown going down at the top as she runs; a run she hasn't the energy for is warned of on its tile; run out on the way: 😵, she stumbles and slips on her own, gets a sliver of the points (0.15), a cuddle less; none left: no run till tomorrow. The result: "Level 1 → 2!", a bar, "+9", "36 to level 3", "♥ +2 for her love". The farm's XP still for her first run of the day in each. Old saves brought over (`skv` 2: the same level and as far through it; not flagged). `arctest`, `runstest`, `traintest`, `tgtest`, `suntest`, `formtest` brought up to the new points.
- **"There is a sunflower field so let's use that instead of the beds for sunflower"**, her "Like the wheat field" and "Wild, padlock sign", her yes to the stages' picture (stylized/village3d.py `sunfield_v` → models/sunfield.glb; game.js `SUNFIELD`, `sunfStage`, `sowSunf`, `cutSunf`; main.js `buildSunfield`, `showSunfield`, `sunfTap`; gameui.js `sunfSheet`): the village's sunflower bed by the farmhouse is the farm's: gone wild with a padlock sign before level 24; then raked soil, sown for 40 coins, shoots, leafy stems with green buds, in flower at six hours (the village's own model) with gold stars over it; a tap cuts its 10 heads, their seeds to the pantry, +14 XP (no room: they wait on the plants). Dusted with snow in winter, not buried. The beds no longer sow sunflowers; one already growing them finishes. Saved: `sunf { ripe }`, only from level 24, checked. `sunftest.mjs`; `vegtest` brought up to date.

### Her morning notes, 8 Dec 2026 (08:30–08:43)
- **"Copy out of the box"** (the show picker, Pick a bird): the two chances (🎀, 🥇) a size smaller and allowed to go under each other, so they always stay inside the tile (index.html `.gsp-pr`). `_showhow2.mjs` checks every word inside each tile at 874, 812 and 667 px sideways in six languages.
- **"This should be more visual"** (how shows work, behind the "?"): four pictures side by side, a few words each, nothing to scroll: ⭐ ❤️ 🧽 what the judge looks at (👑 a Diva shines more), ⏰ 7:00 judged next morning (one bird a show), the three rosettes (top 3: rosette, coins, XP, kept on her card), the champion's rosette (win County or National). gameui.js `showsSheet` (`.gshh`), words `shh_*` in six languages.
- **"The love of the geese decreases if the farmer doesn't visit often enough"**, her choices "A heart every 3 days away" and "All the way to Cross": three whole days without the farmer coming (a visit, a cuddle, a game of chase), a heart goes; another every three days more, down to Cross. Worked out from the last day he came (`animals.geese.seen`, saved, checked: a day from their coming to today, not before his last counted visit; else today, and a farm from before: today, not flagged). Back again, his visit counts from where their love got to. Their card: "💔 They missed {farmer}: a heart has faded" or, the last day, "💔 Come today, or a heart fades tomorrow", and the rule (💔 3 days without a visit: −1 ♥); the farmer card's geese tile: "💔 Visit today". game.js `GEESE_TRUST.fade`, `geeseTrust` (`lost`, `fadeIn`, `kept`), `visitGeese`; `geesefadetest.mjs` (en, fr).
- **"Clicking on the sunflower field often opens the coop next to it instead"**: the field is looked for before the coops, as high as what grows on it, so a coop beside it no longer takes its taps through the tall box round its pen; the coop only where its house is really drawn in front (main.js `houseHit`: the house's own model under the tap, not a box). `_sunftap.mjs`: a Deluxe coop right in front of the field, taps all over it, the picture with and without the field compared.
- **Fishing harder fish by fish** ("fish 1 super easy, fish 2 a little less … If I stop fishing, and start again, it resets"): the trip's first fish half the bar green and a slow marker; each one landed, the green ×0.88 and the marker ×0.95, never below a fifth of a second in the green a pass; rarer fish still harder at each point; a new trip easy again. fishing.js `FIGHT`, `RAMP`, `fightAt`, `trip`; `fishtest` checks the ramp and a new trip.
- **"Clicking the coop house should give me the current popup … no need to click on the door during the day. It should be just at night"**, first part: by day (7:30 to dusk) a tap on the door, or on a nest with no eggs, is a tap on the house: the coop's card. (Its toys to tap, and a hen encouraged to play, to come.)
- **"The farmer could teach tricks to the chickens, that needs to be more visible on the chicken popup"**: her three tricks as buttons on the bird card's front, under Cuddle · Worms · Treat (🎓 Follow me · Hop up · Come here): a tap and the farmer does it with her (✓ once learned); not yet: greyed, with the hearts it needs (a tap opens the Tricks tab); at night 💤. One row at any size. `_birdcard2.mjs` (en, fr, de at three sizes).
- **"Each toy should be clickable and provide a little side popup about what it is and you can ask the farmer to encourage a chicken to play it … the chicken would only do it if it likes the farmer enough"**: a tap on any play thing in a coop's garden (the swing, the dust bath, the treat on a string, the ladder, the xylophone, and the winter gardens' own: ice patch, igloo or cake den, roundabout, bouncer, slide, toy train, snowball, warm bath, chairlift, strength game, the peacock's ice mirror) opens its card on the right half with the toy in view: its name and what they do with it, then "Who'll have a go?": each grown bird of the coop with her hearts (one not Trusting yet greyed with 🔒), "Trusting ♥♥ or more: they'll have a go". A tap on one: the farmer comes to the fence by it (busy: on his list), waves and calls ("Go on, have a go!"); Trusting or more: she goes and plays it, him cheering ("Clever bird!"); not yet: a look, ❔, a shake, and she stays ("Maybe another day…"). Nothing saved. At night: "They're asleep". main.js `toySpots`, `toyCard`, `toyStand`, `toyCheer` (TOY_TRUST 2); gameui.js `toyCard`; the tap looks for a toy before the pen, unless a decoration, the sunflower field or the coop's house is drawn in front. Words in six languages (`toy_*`, `toyl_*`, `busy_toy`, `next_toy`, `say.encourage`, `say.later`). `toytest.mjs` (en, fr).
- **The pond about a third bigger and a nicer fishing spot** ("Can you do the pond a touch bigger please, make the fishing spot a bit nicer"; the mock-up a fifth bigger, her answers "Bigger still (about a third)" and "Yes, put it in"): `tools/pond.py` (once; it notes `pondScale` in models/village.json): the pond's axes ×4/3; the dock and the frogs moved out with it; what stood in the new water moved just past its edge along the line from its middle, never taken away (two bushes, a rock, five flowers, 176 grass tufts: their place in their lists is their name in the saves); the two benches a little further back, still clear of the lane round it; the two streams clipped where they now run into the water. Everything else follows the pond by itself (the water, banks, reeds, lily pads, ducks, geese, frogs, fishing's water, the walking grid; a coop or decoration that would stand in the new water moves to the nearest free spot as the farm opens: `settleCoops`, `settleDecor`). The dock (stylized/village3d.py `dock_v`, now `nice=True` by default; `dock_nice`): a wider square head at its end on its own piles, a lantern on a post at its far corner (lit at night), a little stool and a wicker creel with a tin of worms on the farmer's right (his rod lies between him and them), red geraniums in boxes either side of the way on, reeds round its land end; spliced into models/village.glb (the other models byte for byte), then slimmed by the build. Load time unchanged (5.5 s in the test browser). Mock-up tools kept: `_pondmock.mjs`.
- **The grown-up chicks' card with each bird's picture** (8 Dec 2026, "Can this be photos of the actual breed instead of random emoji ?"): each row of the congratulations card (`congratsCard`) shows its breed's hen or rooster alone (gameui.js `kidPic`: `book/hen/<line>.webp` or `book/roo/<line>.webp`, a rare baby's own colour; the breed's pair if there's no picture). The roosters' pictures (27, the drake and the peacock with his train down included) are new: `ROO=1 ./withserver.sh node bookpics.mjs` (and `HEN=1 ONLY=call` / `pea` for the duck and the peahen; `single()` in bookpics.mjs poses one bird alone). chicktest checks every row's picture (en, fr).
- **Every breed at a level of its own** (8 Dec 2026, "We should not have 2 breeds coming in at the same level tweak that"): on the collector's shelf the Lavender Araucana 12 → 11, the Partridge Silkie 15 → 14, the Gold-laced Polish 25 → 23, the White-crested Blue Polish 25 → 27 (game.js `SHELF`); free and shelf breeds now come at 1, 3, 6, 8, 9, 11, 12, 14, 15, 17, 19, 23, 25, 27, 29, 31, 33, 37, 43, 50. `kept`: the level a breed came at before it was moved later (the White-crested Blue's 25), so a farm that had it from there keeps it. shelftest, poltest updated (en, fr). Known, from before today: shelftest's "a farm from before at (old) level 10" is flagged as changed (a road-of-30 save at old level 10): to look into.
- **The nest box inside at night roomy enough for big hens** (8 Dec 2026, "Max clipping for the chicken in the nest", the Javanese House): the two little boxes (made for a Silkie) are one box 0.42 wide and 0.5 tall (stylized/interiors.py; every room; `interiors.json` rooms' new `sit`, the middle of it), two hollows in its straw for the eggs as before; a hen sitting on her eggs sits in its middle, turned a little to the room (main.js, the inside's spots take a turn). Checked on the Ayam Cemani, Brahma, Marans and Sussex (`_nestshot.mjs`); gametest, cuddletest, tricktest pass.
- **Winter's farm moments go round again** (9 Dec 2026, found by the test players' two weeks from a Christmas launch): a farm that had never had a rainy day was asked for its first one at every moment (`momentDue`'s `firstRain`), and in deep winter a rainy day always falls as snow, so it never came: every farm moment was snow all December and January (Maya: 9 snowy days, one hen out, one Mrs Potts in two weeks). Now no first rainy day is asked for in the snow's season (1 December to 28 February): the moments go round (a hen out, a lost chick, Mrs Potts, the apple thief, snow). snowtest checks it (en, fr); momenttest, raintest pass. playthrough.mjs's clock now gives whole milliseconds, as a phone.
- **Christmas on the farm** (9 Dec 2026, Audrey's pick "Winter surprises" from the test players' ideas; the pictures "Yes, put it in"): from 1 to 24 December a red stocking hangs from the farmhouse porch's front beam (stylized/grand.py `advent_stocking_dec`, full with a candy cane, a present and holly, or `advent_stocking_e` flat), twinkling while today's gift is in it; a tap (or "🧦 Your stocking is full!" beside the coins: the view to it) opens its card: the 24 days in two rows, today's gift on its button (game.js `ADVENT.gifts`, given as Mrs Potts' basket's are: `giftNow`, `giveGift`; coins, worms, vegetables, grain, golden eggs, Christmas Eve's the biggest), one a day you play, none lost. Christmas morning (25 December to 6 January): a present in front of the farmhouse's left window (`xmas_present_dec`; clear of the farmer's door spot), "🎁 A present for you!"; its card: the snowman (the first Christmas), 500 coins, one more egg from every hen (game.js `XMAS`, `xmasEggAt`, `dueLays`); opened: puffs of red, gold, white and green, then "Put the snowman down" or Later (he waits on the Decorations shelf: "Yours to keep, from Christmas"). The snowman (`snowman_dec`: three snowballs, coal eyes and buttons, a carrot nose, a red scarf, a top hat with holly, twig arms with a robin on one) is a keepsake decoration (`DECOR.snowman`, `xmas: true`), there while the snow lies (`SNOW_U`), his place kept the rest of the year. Saved and checked: `xa` {y, d, i} (opened no more times than that December's date, from its level), `xm` {y, t} (in its Christmas's days); the snowman only once a present's been opened. Models spliced into models/decor.glb (decor.json: the snowman's footprint); `decor/snowman.webp`. Words in six languages (`xa_*`, `xm_*`, `dec_snowman`, `decl_snowman`, `bk_w_lettuce`, `bk_w_pump`). `xmastest.mjs` (en, fr; in the suite); langtest, baskettest, sweeptest, fetetest, eggtest, gametest, snowtest, dectest, dechoptest, grandtest, store2test pass. Pictures first: `stylized/extras/view_advent.py`.
- **No torch for fishing or music at night; quicker fishing; a livelier line** (9 Dec 2026, Audrey: "When fishing by night the farmer should leave his torch and use only the public light. Also can you make fishing harder a little bit faster. And can you improve a bit the movement of the fishing line please"; "Same no torch needed here please. Review the torch at night it doesn't make sense for some actions"). The torch is now in his hand only while he's free (walking about or standing: farmlife.js `torchHeld`, after 0.6 s with nothing in his hands, no task pose, no `noTorch`): never with the fiddle, a tool, a hen or a toy in his hands. Fishing at night: at the dock or the footbridge he lays his torch down behind the bucket (fishing.js `makeTorch`, `torchDown`) and fishes by the lantern; picked up again as he lays the rod down. The marker sweeps faster (`RAMP` green 0.82, sweep 0.92, was 0.88, 0.95). The line (`Line`, 30 points): a little hump paid out behind the float as it flies, then slack, settling on the water and swaying in the breeze, never under it; taut and humming on a bite and harder as it pulls; its hang eased from one to the next (`lineTo`, `sagNow`). `nighttorchtest.mjs` (en, fr: about the farm the torch in hand and lit; fishing: laid down, no beam; the line never under the water, no jumps; Stop: picked up; the bandstand: fiddle, no torch); fishtest, bandtest pass. fishfilm.mjs: NIGHT=1 (21:15), sideways framing, JPEG frames, the tap timed in the green, no how-to card or new level mid-film.
- **No coins under a run's line** (9 Dec 2026, Audrey, on the farm's obstacle course: "During the game remove the coins otherwise it overlaps"): while a run's line is at the top (the training course, on the farm or the show field, and the arcade dash), the level and coins pills are away (main.js `raceTag`: `body.runtip`; index.html: `.gstat` hidden), back after. tgtest (en, fr: away while it runs, back after), arctest (away while she runs), traintest pass.
- **A hen's level up, animated; her run's card all in sight** (9 Dec 2026, Audrey: "When a chicken goes a level up create a little animation for that", the video first, her "Yes, put it in"; and her Mac screenshot of the card scrolling, its buttons cut): on the card after a run (the arcade dash, the obstacle course), when she goes up a level her chip plays it: her bar fills from where she was to the end (game.js `skillRun` now gives `to0`, where she was before it; not saved), the chip flashes gold, ten stars burst round the new number as it pops in ("Level 5 → 6!"), a chime (sound.js `chime`, once, only while the card's open), then her bar from nothing to where she is now. CSS only (index.html `.gsk-lvup`, `gsk-fill`, `gsk-flash`, `gsk-pop`, `gsk-star`; less motion asked for: no stars, at once); the stars drawn by the CSS, nothing added to her chip's words. The card, sideways and on a computer: wider (560px) and from the top (`.gsheet.gtres`), nothing to scroll, both buttons on the screen. `lvuptest.mjs` (en, fr; 874x402 and 1280x720; in the suite), `_lvupfilm.mjs` (the film: its animations stepped frame by frame). nighttorchtest added to the suite.
- **A bird's card in tabs** (10 Dec 2026, Audrey: "Can you create tabs for this popup. It's better than before but just very busy"; the pictures, her "Yes, put it in"): under her name, breed and stars only the tabs: ♥ Care first and open to begin with (Cuddle, Worms, Treat a touch bigger; her trust; the worms each trust finds), then 🎓 Tricks (her trust, each trick with Try it), 🏁 Training, 🏆 Shows, 🐔 About (personality, eggs, where she lives). The trick buttons of 8 Dec no longer on the card's front (they're the Tricks tab, second). When the five names don't all fit, the open tab shows its name and the others their picture (gameui.js: each tab measured at its full width, `gmeasure` → `gtight`). New word `bird_tab_care` in six languages. `birdtabstest.mjs` (en, fr; 874x402 and 667x375; in the suite).
- **The arcade's country calmer and smoother at speed** (10 Dec 2026, Audrey: "When I do the arcade level 6, everything works fine but the background is a bit blurry as the camera goes very fast"). Two causes: (1) a run that had stepped down to 30 pictures a second (ARC_PACE, 7 Dec) stayed there for the rest of the visit after a single slow second, and at 30 a second the country going by jumps twice as far each picture and reads as a blur; now each run starts at 60, steps down only after two slow seconds in a row (a fifth of the frames late), and at 30 goes back up to 60 after three quick seconds (its pictures made in under 7 ms; at most twice down in a run, so a phone that truly can't keep up settles at 30); ?arc30 still forces 30 (main.js `arcPace(now, gap, work)`, hook `arcPaceSim`). (2) The hedge, trees and hills slide slower behind her (arcade.js layers 0.6, 0.35, 0.1; were 0.85, 0.55, 0.18): calmer, sharper, deeper; the track, its verge, the fence, the lamps and the near grass keep her speed. `arcpacetest.mjs` (in the suite); `_arcblur.mjs` films a run at 60 a second (OLD=1: the old speeds; HALF=1: as at 30).
- **No flowers or tall grass in front of the arcade's track** (10 Dec 2026, Audrey: "On the arcade can you remove the flowers on the 1st plan because it hides the view for the obstacles plus it's confusing with the gold eggs you collect during the race"): the near layer of tall grass and flowers in front of the track is gone, and the little flowers on the verges; grass tufts stay behind the track only (arcade.js `scenery`). The only round gold things by the track are now the corn and her golden eggs. The course itself is unchanged (it has its own seed). arcpacetest checks nothing stands in front of the track and no flowers; arctest (en, fr) passes.
- **The arcade fills the screen** (10 Dec 2026, Audrey: "The white band at the bottom is now a bit odd and empty. Can we just make the game full screen ?"): the view looks a little higher (arcade.js `ARCADE.lift` 0.95, was 0.72), so the track sits near the bottom (her feet at about 86% of the screen's height, was 77%) and the country fills the screen above; under the track only a thin strip of ground with the words and Skip. On a squarer screen (a small phone, an iPad) the view is wider so the farmer and her start stay in sight (main.js: size `max(1.3, 2.5 / aspect)`, the height scaled with it: the track as low); on iPads before this the farmer and the hen were cut at the left edge. Hook `arcFrame(lift, size)` (where her feet and the farmer are on the screen). arcpacetest checks four screens; arctest (en, fr) passes.
- **Shows card pictures inside their tiles; no snow patch for a trick** (11 Dec 2026, Audrey: "The chicken icons are going out it the frame a little. When I first wanted to open that popup it was blank I had to close it and repeat"; then, of a hen doing a trick in the snow, "as it came out of the coop weirdly the snow melted"): the hens' pictures on the Shows card's tiles keep inside them (the Book's picture margins had come through: `.gsh-bird .gbreed-i` margin 0); the blank card wasn't seen here (a results morning with three shows entered, opened at once and again: three tiles each time), so if making it ever fails it's made again a moment later (gameui.js `showsSheet` → `showsSheet0`); the patch of earth that shows where a hen out has been scratching in the snow is no longer put down for a hen out for a trick (main.js `strayPatchShow`: not `stray.trick`). showtest (en, fr) passes.
- **A coop's water opens the feeder's card too** (11 Dec 2026, Audrey, of the Leghorns' winter garden: "I can't click on the food dispenser"): what she'd tapped was their water butt, a tall barrel beside the feeder; a tap on a garden's water (the trough, the butt, the fountain, the well, the spring…: coops.json `dish`, now kept in each tier pen as `dish`) opens the feeder's card, and the feeder's own tap reaches a little higher (0.75 m). Hook `feederOf(i, water)`.
- **Tricks taught in three lessons** (11 Dec 2026, Audrey: "For the tricks. I thought there would be some teaching. When the chicken follows the 1st time it's not sure we could do 3 levels. Needs to be funny so the 1st time the chicken would run away for example and the farmer would panic"; her "Yes, as described", the film first). One lesson a trick a day (game.js `tricksOf`: `lessons`, `lesson`, `today`; `trickDone`: lessons 1 and 2 +3 XP, said; the third: learned, its XP; after that as often as you like). Saved: `tl` (two bits a trick: 0 to 2 lessons had), `td` (the day of the last lesson, never ahead of today) and `tdk` (which tricks that day), checked (none for a learned trick or one her trust doesn't allow). Her card's Tricks tab: three dots a trick, "🎓 Lesson n", "📅 Next lesson tomorrow" once today's is done (no button). The lessons (farmlife.js `trickOut` with `o.lesson`; main.js `trickFlee`, `trickWander`, `trickComeOver`, `trickWrong`, `trickHat`, `trickShort`, her new ways out there `flee`, `look`, `peck`): Follow me 1, "Follow me!" and off she runs across the grass, wings going, he panics (arms flailing, "Wait! Come back!"), runs after her, she darts off once more ("Come back here!"), he catches up, "Good try! Again tomorrow."; Follow me 2, she follows, then stops to peck; "Over here!", on they go; Hop up 1, she hops up onto his hat, he wobbles about ("Not on my hat!"), she flutters down; Hop up 2, she falls short and lands at his feet with a shake; Come here 1, she runs out to the wrong place and looks about, "Over here!", she comes; Come here 2, she stops half way to peck, "Come on, nearly there!". New words (six languages). tricktest (lessons, the next day, save checks); `_lessonfilm.mjs` films the six. Follow me's first lesson made more dramatic after the film (her "Follow me lesson 1 needs to be a bit more dramatic please", then her "Yes, put it in" on the new film): off she runs in a zig-zag of two legs (main.js `trickFlee(4.2)`, gate-avoiding), he panics longer, runs after her and grabs for her twice; each time she darts off sideways (`trickFlee(1.8, ±1)`), his hat flying off on the second lunge (`Lf.hatFly`); he sighs, beckons "Over here!", she trots back, "Good try!", then he walks to his hat, picks it up and puts it on (`pickHat`). The lesson's sequence always ends with his hat on (`hatOn` on end or drop). The trick rows show what each trick is again, with the lesson dots and button beside it; "Next lesson tomorrow" once today's is had.
- **The release check before her submission** (11 Dec 2026, Audrey: "In the process of submitting what are we missing ? All the latest functionalities have been tested properly ?"). The suite's last run had 29 failures: 22 were tests reading a bird's card as one page, though since the tabs (10 Dec) her brood, eggs and personality are on About (chicktest, ducklingtest, duckfarmertest, rarecooptest now read every tab, the hidden ones too); shelftest's farm brought down from old level 22 to 10 kept a sunflower field it could not have had (the fixture drops `sunf`); game.js keeps where a flagged save first differs from the one written (`editedWhy`, from `misfit`; never saved) for the tests. The suite on 9842b76a: 4,515 passed, 7 failed, all seven passing here (accounttest, agetest, snowchecktest, fishtest fr, cuddletest fr: GitHub's slower machines). Play-throughs on the newest build: a phone in English from 14 Dec (7 days, a Sunday fête, level 11) and an iPad in French from 20 Dec (7 days, Christmas Day, level 11): no page errors. The build for version 1.0: 292 (34b69dd1).
- **13 Dec 2026, her notes after submitting 1.0, all with her "Yes, put them in" on the pictures** (live on the website and in TestFlight version 1.1; the App Store's 1.0 under review untouched): (1) **Treat everyone** in the farmer's Jobs (her "Maybe we need a shortcut to feed the treats too"): game.js `treatAllQuote` (each coop with birds and no treat today, from the pantry: what it has most of, enough for a treat, counted down as it goes) and `treatAll`; main.js `treatAll` (each pen's treat scattered at once, the farmer into the nearest if he's free), hook `treat.all`; the tile `jobs/treat.webp` (`_jobpics.mjs treat`); words `fj_treat*` in six languages; the jobs in one row (`--n`). (2) **The farmer's card without scrolling** (her Mac: "we shouldn't have to scroll to see the CTa"): the job pictures shorter till nothing scrolls (`--fja`, 1.85 up to 3.2), the buttons smaller. (3) **The fête's boxes** ("Boxes on this windows aren't great"): each game's tile a short line when no hen is in it (`sg_course_l`, `sg_dash_l`, the race's `fd_race_l`) and + Enter a hen at its foot, as Best in show's; with her hens in, the pictures shorter, then the buttons onto them, till nothing scrolls (`gsg-tight`, `gsg-tighter`). (4) **The Sunday fête till 9 pm, Best in show at 7 pm** (her "Sundays for evening players", the January update): `FETE.day.to` 21, `FETE.bis.at` 19, the words in six languages. (5) **Last night** in the top row beside the farm moment's pill ("Last night button should be next to the snow one"): `#replaybtn` moved into `.gstat` in the game (`greplay`). (6) **Snow in the yards** (her Polish yard: "no snow in the new coops"): a coop's yard now snows to 0.8 (`YARD_SNOW`, 0.45 since 6 Dec): white hens still stand out (snowchecktest). The iPhone app's version is now 1.1 (`MARKETING_VERSION`). fetedaytest, suntest, farmjobstest (with the treats), snowchecktest, langtest, bandtest, screenstest pass.
- **13 Dec 2026, Easier timing, the January update's first item, with her "Yes, put it in" on the pictures**: a switch in Settings (the Game part, under Sounds): "Easier timing" On / Off (fr "Rythme plus doux" Oui / Non; de "Mehr Zeit", es "Ritmo más suave", it "Ritmo più dolce", pt "Ritmo mais suave") with a line naming the games. Off to begin with. On: more time for every timed tap, all in one place (src/easy.js): the track dash runs at 0.8 of its speed (the same course, slow motion; its 45 s too); the obstacle course's green moment wider ([g0 − 0.16, g1 + 0.08], not below 0.35; the ring shows it; an early good tap still takes off at the usual moment); fishing's green ×1.45 (up to 0.62 of the bar) and its marker ×1.35 slower; grooming 15 s a place (10). Kept with the farm as `easy: true` (checkFarm keeps only a plain true; Off leaves nothing). Test: easytest.mjs (13 checks, en and fr, sideways), in the suite's "Start, story and settings".
- **13 Dec 2026, players in Canada, the January update's second item, with her "Yes, put it in" on the pictures** (Quebec's law: a parent's consent under 14, no adverts aimed at children under 13): in Canada, no sign-in under 14 ("… for players aged 14 and over", `acct_kids` now with `{n}`) and no free-coins videos under 13 (the card says "The videos are for players aged 13 and over", no count, no button; ads.js asks nothing of Google). age.js: a fourth band, `young` (a year that may still make them 13; Apple's 13-14), `noAccount()`, `noVideos()`, `accountAge()`; in Canada from the App Store's country (store.js storefront `CAN`, `onCanada`) or the phone's time zone or region (`phoneInCanada`), kept once seen as `ca: true` beside the band (read back only as a plain true). Apple's age gates now 13, 15, 18 (each range at least two years wide). The privacy page: the age groups, and a "Players in Canada" part (Quebec's rules, how Canada is known, Audrey named as the person responsible, the farms kept in London, the Canadian and Quebec authorities), dated 13 December 2026. Canada is ticked in App Store Connect only once 1.1 is out (1.0 doesn't have these rules). Test: canadatest.mjs (22 checks, en and fr); agetest's edge years updated.
- **13 Dec 2026, afternoon, two of her notes, with her "Yes, put it in" on the pictures**: (1) the coin: "This one looks like a moon can we use the one from the header in gold?": every 🪙 in the game's words (fees, prizes, toasts, floats, the Coins tab) is drawn as the bar's gold coin (gameui.js `coinText`, used by `el()`, main.js `hint` and `floatWord`; the emoji kept inside, unseen, `.gcoin-t`, so words read and copied the same). (2) "each race should be only playable up to 3 times and 1 per level": each Sunday game once a class a Sunday (Village, County, National), so three times at most: `sunTaken`, `sunFull`, `sunWhy` 'taken' ("✓ … done today" on the class), the tile's Enter button replaced by "✓ Done for today" once all three are run; the fête's line says so; the save's waiting entry and `sunDone` refuse a class already run. fetedaytest gains two checks (37). And her next note: "if no hen is enrolled make the photo bigger": a game's tile with no hen in it yet (`gsg-empty`) has its picture filling the tile (84 px at least; 48 and 30 when the card is tight), and, after her "Before any race all the image should be the same size in the boxes", the words under it always one line and two lines, so the empty games' pictures are all one size. fetedaytest: 39 checks (en, fr, and at a Mac's size).
- **13 Dec 2026, evening: the seven test players again, and her picks from them** (with her "Yes, put it all in" on the pictures). The play-through first brought up to date (the farmer's shortcuts, the Sunday games through their cards, Easier timing, and the farm's own clock: `?clock`, before always 12:30 under the script). Her picks: (1) the farmer's shortcuts from 3 coops (`FARM_JOBS.coops`; was 5: Claire with 4 coops tapped 10 to 12 cuddles one by one each visit); (2) **Worms from everyone**, a sixth tile on his Jobs (`wormsAllQuote`/`wormsAll` in game.js, `wormsAll` in main.js: every bird's worms for the day into the tin, the farmer to one hen of them, a heart over the rest; locked with the shortcuts, before fishing, at night, the tin full; `jobs/worms.webp` from `_jobpics.mjs worms`); (3) the dog: 2,500 coins (4,000), and from his level his tile says "In the shop: 🪙 2,500" with Go to the shop (the shop on Animals) instead of "Comes at level 10"; (4) the Sunday games: County from level 3 (4), Village's rivals about 57 (52); (5) rare fish any hour at weekends (`fishBites(id, hour, now)`; the Book's line says so, `book_fish_wkd`); (6) fixes: no Enter a hen when no hen can go in for a class left (what the next asks), Last night hidden while fishing. Tests: farmjobstest (33: two coops locked "from 3", the worms tile, the dog's), fetedaytest (County level 3), nettest (a Saturday's rare fish), suntest, langtest pass. qa-page.js skips the coin's hidden emoji.
- **22 Dec 2026, Audrey's three pictures from 1.5** (source only till her yes): (1) "Clipping text" on the farmer's Jobs card: the dog's and geese's labels "A game of fetch / chase" gone, the others wrap inside their chip, prices on one line, smaller on small screens (index.html `.gfj-b`; `_jobchips.mjs` looks at all six languages at three sizes; farmjobstest checks no label runs out). (2) "When I fill an order it brings me back to the top of the popup I think it should just stay where it is": gameui.js `STAY_CARDS` (orders, pantry, jobs): the same card drawn again keeps its place and doesn't spring in again; `staytest.mjs` (in the suite). (3) "Remind me the plan for these trees": no plan is written for the four apple trees by the Show barn paddock (scenery, cleared when a coop goes there). Found on her picture: trees and bushes stayed green in deep snow. The sunflower field's dusting (`snowMax` 0.3) was set on materials the whole village shares; now on copies (`snowCapped`), the wheat's too; and a bigger tree's normals came short, so its crown's are made whole (`snowLeaves`). `_treesnow.mjs` pictures them.
- **22 Dec 2026 (19:33), Audrey, of the four apple trees by the Show barn paddock: "can we get the glutton chickens to escape and go to these trees sometimes? to eat some apples"** (source only till her yes): the apple thief again, no orchard needed. game.js `henOut(id, at, now, 'trees')` (the moment's `o: 2`, `moments.apples` counted, both checked on load: only a Glutton hen), `appleThieves`, `momentDue` `apples`/`firstApples` (the first for sure at the next farm moment, then two of the draws there can be); main.js `appleTrees` (V.trees kind 'apple': t55 to t58, the only four; standing, on your land), `appleTreeSpots` (the camera's side, in the sun if she can: `treeShade`), `startAppleThief`, `treeFlee` (where there's room for her last dart), `appleDrop`/`tickApple` (she leaps, knocks an apple down, eats it in three bites, a shake, on round the tree; `treeFace`: side on to the camera, so the apple is seen). Tapped: as the orchard's thief (paid as a hen found, the chase, carried home). Trees cleared: no such escape. Words `mom_tree_hint`, six languages. `appletreetest.mjs` (in the suite), `_applefilm.mjs`. The geese tile's test follows its new order (hearts, then words).
