/* bukber.js — Daftar belanja bukber, dibaca langsung dari spreadsheet "Menu bukber" (live).
   Dipasang di anggota dan admin. Tidak mengubah id/fungsi asli situs. */
(function () {
  'use strict';
  var D = document, W = window;
  var ID = '127NjS8TorTDxr-GzDZo1M33x_ay4yBy1C0SEre5bDNQ';
  var SHEET = 'Daftar Belanja';
  var LINK = 'https://docs.google.com/spreadsheets/d/' + ID + '/edit?usp=drivesdk';
  var POLL = 20000;
  var PARSED = null, SIG = '', n = 0, loading = false, lastErr = false, lastTime = 0, obsT = 0;

  /* ---------- util ---------- */
  function R(v) { v = Math.round(+v || 0); return (v < 0 ? '\u2212' : '') + 'Rp' + Math.abs(v).toLocaleString('id-ID'); }
  function qty(v) { return (+v || 0).toLocaleString('id-ID'); }
  function txt(c) {
    if (!c) return '';
    if (c.f != null) return String(c.f).trim();
    if (c.v == null) return '';
    return String(c.v).trim();
  }
  function toNum(c) {
    if (!c) return 0;
    if (typeof c.v === 'number') return c.v;
    var s = (c.f != null ? c.f : (c.v != null ? c.v : ''));
    if (typeof s === 'number') return s;
    s = String(s).replace(/\u00a0/g, ' ').replace(/[^0-9.,\-]/g, '');
    if (!s) return 0;
    if (/,\d{1,2}$/.test(s) && /\./.test(s)) s = s.replace(/\./g, '').replace(',', '.');
    else if (/^-?\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, '');
    else if (/^-?\d{1,3}(,\d{3})+$/.test(s)) s = s.replace(/,/g, '');
    else s = s.replace(',', '.');
    var x = parseFloat(s);
    return isFinite(x) ? x : 0;
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (m) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[m];
    });
  }
  function splitNames(s) {
    return String(s == null ? '' : s).split(/[,;&\n]+|\s+dan\s+/i).map(function (x) { return x.trim(); })
      .filter(function (x) { return x && x !== '-' && x !== '\u2014'; });
  }

  /* ---------- baca tabel spreadsheet (gviz) ---------- */
  function parse(rows) {
    var d = { outlets: [], extras: [], extraSub: 0, grand: 0, fund: 0, left: 0 };
    var cur = null, mode = '';
    (rows || []).forEach(function (r) {
      var cs = r.c || [];
      var b = txt(cs[1]), c = txt(cs[2]), f = txt(cs[5]);
      if (/grand total belanja/i.test(b)) { d.grand = toNum(cs[7]) || toNum(cs[6]); return; }
      if (/^total dana terkumpul/i.test(b)) { d.fund = toNum(cs[7]) || toNum(cs[6]); return; }
      if (/^sisa dana keseluruhan/i.test(b)) { d.left = toNum(cs[7]) || toNum(cs[6]); return; }
      if (/^sisa dana per anggota/i.test(b)) return;
      if (/^subtotal/i.test(b)) {
        if (/biaya|ongkir/i.test(b)) { d.extraSub = toNum(cs[7]) || toNum(cs[6]); mode = ''; }
        else if (cur) { cur.sub = toNum(cs[7]) || toNum(cs[6]); cur.qty = toNum(cs[4]); cur.subLabel = b; }
        return;
      }
      if (/^outlet\b/i.test(b)) {
        var m = b.match(/^outlet\s*(\d+)\s*[:\-\u2013.]?\s*(.*)$/i);
        cur = { no: m ? m[1] : '', name: m ? (m[2] || b) : b, items: [], sub: 0, qty: 0, subLabel: '' };
        d.outlets.push(cur); mode = 'outlet'; return;
      }
      if (/biaya tambahan/i.test(b) || /^biaya tambahan/i.test(c)) { mode = 'extra'; cur = null; return; }
      if (mode === 'outlet' && cur && /^\d+$/.test(b) && c) {
        cur.items.push({ no: b, menu: c, detail: txt(cs[3]), qty: toNum(cs[4]), who: f, price: toNum(cs[6]), sub: toNum(cs[7]) });
        return;
      }
      if (mode === 'extra' && /^\d+$/.test(b) && c) {
        d.extras.push({ no: b, name: c, detail: txt(cs[3]), val: toNum(cs[7]) || toNum(cs[6]) || toNum(cs[3]) });
      }
    });
    if (!d.grand) {
      d.outlets.forEach(function (o) { d.grand += o.sub; });
      d.grand += d.extraSub;
    }
    if (!d.fund && !d.left && d.grand) d.left = d.fund - d.grand;
    return d;
  }

  /* ---------- data kas (dana per anggota) dari kartu "Setoran per anggota" ---------- */
  function kasMembers() {
    var out = [];
    var ls = D.querySelectorAll('#mem li');
    for (var i = 0; i < ls.length; i++) {
      var b = ls[i].querySelector('.mt b') || ls[i].querySelector('b');
      var a = ls[i].querySelector('.amtn');
      if (!b) continue;
      out.push({ name: (b.textContent || '').trim(), fund: a ? toNum({ v: a.textContent }) : 0 });
    }
    return out;
  }

  /* ---------- html ---------- */
  function outletHTML(o) {
    var h = '<div class="bko"><div class="bko-h">' +
      (o.no ? '<span class="bko-tag">Outlet ' + esc(o.no) + '</span>' : '') +
      '<b class="bko-nm">' + esc(o.name) + '</b>' +
      (o.sub ? '<span class="bko-amt">' + R(o.sub) + '</span>' : '') +
      '</div><div class="bkr-h"><span>No</span><span>Menu / Varian</span><span>Qty</span><span>Pemesan</span><span>Harga satuan</span><span>Subtotal</span></div>';
    o.items.forEach(function (it) {
      h += '<div class="bkr">' +
        '<span class="bkc-no">' + esc(it.no) + '</span>' +
        '<span class="bkc-menu"><b>' + esc(it.menu) + '</b>' + (it.detail ? '<small>' + esc(it.detail) + '</small>' : '') + '</span>' +
        '<span class="bkc-qty">' + esc(qty(it.qty)) + '</span>' +
        '<span class="bkc-who">' + esc(it.who || '\u2014') + '</span>' +
        '<span class="bkc-price">' + R(it.price) + '</span>' +
        '<span class="bkc-sub">' + R(it.sub) + '</span>' +
        '<span class="bkc-m"><i>Qty <b>' + esc(qty(it.qty)) + '</b></i><i>' + esc(it.who || '\u2014') + '</i><i>@ ' + R(it.price) + '</i></span>' +
        '</div>';
    });
    if (o.sub || o.qty) {
      h += '<div class="bkr bkr-sub"><span class="bkc-no"></span>' +
        '<span class="bkc-menu"><b>' + esc(o.subLabel || ('Subtotal ' + o.name)) + '</b></span>' +
        '<span class="bkc-qty">' + esc(qty(o.qty)) + '</span><span class="bkc-who"></span><span class="bkc-price"></span>' +
        '<span class="bkc-sub">' + R(o.sub) + '</span>' +
        '<span class="bkc-m"><i>' + esc(qty(o.qty)) + ' porsi</i><i>' + R(o.sub) + '</i></span></div>';
    }
    return h + '</div>';
  }
  function extrasHTML(d) {
    var h = '<div class="bko bke"><div class="bko-h"><span class="bko-tag">Tambahan</span>' +
      '<b class="bko-nm">Ongkir &amp; biaya lainnya</b>' +
      (d.extraSub ? '<span class="bko-amt">' + R(d.extraSub) + '</span>' : '') + '</div>';
    if (!d.extras.length) h += '<div class="bke-r"><span class="bke-n">Belum ada baris ongkir atau biaya tambahan.</span></div>';
    d.extras.forEach(function (x) {
      /* Detail yang isinya hanya nominal (kolom D dipakai untuk mengisi ongkir) tidak perlu ditampilkan dua kali */
      var det = x.detail && !/^(rp\.?\s*)?[\d.,\s]+$/i.test(x.detail) ? x.detail : '';
      h += '<div class="bke-r"><span class="bke-n">' + esc(x.name) + (det ? ' <small>' + esc(det) + '</small>' : '') + '</span>' +
        '<b' + (x.val > 0 ? '' : ' class="mute"') + '>' + (x.val > 0 ? R(x.val) : 'Belum diisi') + '</b></div>';
    });
    return h + '</div>';
  }
  function summaryHTML(d) {
    var food = d.grand - d.extraSub, neg = d.left < 0;
    return '<div class="bksum"><h3>Ringkasan belanja</h3><div class="grid">' +
      '<div><small>Total belanja</small><b>' + R(d.grand) + '</b></div>' +
      '<div><small>Total dana terkumpul</small><b>' + R(d.fund) + '</b></div>' +
      '<div><small>Sisa dana keseluruhan</small><b class="' + (neg ? 'red' : 'grn') + '">' + R(d.left) + '</b></div>' +
      '</div>' +
      '<p class="mute bks-n">Total belanja = makanan ' + R(food) + ' + ongkir &amp; biaya lain ' + R(d.extraSub) + '.</p>' +
      '<h3>Sisa dana per anggota</h3>' +
      '<p class="mute bks-n">Dana anggota \u2212 pesanan anggota \u2212 bagian ongkir &amp; biaya lain (dibagi rata).</p>' +
      '<ul class="bkmem" id="bkml"><li class="mute">Menghitung\u2026</li></ul></div>';
  }

  function renderMembers() {
    var ul = D.getElementById('bkml');
    if (!ul || !PARSED) return;
    var mem = kasMembers();
    if (!mem.length) { ul.innerHTML = '<li class="mute">Menunggu data kas\u2026</li>'; return; }
    var idx = {}, spend = [];
    mem.forEach(function (m, i) { idx[m.name.toLowerCase()] = i; spend.push(0); });
    PARSED.outlets.forEach(function (o) {
      o.items.forEach(function (it) {
        var ns = splitNames(it.who);
        if (!ns.length) return;
        var each = it.sub / ns.length;
        ns.forEach(function (nm) {
          var k = nm.toLowerCase();
          if (!(k in idx)) { idx[k] = mem.length; mem.push({ name: nm, fund: 0 }); spend.push(0); }
          spend[idx[k]] += each;
        });
      });
    });
    var share = mem.length ? PARSED.extraSub / mem.length : 0;
    var h = '';
    mem.forEach(function (m, i) {
      var bel = spend[i] + share, left = m.fund - bel;
      h += '<li><div class="mt"><span class="av">' + esc((m.name.charAt(0) || '?').toUpperCase()) + '</span>' +
        '<div class="bk-ml"><b>' + esc(m.name) + '</b><small>Dana ' + R(m.fund) + ' \u00b7 belanja ' + R(bel) + '</small></div>' +
        '<span class="amtn ' + (left < 0 ? 'red' : 'grn') + '">' + R(left) + '</span></div></li>';
    });
    ul.innerHTML = h;
  }

  function stamp() {
    var e = D.getElementById('bkst');
    if (!e) return;
    if (lastErr) { e.textContent = 'Gagal memuat daftar belanja. Mencoba lagi\u2026 (ketuk untuk coba sekarang)'; return; }
    var t = new Date(lastTime), p = function (x) { return ('0' + x).slice(-2); };
    e.textContent = 'Diperbarui ' + p(t.getHours()) + ':' + p(t.getMinutes()) + ':' + p(t.getSeconds()) + ' \u00b7 otomatis mengikuti spreadsheet';
  }

  function render() {
    var box = D.getElementById('bkb');
    if (!box || !PARSED) return;
    var d = PARSED, h = '';
    d.outlets.forEach(function (o) { h += outletHTML(o); });
    if (!d.outlets.length) h += '<p class="mute">Belum ada daftar belanja di spreadsheet.</p>';
    h += extrasHTML(d) + summaryHTML(d);
    box.innerHTML = h;
    renderMembers();
  }

  /* ---------- muat data (JSONP gviz) ---------- */
  function fail() {
    lastErr = true;
    if (!PARSED) {
      var box = D.getElementById('bkb');
      if (box) box.innerHTML = '<p class="mute">Daftar belanja belum bisa dimuat. Periksa koneksi internet, lalu tunggu sebentar.</p>';
    }
    stamp();
  }
  function load() {
    if (loading) return;
    if (!D.getElementById('bk')) return;
    loading = true;
    var name = 'bkCb' + (++n), s = D.createElement('script'), done = false, to = 0;
    function end() {
      done = true; loading = false; clearTimeout(to);
      if (s.parentNode) s.parentNode.removeChild(s);
      try { delete W[name]; } catch (e) { W[name] = undefined; }
    }
    W[name] = function (resp) {
      if (done) return;
      end();
      var rows = resp && resp.table && resp.table.rows;
      if (!rows) { fail(); return; }
      lastErr = false; lastTime = Date.now();
      var sig = JSON.stringify(rows.map(function (r) { return (r.c || []).map(function (c) { return c ? c.v : null; }); }));
      if (sig !== SIG || !PARSED) {
        SIG = sig;
        try { PARSED = parse(rows); } catch (e) { fail(); return; }
        render();
      } else {
        renderMembers();
      }
      stamp();
    };
    to = setTimeout(function () { if (!done) { end(); fail(); } }, 12000);
    s.onerror = function () { if (!done) { end(); fail(); } };
    s.src = 'https://docs.google.com/spreadsheets/d/' + ID + '/gviz/tq?tqx=out:json;responseHandler:' + name +
      '&sheet=' + encodeURIComponent(SHEET) + '&cb=' + Date.now();
    D.body.appendChild(s);
  }

  /* ---------- buka bagian bukber ---------- */
  function opening() {
    var hp = W.matchMedia && W.matchMedia('(max-width:640px)').matches;
    var tab = D.querySelector('#hpb button[data-tab="bukber"]');
    if (hp && tab) { tab.click(); return; }
    var s = D.getElementById('bk');
    if (s) W.scrollTo({ top: Math.max(0, s.getBoundingClientRect().top + W.pageYOffset - 16), behavior: 'smooth' });
    load();
  }

  /* ---------- gaya ---------- */
  function style() {
    if (D.getElementById('bkcss')) return;
    var css = [
      '#bk{scroll-margin-top:72px}',
      '#bk h2{margin:0 0 2px}',
      '.bk .bkhd{display:flex;gap:10px 12px;align-items:flex-start;justify-content:space-between;flex-wrap:wrap;margin-bottom:14px}',
      '.bk .bkhd>div{min-width:0;flex:1 1 220px}',
      '.bk .bkopen{display:inline-flex;align-items:center;flex:none;font-size:13px;font-weight:500;line-height:20px;color:var(--acc);text-decoration:none;border:1px solid var(--line2);border-radius:8px;padding:7px 12px;min-height:36px;white-space:nowrap}',
      '.bk .bkopen:hover{background:var(--raised)}',
      '.bk .bko{border:1px solid var(--line);border-radius:12px;margin:0 0 12px;overflow:hidden}',
      '.bk .bko-h{display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:10px 12px;background:var(--raised)}',
      '.bk .bko-tag{flex:none;font-size:10.5px;line-height:14px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;color:var(--acc);background:color-mix(in srgb,var(--acc) 14%,transparent);padding:3px 7px;border-radius:6px}',
      '.bk .bko-nm{font-size:13.5px;line-height:19px;font-weight:600;min-width:0;overflow-wrap:anywhere}',
      '.bk .bko-amt{margin-left:auto;font:500 14px/20px "IBM Plex Mono",ui-monospace,monospace}',
      '.bk .bkr-h,.bk .bkr{display:grid;grid-template-columns:20px minmax(110px,1.6fr) 36px minmax(80px,1.15fr) 84px 92px;gap:4px 8px;align-items:start;padding:9px 12px}',
      '.bk .bkr-h{padding:7px 12px;border-top:1px solid var(--line);border-bottom:1px solid var(--line);color:var(--t3);font-size:10.5px;line-height:14px;font-weight:600;letter-spacing:.05em;text-transform:uppercase}',
      '.bk .bkr-h span:nth-child(3),.bk .bkr-h span:nth-child(5),.bk .bkr-h span:nth-child(6){text-align:right}',
      '.bk .bkr{border-top:1px solid var(--line);font-size:12.5px;line-height:18px}',
      '.bk .bkr-h+.bkr{border-top:0}',
      '.bk .bkc-no{color:var(--t3);font:400 12px/18px "IBM Plex Mono",ui-monospace,monospace}',
      '.bk .bkc-menu{min-width:0;overflow-wrap:anywhere}',
      '.bk .bkc-menu b{display:block;font-size:13.5px;line-height:19px;font-weight:500}',
      '.bk .bkc-menu small{display:block;color:var(--t3);font-size:11.5px;line-height:16px;margin-top:1px}',
      '.bk .bkc-qty,.bk .bkc-price,.bk .bkc-sub{text-align:right;font-family:"IBM Plex Mono",ui-monospace,monospace;font-variant-numeric:tabular-nums;white-space:nowrap}',
      '.bk .bkc-who{min-width:0;color:var(--t2);overflow-wrap:anywhere}',
      '.bk .bkc-sub{font-weight:500;color:var(--ink)}',
      '.bk .bkc-m{display:none}',
      '.bk .bkr-sub{background:color-mix(in srgb,var(--raised) 55%,transparent)}',
      '.bk .bkr-sub .bkc-menu b{font-weight:600}',
      '.bk .bke-r{display:flex;align-items:center;gap:12px;padding:10px 12px;border-top:1px solid var(--line);font-size:13px;line-height:19px}',
      '.bk .bke-n{min-width:0;flex:1;overflow-wrap:anywhere}',
      '.bk .bke-n small{color:var(--t3);font-size:11.5px}',
      '.bk .bke-r b{flex:none;font-family:"IBM Plex Mono",ui-monospace,monospace;font-weight:500;font-size:13px}',
      '.bk .bke-r b.mute{font-weight:400;font-size:12px}',
      '.bk .bksum{margin-top:16px}',
      '.bk .bksum h3{font-size:14px;line-height:20px;font-weight:600;margin:0 0 8px}',
      '.bk .bksum .grid{margin-bottom:8px}',
      '.bk .bksum .grid b{white-space:normal}',
      '.bk .bks-n{margin:0 0 14px;font-size:12px;line-height:17px}',
      '.bk .bkmem{margin:0}',
      '.bk .bkmem li{padding:10px 0}',
      '.bk .bk-ml{min-width:0}',
      '.bk .bkmem small{display:block;color:var(--t3);font-size:12px;line-height:17px}',
      '.bk .bkmem .amtn{flex:none;margin-left:auto}',
      '@media(max-width:640px){',
      '  .bk .bkr-h{display:none}',
      '  .bk .bkr{grid-template-columns:22px minmax(0,1fr) auto;grid-template-areas:"no menu sub" "meta meta meta";gap:4px 8px;padding:11px 12px;font-size:13px}',
      '  .bk .bkc-no{grid-area:no;padding-top:1px}',
      '  .bk .bkc-menu{grid-area:menu}',
      '  .bk .bkc-sub{grid-area:sub}',
      '  .bk .bkc-qty,.bk .bkc-who,.bk .bkc-price{display:none}',
      '  .bk .bkc-m{grid-area:meta;display:flex;flex-wrap:wrap;gap:2px 10px;color:var(--t2);font-size:12px;line-height:17px;padding-top:2px}',
      '  .bk .bkc-m i{font-style:normal}',
      '  .bk .bkc-m b{font-weight:500;color:var(--ink)}',
      '  .bk .bke-r{font-size:13.5px}',
      '  .bk .bkopen{min-height:44px}',
      '  .bk .bksum .grid b{font-size:13.5px}',
      '}'
    ].join('\n');
    var st = D.createElement('style');
    st.id = 'bkcss';
    st.textContent = css;
    D.head.appendChild(st);
  }

  /* ---------- pasang bagian + tombol ---------- */
  function init() {
    if (D.getElementById('bk')) return;
    var app = D.getElementById('app');
    if (!app) return;
    style();
    var sec = D.createElement('section');
    sec.className = 'card bk';
    sec.id = 'bk';
    sec.setAttribute('aria-label', 'Daftar belanja bukber');
    sec.style.gridColumn = '1 / -1';
    sec.innerHTML = '<div class="bkhd"><div><h2>Daftar belanja bukber</h2>' +
      '<p class="mute" id="bkst">Memuat daftar belanja\u2026</p></div>' +
      '<a class="bkopen" href="' + LINK + '" target="_blank" rel="noopener">Buka spreadsheet</a></div>' +
      '<div id="bkb"><p class="mute">Memuat daftar belanja bukber\u2026</p></div>';
    app.appendChild(sec);

    var host = D.querySelector('header .hr') || D.querySelector('header .hb') || D.querySelector('header');
    if (host && !D.getElementById('bkbtn')) {
      var b = D.createElement('button');
      b.id = 'bkbtn';
      b.type = 'button';
      b.textContent = 'Bukber';
      b.setAttribute('aria-label', 'Daftar belanja bukber');
      b.onclick = opening;
      host.insertBefore(b, host.firstChild);
    }
    var st = D.getElementById('bkst');
    if (st) st.addEventListener('click', function () { if (lastErr) load(); });

    if (W.MutationObserver) {
      var memEl = D.getElementById('mem');
      if (memEl) new MutationObserver(function () {
        clearTimeout(obsT);
        obsT = setTimeout(function () { try { renderMembers(); } catch (e) {} }, 120);
      }).observe(memEl, { childList: true, subtree: true });
    }
    W.addEventListener('pxa', function (e) { if (e && e.detail === 'bukber') load(); });
    var rf = D.getElementById('rf');
    if (rf) rf.addEventListener('click', function () { setTimeout(load, 300); });
    D.addEventListener('visibilitychange', function () { if (!D.hidden) load(); });
    setInterval(function () {
      if (D.hidden) return;
      var a = D.getElementById('app');
      if (a && a.hidden) return;
      load();
    }, POLL);
    load();
  }

  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', init);
  else init();
})();
