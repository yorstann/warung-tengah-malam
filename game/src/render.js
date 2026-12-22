// Warung Tengah Malam — code-drawn canvas renderer (1280x720).
// Warm amber warung light against teal midnight; every lock, clue, keypad,
// dial and inventory item the brief asks for is a big readable prop.
'use strict';

var WarungRender = (function () {
  var E = (typeof WarungEngine !== 'undefined') ? WarungEngine : null;
  var W = 1280, H = 720;
  var C = {
    night: '#2a1608', night2: '#4a2410', wall: '#f2c879', wall2: '#e8a94e',
    wood: '#6e3a16', wood2: '#8a5228', woodDark: '#2a1608',
    amber: '#ffb020', amber2: '#e85d04', cream: '#fff6e0', paper: '#fdf0d0',
    red: '#c1121f', green: '#2e7d32', teal: '#147a70', ink: '#2a1608',
    steel: '#8a6d4b', steel2: '#6e5232', gold: '#ffb020', pink: '#c1121f'
  };

  function rr(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }
  function box(ctx, x, y, w, h, fill, stroke, lw) {
    ctx.fillStyle = fill; ctx.fillRect(x, y, w, h);
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw || 3; ctx.strokeRect(x, y, w, h); }
  }
  function rbox(ctx, x, y, w, h, r, fill, stroke, lw) {
    rr(ctx, x, y, w, h, r); ctx.fillStyle = fill; ctx.fill();
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw || 3; ctx.stroke(); }
  }
  function txt(ctx, s, x, y, size, color, align, weight, font) {
    ctx.fillStyle = color;
    ctx.font = (weight || 'bold') + ' ' + size + 'px ' + (font || 'Verdana, sans-serif');
    ctx.textAlign = align || 'left'; ctx.textBaseline = 'middle';
    ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 5; ctx.shadowOffsetY = 2;
    ctx.fillText(s, x, y); ctx.restore();
  }
  function circle(ctx, x, y, r, fill, stroke, lw) {
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = fill; ctx.fill();
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw || 3; ctx.stroke(); }
  }
  function glow(ctx, x, y, r, color) {
    var g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, color); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  function lamp(ctx, x, y) {
    var cone = ctx.createLinearGradient(0, y, 0, 620);
    cone.addColorStop(0, 'rgba(255,190,80,0.20)'); cone.addColorStop(1, 'rgba(255,190,80,0)');
    ctx.fillStyle = cone; ctx.beginPath();
    ctx.moveTo(x - 30, y + 16); ctx.lineTo(x + 30, y + 16);
    ctx.lineTo(x + 230, 620); ctx.lineTo(x - 230, 620); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#0a1c22'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(x, 58); ctx.lineTo(x, y - 18); ctx.stroke();
    glow(ctx, x, y + 16, 240, 'rgba(255,170,60,0.42)');
    ctx.beginPath(); ctx.moveTo(x - 42, y + 14); ctx.lineTo(x, y - 24); ctx.lineTo(x + 42, y + 14);
    ctx.closePath(); ctx.fillStyle = '#b3541e'; ctx.fill();
    ctx.strokeStyle = '#7a3410'; ctx.lineWidth = 3; ctx.stroke();
    circle(ctx, x, y + 18, 13, '#ffe9a8');
  }
  function padlock(ctx, x, y, s, open) {
    ctx.strokeStyle = '#d9e6ec'; ctx.lineWidth = 13 * s; ctx.lineCap = 'round';
    ctx.beginPath();
    if (open) ctx.arc(x + 18 * s, y - 34 * s, 34 * s, Math.PI * 0.95, Math.PI * 2.05);
    else ctx.arc(x, y - 30 * s, 34 * s, Math.PI, 0);
    ctx.stroke();
    rbox(ctx, x - 52 * s, y - 34 * s, 104 * s, 88 * s, 14 * s, open ? '#8a9a52' : '#c9932b', '#6e4d10', 4);
    rbox(ctx, x - 52 * s, y - 34 * s, 104 * s, 26 * s, 12 * s, 'rgba(255,255,255,0.22)');
    circle(ctx, x, y + 2 * s, 13 * s, '#3a2a08');
    box(ctx, x - 5 * s, y + 2 * s, 10 * s, 26 * s, '#3a2a08');
  }
  function keyIcon(ctx, x, y, s, color) {
    ctx.strokeStyle = color; ctx.lineWidth = 6 * s; ctx.lineCap = 'round';
    circle(ctx, x - 16 * s, y, 13 * s, 'rgba(0,0,0,0)', color, 6 * s);
    ctx.beginPath(); ctx.moveTo(x - 4 * s, y); ctx.lineTo(x + 30 * s, y);
    ctx.moveTo(x + 18 * s, y); ctx.lineTo(x + 18 * s, y + 13 * s);
    ctx.moveTo(x + 30 * s, y); ctx.lineTo(x + 30 * s, y + 16 * s); ctx.stroke();
  }
  function itemIcon(ctx, icon, x, y) {
    ctx.save(); ctx.translate(x, y);
    if (icon === 'key' || icon === 'key2' || icon === 'padlock-key') {
      keyIcon(ctx, 0, 0, 0.85, icon === 'padlock-key' ? C.gold : '#d9e6ec');
    } else if (icon === 'driver') {
      ctx.strokeStyle = '#d9e6ec'; ctx.lineWidth = 7; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-4, -4); ctx.lineTo(26, -26); ctx.stroke();
      rbox(ctx, -30, 2, 34, 16, 7, C.red, '#8c2428', 2);
    } else if (icon === 'receipt') {
      rbox(ctx, -16, -26, 32, 52, 3, C.paper, '#b89b62', 2);
      ctx.strokeStyle = '#8a6d3b'; ctx.lineWidth = 3;
      [-14, -4, 6, 16].forEach(function (dy) {
        ctx.beginPath(); ctx.moveTo(-10, dy); ctx.lineTo(10, dy); ctx.stroke();
      });
    } else if (icon === 'card') {
      rbox(ctx, -30, -20, 60, 40, 6, C.teal, '#147a70', 3);
      box(ctx, -30, -12, 60, 9, '#0d4f48');
      circle(ctx, 16, 8, 7, C.gold);
    } else if (icon === 'crank') {
      ctx.strokeStyle = '#d9e6ec'; ctx.lineWidth = 8; ctx.lineCap = 'round';
      circle(ctx, -12, 0, 15, 'rgba(0,0,0,0)', '#d9e6ec', 7);
      ctx.beginPath(); ctx.moveTo(-12, 0); ctx.lineTo(18, 0); ctx.lineTo(18, -20); ctx.stroke();
      circle(ctx, 18, -24, 8, C.amber2);
    }
    ctx.restore();
  }

  function roomShell(ctx, wallTop, wallBot) {
    var g = ctx.createLinearGradient(0, 58, 0, 636);
    g.addColorStop(0, wallTop); g.addColorStop(1, wallBot);
    ctx.fillStyle = g; ctx.fillRect(0, 58, W, 578);
    // paper-cut wayang layers: sun disc, roofline silhouettes, batik dots
    glow(ctx, 640, 210, 340, 'rgba(255,176,32,0.55)');
    circle(ctx, 640, 205, 118, 'rgba(255,214,120,0.85)');
    ctx.fillStyle = 'rgba(74,36,16,0.20)';
    ctx.beginPath(); ctx.moveTo(0, 250);
    [160, 90, 320, 170, 480, 80, 640, 160, 800, 80, 960, 170, 1120, 90, 1280, 180].forEach(function (v, i) {
      if (i % 2 === 0) ctx.lineTo(v, [250, 190, 240, 180, 250, 190, 240, 200][i / 2]);
    });
    ctx.lineTo(W, 250); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(193,18,31,0.16)';
    for (var bx = 40; bx < W; bx += 80) for (var by = 300; by < 540; by += 80) {
      ctx.beginPath(); ctx.arc(bx + ((by / 80) % 2) * 40, by, 5, 0, Math.PI * 2); ctx.fill();
    }
    // floor planks in perspective
    ctx.fillStyle = '#2a1608'; ctx.fillRect(0, 540, W, 96);
    ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 3;
    for (var i = 0; i <= 10; i++) {
      ctx.beginPath(); ctx.moveTo(i * 128, 636); ctx.lineTo(240 + i * 80, 540); ctx.stroke();
    }
    ctx.beginPath(); ctx.moveTo(0, 540); ctx.lineTo(W, 540);
    ctx.strokeStyle = '#2c1a08'; ctx.lineWidth = 5; ctx.stroke();
    // ceiling beams
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    [0, 320, 640, 960].forEach(function (x) { ctx.fillRect(x, 58, 26, 44); });
    ctx.fillRect(0, 58, W, 16);
  }

  function menuBoard(ctx, x, y) {
    rbox(ctx, x + 8, y + 10, 238, 272, 10, 'rgba(42,22,8,0.35)');
    rbox(ctx, x, y, 238, 272, 10, '#2a1608', C.red, 6);
    txt(ctx, 'MENU', x + 119, y + 34, 40, C.amber, 'center');
    ctx.strokeStyle = C.amber2; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(x + 24, y + 58); ctx.lineTo(x + 214, y + 58); ctx.stroke();
    var rows = [['KOPI', '7'], ['TEH', '3'], ['INDOMIE', '9'], ['GORENGAN', '2']];
    rows.forEach(function (r, i) {
      var ry = y + 96 + i * 46;
      txt(ctx, r[0], x + 24, ry, r[0].length > 6 ? 23 : 27, C.cream, 'left');
      txt(ctx, r[1], x + 208, ry, 46, C.gold, 'right', 'bold', 'monospace');
    });
  }

  function rollingDoor(ctx, st, x, y, w, h) {
    rbox(ctx, x - 6, y - 6, w + 28, h + 14, 8, 'rgba(42,22,8,0.35)');
    rbox(ctx, x - 14, y - 14, w + 28, h + 14, 8, '#4a2410', '#2a1608', 5);
    for (var i = 0; i < 9; i++) {
      var sy = y + i * (h / 9);
      box(ctx, x, sy, w, h / 9 - 4, i % 2 ? '#3a1e0c' : '#54300f');
      box(ctx, x, sy, w, 5, 'rgba(255,255,255,0.35)');
    }
    txt(ctx, 'ROLLING DOOR', x + w / 2, y + 36, 30, 'rgba(255,246,224,0.85)', 'center');
    if (!st.escaped) { glow(ctx, x + w / 2, y + h / 2 + 34, 200, 'rgba(255,176,32,0.65)'); padlock(ctx, x + w / 2, y + h / 2 + 34, 1.6, st.gembokTerbuka); }
    if (st.engkolPasang) {
      circle(ctx, x + w + 4, y + h - 70, 30, 'rgba(0,0,0,0)', '#d9e6ec', 9);
      ctx.strokeStyle = '#d9e6ec'; ctx.lineWidth = 9; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x + w + 4, y + h - 70); ctx.lineTo(x + w + 34, y + h - 100); ctx.stroke();
      circle(ctx, x + w + 38, y + h - 104, 11, C.amber2);
      txt(ctx, 'ENGKOL', x + w + 6, y + h - 18, 16, C.cream, 'center');
    } else {
      circle(ctx, x + w + 4, y + h - 70, 17, '#16282e', C.steel, 4);
      txt(ctx, 'lubang engkol →', x + w - 86, y + h - 24, 17, '#33505c', 'center');
    }
  }

  function doorProp(ctx, x, y, w, h, label, locked, color) {
    rbox(ctx, x, y, w, h, 8, color, '#10222a', 5);
    rbox(ctx, x + 16, y + 58, w - 32, h - 120, 6, 'rgba(0,0,0,0.18)', 'rgba(255,255,255,0.18)', 2);
    txt(ctx, label, x + w / 2, y + 32, 31, C.cream, 'center');
    circle(ctx, x + w - 28, y + h / 2, 10, C.gold, '#8a6414', 3);
    if (locked) padlock(ctx, x + w / 2, y + h / 2 + 16, 0.8, false);
  }

  function keypadPanel(ctx, st, x, y, big) {
    var w = big ? 210 : 132, h = big ? 300 : 196;
    rbox(ctx, x, y, w, h, 12, '#1c3038', C.steel2, 4);
    txt(ctx, 'KEYPAD', x + w / 2, y + 26, big ? 24 : 19, C.cream, 'center');
    txt(ctx, 'GUDANG', x + w / 2, y + (big ? 54 : 48), big ? 24 : 19, C.cream, 'center');
    var open = E.solved(st, 'gudang');
    rbox(ctx, x + 16, y + (big ? 74 : 66), w - 32, big ? 46 : 36, 6, '#0a1c22', C.teal, 2);
    txt(ctx, open ? '7 2 9 3' : (st.kartuGesek ? '• • • •' : '— — — —'),
      x + w / 2, y + (big ? 98 : 85), big ? 30 : 22, open ? C.green : C.amber, 'center', 'bold', 'monospace');
    var keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#'];
    keys.forEach(function (k, i) {
      var kx = x + 18 + (i % 3) * ((w - 36) / 3);
      var ky = y + (big ? 134 : 112) + Math.floor(i / 3) * (big ? 40 : 21);
      var hot = open && '7293'.indexOf(k) >= 0;
      rbox(ctx, kx + 3, ky, (w - 36) / 3 - 6, big ? 32 : 17, 5,
        hot ? '#1d5c34' : '#2c4752', hot ? C.green : '#47636f', 2);
      txt(ctx, k, kx + (w - 36) / 6, ky + (big ? 17 : 9), big ? 19 : 12, C.cream, 'center', 'bold', 'monospace');
    });
    circle(ctx, x + 20, y + 24, 8, open ? C.green : C.red);
  }

  function drawWarung(ctx, st) {
    roomShell(ctx, '#f7e3b8', '#f0b95e');
    lamp(ctx, 330, 118); lamp(ctx, 950, 118);
    // neon sign
    txt(ctx, 'WARUNG', 640, 118, 88, C.ink, 'center');
    txt(ctx, 'T E N G A H   M A L A M', 640, 170, 31, C.red, 'center');
    rbox(ctx, 470, 186, 340, 7, 3, C.amber2);
    menuBoard(ctx, 44, 196);
    // clock + calendar above menu
    circle(ctx, 104, 128, 40, C.paper, C.woodDark, 6);
    ctx.strokeStyle = C.ink; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(104, 128); ctx.lineTo(104, 102);
    ctx.moveTo(104, 128); ctx.lineTo(128, 140); ctx.stroke();
    txt(ctx, '11:47', 104, 186, 19, C.ink, 'center', 'bold', 'monospace');
    rbox(ctx, 176, 92, 76, 84, 6, C.paper, '#b89b62', 3);
    box(ctx, 176, 92, 76, 24, C.red);
    txt(ctx, '22', 214, 142, 40, C.ink, 'center');
    // rolling door centre
    rollingDoor(ctx, st, 392, 196, 380, 344);
    // gudang door with keypad
    doorProp(ctx, 824, 196, 168, 344, 'GUDANG', false, '#5c211c');
    keypadPanel(ctx, st, 848, 286, false);
    if (E.solved(st, 'gudang')) txt(ctx, 'TERBUKA', 908, 520, 19, C.green, 'center');
    // dapur door
    doorProp(ctx, 1024, 196, 196, 344, 'DAPUR', !E.solved(st, 'dapur'), '#7a3410');
    // fan panel top right
    circle(ctx, 1188, 122, 44, '#203a42', C.steel2, 5);
    ctx.strokeStyle = C.steel; ctx.lineWidth = 7; ctx.lineCap = 'round';
    for (var i = 0; i < 3; i++) {
      var a = i * Math.PI * 2 / 3 + 0.5;
      ctx.beginPath(); ctx.moveTo(1188, 122);
      ctx.lineTo(1188 + Math.cos(a) * 34, 122 + Math.sin(a) * 34); ctx.stroke();
    }
    txt(ctx, E.solved(st, 'kipas') ? 'panel kipas terbuka' : 'panel kipas', 1188, 182, 16, '#6e3a16', 'center');
    // counter + kasir + laci, foreground left
    rbox(ctx, 36, 486, 300, 54, 8, C.wood2, C.woodDark, 4);
    box(ctx, 52, 540, 268, 96, C.wood);
    rbox(ctx, 76, 522, 150, 54, 6, E.solved(st, 'laci') ? '#3d5a34' : '#54300f', C.gold, 3);
    txt(ctx, E.solved(st, 'laci') ? 'LACI TERBUKA' : 'LACI 🔒', 151, 550, 18, C.cream, 'center');
    rbox(ctx, 292, 424, 80, 64, 8, '#2c4752', C.steel2, 3);
    txt(ctx, 'KASIR', 332, 446, 17, C.cream, 'center');
    txt(ctx, 'Rp0', 332, 470, 19, C.green, 'center', 'bold', 'monospace');
    // meja + keset foreground centre-left
    rbox(ctx, 356, 512, 190, 26, 8, C.wood2, C.woodDark, 3);
    box(ctx, 376, 538, 18, 84, C.woodDark); box(ctx, 508, 538, 18, 84, C.woodDark);
    circle(ctx, 420, 496, 17, C.cream, '#b89b62', 3);
    txt(ctx, 'kopi', 420, 496, 12, '#6e4a26', 'center');
    if (E.has(st, 'struk')) {
      ctx.save(); ctx.translate(420, 486); ctx.rotate(-0.03);
      rbox(ctx, -124, -55, 248, 110, 8, C.paper, '#b89b62', 4);
      txt(ctx, 'STRUK TERAKHIR (dari laci)', 0, -36, 17, '#6e4a26', 'center');
      txt(ctx, 'Kopi → Gorengan', 0, -8, 24, C.ink, 'center');
      txt(ctx, 'Indomie → Teh', 0, 18, 24, C.ink, 'center');
      txt(ctx, '= 7 → 2 → 9 → 3', 0, 42, 25, '#8c3b34', 'center', 'bold', 'monospace');
      ctx.restore();
    }
    ctx.save();
    ctx.translate(660, 568); ctx.rotate(E.solved(st, 'keset') ? 0 : -0.07);
    rbox(ctx, -96, -17, 192, 34, 8, '#8c3b34', '#5c211c', 3);
    txt(ctx, E.solved(st, 'keset') ? 'keset (kosong)' : 'KESET MIRING', 0, 1, 17, C.cream, 'center');
    ctx.restore();
  }

  function drawDapur(ctx, st) {
    roomShell(ctx, '#f3d9a4', '#e8a94e');
    lamp(ctx, 420, 118); lamp(ctx, 920, 118);
    txt(ctx, 'DAPUR', 640, 120, 68, C.ink, 'center');
    txt(ctx, 'bau kopi, gas, dan rahasia pemilik warung', 640, 160, 21, '#6e3a16', 'center');
    // recipe card
    rbox(ctx, 52, 196, 262, 230, 10, C.paper, '#b89b62', 5);
    txt(ctx, 'KARTU RESEP', 183, 230, 27, '#6e4a26', 'center');
    txt(ctx, 'urutan nyala tungku:', 183, 264, 19, '#6e4a26', 'center');
    var cols = [['BIRU', '#3a86ff'], ['KUNING', '#ffd60a'], ['MERAH', '#e5484d']];
    cols.forEach(function (c, i) {
      var y = 300 + i * 44;
      circle(ctx, 96, y, 17, c[1], '#54300f', 3);
      txt(ctx, (i + 1) + '. ' + c[0], 126, y, 27, C.ink, 'left');
    });
    // stove with three knobs
    rbox(ctx, 356, 330, 372, 210, 12, '#33454e', C.steel2, 5);
    txt(ctx, 'KOMPOR 3 TUNGKU', 542, 362, 24, C.cream, 'center');
    cols.forEach(function (c, i) {
      var x = 436 + i * 106;
      circle(ctx, x, 424, 40, '#16282e', C.steel2, 4);
      var lit = E.solved(st, 'kompor') || st.komporStep > i;
      if (lit) {
        glow(ctx, x, 414, 62, 'rgba(255,160,60,0.45)');
        ctx.beginPath(); ctx.moveTo(x - 16, 424); ctx.quadraticCurveTo(x, 376, x + 16, 424);
        ctx.closePath(); ctx.fillStyle = c[1]; ctx.fill();
      }
      circle(ctx, x, 492, 23, c[1], '#10222a', 4);
      txt(ctx, c[0], x, 528, 15, C.cream, 'center');
    });
    // oven under stove
    rbox(ctx, 396, 544, 292, 42, 8, E.solved(st, 'kompor') ? '#6e4a26' : '#22363f', C.steel2, 3);
    txt(ctx, E.solved(st, 'kompor') ? 'OVEN TERBUKA — catatan: 11:47 · tgl 22' : 'OVEN TERTUTUP',
      542, 566, 18, C.cream, 'center');
    // safe with dials
    rbox(ctx, 772, 210, 330, 330, 16, '#2c4752', '#16282e', 6);
    txt(ctx, 'BRANKAS', 937, 252, 40, C.cream, 'center');
    txt(ctx, 'dial tiga angka', 937, 286, 20, C.steel, 'center');
    st.dials.forEach(function (d, i) {
      var x = 852 + i * 86;
      circle(ctx, x, 372, 38, '#16282e', E.solved(st, 'brankas') ? C.green : C.gold, 5);
      txt(ctx, String(d), x, 374, 44, C.gold, 'center', 'bold', 'monospace');
      txt(ctx, '▲', x, 322, 20, C.amber, 'center');
      txt(ctx, '▼', x, 424, 20, C.amber, 'center');
    });
    rbox(ctx, 852, 456, 170, 52, 10, E.solved(st, 'brankas') ? '#1d5c34' : C.amber2, '#10222a', 3);
    txt(ctx, E.solved(st, 'brankas') ? 'TERBUKA ✓' : 'BUKA', 937, 483, 25, '#10222a', 'center');
    if (E.solved(st, 'brankas')) txt(ctx, 'kartu + kunci gembok diambil', 937, 524, 18, C.green, 'center');
    else if (st.dials.join('-') === '11-47-22') txt(ctx, 'kombinasi pas — tekan BUKA', 937, 524, 18, C.green, 'center');
    else txt(ctx, 'belum lengkap — cek oven', 937, 524, 18, C.amber, 'center');
    // shelf + pans, fridge
    box(ctx, 52, 486, 262, 16, C.wood2);
    [92, 160, 232].forEach(function (x) { circle(ctx, x, 458, 27, C.steel2, '#47636f', 4); });
    txt(ctx, 'panci', 183, 524, 17, '#6e3a16', 'center');
    rbox(ctx, 1136, 250, 104, 290, 10, '#47636f', '#22363f', 4);
    txt(ctx, 'KULKAS', 1188, 292, 19, C.cream, 'center');
    doorProp(ctx, 52, 540, 0, 0, '', false, 'rgba(0,0,0,0)');
    txt(ctx, '← WARUNG (1)', 120, 612, 19, C.cream, 'center');
  }

  function drawGudang(ctx, st) {
    roomShell(ctx, '#f7e3b8', '#eda94e');
    lamp(ctx, 640, 118);
    txt(ctx, 'GUDANG BELAKANG', 640, 120, 62, C.ink, 'center');
    txt(ctx, 'keypad 7-2-9-3 dari harga menu — clue di depan mata', 640, 162, 22, '#6e3a16', 'center');
    rbox(ctx, 392, 178, 496, 34, 8, C.paper, '#b89b62', 3);
    txt(ctx, 'MENU: KOPI 7 · GORENGAN 2 · INDOMIE 9 · TEH 3', 640, 196, 19, C.ink, 'center');
    // keypad door open, left
    doorProp(ctx, 52, 210, 190, 330, 'GUDANG', false, '#5c211c');
    keypadPanel(ctx, st, 82, 300, false);
    txt(ctx, 'TERBUKA ✓', 147, 556, 20, C.green, 'center');
    // shelves with labelled crates
    var labels = ['KOPI', 'GULA', 'BERAS', 'TEH', 'MIE', 'SUSU'];
    labels.forEach(function (lb, i) {
      var x = 292 + (i % 3) * 196, y = 222 + Math.floor(i / 3) * 168;
      rbox(ctx, x, y, 176, 128, 8, i % 2 ? '#8a6238' : '#96602f', C.woodDark, 4);
      ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(x, y + 42); ctx.lineTo(x + 176, y + 42);
      ctx.moveTo(x, y + 86); ctx.lineTo(x + 176, y + 86); ctx.stroke();
      txt(ctx, lb, x + 88, y + 66, 36, C.cream, 'center');
    });
    box(ctx, 282, 356, 610, 16, C.woodDark);
    box(ctx, 282, 524, 610, 16, C.woodDark);
    // crank on wall, right — the hero prop
    rbox(ctx, 944, 220, 292, 330, 14, 'rgba(42,22,8,0.35)');
    rbox(ctx, 936, 210, 292, 330, 14, '#2a1608', C.amber2, 6);
    txt(ctx, 'ENGKOL', 1082, 252, 36, C.cream, 'center');
    txt(ctx, 'ROLLING DOOR', 1082, 290, 24, C.amber, 'center');
    if (!E.has(st, 'engkol')) {
      glow(ctx, 1082, 410, 150, 'rgba(255,170,60,0.35)');
      circle(ctx, 1032, 410, 52, 'rgba(0,0,0,0)', '#d9e6ec', 14);
      ctx.strokeStyle = '#d9e6ec'; ctx.lineWidth = 14; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(1032, 410); ctx.lineTo(1128, 410); ctx.lineTo(1128, 338); ctx.stroke();
      circle(ctx, 1128, 328, 20, C.amber2, '#8c4a10', 3);
      txt(ctx, 'klik untuk ambil', 1082, 506, 20, C.cream, 'center');
    } else {
      txt(ctx, 'engkol sudah', 1082, 392, 24, C.green, 'center');
      txt(ctx, 'di inventory ✓', 1082, 428, 24, C.green, 'center');
      txt(ctx, 'pasang di rolling door', 1082, 486, 20, C.cream, 'center');
    }
    // sacks foreground
    [640, 760].forEach(function (x, i) {
      ctx.beginPath(); ctx.ellipse(x, 592, 66, 42, 0, 0, Math.PI * 2);
      ctx.fillStyle = i % 2 ? '#c9b18a' : '#b89b62'; ctx.fill();
      ctx.strokeStyle = '#8a6d3b'; ctx.lineWidth = 3; ctx.stroke();
    });
    txt(ctx, 'karung beras', 700, 592, 18, '#54300f', 'center');
  }

  function drawEscape(ctx, st) {
    var g = ctx.createLinearGradient(0, 58, 0, 636);
    g.addColorStop(0, '#2b4a7a'); g.addColorStop(0.45, '#c65d7b');
    g.addColorStop(0.75, '#ff9e57'); g.addColorStop(1, '#ffd166');
    ctx.fillStyle = g; ctx.fillRect(0, 58, W, 578);
    glow(ctx, 92, 150, 200, 'rgba(255,220,130,0.75)');
    circle(ctx, 92, 150, 44, '#ffe9a8');
    txt(ctx, 'FAJAR', 92, 214, 22, '#ffe9a8', 'center');
    // warung facade
    box(ctx, 120, 210, 640, 360, '#7a4a26');
    box(ctx, 96, 176, 688, 52, '#54300f');
    txt(ctx, 'WARUNG TENGAH MALAM', 440, 203, 38, C.amber, 'center');
    box(ctx, 250, 300, 380, 270, '#1c3038');
    for (var i = 0; i < 4; i++) box(ctx, 250, 300 + i * 26, 380, 20, '#8fb0bf');
    glow(ctx, 440, 470, 190, 'rgba(255,170,60,0.5)');
    txt(ctx, 'ROLLING DOOR TERBUKA', 440, 452, 26, C.cream, 'center');
    txt(ctx, 'kamu keluar sebelum fajar ✓', 440, 492, 24, C.gold, 'center');
    padlock(ctx, 680, 520, 0.8, true);
    box(ctx, 0, 570, W, 66, '#3a2c22');
    ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 5; ctx.setLineDash([36, 28]);
    ctx.beginPath(); ctx.moveTo(0, 604); ctx.lineTo(W, 604); ctx.stroke(); ctx.setLineDash([]);
    // result panel
    var p = E.scoreParts(st);
    rbox(ctx, 824, 150, 400, 392, 16, 'rgba(13,32,40,0.94)', C.gold, 4);
    txt(ctx, 'KAMU LOLOS!', 1024, 196, 42, C.gold, 'center');
    txt(ctx, '9/9 puzzle · sisa waktu ' + E.fmtTime(st.timeLeft), 1024, 240, 22, C.cream, 'center');
    var rows = [
      ['Bonus lolos', '+' + p.escapePts],
      ['Sisa waktu ' + E.fmtTime(st.timeLeft) + ' × 2', '+' + p.timePts],
      ['Puzzle 9 × 50', '+' + p.puzzlePts],
      ['Hint ' + st.hintsUsed + ' × −75', String(p.hintPts)],
      ['Salah kode ' + st.wrongCodes + ' × −25', String(p.wrongPts)]
    ];
    rows.forEach(function (r, i) {
      var y = 288 + i * 40;
      txt(ctx, r[0], 856, y, 21, C.cream, 'left');
      txt(ctx, r[1], 1192, y, 23, C.amber, 'right', 'bold', 'monospace');
    });
    ctx.strokeStyle = C.gold; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(856, 492); ctx.lineTo(1192, 492); ctx.stroke();
    txt(ctx, 'SKOR FINAL', 856, 522, 26, C.cream, 'left');
    txt(ctx, String(E.score(st)), 1192, 522, 40, C.gold, 'right', 'bold', 'monospace');
  }

  function drawHUD(ctx, st, ui) {
    box(ctx, 0, 0, W, 58, '#2a1608');
    txt(ctx, 'WARUNG TENGAH MALAM', 18, 30, 22, C.amber, 'left');
    // timer
    var danger = st.timeLeft <= 300 && !st.escaped;
    rbox(ctx, 404, 7, 218, 44, 10, danger ? '#5c211c' : '#14363f', danger ? C.red : C.teal, 2);
    txt(ctx, '⏰ ' + E.fmtTime(st.timeLeft), 513, 26, 29, danger ? '#ffb3ab' : C.cream, 'center', 'bold', 'monospace');
    txt(ctx, 'sisa sebelum fajar', 513, 47, 11, C.steel, 'center');
    // puzzle dots
    txt(ctx, 'PUZZLE ' + st.solved.length + '/9', 648, 20, 19, C.cream, 'left');
    for (var i = 0; i < 9; i++) {
      circle(ctx, 656 + i * 24, 42, 8, i < st.solved.length ? C.green : '#2c4752',
        i < st.solved.length ? C.green : '#47636f', 2);
    }
    // score ledger, auditable at a glance
    var p = E.scoreParts(st);
    rbox(ctx, 892, 7, 196, 44, 10, '#14363f', C.gold, 2);
    txt(ctx, 'SKOR ' + E.score(st), 990, 24, 25, C.gold, 'center', 'bold', 'monospace');
    txt(ctx, st.solved.length + '×50' + (st.hintsUsed ? ' −' + st.hintsUsed + '×75' : '') +
      (st.wrongCodes ? ' −' + st.wrongCodes + '×25' : '') + (st.escaped ? ' rincian →' : ''),
      990, 46, 13, C.steel, 'center', 'normal', 'monospace');
    // buttons
    rbox(ctx, 1096, 9, 88, 40, 9, ui.modal === 'journal' ? '#1d5c34' : '#2c4752', C.teal, 2);
    txt(ctx, 'JURNAL ' + st.journal.length, 1140, 30, 16, C.cream, 'center');
    rbox(ctx, 1192, 9, 80, 40, 9, '#5c4632', C.amber, 2);
    txt(ctx, 'HINT−75', 1232, 30, 16, C.cream, 'center');
  }

  function drawInventory(ctx, st, ui) {
    box(ctx, 0, 636, W, 84, '#0a1c22');
    txt(ctx, 'INVENTORY', 18, 664, 17, C.steel, 'left');
    txt(ctx, st.inventory.length + ' barang temuan', 18, 692, 15, C.cream, 'left');
    var ids = Object.keys(E.ITEMS);
    ids.forEach(function (id, i) {
      var x = 176 + i * 152, y = 646;
      var found = E.has(st, id);
      var used = st.usedItems.indexOf(id) >= 0;
      var sel = ui.selected === id;
      rbox(ctx, x, y, 140, 64, 10,
        sel ? '#1d5c34' : (found ? '#1c3038' : '#101e24'),
        sel ? C.green : (found ? C.amber2 : '#2c4752'), sel ? 4 : 2);
      if (found) {
        itemIcon(ctx, E.ITEMS[id].icon, x + 25, y + 32);
        var parts = E.ITEMS[id].name.split(' ');
        txt(ctx, parts[0], x + 59, y + 18, 16, used ? C.steel : C.cream, 'left');
        txt(ctx, parts.slice(1).join(' ') || '', x + 59, y + 37, 16, used ? C.steel : C.cream, 'left');
        txt(ctx, used ? 'terpakai ✓' : 'klik: pakai', x + 59, y + 55, 12,
          used ? C.green : C.amber, 'left', 'normal');
      } else {
        txt(ctx, '?', x + 70, y + 33, 28, '#33505c', 'center');
      }
    });
  }

  function drawObjective(ctx, st, ui) {
    if (st.escaped) return;
    var p = E.currentPuzzle(st);
    if (!p) return;
    var label = 'TUJUAN: ' + p.objective;
    ctx.font = 'bold 19px Verdana, sans-serif';
    var w = Math.min(900, ctx.measureText(label).width + 36);
    rbox(ctx, 18, 592, w, 38, 19, 'rgba(10,28,34,0.88)', C.amber2, 2);
    txt(ctx, label, 36, 612, 19, C.cream, 'left');
    // room tabs
    var tabs = [['1 WARUNG', 'warung', true],
                ['2 DAPUR', 'dapur', E.solved(st, 'dapur')],
                ['3 GUDANG', 'gudang', E.solved(st, 'gudang')]];
    tabs.forEach(function (t, i) {
      var x = 944 + i * 110;
      rbox(ctx, x, 592, 102, 38, 10,
        st.room === t[1] ? '#1d5c34' : (t[2] ? '#2c4752' : '#101e24'),
        st.room === t[1] ? C.green : '#47636f', 2);
      txt(ctx, t[2] ? t[0] : t[0] + ' 🔒', x + 51, 612, 15, t[2] ? C.cream : C.steel, 'center');
    });
    if (ui.message) {
      ctx.font = 'bold 20px Verdana, sans-serif';
      var mw = Math.min(980, ctx.measureText(ui.message).width + 44);
      var mx = ui.toastBottom ? W - mw - 18 : (W - mw) / 2;
      var my = ui.toastBottom ? 540 : 66;
      rbox(ctx, mx, my, mw, 44, 12, 'rgba(10,28,34,0.94)', C.gold, 3);
      txt(ctx, ui.message, mx + mw / 2, my + 23, 20, C.cream, 'center');
    }
  }

  function dim(ctx) { ctx.fillStyle = 'rgba(4,14,18,0.62)'; ctx.fillRect(0, 58, W, 578); }

  function drawKeypadModal(ctx, st, ui) {
    dim(ctx);
    rbox(ctx, 440, 120, 400, 470, 18, '#1c3038', C.teal, 4);
    txt(ctx, 'KEYPAD GUDANG', 640, 162, 32, C.cream, 'center');
    txt(ctx, st.kartuGesek ? 'kartu diterima ✓ — masukkan 4 angka' : 'gesek kartu gudang dulu',
      640, 198, 19, st.kartuGesek ? C.green : C.amber, 'center');
    rbox(ctx, 500, 222, 280, 58, 10, '#0a1c22', C.teal, 3);
    var buf = (ui.keypadBuffer || '');
    txt(ctx, buf ? buf.split('').join(' ') : '• • • •', 640, 252, 38, C.amber, 'center', 'bold', 'monospace');
    var keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'HAPUS', '0', 'BUKA'];
    keys.forEach(function (k, i) {
      var x = 500 + (i % 3) * 96, y = 300 + Math.floor(i / 3) * 66;
      rbox(ctx, x, y, 88, 56, 10, k === 'BUKA' ? '#1d5c34' : '#2c4752',
        k === 'BUKA' ? C.green : '#47636f', 2);
      txt(ctx, k, x + 44, y + 29, k.length > 1 ? 18 : 28, C.cream, 'center', 'bold', 'monospace');
    });
    txt(ctx, 'clue: struk urutan menu × harga di papan menu', 640, 578, 17, C.steel, 'center');
  }

  function drawBrankasModal(ctx, st) {
    dim(ctx);
    rbox(ctx, 390, 130, 500, 440, 18, '#2c4752', C.gold, 4);
    txt(ctx, 'BRANKAS DIAL', 640, 176, 36, C.cream, 'center');
    txt(ctx, 'putar tiga dial ke kombinasi yang benar', 640, 212, 20, C.steel, 'center');
    st.dials.forEach(function (d, i) {
      var x = 510 + i * 130;
      rbox(ctx, x - 42, 238, 84, 44, 10, '#1c3038', C.amber, 2);
      txt(ctx, '▲ +', x, 261, 24, C.amber, 'center', 'bold', 'monospace');
      circle(ctx, x, 352, 54, '#16282e', C.gold, 6);
      txt(ctx, String(d), x, 354, 48, C.cream, 'center', 'bold', 'monospace');
      rbox(ctx, x - 42, 422, 84, 44, 10, '#1c3038', C.amber, 2);
      txt(ctx, '▼ −', x, 445, 24, C.amber, 'center', 'bold', 'monospace');
    });
    rbox(ctx, 540, 490, 200, 56, 12, C.amber2, '#10222a', 3);
    txt(ctx, 'BUKA BRANKAS', 640, 519, 24, '#10222a', 'center');
  }

  function drawKomporModal(ctx, st) {
    dim(ctx);
    rbox(ctx, 390, 150, 500, 400, 18, '#33454e', C.amber, 4);
    txt(ctx, 'DIAL KOMPOR', 640, 198, 36, C.cream, 'center');
    txt(ctx, 'nyalakan sesuai kartu resep', 640, 234, 21, C.steel, 'center');
    var cols = [['biru', 'BIRU', '#3a86ff'], ['kuning', 'KUNING', '#ffd60a'], ['merah', 'MERAH', '#e5484d']];
    cols.forEach(function (c, i) {
      var x = 510 + i * 130;
      var lit = E.solved(st, 'kompor') || st.komporStep > i;
      if (lit) glow(ctx, x, 320, 80, 'rgba(255,160,60,0.5)');
      circle(ctx, x, 340, 52, c[2], '#10222a', 5);
      txt(ctx, c[1], x, 342, 19, '#10222a', 'center');
      txt(ctx, lit ? 'menyala ✓' : 'klik knob', x, 420, 18, lit ? C.green : C.steel, 'center');
    });
    txt(ctx, 'progres urutan: ' + st.komporStep + '/3', 640, 486, 24, C.cream, 'center', 'bold', 'monospace');
  }

  function drawJournal(ctx, st) {
    rbox(ctx, 812, 70, 450, 556, 16, 'rgba(13,32,40,0.96)', C.teal, 3);
    txt(ctx, '📓 JURNAL PETUNJUK', 1037, 108, 27, C.gold, 'center');
    var y = 152;
    st.journal.slice(-7).forEach(function (line) {
      // simple wrap at ~38 chars
      var words = line.split(' '), cur = '';
      words.forEach(function (wd) {
        if ((cur + ' ' + wd).length > 38) {
          txt(ctx, '• ' + cur, 840, y, 18, C.cream, 'left', 'normal'); y += 26; cur = wd;
        } else cur = cur ? cur + ' ' + wd : wd;
      });
      if (cur) { txt(ctx, '• ' + cur, 840, y, 18, C.cream, 'left', 'normal'); y += 34; }
    });
    var p = E.currentPuzzle(st);
    if (p) {
      y += 6;
      txt(ctx, 'Puzzle sekarang: ' + p.title, 840, y, 19, C.amber, 'left'); y += 32;
      var tier = st.hintTier[p.id] || 0;
      for (var i = 0; i < tier; i++) {
        txt(ctx, 'Hint ' + (i + 1) + ': ' + p.hints[i], 840, y, 17, C.steel, 'left', 'normal'); y += 28;
      }
      txt(ctx, 'Tekan H untuk hint berikutnya (−75)', 840, 596, 17, C.steel, 'left', 'normal');
    }
  }

  function drawMenu(ctx, st) {
    roomShell(ctx, '#1e5561', '#14363f');
    lamp(ctx, 330, 118); lamp(ctx, 950, 118);
    glow(ctx, 640, 210, 380, 'rgba(255,140,46,0.35)');
    txt(ctx, 'WARUNG', 640, 196, 116, C.ink, 'center');
    txt(ctx, 'T E N G A H   M A L A M', 640, 262, 40, C.cream, 'center');
    txt(ctx, 'Kamu terkunci di warung kopi tengah malam. Pemiliknya hilang.', 640, 330, 25, C.cream, 'center');
    txt(ctx, '3 ruangan · 9 puzzle saling mengunci · keypad · dial · inventory', 640, 370, 23, C.gold, 'center');
    txt(ctx, 'Keluar sebelum fajar: 45:00. Clue terbesar ada di depan matamu.', 640, 408, 23, C.cream, 'center');
    rbox(ctx, 520, 452, 240, 68, 14, C.amber2, '#10222a', 3);
    txt(ctx, '▶  MULAI', 640, 487, 34, '#10222a', 'center');
    txt(ctx, 'Klik benda untuk memeriksa · klik inventory untuk memakai · 1/2/3 pindah ruangan · J jurnal · H hint',
      640, 566, 19, C.steel, 'center', 'normal');
    txt(ctx, 'Skor = 1000 + sisa detik×2 + puzzle×50 − hint×75 − salah kode×25',
      640, 600, 19, C.steel, 'center', 'normal', 'monospace');
  }

  function draw(ctx, st, ui) {
    ui = ui || {};
    ctx.clearRect(0, 0, W, H);
    if (ui.modal === 'menu') { drawMenu(ctx, st); drawHUD(ctx, st, ui); drawInventory(ctx, st, ui); return; }
    if (st.room === 'dapur') drawDapur(ctx, st);
    else if (st.room === 'gudang') drawGudang(ctx, st);
    else if (st.room === 'escape') drawEscape(ctx, st);
    else drawWarung(ctx, st);
    var vg = ctx.createRadialGradient(640, 340, 380, 640, 340, 820);
    vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(74,36,16,0.42)');
    ctx.fillStyle = vg; ctx.fillRect(0, 58, W, 578);
    drawObjective(ctx, st, ui);
    if (ui.modal === 'keypad') drawKeypadModal(ctx, st, ui);
    if (ui.modal === 'brankas') drawBrankasModal(ctx, st);
    if (ui.modal === 'kompor') drawKomporModal(ctx, st);
    if (ui.modal === 'journal') drawJournal(ctx, st);
    drawHUD(ctx, st, ui);
    drawInventory(ctx, st, ui);
  }

  return { draw: draw, W: W, H: H };
})();

if (typeof module !== 'undefined' && module.exports) module.exports = WarungRender;
