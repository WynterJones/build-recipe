# Interactive Interview Protocol

The interview exists for two purposes: **confirm the user's own `IKIGAI.md` (why their version should exist)** and **produce a clean, validated `.recipe/lock.yaml` and `.recipe/decisions.md` in the user's new project directory** so you build *their* version of Build rather than guessing.

Keep the interview fast, sharp, and low-ceremony. Never turn it into a 30-question form.

---

## Step 1 — Auto-Detect First (Zero Questions Needed)

Before asking the user anything, run lightweight read-only checks on their local machine (only if your environment allows shell execution; otherwise ask):

- **Operating System & Arch:** `uname -s` / `uname -m` (macOS Apple Silicon, macOS Intel, Linux x86_64/ARM64, Windows/WSL)
- **Installed Native Harnesses:** Check `command -v claude`, `command -v codex`, `command -v agy`, `command -v opencode` and record their versions (`--version`).
- **Available Toolchains:** Check `node`/`pnpm`, `go`, `rustc`/`cargo`, `python3`, `git`, `tailscale`, `xcodebuild`.
- **Likely Workspace Root:** Check if `~/Work`, `~/Projects`, `~/Code`, or `~/dev` already exists.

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
5. **Default to starting lean:** Recommend `01-local-single-harness` first. Move to `02-multi-harness-studio` for an explicit handoff need or `03-multi-machine-and-mobile` for remote work. Leave companion screens off unless selected.

---

## Step 4 — Resolve Conflicts & Confirm the Plan

Before writing any code:

- Check for conflicts:
  - Every entry in `screens` requires `remote-and-mobile` (networked daemon + bearer pairing).
  - `handoff-and-workflows` requires at least 2 harnesses (or 1 harness for `/btw` aside & workflows only).
  - `command-chat` needs a limit on running chats and an approval choice for its app tools. Write both in `.recipe/decisions.md` (`decisions/07-command-chat-without-a-middleman.md`).
  - `tauri` desktop shell requires Rust; if Rust is absent and the user doesn't want to install it, offer a browser-served local web UI (`http://127.0.0.1:<port>`) or Electron/Wails as a recorded stack deviation.
  - Native iOS companion requires macOS + Xcode + Apple Developer account (for APNs); otherwise recommend responsive mobile web over Tailscale.
- Show a short **Build Plan Summary**:
  - Target directory (e.g., `~/Work/my-build`)
  - Selected profile & tech stack
  - Primary + secondary harnesses
  - Enabled modules (and explicitly omitted modules)
  - What Phase 0 will prove first

Wait for a simple confirmation ("looks good" / tweaks) before scaffolding.

For the extras question, offer one repeated task from the field guide. Store chosen `dailyWorkflows` with the `daily-use` module, chosen `workflowModes` with `handoff-and-workflows` and chosen `screens` with `remote-and-mobile`. Suggest one or two. Eight daily workflows on day one is somebody else's studio. Omit unselected arrays. A mesh without mobile clients needs no screens. Explicit choices override profile defaults. Use the current SPEC_VERSION. Never replace a working lock during an upgrade. Show the diff and confirm first.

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
5. Proceed directly into `phases/P0-vertical-slice.md`.
