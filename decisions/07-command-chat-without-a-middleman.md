# ADR 07 — A Command Chat Without a Middleman

- **Status:** Accepted (optional module feature)
- **Date:** 2026-12-22

## Context

ADR 02 keeps an AI manager from sitting between the person and the coding harness. That still holds. But running six chats by hand has its own cost. You open each one, explain the folder, check whether it's finished and close it. That's work a chat could do.

## Decision

Allow one command chat, as long as nothing sits between the person and the work:

1. **It's a native session.** The command chat runs on Claude Code, Codex or Antigravity like any other chat. The studio adds a short list of app tools and a brief. It doesn't add a second model that rewrites messages.
2. **Every chat it opens is a real one.** The person can open it, read the exact prompt it was given, steer it, stop it or take over. No hidden workers.
3. **The prompts are guidance and the code is the limit.** Which tools exist, which folders can be used and how many chats can run at once are enforced by the daemon. How to split a job is only ever a suggestion to a model.
4. **Approvals stay with the person.** Files, shell and network follow each chat's own permission mode. The reference lets the app tools themselves (open, read, follow up, settle) run without a card so the board keeps moving. That's a tradeoff. Offer Ask for those too, and record the choice in `.recipe/decisions.md`.
5. **It's off to the side.** The studio opens in the normal workspace. Someone who never touches the command view loses nothing.

6. **It's always free to talk (added in 1.6).** The command chat answers first, hands longer work to another chat and ends its turn. It never waits for a chat or keeps checking on one. A message sent while it's working joins that turn when the harness can steer, so nothing sits in a queue.
7. **The daemon brings the news (added in 1.6).** The daemon remembers which chats it's waiting on. When one finishes, fails or stops for approval, the daemon gives the command chat the result. Results that land within about 5 seconds, or while it's busy, arrive together. Each is told once.

## Consequences

- `## Never` in `IKIGAI.md` still says no autonomous middleman. A command chat acts when the person sends it a message, or when work they asked for comes back. It can't treat a report as a new order. Scheduled work belongs to routines.
- A report that starts a turn that starts a chat that reports could go around forever. Stop after a set number of reports with nobody replying (25 in the reference).
- One request can now start several turns, so quota goes faster. Set the limit on running chats before turning this on.
- An error in a field chat has to show up as needs input. A quiet failure on a board looks the same as progress.
