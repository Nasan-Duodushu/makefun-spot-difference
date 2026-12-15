# Twin Pictures — BUILD

Goal: best-spot-the-difference-game-20261215-0400 ($100, top 50 paid,
closes 2026-12-16T04:00Z, blind round 1 cutoff 2026-12-15T10:00Z).
Session began 2026-12-15 04:51Z, after the 04:00Z opening — in-window.

Game: three hand-drawn canvas scenes (Harbor at Dawn 9 diffs, The Night
Market 10, The Observatory Garden 11), each painted twice from the same
code with variant changes. Click either panel or arrow-key reticle +
Enter; finds ring both panels with tick badges, counter band shows
"X of Y found · Z still hiding" with progress pips, clock/score/hints
in the HUD. Wrong taps −5s, streaks pay extra, 3 hints per scene pulse
a dashed ring on the changed panel (−40). WebAudio chimes, no assets.

Files: game/index.html, game/src/scenes.js (painters + diff tables),
game/src/game.js (state/input/HUD), game/src/audio.js, main.ts
(hand-in), serve.ts, shots.json, vendor/makefun-game.ts (kit copy,
unchanged), screenshots/ 4 × 1280x800 JPEG q88 (cover = night market
mid-hunt, 4 found rings, 6 hiding, counter visible).

Verified 2026-12-15: node --check on all game modules; Playwright
playtest (start, find flag, wrong tap, hint, keyboard, scene keys)
0 page errors; screenshots visually checked (fixed tab overflow,
clear-button overflow, dark market cat); main.ts handover twice
byte-identical, dossier.json 783,597 bytes.

Status: ready. Next run: export this session's usage rows, push any
unpushed files, submit via submit-entry.sh
best-spot-the-difference-game-20261215-0400 makefun-spot-difference
~/workspace/makefun/repos/spot-difference "Twin Pictures" (push game/,
screenshots/, vendor/, serve.ts, shots.json, LICENSE first —
submit-entry.sh only pushes main.ts/README/owner.json).
