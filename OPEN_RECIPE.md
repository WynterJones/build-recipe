# What Is an Open Recipe?

**Not open source. Open recipe.**

Traditional open-source software ships one author's finished codebase and asks every user to live inside the author's exact trade-offs, OS choices, plugins, and maintenance schedule.

An **Open Recipe** doesn't ship an application's source code. This one has a single exception: a small [`look/`](./look/) folder with the styling and an empty page, because describing a look in words didn't work reliably enough ([ADR 13](./decisions/13-the-look-ships-as-files.md)). Everything else is left for your AI to build. The recipe ships the complete, battle-tested architectural specification of a real personal application — distilled into:

1. **A Reason for Being (`IKIGAI.md`)** — one screen, six headings (`Reason`, `For`, `Without it`, `Never`, `Enough`, `Verdict`) settling *why* the software should exist before any interview or code ([ikigai.wynter.ai](https://ikigai.wynter.ai)).
2. **An Agent Entry Point (`AGENTS.md`)** — exact reading order, execution rules, and hard invariants.
3. **An Interactive Interview (`interview/`)** — auto-detects the builder's environment, confirms their own `IKIGAI.md`, asks a handful of questions that change the plan, and generates a validated `.recipe/lock.yaml` tailored to their machine, stack, and goals.
4. **Curated Profiles (`profiles/`)** — sensible starting combinations so users don't accidentally assemble an untested Frankenstein stack.
5. **A Strict Normative Spec (`spec/` & `decisions/`)** — principles, architecture, state-machine lifecycles, machine-readable API/event contracts, design tokens, and short ADRs explaining *why* non-obvious decisions exist.
6. **Phased Vertical Slices (`phases/` & `modules/`)** — bounded build stages and opt-in capability modules so an AI coding agent builds something real and working in one session before layering extras.
7. **Black-Box Acceptance Criteria (`acceptance/`)** — declarative scenarios and synthetic fixtures that prove each phase actually works.

## Why Build Software This Way?

- **You own 100% of the code.** Your AI builds your version in your stack, shaped around your exact workflow — and you can evolve it forever without waiting on an upstream roadmap or fighting merge conflicts.
- **No bloat, no vendor lock-in.** Skip every module you don't need. Swap the desktop shell, backend language, or styling system during the interview while preserving the battle-tested lifecycle contracts underneath.
- **Knowledge travels cleaner than code.** Code carries one person's machine assumptions, personal integrations, and historical patches. An Open Recipe strips all of that out and shares only the architecture that actually works.

---

*[Open Recipe](https://openrecipe.wynter.ai) is a format for sharing personal, agent-buildable software blueprints created by [Wynter Jones](https://wynter.ai). This repository is the Open Recipe for [Build](https://build.wynter.ai).*
