# Module — Craft Panels (`craft-panels`)

A panel is a small view of the files in one folder, sitting to the right of the chat. Someone cutting a video sees their clips. Someone running a team sees who they're due to talk to. The chat, the daemon and the message box stay the same for everybody.

Read [ADR 11](../../decisions/11-panels-are-views-of-files.md) and the person's `profiles/crafts/<craft>.yaml` first. Build only the panels named in `craftPanels`.

---

## 1. When to build them

The **first panel** of a craft is part of Phase 0, Part B. It's what makes the app feel like theirs, so it's there the first time they open it. It needs three things pulled forward from later phases, and nothing else:

- a folder choice on New chat, because a panel shows the chat's folder (`GET /api/workspace/folders`)
- path containment and the `Origin` check from `AC-P1-06`
- the panel on the right, copied from `look/page.html` and filled with their files

**Later panels** wait for P2. With two crafts, the first panel of each becomes a tab, and the first craft named is the one that opens.

---

## 2. Rules for every panel

1. **The files are the truth.** A panel shows what's in the chat's folder. Nothing lives only in the app, so someone could delete the app and still have all their work.
2. **Read first.** A panel never changes, renames, moves or converts media, exports or drafts. The only files a panel may write are the small text files named in section 4, and only when the person clicks.
3. **Point, don't send.** Every panel has one main action, and it's the panel's one filled button. It puts a reference in the message box as a chip, beside whatever they've already typed. It never sends. The person does.
4. **Say what can't open.** List it by name, say why in one line and offer **Show in folder**. Don't launch the file from the app. A double-click in the wrong place can run a program.
5. **Keep up.** When a file changes on disk, the panel shows it within about 3 seconds. Checking every 2 seconds while the panel is open is fine. Keep the scroll position and the playing track.
6. **Nothing pretends to be connected.** No panel mentions a calendar, a bank, a music program or a video site. If someone wants that link, it's a separate decision with its own keys and risks.
7. **Never open empty-handed.** When the folder has files, one is already chosen and showing. When it hasn't, name the folder, name the file types that show up there and stop.
8. **Nothing goes missing quietly.** Real files are messy. When a panel can't show, read or count something, it says so in one line under the list, with the first few names in it. A press shows the rest, in the person's own words. `leftOut()` in `look/parts.js` makes that line, and it goes in the panel's `.left`. It covers a file type the panel doesn't open, a date it can't read, a row it didn't count and anything past a limit.
   - Don't fill the gap with a guess. Don't show an empty result that looks like a real one either. “Nothing open” and “No changes” have to be true.
   - Files the person asked you to keep out are the exception. Say how many there are, not what they're called.

### References

The person sees a chip in plain words. The agent gets the file's name, relative to the chat's folder, so it can open it.

| From | What the agent gets |
| --- | --- |
| A moment in a clip or track | `@cuts/intro.mp4 at 0:42` |
| A stretch of audio | `@mix-03.wav from 1:10 to 1:24` |
| A line in a diff or draft | `@draft.md line 18: "the sentence"`, shown as “draft.md, 1 sentence” |
| Rows in a table | `@orders.csv rows 4 to 9` |

---

## 3. Reading files safely

The panel shows files that came from other people, inside a window that talks to a service that can run commands.

- **Stay in the folder.** Resolve the real path, including links, and refuse anything outside the chat's folder. Skip hidden files, installed packages and anything git ignores.
- **Text is text.** Clean Markdown before showing it. Don't run scripts, don't load images from the internet and never render HTML files. Show SVG as an image. Treat every CSV cell as words, even one that starts with `=`.
- **Media needs its own key.** A video or audio element can't send the daemon's token in a header. Give each file a separate token that works for that file only and expires (30 minutes in the reference). Never put the daemon token in an address.
- **Support range requests** (`206 Partial Content`). Without them the person can't skip through a long clip, and some players won't start at all.
- **Set limits and say when you hit one,** in the panel's `.left`. The reference lists 500 files, three folders deep, reads text up to 2 MB and CSV up to 20 MB or 50,000 rows.
- **Don't garble old files.** Some programs still save as UTF-16 or Windows-1252. If a file isn't valid UTF-8, try those before you show it, so Zoë stays Zoë. Some files aren't words at all, whatever the name says. When one starts with the bytes `50 4B 03 04` or `D0 CF 11 E0` it's an Excel file or a zip, so don't convert it. For a table, send the first line or so as it is, and `readTable()` says what to tell them.
- **Write carefully.** Before saving one of the small text files, check that it hasn't changed since it was read. If it has, reload it and say so. Write a temporary file, then rename it over the old one. Change only the lines you're saving. Everything else in the file stays exactly as it was, including the parts the panel couldn't read.

---

## 4. The panels

**First** panels are in bold. “Writes” is the full list of what a panel may save.

Every first panel is already laid out in `look/page.html`, and `look/pictures/<craft>.png` shows it filled in. Start from those. A panel should look made for that work. Later panels borrow from the first one in their craft.

### Video

| Panel | Shows | Writes |
| --- | --- | --- |
| **`clips`** | Video files in the folder, with length, size and a player. **Use this moment** puts the file and time in the message box. | Nothing |
| `shot-list` | `shots.md` as a list you can tick. A shot that names a clip links to it, and a shot whose clip is missing says so. Lines without a tick box still show, in their place, as plain words. | The tick in `shots.md` |
| `captions` | `.srt` or `.vtt` lines beside the player. The current line is marked, and clicking a line jumps there. A line whose time can't be read still shows, marked “no time”. | Nothing |

**How `clips` looks and works** (`p-clips`):

- The player is at the top, full width, with the newest clip that plays already in it. **Use this moment** is right under it, then the list.
- Every clip has a still, its length and its size. On a Mac, `qlmanage -t -s 640 -o <cache folder> <clip>` makes a still with nothing to install, and `mdls -raw -name kMDItemDurationSeconds <clip>` gives the length. If either comes back empty, use `ffmpeg` when it's there, or read it from the video in the page. A clip that has no still gets the film icon.
- Choosing a clip puts its still in the player. **One press on Play starts it.** `player()` in `look/parts.js` handles that.
- That still comes from somewhere in the clip, and the time says 0:00. So until they press Play or move the slider, the button says **Use this clip** and adds only the name. Otherwise they point at what they can see and the agent gets the wrong moment.
- Names show in full, on two lines when they need it.
- Clips that can't play come last, in the same kind of row, with a few words on why. A clip whose length can't be found says “length unknown”, not 0:00.
- Project files and anything else the panel doesn't open go in `.left`, by name.

### Music

| Panel | Shows | Writes |
| --- | --- | --- |
| **`tracks`** | Audio files with a waveform, a loop between two points and timed notes. | Notes in `notes.md`, one heading per track |
| `lyrics` | A `.md` or `.txt` lyric sheet split into its sections. Click a line to point at it. | Nothing |
| `compare` | Two bounces, one play button. Switching keeps the same moment. Say when their lengths differ. | Nothing |

**How `tracks` looks and works** (`p-tracks`):

- The waveform is the biggest thing in it, with the newest track already loaded. What's played is in the accent, the loop is a tinted band and each note is a pin.
- Work the waveform out from the file itself, about 90 bars, and draw it with `wave()`. Never draw a made-up one. While it's being worked out, say so.
- Play, the time, the loop and **Use this part** sit in one row. Then the notes, time first. The files come last, each with its length.
- A note with no time in it stays under its track and says “no time”. A heading in `notes.md` that doesn't match a track goes in `.left`, like “2 notes are under a name that isn't a track here: old mix”.
- When the waveform can't be drawn, say so where it would be. The track may still play.

### Code

| Panel | Shows | Writes |
| --- | --- | --- |
| **`changes`** | Files changed since the last commit, including new ones, with a `+/-` diff. Click a line to point at it. | Nothing |
| `preview` | A page from their own local server at phone, tablet and desktop width. Local addresses only here. The fuller version is the `preview` workflow in [daily use](../daily-use/SPEC.md). | Nothing |
| `checks` | The project's own test command, when it last ran, whether it passed and its output. The person confirms the command once per project. Ask again if it changes. | Nothing |

**How `changes` looks and works** (`p-changes`):

- Files first, with `+` and `−` counts, and the first one chosen. Its changes are already open underneath, then the next file's.
- Added and removed lines get a soft green and a soft red across the whole row, with line numbers in `quiet`. The line they picked is marked, and clicking it makes the chip. There's no other button.
- With nothing changed, say so and show the last commit's message and time.
- **Ask git for all of it.** `git status --porcelain -z --untracked-files=all` for the list and `git diff HEAD` for the changes. Plain `git diff` leaves out anything already staged, and plain `git status` shows a new folder without the files in it.
- Deleted and renamed files are in the list and say so. A picture, or a file too long to show, is in the list too, with why there's nothing to compare. Before the first commit, every file is new.
- A folder that isn't in git says that. “Nothing changed” would be wrong.

### Writing

| Panel | Shows | Writes |
| --- | --- | --- |
| **`draft`** | One `.md` or `.txt` file as it's being edited, with a word count. Select a sentence to point at it. | Nothing |
| `versions` | Earlier copies of the draft and what changed, by word. The app keeps a copy before each chat turn. **Put this version back** asks first and keeps the current one too. | Copies in `.versions/`, and the draft when they put one back |
| `sources` | Notes and PDFs in a `sources` folder. Point the chat at one, or at a page. | Nothing |

**How `draft` looks and works** (`p-draft`):

- A page, with real margins and a serif, open on the file they changed last. The file's name is a menu when there's more than one (`fileMenu()`).
- The word count sits across from the name. **Quote in chat** is underneath, beside when the file last changed, and it wakes up when a sentence is selected.
- The sentence they pointed at stays marked in soft yellow until they point at another one.
- `markdown()` in `look/parts.js` puts the draft on the page. Anything it doesn't know shows as they typed it. If a file is too long to show, say which part is on the page. The word count still covers all of it.
- `.docx`, `.pages` and other files it can't open go in `.left`, by name.

### People

| Panel | Shows | Writes |
| --- | --- | --- |
| **`people`** | One note per person: name, role, last talked, next talk and open items. Whoever is due comes first. | Nothing |
| `next-meeting` | One page for one conversation: what you said you'd do, what they said they'd do, and questions. | `meetings/<date>-<name>.md` |
| `follow-ups` | Every open tick box across the notes, with whose note it's in. Lines that say “not done” or “to do” show too, without a box to tick. | The tick in that note |

A note can be written any way they like. This layout is the tidy one, and it's what to suggest when they ask. A missing line shows as “not set”, never as a guess:

```text
# Robin Vale
role: Editor
last: 2026-12-10
next: 2027-01-07

- [ ] Send the new brief
```

**How `people` looks and works** (`p-people`):

- Initials in a circle, the name, then role and last talked underneath. The next date and the open items line up on the right, in words: “Today”, “Thu”, “6 Jan”, “2 open”.
- Whoever is next is already chosen, with their note open below, put there by `markdown()`. Its tick boxes don't change the file. Ticking is for `follow-ups`.

**Real notes are messy,** so don't write your own reader. The service sends each note's text, and `readPerson()` in `look/read.js` turns it into the words for that row. It knows the layout above. It also knows “last spoke 20 oct”, “next chat thurs 7 jan”, “mo - deliveries” and a diary with dates for headings. `byDue()` puts the rows in order.

- **A date it can't read shows in their own words,** like “last talked 20 oct??”, or as “date unclear”. The person is always in the list. They're often the one who's been waiting longest.
- **A note that isn't clearly about a person stays out of the list, and `.left` says so:** “1 note isn't clearly about a person: rota ideas.md”. Opening that line offers **Add to the list**. `add()` remembers it in the app and `isAdded()` says who to put in. Show the ones they added there too, with **Take out**. The note never changes.

Before the first note opens, say that whatever a chat reads goes to the company behind the AI tool they use. The panel itself sends nothing. Never add a score, a mood or a ranking.

### Business

| Panel | Shows | Writes |
| --- | --- | --- |
| **`numbers`** | A CSV as a table: sort, filter, total a column, one simple bar or line chart. The file name and its date stay in view. | Nothing |
| `documents` | Proposals, quotes and invoices as `.md` or `.pdf`. | Nothing |
| `this-week` | `week.md` with three headings: Decided, Next and Waiting on. Anything else in the file shows under them. | `week.md` |

**How `numbers` looks and works** (`p-numbers`):

- The newest CSV is already open as a table. Words line up on the left and numbers on the right, with the total in semibold at the bottom, in view however long the table is.
- An export with six columns fits, because words wrap and numbers and dates don't. In a wider one the last amount stays at the right edge while the others scroll. A total that's cut off is worse than none.
- Under it, one line says how many rows were counted and skipped. Then one bar chart of the last number column by the first column, with the picked row's bar in the accent. Every bar stands on the same line and uses the same scale, however many lines its name takes.
- With more than 12 rows, chart the last 12 and say so. When there's no number column or no total, leave the chart and its heading out. The line above it already says why. Never leave the empty box.
- With more than one file, its name is a menu of them. `fileMenu()` does that. `.xlsx` and `.numbers` files go in `.left`, by name, with “Save it as CSV to use it here”.
- Some files called `.csv` are really Excel files. `readTable()` gives those a `problem` and no rows. Put that sentence where the table goes, because it says what the file is and how to save a real CSV. Open the newest file that has rows first.

**Real exports are messy,** so don't write your own reader for these either. Totals are worked out by code, never by the model, and that code is `look/read.js`:

- `readTable()` copes with titles above the headings, other separators, quotes that hold commas and a total row of the file's own. `addUp()` adds a column. `isAmount()` says which columns are worth a total, so order numbers and years don't get one.
- **Every row in the file is in the table.** One that isn't counted is quieter. `countWords()` gives the line, like “4 rows counted, 1 skipped”, and `skipped()` gives `.left` each row it skipped and why: blank, not a number, a cell too many, or the file's own total. Lines above the headings go in `.left` too.
- **An amount the total missed is right under the total,** in the row's own words. `missed()` gives that line for `.missed`. The chat reads the file its own way and may add that row in, so this is how they see why the two numbers differ.
- `£1,200.50`, `(40.00)` and `1.200,50` are numbers. “To confirm”, 12% and `=1+1` aren't, and nothing gets rounded or guessed to make one fit.
- Two currencies in one column get no total, and the panel says why. Don't guess a currency that isn't there.
- When the table only draws part of a long file, say which part. The total still covers every row. A file over the limit gets no total at all, because half a total looks just like a whole one.
- Row numbers match a spreadsheet, so the top line of the file is row 1.

---

## 5. Layout

- One panel at a time on the right, 40 to 45% of the window, with small tabs for the others. It starts open when there's room. `Cmd/Ctrl+\` closes it, and the app remembers that.
- The chat keeps at least 480 pixels. On a narrow window the panel covers the chat, with a clear way back. It's never wider than the window, so check it at 390 pixels.
- The file list scrolls on its own, so a long folder doesn't push the player off the screen.
- Stills and waveforms are made from their files on this computer, kept in the app's own cache folder and never saved beside their work.
- When a file won't load, say which one and offer **Try again**. Don't leave an empty player.
- Panels use the same type, borders and colors as the rest of the app. A craft doesn't get its own theme.
- Everything works from the keyboard: move through the list, play, point, close.

---

## 6. Making your own

Answer these before adding a panel nobody listed. If one of them has no answer, it isn't a panel yet.

1. Which plain files does it read?
2. What does the person point at?
3. What does it save, if anything, and to which file?
4. What would they notice if it were gone next week?

Record it in `.recipe/decisions.md`. Leave it out of `craftPanels`, which only lists the ones above.

---

## 7. Proof

Run `AC-CRAFT-FILES`, `AC-CRAFT-SAFE` and `AC-CRAFT-POINT` for every panel you built, then that craft's own check. Test files are in `acceptance/fixtures/crafts/`. Copy them somewhere else first, because the checks change them. `people-messy/` and `orders-messy.csv` are written the way real ones are, so don't skip those.

Then do the craft's `first_task` for real, with the person's own file, and let them say whether the panel helped.
