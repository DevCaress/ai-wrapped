#!/usr/bin/env python3
"""Read approved local activity sources and write an aggregate AI Wrapped report."""
import argparse
from collections import Counter, defaultdict
from contextlib import contextmanager, closing
from datetime import date, datetime, timedelta, timezone
import gzip
import importlib
import json
from pathlib import Path
import os
import re
import shutil
import subprocess
from urllib.parse import quote, urlsplit, urlunsplit
import webbrowser
from zoneinfo import ZoneInfo, ZoneInfoNotFoundError

try:
    import sqlite3
except ImportError:
    sqlite3 = None

SQLITE_ERRORS = (sqlite3.Error,) if sqlite3 else ()
SOURCE_ERRORS = (OSError, UnicodeError) + SQLITE_ERRORS


def number(value):
    return value if type(value) is int and value >= 0 else None


def instant(value):
    try:
        if isinstance(value, str):
            return datetime.fromisoformat(value.replace("Z", "+00:00"))
        if type(value) in (int, float):
            return datetime.fromtimestamp(value / 1000, timezone.utc)
    except (ValueError, OverflowError, OSError):
        pass
    return None


MAX_ACTIVE_GAP_SECONDS = 15 * 60


class Activity:
    def __init__(self, start, end, zone, track_time=True):
        self.start, self.end, self.zone = start, end, zone
        self.days, self.sessions = set(), set()
        self.metrics, self.models = Counter(), Counter()
        self.track_time = track_time
        self.session_times = defaultdict(set)
        self.turn_hours, self.turn_weekdays = Counter(), Counter()
        self.warnings = set()

    def record(self, session, timestamp, model=None, **metrics):
        stamp = instant(timestamp)
        if stamp is None or stamp.tzinfo is None:
            return False
        local = stamp.astimezone(self.zone)
        day = local.date()
        if not self.start <= day <= self.end:
            return False
        self.days.add(day)
        self.sessions.add(session)
        if self.track_time:
            self.session_times[session].add(stamp.timestamp())
        if metrics.get("user_turns"):
            self.turn_hours[local.hour] += metrics["user_turns"]
            self.turn_weekdays[local.weekday()] += metrics["user_turns"]
        self.metrics.update({key: value for key, value in metrics.items() if value is not None})
        output = metrics.get("output_tokens")
        if output is not None:
            # Only publish conventional model identifiers.
            label = model if isinstance(model, str) and re.fullmatch(r"[\w.-]+(?:/[\w.-]+)?", model, re.ASCII) else None
            self.models[label] += output
        return True


def local_path(path):
    return not any(part.is_symlink() for part in (path, *path.parents))


def files(root, predicate):
    def failed(error):
        raise error

    for directory, dirs, names in os.walk(root, onerror=failed):
        base = Path(directory)
        dirs[:] = sorted(name for name in dirs if not (base / name).is_symlink())
        for name in sorted(names):
            path = base / name
            if predicate(name) and not path.is_symlink() and path.is_file():
                yield path


@contextmanager
def log_stream(path):
    if path.suffix == ".zst":
        try:
            zstd = importlib.import_module("compression.zstd")
        except ImportError:
            executable = shutil.which("zstd")
            if executable is None:
                yield None
                return
            with subprocess.Popen(
                [executable, "-dc", "--", str(path)], stdout=subprocess.PIPE,
                stderr=subprocess.DEVNULL, text=True, encoding="utf-8"
            ) as process:
                yield process.stdout
                if process.wait():
                    raise OSError("Zstandard stream failed")
        else:
            with zstd.open(path, "rt", encoding="utf-8") as stream:
                yield stream
    else:
        opener = gzip.open if path.suffix == ".gz" else open
        with opener(path, "rt", encoding="utf-8") as stream:
            yield stream


def events(path, result):
    try:
        with log_stream(path) as stream:
            if stream is None:
                result.warnings.add("Zstandard support unavailable. Compressed logs skipped.")
                return
            for line in stream:
                try:
                    entry = json.loads(line)
                except ValueError:
                    result.warnings.add("Malformed log records skipped.")
                    continue
                if isinstance(entry, dict):
                    yield entry
    except (OSError, EOFError, UnicodeError):
        result.warnings.add("A log could not be read completely.")


def obj(value):
    return value if isinstance(value, dict) else {}


def usage(data, input_key, output_key, read_key, write_key, reasoning_key=None):
    return {
        "input_tokens": number(data.get(input_key)),
        "output_tokens": number(data.get(output_key)),
        "cache_read_tokens": number(data.get(read_key)),
        "cache_write_tokens": number(data.get(write_key)),
        "reasoning_tokens": number(data.get(reasoning_key)),
    }


def subtract_cache(totals):
    if totals["input_tokens"] is not None:
        cached = sum(totals[key] or 0 for key in ("cache_read_tokens", "cache_write_tokens"))
        totals["input_tokens"] = max(0, totals["input_tokens"] - cached)
    return totals


def claude(paths, result):
    responses = {}
    for root in paths:
        for path in files(root, lambda name: name.endswith(".jsonl")):
            for event in events(path, result):
                kind = event.get("type")
                session = event.get("sessionId") or path.stem
                stamp = event.get("timestamp")
                message = obj(event.get("message"))
                if kind == "assistant" and not event.get("isApiErrorMessage"):
                    model = message.get("model")
                    data = obj(message.get("usage"))
                    if model == "<synthetic>" or not data:
                        continue
                    totals = usage(data, "input_tokens", "output_tokens",
                                   "cache_read_input_tokens", "cache_creation_input_tokens")
                    iterations = data.get("iterations")
                    if isinstance(iterations, list) and len(iterations) > 1:
                        parts = [usage(obj(part), "input_tokens", "output_tokens",
                                       "cache_read_input_tokens", "cache_creation_input_tokens")
                                 for part in iterations]
                        for field in totals:
                            values = [part[field] for part in parts if part[field] is not None]
                            if values:
                                totals[field] = sum(values)
                    ident = message.get("id")
                    row = (session, stamp, model, totals)
                    if not ident:
                        result.record(*row[:3], **totals)
                        continue
                    key = (ident, event.get("requestId"))
                    priority = (not event.get("isSidechain") and "subagents" not in path.parts,
                                sum(value or 0 for value in totals.values()))
                    if key not in responses or priority >= responses[key][0]:
                        responses[key] = (priority, row)
                elif kind == "user" and not (event.get("isMeta") or event.get("isSidechain")):
                    content = message.get("content")
                    human = isinstance(content, str) or (
                        isinstance(content, list) and any(obj(block).get("type") == "text" for block in content))
                    result.record(session, stamp, user_turns=int(human))
                elif kind == "api-request":
                    result.record(session, stamp, requests=1)
    for _, (session, stamp, model, totals) in responses.values():
        result.record(session, stamp, model, **totals)
    claude_history(paths, result, frozenset(result.sessions))


def claude_history(paths, result, transcribed):
    """Recover prompts of sessions whose transcripts Claude Code's cleanup already removed.

    Only the timestamp, the session id and whether the prompt is a slash command are kept."""
    recovered = set()
    for root in paths:
        path = root.parent / "history.jsonl"
        if not (local_path(path) and path.is_file()):
            continue
        for event in events(path, result):
            session = event.get("sessionId")
            if not isinstance(session, str) or session in transcribed:
                continue
            display = event.get("display")
            if isinstance(display, str) and display.startswith("/"):
                continue
            if result.record(session, event.get("timestamp"), user_turns=1):
                recovered.add(session)
    if recovered:
        result.warnings.add(
            f"{len(recovered)} sessions were found only in the prompt history because their transcripts "
            "were removed by Claude Code's cleanup (cleanupPeriodDays). They add prompts, days and "
            "sessions but no tokens or requests.")


def codex(paths, result):
    seen = set()
    file_names = (".jsonl", ".jsonl.gz", ".jsonl.zst")
    for root in paths:
        for path in files(root, lambda name: name.endswith(file_names)):
            plain = path.with_suffix("")
            if path.suffix != ".jsonl" and local_path(plain) and plain.is_file():
                continue
            session, current, cumulative = path.name.split(".jsonl")[0], None, None
            contexts, records, snapshots = defaultdict(set), [], []
            messages, user_events = {}, {}
            for event in events(path, result):
                kind, stamp = event.get("type"), event.get("timestamp")
                data = obj(event.get("payload"))
                if kind == "session_meta":
                    session = data.get("id") or data.get("session_id") or session
                elif kind == "turn_context":
                    current = data.get("model")
                    if isinstance(current, str) and data.get("turn_id"):
                        contexts[data["turn_id"]].add(current)
                elif kind == "token_usage_record" and obj(data.get("usage")):
                    records.append((stamp, data))
                elif kind == "event_msg" and data.get("type") == "token_count":
                    info = obj(data.get("info"))
                    last = obj(info.get("last_token_usage"))
                    total = obj(info.get("total_token_usage")).get("total_tokens")
                    if last and (total is None or total != cumulative):
                        snapshots.append((stamp, last, current, total))
                        cumulative = total
                elif kind == "response_item" and data.get("role") == "user" and data.get("type") == "message":
                    meta = obj(data.get("internal_chat_message_metadata_passthrough"))
                    ident = meta.get("turn_id") or stamp
                    messages.setdefault(ident, stamp)
                elif kind == "event_msg" and data.get("type") == "user_message":
                    user_events.setdefault(stamp, stamp)
            for stamp in (messages or user_events).values():
                result.record(session, stamp, user_turns=1)
            # A rollout can log the same requests in both event formats.
            if records:
                rows = []
                for stamp, data in records:
                    models = contexts.get(data.get("turn_id"), set())
                    model = data.get("model") or (next(iter(models)) if len(models) == 1 else None)
                    rows.append((stamp, data["usage"], model, data.get("response_id"), None))
            else:
                rows = [(stamp, last, model, None, total) for stamp, last, model, total in snapshots]
            for stamp, data, model, response, total in rows:
                totals = subtract_cache(usage(data, "input_tokens", "output_tokens", "cached_input_tokens",
                                              "cache_write_input_tokens", "reasoning_output_tokens"))
                key = response or (stamp, total, tuple(totals.values()))
                if key in seen:
                    continue
                if all(value is None for value in totals.values()):
                    continue
                if result.record(session, stamp, model, requests=1, **totals):
                    seen.add(key)


@contextmanager
def database(path):
    with closing(sqlite3.connect(path.absolute().as_uri() + "?mode=ro", uri=True)) as db:
        db.execute("PRAGMA query_only = ON")
        yield db


def opencode(paths, result):
    for path in paths:
        with database(path) as db:
            for row in db.execute("""
                SELECT session_id, time_created,
                       json_extract(data, '$.role'), json_extract(data, '$.modelID'),
                       json_extract(data, '$.tokens.input'), json_extract(data, '$.tokens.output'),
                       json_extract(data, '$.tokens.reasoning'),
                       json_extract(data, '$.tokens.cache.read'), json_extract(data, '$.tokens.cache.write')
                FROM message WHERE json_valid(data) AND time_created >= ? AND time_created < ?
            """, sql_period(result)):
                session, stamp, role, model, inp, out, reasoning, read, write = row
                if role == "user":
                    result.record(session, stamp, user_turns=1)
                elif role == "assistant":
                    result.record(session, stamp, model, input_tokens=number(inp),
                                  output_tokens=number(out), reasoning_tokens=number(reasoning),
                                  cache_read_tokens=number(read), cache_write_tokens=number(write))


def sql_period(result):
    return tuple(int(datetime.combine(day, datetime.min.time(), result.zone).timestamp() * 1000)
                 for day in (result.start, result.end + timedelta(days=1)))


def cursor(paths, result):
    model_chats = set()
    for path in paths:
        try:
            with database(path) as db:
                if path.name == "ai-code-tracking.db":
                    rows = db.execute("""
                        SELECT conversationId, model, timestamp FROM ai_code_hashes
                        WHERE conversationId IS NOT NULL AND timestamp >= ? AND timestamp < ?
                    """, sql_period(result))
                else:
                    # Project only metadata from composer records. Drafts and undated chats are excluded.
                    rows = db.execute("""
                        SELECT substr(key, 14), json_extract(value, '$.modelConfig.modelName'),
                               coalesce(json_extract(value, '$.lastUpdatedAt'), json_extract(value, '$.createdAt'))
                        FROM cursorDiskKV
                        WHERE key >= 'composerData:' AND key < 'composerData;'
                          AND CASE WHEN json_valid(value) THEN coalesce(json_extract(value, '$.isDraft'), 0) = 0 END
                    """)
                for session, model, stamp in rows:
                    if result.record(session, stamp) and isinstance(model, str) and model not in ("default", "auto"):
                        if re.fullmatch(r"[\w.-]+(?:/[\w.-]+)?", model, re.ASCII):
                            model_chats.add((session, model))
        except SOURCE_ERRORS:
            result.warnings.add("A Cursor database could not be read completely.")
    result.conversation_models = Counter(model for _, model in model_chats)
    result.warnings.add("Cursor dates reflect recorded tracking events or the last update per chat. No billed tokens.")


def grok(paths, result):
    for root in paths:
        for path in files(root, lambda name: name == "usage.json"):
            try:
                with path.open(encoding="utf-8") as stream:
                    data = obj(json.load(stream))
            except (OSError, ValueError):
                result.warnings.add("A Grok usage file could not be read.")
                continue
            for turn in data.get("turns") or []:
                turn = obj(turn)
                stamp = turn.get("endedAt")
                session = path.parent.relative_to(root)
                result.record(session, stamp, requests=number(turn.get("modelCalls")))
                models = obj(turn.get("modelUsage"))
                if not models:
                    models = {turn.get("primaryModelId"): turn}
                for model, stats in models.items():
                    totals = subtract_cache(usage(obj(stats), "inputTokens", "outputTokens",
                                                  "cachedReadTokens", "cacheCreationTokens", "reasoningTokens"))
                    result.record(session, stamp, model, **totals)


def gemini(paths, result):
    for root in paths:
        for path in files(root, lambda name: name.endswith(".jsonl")):
            if path.parent.name != "chats" and path.parent.parent.name != "chats":
                continue
            session = path.relative_to(root)
            subagent = path.parent.name != "chats"
            entries = {}
            for index, entry in enumerate(events(path, result)):
                if entry.get("sessionId") and entry.get("projectHash"):
                    session = entry["sessionId"]
                    subagent = subagent or entry.get("kind") == "subagent"
                    result.record(session, entry.get("startTime"))
                    continue
                message = obj(entry.get("message")) if entry.get("type") == "message" else entry
                stamp = message.get("timestamp") or entry.get("timestamp")
                kind = message.get("type") or message.get("role")
                totals = subtract_cache(usage(obj(message.get("tokens")), "input", "output",
                                              "cached", "cacheWrite", "thoughts"))
                entries[message.get("id") or index] = (stamp, kind, message.get("model"), totals)
            for stamp, kind, model, totals in entries.values():
                if kind == "user" and not subagent:
                    result.record(session, stamp, user_turns=1)
                elif kind in ("gemini", "model", "assistant"):
                    result.record(session, stamp, model, **totals)


def pi(paths, result):
    seen = set()
    for root in paths:
        for path in files(root, lambda name: name.endswith(".jsonl")):
            session, model = path.stem, None
            for entry in events(path, result):
                kind = entry.get("type")
                stamp = entry.get("timestamp")
                if kind == "session":
                    session = entry.get("id") or session
                elif kind == "model_change":
                    model = entry.get("modelId")
                elif kind in ("message", "compaction", "branch_summary"):
                    msg = obj(entry.get("message")) if kind == "message" else entry
                    if msg.get("role") == "user":
                        if not msg.get("synthetic") and msg.get("attribution") != "agent":
                            result.record(session, stamp, user_turns=1)
                        continue
                    data = obj(msg.get("usage"))
                    if not data:
                        continue
                    response = msg.get("responseId")
                    model_id = msg.get("model") or model
                    key = (msg.get("provider"), model_id, response)
                    if response and key in seen:
                        continue
                    if result.record(session, stamp, model_id, **usage(
                            data, "input", "output", "cacheRead", "cacheWrite")) and response:
                        seen.add(key)


def source_config():
    home = Path.home()

    def configured(name, default):
        return Path(os.environ.get(name) or default).expanduser().absolute()

    claude_roots = (os.environ.get("CLAUDE_CONFIG_DIR") or str(home / ".claude")).split(",")
    codex_root = configured("CODEX_HOME", home / ".codex")
    data_root = configured("XDG_DATA_HOME", home / ".local/share")
    pi_root = configured("PI_CODING_AGENT_DIR", home / ".pi/agent")
    omp_root = home / (os.environ.get("PI_CONFIG_DIR") or ".omp")
    windows_data = configured("APPDATA", home / "AppData/Roaming")
    return {
        "claude_code": ("Claude Code", claude, [Path(root).expanduser().absolute() / "projects"
                                                for root in claude_roots if root.strip()]),
        "codex": ("Codex", codex, [codex_root / "sessions", codex_root / "archived_sessions"]),
        "cursor": ("Cursor", cursor, [home / ".cursor/ai-tracking/ai-code-tracking.db", *[
            base / "Cursor/User/globalStorage/state.vscdb"
            for base in (home / "Library/Application Support", home / ".config", windows_data)]]),
        "gemini_cli": ("Gemini CLI", gemini, [configured("GEMINI_CLI_HOME", home) / ".gemini/tmp"]),
        "opencode": ("OpenCode", opencode, [data_root / "opencode/opencode.db"]),
        "grok": ("Grok", grok, [configured("GROK_HOME", home / ".grok") / "sessions"]),
        "pi": ("pi", pi, [configured("PI_CODING_AGENT_SESSION_DIR", pi_root / "sessions")]),
        "oh_my_pi": ("oh-my-pi", pi, [omp_root / "agent/sessions", data_root / "omp/sessions"]),
    }


def detect_paths(paths, source_id):
    found, blocked = [], False
    for path in dict.fromkeys(paths):
        try:
            if not local_path(path):
                blocked = True
                continue
            if not path.exists():
                continue
            matches = path.is_file() if source_id in ("cursor", "opencode") else path.is_dir()
            if matches:
                found.append(path)
        except OSError:
            blocked = True
    return found, blocked


MEASURES = {
    "user_turns": ("user turns", "Recorded human input entries under each source's rules"),
    "requests": ("requests", "Recorded request events or per-turn model call counts where available"),
    "input_tokens": ("input tokens", "Recorded non-cache input tokens where available"),
    "output_tokens": ("output tokens", "Recorded output token field; separate reasoning fields are kept separately"),
    "cache_read_tokens": ("cache read tokens", "Recorded cache read tokens"),
    "cache_write_tokens": ("cache write tokens", "Recorded cache write tokens"),
    "reasoning_tokens": ("reasoning tokens", "Recorded reasoning tokens; may overlap the source's output field"),
}


def metric(value, unit, method):
    return {"value": value, "unit": unit, "method": method}


def longest_streak(days):
    longest = current = 0
    previous = None
    for day in sorted(days):
        current = current + 1 if previous and (day - previous).days == 1 else 1
        longest = max(longest, current)
        previous = day
    return longest or None


def active_intervals(stamps):
    ordered = sorted(stamps)
    return [(start, end) for start, end in zip(ordered, ordered[1:])
            if end - start <= MAX_ACTIVE_GAP_SECONDS]


def active_seconds(intervals):
    total = 0
    last_end = float("-inf")
    for start, end in sorted(intervals):
        total += max(0, end - max(start, last_end))
        last_end = max(last_end, end)
    return total


def busiest(counts):
    return min(counts, key=lambda key: (-counts[key], key)) if counts else None


def local_username():
    try:
        return subprocess.check_output(
            ["whoami"], text=True, stderr=subprocess.DEVNULL, timeout=2
        ).strip()
    except (OSError, subprocess.SubprocessError, UnicodeError):
        return ""


def report(config, selected, start, end, zone):
    sources, warnings = [], []
    days, totals, models = set(), Counter(), Counter()
    sessions = 0
    model_coverage = []
    metrics = {}
    intervals = []
    longest_session = 0
    turn_hours, turn_weekdays = Counter(), Counter()
    for key, (name, scanner, candidates) in config.items():
        source = {"name": name, "status": "excluded"}
        sources.append(source)
        if key not in selected:
            continue
        paths, blocked = detect_paths(candidates, key)
        activity = Activity(start, end, zone, track_time=key != "cursor")
        if paths and sqlite3 is None and key in ("cursor", "opencode"):
            activity.warnings.add("SQLite is unavailable in this Python runtime.")
        elif paths:
            try:
                scanner(paths, activity)
            except SOURCE_ERRORS:
                activity.warnings.add("A source file could not be read.")
        if blocked:
            activity.warnings.add("A configured location was inaccessible or linked and was skipped.")
        warnings.extend(f"{name}: {warning}" for warning in sorted(activity.warnings))
        if not activity.sessions:
            source["status"] = "blocked" if blocked and not paths else "unverified"
            warnings.append(f"{name}: No verified activity in the requested period.")
            continue
        source.update(status="included", coverage={"first_day": str(min(activity.days)),
                                                   "last_day": str(max(activity.days))})
        source["metrics"] = {field: metric(activity.metrics.get(field), *description)
                             for field, description in MEASURES.items()}
        if hasattr(activity, "conversation_models"):
            source["conversation_models"] = dict(activity.conversation_models)
        if activity.models:
            model_coverage.append(name)
            source["output_tokens_by_model"] = {model: value for model, value in activity.models.items() if model}
            source["output_tokens_unknown_model"] = activity.models.get(None, 0)
        metrics[f"{key}_sessions"] = metric(
            len(activity.sessions), "sessions", "Distinct session identifiers with dated activity in this source")
        sessions += len(activity.sessions)
        days.update(activity.days)
        totals.update(activity.metrics)
        models.update(activity.models)
        turn_hours.update(activity.turn_hours)
        turn_weekdays.update(activity.turn_weekdays)
        for stamps in activity.session_times.values():
            session_intervals = active_intervals(stamps)
            intervals.extend(session_intervals)
            longest_session = max(longest_session, sum(end - start for start, end in session_intervals))
    rankings = []
    known = [(name, count) for name, count in models.items() if name and count]
    if known:
        rankings.append({
            "metric": "output_tokens", "unit": "output tokens", "comparable": True,
            "coverage": f"{', '.join(model_coverage)} ({start} to {end}); recorded values only",
            "unknown_model_output_tokens": models.get(None, 0),
            "items": [{"model": name, "value": count}
                      for name, count in sorted(known, key=lambda item: (-item[1], item[0]))[:10]],
        })
    metrics.update({field: metric(totals.get(field), *description)
                    for field, description in MEASURES.items()})
    metrics.update(
        active_days=metric(len(days) if days else None, "days", "Distinct dates with recorded activity"),
        sessions=metric(sessions if days else None, "sessions", "Sum of distinct sessions within each source"),
        longest_streak_days=metric(longest_streak(days), "days", "Consecutive local dates with recorded activity"),
        busiest_hour=metric(busiest(turn_hours), "local hour", "Hour with the most recorded user turns"),
        busiest_weekday=metric(busiest(turn_weekdays), "weekday", "Most recorded user turns; Monday is 0"),
        estimated_active_minutes=metric(
            round(active_seconds(intervals) / 60, 2) if intervals else None,
            "minutes", "Union of gaps of up to 15 minutes between events in a session; excludes Cursor"),
        estimated_longest_session_minutes=metric(
            round(longest_session / 60, 2) if intervals else None,
            "minutes", "Largest sum of gaps of up to 15 minutes in one session; excludes Cursor"),
    )
    return {
        "schema_version": "0.1",
        "period": {"start": str(start), "end": str(end), "timezone": str(zone)},
        "generated_at": datetime.now(timezone.utc).isoformat(),
        "sources": sources, "metrics": metrics, "rankings": rankings, "warnings": warnings,
    }


def save(data):
    payload = json.dumps(data, ensure_ascii=False, indent=2) + "\n"
    for version in range(10000):
        suffix = f"-{version}" if version else ""
        path = Path(f"ai-wrapped-results{suffix}.json")
        try:
            stream = path.open("x", encoding="utf-8")
        except FileExistsError:
            continue
        try:
            with stream:
                stream.write(payload)
        except OSError:
            path.unlink(missing_ok=True)
            raise
        return path
    raise OSError("No available report filename")


def browser_page(value):
    try:
        url = urlsplit(value)
        local = url.hostname in ("localhost", "127.0.0.1", "::1")
        if (url.hostname and (url.scheme == "https" or (local and url.scheme == "http"))
                and url.username is None and not url.query and not url.fragment):
            return url
    except ValueError:
        pass
    raise argparse.ArgumentTypeError("Use the AI Wrapped page URL (HTTPS, or HTTP on localhost).")


def browser_summary(data, config):
    included = {source["name"] for source in data["sources"] if source["status"] == "included"}
    fields = {"active_days", "sessions", "output_tokens", "longest_streak_days", "busiest_hour",
              "busiest_weekday", "estimated_active_minutes", "estimated_longest_session_minutes"}
    fields.update(f"{key}_sessions" for key, (name, _, _) in config.items() if name in included)
    return {
        "schema_version": data["schema_version"],
        **({"username": data["username"]} if data.get("username") else {}),
        "period": {key: data["period"][key] for key in ("start", "end")},
        "sources": [{"name": name, "status": "included"} for name in sorted(included)],
        "metrics": {key: item["value"] for key, item in data["metrics"].items() if key in fields},
        "rankings": [{key: ranking[key] for key in ("unit", "comparable", "items")}
                     for ranking in data["rankings"][:1]],
    }


def summary_link(page, data, config):
    summary = json.dumps(browser_summary(data, config), ensure_ascii=False, separators=(",", ":"))
    link = urlunsplit(page._replace(fragment="wrapped=" + quote(summary, safe="")))
    return link if len(link) <= 4096 else None


def open_link(link):
    try:
        return webbrowser.open(link, new=2, autoraise=True)
    except (OSError, webbrowser.Error):
        return False


def main():
    config = source_config()
    cli = argparse.ArgumentParser(description=__doc__)
    mode = cli.add_mutually_exclusive_group(required=True)
    mode.add_argument("--detect", action="store_true", help="Check known locations without reading logs")
    mode.add_argument("--sources", nargs="+", choices=list(config), help="Sources explicitly authorized for collection")
    cli.add_argument("--timezone", default="UTC", help="IANA time zone, for example America/Mexico_City")
    cli.add_argument("--start", type=date.fromisoformat)
    cli.add_argument("--end", type=date.fromisoformat)
    cli.add_argument("--open", dest="page", type=browser_page, help="Open the reduced summary on the AI Wrapped page")
    args = cli.parse_args()
    if args.detect:
        for key, (name, _, candidates) in config.items():
            paths, blocked = detect_paths(candidates, key)
            status = "candidate_found" if paths else "blocked" if blocked else "not_found"
            print(f"{key}\t{name}\t{status}")
        return
    try:
        zone = ZoneInfo(args.timezone)
    except (ZoneInfoNotFoundError, ValueError):
        cli.error("Time zone unavailable. Use an available IANA time zone or confirm UTC.")
    today = datetime.now(zone).date()
    start, end = args.start or today.replace(month=1, day=1), args.end or today
    if start > end or end == date.max:
        cli.error("Invalid date range.")
    data = report(config, set(args.sources), start, end, zone)
    if not any(source["status"] == "included" for source in data["sources"]):
        print(json.dumps({"sources": data["sources"], "warnings": data["warnings"]}, ensure_ascii=False))
        cli.exit(1)
    try:
        username = local_username()
        if username:
            data["username"] = username
        path = save(data)
    except OSError:
        cli.exit(1, "Could not save the report in the working directory.\n")
    print(path.name)
    if args.page:
        link = summary_link(args.page, data, config)
        if link is None:
            print(f"The summary is too large for a link. Import {path.name} in AI Wrapped.")
            return
        if open_link(link):
            print("Asked the local browser to open the summary. A tab may open in the background "
                  "or in another browser, so this does not confirm it appeared.")
        else:
            print("Could not open the browser automatically.")
        print("Summary link (open this exact link; the page URL alone shows example data):")
        print(link)


if __name__ == "__main__":
    main()
