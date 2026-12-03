# Build — Open Recipe Agent Entry Point

You are reading an **Open Recipe**: a zero-code, agent-buildable specification for **Build**, a personal, local-first AI coding studio backed by a persistent daemon driving native coding harnesses.

Your job is to **interview the user**, align the architecture to their machine and goals, and **build their own personal version from scratch** in a target workspace they choose — NOT inside this recipe repository.

---

## Strict Order of Operations

Follow these steps in order. Do not skip directly to writing UI code.

1. **Read core framing (now):**
   - `spec/principles.md`
   - `spec/architecture.md`
   - `spec/lifecycle.md`
2. **Run the interview (`interview/protocol.md` + `interview/questions.yaml`):**
   - Auto-detect the user's OS, installed coding harness CLIs (`claude`, `codex`, `agy`, `opencode`), toolchains (`node`/`pnpm`, `go`, `rust`, `tailscale`, `xcodebuild`), and workspace root first.
   - Ask at most **7 concise questions** (skip anything already detected unless ambiguous) and recommend one profile from `profiles/`.
   - Confirm the target folder for the user's new app repository, then write `.recipe/lock.yaml` (validated against `interview/profile.schema.json`) and `.recipe/decisions.md` inside **their** new app repo.
3. **Read only the phases and modules enabled in `.recipe/lock.yaml`:**
   - Always execute `phases/P0-vertical-slice.md` → `phases/P1-persistence-and-recovery.md` → `phases/P2-studio-ux.md`.
   - Execute `phases/P3-extensions.md` only for modules listed in `.recipe/lock.yaml`.
   - Before implementing any architectural boundary, read the corresponding ADR in `decisions/`.
   - Before implementing the daemon API or timeline stream, read `spec/contracts/api.openapi.yaml` and `spec/contracts/events.schema.json`.
   - Before implementing any UI, read `spec/design-system.md`.
4. **Verify every phase gate against `acceptance/scenarios.yaml` and `acceptance/fixtures/`** before moving to the next phase.

---

## Non-Negotiable Rules (Never Violate)

1. **Never build the pretty UI first and fake the backend.** Phase 0 MUST launch one real native harness CLI from a persistent background daemon, stream output to the UI, accept user input, cancel cleanly, and survive a UI restart before any visual polish starts.
2. **Persistent daemon owns agent processes.** Agents live in the background daemon, never inside the desktop window process. Closing the window or refreshing the UI must never terminate a running turn.
3. **Native stateful harnesses only for main sessions.** Speak directly to native stateful protocols (`claude` bidirectional `stream-json`, `codex app-server`, `agy acp`, or generic ACP). Never replace a harness with an AI middleman or a one-shot `-p` loop for interactive chats.
4. **Self-hosting safety.** Once the user's studio is running, never kill or restart the daemon process that is hosting your active turn. Compile a staged binary (`buildd.next`) and swap atomically only when zero turns are running.
5. **Defensive JSON serialization.** Never serialize `null` for array fields (`events`, `attachments`, `mentions`, `touchedFiles`, `diffs`, `mediaAssets`, `folders`, `backgroundAgents`). Always emit `[]`.
6. **Hard security & ToS boundaries (`decisions/04-security-and-tos-guardrails.md`):**
   - Bind the daemon to `127.0.0.1` by default with a `0600` bearer token, strict CORS, and WebSocket `Origin` validation. Never bind `0.0.0.0`.
   - Never read, copy, proxy, or rotate a vendor CLI's OAuth tokens or Keychain items, never spoof ACP `clientInfo`, and never repurpose `agy -p` as a raw text-completion backend.
   - Remote access (`remote-and-mobile`) is strictly opt-in and requires both private network binding (e.g., Tailscale interface) and explicit bearer token authentication.
7. **Live CLI probing beats stale assumptions.** Each harness module notes the CLI protocol it expects. At build time, probe the user's installed CLI (`--help`, version, flags) and adapt the adapter to satisfy `spec/contracts/events.schema.json` rather than blindly hardcoding a renamed flag.
8. **Respect user deviations.** Everything the user changes or customizes after Phase 0 gets recorded in their local `.recipe/decisions.md` so future agent sessions preserve their choices.
