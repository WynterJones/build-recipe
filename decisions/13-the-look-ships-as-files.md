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

## Did it work?

Once so far. The same model built the video app again from these files, with no browser and no help, and the first version matched the picture. The script passed the first time. Looking at the pictures is what found three more faults, like “1 seconds” and a tick on a step that was still running, and the builder fixed those before it said it was done. One build is a good sign, not proof, so keep comparing.

Using that app also showed where the files fell short. The permission card had no way to say “read a file”, so the builder passed the request off as a command and the card gave the wrong warning. A shared file with a gap in it spreads the gap to everyone, so fix it here first.

The same went for step labels, the chat that opens first and a strong accent in the dark. Each build wrote its own version and got a different one wrong. They're in `look/` now, with tests, and the picture check looks for two of them.

A people app added three more. A list item showed a raw dash, a sent message showed `@` and a file name, and the note reader it wrote left off the date “20 oct??”. That was the person who'd been waiting longest. So the files now read notes and exports too, in `look/read.js`. Totals are the main reason. A row that quietly doesn't count gives a number that looks right.

A business app used `look/read.js` and got the sums right, then hid them. One badly typed row stretched the table until the Total column was cut off, and two currencies left an empty box where the chart goes. The picture check said `PASS`, because it had nothing to say about either. Now the table wraps, the last amount stays in view, and the check looks for both.

## Consequences

- Apps will look related on the first day. Their color, name, panel and files make them different, and changing the rest is encouraged.
- The files are plain CSS, HTML and JavaScript, so they fit any stack the interview picks.
- The check runs only on a Mac. Everywhere else the person sends a picture.
