# Phase 0 — Real-Harness Vertical Slice

> **Goal:** Prove the core architecture works end-to-end with **one real native harness** and **one persistent daemon** before writing a single line of visual polish or optional modules.
> **Target effort:** Reachable in a single focused agent session.

---

`7420` and `~/.build` are the defaults. Use `project.port` and `project.stateDir` from `.recipe/lock.yaml` when they're set, everywhere this recipe names either one.

---

## Scope

Build strictly the minimum working spine:

1. **Persistent Daemon (`daemon/`):**
   - Binds to `127.0.0.1:7420` with auto-generated `0600` bearer token (`~/.build/auth.token`).
   - Implements `GET /health`, `POST /api/sessions`, `GET /api/sessions`, `GET /api/sessions/{id}`, `POST /api/sessions/{id}/turns`, `POST /api/sessions/{id}/cancel`, and `/ws`.
   - Persists sessions atomically to `~/.build/state.json` (or SQLite) with defensive empty-array JSON serialization (`[]`, never `null`).
   - Wires **only the user's primary harness** from `.recipe/lock.yaml` using its real stateful native protocol (probe the installed CLI first per `modules/harness-<primary>/SPEC.md`).
2. **Minimal UI Shell (`src/` + optional `src-tauri/`):**
   - Connects to `/ws` with bearer auth, lists sessions, creates a new session in `defaultWorkspaceRoot`, sends a prompt, renders live streaming `thinking` + `assistant` + `tool` output, and exposes a Stop/Cancel button.
   - As a browser page instead of a desktop window, sign in with a one-time link ([section 4 of the architecture](../spec/architecture.md#4-security--trust-boundaries)).
   - No drawers, no mods, no themes, no plugins yet.
3. **Acceptance Runner:**
   - Add a lightweight test script/suite in the user's repo that verifies the P0 scenarios in `acceptance/scenarios.yaml` against both synthetic fixtures (`acceptance/fixtures/`) and a real local harness turn.

---

## Exit Gate (Must All Pass Before Phase 1)

Verify every P0 scenario in `acceptance/scenarios.yaml`:

- [ ] `AC-P0-01`: Daemon boots on `127.0.0.1:7420`, rejects unauthenticated requests (`401`), and answers `GET /health` (`200`).
- [ ] `AC-P0-02`: Creating a session and sending a prompt invokes the real native harness CLI (not a mock, not `-p` loop) and streams normalized `thinking`/`assistant`/`tool` events over `/ws`.
- [ ] `AC-P0-03`: **Durability proof:** Start a multi-second prompt, close/refresh the UI completely while the turn is `running`, reopen the UI, and observe the same turn continuing or completed with zero lost text.
- [ ] `AC-P0-04`: Explicit `POST /api/sessions/{id}/cancel` stops an active turn and transitions session status cleanly to `idle`/`done`.
- [ ] `AC-P0-05` (browser page only): A one-time link signs the page in, works once, and the daemon token never reaches the page.

Update `.recipe/lock.yaml` (`phases.P0: passed`) before starting Phase 1.

If the lock has `craft-panels`, build the craft's first panel now, before Phase 1 ([section 1](../modules/craft-panels/SPEC.md) says what it needs). Then stop and let the person use it. This is a good place to end the first session. Leave `P1`, `P2` and `P3` as `pending`, not `skipped`, so a later session knows there's more to pick up.
