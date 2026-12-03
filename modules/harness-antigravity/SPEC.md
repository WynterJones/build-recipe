# Module — Antigravity CLI Native Harness (`harness-antigravity`)

- **Protocol:** `agy acp` (Agent Client Protocol JSON-RPC 2.0 over stdio)
- **Verified Reference Era:** Antigravity CLI `>= 1.5` (always probe `agy --help` and `agy acp --help` at build time and adapt to satisfy `spec/contracts/events.schema.json`)

---

## 1. Session Protocol & Lifecycle

- Spawn unmodified `agy acp` over stdio and run the official ACP handshake (`initialize` with honest client name/version — NEVER spoof another IDE's `clientInfo`).
- **Sessions & Models:** Create or load sessions scoped to `cwd`, cache discovered models and slash commands lightly (`>= 30m` TTL unless explicitly refreshed), and persist native session IDs into `Session.providerSessionId`.
- **Turns & Steering:** Start turns via `session/prompt` with text and image attachments. Support mid-turn follow-up prompts or return `409 Conflict` cleanly when unsupported.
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
