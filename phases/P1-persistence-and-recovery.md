# Phase 1 — Persistence, Approvals, Steering & Recovery

> **Goal:** Harden every stateful lifecycle edge case from `spec/lifecycle.md` and `decisions/04-security-and-tos-guardrails.md` so the daemon is rock-solid enough to trust daily.

---

## Scope

1. **Ordered Sequencing & Coalesced Streaming:**
   - Assign monotonic `seq` numbers to every session event.
   - Implement `~35ms` WebSocket `deltaCoalescer` for `thinking` and `assistant` token bursts so high-speed streaming never floods the UI or drops frames.
   - Implement WebSocket heartbeats (`25s` ping / `70s` pong), bounded outbound client queues, and clean reconnect snapshot hydration (`snapshot` → ordered events with `seq > snapshot.seq`, zero duplicates).
2. **Interactive Approvals:**
   - Surface native harness permission prompts as normalized `approval` timeline events (`pending`), setting session status to `needs_approval`.
   - Implement `POST /api/sessions/{id}/approvals` (`allow_once`, `allow_session`, `deny`) with strict `(sessionId, requestId)` ownership validation.
   - Prove pending approvals survive UI reload/WebSocket drop and resolve cleanly after reconnect.
3. **Single-Turn Guard, Idempotency & Native Steering:**
   - Enforce `idempotencyKey` deduplication on `POST /api/sessions/{id}/turns`.
   - Support `steer: true` using the harness's native mid-turn steering channel; return `409 Conflict` when steering is unsupported so the UI safely holds the message until turn completion.
4. **Crash Reconciliation & Security Hardening:**
   - Reconcile orphaned `running` / `needs_approval` sessions on daemon startup (never leave ghost spinners after a daemon crash or reboot).
   - Handle harness subprocess crashes gracefully: flush partial output, expire pending approvals, classify `errorKind` (`rate_limit | auth | generic`), and retain `providerSessionId` for recovery.
   - Enforce strict CORS, WebSocket `Origin` allowlist, and canonical workspace path containment.
   - Install OS service supervision (`launchd` plist on macOS or `systemd --user` unit on Linux) so the daemon survives reboots and UI restarts.

---

## Exit Gate (Must All Pass Before Phase 2)

Verify every P1 scenario in `acceptance/scenarios.yaml`:

- [ ] `AC-P1-01`: Reconnect snapshot + sequence replay produces zero duplicate or missing events.
- [ ] `AC-P1-02`: Duplicate `idempotencyKey` turn retry never launches a second turn.
- [ ] `AC-P1-03`: Dropping the WebSocket never cancels a running turn.
- [ ] `AC-P1-04`: Pending approval survives UI reload and resolves accurately on reconnect.
- [ ] `AC-P1-05`: Harness crash and daemon restart both reconcile cleanly with zero stuck `running` sessions.
- [ ] `AC-P1-06`: Untrusted `Origin` WebSocket/CORS requests and path-traversal file requests are rejected (`403`/`400`).

Update `.recipe/lock.yaml` (`phases.P1: passed`) before starting Phase 2.
