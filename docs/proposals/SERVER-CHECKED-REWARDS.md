# Server-checked rewards

Status: the migration has been on the live database since 20 December 2026, as `20261219231142_server_checked_rewards.sql`. The app change is released with this file.

## Why

Since 16 November the live database has refused four calls the app relied on, because they let a student choose their own reward. Quick games, daily quizzes, quests, and Sparks from Play, Match, Type and Tycoon have not been saving. Those calls stay closed. This replaces them.

## What changes

- **Quests** are counted inside the database from answers, arena joins and duel wins it already records. A question counts once a day.
- **Solo games** send their answers once at the end. The server works out XP, Sparks, streak and boss damage. Reward sizes follow the old formulas.
- The results screen shows the Sparks actually paid.

## New limits

- 500 XP and 250 Sparks a day from solo games. Arena, Campaign and quest rewards are separate.
- A question pays once a day. Replays still work as practice.
- Rounds must be at least 8 seconds apart, or one second per question up to a minute.

## Known gaps

- Type and Match results are judged on the device, so a determined student could claim right answers there. The daily limits cap the gain.
- Correct answers can still be read by the browser before answering, because the question table is public. That is unchanged.
- Wrong Specimen answers no longer count towards the "answer questions" quest. Correct ones count once.
- Rounds played since 16 November were never stored, so they cannot be restored.
- `duel_answers` and `duel_challenges` still let a browser write to them directly. Direct writes do not move quests, but a student could still alter a duel score. That needs its own fix.

## Release order

1. Apply the migration. The current app keeps working and quests start counting.
2. Release the app change. Solo rewards start saving.
3. Play one signed-in round of each game and check the balance.
