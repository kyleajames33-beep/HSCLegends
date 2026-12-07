# Monster Arena

Build a solo survival run that makes players want to try a different creature next time. Give the roster a second use in Campaign once the creatures feel distinct in the arena.

| Milestone | Scope | Playtest check |
| --- | --- | --- |
| 1. Combat prototype | One microscope arena, a moving researcher with an auto-attacking companion, three enemy waves, one boss, and a restart. Use existing HSC Legends fighter and boss art. | A guest can finish a full run with either keyboard or touch. Players can see where the boss is about to hit and dodge both attacks. |
| 2. Questions and upgrades | Add two untimed HSC Biology questions between waves using the existing question bank and answer UI. A correct answer unlocks a choice of upgrades. A wrong answer shows feedback and grants a basic upgrade. | Students can explain how an upgrade changed their play. Questions pause combat and each break can be resolved once. |
| 3. Capture and training | Add one post-boss specimen encounter, one catchable companion, and one evolution. Use the existing account and specimen answer patterns. Save playable creatures separately from cosmetic cards. | The new creature changes the next run. Capture and evolution survive reload for signed-in players, with no duplicate grants on retry. |
| 4. Classroom test | Tune toward six minutes with questions, check school laptops and phones, and watch students choose whether to replay. Add a teacher-hosted version after tuning the solo run. | A class can start together with equal starting options. Individual combat runs locally and the teacher can see results. |

The starter controls crowds from range. The second creature earns a shield by playing close to enemies. Tie evolution to a short mastery sequence across different questions and give it a different move, not just more health. Use lesson-video props and specimen illustrations for encounter and reward screens where they fit. Prioritise new art for creatures, their attacks and their evolution reveals.

Keep the first prototype guest-playable and keep the simulation independent of Supabase. Once rewards matter, validate progression on the server. Test movement, telegraphs, wave progression, defeat and restart on desktop and a touch viewport. Reuse the roster for Campaign battles before expanding into a full exploration map, trading or PvP.
