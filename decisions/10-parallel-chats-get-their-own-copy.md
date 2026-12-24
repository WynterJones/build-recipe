# ADR 10 — Parallel Chats Get Their Own Copy

- **Status:** Accepted (optional module feature)
- **Date:** 2026-12-24

## Context

Two chats in one project folder step on each other. One switches branch while the other is halfway through an edit. Asking the person to make a copy, remember which chat is in it and merge it by hand works about twice, then they stop bothering.

## Decision

The daemon does the copying and the merging. The person just opens another chat.

1. **Only when the folder is taken.** The first chat works in the real folder. A second chat on the same project gets a git worktree on its own branch. “Taken” means a chat is working there now, or spoke recently (30 minutes in the reference) and left the folder clean. Loose files with nobody working are probably what the new chat is about, so it gets the real folder.
2. **On any doubt, stay put.** Not a git project, no commits, detached branch, or the copy can't be made: the chat uses the original folder, as before.
3. **Commits are what merge.** When a turn ends, work out the merge without touching any files (`git merge-tree`). If it's clean, move the project's branch forward. Files the agent didn't commit stay in the copy, and the chat says so.
4. **Never force.** No force push, no reset, no stash and no discarding. If someone else pushed first, merge on top and try again a few times.
5. **A conflict goes back to the chat that caused it.** It knows what it was trying to do. Ask it at most twice, then leave it for the person with the file names.
6. **The original folder waits its turn.** It only moves forward when nobody is working in it.
7. **Pushing is the person's choice.** The reference pushes to `origin` after a merge. That can set off a deploy, so ask once per project. The default here is to merge on this computer and not push.

## Consequences

- A copy doesn't have installed packages or build output. Tell the agent, so it isn't surprised.
- Local settings files that git ignores, such as `.env`, have to be copied in, or nothing runs. Copy them with the same permissions and never commit them.
- Text merges cleanly. Two chats editing the same video project file won't, so offer this for text projects only.
- Someone who'd rather keep every chat in one folder can turn it off.
