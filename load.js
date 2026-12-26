/* load.js — mengatur skeleton saat memuat & spinner tombol Catat setoran (admin) */
(function () {
  'use strict';
  var D = document;
  var sk = D.getElementById('skl');
  var done = false, obs = null;

  function ready() {
    var app = D.getElementById('app');
    if (app && !app.hidden) return true;
    var g = D.getElementById('gate');
    if (g && !g.hidden) return true;
    var nm = D.getElementById('nm');
    if (nm && !nm.hidden) return true;
    var st = D.getElementById('st');
    if (st && /\bbad\b/.test(st.className)) return true;
    return false;
  }
  function hide() {
    if (done) return;
    done = true;
    if (obs) { obs.disconnect(); obs = null; }
    D.documentElement.classList.remove('sk-on');
    if (!sk) return;
    sk.classList.add('off');
    setTimeout(function () {
      sk.classList.add('fin');
      if (sk.parentNode) sk.parentNode.removeChild(sk);
      sk = null;
    }, 320);
  }
  if (sk) {
    D.documentElement.classList.add('sk-on');
    if (ready()) hide();
    else if (window.MutationObserver) {
      obs = new MutationObserver(function () { if (!done && ready()) hide(); });
      ['app', 'gate', 'nm', 'st'].forEach(function (id) {
        var e = D.getElementById(id);
        if (e) obs.observe(e, { attributes: true, attributeFilter: ['hidden', 'class', 'style'] });
      });
    } else {
      setTimeout(function () { if (!done) hide(); }, 4000);
    }
  }

  /* spinner langsung pada tombol "Catat setoran" di admin */
  var go = D.getElementById('go');
  if (go && typeof go.onclick === 'function') {
    var orig = go.onclick;
    go.onclick = function (e) {
      if (go.disabled || go.classList.contains('sp')) return orig.call(this, e);
      go.classList.add('sp');
      go.setAttribute('aria-busy', 'true');
      var r;
      try { r = orig.call(this, e); }
      catch (err) { go.classList.remove('sp'); go.removeAttribute('aria-busy'); throw err; }
      function fin() { go.classList.remove('sp'); go.removeAttribute('aria-busy'); }
      if (r && typeof r.then === 'function') r.then(fin, fin); else fin();
      return r;
    };
  }
})();
