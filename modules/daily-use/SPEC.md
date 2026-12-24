# Daily use · optional after P2

Pick the friction that came up in the interview. Record enabled workflows in the lock and omissions in the decision log. The host stores private state under its own application directory.

### Capture

Open a reviewable draft from an explicit screenshot selection, clipboard text or a browser URL. Acquire screen permission only on demand. If permission is denied, keep ordinary paste working. Show the destination workspace, image and URL before sending. Strip credentials, fragments and query parameters from inferred URLs. Cancel discards the temporary image. A retry after reconnect must attach the same selection only once.

### Aside and background work

Select part of a response and ask a side question. Scope it to that selection and the originating session. Keep the main draft and running turn untouched. Only insert an answer back into chat on explicit request. Expand a background task to inspect its parent, latest public output, elapsed time and available usage. Never display private model reasoning or assume a disconnected task finished.

### Local history

Use the authenticated session summary and telemetry contracts. Count a prompt once at send, a turn at termination, and a chat once at creation. Use unique event IDs for retries. Bucket by the chosen reporting timezone. Pause collection, rotate by retention window, and let the owner clear telemetry independently of chat history.

* Keep foreground activity separate from accumulated worker duration. Concurrent workers can add up to more than 24 hours in one day.
* Sessions retained now and chats created since tracking began have different denominators. Display the date window for each series. Use an unknown value for missing coverage.
* Store counts and durations only in rollups. Exclude message text, screenshots, URLs, paths, tokens used for authentication and customer identifiers. Never export without the owner's action.

### Preview a page beside the chat (`preview`)

A small browser window that floats over the studio, so checking a change doesn't mean leaving the conversation. Give it an address bar, a handful of tabs and fixed sizes for a phone, a tablet and a desktop. The reference uses 390×844, 768×1024, 1280×800 and 1440×900, plus a size that follows the window, with zoom from 35% to 125%.

* **In a desktop shell, use a real browser view.** Tauri and similar shells can host a separate web view beside the main one. Pages that refuse to be framed just work, sign-ins last and most of the copy rules below aren't needed. Give it its own storage, no bridge to the app and no daemon token. Cap the tabs (12 in the reference). In a browser-only app, use the frame described next.
* Load the page directly first. Some sites refuse to be framed. When the probe says so, offer a read-only copy fetched by the daemon and label it, because it won't behave exactly like the real page. If the probe itself fails, try the direct page.
* The fetched copy follows [ADR 09](../../decisions/09-embedded-pages-and-remote-screens.md): GET only, no scripts, no private addresses, no studio credentials, a time limit and a size limit.
* Keep links opening in the person's normal browser until they choose this one.
* Don't promise history you can't see. Clicks inside a framed page aren't visible to the studio.
* It's for the person. An agent doesn't get to drive a browser that's signed in as them.

### Know what's left (`usage`)

One slim bar with the percent used, the reset time and a short pacing hint for each native harness. Lead with whichever window is most used. Show a clock time when the reset is today and a date when it isn't. Refresh about every 90 seconds, and say when a reading is old or missing.

Work out the hint from the percent used and how much of the window has gone. The first match wins:

| Hint | Short window (hours) | Long window (days) |
| --- | --- | --- |
| Resets soon | 85% used and under 30 minutes to go | 85% used and under 8 hours to go |
| Near cap | 90% used | 90% used |
| Use it | 30% left and under 90 minutes to go | 25% left and under 36 hours to go, or 30% left with 62% of the window gone |
| Pace it | 75% used, or 55% used while 22 points ahead of the clock and under 78% of the window gone | Same |
| Plenty left | 75% left, or 45% left while 16 points behind the clock | Same |
| No hint | Anything else | Anything else |

The bar is advice. It never picks a harness, delays a turn or spends a reset credit. Take readings from each vendor's own CLI or session stream, and never from its stored login.

### See what's queued (`queue`)

Prompts sent during a running turn wait in a visible stack above the composer. Hover or focus fans them out. Show up to four image thumbnails, a count for the rest and a larger preview on hover that stays on screen. Each one can be edited, removed or sent now. Keep the text, images and order through a reload. A queued prompt goes out once, and only after the turn ahead of it ends.

### Follow the folder (`follow`)

When the agent moves into another project, move the folder button, theme, branch and changed files with it. Act on evidence:

* A directory change or an edit moves it right away. A read has to happen twice in a row, unless the chat is still at the workspace root.
* Only follow into existing first-level folders under the workspace root.
* If nothing moved during the turn, use the end of it only when exactly one folder was both changed and named in the reply.
* A folder picked by hand during a turn holds until that turn ends. Turn this off in discussion, companion and command chats.

The session's folder really moves, so the next turn starts there. Show the change where the person will notice it and let them put it back. The permission mode and extra folders stay as they were. This reads tool calls, so a command that failed can still move it.

### Finish and find (`tidy`)

Three lists: Active, Settled and Archived. Finished chats leave the first one without anybody filing them.

* Settling, the review step and the 3-day archive follow [ADR 05](../../decisions/05-thread-settlement-and-safe-cleanup.md).
* A chat waiting for review stays in Active and looks different from one that's simply unread.
* Search looks inside messages as well as titles, in whichever list is open. Show the line that matched. If another list has matches, say how many.
* Filter by project, AI tool and date. Show which filters are on, with one click to clear them.
* Opening an old chat doesn't move it. Sending a message does, back to Active.
* Search runs on this computer and returns the first 50. Load a chat's full history only when it's opened.

### Know by ear (`sounds`)

A short sound when a chat needs you or finishes, so you can look away.

* One sound for each role: a chat finished, a chat needs approval and, if there's a command chat, the command chat replied. Let a folder or a single chat have its own.
* Wait about 2 seconds after a turn ends before playing anything. Agents often stop and start again, and a false chime teaches people to ignore it. Approvals play right away.
* One finished turn plays once, even if the window reconnects or has two tabs open.
* Off, volume and “only when I'm looking elsewhere” are the settings that matter. Every sound also has something to see.
* Use sounds you have the right to use, and keep their license file. The person can add their own.

### Recording mode (`recording`, retired)

Not offered since 1.6, because the reference app took it out. If an older lock names it, build it from [ADR 08](../../decisions/08-private-by-default-recording.md) and run its check.

### Proof

Use a disposable project and a real session. Run the enabled AC-DAILY scenarios, reopen the app, compare the persisted result to the intended workspace and clean up test data. Record skipped workflows explicitly.
