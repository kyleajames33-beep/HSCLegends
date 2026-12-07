# Monster Arena

Monster Arena is currently a vertical slice of the solo survival game, creature progression and classroom mode. The target is a replayable action game and a deeper creature-collecting game that share a roster. A first catch and evolution show the connection between them.

| Milestone | Built | Playtest check |
| --- | --- | --- |
| Combat | Microscope Lab has a Colony boss with burst and sweeping attacks. Thermal Lab has cycling floor vents and a Kiln Warden that heats two lanes at a time. Keyboard and touch both steer a researcher with an auto-attacking companion. Drifters chase, Skitters telegraph a straight dash and Capsules mark a delayed ground pulse. Players can fire their own short-range Companion Pulse with Space or a touch button. The first cluster approaches from nearby and the opening spawns bring in Skitters after two Drifter groups. | Players can read boss wind-ups and dodge both attacks. |
| Questions and upgrades | Two untimed Biology questions freeze combat between waves. Correct answers unlock an upgrade choice. Forked Shot can lead to Piercing Spores, Rapid Cycle to Feedback Loop, and Wide Pulse to Pulse Guard. A miss shows feedback and offers Field Repair. The solo run draws from the HSC Biology bank and uses curated Specimen Lab questions if the bank is unavailable. | Players choose a first upgrade based on the move it can open in the second break. |
| Capture and training | A post-boss picture question catches Shellback. Three distinct Biology drills unlock its evolution, Bastion. Guests can try the full roster loop during their visit. Signed-in players save progress to their account. | Shellback rewards fighting up close. Bastion turns a blocked hit into a damaging shockwave. Both can join signed-in, unranked Campaign battles with different abilities. |
| Classroom | A signed-in teacher opens a room. Guests join by code, start together with Sporeling and answer the same questions. Each player sends their result to the teacher's class table. | Trial on school laptops and phones. Time the full round, see whether students want to play a second run and check that the host receives every submitted result. |

Solo players can choose either arena and a Quick or Full run. Quick runs keep both question breaks and the boss while shortening each wave. Simulation clears take about 1–2 minutes of combat in Quick and roughly four minutes in Full. Classroom uses the Full Microscope Lab format. Start by testing the solo controls, then run a hosted pilot before adjusting difficulty, pacing or roster size. The specimen questions reuse the existing lesson-video illustrations. The two arenas reuse the Biology and Chemistry boss sprites and the robot scout, with the floors, vents and companion attacks drawn in the game.

## Work before a wider release

| Order | Work | What we need to see |
| --- | --- | --- |
| 1. Prove the first arena | Put the branch on staging. Run a complete playtest on a school laptop and a phone. Play the new Companion Pulse opening and tune spawn pacing, damage, touch controls and attack cues. | First-time players fire a pulse at the opening cluster, tell what hit them and choose to run again. |
| 2. Give runs different builds | Compare replay choices across two maps and three upgrade paths. Add teacher-selected question sets for classroom rounds. | A different upgrade path or arena changes how the same companion plays. |
| 3. Build out the creature game | Add habitats with different encounters and a small original roster with distinct moves and evolutions. Make a catch useful in a dedicated tactical battle format, with move choice and counters. Fill the habitat with a short discovery route before expanding the map. | Players can explain which creature they want to catch next and what it does for their team. |
| 4. Establish a shared art direction | Build stage art with a readable floor, foreground obstacles and a distinctive silhouette for every creature. Create idle, attack, hurt and evolution poses. Use lesson-video art for the specimen screens and lab props. Add sound and restrained hit feedback. | Players can recognise threats and companions at phone scale and identify them by silhouette and motion. |
| 5. Run a classroom pilot | Test a whole class on staging. Measure time to join, time to finish, how many results arrive and how many students replay. Exercise reconnects, poor Wi-Fi and teacher room controls. | The room runs within a lesson slot and recovers from ordinary interruptions. |

Keep the roster, arenas and question sets small until the first class pilot gives us a clear balance target.

## Release checks

- Apply the roster migration before the classroom migration in a staging Supabase environment. Both follow the existing verified Specimen Lab answer-key migration.
- Test capture and evolution across a signed-in reload, then equip each unlocked companion in Campaign.
- Open a classroom room as a teacher and join from a second device. Start the round, finish it, send a result and check the teacher's table. Refresh a guest tab in the lobby and confirm it rejoins with the same nickname.
- Classroom combat runs in each browser. The teacher's table uses player-reported combat results for the classroom round. Durable creature progression is awarded for verified answers and uses a separate roster.
