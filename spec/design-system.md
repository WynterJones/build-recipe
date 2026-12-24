# Design System & Interaction Ergonomics

Build is an **obsidian dark-mode studio** designed to disappear beneath your fingers during 10-hour building sessions. Prioritize legibility, calm whitespace, keyboard speed, and zero visual clutter.

*(If the user requested `adaptive` or `custom` theme during the interview, preserve the layout hierarchy, contrast minimums, and interaction ergonomics while adapting the palette tokens in `.recipe/decisions.md`.)*

---

## 1. Visual Tokens (Reference: Obsidian Dark)

```json
{
  "surface": {
    "rail": "#09090b",
    "canvas": "#0d0d10",
    "card": "#141418",
    "elevated": "#1b1b20"
  },
  "border": {
    "hairline": "rgba(255, 255, 255, 0.065)",
    "active": "rgba(255, 255, 255, 0.14)"
  },
  "text": {
    "primary": "#f4f4f6",
    "secondary": "#a1a1aa",
    "muted": "#71717a"
  },
  "harnessAccent": {
    "claude": "#e59560",
    "codex": "#34d399",
    "antigravity": "#818cf8",
    "openrouter": "#38bdf8",
    "local": "#c084fc"
  },
  "status": {
    "running": "#e5c07b",
    "approval": "#f59e0b",
    "error": "#f87171",
    "success": "#34d399"
  }
}
```

- **Contrast Rule:** Primary and secondary text must maintain `>= 4.5:1` contrast against their surface. Never let dark-mode polish drift into unreadable low-contrast grey-on-grey text.
- **Typography:** Crisp sans-serif UI (`Geist`, `Inter`, or `-apple-system` SF Pro) + crisp monospace (`Geist Mono`, `JetBrains Mono`, or `SF Mono`) with `font-variant-numeric: tabular-nums`. Use comfortable `15px–16px` body and composer prose — no cramped micro-text.

---

## 2. Layout Hierarchy (Calm Two-Pane Default)

1. **Left Rail (Session Inbox, ~260px, toggle `Cmd+B`):**
   - Clean single-line session rows: monochrome idle icon or crisp spinner when busy (never pulsing dots that look like unread notifications), subtle harness color dot, concise title, tiny folder tag, relative time.
   - Attention-sorted: sessions in `needs_approval` float visibly with a subtle amber cue.
   - Optional hover summary card showing 1-sentence direction + latest status without clicking into the session. Wait about a quarter second before opening it, so moving the pointer across the list stays quiet.
   - Zero-friction `+ New Build` (`Cmd+N`) directly at the top.

2. **Center Canvas (Unified Harness Studio):**
   - **Quiet Top Header:** Editable session title, active `Harness · Model · Effort` pill, compact `Folder` pill (`~/Work ▾`), `Handoff ↗` button, and subtle drawer toggles (`Files`, `Terminal`).
   - **Timeline Stream:**
     - Sticky-to-bottom auto-scroll that yields immediately when the user scrolls up.
     - Thinking blocks collapse into a compact hairline row showing elapsed time once finished.
     - Tool executions (`Read`, `Edit`, `Write`, `Bash`, `MCP`, `Subagent`) collapse into single-line hairline rows with expandable input/output and inline `+/-` diffs.
     - Interactive Approval cards appear inline with exact command/file preview and `Allow Once (Y)` · `Allow Session (A)` · `Deny (N)`. Put the agent's own one-line description above the command when it sends one, marked as the agent's words. Someone who doesn't code can't judge a page of script by itself. Claude Code sent one on only one of three cards in a real build, so when it's missing, say that no reason was given and that it's fine to deny it and ask. The command stays in view either way, because the description could be wrong.
     - **Unread opens where reading starts.** A chat with a reply you haven't seen opens with the last line of your message at the top and the reply right under it. A running chat, a waiting approval or a reply that fits on screen opens at the end. Stop holding the position as soon as the person scrolls.
     - Selecting text in any assistant response offers a 1-click **Quote into Composer** action.
     - **Copy without the app:** `Cmd+C` and the Copy button write clean HTML and Markdown. Keep headings, lists, tables, links and code indentation. Leave out studio colors, buttons, timestamps and unsafe links, so it pastes properly into a document or an email.
   - **Zero-Friction Composer:**
     - Auto-expanding dark card with generous input padding and crisp focus halo.
     - Universal `Cmd+V` image paste & drag-drop thumbnail strip (works identically locally and remotely).
     - `@` fuzzy file/folder picker (surfaces subdirectories of the default root in two keystrokes).
     - `/` slash command popover (harness-native commands, skills, and `/btw`).
     - Compact bottom control strip: Harness/Model/Effort pill, Folder pill (`Default root` pinned + fuzzy search + `+ New folder`), Permission Mode pill (`Ask | Accept Edits | Plan | Auto`), and Send / Steer / Stop action.
     - Queued prompts stack directly above the card when the `queue` workflow is enabled.
     - All popovers open cleanly anchored to their trigger without clipping over headers.

3. **Collapsible Right Drawer — Workbench (`Cmd+\`, closed by default):**
   - **Files Tab:** Live `Touched This Session` list + quick file preview with 1-click `@mention` + generated media gallery.
   - **Git Tab:** Unified diff viewer with click-a-line to quote/comment straight into the composer + quick commit bar.

   - **Craft panels:** with `craft-panels` on, the person's own panels are the first tabs in this drawer. Files and Git stay for someone who picked `code`, and are off for everyone else unless they ask. See `modules/craft-panels/SPEC.md` for width and small-window rules.

4. **Collapsible Bottom Drawer — Integrated Terminal (`Cmd+J`, closed by default):**
   - Real PTY scoped to the active session's machine and working directory.
   - Leave the button out for someone who didn't pick `code`. They can turn it on later.

---

## 3. Native Desktop Craft & Keyboard Shortcuts

- **macOS Overlay Titlebar:** Traffic lights cleanly inset into the top-left of the sidebar (`titleBarStyle: "Overlay"`), proper drag regions, zero double-header chrome.
- **Overlay Scrollbars:** Ultra-thin (`6px`), pill-rounded, transparent-track scrollbars that fade in only during scroll/hover with zero layout shift.
- **Required Keyboard Shortcuts:**
  - `Cmd/Ctrl+N` — Instant new session in default root, cursor focused in composer
  - `Cmd/Ctrl+K` — Command palette (jump session, switch folder, switch harness, toggle panels)
  - `Cmd/Ctrl+\` — Toggle right Workbench drawer
  - `Cmd/Ctrl+J` — Toggle bottom Terminal drawer
  - `Cmd/Ctrl+B` — Toggle left Session rail
  - `Cmd/Ctrl+Shift+H` — Deterministic Cross-Harness Handoff
  - `Y` / `A` / `N` — Quick-respond to focused approval card
  - `Esc` — Cancel/interrupt active turn (or close popover)
  - `Cmd/Ctrl+Alt+Shift+M` — Toggle Mods Safe Mode (when `self-hosting-and-mods` is enabled)
