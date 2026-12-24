# System Architecture & Trust Boundaries

Build splits cleanly into **two runtime layers** (plus an optional mobile client):

```text
┌──────────────────────────────────────────────────────────────────────────┐
│  Desktop UI Shell (Reference: Tauri v2 + React 19 + TS + Tailwind v4)   │
│  Thin, hot-reloadable view · Zero child agent processes owned here      │
└───────────────────────────────┬──────────────────────────────────────────┘
                                │ HTTP JSON + WebSocket (Bearer token)
                                │ Loopback 127.0.0.1:7420 (+ optional Tailscale IP)
                                ▼
┌──────────────────────────────────────────────────────────────────────────┐
│  Persistent Background Daemon (Reference: Go `buildd`)                   │
│  Runs under launchd (macOS) / systemd --user (Linux)                     │
│  Owns: Sessions · Store · Event Bus · Approvals · PTY · File/Git · Mods  │
└───────────────────────────────┬──────────────────────────────────────────┘
                                │ Stateful stdio / JSON-RPC / stream-json
         ┌──────────────────────┼──────────────────────┐
         ▼                      ▼                      ▼
  ┌─────────────┐        ┌─────────────┐        ┌─────────────┐
  │ Claude Code │        │  Codex CLI  │        │ Antigravity │
  │ stream-json │        │ app-server  │        │   agy acp   │
  └─────────────┘        └─────────────┘        └─────────────┘
```

**One page.** The daemon serves the built page, and both the desktop window and the browser open it ([The Desktop App](./desktop-app.md)).

**Platforms.** macOS and Linux are the targets. Nobody has built or run this on Windows, and WSL hasn't been tried either. The service setup, the file permissions and the way agents are stopped would all need their own work there, so don't tell someone it runs on Windows.

---

## 1. Component Ownership

| Layer | Owns | Must Never Own |
|---|---|---|
| **Desktop Shell** (`src-tauri/` + `src/`) | Window chrome, overlay titlebar, native clipboard/image paste, rendering timeline/drawers/mods, WebSocket reconnect loop, keyboard shortcuts | Harness child processes, long-lived PTYs, session persistence, secrets decryption |
| **Persistent Daemon** (`daemon/`) | Harness subprocesses, normalized event stream, delta coalescing (`~35ms`), interactive approval broker, durable session state, workspace file/git queries, PTYs, mod serving, built-in local MCP server | UI rendering, browser DOM state |
| **Native Harnesses** (`claude`, `codex`, `agy`, and `opencode` as the engine for OpenRouter and local models) | Model inference, prompt caching, compaction, native tool execution, native OAuth/login & quota management, native session persistence (`providerSessionId`) | Daemon auth tokens, cross-harness routing |

---

## 2. Local State & Storage Layout

All local state lives in a single user directory (`~/.build/` by default, configurable via `BUILD_DATA_DIR` for isolated dev sandboxes):

```text
~/.build/
├── state.json         # Sessions, metadata, normalized timeline index (or SQLite DB)
├── sessions/          # Optional per-session event logs for fast partial loading
├── config.json        # Default workspace root, theme, enabled plugins, harness preferences
├── auth.token         # Auto-generated 256-bit random bearer token (mode 0600)
├── secrets.json       # Optional local BYOK vault (OS Keychain / AES-256-GCM encrypted, mode 0600)
├── worktrees/         # Optional copies of a project for parallel chats (parallel-copies)
├── attachments/       # Pasted/uploaded images & media assets referenced by sessions
└── mods/              # Optional live UI mods (<mod-id>/mod.json, style.css, overlay.html, mod.js)
```

### Defensive Serialization Contract
Every JSON API response and WebSocket payload MUST serialize empty collections as `[]`, never `null` and never omitted when the UI expects a slice (`events`, `attachments`, `quotes`, `mentions`, `touchedFiles`, `diffs`, `mediaAssets`, `folders`, `backgroundAgents`, `models`, `slashCommands`).

---

## 3. Daemon Transport & Real-Time Streaming

- **HTTP JSON API:** CRUD for sessions, sending/steering/cancelling turns, resolving approvals, workspace file/git reads, harness discovery/usage, mods, and health checks (`spec/contracts/api.openapi.yaml`).
- **Single Multiplexed WebSocket (`/ws`):**
  - Pushes `snapshot` on connect/reconnect, `session_upsert`, `session_event`, coalesced `session_delta` frames (~35ms batching for high-frequency `thinking` / `assistant` token streams), `approval_requested`, `approval_resolved`, `background_agents`, and `harness_status`.
  - Uses per-client bounded outbound queues (e.g., 256 frames) with write deadlines (`10s`), ping/pong heartbeats (`25s` ping / `70s` pong wait), and clean slow-client eviction so one stalled tab never blocks the daemon.
- **Monotonic Event Sequencing:** Every session maintains a monotonically increasing `seq` counter so reconnecting clients know immediately whether they missed events and should hydrate a fresh snapshot.

---

## 4. Security & Trust Boundaries

1. **Loopback-Only by Default:** Bind strictly to `127.0.0.1:7420`. Never bind `0.0.0.0`. If `remote-and-mobile` is enabled, additionally bind ONLY to the detected private Tailscale/WireGuard IPv4 address.
2. **Mandatory Bearer Authentication:** Every HTTP endpoint (except `GET /health`, which returns minimal liveness metadata only, `POST /api/pair/finish`, which takes a one-time code, and `GET /api/preview/page` and `GET /api/panels/media`, which take short-lived tokens of their own) and `/ws` requires the `0600` bearer token from `~/.build/auth.token`. Tailscale network membership alone is NEVER sufficient authorization.

   **The page needs a way in** that never shows it the daemon token, in the desktop window and in the browser alike. The window's native side, or the start script for a browser, uses the token to ask for a one-time code and opens the page with the code after a `#`, so it isn't sent in a request. The page trades the code for a key of its own and clears the address. The code works once and runs out after 5 minutes. The daemon keeps only a hash of each key. A browser can't put a header on a WebSocket, so the key goes in the subprotocol there and never in the address.
3. **Strict CORS & WebSocket `Origin` Validation:** Only allow explicit trusted origins (`tauri://localhost`, `http://localhost:1420`, `http://127.0.0.1:7420`, and explicitly paired remote hosts). Reject arbitrary web origins so malicious browser tabs cannot talk to the local daemon. Check the `Host` header against the same short list, so another site's name can't be pointed at the daemon.
4. **Desktop CSP:** Enforce a strict Content Security Policy in the desktop shell; never expose raw filesystem shell execution directly to untrusted remote content.
5. **Filesystem Path Containment:** Workspace file read/diff endpoints must canonicalize paths (`filepath.Clean` + symlink resolution) and reject directory traversal outside allowed roots.
6. **Vendor Credential Isolation:** Never inspect, copy, proxy, or export `claude`, `codex`, or `agy` OAuth tokens or OS Keychain entries. Let each unmodified vendor CLI manage its own authentication locally.
7. **Embedded Pages Are Guests:** A page preview gets a sandboxed frame and no studio credentials. The optional fetched copy is GET only, limited in time and size, and refuses private addresses on every redirect (`decisions/09-embedded-pages-and-remote-screens.md`).
8. **Remote Screens Stay Private:** Connect only over loopback, the local network or the private mesh. The daemon signs in, and the viewer never receives the password.
9. **Files Are Guests Too:** Craft panels show files other people made. They're cleaned before display, stay inside the chat's folder and use a separate token for each media file (`modules/craft-panels/SPEC.md`).
10. **A Helper Stays Outside:** An always-on helper gets one shared folder. It never gets the daemon token, a vendor login or a place in the daemon (`decisions/12-the-helper-is-a-separate-worker.md`).
