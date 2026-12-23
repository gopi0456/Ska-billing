#!/usr/bin/env bash
# Opens the billing page on this phone or computer.  Run:  bash start.sh     Stop:  Ctrl + C
cd "$(dirname "$0")"
PORT="${1:-8080}"
echo "Open this in Chrome:  http://localhost:$PORT"
command -v termux-open-url >/dev/null && (sleep 2; termux-open-url "http://localhost:$PORT") &
if command -v python3 >/dev/null; then exec python3 -m http.server "$PORT" --bind 127.0.0.1
elif command -v npx >/dev/null; then exec npx --yes http-server -a 127.0.0.1 -p "$PORT" -c-1 .
else echo "Install Python first:  pkg install python"; exit 1; fi
