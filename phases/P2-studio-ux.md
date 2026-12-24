# Phase 2 — Obsidian Studio UX & Live Workbench

> **Goal:** Turn the working, hardened daemon into a calm, ultra-fast, zero-ceremony daily-driver studio following `spec/design-system.md`.

---

## Scope

1. **Obsidian Two-Pane Chrome & Native Polish:**
   - Apply the `spec/design-system.md` tokens (or user's customized theme from `.recipe/decisions.md`), hairline borders, overlay titlebar (`titleBarStyle: "Overlay"` on macOS Tauri), and ultra-thin `6px` overlay scrollbars.
   - Build the calm Left Session Rail (`Cmd+B`): attention-sorted rows, monochrome idle/spinner icons, harness accent dots, folder tags, relative timestamps, and instant `+ New Build` (`Cmd+N`).
   - Keep the top canvas header whisper-quiet: inline editable title, `Harness · Model · Effort` pill, `Folder` pill, and collapsed drawer toggles.
2. **Zero-Friction Composer:**
   - Opens immediately scoped to `defaultWorkspaceRoot` with cursor focused.
   - **Folder Pill Popover:** Pinned default root at top, fuzzy search across subfolders, `+ Create new folder` inline (zero Finder dialog).
   - **Universal `Cmd+V` Image Paste & Drag-Drop:** Captures clipboard images, renders compact inline thumbnails with lightbox zoom and remove (`×`), saves under `~/.build/attachments/`, and forwards uniformly to the active harness.
   - **`@` Smart Context Picker:** Fuzzy-searches files and subfolders inside the active workspace.
   - **`/` Slash Command Menu:** Exposes detected harness-native commands and skills cleanly.
   - **Selection Quote Action:** Highlighting text in any assistant reply offers a 1-click Quote chip into the composer.
3. **Normalized Timeline Craft:**
   - Collapsible `thinking` blocks (auto-collapsed with elapsed timer once finished).
   - Collapsible single-line `tool` cards (`Read`, `Edit` with inline `+/-` diff, `Write`, `Bash`, `MCP`, `Subagent`).
   - Inline interactive `approval` cards with `Y` / `A` / `N` keyboard shortcuts.
   - Sticky-to-bottom auto-scroll that immediately yields when the user scrolls up.
   - An unread chat opens at the person's last message, with the reply starting right under it (`spec/design-system.md`).
4. **Collapsible Drawers (Closed by Default):**
   - **Right Workbench Drawer (`Cmd+\`):** `Files` tab (live `Touched This Session` + quick preview + 1-click `@mention`) and `Git` tab (branch, unified diffs, click-a-line to quote into composer).
   - **Bottom Terminal Drawer (`Cmd+J`):** Real PTY over `/ws/terminal` scoped to the session's `cwd`.
5. **Global Command Palette (`Cmd+K`):**
   - Jump to session, create session, switch folder/harness, toggle drawers.

---

## Exit Gate (Must All Pass Before Phase 3)

Verify every P2 scenario in `acceptance/scenarios.yaml`:

- [ ] `AC-P2-01`: `Cmd+N` opens a focused composer in `defaultWorkspaceRoot` with zero modal dialogs.
- [ ] `AC-P2-02`: `Cmd+V` screenshot paste displays thumbnail, persists attachment, and delivers image to the active harness.
- [ ] `AC-P2-03`: Keyboard shortcuts (`Cmd+B`, `Cmd+\`, `Cmd+J`, `Cmd+K`, `Y/A/N`, `Esc`) work reliably without stealing focus inside text inputs.
- [ ] `AC-P2-04`: Workbench drawer displays real touched files and git diffs for the active session's `cwd`; Terminal drawer runs interactive shell commands in the same `cwd`.
- [ ] `AC-P2-05`: A copied reply pastes as clean HTML and Markdown.
- [ ] `AC-P2-06`: Queued prompts survive a reload and go out once, in order.
- [ ] `AC-P2-07`: An unread chat opens where reading starts.

Update `.recipe/lock.yaml` (`phases.P2: passed`) before starting Phase 3.
