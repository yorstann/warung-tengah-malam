// Warung Tengah Malam — input, timer, sound and screenshot staging.
'use strict';
(function () {
  var E = WarungEngine, R = WarungRender;
  var canvas = document.getElementById('game');
  var ctx = canvas.getContext('2d');
  var params = new URLSearchParams(location.search);
  var shot = params.get('shot');
  var state, ui = { modal: 'menu', message: '', selected: null, keypadBuffer: '' };
  var audio = null;

  if (shot && shot !== 'menu') {
    state = E.stagedRun(parseInt(shot, 10));
    ui.modal = null;
    ui.message = shot === '1' ? 'Hint 1/3 (−75): ada yang disembunyikan di lantai.' : '';
    ui.toastBottom = shot === '1';
  } else {
    state = E.newRun();
    if (shot === 'menu') ui.modal = 'menu';
  }
  window.__state = state;
  window.__ui = ui;

  function beep(freq, dur, type, gain) {
    try {
      if (!audio) audio = new (window.AudioContext || window.webkitAudioContext)();
      var o = audio.createOscillator(), g = audio.createGain();
      o.type = type || 'sine'; o.frequency.value = freq;
      g.gain.setValueAtTime(gain || 0.06, audio.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + dur);
      o.connect(g); g.connect(audio.destination);
      o.start(); o.stop(audio.currentTime + dur);
    } catch (e) { /* sound is decoration */ }
  }
  function snd(ok) {
    if (ok) { beep(660, 0.12); setTimeout(function () { beep(880, 0.16); }, 90); }
    else beep(180, 0.2, 'square', 0.04);
  }

  function say(res) {
    ui.message = res.message;
    snd(res.ok);
    if (state.escaped) { ui.modal = null; beep(523, 0.3); setTimeout(function () { beep(784, 0.4); }, 180); }
    draw();
  }
  function doAct(action, arg) { say(E.act(state, action, arg)); }

  function draw() { R.draw(ctx, state, ui); }
  draw();

  if (!shot) {
    setInterval(function () {
      if (ui.modal !== 'menu' && state.started && !state.escaped) {
        E.tick(state, 1);
        if (state.timeLeft <= 0) {
          ui.message = 'Fajar tiba dan warung dibuka dari luar. Coba lagi! (R)';
          ui.modal = 'menu'; state = E.newRun(); window.__state = state;
        }
        draw();
      }
    }, 1000);
  }

  function inBox(x, y, bx, by, bw, bh) { return x >= bx && x <= bx + bw && y >= by && y <= by + bh; }

  function inventoryClick(x, y) {
    var ids = Object.keys(E.ITEMS);
    for (var i = 0; i < ids.length; i++) {
      if (inBox(x, y, 176 + i * 152, 646, 140, 64) && E.has(state, ids[i])) {
        ui.selected = ids[i];
        if (ids[i] === 'struk') { ui.modal = 'journal'; ui.message = 'Struk: Kopi, Gorengan, Indomie, Teh.'; }
        else if (ids[i] === 'kartu-gudang' && !E.solved(state, 'gudang')) {
          E.act(state, 'gesek-kartu'); ui.modal = 'keypad'; ui.keypadBuffer = '';
          ui.message = 'Kartu diterima. Masukkan kode 4 angka.';
        } else {
          ui.message = E.ITEMS[ids[i]].name + ' dipilih — klik benda yang mau dibuka.';
        }
        snd(true); draw(); return true;
      }
    }
    return false;
  }

  function hudClick(x, y) {
    if (inBox(x, y, 1096, 9, 88, 40)) {
      ui.modal = ui.modal === 'journal' ? null : 'journal'; draw(); return true;
    }
    if (inBox(x, y, 1192, 9, 80, 40)) { doAct('hint'); return true; }
    var tabs = ['ke-warung', 'ke-dapur', 'ke-gudang'];
    for (var i = 0; i < 3; i++) {
      if (inBox(x, y, 944 + i * 110, 592, 102, 38)) { ui.modal = null; doAct(tabs[i]); return true; }
    }
    return false;
  }

  function modalClick(x, y) {
    if (ui.modal === 'menu') {
      if (inBox(x, y, 520, 452, 240, 68)) {
        ui.modal = null; state.started = true;
        ui.message = 'Terkunci! Periksa keset yang miring di depan rolling door.';
        snd(true); draw();
      }
      return true;
    }
    if (ui.modal === 'journal') { ui.modal = null; draw(); return true; }
    if (ui.modal === 'keypad') {
      var keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'HAPUS', '0', 'BUKA'];
      for (var i = 0; i < keys.length; i++) {
        var kx = 500 + (i % 3) * 96, ky = 300 + Math.floor(i / 3) * 66;
        if (inBox(x, y, kx, ky, 88, 56)) {
          var k = keys[i];
          if (k === 'HAPUS') ui.keypadBuffer = ui.keypadBuffer.slice(0, -1);
          else if (k === 'BUKA') {
            var res = E.act(state, 'keypad', ui.keypadBuffer);
            ui.keypadBuffer = '';
            if (res.ok) ui.modal = null;
            say(res); return true;
          } else if (ui.keypadBuffer.length < 4) ui.keypadBuffer += k;
          beep(520, 0.06); draw(); return true;
        }
      }
      if (!inBox(x, y, 440, 120, 400, 470)) { ui.modal = null; draw(); }
      return true;
    }
    if (ui.modal === 'brankas') {
      for (var d = 0; d < 3; d++) {
        var dx = 510 + d * 130;
        if (inBox(x, y, dx - 42, 238, 84, 44)) { E.act(state, 'dial', [d, state.dials[d] + 1]); beep(600, 0.05); draw(); return true; }
        if (inBox(x, y, dx - 42, 422, 84, 44)) { E.act(state, 'dial', [d, state.dials[d] - 1]); beep(480, 0.05); draw(); return true; }
      }
      if (inBox(x, y, 540, 490, 200, 56)) {
        var r = E.act(state, 'brankas');
        if (r.ok) ui.modal = null;
        say(r); return true;
      }
      if (!inBox(x, y, 390, 130, 500, 440)) { ui.modal = null; draw(); }
      return true;
    }
    if (ui.modal === 'kompor') {
      var cols = ['biru', 'kuning', 'merah'];
      for (var c = 0; c < 3; c++) {
        var cx = 510 + c * 130;
        if (Math.hypot(x - cx, y - 340) <= 56) {
          var rr2 = E.act(state, 'kompor', cols[c]);
          if (E.solved(state, 'kompor')) ui.modal = null;
          say(rr2); return true;
        }
      }
      if (!inBox(x, y, 390, 150, 500, 400)) { ui.modal = null; draw(); }
      return true;
    }
    return false;
  }

  function roomClick(x, y) {
    if (state.room === 'warung') {
      if (inBox(x, y, 564, 548, 196, 42)) return doAct('keset');
      if (inBox(x, y, 60, 540, 280, 96)) return doAct('laci');
      if (inBox(x, y, 1136, 70, 104, 110)) return doAct('kipas');
      if (inBox(x, y, 824, 196, 168, 344)) {
        if (E.solved(state, 'gudang')) return doAct('ke-gudang');
        if (E.has(state, 'kartu-gudang')) E.act(state, 'gesek-kartu');
        ui.modal = 'keypad'; ui.keypadBuffer = '';
        ui.message = E.has(state, 'kartu-gudang')
          ? 'Kartu diterima. Kode dari harga menu + urutan struk.'
          : 'Keypad mati. Butuh kartu gudang dari brankas dapur.';
        draw(); return;
      }
      if (inBox(x, y, 1024, 196, 196, 344)) return doAct('pintu-dapur');
      if (inBox(x, y, 392, 196, 430, 344)) {
        if (!state.engkolPasang && E.has(state, 'engkol')) return doAct('pasang-engkol');
        if (!state.gembokTerbuka) return doAct('gembok');
        return doAct('putar-engkol');
      }
      if (inBox(x, y, 44, 196, 238, 272)) {
        ui.message = 'Papan menu: Kopi 7 · Teh 3 · Indomie 9 · Gorengan 2.';
        snd(true); draw(); return;
      }
      if (inBox(x, y, 60, 84, 200, 104)) {
        ui.message = 'Jam berhenti 11:47. Kalender menunjukkan tanggal 22.';
        snd(true); draw(); return;
      }
    } else if (state.room === 'dapur') {
      if (inBox(x, y, 356, 330, 372, 296)) {
        if (E.solved(state, 'kompor')) { ui.message = 'Catatan oven: jam 11:47, tanggal 22.'; draw(); return; }
        ui.modal = 'kompor'; draw(); return;
      }
      if (inBox(x, y, 772, 210, 330, 330)) {
        if (E.solved(state, 'brankas')) { ui.message = 'Brankas sudah kosong.'; draw(); return; }
        ui.modal = 'brankas'; draw(); return;
      }
      if (inBox(x, y, 52, 196, 262, 252)) {
        ui.message = 'Kartu resep: nyalakan BIRU, lalu KUNING, terakhir MERAH.';
        snd(true); draw(); return;
      }
      if (inBox(x, y, 1136, 250, 104, 290)) {
        ui.message = 'Kulkas berisi es teh dan sambal. Tidak ada kunci.';
        draw(); return;
      }
    } else if (state.room === 'gudang') {
      if (inBox(x, y, 936, 210, 292, 330)) return doAct('ambil-engkol');
      if (inBox(x, y, 52, 210, 190, 330)) return doAct('ke-warung');
      if (inBox(x, y, 292, 222, 588, 320)) {
        ui.message = 'Kardus kopi, gula, beras. Yang kamu butuh: engkol di dinding kanan.';
        draw(); return;
      }
    } else if (state.room === 'escape') {
      ui.message = 'Skor final ' + E.score(state) + '. Tekan R untuk main lagi.';
      draw(); return;
    }
    ui.message = 'Tidak ada apa-apa di situ. Ikuti tujuan di kiri bawah.';
    draw();
  }

  canvas.addEventListener('click', function (ev) {
    var rect = canvas.getBoundingClientRect();
    var x = (ev.clientX - rect.left) * (1280 / rect.width);
    var y = (ev.clientY - rect.top) * (720 / rect.height);
    if (hudClick(x, y)) return;
    if (ui.modal) { modalClick(x, y); return; }
    if (inventoryClick(x, y)) return;
    roomClick(x, y);
  });

  document.addEventListener('keydown', function (ev) {
    var k = ev.key.toLowerCase();
    if (k === 'escape') { ui.modal = null; draw(); return; }
    if (k === 'r' && (state.escaped || ui.modal === 'menu')) {
      state = E.newRun(); window.__state = state;
      ui = { modal: 'menu', message: '', selected: null, keypadBuffer: '' };
      window.__ui = ui; draw(); return;
    }
    if (ui.modal === 'keypad' && /^[0-9]$/.test(k)) {
      if (ui.keypadBuffer.length < 4) ui.keypadBuffer += k;
      draw(); return;
    }
    if (ui.modal === 'keypad' && k === 'enter') {
      var res = E.act(state, 'keypad', ui.keypadBuffer);
      ui.keypadBuffer = ''; if (res.ok) ui.modal = null; say(res); return;
    }
    if (k === 'j') { ui.modal = ui.modal === 'journal' ? null : 'journal'; draw(); return; }
    if (k === 'h') { doAct('hint'); return; }
    if (k === '1') { ui.modal = null; doAct('ke-warung'); }
    if (k === '2') { ui.modal = null; doAct('ke-dapur'); }
    if (k === '3') { ui.modal = null; doAct('ke-gudang'); }
    if (k === ' ' && ui.modal === 'menu') {
      ui.modal = null; state.started = true;
      ui.message = 'Terkunci! Periksa keset yang miring.'; draw();
    }
  });
})();
