# Monster Arena

Monster Arena is a solo survival game and a classroom round. It uses one creature roster for the arena and Campaign so that a catch has a purpose beyond filling a collection.

| Milestone | Built | Playtest check |
| --- | --- | --- |
| Combat | One microscope arena, three waves and a Colony boss with a burst and sweeping attack. Keyboard and touch both steer a researcher with an auto-attacking companion. | Players can read boss wind-ups and dodge both attacks. |
| Questions and upgrades | Two untimed Biology questions freeze combat between waves. Correct answers unlock an upgrade choice. A miss shows feedback and offers Field Repair. The solo run draws from the HSC Biology bank and uses curated Specimen Lab questions if the bank is unavailable. | Players can explain how a wider shot and a faster cycle change the next wave. |
| Capture and training | A post-boss picture question catches Shellback. Three distinct Biology drills unlock its evolution, Bastion. Guests can try the full roster loop during their visit. Signed-in players save progress to their account. | Shellback rewards fighting up close. Bastion turns a blocked hit into a damaging shockwave. Both can join signed-in, unranked Campaign battles with different abilities. |
| Classroom | A signed-in teacher opens a room. Guests join by code, start together with Sporeling and answer the same questions. Each player sends their result to the teacher's class table. | Trial on school laptops and phones. Time the full round, see whether students want to play a second run and check that the host receives every submitted result. |

Combat time is about four minutes in simulation, leaving time for the question breaks in a six-minute classroom slot. Start by testing the solo controls, then run a hosted pilot before adjusting difficulty, pacing or roster size. The specimen questions reuse the existing lesson-video illustrations. The arena uses the Biology boss and robot sprites, with companion attacks drawn in the game.

## Release checks

- Apply the roster migration before the classroom migration in a staging Supabase environment. Both follow the existing verified Specimen Lab answer-key migration.
- Test capture and evolution across a signed-in reload, then equip each unlocked companion in Campaign.
- Open a classroom room as a teacher and join from a second device. Start the round, finish it, send a result and check the teacher's table. Refresh a guest tab in the lobby and confirm it rejoins with the same nickname.
- Classroom combat runs in each browser. The teacher's table uses player-reported combat results for the classroom round. Durable creature progression is awarded for verified answers and uses a separate roster.
