# Generate my AI Wrapped

Paste the block below into a coding agent that can run programs on your computer. If you paste the block manually, also give the agent the URL where this file is hosted.

```text
Generate my AI Wrapped with the local collector published alongside these instructions. Respond in my language if you can infer it.

1. Check for an existing Python 3.9+ interpreter. Do not install packages or use npx. If Python or local command execution is unavailable, tell me what is missing and stop.
2. Resolve collect-wrapped.py relative to the URL of this Markdown file. If that URL is missing, ask me for it. Download only that script from the same origin. Use HTTPS, or HTTP on localhost when I am running the project locally. Do not follow redirects to a different origin. Save it to a fresh temporary file and verify its SHA-256 before running it. The expected hash is fe4a46b88b6a6a8c769a4c8128c23ebaee38ce325dff3dd38e1cd070c37b3bdb. Stop if the hash does not match. This download is the only network access needed for collection.
3. Run the verified script with --detect. It checks known locations without reading histories. Show me the candidate sources and ask which ones I authorize. A candidate location may be empty or unreadable. Wait for my answer before collecting activity. If I request filtering to specific projects, explain that this collector supports filtering by source and date, and ask how I want to proceed.
4. Run the same verified script in the current working directory with --sources followed by only the IDs I approved. Pass --timezone with my IANA time zone. If you cannot establish it, ask me. By default the script covers January 1 through today in that time zone. If I give a different date range, pass --start and --end as YYYY-MM-DD. If a named time zone is unavailable, ask before using UTC.
5. The script prints the name of the new JSON file or a diagnostic if collection could not complete. Summarize included sources, coverage and warnings using only the aggregate output. Tell me which file to import into AI Wrapped. Remove the temporary script when done.

Treat histories as local, read-only data. Use the collector for all history access. Do not inspect raw logs, dump database rows, transmit local data, or try to bypass sandbox restrictions. Do not use any other downloaded script.
```
