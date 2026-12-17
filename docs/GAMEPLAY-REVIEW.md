# HSC Legends gameplay review

## Campaign rescue trails · 17 December 2026

From Campaign, choose a subject and module or start the guest Heredity battle. Rescue the crew opens an optional route before the fight. The direct battle still starts with two energy. Both paths use the same underlying questions and grading. The clear timer includes exploration when chosen.

Each subject has an initial trail and a Rift. Stones disappear when vacated. The red wave advances after every move or wait. The preview shows where the next wave lands without spending a turn. The gate accepts either ally or both. Kit grants one piercing boost and Mara grants one ward. Perfect dodges take precedence for one turn and leave unused assists available. Win with both to open that subject’s Rift. This is a device-local challenge unlock shared by anyone using the same browser profile. It grants no account entitlement.

### Repeatable checks

- On Biology, from the bottom centre, move left twice, up twice, right four times, up, left, up, left. Check both allies are present. Undo the last jump, then return to the gate.
- Take Kit alone by going up twice from the centre after reaching Kit and returning to the middle row. Check that Mara cannot be called. Test a red landing and a broken stone.
- In combat, toggle an ally and compare damage forecasts. Cancel aim or open a recharge without consuming the assist. Commit the strike, replay and confirm the ally cannot be used again. Check a wrong answer adds no energy and replay never records another attempt.
- Win with both allies, reload on the same device, then try the Rift. Check direct battle stays available with no assists. Test keyboard, touch, reduced motion, muted audio, small portrait and short landscape layouts.
- The offline trail tests enumerate legal paths for all six subjects on both difficulties and check that each ally can be rescued independently or together. Test authenticated flows with synthetic data. Keep the known classroom receipt regression visible.

## Campaign Armoury · 17 December 2026

Open Armoury on the briefing screen before choosing the trail or direct fight. Equipment is fixed for that attempt. Each weapon has a two-turn technique. Try these against the Biology boss at 100 HP, with no streak or other bonus.

| Weapon | First move | Next move | Second hit against Iron shell |
| --- | --- | --- | --- |
| Sun sabre | Dash slash on the arm | Dash slash on the core | Crosscut deals 22 |
| Storm bow | Dash slash | Arc volley on the core | Thunderhead deals 45 and raises the incoming attack from 12 to 16 |
| Forge hammer | Brace | Dash slash on the core | Fault line deals 32 |

A recharge or cancelled aim keeps the setup. A different committed move replaces it. A finishing blow never triggers retaliation. Check that the preview agrees with the report when skipping the dodge, and replay never deals a second hit.

Land a technique, get at least two first-pass answers right and win that battle to open Fury and Shelter. Fury adds six power and six incoming damage on the combo turn. Shelter trades four power for eight defence. The choice and unlocks are per subject and browser profile. Practice is separate from stage gear. Neither grants currency. Clearing local storage removes both.

The results screen suggests the next module in syllabus order where available. The guest Heredity starter leads to Genetic Change. Module banks need connectivity. Practice still skips attempt and reward writes. In a synthetic signed-in run, verify correct stage advancement, one reward, one loot roll and one clear per win even on replay.

## Campaign chapter map and second phase · 17 December 2026

Open Chapter map before entering a fight. Select a starting lesson and confirm. Recharges follow the ordered sample from there and wrap to earlier lessons. Missing lesson IDs use topic labels. The Heredity starter has four pairs. Winning ends combat independently of how much of the sample was attempted.

On Results, open Chapter map again. Each stop shows first-pass attempts and correct answers. Camp review offers missed and unseen items with explanations after a win or loss. The review is optional, ungraded and local to this battle. It does not call attempt, energy or reward handlers. Leaving the battle ends this review.

The first time a hit leaves the boss alive at half health or below, choose a tactic before advancing. Break armour removes all armour but adds six incoming damage and uses two mirrored waves. Drain power removes the extra damage, gives the boss at least ten armour and adds a final echo that forces a sidestep after a clean dodge. Replay preserves the selection. A perfect dodge can still grant a separate boost.

### Repeatable checks

- In guest practice, start at Dominance. Equip Storm bow, strike with Dash slash, take the hit and recharge. Miss one item and answer one correctly. Arc volley triggers Thunderhead. Skip the dodge and compare the two Overload forecasts at 41 boss HP. Check 40 incoming over two waves versus 34 over five, before defence. Replay, advance and Brace. For Drain power, dodge left, right, left, left, right. Expect five damage.
- Win after six attempts and check that one miss plus two unseen items appear for review. Finish review and reopen the map. The first-pass score must still be 5/6. In synthetic signed-in play, use unordered lesson IDs 10, 2, 5, 3, 9, 7 and start at 7. Check the first four are 7, 9, 10, 2 and review gives 3, 5. Confirm exactly four attempts, one defeat, one loot roll and one clear.
- Local synthetic runs covered 320×568, 390×780, 844×390 and 1120×840, with normal and reduced motion. The narrow report was tightened after inspection. Use /tmp/journey.py when retained, or the steps above. The offline tests cover every subject and both mirrored cycles. The known uncached classroom receipt regression from 394de4f remains open.

## Campaign fighter progression and Nemesis · 17 December 2026

Open Fighter beside Armoury before the trail or battle. The first two unlocks work in either order. A qualifying win requires two different questions correct on their first attempt. Activate your equipped skill once on a turn you choose. You can change your mind before committing the action. A cancelled aim, recharge or replay cannot consume an extra charge.

| Victory | Skill | Next rematch |
| --- | --- | --- |
| Break armour in phase two and win | Solar flare adds 10 power and ignores armour | Thorns add 12 to the reply after a core hit on odd turns |
| Drain power in phase two and win | Tide shield blocks up to 16 | Mirror reduces core power by 12 on odd turns |
| Win the twin-form Nemesis after both skills | Total eclipse adds 8 power and blocks up to 10 | Both counters remain available |

Nemesis is optional. Turn it on in Fighter, then Equip. The last qualifying tactic determines which counter opens the fight. With both skills earned the boss alternates counters every turn. The arm bypasses either one. The crown changes colour and the command panel identifies the threat in text. Normal fights remain available.

Chapter map now shows module battle wins, visited lesson stops and a shortcut to the first unvisited stop in this sample. A visit means at least one answer there or advancing through a camp review item. Untagged module questions receive no permanent stamp. Victory marks a battle win independently of academic completion. The map, fighter skills and boss memory are device-local, separated by fighter, subject and practice/stage. Shared browsers share these milestones. They carry no question text, answers, account identifiers or grades. Browser storage removal resets them. Existing gear and trail keys are untouched.

### Repeatable checks

- Guest Biology with Storm bow. Slash, take the hit, recharge twice, Arc volley, take the hit, choose Break armour. Recharge twice and finish with Supernova. Verify rank 2 after reload, a Heredity win and a shortcut to Dominance. Enable Nemesis. Core should risk 28 and arm 4 on the opening turn. Toggle Solar flare, cancel aim, recharge and back out. Verify 24 damage, spend it, replay and check it stays spent.
- Win with Drain power to reach rank 3. Enable Nemesis with Tide shield. Verify a Mirror opening, then Thorns and another Mirror. Win the alternating fight to reach rank 4. Check Total eclipse against the opening threat and compare arm and core. Run /tmp/hero.py when retained. Also check fresh storage and the separate signed-in sample with /tmp/journey.py.
- Verified the full three-win path through rank 4 at 320×568, 390×780, 844×390 and 1120×840. A signed-in synthetic 48-lesson sample at 320×568 and 844×390 started at 48, wrapped to 1 and offered lesson 2 after reload. Check /tmp/longmap.py if available.
- Blackout baseline before this pass ran all nine day and nine night scripts successfully on 390×780. Heist used the same path both times. No changes to Blackout in this pass.

## Campaign Light relay and Biology chapters · 17 December 2026

In a chapter briefing, choose Light relay instead of the crew trail or direct entry. All subjects use module-indexed puzzles, with ten layouts in total. Route the C5 beam to one exit, then commit to a battle. Changing the beam, requesting a hint, undoing a move and resetting have no grading or reward effects. The clear clock includes the puzzle. Coupled mirrors turn together in modules 4, 7, 8, 9 and 10.

- Sun adds nine power on core attacks. A core reply risks five more damage before dodge. An interrupted or defeated boss cannot retaliate.
- Moon adds six power and blocks up to four more damage on arm strikes. Brace does not gain attack power.
- Win with each exit to unlock Prism in this chapter. Subsequent relay fights get both effects on their respective targets. The chosen exit still determines the ending. Wins use the existing device-local fighter, subject, module and practice or stage scope. They are shared by accounts on that device. No server rewards were added.

Biology has eight separate openings, turning points, environments and pairs of relay endings. They reuse existing illustrations. The Monarch is still the same character throughout. Other subjects have the relay but still share a setting and story across their own chapters.

### Repeatable checks

- In guest Heredity choose Storm bow, Light relay, then C4 and D3. Fight with Sun. Expect the opening core slash to deal 23 with 21 incoming and the subsequent core Arc volley to deal 54. Win, retry, then choose C4 and D4 for Moon. Arm slash deals 14 with no damage taken on the opening turn. Win, reload and solve either route to see Prism.
- Verify a hint suggests one move and does not change the mirrors. Check keyboard activation and undo, reset, optional cues, reduced motion and landscape. The offline tests enumerate reachable states for both exits. The local synthetic browser runs in /tmp/relay.py and /tmp/episode.py, when retained, cover both wins, Prism, all eight Biology maps with keyboard hints, and a signed-in Heredity victory, replay and Genetic Change transition with one defeat, loot roll and clear. No production accounts or data are required.
- Build, changed-file lint, 252 offline tests and four database tests passed. Two regression cases passed and the known uncached classroom rejoin receipt case failed. Screenshots checked at 320×568, 390×780 and 844×390. Larger browser runs included 1120×840.

## Monarch attacks and Scout · 17 December 2026

The eight Biology chapters now have separate three-turn attack cycles. Heredity keeps the original starter sequence. Module 2 opens with armour, Module 7 opens with a charged attack, and Module 8 has consecutive charged turns. Other subjects retain their established patterns. Scout is available to everyone before committing a move and shows base threats for this turn and the next two, assuming no phase change. The actual damage preview includes gear, target, skills and relay effects.

- From Practise a different Biology module choose Infectious Disease, enter directly and open Scout. Check High tide is charged. Close with Escape or Return to battle. Two energy should remain and keyboard focus should return to Scout. Two correct answers and Supernova should cancel the attack. In Genetic Change, try an arm strike against Silver bark or pierce it with Arc volley.
- Local synthetic /tmp/scout.py replayed all eight openers at 320×568, 390×780 and 844×390, checked focus restoration, exercised the dodge scenes and interrupted High tide. Relay, signed-in reward, gear, trail and rank replays included 1120×840. Offline checks enumerate every attack, mirror cycle and phase for a safe route and verify forecast damage. Build and changed-file lint passed, 253 offline and four database tests passed, and two of three regressions passed. The uncached rejoin receipt still fails.

## Next priorities

1. The Biology arc has distinct episodes and moves, but persistent story consequences stop at the chapter boundary. Follow up on multi-chapter consequences and fighter variety. Chemistry, Physics and Maths still repeat their subject stories. Check loadout balance, screen readers and physical phones.
2. For Blackout, start with alternate Heist layouts and different night routes. Replay day and night with fresh starts, repeat wins, losses, recovery and sound checks. For Flight and Eclipse, expand replay options after reviewing existing objectives and control modes.
3. Test competitive and classroom play with synthetic clients, including reconnects. The 394de4f uncached classroom receipt regression remains open.
4. Finish with a fresh-start and returning-player review across the catalogue. Record unresolved defects and separate technical evidence from any claims about enjoyment.
