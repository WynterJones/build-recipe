# Lifecycle State Machines & Recovery Invariants

Build's differentiator is **persistent, stateful orchestration** — not a chat box. Model every lifecycle with explicit enums/discriminated unions and guarded transitions rather than loose boolean flags.

---

## 1. Session Lifecycle State Machine

```text
  [idle] ──(send_turn)──▶ [running] ──(turn_done)──────────▶ [done]
    ▲                       │  ▲  │                             │
    │                       │  │  └──(approval_req)──▶ [needs_approval]
    │                       │  │                             │
    │                       │  └────(approval_resolved)──────┘
    │                       │
    │                       ├──(cancel_confirmed)──────────▶ [idle]
    │                       └──(unrecoverable_error)───────▶ [error]
    │                                                          │
    └────────────────────(retry / new turn)────────────────────┘
```

Allowed states: `idle | running | needs_approval | done | error`.

- **Transition Guard — Single Active Turn:** A session may have at most **one** active turn at a time. Sending a message while `running` MUST either:
  - Invoke native mid-turn steering (`steer: true`), OR
  - Return a structured `ErrCannotSteer` / `409 Conflict` so the UI queues the draft cleanly until the turn ends — NEVER silently spawning a second parallel turn on the same session.
- **Transition Guard — Idempotent Submission:** Every `POST /api/sessions/{id}/turns` accepts an optional client `idempotencyKey` (UUID). Retrying the same request after a brief network drop MUST return the in-flight turn rather than launching a duplicate turn.

---

## 2. Approval State Machine

Allowed states per approval request (`requestId`): `pending | allow_once | allow_session | deny | expired`.

- While any approval is `pending`, the session state is `needs_approval`.
- Resolving an approval sends the decision down the active harness protocol channel and transitions the session back to `running` (or `error` if the harness process exited).
- Approval cards survive WebSocket disconnects and UI restarts: a reconnecting UI receives the `pending` approval inside the session snapshot and can resolve it immediately.
- If the owning harness process dies while an approval is `pending`, transition the approval to `expired` and the session to `error` with a clear recovery note.

---

## 3. Compaction & Background Agent Sub-States

- **Compaction:** Emits structured timeline events (`type: "compaction"`, `status: "running" | "done" | "error"`, `contextBefore`, `contextAfter`) when a native harness compacts context.
- **Background Agents:** Tracks an ordered `backgroundAgents[]` list per session (`id`, `name`, `agentType`, `status: "running"`, `detail`, `startedAt`). Always cleared automatically when child tasks complete, when a turn ends cleanly, or on daemon restart.

### 3.1 Thread Organization Lifecycle (`ThreadState`)

Separate organizational state from execution status via one canonical enum: `active | pinned | settled | archived` (see `decisions/05-thread-settlement-and-safe-cleanup.md`):

- **Settled** sits between `active` and `archived`: a quiet collapsible drawer for finished threads that automatically returns to `active` if the user sends a new message.
- An agent can ask to settle its own chat. That sets `settleRequestedAt` and nothing else. The chat stays `active`, marked for review, until the person opens it and moves on. A new message clears the mark.
- A settled chat moves to `archived` after 3 days by default. Archiving changes the list it's in and nothing else.
- Settling a thread MUST close only **idle** session terminals (never interrupting active foreground processes) and MUST remove a managed Git worktree ONLY when clean (`dirty == 0`), merged (or PR merged), and unshared by any other active session.
- **Honest Progress Readouts:** Hover cards and session summaries MUST NOT report `"100% done"` while a session is running, awaiting user input/approval, or open-ended (`progress` is nullable; omit percentage bars when no bounded completion ratio exists).

### 3.2 Queued Prompts

A prompt sent during a running turn that can't be steered becomes a queued prompt. The daemon holds it. Allowed states: `queued | editing | sending | sent | removed`.

- Keep the order, text and attachments across a reload.
- Send the next one only after the turn ahead of it reaches a terminal state and no approval is pending. Reuse its `idempotencyKey` on every retry so it goes out once.
- A failed or cancelled turn holds the queue and says why. Never send a stack of follow-ups to a turn that broke.
- **Send now** steers when the harness can. Otherwise the prompt moves to the front and waits.
- Count a prompt that's `sending` as an active turn, so a daemon swap waits for it. A held queue is saved with the session and survives a swap.

### 3.3 Copies of a Project

With `parallel-copies` on, a chat in its own copy has a `projectCopy` with one state: `pending | merged | uncommitted | conflict | failed`.

- Only the end of a turn, a settle or a retry can start a merge. One runs at a time for each project.
- A merge never touches files in a folder where a chat is working. It waits as `pending`.
- `conflict` goes to the chat that made the commits, twice at most, then to the person.
- A daemon restart picks up `pending` and `failed` ones. It never starts again from the beginning or throws a copy away.

---

## 4. Seven Non-Negotiable Recovery Invariants

Every implementation MUST satisfy all seven invariants (verified in `acceptance/scenarios.yaml`):

1. **UI Close ≠ Session Kill:** Closing or refreshing the desktop UI while a turn is `running` leaves the harness subprocess running inside the daemon; reopening the UI shows the turn still streaming or completed.
2. **Coherent Reconnect Snapshot + Ordered Events:** Reconnecting `/ws` delivers a complete consistent `snapshot` (including current `seq`, active `streaming` text, `pending` approvals, and `touchedFiles`) followed strictly by events with `seq > snapshot.seq`, with zero duplicate timeline items.
3. **Idempotent Turn Retry:** Re-sending a turn request with the same `idempotencyKey` never spawns a second turn or duplicates the user message.
4. **Disconnect ≠ Cancellation:** A dropped WebSocket or sleeping client never cancels a running turn. Cancellation happens ONLY via explicit `POST /api/sessions/{id}/cancel`, and MUST emit a confirmed terminal transition (`idle` or `done`) once the harness stops (SIGINT/protocol cancel, escalating to SIGTERM/SIGKILL only after a grace timeout).
5. **Approval Ownership Across Reconnects:** Every pending approval stays bound to its exact `(sessionId, requestId)` and cannot be applied to another session or resolved twice.
6. **Atomic Daemon Upgrade Safety:** A self-hosting daemon reload script/endpoint MUST check whether any session is `running` or `needs_approval`. If active work exists, it MUST refuse to swap (unless explicitly forced by the human) and wait until zero turns are active before swapping `buildd.next → buildd` and restarting.
7. **Isolated Crash Recovery Per Layer:**
   - *UI crash / React error:* Caught by an ErrorBoundary; daemon keeps running unaffected; user reloads UI and resumes.
   - *Harness subprocess crash:* Daemon catches non-zero exit / broken stdio pipe, flushes partial output, expires pending approvals, marks session `error` with actionable error detail (`rate_limit | auth | generic`), and preserves `providerSessionId` so the next turn can attempt native resume.
   - *Daemon crash / machine reboot:* On startup, daemon scans persisted sessions; any session left in `running` or `needs_approval` from a dead PID is cleanly reconciled to `error` (or `idle` with an `"Interrupted by daemon restart"` notice) so no ghost spinners remain forever. Never pretend a dead process is still running.
