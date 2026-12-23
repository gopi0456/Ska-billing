/* ==========================================================
   SKA_SECURITY_v1
   - Passwords are stored only as salted PBKDF2-SHA256 hashes
   - Admin and every user can change their own password (Settings > Profile)
   - Old plain-text user passwords are converted automatically
   - Repeated wrong passwords lock the login for a while
   Must load after users.js.
   ========================================================== */
(function(){
  'use strict';
  var ITER = 210000;
  var ADMIN_KEY = 'ska_admin_auth', USERS_KEY = 'ska_users', LOCK_KEY = 'ska_login_lock';
  /* Hash of the original admin password. Accepted only until a new one is set on this device. */
  var START_HASH = 'pbkdf2$210000$39dd14753be24c9fb7f22e3525878d47$47f631c4a3a9ec5e485eb8f5cf4c2f7faf7db9362b3c41c290184f5cb4d47bcb';

  function $(id){ return document.getElementById(id); }
  function read(k, d){ try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch(e){ return d; } }
  function write(k, v){ localStorage.setItem(k, JSON.stringify(v)); }
  function users(){ var u = read(USERS_KEY, []); return Array.isArray(u) ? u : []; }
  function me(){ return read('currentUser', null) || (function(){ try { return JSON.parse(sessionStorage.getItem('currentUser')); } catch(e){ return null; } })(); }
  function isAdmin(u){ return !!u && u.username === 'admin' && Number(u.id) === 0; }

  /* ---------- hashing ---------- */
  function hex(buf){ return Array.from(new Uint8Array(buf)).map(function(b){ return ('0' + b.toString(16)).slice(-2); }).join(''); }
  function unhex(s){ return new Uint8Array((s.match(/../g) || []).map(function(h){ return parseInt(h, 16); })); }
  async function derive(pw, salt, iter){
    var key = await crypto.subtle.importKey('raw', new TextEncoder().encode(pw), 'PBKDF2', false, ['deriveBits']);
    return hex(await crypto.subtle.deriveBits({ name:'PBKDF2', hash:'SHA-256', salt:salt, iterations:iter }, key, 256));
  }
  async function makeHash(pw){
    var salt = crypto.getRandomValues(new Uint8Array(16));
    return 'pbkdf2$' + ITER + '$' + hex(salt) + '$' + await derive(pw, salt, ITER);
  }
  function isHash(s){ return /^pbkdf2\$\d+\$[0-9a-f]{32}\$[0-9a-f]{64}$/.test(String(s || '')); }
  async function verify(pw, stored){
    var p = String(stored).split('$'), got = await derive(pw, unhex(p[2]), +p[1]), diff = 0;
    for (var i = 0; i < got.length; i++) diff |= got.charCodeAt(i) ^ p[3].charCodeAt(i);
    return diff === 0;
  }
  function weak(pw, username){
    if (pw.length < 8) return 'Use at least 8 characters.';
    if (!/[A-Za-z]/.test(pw) || !/\d/.test(pw)) return 'Use both letters and numbers.';
    if (username && pw.toLowerCase().indexOf(String(username).toLowerCase()) > -1) return 'Do not use the username inside the password.';
    if (/^(password|qwerty|abcd|admin)/i.test(pw)) return 'That password is too easy to guess.';
    return '';
  }

  /* ---------- clean up what older versions stored ---------- */
  function cleanSession(){
    [localStorage, sessionStorage].forEach(function(st){
      try { var u = JSON.parse(st.getItem('currentUser')); if (u && 'password' in u){ delete u.password; st.setItem('currentUser', JSON.stringify(u)); } } catch(e){}
    });
  }
  async function convertOld(){
    var list = users();
    for (var i = 0; i < list.length; i++){
      var plain = list[i].password;
      if (!plain || isHash(plain)) continue;
      var h = await makeHash(String(plain)), now = users();
      now.forEach(function(x){ if (String(x.id) === String(list[i].id) && x.password === plain) x.password = h; });
      write(USERS_KEY, now);
    }
  }

  /* ---------- lock after wrong passwords ---------- */
  function lockLeft(){ return Math.max(0, Math.ceil((read(LOCK_KEY, {}).until - Date.now()) / 1000)) || 0; }
  function failed(){
    var n = (read(LOCK_KEY, {}).n || 0) + 1;
    /* 5th wrong try: 30 s, then 1, 2, 4 ... up to 15 minutes */
    write(LOCK_KEY, { n:n, until: n >= 5 ? Date.now() + Math.min(900, 30 * Math.pow(2, n - 5)) * 1000 : 0 });
  }
  function wait(s){ return 'Too many wrong tries. Try again in ' + (s > 90 ? Math.ceil(s / 60) + ' minutes.' : s + ' seconds.'); }
  async function checkAdmin(pw){ return verify(pw, read(ADMIN_KEY, null) || START_HASH); }
  async function checkUser(u, pw){
    if (!u.password) return false;
    return isHash(u.password) ? verify(pw, u.password) : u.password === pw;
  }

  /* ---------- login ---------- */
  var busy = false;
  window.attemptLogin = async function(){
    if (busy) return;
    var name = $('login-username').value.trim(), pw = $('login-password').value, err = $('login-error');
    var say = function(t){ if (err) err.textContent = t; };
    if (!name || !pw) return say('Please enter username and password');
    if (lockLeft()) return say(wait(lockLeft()));
    busy = true; say('Checking...');
    try {
      var who = null;
      if (name === 'admin'){
        if (await checkAdmin(pw)) who = { id:0, username:'admin', name:'Administrator', shop_name:'SK AAYURVEDA', subtitle:'KEVA SUPER STOCK POINT', user_type:'admin', bill_prefix:'', bill_from:'', bill_to:'' };
      } else {
        var u = users().find(function(x){ return x.username === name; });
        if (u ? await checkUser(u, pw) : (await verify(pw, START_HASH), false)){ who = Object.assign({}, u); delete who.password; }
      }
      $('login-password').value = '';
      if (!who){ failed(); return say(lockLeft() ? wait(lockLeft()) : 'Invalid username or password'); }
      localStorage.removeItem(LOCK_KEY); say('');
      localStorage.setItem('currentUser', JSON.stringify(who));
      sessionStorage.setItem('currentUser', JSON.stringify(who));
      $('login-overlay').style.display = 'none';
      applyUserSettings(who);
    } catch(e){ console.error('login', e); say('Security check failed. Please try again.'); }
    finally { busy = false; }
  };

  /* ---------- admin adds a user or resets a user's password ----------
     The existing saveUser stores whatever is in the password box, so it is given the hash. */
  var origSave = window.saveUser;
  window.saveUser = async function(){
    var box = $('new-password'), name = $('new-username').value.trim(), pw = box.value.trim();
    if (name.toLowerCase() === 'admin') return alert('⚠️ The username "admin" is reserved. Choose another one.');
    if (pw){
      var w = weak(pw, name);
      if (w) return alert('⚠️ ' + w);
      var h = await makeHash(pw);
      box.value = h;
      try { await origSave.apply(this, arguments); }
      finally { if (box.value === h) box.value = pw; }   /* form was not accepted: keep what was typed */
    } else await origSave.apply(this, arguments);
    cleanSession();
  };

  /* ---------- change password window ---------- */
  var mode = '';
  function build(){
    if ($('sec-back')) return;
    var d = document.createElement('div');
    d.id = 'sec-back'; d.setAttribute('role','dialog'); d.setAttribute('aria-modal','true'); d.setAttribute('aria-labelledby','sec-title');
    d.innerHTML = '<form id="sec-box" autocomplete="off"><h3 id="sec-title">Change password</h3><p id="sec-note"></p>' +
      '<label for="sec-old">Current password</label><input id="sec-old" type="password" autocomplete="current-password">' +
      '<label for="sec-new">New password</label><input id="sec-new" type="password" autocomplete="new-password">' +
      '<label for="sec-new2">New password again</label><input id="sec-new2" type="password" autocomplete="new-password">' +
      '<label class="sec-show"><input id="sec-show" type="checkbox"> Show passwords</label>' +
      '<p class="sec-tip">At least 8 characters, with letters and numbers.</p><p id="sec-err" role="alert"></p>' +
      '<div class="sec-foot"><button type="button" id="sec-cancel"></button><button type="submit" id="sec-ok">Save password</button></div></form>';
    document.body.appendChild(d);
    $('sec-show').onchange = function(){ var t = this.checked ? 'text' : 'password'; ['sec-old','sec-new','sec-new2'].forEach(function(i){ $(i).type = t; }); };
    $('sec-cancel').onclick = function(){ if (mode === 'must') doLogout(); else closeChange(); };
    $('sec-box').onsubmit = function(e){ e.preventDefault(); submit(); };
  }
  function openChange(m){
    build(); mode = m || 'self'; $('sec-box').reset();
    ['sec-old','sec-new','sec-new2'].forEach(function(i){ $(i).type = 'password'; });
    $('sec-err').textContent = '';
    $('sec-note').textContent = mode === 'self' ? '' : 'Your old admin password was stored inside the app, so other people could read it. Please set a new one now.';
    $('sec-cancel').textContent = mode === 'must' ? 'Log out' : mode === 'ask' ? 'Later' : 'Cancel';
    $('sec-back').classList.add('open');
    $('sec-old').focus();
  }
  function closeChange(){ var b = $('sec-back'); if (b) b.classList.remove('open'); mode = ''; }
  window.skaChangePassword = function(){ openChange('self'); };

  async function submit(){
    if (busy) return;
    var u = me(), a = $('sec-old').value, b = $('sec-new').value, say = function(t){ $('sec-err').textContent = t; };
    if (!u) return say('Please log in again.');
    if (lockLeft()) return say(wait(lockLeft()));
    if (!a) return say('Enter your current password.');
    if (b !== b.trim()) return say('Remove the space at the start or end of the new password.');
    var w = weak(b, u.username);
    if (w) return say(w);
    if (b !== $('sec-new2').value) return say('The two new passwords do not match.');
    if (a === b) return say('The new password must be different from the current one.');
    busy = true; $('sec-ok').disabled = true; say('Saving...');
    try {
      var rec = isAdmin(u) ? null : users().find(function(x){ return String(x.id) === String(u.id); });
      if (!isAdmin(u) && !rec) return say('This user no longer exists. Please log in again.');
      if (!(rec ? await checkUser(rec, a) : await checkAdmin(a))){ failed(); return say(lockLeft() ? wait(lockLeft()) : 'The current password is wrong.'); }
      var h = await makeHash(b);
      if (rec){ var list = users(); list.forEach(function(x){ if (String(x.id) === String(u.id)) x.password = h; }); write(USERS_KEY, list); }
      else write(ADMIN_KEY, h);
      localStorage.removeItem(LOCK_KEY);
      closeChange(); tipText();
      alert('✅ Password changed.\n\nKeep it somewhere safe. It cannot be read back from the app.');
    } catch(e){ console.error('change password', e); say('Could not save. Please try again.'); }
    finally { busy = false; $('sec-ok').disabled = false; }
  }

  /* ---------- button in Settings > Profile & Logout ---------- */
  function tipText(){
    var t = $('sec-tip');
    if (t) t.textContent = isAdmin(me()) && !read(ADMIN_KEY, null) ? 'You are still using the old admin password. Please change it when you can.' : '';
  }
  function addButton(){
    tipText();
    var d = $('profile-details');
    if (!d || $('sec-open')) return;
    var b = document.createElement('button');
    b.id = 'sec-open'; b.type = 'button'; b.className = 'btn btn-primary'; b.textContent = '🔑 Change Password';
    b.onclick = window.skaChangePassword;
    d.parentNode.insertBefore(b, d.nextSibling);
    var tip = document.createElement('p');
    tip.id = 'sec-tip';
    d.parentNode.insertBefore(tip, b.nextSibling);
    tipText();
  }
  var origApply = window.applyUserSettings;
  window.applyUserSettings = function(){ var r = origApply.apply(this, arguments); addButton(); return r; };
  Object.keys(origApply).forEach(function(k){ window.applyUserSettings[k] = origApply[k]; });

  /* Android back button */
  var prevBack = window.skaPopupBack;
  window.skaPopupBack = function(){
    var b = $('sec-back');
    if (b && b.classList.contains('open')){ if (mode !== 'must') closeChange(); return true; }
    return prevBack ? prevBack() : false;
  };

  var css = document.createElement('style');
  css.textContent = '#sec-tip{color:#92400e;font-size:.85rem;margin:8px 0 0}#sec-tip:empty{display:none}#sec-back{display:none;position:fixed;top:0;left:0;right:0;bottom:0;z-index:30000;background:rgba(15,23,42,.65);align-items:center;justify-content:center;padding:12px}#sec-back.open{display:flex}' +
    '#sec-box{background:#fff;color:#1e293b;width:100%;max-width:420px;max-height:100%;overflow-y:auto;border-radius:16px;padding:20px}#sec-box h3{margin:0 0 10px;font-size:1.15rem}' +
    '#sec-box label{display:block;font-size:.82rem;font-weight:600;color:#475569;margin-bottom:4px}#sec-box input:not([type=checkbox]){width:100%;font-size:16px;margin:0 0 12px;padding:11px 12px;border:1.5px solid #cbd5e1;border-radius:10px;background:#fff;color:#1e293b}' +
    '#sec-box .sec-show{display:flex;align-items:center;gap:8px;min-height:32px}#sec-box .sec-show input{width:20px;height:20px;margin:0}' +
    '#sec-note{background:#fffbeb;color:#92400e;padding:10px;border-radius:8px;font-size:.88rem;margin:0 0 12px}.sec-tip{color:#475569;font-size:.82rem;margin:6px 0 0}#sec-err{color:#b91c1c;font-weight:600;font-size:.88rem;margin:10px 0 0}#sec-note:empty,#sec-err:empty{display:none}' +
    '.sec-foot{display:flex;gap:10px;margin-top:16px}.sec-foot button{flex:1;min-height:48px;border:0;border-radius:12px;font-weight:700;font-size:1rem;cursor:pointer;background:#e2e8f0;color:#334155}#sec-ok{background:#4f46e5;color:#fff}#sec-ok:disabled{opacity:.6}';
  document.head.appendChild(css);

  /* ---------- start ---------- */
  cleanSession();
  convertOld().catch(function(e){ console.error('convert passwords', e); });
  window.addEventListener('load', function(){
    addButton();
  });
})();
