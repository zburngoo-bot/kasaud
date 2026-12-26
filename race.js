/* race.js — Grand Prix Kas: Turbo Streak (halaman Riwayat, situs anggota)
   Hanya lapisan tampilan: membaca data S yang sudah dimuat orig.html.
   Tidak mengubah nominal, alur lapor, maupun fungsi asli. */
(function () {
  'use strict';
  var D = document, W = window;
  var DAY = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
  var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  var COLS = ['#ff5b5b', '#4aa8ff', '#ffc043', '#2fd6b0', '#cbd5e1'];
  var REDUCE = false;
  try { REDUCE = !!(W.matchMedia && W.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) {}
  var SIG = '', SHEET = null, LASTINFO = null;

  var CAR = '<svg class="cv" viewBox="0 0 26 48" aria-hidden="true">' +
    '<g class="cwhl"><rect x="0.4" y="7" width="6.2" height="12" rx="2.4"/><rect x="19.4" y="7" width="6.2" height="12" rx="2.4"/>' +
    '<rect x="1.2" y="28" width="6.6" height="13.5" rx="2.6"/><rect x="18.2" y="28" width="6.6" height="13.5" rx="2.6"/></g>' +
    '<path class="cbody" d="M13 1.6 17.4 9.4 18.8 20 21.4 26.4 19.8 41.4 17.6 45 8.4 45 6.2 41.4 4.6 26.4 7.2 20 8.6 9.4Z"/>' +
    '<path class="cwing" d="M.8 44.4h24.4v2.8H.8z"/><path class="cwing" d="M1.6 1.2h22.8v2.6H1.6z"/>' +
    '<ellipse class="ccock" cx="13" cy="26.5" rx="3.2" ry="5.2"/>' +
    '<rect class="chair" x="11.4" y="37.6" width="3.2" height="3.4" rx="1.2"/>' +
    '<circle class="clight" cx="7.4" cy="10.4" r="1.4"/><circle class="clight" cx="18.6" cy="10.4" r="1.4"/>' +
    '</svg>';

  var ICO = {
    lock: '<svg viewBox="0 0 12 12"><rect x="2.7" y="5.6" width="6.6" height="5" rx="1.2" fill="none" stroke="currentColor" stroke-width="1.2"/><path d="M4.3 5.6V4.1a1.7 1.7 0 0 1 3.4 0v1.5" fill="none" stroke="currentColor" stroke-width="1.2"/></svg>',
    fuel: '<svg viewBox="0 0 12 12"><rect x="2.1" y="2.1" width="5.2" height="7.8" rx="1" fill="none" stroke="currentColor" stroke-width="1.1"/><path d="M3.4 6.9h2.6" stroke="currentColor" stroke-width="1.7"/><path d="M8.6 4.2v4.6" stroke="currentColor" stroke-width="1.1"/></svg>',
    flag: '<svg viewBox="0 0 12 12"><path d="M3.1 10.6V1.6" stroke="currentColor" stroke-width="1.2"/><path d="M3.7 2.1h5.2v4.3H3.7z" fill="none" stroke="currentColor" stroke-width="1"/><path d="M3.7 2.1h1.7v1.4H3.7zM7.2 3.5h1.6V5H7.2zM5.4 5h1.7v1.3H5.4z" fill="currentColor"/></svg>',
    report: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M10 3 2.6 16.4h14.8Z"/><path d="M10 8v3.4M10 14h.01"/></svg>',
    pit: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3 17h14"/><path d="M5 17V8.5l5-4 5 4V17"/><path d="M8.4 17v-4.4h3.2V17"/></svg>',
    honk: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M9 4 5 7H2v6h3l4 3z"/><path d="M13 7.2a4 4 0 0 1 0 5.6M15.6 4.6a7.6 7.6 0 0 1 0 10.8"/></svg>',
    nitro: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M11 2 5 11h4l-1 7 7-10h-4z"/></svg>',
    tele: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="10" cy="10" r="7"/><path d="M10 6.4v3.8l2.6 1.8"/></svg>'
  };

  function el(t, c, x) { var e = D.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function q(s, r) { return (r || D).querySelector(s); }
  function data() { try { if (typeof S === 'undefined' || !S || !S.rows) return null; return S; } catch (e) { return null; } }
  function showAll() { try { return typeof all !== 'undefined' && !!all; } catch (e) { return false; } }
  function tdNow() { try { return today(); } catch (e) { var t = new Date(); return t.getFullYear() + '-' + ('0' + (t.getMonth() + 1)).slice(-2) + '-' + ('0' + t.getDate()).slice(-2); } }
  function dow(d) { return new Date(d + 'T00:00:00').getDay(); }
  function rp(n) { return 'Rp' + Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }
  function fy(d) { return new Date(d + 'T00:00:00').toLocaleDateString('id-ID', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }); }
  function fs(d) { return new Date(d + 'T00:00:00').toLocaleDateString('id-ID', { day: 'numeric', month: 'short' }); }
  function toss(n, ms) { setTimeout(function () { if (n && n.parentNode) n.parentNode.removeChild(n); }, ms || 1400); }
  function myIndex(N) {
    var m = '';
    try { m = (localStorage.getItem('kas_nama') || '').toLowerCase().trim(); } catch (e) {}
    if (!m) return -1;
    var i = N.findIndex(function (n) { return n.toLowerCase() === m; });
    if (i < 0) i = N.findIndex(function (n) { n = n.toLowerCase(); return m.indexOf(n) > -1 || n.indexOf(m) > -1; });
    return i;
  }
  function statusText(r, p) {
    if (r.kam) return 'pit stop, libur';
    if (p >= r.due) return 'lunas ' + rp(p * 1e3);
    if (p > 0) return 'kurang ' + rp(p * 1e3) + ' dari ' + rp(r.due * 1e3);
    return r.d > tdNow() ? 'belum jatuh tempo' : 'belum bayar';
  }

  /* ---------- CSS ---------- */
  var css = [
    ".rc{margin:0 0 14px}",
    ".rc-on .hist{display:none!important}",
    /* telemetry */
    ".rc-tel{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:0 0 12px}",
    ".rc-tl{position:relative;overflow:hidden;border-radius:11px;padding:9px 11px;border:1px solid color-mix(in srgb,var(--acc) 26%,var(--line2));background:linear-gradient(135deg,color-mix(in srgb,var(--acc) 12%,transparent),transparent 62%)}",
    ".rc-tl::after{content:'';position:absolute;top:0;left:0;right:0;height:2px;background:linear-gradient(90deg,#ff4d4d,#ffbe3d,#5ad2ff);opacity:.75}",
    ".rc-lb{display:block;font-size:9.5px;line-height:13px;font-weight:700;letter-spacing:.13em;text-transform:uppercase;color:var(--t3)}",
    ".rc-tl b{display:block;margin-top:2px;font-size:14px;line-height:19px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
    ".rc-tl small{display:block;font-size:11px;line-height:15px;color:var(--t2);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
    /* board */
    ".rc-bd{display:block;margin:0 -2px}",
    ".rc .gut{padding:0 4px 6px 0;font-size:9px;line-height:12px;color:var(--t3)}",
    ".rc .rr{display:grid;grid-template-columns:38px repeat(var(--n,5),minmax(0,1fr));column-gap:3px}",
    ".rc .rc-hd{display:grid;grid-template-columns:38px repeat(var(--n,5),minmax(0,1fr));column-gap:3px;position:-webkit-sticky;position:sticky;top:var(--rct,0px);z-index:8;background:var(--card);padding:4px 0 6px;margin-top:-4px;box-shadow:0 10px 12px -12px rgba(0,0,0,.65)}",
    ".rc .rh{padding:0 0 5px;text-align:center;min-width:0}",
    ".rc .rh b{display:block;font-size:9.5px;line-height:13px;font-weight:600;letter-spacing:.03em;text-transform:uppercase;color:var(--t2);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;padding:2px 1px;border-radius:6px;border:1px solid transparent}",
    ".rc .rh small{display:block;font-size:9px;line-height:11px;color:var(--t3);margin-top:1px}",
    ".rc .rh.mine b{color:var(--ink)}",
    ".rc .rh.slip small{color:#6cc8ff}",
    ".rc .rh.turbo b{color:#ffe6a3;border-color:rgba(255,190,61,.55);background:rgba(255,190,61,.12);box-shadow:0 0 10px rgba(255,190,61,.35)}",
    ".rc .rh.turbo small{color:#ffcf6b}",
    "html.lt .rc .rh.turbo b{color:#7c5300;border-color:rgba(168,110,0,.5);background:rgba(255,190,61,.24);box-shadow:0 0 8px rgba(180,120,0,.16)}",
    "html.lt .rc .rh.turbo small{color:#8a5a00}",
    "html.lt .rc .rh.slip small{color:#1b6fa8}",
    ".rc .gt{display:flex;flex-direction:column;justify-content:center;text-align:right;padding:0 4px 0 0;font-size:9px;line-height:11px;color:var(--t3)}",
    ".rc .gt b{font-size:10px;line-height:12px;font-weight:600;color:var(--t2)}",
    ".rc .gt.now b,.rc .gt.now span{color:var(--acc)}",
    /* lane cell */
    ".rc .ln{position:relative;height:38px;cursor:pointer;-webkit-tap-highlight-color:transparent;background-color:#0f172a;background-image:repeating-linear-gradient(180deg,rgba(226,232,240,.17) 0 7px,transparent 7px 18px);background-size:2px 100%;background-position:center;background-repeat:repeat-y;border-top:1px solid rgba(255,255,255,.045);transition:background-color .2s ease,box-shadow .25s ease}",
    ".rc .ln::before,.rc .ln::after{content:'';position:absolute;top:0;bottom:0;width:3px;background:repeating-linear-gradient(180deg,#e5484d 0 5px,#e9edf5 5px 10px);opacity:.5;pointer-events:none}",
    ".rc .ln::before{left:0}.rc .ln::after{right:0}",
    ".rc .ln:active{background-color:#1b2b41}",
    ".rc .ln:focus-visible{outline:2px solid var(--acc);outline-offset:-2px}",
    ".rc .ln.fri{background-color:#1a1408;box-shadow:inset 0 0 12px rgba(255,190,61,.16)}",
    ".rc .ln.fri::before,.rc .ln.fri::after{opacity:.42}",
    ".rc .ln.kam{background-color:#131a26;background-image:linear-gradient(rgba(255,255,255,.055) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.055) 1px,transparent 1px);background-size:8px 8px,8px 8px}",
    ".rc .ln.kam::before,.rc .ln.kam::after{opacity:.2}",
    ".rc .ln.ok{background-color:#152638;box-shadow:inset 0 0 0 1px rgba(90,210,255,.2),inset 0 0 12px rgba(90,210,255,.12)}",
    ".rc .ln.half{background-color:#211a0e}",
    ".rc .ln.lock{box-shadow:inset 0 0 0 1px rgba(255,190,61,.5)}",
    ".rc .ln.boost{animation:rcBoost 1.2s ease-out 2 alternate both}",
    ".rc .ln.pos{background-color:#1b3145}",
    ".rc .ln.pos.turbo{box-shadow:inset 0 0 0 1px rgba(140,247,255,.75),0 0 16px rgba(90,210,255,.35)}",
    ".rc .ln.fut:not(.ok):not(.half){opacity:.8}",
    ".rc .ci{position:absolute;right:3px;bottom:2px;width:11px;height:11px;color:#cfd8e8;opacity:.55;pointer-events:none}",
    ".rc .ci svg{display:block;width:100%;height:100%}",
    ".rc .ln.ok .ci{color:#8ef0c6;opacity:.5}",
    ".rc .ln.lock .ci{color:#ffc043;opacity:.95}",
    /* car */
    ".rc .rc-car{position:absolute;left:50%;bottom:2px;width:22px;height:38px;transform:translateX(-50%);z-index:4;pointer-events:none;filter:drop-shadow(0 2px 4px rgba(0,0,0,.6))}",
    ".rc .rc-car .cv{display:block;width:100%;height:100%;overflow:visible}",
    ".rc .rc-car .cbody{fill:var(--cc,#e2e8f0)}",
    ".rc .rc-car .cwing,.rc .rc-car .chair{fill:color-mix(in srgb,var(--cc,#e2e8f0) 62%,#0b111b)}",
    ".rc .rc-car .cwhl{fill:#121722}",
    ".rc .rc-car .ccock{fill:#0a0f18;opacity:.9}",
    ".rc .rc-car .clight{fill:#fff6cf;filter:drop-shadow(0 0 2.5px #ffe9a0)}",
    ".rc .rc-car.garage{opacity:.4;filter:grayscale(.45)}",
    ".rc .rc-wind{position:absolute;left:-8px;top:6px;width:2px;height:20px;border-radius:2px;background:linear-gradient(180deg,transparent,rgba(120,215,255,.85),transparent);animation:rcWind 1.15s linear infinite}",
    ".rc .rc-wind.w2{left:auto;right:-8px;animation-delay:.45s}",
    ".rc .rc-flame{position:absolute;left:50%;bottom:-6px;width:7px;height:10px;margin-left:-3.5px;border-radius:50% 50% 40% 40%;background:radial-gradient(circle at 50% 25%,#c8f8ff,#3fa9ff 45%,#ff8a3d 78%,transparent 80%);opacity:0;transform-origin:top center}",
    ".rc .rc-car.turbo .rc-flame{opacity:.95;animation:rcFlame .32s ease-in-out infinite alternate}",
    ".rc .rc-car.ovt{animation:rcOvt 1.15s cubic-bezier(.22,1,.36,1) both}",
    ".rc .rc-car.honk{animation:rcHonk .42s ease-in-out 3}",
    ".rc .rc-car.nitro{animation:rcJump .9s cubic-bezier(.22,1,.36,1) both}",
    ".rc .rc-wave{position:absolute;left:50%;top:50%;width:34px;height:34px;margin:-17px 0 0 -17px;border-radius:50%;border:2px solid rgba(140,220,255,.75);animation:rcWave .95s ease-out both;pointer-events:none;z-index:5}",
    ".rc .rc-spark{position:absolute;left:50%;bottom:2px;width:4px;height:4px;border-radius:50%;background:#ffe9a0;box-shadow:0 0 6px #ffbe3d;animation:rcSpark .95s ease-out both;pointer-events:none;z-index:6}",
    ".rc-hint{margin:10px 0 0;font-size:11.5px;line-height:17px;color:var(--t3)}",
    ".rc-hint b{color:var(--t2);font-weight:600}",
    /* sheet */
    "html.rc-lock{overflow:hidden}",
    ".rcsh{position:fixed;inset:0;z-index:96;display:flex;align-items:flex-end;justify-content:center}",
    ".rcsh[hidden]{display:none!important}",
    ".rcsh-bg{position:absolute;inset:0;background:rgba(5,8,14,.58);animation:rcFade .18s ease both}",
    ".rcsh-p{position:relative;width:100%;max-width:460px;background:var(--card);border:1px solid var(--line2);border-radius:18px 18px 0 0;padding:14px 16px calc(14px + env(safe-area-inset-bottom,0px));box-shadow:0 -14px 40px rgba(0,0,0,.45);animation:rcUp .26s cubic-bezier(.22,1,.36,1) both;max-height:88vh;overflow:auto}",
    ".rcsh-p::before{content:'';display:block;width:34px;height:4px;border-radius:3px;background:var(--line2);margin:0 auto 12px}",
    ".rcsh h3{margin:0;font-size:16px;line-height:22px;font-weight:600}",
    ".rcsh-s{margin:2px 0 12px;font-size:12.5px;line-height:18px;color:var(--t2)}",
    ".rcsh-o{display:flex;gap:10px;width:100%;align-items:flex-start;text-align:left;padding:11px 12px;border-radius:12px;border:1px solid var(--line2);background:var(--raised);margin:0 0 8px;min-height:44px;font-size:13px;line-height:18px;font-weight:400}",
    ".rcsh-o:last-of-type{margin-bottom:0}",
    ".rcsh-o b{display:block;font-size:13.5px;line-height:19px;font-weight:600;color:var(--ink)}",
    ".rcsh-o small{display:block;margin-top:2px;font-size:11.5px;line-height:16px;color:var(--t2)}",
    ".rcsh-o[disabled]{opacity:.45}",
    ".rcsh-ic{flex:none;width:30px;height:30px;border-radius:9px;display:grid;place-items:center;background:color-mix(in srgb,var(--acc) 20%,transparent);color:var(--ink)}",
    ".rcsh-ic svg{width:18px;height:18px}",
    ".rcsh-x{width:100%;margin-top:10px;min-height:42px;font-size:13px}",
    ".rcsh-k{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:0 0 10px}",
    ".rcsh-k div{background:var(--raised);border:1px solid var(--line);border-radius:10px;padding:9px 10px}",
    ".rcsh-k span{display:block;font-size:10px;line-height:14px;letter-spacing:.06em;text-transform:uppercase;color:var(--t3);font-weight:600}",
    ".rcsh-k b{display:block;margin-top:2px;font-size:14px;line-height:19px;font-weight:600}",
    ".rcsh-note{margin:0 0 10px;font-size:11.5px;line-height:17px;color:var(--t3)}",
    "@keyframes rcBoost{0%{box-shadow:inset 0 0 0 1px rgba(255,190,61,.2)}100%{box-shadow:inset 0 0 0 1px rgba(255,190,61,.95),0 0 20px rgba(255,190,61,.5)}}",
    "@keyframes rcWind{0%{opacity:0;transform:translateY(-8px) scaleY(.6)}35%{opacity:.8}100%{opacity:0;transform:translateY(16px) scaleY(1.1)}}",
    "@keyframes rcFlame{0%{transform:scale(.8,.6);opacity:.6}100%{transform:scale(1.05,1.3);opacity:1}}",
    "@keyframes rcHonk{0%,100%{transform:translateX(-50%) rotate(0)}25%{transform:translateX(calc(-50% - 2px)) rotate(-4deg)}50%{transform:translateX(calc(-50% + 2px)) rotate(4deg)}75%{transform:translateX(calc(-50% - 1px)) rotate(-2deg)}}",
    "@keyframes rcWave{0%{opacity:.85;transform:translate(-50%,-50%) scale(.35)}100%{opacity:0;transform:translate(-50%,-50%) scale(2.6)}}",
    "@keyframes rcSpark{0%{opacity:1;transform:translate(0,0) scale(1)}100%{opacity:0;transform:translate(var(--sx,0),-34px) scale(.4)}}",
    "@keyframes rcOvt{0%{transform:translateX(-50%) translateY(10px)}45%{transform:translateX(-20%) translateY(-6px)}100%{transform:translateX(-50%)}}",
    "@keyframes rcJump{0%{transform:translateX(-50%) translateY(6px) scale(.9)}40%{transform:translateX(-50%) translateY(-12px) scale(1.06)}100%{transform:translateX(-50%)}}",
    "@keyframes rcUp{from{opacity:0;transform:translateY(24px)}to{opacity:1;transform:none}}",
    "@keyframes rcFade{from{opacity:0}to{opacity:1}}",
    "@media(max-width:380px){.rc .rr,.rc .rc-hd{grid-template-columns:34px repeat(var(--n,5),minmax(0,1fr));column-gap:2px}.rc .ln{height:34px}.rc .rc-car{width:20px;height:34px}.rc .rh b{font-size:9px}}",
    "@media(min-width:641px){.rcsh{align-items:center}.rcsh-p{border-radius:16px;margin:0;padding-bottom:16px}.rcsh-p::before{display:none}}",
    "@media(prefers-reduced-motion:reduce){.rc .rc-car,.rc .rc-wind,.rc .rc-flame,.rc .rc-wave,.rc .rc-spark,.rc .ln.boost,.rcsh-p,.rcsh-bg{animation:none!important}}"
  ].join('\n');
  var sy = el('style'); sy.id = 'rccss'; sy.textContent = css; D.head.appendChild(sy);

  /* ---------- hitung status per anggota ---------- */
  function nextWork(rows, i) {
    for (var j = i + 1; j < rows.length; j++) if (!rows[j].kam) return rows[j];
    return null;
  }
  function laneInfo(rowsAsc, m, lockDate) {
    var carIdx = -1, i, streak = 0, turboFri = false, paidDays = 0;
    for (i = 0; i < rowsAsc.length; i++) {
      if (rowsAsc[i].p[m] > 0) carIdx = i;
      if (rowsAsc[i].p[m] > 0) paidDays++;
    }
    if (carIdx >= 0) {
      for (i = carIdx; i >= 0; i--) {
        var r = rowsAsc[i];
        if (r.kam) continue;
        if (r.p[m] > 0) {
          streak++;
          if (r.due >= 2 && r.p[m] >= r.due) turboFri = true;
        } else if (lockDate && r.d === lockDate) continue; /* Jumat terkunci: streak tetap lanjut */
        else break;
      }
    }
    return { carIdx: carIdx, car: carIdx >= 0 ? rowsAsc[carIdx] : null, streak: streak, turbo: turboFri || streak >= 6, paidDays: paidDays };
  }

  /* ---------- bangun papan ---------- */
  function build() {
    var s = data();
    if (!s || !s.names || !s.names.length || !s.rows.length) return;
    var hs = D.getElementById('hs');
    if (!hs) return;
    var card = hs.closest('section');
    if (!card) return;
    var host = D.getElementById('race');
    if (!host) { host = el('div', 'rc'); host.id = 'race'; card.insertBefore(host, card.querySelector('.row') || hs); }
    card.classList.add('rc-on');

    var td = tdNow(), showA = showAll(), N = s.names, M = N.length, i, m;
    var asc = s.rows.slice().sort(function (a, b) { return a.d < b.d ? -1 : 1; });
    var lockD = {}, boostD = {};
    for (m = 0; m < M; m++) {
      for (i = 0; i < asc.length; i++) {
        var r0 = asc[i];
        if (r0.kam || r0.due < 2) continue;
        var nx = nextWork(asc, i);
        if (!nx || !(nx.p[m] > 0)) continue;
        if (r0.p[m] < r0.due) lockD[m] = r0.d;
        else if (r0.p[m] >= r0.due) boostD[m] = r0.d;
      }
    }
    var info = [];
    for (m = 0; m < M; m++) info.push(laneInfo(asc, m, lockD[m]));
    LASTINFO = info;

    var rows = s.rows.slice().sort(function (a, b) { return a.d < b.d ? 1 : -1; });
    var filt = rows.filter(function (r) {
      if (showA) return true;
      var df = Math.round((new Date(r.d + 'T00:00:00') - new Date(td + 'T00:00:00')) / 864e5);
      return Math.abs(df) <= 10;
    });
    if (!showA) {
      /* tanggal terakhir bayar yang lebih lama dari rentang tetap ditampilkan,
         supaya mobil parkir di tanggal yang benar (bukan menumpuk di baris teratas) */
      var have = {};
      filt.forEach(function (r) { have[r.d] = 1; });
      for (m = 0; m < M; m++) {
        var cd = info[m].car && info[m].car.d;
        if (cd && !have[cd] && cd < td) { filt.push(info[m].car); have[cd] = 1; }
      }
      filt.sort(function (a, b) { return a.d < b.d ? 1 : -1; });
    }
    if (!filt.length) return;
    var dates = filt.map(function (r) { return r.d; });
    var posD = {};
    for (m = 0; m < M; m++) {
      if (info[m].car && dates.indexOf(info[m].car.d) > -1) posD[m] = info[m].car.d;
      else if (info[m].car) posD[m] = dates[0];
      else posD[m] = dates[dates.length - 1];
    }

    var frag = D.createDocumentFragment();
    frag.appendChild(telemetry(info, N, M, td));

    var bd = el('div', 'rc-bd');
    bd.style.setProperty('--n', M);
    var head = el('div', 'rc-hd');
    head.appendChild(el('div', 'gut', 'Hari'));
    var me = myIndex(N);
    for (m = 0; m < M; m++) {
      var rh = el('div', 'rh' + (info[m].turbo ? ' turbo' : info[m].streak >= 3 ? ' slip' : '') + (m === me ? ' mine' : ''));
      rh.setAttribute('data-m', m);
      rh.appendChild(el('b', '', N[m]));
      rh.appendChild(el('small', '', info[m].streak ? info[m].streak + ' hari' : 'garasi'));
      head.appendChild(rh);
    }
    bd.appendChild(head);

    var ctx = { td: td, lockD: lockD, boostD: boostD, posD: posD, names: N };
    filt.forEach(function (r) {
      var row = el('div', 'rr');
      var g = el('div', 'gt' + (r.d === td ? ' now' : ''));
      g.appendChild(el('b', '', DAY[dow(r.d)]));
      g.appendChild(el('span', '', (+r.d.slice(8)) + ' ' + MON[+r.d.slice(5, 7) - 1]));
      row.appendChild(g);
      for (var k = 0; k < M; k++) row.appendChild(cellFor(r, k, info[k], ctx));
      bd.appendChild(row);
    });
    frag.appendChild(bd);

    var hint = el('p', 'rc-hint');
    hint.innerHTML = 'Ketuk kotak tanggal untuk <b>lapor</b> atau aksi <b>pit crew</b>. Mobil otomatis parkir di tanggal terakhir yang sudah dibayar.';
    frag.appendChild(hint);
    host.replaceChildren(frag);
    stick();

    var leg = card.querySelector('.leg');
    if (leg) leg.innerHTML = '<span class="lg lg-ok"></span>lunas · <span class="lg lg-no"></span>belum · <span class="lg lg-half"></span>kurang (Jumat 2K) · <span class="lg lg-kam"></span>Kamis/libur pit stop · biru = slipstream, emas = turbo';
  }

  /* jarak tempel baris nama: tepat di bawah header situs (mode HP) */
  function stick() {
    var h = D.querySelector('.wrap > header'), v = 0;
    if (h) {
      var cs = W.getComputedStyle(h);
      if (cs.position === 'sticky' || cs.position === '-webkit-sticky') v = Math.round(h.getBoundingClientRect().height);
    }
    var r = D.getElementById('race');
    if (r) r.style.setProperty('--rct', v + 'px');
  }
  W.addEventListener('resize', function () { try { stick(); } catch (e) {} });
  W.addEventListener('orientationchange', function () { setTimeout(stick, 300); });

  function cellFor(r, m, o, ctx) {
    var c = el('div', 'ln'), p = r.p[m], due = r.due;
    c.setAttribute('data-m', m);
    c.setAttribute('data-d', r.d);
    c.setAttribute('role', 'button');
    c.setAttribute('tabindex', '0');
    c.setAttribute('aria-label', ctx.names[m] + ', ' + fy(r.d) + ', ' + statusText(r, p));
    if (r.kam) c.classList.add('kam');
    else {
      if (due >= 2) c.classList.add('fri');
      if (p > 0 && p >= due) c.classList.add('ok');
      else if (p > 0) c.classList.add('half');
    }
    if (r.d > ctx.td) c.classList.add('fut');
    if (ctx.lockD[m] === r.d) c.classList.add('lock');
    if (ctx.boostD[m] === r.d) c.classList.add('boost');

    if (r.kam) c.insertAdjacentHTML('beforeend', '<span class="ci">' + ICO.flag + '</span>');
    else if (ctx.lockD[m] === r.d) c.insertAdjacentHTML('beforeend', '<span class="ci">' + ICO.lock + '</span>');
    else if (p > 0 && p < due) c.insertAdjacentHTML('beforeend', '<span class="ci">' + ICO.fuel + '</span>');

    if (ctx.posD[m] === r.d) {
      c.classList.add('pos');
      if (o.turbo) c.classList.add('turbo');
      var cls = 'rc-car' + (o.turbo ? ' turbo' : '') + (o.car ? '' : ' garage') + (ctx.lockD[m] ? ' ovt' : '');
      var h = '<span class="' + cls + '" style="--cc:' + COLS[m % COLS.length] + '">' + CAR;
      if (o.streak >= 3) h += '<i class="rc-wind"></i><i class="rc-wind w2"></i>';
      h += '<i class="rc-flame"></i></span>';
      c.insertAdjacentHTML('beforeend', h);
    }
    return c;
  }

  function telemetry(info, N, M, td) {
    var s = data(), m, pole = -1, sub = '';
    var tn = null;
    for (m = 0; m < s.rows.length; m++) if (s.rows[m].d === td) tn = s.rows[m];
    if (tn && !tn.kam) {
      for (m = 0; m < M; m++) {
        if (tn.p[m] > 0 && tn.p[m] >= tn.due) { pole = m; sub = 'Lunas hari ini · ' + rp(tn.p[m] * 1e3); break; }
      }
    }
    if (pole < 0) {
      var best = -1;
      for (m = 0; m < M; m++) {
        if (!info[m].car) continue;
        var t = new Date(info[m].car.d + 'T00:00:00').getTime();
        if (t > best) { best = t; pole = m; }
      }
      if (pole > -1) sub = 'Terakhir bayar ' + fs(info[pole].car.d);
    }
    var top = -1, tv = 0;
    for (m = 0; m < M; m++) if (info[m].streak > tv) { tv = info[m].streak; top = m; }

    var wrap = el('div', 'rc-tel');

    var a = el('div', 'rc-tl');
    a.appendChild(el('span', 'rc-lb', 'Pole Position'));
    a.appendChild(el('b', '', pole > -1 ? N[pole] : '—'));
    a.appendChild(el('small', '', pole > -1 ? sub : 'Belum ada setoran hari ini'));
    wrap.appendChild(a);

    var b = el('div', 'rc-tl');
    b.appendChild(el('span', 'rc-lb', 'Top Speed'));
    b.appendChild(el('b', '', top > -1 && tv > 0 ? N[top] : '—'));
    b.appendChild(el('small', '', top > -1 && tv > 0 ? tv + ' hari beruntun · ' + (info[top].turbo ? 'TURBO' : info[top].streak >= 3 ? 'SLIPSTREAM' : 'NORMAL') : 'Belum ada streak'));
    wrap.appendChild(b);

    return wrap;
  }

  /* ---------- bottom sheet ---------- */
  function sheet() {
    if (SHEET) return SHEET;
    var s = el('div', 'rcsh');
    s.id = 'rcsh';
    s.hidden = true;
    s.innerHTML = '<div class="rcsh-bg" data-x="1"></div><div class="rcsh-p" role="dialog" aria-modal="true" aria-labelledby="rcsh-t">' +
      '<h3 id="rcsh-t">Aksi</h3><p class="rcsh-s" id="rcsh-s"></p><div id="rcsh-b"></div>' +
      '<button type="button" class="rcsh-x" data-x="1">Tutup</button></div>';
    D.body.appendChild(s);
    s.addEventListener('click', function (e) {
      var x = e.target.closest('[data-x]');
      if (x) { closeSheet(); return; }
      var o = e.target.closest('[data-o]');
      if (o) { act(o.getAttribute('data-o'), s); return; }
      var g = e.target.closest('[data-g]');
      if (g) { game(g.getAttribute('data-g'), s); }
    });
    SHEET = s;
    return s;
  }
  function closeSheet() {
    if (!SHEET) return;
    SHEET.hidden = true;
    D.documentElement.classList.remove('rc-lock');
  }
  function rowOf(d) {
    var s = data();
    if (!s) return null;
    for (var i = 0; i < s.rows.length; i++) if (s.rows[i].d === d) return s.rows[i];
    return null;
  }
  function openSheet(m, d) {
    var s = data();
    var r = rowOf(d);
    if (!s || !r) return;
    var t = sheet();
    t.dataset.m = m;
    t.dataset.d = d;
    q('#rcsh-t', t).textContent = s.names[m];
    q('#rcsh-s', t).textContent = fy(d) + ' · ' + statusText(r, r.p[m]);
    var b = q('#rcsh-b', t);
    b.replaceChildren();
    b.appendChild(opt('lapor', ICO.report, 'Lapor Kesalahan Kas', 'Laporkan jika ada ketidaksesuaian data kas pada tanggal & anggota ini.'));
    b.appendChild(opt('game', ICO.pit, 'Opsi Game & Pit Crew', 'Gunakan aksi game untuk memeriahkan balapan.'));
    t.hidden = false;
    D.documentElement.classList.add('rc-lock');
  }
  function opt(key, ic, title, desc) {
    var b = el('button', 'rcsh-o');
    b.type = 'button';
    b.setAttribute('data-o', key);
    b.innerHTML = '<span class="rcsh-ic">' + ic + '</span><span><b>' + title + '</b><small>' + desc + '</small></span>';
    return b;
  }
  function act(kind, t) {
    var m = +t.dataset.m, d = t.dataset.d;
    if (kind === 'lapor') {
      var r = rowOf(d);
      var rn = D.getElementById('rn'), rd = D.getElementById('rd'), rt = D.getElementById('rt'), rpEl = D.getElementById('rp');
      if (rn) rn.value = String(m);
      if (rd) {
        var ada = false, i;
        for (i = 0; i < rd.options.length; i++) if (rd.options[i].value === d) { ada = true; break; }
        if (!ada) {
          var o = D.createElement('option');
          o.value = d;
          o.textContent = new Date(d + 'T00:00:00').toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
          rd.insertBefore(o, rd.options[1] || null);
        }
        rd.value = d;
      }
      if (rt && r) rt.value = 'Di riwayat tertulis: ' + statusText(r, r.p[m]) + '. ';
      closeSheet();
      var lp = D.getElementById('lp');
      setTimeout(function () {
        if (lp) lp.click();
        else if (rpEl) rpEl.scrollIntoView({ behavior: 'smooth' });
        if (rt) setTimeout(function () { try { rt.focus({ preventScroll: true }); } catch (e) {} }, 420);
      }, 120);
      return;
    }
    gameMenu(m, d);
  }
  function gameMenu(m, d) {
    var s = data(), r = rowOf(d);
    if (!s || !r) return;
    var t = SHEET, b = q('#rcsh-b', t);
    var p = r.p[m], paid = !r.kam && p >= r.due && p > 0;
    b.replaceChildren();
    b.appendChild(el('p', 'rcsh-note', paid ? 'Kotak ini sudah lunas — pakai selebrasi nitro.' : 'Kotak ini belum lunas — kirim klakson semangat.'));

    var h = el('button', 'rcsh-o');
    h.type = 'button';
    h.setAttribute('data-g', 'honk');
    h.disabled = paid;
    h.innerHTML = '<span class="rcsh-ic">' + ICO.honk + '</span><span><b>Kirim Klakson Semangat (Honk!)</b><small>Goyang mobil + gelombang suara, pengingat lucu buat bayar kas.</small></span>';
    b.appendChild(h);

    var n = el('button', 'rcsh-o');
    n.type = 'button';
    n.setAttribute('data-g', 'nitro');
    n.disabled = !paid;
    n.innerHTML = '<span class="rcsh-ic">' + ICO.nitro + '</span><span><b>Aktifkan Efek Nitro / Selebrasi</b><small>Percikan api knalpot di lintasan anggota ini.</small></span>';
    b.appendChild(n);

    var c = el('button', 'rcsh-o');
    c.type = 'button';
    c.setAttribute('data-g', 'tele');
    c.innerHTML = '<span class="rcsh-ic">' + ICO.tele + '</span><span><b>Cek Status Telemetry</b><small>Streak aktif, total hari lunas, dan status mesin.</small></span>';
    b.appendChild(c);

    var back = el('button', 'rcsh-x', 'Kembali');
    back.type = 'button';
    back.addEventListener('click', function () { openSheet(m, d); });
    b.appendChild(back);

    q('#rcsh-t', t).textContent = 'Pit Crew · ' + s.names[m];
    q('#rcsh-s', t).textContent = fy(d);
  }
  function telemetryCard(m, d) {
    var s = data();
    if (!s) return;
    var asc = s.rows.slice().sort(function (a, b) { return a.d < b.d ? -1 : 1; });
    var o = LASTINFO && LASTINFO[m] ? LASTINFO[m] : laneInfo(asc, m, null), t = SHEET, b = q('#rcsh-b', t);
    var eng = o.streak >= 6 || o.turbo ? 'TURBO NITRO' : o.streak >= 3 ? 'SLIPSTREAM' : o.streak > 0 ? 'NORMAL' : 'STANDBY';
    b.replaceChildren();
    var k = el('div', 'rcsh-k');
    k.innerHTML = '<div><span>Streak aktif</span><b>' + o.streak + ' hari</b></div>' +
      '<div><span>Total hari lunas</span><b>' + o.paidDays + ' hari</b></div>' +
      '<div><span>Posisi mobil</span><b>' + (o.car ? fy(o.car.d).replace(/^\w+, /, '') : 'Garasi') + '</b></div>' +
      '<div><span>Status mesin</span><b>' + eng + '</b></div>';
    b.appendChild(k);
    var back = el('button', 'rcsh-x', 'Kembali');
    back.type = 'button';
    back.addEventListener('click', function () { openSheet(m, d); });
    b.appendChild(back);
    q('#rcsh-t', t).textContent = 'Telemetry · ' + s.names[m];
    q('#rcsh-s', t).textContent = o.car ? 'Mobil parkir di ' + fy(o.car.d) : 'Belum ada setoran — standby di garasi';
  }
  function game(kind, t) {
    var m = +t.dataset.m, d = t.dataset.d;
    if (kind === 'tele') { telemetryCard(m, d); return; }
    var cell = q('#race .ln.pos[data-m="' + m + '"]');
    if (kind === 'honk') {
      var car = cell ? cell.querySelector('.rc-car') : null;
      var host = car ? cell : q('#race .rh[data-m="' + m + '"]');
      if (!host) return;
      closeSheet();
      if (host.classList.contains('rc-car')) {
        host.classList.remove('honk');
        void host.offsetWidth;
        host.classList.add('honk');
        toss2(host, 'honk', 1500);
      } else {
        for (var i = 0; i < 3; i++) {
          var w = el('i', 'rc-wave');
          w.style.animationDelay = i * 150 + 'ms';
          w.style.top = '50%';
          host.appendChild(w);
          toss(w, 1500 + i * 150);
        }
      }
      try { if (navigator.vibrate) navigator.vibrate(30); } catch (e) {}
      return;
    }
    if (!cell) return;
    closeSheet();
    var c2 = cell.querySelector('.rc-car');
    if (c2) {
      c2.classList.remove('nitro');
      void c2.offsetWidth;
      c2.classList.add('nitro');
      toss2(c2, 'nitro', 1200);
    }
    for (var k = 0; k < 9; k++) {
      var sp = el('i', 'rc-spark');
      sp.style.setProperty('--sx', Math.round((Math.random() - 0.5) * 46) + 'px');
      sp.style.left = (46 + Math.round((Math.random() - 0.5) * 28)) + '%';
      sp.style.animationDelay = Math.round(Math.random() * 220) + 'ms';
      sp.style.background = k % 2 ? '#8ef7ff' : '#ffcf6b';
      cell.appendChild(sp);
      toss(sp, 1300);
    }
  }
  function toss2(n, cls, ms) { setTimeout(function () { if (n) n.classList.remove(cls); }, ms); }

  /* ---------- pasang & pantau render ---------- */
  function sig() {
    var s = data();
    if (!s) return '';
    var acc = '';
    for (var i = 0; i < s.rows.length; i++) {
      var r = s.rows[i];
      acc += r.d + (r.kam ? 'k' : '') + r.p.join(',') + ';';
    }
    return s.names.join('|') + '#' + (showAll() ? '1' : '0') + '#' + acc.length + acc;
  }
  function maybe() {
    var g = sig();
    if (!g) return;
    if (g === SIG) return;
    SIG = g;
    try { build(); } catch (e) {}
  }

  var hs = D.getElementById('hs');
  if (hs) {
    hs.parentNode.addEventListener('click', function (e) {
      var c = e.target.closest ? e.target.closest('.ln') : null;
      if (!c || !c.getAttribute('data-m')) return;
      e.preventDefault();
      openSheet(+c.getAttribute('data-m'), c.getAttribute('data-d'));
    });
    hs.parentNode.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      var c = e.target.closest ? e.target.closest('.ln') : null;
      if (!c || !c.getAttribute('data-m')) return;
      e.preventDefault();
      openSheet(+c.getAttribute('data-m'), c.getAttribute('data-d'));
    });
  }
  D.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeSheet(); });

  maybe();
  if (W.MutationObserver) {
    var T = 0;
    new W.MutationObserver(function () {
      clearTimeout(T);
      T = setTimeout(function () { try { maybe(); } catch (e) {} }, 160);
    }).observe(D.body, { childList: true, subtree: true });
  }
  W.addEventListener('pxa', function () {
    var t = D.getElementById('race');
    if (t && !REDUCE) { t.style.animation = 'none'; void t.offsetWidth; t.style.animation = ''; }
  });
})();
