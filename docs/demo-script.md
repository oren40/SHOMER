# Two-minute demo video - recording script

Goal: a 2:00 screen-recording that shows the whole loop in one take - a refunds agent hitting every decision type, a 14-day pilot report, and a tamper-evident evidence chain verified with an external checkpoint sink. No slides, no mockups - every command runs for real.

## Before you record (10 minutes, not recorded)

1. Use a clean working copy and clean runtime dirs so the numbers are predictable:

   ```bash
   npm install
   rm -rf data shomer-checkpoints shomer-keys sink pilot-out
   npm run start          # wait for "Shomer control plane -> ...", then Ctrl+C
   npm run seed:demo -- --agent refunds-prod --days 14
   ```

2. Start the stand-in external sink (leave this terminal running, out of frame or as a small side window):

   ```bash
   npm run sink           # http://localhost:8788, appends to sink/checkpoints.jsonl
   ```

3. Start the control plane with the sink configured:

   ```bash
   SHOMER_CHECKPOINT_SINK_URL=http://localhost:8788/checkpoint npm run start
   ```

   Start it **before** recording - the first-boot admin key printout must never be on screen. Do not show `data/DEV_KEY.txt`.

4. Open the dashboard at `http://localhost:8787` in a second tab. It will ask for the API key; paste it off-camera before recording starts.

5. Recording setup: 1080p (or 1440p) at 30 fps, terminal font at least 16 pt, dark theme, light zoom on the terminal. Close notifications, other tabs, and anything showing your username, tokens, or keys. Verify audio levels with a 5-second test.

## Shot list

| Time | Visual | Voiceover / on-screen text |
|---|---|---|
| 0:00 - 0:12 | Title card: **"Shomer - one decision point for every AI agent action"** + repo URL | "Agents get credentials, budgets and production access - and then we hope the prompt holds. Shomer puts one enforcement point in front of every action." |
| 0:12 - 0:35 | Terminal 1: `python demo/refunds_agent.py`. Scenes scroll as the agent runs. | "This is a support refunds agent. Every tool call asks Shomer first. A $40 refund with an email address gets sanitized - PII redacted before the tool runs." |
| 0:35 - 0:55 | At the `$320 refund -> requires human approval` prompt, type `auto` + Enter. Show `verdict: require_human`, then `demo_operator approved via API`, `approval status: approved`. | "A $320 refund stops. The approval is bound to the exact arguments hash and needs an authenticated approver key - the agent cannot approve itself." |
| 0:55 - 1:15 | Rest of the run: `$5,000 refund -> deny hard_cap_exceeded`; four identical calls -> `deny runaway_loop_detected`; burst notifications -> `deny daily_budget_exhausted`. End on the `SUMMARY` line. | "Five thousand is a hard cap - denied. The same call four times is a runaway loop - denied. And when the daily budget is gone, the agent stops. Every decision is already in the ledger." |
| 1:15 - 1:35 | Terminal 1: `npm run pilot -- --agent refunds-prod --days 14`. Highlight: `chain verification: VALID`, `actions governed`, `blocked`, `human reviews`, `metered spend`, `Per tool`, `Block reasons`. | "Two weeks of history, one command. A cost report, actions governed, block reasons and metered spend - plus an evidence pack as JSON and PDF, with an Ed25519-signed checkpoint." |
| 1:35 - 1:48 | Terminal 1: `curl -s http://localhost:8787/v1/ledger/verify -H "Authorization: Bearer $KEY"` (export `$KEY` from `data/DEV_KEY.txt` off-camera first) and `curl -s http://localhost:8788` side-by-side. Show `"valid":true`, checkpoint seq, `sink` showing received checkpoints. | "The chain verifies in one call, and checkpoints are already exported to an external sink your auditor controls - no trust in the operator required." |
| 1:48 - 2:00 | Cut to dashboard: agents, decisions, kill switch. End card: repo, one-pager, **"Free 14-day observe-only pilot"**. | "Observe first. Enforce when you are ready. Two weeks, one agent, a report your own audit team can verify. Repo and pilot details are in the description." |

## Exact commands used on screen

Use a terminal with the admin key already exported (`export KEY="$(cat data/DEV_KEY.txt)"` or the PowerShell equivalent) so the key never appears while recording.

```bash
# Scene 1 - live agent (type "auto" at the human-approval prompt)
python demo/refunds_agent.py

# Scene 2 - pilot report + evidence pack
npm run pilot -- --agent refunds-prod --days 14
# outputs: pilot-out/pilot-refunds-prod-<date>.md, evidence-*.json, evidence-*.pdf

# Scene 3 - verify chain, checkpoints and sink delivery
curl -s http://localhost:8787/v1/ledger/verify -H "Authorization: Bearer $KEY"
curl -s http://localhost:8787/api/checkpoints -H "Authorization: Bearer $KEY"
curl -s http://localhost:8788
```

Expected results from a clean run:
- Live agent: allow / sanitize / require_human / hard cap / runaway loop / budget exhausted all appear (`SUMMARY` around `allow 20, sanitize 1, deny 11`).
- Pilot report: `chain verification: VALID`, ~425 actions governed, 50 blocked, 75 human reviews, ~$19.8-20 metered, block reasons `runaway_loop_detected`, `hard_cap_exceeded`, `daily_budget_exhausted`.
- `/v1/ledger/verify` returns `"valid": true` with a checkpoint; `/api/checkpoints` returns `export.ok: true`; `http://localhost:8788` reports received checkpoints.

Numbers move by a few percent between runs - do not memorize them in the voiceover, point at the screen instead.

## Reset after recording

Stop the server and sink, then:

```bash
rm -rf data shomer-checkpoints shomer-keys sink pilot-out
```

## Post-production

- Keep it under 2:00; cut any typing pauses (jump cuts are fine).
- Burn in captions or upload a transcript; **do not** use auto-captions alone for the words "Shomer", "Ed25519", "require_human".
- No loud music; no stock footage.
- Pixel-blur terminal usernames/paths if you record outside the repo root.
- Publish to YouTube (unlisted or public) and link it from the README and landing page (`site/index.html`) once available.
- Cut a 20-30 second vertical clip for LinkedIn/X from 0:35-1:15 (the approval + hard-cap + loop section).
