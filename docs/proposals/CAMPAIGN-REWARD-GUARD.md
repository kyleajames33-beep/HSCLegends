# Campaign reward guard

Status: proposal, 20 December 2026. Not deployed. The SQL is in `campaign-reward-guard.sql`.

## Problem

A signed-in student can call `campaign_defeat` repeatedly and collect Sparks without playing. `campaign_loot` can also be repeated without a win, giving unlimited Legend cards and duplicate refunds. `campaign_attack` trusts the damage the browser sends, although no page uses it.

## What the guard does

- Wins must be 30 seconds apart, with at most 30 in 24 hours.
- Each win gives one card, claimed within 10 minutes.
- `campaign_attack` is closed.
- Reward sizes, stages and card odds stay the same. No app change is needed.

## What it does not do

It does not prove that a battle was won. A student could still claim 30 false wins a day. The full fix is the issued-attempt design on `work/legends-reconcile-20261218-5875c106`. Speed leaderboard times are also still sent by the browser.

The two campaign checks in `tests/regressions` stay red until a fix is deployed.

## Before deploying

1. Kyle confirms the 30-second and 30-a-day limits.
2. Compare the live function definitions and grants with the migrations.
3. Rehearse on staging with two signed-in accounts, including a win, its card and a refused repeat.
4. Deploy, then check one real win.
