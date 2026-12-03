# Module — Interactive A2UI Cards & Visual Media MCP (`a2ui-and-media`)

Give every native coding harness a built-in local MCP server (`build_ui`) so agents can communicate visually instead of dumping walls of Markdown when structured choices, comparisons, or screenshots read faster.

---

## 1. Local MCP Server Mounted Into Harnesses

Expose a lightweight local MCP server from the daemon (over stdio bridge or loopback Streamable HTTP authenticated with a per-session token) automatically registered into enabled native harnesses with five focused tools:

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

### Tool 2: `render_widget` (Sandboxed Generative UI Widgets)
- Accepts `{ widgetId?, title, subtitle?, badge?, html, height?, placement? }` (`html <= 160 KB`, pure inline HTML/CSS/SVG/Canvas/JS, no external CDN dependencies).
- Persists as a `TimelineEvent` (`type: "ui_widget"`). Reusing `widgetId` updates the widget in place.
- Renders inside a strictly sandboxed `<iframe sandbox="allow-scripts">` on desktop (and locked-down `WKWebView` on mobile) with a strict CSP blocking all network requests (`connect-src 'none'`), live injected theme CSS variables (`--bg`, `--surface`, `--text`, `--muted`, `--accent`, `--border`), tokenized `postMessage` auto-height resize (`160px–560px`), full-size expand `<dialog>`, reload, and HTML export.

### Tool 3: `show_media` (Inline Visual & Audio Stacks)
- Accepts one or more local image (`png`, `jpg`, `webp`), video (`mp4`, `mov`, `webm`), or audio (`mp3`, `m4a`, `wav`, `ogg`, `flac`) paths with short captions.
- Validates paths safely, serves them over the authenticated daemon media route, and renders images as a compact tappable stack with full-res lightbox zoom, videos as inline players, and audio clips as inline voice-note cards with playback speed controls (`1x`–`2x`) on both desktop and mobile.
- Also auto-capture browser screenshots produced by browser MCP tools into the same clean timeline media stack.

### Tool 4: `record_demo` (Optional On-Demand Polished Browser Demo)
- On-demand only (never unsolicited): drives a headless/attached Chrome session through ordered interactive steps (`navigate`, `click`, `type`, `scroll`, `hover`, `wait`), records an MP4 with smooth cursor motion, click highlights, and subtle zoom-pan framing, and embeds it inline via `show_media`.

### Tool 5: `speak` (On-Demand Voice Summaries & One-Click Listen)
- On-demand only: accepts `{ text, title?, voice?, speed? }`, strips Markdown noise for natural spoken delivery, synthesizes speech through a provider waterfall (OpenAI TTS → OpenRouter TTS → ElevenLabs → zero-config local OS speech fallback), persists as an audio `MediaAsset`, and embeds an inline player in chat.
- Pair with a content-hash cached `POST /api/tts` endpoint powering a one-click **Listen** button on every assistant reply across desktop and mobile.

---

## 2. Design Discipline for A2UI, Copy Controls & Hover Chrome

- Include concise tool descriptions instructing agents to keep `render_ui` cards scannable (2–6 word titles, <= 15 word descriptions, max 2–3 tight bullets) and never use `render_ui` for code blocks, diffs, or plain prose.
- Enforce zero text overlap/clipping inside A2UI metric cards, tables, and option cards (`min-w-0`, wrapping long values, responsive grid tracks).
- Provide one-click **Copy** buttons on code blocks and Markdown blockquotes, and float hover-only message actions (`Listen`, `Copy`) as an absolute overlay over message content so they never reserve empty vertical gaps above loading indicators.
