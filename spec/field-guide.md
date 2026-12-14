# What I kept in Build

December 2026 · Reference edition 1.4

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
| Think of something on a walk | Pip on Apple Watch | Dictate a prompt note, get a short acknowledgement and find it on the Mac later. |

Start with **one** of these. You might only need a web page on your phone. Building four native apps on day one would be a very strange way to save time.

## How Build changes Build

1. Notice the thing you repeated. I kept taking screenshots, opening a new chat, pasting the image and explaining where it came from.
2. Capture a narrow request. Quick Capture now brings a selection into a new chat. Show what will leave the machine, let me remove the attachment, and keep the draft editable.
3. Try the change while the worker is busy. Reload just the interface. Keep the running turn, scroll position and draft intact.
4. Decide what earns a permanent spot. The usage view counts sessions separately from prompts, foreground time separately from agent runtime. Leave a shortcut optional if it helps once a month.

Write the person's own loop into the project decisions. Choose a task, a visible outcome and one reason to remove the feature. See [daily use](../modules/daily-use/SPEC.md) and [companion screens](../modules/remote-and-mobile/SPEC.md) for constraints. The examples describe my setup. The contracts specify what your implementation needs to prove.
