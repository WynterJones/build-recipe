# Module — Deterministic Handoff, `/btw` Aside & Multi-Agent Workflows (`handoff-and-workflows`)

---

## 1. Deterministic Cross-Harness Handoff (`Cmd/Ctrl+Shift+H`)

When one provider hits a rate limit or you want a second harness to review/finish the exact same branch, hand off deterministically — **zero lossy AI summarization**:

1. User clicks `Handoff ↗` (or `Cmd/Ctrl+Shift+H`), chooses target harness + model, and adds an optional 1-line note (e.g., *"Claude hit 5h limit — finish the auth tests"*).
2. Daemon builds an inspectable deterministic handoff bundle:
   - Exact workspace path (`cwd`) and git branch
   - Current `git status` and unified diff (truncated safely with file stats if huge)
   - Touched files list
   - Last `N` clean user/assistant turns (default `6`, configurable)
   - User's handoff note
3. Daemon creates a linked session on the target harness with `handedOffFrom` provenance (`sessionId`, `harness`, `title`), renders a clean `handoff` timeline banner, and injects the bundle into Turn 1 of the new session.

---

## 2. Side Questions (`/btw` Aside)

- Typing `/btw <question>` (or routing a quick question while a long turn is running) opens a lightweight side thread seeded with the current session's recent transcript — answering without interrupting, steering, or polluting the main coding turn's context.
- Confirm before auto-routing a user's message to `/btw` if they didn't explicitly type `/btw`.

---

## 3. Session Hover Summaries & Rate-Limit Auto-Resume

- **Hover Summaries:** Maintain a compact `SessionSummary` (`state`, optional `progress`, 1-sentence `direction`, 1-sentence `latest`) updated heuristically (or via lightweight BYOK utility) so hovering a sidebar row immediately tells you where a thread stands.
- **Rate-Limit Auto-Resume:** When a harness fails with `errorKind: "rate_limit"` and a parseable reset timestamp, capture `retryPrompt` and offer an opt-in countdown timer (`resumeAt`) that automatically re-submits the turn once the window resets — zero frantic retry loops.

---

## 4. Multi-Agent Workflow Presets (Composer Dropdown)

Expose clean, opt-in workflow recipes from a compact composer dropdown:
- **Best of N:** Launch `N` isolated sessions (optionally on git worktrees) with the same prompt across different harnesses or models and compare diffs side by side.
- **Council of Models / Second Opinion:** Run a primary harness to implement and a second harness (e.g., Codex or Antigravity) to perform a read-only architectural/security review of the diff.
- **Preset Prompts:** User-defined reusable prompt templates docked cleanly above the composer.
