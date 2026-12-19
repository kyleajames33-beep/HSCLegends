# Campaign reward guard

Status: proposal, 20 December 2026. Not deployed. The SQL is in `campaign-reward-guard.sql`.

## Problem

The live database and the repository differ. Checked read-only on 20 December 2026:

- `campaign_defeat` has been closed to signed-in students since 16 November (migration `20261116090441_revoke_unused_reward_rpc_execute`). Forged wins are blocked, but so are genuine ones. The last recorded Campaign reward was in June.
- `campaign_attack` is still open and trusts the damage the browser sends. It can pay Sparks for an invented win. No page uses it.
- `campaign_loot` is still open and can be repeated without a win, giving unlimited cards and duplicate refunds.

The same migration also closed `credit_coins`, `increment_quest`, `record_daily_quiz` and `record_quick_game`. The app still calls all four, so Sparks from Play, Match, Type and Tycoon, quest progress, daily quizzes and quick games are not being saved. This proposal does not fix those. They need their own server-checked versions. Do not simply restore the old permissions: that reopens the cheating.

## What the guard does

- Wins must be 30 seconds apart, with at most 30 in 24 hours.
- Each win gives one card, claimed within 10 minutes.
- `campaign_attack` is closed.
- Students can record Campaign wins again, through the limited version.
- Reward sizes, stages and card odds stay the same. No app change is needed.

## What it does not do

It does not prove that a battle was won. A student could still claim 30 false wins a day. The full fix is the issued-attempt design on `work/legends-reconcile-20261218-5875c106`. Speed leaderboard times are also still sent by the browser.

The two campaign checks in `tests/regressions` stay red until a fix is deployed.

## Evidence

- Seven database tests pass locally against the repository's campaign migrations.
- A rehearsal passed on HSC Legends Staging on 20 December, inside one transaction that was rolled back. It used the guard's statements, stand-in tables and card function, two made-up learners and a signed-out caller. Afterwards there were no new tables, functions or accounts.
- Not tested: the app itself, real sign-ins, or two requests arriving at the same moment.
- Kyle approved the 30-second and 30-a-day limits on 20 December.

## Before deploying

1. Kyle approves the change to the live database.
2. Run it as a migration, then check one real Campaign win and its card.
