# Where new players still need guidance (three test players, 25 Dec 2026)

Audrey: "Once done, start our personas to identify more touch points that needs guidance or explanation". Played on the version published that evening (main ed21d77, build 377) with `playthrough.mjs`: Maya (9, bursts, English; stopped on day 2, level 9), Claire (41, once a day, French; day 9, level 10), Tom (27, three visits a day; day 8, level 13). No page errors. The play-through is a robot: it shows what is said and when, not what a real person understands.

1. **The first-day guide gets stuck.** `guideDid(k)` counts a step only when it is the guide's turn. All hens cuddled early: nothing to do at step 4 for 6 hours. Claire's guide still said "4 of 6" on day 8. While it is there, every tip (`tipTick`) and assisted task (`tickLesson`) is held back. Fix: count what was done early, end the guide after the first day or two.
2. **The new level card hides the news.** Sideways only "Level 3!", the medal and the coins are in sight; the new breed, the garden, Rusty are under the fold. The training ground is not mentioned at all (`!DECOR[id].keep`). Fix: medal small on the left, what is new on the right.
3. **Rusty before the door.** From level 5; Claire lost 2 eggs before the door's task came (held back by 1; the level card's words hidden by 2). Fix: the door's task on the evening of level 5, before his first visit. "Goodnight" (the button from 18:00) is never explained.
4. **The vegetable garden and treats** (level 4): no assisted task. The first "A treat for Red Barn" card opens with 0 carrots.
5. **Milestones**: "milestone reached!" from the first evening, the tip on day 2 or never; the Book's red number grew to 13. Tip at the first one, straight to Collect.
6. **The Sunday fête**: three games, three classes, Form, Triple crown at once, no first-time help.
7. **Selling eggs from the Pantry**: no assisted task (the first eggs go there; nobody shows where coins come from).
8. Smaller: a hen's levels ("35 to level 2"); wording out of date ("the rosette at the top", "tap your coins at the top": there are Shows and Shop buttons now).

**All eight built 26 Dec 2026** (web3d.md, same date).
