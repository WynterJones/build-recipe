# Module — Antigravity CLI Native Harness (`harness-antigravity`)

- **Protocol:** `agy acp` (Agent Client Protocol JSON-RPC 2.0 over stdio)
- **Verified Reference Era:** Antigravity CLI `>= 1.5` (always probe `agy --help` and `agy acp --help` at build time and adapt to satisfy `spec/contracts/events.schema.json`)

---

## 1. Session Protocol & Lifecycle

- Spawn unmodified `agy acp` over stdio and run the official ACP handshake (`initialize` with honest client name/version — NEVER spoof another IDE's `clientInfo`).
- **Sessions, Multi-Folder & Native Modes:** Create or resume sessions scoped to `cwd` plus optional `additionalDirectories` (`--add-dir` CLI flags + `additionalDirectories` ACP param). Map Build's approval/plan modes directly to AGY's native ACP `session/set_mode` (`ask` → `default`, `accept_edits` → `accept-edits`, `auto` → `auto` paired with OS `--sandbox`, `plan` / `discussion` → `plan`; reserve `--dangerously-skip-permissions` strictly for explicit `bypass`/YOLO). Cache discovered models and slash commands lightly (`>= 30m` TTL unless refreshed), and persist native session IDs into `Session.providerSessionId`.
- **Native Branching (`session/fork`):** Use standard ACP `session/fork` (`agy >= 1.5.23`) for instant full-history `/btw` side questions (closing the ephemeral fork afterward) and user-initiated **Fork Chat** branching without replaying history. Fall back gracefully to `session/new` + transcript seeding on older CLI builds.
- **Turns, Rich Attachments & Steering:** Start turns via `session/prompt`. Send images as ACP `image` blocks; send non-image attachments (audio, PDF, video, documents) saved on disk as ACP `resource_link` (`file://` URI + `mimeType`) alongside local file path hints so AGY's `read_file` tool inspects audio, PDF, and video natively. Support native mid-turn follow-up steering.
- **Cancellation:** Send native ACP `session/cancel` notification and wait for clean turn termination.
- **Live Quota Probing:** Read 5-hour and weekly quota fractions via official `agy usage --json` (falling back to `agy -p "/usage" --output-format json` on older CLI versions), cached for at least `3m` TTL.

---

## 2. Event Normalization

Map ACP `session/update` notifications onto `spec/contracts/events.schema.json`:

- `agent_thought_chunk` → coalesced `SessionDelta` (`eventType: "thinking"`)
- `agent_message_chunk` → coalesced `SessionDelta` (`eventType: "assistant"`)
- `tool_call` / `tool_call_update` → `TimelineEvent` (`type: "tool"`) + touched file/diff extraction
- `session/request_permission` → `TimelineEvent` (`type: "approval"`, `status: "pending"`) answered with the user's selected ACP option
- Subagent updates → `Session.backgroundAgents[]`

---

## 3. Strict Terms of Service Guardrails (Mandatory)

Encode these hard constraints directly in daemon code:

1. **Unmodified official CLI only:** Interact strictly through official interfaces (`agy acp`, `agy usage --json`).
2. **Never read, copy, proxy, or rotate OAuth tokens or Keychain entries** and never call undocumented internal Google endpoints directly.
3. **Never spoof ACP `clientInfo`.** Always identify your personal studio honestly.
4. **Never repurpose `agy -p` as a raw text-completion / inference proxy** for stateless utilities (auto-titling, commit drafting, prompt enhancer, starter suggestions). Reject `provider: "antigravity"` (`400`) in stateless utility endpoints and route those to BYOK API keys (e.g., OpenRouter) or permitted alternatives instead.
5. **No multi-account pooling or retry-looping around `429`/`403` limits.**
