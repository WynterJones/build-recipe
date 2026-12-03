# Module — OpenAI Codex CLI Native Harness (`harness-codex`)

- **Protocol:** `codex app-server` (JSON-RPC 2.0 over stdio)
- **Verified Reference Era:** Codex CLI `>= 0.100` (always probe `codex --help` and `codex app-server --help` at build time and adapt method shapes to satisfy `spec/contracts/events.schema.json`)

---

## 1. Session Protocol & Lifecycle

- Spawn unmodified `codex app-server` over stdio and perform JSON-RPC handshake (`initialize` / `initialized`).
- **Threads & Native Resume:** Create threads (`thread/start`) scoped to the session `cwd`, persist the returned thread ID in `Session.providerSessionId`, and resume across daemon restarts via `thread/resume`.
- **Turns & Mid-Turn Steering:**
  - Start turns via `turn/start` with user text, image attachments, model, reasoning effort, and sandbox/approval policy mapped from `permissionMode`.
  - When `steer: true` arrives while a turn is active, send `turn/steer` on the active turn. If rejected, return `409 Conflict` (`ErrCannotSteer`) so the UI holds the draft cleanly.
- **Cancellation:** Send native `turn/interrupt` JSON-RPC request and await turn terminal notification before clearing `running` state.

---

## 2. Event Normalization

Map `codex app-server` notifications onto `spec/contracts/events.schema.json`:

- Reasoning / summary deltas → coalesced `SessionDelta` (`eventType: "thinking"`)
- Agent message deltas → coalesced `SessionDelta` (`eventType: "assistant"`)
- Command execution / file change / MCP tool item lifecycle → `TimelineEvent` (`type: "tool"`) with live output and unified file diffs
- Approval requests (shell command or file patch) → `TimelineEvent` (`type: "approval"`, `status: "pending"`) answered via JSON-RPC response (`allow_once | allow_session | deny`)
- Child agent threads → `Session.backgroundAgents[]`
- Rate limits / account usage notifications → `HarnessUsage` (5-hour and weekly windows)

---

## 3. Guardrails

- Drive only the unmodified `codex` CLI binary over its official JSON-RPC protocol.
- Never inspect or forward Codex auth tokens or credentials across machines.
- Conserve limited subscription allowances thoughtfully: avoid spawning heavy background utility calls on the user's highest reasoning effort.
