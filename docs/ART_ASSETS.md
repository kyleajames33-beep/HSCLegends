# Art asset provenance

## Observatory terminals and reactors · 18 November 2026

The console pedestal and the reactor tripod now draw at their ground-contact lines alongside the operatives and planters. Capture rings stay on the paving. The terminal interaction key appears beside the console, on the side away from the approaching player. The [practice comparison](../art/review/arena/facing-and-cover/terminal-reactor-depth.webp) shows a blue operative on each side of both fixtures at laptop gameplay scale.

## Playable observatory cover · 18 November 2026

The shared Reactor Clash renderer anchors each planter at the front edge of its stone base. The agave tops extend 28 world pixels beyond the north edge of the wall. Operatives, pickups, minions and the boss draw in ground-depth order. Names and the local YOU marker draw above the foliage. The [practice lap](../art/review/arena/facing-and-cover/in-game-planter-lap.webp) follows a keyboard-controlled operative around the northern planter at laptop gameplay scale.

## North and south operative walk cycles · 18 November 2026

The [gameplay-scale loop](../art/review/arena/facing-and-cover/vertical-walk.webp) shows the blue and orange operatives walking and backpedalling while aiming in opposite directions. Its frames use the shared game simulation and renderer. Each facing has an idle frame and four walking frames, registered at the hips and boot baseline. The renderer advances the cycle with distance travelled and plays it backwards when the player retreats.

The built-in image generator produced the [blue master](../art/masters/arena/observatory/blue-vertical-walk.png) from the blue turnaround and the [orange master](../art/masters/arena/observatory/orange-vertical-walk.png) from the original orange idle pose. Its model identifier was unavailable. The [export script](../art/review/arena/export-observatory.py) packs the two sheets into [the vertical atlas](../public/art/arena/observatory/operatives-vertical.webp).

<details>
<summary>Generation and footfall correction prompts</summary>

```text
Stylised hero game art for a mature teen audience (16–18). Cel-shaded, crisp dark outlines, sharp angular silhouette, saturated team field jacket, navy trousers, readable at 90 pixels high. Original design. Reference is the exact character, identity, clothing and scanner. Deliver a transparent production sprite sheet with exactly TEN full-body figures in a regular FIVE-COLUMN, TWO-ROW grid. Same character in every frame, arms counter-swing, scanner held consistently. Same modest overhead orthographic camera, looking down 22 degrees. Upper row ALL FIVE are viewed from directly BEHIND walking AWAY/NORTH: show back of head, jacket yoke and heels, never a face. Lower row ALL FIVE are viewed from directly IN FRONT walking TOWARD us/SOUTH: show face, belt buckle and boot toes. Neither row turns or changes camera. For each row: column 1 standing neutral with both feet side by side. Column 2 LEFT FOOT forward in full heel-strike stride with opposite arm forward and right boot trailing. Column 3 passing position: weight on left leg, RIGHT KNEE LIFTED, right boot swinging under body. Column 4 RIGHT FOOT forward in opposite full heel-strike with opposite arm forward and left boot trailing. Column 5 weight on right leg, LEFT KNEE LIFTED and left boot swinging under body. Make the screen-left boot visibly lift and plant, then the screen-right boot visibly lift and plant. A brisk purposeful walk, sturdy boots, distinct silhouettes, no duplicated leg poses. Upper-left light and the same costume proportions across all frames. Heads and ground baselines consistent across each row. Ten cells fully separated by ample alpha gutters, full head to sole in every cell. Clear transparent alpha background. No captions, text, ground, circles, ground shadows, grid lines, or embellishments.
```

```text
Edit this exact 5 column × 2 row animation sheet on transparent alpha. Keep its character, framing, anatomy, team colours, scanner hand, head positions, cell spacing, and first three columns. Repair the last TWO COLUMNS only: in column 4, for both rows, the SCREEN-LEFT BOOT must extend straight DOWN to the bottom baseline toward the viewer and the SCREEN-RIGHT boot must be higher, trailing in space. In column 5, for both rows, the SCREEN-LEFT knee must be LIFTED high over the ground and bent, with the screen-right leg straight and planted squarely. Treat “screen left” as the left of each image even for the rear view. A left/right reflected version of column 2's LEGS in column 4 and of column 3's LEGS in column 5 will do precisely this. Keep all torsos and scanner hands in place. Exactly ten complete separate bodies, upper row from behind, lower row from the front, generous gutters and transparent background. No lettering or guides.
```

</details>

## Blue operative facing and cover study · 18 November 2026

The [still comparison](../art/review/arena/facing-and-cover/comparison.webp) and [motion loop](../art/review/arena/facing-and-cover/planter-pass.webp) show one blue operative in the sunlit observatory. Each panel is a native-scale crop of the 1366 × 768 laptop view. The current panels use the game renderer at `4091c08`. The trial uses the same camera, floor, route, collision footprint and local marker.

The built-in image generator used the blue idle pose from `art/masters/arena/observatory/crew.png` as its reference for the [front and back master](../art/masters/arena/observatory/blue-turnaround.png). East and west use the existing profile art. The trial registers the new idle poses at the boots. It lifts the rear foliage of one planter 23 additional world pixels and draws its leaves over the far-side figure. The near-side figure and the local pointer draw in front. The loop uses the existing lateral running poses and holds the two new idle silhouettes during vertical travel.

<details>
<summary>Turnaround generation prompt</summary>

```text
Stylised hero game art for a mature teen audience (16–18). Cel-shaded, crisp dark outlines, sharp angular silhouette, navy clothing with a cobalt team accent, light painterly texture. Original design. Reference image is the exact BLUE observatory operative. Draw a two-view turnaround on genuine transparent alpha: LEFT one complete full-body BACK view looking due north/up the game map, and RIGHT one complete full-body FRONT view looking due south/down the map. Same upright woman in both cells. Use a slightly elevated orthographic three-quarter game camera about 22 degrees above horizontal, showing top surfaces of shoulders and boots, planted feet apart. Left view: back of jacket, broad ivory shoulder yoke, ponytail and heels clearly visible, no face. Right view: face and fringe visible, partly open blue cropped jacket, black top, belt buckle, boot toes and small cyan scanner in her right hand. Preserve her complexion, high brown ponytail, athletic adult proportions, loose navy cargo trousers, team-blue jacket with cream yoke, boots, fingerless gloves and the compact scanner exactly as in reference. Keep her fit proportions and use broad colour masses readable when the whole person is reduced to 90 pixels in height. Each full figure is centred in its own half with matching scale and soles aligned. No typography, arrows, UI, cast shadows, props except her handheld scanner, ground or backdrop. Exactly two clean full-body views, with generous margins and separated by a transparent gutter.
```

</details>

## Reactor Clash solar observatory · 18 November 2026

The arena is a sunlit observatory courtyard. The original PNG paintings are in `art/masters/arena/observatory/`. The built-in image generator produced all five masters. Its model identifier was unavailable. The browser loads the seven WebP exports in `public/art/arena/observatory/`. Run `python art/review/arena/export-observatory.py` with Pillow to reproduce the crops, registration and compression.

The operative sheet has a row for each team and four poses per row. Each pose shares its team's hip and boot anchors. Horizontal mirroring keeps the character upright while the scanner sight shows the direction of aim. The floor compass centres on the core. The two planter orientations and the perimeter wall occupy the existing collision rectangles.

[Practice screenshot at 1366 × 768](../art/review/arena/solar-observatory.webp)

<details>
<summary>Original generation prompts</summary>

**Field operatives** (`crew.png`)

```text
Stylised hero game art for a mature teen audience (16-18). Cel-shaded, crisp dark outlines, sharp angular silhouette, deep navy/charcoal forms with a single team accent, light painterly texture, dramatic rim light, readable at card size. Original design. Create a usable character animation atlas for a solar observatory game, on genuine transparent alpha. A regular grid of exactly FOUR columns by TWO rows (8 full-body drawings, generous transparent gutters, all feet on same baseline within row). Landscape 3:2. No writing, lines, swatches, shadows, floor, stage or decorations. Each figure is a complete standing human seen from moderately above, three-quarter side profile looking RIGHT. Show the face, hair, jacket, both legs and boots distinctly. Keep adult anatomy with a clean expressive silhouette, bold large colour shapes, readable at 55px high. Upper row is one woman with a dark brown ponytail, cobalt blue cropped field jacket, ivory shoulder yoke, navy trousers and a bright cyan hand scanner. Lower row is one man with brown skin, short dark curly hair, vermilion-orange field jacket, cream collar, dark trousers and an amber hand scanner. Preserve the exact costumes and scale in each row. In each row columns from left to right: 1 ready neutral stance holding small scanner outward to right, 2 forward running stride front leg extended, 3 opposite stride other leg extended, 4 stationary head bowed reading a handheld illuminated tablet. Sprite sheet only. Maximum leg and head separation. Organic human form, avoid helmets, guns, armour blobs or chibi anatomy.
```

**Courtyard** (`ground.png`)

```text
Stylised hero game art for a mature teen audience (16-18). Cel-shaded, crisp silhouettes, light painterly texture. Original design. Landscape 8:5 top-down orthographic videogame environment painting: the WALKABLE GROUND ONLY of a sunlit coastal solar observatory courtyard. This is a single arena-wide background plate, fills entire image all the way to all four edges. Spatial design: warm honey limestone and cream-colored sandstone pavers laid with wide irregular art-directed joints, broad shallow painted bands of sunbleached terracotta around the outside edges; a large faint engraved brass sun compass on the ground exactly halfway across the image; very restrained thin weathered turquoise enamel inlays run toward it from east and west. Beautiful warm real colour, hand-painted broad brushwork, overhead afternoon light, occasional little imperfections. Make a few large shapes and quiet open playing lanes, faint wear and slightly uneven pale stone through the middle. Absolutely flat walkable surface, consistent overhead camera, NO walls, structures, raised objects, plants, players, benches, obstacles, shadows of buildings, numbers, labels, writing, interface, logos, steampunk gears, perspective or horizon. Avoid a regular grid, grey metal or dense mosaic. The camera will crop into this at 1:1 so use well-defined artisan stone detailing.
```

**Planted cover** (`cover.png`)

```text
Stylised hero game art for a mature teen audience (16-18). Cel-shaded, crisp dark outlines, sharp angular silhouette, light painterly texture, dramatic rim light, readable at card size. Original design. Transparent game environment prop sheet showing exactly TWO separate pieces in separate cells side by side, generous clear gap, no floor or baked shadow, trim each silhouette neatly. Show the same waist-high coastal observatory garden parapet in two orientations, straight down orthographic playfield with a little visible front face, sun from upper left. LEFT half: one long horizontal rectangular masonry planter bed spanning nearly the whole left cell, 3:1 length to width. RIGHT half: one long vertical rectangular planter with precisely the same materials and rectangular 1:3 footprint, stretching from top to bottom within the right cell. Long clean solid adobe and copper-brown brick foundations, chamfered end cap stones in sunlit terracotta and warm cream, a deep teal enamel rim and dense sculptural rows of emerald agaves and a few golden blade tips inside. Distinct illustrated leaves in big readable clusters, succulent blue green colours, mature stylized game environment, good contrast, capstones clearly showing physical blocking surfaces. Look like beautiful botanical barricades in a solar research garden, avoid cartoons or UI symbols. Single sheet on real alpha. No base plate, text, horizon, casts of shadows, or anything outside the two prop silhouettes.
```

**Perimeter wall** (`parapet.png`)

```text
Stylised hero game art for a mature teen audience (16-18). Cel-shaded, crisp dark outlines, sharp angular silhouette, light painterly texture, dramatic rim light. Original design. A single seamless horizontal 4:1 videogame environment sprite: a raised perimeter parapet along the roof edge of a solar observatory. Orthographic overhead camera with a sliver of sun-facing vertical face at bottom. A row of art deco ivory limestone capstones, warm terracotta carved fascia and a thin deep peacock-turquoise brass-trimmed channel, containing one small inset golden metallic sunburst medallion in the middle. Strong beautifully carved material, long low architecture in broad blocks, no foliage. Rectangular strip, LEFT AND RIGHT EDGES square-cut, matching flush so the wall repeats horizontally. Full object within canvas on genuine transparent alpha, generous space above and below. Parallel horizontal sides, end points perfectly level, no perspective vanishing or diagonal direction. No floor, shadows outside the object, text, labels, letters, people, sky or additional assets.
```

**Reactor and terminal** (`instruments.png`)

```text
Stylised hero game art for a mature teen audience (16-18). Cel-shaded, crisp dark outlines, sharp angular silhouette, light painterly texture, dramatic rim light. Original design. Two isolated matching props for a sunlit science observatory, with clean transparent alpha, presented side by side, equal spacing, generous clear separation. Orthographic elevated three-quarter camera looking down from the south as in a top-down RPG, upright objects with softly foreshortened height and visible vertical fronts. LEFT: a central solar reactor, an eye-catching scientific orrery. Large luminous honey-gold sun sphere suspended inside two intersecting concentric bronze gimbal bands tilted in different planes, on a sturdy dark peacock enamel and warm ivory tripod plinth. Big clear shapes and strong silhouette at 65 pixels high. RIGHT: a much smaller height-adjustable field research console, a single tilted rectangular turquoise luminous glass display with one simple bright cream waveform, an ivory metal bezel and thick brass hinges, a deep green pedestal and two feet, like an outdoor information kiosk that a standing student could use. Same lighting from upper left, same dark teal patina and sun-warmed bronze as the reactor. Both objects fully in frame with whitespace all around, separate, no floor or ground shadow, no attached platforms beyond feet, no third object, no text or numbers, absolutely no writing, no UI borders. Wide landscape sprite sheet.
```

</details>

## Reactor Clash arena readability · 18 November 2026

The floor panels, spawn pads and local-player pointer are drawn in Canvas 2D. Their source is `components/clash/render.ts`. The renderer uses the existing wall art and cel-shaded idle, walking and answering sprites in `public/art/arena/`. All operative poses draw at 78 world pixels. The teacher's overview identifies players by name and team colour.

The [before-and-after practice view](../art/review/arena/readability-comparison.webp) shows the same positions and camera at a 1366 × 768 laptop viewport.

## Game arena

- Delivered asset: `public/art/arena-hero.webp` (1440 × 810, 131,404 bytes).
- Produced with the built-in image-generation tool for this project and optimised from its generated PNG. Exact underlying image model was not exposed by the tool.
- Brief: wide, stylised science-fantasy competitive game arena in a futuristic lab; blue, purple and teal lighting; space for interface overlays; no text or branding.

## Reactor Golem

- Source asset: `prototypes/lab-tycoon/boss-rush.webp` (512 × 538, transparent).
- Produced with the built-in image-generation tool for the offline Lab Rush sample and optimised from its generated PNG. Exact underlying image model was not exposed by the tool.
- Brief: original cobalt and magenta crystal reactor golem, glowing purple core, expressive face, full body, stylised 3D game illustration on a transparent background; no text or branding.
- `scripts/build-lab-rush.mjs` embeds the sprite into `public/lab-rush.html`; regenerate the demo after editing the source asset.

These assets are visual game art. They are not scientific diagrams or evidence of content accuracy. Use code-rendered text and subject-reviewed diagrams for teaching content.

## Tycoon lab

- Source asset: `prototypes/lab-tycoon/lab-arena.webp`; app copy: `public/art/lab-arena.webp` (1280 × 720, 181,084 bytes).
- Produced with the built-in image-generation tool and optimised from its generated PNG. Exact underlying image model was not exposed by the tool.
- Brief: original futuristic research lab as a game base, glowing reactors and holograms, purple and teal with warm gold, stylised 3D game art, no text or interface.
- `scripts/build-lab-rush.mjs` embeds the sample copy into the self-contained demo. The connected Tycoon uses the public copy. Keep them identical when updating the asset.

## Science inventor and arena duel

- Delivered assets: `public/art/lab-scientist.webp` (592 × 800, 107,658 bytes, transparent) and `public/art/arena-duel.webp` (960 × 540, 81,374 bytes).
- Generated separately using the built-in image-generation tool; the tool did not expose its exact underlying model. Original PNG masters are `art/masters/lab-scientist.png` and `art/masters/arena-duel.png`. Both assets are original game illustrations, pending visual-direction review.
- Scientist prompt: a confident young adult science inventor in a futuristic teal-and-violet lab jacket, holding a glowing flask, full-body action pose, polished stylised 3D game art, transparent background, no text or logos.
- Arena prompt: two original lab experiment robots facing off in a futuristic science arena, teal and violet light with gold highlights, polished stylised 3D game art, readable at card size, no text or logos.
- The scientist decorates the home hero; the arena illustrates the explicitly unavailable Knockout card. Neither is a scientific diagram.

## Campaign boss encounter

- Delivered asset: `public/art/campaign-boss.webp` (960 × 540, 102,600 bytes); original master: `art/masters/campaign-boss.png`.
- Produced with the built-in image-generation tool, which did not expose its exact model. Brief: a young science inventor confronting a towering crystalline reactor guardian on a futuristic platform, bold silhouettes, violet, teal and gold, stylised 3D game illustration, no text or logos. Used as decorative Campaign card art and pending visual-direction review.

## Phase 1 — mature audience style comparison (2026-11-17)

Generated for HSC students aged 16–18 under the revised `docs/ART_DIRECTION.md`. These nine tests supersede the rejected cute cauldron round; earlier generated cute tests were not copied into the project or included in this sheet. No style is locked and no assets are integrated into the app.

- Tool for all nine masters: built-in `image_gen.imagegen` (`image_gen__imagegen`), text-to-image; underlying model/version not exposed by the tool.
- Generation date: **2026-11-17** (Australia/Sydney).
- Exact submitted prompts are recorded separately below. Each call requested transparent background for bosses and currency, opaque background for scenes. No input/reference images were supplied.
- Masters: `art/style-test/style-<1|2|3>-<chemistry-boss|spark-currency|lab-rush-scene>.png`. Bosses and currency: 1254 × 1254 RGBA with transparency; scenes: 1672 × 941 RGB (approximately 16:9, the tool's native output).
- Comparison: `art/style-test/contact-sheet.png` (1620 × 1640 RGB). Assembled deterministically using Python/Pillow from the nine masters; resized only in this sheet, alpha composited on `#171A31` panels over `#0E1020`. Fonts: DejaVu Sans/Bold. All style/subject labels sit outside the source images. Original masters were copied unchanged from the tool outputs.
- Review: mature angular silhouettes, restrained Chemistry orange `#FF6A2B` / Spark gold `#F2B530` accents on the brief's dark palette, no visible in-art text or branding. Designs are original concepts with no franchise references in the generation prompts. These are decorative art, not scientific diagrams. Hex values are prompt targets, not a claim of per-pixel palette quantisation.

### style-1-chemistry-boss

- Master: `art/style-test/style-1-chemistry-boss.png`.
- Tool/model: built-in `image_gen.imagegen`; underlying model not exposed.
- Date: 2026-11-17 (Australia/Sydney).
- Exact prompt:

```text
Style 1 — stylised hero. Original mature game splash illustration with precise cel shading, sharp confident silhouettes, angular planes and realistic adult anatomical proportions where humanoid. Crisp hard-edged shadow shapes, controlled highlights, restrained detail, forceful composition. No toy rendering.

Use case: stylized-concept. Asset type: Phase 1 style-test master for HSC Legends. Audience: HSC students aged 16–18; mature, confident, intense, never cute. Original design only: do not imitate any existing game's characters, logos or signature style. Exclude all text, letters, numbers, logos, watermarks and signatures. Never use kawaii or chibi proportions, huge heads, big cartoon eyes, tiny limbs, smiling objects, rounded toy shapes, pastel candy colours, stickers, decorative sparkles, atom badges or flask-body mascots. Science is powerful technology and physical forces. Decorative game art, not a scientific diagram.

Subject: one menacing living plasma reactor entity in an idle battle-ready stance, full body. Tall adult-proportioned angular dark segmented containment armour, broad shoulder fins, long powerful arms, articulated hands and firmly planted long legs. A suspended vertical orange plasma fissure replaces the sternum, smaller orange seams between armour plates, head is a narrow faceless wedge with no eyes or mouth. A few contained angular plasma fragments near the shoulders. No weapons. Mostly dark neutral mass with Chemistry #FF6A2B as the sole saturated accent. Centered front three-quarter view, complete silhouette including feet and fins, generous clear padding on a square canvas at least 1024px. Genuinely transparent background, no environment or ground shadow.

Palette: dark base #0E1020, surface #171A31, raised surface #22264A, outline #07080F, restrained neutral highlights #F2F2FA and #9A9CC0. Boss and scene accent Chemistry #FF6A2B; currency accent Spark #F2B530. Use these exact hues as base colours; lighting or cel-shade values may vary. Do not introduce additional saturated accents.
```

### style-1-spark-currency

- Master: `art/style-test/style-1-spark-currency.png`.
- Tool/model: built-in `image_gen.imagegen`; underlying model not exposed.
- Date: 2026-11-17 (Australia/Sydney).
- Exact prompt:

```text
Style 1 — stylised hero. Original mature game splash illustration with precise cel shading, sharp confident silhouettes, angular planes and realistic adult anatomical proportions where humanoid. Crisp hard-edged shadow shapes, controlled highlights, restrained detail, forceful composition. No toy rendering.

Use case: stylized-concept. Asset type: Phase 1 style-test master for HSC Legends. Audience: HSC students aged 16–18; mature, confident, intense, never cute. Original design only: do not imitate any existing game's characters, logos or signature style. Exclude all text, letters, numbers, logos, watermarks and signatures. Never use kawaii or chibi proportions, huge heads, big cartoon eyes, tiny limbs, smiling objects, rounded toy shapes, pastel candy colours, stickers, decorative sparkles, atom badges or flask-body mascots. Science is powerful technology and physical forces. Decorative game art, not a scientific diagram.

Subject: one Spark currency icon: a severe angular hexagonal dark alloy token, with one recessed broken lightning-slash energy channel in Spark gold #F2B530. Non-letter abstract mark, no currency sign or numerical value. Almost frontal, slight three-quarter angle exposing the thin lower-right edge. Restrained facets and one strong clear silhouette, readable at 24px. Gold is the sole saturated accent. Centered isolated token, generous clear padding on a square canvas at least 1024px. Genuinely transparent background, no face, no character, no orbiting stars or sparkle decorations, no environment or ground shadow.

Palette: dark base #0E1020, surface #171A31, raised surface #22264A, outline #07080F, restrained neutral highlights #F2F2FA and #9A9CC0. Boss and scene accent Chemistry #FF6A2B; currency accent Spark #F2B530. Use these exact hues as base colours; lighting or cel-shade values may vary. Do not introduce additional saturated accents.
```

### style-1-lab-rush-scene

- Master: `art/style-test/style-1-lab-rush-scene.png`.
- Tool/model: built-in `image_gen.imagegen`; underlying model not exposed.
- Date: 2026-11-17 (Australia/Sydney).
- Exact prompt:

```text
Style 1 — stylised hero. Original mature game splash illustration with precise cel shading, sharp confident silhouettes, angular planes and realistic adult anatomical proportions where humanoid. Crisp hard-edged shadow shapes, controlled highlights, restrained detail, forceful composition. No toy rendering.

Use case: stylized-concept. Asset type: Phase 1 style-test master for HSC Legends. Audience: HSC students aged 16–18; mature, confident, intense, never cute. Original design only: do not imitate any existing game's characters, logos or signature style. Exclude all text, letters, numbers, logos, watermarks and signatures. Never use kawaii or chibi proportions, huge heads, big cartoon eyes, tiny limbs, smiling objects, rounded toy shapes, pastel candy colours, stickers, decorative sparkles, atom badges or flask-body mascots. Science is powerful technology and physical forces. Decorative game art, not a scientific diagram.

Subject: Lab Rush game-card key art. A menacing living plasma reactor entity on the RIGHT side inside a severe industrial containment laboratory. Same entity design: tall adult-proportioned angular dark segmented containment armour, broad shoulder fins, long powerful arms, articulated hands, long firmly planted legs, suspended vertical orange plasma fissure replacing sternum, head a narrow faceless wedge without eyes or mouth. It braces beside a fractured reactor cradle with orange plasma contained between angular metal braces. Environmental geometry recedes across the middle; LEFT 40 percent remains quiet dark negative space for later UI copy. No people, no flasks, no atom graphics, no screens with writing, no actual UI. Mostly dark neutral mass, Chemistry orange #FF6A2B as the sole saturated accent. Opaque full-bleed 16:9 wide scene, at least 1536px wide, restrained composition readable at small card size.

Palette: dark base #0E1020, surface #171A31, raised surface #22264A, outline #07080F, restrained neutral highlights #F2F2FA and #9A9CC0. Boss and scene accent Chemistry #FF6A2B; currency accent Spark #F2B530. Use these exact hues as base colours; lighting or cel-shade values may vary. Do not introduce additional saturated accents.
```

### style-2-chemistry-boss

- Master: `art/style-test/style-2-chemistry-boss.png`.
- Tool/model: built-in `image_gen.imagegen`; underlying model not exposed.
- Date: 2026-11-17 (Australia/Sydney).
- Exact prompt:

```text
Style 2 — graphic emblem. Original mature flat geometric vector-like illustration, clean angular shapes, severe negative-space cuts, strong graphic silhouette, two-tone planar construction, neon accents on dark. Sci-fi insignia precision without using any real logo or franchise design. No painterly textures, gradients, 3D bevels or soft shading.

Use case: stylized-concept. Asset type: Phase 1 style-test master for HSC Legends. Audience: HSC students aged 16–18; mature, confident, intense, never cute. Original design only: do not imitate any existing game's characters, logos or signature style. Exclude all text, letters, numbers, logos, watermarks and signatures. Never use kawaii or chibi proportions, huge heads, big cartoon eyes, tiny limbs, smiling objects, rounded toy shapes, pastel candy colours, stickers, decorative sparkles, atom badges or flask-body mascots. Science is powerful technology and physical forces. Decorative game art, not a scientific diagram.

Subject: one menacing living plasma reactor entity in an idle battle-ready stance, full body. Tall adult-proportioned angular dark segmented containment armour, broad shoulder fins, long powerful arms, articulated hands and firmly planted long legs. A suspended vertical orange plasma fissure replaces the sternum, smaller orange seams between armour plates, head is a narrow faceless wedge with no eyes or mouth. A few contained angular plasma fragments near the shoulders. No weapons. Mostly dark neutral mass with Chemistry #FF6A2B as the sole saturated accent. Centered front three-quarter view, complete silhouette including feet and fins, generous clear padding on a square canvas at least 1024px. Genuinely transparent background, no environment or ground shadow.

Palette: dark base #0E1020, surface #171A31, raised surface #22264A, outline #07080F, restrained neutral highlights #F2F2FA and #9A9CC0. Boss and scene accent Chemistry #FF6A2B; currency accent Spark #F2B530. Use these exact hues as base colours; lighting or cel-shade values may vary. Do not introduce additional saturated accents.
```

### style-2-spark-currency

- Master: `art/style-test/style-2-spark-currency.png`.
- Tool/model: built-in `image_gen.imagegen`; underlying model not exposed.
- Date: 2026-11-17 (Australia/Sydney).
- Exact prompt:

```text
Style 2 — graphic emblem. Original mature flat geometric vector-like illustration, clean angular shapes, severe negative-space cuts, strong graphic silhouette, two-tone planar construction, neon accents on dark. Sci-fi insignia precision without using any real logo or franchise design. No painterly textures, gradients, 3D bevels or soft shading.

Use case: stylized-concept. Asset type: Phase 1 style-test master for HSC Legends. Audience: HSC students aged 16–18; mature, confident, intense, never cute. Original design only: do not imitate any existing game's characters, logos or signature style. Exclude all text, letters, numbers, logos, watermarks and signatures. Never use kawaii or chibi proportions, huge heads, big cartoon eyes, tiny limbs, smiling objects, rounded toy shapes, pastel candy colours, stickers, decorative sparkles, atom badges or flask-body mascots. Science is powerful technology and physical forces. Decorative game art, not a scientific diagram.

Subject: one Spark currency icon: a severe angular hexagonal dark alloy token, with one recessed broken lightning-slash energy channel in Spark gold #F2B530. Non-letter abstract mark, no currency sign or numerical value. Almost frontal, slight three-quarter angle exposing the thin lower-right edge. Restrained facets and one strong clear silhouette, readable at 24px. Gold is the sole saturated accent. Centered isolated token, generous clear padding on a square canvas at least 1024px. Genuinely transparent background, no face, no character, no orbiting stars or sparkle decorations, no environment or ground shadow.

Palette: dark base #0E1020, surface #171A31, raised surface #22264A, outline #07080F, restrained neutral highlights #F2F2FA and #9A9CC0. Boss and scene accent Chemistry #FF6A2B; currency accent Spark #F2B530. Use these exact hues as base colours; lighting or cel-shade values may vary. Do not introduce additional saturated accents.
```

### style-2-lab-rush-scene

- Master: `art/style-test/style-2-lab-rush-scene.png`.
- Tool/model: built-in `image_gen.imagegen`; underlying model not exposed.
- Date: 2026-11-17 (Australia/Sydney).
- Exact prompt:

```text
Style 2 — graphic emblem. Original mature flat geometric vector-like illustration, clean angular shapes, severe negative-space cuts, strong graphic silhouette, two-tone planar construction, neon accents on dark. Sci-fi insignia precision without using any real logo or franchise design. No painterly textures, gradients, 3D bevels or soft shading.

Use case: stylized-concept. Asset type: Phase 1 style-test master for HSC Legends. Audience: HSC students aged 16–18; mature, confident, intense, never cute. Original design only: do not imitate any existing game's characters, logos or signature style. Exclude all text, letters, numbers, logos, watermarks and signatures. Never use kawaii or chibi proportions, huge heads, big cartoon eyes, tiny limbs, smiling objects, rounded toy shapes, pastel candy colours, stickers, decorative sparkles, atom badges or flask-body mascots. Science is powerful technology and physical forces. Decorative game art, not a scientific diagram.

Subject: Lab Rush game-card key art. A menacing living plasma reactor entity on the RIGHT side inside a severe industrial containment laboratory. Same entity design: tall adult-proportioned angular dark segmented containment armour, broad shoulder fins, long powerful arms, articulated hands, long firmly planted legs, suspended vertical orange plasma fissure replacing sternum, head a narrow faceless wedge without eyes or mouth. It braces beside a fractured reactor cradle with orange plasma contained between angular metal braces. Environmental geometry recedes across the middle; LEFT 40 percent remains quiet dark negative space for later UI copy. No people, no flasks, no atom graphics, no screens with writing, no actual UI. Mostly dark neutral mass, Chemistry orange #FF6A2B as the sole saturated accent. Opaque full-bleed 16:9 wide scene, at least 1536px wide, restrained composition readable at small card size.

Palette: dark base #0E1020, surface #171A31, raised surface #22264A, outline #07080F, restrained neutral highlights #F2F2FA and #9A9CC0. Boss and scene accent Chemistry #FF6A2B; currency accent Spark #F2B530. Use these exact hues as base colours; lighting or cel-shade values may vary. Do not introduce additional saturated accents.
```

### style-3-chemistry-boss

- Master: `art/style-test/style-3-chemistry-boss.png`.
- Tool/model: built-in `image_gen.imagegen`; underlying model not exposed.
- Date: 2026-11-17 (Australia/Sydney).
- Exact prompt:

```text
Style 3 — dark painterly. Original mature hand-painted game illustration, dramatic directional light, rich visible brush texture, sculpted shadow masses, sharp angular silhouette, deep dark values and restrained accent lighting. Painterly edge variation and material texture, readable focal point. No toy rendering.

Use case: stylized-concept. Asset type: Phase 1 style-test master for HSC Legends. Audience: HSC students aged 16–18; mature, confident, intense, never cute. Original design only: do not imitate any existing game's characters, logos or signature style. Exclude all text, letters, numbers, logos, watermarks and signatures. Never use kawaii or chibi proportions, huge heads, big cartoon eyes, tiny limbs, smiling objects, rounded toy shapes, pastel candy colours, stickers, decorative sparkles, atom badges or flask-body mascots. Science is powerful technology and physical forces. Decorative game art, not a scientific diagram.

Subject: one menacing living plasma reactor entity in an idle battle-ready stance, full body. Tall adult-proportioned angular dark segmented containment armour, broad shoulder fins, long powerful arms, articulated hands and firmly planted long legs. A suspended vertical orange plasma fissure replaces the sternum, smaller orange seams between armour plates, head is a narrow faceless wedge with no eyes or mouth. A few contained angular plasma fragments near the shoulders. No weapons. Mostly dark neutral mass with Chemistry #FF6A2B as the sole saturated accent. Centered front three-quarter view, complete silhouette including feet and fins, generous clear padding on a square canvas at least 1024px. Genuinely transparent background, no environment or ground shadow.

Palette: dark base #0E1020, surface #171A31, raised surface #22264A, outline #07080F, restrained neutral highlights #F2F2FA and #9A9CC0. Boss and scene accent Chemistry #FF6A2B; currency accent Spark #F2B530. Use these exact hues as base colours; lighting or cel-shade values may vary. Do not introduce additional saturated accents.
```

### style-3-spark-currency

- Master: `art/style-test/style-3-spark-currency.png`.
- Tool/model: built-in `image_gen.imagegen`; underlying model not exposed.
- Date: 2026-11-17 (Australia/Sydney).
- Exact prompt:

```text
Style 3 — dark painterly. Original mature hand-painted game illustration, dramatic directional light, rich visible brush texture, sculpted shadow masses, sharp angular silhouette, deep dark values and restrained accent lighting. Painterly edge variation and material texture, readable focal point. No toy rendering.

Use case: stylized-concept. Asset type: Phase 1 style-test master for HSC Legends. Audience: HSC students aged 16–18; mature, confident, intense, never cute. Original design only: do not imitate any existing game's characters, logos or signature style. Exclude all text, letters, numbers, logos, watermarks and signatures. Never use kawaii or chibi proportions, huge heads, big cartoon eyes, tiny limbs, smiling objects, rounded toy shapes, pastel candy colours, stickers, decorative sparkles, atom badges or flask-body mascots. Science is powerful technology and physical forces. Decorative game art, not a scientific diagram.

Subject: one Spark currency icon: a severe angular hexagonal dark alloy token, with one recessed broken lightning-slash energy channel in Spark gold #F2B530. Non-letter abstract mark, no currency sign or numerical value. Almost frontal, slight three-quarter angle exposing the thin lower-right edge. Restrained facets and one strong clear silhouette, readable at 24px. Gold is the sole saturated accent. Centered isolated token, generous clear padding on a square canvas at least 1024px. Genuinely transparent background, no face, no character, no orbiting stars or sparkle decorations, no environment or ground shadow.

Palette: dark base #0E1020, surface #171A31, raised surface #22264A, outline #07080F, restrained neutral highlights #F2F2FA and #9A9CC0. Boss and scene accent Chemistry #FF6A2B; currency accent Spark #F2B530. Use these exact hues as base colours; lighting or cel-shade values may vary. Do not introduce additional saturated accents.
```

### style-3-lab-rush-scene

- Master: `art/style-test/style-3-lab-rush-scene.png`.
- Tool/model: built-in `image_gen.imagegen`; underlying model not exposed.
- Date: 2026-11-17 (Australia/Sydney).
- Exact prompt:

```text
Style 3 — dark painterly. Original mature hand-painted game illustration, dramatic directional light, rich visible brush texture, sculpted shadow masses, sharp angular silhouette, deep dark values and restrained accent lighting. Painterly edge variation and material texture, readable focal point. No toy rendering.

Use case: stylized-concept. Asset type: Phase 1 style-test master for HSC Legends. Audience: HSC students aged 16–18; mature, confident, intense, never cute. Original design only: do not imitate any existing game's characters, logos or signature style. Exclude all text, letters, numbers, logos, watermarks and signatures. Never use kawaii or chibi proportions, huge heads, big cartoon eyes, tiny limbs, smiling objects, rounded toy shapes, pastel candy colours, stickers, decorative sparkles, atom badges or flask-body mascots. Science is powerful technology and physical forces. Decorative game art, not a scientific diagram.

Subject: Lab Rush game-card key art. A menacing living plasma reactor entity on the RIGHT side inside a severe industrial containment laboratory. Same entity design: tall adult-proportioned angular dark segmented containment armour, broad shoulder fins, long powerful arms, articulated hands, long firmly planted legs, suspended vertical orange plasma fissure replacing sternum, head a narrow faceless wedge without eyes or mouth. It braces beside a fractured reactor cradle with orange plasma contained between angular metal braces. Environmental geometry recedes across the middle; LEFT 40 percent remains quiet dark negative space for later UI copy. No people, no flasks, no atom graphics, no screens with writing, no actual UI. Mostly dark neutral mass, Chemistry orange #FF6A2B as the sole saturated accent. Opaque full-bleed 16:9 wide scene, at least 1536px wide, restrained composition readable at small card size.

Palette: dark base #0E1020, surface #171A31, raised surface #22264A, outline #07080F, restrained neutral highlights #F2F2FA and #9A9CC0. Boss and scene accent Chemistry #FF6A2B; currency accent Spark #F2B530. Use these exact hues as base colours; lighting or cel-shade values may vary. Do not introduce additional saturated accents.
```

## Round 3 — locked-style production assets (2026-11-17)

Produced under the Locked style section and round 2 feedback in `docs/ART_DIRECTION.md`. Style 1 is used for six subject-specific idle bosses and the live lobby backdrop; Style 2 is used for the replacement neutral four-point Spark crystal and twelve live-game UI icons. No other poses or app integration are included. The locked style block begins every prompt below, with its accent placeholder substituted.

- Generation date: **2026-11-17** (Australia/Sydney), all twenty assets.
- Tool: built-in **`image_gen.imagegen`** (`image_gen__imagegen`), one text-to-image call per asset; exact underlying model/version is **not exposed** by the tool. No input/reference images were used.
- PNG masters are copied unchanged from the generated outputs. Boss and icon backgrounds were requested as transparent and retain their generated alpha; the lobby is intentionally opaque.
- Web delivery uses Pillow: bosses **512 × 512** (for display up to 256 × 256), icons **96 × 96** (for display up to 48 × 48, including 24px), lobby **1600 × 900** (for display up to 800 × 450 at 2×). The brief gives the 2× rule without concrete display dimensions; these are the delivery sizes chosen for this batch. Icons use lossless WebP; bosses and key art use lossy WebP with alpha preserved where applicable. The near-16:9 generated lobby is centre fitted to exact 16:9 for web delivery.
- Review sheet: **`art/review/round3-sheet.png`**, 1800 × 2500, assembled from the unchanged masters with Pillow on **`#0E1020`**. Bosses are grouped by subject; each icon appears enlarged and at 24px; lobby is shown at 16:9. DejaVu Sans labels sit outside the asset images.
- Review checks: distinct boss silhouettes and subject cues; each subject uses its palette accent; no visible text/branding inside art; Spark has four points and the achievement star five; transparent sprites/icons; quiet lobby centre for join-code overlay. Colour hex values are prompt targets with natural shading, not per-pixel palette quantisation. All artwork is decorative and must not replace subject-reviewed teaching diagrams. Awaiting owner review.

### Round 3 delivery inventory

| Asset | Master size | Web size | Web bytes |
|---|---|---|---:|
| `bosses/biology-boss-idle` | 1254 × 1254 | 512 × 512 | 54,448 |
| `bosses/chemistry-boss-idle` | 1254 × 1254 | 512 × 512 | 55,098 |
| `bosses/physics-boss-idle` | 1254 × 1254 | 512 × 512 | 58,276 |
| `bosses/maths-standard-boss-idle` | 1254 × 1254 | 512 × 512 | 46,096 |
| `bosses/maths-advanced-boss-idle` | 1254 × 1254 | 512 × 512 | 43,710 |
| `bosses/maths-extension-1-boss-idle` | 1254 × 1254 | 512 × 512 | 35,684 |
| `icons/spark` | 1254 × 1254 | 96 × 96 | 5,922 |
| `icons/timer` | 1254 × 1254 | 96 × 96 | 5,338 |
| `icons/correct-tick` | 1254 × 1254 | 96 × 96 | 5,640 |
| `icons/wrong-cross` | 1254 × 1254 | 96 × 96 | 5,762 |
| `icons/crown` | 1254 × 1254 | 96 × 96 | 5,166 |
| `icons/trophy` | 1254 × 1254 | 96 × 96 | 8,054 |
| `icons/streak-flame` | 1254 × 1254 | 96 × 96 | 5,778 |
| `icons/player` | 1254 × 1254 | 96 × 96 | 6,240 |
| `icons/players-group` | 1254 × 1254 | 96 × 96 | 7,040 |
| `icons/lock` | 1254 × 1254 | 96 × 96 | 4,264 |
| `icons/star` | 1254 × 1254 | 96 × 96 | 8,060 |
| `icons/shield` | 1254 × 1254 | 96 × 96 | 6,270 |
| `icons/play` | 1254 × 1254 | 96 × 96 | 5,640 |
| `keyart/live-lobby` | 1672 × 941 | 1600 × 900 | 37,242 |

### Round 3: biology-boss-idle

- Master: `art/masters/bosses/biology-boss-idle.png`.
- Web copy: `public/art/bosses/biology-boss-idle.webp`.
- Style: 1 (stylised hero); accent: `#1FB070`.
- Date: 2026-11-17 (Australia/Sydney).
- Tool/model: built-in `image_gen.imagegen`; exact model not exposed.
- Exact prompt:

```text
Stylised hero game art for a mature teen audience (16-18). Cel-shaded, crisp dark
outlines, sharp angular silhouette, deep navy/charcoal forms with a single glowing
#1FB070 accent, light painterly texture, dramatic rim light, readable
at card size. Original design.

Use case: stylized-concept. Original mature teen game asset. No existing franchise characters, logos or signature visual likenesses. No text, letters, numbers, equations, watermarks or signatures. No cute or chibi forms, big cartoon eyes, smiling objects, toy shapes, candy pastels or primary-school science badges. Art is decorative, not a scientific diagram. Palette neutrals #0E1020, #171A31, #22264A, outline #07080F; restrained highlights #9A9CC0 and #F2F2FA. Keep only the specified saturated accent.

Subject: A menacing mutating colonial organism: broad low asymmetrical living cell mass with a translucent faceted membrane enclosing a visible coiled double-helix nucleus; three long splayed chitinous tendrils anchor it, a crown of three large spore sacs grows from one side. No head, human torso or face. Green membrane edges and internal helix against navy organic plates. Resting predatory crouch, wide triangular silhouette, biology visible through membranes, nucleus and spores rather than decorative symbols.

Composition: one boss only, idle pose, focused or menacing, isolated complete full body, square PNG at least 1024px, genuinely transparent background. Silhouette occupies 80% of canvas with generous clear padding, nothing clipped. No scenery, no floor, no labels, no cast shadow beyond subject. Keep structure bold and readable when reduced to 256px; avoid small ornamental spikes.
```

### Round 3: chemistry-boss-idle

- Master: `art/masters/bosses/chemistry-boss-idle.png`.
- Web copy: `public/art/bosses/chemistry-boss-idle.webp`.
- Style: 1 (stylised hero); accent: `#FF6A2B`.
- Date: 2026-11-17 (Australia/Sydney).
- Tool/model: built-in `image_gen.imagegen`; exact model not exposed.
- Exact prompt:

```text
Stylised hero game art for a mature teen audience (16-18). Cel-shaded, crisp dark
outlines, sharp angular silhouette, deep navy/charcoal forms with a single glowing
#FF6A2B accent, light painterly texture, dramatic rim light, readable
at card size. Original design.

Use case: stylized-concept. Original mature teen game asset. No existing franchise characters, logos or signature visual likenesses. No text, letters, numbers, equations, watermarks or signatures. No cute or chibi forms, big cartoon eyes, smiling objects, toy shapes, candy pastels or primary-school science badges. Art is decorative, not a scientific diagram. Palette neutrals #0E1020, #171A31, #22264A, outline #07080F; restrained highlights #9A9CC0 and #F2F2FA. Keep only the specified saturated accent.

Subject: A menacing mobile reaction-vessel entity: heavy hexagonal transparent reaction chamber containing a bright controlled orange chemical flame, mounted on four low angular articulated crawler legs. An exposed crystal lattice grows through one side of the chamber, with large repeating cubic crystal bonds; two angular distillation necks curl upward on the other side. Dark ceramic and navy structural clamps, orange crystal facets and flame. Idle squat crab-like silhouette, no human torso, no head or face. Its body IS a reaction vessel and crystal growth, not a generic armoured lava golem.

Composition: one boss only, idle pose, focused or menacing, isolated complete full body, square PNG at least 1024px, genuinely transparent background. Silhouette occupies 80% of canvas with generous clear padding, nothing clipped. No scenery, no floor, no labels, no cast shadow beyond subject. Keep structure bold and readable when reduced to 256px; avoid small ornamental spikes.
```

### Round 3: physics-boss-idle

- Master: `art/masters/bosses/physics-boss-idle.png`.
- Web copy: `public/art/bosses/physics-boss-idle.webp`.
- Style: 1 (stylised hero); accent: `#2F7BEA`.
- Date: 2026-11-17 (Australia/Sydney).
- Tool/model: built-in `image_gen.imagegen`; exact model not exposed.
- Exact prompt:

```text
Stylised hero game art for a mature teen audience (16-18). Cel-shaded, crisp dark
outlines, sharp angular silhouette, deep navy/charcoal forms with a single glowing
#2F7BEA accent, light painterly texture, dramatic rim light, readable
at card size. Original design.

Use case: stylized-concept. Original mature teen game asset. No existing franchise characters, logos or signature visual likenesses. No text, letters, numbers, equations, watermarks or signatures. No cute or chibi forms, big cartoon eyes, smiling objects, toy shapes, candy pastels or primary-school science badges. Art is decorative, not a scientific diagram. Palette neutrals #0E1020, #171A31, #22264A, outline #07080F; restrained highlights #9A9CC0 and #F2F2FA. Keep only the specified saturated accent.

Subject: A menacing levitating electromagnetic field entity: a large dark central toroidal induction coil tilted diagonally, split into three clear wound coil segments around a deep circular gravity-well void. Two separated heavy crescent field vanes above and below, and three small blue orbiting charge spheres on one clean elliptical track. No head, arms, legs or humanoid body. Blue field lines are sparse continuous arcs, never lightning bolts. Floating open circular silhouette with strong negative space, idle stable suspension; recognisable coils, charges and field geometry.

Composition: one boss only, idle pose, focused or menacing, isolated complete full body, square PNG at least 1024px, genuinely transparent background. Silhouette occupies 80% of canvas with generous clear padding, nothing clipped. No scenery, no floor, no labels, no cast shadow beyond subject. Keep structure bold and readable when reduced to 256px; avoid small ornamental spikes.
```

### Round 3: maths-standard-boss-idle

- Master: `art/masters/bosses/maths-standard-boss-idle.png`.
- Web copy: `public/art/bosses/maths-standard-boss-idle.webp`.
- Style: 1 (stylised hero); accent: `#F2B530`.
- Date: 2026-11-17 (Australia/Sydney).
- Tool/model: built-in `image_gen.imagegen`; exact model not exposed.
- Exact prompt:

```text
Stylised hero game art for a mature teen audience (16-18). Cel-shaded, crisp dark
outlines, sharp angular silhouette, deep navy/charcoal forms with a single glowing
#F2B530 accent, light painterly texture, dramatic rim light, readable
at card size. Original design.

Use case: stylized-concept. Original mature teen game asset. No existing franchise characters, logos or signature visual likenesses. No text, letters, numbers, equations, watermarks or signatures. No cute or chibi forms, big cartoon eyes, smiling objects, toy shapes, candy pastels or primary-school science badges. Art is decorative, not a scientific diagram. Palette neutrals #0E1020, #171A31, #22264A, outline #07080F; restrained highlights #9A9CC0 and #F2F2FA. Keep only the specified saturated accent.

Subject: A menacing geometric balance construct embodying measurement, proportion and statistics: a broad horizontal angular balance beam hovering on a short stepped trapezoid plinth; unequal stacks of dark cubes sit in two rigid suspended geometric trays, aligned into a balanced lever. Gold measuring divisions as short unlabelled notches, and a large gold outlined triangular brace connect the structure. No face, limbs, equations or numbers. Idle symmetrical wide T silhouette with readable lever, cubic volume and proportion; intimidating engineered monolith, not a literal school ruler with a face.

Composition: one boss only, idle pose, focused or menacing, isolated complete full body, square PNG at least 1024px, genuinely transparent background. Silhouette occupies 80% of canvas with generous clear padding, nothing clipped. No scenery, no floor, no labels, no cast shadow beyond subject. Keep structure bold and readable when reduced to 256px; avoid small ornamental spikes.
```

### Round 3: maths-advanced-boss-idle

- Master: `art/masters/bosses/maths-advanced-boss-idle.png`.
- Web copy: `public/art/bosses/maths-advanced-boss-idle.webp`.
- Style: 1 (stylised hero); accent: `#9B5CFF`.
- Date: 2026-11-17 (Australia/Sydney).
- Tool/model: built-in `image_gen.imagegen`; exact model not exposed.
- Exact prompt:

```text
Stylised hero game art for a mature teen audience (16-18). Cel-shaded, crisp dark
outlines, sharp angular silhouette, deep navy/charcoal forms with a single glowing
#9B5CFF accent, light painterly texture, dramatic rim light, readable
at card size. Original design.

Use case: stylized-concept. Original mature teen game asset. No existing franchise characters, logos or signature visual likenesses. No text, letters, numbers, equations, watermarks or signatures. No cute or chibi forms, big cartoon eyes, smiling objects, toy shapes, candy pastels or primary-school science badges. Art is decorative, not a scientific diagram. Palette neutrals #0E1020, #171A31, #22264A, outline #07080F; restrained highlights #9A9CC0 and #F2F2FA. Keep only the specified saturated accent.

Subject: A menacing suspended recursive polyhedral construct embodying functions and geometric transformation: a giant dark octahedron split into four separated sharp facets around a glowing violet hollow octahedral core, with two progressively smaller nested octahedra visible through the gap. A single clean violet curved parametric ribbon threads through its centre, no symbols or text. No face, limbs or humanoid anatomy. Idle poised diagonal diamond silhouette, few large angular pieces, precise repeated scaling and geometric transformations rather than decorative random armour.

Composition: one boss only, idle pose, focused or menacing, isolated complete full body, square PNG at least 1024px, genuinely transparent background. Silhouette occupies 80% of canvas with generous clear padding, nothing clipped. No scenery, no floor, no labels, no cast shadow beyond subject. Keep structure bold and readable when reduced to 256px; avoid small ornamental spikes.
```

### Round 3: maths-extension-1-boss-idle

- Master: `art/masters/bosses/maths-extension-1-boss-idle.png`.
- Web copy: `public/art/bosses/maths-extension-1-boss-idle.webp`.
- Style: 1 (stylised hero); accent: `#E8447F`.
- Date: 2026-11-17 (Australia/Sydney).
- Tool/model: built-in `image_gen.imagegen`; exact model not exposed.
- Exact prompt:

```text
Stylised hero game art for a mature teen audience (16-18). Cel-shaded, crisp dark
outlines, sharp angular silhouette, deep navy/charcoal forms with a single glowing
#E8447F accent, light painterly texture, dramatic rim light, readable
at card size. Original design.

Use case: stylized-concept. Original mature teen game asset. No existing franchise characters, logos or signature visual likenesses. No text, letters, numbers, equations, watermarks or signatures. No cute or chibi forms, big cartoon eyes, smiling objects, toy shapes, candy pastels or primary-school science badges. Art is decorative, not a scientific diagram. Palette neutrals #0E1020, #171A31, #22264A, outline #07080F; restrained highlights #9A9CC0 and #F2F2FA. Keep only the specified saturated accent.

Subject: A menacing long serpentine fractal construct embodying recursion and vector trajectories: a single segmented chain of self-similar dark triangular tetrahedra curls into a sweeping angular S, tapering toward both ends. Three clear scales of repeating tetrahedral branching form a crown at the upper tip, with a sparse continuous pink trajectory thread joining the geometric centres. No animal face, eyes, mouth, wings, human torso or limbs. Idle suspended coiled posture, tall sinuous asymmetrical silhouette with large negative spaces, visibly recursive mathematical structure, no written equations.

Composition: one boss only, idle pose, focused or menacing, isolated complete full body, square PNG at least 1024px, genuinely transparent background. Silhouette occupies 80% of canvas with generous clear padding, nothing clipped. No scenery, no floor, no labels, no cast shadow beyond subject. Keep structure bold and readable when reduced to 256px; avoid small ornamental spikes.
```

### Round 3: spark

- Master: `art/masters/icons/spark.png`.
- Web copy: `public/art/icons/spark.webp`.
- Style: 2 (graphic emblem); accent: `#F2B530`.
- Date: 2026-11-17 (Australia/Sydney).
- Tool/model: built-in `image_gen.imagegen`; exact model not exposed.
- Exact prompt:

```text
Flat geometric vector emblem, thick #07080F outline, 2-3 flat tones, deep navy base
with a single #F2B530 accent, angular/hexagonal framing, no gradients beyond one
subtle highlight, readable at 24px. Original design.

Use case: stylized-concept. Original mature teen game asset. No existing franchise characters, logos or signature visual likenesses. No text, letters, numbers, equations, watermarks or signatures. No cute or chibi forms, big cartoon eyes, smiling objects, toy shapes, candy pastels or primary-school science badges. Art is decorative, not a scientific diagram. Palette neutrals #0E1020, #171A31, #22264A, outline #07080F; restrained highlights #9A9CC0 and #F2F2FA. Keep only the specified saturated accent.

Subject: Neutral four-point star crystal currency. ONE four-point diamond-like crystal, elongated vertical tips and shorter horizontal tips, four simple angular planar faces, gold with navy recessed seams. No lightning bolt, zigzag, letter, coin writing, Physics motif or decorative sparkles.

Composition: one isolated UI icon, centered on a square canvas at least 1024px. Genuine transparent background. Icon occupies about 76% of canvas with consistent generous padding. Simple broad geometric shapes, thick dark external outline, crisp flat fill, at most three main tones, no small ornamental details, no cast shadow or surrounding scenery. Must remain legible at 24px. Keep edges sharp, no rounded toy bevels.
```

### Round 3: timer

- Master: `art/masters/icons/timer.png`.
- Web copy: `public/art/icons/timer.webp`.
- Style: 2 (graphic emblem); accent: `#F2B530`.
- Date: 2026-11-17 (Australia/Sydney).
- Tool/model: built-in `image_gen.imagegen`; exact model not exposed.
- Exact prompt:

```text
Flat geometric vector emblem, thick #07080F outline, 2-3 flat tones, deep navy base
with a single #F2B530 accent, angular/hexagonal framing, no gradients beyond one
subtle highlight, readable at 24px. Original design.

Use case: stylized-concept. Original mature teen game asset. No existing franchise characters, logos or signature visual likenesses. No text, letters, numbers, equations, watermarks or signatures. No cute or chibi forms, big cartoon eyes, smiling objects, toy shapes, candy pastels or primary-school science badges. Art is decorative, not a scientific diagram. Palette neutrals #0E1020, #171A31, #22264A, outline #07080F; restrained highlights #9A9CC0 and #F2F2FA. Keep only the specified saturated accent.

Subject: An angular stopwatch silhouette with one small top stem, a clear circular dark face inside an octagonal rim, and two thick gold clock hands pointing upward and right. No digits, tick marks or lettering.

Composition: one isolated UI icon, centered on a square canvas at least 1024px. Genuine transparent background. Icon occupies about 76% of canvas with consistent generous padding. Simple broad geometric shapes, thick dark external outline, crisp flat fill, at most three main tones, no small ornamental details, no cast shadow or surrounding scenery. Must remain legible at 24px. Keep edges sharp, no rounded toy bevels.
```

### Round 3: correct-tick

- Master: `art/masters/icons/correct-tick.png`.
- Web copy: `public/art/icons/correct-tick.webp`.
- Style: 2 (graphic emblem); accent: `#1FB070`.
- Date: 2026-11-17 (Australia/Sydney).
- Tool/model: built-in `image_gen.imagegen`; exact model not exposed.
- Exact prompt:

```text
Flat geometric vector emblem, thick #07080F outline, 2-3 flat tones, deep navy base
with a single #1FB070 accent, angular/hexagonal framing, no gradients beyond one
subtle highlight, readable at 24px. Original design.

Use case: stylized-concept. Original mature teen game asset. No existing franchise characters, logos or signature visual likenesses. No text, letters, numbers, equations, watermarks or signatures. No cute or chibi forms, big cartoon eyes, smiling objects, toy shapes, candy pastels or primary-school science badges. Art is decorative, not a scientific diagram. Palette neutrals #0E1020, #171A31, #22264A, outline #07080F; restrained highlights #9A9CC0 and #F2F2FA. Keep only the specified saturated accent.

Subject: ONE bold green check mark centered in a simple angular dark hexagonal backing. Thick clear diagonal strokes, unmistakable success tick.

Composition: one isolated UI icon, centered on a square canvas at least 1024px. Genuine transparent background. Icon occupies about 76% of canvas with consistent generous padding. Simple broad geometric shapes, thick dark external outline, crisp flat fill, at most three main tones, no small ornamental details, no cast shadow or surrounding scenery. Must remain legible at 24px. Keep edges sharp, no rounded toy bevels.
```

### Round 3: wrong-cross

- Master: `art/masters/icons/wrong-cross.png`.
- Web copy: `public/art/icons/wrong-cross.webp`.
- Style: 2 (graphic emblem); accent: `#E8445F`.
- Date: 2026-11-17 (Australia/Sydney).
- Tool/model: built-in `image_gen.imagegen`; exact model not exposed.
- Exact prompt:

```text
Flat geometric vector emblem, thick #07080F outline, 2-3 flat tones, deep navy base
with a single #E8445F accent, angular/hexagonal framing, no gradients beyond one
subtle highlight, readable at 24px. Original design.

Use case: stylized-concept. Original mature teen game asset. No existing franchise characters, logos or signature visual likenesses. No text, letters, numbers, equations, watermarks or signatures. No cute or chibi forms, big cartoon eyes, smiling objects, toy shapes, candy pastels or primary-school science badges. Art is decorative, not a scientific diagram. Palette neutrals #0E1020, #171A31, #22264A, outline #07080F; restrained highlights #9A9CC0 and #F2F2FA. Keep only the specified saturated accent.

Subject: ONE bold coral diagonal cross inside the same simple angular dark hexagonal backing. Two equally thick diagonal bars, unmistakable failure cross, no typography.

Composition: one isolated UI icon, centered on a square canvas at least 1024px. Genuine transparent background. Icon occupies about 76% of canvas with consistent generous padding. Simple broad geometric shapes, thick dark external outline, crisp flat fill, at most three main tones, no small ornamental details, no cast shadow or surrounding scenery. Must remain legible at 24px. Keep edges sharp, no rounded toy bevels.
```

### Round 3: crown

- Master: `art/masters/icons/crown.png`.
- Web copy: `public/art/icons/crown.webp`.
- Style: 2 (graphic emblem); accent: `#F2B530`.
- Date: 2026-11-17 (Australia/Sydney).
- Tool/model: built-in `image_gen.imagegen`; exact model not exposed.
- Exact prompt:

```text
Flat geometric vector emblem, thick #07080F outline, 2-3 flat tones, deep navy base
with a single #F2B530 accent, angular/hexagonal framing, no gradients beyond one
subtle highlight, readable at 24px. Original design.

Use case: stylized-concept. Original mature teen game asset. No existing franchise characters, logos or signature visual likenesses. No text, letters, numbers, equations, watermarks or signatures. No cute or chibi forms, big cartoon eyes, smiling objects, toy shapes, candy pastels or primary-school science badges. Art is decorative, not a scientific diagram. Palette neutrals #0E1020, #171A31, #22264A, outline #07080F; restrained highlights #9A9CC0 and #F2F2FA. Keep only the specified saturated accent.

Subject: A severe three-point gold crown with a flat dark base band and no jewels or tiny decoration. Clear competitive rank silhouette.

Composition: one isolated UI icon, centered on a square canvas at least 1024px. Genuine transparent background. Icon occupies about 76% of canvas with consistent generous padding. Simple broad geometric shapes, thick dark external outline, crisp flat fill, at most three main tones, no small ornamental details, no cast shadow or surrounding scenery. Must remain legible at 24px. Keep edges sharp, no rounded toy bevels.
```

### Round 3: trophy

- Master: `art/masters/icons/trophy.png`.
- Web copy: `public/art/icons/trophy.webp`.
- Style: 2 (graphic emblem); accent: `#F2B530`.
- Date: 2026-11-17 (Australia/Sydney).
- Tool/model: built-in `image_gen.imagegen`; exact model not exposed.
- Exact prompt:

```text
Flat geometric vector emblem, thick #07080F outline, 2-3 flat tones, deep navy base
with a single #F2B530 accent, angular/hexagonal framing, no gradients beyond one
subtle highlight, readable at 24px. Original design.

Use case: stylized-concept. Original mature teen game asset. No existing franchise characters, logos or signature visual likenesses. No text, letters, numbers, equations, watermarks or signatures. No cute or chibi forms, big cartoon eyes, smiling objects, toy shapes, candy pastels or primary-school science badges. Art is decorative, not a scientific diagram. Palette neutrals #0E1020, #171A31, #22264A, outline #07080F; restrained highlights #9A9CC0 and #F2F2FA. Keep only the specified saturated accent.

Subject: A gold angular championship cup, two broad handles, short stem and trapezoid foot. No engraving, stars, lettering or tiny details.

Composition: one isolated UI icon, centered on a square canvas at least 1024px. Genuine transparent background. Icon occupies about 76% of canvas with consistent generous padding. Simple broad geometric shapes, thick dark external outline, crisp flat fill, at most three main tones, no small ornamental details, no cast shadow or surrounding scenery. Must remain legible at 24px. Keep edges sharp, no rounded toy bevels.
```

### Round 3: streak-flame

- Master: `art/masters/icons/streak-flame.png`.
- Web copy: `public/art/icons/streak-flame.webp`.
- Style: 2 (graphic emblem); accent: `#FF6A2B`.
- Date: 2026-11-17 (Australia/Sydney).
- Tool/model: built-in `image_gen.imagegen`; exact model not exposed.
- Exact prompt:

```text
Flat geometric vector emblem, thick #07080F outline, 2-3 flat tones, deep navy base
with a single #FF6A2B accent, angular/hexagonal framing, no gradients beyond one
subtle highlight, readable at 24px. Original design.

Use case: stylized-concept. Original mature teen game asset. No existing franchise characters, logos or signature visual likenesses. No text, letters, numbers, equations, watermarks or signatures. No cute or chibi forms, big cartoon eyes, smiling objects, toy shapes, candy pastels or primary-school science badges. Art is decorative, not a scientific diagram. Palette neutrals #0E1020, #171A31, #22264A, outline #07080F; restrained highlights #9A9CC0 and #F2F2FA. Keep only the specified saturated accent.

Subject: ONE sharp orange flame with an angular upward tongue and one dark negative-space inner cut. Energetic streak symbol, no face or enclosing badge.

Composition: one isolated UI icon, centered on a square canvas at least 1024px. Genuine transparent background. Icon occupies about 76% of canvas with consistent generous padding. Simple broad geometric shapes, thick dark external outline, crisp flat fill, at most three main tones, no small ornamental details, no cast shadow or surrounding scenery. Must remain legible at 24px. Keep edges sharp, no rounded toy bevels.
```

### Round 3: player

- Master: `art/masters/icons/player.png`.
- Web copy: `public/art/icons/player.webp`.
- Style: 2 (graphic emblem); accent: `#6E5BFF`.
- Date: 2026-11-17 (Australia/Sydney).
- Tool/model: built-in `image_gen.imagegen`; exact model not exposed.
- Exact prompt:

```text
Flat geometric vector emblem, thick #07080F outline, 2-3 flat tones, deep navy base
with a single #6E5BFF accent, angular/hexagonal framing, no gradients beyond one
subtle highlight, readable at 24px. Original design.

Use case: stylized-concept. Original mature teen game asset. No existing franchise characters, logos or signature visual likenesses. No text, letters, numbers, equations, watermarks or signatures. No cute or chibi forms, big cartoon eyes, smiling objects, toy shapes, candy pastels or primary-school science badges. Art is decorative, not a scientific diagram. Palette neutrals #0E1020, #171A31, #22264A, outline #07080F; restrained highlights #9A9CC0 and #F2F2FA. Keep only the specified saturated accent.

Subject: A neutral anonymous player bust: one faceted geometric head above broad angular shoulders, violet silhouette panels and dark separation. No eyes, facial details, gender cues, clothing decoration or letters.

Composition: one isolated UI icon, centered on a square canvas at least 1024px. Genuine transparent background. Icon occupies about 76% of canvas with consistent generous padding. Simple broad geometric shapes, thick dark external outline, crisp flat fill, at most three main tones, no small ornamental details, no cast shadow or surrounding scenery. Must remain legible at 24px. Keep edges sharp, no rounded toy bevels.
```

### Round 3: players-group

- Master: `art/masters/icons/players-group.png`.
- Web copy: `public/art/icons/players-group.webp`.
- Style: 2 (graphic emblem); accent: `#6E5BFF`.
- Date: 2026-11-17 (Australia/Sydney).
- Tool/model: built-in `image_gen.imagegen`; exact model not exposed.
- Exact prompt:

```text
Flat geometric vector emblem, thick #07080F outline, 2-3 flat tones, deep navy base
with a single #6E5BFF accent, angular/hexagonal framing, no gradients beyond one
subtle highlight, readable at 24px. Original design.

Use case: stylized-concept. Original mature teen game asset. No existing franchise characters, logos or signature visual likenesses. No text, letters, numbers, equations, watermarks or signatures. No cute or chibi forms, big cartoon eyes, smiling objects, toy shapes, candy pastels or primary-school science badges. Art is decorative, not a scientific diagram. Palette neutrals #0E1020, #171A31, #22264A, outline #07080F; restrained highlights #9A9CC0 and #F2F2FA. Keep only the specified saturated accent.

Subject: A group of THREE anonymous geometric player busts: one larger central head and shoulders in front, two smaller heads and shoulders behind on either side. Violet shapes with dark separations, no faces or decoration. Clear group silhouette.

Composition: one isolated UI icon, centered on a square canvas at least 1024px. Genuine transparent background. Icon occupies about 76% of canvas with consistent generous padding. Simple broad geometric shapes, thick dark external outline, crisp flat fill, at most three main tones, no small ornamental details, no cast shadow or surrounding scenery. Must remain legible at 24px. Keep edges sharp, no rounded toy bevels.
```

### Round 3: lock

- Master: `art/masters/icons/lock.png`.
- Web copy: `public/art/icons/lock.webp`.
- Style: 2 (graphic emblem); accent: `#9A9CC0`.
- Date: 2026-11-17 (Australia/Sydney).
- Tool/model: built-in `image_gen.imagegen`; exact model not exposed.
- Exact prompt:

```text
Flat geometric vector emblem, thick #07080F outline, 2-3 flat tones, deep navy base
with a single #9A9CC0 accent, angular/hexagonal framing, no gradients beyond one
subtle highlight, readable at 24px. Original design.

Use case: stylized-concept. Original mature teen game asset. No existing franchise characters, logos or signature visual likenesses. No text, letters, numbers, equations, watermarks or signatures. No cute or chibi forms, big cartoon eyes, smiling objects, toy shapes, candy pastels or primary-school science badges. Art is decorative, not a scientific diagram. Palette neutrals #0E1020, #171A31, #22264A, outline #07080F; restrained highlights #9A9CC0 and #F2F2FA. Keep only the specified saturated accent.

Subject: A closed angular padlock: broad rectangular dark body with pale lavender-grey front plane and a thick squared U-shaped shackle. ONE simple dark keyhole cutout; no text.

Composition: one isolated UI icon, centered on a square canvas at least 1024px. Genuine transparent background. Icon occupies about 76% of canvas with consistent generous padding. Simple broad geometric shapes, thick dark external outline, crisp flat fill, at most three main tones, no small ornamental details, no cast shadow or surrounding scenery. Must remain legible at 24px. Keep edges sharp, no rounded toy bevels.
```

### Round 3: star

- Master: `art/masters/icons/star.png`.
- Web copy: `public/art/icons/star.webp`.
- Style: 2 (graphic emblem); accent: `#F2B530`.
- Date: 2026-11-17 (Australia/Sydney).
- Tool/model: built-in `image_gen.imagegen`; exact model not exposed.
- Exact prompt:

```text
Flat geometric vector emblem, thick #07080F outline, 2-3 flat tones, deep navy base
with a single #F2B530 accent, angular/hexagonal framing, no gradients beyond one
subtle highlight, readable at 24px. Original design.

Use case: stylized-concept. Original mature teen game asset. No existing franchise characters, logos or signature visual likenesses. No text, letters, numbers, equations, watermarks or signatures. No cute or chibi forms, big cartoon eyes, smiling objects, toy shapes, candy pastels or primary-school science badges. Art is decorative, not a scientific diagram. Palette neutrals #0E1020, #171A31, #22264A, outline #07080F; restrained highlights #9A9CC0 and #F2F2FA. Keep only the specified saturated accent.

Subject: ONE solid symmetric FIVE-point gold achievement star, broad angular points, dark thick outline, one inset dark planar cut for restrained depth. Five points clearly distinct from the FOUR-point Spark currency crystal.

Composition: one isolated UI icon, centered on a square canvas at least 1024px. Genuine transparent background. Icon occupies about 76% of canvas with consistent generous padding. Simple broad geometric shapes, thick dark external outline, crisp flat fill, at most three main tones, no small ornamental details, no cast shadow or surrounding scenery. Must remain legible at 24px. Keep edges sharp, no rounded toy bevels.
```

### Round 3: shield

- Master: `art/masters/icons/shield.png`.
- Web copy: `public/art/icons/shield.webp`.
- Style: 2 (graphic emblem); accent: `#2F7BEA`.
- Date: 2026-11-17 (Australia/Sydney).
- Tool/model: built-in `image_gen.imagegen`; exact model not exposed.
- Exact prompt:

```text
Flat geometric vector emblem, thick #07080F outline, 2-3 flat tones, deep navy base
with a single #2F7BEA accent, angular/hexagonal framing, no gradients beyond one
subtle highlight, readable at 24px. Original design.

Use case: stylized-concept. Original mature teen game asset. No existing franchise characters, logos or signature visual likenesses. No text, letters, numbers, equations, watermarks or signatures. No cute or chibi forms, big cartoon eyes, smiling objects, toy shapes, candy pastels or primary-school science badges. Art is decorative, not a scientific diagram. Palette neutrals #0E1020, #171A31, #22264A, outline #07080F; restrained highlights #9A9CC0 and #F2F2FA. Keep only the specified saturated accent.

Subject: ONE angular blue shield with broad straight shoulders and a pointed lower tip, strong central dark seam dividing two flat planes. No emblems, weapons, symbols or lettering inside.

Composition: one isolated UI icon, centered on a square canvas at least 1024px. Genuine transparent background. Icon occupies about 76% of canvas with consistent generous padding. Simple broad geometric shapes, thick dark external outline, crisp flat fill, at most three main tones, no small ornamental details, no cast shadow or surrounding scenery. Must remain legible at 24px. Keep edges sharp, no rounded toy bevels.
```

### Round 3: play

- Master: `art/masters/icons/play.png`.
- Web copy: `public/art/icons/play.webp`.
- Style: 2 (graphic emblem); accent: `#1FB070`.
- Date: 2026-11-17 (Australia/Sydney).
- Tool/model: built-in `image_gen.imagegen`; exact model not exposed.
- Exact prompt:

```text
Flat geometric vector emblem, thick #07080F outline, 2-3 flat tones, deep navy base
with a single #1FB070 accent, angular/hexagonal framing, no gradients beyond one
subtle highlight, readable at 24px. Original design.

Use case: stylized-concept. Original mature teen game asset. No existing franchise characters, logos or signature visual likenesses. No text, letters, numbers, equations, watermarks or signatures. No cute or chibi forms, big cartoon eyes, smiling objects, toy shapes, candy pastels or primary-school science badges. Art is decorative, not a scientific diagram. Palette neutrals #0E1020, #171A31, #22264A, outline #07080F; restrained highlights #9A9CC0 and #F2F2FA. Keep only the specified saturated accent.

Subject: ONE bold green right-pointing triangular play symbol in a simple angular dark hexagonal backing; clean thick triangle, generous negative space. No letters.

Composition: one isolated UI icon, centered on a square canvas at least 1024px. Genuine transparent background. Icon occupies about 76% of canvas with consistent generous padding. Simple broad geometric shapes, thick dark external outline, crisp flat fill, at most three main tones, no small ornamental details, no cast shadow or surrounding scenery. Must remain legible at 24px. Keep edges sharp, no rounded toy bevels.
```

### Round 3: live-lobby

- Master: `art/masters/keyart/live-lobby.png`.
- Web copy: `public/art/keyart/live-lobby.webp`.
- Style: 1 (stylised hero); accent: `#6E5BFF`.
- Date: 2026-11-17 (Australia/Sydney).
- Tool/model: built-in `image_gen.imagegen`; exact model not exposed.
- Exact prompt:

```text
Stylised hero game art for a mature teen audience (16-18). Cel-shaded, crisp dark
outlines, sharp angular silhouette, deep navy/charcoal forms with a single glowing
#6E5BFF accent, light painterly texture, dramatic rim light, readable
at card size. Original design.

Use case: stylized-concept. Original mature teen game asset. No existing franchise characters, logos or signature visual likenesses. No text, letters, numbers, equations, watermarks or signatures. No cute or chibi forms, big cartoon eyes, smiling objects, toy shapes, candy pastels or primary-school science badges. Art is decorative, not a scientific diagram. Palette neutrals #0E1020, #171A31, #22264A, outline #07080F; restrained highlights #9A9CC0 and #F2F2FA. Keep only the specified saturated accent.

Subject: a mature competitive science-game live lobby backdrop, an original monumental angular research arena with severe containment architecture on the far LEFT and far RIGHT edges. Sparse violet light strips, dark metal facets and controlled energy conduits along the outside edges. No characters, icons, floating objects or focal reactor in the middle.

Composition: opaque full-bleed wide 16:9, at least 1536px wide. The central 60% width and central 70% height must be a LARGE CALM EMPTY dark navy #0E1020 area with no lights, structures, particles, beams, bright perspective vanishing point, lines or detail; a big join code will later be overlaid there by the app, but DO NOT DRAW any code, text, digits, UI or placeholder. Any floor perspective stays dark and only along the bottom outer edge. Architecture and all violet highlights confined to outer left/right 20% edges. Restrained border framing composition, centre deliberately plain and very low contrast, not an action scene.
```

## Round 4 — approved-design pose expansion and two revisions (2026-11-17)

Round 3 was approved with two fixes. This batch replaces `maths-extension-1-boss-idle` with a more substantial central fractal mass, replaces `icons/timer` with a pale-face/high-contrast variant, and adds hurt and defeated poses for all six bosses. Earlier round 3 entries and its review sheet are historical; the two replaced assets are now described here. The other five idle masters and web copies are unchanged.

- Date for every generation/edit: **2026-11-17** (Australia/Sydney).
- Tool: built-in **`image_gen.imagegen`** (`image_gen__imagegen`), with transparent background requested in every call. The tool does not expose its exact underlying model/version.
- Every pose call supplied its own idle PNG via `referenced_image_paths`. Extension 1 poses use the **revised round 4 idle**, not the thin round 3 design. Revisions used the previous round 3 asset as their edit target. Original round 3 versions remain recoverable from commit `f20260f`.
- All generated PNG masters are saved unchanged; all new/revised boss web copies are 512 × 512 RGBA (2× for display at 256px) and the timer is 96 × 96 RGBA (2× for display at 48px; also reviewed at 24px). Pillow resizes with Lanczos; bosses use lossy WebP with preserved alpha and timer uses lossless WebP. Delivery inventory below records actual sizes and bytes.
- Standard pose count correction: the initial pose generation added a fourth cube in the left tray. A targeted second edit used both idle and initial pose images, restoring **three left / six right**. Both prompt stages and correction-reference hashes are recorded below; discarded initial candidates are not shipped.
- Review sheet: `art/review/round4-sheet.png`, 1800 × 3320 RGB, composed with Pillow on `#0E1020`, one subject per row and idle/hurt/defeated columns. Labels use DejaVu Sans outside artwork. The corrected timer is shown at native **96px and 24px from the delivered WebP**. Round 3 sheet remains unchanged for historical comparison.
- Reviewed for design continuity, outline/rendering consistency, subject colours, complete framing, pose distinction and lack of in-art text/logos. Hurt states recoil; defeated states settle and reduce energy while retaining their components. Palette hex values are prompt targets with shading. This remains decorative game art, not a teaching diagram. Awaiting owner review.

### Round 4 delivery inventory

| Asset | Master size | Web size | Web bytes |
|---|---|---|---:|
| `bosses/maths-extension-1-boss-idle` | 1254 × 1254 | 512 × 512 | 38,128 |
| `icons/timer` | 1254 × 1254 | 96 × 96 | 6,254 |
| `bosses/biology-boss-hurt` | 1254 × 1254 | 512 × 512 | 36,922 |
| `bosses/biology-boss-defeated` | 1254 × 1254 | 512 × 512 | 26,860 |
| `bosses/chemistry-boss-hurt` | 1254 × 1254 | 512 × 512 | 52,922 |
| `bosses/chemistry-boss-defeated` | 1254 × 1254 | 512 × 512 | 43,896 |
| `bosses/physics-boss-hurt` | 1254 × 1254 | 512 × 512 | 54,438 |
| `bosses/physics-boss-defeated` | 1254 × 1254 | 512 × 512 | 29,304 |
| `bosses/maths-standard-boss-hurt` | 1254 × 1254 | 512 × 512 | 49,738 |
| `bosses/maths-standard-boss-defeated` | 1254 × 1254 | 512 × 512 | 31,322 |
| `bosses/maths-advanced-boss-hurt` | 1254 × 1254 | 512 × 512 | 43,858 |
| `bosses/maths-advanced-boss-defeated` | 1254 × 1254 | 512 × 512 | 24,236 |
| `bosses/maths-extension-1-boss-hurt` | 1254 × 1254 | 512 × 512 | 36,262 |
| `bosses/maths-extension-1-boss-defeated` | 1254 × 1254 | 512 × 512 | 26,166 |

### Round 4 reference inventory

SHA-256 identifies the exact supplied images, including superseded edit targets.

| Reference | SHA-256 |
|---|---|
| `art/masters/bosses/biology-boss-idle.png` (pose reference) | `377579bd276ecf36d25d625a6af45b92c25d7a57e9bf748bb68dc11814c4b859` |
| `art/masters/bosses/chemistry-boss-idle.png` (pose reference) | `528d32ee8afe9df8a59e457497844f02ab70492b1726556a78dc5f2b409153f8` |
| `art/masters/bosses/physics-boss-idle.png` (pose reference) | `c0b03485772fdc020990033278d9c6b7b9c8ffde00e0a5c5918b333b8b3235bd` |
| `art/masters/bosses/maths-standard-boss-idle.png` (pose reference) | `082bff165d0bc7db9f762e95ee628dfad1cc50b53bf9a8fc96ed7665cac1df80` |
| `art/masters/bosses/maths-advanced-boss-idle.png` (pose reference) | `f2e9fe1712190b5fcda2c56ed737a33c29bc06489cf266e5c67653dd346700ee` |
| `art/masters/bosses/maths-extension-1-boss-idle.png` (pose reference) | `8cadb4a37b98cda50a87a196dd5fbf383efc4d227359f85c24c15d9c885a29ef` |
| `art/masters/bosses/maths-extension-1-boss-idle.png` at `f20260f` (revision edit target) | `58947a48a9141fb979776091304fbd92d8cc2433c617ef189c8d825cc069b7c1` |
| `art/masters/icons/timer.png` at `f20260f` (revision edit target) | `8faa4ee011c8cadb6fa88b1e3496a8f5ef26f9c4ddb4aca36c1a47b9aecb3b9a` |
| Initial `maths-standard-boss-hurt` candidate (discarded; correction edit target) | `fe7051b413e51c5f020f08b23bfadcd135b874d2434b4b01529075640aca2d6d` |
| Initial `maths-standard-boss-defeated` candidate (discarded; correction edit target) | `96849431c94f5983185fe2459e673acb7b14fea7e565dce9dd2c4873edcd0572` |

### Round 4: maths-extension-1-boss-idle

- Master: `art/masters/bosses/maths-extension-1-boss-idle.png`.
- Web copy: `public/art/bosses/maths-extension-1-boss-idle.webp`.
- Date: 2026-11-17 (Australia/Sydney).
- Tool/model: built-in `image_gen.imagegen`; exact model not exposed.
- Style: 1 (stylised hero); accent `#E8447F`.
- Input image 1: `art/masters/bosses/maths-extension-1-boss-idle.png` (round 3 version, from commit `f20260f`).
- Exact submitted prompt:

```text
Stylised hero game art for a mature teen audience (16-18). Cel-shaded, crisp dark
outlines, sharp angular silhouette, deep navy/charcoal forms with a single glowing
#E8447F accent, light painterly texture, dramatic rim light, readable
at card size. Original design.

Use case: precise-object-edit. Input image 1 is the existing Maths Extension 1 idle boss, supplied as the design/style reference and edit target. Revise this one design only: it is currently too thin and sparse. Retain its dark navy/charcoal triangular tetrahedral facets, pink #E8447F central trajectory seams, self-similar geometric recursion, crisp dark outline weight, lighting and cel-shaded materials. Build a BROAD SOLID CENTRAL MASS from a compact interlocking cluster of three large tetrahedral volumes, approximately 55% of the overall silhouette width and height; very little empty space within this central body. Thick tapering geometric extensions curve around this body in a compact angular S, and two short recursive triangular branches grow from its upper shoulders. Geometric menacing construct, no head, face or humanoid torso. Few large self-similar volumes with short attached branching, not a wispy chain or wireframe. Strong substantial silhouette that has comparable visual weight to the other bosses at 256px.

Pose: idle, stable suspended form; centered isolated complete body on a square canvas at least 1024px. Preserve transparent background, generous clear padding, no floor or ground shadow. Palette #0E1020 #171A31 #22264A #07080F, neutral highlights #9A9CC0 #F2F2FA, single saturated accent #E8447F. Exclude all text, letters, numbers, logos, watermark, equations, existing franchise likenesses, cute/chibi/toy forms and extra scenery.
```

### Round 4: timer

- Master: `art/masters/icons/timer.png`.
- Web copy: `public/art/icons/timer.webp`.
- Date: 2026-11-17 (Australia/Sydney).
- Tool/model: built-in `image_gen.imagegen`; exact model not exposed.
- Style: 2 (graphic emblem); accent `#F2B530`.
- Input image 1: `art/masters/icons/timer.png` (round 3 version, from commit `f20260f`).
- Exact submitted prompt:

```text
Flat geometric vector emblem, thick #07080F outline, 2-3 flat tones, deep navy base
with a single #F2B530 accent, angular/hexagonal framing, no gradients beyond one
subtle highlight, readable at 24px. Original design.

Use case: precise-object-edit. Input image 1 is the current timer icon, supplied as edit target and exact shape reference. Fix its dark-on-dark legibility while keeping its angular stopwatch body, top stem, octagonal rim, broad two clock hands and mature geometric construction. Change the entire inner clock FACE to solid pale #F2F2FA; make its two thick hands and centre hub dark #07080F for high contrast. Add a broad bright gold #F2B530 rim band around the face to separate the silhouette clearly from a #0E1020 app background; keep a dark outline and top stem with a pale highlight. Only three main tones: pale face, gold rim, navy/dark outline and hands. No tiny ticks, numbers, letters or small detail. Ensure the clock face and both hands remain immediately recognisable at 24px.

Centered isolated one icon on square canvas at least 1024px, occupying 80% of canvas with clear padding, genuinely transparent background, preserve alpha. No text, numbers, logos, watermark, gradient, 3D bevel, scenery, shadows outside the subject or cute/toy styling. Original design.
```

### Round 4: biology-boss-hurt

- Master: `art/masters/bosses/biology-boss-hurt.png`.
- Web copy: `public/art/bosses/biology-boss-hurt.webp`.
- Date: 2026-11-17 (Australia/Sydney).
- Tool/model: built-in `image_gen.imagegen`; exact model not exposed.
- Style: 1 (stylised hero); accent `#1FB070`.
- Input image 1: `art/masters/bosses/biology-boss-idle.png` (current idle, exact identity/style reference).
- Exact submitted prompt:

```text
Stylised hero game art for a mature teen audience (16-18). Cel-shaded, crisp dark
outlines, sharp angular silhouette, deep navy/charcoal forms with a single glowing
#1FB070 accent, light painterly texture, dramatic rim light, readable
at card size. Original design.

Use case: identity-preserve. Input image 1 is this boss's approved idle PNG and is the exact identity, design, proportions, outline-weight, palette and material reference. Produce ONE alternate pose of THIS SAME boss, not a new design. Preserve the exact navy chitinous cell-colony body, translucent green membrane enclosing one helix, three spore sacs and splayed articulated tendrils.

Change ONLY articulation/posture and energy intensity to show the hurt state. Recoil sideways in a tight defensive crouch: the front tendril draws inward, membrane compresses slightly, three spore stalks bend back together, nucleus intact. A short interruption in the green internal glow indicates pain. No gore or new objects.

Invariants: same component shapes/counts, same facet construction and thickness of dark #07080F outlines, same cel-shading, light texture, camera side and neutral highlights. Keep the reference base colours with the sole accent #1FB070; no red damage flash, white washout or palette swaps. Do not change it into a humanoid or invent a face.

Composition: one complete full-body boss on square canvas at least 1024px; same camera scale as idle, clear padding all around, no clipping, genuinely transparent background. No scene, floor, ground shadow, labels, UI, motion lines, impact stars or detached decorative particles. No text, numbers, equations, logos, watermark, franchise likenesses, cute or toy styling. Decorative game art, not a scientific diagram.
```

### Round 4: biology-boss-defeated

- Master: `art/masters/bosses/biology-boss-defeated.png`.
- Web copy: `public/art/bosses/biology-boss-defeated.webp`.
- Date: 2026-11-17 (Australia/Sydney).
- Tool/model: built-in `image_gen.imagegen`; exact model not exposed.
- Style: 1 (stylised hero); accent `#1FB070`.
- Input image 1: `art/masters/bosses/biology-boss-idle.png` (current idle, exact identity/style reference).
- Exact submitted prompt:

```text
Stylised hero game art for a mature teen audience (16-18). Cel-shaded, crisp dark
outlines, sharp angular silhouette, deep navy/charcoal forms with a single glowing
#1FB070 accent, light painterly texture, dramatic rim light, readable
at card size. Original design.

Use case: identity-preserve. Input image 1 is this boss's approved idle PNG and is the exact identity, design, proportions, outline-weight, palette and material reference. Produce ONE alternate pose of THIS SAME boss, not a new design. Preserve the exact navy chitinous cell-colony body, translucent green membrane enclosing one helix, three spore sacs and splayed articulated tendrils.

Change ONLY articulation/posture and energy intensity to show the defeated state. Slumped low with its main membrane body resting near the bottom, existing tendrils folded underneath and three spore sacs drooping down beside the body. Helix and membranes intact, green glow reduced but still recognisably green; inert and unmistakably defeated. No gore, no missing or newly invented parts.

Invariants: same component shapes/counts, same facet construction and thickness of dark #07080F outlines, same cel-shading, light texture, camera side and neutral highlights. Keep the reference base colours with the sole accent #1FB070; no red damage flash, white washout or palette swaps. Do not change it into a humanoid or invent a face.

Composition: one complete full-body boss on square canvas at least 1024px; same camera scale as idle, clear padding all around, no clipping, genuinely transparent background. No scene, floor, ground shadow, labels, UI, motion lines, impact stars or detached decorative particles. No text, numbers, equations, logos, watermark, franchise likenesses, cute or toy styling. Decorative game art, not a scientific diagram.
```

### Round 4: chemistry-boss-hurt

- Master: `art/masters/bosses/chemistry-boss-hurt.png`.
- Web copy: `public/art/bosses/chemistry-boss-hurt.webp`.
- Date: 2026-11-17 (Australia/Sydney).
- Tool/model: built-in `image_gen.imagegen`; exact model not exposed.
- Style: 1 (stylised hero); accent `#FF6A2B`.
- Input image 1: `art/masters/bosses/chemistry-boss-idle.png` (current idle, exact identity/style reference).
- Exact submitted prompt:

```text
Stylised hero game art for a mature teen audience (16-18). Cel-shaded, crisp dark
outlines, sharp angular silhouette, deep navy/charcoal forms with a single glowing
#FF6A2B accent, light painterly texture, dramatic rim light, readable
at card size. Original design.

Use case: identity-preserve. Input image 1 is this boss's approved idle PNG and is the exact identity, design, proportions, outline-weight, palette and material reference. Produce ONE alternate pose of THIS SAME boss, not a new design. Preserve the exact orange reaction chamber, glass hexagonal vessel, dark clamps, four crawler legs, cubic crystal lattice on the left and two glass distillation necks above/right.

Change ONLY articulation/posture and energy intensity to show the hurt state. Recoil with vessel tilting backward slightly, front legs pulling inward while rear legs brace; glass and crystal lattice intact. Internal orange flame contracts unevenly as if reaction destabilised. Two necks remain attached and same shape. No new anatomy or explosions.

Invariants: same component shapes/counts, same facet construction and thickness of dark #07080F outlines, same cel-shading, light texture, camera side and neutral highlights. Keep the reference base colours with the sole accent #FF6A2B; no red damage flash, white washout or palette swaps. Do not change it into a humanoid or invent a face.

Composition: one complete full-body boss on square canvas at least 1024px; same camera scale as idle, clear padding all around, no clipping, genuinely transparent background. No scene, floor, ground shadow, labels, UI, motion lines, impact stars or detached decorative particles. No text, numbers, equations, logos, watermark, franchise likenesses, cute or toy styling. Decorative game art, not a scientific diagram.
```

### Round 4: chemistry-boss-defeated

- Master: `art/masters/bosses/chemistry-boss-defeated.png`.
- Web copy: `public/art/bosses/chemistry-boss-defeated.webp`.
- Date: 2026-11-17 (Australia/Sydney).
- Tool/model: built-in `image_gen.imagegen`; exact model not exposed.
- Style: 1 (stylised hero); accent `#FF6A2B`.
- Input image 1: `art/masters/bosses/chemistry-boss-idle.png` (current idle, exact identity/style reference).
- Exact submitted prompt:

```text
Stylised hero game art for a mature teen audience (16-18). Cel-shaded, crisp dark
outlines, sharp angular silhouette, deep navy/charcoal forms with a single glowing
#FF6A2B accent, light painterly texture, dramatic rim light, readable
at card size. Original design.

Use case: identity-preserve. Input image 1 is this boss's approved idle PNG and is the exact identity, design, proportions, outline-weight, palette and material reference. Produce ONE alternate pose of THIS SAME boss, not a new design. Preserve the exact orange reaction chamber, glass hexagonal vessel, dark clamps, four crawler legs, cubic crystal lattice on the left and two glass distillation necks above/right.

Change ONLY articulation/posture and energy intensity to show the defeated state. Settled low on its folded four crawler legs, entire same glass vessel slumped gently to one side, both distillation necks and crystal lattice remain attached and intact. Internal flame has subsided to a small dull orange ember in vessel. Clearly powered down; no shattered parts or new objects.

Invariants: same component shapes/counts, same facet construction and thickness of dark #07080F outlines, same cel-shading, light texture, camera side and neutral highlights. Keep the reference base colours with the sole accent #FF6A2B; no red damage flash, white washout or palette swaps. Do not change it into a humanoid or invent a face.

Composition: one complete full-body boss on square canvas at least 1024px; same camera scale as idle, clear padding all around, no clipping, genuinely transparent background. No scene, floor, ground shadow, labels, UI, motion lines, impact stars or detached decorative particles. No text, numbers, equations, logos, watermark, franchise likenesses, cute or toy styling. Decorative game art, not a scientific diagram.
```

### Round 4: physics-boss-hurt

- Master: `art/masters/bosses/physics-boss-hurt.png`.
- Web copy: `public/art/bosses/physics-boss-hurt.webp`.
- Date: 2026-11-17 (Australia/Sydney).
- Tool/model: built-in `image_gen.imagegen`; exact model not exposed.
- Style: 1 (stylised hero); accent `#2F7BEA`.
- Input image 1: `art/masters/bosses/physics-boss-idle.png` (current idle, exact identity/style reference).
- Exact submitted prompt:

```text
Stylised hero game art for a mature teen audience (16-18). Cel-shaded, crisp dark
outlines, sharp angular silhouette, deep navy/charcoal forms with a single glowing
#2F7BEA accent, light painterly texture, dramatic rim light, readable
at card size. Original design.

Use case: identity-preserve. Input image 1 is this boss's approved idle PNG and is the exact identity, design, proportions, outline-weight, palette and material reference. Produce ONE alternate pose of THIS SAME boss, not a new design. Preserve the exact toroidal reactor with three blue wound coil sections, central gravity-well opening, two large separate curved crescent vanes above/below and three small orbiting blue charges.

Change ONLY articulation/posture and energy intensity to show the hurt state. Recoil with the complete toroid tilted abruptly to the left, existing two crescent vanes skewed slightly out of stable alignment; three charges drawn nearer ring on a distorted blue elliptical field. Coils remain fully attached. A visible unstable posture, not a redesign or damage explosion.

Invariants: same component shapes/counts, same facet construction and thickness of dark #07080F outlines, same cel-shading, light texture, camera side and neutral highlights. Keep the reference base colours with the sole accent #2F7BEA; no red damage flash, white washout or palette swaps. Do not change it into a humanoid or invent a face.

Composition: one complete full-body boss on square canvas at least 1024px; same camera scale as idle, clear padding all around, no clipping, genuinely transparent background. No scene, floor, ground shadow, labels, UI, motion lines, impact stars or detached decorative particles. No text, numbers, equations, logos, watermark, franchise likenesses, cute or toy styling. Decorative game art, not a scientific diagram.
```

### Round 4: physics-boss-defeated

- Master: `art/masters/bosses/physics-boss-defeated.png`.
- Web copy: `public/art/bosses/physics-boss-defeated.webp`.
- Date: 2026-11-17 (Australia/Sydney).
- Tool/model: built-in `image_gen.imagegen`; exact model not exposed.
- Style: 1 (stylised hero); accent `#2F7BEA`.
- Input image 1: `art/masters/bosses/physics-boss-idle.png` (current idle, exact identity/style reference).
- Exact submitted prompt:

```text
Stylised hero game art for a mature teen audience (16-18). Cel-shaded, crisp dark
outlines, sharp angular silhouette, deep navy/charcoal forms with a single glowing
#2F7BEA accent, light painterly texture, dramatic rim light, readable
at card size. Original design.

Use case: identity-preserve. Input image 1 is this boss's approved idle PNG and is the exact identity, design, proportions, outline-weight, palette and material reference. Produce ONE alternate pose of THIS SAME boss, not a new design. Preserve the exact toroidal reactor with three blue wound coil sections, central gravity-well opening, two large separate curved crescent vanes above/below and three small orbiting blue charges.

Change ONLY articulation/posture and energy intensity to show the defeated state. Entire ring rests low at a shallow angle, both crescent vanes drooped down close beside it, three charge spheres settled adjacent to the coil. Blue arcs lose their extended orbit and hang slack close to the entity, blue coil light dimmed. Keep all same components and central opening; unmistakably inert, no missing parts.

Invariants: same component shapes/counts, same facet construction and thickness of dark #07080F outlines, same cel-shading, light texture, camera side and neutral highlights. Keep the reference base colours with the sole accent #2F7BEA; no red damage flash, white washout or palette swaps. Do not change it into a humanoid or invent a face.

Composition: one complete full-body boss on square canvas at least 1024px; same camera scale as idle, clear padding all around, no clipping, genuinely transparent background. No scene, floor, ground shadow, labels, UI, motion lines, impact stars or detached decorative particles. No text, numbers, equations, logos, watermark, franchise likenesses, cute or toy styling. Decorative game art, not a scientific diagram.
```

### Round 4: maths-standard-boss-hurt

- Master: `art/masters/bosses/maths-standard-boss-hurt.png`.
- Web copy: `public/art/bosses/maths-standard-boss-hurt.webp`.
- Date: 2026-11-17 (Australia/Sydney).
- Tool/model: built-in `image_gen.imagegen`; exact model not exposed.
- Style: 1 (stylised hero); accent `#F2B530`.
- Input image 1: `art/masters/bosses/maths-standard-boss-idle.png` (current idle, exact identity/style reference).
- Exact initial pose-generation prompt:

```text
Stylised hero game art for a mature teen audience (16-18). Cel-shaded, crisp dark
outlines, sharp angular silhouette, deep navy/charcoal forms with a single glowing
#F2B530 accent, light painterly texture, dramatic rim light, readable
at card size. Original design.

Use case: identity-preserve. Input image 1 is this boss's approved idle PNG and is the exact identity, design, proportions, outline-weight, palette and material reference. Produce ONE alternate pose of THIS SAME boss, not a new design. Preserve the exact angular balance construct: dark broad beam with gold divisions, central triangular gold brace and dark upright support on stepped plinth, two triangular suspended trays, three cubes on one tray and six on the other.

Change ONLY articulation/posture and energy intensity to show the hurt state. Whole construct recoils off balance: beam tips about 20 degrees, one tray rises and the other drops, same three and six cubes remain in their respective trays, plinth and triangular brace intact. Gold accents flicker faintly. No limbs, eyes or new parts.

Invariants: same component shapes/counts, same facet construction and thickness of dark #07080F outlines, same cel-shading, light texture, camera side and neutral highlights. Keep the reference base colours with the sole accent #F2B530; no red damage flash, white washout or palette swaps. Do not change it into a humanoid or invent a face.

Composition: one complete full-body boss on square canvas at least 1024px; same camera scale as idle, clear padding all around, no clipping, genuinely transparent background. No scene, floor, ground shadow, labels, UI, motion lines, impact stars or detached decorative particles. No text, numbers, equations, logos, watermark, franchise likenesses, cute or toy styling. Decorative game art, not a scientific diagram.
```

- Final count-correction inputs, in order: `art/masters/bosses/maths-standard-boss-idle.png` (idle), initial generated hurt image (discarded intermediate; SHA-256 in reference inventory).
- Exact final correction prompt:

```text
Stylised hero game art for a mature teen audience (16-18). Cel-shaded, crisp dark
outlines, sharp angular silhouette, deep navy/charcoal forms with a single glowing
#F2B530 accent, light painterly texture, dramatic rim light, readable
at card size. Original design.

Use case: precise-object-edit. Input image 1 is the approved idle design reference. Input image 2 is the hurt pose EDIT TARGET. Keep input image 2 exactly: its pose, framing, body geometry, tilted or collapsed beam, trays, outline weight, highlights, base, palette, transparent background. Change ONLY the cube count in the LEFT tray to match the idle image. There must be exactly THREE cubes in the left tray: TWO cubes on the bottom row and ONE cube resting above, no third cube on the bottom row. The RIGHT tray must contain exactly SIX cubes: THREE bottom, TWO middle, ONE on top. Preserve the pose target's other details and existing component designs. No extra cubes, no scattered cubes, no changes outside the trays. Keep the same #F2B530 gold and navy tones. One complete boss, transparent square PNG at least 1024px. No text, numbers, labels, symbols, scenery or logos.
```

### Round 4: maths-standard-boss-defeated

- Master: `art/masters/bosses/maths-standard-boss-defeated.png`.
- Web copy: `public/art/bosses/maths-standard-boss-defeated.webp`.
- Date: 2026-11-17 (Australia/Sydney).
- Tool/model: built-in `image_gen.imagegen`; exact model not exposed.
- Style: 1 (stylised hero); accent `#F2B530`.
- Input image 1: `art/masters/bosses/maths-standard-boss-idle.png` (current idle, exact identity/style reference).
- Exact initial pose-generation prompt:

```text
Stylised hero game art for a mature teen audience (16-18). Cel-shaded, crisp dark
outlines, sharp angular silhouette, deep navy/charcoal forms with a single glowing
#F2B530 accent, light painterly texture, dramatic rim light, readable
at card size. Original design.

Use case: identity-preserve. Input image 1 is this boss's approved idle PNG and is the exact identity, design, proportions, outline-weight, palette and material reference. Produce ONE alternate pose of THIS SAME boss, not a new design. Preserve the exact angular balance construct: dark broad beam with gold divisions, central triangular gold brace and dark upright support on stepped plinth, two triangular suspended trays, three cubes on one tray and six on the other.

Change ONLY articulation/posture and energy intensity to show the defeated state. Main beam and support have folded down at their existing pivot, both trays lowered and resting near the stepped plinth; original three and six cubes still present in their respective trays, no extra cubes. Angular brace and gold measuring divisions remain, gold glow subdued. Low collapsed inactive silhouette, same construct, no destruction or missing parts.

Invariants: same component shapes/counts, same facet construction and thickness of dark #07080F outlines, same cel-shading, light texture, camera side and neutral highlights. Keep the reference base colours with the sole accent #F2B530; no red damage flash, white washout or palette swaps. Do not change it into a humanoid or invent a face.

Composition: one complete full-body boss on square canvas at least 1024px; same camera scale as idle, clear padding all around, no clipping, genuinely transparent background. No scene, floor, ground shadow, labels, UI, motion lines, impact stars or detached decorative particles. No text, numbers, equations, logos, watermark, franchise likenesses, cute or toy styling. Decorative game art, not a scientific diagram.
```

- Final count-correction inputs, in order: `art/masters/bosses/maths-standard-boss-idle.png` (idle), initial generated defeated image (discarded intermediate; SHA-256 in reference inventory).
- Exact final correction prompt:

```text
Stylised hero game art for a mature teen audience (16-18). Cel-shaded, crisp dark
outlines, sharp angular silhouette, deep navy/charcoal forms with a single glowing
#F2B530 accent, light painterly texture, dramatic rim light, readable
at card size. Original design.

Use case: precise-object-edit. Input image 1 is the approved idle design reference. Input image 2 is the defeated pose EDIT TARGET. Keep input image 2 exactly: its pose, framing, body geometry, tilted or collapsed beam, trays, outline weight, highlights, base, palette, transparent background. Change ONLY the cube count in the LEFT tray to match the idle image. There must be exactly THREE cubes in the left tray: TWO cubes on the bottom row and ONE cube resting above, no third cube on the bottom row. The RIGHT tray must contain exactly SIX cubes: THREE bottom, TWO middle, ONE on top. Preserve the pose target's other details and existing component designs. No extra cubes, no scattered cubes, no changes outside the trays. Keep the same #F2B530 gold and navy tones. One complete boss, transparent square PNG at least 1024px. No text, numbers, labels, symbols, scenery or logos.
```

### Round 4: maths-advanced-boss-hurt

- Master: `art/masters/bosses/maths-advanced-boss-hurt.png`.
- Web copy: `public/art/bosses/maths-advanced-boss-hurt.webp`.
- Date: 2026-11-17 (Australia/Sydney).
- Tool/model: built-in `image_gen.imagegen`; exact model not exposed.
- Style: 1 (stylised hero); accent `#9B5CFF`.
- Input image 1: `art/masters/bosses/maths-advanced-boss-idle.png` (current idle, exact identity/style reference).
- Exact submitted prompt:

```text
Stylised hero game art for a mature teen audience (16-18). Cel-shaded, crisp dark
outlines, sharp angular silhouette, deep navy/charcoal forms with a single glowing
#9B5CFF accent, light painterly texture, dramatic rim light, readable
at card size. Original design.

Use case: identity-preserve. Input image 1 is this boss's approved idle PNG and is the exact identity, design, proportions, outline-weight, palette and material reference. Produce ONE alternate pose of THIS SAME boss, not a new design. Preserve the exact nested octahedral structure, four large separated navy outer facets, two smaller nested central octahedra and the single violet curved ribbon passing through the centre.

Change ONLY articulation/posture and energy intensity to show the hurt state. Outer four facets recoil asymmetrically away from centre by a small distance and tilt, nested octahedra remain the same size and shape, continuous violet ribbon flexes sharply around core. Unstable but intact. Preserve part count, rendering and original materials exactly.

Invariants: same component shapes/counts, same facet construction and thickness of dark #07080F outlines, same cel-shading, light texture, camera side and neutral highlights. Keep the reference base colours with the sole accent #9B5CFF; no red damage flash, white washout or palette swaps. Do not change it into a humanoid or invent a face.

Composition: one complete full-body boss on square canvas at least 1024px; same camera scale as idle, clear padding all around, no clipping, genuinely transparent background. No scene, floor, ground shadow, labels, UI, motion lines, impact stars or detached decorative particles. No text, numbers, equations, logos, watermark, franchise likenesses, cute or toy styling. Decorative game art, not a scientific diagram.
```

### Round 4: maths-advanced-boss-defeated

- Master: `art/masters/bosses/maths-advanced-boss-defeated.png`.
- Web copy: `public/art/bosses/maths-advanced-boss-defeated.webp`.
- Date: 2026-11-17 (Australia/Sydney).
- Tool/model: built-in `image_gen.imagegen`; exact model not exposed.
- Style: 1 (stylised hero); accent `#9B5CFF`.
- Input image 1: `art/masters/bosses/maths-advanced-boss-idle.png` (current idle, exact identity/style reference).
- Exact submitted prompt:

```text
Stylised hero game art for a mature teen audience (16-18). Cel-shaded, crisp dark
outlines, sharp angular silhouette, deep navy/charcoal forms with a single glowing
#9B5CFF accent, light painterly texture, dramatic rim light, readable
at card size. Original design.

Use case: identity-preserve. Input image 1 is this boss's approved idle PNG and is the exact identity, design, proportions, outline-weight, palette and material reference. Produce ONE alternate pose of THIS SAME boss, not a new design. Preserve the exact nested octahedral structure, four large separated navy outer facets, two smaller nested central octahedra and the single violet curved ribbon passing through the centre.

Change ONLY articulation/posture and energy intensity to show the defeated state. Four same outer facets sag down into a low resting cluster around both same nested octahedra, original violet ribbon lies slack through the structure, light reduced but still violet. Inactive collapsed geometric silhouette, no extra fragments, no new spheres, no missing parts.

Invariants: same component shapes/counts, same facet construction and thickness of dark #07080F outlines, same cel-shading, light texture, camera side and neutral highlights. Keep the reference base colours with the sole accent #9B5CFF; no red damage flash, white washout or palette swaps. Do not change it into a humanoid or invent a face.

Composition: one complete full-body boss on square canvas at least 1024px; same camera scale as idle, clear padding all around, no clipping, genuinely transparent background. No scene, floor, ground shadow, labels, UI, motion lines, impact stars or detached decorative particles. No text, numbers, equations, logos, watermark, franchise likenesses, cute or toy styling. Decorative game art, not a scientific diagram.
```

### Round 4: maths-extension-1-boss-hurt

- Master: `art/masters/bosses/maths-extension-1-boss-hurt.png`.
- Web copy: `public/art/bosses/maths-extension-1-boss-hurt.webp`.
- Date: 2026-11-17 (Australia/Sydney).
- Tool/model: built-in `image_gen.imagegen`; exact model not exposed.
- Style: 1 (stylised hero); accent `#E8447F`.
- Input image 1: `art/masters/bosses/maths-extension-1-boss-idle.png` (current idle, exact identity/style reference).
- Exact submitted prompt:

```text
Stylised hero game art for a mature teen audience (16-18). Cel-shaded, crisp dark
outlines, sharp angular silhouette, deep navy/charcoal forms with a single glowing
#E8447F accent, light painterly texture, dramatic rim light, readable
at card size. Original design.

Use case: identity-preserve. Input image 1 is this boss's approved idle PNG and is the exact identity, design, proportions, outline-weight, palette and material reference. Produce ONE alternate pose of THIS SAME boss, not a new design. Preserve the REVISED idle design exactly: broad solid central body of interlocking large navy tetrahedra, two compact recursive upper branch structures, tapering angular tail and pink trajectory seams with nodes. Do not revert to the earlier thin chain design.

Change ONLY articulation/posture and energy intensity to show the hurt state. Massive central geometric body twists and recoils to the left, two existing recursive branches draw inward, tail curls tighter below; pink seam momentarily uneven but follows the same facets and nodes. Central mass stays solid and substantial. Same part count and scale, no added limbs.

Invariants: same component shapes/counts, same facet construction and thickness of dark #07080F outlines, same cel-shading, light texture, camera side and neutral highlights. Keep the reference base colours with the sole accent #E8447F; no red damage flash, white washout or palette swaps. Do not change it into a humanoid or invent a face.

Composition: one complete full-body boss on square canvas at least 1024px; same camera scale as idle, clear padding all around, no clipping, genuinely transparent background. No scene, floor, ground shadow, labels, UI, motion lines, impact stars or detached decorative particles. No text, numbers, equations, logos, watermark, franchise likenesses, cute or toy styling. Decorative game art, not a scientific diagram.
```

### Round 4: maths-extension-1-boss-defeated

- Master: `art/masters/bosses/maths-extension-1-boss-defeated.png`.
- Web copy: `public/art/bosses/maths-extension-1-boss-defeated.webp`.
- Date: 2026-11-17 (Australia/Sydney).
- Tool/model: built-in `image_gen.imagegen`; exact model not exposed.
- Style: 1 (stylised hero); accent `#E8447F`.
- Input image 1: `art/masters/bosses/maths-extension-1-boss-idle.png` (current idle, exact identity/style reference).
- Exact submitted prompt:

```text
Stylised hero game art for a mature teen audience (16-18). Cel-shaded, crisp dark
outlines, sharp angular silhouette, deep navy/charcoal forms with a single glowing
#E8447F accent, light painterly texture, dramatic rim light, readable
at card size. Original design.

Use case: identity-preserve. Input image 1 is this boss's approved idle PNG and is the exact identity, design, proportions, outline-weight, palette and material reference. Produce ONE alternate pose of THIS SAME boss, not a new design. Preserve the REVISED idle design exactly: broad solid central body of interlocking large navy tetrahedra, two compact recursive upper branch structures, tapering angular tail and pink trajectory seams with nodes. Do not revert to the earlier thin chain design.

Change ONLY articulation/posture and energy intensity to show the defeated state. Broad same tetrahedral core slumps low at an angle, both original recursive branches droop inward beside it and original tail folds around its base. Pink trajectory glow reduced but still pink, core remains solid and intact. Compact heavy inactive silhouette, no new fragments or missing parts.

Invariants: same component shapes/counts, same facet construction and thickness of dark #07080F outlines, same cel-shading, light texture, camera side and neutral highlights. Keep the reference base colours with the sole accent #E8447F; no red damage flash, white washout or palette swaps. Do not change it into a humanoid or invent a face.

Composition: one complete full-body boss on square canvas at least 1024px; same camera scale as idle, clear padding all around, no clipping, genuinely transparent background. No scene, floor, ground shadow, labels, UI, motion lines, impact stars or detached decorative particles. No text, numbers, equations, logos, watermark, franchise likenesses, cute or toy styling. Decorative game art, not a scientific diagram.
```

## Round 5 — brand, home hero, impact and subject emblems (2026-11-17)

Round 4 was approved and integrated. This batch supplies the requested branding, Boss Battle home hero, hit overlay and six subject emblems for review. Style 1 is used for the hero; Style 2 for brand, FX and subject emblems. Brand wordmark text is explicitly authorised for this round; no text appears in the other artwork.

- Date of all generation and authoring: **2026-11-17** (Australia/Sydney).
- Image generation tool: built-in **`image_gen.imagegen`** (`image_gen__imagegen`); exact underlying model/version is not exposed. Each prompt is recorded below, including unused wordmark attempts. Transparent output was requested for every image except the opaque hero.
- Brand finishing: the generated emblem concept was rebuilt with simple original SVG polygons/paths. Raster-generated wordmark attempts had rough lettering and were discarded; the final wordmark uses clean **outlined DejaVu Sans Bold glyph paths** and the same rebuilt emblem. The delivered SVG is genuine geometry, with **no embedded bitmap, external font or external resource**. FontTools creates the outlines, CairoSVG rasterises PNG copies, Pillow produces WebP and app-icon composites. Font attribution/license is embedded in the wordmark SVG and preserved in `art/masters/brand/DEJAVU-LICENSE.txt`.
- Reproducible brand source: `art/masters/brand/build-brand.py` (requires FontTools, CairoSVG, Pillow and system DejaVu Sans Bold). Final brand masters: `art/masters/brand/hsc-legends-wordmark.svg`, `art/masters/brand/hsc-legends-wordmark.png` (2400px wide), `art/masters/brand/hsc-legends-emblem.svg`, `art/masters/brand/hsc-legends-emblem.png` (1024px square). PNG brand masters are rasterisations of the final vectors, not unmodified image-tool outputs.
- Wordmark deliveries: `public/art/brand/hsc-legends-wordmark.svg`, `.png` (1200px wide, transparent) and `.webp` (lossless, transparent).
- Emblem deliveries: **`public/icon-192.png`**, **`public/icon-512.png`**, **`public/apple-touch-icon.png`** (180px), **`public/favicon-32.png`**. These four root public paths were explicitly requested as exceptions to the normal art-only path scope. Each is an opaque square on `#0E1020`, with consistent clear margin and no baked rounded corners. The emblem is also reviewed at 16px by downsampling the 32px delivery.
- Hero, FX and subject-emblem PNG masters are copied unchanged from tool output. Pillow/Lanczos creates web copies: hero **1600 × 900** (centre fitted from near-16:9), impact **256 × 256**, six subject emblems **96 × 96**. All new WebP copies are below 60,000 bytes. Hero uses WebP quality 58, method 6; effect/icons/wordmark use lossless WebP with alpha preserved.
- Review sheet: **`art/review/round5-sheet.png`**, 1800 × 2220 RGB, Pillow composition on **`#0E1020`**, DejaVu Sans labels outside artwork. It shows the wordmark, all app-icon sizes (512px shown at 256px; 192px and 180px native), emblem at **native 32px and 16px**, native 256px impact, delivered hero, and subject emblems enlarged plus native 96px copies.
- Visual review: correct wordmark spelling, sharp geometry, recognisable small emblem, students seen from behind without facial focus, reference-matched towering Chemistry boss, calm dark left hero area for headline, distinct subject motifs, transparent effect/icons and no unintended in-art text. Palette hues in generated art are prompt targets with shading. Decorative game art only, not scientific diagrams. Awaiting owner review; app code is outside this batch.

### Round 5 delivery inventory

| Delivered path | Size | Bytes |
|---|---|---:|
| `public/art/keyart/home-hero.webp` | 1600 × 900 | 58,362 |
| `public/art/fx/impact.webp` | 256 × 256 | 30,952 |
| `public/art/icons/subject-biology.webp` | 96 × 96 | 9,068 |
| `public/art/icons/subject-chemistry.webp` | 96 × 96 | 9,712 |
| `public/art/icons/subject-physics.webp` | 96 × 96 | 8,764 |
| `public/art/icons/subject-maths-standard.webp` | 96 × 96 | 10,054 |
| `public/art/icons/subject-maths-advanced.webp` | 96 × 96 | 7,866 |
| `public/art/icons/subject-maths-extension-1.webp` | 96 × 96 | 8,120 |
| `public/icon-192.png` | 192 × 192 | 4,493 |
| `public/icon-512.png` | 512 × 512 | 12,353 |
| `public/apple-touch-icon.png` | 180 × 180 | 4,390 |
| `public/favicon-32.png` | 32 × 32 | 882 |
| `public/art/brand/hsc-legends-wordmark.svg` | 1822 × 320 (SVG units) | 6,532 |
| `public/art/brand/hsc-legends-wordmark.png` | 1200 × 211 | 25,251 |
| `public/art/brand/hsc-legends-wordmark.webp` | 1200 × 211 | 9,550 |

### Round 5 reference inventory

SHA-256 identifies exact source images supplied to generation calls. Generated brand concepts are not final vector masters.

| Reference | SHA-256 |
|---|---|
| `art/masters/bosses/chemistry-boss-idle.png` | `528d32ee8afe9df8a59e457497844f02ab70492b1726556a78dc5f2b409153f8` |
| `art/masters/bosses/biology-boss-idle.png` | `377579bd276ecf36d25d625a6af45b92c25d7a57e9bf748bb68dc11814c4b859` |
| `art/masters/icons/shield.png` | `a8b7db6191054c3e73631207b5f84f75c5df9733005e0d3b3aa722543d9f2ddf` |
| `art/masters/bosses/physics-boss-idle.png` | `c0b03485772fdc020990033278d9c6b7b9c8ffde00e0a5c5918b333b8b3235bd` |
| `art/masters/bosses/maths-standard-boss-idle.png` | `082bff165d0bc7db9f762e95ee628dfad1cc50b53bf9a8fc96ed7665cac1df80` |
| `art/masters/bosses/maths-advanced-boss-idle.png` | `f2e9fe1712190b5fcda2c56ed737a33c29bc06489cf266e5c67653dd346700ee` |
| `art/masters/bosses/maths-extension-1-boss-idle.png` | `8cadb4a37b98cda50a87a196dd5fbf383efc4d227359f85c24c15d9c885a29ef` |
| `Generated emblem concept` | `78e8348f1ebacbf8039fc7145c24e26d1983ba9086aef82ab2e9a5145d0cae1b` |
| `Discarded initial raster wordmark` | `52799884f263e1591f4b6e3acf97f52f037c035cda12aeb0cdb87ca611c82bd6` |
| `Discarded cleanup raster wordmark` | `c55a1fc5c459fe99796919bc78d2a0bba785f076e31af75423c7528b1f403090` |

### Round 5 brand: emblem concept and final production geometry

- Prompt/tool date: 2026-11-17; built-in `image_gen.imagegen`, exact model not exposed.
- Generated concept: no input images. Not shipped as the final master; its SHA-256 appears in the reference inventory.
- Final geometry: violet `#6E5BFF` angular hexagonal tile, pale `#F2F2FA` mirrored book planes, `#07080F` outline. Hand-authored SVG paths/polygons follow the generated concept and remove gradient/edge noise. Master and delivery paths are listed above.
- Exact concept prompt:

```text
Flat geometric vector emblem, thick #07080F outline, 2-3 flat tones, deep navy base
with a single #6E5BFF accent, angular/hexagonal framing, no gradients beyond one
subtle highlight, readable at 24px. Original design.

Use case: stylized-concept. Mature visual direction for HSC students aged 16–18. Original design only, no franchise characters, logos or signature likenesses. No kawaii/chibi, huge cartoon eyes, smiling objects, toy shapes, candy pastels or primary-school decoration. Neutrals #0E1020 #171A31 #22264A #07080F #9A9CC0 #F2F2FA. Use only the specified saturated accent. No watermarks or signatures. Decorative game art, not scientific diagrams.

Asset type: original HSC Legends square app emblem. One simple powerful geometric mark: a broad solid violet hexagonal shield-like tile with clipped upper corners, containing a single pale #F2F2FA angular open-book/ascending-chevron shape made from TWO thick connected mirrored planes, a clear central V notch. Abstract academic ascent, bold mature competitive-game feel. The two pale planes must be broad and simple, no thin lines, no small cutouts. Violet #6E5BFF body, pale central shape, dark outline only. NOT a lightning bolt, crown, star or a known logo. No letters, initials, numbers or text.

Square canvas at least 1024px. One isolated emblem centered with about 12% clear transparent padding around all sides. Genuinely transparent background outside emblem. Near-flat geometric shapes with crisp edges, no gradients or texture, no shadows, no ornaments, no mockup, no border beyond emblem. Must have a strong recognisable silhouette at 32px AND 16px.
```

### Round 5 brand: HSC Legends wordmark

- Final source: `art/masters/brand/build-brand.py`; true SVG and raster masters/deliveries listed above. Date: 2026-11-17. Tool/model: deterministic FontTools/CairoSVG/Pillow authoring, no image model for final lettering.
- Recipe: reproduce the emblem as original flat polygons; place it left of the exact single-line text **HSC Legends**, with generous separation; convert DejaVu Sans Bold glyphs to SVG paths; pale `#F2F2FA` type, violet emblem, transparent canvas for a dark-background lockup. Rasterise at 2400px for master and 1200px for delivery; create lossless WebP. All lettering is outlined, so no installed font is needed for display.
- Two raster wordmark attempts were generated with built-in `image_gen.imagegen` (exact model not exposed), reviewed and discarded because of rough edges. Initial input: generated emblem concept; cleanup input: initial generated wordmark. Their image hashes are recorded below.
- Exact initial attempt prompt:

```text
Flat geometric vector emblem, thick #07080F outline, 2-3 flat tones, deep navy base
with a single #6E5BFF accent, angular/hexagonal framing, no gradients beyond one
subtle highlight, readable at 24px. Original design.

Use case: logo-brand. Input image 1 is the original HSC Legends emblem; use it as the precise symbol and palette reference. Create a HORIZONTAL dark-background brand lockup: this same simple violet hexagonal emblem with two pale open-book planes at LEFT, followed by the exact text "HSC Legends" in one clean horizontal line to the right. Text must read precisely HSC Legends (H S C, a space, L e g e n d s), no extra text or tagline. Bold slightly condensed angular sans-serif letterforms, mature confident competitive-game branding, crisp geometry, high legibility. Both words are pale #F2F2FA; violet #6E5BFF only on the emblem and one restrained small geometric cut if needed. All letters fully formed and distinct, no overlapping ligatures, no crown, lightning bolt, glow or ornament. Use the supplied emblem unchanged in design. No existing brand or franchise imitation.

Wide 3:1 or wider transparent canvas at least 1800px wide. Balanced proportions: emblem height comparable to letter cap height with a modest gap; single baseline, no wrapping or stacked words. The entire lockup occupies most of width with clear outer margins. Genuinely transparent background; designed to sit on #0E1020. No backdrop, mockup, shadows, watermark or signature. Render only this original emblem plus the exact requested wordmark; this explicit wordmark text is the sole exception to the project's no-text-in-art rule.
```

- Exact cleanup attempt prompt:

```text
Flat geometric vector emblem, thick #07080F outline, 2-3 flat tones, deep navy base
with a single #6E5BFF accent, angular/hexagonal framing, no gradients beyond one
subtle highlight, readable at 24px. Original design.

Use case: precise-object-edit. Input image 1 is the HSC Legends horizontal wordmark edit target. Preserve its exact emblem, lettering, spelling "HSC Legends", single baseline, proportions and layout. Clean the rendering completely: remove ALL stray white flecks, ragged pixels, paint splatter, distress, grunge, rough holes, ghost edges and texture. Letter surfaces must be solid uniform pale #F2F2FA, with perfectly smooth crisp clean geometry and normal counters only. Violet emblem surfaces #6E5BFF and white book planes must be flat clean fills. This is precision flat vector-like logo rendering, NOT distressed game lettering or painted text. Only the exact lockup remains, zero stray pixels around letters. No additional labels, shadows, glow or markings. Genuinely transparent background, preserve transparency. Same wide layout, at least 1800px wide.
```

### Round 5: home-hero

- Master: `art/masters/keyart/home-hero.png`.
- Delivery: `public/art/keyart/home-hero.webp`.
- Date: 2026-11-17 (Australia/Sydney).
- Tool/model: built-in `image_gen.imagegen`; exact model not exposed.
- Style: 1 (stylised hero); accent: `#FF6A2B`.
- Input references: image 1: `art/masters/bosses/chemistry-boss-idle.png`.
- Exact prompt:

```text
Stylised hero game art for a mature teen audience (16-18). Cel-shaded, crisp dark
outlines, sharp angular silhouette, deep navy/charcoal forms with a single glowing
#FF6A2B accent, light painterly texture, dramatic rim light, readable
at card size. Original design.

Use case: stylized-concept. Mature visual direction for HSC students aged 16–18. Original design only, no franchise characters, logos or signature likenesses. No kawaii/chibi, huge cartoon eyes, smiling objects, toy shapes, candy pastels or primary-school decoration. Neutrals #0E1020 #171A31 #22264A #07080F #9A9CC0 #F2F2FA. Use only the specified saturated accent. No watermarks or signatures. Decorative game art, not scientific diagrams.

Use case: illustration-story. Input image 1 is the approved Chemistry boss design reference. Scene: Boss Battle in a monumental industrial containment arena. On the far RIGHT, this exact reaction-vessel crawler is towering at building scale, with orange flames in its hexagonal glass vessel, cubic crystal lattice on its left, two distillation necks, dark ceramic clamps and four articulated legs. Keep its recognisable subject-specific construction, not a humanoid or lava golem. Three small late-teen students/operatives stand in the RIGHT lower foreground with their backs to the viewer, facing the towering boss. Diverse body silhouettes and field gear: one tall figure with tightly curled hair, one shorter broad-shouldered figure and one slender figure with a close-fitting head covering. Confident determined stance, proportional late-teen bodies. Faces never visible or in focus, no portraits, no weapons or violence. Convey teamwork and huge boss scale, not cute mascots.

Composition: exact wide 16:9 full-bleed image, at least 1600px wide. LEFT 45% must be calm nearly uniform dark #0E1020 negative space for a large headline later; keep ALL characters, boss, bright crystals, flames, machinery and focal lighting in RIGHT 55%. No bright horizontal beam crossing left side, no central vanishing-point light, particles or intricate structures in left area. Ground fades to near-dark at left. Camera behind distant students, looking up toward the boss. Restrained orange rim light ties silhouettes to boss; dark navy background and charcoal forms. One saturated accent Chemistry #FF6A2B, pale neutral highlights only.

No text, letters, numbers, equations, logos, brand marks, watermark, UI, labels or headline placeholder. No existing franchise likenesses. Opaque scene background.
```

### Round 5: impact

- Master: `art/masters/fx/impact.png`.
- Delivery: `public/art/fx/impact.webp`.
- Date: 2026-11-17 (Australia/Sydney).
- Tool/model: built-in `image_gen.imagegen`; exact model not exposed.
- Style: 2 (graphic emblem); accent: `#FF6A2B`.
- Input references: none.
- Exact prompt:

```text
Flat geometric vector emblem, thick #07080F outline, 2-3 flat tones, deep navy base
with a single #FF6A2B accent, angular/hexagonal framing, no gradients beyond one
subtle highlight, readable at 24px. Original design.

Use case: stylized-concept. Mature visual direction for HSC students aged 16–18. Original design only, no franchise characters, logos or signature likenesses. No kawaii/chibi, huge cartoon eyes, smiling objects, toy shapes, candy pastels or primary-school decoration. Neutrals #0E1020 #171A31 #22264A #07080F #9A9CC0 #F2F2FA. Use only the specified saturated accent. No watermarks or signatures. Decorative game art, not scientific diagrams.

Asset type: one transparent hit-impact burst overlay for damage on a boss. Angular asymmetric radial impact flash, broad solid white #F2F2FA central flare with six to eight bold sharp irregular wedge rays, three short orange #FF6A2B accents tucked between the main rays, minimal #07080F edge only where needed. No framing badge or filled navy backplate: this is an overlay effect. Bold compact silhouette, clear central impact point, broad rays stay readable at 128px. Original crisp flat Style 2 geometry, not a comic word balloon, not a star currency crystal, no lightning-bolt shape.

Square canvas at least 1024px, centered complete flare occupying about 80% with clear padding. Genuinely transparent background, including gaps between rays. No halo, blur, smoky cloud, background glow, gradients, soft shadow, particles scattered far away, text, letters, numbers, logos, watermarks or signatures. Render exactly one burst.
```

### Round 5: subject-biology

- Master: `art/masters/icons/subject-biology.png`.
- Delivery: `public/art/icons/subject-biology.webp`.
- Date: 2026-11-17 (Australia/Sydney).
- Tool/model: built-in `image_gen.imagegen`; exact model not exposed.
- Style: 2 (graphic emblem); accent: `#1FB070`.
- Input references: image 1: `art/masters/bosses/biology-boss-idle.png`; image 2: `art/masters/icons/shield.png`.
- Exact prompt:

```text
Flat geometric vector emblem, thick #07080F outline, 2-3 flat tones, deep navy base
with a single #1FB070 accent, angular/hexagonal framing, no gradients beyond one
subtle highlight, readable at 24px. Original design.

Use case: stylized-concept. Mature visual direction for HSC students aged 16–18. Original design only, no franchise characters, logos or signature likenesses. No kawaii/chibi, huge cartoon eyes, smiling objects, toy shapes, candy pastels or primary-school decoration. Neutrals #0E1020 #171A31 #22264A #07080F #9A9CC0 #F2F2FA. Use only the specified saturated accent. No watermarks or signatures. Decorative game art, not scientific diagrams.

Input image 1 is the matching approved subject boss, used ONLY as a motif and accent-colour reference. Input image 2 is an approved Style 2 UI icon, used ONLY for flat geometric rendering, dark outline weight and simplicity. Do not copy the shield subject itself.

Subject emblem: A faceted living-cell silhouette containing ONE bold simplified double-helix cutout, plus two small attached spore lobes. Broad green cell forms, navy helix negative space. Echo the Biology boss's membrane/helix/spore identity, not a generic leaf.

Composition: ONE centered subject emblem in a consistent simple flat dark hexagonal backing #171A31, thick #07080F external outline, motif in the single specified subject accent #1FB070 with one restrained pale #9A9CC0 highlight if essential. No miniature whole boss or tiny complex details. Main subject shapes must be broad and readable at 24px and 48px, delivered later at 96px. Square canvas at least 1024px, icon occupies 80% of canvas with clear padding, genuinely transparent outside backing. No 3D bevel, painting texture, glow, gradients, extra border rings, scenery, cast shadow, text, letters, numbers, equations, logos or watermark. Original artwork.
```

### Round 5: subject-chemistry

- Master: `art/masters/icons/subject-chemistry.png`.
- Delivery: `public/art/icons/subject-chemistry.webp`.
- Date: 2026-11-17 (Australia/Sydney).
- Tool/model: built-in `image_gen.imagegen`; exact model not exposed.
- Style: 2 (graphic emblem); accent: `#FF6A2B`.
- Input references: image 1: `art/masters/bosses/chemistry-boss-idle.png`; image 2: `art/masters/icons/shield.png`.
- Exact prompt:

```text
Flat geometric vector emblem, thick #07080F outline, 2-3 flat tones, deep navy base
with a single #FF6A2B accent, angular/hexagonal framing, no gradients beyond one
subtle highlight, readable at 24px. Original design.

Use case: stylized-concept. Mature visual direction for HSC students aged 16–18. Original design only, no franchise characters, logos or signature likenesses. No kawaii/chibi, huge cartoon eyes, smiling objects, toy shapes, candy pastels or primary-school decoration. Neutrals #0E1020 #171A31 #22264A #07080F #9A9CC0 #F2F2FA. Use only the specified saturated accent. No watermarks or signatures. Decorative game art, not scientific diagrams.

Input image 1 is the matching approved subject boss, used ONLY as a motif and accent-colour reference. Input image 2 is an approved Style 2 UI icon, used ONLY for flat geometric rendering, dark outline weight and simplicity. Do not copy the shield subject itself.

Subject emblem: THREE connected isometric cubic crystal volumes emerging above a small angular reaction-chamber cup. Orange crystal faces and a simple dark vessel base. Clear crystalline lattice and reaction-vessel motif from the Chemistry boss, no face or atom badge.

Composition: ONE centered subject emblem in a consistent simple flat dark hexagonal backing #171A31, thick #07080F external outline, motif in the single specified subject accent #FF6A2B with one restrained pale #9A9CC0 highlight if essential. No miniature whole boss or tiny complex details. Main subject shapes must be broad and readable at 24px and 48px, delivered later at 96px. Square canvas at least 1024px, icon occupies 80% of canvas with clear padding, genuinely transparent outside backing. No 3D bevel, painting texture, glow, gradients, extra border rings, scenery, cast shadow, text, letters, numbers, equations, logos or watermark. Original artwork.
```

### Round 5: subject-physics

- Master: `art/masters/icons/subject-physics.png`.
- Delivery: `public/art/icons/subject-physics.webp`.
- Date: 2026-11-17 (Australia/Sydney).
- Tool/model: built-in `image_gen.imagegen`; exact model not exposed.
- Style: 2 (graphic emblem); accent: `#2F7BEA`.
- Input references: image 1: `art/masters/bosses/physics-boss-idle.png`; image 2: `art/masters/icons/shield.png`.
- Exact prompt:

```text
Flat geometric vector emblem, thick #07080F outline, 2-3 flat tones, deep navy base
with a single #2F7BEA accent, angular/hexagonal framing, no gradients beyond one
subtle highlight, readable at 24px. Original design.

Use case: stylized-concept. Mature visual direction for HSC students aged 16–18. Original design only, no franchise characters, logos or signature likenesses. No kawaii/chibi, huge cartoon eyes, smiling objects, toy shapes, candy pastels or primary-school decoration. Neutrals #0E1020 #171A31 #22264A #07080F #9A9CC0 #F2F2FA. Use only the specified saturated accent. No watermarks or signatures. Decorative game art, not scientific diagrams.

Input image 1 is the matching approved subject boss, used ONLY as a motif and accent-colour reference. Input image 2 is an approved Style 2 UI icon, used ONLY for flat geometric rendering, dark outline weight and simplicity. Do not copy the shield subject itself.

Subject emblem: ONE broad toroidal electromagnetic coil with two simple wound-segment divisions, a dark central circular opening and one sparse elliptical field arc with two charge dots. Blue flat coil faces. Echo the Physics boss; no lightning bolt.

Composition: ONE centered subject emblem in a consistent simple flat dark hexagonal backing #171A31, thick #07080F external outline, motif in the single specified subject accent #2F7BEA with one restrained pale #9A9CC0 highlight if essential. No miniature whole boss or tiny complex details. Main subject shapes must be broad and readable at 24px and 48px, delivered later at 96px. Square canvas at least 1024px, icon occupies 80% of canvas with clear padding, genuinely transparent outside backing. No 3D bevel, painting texture, glow, gradients, extra border rings, scenery, cast shadow, text, letters, numbers, equations, logos or watermark. Original artwork.
```

### Round 5: subject-maths-standard

- Master: `art/masters/icons/subject-maths-standard.png`.
- Delivery: `public/art/icons/subject-maths-standard.webp`.
- Date: 2026-11-17 (Australia/Sydney).
- Tool/model: built-in `image_gen.imagegen`; exact model not exposed.
- Style: 2 (graphic emblem); accent: `#F2B530`.
- Input references: image 1: `art/masters/bosses/maths-standard-boss-idle.png`; image 2: `art/masters/icons/shield.png`.
- Exact prompt:

```text
Flat geometric vector emblem, thick #07080F outline, 2-3 flat tones, deep navy base
with a single #F2B530 accent, angular/hexagonal framing, no gradients beyond one
subtle highlight, readable at 24px. Original design.

Use case: stylized-concept. Mature visual direction for HSC students aged 16–18. Original design only, no franchise characters, logos or signature likenesses. No kawaii/chibi, huge cartoon eyes, smiling objects, toy shapes, candy pastels or primary-school decoration. Neutrals #0E1020 #171A31 #22264A #07080F #9A9CC0 #F2F2FA. Use only the specified saturated accent. No watermarks or signatures. Decorative game art, not scientific diagrams.

Input image 1 is the matching approved subject boss, used ONLY as a motif and accent-colour reference. Input image 2 is an approved Style 2 UI icon, used ONLY for flat geometric rendering, dark outline weight and simplicity. Do not copy the shield subject itself.

Subject emblem: A bold simplified geometric balance: horizontal gold lever on a central triangular support, two shallow triangular trays, one solid cube per tray. Symmetric broad gold motif, clear negative space. Echo the Standard boss's proportion and measurement construct.

Composition: ONE centered subject emblem in a consistent simple flat dark hexagonal backing #171A31, thick #07080F external outline, motif in the single specified subject accent #F2B530 with one restrained pale #9A9CC0 highlight if essential. No miniature whole boss or tiny complex details. Main subject shapes must be broad and readable at 24px and 48px, delivered later at 96px. Square canvas at least 1024px, icon occupies 80% of canvas with clear padding, genuinely transparent outside backing. No 3D bevel, painting texture, glow, gradients, extra border rings, scenery, cast shadow, text, letters, numbers, equations, logos or watermark. Original artwork.
```

### Round 5: subject-maths-advanced

- Master: `art/masters/icons/subject-maths-advanced.png`.
- Delivery: `public/art/icons/subject-maths-advanced.webp`.
- Date: 2026-11-17 (Australia/Sydney).
- Tool/model: built-in `image_gen.imagegen`; exact model not exposed.
- Style: 2 (graphic emblem); accent: `#9B5CFF`.
- Input references: image 1: `art/masters/bosses/maths-advanced-boss-idle.png`; image 2: `art/masters/icons/shield.png`.
- Exact prompt:

```text
Flat geometric vector emblem, thick #07080F outline, 2-3 flat tones, deep navy base
with a single #9B5CFF accent, angular/hexagonal framing, no gradients beyond one
subtle highlight, readable at 24px. Original design.

Use case: stylized-concept. Mature visual direction for HSC students aged 16–18. Original design only, no franchise characters, logos or signature likenesses. No kawaii/chibi, huge cartoon eyes, smiling objects, toy shapes, candy pastels or primary-school decoration. Neutrals #0E1020 #171A31 #22264A #07080F #9A9CC0 #F2F2FA. Use only the specified saturated accent. No watermarks or signatures. Decorative game art, not scientific diagrams.

Input image 1 is the matching approved subject boss, used ONLY as a motif and accent-colour reference. Input image 2 is an approved Style 2 UI icon, used ONLY for flat geometric rendering, dark outline weight and simplicity. Do not copy the shield subject itself.

Subject emblem: Two nested violet diamond/octahedron silhouettes, outer four facets separated by broad dark negative-space seams, one smaller central diamond; one short restrained violet curved trajectory cut through centre. Echo the Advanced boss, few bold geometric planes.

Composition: ONE centered subject emblem in a consistent simple flat dark hexagonal backing #171A31, thick #07080F external outline, motif in the single specified subject accent #9B5CFF with one restrained pale #9A9CC0 highlight if essential. No miniature whole boss or tiny complex details. Main subject shapes must be broad and readable at 24px and 48px, delivered later at 96px. Square canvas at least 1024px, icon occupies 80% of canvas with clear padding, genuinely transparent outside backing. No 3D bevel, painting texture, glow, gradients, extra border rings, scenery, cast shadow, text, letters, numbers, equations, logos or watermark. Original artwork.
```

### Round 5: subject-maths-extension-1

- Master: `art/masters/icons/subject-maths-extension-1.png`.
- Delivery: `public/art/icons/subject-maths-extension-1.webp`.
- Date: 2026-11-17 (Australia/Sydney).
- Tool/model: built-in `image_gen.imagegen`; exact model not exposed.
- Style: 2 (graphic emblem); accent: `#E8447F`.
- Input references: image 1: `art/masters/bosses/maths-extension-1-boss-idle.png`; image 2: `art/masters/icons/shield.png`.
- Exact prompt:

```text
Flat geometric vector emblem, thick #07080F outline, 2-3 flat tones, deep navy base
with a single #E8447F accent, angular/hexagonal framing, no gradients beyond one
subtle highlight, readable at 24px. Original design.

Use case: stylized-concept. Mature visual direction for HSC students aged 16–18. Original design only, no franchise characters, logos or signature likenesses. No kawaii/chibi, huge cartoon eyes, smiling objects, toy shapes, candy pastels or primary-school decoration. Neutrals #0E1020 #171A31 #22264A #07080F #9A9CC0 #F2F2FA. Use only the specified saturated accent. No watermarks or signatures. Decorative game art, not scientific diagrams.

Input image 1 is the matching approved subject boss, used ONLY as a motif and accent-colour reference. Input image 2 is an approved Style 2 UI icon, used ONLY for flat geometric rendering, dark outline weight and simplicity. Do not copy the shield subject itself.

Subject emblem: A solid central tetrahedral mass formed by THREE broad interlocking triangular facets, with two short chunky self-similar triangular branches at upper corners; ONE thick pink line joins three pink nodes across central planes. Echo the revised heavy Extension 1 boss, compact substantial triangular/fractal silhouette, not a sparse chain.

Composition: ONE centered subject emblem in a consistent simple flat dark hexagonal backing #171A31, thick #07080F external outline, motif in the single specified subject accent #E8447F with one restrained pale #9A9CC0 highlight if essential. No miniature whole boss or tiny complex details. Main subject shapes must be broad and readable at 24px and 48px, delivered later at 96px. Square canvas at least 1024px, icon occupies 80% of canvas with clear padding, genuinely transparent outside backing. No 3D bevel, painting texture, glow, gradients, extra border rings, scenery, cast shadow, text, letters, numbers, equations, logos or watermark. Original artwork.
```

## Round 6 — completion asset batch (2026-11-17)

Authorised after round 5: game-card covers, six attack poses, remaining utility icons, victory/defeat scenes and the full collectible set. The current home page features Classroom Live/Boss Battle, Lab Rush and Knockout Solo; the card source catalog contains 36 entries. This batch supplies artwork only.

- Date: **2026-11-17** (Australia/Sydney), every image-generation call and derived asset.
- Generation tool: built-in **`image_gen.imagegen`** (`image_gen__imagegen`); exact underlying model/version is not exposed. Prompts and ordered input references are recorded below and in `art/review/round6/manifest.json`. The PNG output is copied unchanged into each generated master path.
- Style 1: covers, attack poses, result scenes and collectible character art. Style 2: utility icons and deterministic geometric rarity frames. Palette and locked style follow `docs/ART_DIRECTION.md`. Boss attacks use their own approved idle as the exact identity/style reference, including the revised solid Extension 1.
- Game-card covers: **1280 × 720** WebP (16:9), with the left ~45% kept calm for app-rendered copy. Result scenes: 1600 × 900 WebP. Boss attack sprites: 512 × 512 RGBA WebP. Utility icons: 96 × 96 RGBA lossless WebP, reviewed at 24px. Portrait collectible cards and reusable rarity-frame layers: 512 × 704 WebP, for display at 256 × 352. Character masters remain unframed at `art/masters/cards/art/<catalog-id>.png`; composed masters are `art/masters/cards/<catalog-id>.png` at 1024 × 1408.
- The 36 card IDs and rarities match the source catalog in `supabase/migrations/20260613_legend_cards.sql`; no catalog, odds, rewards, app or UI code is changed. Six existing bosses are reused for the six matching apex cards; 30 original characters/constructs are newly generated. The subject key `maths-ext1` maps to boss filename `maths-extension-1`. Historic-scientist-themed entries are reinterpreted as original fictional young-adult research operatives, with no claimed historical likeness.
- Five rarity frames use neutral geometric borders, 1–5 top notches, progressively stepped corners and a mythic diamond; composed card frames inherit their subject/character accent. No titles, rarity words, digits or labels are baked into card art. Card text remains app-rendered.
- Build/review source: `art/review/round6/build-deliveries.py` (Pillow). It emits `card-mapping.json`, `deliveries.json`, the overall `art/review/round6-sheet.png` and detailed `art/review/round6/cards-sheet.png`. Sheets use #0E1020, DejaVu Sans labels outside images, with six subject columns and idle / attack / hurt / defeated rows, plus native 96px and 24px utility-icon previews.
- Generated sprites/character masters preserve alpha; scenes are intentionally opaque. Web dimensions use Lanczos; near-16:9 scenes are centre fitted. WebP encodings and byte counts are recorded in the delivery inventory. Artwork is decorative and does not replace subject-reviewed teaching diagrams.

### Round 6 delivery inventory

All **59** deliveries are complete. Date for every row: **2026-11-17 (Australia/Sydney)**. Generated assets use built-in `image_gen.imagegen` (model not exposed), with exact prompts and references below; generated PNG masters are unchanged. Cards and frame compositions use Pillow; source prompts are cross-referenced by catalog ID below and in `art/review/round6/manifest.json`.

| Delivery | Purpose / intended screen | Dimensions | Bytes | Master |
|---|---|---|---:|---|
| `public/art/keyart/classroom-live-card.webp` | Classroom Live game-selection card; cooperative Boss Battle. | 1280 × 720 | 57,394 | `art/masters/keyart/classroom-live-card.png` |
| `public/art/keyart/lab-rush-card.webp` | Lab Rush game-selection card; timed solo lab building. | 1280 × 720 | 54,456 | `art/masters/keyart/lab-rush-card.png` |
| `public/art/keyart/knockout-solo-card.webp` | Knockout Solo game-selection card; solo elimination/survival. | 1280 × 720 | 57,384 | `art/masters/keyart/knockout-solo-card.png` |
| `public/art/bosses/biology-boss-attack.webp` | Biology Boss Battle attack state; pairs with existing idle/hurt/defeated sprites. | 512 × 512 | 50,820 | `art/masters/bosses/biology-boss-attack.png` |
| `public/art/bosses/chemistry-boss-attack.webp` | Chemistry Boss Battle attack state; pairs with existing idle/hurt/defeated sprites. | 512 × 512 | 55,562 | `art/masters/bosses/chemistry-boss-attack.png` |
| `public/art/bosses/physics-boss-attack.webp` | Physics Boss Battle attack state; pairs with existing idle/hurt/defeated sprites. | 512 × 512 | 57,544 | `art/masters/bosses/physics-boss-attack.png` |
| `public/art/bosses/maths-standard-boss-attack.webp` | Maths Standard Boss Battle attack state; pairs with existing idle/hurt/defeated sprites. | 512 × 512 | 52,494 | `art/masters/bosses/maths-standard-boss-attack.png` |
| `public/art/bosses/maths-advanced-boss-attack.webp` | Maths Advanced Boss Battle attack state; pairs with existing idle/hurt/defeated sprites. | 512 × 512 | 35,286 | `art/masters/bosses/maths-advanced-boss-attack.png` |
| `public/art/bosses/maths-extension-1-boss-attack.webp` | Maths Extension 1 Boss Battle attack state; pairs with existing idle/hurt/defeated sprites. | 512 × 512 | 51,204 | `art/masters/bosses/maths-extension-1-boss-attack.png` |
| `public/art/icons/heart.webp` | Health/lives remaining. | 96 × 96 | 5,232 | `art/masters/icons/heart.png` |
| `public/art/icons/gem.webp` | Gem currency and reward balances. | 96 × 96 | 6,386 | `art/masters/icons/gem.png` |
| `public/art/icons/scan.webp` | Scan action/target identification. | 96 × 96 | 4,606 | `art/masters/icons/scan.png` |
| `public/art/icons/connection.webp` | Connected network status. | 96 × 96 | 7,014 | `art/masters/icons/connection.png` |
| `public/art/icons/reconnect.webp` | Reconnect/retry connection action. | 96 × 96 | 6,438 | `art/masters/icons/reconnect.png` |
| `public/art/icons/sound-on.webp` | Audio enabled toggle; two blue wave arcs. | 96 × 96 | 6,074 | `art/masters/icons/sound-on.png` |
| `public/art/icons/sound-off.webp` | Audio muted toggle; diagonal slash and no wave arcs. | 96 × 96 | 3,280 | `art/masters/icons/sound-off.png` |
| `public/art/results/victory.webp` | Classroom Live / cooperative Boss Battle victory result: class defeats the Chemistry boss; team stands together. Not a solo podium. | 1600 × 900 | 59,082 | `art/masters/results/victory.png` |
| `public/art/results/defeat.webp` | Classroom Live / cooperative Boss Battle defeat result: class fails to defeat the Chemistry boss and regroups. Not an elimination/death screen. | 1600 × 900 | 59,994 | `art/masters/results/defeat.png` |
| `public/art/cards/frames/common.webp` | Reusable transparent common rarity overlay for collectible cards; deterministic geometry, no generation prompt/model. | 512 × 704 | 2,676 | `art/masters/cards/frames/common.png` |
| `public/art/cards/frames/rare.webp` | Reusable transparent rare rarity overlay for collectible cards; deterministic geometry, no generation prompt/model. | 512 × 704 | 2,758 | `art/masters/cards/frames/rare.png` |
| `public/art/cards/frames/epic.webp` | Reusable transparent epic rarity overlay for collectible cards; deterministic geometry, no generation prompt/model. | 512 × 704 | 3,718 | `art/masters/cards/frames/epic.png` |
| `public/art/cards/frames/legendary.webp` | Reusable transparent legendary rarity overlay for collectible cards; deterministic geometry, no generation prompt/model. | 512 × 704 | 3,992 | `art/masters/cards/frames/legendary.png` |
| `public/art/cards/frames/mythic.webp` | Reusable transparent mythic rarity overlay for collectible cards; deterministic geometry, no generation prompt/model. | 512 × 704 | 4,408 | `art/masters/cards/frames/mythic.png` |
| `public/art/cards/bio-cell.webp` | Collectible gallery / card reveal: Lonely Cell (`bio-cell`, common). | 512 × 704 | 27,018 | `art/masters/cards/bio-cell.png` |
| `public/art/cards/bio-dna.webp` | Collectible gallery / card reveal: Double Helix (`bio-dna`, rare). | 512 × 704 | 35,560 | `art/masters/cards/bio-dna.png` |
| `public/art/cards/bio-leaf.webp` | Collectible gallery / card reveal: Photosynth Prodigy (`bio-leaf`, epic). | 512 × 704 | 33,614 | `art/masters/cards/bio-leaf.png` |
| `public/art/cards/bio-microscope.webp` | Collectible gallery / card reveal: Field Biologist (`bio-microscope`, legendary). | 512 × 704 | 23,916 | `art/masters/cards/bio-microscope.png` |
| `public/art/cards/bio-boss.webp` | Collectible gallery / card reveal: Apex of Biology (`bio-boss`, mythic). | 512 × 704 | 33,008 | `art/masters/cards/bio-boss.png` |
| `public/art/cards/chem-flask.webp` | Collectible gallery / card reveal: Bubbling Beaker (`chem-flask`, common). | 512 × 704 | 24,316 | `art/masters/cards/chem-flask.png` |
| `public/art/cards/chem-atom.webp` | Collectible gallery / card reveal: Orbital Ace (`chem-atom`, rare). | 512 × 704 | 31,320 | `art/masters/cards/chem-atom.png` |
| `public/art/cards/chem-fire.webp` | Collectible gallery / card reveal: Exothermic Legend (`chem-fire`, epic). | 512 × 704 | 36,278 | `art/masters/cards/chem-fire.png` |
| `public/art/cards/chem-scientist.webp` | Collectible gallery / card reveal: Lab Veteran (`chem-scientist`, legendary). | 512 × 704 | 26,746 | `art/masters/cards/chem-scientist.png` |
| `public/art/cards/chem-boss.webp` | Collectible gallery / card reveal: Apex of Chemistry (`chem-boss`, mythic). | 512 × 704 | 38,852 | `art/masters/cards/chem-boss.png` |
| `public/art/cards/phys-tele.webp` | Collectible gallery / card reveal: Backyard Stargazer (`phys-tele`, common). | 512 × 704 | 20,766 | `art/masters/cards/phys-tele.png` |
| `public/art/cards/phys-magnet.webp` | Collectible gallery / card reveal: Field Lines (`phys-magnet`, rare). | 512 × 704 | 24,532 | `art/masters/cards/phys-magnet.png` |
| `public/art/cards/phys-bolt.webp` | Collectible gallery / card reveal: Voltage Virtuoso (`phys-bolt`, epic). | 512 × 704 | 34,036 | `art/masters/cards/phys-bolt.png` |
| `public/art/cards/phys-rocket.webp` | Collectible gallery / card reveal: Escape Velocity (`phys-rocket`, legendary). | 512 × 704 | 22,906 | `art/masters/cards/phys-rocket.png` |
| `public/art/cards/phys-boss.webp` | Collectible gallery / card reveal: Apex of Physics (`phys-boss`, mythic). | 512 × 704 | 34,092 | `art/masters/cards/phys-boss.png` |
| `public/art/cards/mstd-ruler.webp` | Collectible gallery / card reveal: Steady Surveyor (`mstd-ruler`, common). | 512 × 704 | 23,180 | `art/masters/cards/mstd-ruler.png` |
| `public/art/cards/mstd-chart.webp` | Collectible gallery / card reveal: Data Whisperer (`mstd-chart`, rare). | 512 × 704 | 29,212 | `art/masters/cards/mstd-chart.png` |
| `public/art/cards/mstd-money.webp` | Collectible gallery / card reveal: Compound Champion (`mstd-money`, epic). | 512 × 704 | 25,378 | `art/masters/cards/mstd-money.png` |
| `public/art/cards/mstd-boss.webp` | Collectible gallery / card reveal: Apex of Maths Std (`mstd-boss`, legendary). | 512 × 704 | 24,648 | `art/masters/cards/mstd-boss.png` |
| `public/art/cards/madv-sigma.webp` | Collectible gallery / card reveal: Sum of All Things (`madv-sigma`, common). | 512 × 704 | 22,762 | `art/masters/cards/madv-sigma.png` |
| `public/art/cards/madv-curve.webp` | Collectible gallery / card reveal: Calculus Climber (`madv-curve`, rare). | 512 × 704 | 20,968 | `art/masters/cards/madv-curve.png` |
| `public/art/cards/madv-pi.webp` | Collectible gallery / card reveal: Irrational Hero (`madv-pi`, epic). | 512 × 704 | 25,722 | `art/masters/cards/madv-pi.png` |
| `public/art/cards/madv-boss.webp` | Collectible gallery / card reveal: Apex of Maths Adv (`madv-boss`, legendary). | 512 × 704 | 21,272 | `art/masters/cards/madv-boss.png` |
| `public/art/cards/mex1-inf.webp` | Collectible gallery / card reveal: Infinity Initiate (`mex1-inf`, common). | 512 × 704 | 24,474 | `art/masters/cards/mex1-inf.png` |
| `public/art/cards/mex1-vector.webp` | Collectible gallery / card reveal: Vector Vanguard (`mex1-vector`, rare). | 512 × 704 | 19,922 | `art/masters/cards/mex1-vector.png` |
| `public/art/cards/mex1-proof.webp` | Collectible gallery / card reveal: Proof Phenom (`mex1-proof`, epic). | 512 × 704 | 27,918 | `art/masters/cards/mex1-proof.png` |
| `public/art/cards/mex1-boss.webp` | Collectible gallery / card reveal: Apex of Ext 1 (`mex1-boss`, legendary). | 512 × 704 | 23,430 | `art/masters/cards/mex1-boss.png` |
| `public/art/cards/leg-curie.webp` | Collectible gallery / card reveal: Marie the Radiant (`leg-curie`, epic). | 512 × 704 | 24,020 | `art/masters/cards/leg-curie.png` |
| `public/art/cards/leg-newton.webp` | Collectible gallery / card reveal: Sir Isaac of Apples (`leg-newton`, epic). | 512 × 704 | 27,324 | `art/masters/cards/leg-newton.png` |
| `public/art/cards/leg-einstein.webp` | Collectible gallery / card reveal: Relativity Royalty (`leg-einstein`, legendary). | 512 × 704 | 23,114 | `art/masters/cards/leg-einstein.png` |
| `public/art/cards/leg-darwin.webp` | Collectible gallery / card reveal: The Naturalist (`leg-darwin`, rare). | 512 × 704 | 22,888 | `art/masters/cards/leg-darwin.png` |
| `public/art/cards/leg-ada.webp` | Collectible gallery / card reveal: Countess of Code (`leg-ada`, rare). | 512 × 704 | 20,220 | `art/masters/cards/leg-ada.png` |
| `public/art/cards/leg-tesla.webp` | Collectible gallery / card reveal: Coil Conjurer (`leg-tesla`, epic). | 512 × 704 | 18,956 | `art/masters/cards/leg-tesla.png` |
| `public/art/cards/leg-hawking.webp` | Collectible gallery / card reveal: Cosmic Sage (`leg-hawking`, legendary). | 512 × 704 | 36,104 | `art/masters/cards/leg-hawking.png` |
| `public/art/cards/leg-goodall.webp` | Collectible gallery / card reveal: Primate Patron (`leg-goodall`, rare). | 512 × 704 | 19,632 | `art/masters/cards/leg-goodall.png` |
| `public/art/cards/leg-legend.webp` | Collectible gallery / card reveal: The HSC Legend (`leg-legend`, mythic). | 512 × 704 | 21,460 | `art/masters/cards/leg-legend.png` |

Review artifacts: `art/review/round6-sheet.png` (1800 × 4300; complete overview on #0E1020); `art/review/round6/cards-sheet.png` (1800 × 2860; all 36 cards); `art/review/round6/attacks-sheet.png` (1600 × 2700; all boss states); `art/review/round6/utility-sheet.png` (1120 × 260; icons at native 96px and 24px). The three `characters-*-batch.png` files are earlier intermediate contact sheets, retained as process references; the complete final sheets supersede them.

Provenance/build records: `art/review/round6/manifest.json` stores exact prompts, ordered reference paths, tool-output origins and master SHA-256 hashes; `card-mapping.json` maps all 36 catalog IDs to source/master/delivery paths and rarities; `deliveries.json` records export sizes, bytes and encoding quality. Rebuild with `python art/review/round6/build-deliveries.py`; check with `python art/review/round6/validate-assets.py`. Validation uses master hashes so the original tool-output cache is not needed.

Review notes: all six attack designs were compared beside their idle, hurt and defeated states for silhouette, components, outline weight and subject colours. Icons were reviewed at 24px on #0E1020; sound-on has visible blue arcs, sound-off has a slash and no arcs. Scene subjects and bright accents remain to the right of the calm text area. No app integration is included in this round.

### Round 6 generated assets: exact prompts

#### keyart/classroom-live-card

- Date: 2026-11-17 (Australia/Sydney).
- Tool/model: built-in `image_gen.imagegen`; exact model not exposed.
- Master: `art/masters/keyart/classroom-live-card.png`.
- Delivery: `public/art/keyart/classroom-live-card.webp`.
- Input images, in order: `art/masters/bosses/chemistry-boss-idle.png`.
- Accent: `#FF6A2B`; transparent output requested: false.
- Exact prompt:

```text
Stylised hero game art for a mature teen audience (16-18). Cel-shaded, crisp dark
outlines, sharp angular silhouette, deep navy/charcoal forms with a single glowing
#FF6A2B accent, light painterly texture, dramatic rim light, readable
at card size. Original design.

Audience: HSC students aged 16–18; mature, focused, confident or menacing. Original designs, no franchise likenesses or signature looks. Palette neutrals #0E1020 #171A31 #22264A #07080F #9A9CC0 #F2F2FA with the specified single saturated accent. No text, letters, digits, readable equations, logos, watermarks or signatures. No kawaii/chibi proportions, big cartoon eyes, smiling objects, toy forms, candy pastels, science stickers or atom badges. Decorative game art, not scientific diagrams.

Use case: illustration-story. Input image 1 is the exact boss design/style reference, preserve recognisable anatomy and subject palette. A cooperative classroom Boss Battle scene. Three distant late-teen operatives with diverse silhouettes, seen from behind, work together on a dark raised containment platform at right. Ahead towers the exact supplied reaction-vessel crawler boss: orange hexagonal reaction chamber, crystal lattice, two necks and four legs. Emphasise teamwork against one subject boss, no weapon combat. No faces in focus.

Wide 16:9 opaque full-bleed composition, at least 1600px wide. Left 45% is calm nearly uniform #0E1020 negative space for later UI title and description. All boss/operative silhouettes, machinery and accent highlights confined to right 55%. Confident simple scene geometry, sharp cel shading and clear focal hierarchy. No text, UI, screens with writing, numbers, title placeholders or bright detail in the left area.
```

#### keyart/lab-rush-card

- Date: 2026-11-17 (Australia/Sydney).
- Tool/model: built-in `image_gen.imagegen`; exact model not exposed.
- Master: `art/masters/keyart/lab-rush-card.png`.
- Delivery: `public/art/keyart/lab-rush-card.webp`.
- Input images, in order: `art/masters/bosses/physics-boss-idle.png`.
- Accent: `#2F7BEA`; transparent output requested: false.
- Exact prompt:

```text
Stylised hero game art for a mature teen audience (16-18). Cel-shaded, crisp dark
outlines, sharp angular silhouette, deep navy/charcoal forms with a single glowing
#2F7BEA accent, light painterly texture, dramatic rim light, readable
at card size. Original design.

Audience: HSC students aged 16–18; mature, focused, confident or menacing. Original designs, no franchise likenesses or signature looks. Palette neutrals #0E1020 #171A31 #22264A #07080F #9A9CC0 #F2F2FA with the specified single saturated accent. No text, letters, digits, readable equations, logos, watermarks or signatures. No kawaii/chibi proportions, big cartoon eyes, smiling objects, toy forms, candy pastels, science stickers or atom badges. Decorative game art, not scientific diagrams.

Use case: illustration-story. Input image 1 is the exact boss design/style reference, preserve recognisable anatomy and subject palette. A timed solo laboratory-building scene. On the right a determined late-teen operative seen from behind adjusts one angular lab upgrade console with a blank dark display, beside modular machinery and the exact supplied levitating toroidal Physics boss with coils, crescent vanes and orbiting charges farther behind. Clean industrial laboratory, controlled blue energy conduits suggest progression and machinery upgrades. No faces in focus.

Wide 16:9 opaque full-bleed composition, at least 1600px wide. Left 45% is calm nearly uniform #0E1020 negative space for later UI title and description. All boss/operative silhouettes, machinery and accent highlights confined to right 55%. Confident simple scene geometry, sharp cel shading and clear focal hierarchy. No text, UI, screens with writing, numbers, title placeholders or bright detail in the left area.
```

#### keyart/knockout-solo-card

- Date: 2026-11-17 (Australia/Sydney).
- Tool/model: built-in `image_gen.imagegen`; exact model not exposed.
- Master: `art/masters/keyart/knockout-solo-card.png`.
- Delivery: `public/art/keyart/knockout-solo-card.webp`.
- Input images, in order: `art/masters/bosses/maths-extension-1-boss-idle.png`.
- Accent: `#E8447F`; transparent output requested: false.
- Exact prompt:

```text
Stylised hero game art for a mature teen audience (16-18). Cel-shaded, crisp dark
outlines, sharp angular silhouette, deep navy/charcoal forms with a single glowing
#E8447F accent, light painterly texture, dramatic rim light, readable
at card size. Original design.

Audience: HSC students aged 16–18; mature, focused, confident or menacing. Original designs, no franchise likenesses or signature looks. Palette neutrals #0E1020 #171A31 #22264A #07080F #9A9CC0 #F2F2FA with the specified single saturated accent. No text, letters, digits, readable equations, logos, watermarks or signatures. No kawaii/chibi proportions, big cartoon eyes, smiling objects, toy forms, candy pastels, science stickers or atom badges. Decorative game art, not scientific diagrams.

Use case: illustration-story. Input image 1 is the exact boss design/style reference, preserve recognisable anatomy and subject palette. A competitive solo elimination arena scene. On the right a lone late-teen operative with athletic field gear seen from behind stands on one sharp-edged survival platform; two empty receding platforms are dark in the distance. Opposite rises the supplied heavy fractal Maths Extension 1 boss, with compact central mass, pink trajectory seams and recursive branches, as an arena threat. A finite sequence of angular platforms suggests rounds and survival. No other human competitors, no face focus, no violence.

Wide 16:9 opaque full-bleed composition, at least 1600px wide. Left 45% is calm nearly uniform #0E1020 negative space for later UI title and description. All boss/operative silhouettes, machinery and accent highlights confined to right 55%. Confident simple scene geometry, sharp cel shading and clear focal hierarchy. No text, UI, screens with writing, numbers, title placeholders or bright detail in the left area.
```

#### bosses/biology-boss-attack

- Date: 2026-11-17 (Australia/Sydney).
- Tool/model: built-in `image_gen.imagegen`; exact model not exposed.
- Master: `art/masters/bosses/biology-boss-attack.png`.
- Delivery: `public/art/bosses/biology-boss-attack.webp`.
- Input images, in order: `art/masters/bosses/biology-boss-idle.png`.
- Accent: `#1FB070`; transparent output requested: true.
- Exact prompt:

```text
Stylised hero game art for a mature teen audience (16-18). Cel-shaded, crisp dark
outlines, sharp angular silhouette, deep navy/charcoal forms with a single glowing
#1FB070 accent, light painterly texture, dramatic rim light, readable
at card size. Original design.

Audience: HSC students aged 16–18; mature, focused, confident or menacing. Original designs, no franchise likenesses or signature looks. Palette neutrals #0E1020 #171A31 #22264A #07080F #9A9CC0 #F2F2FA with the specified single saturated accent. No text, letters, digits, readable equations, logos, watermarks or signatures. No kawaii/chibi proportions, big cartoon eyes, smiling objects, toy forms, candy pastels, science stickers or atom badges. Decorative game art, not scientific diagrams.

Use case: identity-preserve. Input image 1 is this boss's approved idle and exact design, proportions, outline-weight, palette and cel-shading reference. Make ONE attack pose of THIS SAME boss. Change only posture/articulation and energy intensity, preserving all component counts and materials. Lunge forward low with its existing front tendril extended, the two other supporting tendrils braced, its three spore sacs swept back, translucent green membrane taut around its helix. Same cell-colony body, no extra tendrils or spores, no gore.

One complete isolated boss, square canvas at least 1024px, generous padding, genuinely transparent background. Same camera side and scale as idle, no clipping. No scenery, ground shadow, motion streaks, impact bursts, damage-flash colour swaps or added accessories. Exact original design identity.
```

#### bosses/chemistry-boss-attack

- Date: 2026-11-17 (Australia/Sydney).
- Tool/model: built-in `image_gen.imagegen`; exact model not exposed.
- Master: `art/masters/bosses/chemistry-boss-attack.png`.
- Delivery: `public/art/bosses/chemistry-boss-attack.webp`.
- Input images, in order: `art/masters/bosses/chemistry-boss-idle.png`.
- Accent: `#FF6A2B`; transparent output requested: true.
- Exact prompt:

```text
Stylised hero game art for a mature teen audience (16-18). Cel-shaded, crisp dark
outlines, sharp angular silhouette, deep navy/charcoal forms with a single glowing
#FF6A2B accent, light painterly texture, dramatic rim light, readable
at card size. Original design.

Audience: HSC students aged 16–18; mature, focused, confident or menacing. Original designs, no franchise likenesses or signature looks. Palette neutrals #0E1020 #171A31 #22264A #07080F #9A9CC0 #F2F2FA with the specified single saturated accent. No text, letters, digits, readable equations, logos, watermarks or signatures. No kawaii/chibi proportions, big cartoon eyes, smiling objects, toy forms, candy pastels, science stickers or atom badges. Decorative game art, not scientific diagrams.

Use case: identity-preserve. Input image 1 is this boss's approved idle and exact design, proportions, outline-weight, palette and cel-shading reference. Make ONE attack pose of THIS SAME boss. Change only posture/articulation and energy intensity, preserving all component counts and materials. Rear legs brace while the front two crawler legs lift and reach forward, vessel tilts toward the opponent, orange flame surges inside its unchanged intact hexagonal chamber. Same left crystal lattice and two glass distillation necks, no new cannon or limbs.

One complete isolated boss, square canvas at least 1024px, generous padding, genuinely transparent background. Same camera side and scale as idle, no clipping. No scenery, ground shadow, motion streaks, impact bursts, damage-flash colour swaps or added accessories. Exact original design identity.
```

#### bosses/physics-boss-attack

- Date: 2026-11-17 (Australia/Sydney).
- Tool/model: built-in `image_gen.imagegen`; exact model not exposed.
- Master: `art/masters/bosses/physics-boss-attack.png`.
- Delivery: `public/art/bosses/physics-boss-attack.webp`.
- Input images, in order: `art/masters/bosses/physics-boss-idle.png`.
- Accent: `#2F7BEA`; transparent output requested: true.
- Exact prompt:

```text
Stylised hero game art for a mature teen audience (16-18). Cel-shaded, crisp dark
outlines, sharp angular silhouette, deep navy/charcoal forms with a single glowing
#2F7BEA accent, light painterly texture, dramatic rim light, readable
at card size. Original design.

Audience: HSC students aged 16–18; mature, focused, confident or menacing. Original designs, no franchise likenesses or signature looks. Palette neutrals #0E1020 #171A31 #22264A #07080F #9A9CC0 #F2F2FA with the specified single saturated accent. No text, letters, digits, readable equations, logos, watermarks or signatures. No kawaii/chibi proportions, big cartoon eyes, smiling objects, toy forms, candy pastels, science stickers or atom badges. Decorative game art, not scientific diagrams.

Use case: identity-preserve. Input image 1 is this boss's approved idle and exact design, proportions, outline-weight, palette and cel-shading reference. Make ONE attack pose of THIS SAME boss. Change only posture/articulation and energy intensity, preserving all component counts and materials. Toroid tilts aggressively toward viewer while its two existing crescent field vanes close slightly around it and three blue charges tighten their orbit. Coils glow strongly, no extra coils/charges, no weapon, no lightning-bolt projectile.

One complete isolated boss, square canvas at least 1024px, generous padding, genuinely transparent background. Same camera side and scale as idle, no clipping. No scenery, ground shadow, motion streaks, impact bursts, damage-flash colour swaps or added accessories. Exact original design identity.
```

#### bosses/maths-standard-boss-attack

- Date: 2026-11-17 (Australia/Sydney).
- Tool/model: built-in `image_gen.imagegen`; exact model not exposed.
- Master: `art/masters/bosses/maths-standard-boss-attack.png`.
- Delivery: `public/art/bosses/maths-standard-boss-attack.webp`.
- Input images, in order: `art/masters/bosses/maths-standard-boss-idle.png`.
- Accent: `#F2B530`; transparent output requested: true.
- Exact prompt:

```text
Stylised hero game art for a mature teen audience (16-18). Cel-shaded, crisp dark
outlines, sharp angular silhouette, deep navy/charcoal forms with a single glowing
#F2B530 accent, light painterly texture, dramatic rim light, readable
at card size. Original design.

Audience: HSC students aged 16–18; mature, focused, confident or menacing. Original designs, no franchise likenesses or signature looks. Palette neutrals #0E1020 #171A31 #22264A #07080F #9A9CC0 #F2F2FA with the specified single saturated accent. No text, letters, digits, readable equations, logos, watermarks or signatures. No kawaii/chibi proportions, big cartoon eyes, smiling objects, toy forms, candy pastels, science stickers or atom badges. Decorative game art, not scientific diagrams.

Use case: identity-preserve. Input image 1 is this boss's approved idle and exact design, proportions, outline-weight, palette and cel-shading reference. Make ONE attack pose of THIS SAME boss. Change only posture/articulation and energy intensity, preserving all component counts and materials. Balance beam pitches decisively toward viewer, original triangular gold brace thrust forward with the two suspended trays swinging back. Keep original three cubes in left tray and six in right, all in their respective trays, exact stepped base and existing geometry, no arms or new parts.

One complete isolated boss, square canvas at least 1024px, generous padding, genuinely transparent background. Same camera side and scale as idle, no clipping. No scenery, ground shadow, motion streaks, impact bursts, damage-flash colour swaps or added accessories. Exact original design identity.
```

#### bosses/maths-advanced-boss-attack

- Date: 2026-11-17 (Australia/Sydney).
- Tool/model: built-in `image_gen.imagegen`; exact model not exposed.
- Master: `art/masters/bosses/maths-advanced-boss-attack.png`.
- Delivery: `public/art/bosses/maths-advanced-boss-attack.webp`.
- Input images, in order: `art/masters/bosses/maths-advanced-boss-idle.png`.
- Accent: `#9B5CFF`; transparent output requested: true.
- Exact prompt:

```text
Stylised hero game art for a mature teen audience (16-18). Cel-shaded, crisp dark
outlines, sharp angular silhouette, deep navy/charcoal forms with a single glowing
#9B5CFF accent, light painterly texture, dramatic rim light, readable
at card size. Original design.

Audience: HSC students aged 16–18; mature, focused, confident or menacing. Original designs, no franchise likenesses or signature looks. Palette neutrals #0E1020 #171A31 #22264A #07080F #9A9CC0 #F2F2FA with the specified single saturated accent. No text, letters, digits, readable equations, logos, watermarks or signatures. No kawaii/chibi proportions, big cartoon eyes, smiling objects, toy forms, candy pastels, science stickers or atom badges. Decorative game art, not scientific diagrams.

Use case: identity-preserve. Input image 1 is this boss's approved idle and exact design, proportions, outline-weight, palette and cel-shading reference. Make ONE attack pose of THIS SAME boss. Change only posture/articulation and energy intensity, preserving all component counts and materials. Four original outer octahedral facets rotate forward around the two same nested octahedra; single violet ribbon taut in a forward sweeping curve. Same exact facets, proportions and core; no new shards or projectiles.

One complete isolated boss, square canvas at least 1024px, generous padding, genuinely transparent background. Same camera side and scale as idle, no clipping. No scenery, ground shadow, motion streaks, impact bursts, damage-flash colour swaps or added accessories. Exact original design identity.
```

#### bosses/maths-extension-1-boss-attack

- Date: 2026-11-17 (Australia/Sydney).
- Tool/model: built-in `image_gen.imagegen`; exact model not exposed.
- Master: `art/masters/bosses/maths-extension-1-boss-attack.png`.
- Delivery: `public/art/bosses/maths-extension-1-boss-attack.webp`.
- Input images, in order: `art/masters/bosses/maths-extension-1-boss-idle.png`.
- Accent: `#E8447F`; transparent output requested: true.
- Exact prompt:

```text
Stylised hero game art for a mature teen audience (16-18). Cel-shaded, crisp dark
outlines, sharp angular silhouette, deep navy/charcoal forms with a single glowing
#E8447F accent, light painterly texture, dramatic rim light, readable
at card size. Original design.

Audience: HSC students aged 16–18; mature, focused, confident or menacing. Original designs, no franchise likenesses or signature looks. Palette neutrals #0E1020 #171A31 #22264A #07080F #9A9CC0 #F2F2FA with the specified single saturated accent. No text, letters, digits, readable equations, logos, watermarks or signatures. No kawaii/chibi proportions, big cartoon eyes, smiling objects, toy forms, candy pastels, science stickers or atom badges. Decorative game art, not scientific diagrams.

Use case: identity-preserve. Input image 1 is this boss's approved idle and exact design, proportions, outline-weight, palette and cel-shading reference. Make ONE attack pose of THIS SAME boss. Change only posture/articulation and energy intensity, preserving all component counts and materials. Heavy central tetrahedral mass lunges forward and twists, two recursive branches angle outward and its existing thick tapering tail swings around below. Maintain the revised solid central body, same pink trajectory nodes, exact branch geometry, no new fragments or limbs.

One complete isolated boss, square canvas at least 1024px, generous padding, genuinely transparent background. Same camera side and scale as idle, no clipping. No scenery, ground shadow, motion streaks, impact bursts, damage-flash colour swaps or added accessories. Exact original design identity.
```

#### icons/heart

- Date: 2026-11-17 (Australia/Sydney).
- Tool/model: built-in `image_gen.imagegen`; exact model not exposed.
- Master: `art/masters/icons/heart.png`.
- Delivery: `public/art/icons/heart.webp`.
- Input images, in order: `art/masters/icons/shield.png`.
- Accent: `#E8445F`; transparent output requested: true.
- Exact prompt:

```text
Flat geometric vector emblem, thick #07080F outline, 2-3 flat tones, deep navy base
with a single #E8445F accent, angular/hexagonal framing, no gradients beyond one
subtle highlight, readable at 24px. Original design.

Audience: HSC students aged 16–18; mature, focused, confident or menacing. Original designs, no franchise likenesses or signature looks. Palette neutrals #0E1020 #171A31 #22264A #07080F #9A9CC0 #F2F2FA with the specified single saturated accent. No text, letters, digits, readable equations, logos, watermarks or signatures. No kawaii/chibi proportions, big cartoon eyes, smiling objects, toy forms, candy pastels, science stickers or atom badges. Decorative game art, not scientific diagrams.

Use case: stylized-concept. Input image 1 is a rendering/outline-weight reference ONLY; do not copy its shield subject. Subject: ONE broad angular coral heart silhouette with two sharp upper lobes and pointed bottom, thick dark outline and one restrained pale facet. Health/life icon, no pulse line or face.

One centered isolated icon, square canvas at least 1024px, occupies about 80% with clear margin, genuinely transparent background. Flat broad shapes and thick outline; no backplate unless essential, no gradients, 3D bevels, shadows or textures. Must be clear at 24px. Use only the specified accent and navy/pale neutrals.
```

#### icons/gem

- Date: 2026-11-17 (Australia/Sydney).
- Tool/model: built-in `image_gen.imagegen`; exact model not exposed.
- Master: `art/masters/icons/gem.png`.
- Delivery: `public/art/icons/gem.webp`.
- Input images, in order: `art/masters/icons/shield.png`.
- Accent: `#6E5BFF`; transparent output requested: true.
- Exact prompt:

```text
Flat geometric vector emblem, thick #07080F outline, 2-3 flat tones, deep navy base
with a single #6E5BFF accent, angular/hexagonal framing, no gradients beyond one
subtle highlight, readable at 24px. Original design.

Audience: HSC students aged 16–18; mature, focused, confident or menacing. Original designs, no franchise likenesses or signature looks. Palette neutrals #0E1020 #171A31 #22264A #07080F #9A9CC0 #F2F2FA with the specified single saturated accent. No text, letters, digits, readable equations, logos, watermarks or signatures. No kawaii/chibi proportions, big cartoon eyes, smiling objects, toy forms, candy pastels, science stickers or atom badges. Decorative game art, not scientific diagrams.

Use case: stylized-concept. Input image 1 is a rendering/outline-weight reference ONLY; do not copy its shield subject. Subject: ONE faceted violet hexagonal reward gem with three broad planar faces, pale neutral glint and dark outlines. No coin, lettering or additional sparkle.

One centered isolated icon, square canvas at least 1024px, occupies about 80% with clear margin, genuinely transparent background. Flat broad shapes and thick outline; no backplate unless essential, no gradients, 3D bevels, shadows or textures. Must be clear at 24px. Use only the specified accent and navy/pale neutrals.
```

#### icons/scan

- Date: 2026-11-17 (Australia/Sydney).
- Tool/model: built-in `image_gen.imagegen`; exact model not exposed.
- Master: `art/masters/icons/scan.png`.
- Delivery: `public/art/icons/scan.webp`.
- Input images, in order: `art/masters/icons/shield.png`.
- Accent: `#2F7BEA`; transparent output requested: true.
- Exact prompt:

```text
Flat geometric vector emblem, thick #07080F outline, 2-3 flat tones, deep navy base
with a single #2F7BEA accent, angular/hexagonal framing, no gradients beyond one
subtle highlight, readable at 24px. Original design.

Audience: HSC students aged 16–18; mature, focused, confident or menacing. Original designs, no franchise likenesses or signature looks. Palette neutrals #0E1020 #171A31 #22264A #07080F #9A9CC0 #F2F2FA with the specified single saturated accent. No text, letters, digits, readable equations, logos, watermarks or signatures. No kawaii/chibi proportions, big cartoon eyes, smiling objects, toy forms, candy pastels, science stickers or atom badges. Decorative game art, not scientific diagrams.

Use case: stylized-concept. Input image 1 is a rendering/outline-weight reference ONLY; do not copy its shield subject. Subject: FOUR thick blue scanner corner brackets around a single small pale central diamond with one short horizontal blue scan bar. No microscopic detail, eye, text or interface.

One centered isolated icon, square canvas at least 1024px, occupies about 80% with clear margin, genuinely transparent background. Flat broad shapes and thick outline; no backplate unless essential, no gradients, 3D bevels, shadows or textures. Must be clear at 24px. Use only the specified accent and navy/pale neutrals.
```

#### icons/connection

- Date: 2026-11-17 (Australia/Sydney).
- Tool/model: built-in `image_gen.imagegen`; exact model not exposed.
- Master: `art/masters/icons/connection.png`.
- Delivery: `public/art/icons/connection.webp`.
- Input images, in order: `art/masters/icons/shield.png`.
- Accent: `#1FB070`; transparent output requested: true.
- Exact prompt:

```text
Flat geometric vector emblem, thick #07080F outline, 2-3 flat tones, deep navy base
with a single #1FB070 accent, angular/hexagonal framing, no gradients beyond one
subtle highlight, readable at 24px. Original design.

Audience: HSC students aged 16–18; mature, focused, confident or menacing. Original designs, no franchise likenesses or signature looks. Palette neutrals #0E1020 #171A31 #22264A #07080F #9A9CC0 #F2F2FA with the specified single saturated accent. No text, letters, digits, readable equations, logos, watermarks or signatures. No kawaii/chibi proportions, big cartoon eyes, smiling objects, toy forms, candy pastels, science stickers or atom badges. Decorative game art, not scientific diagrams.

Use case: stylized-concept. Input image 1 is a rendering/outline-weight reference ONLY; do not copy its shield subject. Subject: A connected-network status symbol: THREE thick nested angular green signal arcs above a green dot, dark outline, generous separation. Clear connection shape at 24px.

One centered isolated icon, square canvas at least 1024px, occupies about 80% with clear margin, genuinely transparent background. Flat broad shapes and thick outline; no backplate unless essential, no gradients, 3D bevels, shadows or textures. Must be clear at 24px. Use only the specified accent and navy/pale neutrals.
```

#### icons/reconnect

- Date: 2026-11-17 (Australia/Sydney).
- Tool/model: built-in `image_gen.imagegen`; exact model not exposed.
- Master: `art/masters/icons/reconnect.png`.
- Delivery: `public/art/icons/reconnect.webp`.
- Input images, in order: `art/masters/icons/shield.png`.
- Accent: `#F2B530`; transparent output requested: true.
- Exact prompt:

```text
Flat geometric vector emblem, thick #07080F outline, 2-3 flat tones, deep navy base
with a single #F2B530 accent, angular/hexagonal framing, no gradients beyond one
subtle highlight, readable at 24px. Original design.

Audience: HSC students aged 16–18; mature, focused, confident or menacing. Original designs, no franchise likenesses or signature looks. Palette neutrals #0E1020 #171A31 #22264A #07080F #9A9CC0 #F2F2FA with the specified single saturated accent. No text, letters, digits, readable equations, logos, watermarks or signatures. No kawaii/chibi proportions, big cartoon eyes, smiling objects, toy forms, candy pastels, science stickers or atom badges. Decorative game art, not scientific diagrams.

Use case: stylized-concept. Input image 1 is a rendering/outline-weight reference ONLY; do not copy its shield subject. Subject: TWO broad gold curved angular arrows forming an open circular reconnect loop, clearly separated arrowheads. Dark outline, no lettering.

One centered isolated icon, square canvas at least 1024px, occupies about 80% with clear margin, genuinely transparent background. Flat broad shapes and thick outline; no backplate unless essential, no gradients, 3D bevels, shadows or textures. Must be clear at 24px. Use only the specified accent and navy/pale neutrals.
```

#### icons/sound-on

- Date: 2026-11-17 (Australia/Sydney).
- Tool/model: built-in `image_gen.imagegen`; exact model not exposed.
- Master: `art/masters/icons/sound-on.png`.
- Delivery: `public/art/icons/sound-on.webp`.
- Input images, in order: `art/masters/icons/shield.png`.
- Accent: `#F2F2FA`; transparent output requested: true.
- Exact prompt:

```text
Flat geometric vector emblem, thick #07080F outline, 2-3 flat tones, deep navy base
with a single #F2F2FA accent, angular/hexagonal framing, no gradients beyond one
subtle highlight, readable at 24px. Original design.

Audience: HSC students aged 16–18; mature, focused, confident or menacing. Original designs, no franchise likenesses or signature looks. Palette neutrals #0E1020 #171A31 #22264A #07080F #9A9CC0 #F2F2FA with the specified single saturated accent. No text, letters, digits, readable equations, logos, watermarks or signatures. No kawaii/chibi proportions, big cartoon eyes, smiling objects, toy forms, candy pastels, science stickers or atom badges. Decorative game art, not scientific diagrams.

Use case: stylized-concept. Input image 1 is a rendering/outline-weight reference ONLY; do not copy its shield subject. Subject: ONE pale speaker silhouette with a small square back, broad flared cone and TWO thick angular sound-wave arcs at right. Dark outline, very high contrast, no letters.

One centered isolated icon, square canvas at least 1024px, occupies about 80% with clear margin, genuinely transparent background. Flat broad shapes and thick outline; no backplate unless essential, no gradients, 3D bevels, shadows or textures. Must be clear at 24px. Use only the specified accent and navy/pale neutrals.
```

#### icons/sound-off

- Date: 2026-11-17 (Australia/Sydney).
- Tool/model: built-in `image_gen.imagegen`; exact model not exposed.
- Master: `art/masters/icons/sound-off.png`.
- Delivery: `public/art/icons/sound-off.webp`.
- Input images, in order: `art/masters/icons/shield.png`.
- Accent: `#9A9CC0`; transparent output requested: true.
- Exact prompt:

```text
Flat geometric vector emblem, thick #07080F outline, 2-3 flat tones, deep navy base
with a single #9A9CC0 accent, angular/hexagonal framing, no gradients beyond one
subtle highlight, readable at 24px. Original design.

Audience: HSC students aged 16–18; mature, focused, confident or menacing. Original designs, no franchise likenesses or signature looks. Palette neutrals #0E1020 #171A31 #22264A #07080F #9A9CC0 #F2F2FA with the specified single saturated accent. No text, letters, digits, readable equations, logos, watermarks or signatures. No kawaii/chibi proportions, big cartoon eyes, smiling objects, toy forms, candy pastels, science stickers or atom badges. Decorative game art, not scientific diagrams.

Use case: stylized-concept. Input image 1 is a rendering/outline-weight reference ONLY; do not copy its shield subject. Subject: The same angular pale-lavender speaker silhouette with square back and flared cone, plus ONE thick diagonal slash across its right side; no sound waves. Dark outline, clear muted state at 24px.

One centered isolated icon, square canvas at least 1024px, occupies about 80% with clear margin, genuinely transparent background. Flat broad shapes and thick outline; no backplate unless essential, no gradients, 3D bevels, shadows or textures. Must be clear at 24px. Use only the specified accent and navy/pale neutrals.
```

#### results/victory

- Date: 2026-11-17 (Australia/Sydney).
- Tool/model: built-in `image_gen.imagegen`; exact model not exposed.
- Master: `art/masters/results/victory.png`.
- Delivery: `public/art/results/victory.webp`.
- Input images, in order: `art/masters/bosses/chemistry-boss-defeated.png`.
- Accent: `#FF6A2B`; transparent output requested: false.
- Exact prompt:

```text
Stylised hero game art for a mature teen audience (16-18). Cel-shaded, crisp dark
outlines, sharp angular silhouette, deep navy/charcoal forms with a single glowing
#FF6A2B accent, light painterly texture, dramatic rim light, readable
at card size. Original design.

Audience: HSC students aged 16–18; mature, focused, confident or menacing. Original designs, no franchise likenesses or signature looks. Palette neutrals #0E1020 #171A31 #22264A #07080F #9A9CC0 #F2F2FA with the specified single saturated accent. No text, letters, digits, readable equations, logos, watermarks or signatures. No kawaii/chibi proportions, big cartoon eyes, smiling objects, toy forms, candy pastels, science stickers or atom badges. Decorative game art, not scientific diagrams.

Use case: illustration-story. Input image 1 is the approved Chemistry boss design/state reference. A restrained cooperative victory: three late-teen operatives with diverse silhouettes, seen from behind, stand shoulder to shoulder at right; one gives a small raised-fist gesture. The exact approved Chemistry boss rests powered down behind them with its four folded legs, crystal lattice and two necks intact; faint orange embers in the hexagonal chamber. Team achievement, calm relief and confidence, no cheering faces, confetti or trophies.

Wide opaque 16:9 at least 1600px wide, characters and boss on right 55%, left 45% calm dark #0E1020 for results UI copy later. No text, digits, labels or UI drawn. Dark navy environment, one controlled orange accent, readable composition at card size.
```

#### results/defeat

- Date: 2026-11-17 (Australia/Sydney).
- Tool/model: built-in `image_gen.imagegen`; exact model not exposed.
- Master: `art/masters/results/defeat.png`.
- Delivery: `public/art/results/defeat.webp`.
- Input images, in order: `art/masters/bosses/chemistry-boss-idle.png`.
- Accent: `#FF6A2B`; transparent output requested: false.
- Exact prompt:

```text
Stylised hero game art for a mature teen audience (16-18). Cel-shaded, crisp dark
outlines, sharp angular silhouette, deep navy/charcoal forms with a single glowing
#FF6A2B accent, light painterly texture, dramatic rim light, readable
at card size. Original design.

Audience: HSC students aged 16–18; mature, focused, confident or menacing. Original designs, no franchise likenesses or signature looks. Palette neutrals #0E1020 #171A31 #22264A #07080F #9A9CC0 #F2F2FA with the specified single saturated accent. No text, letters, digits, readable equations, logos, watermarks or signatures. No kawaii/chibi proportions, big cartoon eyes, smiling objects, toy forms, candy pastels, science stickers or atom badges. Decorative game art, not scientific diagrams.

Use case: illustration-story. Input image 1 is the approved Chemistry boss design/state reference. A restrained class-defeat scene: three late-teen operatives with diverse silhouettes, seen from behind at a distance, sit or kneel tired on a safe containment platform at right, quietly regrouping. The exact approved Chemistry boss remains intact and active behind a lowered containment barrier in the distance, its reaction chamber emitting controlled orange light. No injury, death, weapons, humiliation or gore; a setback and chance to try again.

Wide opaque 16:9 at least 1600px wide, characters and boss on right 55%, left 45% calm dark #0E1020 for results UI copy later. No text, digits, labels or UI drawn. Dark navy environment, one controlled orange accent, readable composition at card size.
```

#### cards/art/bio-cell

- Date: 2026-11-17 (Australia/Sydney).
- Tool/model: built-in `image_gen.imagegen`; exact model not exposed.
- Master: `art/masters/cards/art/bio-cell.png`.
- Catalog ID: `bio-cell`; title: Lonely Cell; rarity: `common`; composed delivery: `public/art/cards/bio-cell.webp`.
- Input images, in order: `art/masters/bosses/biology-boss-idle.png`.
- Accent: `#1FB070`; transparent output requested: true.
- Exact prompt:

```text
Stylised hero game art for a mature teen audience (16-18). Cel-shaded, crisp dark
outlines, sharp angular silhouette, deep navy/charcoal forms with a single glowing
#1FB070 accent, light painterly texture, dramatic rim light, readable
at card size. Original design.

Audience: HSC students aged 16–18; mature, focused, confident or menacing. Original designs, no franchise likenesses or signature looks. Palette neutrals #0E1020 #171A31 #22264A #07080F #9A9CC0 #F2F2FA with the specified single saturated accent. No text, letters, digits, readable equations, logos, watermarks or signatures. No kawaii/chibi proportions, big cartoon eyes, smiling objects, toy forms, candy pastels, science stickers or atom badges. Decorative game art, not scientific diagrams.

Use case: stylized-concept. Input image 1 supplies rendering style, subject motif and materials ONLY, not the identity of the new character. Create one NEW original collectible character: A compact armoured living cell creature with a faceted translucent green membrane enclosing one luminous nucleus, three firm dark root-like stabilisers, no face. Foundational organism, solid substantial silhouette.

Composition: isolated full-body character or complete creature/construct on a square canvas at least 1024px, generous padding and genuine transparent background. Realistic adult proportions for human operatives, no chibi. Calm poised idle stance, clear focal silhouette. Occupy about 80% of frame, keep hands, feet, tools and any mobility device complete, unclipped. Simple readable structure, do not clutter with props or orbiting particles. No scene or ground shadow. This is character art for a later portrait rarity-card layout: do NOT draw any card border, labels, rarity badge, title, letters, digits or text. Preserve original colours and rendering style.
```

#### cards/art/bio-dna

- Date: 2026-11-17 (Australia/Sydney).
- Tool/model: built-in `image_gen.imagegen`; exact model not exposed.
- Master: `art/masters/cards/art/bio-dna.png`.
- Catalog ID: `bio-dna`; title: Double Helix; rarity: `rare`; composed delivery: `public/art/cards/bio-dna.webp`.
- Input images, in order: `art/masters/bosses/biology-boss-idle.png`.
- Accent: `#1FB070`; transparent output requested: true.
- Exact prompt:

```text
Stylised hero game art for a mature teen audience (16-18). Cel-shaded, crisp dark
outlines, sharp angular silhouette, deep navy/charcoal forms with a single glowing
#1FB070 accent, light painterly texture, dramatic rim light, readable
at card size. Original design.

Audience: HSC students aged 16–18; mature, focused, confident or menacing. Original designs, no franchise likenesses or signature looks. Palette neutrals #0E1020 #171A31 #22264A #07080F #9A9CC0 #F2F2FA with the specified single saturated accent. No text, letters, digits, readable equations, logos, watermarks or signatures. No kawaii/chibi proportions, big cartoon eyes, smiling objects, toy forms, candy pastels, science stickers or atom badges. Decorative game art, not scientific diagrams.

Use case: stylized-concept. Input image 1 supplies rendering style, subject motif and materials ONLY, not the identity of the new character. Create one NEW original collectible character: A double-helix sentinel creature, two thick green helical spines interwoven through a navy ribbed containment exoskeleton, balanced on two broad root claws. No face or literal letters. Solid creature rather than a thin diagram.

Composition: isolated full-body character or complete creature/construct on a square canvas at least 1024px, generous padding and genuine transparent background. Realistic adult proportions for human operatives, no chibi. Calm poised idle stance, clear focal silhouette. Occupy about 80% of frame, keep hands, feet, tools and any mobility device complete, unclipped. Simple readable structure, do not clutter with props or orbiting particles. No scene or ground shadow. This is character art for a later portrait rarity-card layout: do NOT draw any card border, labels, rarity badge, title, letters, digits or text. Preserve original colours and rendering style.
```

#### cards/art/bio-leaf

- Date: 2026-11-17 (Australia/Sydney).
- Tool/model: built-in `image_gen.imagegen`; exact model not exposed.
- Master: `art/masters/cards/art/bio-leaf.png`.
- Catalog ID: `bio-leaf`; title: Photosynth Prodigy; rarity: `epic`; composed delivery: `public/art/cards/bio-leaf.webp`.
- Input images, in order: `art/masters/bosses/biology-boss-idle.png`.
- Accent: `#1FB070`; transparent output requested: true.
- Exact prompt:

```text
Stylised hero game art for a mature teen audience (16-18). Cel-shaded, crisp dark
outlines, sharp angular silhouette, deep navy/charcoal forms with a single glowing
#1FB070 accent, light painterly texture, dramatic rim light, readable
at card size. Original design.

Audience: HSC students aged 16–18; mature, focused, confident or menacing. Original designs, no franchise likenesses or signature looks. Palette neutrals #0E1020 #171A31 #22264A #07080F #9A9CC0 #F2F2FA with the specified single saturated accent. No text, letters, digits, readable equations, logos, watermarks or signatures. No kawaii/chibi proportions, big cartoon eyes, smiling objects, toy forms, candy pastels, science stickers or atom badges. Decorative game art, not scientific diagrams.

Use case: stylized-concept. Input image 1 supplies rendering style, subject motif and materials ONLY, not the identity of the new character. Create one NEW original collectible character: An imposing photosynthetic organism, three broad angular green leaf-like membrane sails growing from a dense dark botanical core on four stout roots. Sharp powerful silhouette, no face or cute plant pot.

Composition: isolated full-body character or complete creature/construct on a square canvas at least 1024px, generous padding and genuine transparent background. Realistic adult proportions for human operatives, no chibi. Calm poised idle stance, clear focal silhouette. Occupy about 80% of frame, keep hands, feet, tools and any mobility device complete, unclipped. Simple readable structure, do not clutter with props or orbiting particles. No scene or ground shadow. This is character art for a later portrait rarity-card layout: do NOT draw any card border, labels, rarity badge, title, letters, digits or text. Preserve original colours and rendering style.
```

#### cards/art/bio-microscope

- Date: 2026-11-17 (Australia/Sydney).
- Tool/model: built-in `image_gen.imagegen`; exact model not exposed.
- Master: `art/masters/cards/art/bio-microscope.png`.
- Catalog ID: `bio-microscope`; title: Field Biologist; rarity: `legendary`; composed delivery: `public/art/cards/bio-microscope.webp`.
- Input images, in order: `art/masters/bosses/biology-boss-idle.png`.
- Accent: `#1FB070`; transparent output requested: true.
- Exact prompt:

```text
Stylised hero game art for a mature teen audience (16-18). Cel-shaded, crisp dark
outlines, sharp angular silhouette, deep navy/charcoal forms with a single glowing
#1FB070 accent, light painterly texture, dramatic rim light, readable
at card size. Original design.

Audience: HSC students aged 16–18; mature, focused, confident or menacing. Original designs, no franchise likenesses or signature looks. Palette neutrals #0E1020 #171A31 #22264A #07080F #9A9CC0 #F2F2FA with the specified single saturated accent. No text, letters, digits, readable equations, logos, watermarks or signatures. No kawaii/chibi proportions, big cartoon eyes, smiling objects, toy forms, candy pastels, science stickers or atom badges. Decorative game art, not scientific diagrams.

Use case: stylized-concept. Input image 1 supplies rendering style, subject motif and materials ONLY, not the identity of the new character. Create one NEW original collectible character: An original young-adult female field biologist, warm brown skin, long dark braid, focused calm expression, navy angular field jacket with green seams, sturdy boots and gloves; holding a compact unlabeled optical sample scanner. Full body with realistic proportions.

Composition: isolated full-body character or complete creature/construct on a square canvas at least 1024px, generous padding and genuine transparent background. Realistic adult proportions for human operatives, no chibi. Calm poised idle stance, clear focal silhouette. Occupy about 80% of frame, keep hands, feet, tools and any mobility device complete, unclipped. Simple readable structure, do not clutter with props or orbiting particles. No scene or ground shadow. This is character art for a later portrait rarity-card layout: do NOT draw any card border, labels, rarity badge, title, letters, digits or text. Preserve original colours and rendering style.
```

#### cards/art/chem-flask

- Date: 2026-11-17 (Australia/Sydney).
- Tool/model: built-in `image_gen.imagegen`; exact model not exposed.
- Master: `art/masters/cards/art/chem-flask.png`.
- Catalog ID: `chem-flask`; title: Bubbling Beaker; rarity: `common`; composed delivery: `public/art/cards/chem-flask.webp`.
- Input images, in order: `art/masters/bosses/chemistry-boss-idle.png`.
- Accent: `#FF6A2B`; transparent output requested: true.
- Exact prompt:

```text
Stylised hero game art for a mature teen audience (16-18). Cel-shaded, crisp dark
outlines, sharp angular silhouette, deep navy/charcoal forms with a single glowing
#FF6A2B accent, light painterly texture, dramatic rim light, readable
at card size. Original design.

Audience: HSC students aged 16–18; mature, focused, confident or menacing. Original designs, no franchise likenesses or signature looks. Palette neutrals #0E1020 #171A31 #22264A #07080F #9A9CC0 #F2F2FA with the specified single saturated accent. No text, letters, digits, readable equations, logos, watermarks or signatures. No kawaii/chibi proportions, big cartoon eyes, smiling objects, toy forms, candy pastels, science stickers or atom badges. Decorative game art, not scientific diagrams.

Use case: stylized-concept. Input image 1 supplies rendering style, subject motif and materials ONLY, not the identity of the new character. Create one NEW original collectible character: An original angular chemical-vessel creature: a heavy sealed orange reaction ampoule nested inside three dark ceramic claw-like supports, controlled orange bubbles and cubic crystal growth visible inside. No face, happy beaker or generic humanoid.

Composition: isolated full-body character or complete creature/construct on a square canvas at least 1024px, generous padding and genuine transparent background. Realistic adult proportions for human operatives, no chibi. Calm poised idle stance, clear focal silhouette. Occupy about 80% of frame, keep hands, feet, tools and any mobility device complete, unclipped. Simple readable structure, do not clutter with props or orbiting particles. No scene or ground shadow. This is character art for a later portrait rarity-card layout: do NOT draw any card border, labels, rarity badge, title, letters, digits or text. Preserve original colours and rendering style.
```

#### cards/art/chem-atom

- Date: 2026-11-17 (Australia/Sydney).
- Tool/model: built-in `image_gen.imagegen`; exact model not exposed.
- Master: `art/masters/cards/art/chem-atom.png`.
- Catalog ID: `chem-atom`; title: Orbital Ace; rarity: `rare`; composed delivery: `public/art/cards/chem-atom.webp`.
- Input images, in order: `art/masters/bosses/chemistry-boss-idle.png`.
- Accent: `#FF6A2B`; transparent output requested: true.
- Exact prompt:

```text
Stylised hero game art for a mature teen audience (16-18). Cel-shaded, crisp dark
outlines, sharp angular silhouette, deep navy/charcoal forms with a single glowing
#FF6A2B accent, light painterly texture, dramatic rim light, readable
at card size. Original design.

Audience: HSC students aged 16–18; mature, focused, confident or menacing. Original designs, no franchise likenesses or signature looks. Palette neutrals #0E1020 #171A31 #22264A #07080F #9A9CC0 #F2F2FA with the specified single saturated accent. No text, letters, digits, readable equations, logos, watermarks or signatures. No kawaii/chibi proportions, big cartoon eyes, smiling objects, toy forms, candy pastels, science stickers or atom badges. Decorative game art, not scientific diagrams.

Use case: stylized-concept. Input image 1 supplies rendering style, subject motif and materials ONLY, not the identity of the new character. Create one NEW original collectible character: An original orbital crystal sentinel: a solid orange faceted nucleus held between two thick navy rotating containment hoops, a few orange spherical nodes mounted on the hoops. Physical powerful construct, no atom badge or diagram, no face.

Composition: isolated full-body character or complete creature/construct on a square canvas at least 1024px, generous padding and genuine transparent background. Realistic adult proportions for human operatives, no chibi. Calm poised idle stance, clear focal silhouette. Occupy about 80% of frame, keep hands, feet, tools and any mobility device complete, unclipped. Simple readable structure, do not clutter with props or orbiting particles. No scene or ground shadow. This is character art for a later portrait rarity-card layout: do NOT draw any card border, labels, rarity badge, title, letters, digits or text. Preserve original colours and rendering style.
```

#### cards/art/chem-fire

- Date: 2026-11-17 (Australia/Sydney).
- Tool/model: built-in `image_gen.imagegen`; exact model not exposed.
- Master: `art/masters/cards/art/chem-fire.png`.
- Catalog ID: `chem-fire`; title: Exothermic Legend; rarity: `epic`; composed delivery: `public/art/cards/chem-fire.webp`.
- Input images, in order: `art/masters/bosses/chemistry-boss-idle.png`.
- Accent: `#FF6A2B`; transparent output requested: true.
- Exact prompt:

```text
Stylised hero game art for a mature teen audience (16-18). Cel-shaded, crisp dark
outlines, sharp angular silhouette, deep navy/charcoal forms with a single glowing
#FF6A2B accent, light painterly texture, dramatic rim light, readable
at card size. Original design.

Audience: HSC students aged 16–18; mature, focused, confident or menacing. Original designs, no franchise likenesses or signature looks. Palette neutrals #0E1020 #171A31 #22264A #07080F #9A9CC0 #F2F2FA with the specified single saturated accent. No text, letters, digits, readable equations, logos, watermarks or signatures. No kawaii/chibi proportions, big cartoon eyes, smiling objects, toy forms, candy pastels, science stickers or atom badges. Decorative game art, not scientific diagrams.

Use case: stylized-concept. Input image 1 supplies rendering style, subject motif and materials ONLY, not the identity of the new character. Create one NEW original collectible character: An original exothermic containment creature: broad dark ceramic carapace opening at the centre to reveal a controlled orange flame, two thick crystalline side fins and three low gripping legs. Solid dangerous experimental technology, no face.

Composition: isolated full-body character or complete creature/construct on a square canvas at least 1024px, generous padding and genuine transparent background. Realistic adult proportions for human operatives, no chibi. Calm poised idle stance, clear focal silhouette. Occupy about 80% of frame, keep hands, feet, tools and any mobility device complete, unclipped. Simple readable structure, do not clutter with props or orbiting particles. No scene or ground shadow. This is character art for a later portrait rarity-card layout: do NOT draw any card border, labels, rarity badge, title, letters, digits or text. Preserve original colours and rendering style.
```

#### cards/art/chem-scientist

- Date: 2026-11-17 (Australia/Sydney).
- Tool/model: built-in `image_gen.imagegen`; exact model not exposed.
- Master: `art/masters/cards/art/chem-scientist.png`.
- Catalog ID: `chem-scientist`; title: Lab Veteran; rarity: `legendary`; composed delivery: `public/art/cards/chem-scientist.webp`.
- Input images, in order: `art/masters/bosses/chemistry-boss-idle.png`.
- Accent: `#FF6A2B`; transparent output requested: true.
- Exact prompt:

```text
Stylised hero game art for a mature teen audience (16-18). Cel-shaded, crisp dark
outlines, sharp angular silhouette, deep navy/charcoal forms with a single glowing
#FF6A2B accent, light painterly texture, dramatic rim light, readable
at card size. Original design.

Audience: HSC students aged 16–18; mature, focused, confident or menacing. Original designs, no franchise likenesses or signature looks. Palette neutrals #0E1020 #171A31 #22264A #07080F #9A9CC0 #F2F2FA with the specified single saturated accent. No text, letters, digits, readable equations, logos, watermarks or signatures. No kawaii/chibi proportions, big cartoon eyes, smiling objects, toy forms, candy pastels, science stickers or atom badges. Decorative game art, not scientific diagrams.

Use case: stylized-concept. Input image 1 supplies rendering style, subject motif and materials ONLY, not the identity of the new character. Create one NEW original collectible character: An original young-adult East Asian male laboratory operative, focused expression, short straight black hair, protective goggles pushed above eyes, dark angular lab coat with orange seams over practical trousers and boots; carrying a sealed orange reaction cartridge in both gloved hands. Full body, realistic proportions.

Composition: isolated full-body character or complete creature/construct on a square canvas at least 1024px, generous padding and genuine transparent background. Realistic adult proportions for human operatives, no chibi. Calm poised idle stance, clear focal silhouette. Occupy about 80% of frame, keep hands, feet, tools and any mobility device complete, unclipped. Simple readable structure, do not clutter with props or orbiting particles. No scene or ground shadow. This is character art for a later portrait rarity-card layout: do NOT draw any card border, labels, rarity badge, title, letters, digits or text. Preserve original colours and rendering style.
```

#### cards/art/phys-tele

- Date: 2026-11-17 (Australia/Sydney).
- Tool/model: built-in `image_gen.imagegen`; exact model not exposed.
- Master: `art/masters/cards/art/phys-tele.png`.
- Catalog ID: `phys-tele`; title: Backyard Stargazer; rarity: `common`; composed delivery: `public/art/cards/phys-tele.webp`.
- Input images, in order: `art/masters/bosses/physics-boss-idle.png`.
- Accent: `#2F7BEA`; transparent output requested: true.
- Exact prompt:

```text
Stylised hero game art for a mature teen audience (16-18). Cel-shaded, crisp dark
outlines, sharp angular silhouette, deep navy/charcoal forms with a single glowing
#2F7BEA accent, light painterly texture, dramatic rim light, readable
at card size. Original design.

Audience: HSC students aged 16–18; mature, focused, confident or menacing. Original designs, no franchise likenesses or signature looks. Palette neutrals #0E1020 #171A31 #22264A #07080F #9A9CC0 #F2F2FA with the specified single saturated accent. No text, letters, digits, readable equations, logos, watermarks or signatures. No kawaii/chibi proportions, big cartoon eyes, smiling objects, toy forms, candy pastels, science stickers or atom badges. Decorative game art, not scientific diagrams.

Use case: stylized-concept. Input image 1 supplies rendering style, subject motif and materials ONLY, not the identity of the new character. Create one NEW original collectible character: An original young-adult astronomy field operative, freckled pale skin, short wavy auburn hair, androgynous presentation, navy insulated field jacket with blue seams, boots and gloves, carrying an angular compact telescope rig on one shoulder. Focused expression, full body.

Composition: isolated full-body character or complete creature/construct on a square canvas at least 1024px, generous padding and genuine transparent background. Realistic adult proportions for human operatives, no chibi. Calm poised idle stance, clear focal silhouette. Occupy about 80% of frame, keep hands, feet, tools and any mobility device complete, unclipped. Simple readable structure, do not clutter with props or orbiting particles. No scene or ground shadow. This is character art for a later portrait rarity-card layout: do NOT draw any card border, labels, rarity badge, title, letters, digits or text. Preserve original colours and rendering style.
```

#### cards/art/phys-magnet

- Date: 2026-11-17 (Australia/Sydney).
- Tool/model: built-in `image_gen.imagegen`; exact model not exposed.
- Master: `art/masters/cards/art/phys-magnet.png`.
- Catalog ID: `phys-magnet`; title: Field Lines; rarity: `rare`; composed delivery: `public/art/cards/phys-magnet.webp`.
- Input images, in order: `art/masters/bosses/physics-boss-idle.png`.
- Accent: `#2F7BEA`; transparent output requested: true.
- Exact prompt:

```text
Stylised hero game art for a mature teen audience (16-18). Cel-shaded, crisp dark
outlines, sharp angular silhouette, deep navy/charcoal forms with a single glowing
#2F7BEA accent, light painterly texture, dramatic rim light, readable
at card size. Original design.

Audience: HSC students aged 16–18; mature, focused, confident or menacing. Original designs, no franchise likenesses or signature looks. Palette neutrals #0E1020 #171A31 #22264A #07080F #9A9CC0 #F2F2FA with the specified single saturated accent. No text, letters, digits, readable equations, logos, watermarks or signatures. No kawaii/chibi proportions, big cartoon eyes, smiling objects, toy forms, candy pastels, science stickers or atom badges. Decorative game art, not scientific diagrams.

Use case: stylized-concept. Input image 1 supplies rendering style, subject motif and materials ONLY, not the identity of the new character. Create one NEW original collectible character: An original magnetic manta-like field creature, broad angular dark crescent wings enclosing a solid toroidal blue coil core, two small orbiting blue charges, no face or animal eyes. Hovering substantial silhouette, clear electromagnetic identity.

Composition: isolated full-body character or complete creature/construct on a square canvas at least 1024px, generous padding and genuine transparent background. Realistic adult proportions for human operatives, no chibi. Calm poised idle stance, clear focal silhouette. Occupy about 80% of frame, keep hands, feet, tools and any mobility device complete, unclipped. Simple readable structure, do not clutter with props or orbiting particles. No scene or ground shadow. This is character art for a later portrait rarity-card layout: do NOT draw any card border, labels, rarity badge, title, letters, digits or text. Preserve original colours and rendering style.
```

#### cards/art/phys-bolt

- Date: 2026-11-17 (Australia/Sydney).
- Tool/model: built-in `image_gen.imagegen`; exact model not exposed.
- Master: `art/masters/cards/art/phys-bolt.png`.
- Catalog ID: `phys-bolt`; title: Voltage Virtuoso; rarity: `epic`; composed delivery: `public/art/cards/phys-bolt.webp`.
- Input images, in order: `art/masters/bosses/physics-boss-idle.png`.
- Accent: `#2F7BEA`; transparent output requested: true.
- Exact prompt:

```text
Stylised hero game art for a mature teen audience (16-18). Cel-shaded, crisp dark
outlines, sharp angular silhouette, deep navy/charcoal forms with a single glowing
#2F7BEA accent, light painterly texture, dramatic rim light, readable
at card size. Original design.

Audience: HSC students aged 16–18; mature, focused, confident or menacing. Original designs, no franchise likenesses or signature looks. Palette neutrals #0E1020 #171A31 #22264A #07080F #9A9CC0 #F2F2FA with the specified single saturated accent. No text, letters, digits, readable equations, logos, watermarks or signatures. No kawaii/chibi proportions, big cartoon eyes, smiling objects, toy forms, candy pastels, science stickers or atom badges. Decorative game art, not scientific diagrams.

Use case: stylized-concept. Input image 1 supplies rendering style, subject motif and materials ONLY, not the identity of the new character. Create one NEW original collectible character: An original voltage coil guardian, three heavy dark coil segments around a bright contained blue plasma channel on a low triangular base. Broad sculptural electrical technology, no lightning-bolt icon, face, text or humanoid body.

Composition: isolated full-body character or complete creature/construct on a square canvas at least 1024px, generous padding and genuine transparent background. Realistic adult proportions for human operatives, no chibi. Calm poised idle stance, clear focal silhouette. Occupy about 80% of frame, keep hands, feet, tools and any mobility device complete, unclipped. Simple readable structure, do not clutter with props or orbiting particles. No scene or ground shadow. This is character art for a later portrait rarity-card layout: do NOT draw any card border, labels, rarity badge, title, letters, digits or text. Preserve original colours and rendering style.
```

#### cards/art/phys-rocket

- Date: 2026-11-17 (Australia/Sydney).
- Tool/model: built-in `image_gen.imagegen`; exact model not exposed.
- Master: `art/masters/cards/art/phys-rocket.png`.
- Catalog ID: `phys-rocket`; title: Escape Velocity; rarity: `legendary`; composed delivery: `public/art/cards/phys-rocket.webp`.
- Input images, in order: `art/masters/bosses/physics-boss-idle.png`.
- Accent: `#2F7BEA`; transparent output requested: true.
- Exact prompt:

```text
Stylised hero game art for a mature teen audience (16-18). Cel-shaded, crisp dark
outlines, sharp angular silhouette, deep navy/charcoal forms with a single glowing
#2F7BEA accent, light painterly texture, dramatic rim light, readable
at card size. Original design.

Audience: HSC students aged 16–18; mature, focused, confident or menacing. Original designs, no franchise likenesses or signature looks. Palette neutrals #0E1020 #171A31 #22264A #07080F #9A9CC0 #F2F2FA with the specified single saturated accent. No text, letters, digits, readable equations, logos, watermarks or signatures. No kawaii/chibi proportions, big cartoon eyes, smiling objects, toy forms, candy pastels, science stickers or atom badges. Decorative game art, not scientific diagrams.

Use case: stylized-concept. Input image 1 supplies rendering style, subject motif and materials ONLY, not the identity of the new character. Create one NEW original collectible character: An original young-adult Black male propulsion operative, close cropped hair, focused expression, navy angular pressure suit with blue seams, boots and a compact twin-thruster field pack. Braced grounded stance, no weapon, flag or agency logo. Full body.

Composition: isolated full-body character or complete creature/construct on a square canvas at least 1024px, generous padding and genuine transparent background. Realistic adult proportions for human operatives, no chibi. Calm poised idle stance, clear focal silhouette. Occupy about 80% of frame, keep hands, feet, tools and any mobility device complete, unclipped. Simple readable structure, do not clutter with props or orbiting particles. No scene or ground shadow. This is character art for a later portrait rarity-card layout: do NOT draw any card border, labels, rarity badge, title, letters, digits or text. Preserve original colours and rendering style.
```

#### cards/art/mstd-ruler

- Date: 2026-11-17 (Australia/Sydney).
- Tool/model: built-in `image_gen.imagegen`; exact model not exposed.
- Master: `art/masters/cards/art/mstd-ruler.png`.
- Catalog ID: `mstd-ruler`; title: Steady Surveyor; rarity: `common`; composed delivery: `public/art/cards/mstd-ruler.webp`.
- Input images, in order: `art/masters/bosses/maths-standard-boss-idle.png`.
- Accent: `#F2B530`; transparent output requested: true.
- Exact prompt:

```text
Stylised hero game art for a mature teen audience (16-18). Cel-shaded, crisp dark
outlines, sharp angular silhouette, deep navy/charcoal forms with a single glowing
#F2B530 accent, light painterly texture, dramatic rim light, readable
at card size. Original design.

Audience: HSC students aged 16–18; mature, focused, confident or menacing. Original designs, no franchise likenesses or signature looks. Palette neutrals #0E1020 #171A31 #22264A #07080F #9A9CC0 #F2F2FA with the specified single saturated accent. No text, letters, digits, readable equations, logos, watermarks or signatures. No kawaii/chibi proportions, big cartoon eyes, smiling objects, toy forms, candy pastels, science stickers or atom badges. Decorative game art, not scientific diagrams.

Use case: stylized-concept. Input image 1 supplies rendering style, subject motif and materials ONLY, not the identity of the new character. Create one NEW original collectible character: An original young-adult South Asian male surveyor with short dark hair, focused expression, angular dark field coat with gold seams, practical boots, holding a folded geometric surveying tripod. No numerical scales or writing, full body.

Composition: isolated full-body character or complete creature/construct on a square canvas at least 1024px, generous padding and genuine transparent background. Realistic adult proportions for human operatives, no chibi. Calm poised idle stance, clear focal silhouette. Occupy about 80% of frame, keep hands, feet, tools and any mobility device complete, unclipped. Simple readable structure, do not clutter with props or orbiting particles. No scene or ground shadow. This is character art for a later portrait rarity-card layout: do NOT draw any card border, labels, rarity badge, title, letters, digits or text. Preserve original colours and rendering style.
```

#### cards/art/mstd-chart

- Date: 2026-11-17 (Australia/Sydney).
- Tool/model: built-in `image_gen.imagegen`; exact model not exposed.
- Master: `art/masters/cards/art/mstd-chart.png`.
- Catalog ID: `mstd-chart`; title: Data Whisperer; rarity: `rare`; composed delivery: `public/art/cards/mstd-chart.webp`.
- Input images, in order: `art/masters/bosses/maths-standard-boss-idle.png`.
- Accent: `#F2B530`; transparent output requested: true.
- Exact prompt:

```text
Stylised hero game art for a mature teen audience (16-18). Cel-shaded, crisp dark
outlines, sharp angular silhouette, deep navy/charcoal forms with a single glowing
#F2B530 accent, light painterly texture, dramatic rim light, readable
at card size. Original design.

Audience: HSC students aged 16–18; mature, focused, confident or menacing. Original designs, no franchise likenesses or signature looks. Palette neutrals #0E1020 #171A31 #22264A #07080F #9A9CC0 #F2F2FA with the specified single saturated accent. No text, letters, digits, readable equations, logos, watermarks or signatures. No kawaii/chibi proportions, big cartoon eyes, smiling objects, toy forms, candy pastels, science stickers or atom badges. Decorative game art, not scientific diagrams.

Use case: stylized-concept. Input image 1 supplies rendering style, subject motif and materials ONLY, not the identity of the new character. Create one NEW original collectible character: An original statistical data construct, five solid dark geometric columns stepping upward from a broad trapezoid platform with gold illuminated edges, held within an open angular triangular cage. No axes labels or numbers, no face, substantial monolith.

Composition: isolated full-body character or complete creature/construct on a square canvas at least 1024px, generous padding and genuine transparent background. Realistic adult proportions for human operatives, no chibi. Calm poised idle stance, clear focal silhouette. Occupy about 80% of frame, keep hands, feet, tools and any mobility device complete, unclipped. Simple readable structure, do not clutter with props or orbiting particles. No scene or ground shadow. This is character art for a later portrait rarity-card layout: do NOT draw any card border, labels, rarity badge, title, letters, digits or text. Preserve original colours and rendering style.
```

#### cards/art/mstd-money

- Date: 2026-11-17 (Australia/Sydney).
- Tool/model: built-in `image_gen.imagegen`; exact model not exposed.
- Master: `art/masters/cards/art/mstd-money.png`.
- Catalog ID: `mstd-money`; title: Compound Champion; rarity: `epic`; composed delivery: `public/art/cards/mstd-money.webp`.
- Input images, in order: `art/masters/bosses/maths-standard-boss-idle.png`.
- Accent: `#F2B530`; transparent output requested: true.
- Exact prompt:

```text
Stylised hero game art for a mature teen audience (16-18). Cel-shaded, crisp dark
outlines, sharp angular silhouette, deep navy/charcoal forms with a single glowing
#F2B530 accent, light painterly texture, dramatic rim light, readable
at card size. Original design.

Audience: HSC students aged 16–18; mature, focused, confident or menacing. Original designs, no franchise likenesses or signature looks. Palette neutrals #0E1020 #171A31 #22264A #07080F #9A9CC0 #F2F2FA with the specified single saturated accent. No text, letters, digits, readable equations, logos, watermarks or signatures. No kawaii/chibi proportions, big cartoon eyes, smiling objects, toy forms, candy pastels, science stickers or atom badges. Decorative game art, not scientific diagrams.

Use case: stylized-concept. Input image 1 supplies rendering style, subject motif and materials ONLY, not the identity of the new character. Create one NEW original collectible character: An original geometric growth construct: three progressively larger interlocking dark cubic volumes ascending around a solid central stepped gold crystal spine. Embodiment of compounding growth and proportion, not a money bag, coin pile or smiling object.

Composition: isolated full-body character or complete creature/construct on a square canvas at least 1024px, generous padding and genuine transparent background. Realistic adult proportions for human operatives, no chibi. Calm poised idle stance, clear focal silhouette. Occupy about 80% of frame, keep hands, feet, tools and any mobility device complete, unclipped. Simple readable structure, do not clutter with props or orbiting particles. No scene or ground shadow. This is character art for a later portrait rarity-card layout: do NOT draw any card border, labels, rarity badge, title, letters, digits or text. Preserve original colours and rendering style.
```

#### cards/art/madv-sigma

- Date: 2026-11-17 (Australia/Sydney).
- Tool/model: built-in `image_gen.imagegen`; exact model not exposed.
- Master: `art/masters/cards/art/madv-sigma.png`.
- Catalog ID: `madv-sigma`; title: Sum of All Things; rarity: `common`; composed delivery: `public/art/cards/madv-sigma.webp`.
- Input images, in order: `art/masters/bosses/maths-advanced-boss-idle.png`.
- Accent: `#9B5CFF`; transparent output requested: true.
- Exact prompt:

```text
Stylised hero game art for a mature teen audience (16-18). Cel-shaded, crisp dark
outlines, sharp angular silhouette, deep navy/charcoal forms with a single glowing
#9B5CFF accent, light painterly texture, dramatic rim light, readable
at card size. Original design.

Audience: HSC students aged 16–18; mature, focused, confident or menacing. Original designs, no franchise likenesses or signature looks. Palette neutrals #0E1020 #171A31 #22264A #07080F #9A9CC0 #F2F2FA with the specified single saturated accent. No text, letters, digits, readable equations, logos, watermarks or signatures. No kawaii/chibi proportions, big cartoon eyes, smiling objects, toy forms, candy pastels, science stickers or atom badges. Decorative game art, not scientific diagrams.

Use case: stylized-concept. Input image 1 supplies rendering style, subject motif and materials ONLY, not the identity of the new character. Create one NEW original collectible character: An original recursive summation creature: five chunky dark cubic terms fold into one larger suspended angular polyhedron, violet seams clearly join them. Compact solid mass, no written sigma or formula, no face.

Composition: isolated full-body character or complete creature/construct on a square canvas at least 1024px, generous padding and genuine transparent background. Realistic adult proportions for human operatives, no chibi. Calm poised idle stance, clear focal silhouette. Occupy about 80% of frame, keep hands, feet, tools and any mobility device complete, unclipped. Simple readable structure, do not clutter with props or orbiting particles. No scene or ground shadow. This is character art for a later portrait rarity-card layout: do NOT draw any card border, labels, rarity badge, title, letters, digits or text. Preserve original colours and rendering style.
```

#### cards/art/madv-curve

- Date: 2026-11-17 (Australia/Sydney).
- Tool/model: built-in `image_gen.imagegen`; exact model not exposed.
- Master: `art/masters/cards/art/madv-curve.png`.
- Catalog ID: `madv-curve`; title: Calculus Climber; rarity: `rare`; composed delivery: `public/art/cards/madv-curve.webp`.
- Input images, in order: `art/masters/bosses/maths-advanced-boss-idle.png`.
- Accent: `#9B5CFF`; transparent output requested: true.
- Exact prompt:

```text
Stylised hero game art for a mature teen audience (16-18). Cel-shaded, crisp dark
outlines, sharp angular silhouette, deep navy/charcoal forms with a single glowing
#9B5CFF accent, light painterly texture, dramatic rim light, readable
at card size. Original design.

Audience: HSC students aged 16–18; mature, focused, confident or menacing. Original designs, no franchise likenesses or signature looks. Palette neutrals #0E1020 #171A31 #22264A #07080F #9A9CC0 #F2F2FA with the specified single saturated accent. No text, letters, digits, readable equations, logos, watermarks or signatures. No kawaii/chibi proportions, big cartoon eyes, smiling objects, toy forms, candy pastels, science stickers or atom badges. Decorative game art, not scientific diagrams.

Use case: stylized-concept. Input image 1 supplies rendering style, subject motif and materials ONLY, not the identity of the new character. Create one NEW original collectible character: An original young-adult Southeast Asian female mathematics operative, short straight dark bob, focused expression, angular navy field jacket and boots with violet seams; hands guiding a single broad curved violet geometric ribbon around a small dark octahedron. No text or plotted axes, full body.

Composition: isolated full-body character or complete creature/construct on a square canvas at least 1024px, generous padding and genuine transparent background. Realistic adult proportions for human operatives, no chibi. Calm poised idle stance, clear focal silhouette. Occupy about 80% of frame, keep hands, feet, tools and any mobility device complete, unclipped. Simple readable structure, do not clutter with props or orbiting particles. No scene or ground shadow. This is character art for a later portrait rarity-card layout: do NOT draw any card border, labels, rarity badge, title, letters, digits or text. Preserve original colours and rendering style.
```

#### cards/art/madv-pi

- Date: 2026-11-17 (Australia/Sydney).
- Tool/model: built-in `image_gen.imagegen`; exact model not exposed.
- Master: `art/masters/cards/art/madv-pi.png`.
- Catalog ID: `madv-pi`; title: Irrational Hero; rarity: `epic`; composed delivery: `public/art/cards/madv-pi.webp`.
- Input images, in order: `art/masters/bosses/maths-advanced-boss-idle.png`.
- Accent: `#9B5CFF`; transparent output requested: true.
- Exact prompt:

```text
Stylised hero game art for a mature teen audience (16-18). Cel-shaded, crisp dark
outlines, sharp angular silhouette, deep navy/charcoal forms with a single glowing
#9B5CFF accent, light painterly texture, dramatic rim light, readable
at card size. Original design.

Audience: HSC students aged 16–18; mature, focused, confident or menacing. Original designs, no franchise likenesses or signature looks. Palette neutrals #0E1020 #171A31 #22264A #07080F #9A9CC0 #F2F2FA with the specified single saturated accent. No text, letters, digits, readable equations, logos, watermarks or signatures. No kawaii/chibi proportions, big cartoon eyes, smiling objects, toy forms, candy pastels, science stickers or atom badges. Decorative game art, not scientific diagrams.

Use case: stylized-concept. Input image 1 supplies rendering style, subject motif and materials ONLY, not the identity of the new character. Create one NEW original collectible character: An original irrational-orbit construct: two solid interlocked faceted dark toroidal rings surrounding a dense violet crystalline centre, asymmetrical angular silhouette. Embodiment of unending geometric rotation; no pi symbol, pastry, face or numerical digits.

Composition: isolated full-body character or complete creature/construct on a square canvas at least 1024px, generous padding and genuine transparent background. Realistic adult proportions for human operatives, no chibi. Calm poised idle stance, clear focal silhouette. Occupy about 80% of frame, keep hands, feet, tools and any mobility device complete, unclipped. Simple readable structure, do not clutter with props or orbiting particles. No scene or ground shadow. This is character art for a later portrait rarity-card layout: do NOT draw any card border, labels, rarity badge, title, letters, digits or text. Preserve original colours and rendering style.
```

#### cards/art/mex1-inf

- Date: 2026-11-17 (Australia/Sydney).
- Tool/model: built-in `image_gen.imagegen`; exact model not exposed.
- Master: `art/masters/cards/art/mex1-inf.png`.
- Catalog ID: `mex1-inf`; title: Infinity Initiate; rarity: `common`; composed delivery: `public/art/cards/mex1-inf.webp`.
- Input images, in order: `art/masters/bosses/maths-extension-1-boss-idle.png`.
- Accent: `#E8447F`; transparent output requested: true.
- Exact prompt:

```text
Stylised hero game art for a mature teen audience (16-18). Cel-shaded, crisp dark
outlines, sharp angular silhouette, deep navy/charcoal forms with a single glowing
#E8447F accent, light painterly texture, dramatic rim light, readable
at card size. Original design.

Audience: HSC students aged 16–18; mature, focused, confident or menacing. Original designs, no franchise likenesses or signature looks. Palette neutrals #0E1020 #171A31 #22264A #07080F #9A9CC0 #F2F2FA with the specified single saturated accent. No text, letters, digits, readable equations, logos, watermarks or signatures. No kawaii/chibi proportions, big cartoon eyes, smiling objects, toy forms, candy pastels, science stickers or atom badges. Decorative game art, not scientific diagrams.

Use case: stylized-concept. Input image 1 supplies rendering style, subject motif and materials ONLY, not the identity of the new character. Create one NEW original collectible character: An original recursive loop entity: two thick interlocked dark tetrahedral chains form a compact double-loop around a solid pink crystalline central mass. Chunky self-similar geometry, no literal infinity glyph floating outside body, no face.

Composition: isolated full-body character or complete creature/construct on a square canvas at least 1024px, generous padding and genuine transparent background. Realistic adult proportions for human operatives, no chibi. Calm poised idle stance, clear focal silhouette. Occupy about 80% of frame, keep hands, feet, tools and any mobility device complete, unclipped. Simple readable structure, do not clutter with props or orbiting particles. No scene or ground shadow. This is character art for a later portrait rarity-card layout: do NOT draw any card border, labels, rarity badge, title, letters, digits or text. Preserve original colours and rendering style.
```

#### cards/art/mex1-vector

- Date: 2026-11-17 (Australia/Sydney).
- Tool/model: built-in `image_gen.imagegen`; exact model not exposed.
- Master: `art/masters/cards/art/mex1-vector.png`.
- Catalog ID: `mex1-vector`; title: Vector Vanguard; rarity: `rare`; composed delivery: `public/art/cards/mex1-vector.webp`.
- Input images, in order: `art/masters/bosses/maths-extension-1-boss-idle.png`.
- Accent: `#E8447F`; transparent output requested: true.
- Exact prompt:

```text
Stylised hero game art for a mature teen audience (16-18). Cel-shaded, crisp dark
outlines, sharp angular silhouette, deep navy/charcoal forms with a single glowing
#E8447F accent, light painterly texture, dramatic rim light, readable
at card size. Original design.

Audience: HSC students aged 16–18; mature, focused, confident or menacing. Original designs, no franchise likenesses or signature looks. Palette neutrals #0E1020 #171A31 #22264A #07080F #9A9CC0 #F2F2FA with the specified single saturated accent. No text, letters, digits, readable equations, logos, watermarks or signatures. No kawaii/chibi proportions, big cartoon eyes, smiling objects, toy forms, candy pastels, science stickers or atom badges. Decorative game art, not scientific diagrams.

Use case: stylized-concept. Input image 1 supplies rendering style, subject motif and materials ONLY, not the identity of the new character. Create one NEW original collectible character: An original young-adult Middle Eastern female vector-navigation operative wearing a close-fitting dark hijab, focused expression, angular navy field jacket and boots with pink seams; holding a broad three-pronged geometric navigation instrument with no labels. Full body, realistic adult proportions.

Composition: isolated full-body character or complete creature/construct on a square canvas at least 1024px, generous padding and genuine transparent background. Realistic adult proportions for human operatives, no chibi. Calm poised idle stance, clear focal silhouette. Occupy about 80% of frame, keep hands, feet, tools and any mobility device complete, unclipped. Simple readable structure, do not clutter with props or orbiting particles. No scene or ground shadow. This is character art for a later portrait rarity-card layout: do NOT draw any card border, labels, rarity badge, title, letters, digits or text. Preserve original colours and rendering style.
```

#### cards/art/mex1-proof

- Date: 2026-11-17 (Australia/Sydney).
- Tool/model: built-in `image_gen.imagegen`; exact model not exposed.
- Master: `art/masters/cards/art/mex1-proof.png`.
- Catalog ID: `mex1-proof`; title: Proof Phenom; rarity: `epic`; composed delivery: `public/art/cards/mex1-proof.webp`.
- Input images, in order: `art/masters/bosses/maths-extension-1-boss-idle.png`.
- Accent: `#E8447F`; transparent output requested: true.
- Exact prompt:

```text
Stylised hero game art for a mature teen audience (16-18). Cel-shaded, crisp dark
outlines, sharp angular silhouette, deep navy/charcoal forms with a single glowing
#E8447F accent, light painterly texture, dramatic rim light, readable
at card size. Original design.

Audience: HSC students aged 16–18; mature, focused, confident or menacing. Original designs, no franchise likenesses or signature looks. Palette neutrals #0E1020 #171A31 #22264A #07080F #9A9CC0 #F2F2FA with the specified single saturated accent. No text, letters, digits, readable equations, logos, watermarks or signatures. No kawaii/chibi proportions, big cartoon eyes, smiling objects, toy forms, candy pastels, science stickers or atom badges. Decorative game art, not scientific diagrams.

Use case: stylized-concept. Input image 1 supplies rendering style, subject motif and materials ONLY, not the identity of the new character. Create one NEW original collectible character: An original inductive fractal sentinel: a dense central navy tetrahedron branches twice into thick self-similar smaller tetrahedra, pink edges link each geometric level. Strong substantial body, no magic wand, readable proof, face or ornamental particles.

Composition: isolated full-body character or complete creature/construct on a square canvas at least 1024px, generous padding and genuine transparent background. Realistic adult proportions for human operatives, no chibi. Calm poised idle stance, clear focal silhouette. Occupy about 80% of frame, keep hands, feet, tools and any mobility device complete, unclipped. Simple readable structure, do not clutter with props or orbiting particles. No scene or ground shadow. This is character art for a later portrait rarity-card layout: do NOT draw any card border, labels, rarity badge, title, letters, digits or text. Preserve original colours and rendering style.
```

#### cards/art/leg-curie

- Date: 2026-11-17 (Australia/Sydney).
- Tool/model: built-in `image_gen.imagegen`; exact model not exposed.
- Master: `art/masters/cards/art/leg-curie.png`.
- Catalog ID: `leg-curie`; title: Marie the Radiant; rarity: `epic`; composed delivery: `public/art/cards/leg-curie.webp`.
- Input images, in order: `art/masters/keyart/home-hero.png`.
- Accent: `#FF6A2B`; transparent output requested: true.
- Exact prompt:

```text
Stylised hero game art for a mature teen audience (16-18). Cel-shaded, crisp dark
outlines, sharp angular silhouette, deep navy/charcoal forms with a single glowing
#FF6A2B accent, light painterly texture, dramatic rim light, readable
at card size. Original design.

Audience: HSC students aged 16–18; mature, focused, confident or menacing. Original designs, no franchise likenesses or signature looks. Palette neutrals #0E1020 #171A31 #22264A #07080F #9A9CC0 #F2F2FA with the specified single saturated accent. No text, letters, digits, readable equations, logos, watermarks or signatures. No kawaii/chibi proportions, big cartoon eyes, smiling objects, toy forms, candy pastels, science stickers or atom badges. Decorative game art, not scientific diagrams.

Use case: stylized-concept. Input image 1 supplies rendering style, subject motif and materials ONLY, not the identity of the new character. Create one NEW original collectible character: An ORIGINAL fictional young-adult female isotope researcher, dark brown skin, short natural coiled hair, focused expression, charcoal angular protective coat and orange-glowing sealed containment case held safely in gloved hands. No actual historical-person likeness or radiation badge, full body.

Composition: isolated full-body character or complete creature/construct on a square canvas at least 1024px, generous padding and genuine transparent background. Realistic adult proportions for human operatives, no chibi. Calm poised idle stance, clear focal silhouette. Occupy about 80% of frame, keep hands, feet, tools and any mobility device complete, unclipped. Simple readable structure, do not clutter with props or orbiting particles. No scene or ground shadow. This is character art for a later portrait rarity-card layout: do NOT draw any card border, labels, rarity badge, title, letters, digits or text. Preserve original colours and rendering style.
```

#### cards/art/leg-newton

- Date: 2026-11-17 (Australia/Sydney).
- Tool/model: built-in `image_gen.imagegen`; exact model not exposed.
- Master: `art/masters/cards/art/leg-newton.png`.
- Catalog ID: `leg-newton`; title: Sir Isaac of Apples; rarity: `epic`; composed delivery: `public/art/cards/leg-newton.webp`.
- Input images, in order: `art/masters/keyart/home-hero.png`.
- Accent: `#F2B530`; transparent output requested: true.
- Exact prompt:

```text
Stylised hero game art for a mature teen audience (16-18). Cel-shaded, crisp dark
outlines, sharp angular silhouette, deep navy/charcoal forms with a single glowing
#F2B530 accent, light painterly texture, dramatic rim light, readable
at card size. Original design.

Audience: HSC students aged 16–18; mature, focused, confident or menacing. Original designs, no franchise likenesses or signature looks. Palette neutrals #0E1020 #171A31 #22264A #07080F #9A9CC0 #F2F2FA with the specified single saturated accent. No text, letters, digits, readable equations, logos, watermarks or signatures. No kawaii/chibi proportions, big cartoon eyes, smiling objects, toy forms, candy pastels, science stickers or atom badges. Decorative game art, not scientific diagrams.

Use case: stylized-concept. Input image 1 supplies rendering style, subject motif and materials ONLY, not the identity of the new character. Create one NEW original collectible character: An ORIGINAL fictional young-adult male gravity researcher, medium brown skin, tightly curled dark hair, focused expression, angular navy field coat with gold seams; one dense faceted gold sphere floats within a compact dark gravity clamp above his gloved hand. No actual historical-person likeness or apple cliché, full body.

Composition: isolated full-body character or complete creature/construct on a square canvas at least 1024px, generous padding and genuine transparent background. Realistic adult proportions for human operatives, no chibi. Calm poised idle stance, clear focal silhouette. Occupy about 80% of frame, keep hands, feet, tools and any mobility device complete, unclipped. Simple readable structure, do not clutter with props or orbiting particles. No scene or ground shadow. This is character art for a later portrait rarity-card layout: do NOT draw any card border, labels, rarity badge, title, letters, digits or text. Preserve original colours and rendering style.
```

#### cards/art/leg-einstein

- Date: 2026-11-17 (Australia/Sydney).
- Tool/model: built-in `image_gen.imagegen`; exact model not exposed.
- Master: `art/masters/cards/art/leg-einstein.png`.
- Catalog ID: `leg-einstein`; title: Relativity Royalty; rarity: `legendary`; composed delivery: `public/art/cards/leg-einstein.webp`.
- Input images, in order: `art/masters/keyart/home-hero.png`.
- Accent: `#2F7BEA`; transparent output requested: true.
- Exact prompt:

```text
Stylised hero game art for a mature teen audience (16-18). Cel-shaded, crisp dark
outlines, sharp angular silhouette, deep navy/charcoal forms with a single glowing
#2F7BEA accent, light painterly texture, dramatic rim light, readable
at card size. Original design.

Audience: HSC students aged 16–18; mature, focused, confident or menacing. Original designs, no franchise likenesses or signature looks. Palette neutrals #0E1020 #171A31 #22264A #07080F #9A9CC0 #F2F2FA with the specified single saturated accent. No text, letters, digits, readable equations, logos, watermarks or signatures. No kawaii/chibi proportions, big cartoon eyes, smiling objects, toy forms, candy pastels, science stickers or atom badges. Decorative game art, not scientific diagrams.

Use case: stylized-concept. Input image 1 supplies rendering style, subject motif and materials ONLY, not the identity of the new character. Create one NEW original collectible character: An ORIGINAL fictional young-adult female spacetime operative, fair skin, straight dark undercut hair, focused expression, angular dark field suit with blue seams, carrying a compact folded field-lens frame that bends a short blue light ribbon. No actual historical-person likeness or wild white hair, full body.

Composition: isolated full-body character or complete creature/construct on a square canvas at least 1024px, generous padding and genuine transparent background. Realistic adult proportions for human operatives, no chibi. Calm poised idle stance, clear focal silhouette. Occupy about 80% of frame, keep hands, feet, tools and any mobility device complete, unclipped. Simple readable structure, do not clutter with props or orbiting particles. No scene or ground shadow. This is character art for a later portrait rarity-card layout: do NOT draw any card border, labels, rarity badge, title, letters, digits or text. Preserve original colours and rendering style.
```

#### cards/art/leg-darwin

- Date: 2026-11-17 (Australia/Sydney).
- Tool/model: built-in `image_gen.imagegen`; exact model not exposed.
- Master: `art/masters/cards/art/leg-darwin.png`.
- Catalog ID: `leg-darwin`; title: The Naturalist; rarity: `rare`; composed delivery: `public/art/cards/leg-darwin.webp`.
- Input images, in order: `art/masters/keyart/home-hero.png`.
- Accent: `#1FB070`; transparent output requested: true.
- Exact prompt:

```text
Stylised hero game art for a mature teen audience (16-18). Cel-shaded, crisp dark
outlines, sharp angular silhouette, deep navy/charcoal forms with a single glowing
#1FB070 accent, light painterly texture, dramatic rim light, readable
at card size. Original design.

Audience: HSC students aged 16–18; mature, focused, confident or menacing. Original designs, no franchise likenesses or signature looks. Palette neutrals #0E1020 #171A31 #22264A #07080F #9A9CC0 #F2F2FA with the specified single saturated accent. No text, letters, digits, readable equations, logos, watermarks or signatures. No kawaii/chibi proportions, big cartoon eyes, smiling objects, toy forms, candy pastels, science stickers or atom badges. Decorative game art, not scientific diagrams.

Use case: stylized-concept. Input image 1 supplies rendering style, subject motif and materials ONLY, not the identity of the new character. Create one NEW original collectible character: An ORIGINAL fictional young-adult Pacific Islander male adaptation researcher, broad strong build, short dark curls, focused expression, navy angular expedition jacket with green seams, holding one sealed faceted green living-specimen pod. No actual historical-person likeness, full body.

Composition: isolated full-body character or complete creature/construct on a square canvas at least 1024px, generous padding and genuine transparent background. Realistic adult proportions for human operatives, no chibi. Calm poised idle stance, clear focal silhouette. Occupy about 80% of frame, keep hands, feet, tools and any mobility device complete, unclipped. Simple readable structure, do not clutter with props or orbiting particles. No scene or ground shadow. This is character art for a later portrait rarity-card layout: do NOT draw any card border, labels, rarity badge, title, letters, digits or text. Preserve original colours and rendering style.
```

#### cards/art/leg-ada

- Date: 2026-11-17 (Australia/Sydney).
- Tool/model: built-in `image_gen.imagegen`; exact model not exposed.
- Master: `art/masters/cards/art/leg-ada.png`.
- Catalog ID: `leg-ada`; title: Countess of Code; rarity: `rare`; composed delivery: `public/art/cards/leg-ada.webp`.
- Input images, in order: `art/masters/keyart/home-hero.png`.
- Accent: `#6E5BFF`; transparent output requested: true.
- Exact prompt:

```text
Stylised hero game art for a mature teen audience (16-18). Cel-shaded, crisp dark
outlines, sharp angular silhouette, deep navy/charcoal forms with a single glowing
#6E5BFF accent, light painterly texture, dramatic rim light, readable
at card size. Original design.

Audience: HSC students aged 16–18; mature, focused, confident or menacing. Original designs, no franchise likenesses or signature looks. Palette neutrals #0E1020 #171A31 #22264A #07080F #9A9CC0 #F2F2FA with the specified single saturated accent. No text, letters, digits, readable equations, logos, watermarks or signatures. No kawaii/chibi proportions, big cartoon eyes, smiling objects, toy forms, candy pastels, science stickers or atom badges. Decorative game art, not scientific diagrams.

Use case: stylized-concept. Input image 1 supplies rendering style, subject motif and materials ONLY, not the identity of the new character. Create one NEW original collectible character: An ORIGINAL fictional young-adult South Asian female algorithm operative, long dark braid, focused expression, navy angular field coat with violet seams, one gloved hand arranging three solid geometric logic blocks in a compact floating stack. No text, symbols, actual historical-person likeness or old-fashioned costume, full body.

Composition: isolated full-body character or complete creature/construct on a square canvas at least 1024px, generous padding and genuine transparent background. Realistic adult proportions for human operatives, no chibi. Calm poised idle stance, clear focal silhouette. Occupy about 80% of frame, keep hands, feet, tools and any mobility device complete, unclipped. Simple readable structure, do not clutter with props or orbiting particles. No scene or ground shadow. This is character art for a later portrait rarity-card layout: do NOT draw any card border, labels, rarity badge, title, letters, digits or text. Preserve original colours and rendering style.
```

#### cards/art/leg-tesla

- Date: 2026-11-17 (Australia/Sydney).
- Tool/model: built-in `image_gen.imagegen`; exact model not exposed.
- Master: `art/masters/cards/art/leg-tesla.png`.
- Catalog ID: `leg-tesla`; title: Coil Conjurer; rarity: `epic`; composed delivery: `public/art/cards/leg-tesla.webp`.
- Input images, in order: `art/masters/keyart/home-hero.png`.
- Accent: `#2F7BEA`; transparent output requested: true.
- Exact prompt:

```text
Stylised hero game art for a mature teen audience (16-18). Cel-shaded, crisp dark
outlines, sharp angular silhouette, deep navy/charcoal forms with a single glowing
#2F7BEA accent, light painterly texture, dramatic rim light, readable
at card size. Original design.

Audience: HSC students aged 16–18; mature, focused, confident or menacing. Original designs, no franchise likenesses or signature looks. Palette neutrals #0E1020 #171A31 #22264A #07080F #9A9CC0 #F2F2FA with the specified single saturated accent. No text, letters, digits, readable equations, logos, watermarks or signatures. No kawaii/chibi proportions, big cartoon eyes, smiling objects, toy forms, candy pastels, science stickers or atom badges. Decorative game art, not scientific diagrams.

Use case: stylized-concept. Input image 1 supplies rendering style, subject motif and materials ONLY, not the identity of the new character. Create one NEW original collectible character: An ORIGINAL fictional young-adult East Asian androgynous induction operative, short swept black hair, focused expression, angular charcoal field suit with blue seams and a compact shoulder-mounted toroidal induction coil. No actual historical-person likeness, lightning-bolt badge or weapon, full body.

Composition: isolated full-body character or complete creature/construct on a square canvas at least 1024px, generous padding and genuine transparent background. Realistic adult proportions for human operatives, no chibi. Calm poised idle stance, clear focal silhouette. Occupy about 80% of frame, keep hands, feet, tools and any mobility device complete, unclipped. Simple readable structure, do not clutter with props or orbiting particles. No scene or ground shadow. This is character art for a later portrait rarity-card layout: do NOT draw any card border, labels, rarity badge, title, letters, digits or text. Preserve original colours and rendering style.
```

#### cards/art/leg-hawking

- Date: 2026-11-17 (Australia/Sydney).
- Tool/model: built-in `image_gen.imagegen`; exact model not exposed.
- Master: `art/masters/cards/art/leg-hawking.png`.
- Catalog ID: `leg-hawking`; title: Cosmic Sage; rarity: `legendary`; composed delivery: `public/art/cards/leg-hawking.webp`.
- Input images, in order: `art/masters/keyart/home-hero.png`.
- Accent: `#6E5BFF`; transparent output requested: true.
- Exact prompt:

```text
Stylised hero game art for a mature teen audience (16-18). Cel-shaded, crisp dark
outlines, sharp angular silhouette, deep navy/charcoal forms with a single glowing
#6E5BFF accent, light painterly texture, dramatic rim light, readable
at card size. Original design.

Audience: HSC students aged 16–18; mature, focused, confident or menacing. Original designs, no franchise likenesses or signature looks. Palette neutrals #0E1020 #171A31 #22264A #07080F #9A9CC0 #F2F2FA with the specified single saturated accent. No text, letters, digits, readable equations, logos, watermarks or signatures. No kawaii/chibi proportions, big cartoon eyes, smiling objects, toy forms, candy pastels, science stickers or atom badges. Decorative game art, not scientific diagrams.

Use case: stylized-concept. Input image 1 supplies rendering style, subject motif and materials ONLY, not the identity of the new character. Create one NEW original collectible character: An ORIGINAL fictional young-adult Black female cosmic researcher, short locs, focused expression, seated in a robust angular dark research wheelchair with violet seams, holding a small gravitational-lens sphere inside a protective ring. Respectful realistic proportions, no actual historical-person likeness, full body and complete mobility device.

Composition: isolated full-body character or complete creature/construct on a square canvas at least 1024px, generous padding and genuine transparent background. Realistic adult proportions for human operatives, no chibi. Calm poised idle stance, clear focal silhouette. Occupy about 80% of frame, keep hands, feet, tools and any mobility device complete, unclipped. Simple readable structure, do not clutter with props or orbiting particles. No scene or ground shadow. This is character art for a later portrait rarity-card layout: do NOT draw any card border, labels, rarity badge, title, letters, digits or text. Preserve original colours and rendering style.
```

#### cards/art/leg-goodall

- Date: 2026-11-17 (Australia/Sydney).
- Tool/model: built-in `image_gen.imagegen`; exact model not exposed.
- Master: `art/masters/cards/art/leg-goodall.png`.
- Catalog ID: `leg-goodall`; title: Primate Patron; rarity: `rare`; composed delivery: `public/art/cards/leg-goodall.webp`.
- Input images, in order: `art/masters/keyart/home-hero.png`.
- Accent: `#1FB070`; transparent output requested: true.
- Exact prompt:

```text
Stylised hero game art for a mature teen audience (16-18). Cel-shaded, crisp dark
outlines, sharp angular silhouette, deep navy/charcoal forms with a single glowing
#1FB070 accent, light painterly texture, dramatic rim light, readable
at card size. Original design.

Audience: HSC students aged 16–18; mature, focused, confident or menacing. Original designs, no franchise likenesses or signature looks. Palette neutrals #0E1020 #171A31 #22264A #07080F #9A9CC0 #F2F2FA with the specified single saturated accent. No text, letters, digits, readable equations, logos, watermarks or signatures. No kawaii/chibi proportions, big cartoon eyes, smiling objects, toy forms, candy pastels, science stickers or atom badges. Decorative game art, not scientific diagrams.

Use case: stylized-concept. Input image 1 supplies rendering style, subject motif and materials ONLY, not the identity of the new character. Create one NEW original collectible character: An ORIGINAL fictional young-adult East African female ecology operative, dark skin, tied natural hair, focused expression, navy angular expedition suit with green seams, carrying a compact folded observation scope and one sealed seed archive case. No actual historical-person likeness or animal companion, full body.

Composition: isolated full-body character or complete creature/construct on a square canvas at least 1024px, generous padding and genuine transparent background. Realistic adult proportions for human operatives, no chibi. Calm poised idle stance, clear focal silhouette. Occupy about 80% of frame, keep hands, feet, tools and any mobility device complete, unclipped. Simple readable structure, do not clutter with props or orbiting particles. No scene or ground shadow. This is character art for a later portrait rarity-card layout: do NOT draw any card border, labels, rarity badge, title, letters, digits or text. Preserve original colours and rendering style.
```

#### cards/art/leg-legend

- Date: 2026-11-17 (Australia/Sydney).
- Tool/model: built-in `image_gen.imagegen`; exact model not exposed.
- Master: `art/masters/cards/art/leg-legend.png`.
- Catalog ID: `leg-legend`; title: The HSC Legend; rarity: `mythic`; composed delivery: `public/art/cards/leg-legend.webp`.
- Input images, in order: `art/masters/keyart/home-hero.png`.
- Accent: `#6E5BFF`; transparent output requested: true.
- Exact prompt:

```text
Stylised hero game art for a mature teen audience (16-18). Cel-shaded, crisp dark
outlines, sharp angular silhouette, deep navy/charcoal forms with a single glowing
#6E5BFF accent, light painterly texture, dramatic rim light, readable
at card size. Original design.

Audience: HSC students aged 16–18; mature, focused, confident or menacing. Original designs, no franchise likenesses or signature looks. Palette neutrals #0E1020 #171A31 #22264A #07080F #9A9CC0 #F2F2FA with the specified single saturated accent. No text, letters, digits, readable equations, logos, watermarks or signatures. No kawaii/chibi proportions, big cartoon eyes, smiling objects, toy forms, candy pastels, science stickers or atom badges. Decorative game art, not scientific diagrams.

Use case: stylized-concept. Input image 1 supplies rendering style, subject motif and materials ONLY, not the identity of the new character. Create one NEW original collectible character: An ORIGINAL young-adult Australian female team captain of mixed heritage, warm medium skin, short curly dark hair, focused confident expression, angular navy field coat with violet seams, practical boots and a simple three-point geometric crown-like visor pushed above her forehead. No resemblance to any known person or franchise. Full body, mature strong stance, no superhero cape or weapon.

Composition: isolated full-body character or complete creature/construct on a square canvas at least 1024px, generous padding and genuine transparent background. Realistic adult proportions for human operatives, no chibi. Calm poised idle stance, clear focal silhouette. Occupy about 80% of frame, keep hands, feet, tools and any mobility device complete, unclipped. Simple readable structure, do not clutter with props or orbiting particles. No scene or ground shadow. This is character art for a later portrait rarity-card layout: do NOT draw any card border, labels, rarity badge, title, letters, digits or text. Preserve original colours and rendering style.
```

### Round 6 derived collectible assets

All 36 composed cards are deterministically produced by `art/review/round6/build-deliveries.py`. The source image, catalog ID/title/rarity, accent, source SHA-256, master and delivered path for each is recorded in `art/review/round6/card-mapping.json`. These composed assets use the generated character art above, except the six apex entries which reuse their approved subject idle master. Transparent card frames are authored from original geometric drawing commands in the same build script, with five neutral master/delivery layers at `art/masters/cards/frames/<rarity>.png` and `public/art/cards/frames/<rarity>.webp`. No model or generation prompt applies to the deterministic composition step. Date: 2026-11-17 (Australia/Sydney).

## Arena 1 — real-time top-down facility set (2026-11-17)

Delivers **30 original assets** for the real-time 2D arena direction. Date for every master and delivery: **17 November 2026 (Australia/Sydney)**. Camera is orthographic, directly overhead, with no isometric projection. Mature 16–18 audience; angular dark navy/charcoal silhouettes, restrained subject/team accents and crisp cel shading follow the locked Style 1 block in `docs/ART_DIRECTION.md`. These are decorative game sprites, not teaching diagrams.

- **20 generated sprites:** built-in `image_gen.imagegen` (`image_gen__imagegen`); underlying model/version not exposed. Every call requested a genuine transparent background. Original PNG outputs are preserved unchanged in `art/masters/arena/<group>/`. Exact prompts and ordered reference images are recorded below and in `art/review/arena/manifest.json`.
- **10 structural tiles:** original editable SVG geometry authored in `art/review/arena/build-assets.py`, rendered with CairoSVG into 1152 × 1152 PNG masters and exact 48 × 48 deliveries. These are production tiles with shared edge profiles; no image model or generation prompt applies to this deterministic authoring step. Authoring briefs and SVG source paths are listed below.
- Deliveries: `public/art/arena/<group>/<name>.webp`, lossless WebP, all under 60,000 bytes. Players and objects: 96 × 96; minions and FX: 64 × 64; tiles: 48 × 48. Sprites and wall/door overlays have real alpha. **Walkable floor/base/hazard tiles are intentionally opaque** to cover the map; WebP decodes these as RGB. PNG master aspect ratios preserve the generated output; shield and projectile masters are elongated with a long edge over 1024px.
- Export processing is crop, Lanczos resize and transparent padding only. No sprite is redrawn or recoloured by the build script. Related team/state variants share a union crop rectangle and scale so switching states does not shift the canvas anchor. The manifest records each export crop, alpha content bounds, centre anchor, byte count, master hash, tool and prompt.
- Review: `art/review/arena-sheet.png` (1600 × 2200, #0E1020), with a **24 × 14 tile sample map at native 48px scale**, both teams, all six minions, objects and FX. Includes every delivery in labelled rows and player previews at 96px and 48px. `art/review/arena/sample-map.png` (1152 × 672) is the unlabelled map composition; `sample-map.json` records placed overlays/actors. These are review compositions, not gameplay/collision data.
- Rebuild: `python art/review/arena/build-assets.py` (Pillow + CairoSVG). Validate: `python art/review/arena/validate-assets.py`. Validation covers exact inventory/dimensions, master hashes, alpha, floor-edge continuity across all variants, compatible wall ports, shared variant framing, visible player coverage at 48px, transparent ring centres and review dimensions. Visual review checks overhead camera, teen audience, silhouettes, team colours, subject motifs and readability.

### Arena placement and scale contract

- **World grid: 48px per tile.** Place tiles at integer multiples of 48 with top-left anchor `(0, 0)`. Do not shrink the 48px tile exports to 24px. This set uses the explicit arena sizes requested here rather than the older general 2× delivery convention.
- Players, minions, objects and FX use centre anchor `(0.5, 0.5)`. Transparent canvases include padding: an active operative fits a 52 × 64px content box within its 96px canvas; a knocked-out body fits 66 × 66px; minions fit 44 × 44px within 64px. Thus active characters and minions occupy roughly one tile in width. Keep the full padded canvas when rotating.
- Object content boxes: capture reactor 80 × 80px (2 × 2 tile canvas); terminal 64 × 54px; energy pickup 32 × 32px; barrier 80 × 20px. Each has a 96px canvas. Collision sizes and interaction radii remain app-defined.
- Canonical active player and directional minion/projectile art faces **north/up**. Barrier spans east/west. Knocked-out players lie face-down with helmet north. FX are **single frames**: runtime can move/rotate the projectile, fade the hit spark and scale/fade the pulse ring. The sample map expands the pulse canvas from 64px to 132px around the objective.
- Canonical wall ports: `wall-straight` connects **N–S**, `wall-corner` **N–E**, `wall-end` connects **S** with north cap. Rotate in 90° steps. Every wall has a symmetric 28px-wide cross-section. `doorway` connects **W–E** wall stubs with a clear 24px-wide N–S passage; draw it over a floor. Wall art shows top surfaces only. It is a transparent overlay, not a full floor tile.
- Three normal floors, hazard floor and both team pads share identical 1px outer edge colours, so any floor variant can meet another on any edge. Their inset panel seams intentionally make the tile grid visible. Wall/corner/end/door ports are verified from decoded exports. Team pad accents use exact authored `#2F7BEA` / `#FF6A2B`; generated sprite hex values are prompt targets rather than per-pixel palette quantisation.

### Arena delivery inventory

Every row uses the date and tool/model policy above. Full generation prompts follow the inventory.

| Delivery | Intended use | Size | Bytes | PNG master |
|---|---|---|---:|---|
| `public/art/arena/players/operative-blue.webp` | Blue-team active operative; north-facing base pose. | 96 × 96 | 6,058 | `art/masters/arena/players/operative-blue.png` |
| `public/art/arena/objects/reactor-neutral.webp` | Unclaimed capture-point objective, neutral crystal and light band. | 96 × 96 | 8,742 | `art/masters/arena/objects/reactor-neutral.png` |
| `public/art/arena/minions/biology-minion.webp` | Biology cell-colony minion: membrane, helix and spores; #1FB070. | 64 × 64 | 2,658 | `art/masters/arena/minions/biology-minion.png` |
| `public/art/arena/players/operative-orange.webp` | Same operative design in orange; north-facing base pose. | 96 × 96 | 6,056 | `art/masters/arena/players/operative-orange.png` |
| `public/art/arena/players/operative-blue-knocked-out.webp` | Blue-team knocked-out/revive state; prone, non-graphic. | 96 × 96 | 5,364 | `art/masters/arena/players/operative-blue-knocked-out.png` |
| `public/art/arena/objects/reactor-blue.webp` | Blue-owned capture objective, same reactor geometry. | 96 × 96 | 9,274 | `art/masters/arena/objects/reactor-blue.png` |
| `public/art/arena/objects/reactor-orange.webp` | Orange-owned capture objective, same reactor geometry. | 96 × 96 | 10,984 | `art/masters/arena/objects/reactor-orange.png` |
| `public/art/arena/objects/question-terminal-idle.webp` | Inactive question/interaction terminal; dark blank display. | 96 × 96 | 4,334 | `art/masters/arena/objects/question-terminal-idle.png` |
| `public/art/arena/objects/energy-pickup.webp` | Collectible energy/reward star crystal, no lightning-bolt motif. | 96 × 96 | 2,018 | `art/masters/arena/objects/energy-pickup.png` |
| `public/art/arena/objects/shield-barrier.webp` | Deployed horizontal energy fence, plan view between two emitters. | 96 × 96 | 1,994 | `art/masters/arena/objects/shield-barrier.png` |
| `public/art/arena/minions/chemistry-minion.webp` | Chemistry reaction-vessel crawler: chamber, lattice, four legs and port tops; #FF6A2B. | 64 × 64 | 3,556 | `art/masters/arena/minions/chemistry-minion.png` |
| `public/art/arena/minions/physics-minion.webp` | Physics toroid drone: two coils, two crescent vanes and orbiting charges; #2F7BEA. | 64 × 64 | 3,762 | `art/masters/arena/minions/physics-minion.png` |
| `public/art/arena/minions/maths-standard-minion.webp` | Maths Standard balance drone: bar, triangular brace and tray tops; #F2B530. | 64 × 64 | 2,580 | `art/masters/arena/minions/maths-standard-minion.png` |
| `public/art/arena/minions/maths-advanced-minion.webp` | Maths Advanced faceted construct: nested diamond/octahedral tops and ribbon; #9B5CFF. | 64 × 64 | 2,972 | `art/masters/arena/minions/maths-advanced-minion.png` |
| `public/art/arena/minions/maths-extension-1-minion.webp` | Maths Extension 1 solid fractal construct: two branches, tail and trajectory seams; #E8447F. | 64 × 64 | 3,206 | `art/masters/arena/minions/maths-extension-1-minion.png` |
| `public/art/arena/fx/neutraliser-projectile.webp` | Neutral pale projectile, north-pointing diamond head with trailing streaks. | 64 × 64 | 1,060 | `art/masters/arena/fx/neutraliser-projectile.png` |
| `public/art/arena/fx/hit-spark.webp` | Gold/pale impact feedback flash; one frame for brief fade. | 64 × 64 | 2,234 | `art/masters/arena/fx/hit-spark.png` |
| `public/art/arena/fx/capture-pulse-ring.webp` | Neutral circular capture feedback ring with transparent centre; runtime scale/fade. | 64 × 64 | 2,148 | `art/masters/arena/fx/capture-pulse-ring.png` |
| `public/art/arena/players/operative-orange-knocked-out.webp` | Orange-team knocked-out/revive state; same prone design. | 96 × 96 | 5,408 | `art/masters/arena/players/operative-orange-knocked-out.png` |
| `public/art/arena/objects/question-terminal-active.webp` | Available/engaged question terminal; violet scan brackets and lit pads. | 96 × 96 | 5,384 | `art/masters/arena/objects/question-terminal-active.png` |
| `public/art/arena/tiles/floor-plain.webp` | Quiet walkable metal floor; neutral panel with recessed seams. | 48 × 48 | 126 | `art/masters/arena/tiles/floor-plain.png` |
| `public/art/arena/tiles/floor-vent.webp` | Walkable ventilation-grille floor variant; same edge profile as plain. | 48 × 48 | 146 | `art/masters/arena/tiles/floor-vent.png` |
| `public/art/arena/tiles/floor-conduit.webp` | Walkable recessed service-conduit floor variant; same edge profile. | 48 × 48 | 144 | `art/masters/arena/tiles/floor-conduit.png` |
| `public/art/arena/tiles/wall-straight.webp` | Solid wall top; canonical north/south ports. Rotate by 90 degrees for east/west. | 48 × 48 | 92 | `art/masters/arena/tiles/wall-straight.png` |
| `public/art/arena/tiles/wall-corner.webp` | Solid wall top; canonical north-to-east elbow. Rotate in 90-degree steps. | 48 × 48 | 118 | `art/masters/arena/tiles/wall-corner.png` |
| `public/art/arena/tiles/wall-end.webp` | Solid wall end; canonical south connection, capped at north. Rotate in 90-degree steps. | 48 × 48 | 214 | `art/masters/arena/tiles/wall-end.png` |
| `public/art/arena/tiles/doorway.webp` | Open north/south doorway; west/east wall ports, 24px clear centre passage. Transparent overlay on floor. | 48 × 48 | 208 | `art/masters/arena/tiles/doorway.png` |
| `public/art/arena/tiles/hazard-floor.webp` | Danger floor, red diagonal stripes and pale perimeter; render damage rules in code. | 48 × 48 | 372 | `art/masters/arena/tiles/hazard-floor.png` |
| `public/art/arena/tiles/team-base-blue.webp` | Blue team spawn/base floor pad, one 48px tile; repeat for larger base zones. | 48 × 48 | 376 | `art/masters/arena/tiles/team-base-blue.png` |
| `public/art/arena/tiles/team-base-orange.webp` | Orange team spawn/base floor pad, one 48px tile; repeat for larger base zones. | 48 × 48 | 378 | `art/masters/arena/tiles/team-base-orange.png` |

### Arena generated sprites — exact prompts

#### Arena: players/operative-blue

- Date: 2026-11-17 (Australia/Sydney).
- Tool/model: built-in `image_gen.imagegen`; underlying model/version not exposed.
- PNG master: `art/masters/arena/players/operative-blue.png`.
- Delivery: `public/art/arena/players/operative-blue.webp` (96 × 96).
- Input images: none.
- Transparent output requested: true.
- Exact prompt:

```text
Stylised hero game art for a mature teen audience (16-18). Cel-shaded, crisp dark
outlines, sharp angular silhouette, deep navy/charcoal forms with a single glowing
#2F7BEA accent, light painterly texture, dramatic rim light, readable
at card size. Original design.

Audience 16-18, mature competitive science arena. Use case: stylized-concept. CRITICAL CAMERA: directly vertically ABOVE, orthographic plan view, looking straight DOWN along the vertical axis. NOT isometric, NOT three-quarter, NOT side-on, no horizon, no visible vertical side faces. See only tops of heads, shoulders, machinery. Flat 2D arena sprite. No foreshortened front-facing portrait. Canvas square at least 1024px, genuinely transparent background, no ground shadow, no scenery or labels. Palette #0E1020 #171A31 #22264A #07080F #9A9CC0 #F2F2FA plus specified accent. Strong broad readable shapes, restrained detail for small sprites. Lighting consistently upper left. No text, letters, digits, logos, watermarks, faces with eyes, chibi, cute toy shapes, stickers or franchise resemblance. Original decorative art, not a scientific diagram.

ONE player operative, top-down facing UP (north/top edge). A realistic late-teen/adult human research operative viewed from overhead: small helmet TOP in upper centre, broad angular shoulders either side, compact navy torso/back and two separated forearms extending slightly toward top edge, two small boot tops beneath. No visible face. Do not draw a whole standing humanoid as seen from front. Adult proportions inferred by shoulder width and small helmet, no giant head. Practical charcoal field armour with BLUE shoulder plates and a blue stripe across upper back, pale shoulder edge. EMPTY hands carrying a compact nonviolent neutraliser tool forward. Symmetric footprint, body contained in central 54% of width and 65% of height; generous transparent padding. At export 96px occupies about 50x60px, roughly ONE 48px floor tile in width, readable at display 48px. Center anchor (0.5,0.5).
```

#### Arena: objects/reactor-neutral

- Date: 2026-11-17 (Australia/Sydney).
- Tool/model: built-in `image_gen.imagegen`; underlying model/version not exposed.
- PNG master: `art/masters/arena/objects/reactor-neutral.png`.
- Delivery: `public/art/arena/objects/reactor-neutral.webp` (96 × 96).
- Input images: none.
- Transparent output requested: true.
- Exact prompt:

```text
Stylised hero game art for a mature teen audience (16-18). Cel-shaded, crisp dark
outlines, sharp angular silhouette, deep navy/charcoal forms with a single glowing
#9A9CC0 accent, light painterly texture, dramatic rim light, readable
at card size. Original design.

Audience 16-18, mature competitive science arena. Use case: stylized-concept. CRITICAL CAMERA: directly vertically ABOVE, orthographic plan view, looking straight DOWN along the vertical axis. NOT isometric, NOT three-quarter, NOT side-on, no horizon, no visible vertical side faces. See only tops of heads, shoulders, machinery. Flat 2D arena sprite. No foreshortened front-facing portrait. Canvas square at least 1024px, genuinely transparent background, no ground shadow, no scenery or labels. Palette #0E1020 #171A31 #22264A #07080F #9A9CC0 #F2F2FA plus specified accent. Strong broad readable shapes, restrained detail for small sprites. Lighting consistently upper left. No text, letters, digits, logos, watermarks, faces with eyes, chibi, cute toy shapes, stickers or franchise resemblance. Original decorative art, not a scientific diagram.

ONE capture reactor viewed vertically overhead, complete six-sided containment platform occupying central 80% of square. Top surface only: central pale neutral hexagonal crystal/core, three dark angular containment clamps at equal spacing, two concentric crisp hexagonal plate outlines and one broad neutral ownership light band. Pure plan view, no tall side elevation. Recognisable neutral capture objective for 48px grid, delivery 96px spanning 2x2 tiles, transparent outside hexagonal footprint. No question mark, labels or number indicators.
```

#### Arena: minions/biology-minion

- Date: 2026-11-17 (Australia/Sydney).
- Tool/model: built-in `image_gen.imagegen`; underlying model/version not exposed.
- PNG master: `art/masters/arena/minions/biology-minion.png`.
- Delivery: `public/art/arena/minions/biology-minion.webp` (64 × 64).
- Input images, in order: `art/masters/bosses/biology-boss-idle.png`.
- Transparent output requested: true.
- Exact prompt:

```text
Stylised hero game art for a mature teen audience (16-18). Cel-shaded, crisp dark
outlines, sharp angular silhouette, deep navy/charcoal forms with a single glowing
#1FB070 accent, light painterly texture, dramatic rim light, readable
at card size. Original design.

Audience 16-18, mature competitive science arena. Use case: stylized-concept. CRITICAL CAMERA: directly vertically ABOVE, orthographic plan view, looking straight DOWN along the vertical axis. NOT isometric, NOT three-quarter, NOT side-on, no horizon, no visible vertical side faces. See only tops of heads, shoulders, machinery. Flat 2D arena sprite. No foreshortened front-facing portrait. Canvas square at least 1024px, genuinely transparent background, no ground shadow, no scenery or labels. Palette #0E1020 #171A31 #22264A #07080F #9A9CC0 #F2F2FA plus specified accent. Strong broad readable shapes, restrained detail for small sprites. Lighting consistently upper left. No text, letters, digits, logos, watermarks, faces with eyes, chibi, cute toy shapes, stickers or franchise resemblance. Original decorative art, not a scientific diagram.

Input image 1 is the BIOLOGY boss MOTIF/COLOUR reference only; change camera to exact vertical OVERHEAD and simplify into one small nonhumanoid cell-colony skirmisher. Top of one elongated green membrane body enclosing a broad helix motif, three small spore sacs at rear, three angular supporting tendrils, leading tip points UP. No face. Central 70% footprint, at 64px occupies about 44px = just under one 48px tile. Match dark angular shell, green membrane and sharp outline of boss, but do not copy side-view pose.
```

#### Arena: players/operative-orange

- Date: 2026-11-17 (Australia/Sydney).
- Tool/model: built-in `image_gen.imagegen`; underlying model/version not exposed.
- PNG master: `art/masters/arena/players/operative-orange.png`.
- Delivery: `public/art/arena/players/operative-orange.webp` (96 × 96).
- Input images, in order: `art/masters/arena/players/operative-blue.png`.
- Transparent output requested: true.
- Exact prompt:

```text
Stylised hero game art for a mature teen audience (16-18). Cel-shaded, crisp dark
outlines, sharp angular silhouette, deep navy/charcoal forms with a single glowing
#FF6A2B accent, light painterly texture, dramatic rim light, readable
at card size. Original design.

Audience 16-18, mature competitive science arena. Use case: stylized-concept. CRITICAL CAMERA: directly vertically ABOVE, orthographic plan view, looking straight DOWN along the vertical axis. NOT isometric, NOT three-quarter, NOT side-on, no horizon, no visible vertical side faces. See only tops of heads, shoulders, machinery. Flat 2D arena sprite. No foreshortened front-facing portrait. Canvas square at least 1024px, genuinely transparent background, no ground shadow, no scenery or labels. Palette #0E1020 #171A31 #22264A #07080F #9A9CC0 #F2F2FA plus specified accent. Strong broad readable shapes, restrained detail for small sprites. Lighting consistently upper left. No text, letters, digits, logos, watermarks, faces with eyes, chibi, cute toy shapes, stickers or franchise resemblance. Original decorative art, not a scientific diagram.

Use case: identity-preserve. Input image 1 is the exact BLUE operative EDIT TARGET. Change ONLY blue accent panels, helmet stripe, back stripe and neutraliser cell to ORANGE #FF6A2B. Keep every shape, seam, line, pose, padding, camera and silhouette pixel-aligned with reference. One identical top-down operative facing UP. No new accessories or changes to helmet/shoulders/hands/boots. Transparent.
```

#### Arena: players/operative-blue-knocked-out

- Date: 2026-11-17 (Australia/Sydney).
- Tool/model: built-in `image_gen.imagegen`; underlying model/version not exposed.
- PNG master: `art/masters/arena/players/operative-blue-knocked-out.png`.
- Delivery: `public/art/arena/players/operative-blue-knocked-out.webp` (96 × 96).
- Input images, in order: `art/masters/arena/players/operative-blue.png`.
- Transparent output requested: true.
- Exact prompt:

```text
Stylised hero game art for a mature teen audience (16-18). Cel-shaded, crisp dark
outlines, sharp angular silhouette, deep navy/charcoal forms with a single glowing
#2F7BEA accent, light painterly texture, dramatic rim light, readable
at card size. Original design.

Audience 16-18, mature competitive science arena. Use case: stylized-concept. CRITICAL CAMERA: directly vertically ABOVE, orthographic plan view, looking straight DOWN along the vertical axis. NOT isometric, NOT three-quarter, NOT side-on, no horizon, no visible vertical side faces. See only tops of heads, shoulders, machinery. Flat 2D arena sprite. No foreshortened front-facing portrait. Canvas square at least 1024px, genuinely transparent background, no ground shadow, no scenery or labels. Palette #0E1020 #171A31 #22264A #07080F #9A9CC0 #F2F2FA plus specified accent. Strong broad readable shapes, restrained detail for small sprites. Lighting consistently upper left. No text, letters, digits, logos, watermarks, faces with eyes, chibi, cute toy shapes, stickers or franchise resemblance. Original decorative art, not a scientific diagram.

Use case: identity-preserve. Input image 1 is the exact blue operative DESIGN reference. ONE knocked-out variant, still viewed directly overhead. Same adult operative has fallen FACE DOWN on floor, helmet top towards top canvas, back armour facing camera, arms spread loosely to left and right, legs slightly apart toward bottom. Horizontal resting body, inactive tool beside forearm, no visible face, no injury/blood/death symbols. Keep same helmet shape, navy armour plates, blue shoulder and back panels and materials. Top-down prone body occupies central 65% width and 65% height, still at same world scale; no shadow, transparent.
```

#### Arena: objects/reactor-blue

- Date: 2026-11-17 (Australia/Sydney).
- Tool/model: built-in `image_gen.imagegen`; underlying model/version not exposed.
- PNG master: `art/masters/arena/objects/reactor-blue.png`.
- Delivery: `public/art/arena/objects/reactor-blue.webp` (96 × 96).
- Input images, in order: `art/masters/arena/objects/reactor-neutral.png`.
- Transparent output requested: true.
- Exact prompt:

```text
Stylised hero game art for a mature teen audience (16-18). Cel-shaded, crisp dark
outlines, sharp angular silhouette, deep navy/charcoal forms with a single glowing
#2F7BEA accent, light painterly texture, dramatic rim light, readable
at card size. Original design.

Audience 16-18, mature competitive science arena. Use case: stylized-concept. CRITICAL CAMERA: directly vertically ABOVE, orthographic plan view, looking straight DOWN along the vertical axis. NOT isometric, NOT three-quarter, NOT side-on, no horizon, no visible vertical side faces. See only tops of heads, shoulders, machinery. Flat 2D arena sprite. No foreshortened front-facing portrait. Canvas square at least 1024px, genuinely transparent background, no ground shadow, no scenery or labels. Palette #0E1020 #171A31 #22264A #07080F #9A9CC0 #F2F2FA plus specified accent. Strong broad readable shapes, restrained detail for small sprites. Lighting consistently upper left. No text, letters, digits, logos, watermarks, faces with eyes, chibi, cute toy shapes, stickers or franchise resemblance. Original decorative art, not a scientific diagram.

Use case: identity-preserve. Input image 1 is the exact NEUTRAL capture reactor EDIT TARGET. Change ONLY the pale ownership light band, core and three light slots to blue #2F7BEA. Preserve geometry, scale, camera, outline, clamps, plate materials and transparency exactly. One top-down blue-owned capture reactor. No added effects or shape changes.
```

#### Arena: objects/reactor-orange

- Date: 2026-11-17 (Australia/Sydney).
- Tool/model: built-in `image_gen.imagegen`; underlying model/version not exposed.
- PNG master: `art/masters/arena/objects/reactor-orange.png`.
- Delivery: `public/art/arena/objects/reactor-orange.webp` (96 × 96).
- Input images, in order: `art/masters/arena/objects/reactor-neutral.png`.
- Transparent output requested: true.
- Exact prompt:

```text
Stylised hero game art for a mature teen audience (16-18). Cel-shaded, crisp dark
outlines, sharp angular silhouette, deep navy/charcoal forms with a single glowing
#FF6A2B accent, light painterly texture, dramatic rim light, readable
at card size. Original design.

Audience 16-18, mature competitive science arena. Use case: stylized-concept. CRITICAL CAMERA: directly vertically ABOVE, orthographic plan view, looking straight DOWN along the vertical axis. NOT isometric, NOT three-quarter, NOT side-on, no horizon, no visible vertical side faces. See only tops of heads, shoulders, machinery. Flat 2D arena sprite. No foreshortened front-facing portrait. Canvas square at least 1024px, genuinely transparent background, no ground shadow, no scenery or labels. Palette #0E1020 #171A31 #22264A #07080F #9A9CC0 #F2F2FA plus specified accent. Strong broad readable shapes, restrained detail for small sprites. Lighting consistently upper left. No text, letters, digits, logos, watermarks, faces with eyes, chibi, cute toy shapes, stickers or franchise resemblance. Original decorative art, not a scientific diagram.

Use case: identity-preserve. Input image 1 is the exact NEUTRAL capture reactor EDIT TARGET. Change ONLY the pale ownership light band, core and three light slots to orange #FF6A2B. Preserve geometry, scale, camera, outline, clamps, plate materials and transparency exactly. One top-down orange-owned capture reactor. No added effects or shape changes.
```

#### Arena: objects/question-terminal-idle

- Date: 2026-11-17 (Australia/Sydney).
- Tool/model: built-in `image_gen.imagegen`; underlying model/version not exposed.
- PNG master: `art/masters/arena/objects/question-terminal-idle.png`.
- Delivery: `public/art/arena/objects/question-terminal-idle.webp` (96 × 96).
- Input images, in order: `art/masters/arena/objects/reactor-neutral.png`.
- Transparent output requested: true.
- Exact prompt:

```text
Stylised hero game art for a mature teen audience (16-18). Cel-shaded, crisp dark
outlines, sharp angular silhouette, deep navy/charcoal forms with a single glowing
#9A9CC0 accent, light painterly texture, dramatic rim light, readable
at card size. Original design.

Audience 16-18, mature competitive science arena. Use case: stylized-concept. CRITICAL CAMERA: directly vertically ABOVE, orthographic plan view, looking straight DOWN along the vertical axis. NOT isometric, NOT three-quarter, NOT side-on, no horizon, no visible vertical side faces. See only tops of heads, shoulders, machinery. Flat 2D arena sprite. No foreshortened front-facing portrait. Canvas square at least 1024px, genuinely transparent background, no ground shadow, no scenery or labels. Palette #0E1020 #171A31 #22264A #07080F #9A9CC0 #F2F2FA plus specified accent. Strong broad readable shapes, restrained detail for small sprites. Lighting consistently upper left. No text, letters, digits, logos, watermarks, faces with eyes, chibi, cute toy shapes, stickers or franchise resemblance. Original decorative art, not a scientific diagram.

ONE compact lab QUESTION TERMINAL viewed directly vertically overhead. A low flat rectangular navy floor console, broad horizontal display surface facing SKY, not tilted towards viewer. Rectangular chamfered 4:3 footprint: top 2/3 is a dark blank display with one restrained pale diamond at centre, lower third has three broad blank rectangular touch pads. Two short angular corner feet; silver rim upper-left. Idle display almost dark. No actual question mark, readable text or digits. Occupies central 65% width and 55% height, roughly 1.3 floor tiles across on 96px delivery. No visible side panels/pedestal.
```

#### Arena: objects/energy-pickup

- Date: 2026-11-17 (Australia/Sydney).
- Tool/model: built-in `image_gen.imagegen`; underlying model/version not exposed.
- PNG master: `art/masters/arena/objects/energy-pickup.png`.
- Delivery: `public/art/arena/objects/energy-pickup.webp` (96 × 96).
- Input images, in order: `art/masters/arena/objects/reactor-neutral.png`.
- Transparent output requested: true.
- Exact prompt:

```text
Stylised hero game art for a mature teen audience (16-18). Cel-shaded, crisp dark
outlines, sharp angular silhouette, deep navy/charcoal forms with a single glowing
#F2B530 accent, light painterly texture, dramatic rim light, readable
at card size. Original design.

Audience 16-18, mature competitive science arena. Use case: stylized-concept. CRITICAL CAMERA: directly vertically ABOVE, orthographic plan view, looking straight DOWN along the vertical axis. NOT isometric, NOT three-quarter, NOT side-on, no horizon, no visible vertical side faces. See only tops of heads, shoulders, machinery. Flat 2D arena sprite. No foreshortened front-facing portrait. Canvas square at least 1024px, genuinely transparent background, no ground shadow, no scenery or labels. Palette #0E1020 #171A31 #22264A #07080F #9A9CC0 #F2F2FA plus specified accent. Strong broad readable shapes, restrained detail for small sprites. Lighting consistently upper left. No text, letters, digits, logos, watermarks, faces with eyes, chibi, cute toy shapes, stickers or franchise resemblance. Original decorative art, not a scientific diagram.

ONE small compact neutral energy pickup seen straight down: an angular four-point STAR CRYSTAL in gold #F2B530 within a simple dark diamond retaining cradle. Four long main facets and one broad light central face. Neutral currency, NO lightning bolt. True symmetric plan view with no sideways elevation. Occupies only central 35% width/height of final square: a 30px-wide collectable in 96px delivery (<one 48px tile). Transparent all around.
```

#### Arena: objects/shield-barrier

- Date: 2026-11-17 (Australia/Sydney).
- Tool/model: built-in `image_gen.imagegen`; underlying model/version not exposed.
- PNG master: `art/masters/arena/objects/shield-barrier.png`.
- Delivery: `public/art/arena/objects/shield-barrier.webp` (96 × 96).
- Input images, in order: `art/masters/arena/objects/reactor-neutral.png`.
- Transparent output requested: true.
- Exact prompt:

```text
Stylised hero game art for a mature teen audience (16-18). Cel-shaded, crisp dark
outlines, sharp angular silhouette, deep navy/charcoal forms with a single glowing
#6E5BFF accent, light painterly texture, dramatic rim light, readable
at card size. Original design.

Audience 16-18, mature competitive science arena. Use case: stylized-concept. CRITICAL CAMERA: directly vertically ABOVE, orthographic plan view, looking straight DOWN along the vertical axis. NOT isometric, NOT three-quarter, NOT side-on, no horizon, no visible vertical side faces. See only tops of heads, shoulders, machinery. Flat 2D arena sprite. No foreshortened front-facing portrait. Canvas square at least 1024px, genuinely transparent background, no ground shadow, no scenery or labels. Palette #0E1020 #171A31 #22264A #07080F #9A9CC0 #F2F2FA plus specified accent. Strong broad readable shapes, restrained detail for small sprites. Lighting consistently upper left. No text, letters, digits, logos, watermarks, faces with eyes, chibi, cute toy shapes, stickers or franchise resemblance. Original decorative art, not a scientific diagram.

ONE deployed SHIELD BARRIER seen directly vertically down. A low straight horizontal energy fence between two rectangular dark emitter posts, left and right. In plan view the membrane is a broad slim violet strip running horizontally, with a pale violet line through centre and two simple chevrons inside; translucent strip between posts, transparent above/below. No upright shield emblem, no hexagonal screen facing viewer, no perspective or visible post sidewalls. Footprint 80% width and 20% height on square 96px export = about 1.6 tiles wide. Simple angular structure.
```

#### Arena: minions/chemistry-minion

- Date: 2026-11-17 (Australia/Sydney).
- Tool/model: built-in `image_gen.imagegen`; underlying model/version not exposed.
- PNG master: `art/masters/arena/minions/chemistry-minion.png`.
- Delivery: `public/art/arena/minions/chemistry-minion.webp` (64 × 64).
- Input images, in order: `art/masters/bosses/chemistry-boss-idle.png`.
- Transparent output requested: true.
- Exact prompt:

```text
Stylised hero game art for a mature teen audience (16-18). Cel-shaded, crisp dark
outlines, sharp angular silhouette, deep navy/charcoal forms with a single glowing
#FF6A2B accent, light painterly texture, dramatic rim light, readable
at card size. Original design.

Audience 16-18, mature competitive science arena. Use case: stylized-concept. CRITICAL CAMERA: directly vertically ABOVE, orthographic plan view, looking straight DOWN along the vertical axis. NOT isometric, NOT three-quarter, NOT side-on, no horizon, no visible vertical side faces. See only tops of heads, shoulders, machinery. Flat 2D arena sprite. No foreshortened front-facing portrait. Canvas square at least 1024px, genuinely transparent background, no ground shadow, no scenery or labels. Palette #0E1020 #171A31 #22264A #07080F #9A9CC0 #F2F2FA plus specified accent. Strong broad readable shapes, restrained detail for small sprites. Lighting consistently upper left. No text, letters, digits, logos, watermarks, faces with eyes, chibi, cute toy shapes, stickers or franchise resemblance. Original decorative art, not a scientific diagram.

Input image 1 is this subject boss's MOTIF/COLOUR reference only, not a pose to copy. Rebuild the motif for strict top-down camera and simplify to readable 64px sprite. One tiny four-legged REACTION VESSEL crawler. From above see the hexagonal orange reaction chamber top, small crystal lattice patch on left and two compact round port tops at rear. Four sharply bent dark articulated legs around chamber, front points UP. Central 70% footprint, about 44px across at export = just under one 48px tile. No face, labels or backdrop.
```

#### Arena: minions/physics-minion

- Date: 2026-11-17 (Australia/Sydney).
- Tool/model: built-in `image_gen.imagegen`; underlying model/version not exposed.
- PNG master: `art/masters/arena/minions/physics-minion.png`.
- Delivery: `public/art/arena/minions/physics-minion.webp` (64 × 64).
- Input images, in order: `art/masters/bosses/physics-boss-idle.png`.
- Transparent output requested: true.
- Exact prompt:

```text
Stylised hero game art for a mature teen audience (16-18). Cel-shaded, crisp dark
outlines, sharp angular silhouette, deep navy/charcoal forms with a single glowing
#2F7BEA accent, light painterly texture, dramatic rim light, readable
at card size. Original design.

Audience 16-18, mature competitive science arena. Use case: stylized-concept. CRITICAL CAMERA: directly vertically ABOVE, orthographic plan view, looking straight DOWN along the vertical axis. NOT isometric, NOT three-quarter, NOT side-on, no horizon, no visible vertical side faces. See only tops of heads, shoulders, machinery. Flat 2D arena sprite. No foreshortened front-facing portrait. Canvas square at least 1024px, genuinely transparent background, no ground shadow, no scenery or labels. Palette #0E1020 #171A31 #22264A #07080F #9A9CC0 #F2F2FA plus specified accent. Strong broad readable shapes, restrained detail for small sprites. Lighting consistently upper left. No text, letters, digits, logos, watermarks, faces with eyes, chibi, cute toy shapes, stickers or franchise resemblance. Original decorative art, not a scientific diagram.

Input image 1 is this subject boss's MOTIF/COLOUR reference only, not a pose to copy. Rebuild the motif for strict top-down camera and simplify to readable 64px sprite. One compact electromagnetic TOROID drone. Viewed EXACTLY above, circular dark torus top surface with two blue coil bands, two crescent field vanes OUTSIDE the ring, and three small orbiting charges in the horizontal plane. Ring hole truly transparent, body faces UP. Central 70% footprint, about 44px across at export = just under one 48px tile. No face, labels or backdrop.
```

#### Arena: minions/maths-standard-minion

- Date: 2026-11-17 (Australia/Sydney).
- Tool/model: built-in `image_gen.imagegen`; underlying model/version not exposed.
- PNG master: `art/masters/arena/minions/maths-standard-minion.png`.
- Delivery: `public/art/arena/minions/maths-standard-minion.webp` (64 × 64).
- Input images, in order: `art/masters/bosses/maths-standard-boss-idle.png`.
- Transparent output requested: true.
- Exact prompt:

```text
Stylised hero game art for a mature teen audience (16-18). Cel-shaded, crisp dark
outlines, sharp angular silhouette, deep navy/charcoal forms with a single glowing
#F2B530 accent, light painterly texture, dramatic rim light, readable
at card size. Original design.

Audience 16-18, mature competitive science arena. Use case: stylized-concept. CRITICAL CAMERA: directly vertically ABOVE, orthographic plan view, looking straight DOWN along the vertical axis. NOT isometric, NOT three-quarter, NOT side-on, no horizon, no visible vertical side faces. See only tops of heads, shoulders, machinery. Flat 2D arena sprite. No foreshortened front-facing portrait. Canvas square at least 1024px, genuinely transparent background, no ground shadow, no scenery or labels. Palette #0E1020 #171A31 #22264A #07080F #9A9CC0 #F2F2FA plus specified accent. Strong broad readable shapes, restrained detail for small sprites. Lighting consistently upper left. No text, letters, digits, logos, watermarks, faces with eyes, chibi, cute toy shapes, stickers or franchise resemblance. Original decorative art, not a scientific diagram.

Input image 1 is this subject boss's MOTIF/COLOUR reference only, not a pose to copy. Rebuild the motif for strict top-down camera and simplify to readable 64px sprite. One small mathematical BALANCE drone in overhead plan view, not a frontal upright scale. Horizontal straight beam across a central triangular brace TOP, two square tray TOPS at beam ends, left tray three tiny block tops and right tray six. All lie flat in ground plane; dark angular frame and gold rails. One central connector extends upward to establish facing UP. No standing pedestal. Central 70% footprint, about 44px across at export = just under one 48px tile. No face, labels or backdrop.
```

#### Arena: minions/maths-advanced-minion

- Date: 2026-11-17 (Australia/Sydney).
- Tool/model: built-in `image_gen.imagegen`; underlying model/version not exposed.
- PNG master: `art/masters/arena/minions/maths-advanced-minion.png`.
- Delivery: `public/art/arena/minions/maths-advanced-minion.webp` (64 × 64).
- Input images, in order: `art/masters/bosses/maths-advanced-boss-idle.png`.
- Transparent output requested: true.
- Exact prompt:

```text
Stylised hero game art for a mature teen audience (16-18). Cel-shaded, crisp dark
outlines, sharp angular silhouette, deep navy/charcoal forms with a single glowing
#9B5CFF accent, light painterly texture, dramatic rim light, readable
at card size. Original design.

Audience 16-18, mature competitive science arena. Use case: stylized-concept. CRITICAL CAMERA: directly vertically ABOVE, orthographic plan view, looking straight DOWN along the vertical axis. NOT isometric, NOT three-quarter, NOT side-on, no horizon, no visible vertical side faces. See only tops of heads, shoulders, machinery. Flat 2D arena sprite. No foreshortened front-facing portrait. Canvas square at least 1024px, genuinely transparent background, no ground shadow, no scenery or labels. Palette #0E1020 #171A31 #22264A #07080F #9A9CC0 #F2F2FA plus specified accent. Strong broad readable shapes, restrained detail for small sprites. Lighting consistently upper left. No text, letters, digits, logos, watermarks, faces with eyes, chibi, cute toy shapes, stickers or franchise resemblance. Original decorative art, not a scientific diagram.

Input image 1 is this subject boss's MOTIF/COLOUR reference only, not a pose to copy. Rebuild the motif for strict top-down camera and simplify to readable 64px sprite. One compact geometric OCTAHEDRAL construct viewed along vertical axis from ABOVE. Four broad kite-like dark facet TOPS forming sharp four-point diamond, nested tiny diamond core at centre, one restrained violet ribbon loop in the horizontal plane. Pure symmetric plan view, no visible standing humanoid. Central 70% footprint, about 44px across at export = just under one 48px tile. No face, labels or backdrop.
```

#### Arena: minions/maths-extension-1-minion

- Date: 2026-11-17 (Australia/Sydney).
- Tool/model: built-in `image_gen.imagegen`; underlying model/version not exposed.
- PNG master: `art/masters/arena/minions/maths-extension-1-minion.png`.
- Delivery: `public/art/arena/minions/maths-extension-1-minion.webp` (64 × 64).
- Input images, in order: `art/masters/bosses/maths-extension-1-boss-idle.png`.
- Transparent output requested: true.
- Exact prompt:

```text
Stylised hero game art for a mature teen audience (16-18). Cel-shaded, crisp dark
outlines, sharp angular silhouette, deep navy/charcoal forms with a single glowing
#E8447F accent, light painterly texture, dramatic rim light, readable
at card size. Original design.

Audience 16-18, mature competitive science arena. Use case: stylized-concept. CRITICAL CAMERA: directly vertically ABOVE, orthographic plan view, looking straight DOWN along the vertical axis. NOT isometric, NOT three-quarter, NOT side-on, no horizon, no visible vertical side faces. See only tops of heads, shoulders, machinery. Flat 2D arena sprite. No foreshortened front-facing portrait. Canvas square at least 1024px, genuinely transparent background, no ground shadow, no scenery or labels. Palette #0E1020 #171A31 #22264A #07080F #9A9CC0 #F2F2FA plus specified accent. Strong broad readable shapes, restrained detail for small sprites. Lighting consistently upper left. No text, letters, digits, logos, watermarks, faces with eyes, chibi, cute toy shapes, stickers or franchise resemblance. Original decorative art, not a scientific diagram.

Input image 1 is this subject boss's MOTIF/COLOUR reference only, not a pose to copy. Rebuild the motif for strict top-down camera and simplify to readable 64px sprite. One small solid heavy FRACTAL skirmisher viewed vertically ABOVE: compact triangular dark mass with three broad top facets, TWO short recursive angular branches sweeping back in ground plane and one tapering tail at bottom. Pink connected trajectory seam across core. No empty wire cage. Leading point faces UP. Central 70% footprint, about 44px across at export = just under one 48px tile. No face, labels or backdrop.
```

#### Arena: fx/neutraliser-projectile

- Date: 2026-11-17 (Australia/Sydney).
- Tool/model: built-in `image_gen.imagegen`; underlying model/version not exposed.
- PNG master: `art/masters/arena/fx/neutraliser-projectile.png`.
- Delivery: `public/art/arena/fx/neutraliser-projectile.webp` (64 × 64).
- Input images: none.
- Transparent output requested: true.
- Exact prompt:

```text
Stylised hero game art for a mature teen audience (16-18). Cel-shaded, crisp dark
outlines, sharp angular silhouette, deep navy/charcoal forms with a single glowing
#F2F2FA accent, light painterly texture, dramatic rim light, readable
at card size. Original design.

Audience 16-18, mature competitive science arena. Use case: stylized-concept. CRITICAL CAMERA: directly vertically ABOVE, orthographic plan view, looking straight DOWN along the vertical axis. NOT isometric, NOT three-quarter, NOT side-on, no horizon, no visible vertical side faces. See only tops of heads, shoulders, machinery. Flat 2D arena sprite. No foreshortened front-facing portrait. Canvas square at least 1024px, genuinely transparent background, no ground shadow, no scenery or labels. Palette #0E1020 #171A31 #22264A #07080F #9A9CC0 #F2F2FA plus specified accent. Strong broad readable shapes, restrained detail for small sprites. Lighting consistently upper left. No text, letters, digits, logos, watermarks, faces with eyes, chibi, cute toy shapes, stickers or franchise resemblance. Original decorative art, not a scientific diagram.

ONE nonviolent neutraliser energy projectile travelling UP. Seen straight down, a short sharp pale diamond head, compact violet-grey inner core and TWO thin short tapered trailing streaks pointing down. Neutral pale white/slate only, no team or subject colour. No lightning zigzag, circle badge, object muzzle or background. Central 22% width and 65% height; transparent around tiny luminous sprite. Broad simple readable geometry.
```

#### Arena: fx/hit-spark

- Date: 2026-11-17 (Australia/Sydney).
- Tool/model: built-in `image_gen.imagegen`; underlying model/version not exposed.
- PNG master: `art/masters/arena/fx/hit-spark.png`.
- Delivery: `public/art/arena/fx/hit-spark.webp` (64 × 64).
- Input images: none.
- Transparent output requested: true.
- Exact prompt:

```text
Stylised hero game art for a mature teen audience (16-18). Cel-shaded, crisp dark
outlines, sharp angular silhouette, deep navy/charcoal forms with a single glowing
#F2B530 accent, light painterly texture, dramatic rim light, readable
at card size. Original design.

Audience 16-18, mature competitive science arena. Use case: stylized-concept. CRITICAL CAMERA: directly vertically ABOVE, orthographic plan view, looking straight DOWN along the vertical axis. NOT isometric, NOT three-quarter, NOT side-on, no horizon, no visible vertical side faces. See only tops of heads, shoulders, machinery. Flat 2D arena sprite. No foreshortened front-facing portrait. Canvas square at least 1024px, genuinely transparent background, no ground shadow, no scenery or labels. Palette #0E1020 #171A31 #22264A #07080F #9A9CC0 #F2F2FA plus specified accent. Strong broad readable shapes, restrained detail for small sprites. Lighting consistently upper left. No text, letters, digits, logos, watermarks, faces with eyes, chibi, cute toy shapes, stickers or franchise resemblance. Original decorative art, not a scientific diagram.

ONE short impact spark in the horizontal ground plane, viewed vertically overhead. Four sharply tapered gold and pale shards radiate around a small asymmetric white flash centre, black/navy negative spaces separate arms. No spherical 3D burst, particles cloud, big glow disc, stars with faces or emoji. Central 70% footprint, transparent background; readable as one-frame hit feedback.
```

#### Arena: fx/capture-pulse-ring

- Date: 2026-11-17 (Australia/Sydney).
- Tool/model: built-in `image_gen.imagegen`; underlying model/version not exposed.
- PNG master: `art/masters/arena/fx/capture-pulse-ring.png`.
- Delivery: `public/art/arena/fx/capture-pulse-ring.webp` (64 × 64).
- Input images: none.
- Transparent output requested: true.
- Exact prompt:

```text
Stylised hero game art for a mature teen audience (16-18). Cel-shaded, crisp dark
outlines, sharp angular silhouette, deep navy/charcoal forms with a single glowing
#9A9CC0 accent, light painterly texture, dramatic rim light, readable
at card size. Original design.

Audience 16-18, mature competitive science arena. Use case: stylized-concept. CRITICAL CAMERA: directly vertically ABOVE, orthographic plan view, looking straight DOWN along the vertical axis. NOT isometric, NOT three-quarter, NOT side-on, no horizon, no visible vertical side faces. See only tops of heads, shoulders, machinery. Flat 2D arena sprite. No foreshortened front-facing portrait. Canvas square at least 1024px, genuinely transparent background, no ground shadow, no scenery or labels. Palette #0E1020 #171A31 #22264A #07080F #9A9CC0 #F2F2FA plus specified accent. Strong broad readable shapes, restrained detail for small sprites. Lighting consistently upper left. No text, letters, digits, logos, watermarks, faces with eyes, chibi, cute toy shapes, stickers or franchise resemblance. Original decorative art, not a scientific diagram.

ONE perfectly CIRCULAR capture pulse ring in horizontal ground plane seen vertically ABOVE (a true circle, never ellipse). Thin broad pale neutral rim with four short angular radial ticks at N/E/S/W, inner ~75% genuinely transparent and outside fully transparent. Diameter central 80% of square. No logo, filled centre, text or platform, no perspective. Neutral ownership pulse that can be drawn over blue or orange reactor.
```

#### Arena: players/operative-orange-knocked-out

- Date: 2026-11-17 (Australia/Sydney).
- Tool/model: built-in `image_gen.imagegen`; underlying model/version not exposed.
- PNG master: `art/masters/arena/players/operative-orange-knocked-out.png`.
- Delivery: `public/art/arena/players/operative-orange-knocked-out.webp` (96 × 96).
- Input images, in order: `art/masters/arena/players/operative-blue-knocked-out.png`.
- Transparent output requested: true.
- Exact prompt:

```text
Stylised hero game art for a mature teen audience (16-18). Cel-shaded, crisp dark
outlines, sharp angular silhouette, deep navy/charcoal forms with a single glowing
#FF6A2B accent, light painterly texture, dramatic rim light, readable
at card size. Original design.

Audience 16-18, mature competitive science arena. Use case: stylized-concept. CRITICAL CAMERA: directly vertically ABOVE, orthographic plan view, looking straight DOWN along the vertical axis. NOT isometric, NOT three-quarter, NOT side-on, no horizon, no visible vertical side faces. See only tops of heads, shoulders, machinery. Flat 2D arena sprite. No foreshortened front-facing portrait. Canvas square at least 1024px, genuinely transparent background, no ground shadow, no scenery or labels. Palette #0E1020 #171A31 #22264A #07080F #9A9CC0 #F2F2FA plus specified accent. Strong broad readable shapes, restrained detail for small sprites. Lighting consistently upper left. No text, letters, digits, logos, watermarks, faces with eyes, chibi, cute toy shapes, stickers or franchise resemblance. Original decorative art, not a scientific diagram.

Use case: identity-preserve. Input image 1 is the exact BLUE knocked-out operative EDIT TARGET. Change ONLY the blue panels/stripes/tool cell to orange #FF6A2B. Preserve every contour, seam, camera, posture, anatomy, palette neutrals, outline, materials and padding exactly. Same prone face-down operative, arms out, tool beside forearm. No blood/injury, no change in pose. Transparent.
```

#### Arena: objects/question-terminal-active

- Date: 2026-11-17 (Australia/Sydney).
- Tool/model: built-in `image_gen.imagegen`; underlying model/version not exposed.
- PNG master: `art/masters/arena/objects/question-terminal-active.png`.
- Delivery: `public/art/arena/objects/question-terminal-active.webp` (96 × 96).
- Input images, in order: `art/masters/arena/objects/question-terminal-idle.png`.
- Transparent output requested: true.
- Exact prompt:

```text
Stylised hero game art for a mature teen audience (16-18). Cel-shaded, crisp dark
outlines, sharp angular silhouette, deep navy/charcoal forms with a single glowing
#6E5BFF accent, light painterly texture, dramatic rim light, readable
at card size. Original design.

Audience 16-18, mature competitive science arena. Use case: stylized-concept. CRITICAL CAMERA: directly vertically ABOVE, orthographic plan view, looking straight DOWN along the vertical axis. NOT isometric, NOT three-quarter, NOT side-on, no horizon, no visible vertical side faces. See only tops of heads, shoulders, machinery. Flat 2D arena sprite. No foreshortened front-facing portrait. Canvas square at least 1024px, genuinely transparent background, no ground shadow, no scenery or labels. Palette #0E1020 #171A31 #22264A #07080F #9A9CC0 #F2F2FA plus specified accent. Strong broad readable shapes, restrained detail for small sprites. Lighting consistently upper left. No text, letters, digits, logos, watermarks, faces with eyes, chibi, cute toy shapes, stickers or franchise resemblance. Original decorative art, not a scientific diagram.

Use case: identity-preserve. Input image 1 is the IDLE question terminal EDIT TARGET. Keep exactly same camera, silhouette, device footprint, panel geometry, three pads and materials. Change ONLY screen to a strong violet #6E5BFF activated surface with a pale central diamond and two broad geometric scan brackets, light the three touch pads violet and outer light strip. Soft confined active glow inside screen, no large external halo. No question mark, words, numbers or labels. Pure overhead plan view, transparent outside device, identical framing to idle.
```

### Arena authored tile briefs and sources

Tool: original SVG drawing commands in `art/review/arena/build-assets.py`, rasterised with CairoSVG; model: none. Date: 2026-11-17 (Australia/Sydney). The native source is an original geometric facility surface system, using the locked dark palette, angular cel-shaded top planes, hard outlines and restrained highlights. No perspective, symbols, text, numbers or logos are drawn. No generative prompt applies. Each SVG is 48 × 48 viewBox units, with a 1152px PNG master and direct 48px lossless WebP export.

#### Arena authored tile: floor-plain

- Authoring brief: Quiet walkable metal floor; neutral panel with recessed seams.
- Editable source: `art/masters/arena/tiles/floor-plain.svg`.
- PNG master: `art/masters/arena/tiles/floor-plain.png`.
- Delivery: `public/art/arena/tiles/floor-plain.webp`.

#### Arena authored tile: floor-vent

- Authoring brief: Walkable ventilation-grille floor variant; same edge profile as plain.
- Editable source: `art/masters/arena/tiles/floor-vent.svg`.
- PNG master: `art/masters/arena/tiles/floor-vent.png`.
- Delivery: `public/art/arena/tiles/floor-vent.webp`.

#### Arena authored tile: floor-conduit

- Authoring brief: Walkable recessed service-conduit floor variant; same edge profile.
- Editable source: `art/masters/arena/tiles/floor-conduit.svg`.
- PNG master: `art/masters/arena/tiles/floor-conduit.png`.
- Delivery: `public/art/arena/tiles/floor-conduit.webp`.

#### Arena authored tile: wall-straight

- Authoring brief: Solid wall top; canonical north/south ports. Rotate by 90 degrees for east/west.
- Editable source: `art/masters/arena/tiles/wall-straight.svg`.
- PNG master: `art/masters/arena/tiles/wall-straight.png`.
- Delivery: `public/art/arena/tiles/wall-straight.webp`.

#### Arena authored tile: wall-corner

- Authoring brief: Solid wall top; canonical north-to-east elbow. Rotate in 90-degree steps.
- Editable source: `art/masters/arena/tiles/wall-corner.svg`.
- PNG master: `art/masters/arena/tiles/wall-corner.png`.
- Delivery: `public/art/arena/tiles/wall-corner.webp`.

#### Arena authored tile: wall-end

- Authoring brief: Solid wall end; canonical south connection, capped at north. Rotate in 90-degree steps.
- Editable source: `art/masters/arena/tiles/wall-end.svg`.
- PNG master: `art/masters/arena/tiles/wall-end.png`.
- Delivery: `public/art/arena/tiles/wall-end.webp`.

#### Arena authored tile: doorway

- Authoring brief: Open north/south doorway; west/east wall ports, 24px clear centre passage. Transparent overlay on floor.
- Editable source: `art/masters/arena/tiles/doorway.svg`.
- PNG master: `art/masters/arena/tiles/doorway.png`.
- Delivery: `public/art/arena/tiles/doorway.webp`.

#### Arena authored tile: hazard-floor

- Authoring brief: Danger floor, red diagonal stripes and pale perimeter; render damage rules in code.
- Editable source: `art/masters/arena/tiles/hazard-floor.svg`.
- PNG master: `art/masters/arena/tiles/hazard-floor.png`.
- Delivery: `public/art/arena/tiles/hazard-floor.webp`.

#### Arena authored tile: team-base-blue

- Authoring brief: Blue team spawn/base floor pad, one 48px tile; repeat for larger base zones.
- Editable source: `art/masters/arena/tiles/team-base-blue.svg`.
- PNG master: `art/masters/arena/tiles/team-base-blue.png`.
- Delivery: `public/art/arena/tiles/team-base-blue.webp`.

#### Arena authored tile: team-base-orange

- Authoring brief: Orange team spawn/base floor pad, one 48px tile; repeat for larger base zones.
- Editable source: `art/masters/arena/tiles/team-base-orange.svg`.
- PNG master: `art/masters/arena/tiles/team-base-orange.png`.
- Delivery: `public/art/arena/tiles/team-base-orange.webp`.

## Reactor Clash arena round 2 (2026-11-18)

The cover shows both teams contesting the hexagonal capture reactor. The leftmost 720px of the 1600 × 900 export are reserved for page copy. The final-minute Reactor Prime sprite uses the Chemistry minion’s orange vessel, four angular legs and crystal lattice.

Date for all assets is **18 November 2026 (Australia/Sydney)**. The built-in `image_gen.imagegen` tool generated the PNG masters in locked Style 1. The underlying model was not exposed. Exact prompts, ordered references and source hashes are in [the generation manifest](../art/review/arena-round2/manifest.json), including the first passes for the cover and boss.

The blue walk atlas establishes four poses in row-major order. The orange atlas uses the blue atlas as its pose and placement reference. Play frames 1 → 2 → 3 → 4 in a loop, with north as the default heading and a centre anchor at (0.5, 0.5). Contact frames alternate the leading arm and boot. The passing frames bring the boots under the torso. Each answering sprite includes the lit console above the operative, so it can serve as the combined player-and-console visual in that state.

Pillow exports the cover as opaque WebP and uses lossless transparent WebP for the sprites. Walk frames share a fixed crop relative to their atlas cells to preserve the helmet position and shoulder scale. [The review sheet](../art/review/arena-round2-sheet.png) shows the existing idle beside each walk cycle, both answering poses, and Reactor Prime next to the Chemistry minion on 48px tiles.

Rebuild and check the deliveries with `python art/review/arena-round2/build-assets.py`. The script checks master hashes, decoded dimensions, alpha and padding, distinct walk silhouettes, and cover luminance in the text area.

| Delivery | Purpose | Dimensions | Bytes | PNG master |
|---|---|---|---:|---|
| `public/art/keyart/reactor-clash-card.webp` | Home-page Reactor Clash card | 1600 × 900 | 59,428 | `art/masters/keyart/reactor-clash-card.png` |
| `public/art/arena/players/operative-blue-walk-1.webp` | Blue walk frame 1, left contact | 96 × 96 | 5,702 | `art/masters/arena/players/operative-blue-walk-atlas.png` |
| `public/art/arena/players/operative-blue-walk-2.webp` | Blue walk frame 2, passing after left contact | 96 × 96 | 5,652 | `art/masters/arena/players/operative-blue-walk-atlas.png` |
| `public/art/arena/players/operative-blue-walk-3.webp` | Blue walk frame 3, right contact | 96 × 96 | 5,812 | `art/masters/arena/players/operative-blue-walk-atlas.png` |
| `public/art/arena/players/operative-blue-walk-4.webp` | Blue walk frame 4, passing after right contact | 96 × 96 | 5,676 | `art/masters/arena/players/operative-blue-walk-atlas.png` |
| `public/art/arena/players/operative-blue-answering.webp` | Blue operative answering at lit terminal | 96 × 96 | 7,704 | `art/masters/arena/players/operative-blue-answering.png` |
| `public/art/arena/players/operative-orange-walk-1.webp` | Orange walk frame 1, left contact | 96 × 96 | 5,760 | `art/masters/arena/players/operative-orange-walk-atlas.png` |
| `public/art/arena/players/operative-orange-walk-2.webp` | Orange walk frame 2, passing after left contact | 96 × 96 | 5,698 | `art/masters/arena/players/operative-orange-walk-atlas.png` |
| `public/art/arena/players/operative-orange-walk-3.webp` | Orange walk frame 3, right contact | 96 × 96 | 5,942 | `art/masters/arena/players/operative-orange-walk-atlas.png` |
| `public/art/arena/players/operative-orange-walk-4.webp` | Orange walk frame 4, passing after right contact | 96 × 96 | 5,748 | `art/masters/arena/players/operative-orange-walk-atlas.png` |
| `public/art/arena/players/operative-orange-answering.webp` | Orange operative answering at lit terminal | 96 × 96 | 7,874 | `art/masters/arena/players/operative-orange-answering.png` |
| `public/art/arena/boss/chemistry-boss-topdown.webp` | Final-minute Reactor Prime boss | 192 × 192 | 37,330 | `art/masters/arena/boss/chemistry-boss-topdown.png` |

## Reactor Clash arena round 3 (2026-11-18)

Five north-facing boss sprites for subject-themed matches. Each was generated with built-in `image_gen.imagegen` on 18 November 2026 (Australia/Sydney). The underlying image model and version are undisclosed. The first input supplies the overhead style and the second supplies the creature design. Each lossless transparent 192 × 192 WebP fits within the existing Chemistry boss footprint on the 48px arena grid. The matching arena minions appear beneath the bosses on [the review sheet](../art/review/arena-round3-sheet.png).

### Biology

- Master: `art/masters/arena/boss/biology-boss-topdown.png`.
- Delivery: `public/art/arena/boss/biology-boss-topdown.webp` (27,650 bytes).
- References in order: `public/art/arena/boss/chemistry-boss-topdown.webp`, `public/art/bosses/biology-boss-idle.webp`.
- Prompt:

```text
Stylised hero game art for a mature teen audience (16-18). Cel-shaded, crisp dark outlines, sharp angular silhouette, deep navy/charcoal forms with a single glowing #1FB070 accent, light painterly texture, dramatic rim light, readable at card size. Original design. Reference 1 supplies CAMERA, lighting, scale, and outline weight only. Reference 2 is the exact biology boss DESIGN to reinterpret viewed from directly above, orthographic camera pointing vertically down, facing north. Preserve the idle's body plan, appendages, palette and signature motif. Green translucent spore sacs, a helix inside a faceted membrane, three swept-back locomotor tendrils; front tip points north and sacs sit to rear. Match the style reference's clean cel planes, upper-left highlights, dark contours and large boss weight on a 48px tile grid. One complete sprite isolated with genuine alpha on a square canvas, centered with 6–10% clear padding. No tilt, horizon, ground shadow, floor, chemistry parts or orange secondary accents, letters or UI.
```

### Physics

- Master: `art/masters/arena/boss/physics-boss-topdown.png`.
- Delivery: `public/art/arena/boss/physics-boss-topdown.webp` (35,398 bytes).
- References in order: `public/art/arena/boss/chemistry-boss-topdown.webp`, `public/art/bosses/physics-boss-idle.webp`.
- Prompt:

```text
Stylised hero game art for a mature teen audience (16-18). Cel-shaded, crisp dark outlines, sharp angular silhouette, deep navy/charcoal forms with a single glowing #2F7BEA accent, light painterly texture, dramatic rim light, readable at card size. Original design. Reference 1 supplies CAMERA, lighting, scale, and outline weight only. Reference 2 is the exact physics boss DESIGN to reinterpret viewed from directly above, orthographic camera pointing vertically down, facing north. Preserve the idle's body plan, appendages, palette and signature motif. Heavy toroidal core with truly open centre, blue coil bands, two crescent field vanes and three orbiting charges; strongest axis aligned north. Match the style reference's clean cel planes, upper-left highlights, dark contours and large boss weight on a 48px tile grid. One complete sprite isolated with genuine alpha on a square canvas, centered with 6–10% clear padding. No tilt, horizon, ground shadow, floor, chemistry parts or orange secondary accents, letters or UI.
```

### Maths Standard

- Master: `art/masters/arena/boss/maths-standard-boss-topdown.png`.
- Delivery: `public/art/arena/boss/maths-standard-boss-topdown.webp` (24,438 bytes).
- References in order: `public/art/arena/boss/chemistry-boss-topdown.webp`, `public/art/bosses/maths-standard-boss-idle.webp`.
- Prompt:

```text
Stylised hero game art for a mature teen audience (16-18). Cel-shaded, crisp dark outlines, sharp angular silhouette, deep navy/charcoal forms with a single glowing #F2B530 accent, light painterly texture, dramatic rim light, readable at card size. Original design. Reference 1 supplies CAMERA, lighting, scale, and outline weight only. Reference 2 is the exact maths-standard boss DESIGN to reinterpret viewed from directly above, orthographic camera pointing vertically down, facing north. Preserve the idle's body plan, appendages, palette and signature motif. Gold measuring beam horizontal across a triangular brace, two square weighing tray tops holding three blocks on left and six on right. See the top planes of the mechanism, central heavy stepped plinth and triangular north-leading nose. Flatten the supporting hardware in plan view. Match the style reference's clean cel planes, upper-left highlights, dark contours and large boss weight on a 48px tile grid. One complete sprite isolated with genuine alpha on a square canvas, centered with 6–10% clear padding. No tilt, horizon, ground shadow, floor, chemistry parts or orange secondary accents, letters or UI.
```

### Maths Advanced

- Master: `art/masters/arena/boss/maths-advanced-boss-topdown.png`.
- Delivery: `public/art/arena/boss/maths-advanced-boss-topdown.webp` (26,350 bytes).
- References in order: `public/art/arena/boss/chemistry-boss-topdown.webp`, `public/art/bosses/maths-advanced-boss-idle.webp`.
- Prompt:

```text
Stylised hero game art for a mature teen audience (16-18). Cel-shaded, crisp dark outlines, sharp angular silhouette, deep navy/charcoal forms with a single glowing #9B5CFF accent, light painterly texture, dramatic rim light, readable at card size. Original design. Reference 1 supplies CAMERA, lighting, scale, and outline weight only. Reference 2 is the exact maths-advanced boss DESIGN to reinterpret viewed from directly above, orthographic camera pointing vertically down, facing north. Preserve the idle's body plan, appendages, palette and signature motif. Violet nested octahedra seen along vertical axis, four large dark outer diamond facets and one continuous violet ribbon curling around central jewel. One tip toward north. Match the style reference's clean cel planes, upper-left highlights, dark contours and large boss weight on a 48px tile grid. One complete sprite isolated with genuine alpha on a square canvas, centered with 6–10% clear padding. No tilt, horizon, ground shadow, floor, chemistry parts or orange secondary accents, letters or UI.
```

### Maths Extension 1

- Master: `art/masters/arena/boss/maths-extension-1-boss-topdown.png`.
- Delivery: `public/art/arena/boss/maths-extension-1-boss-topdown.webp` (22,612 bytes).
- References in order: `public/art/arena/boss/chemistry-boss-topdown.webp`, `public/art/bosses/maths-extension-1-boss-idle.webp`.
- Prompt:

```text
Stylised hero game art for a mature teen audience (16-18). Cel-shaded, crisp dark outlines, sharp angular silhouette, deep navy/charcoal forms with a single glowing #E8447F accent, light painterly texture, dramatic rim light, readable at card size. Original design. Reference 1 supplies CAMERA, lighting, scale, and outline weight only. Reference 2 is the exact maths-extension-1 boss DESIGN to reinterpret viewed from directly above, orthographic camera pointing vertically down, facing north. Preserve the idle's body plan, appendages, palette and signature motif. Pink solid tetrahedral body with broad armour facets, two recursive branches swept toward rear sides, tail pointing south, north-leading point and pink trajectory seams. Match the style reference's clean cel planes, upper-left highlights, dark contours and large boss weight on a 48px tile grid. One complete sprite isolated with genuine alpha on a square canvas, centered with 6–10% clear padding. No tilt, horizon, ground shadow, floor, chemistry parts or orange secondary accents, letters or UI. Critical camera revision: mount camera on ceiling looking straight down. See a symmetric triangular dorsal roof from directly overhead, like the plan of an angular manta. Arrange left and right branches symmetrically, spreading sideways around rear hips on the same ground plane. Tail extends due south down centreline, nose points due north straight up centreline. Force a dramatically different contour from the angled idle reference. No sidewall or side elevation, no diagonal body pose.
```

### Three-operative costume review

The [roster comparison](../art/review/arena/roster/directions.webp) shows three costume directions for Scout, Engineer and Warden against the approved sunlit courtyard. The blue front and orange rear views show each role's team panels and outline. Generated as concept art using the existing [practice screenshot](../art/review/arena/solar-observatory.webp) as a reference. The approved lineup uses A’s Scout, B’s Engineer and C’s Warden.


### Survey drone

The [survey drone](../public/art/arena/observatory/survey-drone.webp) has four brass rotors and an ivory chassis. Generated with transparency for the sunlit court. The renderer adds the owning team's ring and three hull segments during flight.
