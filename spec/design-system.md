# Look and Layout

The first version someone opens should already look like an app made for their work. Not a test page, and not a developer tool with their files in it. Build the look in Part B of [Phase 0](../phases/P0-vertical-slice.md), before you show them anything.

Everything here comes from two choices they make: one color, and light or dark.

---

## 1. The Look

### One color, the rest worked out from it

They pick **one accent**. If they don't care, use the `accent` in their `profiles/crafts/<craft>.yaml`. Every other color carries a trace of its hue, which is what makes the window feel like one thing instead of grey boxes.

Take the accent's hue `H` and chroma `C` in OKLCH and work out the rest (lightness, chroma, hue):

| Token | Light | Dark | Used for |
| --- | --- | --- | --- |
| `canvas` | `1 0 H` | `0.19 0.012 H` | The chat, pages and lists |
| `side` | `0.968 0.007 H` | `0.225 0.014 H` | Chat list, craft panel, message box |
| `line` | `0.89 0.012 H` | `0.335 0.02 H` | Hairlines |
| `text` | `0.25 0.02 H` | `0.95 0.012 H` | Anything they read |
| `quiet` | `0.48 0.022 H` | `0.77 0.02 H` | Dates, sizes, the unselected chats |
| `picked` | `0.925 0.028 H` | `0.32 0.04 H` | The selected row, chips |
| `bubble` | `0.955 0.016 H` | `0.29 0.028 H` | Their own messages |
| `accent` | `0.45 min(C, 0.15) H` | `0.79 min(C, 0.14) H` | See below |
| `on-accent` | `1 0 H` | `0.2 0.04 H` | Text on the accent |

Every text pair in that table is at least 5:1, checked at every third degree of hue. When a color doesn't fit the screen's range, lower its chroma and leave its lightness alone. For a black or grey accent, set every chroma to 0.

The accent is for the one main button in an area, the open tab, a playhead, a ticked box, links and the text cursor. Use it anywhere else and it stops meaning anything. Waiting is amber and a failure is red, always with a word beside it.

**Light and dark both ship.** Follow the computer, with a small switch at the bottom of the chat list for System, Light and Dark. Give the window the right background before the page loads, so it never flashes white. `obsidian-dark` in an older lock means near-black neutrals (`#09090b`, `#0d0d10`, `#141418`) with no tint.

### Type

- Use the computer's own interface font. It's already there and it looks native.
- Reply text 15px on a 1.5 line. Lists 14px. Dates and sizes 13px. Panel titles 16px. Nothing under 12px.
- Two weights do nearly everything: regular, and semibold for titles, the selected chat and buttons.
- Their own writing gets a serif at 17px on a 1.6 line, no wider than 66 characters. It should feel like a page.
- Monospace is for code and the exact command in a permission card. Nowhere else.
- Line numbers up in columns of times, sizes and money (`tabular-nums`).

### Space and shape

- Space comes in 4, 8, 12, 16, 24 and 32. Give the chat and panel 16 to 20 of padding.
- List rows are 36 to 40 tall. Buttons are 32 to 36.
- Corners: 8 for buttons and rows, 12 for cards and the message box, 14 for their message bubble.
- One hairline around a group, and lines between its rows. Never a box inside a box inside a box.
- Shadows are for things that float, like a menu. Panels don't float.
- Movement takes under 200ms and stops when the computer asks for less motion.

### Controls

- One filled button per area. The others are outlined or plain.
- No bare browser controls. A folder, AI or permission choice reads as quiet text with an icon, and opens a small menu.
- One icon set, 16px with a 1.5 stroke. Lucide is free and fits. An icon alone needs a label for screen readers.
- Show hover, focus and pressed. The focus ring is the accent, 2px, and only for the keyboard.

### Words

Say what happened in words they'd use. File names, never full paths. No tool names, no session ids, no “idle”.

| The program says | The app shows |
| --- | --- |
| `Edit`, `Write` | Changed chapter-04.md |
| `Read`, `Grep`, `Glob` | Read 3 files |
| `Bash` | The agent's own description, or “Ran a command” |
| `thinking` | Thinking, then Thought for 6 seconds |
| `running`, `needs_approval`, `error` | Working, Needs you, Stopped with a problem |

Everything underneath is still there. One click opens the exact input and output.

---

## 2. The Window

```text
┌ window buttons ─┬────────────────────────────────┬──────────────────────────────┐
│  + New chat     │  The missing loaf              │ [Draft]  Versions          × │
│                 ├────────────────────────────────┼──────────────────────────────┤
│  The missing l… │        ( their message )       │ chapter-04.md    1,284 words │
│  Does chapter…  │  The reply, as plain text      │ ┌──────────────────────────┐ │
│  Ages and dates │  ✓ Changed chapter-04.md       │ │  the page, in a serif    │ │
│                 │ ┌────────────────────────────┐ │ │  the pointed-at line is  │ │
│                 │ │ ▢ chapter-04.md, 1 sentence│ │ │  marked                  │ │
│                 │ │ Use the first one, but…    │ │ └──────────────────────────┘ │
│  System ▾       │ │ folder · Claude · Asks  (↑)│ │ (Quote in chat)              │
└─────────────────┴─└────────────────────────────┘─┴──────────────────────────────┘
     220-260                  480 or more                40-45% of the window
```

With a craft, the panel starts open whenever all three parts fit. Without one, it starts closed.

**When they don't all fit, the chat keeps its 480.** The chat list folds away first, behind a button. If that isn't enough, the panel covers the chat, with one press to go back. A built app that skipped this squeezed the chat to 281 pixels in a small window. Long names end in “…” and never wrap onto a second line.

### Chat list (`Cmd/Ctrl+B`)

- **New chat** at the top (`Cmd/Ctrl+N`), then one line per chat. The selected one is filled with `picked`.
- **A chat names itself.** The moment the first message is sent, name it from their words: drop greetings and filler, keep the first 2 to 6 words that mean something. After the first reply, ask the same AI tool once, in the background, for a better 2 to 6 word name. Ask for it the way a person would jot it down, so “The missing loaf” and not “Locked Door Loaf Edit”. Use its smallest model with no tools, and keep the first name if it fails. Skip that second step for a tool whose terms don't allow it (`agy`), or when they'd rather not spend the plan. A name they type is never replaced.
- **An empty chat isn't a chat yet.** It joins the list with its first message. Pressing New chat twice gives one empty chat, not two.
- A spinner while it's working, amber and “Needs you” when it's waiting. Those float to the top. No dots that look like unread messages.
- Two folders with chats in them? Add the folder name in `quiet`. With one folder, leave it out.
- After more than one AI tool is added, a small dot says which: Claude `#e59560`, Codex `#34d399`, Antigravity `#818cf8`, OpenRouter `#38bdf8`, local `#c084fc`.

### The first time it opens

The empty window is the first thing they see, so it has to welcome them.

- A line in their words, from the reason in their `IKIGAI.md`. For example, “What are we working on in the-night-baker?”
- Three `starters` from their craft, with a real file name from the folder filled in. A click puts the words in the message box. It never sends.
- The craft panel, already showing their files.
- With no files yet, name the folder and the kinds of file that show up, and offer to choose another folder.

### Chat

- Their message sits on the right in a soft bubble, no wider than 85%. The reply is plain text on the canvas, no bubble, no wider than about 70 characters.
- **Render Markdown** as clean headings, lists, tables, links and code. Sanitize it. Never show raw asterisks. Keep single line breaks, which Markdown normally throws away. Without that, a poem, a verse or a page of dialogue runs together.
- Steps the agent took fold into one quiet line with a tick, like “Changed shots.md, 3 lines”. The same step twice in a row is still one line, “Ran 2 commands”. Thinking folds into one line once it's done.
- Follow the reply as it grows, and stop the moment they scroll up.
- **Unread opens where reading starts.** A chat with a reply you haven't seen opens with the last line of your message at the top and the reply right under it. A running chat, a waiting approval or a reply that fits on screen opens at the end. Stop holding the position as soon as the person scrolls.
- Selecting text in a reply offers **Quote**.
- **Copy without the app:** `Cmd+C` and the Copy button write clean HTML and Markdown. Keep headings, lists, tables, links and code indentation. Leave out app colors, buttons, timestamps and unsafe links, so it pastes properly into a document or an email.

### Permission card

This is the one moment they have to decide something, and most people can't read a script. In order:

1. **A plain question** as the title. “Change chapter-04.md?” “Make a new file, fixes.md?” “Read a file outside this folder?” “Run a command in the-night-baker?” Never “Allow Bash?”. Don't claim to know what a command does. A command they've named themselves, like a project's tests, can use that name.
2. **Why**, in the agent's own words and marked as its words: “Claude says: compare the loudness of both mixes”. Claude Code sent a reason on only one of three cards in a real build. When a command comes without one, say “Claude didn't say why. It's fine to say no and ask.” Leave that line out for a change to a file, because they can read the change.
3. **Exactly what**, always in view. For a file, the lines that change. Mark single words only when most of the line stays the same. When more than about a third of it changes, show the old version and then the new one, each in one piece. For a command, the command in monospace. Past 4 lines, fold it with **Show all**.
4. **Allow once** is the filled button. **Don't allow** is outlined. **Allow this for the whole chat** is plain text. `Y`, `N` and `A` work when the card has focus and no text box does.

### Message box

- One card at the bottom. What they pointed at becomes a **chip** at the top (“chapter-04.md, 1 sentence”) with a way to remove it. Then their words. Then a quiet row: folder, AI tool, permission mode, and a round or square arrow button in the accent. While it's working, the arrow becomes Stop.
- Say the permission mode in words: Asks first, Edits without asking, Plans only, Decides for itself.
- The chip is only how it looks. The agent gets the plain reference from `modules/craft-panels/SPEC.md`, and the sent message shows it as a small quote above the bubble.
- It grows with the text up to about a third of the window.
- Paste or drop an image and it shows as a thumbnail, on this computer or a remote one.
- `@` finds a file or folder. `/` lists the AI tool's own commands. Queued prompts stack above the card when `queue` is on. Menus open next to what opened them and never run off the window.

### Craft panel (`Cmd/Ctrl+\`)

The person's own panels are the first tabs. [Craft panels](../modules/craft-panels/SPEC.md) says what each one shows and how it should look. **Files** (touched this session, preview, mention) and **Git** (diff, click a line to ask about it) are for someone who picked `code`. Leave them off for everybody else unless they ask.

### Terminal (`Cmd/Ctrl+J`)

A real terminal in the chat's folder, closed by default. Leave the button out for someone who didn't pick `code`. They can turn it on later.

---

## 3. Window Details and Shortcuts

- **Mac:** the window buttons sit in the top left of the chat list, with room around them and no second title bar. The strip along the top drags the window.
- **Scrollbars** are 6px, rounded, and only show while scrolling or on hover. They never move the layout. Draw them yourself. A Mac with a mouse plugged in shows its own thick ones all the time.
- **Keyboard:** everything works without a mouse, in a sensible order.
  - `Cmd/Ctrl+N` new chat, with the cursor in the message box
  - `Cmd/Ctrl+K` command menu: jump to a chat, switch folder or AI, show a panel
  - `Cmd/Ctrl+\` craft panel, `Cmd/Ctrl+B` chat list, `Cmd/Ctrl+J` terminal
  - `Cmd/Ctrl+Shift+H` handoff, when that module is on
  - `Y` / `N` / `A` on a permission card
  - `Esc` closes a menu, then stops the reply
  - `Cmd/Ctrl+Alt+Shift+M` safe mode, when mods are on

---

## 4. Look at It Before They Do

Take a screenshot of the empty window, a chat with a reply, and a permission card. Do it in light and in dark, at 1440×900 and at 1100×720. Then open the pictures and look. Passing checks doesn't mean it looks right.

It isn't ready if you can see any of these:

- Two chats called the same thing, or one called “New chat”
- A grey box inside a grey box, or a bare browser menu
- More than one filled button in the same area
- A full path, a tool name, raw Markdown or a word like “idle”
- Text cut off, a sideways scrollbar, or a panel that doesn't fill its space
- Text under 12px, or two colors under 4.5:1
- An empty area that doesn't say what goes there

Fix the three worst things, take the pictures again, and only then show the person. Ask them what looks off. Put what they say in `.recipe/decisions.md`.
