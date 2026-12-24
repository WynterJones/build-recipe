# Core Principles & Non-Goals

These tenets govern every architectural and UX trade-off in **Build**. If a proposed shortcut conflicts with a tenet below, preserve the tenet unless the user explicitly records a deviation in `.recipe/decisions.md`.

---

## Six Core Tenets

1. **Native Harnesses Only (No Intelligence Degradation)**
   Frontier labs co-train their models with their own harnesses (compaction, edit tools, prompt caching, subagents, approvals). Main coding and companion sessions MUST drive native stateful protocols directly (`claude` bidirectional `stream-json`, `codex app-server`, `agy acp`, or generic ACP) — never one-shot `-p` loops for interactive chats and never an LLM middleman rewriting prompts between the human and the harness.
   - *Narrow utility exception:* Stateless, tool-less helpers (auto-titling sessions, drafting commit messages, prompt refinement) may use pay-per-token API keys (e.g., OpenRouter) or `claude -p --tools "" --no-session-persistence` / `codex exec --ephemeral` — **never `agy -p`**.

2. **Persistent Daemon Owns All Agent Work**
   The desktop window is a thin, disposable view. A headless background daemon owns every child harness process, PTY, event stream, approval queue, and session log. Closing the window, hot-reloading the UI, or closing a laptop lid (when targeting a remote node) must never kill a running agent.

3. **Default Root, Zero Ceremony**
   Pressing `Cmd+N` opens a ready composer immediately in the machine's default workspace root (e.g., `~/Work`) with zero folder-picker modal wizard. Scoping to a subfolder or creating a new project directory is a 1-click popover pill inside the composer.

4. **One Identical Interaction Model Across Every Harness**
   `Cmd+V` image paste (even to remote nodes), `@file` / `@folder` mentions, `/` slash commands, collapsible thinking/tool cards, 1-keystroke approvals (`Y` / `A` / `N`), and mid-turn steering behave uniformly regardless of which harness is active.

5. **Calm First, More On Demand**
   The default window is quiet: the chats, one conversation and, with a craft, the panel for their files. Files touched, inline git diffs, and integrated terminals live in collapsible drawers (`Cmd+\`, `Cmd+J`) closed by default so the interface disappears beneath your fingers.

6. **Deterministic Handoff, Human in Control**
   Switching harnesses mid-project packages a structured deterministic packet (Turn 1 original goal, branch/session commits + uncommitted git diffs, recent tool/test outcomes and failures, clean recent turns, carried image attachments, optional user note, and a full lossless `0600` on-disk transcript path) with zero lossy AI summarization.

---

**Who it's for.** These hold for someone who cuts video or runs a team as much as for someone who writes software. Swap the panel, keep the core.

---

## Explicit Non-Goals (Do Not Build)

- **Not a multi-tenant SaaS or cloud relay.** Local-first and private-network-first by default.
- **Not an autonomous "AI CEO" or middleman orchestrator.** Keep the builder's hands directly on the native harness. An optional command chat can open other chats under the limits in `decisions/07-command-chat-without-a-middleman.md`.
- **Not a full manual IDE.** Don't reinvent VS Code/Cursor for multi-hour manual editing; provide fast file viewing, inline diffs, and a quick terminal drawer instead.
- **Not a video editor, a mixer, a CRM or an HR system.** Panels show plain files beside the chat (`decisions/11-panels-are-views-of-files.md`).
- **Not a credential/token proxy or quota pooler.** 100% Bring Your Own Subscription / CLI login + optional BYOK API keys stored locally.
- **Not a sluggish Electron monolith** (unless the user explicitly selects Electron as a recorded stack deviation).

---

## Anti-Bloat Feature Filter

Before adding any extra panel, badge, or control, check:
1. Does it shrink the distance from intent to verified result?
2. Does it remove a window switch or repetitive decision?
3. Does it keep the human in control?
4. Would the user genuinely miss it if removed?

If the answer is mostly no, leave it out or move it into an opt-in mod/plugin.
