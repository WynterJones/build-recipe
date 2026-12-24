# Phase 0 — A Real App, Proved First

> **Goal:** First prove that **one real AI tool** and **one background service** work together and survive a closed window. Then turn that into the app they'll open: a real window, their name and icon, and a look that suits their work.
> **Target effort:** One focused agent session, or two.

---

`7420` and `~/.build` are the defaults. Use `project.port` and `project.stateDir` from `.recipe/lock.yaml` when they're set, everywhere this recipe names either one.

---

Phase 0 has two parts. Part A is plumbing and nobody needs to see it. Part B is the first version you show them. Don't show them Part A as if it were the app.

---

## Part A — Prove It Works

Build strictly the minimum working spine:

1. **Persistent Daemon (`daemon/`):**
   - Binds to `127.0.0.1:7420` with auto-generated `0600` bearer token (`~/.build/auth.token`).
   - Implements `GET /health`, `POST /api/sessions`, `GET /api/sessions`, `GET /api/sessions/{id}`, `POST /api/sessions/{id}/turns`, `POST /api/sessions/{id}/cancel`, `POST /api/sessions/{id}/approvals`, `PATCH /api/sessions/{id}` for the title, and `/ws`.
   - Persists sessions atomically to `~/.build/state.json` (or SQLite) with defensive empty-array JSON serialization (`[]`, never `null`).
   - Wires **only the user's primary harness** from `.recipe/lock.yaml` using its real stateful native protocol (probe the installed CLI first per `modules/harness-<primary>/SPEC.md`).
2. **A plain test page (`src/`):**
   - Connects to `/ws` with bearer auth, lists sessions, creates a new session in `defaultWorkspaceRoot`, sends a prompt, renders live streaming `thinking` + `assistant` + `tool` output, and exposes a Stop/Cancel button.
   - Sign the page in with a one-time link. The desktop window uses the same way in ([section 4 of the architecture](../spec/architecture.md#4-security--trust-boundaries)).
   - No drawers, no mods, no themes, no plugins. How it looks comes in Part B.
3. **Acceptance Runner:**
   - Add a lightweight test script/suite in the user's repo that verifies the P0 scenarios in `acceptance/scenarios.yaml` against both synthetic fixtures (`acceptance/fixtures/`) and a real local harness turn.

---

Run `AC-P0-01` to `AC-P0-05` before Part B. A good-looking window on top of a chat that dies with it is the mistake this order prevents.

---

## Part B — The Version They'll Open

1. **The look.** Build sections 1 and 2 of [Look and Layout](../spec/design-system.md): their color, light and dark, chats that name themselves, a welcome when it's empty, permission cards in plain words, and rendered Markdown. Leave out the parts that belong to later phases or to modules they didn't pick.
2. **The craft's first panel,** when the lock has `craft-panels`. [Section 1](../modules/craft-panels/SPEC.md) says what it needs. It's built in the same look, from the start.
3. **The desktop app.** Follow [The Desktop App](../spec/desktop-app.md): the window, the installed service, their name and icon, and the app in Applications. Skip this step only when the lock says `web-browser`.
4. **Look at it yourself.** Do section 4 of the look spec with real screenshots, fix the three worst things, then look again.

Then stop, open the app for them and let them use it. This is a good place to end the first session.

---

## Exit Gate (Must All Pass Before Phase 1)

Verify every P0 scenario in `acceptance/scenarios.yaml`:

**Part A**

- [ ] `AC-P0-01`: Daemon boots on `127.0.0.1:7420`, rejects unauthenticated requests (`401`), and answers `GET /health` (`200`).
- [ ] `AC-P0-02`: Creating a session and sending a prompt invokes the real native harness CLI (not a mock, not `-p` loop) and streams normalized `thinking`/`assistant`/`tool` events over `/ws`.
- [ ] `AC-P0-03`: **Durability proof:** Start a multi-second prompt, close/refresh the UI completely while the turn is `running`, reopen the UI, and observe the same turn continuing or completed with zero lost text.
- [ ] `AC-P0-04`: Explicit `POST /api/sessions/{id}/cancel` stops an active turn and transitions session status cleanly to `idle`/`done`.
- [ ] `AC-P0-05`: A one-time link signs the page in, works once, and the daemon token never reaches the page.

**Part B**

- [ ] `AC-P0-06` (desktop window only): The app opens from Applications with its own name and icon, and a reply carries on after its window is closed.
- [ ] `AC-P0-07`: Light and dark both look right at two window sizes, and every text color is readable.
- [ ] `AC-P0-08`: Chats name themselves, the empty window welcomes them, and permission cards make sense to someone who doesn't code.
- [ ] The checks for the craft's first panel.

Update `.recipe/lock.yaml` (`phases.P0: passed`) before starting Phase 1. Leave `P1`, `P2` and `P3` as `pending`, not `skipped`, so a later session knows there's more to pick up.
