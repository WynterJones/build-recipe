# ADR 04 — Security, Localhost Trust Boundaries & Vendor ToS Guardrails

## Status
Accepted (Hard Constraint — Non-Negotiable)

## Context
A personal coding studio wraps shell-executing coding agents over HTTP/WebSocket and optionally exposes a daemon over a private tailnet. Casual mistakes here create severe local RCE vulnerabilities (CSRF/DNS-rebinding from browser tabs) or get users' vendor accounts suspended.

## Decision

### 1. Local Daemon Hardening
- Bind strictly to `127.0.0.1:7420` by default — **never `0.0.0.0`**.
- Require a `0600` 256-bit bearer token (`~/.build/auth.token`) on every HTTP route (except minimal `GET /health`, and the page preview and panel media routes, which take short-lived tokens of their own) and `/ws`.
- Enforce strict CORS and WebSocket `Origin` allowlists so random websites opened in the user's browser cannot talk to `127.0.0.1:7420`.
- Store optional BYOK API keys encrypted locally (`0600`, OS Keychain where available), never committed to git or bundled into frontend assets.

### 2. Vendor Terms of Service Guardrails
Build drives **unmodified vendor CLIs through their official supported interfaces only**:
- **Never** read, copy, proxy, forward, or rotate vendor OAuth tokens or OS Keychain entries across machines.
- **Never** hit undocumented internal vendor endpoints directly.
- **Never** spoof ACP `clientInfo` (e.g., pretending to be another IDE).
- **Never** repurpose `agy` (`agy -p`) as a raw model proxy or text-completion inference backend for stateless utilities (use pay-per-token API keys or permitted alternatives instead).
- **Never** build multi-account pooling, account switching, or automated retry-flooding around `429`/`403` limits. Keep quota/model probes light and cached (`>= 3m` for usage, `>= 30m` for model catalogs).

### 3. Remote Access Is Strictly Opt-In
If `remote-and-mobile` is enabled, bind ONLY to the detected private Tailscale/WireGuard interface (never public interfaces), enforce bearer token pairing, and treat private network membership as transport privacy — not application authorization.
