# ADR 06 — Sandboxed Generative UI Widgets & Shared Voice/Audio MCP

- **Status:** Accepted
- **Date:** 2026-12-03

## Context

Structured A2UI cards (`render_ui`) excel at concise tables, KPI rows, option comparisons, and forms, but cannot express custom interactive diagrams, request flows, state simulators, or clickable UI prototypes. Similarly, native coding protocols (such as `agy acp`) do not expose real-time voice output over JSON-RPC, yet users frequently want spoken summaries ("give me a summary in a voice") or one-click audio readouts across desktop and mobile.

## Decision

Extend the daemon's shared local `build_ui` MCP server with two additional, strictly bounded capabilities available identically across Claude Code, Codex, and Antigravity:

1. **Generative UI Widgets (`render_widget`):**
   - Accepts self-contained inline HTML/CSS/JS (`<= 160 KB`) with optional `widgetId` (for in-place updates), `title`, `subtitle`, `badge`, `height`, and `placement`.
   - **Hard Isolation:** Desktop renders widgets inside `<iframe sandbox="allow-scripts">` (NO `allow-same-origin`, NO `allow-top-navigation`, NO `allow-popups`) with a strict CSP `<meta>` (`default-src 'none'; connect-src 'none'; frame-src 'none'; form-action 'none'`), preventing external network exfiltration or host DOM access. Mobile renders inside a `WKWebView` with navigation restricted to the initial inline HTML load.
   - **Theme & Resize Bridge:** The host injects live theme CSS custom properties (`--bg`, `--surface`, `--text`, `--muted`, `--accent`, `--border`) and validates `postMessage` height updates strictly against `event.origin === "null"`, `event.source === iframe.contentWindow`, and a per-instance random channel token.
2. **On-Demand Speech & Voice Notes (`speak` + `POST /api/tts`):**
   - Agents call `speak(text, title?, voice?, speed?)` only when the user asks for spoken audio; the UI also provides a one-click **Listen** button on any assistant reply backed by content-hash cached `POST /api/tts`.
   - Synthesis uses a clean provider waterfall (OpenAI TTS → OpenRouter TTS → ElevenLabs → local OS speech fallback such as macOS `say` encoded to `.m4a`) so voice summaries work zero-config out of the box and render inline on both desktop and mobile (`AVPlayer`) with playback speed controls (`1x`–`2x`).

## Consequences

- Every native harness inherits rich interactive visuals and voice summaries without coupling the studio to one vendor's proprietary app UI.
- Untrusted agent-generated HTML cannot access daemon tokens, local files, or external endpoints.
