# ADR 03 — Staged Binary & Atomic Daemon Swap for Safe Self-Hosting

## Status
Accepted (Required for `self-hosting-and-mods`)

## Context
One of Build's defining experiences is **using Build to edit and evolve Build itself**.
Frontend UI changes (`src/**`) hot-reload safely via Vite HMR because the daemon stays alive underneath. Daemon changes (`daemon/**`), however, require recompiling and restarting the very process currently hosting the agent turn.

## Why Naive Restarts Fail
If an agent editing `daemon/**` runs `launchctl kickstart -k` or `pkill buildd` at the end of its turn, it kills its own parent process mid-response — leaving truncated transcripts, unpersisted state, and broken UX.

## Decision
Use a two-step **staged build → guarded atomic swap**:
1. **During an active turn:** The agent compiles and tests into a staged sibling binary (`bin/buildd.next`) and NEVER touches the running `bin/buildd` or OS service.
2. **After the turn finishes:** A reload script (`scripts/reload-daemon.sh`) or `POST /api/daemon/reload` queries `GET /health` and verifies `activeTurns == 0`.
   - If `activeTurns > 0`: refuse (`409 Conflict`) and report which sessions are still busy.
   - If `activeTurns == 0`: atomically rename `bin/buildd.next → bin/buildd`, stop any stray non-supervised daemon PIDs, and restart the OS service (`launchctl kickstart -k` / `systemctl --user restart`).
3. **Zero-loss continuity:** Because `state.json` and each session's native `providerSessionId` are already persisted, the UI WebSocket auto-reconnects in `<200ms` and the next user prompt resumes natively.
