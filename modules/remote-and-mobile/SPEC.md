# Module — Multi-Machine Tailscale Mesh & Mobile Companion (`remote-and-mobile`)

Unite multiple machines (e.g., laptop + always-on desktop + Linux server) inside one studio window and supervise running turns from your phone.

---

## 1. Multi-Machine Daemon Mesh

- Every machine runs the **exact same headless daemon binary** (`buildd`) under its OS supervisor (`launchd` on macOS, `systemd --user` on Linux).
- **Safe Network Binding:**
  - Always bind `127.0.0.1:7420`.
  - When remote access is enabled, detect the machine's private Tailscale IPv4 (`tailscale ip -4` with strict IPv4 validation) and additionally bind `<tailscale-ip>:7420`. **Never bind `0.0.0.0`.**
- **Machine Registry & Inbox Filter:**
  - Configure remote peers in `~/.build/config.json` (name, Tailscale host/IP, OS, `defaultWorkspaceRoot`, paired bearer token stored securely).
  - Desktop UI connects to each online peer's HTTP + `/ws` feed, merges sessions into one unified Left Rail with compact Machine filter pills (`All | Local | <Peer>`), live online status, and latency.
- **Uniform Remote Ergonomics:**
  - `Cmd+V` clipboard image paste uploads the image over the authenticated remote daemon endpoint so remote harnesses receive images identically to local ones.
  - Bottom Terminal drawer (`Cmd+J`) attaches to the target machine's `/ws/terminal` PTY cleanly.

- **Overflow:** starting a new chat on whichever computer has room is its own option. See `overflow` in [handoff and workflows](../handoff-and-workflows/SPEC.md).

---

## 2. Pairing & Security

- Generate short-lived pairing codes / QR payloads (`POST /api/pairing/create`) so a second desktop or phone pairs cleanly over Tailscale without manually copying raw config files.
- Every remote HTTP and WebSocket request MUST present the target daemon's bearer token. Tailscale membership provides encrypted transport only — never skip token auth.

---

## 3. Mobile Companion Client

Choose one implementation path based on `.recipe/lock.yaml`:

- **Path A — Responsive Mobile Web UI (Cross-Platform, Zero App Store Overhead):**
  - Serve the compiled frontend statically from `buildd` (`GET /`) over the private Tailscale interface with mobile-first touch ergonomics: >= 44px tap targets, zero horizontal overflow at `320px`/`375px`, smooth touch scrolling (no link-capture scroll traps), full approval cards, A2UI card interactions, and inline image/video previews.
- **Path B — Native SwiftUI iOS App (macOS + Xcode + Apple Developer Account):**
  - Connects directly to any `buildd` node on the user's tailnet, renders the live timeline + A2UI cards + approval actions, and registers an APNs device token with the daemon.
  - **Push Notifications:** Daemon fires direct APNs notifications (using the user's own `.p8` key stored locally with `0600` permissions, or a tiny self-hosted relay) exclusively for high-signal events: `needs_approval`, `turn_done`, and `error`.

## 4. One job per screen

Pick only the surfaces named in `screens`. A web client can implement any of these jobs. For native apps, check the relevant SDK, hardware and signing setup before committing to a device. Pair each client or use an already paired phone relay. Store credentials in platform secure storage. Revocation takes effect on reconnect and should invalidate pending decisions.

- **Phone / continue.** List attention first. Resume by session ID and sequence. Show pending approvals, completed reports and the option to reply by voice. Push wakes the client, then authenticated sync supplies the actual state. Never put a full chat in a notification by default. Load the list from summaries and fetch a chat's history when it's opened. On resume or a network change, reconnect and catch up from the last sequence. If an update arrives out of order, reload that chat. Retry with short growing delays (the reference uses 0.35, 1, 3 and 6 seconds) and mark a machine offline after two failed checks. Saved chats stay readable offline and sending waits for a connection. A rejected login clears that machine's chats from the phone.
- **Tablet / review.** Keep Inbox and Verify separate. Open a report or web preview, freeze an image, annotate with a stylus or touch, and preview before returning it to the exact machine and session. Keep unsent strokes if offline. Hide or dismiss a review locally without settling the agent. Optional readers, usage, calendar, maps and glanceable widgets come later.
- **Watch / capture.** One tap starts dictation for a prompt note. Show queued, saved or failed. An acknowledgement means the host stored the note. Reconnect with the same request ID to prevent duplicate notes. A spoken reply is optional. Recording a note must never start a coding task by itself.

- **Host / look and take over.** Open another computer you own in a floating window, for the setup dialog or login prompt an agent can't reach. Discover hosts on the private mesh or add one by hand. Refuse any address outside loopback, the local network and the mesh. The daemon signs in, so the window never receives the password. Show separate messages for login needed, login rejected, not supported and unreachable. Disconnect when the window is hidden and after 5 idle minutes, with a setting to change that. Saving a login is the person's choice and goes in the encrypted vault. [ADR 09](../../decisions/09-embedded-pages-and-remote-screens.md) covers the boundary.

Use the matching AC-SCREEN scenarios on the chosen devices. If the host goes to sleep, show the last sync time and preserve the draft. Closing a window and sleeping a laptop are different events.
