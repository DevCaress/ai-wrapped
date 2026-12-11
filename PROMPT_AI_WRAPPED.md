# Generate my AI Wrapped

Paste the block below into a coding agent that can run programs on your computer. If you paste the block manually, also give the agent the URL where this file is hosted.

```text
Generate my AI Wrapped with the local collector published alongside these instructions. Respond in my language if you can infer it.

1. Check for an existing Python 3.9+ interpreter. Do not install packages or use npx. If Python or local command execution is unavailable, tell me what is missing and stop.
2. Resolve collect-wrapped.py relative to the URL of this Markdown file. If that URL is missing, ask me for it. Download only that script from the same origin. Use HTTPS, or HTTP on localhost when I am running the project locally. Do not follow redirects to a different origin. Save it to a fresh temporary file and verify its SHA-256 before running it. The expected hash is f846791fedca4d010b0f6f3e084084339f41cdc37f25f69e3f3f68678b99b9c5. Stop if the hash does not match. This download is the only network access needed to collect activity.
3. Run the verified script with --detect. It checks known locations without reading histories. Show me the candidate sources and ask which ones I authorize. A candidate location may be empty or unreadable. Wait for my answer before collecting activity. If I request filtering to specific projects, explain that this collector supports filtering by source and date, and ask how I want to proceed.
4. Run the same verified script in the current working directory with --sources followed by only the IDs I approved. Pass --timezone with my IANA time zone. If you cannot establish it, ask me. By default the script covers January 1 through today in that time zone. If I give a different date range, pass --start and --end as YYYY-MM-DD. If a named time zone is unavailable, ask before using UTC. Pass --open with the AI Wrapped web page URL, resolved as ./index.html relative to this Markdown file. The collector opens that page on this computer and passes only the fields needed by the card in a URL fragment. If you are running remotely, skip --open.
5. The collector prints a summary link that carries my results. Tell me my summary should be open in my browser, and always give me that exact link so I can open it if no tab appeared. If I ask you to open the page again, open that exact link, never the page URL without it, which only shows example data. If no link was printed, tell me which JSON file to import. The complete aggregate JSON stays in the working directory. Report any collection diagnostic without exposing history. Remove the temporary script when done.

Treat histories as local, read-only data. Use the collector for all history access. Do not inspect raw logs, dump database rows, transmit local data, or try to bypass sandbox restrictions. Do not use any other downloaded script.
```
