# Module — Interactive A2UI Cards & Visual Media MCP (`a2ui-and-media`)

Give every native coding harness a built-in local MCP server (`build_ui`) so agents can communicate visually instead of dumping walls of Markdown when structured choices, comparisons, or screenshots read faster.

---

## 1. Local MCP Server Mounted Into Harnesses

Expose a lightweight local MCP server from the daemon (over stdio bridge or loopback Streamable HTTP authenticated with a per-session token) automatically registered into enabled native harnesses with three focused tools:

### Tool 1: `render_ui` (Interactive Decision & Data Cards)
- Accepts a validated JSON card payload: `{ surfaceId?, title, subtitle?, badge?, blocks[], actions? }`.
- Supported block types:
  - `metrics` (KPI stat row)
  - `cards` (1–3 column option comparison cards with terse pros/cons, meta pairs, optional `recommended` highlight, and card action button)
  - `table` (aligned columns + rows)
  - `chart` (`bar`, `horizontal_bar`, `line`)
  - `choices` (single-select or multi-select option list)
  - `form` (`text`, `textarea`, `number`, `select`, `checkbox`, `slider`)
  - `tabs`, `callout`, `text`, `divider`
- Renders natively inside the timeline as a `TimelineEvent` (`type: "ui_surface"`) styled with the obsidian design system.
- When the user clicks an action or submits a choice/form, the UI posts a structured response directly back into the active session (`[UI Response · <title> (surfaceId=...)]` + `Action:` + `Values:` JSON) so the agent continues seamlessly.
- Reusing `surfaceId` updates an existing card in place.

### Tool 2: `show_media` (Inline Visual Stacks)
- Accepts one or more local image (`png`, `jpg`, `webp`) or video (`mp4`, `mov`, `webm`) paths with short captions.
- Validates paths safely, serves them over the authenticated daemon media route, and renders images as a compact tappable stack with full-res lightbox zoom (and videos as clean inline players).
- Also auto-capture browser screenshots produced by browser MCP tools into the same clean timeline media stack.

### Tool 3: `record_demo` (Optional On-Demand Polished Browser Demo)
- On-demand only (never unsolicited): drives a headless/attached Chrome session through ordered interactive steps (`navigate`, `click`, `type`, `scroll`, `hover`, `wait`), records an MP4 with smooth cursor motion, click highlights, and subtle zoom-pan framing, and embeds it inline via `show_media`.

---

## 2. Design Discipline for A2UI

Include concise tool descriptions instructing agents to keep cards scannable (2–6 word titles, <= 15 word descriptions, max 2–3 tight bullets) and never use `render_ui` for code blocks, diffs, or plain prose.
