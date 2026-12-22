# Module — Claude Code Native Harness (`harness-claude`)

- **Protocol:** Bidirectional `stream-json` over stdio (`claude` CLI)
- **Verified Reference Era:** Claude Code CLI `>= 2.1` (always probe `claude --help` at build time and adapt flags to satisfy `spec/contracts/events.schema.json`)

---

## 1. Session Protocol & Lifecycle

- Spawn unmodified `claude` CLI in the session's `cwd` using bidirectional NDJSON streaming (`--input-format stream-json --output-format stream-json --verbose --include-partial-messages` or current equivalent discovered via `claude --help`).
- **Native Resume:** Persist the returned `session_id` into `Session.providerSessionId` and pass `--resume <providerSessionId>` when restarting a session across daemon restarts.
- **Model & Effort:** Pass user-selected model and effort flags natively; map `permissionMode` (`ask`, `accept_edits`, `plan`, `auto`) cleanly to Claude Code's native permission mode flags.
- **Mid-Turn Steering:** When `steer: true` arrives during an active turn, write the new user message JSON envelope directly to the live `stdin` stream without killing the turn.
- **Cancellation:** Send interrupt signal (`SIGINT`) to the child process and wait for clean exit before transitioning the session out of `running`.

---

## 2. Event Normalization

Map Claude Code NDJSON events into `spec/contracts/events.schema.json`:

- Partial `thinking` deltas → coalesced `SessionDelta` (`eventType: "thinking"`)
- Partial `text` deltas → coalesced `SessionDelta` (`eventType: "assistant"`)
- `tool_use` / `tool_result` → `TimelineEvent` (`type: "tool"`, classified into `read | edit | write | bash | mcp | search | subagent`) + extract touched files & inline diffs
- Native permission/control requests → `TimelineEvent` (`type: "approval"`, `status: "pending"`) wired to `POST /api/sessions/{id}/approvals`
- Context compaction notifications → `TimelineEvent` (`type: "compaction"`, `status: "running" | "done" | "error"`)
- Background subagents/tasks → `Session.backgroundAgents[]`
- Token usage & cost metadata → `Session.inputTokens`, `outputTokens`, `cachedTokens`, `contextTokens`, `contextWindow`

---

## 3. Attachments, MCP & Utility Notes

- **Images:** Convert pasted/dropped images into Claude `stream-json` image content blocks (base64 + MIME type) or local workspace paths.
- **MCP Mounting:** Attach enabled local MCP servers (such as `a2ui-and-media`) via Claude Code's supported `--mcp-config` flag.
- **Utility Caveat:** Anthropic documents `--bare` (requiring `ANTHROPIC_API_KEY` instead of OAuth) becoming the future default for one-shot `-p` invocations. Keep optional BYOK API keys (e.g., OpenRouter) supported for stateless UI utilities like session auto-titling.
- **Hard Guardrail:** Never read, copy, or proxy Claude OAuth/Keychain credentials outside the unmodified `claude` CLI.

---

## 4. Extra Folders & a Smaller Tool Set

- **Extra folders:** Let a session reach a few folders outside its own through the CLI's `--add-dir` flag. Cap the list (12 in the reference), resolve each path, skip any that don't exist and say which were skipped.
- **Only these servers:** Offer a per-session setting that mounts exactly the MCP servers named for that session and ignores the global list. It's off by default. If the named configuration is missing or invalid, fail the turn with a clear message so nobody assumes the tools are there.
- This narrows tools. It doesn't limit files or the shell, so never call it a sandbox.
