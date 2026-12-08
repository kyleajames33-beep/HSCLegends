# Monster Arena art

The arenas are coastal research facilities illustrated in a graphic-novel style. Use angular silhouettes, hard cel shadows, fine hatching, pale concrete and restrained mineral colours. Rust-red field gear marks the scout. The creatures are stylised around recognisable structures such as seed pods, shell segments and webbed claws. Give attack roles distinct shapes and let the environment's daylight put those shapes in silhouette.

The runtime WebP files are in `public/monster-arena/`. Floors are 1260 × 900. Sprite atlases use four equal columns of square cells with transparent alpha.

| Asset | Subject or row order |
| --- | --- |
| microscope.webp | Pale concrete optics platform, steel specimen benches and glass lenses |
| thermal.webp | Sandstone floor, charcoal kiln equipment and copper pipework |
| tidal.webp | Grey-green glasshouse with two shallow blue-green channels |
| companions.webp | Scout, Sporeling, Shellback, Bastion |
| enemies.webp | Drifter, Skitter, Capsule, Sentry |
| heavyweights.webp | Bulwark, Colony, Kiln Warden |
| reinforcements.webp | Needler, Medic, Ram |
| tidal-sprites.webp | Tideback, Skimmer |
| elites.webp | Lineweaver, Bristleback, Mirrorwing |
| specialists.webp | Burrower, Cinderwing, Tetherjaw |

## In-game composition

Keep the central floor open and low contrast. Put visually dense equipment, vegetation and architectural shadows at the margins. Register the greenhouse channels to the current bands defined in `game.ts`. The renderer draws arrows, vents, field-trial pads and attack warnings above the floor.

Orient creatures to the lower right in three-quarter overhead view. The renderer mirrors each frame for leftward facing and draws a contact shadow at the creature's position. Boss rows are idle, weight shift, wind-up and release. Regular enemies use four-frame movement cycles. Lineweaver and Mirrorwing use the last two cells for their attack poses. Check that moving parts clear the cell edges and that the planted feet land at a similar height. Pack the sheet into even cells without stretching individual creatures.

## Character briefs

- The scout wears a bone-coloured helmet, charcoal visor, rust expedition jacket and dark utility trousers.
- Sporeling has an angular pale fungus hood over an olive quadruped. Shellback is a blue-grey trilobite. Bastion extends Shellback's shell with bronze armour and paired prongs.
- Drifter is a sea-green protist. Skitter is an angular ochre predator. Capsule is a ribbed violet seedpod. Sentry has a narrow blue sensor in a crystalline shell.
- Bulwark wears overlapping brick-coloured armour. Colony is a mineralised organism with branching roots and narrow mouths. Kiln Warden has a broad fired-clay body and a furnace aperture.
- Needler carries a fan of ivory barbs under its wings. Medic's blue sacs hang below a pale carapace. Ram has curled horns and a heavy segmented back.
- Tideback is an estuary turtle with a mineral shell and webbed claws. Skimmer is a long-legged blue pond insect.
- Lineweaver is a copper and moss-green insect with tall spinnerets. Bristleback has a sweep of pale quills over a rust-coloured shell. Mirrorwing folds smoky violet and silver plates together as it reflects shots.

- Burrower has sandstone plates and digging forelimbs. Cinderwing has copper wing cases and an ember stripe. Tetherjaw has a hinged ivory jaw and a segmented indigo tail. The last two frames in each row are the attack wind-up and release.
