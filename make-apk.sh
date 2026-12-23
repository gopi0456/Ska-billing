#!/usr/bin/env bash
# Builds the LOCKED APK with your own "dev cap-build".  Run:  bash make-apk.sh
# Your src folder is not changed.
cd "$(dirname "$0")" || exit 1
CFG=capacitor.config.json
APK=apk-out/app-debug.apk
SAVE="${1:-$HOME/storage/dcim/apk/billing}"
stop(){ echo; echo "STOPPED: $1"; exit 1; }

[ -f "$CFG" ] && [ -f src/index.html ] || stop "run this inside the billing project folder."
command -v node >/dev/null || stop "Node is missing. Run: pkg install nodejs-lts"
[ -n "$(type -P dev)" ] || bash -ic 'type dev' >/dev/null 2>&1 || stop "start it without dev in front:  bash make-apk.sh"
[ -f "$CFG.open" ] && mv -f "$CFG.open" "$CFG"          # an earlier run was cut short: put the settings back
rm -rf src-locked
cp "$CFG" "$CFG.open"
back(){ [ -f "$CFG.open" ] && mv -f "$CFG.open" "$CFG"; rm -rf src-locked; }
trap back EXIT
trap 'exit 130' INT TERM

node lock/lock.js apk src-locked || stop "the app was not locked."
# for this build only, take the app from the locked folder
node -e 'const f=require("fs"),c=JSON.parse(f.readFileSync(process.argv[1]));c.webDir="src-locked";f.writeFileSync(process.argv[1],JSON.stringify(c,null,2))' "$CFG" || stop "could not read $CFG."

rm -f "$APK"
if [ -n "$(type -P dev)" ]; then dev cap-build; else bash -ic 'dev cap-build'; fi
[ -f "$APK" ] || stop "dev cap-build did not make $APK. Send me the last 20 lines above."

# look inside the finished APK: none of the app's code may be readable
node - "$APK" <<'J' || { rm -f "$APK"; stop "the APK still had readable code, so it was deleted. Send me the output of: type dev"; }
const fs = require('fs'), z = require('zlib'), b = fs.readFileSync(process.argv[2]);
let e = b.length - 22; while (e >= 0 && b.readUInt32LE(e) !== 0x06054b50) e--;
let p = b.readUInt32LE(e + 16), n = b.readUInt16LE(e + 10), page = null, bad = [];
for (let i = 0; i < n; i++){
  const m = b.readUInt16LE(p + 10), size = b.readUInt32LE(p + 20), l = b.readUInt16LE(p + 28), name = b.toString('utf8', p + 46, p + 46 + l), o = b.readUInt32LE(p + 42);
  if (name.startsWith('assets/public/') && !name.endsWith('/')){
    const s = o + 30 + b.readUInt16LE(o + 26) + b.readUInt16LE(o + 28), d = b.subarray(s, s + size), t = (m ? z.inflateRawSync(d) : d).toString('latin1');
    if (name === 'assets/public/index.html') page = t;
    if (/saveBill|ska_users|renderCart/.test(t) || !/^assets\/public\/(index\.html|cordova(_plugins)?\.js)$/.test(name)) bad.push(name);
  }
  p += 46 + l + b.readUInt16LE(p + 30) + b.readUInt16LE(p + 32);
}
if (!page || !page.includes('This app is locked') || bad.length){ console.log('Readable or missing:', bad.slice(0, 8).join(', ') || 'index.html'); process.exit(1); }
console.log('\nChecked: no readable app code inside the APK.');
J

if mkdir -p "$SAVE" 2>/dev/null && cp "$APK" "$SAVE/billing.apk"; then echo "Saved:  $SAVE/billing.apk"
else echo "Could not copy to $SAVE. The locked APK is here: $PWD/$APK"; fi
