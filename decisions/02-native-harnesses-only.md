# ADR 02 — Native Stateful Harnesses Only (No One-Shot Loops or AI Middlemen)

## Status
Accepted (Core Invariant)

## Context
Many multi-model coding GUIs either:
1. Build their own custom tool-calling agent loop over raw LLM APIs, or
2. Spawn vendor CLIs repeatedly with one-shot flags (`-p` / `exec`) on every message, or
3. Put an "orchestrator LLM" between the human and the coding CLI.

## Why Those Approaches Degrade Quality
- Frontier labs co-train their models tightly with their own official harness (exact edit tool schemas, prompt caching prefix stability, compaction logic, subagent delegation, and safety approvals). Replacing the harness throws away huge intelligence and speed gains.
- One-shot `-p` loops break partial streaming, kill interactive mid-turn steering, destroy inline permission prompts, and constantly re-cold-start context.
- Putting an AI manager between the builder and the coding harness creates a telephone game that flattens nuance during 0→1 creative work.

## Decision
For all interactive coding and companion sessions, Build speaks directly to each vendor's **native stateful protocol**:
- **Claude Code:** bidirectional `stream-json`
- **Codex CLI:** `codex app-server` (JSON-RPC 2.0 over stdio)
- **Antigravity CLI:** `agy acp` (Agent Client Protocol JSON-RPC 2.0 over stdio)
- **OpenRouter and local models:** ACP over stdio, with OpenCode as the engine underneath
- **Any other ACP CLI:** ACP over stdio

## Narrow Utility Exception
Small, stateless, tool-less UI utilities (auto-titling a thread after Turn 1, drafting a commit message, optional prompt polishing) may use pay-per-token API keys (e.g., OpenRouter) or `claude -p --tools "" --no-session-persistence` / `codex exec --ephemeral` — **never `agy -p`**. Keep BYOK API keys supported as the long-term zero-friction fallback.
