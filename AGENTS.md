# Build — Open Recipe Agent Entry Point

You are reading an **Open Recipe**: an agent-buildable specification for **Build**, a personal, local-first AI workspace backed by a persistent daemon driving native coding harnesses. It started as a coding studio. The same core works for someone who makes video or music, writes, manages people or runs a business, with a small panel for their files beside the chat.

There's no app code here, with one exception. [`look/`](./look/) has the stylesheet, the page and a picture of the result, ready to copy ([ADR 13](./decisions/13-the-look-ships-as-files.md)).

Your job is to **interview the user**, align the architecture to their machine and goals, and **build their own personal version from scratch** in a target workspace they choose — NOT inside this recipe repository.

---

## Strict Order of Operations

Follow these steps in order. Do not skip directly to writing UI code.

**Read each file whole when its step comes up.** They're short on purpose. A builder that read the first 150 lines of one and the middle of another missed the part that would have shown it the problem.

0. **Did they paste a line like `craft=music level=full os=mac tools=claude`?** Handle it with Step 0 of `interview/protocol.md` first. `level=light` means no app: offer their craft's first task and stop.
1. **Read `IKIGAI.md` and core framing (now):**
   - `IKIGAI.md` *(reason for being — the filter and tie-breaker for every scope decision)*
   - `spec/field-guide.md` (examples to adapt, never a mandatory checklist)
   - `spec/principles.md`
   - `spec/architecture.md`
   - `spec/lifecycle.md`
2. **Confirm `IKIGAI.md` & run the interview (`interview/protocol.md` + `interview/questions.yaml`):**
   - Auto-detect the user's OS, installed coding harness CLIs (`claude`, `codex`, `agy`, `opencode`), toolchains (`node`/`pnpm`, `go`, `rust`, `tailscale`, `xcodebuild`), and workspace root first.
   - Start from this repo's `IKIGAI.md` as a draft and confirm or tailor the user's own `IKIGAI.md` (exact 6 headings, one-sentence `Reason` with no `"and"`, fits on one screen). If their verdict is `"Don't do this project."`, stop cleanly without scaffolding code.
   - Ask at most **7 concise questions** (skip anything already answered or detected) and recommend one profile from `profiles/`. Read `profiles/crafts/<craft>.yaml` for the craft they name.
   - Confirm the target folder for the user's new app repository, then write `IKIGAI.md` at the repo root plus `.recipe/lock.yaml` (validated against `interview/profile.schema.json`) and `.recipe/decisions.md` inside **their** new app repo.
3. **Read only the phases and modules enabled in `.recipe/lock.yaml`:**
   - Always execute `phases/P0-vertical-slice.md` → `phases/P1-persistence-and-recovery.md` → `phases/P2-studio-ux.md`.
   - Phase 0 ends with an app they can open: the look, their craft's first panel and the installed window. The person can stop there and use it.
   - Execute `phases/P3-extensions.md` only for modules listed in `.recipe/lock.yaml`.
   - Before implementing any architectural boundary, read the corresponding ADR in `decisions/`.
   - Before implementing the daemon API or timeline stream, read `spec/contracts/api.openapi.yaml` and `spec/contracts/events.schema.json`.
   - Before any UI, read `spec/design-system.md`, open `look/pictures/<craft>.png`, and copy the files in `look/`. Don't write the page from scratch. Before the window and the service, read `spec/desktop-app.md`.
   - `assets/wireframe.png` is a diagram of the parts. Don't copy its look.
4. **Verify every phase gate against `acceptance/scenarios.yaml` and `acceptance/fixtures/`** before moving to the next phase.

---

## Non-Negotiable Rules (Never Violate)

1. **`IKIGAI.md` comes first and governs scope.** Confirm the user's `IKIGAI.md` before writing `.recipe/lock.yaml` or any code. Every module, feature, and custom request must serve the `## Reason` sentence and respect `## Never` and `## Enough` (see [ikigai.wynter.ai](https://ikigai.wynter.ai)).
2. **Never build the pretty UI first and fake the backend.** Phase 0 MUST launch one real native harness CLI from a persistent background daemon, stream output to the UI, accept user input, cancel cleanly, and survive a UI restart before any visual polish starts. Then the polish isn't optional. The first version they see is a desktop app with their name, icon and color, and it looks finished (Phase 0, Part B).
3. **Persistent daemon owns agent processes.** Agents live in the background daemon, never inside the desktop window process. Closing the window or refreshing the UI must never terminate a running turn.
4. **Native stateful harnesses only for main sessions.** Speak directly to native stateful protocols (`claude` bidirectional `stream-json`, `codex app-server`, `agy acp`, or generic ACP). Never replace a harness with an AI middleman or a one-shot `-p` loop for interactive chats.
5. **Self-hosting safety.** Once the user's studio is running, never kill or restart the daemon process that is hosting your active turn. Compile a staged binary (`buildd.next`) and swap atomically only when zero turns are running.
6. **Defensive JSON serialization.** Never serialize `null` for array fields (`events`, `attachments`, `mentions`, `touchedFiles`, `diffs`, `mediaAssets`, `folders`, `backgroundAgents`). Always emit `[]`.
7. **Hard security & ToS boundaries (`decisions/04-security-and-tos-guardrails.md`):**
   - Bind the daemon to `127.0.0.1` by default with a `0600` bearer token, strict CORS, and WebSocket `Origin` validation. Never bind `0.0.0.0`.
   - Never read, copy, proxy, or rotate a vendor CLI's OAuth tokens or Keychain items, never spoof ACP `clientInfo`, and never repurpose `agy -p` as a raw text-completion backend.
   - Remote access (`remote-and-mobile`) is strictly opt-in and requires both private network binding (e.g., Tailscale interface) and explicit bearer token authentication.
8. **Live CLI probing beats stale assumptions.** Each harness module notes the CLI protocol it expects. At build time, probe the user's installed CLI (`--help`, version, flags) and adapt the adapter to satisfy `spec/contracts/events.schema.json` rather than blindly hardcoding a renamed flag.
9. **Only claim what ran.** macOS and Linux are the targets. Windows and WSL haven't been tried. Panels show plain files and never pretend to be connected to a calendar, a bank or a music program. If a check couldn't run, say so and leave it open.
10. **Ask before you install, and never type a password for them.** Install from the official source. One question can cover several tools, as long as it lists each one with what it's for and its size, and says they can say no to any of them. When the newest library wants a newer Go, Node or Rust than they have, use an older release of the library and note it. Leave anything already running on their computer alone.
11. **You haven't finished what you haven't looked at.** Run `look/check.swift` against the installed app, open its pictures, and only then say it's ready. If you can't take pictures, say so, ask for one, and leave the phase open.
12. **Never go quiet.** Say what the parts are before you start, then one line at each part ([Tell Them What's Happening](./phases/P0-vertical-slice.md#tell-them-whats-happening)).
13. **Respect user deviations.** Everything the user changes or customizes after Phase 0 gets recorded in their local `.recipe/decisions.md` so future agent sessions preserve their choices.
