# AI Wrapped

A static, browser-local prototype that imports an aggregate results JSON and produces a shareable PNG. The web interface needs no dependencies or build step.

Run a local server from this directory, for example `python3 -m http.server 8000`, and open <http://localhost:8000>. The copy button links the agent to [PROMPT_AI_WRAPPED.md](PROMPT_AI_WRAPPED.md). Serve that file and [collect-wrapped.py](collect-wrapped.py) together. A localhost link works only for agents that can reach that server. Update the SHA-256 in the prompt whenever the script changes. Import `example-results.json` or select **See an example** to try the web flow.

## Local collection

The agent downloads and verifies the collector, checks known paths, then runs it for the sources you approve. Collection uses Python 3.9+ and its standard library. It reads Claude Code, Codex, Gemini CLI, Grok, pi and oh-my-pi logs, and opens OpenCode and Cursor databases read-only using Python's SQLite support. Zstandard Codex archives use Python's Zstandard module when available or an existing `zstd` executable. When neither is available the collector reports the skipped archives. It writes a new aggregate JSON in the working directory and leaves existing reports intact.

The same collector can be run directly:

```sh
python3 collect-wrapped.py --detect
python3 collect-wrapped.py --sources claude_code codex cursor --timezone America/Mexico_City
```

Pass `--start` and `--end` for a custom date range. Without them the collector uses the current calendar year through today in the given time zone. Named time zones require an available IANA time zone database. Cursor conversation counts reflect dated tracking events or a dated composer snapshot and its models stay separate from the token ranking. Grok reads per-turn usage records. Logs outside the approved sources and chat text are omitted from the report.

## Web interface

Results are read in the browser and are not uploaded. The page loads optional fonts from Google Fonts; use system fallbacks if offline. Image export uses the Canvas API. Data disappears on page refresh.

The supported schema is illustrated in `example-results.json`. `schema_version` must be `"0.1"`, `sources` an array, and `metrics` an object. The card shows active days, sessions, recorded output tokens, and a count of sources marked `included`. Top tools shows up to five included tools with recorded session counts, such as `cursor_sessions`. Top models shows up to five entries from a comparable ranking with their values and unit. The user can hide fields on the summary or choose the Your AI team card for the five highest available session counts by tool. The schema also accepts per-source coverage and metrics from the collector.
