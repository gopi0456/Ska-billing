/* ==========================================================
   SKA_THEME_v12 - the look of the whole app (colours, menu, cards, buttons, icons)
   - Six herbal themes. A new one is used each time the app is opened.
   - Settings > App colours lets the user keep one favourite.
   This file only changes how things look. To switch it off, remove its <script> line in index.html.
   Heading font: Poppins (SIL Open Font License).
   ========================================================== */
(function(){
  'use strict';
  /* p main, d dark, s soft, a accent, b page, l line */
  var T = {
    tulsi:  { n:'Tulsi',   p:'#1b7447', d:'#0c3524', s:'#e3f3e9', a:'#f6bd3b', b:'#eff6f1', l:'#c9e2d3' },
    haldi:  { n:'Haldi',   p:'#a84e08', d:'#472207', s:'#fdeed3', a:'#ffd45c', b:'#fcf7ec', l:'#efd9b0' },
    neel:   { n:'Neel',    p:'#2453bd', d:'#0f2454', s:'#e4ecfd', a:'#69d6e8', b:'#f0f4fc', l:'#c8d7f6' },
    kumkum: { n:'Kumkum',  p:'#b3223d', d:'#4a0e1d', s:'#fce5ea', a:'#ffbd66', b:'#fcf3f4', l:'#f2c9d1' },
    mor:    { n:'Mor',     p:'#0a6d7f', d:'#063843', s:'#dcf2f5', a:'#f5a962', b:'#eef7f8', l:'#b9dfe5' },
    jamun:  { n:'Jamun',   p:'#782c8c', d:'#33113e', s:'#f4e5f8', a:'#f9b0cb', b:'#f9f4fa', l:'#e2c8e9' }
  };
  var KEYS = Object.keys(T), LAST = 'ska_theme_last', LOCK = 'ska_theme_lock', root = document.documentElement;
  function get(k){ try { return localStorage.getItem(k); } catch(e){ return null; } }
  function set(k, v){ try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch(e){} }

  function choose(){
    if (T[get(LOCK)]) return get(LOCK);
    var now = null;
    try { now = sessionStorage.getItem(LAST); } catch(e){}
    if (T[now]) return now;                                  /* same opening: login, logout, reload */
    now = KEYS[(KEYS.indexOf(get(LAST)) + 1) % KEYS.length];  /* new opening: next theme */
    set(LAST, now);
    try { sessionStorage.setItem(LAST, now); } catch(e){}
    return now;
  }
  /* page background: tulsi sprig, lotus, mortar and pestle, oil bottle, drops, neem leaf */
  function herbTile(colour, op){ return 'url("data:image/svg+xml,' + encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' width='260' height='260' viewBox='0 0 260 260' fill='none' stroke='" + colour + "' stroke-opacity='" + op + "' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'>" +
    "<g transform='translate(18 14) rotate(8 34 40)'><path d='M34 84C32 60 34 34 38 6M33 70C16 70 8 60 8 48c15 0 25 8 25 22zM34 68c16-2 25-12 24-24-15 1-24 10-24 24zM34 46C20 45 13 36 14 25c13 1 20 9 20 21zM35 44c13-2 20-11 19-21-12 1-19 9-19 21z'/><path d='M34 24c-3-3-3-7 0-10M40 24c3-3 4-7 1-10'/></g>" +
    "<g transform='translate(148 26)'><path d='M44 50C30 40 30 20 44 6c14 14 14 34 0 44zM44 50C28 50 16 40 14 24c12 0 20 4 24 10M44 50c16 0 28-10 30-26-12 0-20 4-24 10M44 50C26 56 10 52 2 40c6-3 12-3 17-1M44 50c18 6 34 2 42-10-6-3-12-3-17-1'/><path d='M18 60c16 5 36 5 52 0'/></g>" +
    "<g transform='translate(24 148)'><path d='M8 38h72c0 22-12 34-24 38v8H32v-8C20 72 8 60 8 38z'/><path d='M4 38h80M24 92h40M50 38L76 4c4-3 10 2 7 6L62 38'/><path d='M24 52c2 8 6 12 11 15'/></g>" +
    "<g transform='translate(168 138) rotate(-6 24 46)'><path d='M16 22h16v12c8 4 12 10 12 18v36H4V52c0-8 4-14 12-18zM14 12h20v10H14z'/><path d='M24 54c-8 8-8 18 0 24 8-6 8-16 0-24zM24 60v18'/></g>" +
    "<path d='M130 118c-7 9-7 16 0 18 7-2 7-9 0-18zM142 208c-6 8-6 14 0 16 6-2 6-8 0-16zM238 118c-5 7-5 12 0 14 5-2 5-7 0-14z'/><path d='M112 26c10-4 20-1 24 8-10 4-20 1-24-8zM112 26c8 1 15 3 24 8M126 176c-10-4-18 0-21 9 9 3 17 0 21-9z'/>" +
    "</svg>") + '")'; }
  /* herbal line drawings for cards and buttons, drawn in the theme's own colour */
  var ART = {
    lotus:"<svg xmlns='http://www.w3.org/2000/svg' viewBox='-2 2 92 66'><g @><path d='M44 50C30 40 30 20 44 6c14 14 14 34 0 44zM44 50C28 50 16 40 14 24c12 0 20 4 24 10M44 50c16 0 28-10 30-26-12 0-20 4-24 10M44 50C26 56 10 52 2 40c6-3 12-3 17-1M44 50c18 6 34 2 42-10-6-3-12-3-17-1'/><path d='M18 60c16 5 36 5 52 0'/></g></svg>",
    bowl:"<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 92 96'><g @><path d='M8 38h72c0 22-12 34-24 38v8H32v-8C20 72 8 60 8 38z'/><path d='M4 38h80M24 92h40M50 38L76 4c4-3 10 2 7 6L62 38'/><path d='M24 52c2 8 6 12 11 15'/><path d='M22 34c-8-3-12-10-10-18 8 3 12 10 10 18zM30 34c0-8 4-14 11-16 1 8-3 14-11 16z'/></g></svg>",
    sprig:"<svg xmlns='http://www.w3.org/2000/svg' viewBox='2 0 62 90'><g @><path d='M34 84C32 60 34 34 38 6M33 70C16 70 8 60 8 48c15 0 25 8 25 22zM34 68c16-2 25-12 24-24-15 1-24 10-24 24zM34 46C20 45 13 36 14 25c13 1 20 9 20 21zM35 44c13-2 20-11 19-21-12 1-19 9-19 21z'/><path d='M34 24c-3-3-3-7 0-10M40 24c3-3 4-7 1-10'/></g></svg>",
    bottle:"<svg xmlns='http://www.w3.org/2000/svg' viewBox='-6 6 66 86'><g @><path d='M16 22h16v12c8 4 12 10 12 18v36H4V52c0-8 4-14 12-18zM14 12h20v10H14z'/><path d='M24 54c-8 8-8 18 0 24 8-6 8-16 0-24zM24 60v18'/><path d='M54 40c-4 6-4 10 0 12 4-2 4-6 0-12z'/></g></svg>",
    branch:"<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 120 50'><g @><path d='M4 44C36 42 78 32 116 8M26 41c-2-14 4-24 16-29 3 13-3 24-16 29zM52 35c0-14 7-23 19-26 2 13-6 23-19 26zM79 26c2-12 10-20 21-21 0 12-8 20-21 21zM36 40c12-5 23-3 31 5-11 5-23 3-31-5zM64 32c11-5 21-3 29 4-10 5-21 4-29-4z'/></g></svg>"
  };
  function art(n, colour, op, w){
    return 'url("data:image/svg+xml,' + encodeURIComponent(ART[n].replace('@', "fill='none' stroke='" + colour + "' stroke-opacity='" + op + "' stroke-width='" + (w || 1.8) + "' stroke-linecap='round' stroke-linejoin='round'")) + '")';
  }
  /* The pattern is drawn once into a small picture. Repeating a picture is quick; redrawing every leaf on every card is not. */
  function tile(name, src, k){
    var im = new Image();
    im.onload = function(){
      if (root.getAttribute('data-ska') !== k) return;
      try {
        var z = Math.min(2, Math.ceil(window.devicePixelRatio || 1)), c = document.createElement('canvas');
        c.width = c.height = 260 * z;
        c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
        src = 'url(' + c.toDataURL('image/png') + ')';
      } catch(e){}
      root.style.setProperty(name, src);
    };
    im.src = src.slice(5, -2);
  }
  function apply(k){
    var t = T[k];
    ['lotus','bowl','sprig','bottle'].forEach(function(n){ root.style.setProperty('--art-' + n, art(n, t.p, .22)); });
    tile('--art-page', herbTile(t.p, .2), k);
    tile('--art-full', herbTile(t.p, .17), k);
    tile('--art-deep', herbTile('#ffffff', .2), k);
    root.style.setProperty('--art-ink', art('branch', t.d, .3, 2));
    root.style.setProperty('--art-white', art('branch', '#ffffff', .3, 2));
    root.style.setProperty('--art-soft', art('branch', t.p, .24, 2));
    root.style.setProperty('--art-gold', art('lotus', t.a, .4));
    root.setAttribute('data-ska', k);
    ['p','d','s','a','b','l'].forEach(function(x){ root.style.setProperty('--t-' + x, t[x]); });
  }
  var current = choose();
  apply(current);

  /* ---------- opening screen: the pot is shown until the page behind it is ready ----------
     Same picture and colours as the first screen in lock/gate.html, so the change from one to the other is not seen. */
  (function(){
    var c = document.createElement('style'), d = document.createElement('div'), t0 = performance.now(), ready = 0;
    c.textContent = `#ska-splash{position:fixed;top:0;left:0;right:0;bottom:0;z-index:2147483647;display:flex;flex-direction:column;align-items:center;justify-content:center;background:#0c3524;color:#fff;font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;text-align:center;opacity:1;transition:opacity .3s}
#ska-splash .sp-pot{order:-1;width:100px;height:126px;overflow:hidden;contain:strict}
#ska-splash img{display:block;width:100px;height:3024px;max-width:none;animation:spPot 2.2s steps(24) infinite}
#ska-splash b{margin-top:16px;font-size:1.45rem;letter-spacing:1.5px;color:#f6bd3b}
#ska-splash small{margin-top:5px;font-size:.76rem;letter-spacing:3px;opacity:.88}
#ska-splash i{position:relative;overflow:hidden;width:120px;height:4px;margin-top:24px;border-radius:9px;background:rgba(255,255,255,.18)}
#ska-splash i::after{content:"";position:absolute;top:0;left:0;width:45%;height:100%;border-radius:9px;background:#f6bd3b;animation:spBar 1.1s ease-in-out infinite alternate}
@keyframes spPot{to{transform:translateY(-100%)}}
@keyframes spBar{to{transform:translateX(122%)}}
@media (prefers-reduced-motion:reduce){#ska-splash img,#ska-splash i::after{animation:none}}
#ska-splash.gone{opacity:0;pointer-events:none}
@keyframes spEnd{to{visibility:hidden}}#ska-splash{animation:spEnd 0s 8s forwards}`;
    d.id = 'ska-splash'; d.setAttribute('aria-hidden', 'true');
    d.innerHTML = '<b>SK AAYURVEDA</b><small>KEVA SUPER STOCK POINT</small><i></i><div class="sp-pot"><img src="assets/pots-blue.webp" alt=""></div>';
    (document.head || root).appendChild(c); root.appendChild(d);
    (function look(){
      var now = performance.now(), p = document.querySelectorAll('.header .ska-pot img');
      if (!ready && document.readyState === 'complete' && Array.from(p).every(function(i){ return i.complete; })) ready = now;
      if ((ready && now - ready > 300) || now - t0 > 6000){
        d.classList.add('gone');
        d.addEventListener('transitionend', function(){ d.remove(); c.remove(); });
        return;
      }
      requestAnimationFrame(look);
    })();
  })();

  /* ---------- icons ---------- */
  var I = {
    bill:'<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9.5 8h5M9.5 12h5"/>',
    chart:'<path d="M4 20h16"/><path d="M7 16v-5M12 16V6M17 16v-8"/>',
    box:'<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M4 7.5l8 4.5 8-4.5M12 12v9"/>',
    gear:'<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2.2"/><circle cx="9" cy="17" r="2.2"/>',
    user:'<circle cx="12" cy="8" r="4"/><path d="M4.5 20.5c1-4 4-5.5 7.5-5.5s6.500 1.500 7.500 5.500"/>',
    users:'<circle cx="9" cy="8.500" r="3.500"/><path d="M2.500 20c.7-3.500 3.300-5 6.500-5s5.800 1.500 6.500 5"/><path d="M15.500 5.300a3.500 3.500 0 010 6.400M18 15.500c2 .7 3.200 2.200 3.600 4.500"/>',
    refresh:'<path d="M20 12a8 8 0 11-2.500-5.800"/><path d="M20 3.500V8h-4.500"/>',
    cart:'<path d="M3 4h2.500l2.300 11h9.700L20 7.500H6.500"/><circle cx="9.500" cy="19" r="1.500"/><circle cx="16.500" cy="19" r="1.500"/>',
    save:'<path d="M5 12.500l4.500 4.500L19.500 7"/>',
    disk:'<ellipse cx="12" cy="6" rx="7.5" ry="3"/><path d="M4.5 6v12c0 1.700 3.400 3 7.500 3s7.500-1.300 7.500-3V6M4.5 12c0 1.700 3.400 3 7.500 3s7.500-1.300 7.500-3"/>',
    brush:'<path d="M12 3.500a8.500 8.500 0 100 17c1.500 0 2-1 1.600-2.200-.5-1.500.4-2.800 2-2.800h2A3 3 0 0020.500 12.500C20.500 7.500 16.700 3.500 12 3.500z"/><path d="M8 11.500h.01M11 8h.01M15 8.500h.01"/>',
    back:'<path d="M19 12H5M11 6l-6 6 6 6"/>',
    plus:'<path d="M12 5v14M5 12h14"/>',
    edit:'<path d="M4 20l1-4.500L16 4.500l3.500 3.500L8.500 19z"/><path d="M13.500 7l3.500 3.500"/>',
    trash:'<path d="M4.500 7h15M9.500 7V4.500h5V7M6.500 7l1 13h9l1-13M10 11v5.500M14 11v5.500"/>',
    cal:'<rect x="4" y="5.500" width="16" height="15" rx="2.500"/><path d="M4 10.500h16M8.500 3v4M15.500 3v4"/>',
    share:'<circle cx="6" cy="12" r="2.500"/><circle cx="17.500" cy="5.500" r="2.500"/><circle cx="17.500" cy="18.500" r="2.500"/><path d="M8.200 10.800l7-4M8.200 13.200l7 4"/>',
    up:'<path d="M12 15.500V4M7.500 8L12 3.500 16.500 8M4.500 15v5h15v-5"/>',
    down:'<path d="M12 4v11.500M7.500 11.500L12 16l4.500-4.500M4.500 15v5h15v-5"/>',
    note:'<path d="M5 3.500h9L19 8.500V20.500H5z"/><path d="M8.500 12h7M8.500 16h4.500"/>',
    file:'<path d="M6 3h8l4.500 4.500V21H6z"/><path d="M14 3v5h4.500"/>',
    star:'<path d="M12 3.500l2.600 5.400 5.900.8-4.300 4.100 1.100 5.900L12 16.900 6.700 19.700l1.100-5.900L3.500 9.700l5.900-.8z"/>',
    shield:'<path d="M12 3l7.500 3v5.500c0 4.500-3 7.800-7.500 9.500-4.500-1.700-7.500-5-7.500-9.500V6z"/><path d="M8.800 12l2.300 2.300 4.200-4.500"/>',
    search:'<circle cx="11" cy="11" r="6.500"/><path d="M16 16l4.500 4.500"/>',
    list:'<path d="M9 6.500h11M9 12h11M9 17.500h11"/><path d="M4.500 6.500h.01M4.500 12h.01M4.500 17.500h.01"/>',
    key:'<circle cx="8" cy="15.500" r="4"/><path d="M11 12.500L19.500 4M16 7.500l3 3"/>',
    exit:'<path d="M13.500 4H5v16h8.500M10 12h10.500M17 8.500l3.500 3.500-3.500 3.500"/>',
    phone:'<rect x="7" y="2.500" width="10" height="19" rx="2.500"/><path d="M11 18.500h2"/>',
    chat:'<path d="M4 5h16v11.500H11L6.500 20.500v-4H4z"/>',
    x:'<path d="M6 6l12 12M18 6L6 18"/>',
    ticket:'<path d="M3.500 7h17v3.500a1.700 1.700 0 000 3.500v3h-17v-3a1.700 1.700 0 000-3.500z"/>',
    shop:'<path d="M4.500 10v10.500h15V10M3 9.500L5 4h14l2 5.500c-1.500 2-4 2-4.500 0-1 2-3.500 2-4.500 0-1 2-3.500 2-4.500 0-.5 2-3 2-4.500 0z"/><path d="M10 20.500V15h4v5.500"/>',
    tag:'<path d="M3.500 12.500V4h8.500l8.500 8.500-8 8z"/><path d="M8 8.300h.01"/>',
    rupee:'<path d="M7 5h10M7 9.500h10M7 5h3.500a4.500 4.500 0 010 9H7l7.500 6.500"/>',
    coin:'<circle cx="12" cy="12" r="8.500"/><path d="M12 7.500l1.300 3 3.200.3-2.400 2.100.7 3.100-2.800-1.700L9.200 16l.7-3.100-2.400-2.100 3.200-.3z"/>'
  };
  var MAP = { '🧾':'bill','📊':'chart','📦':'box','⚙':'gear','👤':'user','👥':'users','🔄':'refresh','🛒':'cart','💾':'save','⬅':'back','🔙':'back','➕':'plus','✏':'edit','🗑':'trash',
    '📅':'cal','✅':'save','📤':'share','📥':'down','📝':'note','📄':'file','⭐':'star','👑':'shield','🔍':'search','📋':'list','🔑':'key','🚪':'exit','📱':'phone','💬':'chat','❌':'x','✕':'x','🎫':'ticket','🏪':'shop','🏷':'tag','💲':'rupee','💰':'coin' };
  var RE = new RegExp('^\\s*(' + Object.keys(MAP).join('|') + ')\\uFE0F?\\s*');
  function svg(n){ return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="ski" data-i="' + n + '" aria-hidden="true">' + I[n] + '</svg>'; }
  /* Bill and customer cards are left out: older code reads the text there. Only their buttons are drawn. */
  var WHERE = '.tab-icon,.btn-icon,.card h3,.icon,.s-icon,.container button,.modal button,.modal h3,.modal h4,.blx-modal button,.price-selection label,.customer-type-selector label,.summary-grid>div,.update-mobile-wrap label,#edit-bill-content label,.view-bill-info .label,#sec-open';
  function icons(){
    document.querySelectorAll(WHERE).forEach(function(e){
      for (var c = e.firstChild; c; c = c.nextSibling){
        if (c.nodeType === 1 && c.tagName !== 'INPUT') return;
        if (c.nodeType !== 3 || !c.nodeValue.trim()) continue;
        var m = c.nodeValue.match(RE); if (!m) return;
        var n = MAP[m[1]];
        if (n === 'share' && /export/i.test(e.parentNode.textContent)) n = 'up';
        if (n === 'save' && /backup/i.test((e.closest('h3') || e).textContent)) n = 'disk';
        var h = document.createElement('span'); h.innerHTML = svg(n);
        c.nodeValue = c.nodeValue.replace(RE, '');
        e.insertBefore(h.firstChild, c);
        return;
      }
    });
    /* search boxes: a drawn icon inside the box instead of an emoji in its hint */
    document.querySelectorAll('input[placeholder],textarea[placeholder]').forEach(function(e){
      var m = e.placeholder.match(RE); if (!m) return;
      e.placeholder = e.placeholder.replace(RE, '');
      var i = I[MAP[m[1]]];
      if (e.tagName === 'INPUT' && !e.closest('#login-overlay') && e.type !== 'number'){
        e.classList.add('skin');
        e.style.setProperty('--ic', 'url("data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#64748b" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + i + '</svg>') + '")');
      }
    });
  }

  function mask(n){ return 'url("data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#000" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">' + I[n] + '</svg>') + '")'; }
  /* Cards: only the emoji characters are taken out. The words stay as plain text, because older code reads them to hide BP for customers. */
  var EMO = /(?:📅|💲|📱|📋|🛒|📦|✅|⏳|🏪)\uFE0F?\s*/g;
  var cleaned = new WeakSet();
  function cards(){
    document.querySelectorAll('.bill-item,.cust-item,.cust-item-req,.mgmt-cust-item,#detail-cust-name,#req-detail-cust-name').forEach(function(c){
      if (cleaned.has(c)) return;
      if (!c.id) cleaned.add(c);
      if (!c.id && !c.matches('.bill-item')){ var nm = c.querySelector('strong'), ch = nm && Array.from(nm.textContent.trim())[0]; if (ch) c.setAttribute('data-in', ch.toUpperCase()); }
      var w = document.createTreeWalker(c, NodeFilter.SHOW_TEXT), t, v, coin = !c.matches('.mgmt-cust-item') || !c.querySelector('.type-customer');
      while ((t = w.nextNode())){
        v = t.nodeValue;
        if (t.parentNode.closest('button')) continue;
        if (t.parentNode.className === 'remarks-text') v = v.replace(/^📝\s*/, '');
        else { v = v.replace(EMO, ''); if (coin) v = v.replace(/💰\s*/g, ''); }
        if (v !== t.nodeValue) t.nodeValue = v;
      }
    });
  }

  var FRAMES = 24;   /* steps in assets/pots-blue.webp */

  /* ---------- styles ---------- */
  var leaf = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='130' viewBox='0 0 220 130' fill='none' stroke='white' stroke-opacity='.13' stroke-width='1.6'%3E%3Cpath d='M-10 125C50 110 90 70 112 8'/%3E%3Cpath d='M28 110c-6-20 0-34 14-44 5 18 1 33-14 44zM56 90c-9-17-6-33 6-45 9 16 7 32-6 45zM82 62c-10-14-10-29 0-42 10 13 10 28 0 42zM40 104c14-12 30-13 45-4-13 13-29 15-45 4zM70 78c12-13 27-16 43-9-10 15-26 18-43 9zM93 46c9-14 23-19 38-15-7 15-21 20-38 15z'/%3E%3Cpath d='M150 140c10-34 34-58 72-70M168 104c-4-14 1-25 12-32 3 14-1 25-12 32zM190 84c-1-14 5-24 17-28 1 13-5 23-17 28zM176 100c10-4 22-1 30 8-11 5-22 2-30-8z'/%3E%3C/svg%3E\")";
  var css = `
@font-face{font-family:SkaHead;font-weight:600;font-display:swap;src:url(data:font/woff;base64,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) format("woff")}
@font-face{font-family:SkaHead;font-weight:700 800;font-display:swap;src:url(data:font/woff;base64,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) format("woff")}
&{--ink:#1c2521;--muted:#56625c;--r:18px;background:var(--t-b)}
& body{background:transparent!important;color:var(--ink)!important}
& body::after{display:none!important}
& body::before{content:""!important;display:block!important;position:fixed!important;top:0!important;left:0!important;right:0!important;bottom:0!important;width:auto!important;height:auto!important;z-index:-1!important;pointer-events:none;background:var(--art-page) center top/260px!important;opacity:1!important;filter:none!important;transform:translateZ(0)!important;animation:none!important;border-radius:0!important}
& .ski{width:1.25em;height:1.25em;flex:none;vertical-align:-.25em}
& :focus-visible{outline:3px solid var(--t-a)!important;outline-offset:2px}

/* header + menu */
& .header{background:${leaf} right -30px center/220px no-repeat,${leaf} left -60px center/200px no-repeat,var(--t-d)!important;border:0!important;border-radius:0!important;box-shadow:none!important;padding-bottom:34px!important}
& .header::before,& .header::after{display:none!important}
& .header h2,& .header h2 *{font-family:SkaHead,sans-serif!important;color:var(--t-a)!important;text-shadow:none!important}
& .header .subtitle{color:#fff!important;opacity:.85;text-shadow:none!important}
& .tabs{top:calc(var(--hh,100px) - 24px)!important;z-index:101!important;width:calc(100% - 24px)!important;max-width:620px!important;margin:-24px auto 6px!important;padding:6px!important;gap:4px;background:#fff!important;border:1px solid var(--t-l)!important;border-radius:20px!important;box-shadow:0 8px 24px -10px rgba(0,0,0,.35)!important}
& .tabs .tab-btn{border:0!important;border-radius:15px!important;background:transparent!important;color:var(--muted)!important;font-family:SkaHead,sans-serif;font-weight:600!important;padding:8px 2px 7px!important;min-height:56px!important;gap:3px!important;box-shadow:none!important;text-shadow:none!important;transition:background .2s,color .2s!important}
& .tabs .tab-btn::before,& .tabs .tab-btn::after{display:none!important}
& .tabs .tab-btn .tab-icon{font-size:1.2rem!important;line-height:1;display:flex;filter:none!important;transform:none!important;animation:none!important}
& .tabs .tab-btn.active{background:var(--t-p)!important;color:#fff!important}
& .tabs .tab-btn.active .tab-icon{color:var(--t-a)}

/* cards */
& .card,& .blx-card{background:#fff!important;border:1px solid var(--t-l)!important;border-radius:var(--r)!important;box-shadow:0 10px 26px -20px var(--t-d)!important;backdrop-filter:none!important}
& .card h3,& .card h4,& .modal h3,& .modal h4,& #pp-box h3,& #sec-box h3,& .blx-modal h3,& .blx-modal h4{font-family:SkaHead,sans-serif!important;font-weight:600!important;color:var(--ink)!important;letter-spacing:0!important}
& .card h3{gap:10px;margin-bottom:14px}
& .card h3>.ski,& .card h3 .icon,& .s-icon,& .modal-content>h3>.ski{flex:none;width:36px!important;height:36px!important;padding:8px;display:inline-flex!important;align-items:center;justify-content:center;background:var(--t-s)!important;color:var(--t-p)!important;border-radius:12px;filter:none!important;box-shadow:none!important}
& .card h3 .icon .ski,& .s-icon .ski{width:20px;height:20px}
& .modal-content>h3>.ski{margin-right:8px;vertical-align:middle}
& .section-title{border:0!important}
& .card h3,& .modal h3,& .section-title h4,& #pp-box .pp-head h3,& #sec-box h3{font-weight:700!important}
& .blx-show .ski,& .blx-toggle .ski,& .bill-item button[style] .ski,& .modal h4 .ski,& .blx-modal button .ski{margin-right:8px}
& #customer-mgmt-view h3{border-bottom-color:var(--t-l)!important}
& #history-detail-view div[style*="ff9800"]{background:var(--t-s)!important;border:1px solid var(--t-l)!important;border-radius:16px!important}
& #history-detail-view div[style*="ff9800"] *{color:var(--t-d)!important}
& #history-detail-view div[style*="4caf50"]{background:var(--t-d)!important;border:1px solid var(--t-d)!important;border-radius:16px!important}
& #history-detail-view div[style*="4caf50"] *{color:#fff!important}
& #history-detail-view div[style*="1.4rem"],& #history-detail-view div[style*="1.4rem"] *{font-family:SkaHead,sans-serif!important}
& #history-detail-view div[style*="4caf50"] div[style*="1.4rem"],& #history-detail-view div[style*="4caf50"] div[style*="1.4rem"] *{color:var(--t-a)!important}
& #view-bill-content span[data-unit="s"]{background:var(--t-p)!important}

/* boxes to type in */
& .container input:not([type=checkbox]):not([type=radio]):not([type=file]),& .container select,& .container textarea,& .modal input:not([type=checkbox]),& .modal select,& .modal textarea,& .blx-modal input,& #pp-box input:not([type=checkbox]),& #sec-box input:not([type=checkbox]){background-color:#fff!important;border:1.5px solid #cbd5d0!important;border-radius:13px!important;color:var(--ink)!important;box-shadow:none!important;font-family:inherit}
& .container input:not([type=checkbox]):focus,& .container select:focus,& .container textarea:focus,& .modal input:focus,& .modal select:focus,& .modal textarea:focus,& .blx-modal input:focus,& #pp-box input:focus,& #sec-box input:focus{border-color:var(--t-p)!important;box-shadow:0 0 0 3px var(--t-s)!important;outline:0!important}
& input.skin.skin{padding-left:42px!important;background-image:var(--ic)!important;background-repeat:no-repeat!important;background-position:13px center!important;background-size:19px!important}
& input:disabled{background-color:#eef1ef!important;color:#5b6660!important}
& ::placeholder{color:#66716b!important;opacity:1}
& input[type=checkbox]{accent-color:var(--t-p)}
& input[type=file]{width:100%;padding:12px;border:1.5px dashed var(--t-p);border-radius:13px;background:var(--t-s);color:var(--ink)}
& input[type=file]::file-selector-button{border:0;border-radius:9px;padding:8px 12px;margin-right:10px;background:var(--t-p);color:#fff;font-weight:600}
& .update-mobile-wrap,& .price-selection,& .customer-type-selector{background:var(--t-s)!important;border:1px solid var(--t-l)!important;border-radius:13px!important;box-shadow:none!important}
& .update-mobile-wrap label,& .price-selection label,& .customer-type-selector label{color:var(--ink)!important;font-weight:600}
& .price-selection .ski,& .update-mobile-wrap .ski,& .customer-type-selector .ski,& #edit-bill-content label .ski,& .view-bill-info .ski{color:var(--t-p);margin-right:4px}
& .dropdown-list,& .blx-dd,& #pp-sug{border:1px solid var(--t-l)!important;border-radius:13px!important;box-shadow:0 16px 30px -14px rgba(0,0,0,.35)!important;background:#fff!important}
& .dropdown-item:hover,& .dropdown-item:active,& .blx-dd-row:hover{background:var(--t-s)!important}

/* buttons: main = filled, others = soft */
& .btn,& .blx-show,& .blx-toggle,& .blx-pag button,& .blx-modal-box button[style*="padding:12px"],& .bill-item button[style]{font-family:SkaHead,sans-serif!important;font-weight:600!important;border-radius:14px!important;text-shadow:none!important;box-shadow:none!important;border:1.5px solid transparent!important;letter-spacing:0!important;transition:transform .12s,filter .12s!important}
& .btn::before,& .btn::after{display:none!important}
& .btn:active,& .blx-show:active,& .blx-toggle:active{transform:scale(.97)!important;filter:brightness(.94)}
& .btn .btn-icon{font-size:1.05rem!important;display:inline-flex;filter:none!important}
& .btn-primary,& .glass-btn,& .btn-export,& .blx-show,& #pp-box .pp-save,& #sec-box #sec-ok,& .blx-pag button:not(:disabled),& .blx-modal-box button[onclick="blSave()"]{background:var(--t-p)!important;color:#fff!important}
& .btn-primary{box-shadow:0 12px 20px -14px var(--t-p)!important}
& .btn-share,& .btn-back,& .btn-import,& .btn-debug,& .blx-toggle,& .bill-item button[style],& .blx-modal-box button[onclick*="openShareModal"],& #pp-box .pp-cancel,& #sec-box #sec-cancel{background:var(--t-s)!important;color:var(--t-d)!important;border-color:var(--t-l)!important}
& .btn-back,& .blx-toggle{background:#fff!important}
& .btn-edit{background:#fff3d6!important;color:#7a4a00!important;border-color:#f3d796!important}
& .btn-danger,& .remove-btn,& .blx-item button[onclick^="blRemoveItem"]{background:#fdeaea!important;color:#a81e1e!important;border:1.5px solid #f4c4c4!important;border-radius:12px!important;box-shadow:none!important}
& .btn-done{background:#17693f!important;color:#fff!important}
& .btn-whatsapp{background:#0e7a45!important;color:#fff!important}& .btn-sms{background:#2453bd!important;color:#fff!important}& .btn-pdf{background:#a81e1e!important;color:#fff!important}
& .btn-disabled,& .blx-pag button:disabled{background:#eceff0!important;color:#6b756f!important;border-color:#dde2df!important;opacity:1!important}
& .bill-item.completed{opacity:1!important}
& .bill-item>div:first-child{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin-bottom:10px!important}
& .bill-item>div:first-child>*{margin:0!important}
& .bill-item>div:first-child>div{flex-basis:100%;color:var(--muted)!important;font-size:.78rem!important}
& .bill-item .remarks-text{max-width:none;white-space:normal;font-style:normal;background:var(--t-s);color:var(--t-d)!important;border-radius:9px;padding:6px 10px}
& .bill-item .bill-number-badge{font-size:.86rem!important;padding:4px 11px!important;font-weight:700!important}
& .bill-item>div:nth-child(2) strong{font-family:SkaHead,sans-serif;font-weight:700!important;font-size:1.12rem;color:var(--ink)!important}
& .bill-item>div:nth-child(2)>div:first-child>div{font-weight:600;font-size:.86rem!important;color:var(--muted)!important}
& .bill-item>div:nth-child(2)>div:last-child:not(:first-child):not([data-ska-cbp]){font-family:SkaHead,sans-serif;font-weight:700!important;font-size:1.12rem!important;color:var(--t-p)!important;background:var(--t-s);border:1px solid var(--t-l);border-radius:13px;padding:7px 12px;white-space:nowrap}
& .cust-item strong,& .cust-item-req strong,& .mgmt-cust-item strong{font-family:SkaHead,sans-serif;font-weight:700!important;font-size:1.02rem!important}
& .bill-item .stockist-id-badge::before,& .phone-badge::before,& .bill-item>div:nth-child(2) strong::before{content:"";display:inline-block;width:1.15em;height:1.15em;margin-right:5px;vertical-align:-.22em;background:currentColor;-webkit-mask:var(--m) center/contain no-repeat;mask:var(--m) center/contain no-repeat}
& .stockist-id-badge{--m:${mask('shop')}}& .phone-badge{--m:${mask('phone')}}
& .bill-item>div:nth-child(2) strong{--m:${mask('cal')}}& .bill-item>div:nth-child(2) strong::before{color:var(--t-p)}
/* smaller - and + in rows */
& .edit-item-row .pp-step button,& .blx-item .pp-step button,& .pp-cell .pp-step button{position:relative;width:30px;height:30px;border-radius:9px;font-size:1.05rem}
& .edit-item-row .pp-step button::before,& .blx-item .pp-step button::before,& .pp-cell .pp-step button::before{content:"";position:absolute;top:-7px;bottom:-7px;left:-3px;right:-3px}
& .edit-item-row .pp-step input,& .blx-item .pp-step input,& .pp-cell .pp-step input{width:44px!important;height:30px!important;min-height:0!important;padding:0 4px!important;border-radius:9px!important;font-size:.9rem!important}
& .edit-item-row.pp-row{gap:7px 10px!important;padding:9px 10px!important;border:1px solid var(--t-l);border-radius:13px!important;background:#fff!important}
& .pp-row>select{width:56px!important;height:30px!important;min-height:0!important;padding:0 6px!important;border-radius:9px!important;font-size:.85rem!important}
& .pp-row>.remove-btn{width:32px;height:32px;min-width:0!important;min-height:0!important;padding:0!important}
& .modal{border-top:env(safe-area-inset-top,0px) solid var(--t-d)}
& .bill-item .btn-small{padding:9px 6px!important;font-size:.8rem!important;gap:5px!important}
& #stockist-id-section .btn{min-height:46px;min-width:50px}

/* settings menu */
& .settings-submenu{background:transparent!important;border:0!important;box-shadow:none!important;padding:0!important;gap:10px!important;margin-bottom:14px!important;display:flex!important;flex-wrap:wrap!important}
& .settings-submenu button.settings-tile,& .settings-submenu button{flex:1 1 28%!important;min-width:28%!important;min-height:88px!important;display:flex!important;flex-direction:column;align-items:center;justify-content:center;gap:8px;background:#fff!important;color:var(--ink)!important;border:1px solid var(--t-l)!important;border-radius:var(--r)!important;box-shadow:0 10px 22px -20px var(--t-d)!important;text-shadow:none!important;transform:none!important;font-family:SkaHead,sans-serif!important;font-weight:600!important;font-size:.76rem!important;padding:10px 6px!important}
& .settings-submenu button::before,& .settings-submenu button::after{display:none!important}
& .settings-submenu button .ski{width:38px;height:38px;padding:9px;border-radius:13px;background:var(--t-s);color:var(--t-p)}
& .settings-submenu button:nth-child(n).active{background:var(--t-p)!important;color:#fff!important;border-color:var(--t-p)!important;box-shadow:none!important}
& .settings-submenu button.active .ski{background:rgba(255,255,255,.16);color:var(--t-a)}

/* bill and customer cards */
& .bill-item,& .cust-item,& .cust-item-req,& .mgmt-cust-item,& .req-item,& .blx-item{background:#fff!important;border:1px solid var(--t-l)!important;border-radius:16px!important;box-shadow:0 10px 22px -20px var(--t-d)!important;transform:none!important}
& .bill-item:active,& .cust-item:active,& .cust-item-req:active{background:var(--t-s)!important}
& .bill-number-badge{background:var(--t-d)!important;color:#fff!important;border:0!important;box-shadow:none!important;margin:0 6px 4px 0!important;border-radius:9px!important;font-family:SkaHead,sans-serif}
& .phone-badge,& .item-mobile{background:var(--t-s)!important;color:var(--t-d)!important;border:0!important;box-shadow:none!important}
& .stockist-id-badge{background:var(--t-p)!important;color:#fff!important;border:0!important;box-shadow:none!important}
& .customer-type-badge,& .bp-status-badge{box-shadow:none!important}
& .summary-grid div{background:var(--t-s)!important;border:1px solid var(--t-l)!important;border-radius:14px!important;box-shadow:none!important;color:var(--muted)!important}
& .summary-grid div .ski{color:var(--t-p);margin-right:3px}
& .summary-grid>div>span,& .summary-grid>div>span *{font-family:SkaHead,sans-serif;color:var(--t-d)!important}
& .summary-grid>div:last-child{background:var(--t-d)!important;color:#fff!important;border-color:var(--t-d)!important}
& .summary-grid>div:last-child .ski,& .summary-grid>div:last-child>span,& .summary-grid>div:last-child>span *{color:var(--t-a)!important}
& .add-product-section,& .backup-info,& #profile-details,& #panel-admin .card>div[style*="background"]{background:var(--t-s)!important;border:1px solid var(--t-l)!important;border-radius:14px!important;color:var(--ink)!important}
& .add-product-section h4{color:var(--ink)!important}
& #detail-cust-name,& #req-detail-cust-name{border-bottom-color:var(--t-l)!important}
& th{background:var(--t-s)!important;color:var(--t-d)!important}
& .table-wrap{border:1px solid var(--t-l)!important;border-radius:14px!important;box-shadow:none!important}

/* windows */
& .modal,& .blx-modal,& #login-overlay,& .header,& .tabs{backdrop-filter:none!important;-webkit-backdrop-filter:none!important}
& .modal{background:rgba(15,23,42,.62)!important}
& .modal-content,& .blx-modal-box{background:#fff!important;border:0!important;border-radius:22px!important;backdrop-filter:none!important}
& #share-shop-header{border-bottom-color:var(--t-l)!important}& #share-shop-header>div{color:var(--t-d)!important;font-family:SkaHead,sans-serif}& #share-shop-header>div+div{color:var(--muted)!important}
& .view-bill-header{background:${leaf} right -40px center/220px no-repeat,var(--t-d)!important;border:0!important;box-shadow:none!important}
& .view-bill-total{background:var(--t-s)!important;border:1px solid var(--t-l)!important}
& .view-bill-total-row.main,& .view-bill-total-row.main *{color:var(--t-p)!important;border-color:var(--t-l)!important}
& .blx-modal-box div[style*="border-bottom:2px solid"]{border-color:var(--t-l)!important}
& .blx-modal-box div[style*="border-left:4px"]{border-left:0!important;background:var(--t-s)!important}
& .blx-tot{background:var(--t-s)!important;border-color:var(--t-l)!important}

/* product popup and lists */
& .pp-head{background:${leaf} right -30px center/200px no-repeat,var(--t-d)!important;border-bottom-color:var(--t-a)!important}
& #pp-box .pp-head h3{color:#fff!important}
& .pp-step button,& .pc-no{background:var(--t-p)!important}
& .pp-tick.on{background:var(--t-p)!important;border-color:var(--t-p)!important}
& .pp-units button.on{background:var(--t-s)!important;border-color:var(--t-p)!important;color:var(--t-d)!important}
& .pp-bar .pp-b-man,& .pp-bar .pp-b-edit{border-color:var(--t-p)!important;color:var(--t-p)!important}
& #pp-total,& #pp-info{background:var(--t-s)!important}
& .pc-name,& #pp-box .pp-save,& #pp-box .pp-cancel{font-family:SkaHead,sans-serif;font-weight:600}
& .pc-qty{background:var(--t-s);color:var(--t-d)}& .pc-grid{border-color:var(--t-l)!important}& .pc-r.pc-h{background:var(--t-s)!important}& .pc-r.pc-h b{color:var(--t-d)!important}& .pc-r:last-child{border-color:var(--t-l)!important}
& #cart-body>tr:nth-child(n)>td.pc-cell{background:#fff!important;border-color:var(--t-l)!important}

/* login */
& #login-overlay{background:${leaf} right -30px top 40px/300px no-repeat,${leaf} left -70px bottom 30px/320px no-repeat,var(--t-d)!important;backdrop-filter:none!important}
& #login-overlay::before,& #login-overlay::after{display:none!important}
& .glass-card{background:#fff!important;border:0!important;border-radius:26px!important;box-shadow:0 30px 60px -20px rgba(0,0,0,.6)!important;backdrop-filter:none!important}
& .glass-card h2,& .glass-card h2 *{color:var(--t-d)!important;font-family:SkaHead,sans-serif!important;text-shadow:none!important;font-size:1.3rem!important}
& .glass-card p{color:var(--muted)!important;text-shadow:none!important}
& .glass-input{background:#fff!important;border:1.5px solid #cbd5d0!important;border-radius:14px!important;color:var(--ink)!important;opacity:1!important;box-shadow:none!important}
& .glass-input:focus{border-color:var(--t-p)!important;box-shadow:0 0 0 3px var(--t-s)!important}
& .glass-btn{border-radius:14px!important;font-family:SkaHead,sans-serif;font-weight:600!important;box-shadow:none!important;text-shadow:none!important}
& #login-error{color:#a81e1e!important}

/* colour picker */
#ska-look .lk{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}
#ska-look .lk button{min-height:76px;border:2px solid var(--t-l);border-radius:16px;background:#fff;color:var(--ink);font:600 .82rem SkaHead,sans-serif;cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:7px}
#ska-look .lk button[aria-pressed=true]{border-color:var(--t-p);background:var(--t-s)}
#ska-look .lk i{display:block;width:46px;height:24px;border-radius:99px}
#ska-look label{display:flex;align-items:center;gap:10px;min-height:44px;margin-bottom:8px;font-size:.9rem;font-weight:600}
#ska-look label input{width:22px;height:22px;flex:none;margin:0}
/* bill header on the edit windows, same as on the view window */
& .modal-content{position:relative}
& .modal-close{position:absolute!important;top:26px!important;right:26px!important;float:none!important;z-index:5;width:40px;height:40px;display:flex!important;align-items:center;justify-content:center;border-radius:12px;font-size:1.7rem!important;line-height:1;color:var(--muted)!important}
& #view-bill-modal .modal-close,& #edit-modal .modal-close{color:#fff!important;background:rgba(255,255,255,.14)}
& .ska-ehead{text-align:center;color:#fff;border-radius:18px;padding:18px 14px;margin-bottom:14px;background:${leaf} right -40px center/220px no-repeat,${leaf} left -80px center/220px no-repeat,var(--t-d)}
& .ska-ehead img{width:62px;height:62px;border-radius:50%;background:#fff;padding:2px}
& .ska-ehead b{display:block;margin-top:8px;font:700 1.15rem SkaHead,sans-serif;letter-spacing:.8px;color:var(--t-a)}
& .ska-ehead small{display:block;font-size:.72rem;letter-spacing:2px;opacity:.88}
& .ska-ehead span{display:inline-flex;align-items:center;gap:7px;margin-top:10px;padding:6px 16px;border-radius:99px;background:rgba(255,255,255,.16);font:600 .95rem SkaHead,sans-serif}
& #edit-modal .modal-content>h3{display:none!important}
& .view-bill-header .company-name{font-family:SkaHead,sans-serif;color:var(--t-a)!important}& .view-bill-header .company-sub{color:#fff!important;opacity:.88}
& #blx-modal-body>div:first-child{background:${leaf} right -30px center/200px no-repeat,var(--t-d)!important;border:0!important;border-radius:16px;padding:14px 10px 14px 16px!important;align-items:center;gap:12px}
& #blx-modal-body>div:first-child::before{content:"";flex:none;width:44px;height:44px;border-radius:50%;background:#fff url(assets/keva-logo.png) center/40px no-repeat}
& #blx-modal-body>div:first-child h3{flex:1;color:var(--t-a)!important}& #blx-modal-body>div:first-child button{color:#fff!important;width:44px;height:44px}
/* pots in the header */
.header .ska-pot{position:absolute;bottom:27px;width:var(--pw);height:var(--ph);overflow:hidden;pointer-events:none;z-index:0;contain:strict}
.header .ska-pot.l{left:max(3px,env(safe-area-inset-left))}.header .ska-pot.r{right:max(3px,env(safe-area-inset-right));transform:scaleX(-1)}
.header .ska-pot img{display:block;width:100%;height:calc(var(--ph)*${FRAMES});max-width:none;animation:skaPot 2.2s steps(${FRAMES}) infinite}
.pots-rest .ska-pot img{animation-play-state:paused!important}
.header .ska-pot.r img{animation-delay:-1.1s}
@keyframes skaPot{to{transform:translateY(-100%)}}
.header.no-pots .ska-pot{display:none}
& .header .ska-logo{flex:none!important}
& .header>:not(.ska-pot){position:relative;z-index:1}
@media (min-width:600px){.header .ska-pot.l{left:calc(50% - 300px)}.header .ska-pot.r{right:calc(50% - 300px)}}
@media (max-height:480px) and (orientation:landscape){& .header{position:relative!important;z-index:0!important}& .tabs{position:relative!important;top:0!important;z-index:1!important}.header .ska-pot{bottom:22px}}
@media print{.ska-pot{display:none}}
/* herbal drawings on cards and buttons */
& .card,& .blx-card,& .modal-content,& .blx-modal-box,& #pp-box,& #sec-box,& .glass-card{background-color:#fff!important;background-image:var(--art-full)!important;background-repeat:repeat!important;background-position:center top!important;background-size:210px 210px!important}
& .bill-item,& .cust-item,& .cust-item-req,& .mgmt-cust-item,& .req-item,& .blx-item,& .edit-item-row.pp-row{background-color:#fff!important;background-image:var(--art-full)!important;background-repeat:repeat!important;background-position:right top!important;background-size:170px 170px!important}
& #cart-body>tr:nth-child(n)>td.pc-cell{background-color:#fff!important;background-image:var(--art-full)!important;background-size:170px 170px!important}
& .pc-grid{background:#fff}
& #edit-bill-content>div[style*="f8f9fa"],& .view-bill-info,& .view-bill-footer,& .blx-modal-box div[style*="f8f9fa"]{background:rgba(255,255,255,.8)!important;border:1px solid var(--t-l)!important;border-left:1px solid var(--t-l)!important;border-radius:14px!important}
& .visit-again{color:var(--t-p)!important}
& .btn,& .glass-btn,& .blx-show,& .blx-toggle,& #pp-box .pp-save,& #sec-box #sec-ok,& .blx-modal-box button[onclick="blSave()"],& .settings-submenu button{background-repeat:no-repeat!important;background-position:right -6px bottom -5px!important;background-size:96px 40px!important}
& .btn-primary,& .btn-export,& .btn-done,& .btn-whatsapp,& .btn-sms,& .btn-pdf,& .glass-btn,& .blx-show,& #pp-box .pp-save,& #sec-box #sec-ok,& .blx-modal-box button[onclick="blSave()"]{background-image:var(--art-white)!important}
& .btn-share,& .btn-back,& .btn-import,& .btn-debug,& .blx-toggle{background-image:var(--art-soft)!important}
& .btn-edit,& .btn-danger,& .btn-disabled{background-image:none!important}
& .btn-small,& #stockist-id-section .btn{background-image:none!important}
& .modal .btn-share,& .modal .btn-back,& .backup-section .btn,& #pp-box .pp-save,& #sec-box #sec-ok,& .modal .btn-primary,& .blx-modal-box button[onclick="blSave()"]{background-size:58px 24px!important;background-position:right -4px bottom -4px!important}
& .settings-submenu button:nth-child(n){background-image:var(--art-soft)!important;background-size:50px 21px!important;background-repeat:no-repeat!important;background-position:right -5px top 5px!important}
& .settings-submenu button:nth-child(n).active{background-image:var(--art-white)!important;background-size:50px 21px!important;background-repeat:no-repeat!important;background-position:right -5px top 5px!important}
& .summary-grid>div:last-child,& #history-detail-view div[style*="4caf50"]{background-image:var(--art-gold)!important;background-repeat:no-repeat!important;background-position:right -10px bottom -8px!important;background-size:56px 40px!important}
@media (min-width:600px){& .btn,& .blx-show,& .blx-toggle{background-position:right 14px center!important}}
@media (max-height:480px) and (orientation:landscape){& .tabs{margin-top:-20px!important}& .header{padding-bottom:26px!important}}
@media (prefers-reduced-motion:reduce){& *{animation:none!important;transition:none!important}}
@media print{& body{background:#fff!important}}
/* ===== three levels, each with its own colour ===== */
/* 1: the outer card, softly tinted */
& .card,& .blx-card{background-color:var(--t-s)!important;border-color:var(--t-l)!important}
& .card .update-mobile-wrap,& .card .price-selection,& .card .customer-type-selector,& .card .btn-share,& .card .btn-import,& .card .btn-debug,& .card .summary-grid>div:not(:last-child),& #profile-details,& .backup-info,& #panel-admin .card>div[style*="background"]{background-color:#fff!important}
/* 2: the menu, the history button and every section heading share one colour */
& .tabs{background:var(--t-p)!important;border-color:var(--t-p)!important}
& .tabs .tab-btn{color:#fff!important}
& .tabs .tab-btn.active{background:var(--t-a)!important;color:var(--t-d)!important}
& .tabs .tab-btn.active .tab-icon{color:var(--t-d)}
& .card h3{background:var(--t-p)!important;color:#fff!important;border:0!important;border-radius:14px;padding:8px 10px 8px 8px!important;min-height:52px;margin:0 0 14px!important}
& .card h3>.ski,& .card h3 .icon{background:rgba(255,255,255,.17)!important;color:var(--t-a)!important}
& .card h3 .pp-up{border-color:transparent;background:var(--t-a);color:var(--t-d);font-family:SkaHead,sans-serif}
& #detail-cust-name,& #req-detail-cust-name,& #customer-mgmt-view h3{padding:10px 14px!important;flex-wrap:wrap}
& .blx-toggle{background-color:var(--t-p)!important;color:#fff!important;border-color:var(--t-p)!important;background-image:var(--art-white)!important}
& #ska-lvl2{background:var(--t-p) var(--art-white) right -8px top -4px/130px no-repeat;border-radius:18px;padding:12px;margin-bottom:14px}
& #ska-lvl2 h3{background:none!important;padding:0!important;min-height:0;margin-bottom:12px!important}
& #ska-lvl2 .btn{background-color:var(--t-a)!important;background-image:none!important;color:var(--t-d)!important;border-color:transparent!important;margin:0 0 10px!important}
& #ska-lvl2 input{margin:0!important;border-color:transparent!important}
/* 3: customer and bill cards are white, all alike */
& .cust-item,& .mgmt-cust-item,& .cust-item-req,& .bill-item{--c:var(--t-p);--cd:var(--t-d);--cl:var(--t-l);--cm:var(--art-sprig);background:#fff!important;border:1.5px solid var(--t-l)!important;box-shadow:none!important;transition:none!important;position:relative;overflow:hidden}
& .bill-item{--cm:var(--art-lotus)}& .mgmt-cust-item{--cm:var(--art-bottle)}
& .cust-item::after,& .mgmt-cust-item::after,& .bill-item::after{content:"";position:absolute;right:12px;top:10px;width:46px;height:46px;background:var(--cm) center/contain no-repeat;pointer-events:none;z-index:0}
& .cust-item>*,& .mgmt-cust-item>*,& .cust-item-req>*,& .bill-item>*{position:relative;z-index:1}
& .cust-item:active,& .cust-item-req:active,& .bill-item:active{background:var(--t-s)!important}
& .cust-item[data-in],& .cust-item-req[data-in],& .mgmt-cust-item[data-in]{padding-left:68px!important}
& .mgmt-cust-item[data-in] .mgmt-cust-actions{margin-left:-54px}
& [data-in]::before{content:attr(data-in);position:absolute;left:12px;top:14px;width:44px;height:44px;border-radius:14px;display:flex;align-items:center;justify-content:center;background:var(--t-a);color:var(--t-d);font:700 1.2rem SkaHead,sans-serif}
& .cust-item strong,& .mgmt-cust-item strong,& .cust-item-req strong,& .bill-item>div:nth-child(2) strong{color:var(--cd)!important}
& .cust-item .phone-badge,& .cust-item-req .phone-badge{background:var(--t-s)!important;color:var(--cd)!important;border:1px solid var(--cl)!important;margin-left:0!important}
& .cust-item strong,& .cust-item-req strong{margin-right:7px}
& .cust-item .customer-type-badge,& .cust-item-req .customer-type-badge{margin-bottom:0!important}
& .cust-item-req span[style*="float:right"]{color:var(--c)!important}
& .card .s-icon{background:#fff!important}& #history-detail-view div[style*="ff9800"]{background:#fff!important}
@media (max-width:350px){& .card h3 .pp-up{padding:0 9px;font-size:.74rem}& .card h3{gap:7px}}
& .bill-item .bill-number-badge{background:var(--c)!important}
& .bill-item .remarks-text{background:var(--t-s)}
& .bill-item>div:nth-child(2) strong::before{color:var(--c)}
& .bill-item>div:nth-child(2)>div:last-child:not(:first-child):not([data-ska-cbp]){color:#fff!important;background:var(--c);border-color:var(--c)}
& .bill-item .btn-share,& .bill-item button[style]{background-color:#fff!important;border-color:var(--cl)!important;color:var(--cd)!important}
/* ===== v11: strong big card = menu colour, white cards on top, herbal drawings on all of them ===== */
/* 1: page background, seen on both sides and between the big cards */
&{background-color:var(--t-s)}
& .container{padding-left:22px!important;padding-right:22px!important}
@media (max-width:350px){& .container{padding-left:14px!important;padding-right:14px!important}}
/* 2: the big card, the menu and the settings menu */
& .card,& .blx-card{background-color:var(--t-p)!important;background-image:var(--art-deep)!important;background-size:210px 210px!important;border-color:var(--t-p)!important;color:#fff;padding:13px!important;margin-bottom:20px!important;box-shadow:0 14px 26px -18px var(--t-d)!important}
& .tabs{background:var(--t-p) var(--art-deep) center 8px/170px!important}
& .settings-submenu button:nth-child(n){background-color:var(--t-p)!important;background-image:var(--art-deep)!important;background-size:170px 170px!important;background-repeat:repeat!important;background-position:center top!important;color:#fff!important;border-color:var(--t-p)!important}
& .settings-submenu button:nth-child(n) .ski{background:rgba(255,255,255,.17);color:var(--t-a)}
& .settings-submenu button:nth-child(n).active{background-color:var(--t-a)!important;background-image:var(--art-ink)!important;background-size:60px 25px!important;background-repeat:no-repeat!important;background-position:right -6px bottom -4px!important;color:var(--t-d)!important;border-color:var(--t-a)!important}
& .settings-submenu button:nth-child(n).active .ski{background:var(--t-d);color:var(--t-a)}
& .tabs .tab-btn.active{background:var(--t-a) var(--art-ink) right -8px bottom -4px/62px 26px no-repeat!important}
/* headings are only words on the big card */
& .card h3{background:none!important;padding:0 2px!important;min-height:40px}
& #detail-cust-name,& #req-detail-cust-name,& #customer-mgmt-view h3{padding:4px 2px!important}
& #ska-lvl2{background:none;padding:0;border-radius:0;margin-bottom:12px}
/* buttons on the big card */
& .card .btn-primary,& .card .btn-export,& .blx-show,& .card .blx-pag button:not(:disabled),& .blx-card .blx-pag button:not(:disabled){background-color:var(--t-a)!important;background-image:var(--art-ink)!important;color:var(--t-d)!important;border-color:transparent!important;box-shadow:none!important}
& #ska-lvl2 .btn{background-image:var(--art-ink)!important}
& .blx-toggle{background-color:var(--t-d)!important;border-color:var(--t-d)!important}
/* 3: white cards and boxes on the big card */
& .cust-item,& .mgmt-cust-item,& .cust-item-req,& .bill-item,& .req-item{background:#fff var(--art-full) right top/170px 170px repeat!important;border-color:transparent!important}
& .cust-item::after,& .mgmt-cust-item::after,& .bill-item::after{display:none}
& .card .update-mobile-wrap,& .card .price-selection,& .card .customer-type-selector,& .card .summary-grid>div:not(:last-child),& #profile-details,& .backup-info,& #history-detail-view div[style*="ff9800"],& #panel-admin .card>div[style*="background"],& .dropdown-list,& .blx-dd,& #ska-look .lk button{background:#fff var(--art-full) center top/170px 170px repeat!important}
& .card .summary-grid>div:last-child,& #history-detail-view div[style*="4caf50"]{background-color:var(--t-d)!important}
/* words straight on the big card are white; rows and messages get their own white box */
& .card h4,& .card .section-title,& .card .section-title h4,& .card p:not(:empty),& .card p:not(:empty) strong,& .blx-card>div:not([class]):not([id]){color:#fff!important}
& #panel-admin .card>div[style*="background"] h4,& .cust-item p,& .cust-item-req p,& .bill-item p,& .req-item p,& .mgmt-cust-item p{color:var(--ink)!important}
& .card h4 .s-icon,& .card .section-title .s-icon{background:rgba(255,255,255,.17)!important;color:var(--t-a)!important}
& #upload-status:not(:empty),& #backup-status:not(:empty){background:#fff!important;color:var(--ink)!important;border-radius:12px;padding:9px 12px!important;margin-top:10px}
& .manual-prod-item{background:#fff var(--art-full) center top/170px 170px repeat!important;border-color:transparent!important;border-radius:14px!important}
/* bill cards: number and status on top, date and BP side by side, prices in one strip, buttons all the same size */
& .bill-item>div:first-child{gap:7px}
& .bill-item>div:first-child::after{content:"";order:2;flex:0 0 100%;height:0;margin-top:-7px}
& .bill-item>div:first-child>.bp-status-badge{order:1;margin-left:auto!important}
& .bill-item .customer-type-badge{order:3}& .bill-item .stockist-id-badge{order:4}& .bill-item>div:first-child>div{order:5}
& .bill-item>div:nth-child(2){display:grid!important;grid-template-columns:minmax(0,1fr) auto;gap:9px 10px;align-items:center;border-top:1px dashed var(--t-l);padding-top:11px}
& .bill-item>div:nth-child(2)>div:first-child{display:contents}
& .bill-item>div:nth-child(2) strong{grid-row:1;grid-column:1;white-space:nowrap}
& .bill-item>div:nth-child(2)>div:last-child:not(:first-child){grid-row:1;grid-column:2;white-space:nowrap}
& .bill-item>div:nth-child(2)>div:first-child>div{grid-column:1/-1;margin:0!important}
& .bill-item>div:nth-child(2)>div:first-child>div:nth-of-type(1){background:var(--t-s);border-radius:11px;padding:8px 12px;color:var(--cd)!important;text-align:center}
& .bill-item>div:nth-child(2)>div:first-child>div:nth-of-type(2){font-size:.95rem!important;color:var(--cd)!important}
& .bill-item .bill-actions{display:grid!important;grid-template-columns:1fr 1fr;gap:8px;margin-top:11px!important}
& .bill-item .bill-actions .btn{width:100%!important;min-width:0!important;min-height:44px!important;margin:0!important;padding:8px 4px!important;white-space:nowrap}
& .bill-item .bill-actions .btn:last-child:nth-child(odd){grid-column:1/-1}
& .bill-item.completed .bill-actions{grid-template-columns:repeat(3,1fr)}& .bill-item.completed .bill-actions .btn:last-child:nth-child(3){grid-column:auto}
/* a long press on a button must not select its words */
& button,& .tabs,& label,& h3{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}
& .manual-prod-item .prod-name{color:var(--ink)!important}& .manual-prod-item .prod-prices{color:var(--muted)!important}
& .customer-type-badge.type-stockist{background:#d9f5e8!important}& .customer-type-badge.type-distributor{background:#ffeede!important}& .customer-type-badge.type-customer{background:#e2ecff!important}
& .cust-item,& .mgmt-cust-item,& .cust-item-req,& .bill-item,& .req-item,& .manual-prod-item,& .backup-info,& #profile-details,& .pc-grid,& #panel-admin .card>div[style*="background"]{color:var(--ink)!important}
& .btn-disabled,& .blx-pag button:disabled{color:#59635d!important}
& #blx-cards span[style*="888"],& .blx-modal-box label{color:var(--muted)!important}`.replace(/&(?=[ {])/g, 'html[data-ska][data-ska]');
  var st = document.createElement('style');
  st.id = 'ska-theme-css'; st.textContent = css;
  (document.head || root).appendChild(st);

  /* ---------- Settings > App colours ---------- */
  function picker(){
    var box = document.getElementById('settings'); if (!box) return;
    var c = document.getElementById('ska-look');
    if (!c){ c = document.createElement('div'); c.id = 'ska-look'; c.className = 'card'; }
    if (c.parentNode !== box || c.nextElementSibling) box.appendChild(c);
    var lock = T[get(LOCK)] ? get(LOCK) : '';
    var h = '<h3>' + svg('brush') + 'App colours</h3><label><input type="checkbox"' + (lock ? '' : ' checked') + '> New colours each time the app opens</label><div class="lk">' +
      KEYS.map(function(k){ var t = T[k]; return '<button type="button" data-t="' + k + '" aria-pressed="' + (k === current) + '"><i style="background:linear-gradient(90deg,' + t.d + ' 0 34%,' + t.p + ' 34% 67%,' + t.a + ' 67%)"></i>' + t.n + '</button>'; }).join('') + '</div>';
    if (c.__h !== h){ c.innerHTML = h; c.__h = h; }
    c.onclick = function(e){
      var b = e.target.closest('[data-t]'); if (!b) return;
      current = b.getAttribute('data-t'); set(LOCK, current); apply(current); picker();
    };
    c.onchange = function(e){ if (e.target.type === 'checkbox'){ set(LOCK, e.target.checked ? null : current); if (e.target.checked){ set(LAST, current); try { sessionStorage.setItem(LAST, current); } catch(x){} } c.__h = ''; picker(); } };
  }

  /* ---------- Edit Bill: same header as View Bill ---------- */
  function editHead(){
    var box = document.getElementById('edit-bill-content'), no = box && box.querySelector('input[disabled]');
    if (!no) return;
    var u = {}; try { u = JSON.parse(localStorage.getItem('currentUser') || sessionStorage.getItem('currentUser')) || {}; } catch(e){}
    var h = document.getElementById('ska-ehead');
    if (!h){
      h = document.createElement('div'); h.id = 'ska-ehead'; h.className = 'ska-ehead';
      h.innerHTML = '<img src="assets/keva-logo.png" alt=""><b></b><small></small><span>' + svg('edit') + '<i style="font-style:normal"></i></span>';
      box.parentNode.insertBefore(h, box);
    }
    var put = function(q, v){ var e = h.querySelector(q); if (e.textContent !== v) e.textContent = v; };
    put('b', String(u.shop_name || 'SK AAYURVEDA').toUpperCase()); put('small', String(u.subtitle || 'KEVA SUPER STOCK POINT').toUpperCase()); put('i', 'Edit Bill: ' + no.value);
  }

  /* ---------- History: heading, Manage Customers and search together in one coloured section ---------- */
  function level2(){
    var m = document.getElementById('history-main-view'); if (!m || document.getElementById('ska-lvl2')) return;
    var list = document.getElementById('customer-list'), d = document.createElement('div'); d.id = 'ska-lvl2';
    if (!list || list.parentNode !== m) return;
    while (m.firstChild && m.firstChild !== list) d.appendChild(m.firstChild);
    m.insertBefore(d, list);
  }

  /* ---------- a pot on the fire at each side of the header ----------
     One small picture strip holds all 24 steps. The phone's screen chip only slides it,
     so nothing is drawn again and the app stays quick. */
  function pots(){
    var h = document.querySelector('.header'); if (!h || h.querySelector('.ska-pot')) return;
    ['l', 'r'].forEach(function(side){
      var d = document.createElement('div'); d.className = 'ska-pot ' + side; d.setAttribute('aria-hidden', 'true');
      d.innerHTML = '<img src="assets/pots-blue.webp" alt="" decoding="async">';
      d.firstChild.onerror = function(){ d.remove(); };
      h.appendChild(d);
    });
    potSize(); window.addEventListener('resize', potSize);
    /* the fire rests while scrolling, typing or in a window, and after 20 quiet seconds; a touch wakes it */
    var wake = 0, sleep = 0;
    function play(){ root.classList.remove('pots-rest'); clearTimeout(sleep); sleep = setTimeout(function(){ root.classList.add('pots-rest'); }, 20000); }
    function rest(ms){
      root.classList.add('pots-rest'); clearTimeout(wake);
      wake = setTimeout(function(){ var a = document.activeElement; if (a && /INPUT|TEXTAREA|SELECT/.test(a.tagName)) return rest(1500); play(); }, ms);
    }
    window.addEventListener('scroll', function(){ rest(500); }, { passive:true });
    ['focusin', 'click'].forEach(function(e){ document.addEventListener(e, function(){ rest(900); }, { passive:true }); });
    play();
  }
  /* as big as the free space beside the shop name allows; hidden when a long name needs the room */
  var potKey = '';
  function potSize(){
    var h = document.querySelector('.header'), t = h && h.querySelector('h2'); if (!t || !h.querySelector('.ska-pot')) return;
    var z = window.devicePixelRatio || 1, vw = document.documentElement.clientWidth, r = document.createRange(), lo = vw, hi = 0;
    r.selectNodeContents(t);
    Array.prototype.concat.call([], Array.from(r.getClientRects()), Array.from(t.querySelectorAll('img')).map(function(i){ return i.getBoundingClientRect(); }))
      .forEach(function(b){ if (b.width > 1 && b.width < vw * .98){ lo = Math.min(lo, b.left); hi = Math.max(hi, b.right); } });
    var room = Math.min(lo, vw - hi) + 4, tall = (h.offsetHeight - 26) * 168 / 212, w = Math.floor(Math.min(vw < 600 ? 62 : 78, room, tall)), key = [w, z, vw].join();
    if (key === potKey) return; potKey = key;
    h.classList.toggle('no-pots', w < 34);
    h.style.setProperty('--pw', w + 'px'); h.style.setProperty('--ph', Math.round(w * 212 / 168 * z) / z + 'px');
  }

  /* ---------- keep icons drawn as screens change ---------- */
  var waiting = false;
  function later(){ if (waiting) return; waiting = true; requestAnimationFrame(function(){ waiting = false; try { icons(); cards(); editHead(); potSize(); } catch(e){ console.error('theme', e); } }); }
  function start(){
    document.head.appendChild(st);   /* after every older style */
    icons(); cards(); picker(); level2(); pots();
    new MutationObserver(later).observe(document.body, { childList:true, subtree:true, attributes:true, attributeFilter:['placeholder'] });
    var hd = document.querySelector('.header');
    var size = function(){ root.style.setProperty('--hh', hd.offsetHeight + 'px'); };
    if (hd){ size(); if (window.ResizeObserver) new ResizeObserver(function(){ size(); potSize(); }).observe(hd); }
  }
  document.addEventListener('DOMContentLoaded', start);
  window.addEventListener('load', function(){ document.head.appendChild(st); picker(); later(); potSize(); });
})();
