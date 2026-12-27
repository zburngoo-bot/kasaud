/* hp.js — mode aplikasi HP (Android) untuk Kas SI AUD
   Taruh di root website, muat SETELAH app.js:
   <script src="hp.js"></script>

   Yang dilakukan file ini:
   - menyiapkan viewport aman (poni/notch) + warna bilah Android
   - header lengket di atas (seperti app bar)
   - bar aksi lengket di bawah (Ringkasan / Catat / Riwayat / Segarkan)
   - tabel riwayat harian diubah jadi kartu berlabel per anggota
   - riwayat input admin bisa dilipat
   - target sentuh minimal 44px, input tidak bikin layar zoom
   Semua id dan fungsi asli tidak disentuh. */
(function () {
  'use strict';
  var D = document, root = D.documentElement, W = window;
  var isHP = W.matchMedia && matchMedia('(max-width:640px)').matches;
  root.classList.add('hp');

  /* ---------- 1. viewport & bilah Android ---------- */
  var vp = D.querySelector('meta[name=viewport]');
  if (vp && vp.content.indexOf('viewport-fit') < 0) {
    vp.setAttribute('content', 'width=device-width,initial-scale=1,viewport-fit=cover');
  }
  function syncTheme() {
    var light = root.classList.contains('lt');
    var c = light ? '#FBF1E1' : '#141A2A';
    var m = D.querySelector('meta[name=theme-color]');
    if (!m) {
      m = D.createElement('meta');
      m.name = 'theme-color';
      D.head.appendChild(m);
    }
    m.setAttribute('content', c);
  }
  syncTheme();

  /* ---------- 2. CSS mode HP ---------- */
  var css = [
    "html{-webkit-text-size-adjust:100%}",
    "button,.hp-b button,select{touch-action:manipulation}",

    /* --- app bar lengket --- */
    "@media(max-width:640px){",
    "  .wrap{padding:12px 12px calc(88px + env(safe-area-inset-bottom,0px));gap:12px}",
    "  .wrap>header{position:-webkit-sticky;position:sticky;top:0;z-index:30;margin:0 -12px;padding:calc(8px + env(safe-area-inset-top,0px)) 12px 8px;background:color-mix(in srgb,var(--bg) 84%,transparent);border-bottom:1px solid var(--line);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px)}",
    "  header button{min-height:40px;padding:6px 14px;font-size:13px}",
    "  .card{border-radius:16px;padding:16px}",
    "  #per{display:none!important}",
    "  body{font-size:15.5px}",

    /* --- target sentuh besar --- */
    "  button,.row button,.chips button,#who button{min-height:44px}",
    "  .chips button{padding:8px 14px}",
    "  .hist button.c{min-height:44px;min-width:44px}",
    "  .avt{width:40px;height:40px;font-size:16px}",
    "  .ib{width:40px;height:40px}",
    "  input[type=text],input[type=url],input[type=password],select,textarea{font-size:16px!important}",

    /* --- kartu angka lebih lega --- */
    "  .grid{gap:8px}",
    "  .grid div{padding:12px 12px 14px;border-radius:12px}",
    "  .grid b{font-size:16px;line-height:22px}",
    "  .hero{gap:14px;align-items:center}",
    "  .hero>div:nth-child(2){flex:1 1 140px}",
    "  .ringbox{width:88px;height:88px;margin:0}",
    "  .ringbox b{font-size:16px}",
    "  header #bkbtn,header #lp{display:none}",

    /* --- tabel riwayat harian jadi kartu --- */
    "  .hist{margin:0}",
    "  .hist table{display:block;width:100%;font-size:14px}",
    "  .hist tr:first-child{display:none}",
    "  .hist tr{display:grid;grid-template-columns:repeat(auto-fit,minmax(54px,1fr));gap:6px;padding:12px 0;border-top:1px solid var(--line)}",
    "  .hist tr:first-child+tr{border-top:0;padding-top:0}",
    "  .hist td{display:block;padding:0;border:0;text-align:left;min-width:0}",
    "  .hist td:first-child{grid-column:1/-1;padding:0;font-size:13px;line-height:18px;color:var(--t2);font-weight:500;white-space:normal}",
    "  .hist td[data-l]{display:flex;flex-direction:column;gap:4px;min-width:0}",
    "  .hist td[data-l]::before{content:attr(data-l);font-size:10.5px;line-height:14px;font-weight:600;letter-spacing:.04em;text-transform:uppercase;color:var(--t3);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
    "  .hist button.c{border:1px solid var(--line);border-radius:12px;background:var(--raised);position:relative;font-size:15px;line-height:1;color:var(--t3)}",
    "  .hist button.c::before{display:none}",
    "  .hist button.c:active{transform:scale(.96)}",
    "  .hist button.c.ok{background:color-mix(in srgb,var(--ink) 8%,var(--raised));border-color:color-mix(in srgb,var(--ink) 26%,var(--line));color:var(--ink);font-weight:600}",
    "  .hist button.c.no{background:color-mix(in srgb,var(--neg) 12%,transparent);border-color:color-mix(in srgb,var(--neg) 40%,var(--line));color:var(--neg);font-weight:600}",
    "  .hist button.c.half{background:color-mix(in srgb,var(--warn) 12%,transparent);border-color:color-mix(in srgb,var(--warn) 40%,var(--line));color:var(--warn);font-weight:600}",
    "  .hist tr.now td:first-child{color:var(--acc)}",
    "  .hist td.mc{background:transparent!important;border-radius:0}",
    "  .hist td.mc button.c{border-color:color-mix(in srgb,var(--acc) 55%,var(--line));box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--acc) 30%,transparent)}",
    "  .hist td.mc::before{color:var(--acc)}",
    "  .leg{font-size:12.5px;line-height:19px}",
    "}",

    /* --- layar lebih kecil lagi --- */
    "@media(max-width:380px){",
    "  .hist tr{grid-template-columns:repeat(auto-fit,minmax(50px,1fr))}",
    "  .wrap{padding-left:10px;padding-right:10px}",
    "  .wrap>header{margin:0 -10px;padding-left:10px;padding-right:10px}",
    "}",

    /* --- latar: hemat daya di HP, blur besar dimatikan --- */
    "@media(max-width:640px){",
    "  #lxbg{animation-duration:44s!important}",
    "  #gt{-webkit-backdrop-filter:none!important;backdrop-filter:none!important;background:var(--bg)!important}",
    "}",

    /* --- bar aksi bawah --- */
    ".hp-b{position:fixed;left:0;right:0;bottom:0;z-index:40;display:none;grid-auto-flow:column;grid-auto-columns:1fr;gap:2px;padding:6px 6px calc(6px + env(safe-area-inset-bottom,0px));background:color-mix(in srgb,var(--card) 92%,transparent);border-top:1px solid var(--line);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px)}",
    ".hp-b.on{display:grid}",
    ".hp-b button{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;min-height:52px;padding:4px;border:0;background:transparent;color:var(--t2);font-size:11px;line-height:13px;font-weight:500;border-radius:12px}",
    ".hp-b button svg{width:20px;height:20px;stroke:currentColor;fill:none;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}",
    ".hp-b button:active{background:var(--raised);transform:scale(.96)}",
    ".hp-b button.act{color:var(--ink)}",
    ".hp-b button.act svg{stroke:var(--acc)}",
    "@media(min-width:641px){.hp-b{display:none!important}}",

    /* --- lipatan riwayat input admin --- */
    ".hp-fold{position:relative;max-height:320px;overflow:hidden}",
    ".hp-fold::after{content:'';position:absolute;left:0;right:0;bottom:0;height:56px;background:linear-gradient(transparent,var(--card));pointer-events:none}",
    ".hp-fold.open{max-height:none}",
    ".hp-fold.open::after{display:none}",
    ".hp-more{width:100%;margin-top:10px;min-height:44px;font-size:13px}",

    /* --- pemisah kecil --- */
    "@media(max-width:640px){.wrap>header h1{font-size:16.5px;line-height:22px}.hb{gap:6px}}",

    /* --- halaman tab: hanya bagian yang aktif tampil --- */
    "@media(max-width:640px){section[data-hpt]{animation:hpPage .3s var(--ease,ease-out) both}}",
    "@keyframes hpPage{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}"
  ].join('\n');
  var sy = D.createElement('style');
  sy.id = 'hpcss';
  sy.textContent = css;
  D.head.appendChild(sy);

  /* ---------- 3. label kolom tabel riwayat ---------- */
  function labelHist() {
    var hs = D.getElementById('hs');
    if (!hs) return;
    var t = hs.querySelector('table');
    if (!t) return;
    var rows = t.querySelectorAll('tr');
    if (!rows.length) return;
    var head = rows[0].querySelectorAll('th'), names = [];
    for (var i = 1; i < head.length; i++) {
      var el = head[i].querySelector('.fn') || head[i];
      names.push((el.textContent || '').trim());
    }
    for (var r = 1; r < rows.length; r++) {
      var tds = rows[r].children;
      for (var c = 1; c < tds.length; c++) {
        if (tds[c].getAttribute('data-l') !== (names[c - 1] || '')) {
          tds[c].setAttribute('data-l', names[c - 1] || '');
        }
      }
    }
  }

  /* ---------- 4. lipat riwayat input admin ---------- */
  function fold() {
    var hl = D.getElementById('hl');
    if (!hl || hl.dataset.hpfold) return;
    if (hl.children.length < 6) return;
    hl.dataset.hpfold = '1';
    var wrap = D.createElement('div');
    wrap.className = 'hp-fold';
    hl.parentNode.insertBefore(wrap, hl);
    wrap.appendChild(hl);
    var n = hl.children.length;
    var btn = D.createElement('button');
    btn.type = 'button';
    btn.className = 'hp-more';
    btn.textContent = 'Lihat semua ' + n + ' riwayat';
    btn.onclick = function () {
      var open = wrap.classList.toggle('open');
      btn.textContent = open ? 'Ringkas lagi' : 'Lihat semua ' + hl.children.length + ' riwayat';
    };
    wrap.parentNode.insertBefore(btn, wrap.nextSibling);
  }

  /* ---------- 5. bar aksi bawah ---------- */
  var ICON = {
    home: "<svg viewBox='0 0 24 24'><path d='M3 10.5 12 3l9 7.5'/><path d='M5 9.5V21h14V9.5'/></svg>",
    chart: "<svg viewBox='0 0 24 24'><path d='M4 20V10'/><path d='M10 20V4'/><path d='M16 20v-7'/><path d='M22 20H2'/></svg>",
    list: "<svg viewBox='0 0 24 24'><path d='M8 6h13M8 12h13M8 18h13'/><path d='M3 6h.01M3 12h.01M3 18h.01'/></svg>",
    flag: "<svg viewBox='0 0 24 24'><path d='M4 22V4'/><path d='M4 5h12l-2 4 2 4H4'/></svg>",
    plus: "<svg viewBox='0 0 24 24'><circle cx='12' cy='12' r='9'/><path d='M12 8v8M8 12h8'/></svg>",
    sync: "<svg viewBox='0 0 24 24'><path d='M20 12a8 8 0 1 1-2.3-5.7'/><path d='M20 4v5h-5'/></svg>",
    bag: "<svg viewBox='0 0 24 24'><path d='M5 8h14l-1.2 12H6.2L5 8z'/><path d='M9 8a3 3 0 0 1 6 0'/></svg>"
  };
  function bar() {
    if (D.getElementById('hpb')) return D.getElementById('hpb');
    var d = D.createElement('nav');
    d.id = 'hpb';
    d.className = 'hp-b';
    d.setAttribute('aria-label', 'Aksi cepat');
    D.body.appendChild(d);
    return d;
  }
  function scrollTo(el) {
    if (!el) return;
    var y = el.getBoundingClientRect().top + W.pageYOffset - 76;
    W.scrollTo({ top: y < 0 ? 0 : y, behavior: 'smooth' });
  }
  function cardOf(sel) {
    var e = D.querySelector(sel);
    return e ? (e.closest('.card') || e) : null;
  }
  function loggedIn() {
    var app = D.getElementById('app');
    if (!app || app.hidden) return false;
    var gates = [D.getElementById('gt'), D.getElementById('gate'), D.getElementById('nm')];
    for (var i = 0; i < gates.length; i++) {
      var g = gates[i];
      if (g && W.getComputedStyle(g).display !== 'none') return false;
    }
    return true;
  }
  /* ---------- 5b. halaman: hanya bagian yang aktif yang tampil ---------- */
  var TAB = 'beranda';
  function tabOf(sec) {
    var h = sec.querySelector('h2');
    var t = h ? h.textContent.toLowerCase() : '';
    if (t.indexOf('bukber') > -1) return 'bukber';
    if (t.indexOf('grafik') > -1) return D.getElementById('rf') ? 'beranda' : 'grafik';
    if (t.indexOf('riwayat') > -1) return 'riwayat';
    if (t.indexOf('lapor') > -1) return 'lapor';
    if (t.indexOf('catat') > -1 || t.indexOf('foto') > -1 || t.indexOf('koreksi') > -1) return 'catat';
    return 'beranda';
  }
  function hpNow() {
    return !!(W.matchMedia && W.matchMedia('(max-width:640px)').matches);
  }
  function applyTab() {
    var app = D.getElementById('app');
    if (!app) return;
    var hpv = hpNow();
    var secs = app.querySelectorAll('section');
    for (var i = 0; i < secs.length; i++) {
      var s = secs[i];
      if (s.classList.contains('gate')) continue;
      if (!s.dataset.hpt) s.dataset.hpt = tabOf(s);
      s.style.display = (!hpv || s.dataset.hpt === TAB) ? '' : 'none';
    }
    var kids = app.children;
    for (var k = 0; k < kids.length; k++) {
      var w = kids[k];
      if (!w.querySelectorAll) continue;
      var inner = w.querySelectorAll('section[data-hpt]');
      if (!inner.length) continue;
      var show = false;
      for (var j = 0; j < inner.length; j++) if (inner[j].dataset.hpt === TAB) show = true;
      w.style.display = (!hpv || show) ? '' : 'none';
    }
    var nav = D.getElementById('hpb');
    if (nav) {
      var bs = nav.querySelectorAll('button');
      for (var b = 0; b < bs.length; b++) {
        var on = bs[b].dataset.tab === TAB;
        bs[b].classList.toggle('act', on);
        if (bs[b].dataset.tab) bs[b].setAttribute('aria-current', on ? 'page' : 'false');
      }
    }
  }
  function setTab(t) {
    TAB = t;
    applyTab();
    try { W.dispatchEvent(new CustomEvent('pxa', { detail: t })); } catch (e) {}
    W.scrollTo({ top: 0, behavior: 'smooth' });
  }
  function mount() {
    var admin = !!D.getElementById('rf');
    var app = D.getElementById('app');
    var nav = bar();
    if (nav.dataset.built) {
      nav.classList.toggle('on', loggedIn());
      if (loggedIn()) applyTab();
      return;
    }
    var items = admin ? [
      { t: 'Beranda', k: 'beranda', i: ICON.home },
      { t: 'Catat', k: 'catat', i: ICON.plus },
      { t: 'Riwayat', k: 'riwayat', i: ICON.list },
      { t: 'Bukber', k: 'bukber', i: ICON.bag },
      { t: 'Segarkan', i: ICON.sync, go: function () { var b = D.getElementById('rf'); if (b) b.click(); } }
    ] : [
      { t: 'Beranda', k: 'beranda', i: ICON.home },
      { t: 'Grafik', k: 'grafik', i: ICON.chart },
      { t: 'Riwayat', k: 'riwayat', i: ICON.list },
      { t: 'Bukber', k: 'bukber', i: ICON.bag },
      { t: 'Lapor', k: 'lapor', i: ICON.flag }
    ];
    items.forEach(function (it) {
      var b = D.createElement('button');
      b.type = 'button';
      b.innerHTML = it.i + '<span>' + it.t + '</span>';
      if (it.k) {
        b.dataset.tab = it.k;
        b.onclick = function () { setTab(it.k); };
      } else {
        b.onclick = it.go;
      }
      nav.appendChild(b);
    });
    nav.dataset.built = '1';
    nav.classList.toggle('on', loggedIn());
    applyTab();
    /* tampil/sembunyi mengikuti status #app dan gerbang login */
    if (app && W.MutationObserver) {
      new MutationObserver(function () {
        nav.classList.toggle('on', loggedIn());
        labelHist(); fold();
        if (loggedIn()) applyTab();
      }).observe(app, { attributes: true, attributeFilter: ['hidden', 'style', 'class'] });
      ['gate', 'nm', 'gt'].forEach(function (id) {
        var g = D.getElementById(id);
        if (g) new MutationObserver(function () {
          nav.classList.toggle('on', loggedIn());
        }).observe(g, { attributes: true, attributeFilter: ['hidden', 'style', 'class'] });
      });
    }
  }

  /* ---------- 6. salam mengikuti waktu ---------- */
  function sapa() {
    var g = D.getElementById('gr');
    if (!g) return;
    var t = g.textContent || '';
    if (t.indexOf('Selamat') !== 0) return;
    var h = new Date().getHours();
    var s = h < 4 ? 'malam' : h < 11 ? 'pagi' : h < 15 ? 'siang' : h < 18 ? 'sore' : 'malam';
    if (!new RegExp('^Selamat\\s+' + s + ',').test(t)) {
      g.textContent = t.replace(/^Selamat\s+\S+,/, 'Selamat ' + s + ',');
    }
  }

  /* lembar bawah admin (#kor, #cam2) dipindah ke body agar tampil di atas bar bawah */
  function hoistSheets() {
    ['kor', 'cam2'].forEach(function (id) {
      var e = D.getElementById(id);
      if (e && e.parentNode && e.parentNode !== D.body) D.body.appendChild(e);
    });
  }
  if (W.matchMedia) {
    try {
      var mq = W.matchMedia('(max-width:640px)');
      var onMq = function () { try { mount(); applyTab(); } catch (e) {} };
      if (mq.addEventListener) mq.addEventListener('change', onMq);
      else if (mq.addListener) mq.addListener(onMq);
    } catch (e) {}
  }

  /* ---------- 7. jaga setelah setiap render ---------- */
  function refresh() {
    hoistSheets();
    labelHist();
    fold();
    mount();
    sapa();
  }
  if (typeof W.render === 'function') {
    W.render = (function (r) {
      return function () {
        r.apply(this, arguments);
        try { refresh(); } catch (e) {}
      };
    })(W.render);
  }
  if (W.MutationObserver) {
    var t = 0;
    new MutationObserver(function () {
      clearTimeout(t);
      t = setTimeout(function () {
        try { refresh(); } catch (e) {}
      }, 120);
    }).observe(D.body, { childList: true, subtree: true });
  }
  /* tema berubah -> warna bilah Android ikut */
  if (D.getElementById('tg')) {
    D.getElementById('tg').addEventListener('click', function () {
      setTimeout(syncTheme, 60);
    });
  }
  /* tombol Lapor di header -> buka halaman Lapor */
  if (D.getElementById('lp')) {
    D.getElementById('lp').addEventListener('click', function () {
      setTimeout(function () { setTab('lapor'); }, 40);
    });
  }
  /* ---------- 5c. ketuk sel riwayat -> Lapor, tanggal ikut terpilih ---------- */
  /* Daftar tanggal pada tabel riwayat, urut sama seperti baris yang tampil. */
  function rowDates() {
    try {
      if (typeof S === 'undefined' || !S || !S.rows) return null;
      var td = today();
      var showAll = (typeof all !== 'undefined') && all;
      /* anggota: tabel riwayat default menampilkan ±10 hari, jadi pilihan tanggal ikut ±10 hari */
      if (showAll) return S.rows.slice();
      return S.rows.filter(function (r) {
        var df = Math.round((new Date(r.d + 'T00:00:00') - new Date(td + 'T00:00:00')) / 864e5);
        return Math.abs(df) <= 10;
      });
        .sort(function (a, b) { return a.d < b.d ? 1 : -1; })
        .map(function (r) { return r.d; });
    } catch (e) { return null; }
  }
  function pickDate(d) {
    var rd = D.getElementById('rd');
    if (!rd || !d) return;
    var ada = false;
    for (var i = 0; i < rd.options.length; i++) {
      if (rd.options[i].value === d) { ada = true; break; }
    }
    if (!ada) {
      /* tanggal mendatang belum ada di daftar pilihan form laporan */
      var o = D.createElement('option');
      o.value = d;
      o.textContent = new Date(d + 'T00:00:00')
        .toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
      rd.insertBefore(o, rd.options[1] || null);
    }
    rd.value = d;
  }
  if (D.getElementById('hs') && D.getElementById('rd')) {
    /* hanya web anggota: di admin ketukan sel membuka koreksi kas */
    D.getElementById('hs').addEventListener('click', function (e) {
      var b = e.target && e.target.closest ? e.target.closest('button') : null;
      if (!b) return;
      /* dijalankan sebelum aplikasi mengisi form, supaya tanggalnya ada pilihannya */
      var tr = b.closest ? b.closest('tr') : null;
      var list = rowDates();
      if (tr && list) {
        var idx = Array.prototype.indexOf.call(tr.parentNode.children, tr) - 1;
        if (idx > -1 && list[idx]) pickDate(list[idx]);
      }
      setTimeout(function () { setTab('lapor'); }, 60);
    }, true);
  }
  setInterval(function () { try { sapa(); } catch (e) {} }, 30000);
  D.addEventListener('visibilitychange', function () {
    if (!D.hidden) { try { sapa(); } catch (e) {} }
  });
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', refresh);
  else refresh();
  setTimeout(refresh, 800);
  setTimeout(refresh, 2000);
})();
