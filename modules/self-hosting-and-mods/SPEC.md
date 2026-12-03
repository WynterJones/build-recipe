# Module — Self-Hosting Workflow & Live UI Mods (`self-hosting-and-mods`)

This module makes Build **self-evolving**: you use Build inside Build to edit its own UI live, swap daemon builds atomically without losing turns, and let agents author scoped UI mods on the fly.

---

## 1. Three-Layer Self-Hosting Architecture

1. **Frontend UI (`src/**`) — Live Hot Reload:**
   - Because all agents live in `buildd`, running the UI in Vite HMR mode lets an agent edit React/CSS files inside the studio's own repo and immediately update the exact window you're chatting in — with zero WebSocket drop and zero interrupted turns.
   - Wrap the app root in a resilient `ErrorBoundary` with a 1-click Reset/Reload button so a temporary syntax/runtime bug while self-editing never kills the daemon underneath.
2. **Daemon (`daemon/**`) — Staged Build + Guarded Atomic Swap (`decisions/03-atomic-staged-swap.md`):**
   - Agents editing daemon code compile and test into `bin/buildd.next` and NEVER restart the active daemon mid-turn.
   - Provide `scripts/reload-daemon.sh` and `POST /api/daemon/reload` that verify `activeTurns == 0` via `GET /health`, atomically rename `bin/buildd.next → bin/buildd`, clear stray PIDs, and restart the OS service (`launchd` / `systemd --user`).
3. **Optional Dev Sandbox:**
   - Support `BUILD_DATA_DIR=~/.build-dev` and alternate ports (`:7421` / `:1421`) when performing deep shell/daemon surgery without touching the daily-driver install.

---

## 2. Live UI Mods System (`~/.build/mods/`)

UI Mods are plain folders that a human or coding agent writes, hot-loaded into the studio window without recompiling the app.

### Folder Format
```text
~/.build/mods/<mod-id>/
├── mod.json       # { id, name, enabled, folders?: string[], palette?: { ... } }
├── style.css      # Optional CSS scoped/injected live
├── overlay.html   # Optional pointer-events-none full-window visual overlay layer
└── mod.js         # Optional ES module: `export default function setup(build) { return cleanup; }`
```

### Runtime Contract
- **Folder Scoping:** Omitting `folders` mounts the mod globally; providing folder paths/names mounts it only when a session in one of those folders is focused.
- **Events Exposed to `setup(build)`:** `prompt:sent`, `reply:started`, `reply:finished`, `reply:failed`, `approval:needed`, `chat:opened`.
- **Stable DOM Hooks:** Expose `data-build-slot="sidebar" | "chat" | "composer"` and CSS custom properties for all theme tokens.
- **Daemon Endpoints:** `GET /api/mods` (cheap version-hash polling or `mods_changed` WS event), `PATCH /api/mods/{id}` (toggle `enabled` / `folders`), `POST /api/mods/{id}/runtime` (reports mount errors back to daemon so agents can verify their mod via `curl`).
- **Agent Mod Skill:** Bundle a concise `SKILL.md` teaching coding agents the exact mod format and how to verify zero runtime errors.

### Unbrickable Safe Mode (Mandatory)
A buggy agent-authored mod must NEVER lock the user out of their studio:
1. Register `Cmd/Ctrl+Alt+Shift+M` safe-mode hotkey **before** any mod loads.
2. Support `?safe-mode` query parameter and `~/.build/mods/.off` kill-switch file.
3. Auto-pause any mod that throws in `setup()` (or throws `5x` at runtime) until its files change on disk.
4. Write a `localStorage` crash-guard marker immediately before mounting each mod and clear it after the next animation frame — if a mod freezes or crashes the renderer, automatically pause that mod on next launch and show a non-intrusive toast.
