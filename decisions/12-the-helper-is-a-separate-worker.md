# ADR 12 — The Helper Is a Separate Worker

- **Status:** Accepted (optional module feature)
- **Date:** 2026-12-24

## Context

Some people want an assistant that's awake all night and answers from their phone. OpenClaw and Hermes both do that well. Both also read messages from outside and can run commands, so a bad message can turn into a bad action.

Wiring one into the studio would put that risk next to every project and every signed-in tool.

## Decision

1. **Keep it outside.** The helper is its own program under its own account, on a second computer where possible. The studio doesn't start it, sign it in or share a token with it.
2. **Share one folder.** Jobs go in, results come out. Everything that comes out is treated as text from a stranger.
3. **Limit what it can do before what it's told.** Rules in a prompt can be argued with. A tool it doesn't have can't.
4. **Draft first.** It can't send, spend, delete, publish or change its own settings. Later, one action at a time can move to asking every time, and only after a check proves the block works.
5. **The person can stop it without it.** The off switch and the account pages are written down and tried before the helper gets a job.
6. **It's off unless asked for.** `always_on=later` and `always_on=no` leave the module out.

## Consequences

- It feels slower than the demos. A draft waits until you send it.
- Setup takes longer, because separate accounts are the point.
- We depend on two fast-moving projects. The module links to their docs, gives a date and has checks to run again after an update.
