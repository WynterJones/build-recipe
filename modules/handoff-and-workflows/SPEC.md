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
- **Thread Settlement:** Provide a `settled` drawer between `active` and `archived` (`Cmd/Ctrl+Shift+E`, drag-sweep batch settle, optional auto-settle after 7 idle days or once a pull request merges or closes, with a per-chat opt-out) paired with zero-data-loss idle terminal and clean/merged worktree cleanup (`decisions/05-thread-settlement-and-safe-cleanup.md`).
- **An agent can ask to settle its own chat.** It gets marked for review, and moves to settled after the person has looked. Settled chats archive themselves after 3 days. Both rules are in [ADR 05](../../decisions/05-thread-settlement-and-safe-cleanup.md). The `tidy` workflow in [daily use](../daily-use/SPEC.md) has the list, search and filters, and works without the rest of this module.
- **Rate-Limit Auto-Resume:** When a harness fails with `errorKind: "rate_limit"` and a parseable reset timestamp, capture `retryPrompt` and offer an opt-in countdown timer (`resumeAt`) that automatically re-submits the turn once the window resets — zero frantic retry loops.

---

## 4. Workflow Modes (Composer Menu)

Three modes, each off until picked. Every participant is a normal native session the person can open. Store the ones they want in `workflowModes`, along with `command-chat`, `parallel-copies` and `overflow` from the sections below.

- **Best of N (`best-of-n`):** The same prompt in 2 to 5 sessions (3 by default), each in its own Git worktree, across any mix of harnesses and models. Compare the diffs side by side and keep one. The others stay untouched until the person removes them.
- **Builder + Verifier (`builder-verifier`):** One session writes. A second one checks the result against the request and can't edit. Pick a different model family for the check when there is one. A failed check goes back to the builder with the reason.
- **Council (`council`):** Two or more sessions answer the same question separately. Finish with a vote, or with a judge who sees the answers without names.

Older presets that only reworded a prompt aren't modes. Keep those as saved prompts.

### Context the person can insert

A small panel beside the composer can list what the studio knows: machines, projects, personal notes from a memory server, saved prompts and quality checks. Clicking an item puts text in the draft. Nothing is sent on its own, and the agent sees only what was inserted.

---

## 5. Command Chat (`command-chat`, optional)

One permanent chat that opens, watches and closes other chats. It's a native harness session with a few app tools, and every chat it opens is a native session too. Read [ADR 07](../../decisions/07-command-chat-without-a-middleman.md) first. Skip this until running several chats by hand has become the annoying part.

- The studio opens in the normal workspace. A visible switch swaps between that and the command view.
- The command chat can't be settled, archived or deleted.
- Its app tools open a chat with a folder, harness, model and prompt, read a chat's status and last reply, send a follow-up and settle a finished chat. That's the whole list.
- The board has four groups: running, needs input, ready and settled. Waiting approvals, questions and errors all count as needs input.
- A new chat never takes focus unless the person asked to see it.
- Each command message carries a short brief with quota left, known folders and the current chats. Cap every list (the reference stops at 40 folders and 18 recent dispatches) and let the person read the brief.
- Chats open on the same machine as the command chat, unless `overflow` is on.
- **Always on:** it answers, hands off longer work and ends its turn. The daemon tells it when a chat it opened finishes, fails or needs approval, with that chat's name, folder and last reply, cut to a sensible length (3,000 characters in the reference). A report shows in the timeline as its own kind of line, and only the daemon can create one.
- If a report can't be delivered, keep it and try again after the next turn. Don't retry in a loop. A chat the person stopped by hand reports nothing.
- A chat the command chat reports on doesn't play its own sound or send its own notification.

Splitting a job, choosing a harness by quota and tidying up are instructions to a model, so expect misses. Put the parts that have to hold in code: the tool list, the folder limits, a maximum number of running chats and the approval rule from the ADR.

---

## 6. Parallel Chats on One Project (`parallel-copies`, optional)

A second chat on a busy project gets its own copy, and finished work comes back without anyone running a merge. Read [ADR 10](../../decisions/10-parallel-chats-get-their-own-copy.md) first.

- Make the copy as a git worktree under the app's own data folder, on a new branch from the newest version of the project's branch. Open the chat in the same subfolder it asked for.
- Tell the agent, in its first message: where its copy is, where the original is, to commit work that's finished and checked, to leave the rest uncommitted and to skip pushing or switching branches.
- Merge when the turn ends. One merge at a time per project. The chat shows one of: `pending`, `merged`, `uncommitted`, `conflict` or `failed`, with the file names where that helps.
- Try again on failed merges a limited number of times (12 in the reference), including after a daemon restart.
- **New chat in this folder**, asked from inside a copy, starts from the real project.
- Settling a chat merges first, then follows the worktree rules in [ADR 05](../../decisions/05-thread-settlement-and-safe-cleanup.md).

---

## 7. Overflow to Another Computer (`overflow`, optional)

When this computer is busy, a new chat starts on another one you own. It needs `remote-and-mobile` and `parallel-copies`. Skip it unless you really do run out of room.

- **Busy** means the chat limit you set (10 in the reference), or 1.5 times more load than processor cores, or memory that's critically low.
- **Pick** the online computer with that AI tool installed and signed in, and the least going on. If they're all full, use the least busy. This one wins a tie.
- **Work from a clean clone,** never from an old copy of the folder that happens to be there. Clone from the project's own git host, then give the chat a worktree.
- **Stay here** when the folder isn't on a git host the other computer can reach, has uncommitted or unpushed work, is marked private, or is on a keep-here list. The person can see each reason.
- **Any doubt stays here too.** An old daemon, a timeout or a clone that isn't ready never blocks New chat.
- Say where the last chat went and why, in one sentence. Show the computer's name on the chat.
- Never copy logins, keys or `.env` files to the other computer. If the project needs them, it stays.
