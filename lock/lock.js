/* Locks the whole app with your own password (AES-256-GCM, key from PBKDF2-SHA256).
   node lock/lock.js html <folder>   or   node lock/lock.js apk <assets/public folder>
   The password is asked here, used once in memory, and never saved in any file. */
'use strict';
const fs = require('fs'), path = require('path'), zlib = require('zlib'), crypto = require('crypto');
const ROOT = path.join(__dirname, '..'), SRC = path.join(ROOT, 'src'), ITER = 600000;
const kind = process.argv[2], out = process.argv[3];
if (!['html', 'apk'].includes(kind) || !out){ console.error('Use: node lock/lock.js html|apk <folder>'); process.exit(1); }

let piped = null;
function ask(q){
  if (!process.stdin.isTTY){                       /* used by automatic tests */
    if (!piped) piped = fs.readFileSync(0, 'utf8').split('\n');
    return Promise.resolve(piped.shift() || '');
  }
  return new Promise(function(done){
    let s = ''; process.stdout.write(q);
    process.stdin.setRawMode(true); process.stdin.resume(); process.stdin.setEncoding('utf8');
    function on(chunk){
      for (const c of chunk){
        if (c === '\r' || c === '\n'){ process.stdin.setRawMode(false); process.stdin.pause(); process.stdin.off('data', on); process.stdout.write('\n'); return done(s); }
        if (c === '\u0003'){ process.stdin.setRawMode(false); process.stdout.write('\n'); process.exit(1); }
        if (c === '\u007f' || c === '\b'){ if (s){ s = s.slice(0, -1); process.stdout.write('\b \b'); } }
        else if (c >= ' '){ s += c; process.stdout.write('*'); }
      }
    }
    process.stdin.on('data', on);
  });
}
function weak(p){
  if (p !== p.trim()) return 'Remove the space at the start or end.';
  if (p.length < 10) return 'Use at least 10 characters.';
  if (!/[A-Za-z]/.test(p) || !/\d/.test(p)) return 'Use both letters and numbers.';
  if (/^(password|qwerty|admin|12345)/i.test(p)) return 'That is too easy to guess.';
  return '';
}

/* one page with every script inside; pictures are kept beside it */
function bundle(){
  const used = [], assets = {};
  let h = fs.readFileSync(path.join(SRC, 'index.html'), 'utf8');
  h = h.replace(/<script src="(js\/[^"?]+)(?:\?[^"]*)?"><\/script>/g, function(_, f){
    used.push(f);
    const j = fs.readFileSync(path.join(SRC, f), 'utf8').replace(/<\/(script)/gi, '<\\/$1').replace(/<!--/g, '<\\!--');
    return '<script>\n' + j + '\n</script>';
  });
  h = h.replace(/<link[^>]+href="(css\/[^"?]+)[^>]*>/g, function(_, f){ return '<style>' + fs.readFileSync(path.join(SRC, f), 'utf8') + '</style>'; });
  const left = h.match(/(?:src|href)="(?:js|css)\/[^"]+/g);
  if (left) throw new Error('Not included: ' + left.join(', '));
  const types = { png:'image/png', jpg:'image/jpeg', webp:'image/webp', svg:'image/svg+xml', mp4:'video/mp4' };
  fs.readdirSync(path.join(SRC, 'assets')).forEach(function(n){
    const k = 'assets/' + n, t = types[n.split('.').pop()];
    if (t && h.includes(k)) assets[k] = 'data:' + t + ';base64,' + fs.readFileSync(path.join(SRC, k)).toString('base64');
  });
  console.log('Included: ' + used.length + ' scripts, ' + Object.keys(assets).length + ' pictures');
  return JSON.stringify({ html: h, assets: assets });
}

/* This number is not secret. Keeping it the same means that the same password gives the same key,
   so a phone that remembers the key opens a new version without asking again. */
function keepSalt(){
  const f = path.join(__dirname, 'salt-' + kind + '.txt');
  try { const b = Buffer.from(fs.readFileSync(f, 'utf8').trim(), 'base64'); if (b.length === 16) return b; } catch(e){}
  const n = crypto.randomBytes(16);
  fs.writeFileSync(f, n.toString('base64') + '\n');
  return n;
}

(async function(){
  let p = '';
  console.log('\nChoose the OPEN PASSWORD for this ' + (kind === 'apk' ? 'APK' : 'HTML page') + '. A long phrase is best, for example 4 words and a number.');
  for (;;){
    p = await ask('Open password: ');
    const w = weak(p);
    if (w){ console.log('  ' + w); if (!process.stdin.isTTY) process.exit(2); continue; }
    if (await ask('Type it again:  ') === p) break;
    console.log('  They do not match. Try again.'); if (!process.stdin.isTTY) process.exit(2);
  }
  const data = zlib.gzipSync(Buffer.from(bundle(), 'utf8'), { level: 9 });
  const salt = keepSalt(), iv = crypto.randomBytes(12);
  const key = crypto.pbkdf2Sync(Buffer.from(p.normalize('NFC'), 'utf8'), salt, ITER, 32, 'sha256');
  const c = crypto.createCipheriv('aes-256-gcm', key, iv);
  const box = Buffer.concat([c.update(data), c.final(), c.getAuthTag()]);
  /* open it again before trusting it */
  const d = crypto.createDecipheriv('aes-256-gcm', key, iv); d.setAuthTag(box.subarray(-16));
  if (!Buffer.concat([d.update(box.subarray(0, -16)), d.final()]).equals(data)) throw new Error('Self check failed');
  const page = fs.readFileSync(path.join(__dirname, 'gate.html'), 'utf8')
    .replace('@@INFO@@', function(){ return JSON.stringify({ kind: kind, iter: ITER, salt: salt.toString('base64'), iv: iv.toString('base64') }); })
    .replace('@@POT@@', function(){ return 'data:image/webp;base64,' + fs.readFileSync(path.join(SRC, 'assets/pot-first.webp')).toString('base64'); })   /* the opening picture */
    .replace('@@DATA@@', function(){ return box.toString('base64'); });
  fs.mkdirSync(out, { recursive: true });
  if (kind === 'apk'){
    /* Only the locked page may stay in the APK: no readable scripts, no old backup copies */
    fs.readdirSync(out).forEach(function(n){ if (!/^cordova(_plugins)?\.js$/.test(n)) fs.rmSync(path.join(out, n), { recursive: true, force: true }); });
  }
  fs.writeFileSync(path.join(out, 'index.html'), page);
  console.log('Locked: ' + path.join(out, 'index.html') + ' (' + (page.length / 1048576).toFixed(1) + ' MB)');
})().catch(function(e){ console.error('Could not lock: ' + e.message); process.exit(1); });
