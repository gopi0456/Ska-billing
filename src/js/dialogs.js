/* ==========================================================
   SKA_DIALOGS_v1 - every message, question and typed answer of the app in one good-looking window
   - The older code keeps calling alert(), confirm() and prompt(). Those calls are shown here instead of in the phone's grey box.
   - skaAsk(text) and skaPrompt(text) give a promise; skaDelete(info) also asks for the word DELETE and a picture code.
   - Search boxes move up while typing, so that their results are not under the keyboard.
   To switch it off, remove its <script> line and the line of bin.js in index.html.
   ========================================================== */
(function(){
  'use strict';
  if (window.skaAsk) return;
  var $ = function(i){ return document.getElementById(i); };
  function esc(s){ return String(s == null ? '' : s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;'); }
  var plainAlert = window.alert, plainConfirm = window.confirm, plainPrompt = window.prompt;

  /* ---------- the window ---------- */
  var P = {
    ok:'<path d="M5 12.500l4.500 4.500L19.500 7"/>',
    no:'<path d="M6 6l12 12M18 6L6 18"/>',
    warn:'<path d="M12 4.500l8.500 15h-17z"/><path d="M12 10v4.500M12 17.200h.01"/>',
    info:'<circle cx="12" cy="12" r="8.500"/><path d="M12 11v5M12 8h.01"/>',
    ask:'<circle cx="12" cy="12" r="8.500"/><path d="M9.700 9.500a2.400 2.400 0 114 2c-1 .8-1.700 1.200-1.700 2.300M12 16.700h.01"/>',
    del:'<path d="M4.500 7h15M9.500 7V4.500h5V7M6.500 7l1 13h9l1-13M10 11v5.500M14 11v5.500"/>',
    note:'<path d="M5 3.500h9L19 8.500V20.500H5z"/><path d="M8.500 12h7M8.500 16h4.500"/>',
    exit:'<path d="M13.500 4H5v16h8.500M10 12h10.500M17 8.500l3.500 3.500-3.500 3.500"/>',
    again:'<path d="M20 12a8 8 0 11-2.500-5.800"/><path d="M20 3.500V8h-4.500"/>'
  };
  function svg(n){ return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + P[n] + '</svg>'; }
  var EMO = /^(?:\p{Extended_Pictographic}|\uFE0F|\u200D)+\s*/u;
  /* First line = heading. "Name: value" lines become a small table. */
  function split(msg, kind){
    var lines = String(msg == null ? '' : msg).split('\n').map(function(l){ return l.trim(); });
    while (lines.length && !lines[0]) lines.shift();
    var first = lines.shift() || '', k = kind;
    if (!k) k = /^✅/.test(first) ? 'ok' : /^❌/.test(first) ? 'no' : /^ℹ/.test(first) ? 'info' : /^⚠/.test(first) ? 'warn' : 'info';
    first = first.replace(EMO, '');
    if (first && first === first.toUpperCase() && /[A-Z]{3}/.test(first)) first = first.charAt(0) + first.slice(1).toLowerCase();
    if (first.length > 60){ lines.unshift(first); first = k === 'no' ? 'Something went wrong' : 'Please check'; }
    var html = '', rows = '';
    var flush = function(){ if (rows){ html += '<div class="dg-rows">' + rows + '</div>'; rows = ''; } };
    var pair = /^([A-Za-z][A-Za-z .()]{1,22}):\s+(.+)$/;
    lines = lines.reduce(function(o, l){ var p = l.split(' | '); return o.concat(p.length > 1 && p.every(function(x){ return pair.test(x.replace(EMO, '')); }) ? p : [l]); }, []);
    lines.forEach(function(l){
      if (!l) return;
      var t = l.replace(EMO, ''), m = t.match(pair);
      if (m) rows += '<div><span>' + esc(m[1]) + '</span><b>' + esc(m[2]) + '</b></div>';
      else { flush(); html += '<p>' + esc(t) + '</p>'; }
    });
    flush();
    return { kind:k, title:first || 'SK Aayurveda', html:html };
  }

  var line = [], now = null, later = [];
  window.skaAfterMessages = function(fn){ later.push(fn); setTimeout(next, 0); };
  function build(){
    if ($('dg-back')) return;
    var d = document.createElement('div'); d.id = 'dg-back'; d.setAttribute('role', 'alertdialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-labelledby', 'dg-title');
    d.innerHTML = '<form id="dg-box" autocomplete="off" novalidate><div class="dg-top"><span id="dg-ic"></span></div><h3 id="dg-title"></h3><div id="dg-text"></div><div id="dg-more"></div><p id="dg-err" role="alert"></p>' +
      '<div class="dg-foot"><button type="button" id="dg-no"></button><button type="submit" id="dg-ok"></button></div></form>';
    document.body.appendChild(d);
    $('dg-no').onclick = function(){ close(false); };
    $('dg-box').onsubmit = function(e){ e.preventDefault(); if (now && !$('dg-ok').disabled) close(true); };
  }
  function next(){
    if (!now && !line.length && later.length) return later.shift()();   /* e.g. the payment window waits until "Bill Saved" is closed */
    if (now || !line.length) return;
    if (!document.body) return document.addEventListener('DOMContentLoaded', next);
    build(); now = line.shift();
    var o = now, s = split(o.msg, o.kind);
    $('dg-box').className = 'k-' + s.kind; $('dg-ic').innerHTML = svg(o.icon || s.kind);
    $('dg-title').textContent = o.title || s.title; $('dg-text').innerHTML = s.html + (o.html || '');
    $('dg-more').innerHTML = ''; $('dg-more').oninput = null; $('dg-err').textContent = '';
    $('dg-no').style.display = o.type === 'alert' ? 'none' : ''; $('dg-no').textContent = o.no || 'Cancel';
    $('dg-ok').textContent = o.ok || (o.type === 'alert' ? 'OK' : 'Yes'); $('dg-ok').disabled = false;
    if (o.setup) o.setup($('dg-more'));
    now.from = document.activeElement;
    $('dg-back').classList.add('open'); $('dg-box').scrollTop = 0;
    var f = $('dg-more').querySelector('input,textarea'); (f && o.type === 'prompt' ? f : $('dg-ok')).focus({ preventScroll:true });
  }
  function close(yes){
    var o = now; if (!o) return;
    var v = yes;
    if (yes && o.check){ v = o.check(); if (v === undefined) return; }
    if (!yes) v = o.type === 'prompt' ? null : false;
    now = null; $('dg-back').classList.remove('open');
    if (o.from && o.from.focus && !/INPUT|TEXTAREA|SELECT/.test(o.from.tagName)) try { o.from.focus({ preventScroll:true }); } catch(e){}
    o.done(v); setTimeout(next, 0);
  }
  function show(o){ return new Promise(function(done){ o.done = done; line.push(o); next(); }); }

  window.skaAsk = function(msg, o){ return show(Object.assign({ type:'confirm', msg:msg, kind:'ask' }, o)); };
  window.skaTell = function(msg, o){ return show(Object.assign({ type:'alert', msg:msg }, o)); };
  window.skaPrompt = function(msg, o){
    return show(Object.assign({ type:'prompt', msg:msg, kind:'note', ok:'Save' }, o, {
      setup:function(m){ m.innerHTML = '<textarea id="dg-in" rows="2" aria-label="Your answer"></textarea>'; },
      check:function(){ return $('dg-in').value.trim(); } }));
  };
  window.alert = function(msg){ show({ type:'alert', msg:msg }); };

  /* ---------- delete: the word DELETE and a picture code ---------- */
  var ABC = 'ACDEFHJKLMNPRTUVWXY34679';
  function newCode(){ var a = new Uint32Array(5), s = ''; crypto.getRandomValues(a); for (var i = 0; i < 5; i++) s += ABC[a[i] % ABC.length]; return s; }
  function draw(cv, code){
    var x = cv.getContext('2d'), W = cv.width, H = cv.height, R = Math.random, cs = getComputedStyle(document.documentElement);
    var dark = cs.getPropertyValue('--t-d').trim() || '#1c2521', main = cs.getPropertyValue('--t-p').trim() || '#1b7447';
    x.clearRect(0, 0, W, H); x.fillStyle = cs.getPropertyValue('--t-s').trim() || '#e3f3e9'; x.fillRect(0, 0, W, H);
    for (var d = 0; d < 60; d++){ x.globalAlpha = .25; x.fillStyle = main; x.beginPath(); x.arc(R() * W, R() * H, 1 + R() * 3, 0, 7); x.fill(); }
    x.globalAlpha = 1; x.textAlign = 'center'; x.textBaseline = 'middle';
    for (var i = 0; i < code.length; i++){
      x.save(); x.translate(W * (i + .75) / 5.5, H / 2 + (R() - .5) * 18); x.rotate((R() - .5) * .6);
      x.font = '700 ' + Math.round(H * (.52 + R() * .1)) + 'px SkaHead,Verdana,sans-serif'; x.fillStyle = i % 2 ? main : dark; x.fillText(code[i], 0, 0); x.restore();
    }
    x.globalAlpha = .55; x.lineWidth = 3;
    for (var l = 0; l < 3; l++){ x.strokeStyle = l % 2 ? main : dark; x.beginPath(); x.moveTo(0, R() * H); x.bezierCurveTo(W * .3, R() * H, W * .7, R() * H, W, R() * H); x.stroke(); }
    x.globalAlpha = 1;
  }
  /* o: title, msg, html, ok */
  window.skaDelete = function(o){
    var code = '';
    return show({ type:'confirm', kind:'del', title:o.title, msg:'x\n' + (o.msg || ''), html:o.html, ok:o.ok || 'Delete', no:'Keep it',
      setup:function(m){
        m.innerHTML = '<label for="dg-word">Type <b>DELETE</b></label><input id="dg-word" type="text" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="DELETE">' +
          '<label for="dg-code">Enter the code in the picture</label><div class="dg-cap"><canvas id="dg-cv" width="420" height="120" role="img" aria-label="Picture with 5 letters and numbers"></canvas><button type="button" id="dg-new" aria-label="Show another code">' + svg('again') + '</button></div>' +
          '<input id="dg-code" type="text" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="5" placeholder="5 letters or numbers">';
        var fresh = function(){ code = newCode(); draw($('dg-cv'), code); $('dg-code').value = ''; look(); };
        var look = function(){ $('dg-ok').disabled = $('dg-word').value.trim().toUpperCase() !== 'DELETE' || $('dg-code').value.trim().length !== 5; };
        $('dg-new').onclick = fresh; m.oninput = function(){ $('dg-err').textContent = ''; look(); };
        now.fresh = fresh; fresh();
      },
      check:function(){
        if ($('dg-word').value.trim().toUpperCase() !== 'DELETE') return undefined;
        if ($('dg-code').value.trim().toUpperCase() === code) return true;
        now.fresh(); $('dg-err').textContent = 'The code was not right. Here is a new one.'; $('dg-code').focus(); return undefined;
      } });
  };

  /* ---------- confirm() and prompt() inside the older functions ----------
     Those need an answer at once, which a web page window cannot give. So the function is stopped at its question
     (it has changed nothing up to there), the question is shown, and the function is started again with the answer. */
  var ASK = { ska:'waiting for an answer' }, run = null;
  window.confirm = function(m){
    if (!run) return plainConfirm.call(window, m);
    if (run.i < run.a.length) return run.a[run.i++];
    run.q = { t:'confirm', m:m }; throw ASK;
  };
  window.prompt = function(m, d){
    if (!run) return plainPrompt.call(window, m, d);
    if (run.i < run.a.length) return run.a[run.i++];
    run.q = { t:'prompt', m:m }; throw ASK;
  };
  var KNOWN = {
    saveBill:{ ok:'Continue' }, markBpDone:{ ok:'Yes, BP done', kind:'warn' }, removeProductFromEdit:{ ok:'Remove', kind:'del' }, deleteRequirement:{ ok:'Yes, fulfilled' },
    importData:{ ok:'Merge' }, addManualProduct:{ ok:'Overwrite', kind:'warn' }, saveNewCustomer:{ ok:'Continue' }, handleUpdateMobileCheck:{ ok:'Update' }
  };
  function boxes(){ return Array.from(document.querySelectorAll('.container input:not([type=file]):not([type=checkbox]):not([type=radio]),.container textarea,.container select,.modal input:not([type=checkbox]),.modal textarea,.modal select')).map(function(e){ return [e, e.value]; }); }
  function wrapOne(name){
    var orig = window[name]; if (typeof orig !== 'function' || orig.__skaDialog) return;
    var w = async function(){
      var a = [], args = Array.prototype.slice.call(arguments), self = this;
      if (run) return orig.apply(self, args);
      /* the file box is emptied by the older code, so the file is kept here */
      if (name === 'importData'){ var t = args[0] && args[0].target, fl = t && t.files && t.files[0]; if (!fl) return; args = [{ target:{ files:[fl], value:'' } }]; }
      try {
        for (;;){
          var me = run = { a:a, i:0, q:null }, r, typed = boxes();
          try { r = await orig.apply(self, args); return r; }
          catch(e){ if (e !== ASK) throw e; }
          finally { if (run === me) run = null; }
          /* some code around the function empties boxes when it ends (the bill comment): what was typed is put back */
          typed.forEach(function(x){ if (x[0].value !== x[1]) x[0].value = x[1]; });
          a.push(await (me.q.t === 'prompt' ? window.skaPrompt(me.q.m) : window.skaAsk(me.q.m, KNOWN[name])));
        }
      } finally { if (name === 'importData' && t) t.value = ''; }
    };
    Object.keys(orig).forEach(function(k){ w[k] = orig[k]; });
    w.__skaDialog = true; window[name] = w;
  }
  /* Other parts of the app replace these functions a little after opening, so this is looked at again at each touch. */
  function wrapAll(){ Object.keys(KNOWN).forEach(wrapOne); }
  window.skaDialogsReady = wrapAll;
  ['pointerdown', 'keydown', 'change'].forEach(function(e){ window.addEventListener(e, wrapAll, true); });
  window.addEventListener('load', wrapAll);

  /* Android back button closes the top window first */
  var prevBack = window.skaPopupBack;
  window.skaPopupBack = function(){ if (now){ close(now.type === 'alert'); return true; } return prevBack ? prevBack() : false; };
  document.addEventListener('keydown', function(e){ if (e.key === 'Escape' && now){ e.stopPropagation(); close(now.type === 'alert'); } }, true);

  /* ---------- search results stay above the keyboard ---------- */
  function roomFor(inp){
    var list = inp.parentNode && inp.parentNode.querySelector('.dropdown-list,.blx-dd'); if (!list || document.activeElement !== inp) return;
    var vv = window.visualViewport, bottom = vv ? vv.height + vv.offsetTop : innerHeight, r = inp.getBoundingClientRect(), box = inp.closest('.modal,.blx-modal'), tabs = document.querySelector('.tabs');
    var top = box ? 14 : (tabs ? Math.max(0, tabs.getBoundingClientRect().bottom) : 0) + 10;
    if (bottom - r.bottom < 260 && r.top > top + 4){
      var by = r.top - top;
      if (box){ var s = inp.parentNode; while (s && s !== document.body && s.scrollHeight <= s.clientHeight + 2) s = s.parentNode; if (s) s.scrollTop += by; }
      else {
        var lack = by - (document.documentElement.scrollHeight - innerHeight - scrollY);
        if (lack > 0) document.body.style.paddingBottom = Math.ceil(lack + 20) + 'px';
        window.scrollBy(0, by);
      }
      r = inp.getBoundingClientRect();
    }
    list.style.setProperty('max-height', Math.max(150, Math.min(420, bottom - r.bottom - 14)) + 'px', 'important');
  }
  var typing = null, soon = 0;
  function plan(){ cancelAnimationFrame(soon); soon = requestAnimationFrame(function(){ if (typing) roomFor(typing); }); }
  document.addEventListener('focusin', function(e){ typing = e.target.tagName === 'INPUT' ? e.target : null; if (typing) setTimeout(plan, 350); });
  document.addEventListener('focusout', function(){ typing = null; setTimeout(function(){ if (!typing) document.body.style.paddingBottom = ''; }, 400); });
  document.addEventListener('input', plan);
  (window.visualViewport || window).addEventListener('resize', plan);

  /* ---------- look (colours come from the theme) ---------- */
  var st = document.createElement('style');
  st.textContent = `
#dg-back{display:none;position:fixed;top:0;left:0;right:0;bottom:0;z-index:60000;padding:18px;align-items:center;justify-content:center;background:rgba(10,14,12,.62)}
#dg-back.open{display:flex;animation:dgIn .16s}
@keyframes dgIn{from{opacity:0}}@keyframes dgUp{from{transform:translateY(18px) scale(.97)}}
#dg-box{--k:var(--t-p,#1b7447);--ks:var(--t-s,#e3f3e9);width:100%;max-width:390px;max-height:100%;overflow-y:auto;background:#fff var(--art-full,none) center top/210px;border-radius:24px;padding:0 18px 18px;text-align:center;color:#1c2521;box-shadow:0 30px 60px -20px rgba(0,0,0,.7)}
#dg-back.open #dg-box{animation:dgUp .2s cubic-bezier(.2,.9,.3,1.2)}
#dg-box.k-ok{--k:#17693f;--ks:#dff3e7}#dg-box.k-no,#dg-box.k-del{--k:#b3261e;--ks:#fde8e6}#dg-box.k-warn{--k:#8a5200;--ks:#fff0d1}
.dg-top{height:78px;margin:0 -18px 34px;background:var(--t-d,#0c3524) var(--art-deep,none) center/170px;border-bottom:4px solid var(--t-a,#f6bd3b)}
#dg-ic{display:flex;align-items:center;justify-content:center;width:68px;height:68px;margin:0 auto;transform:translateY(42px);border-radius:50%;background:var(--ks);color:var(--k);border:4px solid #fff}
#dg-ic svg{width:32px;height:32px}
#dg-title{font:700 1.18rem SkaHead,system-ui,sans-serif;color:#1c2521;margin:0 0 10px;overflow-wrap:anywhere}
#dg-text p{margin:0 0 8px;font-size:.95rem;line-height:1.45;color:#46524c;overflow-wrap:anywhere}
.dg-rows{margin:4px 0 10px;border:1px solid var(--t-l,#c9e2d3);border-radius:14px;background:#fff;overflow:hidden;text-align:left}
.dg-rows>div{display:flex;justify-content:space-between;gap:14px;padding:10px 14px;font-size:.92rem}.dg-rows>div+div{border-top:1px solid var(--t-l,#c9e2d3)}
.dg-rows span{color:#56625c;flex:none}.dg-rows b{text-align:right;color:var(--t-d,#0c3524);overflow-wrap:anywhere}
#dg-more{text-align:left}#dg-more label{display:block;font-size:.85rem;font-weight:600;color:#46524c;margin:10px 0 5px}#dg-more label b{color:#b3261e}
#dg-more input,#dg-more textarea{width:100%;font:600 16px system-ui,sans-serif;padding:12px 14px;border:1.5px solid #b9c6bf;border-radius:13px;background:#fff;color:#1c2521;resize:vertical;margin:0}
#dg-more input{letter-spacing:2px;text-transform:uppercase}#dg-more input::placeholder{letter-spacing:.5px;text-transform:none;font-weight:400;color:#6b756f}
#dg-more input:focus,#dg-more textarea:focus{outline:3px solid var(--t-s,#e3f3e9);border-color:var(--t-p,#1b7447)}
.dg-cap{display:flex;gap:8px;margin-bottom:8px}.dg-cap canvas{flex:1;min-width:0;width:100%;height:auto;aspect-ratio:420/120;border-radius:13px;border:1px solid var(--t-l,#c9e2d3)}
#dg-new{flex:none;width:52px;border:1.5px solid var(--t-l,#c9e2d3);border-radius:13px;background:#fff;color:var(--t-p,#1b7447);display:flex;align-items:center;justify-content:center;cursor:pointer}#dg-new svg{width:24px;height:24px}
#dg-err{color:#b3261e;font-weight:600;font-size:.88rem;margin:10px 0 0}#dg-err:empty{display:none}
.dg-foot{display:flex;gap:10px;margin-top:16px}.dg-foot button{flex:1;min-height:50px;padding:8px 6px;border-radius:15px;border:1.5px solid transparent;font:600 1rem SkaHead,system-ui,sans-serif;cursor:pointer}
#dg-no{background:#fff;border-color:var(--t-l,#c9e2d3);color:var(--t-d,#0c3524)}#dg-ok{background:var(--t-p,#1b7447);color:#fff}.k-del #dg-ok{background:#b3261e}
#dg-ok:disabled{background:#e3e7e5;color:#59635d;cursor:default}
@media (max-height:560px){.dg-top{height:46px}#dg-ic{width:52px;height:52px;transform:translateY(20px)}.dg-top{margin-bottom:28px}}
@media (prefers-reduced-motion:reduce){#dg-back.open,#dg-back.open #dg-box{animation:none}}`;
  (document.head || document.documentElement).appendChild(st);
})();
