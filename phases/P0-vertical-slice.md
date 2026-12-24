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

1. **Copy the look.** Start from the files in [`look/`](../look/), the way [Look and Layout](../spec/design-system.md) says. Don't write the page or its styles from scratch. The plain test page from Part A goes away.
2. **Fill it with their work.** Their color, their name, chats that name themselves, a welcome when it's empty, and permission cards in plain words. Leave out the parts that belong to later phases or to modules they didn't pick.
3. **The craft's first panel,** when the lock has `craft-panels`. It's already laid out in `look/page.html`. [Section 1](../modules/craft-panels/SPEC.md) says what it needs behind it, and section 4 says how it should work.
4. **The desktop app.** Follow [The Desktop App](../spec/desktop-app.md): the window, the installed service, their name and icon, and the app in Applications. Skip this step only when the lock says `web-browser`.
5. **Look at it.** Run the picture check in [Look at It Before They Do](../spec/design-system.md#2-look-at-it-before-they-do) against the installed service. Fix what it lists, open the pictures, compare them with `look/pictures/<craft>.png`, and fix the three things that look worst. Take the pictures again.

**You can't call the app ready before step 5.** If you couldn't take pictures, say you haven't seen it and ask for one. Phase 0 stays open until you've looked.

Then stop, open the app for them and let them use it. This is a good place to end the first session.

---

## Tell Them What's Happening

The build takes a while, and a quiet screen looks broken.

- **Before you start,** list the parts in one short message: the background service, the look and their panel, the window and icon, installing it, then checking it. In test builds on an M2 Pro the whole thing took 8 to 15 minutes, plus any downloads. Say it could be longer on theirs.
- **At each part,** one line on what now works and what's next. Say it in their words, like “Your clips show up now. Next is the window.”
- **Keep each step short.** Write files in separate steps, not one huge command. Before anything that takes over a minute, say so first.

---

## Exit Gate (Must All Pass Before Phase 1)

Verify every P0 scenario in `acceptance/scenarios.yaml`. Make one temporary folder of your own with `mktemp -d` before the first test. Every script, log, picture and made-up project you use for testing goes in it, never loose in `/tmp`, in their work or in the app's state folder:

**Part A**

- [ ] `AC-P0-01`: Daemon boots on `127.0.0.1:7420`, rejects unauthenticated requests (`401`), and answers `GET /health` (`200`).
- [ ] `AC-P0-02`: Creating a session and sending a prompt invokes the real native harness CLI (not a mock, not `-p` loop) and streams normalized `thinking`/`assistant`/`tool` events over `/ws`.
- [ ] `AC-P0-03`: **Durability proof:** Start a multi-second prompt, close/refresh the UI completely while the turn is `running`, reopen the UI, and observe the same turn continuing or completed with zero lost text. It lands on that chat, not on New chat.
- [ ] `AC-P0-04`: Explicit `POST /api/sessions/{id}/cancel` stops an active turn and transitions session status cleanly to `idle`/`done`.
- [ ] `AC-P0-05`: A one-time link signs the page in, works once, and the daemon token never reaches the page.

**Part B**

- [ ] `AC-P0-06` (desktop window only): The app opens from Applications with its own name and icon, and a reply carries on after its window is closed. Opening it again lands on that chat. The window's build folder is gone.
- [ ] `AC-P0-07`: `.recipe/look/report.txt` says `PASS` for the installed app, and you've opened its pictures and compared them with the one for their craft.
- [ ] `AC-P0-08`: Chats name themselves, the empty window welcomes them, and permission cards lead with plain words.
- [ ] The checks for the craft's first panel.

**What you can't click.** An agent usually can't press the red button, use `Cmd+Q` or drag a window, and that doesn't hold the phase open. End the window's own program during a long reply (`pkill -f`, the way [uninstall does it](../spec/desktop-app.md#4-name-icon-and-install)), wait, open the app again and check the reply carried on. That's the promise that matters. Then list those three under `untested` in the lock, and ask the person to try them in your last message.

**Close it out.** These five get forgotten, and the next session relies on them:

1. Commit at the end of Part A, and again when the checks above pass. Commit the pictures and `report.txt` with it, and leave out the compiled check. Without a commit there's no version to go back to.
2. Set `phases.P0` to `passed` in `.recipe/lock.yaml`, in that second commit. If something else is still open, leave it at `in_progress` and tell them what's left. Take each thing off `untested` when they say it worked.
3. Delete the window's build folder, `src-tauri/target`, if the install script hasn't. It's most of a gigabyte. Then run `find . -type d -name target -not -path '*/node_modules/*'` and `du -sh .` in the app's folder. The first finds nothing, and you've put the second in your last message.
4. Delete that one temporary folder, by its full path. Stop anything you started just for testing first. Those two folders are all you delete.
5. Tell them what you checked, what you couldn't, and show them a picture.

If they find something wrong when they try it, set it back to `in_progress`, fix it and take the pictures again.

Do all of that before starting Phase 1. Leave `P1`, `P2` and `P3` as `pending`, not `skipped`, so a later session knows there's more to pick up.
