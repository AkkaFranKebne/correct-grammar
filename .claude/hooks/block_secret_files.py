#!/usr/bin/env python3
"""Claude Code PreToolUse hook: refuses shell commands that name secret files.

settings.json's Read deny rules stop only the Read tool. This closes the shell route
(`cat .env.local`, `grep KEY .env`, `cp localhost-key.pem /tmp`).

Blocks: a `.env` file name (.env, .env.local, .env.production...) and any `*.pem` file.
Allows: `process.env` and other words that merely contain ".env".
Exit code 2 = refuse; the message on stderr is shown to Claude.
"""
import json
import re
import sys

# ".env" not glued to a word before it (so `process.env` passes), any case (macOS file names
# ignore case). Quotes and backslashes are removed first, so `.en''v` and `\.env` don't slip past.
ENV_FILE = re.compile(r"(?<![\w-])\.env(\.[\w.-]+)?(?!\w)", re.IGNORECASE)
PEM_FILE = re.compile(r"\.pem(?!\w)", re.IGNORECASE)
# Loads .env files without naming them.
DOTENV = re.compile(r"\bdotenv\b", re.IGNORECASE)

# This is a guard against mistakes, not a wall: globs (`*.local`) and `grep -r KEY .` still get
# through. Claude Code's sandbox would be the real boundary for shell reads (not turned on yet).


def blocked(command: str) -> bool:
    cleaned = re.sub(r"""['"\\]""", "", command)
    return any(p.search(cleaned) for p in (ENV_FILE, PEM_FILE, DOTENV))


def main() -> int:
    try:
        event = json.load(sys.stdin)
    except json.JSONDecodeError:
        return 0
    command = (event.get("tool_input") or {}).get("command") or ""
    if blocked(command):
        print(
            "Blocked by .claude/hooks/block_secret_files.py: this command names a .env or .pem file. "
            "Secrets are never read or printed (AGENTS.md, Security: never). Ask the owner instead.",
            file=sys.stderr,
        )
        return 2
    return 0


if __name__ == "__main__":
    sys.exit(main())
