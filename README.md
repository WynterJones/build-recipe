<div align="center">

# Build

### **Build your own AI workspace — shaped around the work you actually do.**

*An [Open Recipe](https://openrecipe.wynter.ai) — not open source. Zero lines of app code. Point your AI coding agent at this repo: it asks what you make and how you work, then builds your own desktop app and background engine from scratch. For code, video, music, writing, managing people or running a business.*

[![Open Recipe](https://img.shields.io/badge/Open_Recipe-v1.6.0-818cf8?style=flat-square)](./SPEC_VERSION)
[![App Code](https://img.shields.io/badge/App_Code-0_Lines-34d399?style=flat-square)](./OPEN_RECIPE.md)
[![Harnesses](https://img.shields.io/badge/Harnesses-Claude_%C2%B7_Codex_%C2%B7_Antigravity_%C2%B7_OpenRouter_%C2%B7_Local-e59560?style=flat-square)](#modules)
[![License: MIT](https://img.shields.io/badge/License-MIT-71717a?style=flat-square)](./LICENSE)

<br />

<img src="./assets/wireframe.png" alt="Build — Concept wireframe showing Sessions rail, Unified Studio with inline approvals, collapsible Workbench drawer, persistent Daemon, live UI Mods, Mobile companion, and native Claude, Codex, and Antigravity harnesses" width="100%" />

<sub><em>How the parts connect. It's a diagram, so don't build this look. Yours comes from <a href="./spec/design-system.md">Look and Layout</a> and your own color.</em></sub>

</div>

---

## Start with the part you keep doing by hand

Read [what I kept in Build](spec/field-guide.md). The Mac runs my coding sessions. I reply from my phone, mark up a page on my iPad and dictate a note on my watch. Your first version might need one window.

## Pick what you make

Everybody gets the same chats and the same engine. What changes is the panel beside the chat, and it only ever shows plain files in a folder you choose.

| You | First panel | Try this first |
|---|---|---|
| [Make videos](./profiles/crafts/video.yaml) | Your clips, with a player | Turn a rough idea into a shot list |
| [Make music](./profiles/crafts/music.yaml) | Your bounces, with loops and timed notes | Turn listening notes into a fix list |
| [Build software](./profiles/crafts/code.yaml) | What the agent changed, line by line | Fix one bug, with a check that proves it |
| [Write](./profiles/crafts/writing.yaml) | Your draft, updating as it's edited | Tighten one page and keep the original |
| [Manage people](./profiles/crafts/people.yaml) | One note per person, soonest talk first | Prepare for one conversation |
| [Run a business](./profiles/crafts/business.yaml) | An export as a table, with totals | Answer one question from one CSV |

You don't need the app for the last column. Each of those works in the AI tool you already have.

**What it won't do:** connect to your calendar, bank, editor or music program, hear a track or watch a video for you. If you want one of those links, that's a separate job with its own keys and risks.

## New in 1.6

- **A real app, from the first version:** your own name and icon, opened from Applications, in a color you pick, light and dark. [How it looks](./spec/design-system.md) and [how it's installed](./spec/desktop-app.md) are part of Phase 0 now.
- **Six kinds of work:** [craft panels](./modules/craft-panels/SPEC.md) for video, music, code, writing, people and business. The first one comes right after Phase 0.
- **Several chats, one project:** each gets [its own copy](./decisions/10-parallel-chats-get-their-own-copy.md) and the finished work comes back together. When your computer is full, a new chat can start on another one you own.
- **Less tidying:** a chat can ask to be settled, you look once, and it files itself. Search and filters cover active, settled and archived chats.
- **A lead chat that stays free:** it hands work out, keeps talking to you and tells you when something's done.
- **Small things:** a real browser window in the desktop version, a different sound for each kind of news, and unread chats that open where reading starts.
- **An always-on helper, if you want one:** [OpenClaw or Hermes](./modules/always-on-helper/SPEC.md), kept in its own account, with the risks spelled out and an off switch.
- **Taken out:** recording mode and the dictation example.

Everything here is optional except the look, the desktop app or its browser fallback, the sign-in link and the unread rule. Each has its own checks. Locks from 1.0 onwards still validate.

## Send this to your agent

> Read https://github.com/WynterJones/build-recipe starting at AGENTS.md. Ask what I make and what slows me down, check which tools I already use and propose the smallest version of my own workspace. Confirm the folder and scope with me before writing anything. Start with one real agent. Prove that I can close the window and reconnect to the same task. Then give me a desktop app in my own color, with the one panel that fits my work, and open it for me. Leave everything else out until I ask.

**Before you start:** you need a Mac or a Linux computer, and at least one AI command-line tool that's installed and signed in. Your AI plan pays for the building, and Phase 0 is the biggest piece. A desktop app also needs [some free tools](./spec/desktop-app.md#1-what-it-takes): about 2 GB on a Mac that already has Apple's Command Line Tools, and about 4 GB on one that doesn't. If you'd rather not, you get the same app as a page in your browser. Windows hasn't been tried.

**What's been tried:** Claude Code built version 1.6 four times on a Mac from this recipe alone, with nobody helping during the builds.

- **Video, as an installed desktop app.** Twice, and the newest one is in the picture below. That one took about 20 minutes from the first question to a finished app, and about $2.30 of usage at API prices. The window was closed partway through a long reply, once with the red button and once with `Cmd+Q`. Both times it opened again on the same chat, with the reply still going and nothing missing at the end. Pointing at a moment, marking a start and an end, answering permission cards, light and dark, and uninstalling were all tried in the real window with real clicks and typing.
- **Writing, as an installed desktop app.** About 15 minutes and $2, before the look was shipped as files. It passed the same kind of checks.
- **Music, as a page in the browser.** Phase 0 and the Tracks panel, before this version's look was added.

Code, people and business apps have also been built by following a setup guide that uses this recipe. All three worked, and all three turned up faults, like leaving out a date it couldn't read or cutting off the Total column. They're fixed here.

That Mac already had Rust, Go and Node on it, so expect a longer first build if yours doesn't. The recipe was fixed wherever a build got something wrong, and the last few fixes haven't been through a fresh build. They're the ones for the people and numbers panels, and for pressing the button on a clip you haven't played. Not tried yet: Linux, Codex or Antigravity doing the building, and the always-on helper. Have your AI run the checks in `acceptance/scenarios.yaml` and tell you what passed on your computer.

<picture>
  <source media="(prefers-color-scheme: light)" srcset="./assets/example-video-light.png" />
  <img src="./assets/example-video.png" alt="The first version of a video app. Four chats on the left. In the middle, a request for one line of voiceover, the steps Claude took and its answer. At the right, a player showing a night train on a snowy viaduct, with a list of six clips under it" width="100%" />
</picture>

<sub><em>The first version of the video app, exactly as it was built, on made-up clips. Yours gets your own name, color and panels.</em></sub>

<img src="./assets/example-writing.png" alt="The writing app from an earlier build in light mode. Chats on the left, a chat about one sentence in the middle, and the chapter on a page at the right with that sentence marked in yellow" width="100%" />

<sub><em>The writing app, on a made-up novel.</em></sub>

## Working from a local checkout

Clone this recipe and point **Claude Code**, **Codex**, **Antigravity**, **Cursor**, or **OpenCode** at it:

```bash
git clone https://github.com/WynterJones/build-recipe.git
cd build-recipe
```

Then give your agent one prompt:

```text
Read AGENTS.md and interview me to build my own version of Build.
```

Your agent will:
1. **Auto-detect** your OS, installed coding CLIs (`claude`, `codex`, `agy`, `opencode`), and local toolchains.
2. **Confirm `IKIGAI.md` first** — start from this repo's [`IKIGAI.md`](./IKIGAI.md) to settle *why* your version should exist (and what it will refuse to become) before writing a single line of code.
3. **Interview you** in ≤ 7 focused questions about your work, your tools and any extras. If you've already answered some in a setup guide, paste that line and they're skipped.
4. **Create a fresh repo** for *your* app with your root `IKIGAI.md`, validated `.recipe/lock.yaml`, and `.recipe/decisions.md`.
5. **Build in verified vertical slices** — starting with a working persistent daemon + real native harness in Phase 0, then your first panel, before layering visual polish and extensions.

> **No Build source code lives here.** The one thing you copy is [`look/`](./look/), a small stylesheet and an empty page, so your app looks good on day one. Your agent writes the rest in the stack you choose, and all of it is yours.

---

## What Is an Open Recipe?

Traditional open-source apps hand you someone else's codebase — packed with their OS choices, personal integrations, and opinions you have to work around.

An **Open Recipe** shares the **distilled architecture, contracts, lifecycles, design tokens, interview protocol, and black-box acceptance checks** instead of finished code. Your AI agent compiles the recipe into *your* personal tool — and once it's running, you point your new studio at its own folder and keep evolving it yourself.

Read [`OPEN_RECIPE.md`](./OPEN_RECIPE.md) for the full philosophy behind the format.

---

## Why Build Is Architected This Way

Most coding GUIs break down in one of three ways: terminals fight visual workflows (broken screenshot pasting, noisy tool logs), AI orchestrator middlemen degrade quality, and thin desktop wrappers die whenever the window closes or reloads.

This recipe encodes the six core tenets that make Build work daily. You don't need to follow this part to use it. Your agent does.

- **Native stateful harnesses only** — speaks directly to `claude` bidirectional `stream-json`, `codex app-server`, `agy acp`, and generic ACP. No `-p` one-shot chat loops and no LLM middleman.
- **Persistent background daemon** — all agent processes, PTYs, approvals, and streams live in a headless OS-supervised daemon. Close or reload the window while the host is awake. To keep working while a laptop sleeps, run the task on another machine that stays awake.
- **Default workspace root, zero ceremony** — press `Cmd/Ctrl+N` and start typing immediately in `~/Work` (or your root of choice); scope to a repo or create a new folder in one click.
- **One identical interaction model** — `Cmd/Ctrl+V` screenshot paste, `@file` mentions, `/` slash commands, collapsible tool/diff cards, `Y/A/N` inline approvals, and mid-turn steering behave uniformly across every harness.
- **Self-hosting by design** — live UI hot-reload, guarded atomic daemon swaps (`buildd.next` only swaps when zero turns are active), and agent-authored live UI Mods (`~/.build/mods/`) with unbrickable safe mode (`Cmd+Alt+Shift+M`).
- **Hard security & ToS boundaries** — loopback + `0600` bearer token by default, strict CORS/Origin checks, zero OAuth token scraping or ACP `clientInfo` spoofing, and opt-in Tailscale remote access.

---

## Choose Your Starting Profile

A profile is about size: how many computers and AI tools. It goes with any kind of work above. Your agent recommends one of three, and most people want the first:

| Profile | Best For | Includes |
|---|---|---|
| **[`01-local-single-harness`](./profiles/01-local-single-harness.yaml)** | Fastest path to a daily driver (1 session) | Persistent daemon, 1 native harness, a desktop app in your own color, approvals, your craft's panel |
| **[`02-multi-harness-studio`](./profiles/02-multi-harness-studio.yaml)** | Full personal coding studio | Multi-harness (`claude`, `codex`, `agy`, plus OpenRouter or local models), deterministic handoff, live UI mods, HMR self-hosting, interactive A2UI cards & media |
| **[`03-multi-machine-and-mobile`](./profiles/03-multi-machine-and-mobile.yaml)** | Multi-machine & away-from-desk flow | Everything above + multi-machine Tailscale daemon mesh, remote PTY/uploads, and optional mobile companion (responsive web or SwiftUI iOS + push) |

*Reference stack: Tauri v2 + React 19 / TypeScript / Tailwind v4 + Go daemon (`buildd`) — or swap to a local browser UI + Go/Node/Rust daemon during the interview.*

---

## Modules

Only the modules you choose during the interview get built into your studio:

| Module | What It Adds |
|---|---|
| [`harness-claude`](./modules/harness-claude/SPEC.md) | Bidirectional `stream-json`, native `--resume`, stdin mid-turn steering, extra folders, per-session MCP servers |
| [`harness-codex`](./modules/harness-codex/SPEC.md) | `codex app-server` JSON-RPC 2.0, `thread/resume`, `turn/steer`, usage limits |
| [`harness-antigravity`](./modules/harness-antigravity/SPEC.md) | `agy acp` JSON-RPC 2.0, native modes + `--sandbox`, `session/fork`, `--add-dir` multi-folder, rich attachments, cached `agy usage --json` quota, strict ToS guardrails |
| [`harness-opencode-and-local`](./modules/harness-opencode-and-local/SPEC.md) | OpenRouter with your own key, local LM Studio / Ollama models, any ACP CLI, optional media and utility sidecar |
| [`self-hosting-and-mods`](./modules/self-hosting-and-mods/SPEC.md) | Live HMR UI self-editing, guarded atomic daemon swap, `~/.build/mods/` live mods + safe mode |
| [`handoff-and-workflows`](./modules/handoff-and-workflows/SPEC.md) | Zero-loss deterministic cross-harness handoff (`Cmd+Shift+H`), native `session/fork` `/btw` & chat branching, thread settlement + safe worktree cleanup, honest hover summaries, Best of N, Builder + Verifier and Council modes, optional command chat, separate copies for parallel chats and overflow to another computer |
| [`a2ui-and-media`](./modules/a2ui-and-media/SPEC.md) | Built-in `build_ui` MCP server for interactive A2UI cards, sandboxed generative HTML widgets (`render_widget`), on-demand voice summaries (`speak` + Listen TTS), inline visual/audio stacks, and browser demo capture |
| [`plugins-and-companion`](./modules/plugins-and-companion/SPEC.md) | Opt-in UI plugin slots (`headerAction`, `composerAction`, `settingsPanel`, `background`), companion chat, scheduled routines & approval stamps |
| [`daily-use`](./modules/daily-use/SPEC.md) | Quick Capture, side questions, activity history, page preview, usage pacing, a visible prompt queue, folder following, finding and filing old chats, and sounds |
| [`craft-panels`](./modules/craft-panels/SPEC.md) | One panel for your files beside the chat, for video, music, code, writing, people or business, with up to two more per craft |
| [`always-on-helper`](./modules/always-on-helper/SPEC.md) | A separate assistant through OpenClaw or Hermes, in its own account, that drafts and leaves the sending to you |
| [`remote-and-mobile`](./modules/remote-and-mobile/SPEC.md) | Private Tailscale multi-machine mesh, bearer pairing, remote image paste/PTY, optional phone, tablet review and watch capture surfaces, and a view of another computer you own |

---

## Phased Build Gates (Why It Actually Works)

Spec-only repos fail when an agent paints a pretty UI first and fakes process management underneath. `AGENTS.md` enforces four strict vertical slices backed by declarative acceptance scenarios:

1. **[Phase 0 — A Real App, Proved First](./phases/P0-vertical-slice.md):** Boot the persistent daemon, launch 1 real native harness and prove a running turn survives a closed window. Then the look, your craft's first panel and an installed desktop app.
2. **[Phase 1 — Persistence & Recovery](./phases/P1-persistence-and-recovery.md):** Ordered reconnect snapshots, `~35ms` delta coalescing, idempotent turn submission, disconnect ≠ cancel, approval survival across reload, crash reconciliation, and Origin/path hardening.
3. **[Phase 2 — Daily Comfort & the Workbench](./phases/P2-studio-ux.md):** Default workspace root, `Cmd+V` image paste, `@mentions`, `/` commands, collapsible tool/diff cards, Files/Git drawer (`Cmd+\`), Terminal drawer (`Cmd+J`), and `Cmd+K` palette.
4. **[Phase 3 — Modular Extensions](./phases/P3-extensions.md):** Layer only the optional modules recorded in `.recipe/lock.yaml`.

<details>
<summary><strong>Repository Map</strong></summary>

```text
build-recipe/
├── README.md                     # Overview and quick start
├── IKIGAI.md                     # Reason for being — read & confirmed before specs or code
├── AGENTS.md                     # Agent entry point & strict execution protocol (<2k tokens)
├── CLAUDE.md / GEMINI.md         # 1-line pointers -> AGENTS.md
├── OPEN_RECIPE.md                # The Open Recipe format standard
├── SPEC_VERSION                  # Semver (1.6.0)
├── assets/
│   ├── example-video.png / example-video-light.png   # The video app from a test build
│   ├── example-writing.png       # The writing app from a test build
│   └── wireframe.png             # Diagram of how the parts connect
├── look/                         # The look, ready to copy: styles, an empty page, a picture per craft, and the check
│   ├── look.css / page.html / parts.js / read.js
│   ├── sample.js                 # Made-up work that fills the page for pictures. Not for copying
│   ├── check.swift               # Takes pictures of the finished app and lists what's wrong
│   └── pictures/
├── interview/
│   ├── protocol.md               # Auto-detect + <=7 questions + lockfile generation
│   ├── questions.yaml            # Conditional interview graph
│   └── profile.schema.json       # JSON Schema for the user's .recipe/lock.yaml
├── profiles/
│   ├── 01-local-single-harness.yaml
│   ├── 02-multi-harness-studio.yaml
│   ├── 03-multi-machine-and-mobile.yaml
│   └── crafts/                   # video, music, code, writing, people, business
├── spec/
│   ├── field-guide.md            # The daily workflows behind the spec
│   ├── principles.md             # Six tenets & explicit non-goals
│   ├── architecture.md           # Two-process split, storage layout, trust boundaries
│   ├── lifecycle.md              # State machines & 7 non-negotiable recovery invariants
│   ├── design-system.md          # How to use look/, how to check it, and the rules behind it
│   ├── desktop-app.md            # The window, the service, the icon, installing, and what it takes
│   └── contracts/
│       ├── api.openapi.yaml      # Daemon HTTP & WebSocket API contract
│       └── events.schema.json    # Normalized timeline, delta, approval & session schema
├── decisions/                    # 1-page ADRs explaining non-obvious design choices
│   ├── 01-persistent-daemon.md
│   ├── 02-native-harnesses-only.md
│   ├── 03-atomic-staged-swap.md
│   ├── 04-security-and-tos-guardrails.md
│   ├── 05-thread-settlement-and-safe-cleanup.md
│   ├── 06-sandboxed-generative-ui-and-audio-mcp.md
│   ├── 07-command-chat-without-a-middleman.md
│   ├── 08-private-by-default-recording.md
│   ├── 09-embedded-pages-and-remote-screens.md
│   ├── 10-parallel-chats-get-their-own-copy.md
│   ├── 11-panels-are-views-of-files.md
│   ├── 12-the-helper-is-a-separate-worker.md
│   └── 13-the-look-ships-as-files.md
├── phases/                       # Bounded vertical slices with explicit exit gates
│   ├── P0-vertical-slice.md
│   ├── P1-persistence-and-recovery.md
│   ├── P2-studio-ux.md
│   └── P3-extensions.md
├── modules/                      # 12 self-contained opt-in capability specs
└── acceptance/
    ├── scenarios.yaml            # Declarative Given/When/Then checks per phase & module
    └── fixtures/                 # Synthetic stream, approval, crash & reload fixtures, and sample files for each craft
```

</details>

---

## License

MIT — use this recipe freely to build personal or private studios. Your generated application and source code belong completely to you.

---

<div align="center">
<sub>An <a href="https://openrecipe.wynter.ai">Open Recipe</a> distilled from <a href="https://build.wynter.ai">Build</a>, a private personal coding studio by <a href="https://wynter.ai">Wynter Jones</a>.</sub>
</div>
