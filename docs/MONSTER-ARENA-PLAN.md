# Monster Arena

Monster Arena is currently a vertical slice of the solo survival game, creature progression and classroom mode. The target is a replayable action game and a deeper creature-collecting game that share a roster. A first catch and evolution show the connection between them.

| Milestone | Built | Playtest check |
| --- | --- | --- |
| Combat | Microscope Lab has a Colony boss with burst and sweeping attacks. Thermal Lab has cycling floor vents and a Kiln Warden that heats two lanes at a time. Keyboard and touch both steer a researcher with an auto-attacking companion. Drifters chase, Skitters telegraph a straight dash and Capsules mark a delayed ground pulse. Players can fire their own short-range Companion Pulse with Space or a touch button. The first cluster approaches from nearby and the opening spawns bring in Skitters after two Drifter groups. | Players can read boss wind-ups, flank Bulwarks, sidestep Needler volleys and interrupt Medics. |
| Questions and upgrades | Two untimed Biology questions freeze combat between waves. Correct answers unlock an upgrade choice. Forked Shot can lead to Piercing Spores, Rapid Cycle to Feedback Loop, and Wide Pulse to Pulse Guard. Solo also offers Capacitor into Emergency Pulse, Lightstep into Slipstream, and Field Magnet into Salvage Shield. A miss shows feedback and offers Field Repair. The solo run draws from the HSC Biology bank and uses curated Specimen Lab questions if the bank is unavailable. | Players choose a first upgrade based on the move it can open in the second break. |
| Capture and training | A post-boss picture question catches Shellback. Three distinct Biology drills unlock its evolution, Bastion. Guests can try the full roster loop during their visit. Signed-in players save progress to their account. | Shellback rewards fighting up close. Bastion turns a blocked hit into a damaging shockwave. Both can join signed-in, unranked Campaign battles with different abilities. |
| Classroom | The teacher chooses Biology Reproduction or Chemistry Equilibrium, either arena and Quick or Full. Settings lock at start. Guests join by code or link, can resume in the same tab after refreshing, and their results send automatically. | Trial on school laptops and phones. Time the round, see whether students want to play again, and check the scoreboard after a student reconnects. |

Solo players can choose either arena and a Quick or Full run. Quick runs keep both question breaks and the boss while shortening each wave. Simulation clears take about 1–2 minutes of combat in Quick and roughly four minutes in Full. The teacher can choose either format for the whole classroom. Start by testing the solo controls, then run a hosted pilot before adjusting difficulty, pacing or roster size. The specimen questions reuse the existing lesson-video illustrations. Both arenas use original illustrated floors and multi-frame scout, companion, enemy and boss sheets. Vents and attack cues draw above those illustrations. Solo players choose from seven weapons and three difficulty levels. In addition to the four original weapons, Cryo Mortar slows crowds, Gyro Disc hits on both legs of its flight, and Proximity Mines reward leading enemies through the arena. Dash uses Shift or the touch button and avoids damage during the movement. Green Repair cells heal, and blue Charge cells shorten both ability cooldowns. The later waves add Needler volleys, Medic healing and Ram landings. Expert mixes Sentries into the Bulwark waves.

## Work before a wider release

| Order | Work | What we need to see |
| --- | --- | --- |
| 1. Prove the first arena | Put the branch on staging. Run a complete playtest on a school laptop and a phone. Play the new Companion Pulse opening and tune spawn pacing, damage, touch controls and attack cues. | First-time players fire a pulse at the opening cluster, tell what hit them and choose to run again. |
| 2. Give runs different builds | Compare replay choices across two maps, seven weapons and six upgrade paths. Compare the two teacher-selected question sets in a staged classroom round. | A different upgrade path or arena changes how the same companion plays. |
| 3. Build out the creature game | Add habitats with different encounters and a small original roster with distinct moves and evolutions. Make a catch useful in a dedicated tactical battle format, with move choice and counters. Fill the habitat with a short discovery route before expanding the map. | Players can explain which creature they want to catch next and what it does for their team. |
| 4. Establish a shared art direction | Check the first illustrated floors and sprite atlases at phone scale. Add dedicated hurt and evolution frames, richer weapon effects and sound. Continue using the lesson-video art for specimen screens. | Players can recognise threats and companions at phone scale and identify them by silhouette and motion. |
| 5. Run a classroom pilot | Test a whole class on staging. Measure time to join, time to finish, how many results arrive and how many students replay. Exercise reconnects, poor Wi-Fi and teacher room controls. | The room runs within a lesson slot and recovers from ordinary interruptions. |

Keep the roster, arenas and question sets small until the first class pilot gives us a clear balance target.

## Release checks

- Apply the roster, classroom and room-settings migrations in order in the staging Supabase environment. They follow the verified Specimen Lab answer-key migration.
- Test capture and evolution across a signed-in reload, then equip each unlocked companion in Campaign.
- Open a Quick Thermal room with Chemistry questions and join from a second device using the invite link. Confirm both screens show the same settings before start. Refresh a guest tab during combat and after selecting an answer. Check that the result reaches the scoreboard after a dropped connection and that reloading the teacher tab restores the table.
- Classroom combat runs in each browser. The teacher's table uses player-reported combat results for the classroom round. Durable creature progression is awarded for verified answers and uses a separate roster.
