# Interactive Interview Protocol

The interview exists for two purposes: **confirm the user's own `IKIGAI.md` (why their version should exist)** and **produce a clean, validated `.recipe/lock.yaml` and `.recipe/decisions.md` in the user's new project directory** so you build *their* version of Build rather than guessing.

Keep the interview fast, sharp, and low-ceremony. Never turn it into a 30-question form.

---

## Step 0 — Use What They Already Answered

Someone may arrive with one line of answers from a setup guide:

```text
craft=music,video level=full os=mac tools=claude,codex hosting=none always_on=later
```

`answers` in `interview/questions.yaml` lists every key and value. Every key is optional.

1. **Reject what you don't recognise.** An unknown key or value gets one clear sentence, such as “`craft=gardening` isn't one I know. Pick from video, music, code, writing, people or business.” Never guess a close match.
2. **Skip what it settles.** Don't ask a question the line already answered.
3. **The computer wins.** When detection disagrees (the line says `tools=codex` and only `claude` is installed), say what you found and ask which one they want.
4. **Reuse their files.** If they already have a reason, checks or a never list from the same setup, start from those files. Don't ask for the same thing twice.

**`level=light` means no app.** Stop here and don't write any files. Offer the `first_task` from `profiles/crafts/<craft>.yaml`, which works in the AI tool they already have. Light is finished in its own right. They can come back for the app later and keep everything.

**`level=full`, or no level at all,** carries on below.

**`os=windows`:** nobody has run this recipe on Windows, natively or through WSL. Say that, and offer light. If they'd still like to try, treat it as an experiment: write the choice in `deviations`, and don't call a phase passed until its checks really ran there.

---

## Step 1 — Auto-Detect First (Zero Questions Needed)

Before asking the user anything, run lightweight read-only checks on their local machine (only if your environment allows shell execution; otherwise ask):

- **Operating System & Arch:** `uname -s` / `uname -m` (macOS or Linux, x86_64 or ARM64)
- **Installed Native Harnesses:** Check `command -v claude`, `command -v codex`, `command -v agy`, `command -v opencode` and record their versions (`--version`).
- **Available Toolchains:** Check `node`/`pnpm`, `go`, `rustc`/`cargo`, `python3`, `git`, `tailscale`, `xcodebuild`.
- **Likely Workspace Root:** Check if `~/Work`, `~/Projects`, `~/Code`, or `~/dev` already exists.
- **A free port:** if something already answers on `127.0.0.1:7420`, pick another port and record it as `project.port`. Leave whatever is running alone. Do the same with `project.stateDir` if `~/.build` already exists.

Present a compact 4–6 line summary of what you detected so the user sees you already did the legwork.

---

## Step 2 — Confirm `IKIGAI.md` First (Before Stack & Modules)

Before choosing profiles or modules, settle *why* the user is building this (following [ikigai.wynter.ai](https://ikigai.wynter.ai)):

1. Share this recipe's root `IKIGAI.md` (`Reason`, `For`, `Without it`, `Never`, `Enough`, `Verdict`) as a starting draft.
2. Ask if that reason fits them as-is or if they want to sharpen it for their own workflow. Push back on vague answers or buzzwords, and enforce the one-sentence `Reason` rule (`This exists so that [who] can [action] without [pain]` — **no `"and"`**).
3. If the user realizes they don't actually need to build their own version (`Verdict: Don't do this project.`), respect that verdict and stop cleanly without scaffolding code.
4. Once `Verdict: Build it.` is confirmed, use `IKIGAI.md` as the scope filter for every module choice below.

---

## Step 3 — Ask At Most 7 Questions

Use `interview/questions.yaml` as your guide. Follow these rules:

1. **Skip questions already answered by detection** unless there's a meaningful choice (e.g., multiple harnesses detected — confirm which is primary).
2. **Ask only questions that change an architectural decision.** Every question must map to a profile, stack choice, workspace path, or enabled module.
3. **Offer a crisp recommended default** for every question so the user can reply with "defaults" or tweak just 1–2 answers.
4. **Group questions cleanly** (1–2 tight batches, never 7 separate back-and-forth turns).
5. **Talk about their work.** Someone who makes music doesn't need to hear about daemons. Ask in the words of the `ask` lines and keep the technical names for the plan.
6. **Say what it costs.** Their own AI plan does the building. Phase 0 is the biggest single piece, so say so before you start it.
7. **Default to starting lean:** Recommend `01-local-single-harness` first. Move to `02-multi-harness-studio` for an explicit handoff need or `03-multi-machine-and-mobile` for remote work. Leave companion screens off unless selected.

---

## Step 4 — Resolve Conflicts & Confirm the Plan

Before writing any code:

- Check for conflicts:
  - Every entry in `screens` requires `remote-and-mobile` (networked daemon + bearer pairing).
  - `handoff-and-workflows` requires at least 2 harnesses (or 1 harness for `/btw` aside & workflows only).
  - `craft-panels` needs at least one entry in `crafts` and one in `craftPanels`. Start with the craft's first panel. Every panel in the list must belong to a craft in the list.
  - `overflow` needs `parallel-copies`, `remote-and-mobile` and a second computer they own that's already awake.
  - `always-on-helper` needs `helper`. If they don't have a second computer or a separate account to give it, leave the module out (`decisions/12-the-helper-is-a-separate-worker.md`).
  - `command-chat` needs a limit on running chats and an approval choice for its app tools. Write both in `.recipe/decisions.md` (`decisions/07-command-chat-without-a-middleman.md`).
  - The desktop app needs the tools in `spec/desktop-app.md`. One question can cover all the missing ones, as long as it lists each tool with what it's for and its size, and says they can say no to any of them. If they say no to one the window needs, or can't install it, use the browser page and record it.
  - Native iOS companion requires macOS + Xcode + Apple Developer account (for APNs); otherwise recommend responsive mobile web over Tailscale.
- Show a short **Build Plan Summary**:
  - Target directory (e.g., `~/Work/my-build`)
  - Their craft, its first panel and the first task they'll use it for
  - Selected profile & tech stack
  - Primary + secondary harnesses
  - Enabled modules (and explicitly omitted modules)
  - Their color, and what will be installed with its size
  - What Phase 0 will prove first

Wait for a simple confirmation ("looks good" / tweaks) before scaffolding.

For the extras question, start from their craft. Name its first panel, offer its later panels, and then at most one repeated task from the field guide. Store `crafts` in the order they gave them, and chosen panels in `craftPanels` with the `craft-panels` module. Store chosen `dailyWorkflows` with the `daily-use` module, chosen `workflowModes` with `handoff-and-workflows` and chosen `screens` with `remote-and-mobile`. Suggest one or two. Nine daily workflows on day one is somebody else's studio. Omit unselected arrays. A mesh without mobile clients needs no screens. Explicit choices override profile defaults. Use the current SPEC_VERSION. Never replace a working lock during an upgrade. Show the diff and confirm first.

---

## Step 5 — Initialize the User's Repo, `IKIGAI.md` & Lockfile

Inside the **user's new target directory** (never inside this recipe repo):

1. Initialize git (`git init -b main`).
2. Write the confirmed `IKIGAI.md` at the root of their new repository (6 headings, fits on one screen).
3. Create `.recipe/lock.yaml` conforming to `interview/profile.schema.json`.
4. Create `.recipe/decisions.md` summarizing:
   - The user's answers and workspace root
   - Chosen stack (and any intentional deviations from the reference Tauri + React + Go stack)
   - Enabled modules and explicit non-goals
   - Detected CLI versions at build time
   - Their craft, and why each panel earned its place
5. Copy this recipe's `acceptance/` and `spec/contracts/` folders into `.recipe/`, so a later session can run the checks without this checkout. Commit `.recipe/` with the app.
6. Proceed directly into `phases/P0-vertical-slice.md`. It ends with an installed app in their color, with their first craft panel in it. It's fine to stop there for the day.
