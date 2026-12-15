# AI Wrapped

A static, browser-local prototype that imports an aggregate results JSON and produces a shareable PNG. The web interface needs no dependencies or build step.

Run a local server from this directory, for example `python3 -m http.server 8000`, and open <http://localhost:8000>. The copy button links the agent to [PROMPT_AI_WRAPPED.md](PROMPT_AI_WRAPPED.md). Serve that file and [collect-wrapped.py](collect-wrapped.py) together. A localhost link works only for agents that can reach that server. Update the SHA-256 in the prompt whenever the script changes. An example appears on first load. You can also import `example-results.json`.

## Local collection

The agent downloads and verifies the collector, checks known paths, then runs it for the sources you approve. Collection uses Python 3.9+ and its standard library. It reads Claude Code, Codex, Gemini CLI, Grok, pi and oh-my-pi logs, and opens OpenCode and Cursor databases read-only using Python's SQLite support. Zstandard Codex archives use Python's Zstandard module when available or an existing `zstd` executable. When neither is available the collector reports the skipped archives. Claude Code deletes transcripts older than `cleanupPeriodDays` (30 days by default), so for older sessions the collector only recovers prompts, days and sessions from `~/.claude/history.jsonl`. Raise that setting to keep token counts for the whole year. It writes a new aggregate JSON in the working directory and leaves existing reports intact.

The collector runs `whoami` to add the local account name to each card. The prompt uses `--open` to open AI Wrapped in the local browser. The account name, period, included tools, card metrics and model ranking travel in the URL fragment. The browser removes the fragment before loading the summary. The complete report stays on disk for manual import.

The same collector can be run directly:

```sh
python3 collect-wrapped.py --detect
python3 collect-wrapped.py --sources claude_code codex cursor --timezone America/Mexico_City
```

Pass `--start` and `--end` for a custom date range. Without them the collector uses the current calendar year through today in the given time zone. Named time zones require an available IANA time zone database. Cursor conversation counts reflect dated tracking events or a dated composer snapshot and its models stay separate from the token ranking. Grok reads per-turn usage records. Logs outside the approved sources and chat text are omitted from the report.

## Web interface

Results are read in the browser and are not uploaded. Image export uses the Canvas API. Data disappears on page refresh.

The supported schema is illustrated in `example-results.json`. `schema_version` must be `"0.1"`, `sources` an array, and `metrics` an object. The card shows active days, sessions, recorded output tokens, and a count of sources marked `included`. Top tools shows up to five included tools with recorded session counts, such as `cursor_sessions`. Top models shows up to five entries from a comparable ranking with their values and unit. The user can hide fields on the summary, choose Your AI team for up to five tools by sessions, or choose Top models for up to ten models from the comparable ranking. The schema also accepts per-source coverage and metrics from the collector.

The Your time with AI card shows the longest streak of active dates, peak hour and weekday from recorded user turns, and estimated active time and longest session. Duration adds gaps of at most 15 minutes between events in a session. Overlapping intervals count once in overall active time. Cursor contributes dates only. Older reports may only show active days.

## Privacy and license

See [privacy.html](privacy.html) for the privacy notice. AI Wrapped is not affiliated with or endorsed by any of the tool providers it supports; all trademarks belong to their respective owners.

Released under the [MIT License](LICENSE).
