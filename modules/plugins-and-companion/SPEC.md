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
  1. **Prompt Polisher (`composerAction`):** Optional BYOK/stateless clarity pass preserving user scope and intent (strictly excludes `antigravity`).
  2. **Voice Dictation (`composerAction`):** Local microphone push-to-talk transcription straight into the composer.
  3. **Local Server Discovery (`headerAction`):** Lists active localhost dev ports in the workspace with 1-click open/star/rename.

---

## 2. Optional Companion Chat & Scheduled Routines

For users who want a general-purpose daily agent alongside project threads:

- **Companion Chat:** A dedicated persistent native-harness thread with its own isolated memory/skills directory (`~/.build/companion/`) and lightweight task list — running directly on the user's chosen native harness (never a crippled wrapper).
- **Scheduled Routines:** Daemon-native cron/interval jobs stored in `~/.build/routines.json` that spawn a native harness session on schedule, capture the final summary into a clean notification/feed card, and respect `activeTurns` and rate-limit safety.
- **No Personal Coupling:** Keep companion memory, routines, and skills 100% local and user-authored.
