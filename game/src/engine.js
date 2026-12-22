// Warung Tengah Malam — deterministic escape-room engine (seed 2212).
// One genuine run powers the game, the logic tests and every screenshot:
// the staged shots below are reached by playing the same actions a player
// clicks, in order, through act(). No shot state is hand-assembled.
'use strict';

var WarungEngine = (function () {
  var SEED = 2212;
  var TIME_LIMIT = 45 * 60; // 45:00 until dawn
  var KEYPAD_CODE = '7293'; // Kopi 7, Gorengan 2, Indomie 9, Teh 3 (menu board)
  var DIAL_CODE = [11, 47, 22]; // stopped clock 11:47, calendar 22
  var KOMPOR_ORDER = ['biru', 'kuning', 'merah']; // recipe card order

  var ITEMS = {
    'kunci-kecil': { name: 'Kunci Kecil', icon: 'key' },
    'obeng': { name: 'Obeng', icon: 'driver' },
    'struk': { name: 'Struk Pesanan', icon: 'receipt' },
    'kunci-dapur': { name: 'Kunci Dapur', icon: 'key2' },
    'kartu-gudang': { name: 'Kartu Gudang', icon: 'card' },
    'kunci-gembok': { name: 'Kunci Gembok', icon: 'padlock-key' },
    'engkol': { name: 'Engkol Pintu', icon: 'crank' }
  };

  var PUZZLES = [
    { id: 'keset', room: 'warung', title: 'Keset miring di depan meja',
      objective: 'Cari jalan keluar. Periksa keset yang miring itu.',
      hints: ['Ada yang disembunyikan pemilik warung di lantai.',
              'Keset di depan meja tidak rata. Angkat sudutnya.',
              'Klik keset: kunci kecil ada di bawahnya.'] },
    { id: 'laci', room: 'warung', title: 'Laci meja terkunci',
      objective: 'Buka laci meja dengan kunci kecil.',
      hints: ['Kunci kecil itu pasti untuk sesuatu yang kecil juga.',
              'Laci di bawah meja kasir punya lubang kunci mungil.',
              'Pilih Kunci Kecil, lalu klik laci meja.'] },
    { id: 'kipas', room: 'warung', title: 'Panel kipas angin',
      objective: 'Obeng dari laci bisa membuka panel kipas.',
      hints: ['Suara kipasnya tidak wajar, seperti ada benda di dalamnya.',
              'Panel kipas di dinding diikat empat sekrup.',
              'Pilih Obeng, lalu klik panel kipas angin.'] },
    { id: 'dapur', room: 'warung', title: 'Pintu dapur terkunci',
      objective: 'Masuk dapur dengan kunci dari panel kipas.',
      hints: ['Kunci yang baru kamu temukan bukan untuk rolling door.',
              'Pintu di kanan warung menuju dapur.',
              'Pilih Kunci Dapur, lalu klik pintu dapur.'] },
    { id: 'kompor', room: 'dapur', title: 'Dial kompor tiga tungku',
      objective: 'Nyalakan tungku sesuai urutan kartu resep.',
      hints: ['Kartu resep di dinding menyebut tiga warna api.',
              'Urutannya: biru dulu, lalu kuning, terakhir merah.',
              'Klik knob BIRU, KUNING, lalu MERAH. Oven akan terbuka.'] },
    { id: 'brankas', room: 'dapur', title: 'Brankas dial tiga angka',
      objective: 'Buka brankas: angka jam + kalender.',
      hints: ['Catatan di oven menyebut jam yang berhenti dan tanggal.',
              'Jam dinding berhenti 11:47. Kalender menunjukkan 22.',
              'Putar dial brankas ke 11 - 47 - 22, lalu buka.'] },
    { id: 'gudang', room: 'warung', title: 'Keypad pintu gudang',
      objective: 'Kartu gudang mengaktifkan keypad. Kodenya ada di depan mata.',
      hints: ['Struk pesanan menyebut urutan menu, papan menu menyebut harga.',
              'Kopi, Gorengan, Indomie, Teh. Harganya 7, 2, 9, 3.',
              'Gesek Kartu Gudang, lalu tekan keypad 7-2-9-3.'] },
    { id: 'engkol', room: 'gudang', title: 'Engkol rolling door',
      objective: 'Ambil engkol, pasang ke rolling door.',
      hints: ['Rolling door tidak akan naik tanpa engkolnya.',
              'Engkol besar tergantung di dinding gudang.',
              'Klik engkol, kembali ke warung, pasang di rolling door.'] },
    { id: 'gembok', room: 'warung', title: 'Gembok rolling door',
      objective: 'Buka gembok besar dan putar engkol. Fajar menunggu.',
      hints: ['Satu kunci terakhir, satu putaran terakhir.',
              'Kunci gembok dari brankas membuka gembok rolling door.',
              'Pilih Kunci Gembok, klik gembok, lalu putar engkol.'] }
  ];

  function newRun() {
    return {
      seed: SEED,
      room: 'warung',
      started: false,
      escaped: false,
      timeLeft: TIME_LIMIT,
      elapsed: 0,
      solved: [],            // puzzle ids, in solve order
      inventory: [],         // item ids, in find order (never removed)
      usedItems: [],         // items already spent on their lock
      journal: [
        'Pintu rolling terkunci dari dalam. Pemilik warung hilang.',
        'Papan menu: Kopi 7 · Teh 3 · Indomie 9 · Gorengan 2.'
      ],
      hintsUsed: 0,
      hintTier: {},          // puzzleId -> tiers revealed
      wrongCodes: 0,
      komporStep: 0,         // correct knobs in a row
      dials: [0, 0, 0],      // brankas dial positions
      keypadBuffer: '',
      kartuGesek: false,
      engkolPasang: false,
      gembokTerbuka: false,
      log: []
    };
  }

  function has(state, item) { return state.inventory.indexOf(item) >= 0; }
  function solved(state, id) { return state.solved.indexOf(id) >= 0; }
  function currentPuzzle(state) {
    for (var i = 0; i < PUZZLES.length; i++) {
      if (!solved(state, PUZZLES[i].id)) return PUZZLES[i];
    }
    return null;
  }
  function give(state, item) {
    if (!has(state, item)) state.inventory.push(item);
  }
  function solve(state, id, note) {
    if (!solved(state, id)) state.solved.push(id);
    if (note) state.journal.push(note);
    state.log.push('solve:' + id);
  }
  function spend(state, item) {
    if (state.usedItems.indexOf(item) < 0) state.usedItems.push(item);
  }

  // Score, printed in the dossier and on the result screen:
  //   sementara = puzzle*50 - hint*75 - salahKode*25
  //   final     = 1000 + sisaDetik*2 + puzzle*50 - hint*75 - salahKode*25
  function scoreParts(state) {
    return {
      puzzlePts: state.solved.length * 50,
      hintPts: -state.hintsUsed * 75,
      wrongPts: -state.wrongCodes * 25,
      escapePts: state.escaped ? 1000 : 0,
      timePts: state.escaped ? state.timeLeft * 2 : 0
    };
  }
  function score(state) {
    var p = scoreParts(state);
    return p.escapePts + p.timePts + p.puzzlePts + p.hintPts + p.wrongPts;
  }

  function tick(state, seconds) {
    if (!state.started || state.escaped) return state;
    state.elapsed += seconds;
    state.timeLeft = Math.max(0, TIME_LIMIT - state.elapsed);
    return state;
  }
  function setElapsed(state, seconds) {
    state.elapsed = seconds;
    state.timeLeft = Math.max(0, TIME_LIMIT - seconds);
    return state;
  }

  // Every player action. Returns {ok, message} and mutates state.
  function act(state, action, arg) {
    state.started = true;
    var ok = true, msg = '';
    switch (action) {
      case 'keset':
        if (solved(state, 'keset')) { msg = 'Di bawah keset sudah kosong.'; break; }
        give(state, 'kunci-kecil');
        solve(state, 'keset', 'Di bawah keset: kunci kecil berkarat.');
        msg = 'Di bawah keset ada Kunci Kecil!';
        break;
      case 'laci':
        if (solved(state, 'laci')) { msg = 'Laci sudah terbuka.'; break; }
        if (!has(state, 'kunci-kecil')) { ok = false; msg = 'Laci terkunci. Butuh kunci kecil.'; break; }
        spend(state, 'kunci-kecil');
        give(state, 'obeng'); give(state, 'struk');
        solve(state, 'laci', 'Struk pesanan terakhir: Kopi, Gorengan, Indomie, Teh.');
        msg = 'Laci terbuka: Obeng dan Struk Pesanan.';
        break;
      case 'kipas':
        if (solved(state, 'kipas')) { msg = 'Panel kipas sudah terbuka.'; break; }
        if (!has(state, 'obeng')) { ok = false; msg = 'Panel kipas diikat sekrup. Butuh obeng.'; break; }
        spend(state, 'obeng');
        give(state, 'kunci-dapur');
        solve(state, 'kipas', 'Di dalam panel kipas: kunci dapur disembunyikan.');
        msg = 'Di balik panel kipas ada Kunci Dapur!';
        break;
      case 'pintu-dapur':
        if (!solved(state, 'dapur')) {
          if (!has(state, 'kunci-dapur')) { ok = false; msg = 'Pintu dapur terkunci.'; break; }
          spend(state, 'kunci-dapur');
          solve(state, 'dapur', 'Pintu dapur terbuka. Bau kopi dan gas.');
        }
        state.room = 'dapur';
        msg = 'Kamu masuk dapur.';
        break;
      case 'kompor':
        if (solved(state, 'kompor')) { msg = 'Oven sudah terbuka.'; break; }
        if (arg === KOMPOR_ORDER[state.komporStep]) {
          state.komporStep++;
          msg = 'Tungku ' + arg.toUpperCase() + ' menyala. (' + state.komporStep + '/3)';
          if (state.komporStep === 3) {
            solve(state, 'kompor',
              'Catatan di oven: "Jam berhenti 11:47. Jangan lupa tanggal 22."');
            msg = 'Ketiga tungku menyala — oven terbuka! Ada catatan di dalamnya.';
          }
        } else {
          state.komporStep = 0;
          ok = false;
          msg = 'Api padam. Urutannya salah, mulai lagi dari resep.';
        }
        break;
      case 'dial':
        // arg: [index, value]
        state.dials[arg[0]] = ((arg[1] % 60) + 60) % 60;
        msg = 'Dial: ' + state.dials.join(' - ');
        break;
      case 'brankas':
        if (solved(state, 'brankas')) { msg = 'Brankas sudah terbuka.'; break; }
        if (state.dials[0] === DIAL_CODE[0] && state.dials[1] === DIAL_CODE[1] &&
            state.dials[2] === DIAL_CODE[2]) {
          give(state, 'kartu-gudang'); give(state, 'kunci-gembok');
          solve(state, 'brankas', 'Brankas berisi kartu gudang dan kunci gembok besar.');
          msg = 'Brankas terbuka: Kartu Gudang dan Kunci Gembok!';
        } else {
          state.wrongCodes++;
          ok = false;
          msg = 'Brankas menolak. Kombinasi salah (-25).';
        }
        break;
      case 'gesek-kartu':
        if (!has(state, 'kartu-gudang')) { ok = false; msg = 'Keypad mati. Butuh kartu gudang.'; break; }
        state.kartuGesek = true;
        msg = 'Kartu diterima. Keypad menyala, masukkan 4 angka.';
        break;
      case 'keypad':
        if (solved(state, 'gudang')) { state.room = 'gudang'; msg = 'Kamu masuk gudang.'; break; }
        if (!state.kartuGesek) { ok = false; msg = 'Gesek kartu gudang dulu.'; break; }
        if (arg === KEYPAD_CODE) {
          spend(state, 'kartu-gudang');
          solve(state, 'gudang', 'Kode gudang dari harga menu: 7-2-9-3. Pintu terbuka.');
          state.room = 'gudang';
          msg = 'Kode benar! Pintu gudang terbuka.';
        } else {
          state.wrongCodes++;
          ok = false;
          msg = 'Kode salah (-25). Papan menu dan struk menyimpan jawabannya.';
        }
        break;
      case 'ambil-engkol':
        if (has(state, 'engkol')) { msg = 'Engkol sudah kamu bawa.'; break; }
        give(state, 'engkol');
        msg = 'Kamu mengambil Engkol Pintu yang berat.';
        break;
      case 'pasang-engkol':
        if (solved(state, 'engkol')) { msg = 'Engkol sudah terpasang.'; break; }
        if (!has(state, 'engkol')) { ok = false; msg = 'Lubang engkol kosong. Engkolnya di gudang.'; break; }
        spend(state, 'engkol');
        state.engkolPasang = true;
        solve(state, 'engkol', 'Engkol terpasang di rolling door.');
        msg = 'Engkol terpasang. Tinggal gemboknya.';
        break;
      case 'gembok':
        if (state.gembokTerbuka) { msg = 'Gembok sudah terbuka.'; break; }
        if (!has(state, 'kunci-gembok')) { ok = false; msg = 'Gembok besar terkunci. Kuncinya di brankas dapur.'; break; }
        spend(state, 'kunci-gembok');
        state.gembokTerbuka = true;
        msg = 'Gembok besar terbuka! Putar engkolnya.';
        break;
      case 'putar-engkol':
        if (!state.engkolPasang) { ok = false; msg = 'Tidak ada engkol untuk diputar.'; break; }
        if (!state.gembokTerbuka) { ok = false; msg = 'Rolling door tertahan gembok besar.'; break; }
        state.escaped = true;
        state.room = 'escape';
        solve(state, 'gembok', 'Rolling door naik. Fajar di luar warung.');
        msg = 'Kamu keluar! Fajar menyambut di depan warung.';
        break;
      case 'hint': {
        var p = currentPuzzle(state);
        if (!p) { ok = false; msg = 'Semua puzzle selesai.'; break; }
        var tier = state.hintTier[p.id] || 0;
        if (tier >= 3) { ok = false; msg = 'Hint terakhir sudah dibuka untuk puzzle ini.'; break; }
        state.hintTier[p.id] = tier + 1;
        state.hintsUsed++;
        msg = 'Hint ' + (tier + 1) + '/3 (-75): ' + p.hints[tier];
        break;
      }
      case 'ke-warung': state.room = 'warung'; msg = 'Kembali ke ruang warung.'; break;
      case 'ke-dapur':
        if (!solved(state, 'dapur')) { ok = false; msg = 'Pintu dapur masih terkunci.'; break; }
        state.room = 'dapur'; msg = 'Kamu masuk dapur.'; break;
      case 'ke-gudang':
        if (!solved(state, 'gudang')) { ok = false; msg = 'Pintu gudang masih terkunci.'; break; }
        state.room = 'gudang'; msg = 'Kamu masuk gudang.'; break;
      default:
        ok = false; msg = 'Tidak terjadi apa-apa.';
    }
    state.log.push(action + (arg !== undefined ? ':' + arg : '') + (ok ? '' : '!'));
    return { ok: ok, message: msg };
  }

  function fmtTime(sec) {
    var m = Math.floor(sec / 60), s = sec % 60;
    return (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s;
  }

  // The one staged run (seed 2212). Each shot is the same run, later:
  // timer falls, inventory and puzzle count only grow, score reconciles
  // as prior + delta. Elapsed times are honest click pacing.
  function stagedRun(shot) {
    var st = newRun();
    st.started = true;
    // Shot 1 (cover, warung): 3 puzzles, 1 hint, 06:18 elapsed.
    act(st, 'hint');                       // -75, tier 1 on keset
    act(st, 'keset');
    act(st, 'laci');
    act(st, 'kipas');
    setElapsed(st, 6 * 60 + 18);           // sisa 38:42
    if (shot === 1) return st;
    // Shot 2 (dapur): +2 puzzles, dials set 11-47-22 ready to open, 15:45 elapsed.
    act(st, 'pintu-dapur');
    act(st, 'kompor', 'biru'); act(st, 'kompor', 'kuning'); act(st, 'kompor', 'merah');
    act(st, 'dial', [0, 11]); act(st, 'dial', [1, 47]); act(st, 'dial', [2, 22]);
    setElapsed(st, 15 * 60 + 45);          // sisa 29:15
    if (shot === 2) return st;
    // Shot 3 (gudang): +2 puzzles, 23:57 elapsed.
    act(st, 'dial', [2, 22]);
    act(st, 'brankas');
    act(st, 'ke-warung');
    act(st, 'gesek-kartu');
    act(st, 'keypad', KEYPAD_CODE);
    setElapsed(st, 23 * 60 + 57);          // sisa 21:03
    if (shot === 3) return st;
    // Shot 4 (escape): +2 puzzles, 30:24 elapsed, sisa 14:36.
    act(st, 'ambil-engkol');
    act(st, 'ke-warung');
    act(st, 'pasang-engkol');
    act(st, 'gembok');
    setElapsed(st, 30 * 60 + 24);
    act(st, 'putar-engkol');
    return st;
  }

  return {
    SEED: SEED, TIME_LIMIT: TIME_LIMIT, KEYPAD_CODE: KEYPAD_CODE,
    DIAL_CODE: DIAL_CODE, KOMPOR_ORDER: KOMPOR_ORDER,
    ITEMS: ITEMS, PUZZLES: PUZZLES,
    newRun: newRun, act: act, tick: tick, setElapsed: setElapsed,
    score: score, scoreParts: scoreParts, currentPuzzle: currentPuzzle,
    has: has, solved: solved, fmtTime: fmtTime, stagedRun: stagedRun
  };
})();

if (typeof module !== 'undefined' && module.exports) module.exports = WarungEngine;
