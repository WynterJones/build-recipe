# Module — OpenCode, Generic ACP, Local Models & Optional BYOK Sidecar (`harness-opencode-and-local`)

- **Protocols:** Generic ACP over stdio (`opencode` or any ACP-compliant CLI) + OpenAI-compatible local endpoints (LM Studio / Ollama) + optional BYOK APIs (OpenRouter / Replicate)

---

## 1. Generic ACP Adapter (`opencode` / Custom ACP CLIs)

- Reuse the ACP JSON-RPC 2.0 stdio transport so any ACP-compliant CLI (`opencode acp` or custom local agent binary) plugs into Build with the exact same normalized `TimelineEvent` stream, approvals, and cancellation model.
- Allow registering custom ACP binaries in `~/.build/config.json` (command, args, display name, accent color).

---

## 2. Local Models (LM Studio / Ollama)

- Optional adapter connecting to a user-configured local OpenAI-compatible server (e.g., `http://127.0.0.1:1234/v1` for LM Studio or `http://127.0.0.1:11434/v1` for Ollama).
- Discover loaded models, context window size, and quantization metadata dynamically.
- Clearly distinguish **Discussion mode** (lightweight local chat without coding tools) from full tool-enabled harness sessions so local models aren't forced into brittle tool loops they weren't trained for.

---

## 3. Optional BYOK Creative & Utility Sidecar (OpenRouter / Replicate)

- Store user-supplied API keys encrypted locally in `~/.build/secrets.json` (OS Keychain / AES-256-GCM, mode `0600`). Never require keys unless the user opts in.
- **Silent Utility Layer:** Use a fast, inexpensive user-chosen OpenRouter model strictly for stateless UI polish:
  - Auto-naming a session after Turn 1
  - Drafting a git commit message from the Workbench diff
  - Optional prompt clarity polish
  - *Rule:* Never silently rewrite user prompts sent to a coding harness, and never silently fall back from a paid CLI subscription to a billable API key without explicit user action.
- **Optional Media Generation:** Support generating images/audio/video directly into the active workspace folder via OpenRouter/Replicate and displaying results inline in the timeline (`MediaAsset`).
