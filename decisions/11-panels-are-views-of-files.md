# ADR 11 — Panels Are Views of Files

- **Status:** Accepted (optional module feature)
- **Date:** 2026-12-24

## Context

Build grew up around code. The parts underneath, a chat that survives a closed window and an agent that can read a folder, are just as useful to someone cutting a video or running a team. What they need beside the chat is different.

The tempting version is a full app for each craft: a timeline editor, a mixer, a CRM. That's six products, each worse than the one they already use.

## Decision

1. **One core, small panels on top.** Everyone gets the same chats, daemon and message box. A craft adds one panel first and at most two later.
2. **A panel reads plain files in a folder.** Clips, bounces, notes, a CSV. No database and no import step.
3. **A panel never claims a link that isn't there.** No calendar, bank, music program or video site. If a file type can't be opened, say so.
4. **Panels point, the agent works.** The panel puts “this clip, at 0:42” in the message box. The agent does the rest with its normal tools and its normal permissions.
5. **The first panel comes early.** Right after P0. Someone who isn't a developer needs to see their own work in the app long before crash recovery is polished.

## Consequences

- Some things people ask for won't be here. That's on purpose, and the spec says how to add your own.
- An agent that can't hear or watch the file still helps, because the person marks the moment and says what's wrong with it. Don't imply more.
- The people panel shows notes about real humans. It never scores or ranks them.
