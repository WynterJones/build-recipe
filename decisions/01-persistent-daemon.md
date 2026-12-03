# ADR 01 — Persistent Background Daemon Over In-Process Agents

## Status
Accepted (Core Invariant)

## Context
The fastest shortcut when building a desktop AI coding UI (especially in Tauri or Electron) is spawning `claude`, `codex`, or `agy` directly as child processes of the desktop window.

## Why That Shortcut Fails
1. **Self-hosting breaks immediately:** The moment you ask an agent inside your app to edit the UI and Vite/Tauri reloads or crashes, your running agent dies mid-turn.
2. **Closing the window kills long tasks:** Users naturally close windows, restart apps, or reboot UI processes without wanting to abort a 10-minute refactor or test run.
3. **Multi-client becomes impossible:** You cannot view or approve the exact same running turn from a second window, a browser tab, a remote laptop, or a mobile companion if the desktop window owns the subprocess.

## Decision
All agent subprocesses, PTYs, session logs, approval queues, and WebSocket event streams live exclusively in a lightweight headless daemon (`buildd`) supervised by the OS (`launchd` on macOS, `systemd --user` on Linux). The desktop shell is strictly a stateless HTTP/WebSocket client.

## Consequences
- Slightly more setup in Phase 0 (local daemon + bearer token + WebSocket reconnect).
- Massive payoff everywhere else: zero dropped turns on UI reloads, reliable HMR self-hosting, trivial multi-machine remote access, and clean mobile companion support.
