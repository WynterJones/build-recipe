# ADR 08 — Recording Is Private by Default

- **Status:** Retired in 1.6. The reference app took this feature out, so the recipe doesn't offer it any more. A 1.5 lock that names `recording` still validates and can still be built from this page.
- **Date:** 2026-12-22

## Context

A studio you use all day fills up with client names, keys, paths and half-finished thoughts. Then you want to record it. Going through every chat looking for things to hide is how something gets missed.

## Decision

Turn it around. In recording mode every chat is hidden until the person marks it public.

1. **Fail closed.** An unreadable setting, a missing visibility value or a second window that disagrees all lead to the covered view.
2. **Show less by design.** A public chat shows prompts and replies. Tool output, diffs, file trees, terminals, attachments and notifications are where secrets turn up, so they stay out of the recording view.
3. **Mask on the way to the screen.** Pattern checks replace keys, tokens, addresses, emails, home paths and long opaque strings. The stored text and the text sent to the agent don't change.
4. **Approvals wait.** Show that one is waiting and ask the person to pause the recording. Never show what it wants to run.

## Consequences

- Setting up a recording takes one extra step per chat. That's the point.
- Masking works from patterns and will miss something one day. Say so in the interface.
- Every new surface in the studio starts hidden in this mode until someone decides it's safe to show.
