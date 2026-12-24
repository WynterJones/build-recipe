# What I kept in Build

December 2026 · Reference edition 1.6

I kept closing the wrong window. I wanted to walk away, open my phone, and see the same conversation. That one annoyance chose the architecture. Find yours before borrowing mine.

## The part worth proving first

Use a project you can throw away. Ask a real coding agent to write a short file. Close the studio while the task is running. Open it again. Can you see the original request, the answer and the file? Now try closing it while the agent is waiting for permission. It should still be waiting for you.

The window is a client. The background service owns the conversation. Sleep, shutdown and loss of the host are separate failure cases. Show an interrupted state when recovery is impossible. Never silently run the request twice.

## Four things I made from there

| When I… | I reach for… | Smallest experiment |
| --- | --- | --- |
| Need to see what changed | Mac workspace | Put the conversation, touched files and a diff beside each other. Select a reply and ask a side question without interrupting a running task. |
| Leave my desk | iPhone | Reopen the same thread, read the last answer and respond to a waiting decision. |
| See a problem on a page | Pencil on iPad | Freeze the preview, circle the problem and send the marked image back to the originating chat. Keep an inbox for reports I still need to read. |
| Think of something on a walk | Apple Watch | Dictate a prompt note, get a short acknowledgement and find it on the Mac later. |

Start with **one** of these. You might only need a web page on your phone. Building four native apps on day one would be a very strange way to save time.

## What I added next

The first four came from leaving my desk. These came from staying at it all day.

| When I… | I reach for… | Smallest experiment |
| --- | --- | --- |
| Ask “how's it look on a phone?” | Mini Browser | Open your local page at 390×844 beside the chat. Leave everything else out. |
| Wonder how much I've got left | Usage bar | Show one number and one reset time for the agent you use most. Add pacing hints once you trust the number. |
| Line up the next three things | Prompt queue | Queue one prompt with a screenshot. Can you still tell which screenshot it is? |
| Let an agent wander into another project | Folder following | Update the folder button when a file changes somewhere else. |
| Lose track of six chats | Command chat | Ask one chat to open one other chat. Read the prompt it wrote before you give it more. |
| Need the other computer's screen | Remote Screens | Look first. Add the mouse and keyboard later. |

The newest ones are about running several chats at once.

| When I… | I reach for… | Smallest experiment |
| --- | --- | --- |
| Start a second chat on the same project | Its own copy | Open two chats on a throwaway project and have each change a different file. Check that both changes come back. |
| Fill up this computer | Overflow | Send one chat to the other machine. Don't automate it until you've done that by hand a few times. |
| Finish something and never file it | Settling | Let the chat ask to settle. Look at it once, then let it go. |
| Look away while it works | Sounds | One sound for done and a different one for “I need you”. |
| Come back to a long answer | Unread landing | Open the chat at your own last message, with the answer right under it. |

You don't need this list. Most of it only makes sense once you've got several agents going for hours. Skip anything you wouldn't miss next week.

I also took things out. Streamer Mode and dictation are gone, and the separate companion became part of the command chat. The workflow menu had more modes than I used, so five went and three stayed: several attempts at once, a second model checking the first, and a council for decisions.

## If you don't write software

The part worth proving first is the same: close the window, open it again, and the task is still there. After that, the only thing that changes is what sits beside the chat. A folder of clips, a track, a draft, notes on your team or an export from your shop.

[Craft panels](../modules/craft-panels/SPEC.md) has a first one for each. Pick one and use it for a week. Build itself is made around code. The panels for the other five are new in this recipe, so treat them as a starting point and expect to change them.

## How Build changes Build

1. Notice the thing you repeated. I kept taking screenshots, opening a new chat, pasting the image and explaining where it came from.
2. Capture a narrow request. Quick Capture now brings a selection into a new chat. Show what will leave the machine, let me remove the attachment, and keep the draft editable.
3. Try the change while the worker is busy. Reload just the interface. Keep the running turn, scroll position and draft intact.
4. Decide what earns a permanent spot. The usage view counts sessions separately from prompts, foreground time separately from agent runtime. Leave a shortcut optional if it helps once a month.

Write the person's own loop into the project decisions. Choose a task, a visible outcome and one reason to remove the feature. See [daily use](../modules/daily-use/SPEC.md) and [companion screens](../modules/remote-and-mobile/SPEC.md) for constraints. The examples describe my setup. The contracts specify what your implementation needs to prove.
