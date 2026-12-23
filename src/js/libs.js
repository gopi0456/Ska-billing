/* ==========================================================
   SKA_LIBS_v1 - PDF and Excel tools from the internet, loaded only after the app is open.
   Before, the app waited for these four files on every opening.
   Must load after all other scripts.
   ========================================================== */
(function(){
  'use strict';
  var C = 'https://cdnjs.cloudflare.com/ajax/libs/', got = {};
  var SETS = {
    invoice: [C + 'jspdf/2.5.1/jspdf.umd.min.js', C + 'jspdf-autotable/3.8.2/jspdf.plugin.autotable.min.js'],
    pdf: [C + 'pdf.js/3.11.174/pdf.min.js'],
    excel: [C + 'xlsx/0.18.5/xlsx.full.min.js']
  };
  var READY = {
    invoice: function(){ return window.jspdf && window.jspdf.jsPDF && window.jspdf.jsPDF.API.autoTable; },
    pdf: function(){ return window.pdfjsLib; },
    excel: function(){ return window.XLSX; }
  };
  function add(url){
    return new Promise(function(ok, no){
      var s = document.createElement('script'); s.src = url; s.onload = ok;
      s.onerror = function(){ s.remove(); no(new Error('No internet. Connect to the internet once and try again.')); };
      document.head.appendChild(s);
    });
  }
  function need(set){
    if (READY[set]()) return Promise.resolve();
    if (!got[set]) got[set] = SETS[set].reduce(function(p, u){ return p.then(function(){ return add(u); }); }, Promise.resolve())
      .then(function(){ if (set === 'invoice') invoiceText(); }, function(e){ got[set] = null; throw e; });
    return got[set];
  }
  /* shop name and bill comment on the PDF: the same two steps users.js does, repeated here because the tool now arrives later */
  function invoiceText(){
    try {
      if (window.jspdf && window.jspdf.jsPDF && !window.jspdf.jsPDF.__skaTextPatched){
        var proto = window.jspdf.jsPDF.prototype;
        var _origText = proto.text;
        proto.text = function(){
          var u = curUser();
          if (u && typeof arguments[0] === 'string'){
            if (arguments[0] === 'SK AAYURVEDA') arguments[0] = u.shop_name || arguments[0];
            else if (arguments[0] === 'KEVA SUPER STOCK POINT') arguments[0] = u.subtitle || arguments[0];
          }
          return _origText.apply(this, arguments);
        };
        window.jspdf.jsPDF.__skaTextPatched = true;
      }
    } catch(e){}
    try {
      if (window.jspdf && window.jspdf.jsPDF && !window.jspdf.jsPDF.__skaCommentText){
        var proto = window.jspdf.jsPDF.prototype;
        var cur = proto.text;
        proto.text = function(txt, x, y, opts){
          if (txt === 'Thank you for your business!'){
            try {
              if (typeof csbill !== 'undefined' && csbill && csbill.comments){
                cur.call(this, 'Note: ' + String(csbill.comments).substring(0, 90), 105, (y || 0) - 6, {align:'center'});
              }
            } catch(e){}
          }
          return cur.call(this, txt, x, y, opts);
        };
        window.jspdf.jsPDF.__skaCommentText = true;
      }
    } catch(e){}
  }

  function wrap(name, set, fail){
    var o = window[name]; if (typeof o !== 'function') return;
    var w = async function(){
      try { await need(set); } catch(e){ if (fail) return alert('❌ ' + e.message); throw e; }
      return o.apply(this, arguments);
    };
    Object.keys(o).forEach(function(k){ w[k] = o[k]; });
    window[name] = w;
  }
  wrap('shareViaPDF', 'invoice', true);
  wrap('parsePDF', 'pdf');
  wrap('parseExcel', 'excel');
  /* fetch the invoice tool quietly once the app has settled, so the first PDF is quick */
  window.addEventListener('load', function(){
    var go = function(){ if (navigator.onLine !== false) need('invoice').catch(function(){}); };
    requestAnimationFrame(function(){ setTimeout(function(){ (window.requestIdleCallback || setTimeout)(go); }, 6000); });
  });
})();
