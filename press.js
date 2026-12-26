/* press.js — fitur tersembunyi situs anggota:
   tekan lama tombol "Lapor" di bar bawah (kanan) selama 3 detik -> pindah ke situs admin.
   Ketukan biasa tetap membuka halaman Lapor seperti biasa. */
(function () {
  'use strict';
  var D = document;
  var TUJUAN = 'https://zburngoo-bot.github.io/bukukasaud/';
  var MS = 3000;
  var t = null, btn = null, fired = false, sx = 0, sy = 0;

  var css = [
    "#hpb button{position:relative;overflow:hidden}",
    "#hpb button.lp-on{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}",
    "#hpb button.lp-on::after{content:'';position:absolute;left:12%;right:12%;bottom:3px;height:2.5px;border-radius:2px;background:linear-gradient(90deg,#ffbe3d,#5ad2ff);transform-origin:left center;animation:lpFill2 3s linear forwards}",
    "@keyframes lpFill2{from{transform:scaleX(0)}to{transform:scaleX(1)}}",
    "@media(prefers-reduced-motion:reduce){#hpb button.lp-on::after{animation:none}}"
  ].join('\n');
  var s = D.createElement('style');
  s.id = 'lpcss';
  s.textContent = css;
  D.head.appendChild(s);

  function target(e) {
    var el = e && e.target;
    if (!el || !el.closest) return null;
    var b = el.closest('#hpb button');
    if (!b || b.dataset.tab !== 'lapor') return null;
    return b;
  }
  function stop() {
    if (t) { clearTimeout(t); t = null; }
    if (btn) { btn.classList.remove('lp-on'); btn = null; }
  }
  function go() {
    stop();
    fired = true;
    try { location.href = TUJUAN; } catch (e) {}
  }
  function down(e) {
    if (e && typeof e.button === 'number' && e.button > 0) return;
    var b = target(e);
    if (!b) return;
    stop();
    fired = false;
    btn = b;
    sx = (e && e.clientX) || 0;
    sy = (e && e.clientY) || 0;
    b.classList.add('lp-on');
    t = setTimeout(go, MS);
  }
  function move(e) {
    if (!t) return;
    var dx = Math.abs(((e && e.clientX) || 0) - sx);
    var dy = Math.abs(((e && e.clientY) || 0) - sy);
    if (dx > 12 || dy > 12) stop();
  }
  function click(e) {
    if (!fired) return;
    fired = false;
    e.preventDefault();
    e.stopImmediatePropagation();
  }
  function menu(e) { if (target(e)) e.preventDefault(); }

  D.addEventListener('pointerdown', down, true);
  D.addEventListener('pointerup', stop, true);
  D.addEventListener('pointercancel', stop, true);
  D.addEventListener('pointermove', move, true);
  D.addEventListener('click', click, true);
  D.addEventListener('contextmenu', menu, true);
  D.addEventListener('visibilitychange', function () { if (D.hidden) stop(); });
  window.addEventListener('blur', stop);
})();
