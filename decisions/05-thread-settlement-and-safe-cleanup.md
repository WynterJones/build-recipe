# ADR 05 — Thread Settlement & Safe Worktree/Terminal Cleanup

- **Status:** Accepted
- **Date:** 2026-12-03

## Context

Heavy daily studio users accumulate dozens of finished coding chats per week. Leaving them in the active rail creates visual noise, while immediately archiving them feels too final and buries recent context you might revisit later the same day. Worse, finished worktree sessions often leave behind idle integrated terminals and temporary Git worktree folders on disk.

## Decision

Introduce a first-class **`settled`** thread state between `active` and `archived` (`ThreadState = active | pinned | settled | archived`), paired with guarded resource cleanup:

1. **Explicit State Machine:** `active`, `pinned`, `settled`, and `archived` are mutually exclusive states managed through one canonical transition function (never conflicting loose booleans). A settled chat lives in a quiet collapsible `Settled` drawer styled identically to other sidebar group badges, and automatically reopens to `active` if the user sends a new message.
2. **Low-Friction Triggers + Undo:**
   - Single-chat settle (`Cmd/Ctrl+Shift+E` or hover/menu action) with an immediate **Undo** toast.
   - Drag-sweep multi-settle across sidebar rows.
   - Optional conservative auto-settle rules (after 7 idle days, or once a branch's pull request merges or closes) with a per-chat **Never auto-settle** opt-out.
3. **Zero-Data-Loss Resource Cleanup on Settle:**
   - **Terminals:** Close ONLY idle PTY shells owned by the settled session; never kill terminals running active foreground commands.
   - **Worktrees:** Remove a session's managed Git worktree ONLY when ALL safety checks pass: (a) managed under Build's worktree root, (b) zero uncommitted/untracked changes (`dirty == 0`), (c) zero unmerged commits (or PR confirmed merged), and (d) no other active session shares that worktree path. If any guard fails, keep the worktree untouched and surface a clear status note (`kept_dirty`, `kept_unmerged`, `kept_shared`) in the toast and chat header.

4. **An agent can ask to settle, and the person decides (added in 1.6):**
   - Give each chat one tool for settling itself. Tell the agent to use it only when the person asked, as its last step.
   - It takes effect when the turn ends. The chat stays in the active list, marked for review and unread. It moves to settled once the person has opened it and moved on.
   - A new message, or **Keep open**, clears the mark. The daemon refuses the request while a turn, an approval or a background agent is still going.
5. **Settled chats archive themselves (added in 1.6):** After 3 days in settled (a setting), a chat moves to archived. Archiving never deletes the chat, its files or its worktree, and search still finds it.

## Consequences

- Active chat lists stay focused on live work without forcing premature archiving or losing recent context.
- Background terminal and worktree sprawl cleans itself up safely with zero risk of deleting unpushed or dirty code.
