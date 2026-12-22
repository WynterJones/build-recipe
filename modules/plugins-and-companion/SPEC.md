# Module — Opt-In UI Plugins, Companion Chat & Routines (`plugins-and-companion`)

Keep Build's core lean by putting every optional workflow tool behind an opt-in plugin toggle (`defaultEnabled: false`).

---

## 1. Slot-Based UI Plugin Architecture

Define a minimal typed plugin contract (`BuildPlugin`) in the UI:

```text
BuildPlugin:
  id, name, summary, description, version, icon
  category: "audio" | "utility" | "workflow" | "theme"
  defaultEnabled: false
  mcpServer?: string               # Optional daemon MCP attached while enabled
  slots:
    headerAction?                  # Compact icon/pill in top-right global header
    composerAction?                # Compact tool in composer bottom strip
    settingsPanel?                 # Inline settings card in Settings -> Plugins
    background?                    # Headless mount at app root (hotkeys/listeners)
  onDisable?()                     # Cleanup hook
```

- Persist per-plugin enabled state in `~/.build/config.json` and per-plugin UI settings in namespaced storage (`build.plugin.data.v1.<pluginId>`).
- Ship 2–3 generic starter plugins as examples (all disabled by default):
  1. **Prompt Polisher (`composerAction`):** Optional stateless clarity pass that keeps the person's scope and intent (strictly excludes `antigravity`). A checkbox beside Send decides whether it runs, and it's off by default. Offer a rewrite in place so they can read the result first, and a Skip that sends the original.
  2. **Voice Dictation (`composerAction`):** Local microphone push-to-talk transcription straight into the composer.
  3. **Local Server Discovery (`headerAction`):** Lists active localhost dev ports in the workspace with 1-click open/star/rename.

---

## 2. Optional Companion Chat & Scheduled Routines

For users who want a general-purpose daily agent alongside project threads:

- **Companion Chat:** A dedicated persistent native-harness thread with its own isolated memory/skills directory (`~/.build/companion/`) and lightweight task list — running directly on the user's chosen native harness (never a crippled wrapper).
- **Scheduled Routines:** Daemon-native cron/interval jobs stored in `~/.build/routines.json` that spawn a native harness session on schedule, capture the final summary into a clean notification/feed card, and respect `activeTurns` and rate-limit safety.
- **No Personal Coupling:** Keep companion memory, routines, and skills 100% local and user-authored.

---

## 3. Approval Stamps (Optional)

Some commands should only run after a person has read something, like accepting the rules a checker will use. Set up three things in the plugin's settings: the checker's fixed command, the rules file it covers in each project, and how the checker writes a fingerprint. Use the full SHA-256 of the file, written as 64 hex characters, such as `<checker> approve --project <folder> --sha256 <fingerprint>`.

When a finished reply contains that command, show a card with the project, the full fingerprint and an Approve button. A click runs it and turns the card into a stamp.

- Only the folder and the fingerprint may vary. Extra text keeps it as ordinary code, and two different fingerprints in one reply show “Approval unavailable”.
- Hash the rules file again right before running the command. A mismatch stops it. If the file changes later, the stamp stops counting.
- Accept only a trusted input event in the studio's own window, so a script can't approve by dispatching a click. Software that controls the whole computer still could. If an agent has that kind of access, ask for the system password or fingerprint reader as well.
- Say what it means. The rules were approved. Nobody has said the checks passed.
