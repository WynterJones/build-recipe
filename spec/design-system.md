# Look and Layout

The first version someone opens should already look like an app made for their work. Don't write the look from scratch. It's in [`look/`](../look/), ready to copy.

---

## 1. Copy It, Then Make It Theirs

Two AIs read the same rules in this file and built two very different apps. One looked finished. The other was a bare list of file names. So the good look is where you start now, and [ADR 13](../decisions/13-the-look-ships-as-files.md) has the reasons.

1. **Copy `look/look.css`, `look/page.html` and `look/parts.js` into the app,** and `look/read.js` for the people or numbers panel. Copy the files themselves. Don't retype them from memory.
2. **Open `look/pictures/<craft>.png` and look at it.** That's what you're aiming for, with their files in it. The work in it is made up.
3. **Make it theirs.** Set `--pick` to their color, put in their app's name, keep their craft's panel and delete the other five.
4. **Fill it.** Each repeated thing is a `<template>` in the page. `look/sample.js` shows how every one gets filled. Never copy that file, because the work in it isn't theirs.
5. **Keep the class names.** The styles and the check below both use them. With React or anything else, move the same markup into components and keep the classes.

`look/parts.js` has the behaviors that went wrong in real builds: one press plays, a chat's first name, the permission card and its warnings, the line for each step, a sent message, Markdown, and what a panel left out. `look/read.js` reads messy notes and exports. Use those functions. Don't write your own.

Change anything they ask you to. Write it in `.recipe/decisions.md`, so the next session doesn't put it back.

---

## 2. Look at It Before They Do

**Phase 0 isn't finished until you've taken these pictures and opened them.** A page can pass every other check and still look wrong.

On a Mac this needs only Apple's Command Line Tools. It doesn't use a browser, and it doesn't ask for permission to record the screen.

```bash
mkdir -p .recipe/look && cp <this recipe>/look/check.swift .recipe/look/
swiftc .recipe/look/check.swift -o .recipe/look/check      # up to a minute, once
.recipe/look/check "http://127.0.0.1:<port>/#code=<one-time code>" .recipe/look
```

First send one real message that points at a file and asks for a list, and leave a second chat waiting on a permission card. The check opens a new chat, the reply and the card, in light and dark. Then it tries a small window, and opens the app a second time to see which chat it lands on. It measures what a script can measure, saves seven pictures and `report.txt`, and lists what's wrong.

**It can only find what's on screen, so don't test with tidy files.** For the people and numbers panels, take a first set in the test folder with the messy files from `acceptance/fixtures/crafts/` in it. For numbers, that's with `orders-two-currencies.csv` showing. A business app passed this check, then cut off the total and left an empty chart box on the person's own export.

1. Fix what it lists and run it again until the first line says `PASS`.
2. **Open the pictures.** Put them beside `look/pictures/<craft>.png`. Fix the three things that look worst, then take them again.
3. Show them to the person when you say it's ready. Ask what looks off.

It isn't ready if you can see a bare list where the picture has a player or a page, missing icons, a box inside a box, an empty area that doesn't say what goes there, or anything a developer would recognize and they wouldn't.

**Can't take pictures here?** On Linux, or without those tools, say plainly that you haven't seen the app. Ask them to open it and send you a screenshot, then look at that. Leave Phase 0 open until you have.

---

## 3. The Rules Behind It

For anything you add or change.

- **One color.** They pick one accent, or you use the `accent` in `profiles/crafts/<craft>.yaml`. `look.css` works out every other color from it, in light and dark, and words stay at 4.5 to 1 or better. Buttons and filled shapes use `--solid`, which is their color as they picked it, with white or near-black on top. Words, links and thin lines use `--accent`, a version that's easy to read. Backgrounds are almost grey. If somebody asks for dartboard red, the button is dartboard red in the dark too, never pink. The accent is for the main button in an area, the open tab, a playhead, a ticked box, links and the cursor. Waiting is amber and trouble is red, always with a word beside it.
- **Light and dark both ship.** Follow the computer, with a switch at the bottom of the chat list. Give the window the right background before the page loads, so it never flashes white. `obsidian-dark` in an older lock means near-black neutrals with no tint.
- **Type.** The computer's own font. Replies 15px, lists 14px, dates and sizes 13px, nothing under 12px. Two weights. Their own writing gets a serif at 17px. Monospace is for code and exact commands. Numbers line up.
- **Space.** 4, 8, 12, 16, 24 and 32. Rows are 36 to 40 tall. One hairline around a group, never a box in a box in a box. Shadows are only for things that float.
- **One filled button per area.** The rest are outlined or plain. No bare browser controls. Every choice has a small icon.
- **Movement** takes under 200ms and stops when the computer asks for less.
- **Words they'd use.** File names, never full paths. No tool names, session ids or “idle”. “Changed chapter-04.md”, “Read 3 files”, “Thought for 6 seconds”, “Needs you”. One click still opens the exact input and output.

---

## 4. The Window

Three parts: chats (232), the chat (480 or more) and their panel (40 to 45%). With a craft, the panel starts open. When they don't all fit, the chat list folds away first, then the panel covers the chat with one press to go back. `look.css` does this.

### Chat list

- **An empty chat isn't a chat yet.** It joins the list with its first message. Pressing New chat twice gives one, not two.
- **A chat names itself** the moment the first message is sent. `nameFrom()` takes it from their words, leaves out what they pointed at, and never stops halfway through a sentence. After the first reply, ask the same AI tool once, in the background, for a better 2 to 6 word name, the way a person would jot it down. “The missing loaf”, not “Locked Door Loaf Edit”. It says what they wanted, not how it went, so “Tidy the spare notes”, not “Declined Notes Deletion”. Use its smallest model with no tools and keep the first name if it fails or comes back over 32 letters. Skip that step for a tool whose terms don't allow it (`agy`). A name they type is never replaced.
- A spinner while it's working, “Needs you” in amber when it's waiting. Those float to the top.
- With two folders or two AI tools in the list, say which. With one, leave it out.

### A new chat

- A line in their words, from the reason in their `IKIGAI.md`, and three `starters` from their craft with a real file name filled in. A click puts the words in the message box. It never sends.
- Their panel is already showing their files, with one of them open.

### Chat

- **Replies go through `markdown()`,** and so do notes and drafts. It keeps single line breaks, or a poem runs together. It never makes HTML out of anything in the text, so there's nothing to sanitize. If you'd rather use a library, sanitize what comes out and run the same tests on it. A list that shows its own dashes looks broken.
- Steps fold into one quiet line each. **Use `stepLine()` from `look/parts.js` for all of them,** and `sameStep()` to decide which ones share a line. Don't write your own labels. “Changed league.py” is one file even when it changed twice. A yes or a no folds into the step, “Ran a command, you allowed it”.
- **A step that's waiting never reads as if it's happening.** While a card needs an answer, the card stands in for its own step. Steps queued behind it say “Wants to change league.py” with a shield, not “Changing” with a spinner. Pass `waiting: true` for that.
- **A step that a rule stopped didn't fail.** The rule worked. When a hook, a permission rule or a guard the person asked for refuses a step, the service gives it the status `blocked` with the reason in `detail`. `stepLine()` then says “Stopped before running a command” and why, with a shield and no red. Only call it blocked when the AI tool says a rule refused it. A command that ran and went wrong still says it didn't work.
- For a skill, the service puts the skill's name in `commandOrPath`, so the line can say “Used the brainstorming skill”.
- Follow the reply as it grows, and stop the moment they scroll up.
- A chat with a reply they haven't seen opens with their last message at the top and the reply under it. A running chat or a waiting card opens at the end.
- Selecting text in a reply offers **Quote**. Copying gives clean HTML and Markdown, without the app's colors or buttons.

### Permission card

Most people can't read a script, so plain words come first. `permissionCard()` builds it in this order:

1. **A question** with the file or folder in it. “Change chapter-04.md?” “Let Claude run a command in the-night-baker?” “Let Claude read still-02.jpg?” Never “Allow Bash?” The comment above the function lists every kind of request it takes. Don't pass a file or a web page off as a command, or it gets a command's warnings.
2. **Why**, marked as the agent's own words. “Claude says: compare the loudness of both mixes”. That's a claim, not a fact, so don't write it as one.
3. **What could go wrong**, worked out from the command itself and never from what the agent says about it. “It can delete files.” “It can send or fetch things online.” “It reaches outside this folder.” No warning doesn't mean it's safe, so never say it is.
4. **The exact command**, folded under **Show the exact command**. It's always there before they answer. A change to a file shows the old words and the new ones in full, because anyone can read those.
5. **Allow once**, **Don't allow**, and **Allow this for the whole chat**. That last one is left out when there's a warning. Reading is the exception, because an agent that makes itself ten pictures would otherwise ask ten times. There it says **Allow reading that folder in this chat**, and it covers reading files directly in that one folder, nothing deeper and no changes. It also answers any others from that folder that are already waiting. `Y`, `N` and `A` work when the card has focus.

### Message box

- What they pointed at is a chip, then their words, then a quiet row: folder, AI tool, permission in words, and a send button that becomes Stop.
- The agent gets the plain reference from [Craft panels](../modules/craft-panels/SPEC.md). The sent message shows it as a small quote. `sentMessage()` does that. Send what they pointed at in `mentions` and their words in `text`, and save them apart. The service puts each one on a line of its own for the agent, above their words. Mixed into one text, a name with a space in it, like `Robin Vale.md`, can't be told from the sentence after it.
- Paste or drop an image and it shows as a thumbnail. `@` finds a file. `/` lists the AI tool's own commands.

### Panels

[Craft panels](../modules/craft-panels/SPEC.md) says what each one shows. **Files**, **Git** and the **Terminal** are for someone who picked `code`. Leave them out for everybody else unless they ask.

---

## 5. Keys

`Cmd/Ctrl` with `N` new chat, `K` command menu, `\` panel, `B` chat list, `J` terminal, `Shift+H` handoff, `Alt+Shift+M` safe mode when mods are on. `Esc` closes a menu, then stops the reply. Everything works without a mouse, in a sensible order.
