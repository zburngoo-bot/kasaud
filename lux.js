/* lux.js — lapisan warna & gerak untuk Kas SI AUD
   Gaya: hangat, membulat, gerak kenyal seperti film animasi.
   Ringan di HP: hanya transform/opacity + satu latar gradien statis.
   Tidak menyentuh id, data, atau fungsi apa pun dari aplikasi asli. */
(function () {
  'use strict';
  var D = document, W = window, root = D.documentElement;
  root.classList.add('px');
  var reduce = W.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches;

  var css = [

    /* ================= warna ================= */
    /* malam hangat (tema gelap, bawaan) */
    "html.px{--bg:#141A2A;--card:#1D2437;--raised:#28314A;--ink:#F4ECE0;--t2:#BAB1A3;--t3:#918979;--line:rgba(244,236,224,.10);--line2:rgba(244,236,224,.20);--acc:#FF9166;--onacc:#341708;--pos:#5CCB9C;--neg:#FF7B6F;--warn:#EFB65C;--ease:cubic-bezier(.34,1.42,.5,1);--toy:rgba(0,0,0,.35);color-scheme:dark}",
    /* siang hangat (tema terang) */
    "html.px.lt{--bg:#FBF1E1;--card:#FFFCF5;--raised:#F5EAD7;--ink:#33281C;--t2:#6B5E4D;--t3:#9A8A74;--line:#EDE0C9;--line2:#DBCAB0;--acc:#D34B2C;--onacc:#FFF8F0;--pos:#1E8A5F;--neg:#C43C30;--warn:#B0741A;--toy:rgba(120,90,50,.18);color-scheme:light}",

    /* ================= gerak ================= */
    "@keyframes pxIn{0%{opacity:0;transform:translate3d(0,24px,0) scale(.95)}58%{opacity:1;transform:translate3d(0,-4px,0) scale(1.012)}80%{transform:translate3d(0,1px,0) scale(.998)}100%{opacity:1;transform:none}}",
    "@keyframes pxSoft{from{opacity:0;transform:translate3d(0,10px,0)}to{opacity:1;transform:none}}",
    "@keyframes pxPop{0%{opacity:0;transform:scale(.5)}64%{opacity:1;transform:scale(1.08)}100%{transform:scale(1)}}",
    "@keyframes pxBob{0%,100%{transform:translateY(0) rotate(0)}50%{transform:translateY(-3px) rotate(-5deg)}}",
    "@keyframes pxGrow{0%{transform:scaleY(.04)}68%{transform:scaleY(1.05)}100%{transform:scaleY(1)}}",
    "@keyframes pxBounce{0%{transform:none}38%{transform:translateY(-6px) scale(1.09)}70%{transform:translateY(1px) scale(.95)}100%{transform:none}}",
    "@keyframes pxPing{0%{box-shadow:0 0 0 0 color-mix(in srgb,var(--pos) 55%,transparent)}72%,100%{box-shadow:0 0 0 7px transparent}}",
    "@keyframes pxFloat1{0%{transform:translate3d(0,0,0) rotate(0)}50%{transform:translate3d(26px,-46px,0) rotate(16deg)}100%{transform:translate3d(0,0,0) rotate(0)}}",
    "@keyframes pxFloat2{0%{transform:translate3d(0,0,0) rotate(0)}50%{transform:translate3d(-30px,40px,0) rotate(-14deg)}100%{transform:translate3d(0,0,0) rotate(0)}}",
    "@keyframes pxWaveL{from{transform:translate3d(0,0,0)}to{transform:translate3d(-50%,0,0)}}",
    "@keyframes pxWaveR{from{transform:translate3d(-50%,0,0)}to{transform:translate3d(0,0,0)}}",
    "@keyframes pxPage{0%{opacity:0;transform:translate3d(0,14px,0) scale(.985)}62%{opacity:1;transform:translate3d(0,-2px,0) scale(1.004)}100%{opacity:1;transform:none}}",


    /* ================= latar: kotak melayang + ombak bergulir ================= */
    "#lxbg{position:fixed;inset:0;z-index:0;pointer-events:none;overflow:hidden;background:linear-gradient(165deg,color-mix(in srgb,var(--acc) 24%,var(--bg)) 0%,var(--bg) 40%,var(--bg) 62%,color-mix(in srgb,var(--pos) 20%,var(--bg)) 100%)}",
    "#lxbg .sq{position:absolute;display:block;border:1.5px solid color-mix(in srgb,var(--acc) 52%,transparent);opacity:.45;will-change:transform;transform:translate3d(0,0,0)}",
    "#lxbg .wv{position:absolute;left:0;right:0;bottom:-1px;height:24vh;min-height:120px;max-height:240px;pointer-events:none}",
    "#lxbg .wv svg{position:absolute;left:0;bottom:0;width:200%;height:100%;will-change:transform}",
    "#lxbg .wv .w1{color:var(--acc);fill:currentColor;opacity:.14;animation:pxWaveR 26s linear infinite}",
    "#lxbg .wv .w2{color:var(--pos);fill:currentColor;opacity:.11;height:86%;animation:pxWaveL 34s linear infinite}",
    "#lxbg .wv .w3{color:var(--warn);fill:currentColor;opacity:.09;height:72%;animation:pxWaveR 46s linear infinite}",
    "html.px.lt #lxbg .sq{border-color:color-mix(in srgb,var(--acc) 30%,transparent)}",
    "html.px.lt #lxbg{opacity:.95}",
    "html.px .wrap{position:relative;z-index:1}",
    "html.px body{background-attachment:fixed}",

    /* ================= judul & lencana ================= */
    "html.px #gr{font-size:20px;line-height:27px;font-weight:600;letter-spacing:-.01em}",
    "html.px .wrap>header{animation:pxSoft .5s var(--ease) both}",
    "html.px .logo{animation:pxBob 5.5s ease-in-out infinite;transform-origin:50% 70%}",
    "html.px .avt{animation:pxPop .5s var(--ease) .2s both;background:color-mix(in srgb,var(--acc) 16%,var(--raised));border-color:color-mix(in srgb,var(--acc) 34%,var(--line2));font-weight:600}",
    "html.px .ib{border-radius:12px}",

    /* ================= kartu ================= */
    "html.px .card{position:relative;border-radius:22px;border:1px solid var(--line);background:var(--card);box-shadow:inset 0 1px 0 rgba(255,255,255,.07),0 5px 0 -3px var(--toy),0 16px 26px -24px rgba(0,0,0,.55);animation:pxIn .8s var(--ease) both}",
    "html.px .card:nth-of-type(2){animation-delay:.07s}",
    "html.px .card:nth-of-type(3){animation-delay:.13s}",
    "html.px .card:nth-of-type(4){animation-delay:.19s}",
    "html.px .card:nth-of-type(5){animation-delay:.25s}",
    "html.px .card:nth-of-type(6){animation-delay:.31s}",
    "html.px h2{font-size:16.5px;font-weight:600;letter-spacing:-.01em}",
    "@media(hover:hover){html.px .card{transition:transform .3s var(--ease),box-shadow .3s var(--ease)}html.px .card:hover{transform:translateY(-2px);box-shadow:inset 0 1px 0 rgba(255,255,255,.09),0 7px 0 -3px var(--toy),0 22px 30px -24px rgba(0,0,0,.6)}}",

    /* ================= status ================= */
    "html.px .st{border-radius:15px;border:1px solid var(--line);padding:10px 14px;background:color-mix(in srgb,var(--card) 94%,var(--acc));box-shadow:0 3px 0 -2px var(--toy);animation:pxSoft .5s var(--ease) .05s both}",
    "html.px .st::before{animation:pxPing 3.2s ease-out infinite}",

    /* ================= tombol ================= */
    "html.px button{border-radius:14px;font-weight:600;letter-spacing:.005em;transition:transform .16s var(--ease),background-color .18s var(--ease),border-color .18s var(--ease),box-shadow .18s var(--ease),color .18s var(--ease)}",
    "html.px button:active:not(:disabled){transform:scale(.955)}",
    "html.px button.pri,html.px #gt button{border:0;border-radius:16px;background-image:linear-gradient(180deg,color-mix(in srgb,var(--acc) 84%,#fff),var(--acc) 58%,color-mix(in srgb,var(--acc) 86%,#000));color:var(--onacc);box-shadow:0 4px 0 0 color-mix(in srgb,var(--acc) 58%,#000),0 12px 20px -16px color-mix(in srgb,var(--acc) 85%,transparent)}",
    "html.px button.pri:active:not(:disabled),html.px #gt button:active{transform:translateY(3px) scale(.995);box-shadow:0 1px 0 0 color-mix(in srgb,var(--acc) 58%,#000)}",
    "@media(hover:hover){html.px button.pri:hover:not(:disabled),html.px #gt button:hover{background-image:linear-gradient(180deg,color-mix(in srgb,var(--acc) 74%,#fff),color-mix(in srgb,var(--acc) 94%,#000) 62%,color-mix(in srgb,var(--acc) 80%,#000))}}",
    "html.px button[aria-pressed=true]{background-image:linear-gradient(180deg,color-mix(in srgb,var(--acc) 84%,#fff),var(--acc) 60%,color-mix(in srgb,var(--acc) 86%,#000));border-color:transparent;color:var(--onacc)}",

    /* ================= kolom isian ================= */
    "html.px select,html.px textarea,html.px input[type=text],html.px input[type=url],html.px input[type=password]{border-radius:14px;border:1.5px solid var(--line2);background:var(--card);transition:border-color .18s var(--ease),box-shadow .18s var(--ease)}",
    "html.px select:focus,html.px textarea:focus,html.px input:focus{border-color:var(--acc);box-shadow:0 0 0 3px color-mix(in srgb,var(--acc) 20%,transparent);outline:0}",
    "html.px .amt{border-radius:16px;border:1.5px solid var(--line2)}",
    "html.px .amt:focus-within{border-color:var(--acc);box-shadow:0 0 0 3px color-mix(in srgb,var(--acc) 20%,transparent)}",

    /* ================= ringkasan ================= */
    "html.px .ringbox circle:first-child{stroke:var(--line2)}",
    "html.px .ringbox circle:last-of-type{stroke:var(--acc);stroke-linecap:round}",
    "html.px #ring{transition:stroke-dashoffset 1s var(--ease)}",
    "html.px .ringbox b{font-weight:500;letter-spacing:-.02em}",
    "html.px .big,html.px .ringbox b,html.px .grid b,html.px .amtn,html.px .mt b,html.px .amt input,html.px .bc small{font-family:'IBM Plex Sans',system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;font-variant-numeric:tabular-nums}",
    "html.px .big{font-weight:700;letter-spacing:-.03em}",
    "html.px .grid b{font-weight:600;letter-spacing:-.01em}",
    "html.px .amtn{font-weight:600;letter-spacing:-.01em}",
    "html.px .bc small{font-weight:600;color:var(--t2)}",
    "html.px .grid div{border-radius:15px;box-shadow:inset 0 0 0 1px var(--line);background:var(--raised)}",
    "html.px .grid small{color:var(--t3)}",

    /* ================= daftar anggota ================= */
    "html.px .av{border-radius:50%;background:color-mix(in srgb,var(--acc) 14%,var(--raised));color:var(--ink);font-weight:600}",
    "html.px .bar{height:6px;border-radius:5px;background:var(--raised)}",
    "html.px .bar i{border-radius:5px;background-image:linear-gradient(90deg,color-mix(in srgb,var(--acc) 80%,#fff),var(--acc));transition:width .9s var(--ease)}",
    "html.px .stamp{border-radius:10px}",
    "html.px #mem li.mine{border-radius:14px;padding:12px;background:color-mix(in srgb,var(--acc) 9%,transparent);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--acc) 22%,transparent)}",

    /* ================= grafik ================= */
    "html.px #bars .bb{transform-origin:bottom center;border-radius:9px 9px 3px 3px;background-image:linear-gradient(180deg,color-mix(in srgb,var(--acc) 62%,#fff),color-mix(in srgb,var(--acc) 78%,transparent))}",
    "html.px #bars .bc.mine .bb{background-image:linear-gradient(180deg,color-mix(in srgb,var(--acc) 92%,#fff),var(--acc) 72%,color-mix(in srgb,var(--acc) 80%,#000))}",

    /* ================= tabel riwayat ================= */
    "html.px .hist th{background:var(--card);box-shadow:0 1px 0 var(--line2);font-weight:600}",
    "html.px .hist button.c{border-radius:12px}",
    "html.px .hist button.c:active:not(:disabled){transform:scale(.86)}",
    "html.px .hist button.ok::before{background:var(--pos);box-shadow:0 1px 0 color-mix(in srgb,var(--pos) 60%,#000)}",
    "html.px .hist button.no::before{border-color:var(--neg);background:color-mix(in srgb,var(--neg) 14%,transparent)}",
    "html.px .hist button.half::before{border-color:var(--warn);background:linear-gradient(90deg,var(--warn) 50%,transparent 50%)}",
    "html.px .hist button.fu.adv::before{background:var(--acc)}",
    "html.px .hist tr.now td:first-child{color:var(--acc);font-weight:600}",
    "html.px .lg-ok{background:var(--pos)}",
    "html.px.px-in #hs tr{animation:pxSoft .5s var(--ease) both;animation-delay:calc(min(var(--j,0),12)*32ms + 60ms)}",
    "html.px.px-in #mem li,html.px.px-in #hl li{animation:pxSoft .5s var(--ease) both;animation-delay:calc(min(var(--j,0),9)*48ms + 90ms)}",

    /* ================= layar pilih nama ================= */
    "html.px #gt{background:color-mix(in srgb,var(--bg) 90%,transparent)!important;animation:pxSoft .3s var(--ease) both}",
    "html.px #gf{animation:pxIn .7s var(--ease) both}",
    "html.px #gf h1{font-weight:600;letter-spacing:-.01em}",
    "html.px #gf input{border-radius:14px!important}",
    "html.px #gf button{min-height:48px;border-radius:14px!important}",
    "html.px #gf button:active{transform:scale(.97)}",

    /* ================= bar bawah (HP) ================= */
    "html.px .hp-b{left:10px!important;right:10px!important;bottom:calc(8px + env(safe-area-inset-bottom,0px))!important;padding:6px!important;border-radius:24px;border:1px solid var(--line);background:color-mix(in srgb,var(--card) 95%,transparent);box-shadow:0 12px 26px -16px rgba(0,0,0,.6),inset 0 1px 0 rgba(255,255,255,.06)}",
    "html.px .hp-b button{border-radius:17px;transition:transform .2s var(--ease),background-color .2s var(--ease),color .2s var(--ease)}",
    "html.px .hp-b button.act{background:color-mix(in srgb,var(--acc) 13%,transparent);color:var(--ink)}",
    "html.px .hp-b button.act svg{animation:pxBounce .6s var(--ease)}",
    "html.px .hp-b button:active{transform:scale(.9);background:var(--raised)}",

    /* ================= pindah halaman ================= */
    "html.px section[data-hpt]{animation:pxPage .42s var(--ease) both}",
    "html.px .sheet:not([hidden])>div{animation:pxPage .35s var(--ease) both}",

    /* ================= motor listrik: user minta kurang gerak ================= */
    "@media(prefers-reduced-motion:reduce){#lxbg .sq,#lxbg .wv svg{animation:none}html.px .logo,html.px .avt{animation:none}html.px .card,html.px .st,html.px .wrap>header,html.px #gf,html.px #gt,html.px #bars .bb,html.px.px-in #hs tr,html.px.px-in #mem li,html.px.px-in #hl li,html.px .hp-b button.act svg,html.px section[data-hpt],html.px .sheet:not([hidden])>div{animation:none!important}html.px .st::before{animation:none}html.px button,html.px .card,html.px #ring{transition-duration:.01ms!important}}"
  ].join('\n');

  var st = D.createElement('style');
  st.id = 'pxcss';
  st.textContent = css;
  D.head.appendChild(st);
  /* hp.js memuat setelah file ini; pastikan gaya kita tetap menang */
  function last() {
    try { if (D.head.lastElementChild !== st) D.head.appendChild(st); } catch (e) {}
  }
  last();
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', last);
  W.addEventListener('load', last);

  /* latar: kotak melayang di atas gradien + ombak bergulir di bawah */
  var bg = D.getElementById('lxbg');
  if (!bg) {
    bg = D.createElement('div');
    bg.id = 'lxbg';
    bg.setAttribute('aria-hidden', 'true');
    (D.body || root).insertBefore(bg, D.body ? D.body.firstChild : null);
  }
  if (!bg.firstChild) {
    var small = W.innerWidth < 640;
    var SQ = [[6, 12, 30, 26], [20, 30, 18, 32], [34, 7, 38, 24], [47, 46, 22, 35], [60, 18, 32, 28], [73, 58, 20, 31], [85, 9, 34, 25], [91, 40, 16, 29], [11, 68, 22, 33], [63, 78, 26, 27]];
    var cnt = small ? 6 : 10;
    for (var i = 0; i < cnt; i++) {
      var q = SQ[i], sq = D.createElement('div');
      sq.className = 'sq';
      sq.style.left = q[0] + '%';
      sq.style.top = q[1] + '%';
      sq.style.width = Math.round(q[2] * 1.35) + 'px';
      sq.style.height = Math.round(q[2] * 1.35) + 'px';
      sq.style.borderRadius = (i % 3 === 0 ? '50%' : '8px');
      sq.style.opacity = (0.3 + (i % 4) * 0.07).toFixed(2);
      sq.style.animation = 'pxFloat' + (i % 2 ? 2 : 1) + ' ' + q[3] + 's ease-in-out ' + (-i * 2.4).toFixed(1) + 's infinite';
      bg.appendChild(sq);
    }
    var wv = D.createElement('div');
    wv.className = 'wv';
    var wave = 'M0 60 Q75 18 150 60 T300 60 T450 60 T600 60 T750 60 T900 60 T1050 60 T1200 60 V120 H0 Z';
    wv.innerHTML = ['w1', 'w2', 'w3'].map(function (k) {
      return '<svg class="' + k + '" viewBox="0 0 1200 120" preserveAspectRatio="none" aria-hidden="true"><path d="' + wave + '"/></svg>';
    }).join('');
    bg.appendChild(wv);
  }

  /* nominal uang dihitung naik selama 3 detik */
  if (!reduce && W.requestAnimationFrame) {
    var fmtRp = function (n) { return 'Rp' + Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.'); };
    var valRp = function (t) { var m = /(\d[\d.]*)/.exec(t || ''); return m ? Number(m[1].replace(/\./g, '')) || 0 : 0; };
    var watch = function (el, pre) {
      if (!el || el.__pxNum) return;
      var s = { to: 0, cur: 0, from: 0, t0: 0, raf: 0, mine: '' };
      el.__pxNum = s;
      var put = function (v) { s.mine = pre + fmtRp(v); el.textContent = s.mine; };
      var tick = function (now) {
        var p = (now - s.t0) / 3000;
        if (p > 1) p = 1;
        var q = 1 - Math.pow(1 - p, 3);
        s.cur = s.from + (s.to - s.from) * q;
        put(s.cur);
        if (p < 1) s.raf = W.requestAnimationFrame(tick);
        else { s.raf = 0; s.cur = s.to; put(s.to); }
      };
      var go = function (from) {
        s.from = from;
        s.t0 = (W.performance && W.performance.now) ? W.performance.now() : Date.now();
        if (!s.raf) s.raf = W.requestAnimationFrame(tick);
      };
      s.to = valRp(el.textContent);
      if (s.to > 0) go(0);
      if (W.MutationObserver) new MutationObserver(function () {
        if (el.textContent === s.mine) return;
        var v = valRp(el.textContent);
        if (v === s.to) return;
        s.to = v;
        go(s.cur);
      }).observe(el, { childList: true, characterData: true, subtree: true });
    };
    var mount = function () {
      watch(D.getElementById('tot'), '');
      watch(D.getElementById('kl'), '');
      watch(D.getElementById('sisa'), '');
      watch(D.getElementById('owe'), '');
      watch(D.getElementById('tar'), 'dari target ');
    };
    if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', mount);
    else mount();
  }

  /* animasi masuk hanya sekali di awal, supaya tidak berkedip tiap data diperbarui */
  if (!reduce) {
    root.classList.add('px-in');
    W.setTimeout(function () { root.classList.remove('px-in'); }, 2600);
  }
  if ('scrollRestoration' in history) { try { history.scrollRestoration = 'auto'; } catch (e) {} }
})();
