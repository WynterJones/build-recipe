# Phase 3 — Modular Extensions

> **Goal:** Layer only the optional modules enabled in `.recipe/lock.yaml` cleanly onto the proven P0–P2 core. Never build modules the user did not opt into.

---

## Recommended Assembly Order

Implement enabled modules in dependency order, verifying each module's acceptance checks in `acceptance/scenarios.yaml` before moving to the next:

1. **Additional Native Harnesses (if enabled):**
   - `modules/harness-claude/SPEC.md`
   - `modules/harness-codex/SPEC.md`
   - `modules/harness-antigravity/SPEC.md`
   - `modules/harness-opencode-and-local/SPEC.md`
   - *Verify:* Every enabled harness passes the shared normalized event & approval contract.
2. **Self-Hosting & Live UI Mods (`self-hosting-and-mods`):**
   - `modules/self-hosting-and-mods/SPEC.md`
   - *Verify:* Vite HMR edits reload the UI without dropping a running turn; `scripts/reload-daemon.sh` refuses to swap while `activeTurns > 0`; a test mod in `~/.build/mods/` mounts live and disables cleanly under `Cmd+Alt+Shift+M` safe mode.
3. **Deterministic Handoff & Workflows (`handoff-and-workflows`):**
   - `modules/handoff-and-workflows/SPEC.md`
   - *Verify:* `Cmd+Shift+H` packages exact workspace/branch/diff/transcript context into a linked target session with zero LLM summarization loss; `/btw` runs without disturbing the main session. Build only the modes named in `workflowModes`.
4. **Interactive A2UI & Visual Media (`a2ui-and-media`):**
   - `modules/a2ui-and-media/SPEC.md`
   - *Verify:* Built-in local MCP server renders interactive A2UI cards inline and sends structured user selections back on the next turn; local media attachments render as tappable stacks.
5. **Opt-In Plugins & Personal Companion (`plugins-and-companion`):**
   - `modules/plugins-and-companion/SPEC.md`
   - *Verify:* Slot-based plugin registry defaults all plugins to `off`; toggling a plugin mounts/unmounts cleanly; optional Companion chat & scheduled routines run on native harnesses.
6. **Multi-Machine Tailscale Mesh & Mobile Companion (`remote-and-mobile`):**
   - `modules/remote-and-mobile/SPEC.md`
   - *Verify:* Remote daemon binds loopback + Tailscale IP only, authenticates via bearer pairing, streams turns + remote PTY + remote image uploads cleanly, and notifies a paired client only when notifications are enabled.

7. **Craft Panels (`craft-panels`):**
   - `modules/craft-panels/SPEC.md`
   - *Verify:* The first panel may already be done, right after P0. Build the later ones named in `craftPanels` here, and run the AC-CRAFT checks for each.
8. **Always-On Helper (`always-on-helper`):**
   - `modules/always-on-helper/SPEC.md`
   - *Verify:* The AC-HELPER checks pass on the real install, from the helper's own account, before it gets a job. This one is set up beside the app, and adds no code to it.

---

## Apply the interview choices

For `remote-and-mobile`, run AC-MOD-REMOTE plus only the AC-SCREEN checks named by `screens`. For `handoff-and-workflows`, run AC-MOD-HANDOFF plus the AC-WORKFLOW checks named by `workflowModes`. For `daily-use`, follow [the daily use spec](../modules/daily-use/SPEC.md) after its P2 prerequisites. Run the AC-DAILY checks matching `dailyWorkflows`. For `craft-panels`, run AC-CRAFT-FILES, AC-CRAFT-SAFE and AC-CRAFT-POINT, then the lines for the chosen panels in that craft's check. A scenario with a `when` field applies only to the corresponding selection. Mark other checks skipped. Never claim a physical device was tested from a desktop preview.

## Completion Gate

Once all enabled modules pass their scenarios:
- Update `.recipe/lock.yaml` (`phases.P3: passed`).
- Add a concise `README.md` in the user's new app repository documenting their exact stack, shortcuts, and self-hosting reload command.
- Remind the user they can now open their new studio pointed at its own folder to keep evolving it forever.
