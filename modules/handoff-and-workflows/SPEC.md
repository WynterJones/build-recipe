# Module — Deterministic Handoff, `/btw` Aside & Multi-Agent Workflows (`handoff-and-workflows`)

---

## 1. Deterministic Cross-Harness Handoff (`Cmd/Ctrl+Shift+H`)

When one provider hits a rate limit, or when you want a second native harness (e.g., Claude Code → Codex or Antigravity) to review or finish the exact same workspace, hand off with a **structured deterministic packet** — **zero lossy AI summarization**:

### 1.1 Structured Handoff Packet (Injected on Target Turn 1)

Every handoff builds one inspectable Markdown packet with seven bounded sections:

1. **Workspace & Git State (Committed + Uncommitted):**
   - Exact `cwd`, active Git branch, and `worktreeRoot` (when in a worktree), or `Discussion` mode when non-coding.
   - **Committed work:** commits in `<defaultBase>..HEAD` on feature/worktree branches (or commits made since `session.createdAt` when working directly on the default branch) plus a compact `git diff --stat`.
   - **Uncommitted work:** modified files list + budgeted unified diff hunks (UTF-8 safe truncation), or key files touched/inspected when the working tree is clean.
2. **Pinned Original Goal (Turn 1):**
   - The first non-empty user message (including quotes/mentions, bounded) is **always pinned** so long threads never drop the original requirements when earlier turns roll out of the recent window.
3. **Recent Tool & Verification Activity:**
   - Total tool count + failed tool count, a concise list of recent notable tool calls (prioritizing edits, commands, and errors over noisy reads), and **tail-trimmed output** (last ~30 lines / ~1.6 KB) of the latest failing command/tool calls — or the latest passing shell/test verification output when nothing failed.
4. **Recent Conversation (Verbatim):**
   - Last `N` clean user/assistant turns (default `10`, excluding Turn 1 so it is never duplicated and skipping synthetic `rate_limit` error bubbles), bounded per message and in total.
5. **Carried Visual Context (Image Attachments):**
   - Up to 4 recent persisted user image attachments are collected into `pendingHandoffAttachments`, persisted across daemon restarts, hydrated on Turn 1 of the target harness (both `dataUrl` and `localPath`), and cleared once consumed (or when the user clicks *Start fresh*).
6. **Full Lossless On-Disk Transcript:**
   - Write the full chronological session timeline (user turns, assistant turns, tool inputs/outputs, approvals, and prior handoff markers — capped safely, e.g., 512 KB) atomically to `<dataDir>/handoffs/<sessionId>-<ts>.md` with `0600` permissions (pruning oldest files beyond a retention cap such as 100).
   - Include the exact file path in Turn 1 with a short instruction telling the receiving harness it can `Read` that file on demand for omitted turns or full logs.
7. **Optional User Note:**
   - The builder's 1-line note (e.g., *"Claude hit 5h limit — fix the failing auth test"*).

### 1.2 Shared Continuity Across All Switch Paths

The exact same packet builder, on-disk transcript writer, and persisted `pendingHandoffContext` / `pendingHandoffFrom` / `pendingHandoffAttachments` state MUST power:
- **Linked-session handoff** (`POST /api/sessions/{id}/handoff`, recording `handedOffFrom` provenance and supporting optional `targetModel` + split view + `"Continue immediately"` Turn-1 auto-dispatch).
- **In-place harness switching** (`PATCH /api/sessions/{id}` when `harness` changes with `carryContext: true`).
- **Worktree isolation** of an active session into a fresh Git worktree.

### 1.3 Read-Only Live Preview

`GET /api/sessions/{id}/handoff-preview?note=...` returns structured counts (`branch`, `commitCount`, `diffCount`, `toolCount`, `failedToolCount`, `attachmentCount`, `msgCount`, `totalMsgCount`, `charCount`) plus the exact preview packet **without** writing a transcript file to disk.

---

## 2. Side Questions (`/btw` Aside) & Native Session Forking

- Typing `/btw <question>` (or routing a quick question while a long turn is running) opens a lightweight side thread using native `session/fork` when supported by the harness (e.g., Antigravity ACP `>= 1.5.23`, Claude `--fork-session`, Codex `thread/fork`) — falling back to recent transcript seeding on older builds — without interrupting, steering, or polluting the main coding turn's context.
- Confirm before auto-routing a user's message to `/btw` if they didn't explicitly type `/btw`.
- Expose **Fork chat** (`POST /api/sessions/{id}/fork`) so builders can branch an existing thread into a separate parallel exploration inheriting full conversation state.

---

## 3. Session Hover Summaries, Thread Settlement & Rate-Limit Auto-Resume

- **Honest Hover Summaries:** Maintain a compact `SessionSummary` (`state`, nullable `progress`, `progressLabel`, 1-sentence `direction`, 1-sentence `latest`) updated heuristically (or via lightweight BYOK utility). Omit percentage progress on new/open-ended chats and never show `"100% done"` while a session is running, awaiting approval, or waiting for user input.
- **Thread Settlement:** Provide a `settled` drawer between `active` and `archived` (`Cmd/Ctrl+Shift+E`, drag-sweep batch settle, optional idle/PR-merged auto-settle with per-chat opt-out) paired with zero-data-loss idle terminal and clean/merged worktree cleanup (`decisions/05-thread-settlement-and-safe-cleanup.md`).
- **Rate-Limit Auto-Resume:** When a harness fails with `errorKind: "rate_limit"` and a parseable reset timestamp, capture `retryPrompt` and offer an opt-in countdown timer (`resumeAt`) that automatically re-submits the turn once the window resets — zero frantic retry loops.

---

## 4. Multi-Agent Workflow Presets (Composer Dropdown)

Expose clean, opt-in workflow recipes from a compact composer dropdown:
- **Best of N:** Launch `N` isolated sessions (optionally on git worktrees) with the same prompt across different harnesses or models and compare diffs side by side.
- **Council of Models / Second Opinion:** Run a primary harness to implement and a second harness (e.g., Codex or Antigravity) to perform a read-only architectural/security review of the diff.
- **Preset Prompts:** User-defined reusable prompt templates docked cleanly above the composer.
