/* ==========================================================
   SKA_BIN_v1 - deleted things go to a recycle bin in Settings > Backup
   - Deleting needs the word DELETE and the picture code (dialogs.js).
   - Every deleted bill, customer, product or user is kept with the name of the login that deleted it.
   - Admin sees what everyone deleted on this device and can restore it or remove it for good.
     Other users see only their own deleted items; they ask the admin to restore.
   ========================================================== */
(function(){
  'use strict';
  if (!window.skaDelete || window.skaBin) return;
  var UBIN = 'ska_bin_users';   /* deleted logins hold a password hash, so they are never put in the backup file */
  var $ = function(i){ return document.getElementById(i); };
  function esc(s){ return String(s == null ? '' : s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;'); }
  function read(k, d){ try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch(e){ return d; } }
  function me(){ var u = null; try { u = JSON.parse(sessionStorage.getItem('currentUser') || localStorage.getItem('currentUser')); } catch(e){} return u || { username:'', name:'', user_type:'' }; }
  function isAdmin(){ return me().user_type === 'admin'; }
  function same(a, b){ return String(a) === String(b); }
  function low(s){ return String(s || '').trim().toLowerCase(); }
  function digits(s){ return String(s || '').replace(/\D/g, ''); }
  function wrapFlags(name, fn){ var o = window[name]; if (typeof o !== 'function') return; Object.keys(o).forEach(function(k){ fn[k] = o[k]; }); window[name] = fn; }

  function box(){ if (!Array.isArray(DB.data.recycle_bin)) DB.data.recycle_bin = []; return DB.data.recycle_bin; }
  function all(){ return box().concat(read(UBIN, [])).sort(function(a, b){ return a.at < b.at ? 1 : -1; }); }
  function mine(){ var u = me().username; return isAdmin() ? all() : all().filter(function(x){ return x.by === u; }); }
  function entry(type, title, sub, rows){
    var u = me();
    return { bin:'b' + Date.now() + Math.random().toString(36).slice(2, 7), type:type, title:title, sub:sub, by:u.username || 'admin', by_name:u.name || u.username || 'Admin', at:new Date().toISOString(), rows:rows };
  }
  /* Move the rows to the bin. On the phone all of it is saved in one step: either everything moved, or nothing changed. */
  async function moveOut(x){
    var tables = Object.keys(x.rows);
    if (DB.isCapacitor && DB.conn){
      box().push(x); localStorage.setItem('ska_db', JSON.stringify(DB.data));
      for (var i = 0; i < tables.length; i++) for (var j = 0; j < x.rows[tables[i]].length; j++) await DB.delete(tables[i], x.rows[tables[i]][j].id);
      return;
    }
    var keep = {}; tables.concat('recycle_bin').forEach(function(t){ keep[t] = DB.data[t]; });
    DB.data.recycle_bin = box().concat([x]);
    tables.forEach(function(t){ var ids = new Set(x.rows[t].map(function(r){ return String(r.id); })); DB.data[t] = (DB.data[t] || []).filter(function(r){ return !ids.has(String(r.id)); }); });
    try { localStorage.setItem('ska_db', JSON.stringify(DB.data)); }
    catch(e){ Object.assign(DB.data, keep); throw new Error('The phone storage for this app is full. Nothing was deleted.'); }
  }
  function saveBox(list){ var old = DB.data.recycle_bin; DB.data.recycle_bin = list; try { localStorage.setItem('ska_db', JSON.stringify(DB.data)); } catch(e){ DB.data.recycle_bin = old; throw e; } }
  function dropEntry(x){
    if (x.type === 'user') localStorage.setItem(UBIN, JSON.stringify(read(UBIN, []).filter(function(y){ return y.bin !== x.bin; })));
    else saveBox(box().filter(function(y){ return y.bin !== x.bin; }));
  }
  async function refreshAll(){
    try { await refreshDropdownCache(); } catch(e){}
    ['loadHistoryCustomers', 'loadManualProducts', 'loadUsersList'].forEach(function(f){ try { if (window[f]) window[f](); } catch(e){} });
    try { if ($('customer-mgmt-view').style.display === 'block') renderCustomerManagement(); } catch(e){}
    try { if (typeof blRender === 'function') blRender(); else if (window.blLoad) window.blLoad(); } catch(e){}
    draw();
  }
  var NOTE = 'It goes to the recycle bin in Settings > Backup.';
  function fail(e){ console.error('bin', e); alert('❌ Not deleted\n\n' + (e && e.message || e)); }
  function money(n){ return (parseFloat(n) || 0).toFixed(2); }

  /* ---------- the five delete buttons ---------- */
  wrapFlags('deleteBill', async function(id, name, mobile){
    var b = (await DB.query('bills')).find(function(x){ return same(x.id, id); }); if (!b) return alert('❌ Bill not found');
    var no = getBillNum(b);
    if (!await skaDelete({ title:'Delete bill ' + no + '?', msg:'👤 Customer: ' + (b.cust_name || '-') + '\nMRP: Rs. ' + money(b.total_mrp) + '\nBP: ' + money(b.total_bp) + '\n\n' + NOTE })) return;
    try {
      var items = (await DB.query('bill_items')).filter(function(i){ return same(i.bill_id, id); });
      await moveOut(entry('bill', no, (b.cust_name || '') + ' | ' + items.length + ' items | MRP ' + money(b.total_mrp) + ' | BP ' + money(b.total_bp), { bills:[b], bill_items:items }));
      alert('✅ Bill deleted\n\n' + no + ' is in the recycle bin.');
      showCustomerHistory(name, mobile); await refreshAll();
    } catch(e){ fail(e); }
  });
  wrapFlags('deleteCustomer', async function(id, name){
    var c = (await DB.query('customers')).find(function(x){ return same(x.id, id); }); if (!c) return alert('❌ Customer not found');
    var bills = (await DB.query('bills')).filter(function(b){ return same(b.customer_id, id); }), ids = new Set(bills.map(function(b){ return String(b.id); }));
    if (!await skaDelete({ title:'Delete customer ' + c.name + '?', msg:(bills.length ? 'Bills deleted too: ' + bills.length + '\n\n' : '') + NOTE.replace('It goes', 'All of it goes') })) return;
    try {
      var items = (await DB.query('bill_items')).filter(function(i){ return ids.has(String(i.bill_id)); });
      await moveOut(entry('customer', c.name, (c.mobile || 'No mobile') + ' | ' + bills.length + ' bills', { customers:[c], bills:bills, bill_items:items }));
      alert('✅ Customer deleted\n\n' + c.name + (bills.length ? ' and ' + bills.length + ' bill(s) are' : ' is') + ' in the recycle bin.');
      await refreshAll();
    } catch(e){ fail(e); }
  });
  wrapFlags('deleteManualProduct', async function(id, name){
    var p = (await DB.query('manual_products')).find(function(x){ return same(x.id, id); }); if (!p) return;
    if (!await skaDelete({ title:'Delete product?', msg:p.item_name + '\n\n' + NOTE })) return;
    try { await moveOut(entry('product', p.item_name, 'MRP ' + p.mrp + ' | SP ' + p.sp + ' | BP ' + p.bp, { manual_products:[p] })); alert('✅ Product deleted\n\nIt is in the recycle bin.'); await refreshAll(); } catch(e){ fail(e); }
  });
  wrapFlags('clearProducts', async function(){
    var p = (await DB.query('products')).slice(); if (!p.length) return alert('ℹ️ Nothing to clear\n\nThere are no PDF / Excel products.');
    if (!await skaDelete({ title:'Clear PDF / Excel products?', msg:'Products: ' + p.length + '\n\nManual products are not touched. ' + NOTE.replace('It goes', 'The list goes'), ok:'Clear' })) return;
    try { await moveOut(entry('list', 'PDF / Excel product list', p.length + ' products', { products:p })); var s = $('upload-status'); if (s) s.innerText = 'PDF products cleared.'; await refreshAll(); } catch(e){ fail(e); }
  });
  wrapFlags('deleteUser', async function(id){
    if (!isAdmin()) return;
    var u = read('ska_users', []).find(function(x){ return same(x.id, id); }); if (!u) return;
    if (!await skaDelete({ title:'Delete user ' + u.username + '?', msg:'Name: ' + (u.name || '-') + '\nShop: ' + (u.shop_name || '-') + '\n\nThis user can no longer log in. Bills are kept. ' + NOTE })) return;
    try {
      localStorage.setItem(UBIN, JSON.stringify(read(UBIN, []).concat([entry('user', u.username, (u.name || '') + ' | ' + String(u.user_type || '').toUpperCase(), { users:[u] })])));
      localStorage.setItem('ska_users', JSON.stringify(read('ska_users', []).filter(function(x){ return !same(x.id, id); })));
      alert('✅ User deleted\n\n' + u.username + ' is in the recycle bin.'); await refreshAll();
    } catch(e){ fail(e); }
  });

  /* ---------- restore (admin) ---------- */
  function nextNumber(no, bills){
    var m = String(no).match(/^(.*?)(\d+)$/); if (!m) return no + '-R';
    var max = 0; bills.forEach(function(b){ var k = String(b.bill_number || '').match(/^(.*?)(\d+)$/); if (k && k[1].toLowerCase() === m[1].toLowerCase()) max = Math.max(max, +k[2]); });
    return m[1] + String(max + 1).padStart(m[2].length, '0');
  }
  async function put(table, rows){
    if (DB.isCapacitor && DB.conn) for (var i = 0; i < rows.length; i++) await DB.run(table, rows[i]);
    else DB.data[table] = (DB.data[table] || []).concat(rows);
  }
  async function restore(x){
    var R = x.rows, said = [];
    if (x.type === 'user'){
      var list = read('ska_users', []), u = R.users[0];
      if (list.some(function(y){ return low(y.username) === low(u.username); })) return alert('⚠️ Username is in use\n\nAnother user is now called ' + u.username + '. Rename or delete that user first.');
      localStorage.setItem('ska_users', JSON.stringify(list.concat([u]))); dropEntry(x);
    } else {
      var keep = Object.assign({}, DB.data);
      try {
        var have = {}; for (var t in R) have[t] = (await DB.query(t)).slice();
        var free = function(t){ var ids = new Set(have[t].map(function(r){ return String(r.id); })); return R[t].filter(function(r){ return !ids.has(String(r.id)); }).map(function(r){ return Object.assign({}, r); }); };
        if (x.type === 'product' || x.type === 'list'){
          var tb = x.type === 'list' ? 'products' : 'manual_products', names = new Set(have[tb].map(function(p){ return low(p.item_name); }));
          var add = free(tb).filter(function(p){ return !names.has(low(p.item_name)); });
          if (!add.length) return alert('ℹ️ Already there\n\nThe same product name is in your list now.');
          if (add.length < R[tb].length) said.push((R[tb].length - add.length) + ' products were already in the list.');
          await put(tb, add);
        } else {
          var cust = await DB.query('customers'), bills = free('bills'), items = free('bill_items');
          var c = R.customers ? R.customers[0] : { id:R.bills[0].customer_id, name:R.bills[0].cust_name, mobile:R.bills[0].cust_mobile || '', customer_type:R.bills[0].customer_type };
          /* the bill goes back to its own customer; if the customer was added again meanwhile, to that one */
          var now = cust.find(function(y){ return same(y.id, c.id); }) || cust.find(function(y){ return low(y.name) === low(c.name) && digits(y.mobile) === digits(c.mobile); });
          if (!now && c.name){ if (c.id == null) c.id = Date.now() * 1000; await put('customers', [Object.assign({}, c)]); now = c; }
          var live = have.bills.slice();
          bills.forEach(function(b){
            if (now) b.customer_id = now.id;
            if (live.some(function(y){ return String(y.bill_number) === String(b.bill_number); })){ var old = b.bill_number; b.bill_number = nextNumber(old, live); said.push('Bill number ' + old + ' is used by a newer bill, so the restored bill is now ' + b.bill_number + '.'); }
            live.push(b);
          });
          await put('bills', bills); await put('bill_items', items);
          if (!bills.length && R.bills.length) said.push('The bill was already back in the app.');
        }
        dropEntry(x);
      } catch(e){ Object.keys(keep).forEach(function(k){ DB.data[k] = keep[k]; }); console.error('restore', e); return alert('❌ Not restored\n\n' + (e.message || e)); }
    }
    alert('✅ Restored\n\n' + x.title + (x.by !== 'admin' ? ' is back for ' + x.by_name + '.' : ' is back.') + (said.length ? '\n' + said.join('\n') : ''));
    await refreshAll();
  }

  /* ---------- the list in Settings > Backup ---------- */
  var KIND = { bill:['Bill', '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9.500 8h5M9.500 12h5"/>'], customer:['Customer', '<circle cx="12" cy="8" r="4"/><path d="M4.500 20.500c1-4 4-5.500 7.500-5.500s6.500 1.500 7.500 5.500"/>'],
    product:['Product', '<path d="M12 3l8 4.500v9L12 21l-8-4.500v-9z"/><path d="M4 7.500l8 4.500 8-4.500M12 12v9"/>'], list:['Product list', '<path d="M9 6.500h11M9 12h11M9 17.500h11M4.500 6.500h.01M4.500 12h.01M4.500 17.500h.01"/>'], user:['User', '<circle cx="8" cy="15.500" r="4"/><path d="M11 12.500L19.500 4M16 7.500l3 3"/>'] };
  function icon(p){ return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + '</svg>'; }
  var who = '*', most = 20;
  function draw(){
    var panel = $('panel-backup'); if (!panel) return;
    var c = $('ska-bin');
    if (!c){
      c = document.createElement('div'); c.id = 'ska-bin'; c.className = 'card'; panel.appendChild(c);
      c.addEventListener('click', tap); c.addEventListener('change', function(e){ if (e.target.id === 'bin-who'){ who = e.target.value; most = 20; draw(); } });
    }
    var list = mine(), admin = isAdmin(), users = {};
    list.forEach(function(x){ users[x.by] = x.by_name; });
    if (who !== '*' && !users[who]) who = '*';
    var seen = who === '*' ? list : list.filter(function(x){ return x.by === who; }), names = Object.keys(users);
    c.innerHTML = '<h3><span class="icon">' + icon('<path d="M4.500 7h15M9.500 7V4.500h5V7M6.500 7l1 13h9l1-13M10 11v5.500M14 11v5.500"/>') + '</span> Recycle bin' + (list.length ? ' (' + list.length + ')' : '') + '</h3>' +
      (admin && names.length > 1 ? '<select id="bin-who" aria-label="Show deleted items of"><option value="*">All users</option>' + names.map(function(n){ return '<option value="' + esc(n) + '"' + (n === who ? ' selected' : '') + '>' + esc(users[n]) + ' (' + esc(n) + ')</option>'; }).join('') + '</select>' : '') +
      (!seen.length ? '<div class="bin-none">The recycle bin is empty.<br>Deleted bills, customers and products come here.</div>' : seen.slice(0, most).map(function(x){
        var k = KIND[x.type] || KIND.bill;
        return '<div class="bin-row"><div class="bin-h"><span class="bin-i">' + icon(k[1]) + '</span><div><strong>' + esc(x.title) + '</strong><small>' + k[0] + (x.sub ? ' | ' + esc(x.sub) : '') + '</small></div></div>' +
          '<div class="bin-by">Deleted by <b>' + esc(x.by_name) + '</b>, ' + esc(new Date(x.at).toLocaleString([], { dateStyle:'medium', timeStyle:'short' })) + '</div>' +
          (admin ? '<div class="bin-b"><button type="button" class="btn bin-back" data-b="' + esc(x.bin) + '" data-a="back">Restore</button><button type="button" class="btn btn-danger" data-b="' + esc(x.bin) + '" data-a="gone">Delete forever</button></div>' : '') + '</div>';
      }).join('')) +
      (seen.length > most ? '<button type="button" class="btn btn-share" data-a="more">Show more</button>' : '') +
      (admin && seen.length > 1 ? '<button type="button" class="btn btn-danger" data-a="empty">Empty bin (' + seen.length + ')</button>' : '') +
      (!admin && seen.length ? '<div class="bin-none">To get something back, ask the admin to log in on this device and restore it.</div>' : '');
  }
  async function tap(e){
    var b = e.target.closest('[data-a]'); if (!b) return;
    var a = b.getAttribute('data-a'), x = all().find(function(y){ return y.bin === b.getAttribute('data-b'); });
    if (a === 'more'){ most += 20; return draw(); }
    if (!isAdmin()) return;
    if (a === 'back' && x){ if (await skaAsk('Restore ' + x.title + '?\n\nDeleted by: ' + x.by_name + '\n\nIt goes back to where it was.', { ok:'Restore' })) await restore(x); }
    else if (a === 'gone' && x){ if (await skaDelete({ title:'Delete ' + x.title + ' forever?', msg:'This cannot be undone.', ok:'Delete forever' })){ dropEntry(x); draw(); } }
    else if (a === 'empty'){
      var out = who === '*' ? all() : all().filter(function(y){ return y.by === who; });
      if (await skaDelete({ title:'Empty the recycle bin?', msg:'Items: ' + out.length + '\n\nThey are removed for good. This cannot be undone.', ok:'Empty bin' })){
        var ids = new Set(out.map(function(y){ return y.bin; }));
        saveBox(box().filter(function(y){ return !ids.has(y.bin); })); localStorage.setItem(UBIN, JSON.stringify(read(UBIN, []).filter(function(y){ return !ids.has(y.bin); }))); draw();
      }
    }
  }

  /* A backup file also holds the bin (not deleted logins). Importing adds what is not here yet. */
  function hookImport(){
    var orig = window.importData; if (typeof orig !== 'function' || orig.__skaBin) return;
    var w = async function(e){
      var f = e && e.target && e.target.files && e.target.files[0], r = await orig.apply(this, arguments);
      try {
        var s = $('backup-status');
        if (f && s && /^\s*✅/.test(s.innerText)){
          var bin = JSON.parse(await f.text()).recycle_bin, ids = new Set(box().map(function(x){ return x.bin; }));
          var add = Array.isArray(bin) ? bin.filter(function(x){ return x && x.bin && x.rows && KIND[x.type] && x.type !== 'user' && !ids.has(x.bin); }) : [];
          if (add.length) saveBox(box().concat(add));
        }
      } catch(x){ console.error('bin import', x); }
      draw(); return r;
    };
    Object.keys(orig).forEach(function(k){ w[k] = orig[k]; }); w.__skaBin = true; window.importData = w;
  }
  hookImport();

  var prevApply = window.applyUserSettings;
  if (typeof prevApply === 'function') wrapFlags('applyUserSettings', function(){ var r = prevApply.apply(this, arguments); who = '*'; draw(); return r; });
  window.skaBin = { list:all, draw:draw };
  document.addEventListener('DOMContentLoaded', draw); window.addEventListener('load', draw);

  var st = document.createElement('style');
  st.textContent = `
#ska-bin .icon svg{width:20px;height:20px}#ska-bin #bin-who{width:100%;margin-bottom:10px}
.bin-row,.bin-none{background:#fff var(--art-full,none) center top/170px;color:#1c2521;border-radius:16px;padding:13px;margin-bottom:10px}
.bin-none{text-align:center;font-size:.9rem;line-height:1.5;color:#46524c}
.bin-h{display:flex;align-items:center;gap:11px}.bin-h>div{min-width:0}.bin-h strong{display:block;font:700 1.02rem SkaHead,system-ui,sans-serif;color:var(--t-d,#0c3524);overflow-wrap:anywhere}.bin-h small{display:block;font-size:.8rem;color:#46524c;line-height:1.4;overflow-wrap:anywhere}
.bin-i{flex:none;width:42px;height:42px;border-radius:13px;display:flex;align-items:center;justify-content:center;background:var(--t-a,#f6bd3b);color:var(--t-d,#0c3524)}.bin-i svg{width:22px;height:22px}
.bin-by{margin:10px 0;padding:8px 11px;border-radius:11px;background:var(--t-s,#e3f3e9);font-size:.82rem;color:#1c2521}
.bin-row .bin-by:last-child{margin-bottom:0}
.bin-b{display:grid;grid-template-columns:1fr 1fr;gap:8px}.bin-b .btn{width:100%!important;margin:0!important;min-height:44px!important;padding:8px 4px!important;font-size:.88rem!important}
html[data-ska][data-ska] #ska-bin .bin-back{background:#17693f!important;color:#fff!important}`;
  (document.head || document.documentElement).appendChild(st);
})();
