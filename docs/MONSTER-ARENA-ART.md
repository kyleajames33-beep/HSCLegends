# Monster Arena art

The visual direction is a sunny Australian field station with warm paper grain, ink-blue outlines and soft cel shading. The scout wears a yellow bucket hat. Creatures use simple silhouettes inspired by leaves, flowers, seeds and animals, with distinct colours and forms for different combat roles.

The WebP runtime assets live in `public/monster-arena/`. Floors are 1260 × 900. Sprite atlases have four equal columns and transparent alpha.

| Asset | Subject or row order |
| --- | --- |
| microscope.webp | Pale cream biology lab with mint optical rings and specimen benches |
| thermal.webp | Apricot kiln courtyard with pottery and mosaic borders |
| tidal.webp | Mint and sky-blue pond greenhouse with two horizontal currents |
| companions.webp | Scout, Sporeling, Shellback, Bastion |
| enemies.webp | Drifter, Skitter, Capsule, Sentry |
| heavyweights.webp | Bulwark, Colony, Kiln Warden |
| reinforcements.webp | Needler, Medic, Ram |
| tidal-sprites.webp | Tideback, Skimmer |

## In-game composition

Keep the centre of each floor open and low contrast. Place environment details around the rim. The greenhouse's shallow bands sit near 31% and 67.5% of the canvas height. The renderer draws current arrows, vents, field-trial pads and attack warnings on top. Dark outlines keep cues legible at phone scale.

The sprites face right from a slightly overhead angle and flip in the renderer. Boss rows progress through idle, a weight shift, a wind-up and a release. Other rows use a four-frame motion cycle. Keep each pose entirely inside its grid cell, with the feet or swim level in the same place to avoid a jump during animation.

## Character briefs

- The scout is a small human explorer with dark curls, a yellow bucket hat, blue shirt, plum shorts and a coral satchel.
- Sporeling is a peach mushroom puppy. Shellback is a blue spiral snail. Bastion is a golden bee with lilac wings.
- Drifter is a green leaf-topped seed. Skitter is an angular gold paper cricket. Capsule is a purple flowering seedpod. Sentry is a blue one-eyed fern pod.
- Bulwark is a squat terracotta echidna with protective leaf plates. Colony is a big green creature with cream flowers and exposed roots. Kiln Warden is an apricot clay creature with a glowing belly.
- Needler is a pointed pink moth. Medic is a mint bush jelly with a blue droplet. Ram is a purple-and-gold horned caterpillar.
- Tideback is a broad freshwater turtle with a pink waterlily on its shell. Skimmer is a lilac and aqua pond insect with lily-pad wing markings.
