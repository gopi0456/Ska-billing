/* ==========================================================
   SKA_PRODUCT_POPUP_v8
   Popup for product details, - / + quantity, tick boxes and manual entry.
   Works in: Billing, Edit Bill, Bill List edit, Requirement.

   This file only adds a layer on top of the existing functions.
   To switch it off, remove its <script> line from index.html.
   ========================================================== */
(function(){
  'use strict';

  /* ---------- helpers ---------- */
  function $(id){ return document.getElementById(id); }
  function esc(s){
    return String(s == null ? '' : s).replace(/&/g,'&amp;').replace(/</g,'&lt;')
      .replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
  }
  function num(v){ var n = parseFloat(v); return isFinite(n) ? n : 0; }
  function r4(n){ return +(+n).toFixed(4); }
  function mult(unit){ return unit === 'p' ? 0.5 : 1; }
  function qtyOf(v){ var n = parseFloat(v); return (isFinite(n) && n >= 1) ? n : 1; }
  function el(html){ var d = document.createElement('div'); d.innerHTML = html; return d.firstElementChild; }
  /* Replace a global function but keep the marker flags other patches look for */
  function wrap(name, make){
    var orig = window[name];
    if (typeof orig !== 'function') return;
    var w = make(orig);
    Object.keys(orig).forEach(function(k){ w[k] = orig[k]; });
    window[name] = w;
  }
  function findProduct(name, extra){
    var lists = [extra || [], dropdownCache.products || []];
    for (var a = 0; a < lists.length; a++)
      for (var i = 0; i < lists[a].length; i++)
        if (lists[a][i].name === name){
          var d = lists[a][i].detail || '';
          var g = function(k){ var m = d.match(new RegExp('(?:^|\\| )' + k + ': ([\\d.]+)')); return m ? num(m[1]) : 0; };
          return { item_name: name, mrp: g('MRP'), sp: g('SP'), bp: g('BP') };
        }
    return null;
  }

  /* ---------- offer packs: "Buy 1 Get 2" = 3 pieces ---------- */
  var LOOSE = 'Loose piece - ';
  function isLoose(name){ return String(name || '').indexOf(LOOSE) === 0; }
  function baseName(name){ return isLoose(name) ? String(name).slice(LOOSE.length) : String(name || ''); }
  function packSize(name){
    var n = baseName(name), m = n.match(/buy\s*(\d+)\s*(?:and\s*|&\s*|,\s*|\+\s*)?get\s*(\d+)/i) ||
      n.match(/[(\[]\s*(\d+)\s*\+\s*(\d+)\b/) || n.match(/\b(\d+)\s*\+\s*(\d+)\s*(?:offer|free|pack)/i);
    var t = m ? (+m[1]) + (+m[2]) : 1;
    return (t >= 2 && t <= 24 && +m[1] > 0) ? t : 1;
  }
  function r3(n){ return +(+n).toFixed(3); }
  /* Offer packs are only for stockists. Distributors and customers get the normal S / P choice on every product. */
  function custType(key){
    var e, t = '';
    if (key === 'cart') t = getCustomerType($('show-mrp').checked, $('show-sp').checked, $('show-bp').checked);
    else if (key === 'edit') t = (e = $('edit-cust-type')) ? e.value : '';
    else if (key === 'bl') t = BL.bill ? BL.bill.customer_type : '';
    else if (key === 'req') t = (e = $('req-customer-type')) ? e.value : '';
    return String(t || 'customer').toLowerCase();
  }
  var PRICES = [['mrp','baseMrp'],['sp','baseSp'],['bp','baseBp']];
  function r6(n){ return +(+n).toFixed(6); }
  /* ROUNDING RULE, used on the total of every row: MRP and SP/DP go up to the next rupee, BP goes down */
  function roundTotal(k, x){ return k === 'bp' ? Math.floor(x + 1e-4) : Math.ceil(x - 1e-4); }
  /* How much of the full price one unit costs: 1, half (P), or 1/n for a loose piece */
  function share(it){
    var n = isLoose(it.item_name) ? packSize(it.item_name) : 1;
    return n > 1 ? 1 / n : mult(it.unit);
  }
  /* The exact full price (of the pack, for loose rows) lives in baseMrp / baseSp / baseBp */
  function baseOf(it){
    var out = {}, loose = isLoose(it.item_name) && packSize(it.item_name) > 1, sh = share(it);
    var ref = PRICES.find(function(p){ return num(it[p[0]]) > 0; });
    var good = it.packBase || (loose ? !!ref && num(it[ref[1]]) > num(it[ref[0]]) * 1.4
      : PRICES.every(function(p){ return it[p[1]] != null && Math.abs(num(it[p[1]]) * sh - num(it[p[0]])) < 1; }));
    PRICES.forEach(function(p){ out[p[0]] = good ? num(it[p[1]]) : r3(num(it[p[0]]) / sh); });
    if (good || !loose) return out;
    var cat = findProduct(baseName(it.item_name)), n = packSize(it.item_name);
    return cat && PRICES.every(function(p){ return Math.abs(cat[p[0]] - out[p[0]]) <= n; }) ? cat : out;
  }
  /* Set the row price so that price x quantity gives the rounded total everywhere (bill, history, share, PDF) */
  function priceRow(it, base){
    var B = base || baseOf(it), q = qtyOf(it.qty), sh = share(it);
    if (isLoose(it.item_name) && packSize(it.item_name) > 1) it.unit = 's';
    PRICES.forEach(function(p){ it[p[0]] = r6(roundTotal(p[0], num(B[p[0]]) * sh * q) / q); it[p[1]] = num(B[p[0]]); });
    it.packBase = true; it.unit = it.unit || 's';
  }

  /* ---------- the four product lists ---------- */
  var LISTS = {
    cart: { prices: true,  items: function(){ return cart; },         render: function(){ renderCart(); } },
    edit: { prices: true,  items: function(){ return editingItems; }, render: function(){ renderEditItemsList(); }, isNew: true },
    bl:   { prices: true,  items: function(){ return BL.items; },     render: function(){ blRenderModal(); } },
    req:  { prices: false, items: function(){ return reqList; },      render: function(){ renderReq(); } }
  };
  var ticked = new WeakSet();   /* never saved with the bill */
  function tickedIn(key){ return LISTS[key].items().filter(function(i){ return ticked.has(i); }); }

  /* ---------- popup ---------- */
  var pop = null;   /* { key, item, unit, queue, step, total } */

  function buildPopup(){
    if ($('pp-back')) return;
    document.body.appendChild(el(
      '<div id="pp-back" role="dialog" aria-modal="true" aria-labelledby="pp-title"><div id="pp-box">' +
        '<div class="pp-head"><h3 id="pp-title"></h3><button type="button" class="pp-x" data-pp="cancel" aria-label="Close">&times;</button></div>' +
        '<p id="pp-note"></p>' +
        '<label class="pp-l" for="pp-name">Product name</label><input id="pp-name" type="text" autocomplete="off">' +
        '<div id="pp-sug"></div>' +
        '<div id="pp-info"></div>' +
        '<div id="pp-pack"></div>' +
        '<div id="pp-prices"><div class="pp-3">' +
          '<div><label class="pp-l" for="pp-mrp">MRP</label><input id="pp-mrp" type="number" inputmode="decimal" min="0" step="any"></div>' +
          '<div><label class="pp-l" for="pp-sp">SP</label><input id="pp-sp" type="number" inputmode="decimal" min="0" step="any"></div>' +
          '<div><label class="pp-l" for="pp-bp">BP</label><input id="pp-bp" type="number" inputmode="decimal" min="0" step="any"></div>' +
        '</div><div class="pp-units"><button type="button" data-pp="unit" data-u="s">S - Full price</button>' +
          '<button type="button" data-pp="unit" data-u="p">P - Half price</button></div></div>' +
        '<label class="pp-l" id="pp-qtyl" for="pp-qty">Quantity</label>' +
        '<div class="pp-step pp-big"><button type="button" data-pp="minus" aria-label="Less">&minus;</button>' +
          '<input id="pp-qty" type="text" inputmode="decimal" autocomplete="off">' +
          '<button type="button" data-pp="plus" aria-label="More">+</button></div>' +
        '<div id="pp-total"></div>' +
        '<label id="pp-keep"><input id="pp-keepbox" type="checkbox"> <span>Also save this new product, so it shows in search next time</span></label>' +
        '<p id="pp-err" role="alert"></p>' +
        '<div class="pp-foot"><button type="button" class="pp-cancel" data-pp="cancel">Cancel</button>' +
          '<button type="button" class="pp-save" data-pp="save"></button></div>' +
      '</div></div>'));
    var back = $('pp-back');
    back.addEventListener('click', function(e){
      var b = e.target.closest('[data-pp]');
      if (!b || !pop) return;
      var a = b.getAttribute('data-pp');
      if (a !== 'sug' && pop.sugOpen){ pop.sugOpen = false; refresh(); }
      if (a === 'cancel') closePopup();
      else if (a === 'save') savePopup();
      else if (a === 'unit'){ pop.unit = b.getAttribute('data-u'); refresh(); }
      else if (a === 'pieces'){
        var pc = +b.getAttribute('data-n');
        if (pc){ pop.loose = true; pop.unit = 's'; $('pp-qty').value = pc; }
        else if (pop.loose){ pop.loose = false; $('pp-qty').value = 1; }
        refresh();
      }
      else if (a === 'sug'){
        var pr = findProduct(b.getAttribute('data-n'));
        if (pr){
          $('pp-name').value = pr.item_name;
          if (LISTS[pop.key].prices) ['mrp','sp','bp'].forEach(function(k){ $('pp-' + k).value = pr[k]; });
          pop.sugOpen = false; pop.loose = false; refresh();
        }
      }
      else { $('pp-qty').value = Math.max(1, qtyOf($('pp-qty').value) + (a === 'plus' ? 1 : -1)); refresh(); }
    });
    back.addEventListener('input', function(e){ if (pop) pop.sugOpen = e.target.id === 'pp-name'; refresh(); });
    $('pp-name').addEventListener('focus', function(){ if (pop && pop.manual){ pop.sugOpen = true; refresh(); } });
    /* close the product list as soon as another box is used */
    $('pp-name').addEventListener('blur', function(){ if (pop && pop.sugOpen){ pop.sugOpen = false; refresh(); } });
    back.addEventListener('pointerdown', function(e){ if (pop && pop.sugOpen && e.target !== $('pp-name') && !e.target.closest('#pp-sug,[data-pp],#pp-keep')) $('pp-name').blur(); });
    /* keep the keyboard steady while tapping a suggestion */
    /* and do not let the list close under the finger: the button would move and the tap would be lost */
    back.addEventListener('mousedown', function(e){ if (e.target.closest('#pp-sug,[data-pp],#pp-keep')) e.preventDefault(); });
    back.addEventListener('keydown', function(e){
      if (e.key === 'Enter' && pop && pop.manual && e.target.id === 'pp-name'){ e.preventDefault(); $(LISTS[pop.key].prices ? 'pp-mrp' : 'pp-qty').focus(); return; }
      if (e.key === 'Enter' && e.target.tagName === 'INPUT'){ e.preventDefault(); savePopup(); }
      if (e.key === 'Escape') closePopup();
    });
  }

  /* opt: key, item (existing row) | product (from search) | nothing (manual entry) */
  function openPopup(opt){
    buildPopup();
    var L = LISTS[opt.key], src = opt.item || opt.product, note = '';
    pop = { key: opt.key, item: opt.item || null, unit: 's', queue: opt.queue || [], step: opt.step || 1, total: opt.total || 1,
      manual: !src, sugOpen: false, loose: !!src && isLoose(src.item_name) && packSize(src.item_name) > 1 };
    /* rows saved earlier as loose pieces or at half price can still be opened and changed */
    pop.offers = custType(opt.key) === 'stockist' || pop.loose; pop.oldHalf = !!opt.item && opt.item.unit === 'p';
    var qty = src ? qtyOf(src.qty) : 1;
    if (opt.item && opt.fromSearch){
      note = 'Already in the list with quantity ' + qty + '. One more is added below.';
      qty += 1;
    }
    if (opt.item && opt.item.unit === 'p') pop.unit = 'p';
    var from = opt.item && L.prices ? baseOf(src) : src;
    $('pp-keepbox').checked = true;
    $('pp-title').textContent = opt.item ? ('Edit product' + (pop.total > 1 ? ' (' + pop.step + ' of ' + pop.total + ')' : ''))
                              : opt.product ? 'Add product' : 'Manual entry';
    $('pp-note').textContent = note;
    $('pp-name').value = src ? (pop.loose ? baseName(src.item_name) : src.item_name) : '';
    ['mrp','sp','bp'].forEach(function(k){ $('pp-' + k).value = src && L.prices ? r3(num(from[k])) : ''; });
    $('pp-prices').style.display = L.prices ? '' : 'none';
    /* Requirement keeps only name + quantity, so its prices are shown for reference */
    var ref = (!L.prices && src) ? findProduct(baseName(src.item_name)) : null;
    $('pp-info').innerHTML = ref ? '<span>MRP <b>' + ref.mrp + '</b></span><span>SP <b>' + ref.sp + '</b></span><span>BP <b>' + ref.bp + '</b></span>' : '';
    $('pp-qty').value = qty;
    $('pp-err').textContent = '';
    document.querySelector('#pp-box .pp-save').textContent = !opt.item ? 'Add to list' : (pop.queue.length ? 'Update & next' : 'Update');
    $('pp-back').classList.add('open');
    $('pp-box').scrollTop = 0;
    refresh();
    if (!src) $('pp-name').focus();
    else if (document.activeElement && document.activeElement !== document.body) document.activeElement.blur();
  }

  function refresh(){
    if (!pop) return;
    $('pp-err').textContent = '';
    var name = $('pp-name').value.trim(), n = pop.offers ? packSize(name) : 1, prices = LISTS[pop.key].prices;
    if (n < 2) pop.loose = false;
    var noHalf = n > 1 && !pop.oldHalf;   /* an offer is sold as a full pack or in pieces, not at half price */
    if (noHalf) pop.unit = 's';
    var q = qtyOf($('pp-qty').value), m = pop.loose ? 1 / n : mult(pop.unit);
    drawPack(n, q, prices);
    drawSuggest(name);
    $('pp-keep').style.display = pop.manual && prices && name && !findProduct(name) ? '' : 'none';
    document.querySelector('.pp-units').style.display = pop.loose || noHalf ? 'none' : '';
    $('pp-qtyl').textContent = pop.loose ? 'Quantity (pieces)' : n > 1 ? 'Quantity (packs of ' + n + ')' : 'Quantity';
    document.querySelectorAll('#pp-box [data-u]').forEach(function(b){
      var on = b.getAttribute('data-u') === pop.unit;
      b.classList.toggle('on', on); b.setAttribute('aria-pressed', on);
    });
    $('pp-total').innerHTML = !LISTS[pop.key].prices ? '' : ['mrp','sp','bp'].map(function(k){
      return '<div>Total ' + k.toUpperCase() + '<b>' + roundTotal(k, num($('pp-' + k).value) * m * q).toFixed(2) + '</b></div>';
    }).join('');
  }

  /* full pack, or 1, 2 ... pieces out of it */
  function drawPack(n, q, prices){
    var h = '';
    if (n > 1){
      var b = function(k, t, sub, on){ return '<button type="button" data-pp="pieces" data-n="' + k + '" class="' + (on ? 'on' : '') + '" aria-pressed="' + on + '">' + t + '<small>' + sub + '</small></button>'; };
      var rs = function(x){ return prices ? 'MRP ' + roundTotal('mrp', num($('pp-mrp').value) * x / n).toFixed(2) : ''; };
      h = '<div class="pp-l">This offer is ' + n + ' pieces. How many are you selling?</div><div class="pp-pcs">' + b(0, 'Full pack', prices ? rs(n) : n + ' pieces', !pop.loose);
      for (var i = 1; i < n && i <= 5; i++) h += b(i, i + (i === 1 ? ' piece' : ' pieces'), rs(i), pop.loose && q === i);
      h += '</div>';
    }
    if ($('pp-pack').innerHTML !== h) $('pp-pack').innerHTML = h;
  }
  /* manual entry: your products are listed under the name box */
  function drawSuggest(name){
    var h = '';
    if (pop.manual && pop.sugOpen){
      var f = name.toLowerCase();
      var hit = (dropdownCache.products || []).filter(function(p){ return p.name.toLowerCase().indexOf(f) > -1; });
      if (!(hit.length === 1 && hit[0].name === name))
        h = hit.slice(0, 40).map(function(p){ return '<button type="button" data-pp="sug" data-n="' + esc(p.name) + '">' + esc(p.name) + '<small>' + esc(p.detail) + '</small></button>'; }).join('') ||
          (name ? '<p>New product. Fill in the prices below.</p>' : '');
    }
    if ($('pp-sug').innerHTML !== h) $('pp-sug').innerHTML = h;
  }
  async function keepProduct(p){
    try {
      await DB.run('manual_products', p);
      await refreshDropdownCache();
      BL.prods = [];
      if (typeof loadManualProducts === 'function') loadManualProducts();
    } catch(e){ console.error('product-popup save product', e); alert('The product was added to this list, but could not be saved for next time.'); }
  }

  function closePopup(){ pop = null; var b = $('pp-back'); if (b) b.classList.remove('open'); }

  function savePopup(){
    if (!pop) return;
    var L = LISTS[pop.key], p = pop, err = '';
    var name = $('pp-name').value.trim(), qRaw = $('pp-qty').value.trim();
    if (!name) err = 'Enter the product name.';
    else if (!/^\d+(\.\d+)?$/.test(qRaw) || parseFloat(qRaw) < 1) err = 'Quantity must be 1 or more.';
    else if (L.prices){
      if ($('pp-mrp').value.trim() === '') err = 'Enter the MRP.';
      else if (['mrp','sp','bp'].some(function(k){ return num($('pp-' + k).value) < 0; })) err = 'Prices cannot be below 0.';
    }
    if (err){ $('pp-err').textContent = err; return; }

    var full = name, keep = p.manual && L.prices && $('pp-keepbox').checked && !findProduct(name);
    if (p.loose) name = LOOSE + name;
    var vals = { item_name: name, qty: parseFloat(qRaw) };
    if (L.prices){
      var M = num($('pp-mrp').value), S = num($('pp-sp').value), B = num($('pp-bp').value);
      if (keep) keepProduct({ item_name: full, mrp: M, sp: S, bp: B });
      vals.unit = p.unit;
      priceRow(vals, { mrp: M, sp: S, bp: B });
    }
    if (p.item) Object.assign(p.item, vals);
    else {
      /* the same product at the same price joins the row that is already there */
      var same = L.items().find(function(i){ return i.item_name === vals.item_name && (!L.prices ||
        ((i.unit || 's') === vals.unit && PRICES.every(function(k){ return Math.abs(baseOf(i)[k[0]] - vals[k[1]]) < 0.001; }))); });
      if (same){ same.qty = qtyOf(same.qty) + vals.qty; if (L.prices) priceRow(same); }
      else { if (L.isNew) vals.isNew = true; L.items().push(vals); }
    }
    if (p.item) ticked.delete(p.item);
    closePopup();
    L.render();
    if (p.queue.length) openPopup({ key: p.key, item: p.queue[0], queue: p.queue.slice(1), step: p.step + 1, total: p.total });
  }

  /* used by the Android back button */
  window.skaPopupBack = function(){ if (!pop) return false; closePopup(); return true; };

  function pick(key, name, extra){
    var ex = LISTS[key].items().find(function(i){ return i.item_name === name; });
    if (ex) return openPopup({ key: key, item: ex, fromSearch: true });
    var p = findProduct(name, extra);
    if (p) openPopup({ key: key, product: p });
  }

  /* ---------- search result -> popup ---------- */
  function clearSearch(inputId, listId){
    var i = $(inputId), l = $(listId);
    if (i) i.value = '';
    if (l) l.classList.remove('show');
  }
  wrap('selectProduct',        function(){ return function(n){ clearSearch('prod-search','prod-list'); pick('cart', n); }; });
  wrap('selectReqProduct',     function(){ return function(n){ clearSearch('req-prod','prod-list-req'); pick('req', n); }; });
  wrap('addProductToEditBill', function(){ return function(n){ clearSearch('edit-prod-search','edit-prod-list'); pick('edit', n); }; });
  wrap('blAddProd',            function(){ return function(n){
    clearSearch('bl-search'); var dd = $('bl-dd'); if (dd) dd.style.display = 'none';
    pick('bl', n, BL.prods);
  }; });

  /* ---------- row controls ---------- */
  /* Tick boxes are <button>s on purpose: the billing table finds its rows by counting <input>s */
  function tickBtn(key, idx){
    var it = LISTS[key].items()[idx], on = ticked.has(it);
    return el('<button type="button" class="pp-tick' + (on ? ' on' : '') + '" role="checkbox" aria-checked="' + on +
      '" aria-label="Select ' + esc(it.item_name) + '" data-ppr="tick" data-k="' + key + '" data-i="' + idx + '"></button>');
  }
  function stepper(key, idx, input){
    var s = el('<div class="pp-step"><button type="button" aria-label="Less" data-ppr="minus" data-k="' + key + '" data-i="' + idx +
      '">&minus;</button><button type="button" aria-label="More" data-ppr="plus" data-k="' + key + '" data-i="' + idx + '">+</button></div>');
    s.insertBefore(input, s.lastChild);
    return s;
  }
  function tappable(node, key, idx){
    node.classList.add('pp-name'); node.setAttribute('role','button'); node.setAttribute('tabindex','0');
    node.setAttribute('data-ppr','open'); node.setAttribute('data-k', key); node.setAttribute('data-i', idx);
  }
  /* Billing: "+ Manual entry" sits on the "Add Products" line */
  function manualUp(){
    var body = $('cart-body'), card = body && body.closest('.card'), h = card && card.querySelector('h3'); if (!h) return false;
    if (!h.querySelector('.pp-b-man')){
      var b = el('<button type="button" class="pp-b-man pp-up" data-ppr="manual" data-k="cart">+ Manual entry</button>');
      h.appendChild(b);
    }
    return true;
  }
  function barHtml(key){
    var n = LISTS[key].items().length, t = tickedIn(key).length, at = '" data-k="' + key + '"';
    return (n ? '<button type="button" class="pp-all" role="checkbox" aria-checked="' + (t === n) + '" data-ppr="all' + at + '><span class="pp-tick' + (t === n ? ' on' : '') + '"></span>All</button>' : '') +
      (t ? '<button type="button" class="pp-b-edit" data-ppr="editsel' + at + '>Edit (' + t + ')</button>' +
           '<button type="button" class="pp-b-del" data-ppr="delsel' + at + '>Remove (' + t + ')</button>' : '') +
      (key === 'cart' && manualUp() ? '' : '<button type="button" class="pp-b-man" data-ppr="manual' + at + '>+ Manual entry</button>');
  }
  function bar(key){ return el('<div class="pp-bar" data-bar="' + key + '">' + barHtml(key) + '</div>'); }

  /* Requirement table */
  function decorateTable(key, bodyId){
    var body = $(bodyId); if (!body) return;
    var items = LISTS[key].items(), wrapEl = body.closest('.table-wrap');
    var old = wrapEl.previousElementSibling;
    if (old && old.classList.contains('pp-bar')) old.innerHTML = barHtml(key);
    else wrapEl.parentNode.insertBefore(bar(key), wrapEl);
    Array.prototype.forEach.call(body.rows, function(tr, i){
      var it = items[i], cell = tr.cells[0], inp = tr.querySelector('input');
      if (!it || !inp || cell.querySelector('.pp-line')) return;
      var qtyCell = inp.closest('td');
      var line = el('<div class="pp-line"></div>'), txt = el('<div class="pp-txt"></div>');
      while (cell.firstChild) txt.appendChild(cell.firstChild);
      tappable(txt, key, i);
      line.appendChild(tickBtn(key, i)); line.appendChild(txt);
      cell.appendChild(line);
      cell.appendChild(stepper(key, i, inp));
      cell.classList.add('pp-cell');
      qtyCell.textContent = it.qty;
    });
  }

  /* Billing: numbered cards that fit the screen. The original cells stay in the row, hidden, because the older code reads them. */
  function decorateCart(){
    var body = $('cart-body'); if (!body) return;
    var table = body.closest('table'), wrapEl = body.closest('.table-wrap'), old = wrapEl.previousElementSibling;
    table.classList.add('pc-table');
    if (old && old.classList.contains('pp-bar')) old.innerHTML = barHtml('cart');
    else wrapEl.parentNode.insertBefore(bar('cart'), wrapEl);
    var cols = [['mrp','MRP'],['sp','SP'],['bp','BP']].filter(function(c){ return $('show-' + c[0]).checked; });
    if (!cart.length){ body.innerHTML = '<tr><td class="pc-cell pc-empty">No products added yet. Search above to add one.</td></tr>'; return; }
    Array.prototype.forEach.call(body.rows, function(tr, i){
      var it = cart[i]; if (!it || tr.querySelector('.pc-cell')) return;
      var n = isLoose(it.item_name) ? packSize(it.item_name) : 1;
      var row = function(label, q){ return '<div class="pc-r"><span>' + label + '</span>' + cols.map(function(c){ return '<b>' + (num(it[c[0]]) * q).toFixed(2) + '</b>'; }).join('') + '</div>'; };
      var pk = baseOf(it), one = n > 1 ? 1 : mult(it.unit);
      var priceLine = '<div class="pc-r"><span>' + (n > 1 ? 'Pack' : 'Price') + '</span>' + cols.map(function(c){ return '<b>' + (pk[c[0]] * one).toFixed(2) + '</b>'; }).join('') + '</div>';
      var td = document.createElement('td');
      td.className = 'pc-cell'; td.colSpan = 12;
      td.innerHTML = '<div class="pc-top"><span class="pc-no">' + (i + 1) + '</span><div class="pc-name">' + esc(baseName(it.item_name)) +
        '<div class="pc-tags"><span class="pc-qty">Qty ' + it.qty + '</span>' + (it.unit === 'p' ? '<span class="pc-half">P - Half price</span>' : '') +
        (n > 1 ? '<span class="pc-loose">' + (it.qty < n ? it.qty + ' of ' + n + ' pieces' : it.qty + ' loose pieces') + '</span>' : '') + '</div></div></div>' +
        '<div class="pc-grid c' + cols.length + '"><div class="pc-r pc-h"><span></span>' + cols.map(function(c){ return '<b class="pc-' + c[0] + '">' + c[1] + '</b>'; }).join('') + '</div>' +
        priceLine + row(n > 1 ? it.qty + (it.qty > 1 ? ' pcs' : ' pc') : 'Total', it.qty) + '</div>';
      var top = td.firstChild, del = tr.querySelector('.btn-danger');
      tappable(top.querySelector('.pc-name'), 'cart', i);
      top.insertBefore(tickBtn('cart', i), top.children[1]);
      if (del){ del.setAttribute('aria-label', 'Remove ' + it.item_name); del.classList.add('pc-del'); top.appendChild(del); }
      tr.appendChild(td);
    });
  }

  function r2(n){ return +num(n).toFixed(2); }
  function showPrices(info, it){ var d = info.querySelector('.item-name + div'); if (d) d.textContent = 'MRP: ' + r2(it.mrp) + ' | SP: ' + r2(it.sp) + ' | BP: ' + r2(it.bp); }
  function showBl(row, it){
    row.querySelectorAll('input').forEach(function(x){ var m = (x.getAttribute('onchange') || '').match(/'(qty|mrp|sp|bp)'/); if (m) x.value = m[1] === 'qty' ? it.qty : r2(it[m[1]]); });
  }

  /* Edit Bill window */
  function decorateEdit(){
    var box = $('edit-items-list'); if (!box) return;
    box.insertBefore(bar('edit'), box.firstChild);
    box.querySelectorAll('.edit-item-row').forEach(function(row, i){
      var it = editingItems[i], inp = row.querySelector('input'), info = row.firstElementChild;
      tappable(info, 'edit', i); showPrices(info, it);
      row.insertBefore(tickBtn('edit', i), info);
      row.insertBefore(stepper('edit', i, inp), row.querySelector('.remove-btn'));
      var sel = el('<select aria-label="Unit"><option value="s">S</option><option value="p">P</option></select>');
      sel.value = it.unit === 'p' ? 'p' : 's';
      if (isLoose(it.item_name)){ sel.disabled = true; sel.title = 'Loose pieces: tap the name to change'; }
      else if (it.unit !== 'p' && packSize(it.item_name) > 1 && custType('edit') === 'stockist'){ sel.disabled = true; sel.title = 'Offer pack: tap the name to choose pieces'; }
      sel.onchange = function(){
        var full = baseOf(it); it.unit = sel.value; priceRow(it, full);
        renderEditItemsList();
      };
      row.appendChild(sel);
      row.classList.add('pp-row');
    });
    var heads = document.querySelectorAll('#edit-bill-content h4');
    heads.forEach(function(h){ if (/Bill Items/.test(h.textContent)) h.textContent = '🛒 Bill Items (' + editingItems.length + ')'; });
  }

  /* Bill List edit window */
  function decorateBl(){
    var body = $('blx-modal-body'); if (!body || !BL.bill) return;
    var tot = body.querySelector('.blx-tot'), rows = body.querySelectorAll('.blx-item');
    var before = rows[0] || tot; if (!before) return;
    before.parentNode.insertBefore(bar('bl'), before);
    rows.forEach(function(row, i){
      var nameEl = row.querySelector('strong'), inp = row.querySelector('input');
      showBl(row, BL.items[i]);
      tappable(nameEl, 'bl', i);
      if (BL.items[i].unit === 'p') nameEl.appendChild(el('<span class="pp-half">P (½)</span>'));
      nameEl.parentNode.insertBefore(tickBtn('bl', i), nameEl);
      nameEl.parentNode.classList.add('pp-blhead');
      var cell = inp.parentNode;
      cell.appendChild(stepper('bl', i, inp));
      cell.style.gridColumn = '1 / -1';
      row.querySelector('.blx-grid').style.gridTemplateColumns = 'repeat(3,1fr)';
    });
  }

  function after(name, fn){
    wrap(name, function(orig){ return function(){
      var r = orig.apply(this, arguments);
      try { fn(); } catch(e){ console.error('product-popup', name, e); }
      return r;
    }; });
  }
  after('renderCart', function(){ decorateCart(); });
  after('renderReq',  function(){ decorateTable('req','req-body'); });
  after('renderEditItemsList', decorateEdit);
  after('blRenderModal', decorateBl);

  /* Tapping a button must not first blur a quantity box: that would redraw the row and lose the tap */
  document.addEventListener('mousedown', function(e){
    if (e.target.closest && e.target.closest('button[data-ppr]')) e.preventDefault();
  });
  document.addEventListener('keydown', function(e){
    if ((e.key === 'Enter' || e.key === ' ') && e.target.getAttribute && e.target.getAttribute('data-ppr') === 'open'){ e.preventDefault(); e.target.click(); }
  });
  /* A number typed but not yet committed is kept */
  function commitTyped(key){
    var a = document.activeElement, s = a && a.tagName === 'INPUT' ? a.closest('.pp-step') : null;
    var b = s ? s.querySelector('[data-ppr]') : null;
    if (!b || b.getAttribute('data-k') !== key) return;
    var it = LISTS[key].items()[+b.getAttribute('data-i')];
    if (it) it.qty = qtyOf(a.value);
    a.blur();   /* let the app's own change handler finish before we continue */
  }
  document.addEventListener('click', function(e){
    var t = e.target.closest ? e.target.closest('[data-ppr]') : null;
    if (!t) return;
    var act = t.getAttribute('data-ppr'), key = t.getAttribute('data-k'), L = LISTS[key];
    commitTyped(key);
    var items = L.items(), it = items[+t.getAttribute('data-i')];
    if (act === 'manual') openPopup({ key: key });
    else if (act === 'open'){ if (it) openPopup({ key: key, item: it }); }
    else if (act === 'plus' || act === 'minus'){ if (it){ it.qty = Math.max(1, qtyOf(it.qty) + (act === 'plus' ? 1 : -1)); if (L.prices) priceRow(it); L.render(); } }
    else if (act === 'tick'){ if (it){ if (ticked.has(it)) ticked.delete(it); else ticked.add(it); L.render(); } }
    else if (act === 'all'){
      var all = tickedIn(key).length === items.length;
      items.forEach(function(i){ if (all) ticked.delete(i); else ticked.add(i); });
      L.render();
    }
    else if (act === 'editsel'){
      var q = tickedIn(key);
      if (q.length) openPopup({ key: key, item: q[0], queue: q.slice(1), step: 1, total: q.length });
    }
    else if (act === 'delsel'){
      var n = tickedIn(key).length;
      if (n) skaAsk('Remove ' + n + ' selected product' + (n > 1 ? 's' : '') + '?', { ok:'Remove', kind:'del' }).then(function(yes){
        if (!yes) return;
        items = L.items();
        for (var i = items.length - 1; i >= 0; i--) if (ticked.has(items[i])) items.splice(i, 1);
        L.render();
      });
    }
  });

  /* Quantity or price typed straight into a row. Updated in place, so the next tap is not lost. */
  document.addEventListener('change', function(e){
    var t = e.target, box = t.closest && t.closest('.edit-item-row,.blx-item'); if (!box || t.tagName !== 'INPUT') return;
    var b = box.querySelector('[data-ppr="plus"]'); if (!b) return;
    var key = b.getAttribute('data-k'), it = LISTS[key].items()[+b.getAttribute('data-i')]; if (!it) return;
    var fld = (t.getAttribute('onchange') || '').match(/'(mrp|sp|bp)'/), full;
    if (fld){
      /* the app has already put the typed price in the row: put the old one aside to read the other exact prices */
      var old = Object.assign({}, it, { packBase: false });
      old[fld[1]] = num(t.defaultValue);
      full = it.packBase ? { mrp: num(it.baseMrp), sp: num(it.baseSp), bp: num(it.baseBp) } : baseOf(old);
      full[fld[1]] = r3(Math.max(0, num(t.value)) / share(it));
    }
    it.qty = qtyOf(it.qty);
    priceRow(it, full);
    if (key === 'bl'){ showBl(box, it); blTotals(); }
    else { t.value = it.qty; showPrices(box.querySelector('.pp-name'), it); }
  });

  /* ---------- keep S / P when an edited bill is saved ---------- */
  var saving = null;
  var origRun = DB.run;
  DB.run = function(table, item){
    if (saving && table === 'bill_items' && item && !DB.conn){
      var s = saving.shift();
      if (s && s.unit && s.item_name === item.item_name){
        var B = baseOf(s);
        item.unit = s.unit; item.baseMrp = B.mrp; item.baseSp = B.sp; item.baseBp = B.bp;
      }
    }
    return origRun.apply(this, arguments);
  };
  function keepUnits(name, key){
    wrap(name, function(orig){ return async function(){
      saving = LISTS[key].items().slice();
      try { return await orig.apply(this, arguments); } finally { saving = null; }
    }; });
  }
  keepUnits('saveEditedBill', 'edit');
  keepUnits('blSave', 'bl');
  wrap('openBLModal', function(orig){ return async function(){
    var r = await orig.apply(this, arguments);
    var rows = await DB.query('bill_items');
    BL.items.forEach(function(i){ var x = rows.find(function(y){ return y.id === i.id; }); if (x && x.unit){ i.unit = x.unit; PRICES.forEach(function(p){ i[p[1]] = x[p[1]]; }); } });
    blRenderModal();
    return r;
  }; });

  /* ---------- shared bill: "Gold Tulsi Drops - 2 of 3 pcs" instead of "Loose piece - ..." ---------- */
  function forShare(items){
    return (items || []).map(function(i){
      var n = isLoose(i.item_name) ? packSize(i.item_name) : 1;
      if (n < 2) return i;
      return Object.assign({}, i, { item_name: baseName(i.item_name) + ' - ' + (i.qty < n ? i.qty + ' of ' + n + ' pcs' : i.qty + ' loose pcs') });
    });
  }
  wrap('getBillText', function(orig){ return function(){
    var keep = csbi; csbi = forShare(keep);
    try { return orig.apply(this, arguments).replace(/(\S)- (\d+ (?:of \d+|loose) pcs)/g, '$1 - $2'); }
    finally { csbi = keep; }
  }; });
  wrap('shareViaPDF', function(orig){ return async function(){
    var keep = csbi, mine = forShare(keep); csbi = mine;
    try { return await orig.apply(this, arguments); }
    finally { if (csbi === mine) csbi = keep; }
  }; });

  /* ---------- look ---------- */
  var css = document.createElement('style');
  css.textContent = [
    '#pp-back{display:none;position:fixed;top:0;left:0;right:0;bottom:0;z-index:20000;background:rgba(15,23,42,.6);align-items:center;justify-content:center;padding:12px}',
    '#pp-back.open{display:flex}',
    '#pp-box{background:#fff;color:#1e293b;width:100%;max-width:440px;max-height:100%;overflow-y:auto;border-radius:16px;padding:18px}',
    '.pp-head{display:flex;justify-content:space-between;align-items:center;margin-bottom:6px}.pp-head h3{margin:0;font-size:1.1rem}',
    '.pp-x{border:0;background:none;font-size:1.8rem;line-height:1;width:44px;height:44px;color:#475569;cursor:pointer}',
    '#pp-note:empty,#pp-err:empty,#pp-info:empty,#pp-total:empty{display:none}',
    '#pp-note{background:#fffbeb;color:#92400e;padding:8px 10px;border-radius:8px;font-size:.85rem;margin:0 0 10px}',
    '#pp-err{color:#b91c1c;font-weight:600;font-size:.88rem;margin:10px 0 0}',
    '.pp-l{display:block;font-size:.8rem;font-weight:600;color:#475569;margin:0 0 4px}',
    '#pp-box input{width:100%;margin:0 0 12px;font-size:16px}',
    '.pp-3{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.pp-3>div{min-width:0}',
    '.pp-units{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:12px}',
    '.pp-units button{min-height:42px;border:1.5px solid #cbd5e1;border-radius:10px;background:#fff;color:#334155;font-weight:600;cursor:pointer}',
    '.pp-units button.on{border-color:#4f46e5;background:#eef2ff;color:#3730a3}',
    '#pp-info{display:flex;gap:16px;background:#f1f5f9;border-radius:10px;padding:10px 12px;margin-bottom:12px;font-size:.88rem}',
    '#pp-total{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;background:#f1f5f9;border-radius:10px;padding:10px;margin-top:12px;font-size:.75rem;color:#475569;text-align:center}',
    '#pp-total b{display:block;font-size:1rem;color:#1e293b}',
    '.pp-foot{display:flex;gap:10px;margin-top:14px}.pp-foot button{flex:1;min-height:48px;border:0;border-radius:12px;font-weight:700;font-size:1rem;cursor:pointer}',
    '.pp-cancel{background:#e2e8f0;color:#334155}.pp-save{background:#4f46e5;color:#fff}',
    '.pp-step{display:inline-flex;align-items:center;gap:4px}',
    '.pp-step button{flex:none;width:38px;height:38px;padding:0;border:0;border-radius:10px;background:#4f46e5;color:#fff;font-size:1.3rem;font-weight:700;line-height:1;cursor:pointer;touch-action:manipulation}',
    '.pp-step input{width:54px!important;height:38px;min-width:0;margin:0!important;padding:4px!important;text-align:center!important;font-weight:700}',
    '.pp-big{display:flex}.pp-big button{width:52px;height:48px}#pp-box .pp-big input{flex:1;width:auto!important;height:48px;font-size:1.15rem}',
    '.pp-bar{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:8px 0}',
    '.pp-bar>button{min-height:38px;padding:0 12px;border:1.5px solid #cbd5e1;border-radius:10px;background:#fff;color:#334155;font-weight:700;font-size:.85rem;cursor:pointer}',
    '.pp-bar:empty{display:none}h3 .pp-up{margin-left:auto;min-height:36px;padding:0 13px;border:1.5px solid #cbd5e1;border-radius:11px;background:#fff;color:#334155;font-weight:700;font-size:.82rem;white-space:nowrap;cursor:pointer}',
    '.pp-bar .pp-all{display:inline-flex;align-items:center;gap:8px}.pp-bar .pp-b-edit{border-color:#4f46e5;color:#3730a3}.pp-bar .pp-b-del{border-color:#dc2626;color:#b91c1c}.pp-bar .pp-b-man{margin-left:auto;border-style:dashed;border-color:#4f46e5;color:#3730a3}',
    '.pp-tick{flex:none;position:relative;display:inline-block;width:22px;height:22px;padding:0;border:2px solid #64748b;border-radius:6px;background:#fff;cursor:pointer}',
    'button.pp-tick::before{content:"";position:absolute;top:-10px;right:-10px;bottom:-10px;left:-10px}',
    '.pp-tick.on{background:#4f46e5;border-color:#4f46e5}',
    '.pp-tick.on::after{content:"";position:absolute;left:6px;top:1px;width:5px;height:11px;border:solid #fff;border-width:0 2.5px 2.5px 0;transform:rotate(45deg)}',
    '.pp-name{cursor:pointer;min-width:0}',
    '.pp-line{display:flex;align-items:center;gap:10px;margin-bottom:8px}.pp-txt{font-weight:600;padding:4px 0}',
    'td.pp-cell{min-width:185px;white-space:normal}.pp-cell .pp-step{margin-left:32px}',
    '.edit-item-row.pp-row{display:grid;grid-template-columns:auto auto 1fr auto;gap:10px;min-width:0!important}',
    '.pp-row>.pp-tick{grid-column:1;grid-row:1}.pp-row>.pp-name{grid-column:2/4;grid-row:1}.pp-row>.remove-btn{grid-column:4;grid-row:1;min-height:36px;min-width:36px}',
    '.pp-row>.pp-step{grid-column:1/3;grid-row:2}.pp-row>select{grid-column:3;grid-row:2;width:64px;margin:0}',
    '.pp-blhead{align-items:center;gap:10px}.pp-blhead .pp-name{flex:1}',
    /* popup */
    '#pp-box{padding-top:0}.pp-head{position:sticky;top:0;z-index:2;margin:0 -18px 14px;padding:8px 8px 8px 18px;background:linear-gradient(135deg,#4f46e5,#7c3aed);border-bottom:3px solid #fbbf24}.pp-head h3,.pp-head .pp-x{color:#fff!important}',
    '.pp-save{background:linear-gradient(135deg,#4f46e5,#7c3aed)}',
    '#pp-sug:empty,#pp-pack:empty{display:none}#pp-sug{max-height:190px;overflow-y:auto;margin:-6px 0 12px;border:1.5px solid #c7d2fe;border-radius:12px}',
    '#pp-sug button{display:block;width:100%;text-align:left;padding:10px 12px;border:0;border-bottom:1px solid #e2e8f0;background:#fff;color:#1e293b;font-weight:600;font-size:.9rem;cursor:pointer}#pp-sug button:last-child{border-bottom:0}',
    '#pp-sug small{display:block;margin-top:2px;color:#475569;font-weight:400;font-size:.78rem}#pp-sug p{margin:0;padding:10px 12px;color:#3730a3;font-size:.85rem}',
    '#pp-pack{background:#fffbeb;border:1.5px solid #fcd34d;border-radius:12px;padding:10px;margin-bottom:12px}#pp-pack .pp-l{color:#78350f;margin-bottom:8px}',
    '.pp-pcs{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.pp-pcs button{min-height:52px;padding:4px;border:1.5px solid #fcd34d;border-radius:10px;background:#fff;color:#78350f;font-weight:700;font-size:.88rem;cursor:pointer}.pp-pcs small{display:block;font-weight:500;font-size:.72rem}',
    '.pp-pcs button.on{background:#b45309;border-color:#b45309;color:#fff}.pp-each{margin:8px 0 0;font-size:.82rem;color:#78350f;font-weight:600}',
    '#pp-keep{display:flex;align-items:center;gap:10px;margin-top:12px;font-size:.85rem;color:#334155}#pp-box #pp-keepbox{flex:none;width:20px;height:20px;margin:0}',
    /* billing list */
    '#billing table.pc-table{min-width:0!important;border-collapse:collapse}#billing .pc-table thead,#cart-body>tr>td:not(.pc-cell){display:none!important}',
    '#cart-body>tr>td.pc-cell{padding:12px!important;white-space:normal!important;border-bottom:1px solid #e2e8f0;text-align:left}#cart-body>tr:last-child>td{border-bottom:0}',
    '#cart-body>tr:nth-child(odd)>td.pc-cell{background:#fff}#cart-body>tr:nth-child(even)>td.pc-cell{background:#f5f3ff}',
    '#cart-body>tr>td.pc-empty{text-align:center;color:#475569;padding:22px 12px!important;font-size:.88rem}',
    '.pc-top{display:flex;align-items:flex-start;gap:10px}.pc-top .pp-tick{margin-top:3px}.pc-no{flex:none;min-width:28px;height:28px;padding:0 6px;border-radius:9px;display:inline-flex;align-items:center;justify-content:center;background:linear-gradient(135deg,#4f46e5,#7c3aed);color:#fff;font-weight:800;font-size:.85rem}',
    '.pc-name{flex:1;font-size:.95rem;font-weight:700;color:#1e293b;line-height:1.35;overflow-wrap:anywhere}.pc-tags{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}.pc-tags span{padding:2px 10px;border-radius:99px;font-size:.75rem;font-weight:700}',
    '.pc-qty{background:#e0e7ff;color:#3730a3}.pc-half{background:#fef3c7;color:#92400e}.pc-loose{background:#ffedd5;color:#9a3412}',
    '.pc-top .pc-del{flex:none;width:34px!important;height:34px;min-height:0;padding:0!important;margin:0!important;border-radius:10px}',
    '.pc-grid{margin-top:10px;border:1px solid #ddd6fe;border-radius:12px;overflow:hidden;background:#fff}.pc-r{display:grid;grid-template-columns:58px repeat(3,1fr);align-items:center}.pc-grid.c2 .pc-r{grid-template-columns:58px 1fr 1fr}.pc-grid.c1 .pc-r{grid-template-columns:58px 1fr}.pc-grid.c0{display:none}',
    '.pc-r>*{padding:7px 8px;font-size:.84rem}.pc-r span{color:#475569;font-weight:600;font-size:.78rem}.pc-r b{text-align:right;font-weight:600;color:#1e293b;font-variant-numeric:tabular-nums}',
    '.pc-r.pc-h{background:#ede9fe}.pc-r.pc-h b{font-size:.75rem;font-weight:800}.pc-r.pc-h .pc-mrp{color:#3730a3}.pc-r.pc-h .pc-sp{color:#9a3412}.pc-r.pc-h .pc-bp{color:#166534}.pc-r:last-child{border-top:1px solid #ede9fe}.pc-r:last-child b{font-weight:800}',
    '.pp-half{background:#f59e0b;color:#fff;padding:2px 8px;border-radius:8px;font-size:.72rem;margin-left:6px}'
  ].join('\n');
  document.head.appendChild(css);

  buildPopup();
  renderCart(); renderReq();
})();
