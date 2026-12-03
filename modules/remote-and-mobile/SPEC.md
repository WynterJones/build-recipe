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
