# Module — OpenRouter, Local Models & Generic ACP (`harness-opencode-and-local`)

- **Protocols:** ACP over stdio through `opencode acp` or any ACP-compliant CLI, plus optional BYOK APIs for small utilities and media

For hosted and local models, OpenCode is the engine and stays out of the picker. The person picks **OpenRouter** or **LM Studio** (or Ollama), then a model. The daemon starts OpenCode underneath, pointed at that provider. They get the same timeline, approvals and cancellation as every other harness, and nobody has to learn an extra name.

---

## 1. Generic ACP Adapter

- Reuse the ACP JSON-RPC 2.0 stdio transport so an ACP-compliant CLI plugs in with the same normalized `TimelineEvent` stream, approvals and cancellation model.
- Write a separate OpenCode configuration for each session. Never edit the person's own.
- Someone who already uses OpenCode with their own configuration, or another ACP CLI, can add it as its own choice. Allow custom ACP binaries in `~/.build/config.json` (command, args, display name, accent color).

---

## 2. OpenRouter

- Uses the person's own key from the encrypted vault. Show that turns are billed per token, because the other harnesses usually aren't.
- List only models that can call tools for coding sessions.

---

## 3. Local Models (LM Studio / Ollama)

- Connect to a server the person configured (such as `http://127.0.0.1:1234/v1` for LM Studio or `http://127.0.0.1:11434/v1` for Ollama). It can be another machine on the private mesh.
- Discover loaded models, context window and quantization as they change.
- Small context windows fill up fast. Send a short system prompt and only the core coding tools (read, edit, write, search, list, find and shell). Leave the extras off.
- Offer **Discussion mode**, plain chat without tools, for models that can't hold a tool loop.

---

## 4. Optional BYOK Sidecar (OpenRouter / Replicate)

- Store keys encrypted in `~/.build/secrets.json` (OS Keychain / AES-256-GCM, mode `0600`). Never require a key unless the person opts in.
- **Small utilities:** a fast, inexpensive model of their choice for naming a session after Turn 1, drafting a commit message or tidying a prompt. Never rewrite a prompt without being asked, and never fall back from a subscription to a billable key without a clear action.
- **Media:** generate images, audio or video into the active folder and show them inline (`MediaAsset`).
