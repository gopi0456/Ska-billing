#!/usr/bin/env bash
# Makes the LOCKED HTML version (Windows, Linux, Mac, phone).  Run:  bash make-html.sh
set -e
cd "$(dirname "$0")"
command -v node >/dev/null || { echo "Install Node first:  pkg install nodejs-lts"; exit 1; }
NEW="../SKA_Billing_HTML.new"; OUT="../SKA_Billing_HTML"
rm -rf "$NEW"
node lock/lock.js html "$NEW"
cp lock/START-Windows.bat lock/start.sh lock/README.txt "$NEW/"
rm -rf "$OUT" "$OUT.zip"; mv "$NEW" "$OUT"
if command -v zip >/dev/null; then (cd .. && zip -qr SKA_Billing_HTML.zip SKA_Billing_HTML); echo "Done: ../SKA_Billing_HTML.zip"
else echo "Done: ../SKA_Billing_HTML   (for a zip: pkg install zip, then run again)"; fi
