# ADR 13 — The Look Ships as Files

- **Status:** Accepted
- **Date:** 2026-12-24

## Context

An Open Recipe has no app code in it. That works for the background service, because a check can tell you whether a reply survived a closed window.

It didn't work for the look. The same model followed the same words twice. The writing app came out well. The video app was a plain list of file names with no pictures and no icons. That builder had read the look rules in pieces and missed two parts of them, then said it was done without seeing the window.

## Decision

1. **Ship the look as files to copy.** `look/` holds one stylesheet, one page with empty parts, and a small script for the few behaviors that kept going wrong. Nothing in it talks to an AI tool, stores a chat or runs a command.
2. **Ship a picture of each craft,** so the builder has something to aim at that isn't a description.
3. **Ship the check that takes the pictures.** It uses the Mac's own web view, so it works on a computer with no extra browser. Phase 0 can't pass without its report.
4. **Everything else stays a spec.** The service, the window, the panels' real behavior and every module are still built from scratch.

## What we tried first

More rules, in more places. A builder that skims will skim those too. A stylesheet can't be half-read.

## Consequences

- Apps will look related on the first day. Their color, name, panel and files make them different, and changing the rest is encouraged.
- The files are plain CSS, HTML and JavaScript, so they fit any stack the interview picks.
- The check runs only on a Mac. Everywhere else the person sends a picture.
