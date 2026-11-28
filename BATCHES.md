# خطة الدفعات — ألعاب فرفشة

آخر تحديث: 2026-11-28. المصدر: OpenGame upstream commit `1e7508f5c` (نسخة الفرع basim52/opengame متأخرة 27 commit).

## العدد الحقيقي

| البند | العدد |
|---|---|
| مجلدات ألعاب في `templates/games/` | **277** |
| منها بكودها المصدري داخل المستودع (HTML5/Three.js) | 27 |
| منها حزم جاهزة تُنزّل من `releases.open-design.ai` (`game-downloads.json`) | 250 (2.19 GB) |
| محرك الحزم الـ250 | Cocos Creator مبنية 243 · Three.js 3 · Laya 1 · Phaser 1 · HTML 2 |
| عرض مجتمع في README (صورة + رابط X فقط، بدون كود) | 26 |

رقم 293 ما ظهر في أي مكان بالمستودع. الألعاب اللي لها ملفات فعلًا 277، وعروض المجتمع الـ26 مجرد روابط بدون كود. الحزم الـ250 كود مبني (compiled) وليست مصدرًا قابلًا للتعديل.

## الدفعة 1 — منشورة ✅ (21 لعبة + مخبز حارتنا)

castle-crush, comet-guard, drift-dash, gate-legion, glyph-garden, jingyang-ridge, lane-turret, lantern-hop, merge-bakery, neon-drift, periscope-depth, pin-rescue, rooftop-roast, sky-runner, skyline-courier, slime-swell, sort-stack, stack-the-moon, starlight-bastion, tidebreaker, tilt-temple + رابط makhbaz-haratna.

## الدفعة 2 — باقي ألعاب المصدر (6)

- fruit-gym, slacking-evo: نصوص صينية/إنجليزية كثيرة (~270 جملة لكل وحدة) تحتاج تعريب كامل وتكييف نكت المكتب.
- lighthouse-log, night-train: ألعاب قصة متفرعة طويلة — تحتاج كتابة عربية للقصة.
- harbor-skirmish: رماية منظور أول (أرانب كرتونية) ملف 826KB — يحتاج مراجعة محتوى + تعريب.
- last-light: نوع رعب (ظل يطارد في مدرسة مهجورة) — **يحتاج قرارك** هل يناسب العائلة.

## الدفعات 3–10 — حزم Cocos تشتغل بدون أخطاء (198 لعبة)

تشتغل في المتصفح كما هي، لكن أغلبها واجهتها صينية **ومرسومة داخل الصور** (أزرار وشعارات)، فالتعريب يحتاج: قاموس نصوص Cocos (ملفات JSON) + إعادة رسم الصور اللي فيها كتابة. المرتبة من الأصغر حجمًا للأكبر.

### الدفعة 3 — 25 لعبة (~57 MB)

gold-miner, color-jump-arcade, tile-stack, merge-to-ten, snowball-rush-io, ball-laser-bounce, duck-king-arena, flappy-pixel-bird ⚠️اسم, super-stress-box, apex-food-chain, classic-sokoban-box, cliff-escape-jump, king-brick-breaker, sand-tetris ⚠️اسم, tank-drift-ace, human-cannon-blast, ring-stack-match, ring-unlock-puzzle, unbolt-escape-jam, classic-sudoku-pro, target-range-shot, cloud-2048-match, happy-glass-draw, pixel-air-strike, blade-spin-survivor

### الدفعة 4 — 25 لعبة (~82 MB)

corgi-dash-run, mahjong-pairs, pudding-boy-hop, stay-in-the-bowl, unbolt-screw-51, block-blast ⚠️اسم, fruit-bubble-pop, block-gem-clear, fruit-link-match, save-the-chick, tetris-classic-pro ⚠️اسم, blossom-bloom-match, knit-yarn-unravel, mermaid-pin-rescue, bottle-fill-puzzle, pill-syringe-sort, ultimate-stress-box, ball-match, heroes-tactics-war, sausage-runner-2d, screw-puzzle, paper-cut-master, space-pinball-neon, squirrel-brawl-2d, thumb-pinball-pop

### الدفعة 5 — 25 لعبة (~117 MB)

two-player-party, panda-bubble-pop, archero-bow-legend ⚠️اسم, hexa-clear-puzzle, mahjong-chill-sort, shaman-block-pop, barehand-fish-catch, blade-clash-arena, kitty-match-3d, memory-journey-card, jump-jump-3d ⚠️اسم, animal-tower-stack, bubble-bath-pop, kitty-snack-shop, master-chef-bistro, village-guard-td, hero-tower-climb, mahjong-slide-pairs, battle-cats-clash ⚠️اسم, magic-tower-rpg, bullet-storm-horde, beach-soccer-pro, monkey-mart-idle ⚠️اسم, plane-fight-arcade, bear-dash-runner

### الدفعة 6 — 25 لعبة (~157 MB)

button-cut-200, hammer-screw-jam, pixel-fish-ocean, bistro-match-pop, pipe-ball-sort, backpack-hero, cargo-train-puzzle, whack-a-mole-2d, 3d-mahjong, crazy-crowd-brawl, tiny-hero-quest, five-star-clinic, hoop-dunk-master, merge-tower-defense, winter-skydive-3d, wooden-puzzle-pack, parking-jam-hero, river-pals-sail, goods-sort-master, big-hero-squad, chibi-3kingdoms, cube-chain-2048, fire-water-duo, draw-maze-puzzle, roll-ball-home

### الدفعة 7 — 25 لعبة (~192 MB)

master-hunter-3d, tofu-princess-jump, totoro-magic-tale ⚠️اسم, gomoku-ai-pro, cut-the-rope-mini ⚠️اسم, kazehane, piggy-escape-jam, tower-stack-3d, tribal-jungle-run, boba-tea-adventure, find-the-cow, pixel-block-clear, save-the-dog, water-sort-puzzle, catch-piggy, classic-jigsaw, daily-match-pop, grab-a-baozi, ludo-aero-chess, pipe-twist-flow, yarn-sort-color, arrow-out-3d, battle-cars-arena, save-girl-draw, tetris-blast-boom ⚠️اسم

### الدفعة 8 — 25 لعبة (~231 MB)

ace-archer-3d, car-color-jam, mahjong-kong-pop, ocean-fish-match, watermelon-merge-3d, rope-untangle-3d, one-stroke-dots, video-jigsaw, star-frontier-war, vita-mahjong-pairs ⚠️اسم, car-klotski-3d, billiards-trick-shot, bug-catcher-3d, chill-puzzle-300, doctor-sim-3d, village-defense, zuma-marble-blast ⚠️اسم, star-escape-3d, chubby-hero-run, monkey-dash-3d, stick-soccer-duel, number-link-2248, pull-pin-rescue, queen-run-3d, catch-fish

### الدفعة 9 — 25 لعبة (~314 MB)

eagle-eye-spotter, bug-sprint-2d, dream-kitchen-chef, duke-duck-quest, escape-match, merge-dream-home, chamber-block-clear, paper-maze-klotski, garden-makeover-match, billiards-3d-pro, arrow-pop-clear, imperial-palace-merge, candy-match, cant-catch-me-run, snow-dash-runner, turbo-hero-run, block-jigsaw-3d, model-jigsaw-3d, stickman-3kingdoms, lazy-cat-runner, mahjong-meld-pop, invincible-tower-td, giant-rush-3d, catch-goose-3d, breakout-siege-3d

### الدفعة 10 — 23 لعبة (~510 MB)

fruit-slash-frenzy, goofy-crazy-td, pinball-bricks-2999, farm-match-harvest, save-the-pets, dual-lane-racer, kitty-block-jam, bubble-hex-dragon, dino-island-3d, dungeon-escape-horde, dino-merge-evo, catch-kitty-3d, merge-fight-td, power-ludo-chess, crowd-rush-3d, supermarket-tycoon, tiny-war-commander, hero-guard-td, soccer-blitz-2d, daily-drift-3d, chubby-bird-gym, my-burger-bistro, school-tycoon-3d

⚠️اسم = اسم/فكرة قريبة من علامة تجارية معروفة (Tetris, Flappy, Cut the Rope, Zuma, Totoro, Archero…) لازم نغيّر الاسم والشعار قبل النشر.

## الدفعة 11 — حزم فيها أعطال (14)

apex-drift-3d, base-defense-battle, breakout-fire, bus-queue-sort, comeback-life-quest, daily-meme-quiz, drift-king-rush, idiom-chain-pro, idle-big-boss, knit-98k-shooter, music-ball-3d, sheep-farm-tycoon, three-kingdoms-cmd, tower-defense-heroes

- أخطاء JavaScript عند التشغيل في 12 منها، apex-drift-3d شاشة سوداء (ملفات ناقصة)، tower-defense-heroes خط ناقص (404).
- drift-king-rush ترسل بيانات لخادم إحصائيات صيني (qqplay.77qqup.com) — لازم نشيلها قبل النشر.
- three-kingdoms-cmd تطلب `/api/v1/...` غير موجود.

## تحتاج قرارك قبل أي شغل

**محتوى حساس (25):** alien-sniper-3d, assault-duel-combat, ceo-comeback-sim, cyber-wooden-fish, doomsday-escape-run, doomsday-survivor, doomsday-zombie-rush, earn-100-million, gunner-rooster-run, haunted-dorm-clash, knife-throw-frenzy, life-restart-sim, lipstick-pin-hit, livestream-tycoon, marry-billionaire-sim, merge-plants-zombies, phantom-shooter, planet-knife-battle, plants-vs-zombies, shanghai-vice, stickman-sniper-pro, sweet-princess-dress, vice-beach-golf-club, vice-beach-motor-club, zombie-siege-3d — زومبي/رعب/قناص/مسدسات/«زوّج مليونير»/روج/«سمكة خشبية» دينية/ألعاب vice…

**تعتمد على اللغة الصينية (13):** chinese-chess-solo, fix-the-typo, hanzi-brain-spot, hanzi-meme, idiom-hero-202, judge-idiom-court, meme-spot-diff, meme-spotter-king, poetry-flower-chain, wild-brain-meme, word-card-sort, word-tower-defense, xiangqi-endgame-pro — أمثال وحروف صينية وشطرنج صيني؛ ما تنفع بالتعريب، تحتاج إعادة بناء بمحتوى عربي أو نتركها.

## الاستضافة

- الدفعة 1 حجمها ~5MB على Vercel (Hobby).
- حزم Cocos مجموعها ~2GB. القرار: نوزعها على مشاريع Vercel مجانية منفصلة `alaab-farfasha-g1` … `alaab-farfasha-g24`، كل مشروع أقل من 90MB (أداة `tools/split.py`، النشر بـ `vercel deploy --prod --archive=tgz`). الواجهة الرئيسية تقرأ `hosts` من `games.json` وتفتح اللعبة من مشروعها داخل iframe.


## الحالة الحالية (الدفعة 3+)
- 232 لعبة مستضافة موزعة على 24 مشروع Vercel (`i18n/hosts.json`).
- 13 لعبة لغوية صينية مستبعدة (قرار المستخدم)، و idiom-chain-pro و daily-meme-quiz كذلك (صينية لغوية).
- معطلة ومخفية: apex-drift-3d (أخطاء SystemJS)، bus-queue-sort (مكتبة spine ناقصة)، comeback-life-quest (خطأ JSON والمرحلة سوداء).
- drift-king-rush: أزلنا روابط التتبع. كل الحزم عليها CSP تمنع أي اتصال خارجي.
- التعريب: أسماء وأوصاف عربية لكل لعبة؛ نصوص الواجهة الصينية المعروضة مترجمة (قاموس يدوي لأشهر ~135 عبارة + ترجمة آلية NLLB-600M للباقي + قواعد للتحميل/المراحل، وإخفاء تنبيهات مكافحة الإدمان والشركات). النصوص المرسومة داخل الصور تبقى كما هي.
- 14 اسم شبيه بعلامات تجارية تغيّر لأسماء عربية أصلية (مثل block-blast ← مكعبات الحارة، flappy-pixel-bird ← رفرف يا طير).
