/* ==========================================================
   SKA_PAY_v1 - take a UPI payment with a QR code
   - Settings > Profile: each login keeps its own list of UPI IDs.
   - After a bill is saved, and from the "UPI payment" button on every bill in History, a window opens:
     choose the UPI ID, choose the bill's MRP or SP total (or type any amount) and the customer scans the QR.
   - The QR is made on the phone itself. No internet is needed and nothing is sent anywhere.
   - The bill itself is never changed here. The app cannot see the bank, so it cannot know if the money came.
   ========================================================== */
(function(){
  'use strict';
  if (!window.skaAsk || window.skaPay) return;
  var $ = function(i){ return document.getElementById(i); };
  function esc(s){ return String(s == null ? '' : s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;'); }
  function me(){ var u = null; try { u = JSON.parse(sessionStorage.getItem('currentUser') || localStorage.getItem('currentUser')); } catch(e){} return u || { username:'admin' }; }
  function low(s){ return String(s || '').trim().toLowerCase(); }

  /* ---------- QR code (byte mode, error level M, versions 1-20) ---------- */
  var ECC = [0,10,16,26,18,24,16,18,22,22,26,30,22,22,24,24,28,28,26,26,26], BLK = [0,1,1,1,2,2,4,4,4,5,5,5,8,9,9,10,10,11,13,14,16];
  function modulesFor(v){ var r = (16 * v + 128) * v + 64; if (v >= 2){ var n = Math.floor(v / 7) + 2; r -= (25 * n - 10) * n - 55; if (v >= 7) r -= 36; } return r; }
  function mul(x, y){ var z = 0; for (var i = 7; i >= 0; i--){ z = (z << 1) ^ ((z >>> 7) * 0x11D); z ^= ((y >>> i) & 1) * x; } return z; }
  function divisor(n){ var r = new Array(n).fill(0), root = 1; r[n - 1] = 1; for (var i = 0; i < n; i++){ for (var j = 0; j < n; j++){ r[j] = mul(r[j], root); if (j + 1 < n) r[j] ^= r[j + 1]; } root = mul(root, 2); } return r; }
  function remainder(d, div){ var r = div.map(function(){ return 0; }); d.forEach(function(b){ var f = b ^ r.shift(); r.push(0); div.forEach(function(c, i){ r[i] ^= mul(c, f); }); }); return r; }
  function qr(text){
    var data = Array.from(new TextEncoder().encode(text)), v, cap;
    for (v = 1; v <= 20; v++){ cap = (modulesFor(v) >> 3) - ECC[v] * BLK[v]; if (12 + (v > 9 ? 8 : 0) + data.length * 8 <= cap * 8) break; }
    if (v > 20) throw new Error('Too long for a QR code');
    var bits = [], put = function(x, n){ for (var i = n - 1; i >= 0; i--) bits.push((x >>> i) & 1); };
    put(4, 4); put(data.length, v > 9 ? 16 : 8); data.forEach(function(b){ put(b, 8); });
    put(0, Math.min(4, cap * 8 - bits.length)); put(0, (8 - bits.length % 8) % 8);
    for (var pad = 0xEC; bits.length < cap * 8; pad ^= 0xEC ^ 0x11) put(pad, 8);
    var bytes = []; for (var i = 0; i < bits.length; i += 8) bytes.push(parseInt(bits.slice(i, i + 8).join(''), 2));
    /* blocks and error correction */
    var raw = modulesFor(v) >> 3, nb = BLK[v], el = ECC[v], nShort = nb - raw % nb, sl = Math.floor(raw / nb), div = divisor(el), blocks = [], k = 0, all = [];
    for (i = 0; i < nb; i++){ var dat = bytes.slice(k, k + sl - el + (i < nShort ? 0 : 1)); k += dat.length; var ec = remainder(dat, div); if (i < nShort) dat.push(-1); blocks.push(dat.concat(ec)); }
    for (i = 0; i < blocks[0].length; i++) blocks.forEach(function(b){ if (b[i] !== -1) all.push(b[i]); });
    /* fixed patterns */
    var n = v * 4 + 17, M = [], F = [], x, y;
    for (y = 0; y < n; y++){ M.push(new Array(n).fill(0)); F.push(new Array(n).fill(0)); }
    var set = function(x, y, d){ M[y][x] = d ? 1 : 0; F[y][x] = 1; };
    for (i = 0; i < n; i++){ set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
    [[3, 3], [n - 4, 3], [3, n - 4]].forEach(function(c){ for (var dy = -4; dy <= 4; dy++) for (var dx = -4; dx <= 4; dx++){ var d = Math.max(Math.abs(dx), Math.abs(dy)), X = c[0] + dx, Y = c[1] + dy; if (X >= 0 && X < n && Y >= 0 && Y < n) set(X, Y, d !== 2 && d !== 4); } });
    if (v > 1){
      var num = Math.floor(v / 7) + 2, step = Math.floor((v * 8 + num * 3 + 5) / (num * 4 - 4)) * 2, pos = [6];
      for (var q = n - 7; pos.length < num; q -= step) pos.splice(1, 0, q);
      pos.forEach(function(a, ai){ pos.forEach(function(b, bi){ if ((!ai && !bi) || (!ai && bi === num - 1) || (ai === num - 1 && !bi)) return; for (var dy = -2; dy <= 2; dy++) for (var dx = -2; dx <= 2; dx++) set(a + dx, b + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1); }); });
    }
    var format = function(mask){
      var d = mask, r = d; for (var i = 0; i < 10; i++) r = (r << 1) ^ ((r >>> 9) * 0x537);
      var b = (d << 10 | r) ^ 0x5412, g = function(i){ return (b >>> i) & 1; };
      for (i = 0; i <= 5; i++) set(8, i, g(i)); set(8, 7, g(6)); set(8, 8, g(7)); set(7, 8, g(8)); for (i = 9; i < 15; i++) set(14 - i, 8, g(i));
      for (i = 0; i < 8; i++) set(n - 1 - i, 8, g(i)); for (i = 8; i < 15; i++) set(8, n - 15 + i, g(i)); set(8, n - 8, 1);
    };
    format(0);
    if (v >= 7){ var r = v; for (i = 0; i < 12; i++) r = (r << 1) ^ ((r >>> 11) * 0x1F25); var vb = v << 12 | r; for (i = 0; i < 18; i++){ var a = n - 11 + i % 3, b = Math.floor(i / 3); set(a, b, (vb >>> i) & 1); set(b, a, (vb >>> i) & 1); } }
    /* data in the zigzag */
    i = 0;
    for (var right = n - 1; right >= 1; right -= 2){ if (right === 6) right = 5; for (var vert = 0; vert < n; vert++) for (var j = 0; j < 2; j++){ x = right - j; y = ((right + 1) & 2) === 0 ? n - 1 - vert : vert; if (!F[y][x] && i < all.length * 8){ M[y][x] = (all[i >>> 3] >>> (7 - (i & 7))) & 1; i++; } } }
    /* the mask with the fewest confusing patterns */
    var MASK = [function(x,y){return (x+y)%2;},function(x,y){return y%2;},function(x){return x%3;},function(x,y){return (x+y)%3;},function(x,y){return (Math.floor(x/3)+Math.floor(y/2))%2;},function(x,y){return x*y%2+x*y%3;},function(x,y){return (x*y%2+x*y%3)%2;},function(x,y){return ((x+y)%2+x*y%3)%2;}];
    var flip = function(m){ for (var y = 0; y < n; y++) for (var x = 0; x < n; x++) if (!F[y][x] && MASK[m](x, y) === 0) M[y][x] ^= 1; };
    var score = function(){
      var s = 0, dark = 0, line = function(get){ var t = ''; for (var i = 0; i < n; i++) t += get(i); (t.match(/0{5,}|1{5,}/g) || []).forEach(function(r){ s += r.length - 2; }); for (i = 0; i + 11 <= n; i++){ var w = t.substr(i, 11); if (w === '10111010000' || w === '00001011101') s += 40; } };
      for (var a = 0; a < n; a++){ line(function(i){ return M[a][i]; }); line(function(i){ return M[i][a]; }); }
      for (var y = 0; y < n; y++) for (var x = 0; x < n; x++){ dark += M[y][x]; if (x + 1 < n && y + 1 < n && M[y][x] === M[y][x + 1] && M[y][x] === M[y + 1][x] && M[y][x] === M[y + 1][x + 1]) s += 3; }
      return s + Math.floor(Math.abs(dark * 20 - n * n * 10) / (n * n)) * 10;
    };
    var best = 0, low = Infinity;
    for (var m = 0; m < 8; m++){ flip(m); format(m); var p = score(); if (p < low){ low = p; best = m; } flip(m); }
    flip(best); format(best);
    return M;
  }
  function qrSvg(text){
    var M = qr(text), n = M.length, d = '';
    M.forEach(function(r, y){ for (var x = 0; x < n; x++) if (r[x]){ var w = 1; while (r[x + w]) w++; d += 'M' + (x + 4) + ' ' + (y + 4) + 'h' + w + 'v1h-' + w + 'z'; x += w; } });
    return '<svg viewBox="0 0 ' + (n + 8) + ' ' + (n + 8) + '" shape-rendering="crispEdges" role="img" aria-label="UPI payment QR code"><path fill="#fff" d="M0 0h' + (n + 8) + 'v' + (n + 8) + 'H0z"/><path fill="#000" d="' + d + '"/></svg>';
  }

  /* ---------- the list of UPI IDs ---------- */
  var GOOD = /^[a-z0-9][a-z0-9._-]{1,255}@[a-z][a-z0-9]{1,63}$/i;
  function every(){ return Array.isArray(DB.data.upi_ids) ? DB.data.upi_ids : []; }
  function mine(){ var u = low(me().username); return every().filter(function(x){ return low(x.by) === u; }); }
  function save(list){ var old = DB.data.upi_ids; DB.data.upi_ids = list; try { localStorage.setItem('ska_db', JSON.stringify(DB.data)); } catch(e){ DB.data.upi_ids = old; throw new Error('The phone storage for this app is full.'); } }
  function lastKey(){ return 'ska_upi_last_' + low(me().username); }
  function svg(p){ return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + '</svg>'; }
  var QRI = '<path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2.500v2.500H14zM20 14v2.500M17.500 20H20M14 20h.01M17.500 17.500h.01"/>';

  function drawList(){
    var d = $('profile-details'); if (!d) return;
    var home = d.closest('.card'); if (!home) return;
    var c = $('ska-upi');
    if (!c){
      c = document.createElement('div'); c.id = 'ska-upi'; c.className = 'card';
      c.innerHTML = '<h3><span class="icon">' + svg(QRI) + '</span> UPI IDs</h3><div id="upi-list"></div>' +
        '<form id="upi-add" autocomplete="off" novalidate><label for="upi-id">UPI ID</label><input id="upi-id" type="text" inputmode="email" autocapitalize="none" spellcheck="false" maxlength="120" placeholder="name@bank">' +
        '<label for="upi-name">Name the customer sees</label><input id="upi-name" type="text" maxlength="50" placeholder="Shop or account name"><p id="upi-err" role="alert"></p><button type="submit" class="btn btn-primary">Add UPI ID</button></form>';
      home.parentNode.insertBefore(c, home.nextSibling);
      $('upi-add').onsubmit = add; c.addEventListener('click', drop);
    }
    var l = mine();
    $('upi-list').innerHTML = l.length ? l.map(function(x){ return '<div class="upi-row"><span class="upi-i">' + svg(QRI) + '</span><div><strong>' + esc(x.name) + '</strong><small>' + esc(x.upi) + '</small></div><button type="button" class="upi-x" data-id="' + esc(x.id) + '" aria-label="Remove ' + esc(x.upi) + '">' + svg('<path d="M6 6l12 12M18 6L6 18"/>') + '</button></div>'; }).join('')
      : '<div class="upi-none">No UPI ID yet. Add one, and a payment QR can be shown for each bill.</div>';
  }
  async function add(e){
    e.preventDefault();
    var id = $('upi-id').value.trim(), name = $('upi-name').value.trim() || me().shop_name || me().name || id, err = $('upi-err');
    err.textContent = !GOOD.test(id) ? 'Enter a full UPI ID, like name@bank.' : mine().some(function(x){ return low(x.upi) === low(id); }) ? 'This UPI ID is already in the list.' : '';
    if (err.textContent) return $('upi-id').focus();
    if (!await skaAsk('Is this UPI ID right?\n\nUPI ID: ' + id + '\nName: ' + name + '\n\nCustomers will pay to this ID, so check each letter.', { ok:'Yes, add', no:'Change' })) return;
    try { save(every().concat([{ id:'u' + Date.now(), upi:id, name:name, by:me().username || 'admin' }])); } catch(x){ return alert('❌ Not added\n\n' + x.message); }
    $('upi-id').value = ''; $('upi-name').value = ''; drawList();
  }
  async function drop(e){
    var b = e.target.closest('.upi-x'); if (!b) return;
    var x = mine().find(function(y){ return y.id === b.getAttribute('data-id'); }); if (!x) return;
    if (await skaAsk('Remove this UPI ID?\n\nUPI ID: ' + x.upi + '\n\nOld bills are not changed.', { ok:'Remove', kind:'del' })){ save(every().filter(function(y){ return y.id !== x.id; })); drawList(); }
  }

  /* ---------- the payment window ---------- */
  var open = null;
  function money(n){ return (Math.round((parseFloat(n) || 0) * 100) / 100).toFixed(2); }
  function link(x, amount, note){ var e = encodeURIComponent; return 'upi://pay?pa=' + e(x.upi).replace('%40', '@') + '&pn=' + e(x.name) + '&am=' + amount + '&cu=INR&tn=' + e(note); }
  function build(){
    if ($('pay-back')) return;
    var d = document.createElement('div'); d.id = 'pay-back'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-labelledby', 'pay-t');
    d.innerHTML = '<div id="pay-box"><div class="pay-top"><div><h3 id="pay-t">UPI payment</h3><small id="pay-s"></small></div><button type="button" id="pay-x" aria-label="Close">' + svg('<path d="M6 6l12 12M18 6L6 18"/>') + '</button></div>' +
      '<div class="pay-in"><label for="pay-id">Pay to</label><select id="pay-id"></select><span class="pay-l">Amount</span><div id="pay-ch"></div>' +
      '<label for="pay-am">Amount in the QR (you can type any amount)</label><div class="pay-rs"><b>Rs.</b><input id="pay-am" type="text" inputmode="decimal" autocomplete="off" maxlength="10" placeholder="0.00"></div>' +
      '<div id="pay-qr" aria-live="polite"></div><p class="pay-n">The app cannot see your bank. Check in your UPI app that the money has come.</p><button type="button" id="pay-ok">Done</button></div></div>';
    document.body.appendChild(d);
    $('pay-x').onclick = $('pay-ok').onclick = shut;
    $('pay-id').onchange = function(){ try { localStorage.setItem(lastKey(), this.value); } catch(e){} show(); };
    $('pay-am').oninput = show; $('pay-am').onkeydown = function(e){ if (e.key === 'Enter') this.blur(); };
    $('pay-ch').onclick = function(e){ var b = e.target.closest('button'); if (!b) return; $('pay-am').value = b.getAttribute('data-a'); show(); if (b.getAttribute('data-k') === 'other'){ $('pay-am').value = ''; show(); $('pay-am').focus(); } };
  }
  function show(){
    if (!open) return;
    var t = $('pay-am').value.trim().replace(/,/g, ''), x = open.list.find(function(y){ return y.id === $('pay-id').value; }), hit = false, q = $('pay-qr');
    var good = /^\d{1,7}(\.\d{0,2})?$/.test(t) && parseFloat(t) >= 1, am = good ? money(t) : '';
    $('pay-ch').querySelectorAll('button').forEach(function(b){ var on = !hit && good && b.getAttribute('data-k') !== 'other' && b.getAttribute('data-a') === am; if (on) hit = true; if (b.getAttribute('data-k') === 'other') on = !!t && !hit; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    if (!good || !x){ q.className = 'wait'; q.innerHTML = '<p>' + (t ? 'Enter an amount of Rs. 1 or more, like 250 or 250.50.' : 'Choose or type the amount to show the QR.') + '</p>'; return; }
    q.className = ''; q.innerHTML = qrSvg(link(x, am, open.no ? 'Bill ' + open.no : 'Bill payment')) + '<strong>Rs. ' + Number(am).toLocaleString('en-IN', { minimumFractionDigits:2 }) + '</strong><span>' + esc(x.name) + '</span><span>' + esc(x.upi) + '</span>' +
      (parseFloat(am) > 100000 ? '<em>Many banks allow only Rs. 1,00,000 in one UPI payment.</em>' : '');
  }
  function shut(){ if (!open) return false; open = null; $('pay-back').classList.remove('open'); $('pay-qr').innerHTML = ''; return true; }
  async function start(id, quiet){
    var list = mine();
    if (!list.length){
      if (!quiet && await skaAsk('No UPI ID yet\n\nAdd your UPI ID in Settings > Profile. Then the QR can be shown here.', { ok:'Add UPI ID', no:'Not now', kind:'info' })) toProfile();
      return;
    }
    var b = (await DB.query('bills')).find(function(y){ return String(y.id) === String(id); }); if (!b) return alert('❌ Bill not found');
    build();
    var pc = String(b.price_columns || 'mrp').toLowerCase().split(','), ch = [];
    [['mrp', 'MRP', b.total_mrp], ['sp', 'SP', b.total_sp]].forEach(function(c){ if (pc.indexOf(c[0]) >= 0 && parseFloat(c[2]) > 0) ch.push([c[0], c[1], money(c[2])]); });
    open = { list:list, no:typeof getBillNum === 'function' ? getBillNum(b) : b.bill_number };
    $('pay-s').textContent = open.no + (b.cust_name ? ' | ' + b.cust_name : '');
    var last = null; try { last = localStorage.getItem(lastKey()); } catch(e){}
    $('pay-id').innerHTML = list.map(function(y){ return '<option value="' + esc(y.id) + '"' + (y.id === last ? ' selected' : '') + '>' + esc(y.name) + ' - ' + esc(y.upi) + '</option>'; }).join('');
    $('pay-ch').innerHTML = ch.map(function(c){ return '<button type="button" data-k="' + c[0] + '" data-a="' + c[2] + '"><small>' + c[1] + '</small><b>' + c[2] + '</b></button>'; }).join('') + '<button type="button" data-k="other" data-a=""><small>Other</small><b>Type</b></button>';
    /* one price on the bill: it is taken. Two prices: the seller chooses, so a wrong amount is not shown by itself */
    $('pay-am').value = ch.length === 1 ? ch[0][2] : '';
    $('pay-back').classList.add('open'); $('pay-box').scrollTop = 0; show();
  }
  function toProfile(){
    var t = document.querySelector('[data-tab=settings]'), m = $('menu-profile'); if (t) t.click(); if (m) m.click(); drawList();
    setTimeout(function(){ var c = $('ska-upi'); if (c){ var bar = document.querySelector('.tabs'); window.scrollTo(0, c.getBoundingClientRect().top + scrollY - (bar ? bar.getBoundingClientRect().bottom : 0) - 12); } }, 150);
  }

  /* ---------- after saving a bill ---------- */
  function hookSave(){
    var orig = window.saveBill; if (typeof orig !== 'function' || orig.__skaPay) return;
    var w = async function(){
      var had = new Set((await DB.query('bills')).map(function(b){ return String(b.id); })), fail = null, r;
      try { r = await orig.apply(this, arguments); } catch(e){ fail = e; }
      var b = (await DB.query('bills')).find(function(x){ return !had.has(String(x.id)); });
      if (b && mine().length) window.skaAfterMessages(function(){ start(b.id, true); });
      if (fail) throw fail;
      return r;
    };
    Object.keys(orig).forEach(function(k){ w[k] = orig[k]; }); w.__skaPay = true; window.saveBill = w;
  }

  /* ---------- a button on each bill in History ---------- */
  function buttons(){
    document.querySelectorAll('.bill-item:not([data-pay])').forEach(function(c){
      c.setAttribute('data-pay', '1');
      var m = null; [c].concat(Array.from(c.querySelectorAll('[onclick]'))).some(function(e){ return (m = String(e.getAttribute('onclick') || '').match(/(?:openShareModal|openEditModal|openBLModal|deleteBill|markBpDone)\(\s*'?(\d+)/)); });
      if (!m) return;
      var b = document.createElement('button'); b.type = 'button'; b.className = 'btn btn-small ska-pay-btn'; b.innerHTML = svg(QRI) + '<span>UPI payment</span>';
      b.addEventListener('click', function(e){ e.stopPropagation(); start(m[1]); });
      (c.querySelector('.bill-actions') || c).appendChild(b);
    });
  }
  var soon = 0;
  function look(){ if (!soon) soon = requestAnimationFrame(function(){ soon = 0; buttons(); if (!$('ska-upi')) drawList(); }); }

  /* A backup file also holds the UPI IDs. They decide who gets the money, so they are added only after a clear yes. */
  function hookImport(){
    var orig = window.importData; if (typeof orig !== 'function' || orig.__skaPay) return;
    var w = async function(e){
      var f = e && e.target && e.target.files && e.target.files[0], r = await orig.apply(this, arguments);
      try {
        var s = $('backup-status');
        if (f && s && /^\s*✅/.test(s.innerText)){
          var have = every(), add = (JSON.parse(await f.text()).upi_ids || []).filter(function(x){ return x && x.id && x.by && x.name && GOOD.test(x.upi) && !have.some(function(y){ return low(y.by) === low(x.by) && low(y.upi) === low(x.upi); }); });
          if (add.length) window.skaAfterMessages(async function(){
            var yes = await skaAsk('Add UPI IDs from the backup?\n\n' + add.map(function(x){ return x.upi + ' (' + x.name + ')'; }).join('\n') + '\n\nAdd them only if they are yours. Customers will pay to them.', { ok:'Add', no:'Do not add', kind:'warn' });
            if (yes){ save(every().concat(add.map(function(x, i){ return { id:'u' + Date.now() + i, upi:String(x.upi), name:String(x.name).slice(0, 50), by:String(x.by) }; }))); drawList(); }
          });
        }
      } catch(x){ console.error('upi import', x); }
      return r;
    };
    Object.keys(orig).forEach(function(k){ w[k] = orig[k]; }); w.__skaPay = true; window.importData = w;
  }

  window.skaPay = { open:start, link:link, qr:qr, svg:qrSvg };
  function ready(){ hookSave(); hookImport(); drawList(); buttons(); }
  document.addEventListener('DOMContentLoaded', function(){ ready(); new MutationObserver(look).observe(document.body, { childList:true, subtree:true }); });
  window.addEventListener('load', ready); window.addEventListener('pointerdown', hookSave, true);
  var prevApply = window.applyUserSettings;
  if (typeof prevApply === 'function'){ var na = function(){ shut(); var r = prevApply.apply(this, arguments); drawList(); return r; }; Object.keys(prevApply).forEach(function(k){ na[k] = prevApply[k]; }); window.applyUserSettings = na; }
  var prevBack = window.skaPopupBack;
  window.skaPopupBack = function(){ return (prevBack && prevBack()) || shut(); };
  document.addEventListener('keydown', function(e){ if (e.key === 'Escape') shut(); });

  /* ---------- look (colours come from the theme) ---------- */
  var st = document.createElement('style');
  st.textContent = `
#ska-upi .icon svg{width:20px;height:20px}
.upi-row,.upi-none{display:flex;align-items:center;gap:11px;background:#fff var(--art-full,none) center top/170px;color:#1c2521;border-radius:16px;padding:12px;margin-bottom:10px}
.upi-none{font-size:.9rem;line-height:1.5;color:#46524c}
.upi-row>div{flex:1;min-width:0}.upi-row strong{display:block;font:700 1rem SkaHead,system-ui,sans-serif;color:var(--t-d,#0c3524);overflow-wrap:anywhere}.upi-row small{display:block;font-size:.88rem;color:#46524c;overflow-wrap:anywhere}
.upi-i{flex:none;width:42px;height:42px;border-radius:13px;display:flex;align-items:center;justify-content:center;background:var(--t-a,#f6bd3b);color:var(--t-d,#0c3524)}.upi-i svg{width:23px;height:23px}
.upi-x{flex:none;width:44px;height:44px;border-radius:13px;border:1px solid #f3c6c2;background:#fdeceb;color:#a3211a;display:flex;align-items:center;justify-content:center;cursor:pointer}.upi-x svg{width:20px;height:20px}
#upi-add label{display:block;margin:10px 2px 5px;font-size:.88rem;font-weight:600;color:#fff}#upi-add input{width:100%;margin:0}
#upi-err{background:#fff;color:#a3211a;font-weight:600;font-size:.88rem;border-radius:11px;padding:8px 12px;margin:10px 0 0}#upi-err:empty{display:none}
html[data-ska][data-ska] #ska-upi #upi-err{color:#a3211a!important}#upi-add .btn{width:100%;margin-top:14px}
html[data-ska][data-ska] .bill-item .ska-pay-btn{grid-column:1/-1!important;display:flex!important;align-items:center;justify-content:center;gap:9px;width:100%!important;min-height:44px!important;margin:0!important;background:var(--t-d)!important;color:#fff!important;border:0!important}
html[data-ska][data-ska] .bill-item>.ska-pay-btn{margin-top:11px!important}.ska-pay-btn svg{width:20px;height:20px;color:var(--t-a,#f6bd3b)}
html[data-ska][data-ska] .bill-item .bill-actions .btn:nth-last-child(2):nth-child(odd):not(.ska-pay-btn){grid-column:1/-1}
html[data-ska][data-ska] .bill-item.completed .bill-actions .btn:nth-last-child(2):nth-child(3){grid-column:auto}
#pay-back{display:none;position:fixed;top:0;left:0;right:0;bottom:0;z-index:55000;padding:14px;align-items:center;justify-content:center;background:rgba(10,14,12,.62)}#pay-back.open{display:flex}
#pay-box{width:100%;max-width:400px;max-height:100%;overflow-y:auto;background:#fff var(--art-full,none) center top/210px;border-radius:24px;color:#1c2521;box-shadow:0 30px 60px -20px rgba(0,0,0,.7)}
.pay-top{position:sticky;top:0;z-index:2;display:flex;align-items:center;gap:10px;padding:13px 12px 13px 18px;background:var(--t-d,#0c3524) var(--art-deep,none) center/170px;border-bottom:4px solid var(--t-a,#f6bd3b);color:#fff}
.pay-top>div{flex:1;min-width:0}.pay-top h3{margin:0;font:700 1.15rem SkaHead,system-ui,sans-serif;color:#fff}.pay-top small{display:block;font-size:.86rem;color:#fff;overflow-wrap:anywhere}
#pay-x{flex:none;width:44px;height:44px;border:0;border-radius:13px;background:rgba(255,255,255,.16);color:#fff;display:flex;align-items:center;justify-content:center;cursor:pointer}#pay-x svg{width:22px;height:22px}
.pay-in{padding:12px 16px 16px}.pay-in label,.pay-l{display:block;font-size:.85rem;font-weight:600;color:#46524c;margin:9px 2px 5px}
#pay-id,.pay-rs{width:100%;min-height:48px;margin:0;border:1.5px solid #b9c6bf;border-radius:13px;background-color:#fff;color:#1c2521}#pay-id{font:600 16px system-ui,sans-serif;padding:10px 12px;text-overflow:ellipsis}
.pay-rs{display:flex;align-items:center;padding-left:14px;overflow:hidden}.pay-rs:focus-within,#pay-id:focus{border-color:var(--t-p,#1b7447);outline:3px solid var(--t-s,#e3f3e9)}
.pay-rs #pay-am{flex:1;min-width:0;width:100%;margin:0!important;border:0!important;outline:0!important;box-shadow:none!important;background:none!important;padding:10px 12px!important;font:700 1.2rem system-ui,sans-serif;color:#1c2521}
#pay-ch{display:flex;gap:8px}#pay-ch button{flex:1 1 0;min-width:0;min-height:56px;padding:7px 4px;border:1.5px solid var(--t-l,#c9e2d3);border-radius:14px;background:#fff;color:#1c2521;cursor:pointer}
#pay-ch small{display:block;font-size:.78rem;color:inherit}#pay-ch b{display:block;font:700 1rem SkaHead,system-ui,sans-serif;overflow-wrap:anywhere}#pay-ch .on{background:var(--t-p,#1b7447);border-color:var(--t-p,#1b7447);color:#fff}
#pay-qr{margin-top:14px;padding:12px;border:1.5px solid var(--t-l,#c9e2d3);border-radius:18px;background:#fff;text-align:center}#pay-qr svg{display:block;width:min(100%,250px);height:auto;margin:0 auto 6px}
#pay-qr strong{display:block;font:700 1.45rem SkaHead,system-ui,sans-serif;color:var(--t-d,#0c3524)}#pay-qr span{display:block;font-size:.9rem;color:#46524c;overflow-wrap:anywhere}#pay-qr em{display:block;margin-top:8px;font-style:normal;font-size:.84rem;font-weight:600;color:#8a5200}
#pay-qr.wait{padding:26px 16px;background:var(--t-s,#e3f3e9);border-style:dashed}#pay-qr.wait p{margin:0;font-size:.95rem;color:#1c2521}
.pay-n{margin:11px 2px;font-size:.82rem;line-height:1.4;color:#46524c;text-align:center}
#pay-ok{width:100%;min-height:50px;border:0;border-radius:15px;background:var(--t-p,#1b7447);color:#fff;font:600 1rem SkaHead,system-ui,sans-serif;cursor:pointer}`;
  (document.head || document.documentElement).appendChild(st);
})();
