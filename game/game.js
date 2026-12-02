/*
 * retroCombs Arcade - BETA (Level 1: PET / Commodore)
 * Plain canvas, no build step, no CDN. Internal resolution 320x240.
 * All art is drawn in code from sprite arrays. Sound is synthesized with Web Audio.
 *
 * Tweak the feel in CONFIG below. Debug: ?debug=1, #debug, or Shift+D three times on the title screen.
 */
(function () {
  'use strict';

  /* ------------------------------------------------------------------ */
  /* CONFIG: every tunable knob lives here                               */
  /* ------------------------------------------------------------------ */
  var CONFIG = {
    // player ship
    player: {
      lives: 3,
      speed: 125,          // px/sec with keyboard
      touchSpeed: 420,     // px/sec max follow speed when dragging
      fireCooldown: 0.2,   // sec between shots
      maxBullets: 3,       // player bullets on screen
      bulletSpeed: 250,    // px/sec
      invulnTime: 2.2,     // sec of blinking safety after a respawn
      respawnTime: 1.2,    // sec before the ship comes back
      hitW: 12, hitH: 20   // forgiving hitbox (sprite is 32x32)
    },
    introTime: 1.6,        // sec the wave banner shows before enemies start entering
    waveClearDelay: 1.4,   // sec pause after a wave is cleared
    waveClearBonus: 500,   // points for clearing a wave

    waves: {
      // Wave 1: VIC-20 swarm. Fast, low value, 1 HP.
      vic20: {
        title: 'WAVE 1', sub: 'VIC-20 SWARM',
        sprite: 'vic20', rows: 3, cols: 8,
        hp: [1, 1, 1],          // HP per row
        points: 50,             // per kill (x2 if killed mid-dive)
        spacingX: 24, spacingY: 16, topY: 40,
        groupSize: 4, groupGap: 0.85, stagger: 0.11,  // fly-in timing
        enterDur: 1.35,         // sec for one enemy to fly into its slot
        swayAmp: 22, swayFreq: 1.5,   // formation sway
        diveEvery: [1.0, 2.0],  // sec between dive bombs
        maxDivers: 2,
        diveSpeed: 120,         // px/sec downward
        diveWobble: 22,
        shootEvery: null,       // VIC-20s only dive, they never shoot
        bulletSpeed: 0
      },
      // Wave 2: C64 breadbins. Tougher, mid value, shoot back.
      c64: {
        title: 'WAVE 2', sub: 'COMMODORE 64',
        sprite: 'c64', rows: 3, cols: 6,
        hp: [3, 2, 2],
        points: 150,
        spacingX: 32, spacingY: 18, topY: 40,
        groupSize: 3, groupGap: 1.0, stagger: 0.16,
        enterDur: 1.8,
        swayAmp: 26, swayFreq: 0.95,
        diveEvery: [2.2, 3.6],
        maxDivers: 1,
        diveSpeed: 85,
        diveWobble: 14,
        shootEvery: [0.9, 1.7], // sec between shots from the formation
        aimChance: 0.6,
        bulletSpeed: 80,
        maxEnemyBullets: 6
      }
    },

    boss: {
      title: 'BOSS', sub: 'CHICKEN LIPS',
      logoHP: 40,
      // Default phase catalog and HP cuts, used when a level does not set its own.
      // A level may set bossPhases (e.g. ['single','spread'] or, later, include 'spiral')
      // and bossPhaseAt (HP fractions at which the next phase starts).
      phases: ['single', 'spread', 'spiral'],
      phaseAt: [0.6, 0.3],
      hitPoints: 50,            // per hit on the exposed logo
      killPoints: 5000,
      brickPoints: 20,
      brickCols: 16, brickRows: 6,
      brickHP: [1, 1, 1, 2, 1, 1],  // per row, used by side bricks only
      // A one-brick red ring fully encloses the logo (rows 0 and 5, cols 5 and 10).
      // The logo sits in the hole (rows 1-4, cols 6-9). Side bricks are everything else.
      holeRows: [1, 4], holeCols: [6, 9],
      ringRowTop: 0, ringRowBot: 5, ringColLeft: 5, ringColRight: 10,
      eggRow: 4, eggCol: 12,    // Disk Mag egg: a side brick, not on the ring
      eggPoints: 1000,
      buildTime: 2.2,           // sec for the shield to assemble
      // missile patterns
      p1: { every: 1.5, speed: 70 },                       // single aimed shots
      p2: { every: 1.4, speed: 78, count: 3, spread: 0.32 },// spread
      p3: { every: 0.13, speed: 62, arms: 2, step: 0.42, spreadEvery: 3.2 }, // spiral (kept for later levels)
      // shield break cascade
      cascadePoints: 25,        // per leftover brick, times a growing combo
      cascadeEvery: 0.05,       // sec between pops
      cascadeComboEvery: 5,     // combo +1 every N bricks
      cascadeComboMax: 5,
      shieldDownBonus: [250, 500, 750, 1000]  // popups if every brick is chipped away
    },

    // misc
    startingHiScore: 0,
    starCount: 40,
    particles: { explosion: 16, brick: 6 }
  };

  /* ------------------------------------------------------------------ */
  /* Palette: the C64 (Pepto) 16 colors, index = C64 color number        */
  /* ------------------------------------------------------------------ */
  var PAL = ['#000000', '#ffffff', '#880000', '#aaffee', '#cc44cc', '#00cc55', '#0000aa', '#eeee77',
             '#dd8855', '#664400', '#ff7777', '#333333', '#777777', '#aaff66', '#0088ff', '#bbbbbb'];
  var C = { BLACK: 0, WHITE: 1, RED: 2, CYAN: 3, PURPLE: 4, GREEN: 5, BLUE: 6, YELLOW: 7, ORANGE: 8,
            BROWN: 9, LRED: 10, DGREY: 11, GREY: 12, LGREEN: 13, LBLUE: 14, LGREY: 15 };
  var HI = { 6: 14, 14: 3, 3: 1, 5: 13, 7: 1, 8: 7, 4: 10, 2: 10, 13: 1, 10: 1 };
  var LO = { 6: 0, 14: 6, 3: 14, 5: 0, 7: 8, 8: 9, 4: 6, 2: 0, 13: 5, 10: 2 };

  var W = 320, H = 240;

  /* ------------------------------------------------------------------ */
  /* Sprite data (hex digit = palette index, '.' = transparent)          */
  /* ------------------------------------------------------------------ */
  var SPRITE_DATA = {
    player: [
      '................1...............',
      '...............f1b..............',
      '..............ff1b0.............',
      '.............cffcb00............',
      '.............cffcb00............',
      '.............cccbb00............',
      '..............fcbb0.............',
      '..............fcbb0.............',
      '..............fcbb0.............',
      '..............fcbb0.............',
      '..............fcbb0.............',
      '..............fcbb0.............',
      '..............fcbb0.............',
      '..............fcbb0.............',
      '..............fcbb0.............',
      '..............fcbb0.............',
      '..............fcbb0.............',
      '..............fcbb0.............',
      '.......cccccccfcbb0cccccc.......',
      '....2aaaa2f1bbfcbb0bb11fcb......',
      '...2a1aaaa2bfcfcbb0cfbffcbf.....',
      '....222222ffc0fcbb00cfbffcbf....',
      '....cfffffb1c0fcbb00cfbfffcb....',
      '...cffffffbfcc00b00ccfbffffcb...',
      '..cfffffffffbfffffffbfffffffcb..',
      '.fcffffffffff1fbbbff1fffffffcbf.',
      '..bbbbbbbbbbbbbbbbbbbbbbbbbbbb..',
      '.cccccccccccccccccbbbbbbbbbbbbb.',
      '.cccccccccccccccccbbbbbbbbbbbbb.',
      '.cccccccccccccccccbbbbbbbbbbbbb.',
      '.00000000000000000000000000000..',
      '................................'
    ],
    logo: [
      '............9999999999..........................',
      '.........9991111111111999.......................',
      '........911177777777771119......................',
      '.......91777777777777777719.....................',
      '......9177777777777777777719..............9999..',
      '.....917777777777777777777719......999999911119.',
      '....91777777777777777777777719.9999111111177779.',
      '...91777777777777777777777779.91111777777777779.',
      '..91777777777777777777777779..97777777777777779.',
      '..9777777777799999999777799...97777777777777779.',
      '..97777777779........9779.....98888888888888889.',
      '.91777777779..........99......9888888888889999..',
      '.9777777779...................988889999999......',
      '.9777777779....................9999.............',
      '.9777777779.....................................',
      '.9777777779.....................................',
      '.9777777779...............................9999..',
      '.9777777779........................999999911119.',
      '.9777777779....................9999111111177779.',
      '.9777777779...................91111777777777779.',
      '.98888888889..........99......97777777777777779.',
      '..98888888889........9889.....97777777777777779.',
      '..9888888888899999999888899...98888888888888889.',
      '..98888888888888888888888889..9888888888889999..',
      '...98888888888888888888888889.988889999999......',
      '....98888888888888888888888819.9999.............',
      '.....988888888888888888888889...................',
      '......9888888888888888888889....................',
      '.......98888888888888888889.....................',
      '........988888888888888889......................',
      '.........9998888888888999.......................',
      '............9999999999..........................'
    ],
    vic20: [
      '..cccccccccccc..',
      '.cffffffffffffc.',
      'c9999999999a8afc',
      'cfbbbbbbbbbbbbfc',
      'cfb1b1b1b1b1bbfc',
      'cfbbbbbbbbbbbbfc',
      'cfb1b1b1b1b1bbfc',
      'cfbbbbbbbbbbbbfc',
      '.cffffffffffffc.',
      '..cccccccccccc..'
    ],
    c64: [
      '..cccccccccccccc..',
      '.cffffffffffffffc.',
      'cf9999ff11fff8a8fc',
      'cffffffffffffffffc',
      'cfbbbbbbbbbb899ffc',
      'cfbbbbbbbbbb899ffc',
      'cfbbbbbbbbbb899ffc',
      'cfbbbbbbbbbbffffcc',
      'cfbbbbbbbbbbbbbbfc',
      'cfffffffffffffffcc',
      '.cffffffffffffffc.',
      '..cccccccccccccc..'
    ],
    disk: [
      '00000000',
      '0b1cc1b0',
      '0b1cc1b0',
      '0b1111b0',
      '0bbbbbb0',
      '0b7777b0',
      '0b7227b0',
      '00000000'
    ],
    mini: [
      '...1f....',
      '..f1b0...',
      '...cb0...',
      '...cb0...',
      '..c000c..',
      'faaffff..',
      'ffffffffc',
      'cccbbbbb0',
      '.0000000.'
    ],
    bullet: [
      '11',
      '77',
      '77',
      '88',
      '88'
    ],
    missile: [
      '..a..',
      '.a1a.',
      'a111a',
      '.a1a.',
      '..a..'
    ],
    missile2: [
      '..8..',
      '.878.',
      '87778',
      '.878.',
      '..8..'
    ],
    ebullet: [
      '.8.',
      '818',
      '.8.'
    ]
  };

  var sprites = {}, flashSprites = {};
  function buildSprite(rows, flash) {
    var w = rows[0].length, h = rows.length;
    var cv = document.createElement('canvas');
    cv.width = w; cv.height = h;
    var x = cv.getContext('2d');
    for (var y = 0; y < h; y++) {
      for (var i = 0; i < w; i++) {
        var ch = rows[y].charAt(i);
        if (ch === '.') continue;
        x.fillStyle = flash ? PAL[1] : PAL[parseInt(ch, 16)];
        x.fillRect(i, y, 1, 1);
      }
    }
    return cv;
  }
  Object.keys(SPRITE_DATA).forEach(function (k) {
    sprites[k] = buildSprite(SPRITE_DATA[k], false);
    flashSprites[k] = buildSprite(SPRITE_DATA[k], true);
  });

  /* ------------------------------------------------------------------ */
  /* 3x5 pixel font                                                      */
  /* ------------------------------------------------------------------ */
  var FONT_SRC = {
    'A': '010101111101101', 'B': '110101110101110', 'C': '011100100100011', 'D': '110101101101110',
    'E': '111100110100111', 'F': '111100110100100', 'G': '011100101101011', 'H': '101101111101101',
    'I': '111010010010111', 'J': '001001001101010', 'K': '101101110101101', 'L': '100100100100111',
    'M': '1000111011101011000110001', 'N': '110101101101101', 'O': '010101101101010', 'P': '110101110100100',
    'Q': '010101101110011', 'R': '110101110101101', 'S': '011100010001110', 'T': '111010010010010',
    'U': '101101101101111', 'V': '101101101101010', 'W': '1000110001101011101110001', 'X': '101101010101101',
    'Y': '101101010010010', 'Z': '111001010100111',
    '0': '111101101101111', '1': '010110010010111', '2': '110001010100111', '3': '110001010001110',
    '4': '101101111001001', '5': '111100110001110', '6': '011100111101111', '7': '111001010010010',
    '8': '111101111101111', '9': '111101111001110',
    '.': '000000000000010', ',': '000000000010100', ':': '000010000010000', '!': '010010010000010',
    '?': '110001010000010', '-': '000000111000000', '+': '000010111010000', '=': '000111000111000',
    '/': '001001010100100', '\'': '010010000000000', '(': '010100100100010', ')': '010001001001010',
    '*': '101010111010101', '<': '001010100010001', '>': '100010001010100', '_': '000000000000111',
    '#': '101111101111101', '%': '101001010100101', '&': '010101010101011'
  };
  var FONT = {};
  Object.keys(FONT_SRC).forEach(function (k) { FONT[k] = FONT_SRC[k]; });

  /* ------------------------------------------------------------------ */
  /* Setup                                                               */
  /* ------------------------------------------------------------------ */
  var params = new URLSearchParams(window.location.search);
  function readDebugFromLocation() {
    var href = window.location.href || '';
    var hash = (window.location.hash || '').replace(/^#/, '').toLowerCase();
    var search = window.location.search || '';
    var on = false, speed = '';
    try {
      var q = new URLSearchParams(search);
      if (q.get('debug') === '1' || q.get('debug') === 'true') on = true;
      if (q.get('speed')) speed = q.get('speed');
    } catch (e) {}
    // htmlpreview puts the GitHub URL in the query, so also scan the whole href
    if (/[?&#]debug=(1|true)\b/i.test(href) || /[?&#]debug(?=&|#|,|$)/i.test(href)) on = true;
    hash.split(/[&,]/).forEach(function (p) {
      p = p.trim();
      if (p === 'debug' || p === 'debug=1' || p === 'debug=true') on = true;
      var sm = /^speed=([0-9.]+)$/.exec(p);
      if (sm) speed = sm[1];
    });
    var spm = /(?:[?&#,]|\b)speed=([0-9.]+)/i.exec(href);
    if (spm) speed = spm[1];
    return { on: on, speed: speed };
  }
  var _dbg = readDebugFromLocation();
  var DEBUG = { on: _dbg.on, speed: 1, god: false };
  if (DEBUG.on && parseFloat(_dbg.speed) > 0) DEBUG.speed = Math.min(8, parseFloat(_dbg.speed));
  var debugChord = { n: 0, t: 0 };
  function attachDebugApi() {
    window.__rc = { G: G, CONFIG: CONFIG, DEBUG: DEBUG, state: function () {
      return { mode: G.mode, stage: G.stageIdx, score: G.score, lives: G.lives, paused: G.paused,
               enemies: enemies.filter(function (e) { return e.hp > 0; }).length, bricks: bricksAlive(),
               boss: boss ? { hp: boss.hp, phase: boss.phase, pattern: boss.pattern, state: boss.state, x: boss.x, y: boss.y, ringOpen: !!boss.ringOpen } : null,
               sideBricks: sideBricksAlive(), ringBricks: ringBricksAlive(),
               ebullets: ebullets.length, bullets: bullets.length, px: player.x, egg: G.eggFound, pickups: pickups.map(function (p) { return { x: p.x, y: p.y }; }),
               enemyList: enemies.filter(function (e) { return e.hp > 0; }).map(function (e) { return { x: e.x, y: e.y, s: e.state, hp: e.hp }; }), banner: G.banner ? G.banner.text : null,
               bossFlash: boss ? boss.flash : 0, bossBullets: ebullets.filter(function (e) { return e.boss; }).length, debug: DEBUG.on };
    } };
  }
  function setDebug(on) {
    DEBUG.on = !!on;
    if (DEBUG.on) attachDebugApi();
  }

  var canvas = document.getElementById('rc-game');
  if (!canvas) return;
  canvas.width = W; canvas.height = H;
  var ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  var wrap = document.getElementById('rc-game-wrap') || canvas.parentNode;
  var standalone = document.body.classList.contains('rc-standalone');

  function fit() {
    var dpr = window.devicePixelRatio || 1;
    var fs = document.fullscreenElement || document.webkitFullscreenElement;
    var availW, availH;
    if (standalone || fs) {
      availW = window.innerWidth; availH = window.innerHeight;
      if (standalone && !fs) availH -= (document.getElementById('rc-foot') ? document.getElementById('rc-foot').offsetHeight : 0);
    } else {
      availW = wrap.clientWidth; availH = Math.max(240, window.innerHeight * 0.82);
    }
    var scale = Math.floor(Math.min(availW * dpr / W, availH * dpr / H));
    if (scale < 1) scale = 1;
    canvas.style.width = (W * scale / dpr) + 'px';
    canvas.style.height = (H * scale / dpr) + 'px';
    canvas.setAttribute('data-scale', scale);
  }
  window.addEventListener('resize', fit);
  document.addEventListener('fullscreenchange', fit);
  fit();

  function toggleFullscreen() {
    var el = wrap;
    if (document.fullscreenElement) { document.exitFullscreen(); return; }
    var req = el.requestFullscreen || el.webkitRequestFullscreen;
    if (req) { try { req.call(el); } catch (e) {} }
  }
  var fsBtn = document.getElementById('rc-fs');
  if (fsBtn) fsBtn.addEventListener('click', toggleFullscreen);

  /* ------------------------------------------------------------------ */
  /* Utilities                                                           */
  /* ------------------------------------------------------------------ */
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function hit(a, b) { return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y; }
  function pad(n, len) { var s = String(Math.max(0, n | 0)); while (s.length < len) s = '0' + s; return s; }

  function drawSprite(name, x, y, flash) {
    var s = (flash ? flashSprites : sprites)[name];
    ctx.drawImage(s, Math.round(x), Math.round(y));
  }
  function rect(x, y, w, h, c) {
    ctx.fillStyle = PAL[c];
    ctx.fillRect(Math.round(x), Math.round(y), w, h);
  }
  function glyphW(ch) { var g = FONT[ch]; return g ? g.length / 5 : 3; }
  function textWidth(str, scale) {
    scale = scale || 1; str = String(str).toUpperCase();
    var w = 0;
    for (var i = 0; i < str.length; i++) w += (glyphW(str.charAt(i)) + 1) * scale;
    return w - scale;
  }
  function text(str, x, y, c, scale, align, shadow) {
    scale = scale || 1; str = String(str).toUpperCase();
    var w = textWidth(str, scale);
    if (align === 'center') x = x - w / 2; else if (align === 'right') x = x - w;
    x = Math.round(x); y = Math.round(y);
    for (var pass = shadow ? 0 : 1; pass < 2; pass++) {
      ctx.fillStyle = PAL[pass === 0 ? C.BLACK : c];
      var ox = pass === 0 ? scale : 0, oy = pass === 0 ? scale : 0, cx = x;
      for (var i = 0; i < str.length; i++) {
        var g = FONT[str.charAt(i)], gw = glyphW(str.charAt(i));
        if (g) {
          for (var k = 0; k < g.length; k++) {
            if (g.charAt(k) === '1') {
              ctx.fillRect(cx + (k % gw) * scale + ox, y + ((k / gw) | 0) * scale + oy, scale, scale);
            }
          }
        }
        cx += (gw + 1) * scale;
      }
    }
  }

  /* ------------------------------------------------------------------ */
  /* Audio: Web Audio square + noise, SID-style                          */
  /* ------------------------------------------------------------------ */
  var AC = null, master = null, noiseBuf = null;
  var muted = false;
  try { muted = window.localStorage.getItem('rcArcadeMute') === '1'; } catch (e) {}

  function audioInit() {
    if (AC) { if (AC.state === 'suspended') AC.resume(); return; }
    var Ctor = window.AudioContext || window.webkitAudioContext;
    if (!Ctor) return;
    try {
      AC = new Ctor();
      master = AC.createGain();
      master.gain.value = muted ? 0 : 0.16;
      master.connect(AC.destination);
      noiseBuf = AC.createBuffer(1, AC.sampleRate, AC.sampleRate);
      var d = noiseBuf.getChannelData(0);
      for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    } catch (e) { AC = null; }
  }
  function setMuted(m) {
    muted = m;
    try { window.localStorage.setItem('rcArcadeMute', m ? '1' : '0'); } catch (e) {}
    if (master) master.gain.value = m ? 0 : 0.16;
  }
  function tone(f0, f1, dur, vol, delay, type) {
    if (!AC || muted) return;
    var t = AC.currentTime + (delay || 0);
    var o = AC.createOscillator(), g = AC.createGain();
    o.type = type || 'square';
    o.frequency.setValueAtTime(f0, t);
    if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g); g.connect(master);
    o.start(t); o.stop(t + dur + 0.02);
  }
  function noise(dur, vol, f0, f1, delay) {
    if (!AC || muted) return;
    var t = AC.currentTime + (delay || 0);
    var s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain();
    s.buffer = noiseBuf; s.loop = true;
    f.type = 'lowpass';
    f.frequency.setValueAtTime(f0, t);
    f.frequency.exponentialRampToValueAtTime(Math.max(60, f1), t + dur);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    s.connect(f); f.connect(g); g.connect(master);
    s.start(t); s.stop(t + dur + 0.02);
  }
  var SFX = {
    shoot: function () { tone(1000, 320, 0.07, 0.35); },
    hit: function () { tone(330, 160, 0.06, 0.4); noise(0.05, 0.3, 4000, 800); },
    explode: function () { noise(0.32, 0.9, 3500, 150); tone(180, 40, 0.28, 0.5); },
    bigExplode: function () { noise(0.8, 1, 4000, 100); tone(220, 30, 0.7, 0.6); tone(110, 25, 0.8, 0.4, 0.1); },
    brick: function () { tone(520, 430, 0.04, 0.3); },
    brickBreak: function () { tone(700, 200, 0.09, 0.4); noise(0.07, 0.4, 5000, 900); },
    clink: function () { tone(880, 660, 0.05, 0.35); },
    shieldOpen: function () { [392, 523, 659, 784].forEach(function (f, i) { tone(f, f * 1.01, 0.12, 0.4, i * 0.08); }); },
    missile: function () { tone(240, 190, 0.05, 0.18); },
    bossWarn: function () { for (var i = 0; i < 4; i++) tone(90, 70, 0.12, 0.45, i * 0.2); },
    bossHit: function () { tone(150, 90, 0.08, 0.5); noise(0.06, 0.4, 2500, 500); },
    phase: function () { tone(200, 900, 0.35, 0.4); tone(900, 200, 0.35, 0.4, 0.35); },
    lose: function () { tone(500, 50, 0.7, 0.55); noise(0.6, 0.8, 3000, 100); },
    clear: function () { [523, 659, 784, 1047].forEach(function (f, i) { tone(f, f, 0.12, 0.4, i * 0.1); }); },
    start: function () { [262, 330, 392, 523].forEach(function (f, i) { tone(f, f, 0.09, 0.35, i * 0.07); }); },
    pickup: function () { [660, 880, 1100, 1320, 1760].forEach(function (f, i) { tone(f, f, 0.08, 0.35, i * 0.05); }); },
    popup: function (n) { tone(500 + n * 60, 500 + n * 60, 0.04, 0.22); },
    win: function () { [523, 659, 784, 1047, 784, 1047, 1319].forEach(function (f, i) { tone(f, f, 0.14, 0.4, i * 0.12); }); },
    gameover: function () { [392, 330, 262, 196].forEach(function (f, i) { tone(f, f * 0.95, 0.25, 0.4, i * 0.22); }); }
  };
  function sfx(name, a) { if (SFX[name]) SFX[name](a); }

  /* ------------------------------------------------------------------ */
  /* Levels (only Level 1 has content; later levels slot in here)        */
  /* ------------------------------------------------------------------ */
  var LEVELS = [
    {
      id: 1, name: 'PET', brand: 'COMMODORE',
      // Spiral missiles stay in the game (pattern "spiral" / CONFIG.boss.p3) but are
      // not used on Level 1 — saved for a much later level.
      bossPhases: ['single', 'spread'],
      bossPhaseAt: [0.5],
      stages: [
        { type: 'swarm', cfg: 'vic20' },
        { type: 'swarm', cfg: 'c64' },
        { type: 'boss' }
      ]
    }
    // Level 2+ go here later (VIC-20, C128, MEGA65 tiers, other brands...). Not built yet.
  ];

  /* ------------------------------------------------------------------ */
  /* Game state                                                          */
  /* ------------------------------------------------------------------ */
  var STEP = 1 / 60;
  var G = {
    mode: 'title',        // title | play | gameover | transition
    modeT: 0,
    paused: false,
    t: 0,
    score: 0,
    hi: CONFIG.startingHiScore,
    lives: 3,
    levelIdx: 0,
    stageIdx: 0,
    stage: null,
    eggFound: false,
    banner: null,
    toast: null
  };
  try { G.hi = Math.max(G.hi, parseInt(window.localStorage.getItem('rcArcadeHi'), 10) || 0); } catch (e) {}

  var player, bullets, ebullets, enemies, particles, popups, bricks, pickups, boss, stars;
  var shake = 0;

  function saveHi() {
    if (G.score > G.hi) {
      G.hi = G.score;
      try { window.localStorage.setItem('rcArcadeHi', String(G.hi)); } catch (e) {}
    }
  }
  function addScore(n) { G.score += n; if (G.score > G.hi) { G.hi = G.score; } }

  function initStars() {
    stars = [];
    for (var i = 0; i < CONFIG.starCount; i++) {
      stars.push({ x: Math.random() * W, y: Math.random() * H, v: rnd(8, 40), c: [C.DGREY, C.GREY, C.BLUE, C.DGREY][i % 4] });
    }
  }
  initStars();

  function resetPlayer() {
    player = { x: W / 2, y: 202, alive: true, invuln: CONFIG.player.invulnTime * 0.6, respawnT: 0, fireT: 0, thr: 0, thrOn: 0 };
  }
  resetPlayer();
  bullets = []; ebullets = []; enemies = []; particles = []; popups = []; bricks = []; pickups = []; boss = null;

  function startGame() {
    audioInit();
    G.score = 0; G.lives = CONFIG.player.lives; G.levelIdx = 0; G.eggFound = false;
    G.mode = 'play'; G.modeT = 0; G.paused = false;
    resetPlayer();
    sfx('start');
    beginStage(0);
  }

  function beginStage(i) {
    var lvl = LEVELS[G.levelIdx];
    var def = lvl.stages[i];
    bullets = []; ebullets = []; enemies = []; bricks = []; pickups = []; boss = null; popups = popups.slice(0, 0);
    G.stageIdx = i;
    G.stage = { def: def, t: 0, introT: CONFIG.introTime, cleared: false, clearT: 0, diveT: 1.5, shootT: 1.5, spawned: false };
    G.toast = null;
    if (def.type === 'swarm') {
      var c = CONFIG.waves[def.cfg];
      G.banner = { t: 2.2, text: c.title, sub: c.sub, c: C.YELLOW };
      spawnSwarm(c);
    } else {
      G.banner = { t: 2.6, text: CONFIG.boss.title, sub: CONFIG.boss.sub, c: C.LRED };
      sfx('bossWarn');
      spawnBoss();
    }
  }

  /* ------------------------------------------------------------------ */
  /* Swarm waves                                                         */
  /* ------------------------------------------------------------------ */
  function bez(p0, p1, p2, p3, u) {
    var v = 1 - u, a = v * v * v, b = 3 * v * v * u, c = 3 * v * u * u, d = u * u * u;
    return { x: a * p0.x + b * p1.x + c * p2.x + d * p3.x, y: a * p0.y + b * p1.y + c * p2.y + d * p3.y };
  }
  function spawnSwarm(c) {
    var n = 0;
    // enter in a Galaga-like order: row by row, pairs from the center out
    var order = [];
    for (var r = 0; r < c.rows; r++) {
      for (var k = 0; k < c.cols; k++) order.push({ row: r, col: k });
    }
    order.sort(function (a, b) {
      if (a.row !== b.row) return a.row - b.row;
      var ma = Math.abs(a.col - (c.cols - 1) / 2), mb = Math.abs(b.col - (c.cols - 1) / 2);
      return ma - mb;
    });
    order.forEach(function (o) {
      var group = Math.floor(n / c.groupSize);
      var side = (group % 2 === 0) ? -1 : 1;          // alternate left/right entry
      var e = {
        kind: c.sprite, cfg: c, row: o.row, col: o.col,
        hp: c.hp[o.row], maxHp: c.hp[o.row],
        w: SPRITE_DATA[c.sprite][0].length, h: SPRITE_DATA[c.sprite].length,
        x: -40, y: -40, state: 'wait',
        delay: CONFIG.introTime * 0.6 + group * c.groupGap + (n % c.groupSize) * c.stagger,
        u: 0, flash: 0, side: side, dt: 0
      };
      var sx = side < 0 ? -24 : W + 24;
      e.p0 = { x: sx, y: 50 + (n % c.groupSize) * 6 };
      e.p1 = { x: side < 0 ? W + 20 : -20, y: 70 };
      e.p2 = { x: side < 0 ? 40 : W - 40, y: 175 };
      enemies.push(e);
      n++;
    });
  }
  function slotPos(e) {
    var c = e.cfg, t = G.stage.t;
    return {
      x: W / 2 + (e.col - (c.cols - 1) / 2) * c.spacingX + Math.sin(t * c.swayFreq) * c.swayAmp,
      y: c.topY + e.row * c.spacingY + Math.sin(t * c.swayFreq * 1.7) * 2
    };
  }
  function enemyShoot(e, aimed) {
    var c = e.cfg;
    if (ebullets.length >= (c.maxEnemyBullets || 6)) return;
    var sp = c.bulletSpeed, vx = 0, vy = sp;
    if (aimed) {
      var dx = player.x - e.x, dy = (player.y + 16) - e.y, d = Math.sqrt(dx * dx + dy * dy) || 1;
      vx = dx / d * sp; vy = dy / d * sp;
      if (vy < sp * 0.4) { vy = sp * 0.4; }
    }
    ebullets.push({ x: e.x, y: e.y + e.h / 2, vx: vx, vy: vy, sprite: 'ebullet', w: 3, h: 3 });
    sfx('missile');
  }

  function updateSwarm(dt) {
    var st = G.stage, c = CONFIG.waves[st.def.cfg];
    var inForm = 0, diving = 0, alive = 0, entering = 0;
    enemies.forEach(function (e) {
      if (e.hp <= 0) return;
      alive++;
      if (e.flash > 0) e.flash -= dt;
      if (e.state === 'wait') {
        e.delay -= dt;
        if (e.delay <= 0) { e.state = 'enter'; e.u = 0; }
        entering++;
      } else if (e.state === 'enter') {
        entering++;
        e.u += dt / c.enterDur;
        var s = slotPos(e), u = Math.min(1, e.u);
        var p = bez(e.p0, e.p1, e.p2, s, u);
        e.x = p.x; e.y = p.y;
        if (e.u >= 1) { e.state = 'form'; }
      } else if (e.state === 'form') {
        inForm++;
        var s2 = slotPos(e); e.x = s2.x; e.y = s2.y;
      } else if (e.state === 'dive') {
        diving++;
        e.dt += dt;
        e.vy = Math.min(e.vy + 90 * dt, c.diveSpeed * 1.8);
        e.y += e.vy * dt;
        e.bx += e.vx * dt;
        e.x = e.bx + Math.sin(e.dt * 5 + e.ph) * c.diveWobble;
        if (c.shootEvery && !e.shot && e.dt > 0.5 && e.y < player.y - 40) { e.shot = true; enemyShoot(e, true); }
        if (e.y > H + 16) { e.state = 'return'; e.y = -16; }
      } else if (e.state === 'return') {
        diving++;
        var s3 = slotPos(e);
        e.x = s3.x; e.y += 110 * dt;
        if (e.y >= s3.y) { e.y = s3.y; e.state = 'form'; }
      }
    });
    st.enemiesAlive = alive;

    // dive bombs
    if (entering === 0 || inForm > alive * 0.55) {
      st.diveT -= dt;
      if (st.diveT <= 0 && diving < c.maxDivers) {
        var cand = enemies.filter(function (e) { return e.hp > 0 && e.state === 'form'; });
        if (cand.length) {
          var e = cand[(Math.random() * cand.length) | 0];
          e.state = 'dive'; e.dt = 0; e.bx = e.x; e.shot = false; e.ph = rnd(0, 6);
          e.vy = c.diveSpeed * 0.6;
          // fly toward where the player is now over the time it takes to reach the bottom
          var tt = (player.y - e.y) / (c.diveSpeed * 1.1);
          e.vx = clamp((player.x - e.x) / Math.max(0.5, tt), -80, 80);
        }
        st.diveT = rnd(c.diveEvery[0], c.diveEvery[1]);
      }
    }
    // formation fire (C64s)
    if (c.shootEvery && entering === 0) {
      st.shootT -= dt;
      if (st.shootT <= 0) {
        var shooters = enemies.filter(function (e) { return e.hp > 0 && e.state === 'form'; });
        if (shooters.length) {
          var s = shooters[(Math.random() * shooters.length) | 0];
          enemyShoot(s, Math.random() < c.aimChance);
        }
        st.shootT = rnd(c.shootEvery[0], c.shootEvery[1]);
      }
    }
    if (alive === 0 && !st.cleared) stageCleared();
  }

  function killEnemy(e) {
    var c = e.cfg;
    var pts = c.points * (e.state === 'dive' ? 2 : 1);
    addScore(pts);
    explode(e.x, e.y, e.kind === 'vic20' ? [C.LGREY, C.BROWN, C.ORANGE, C.WHITE] : [C.LGREY, C.BROWN, C.ORANGE, C.YELLOW, C.WHITE], CONFIG.particles.explosion);
    if (e.state === 'dive') popup(e.x, e.y - 6, '+' + pts, C.YELLOW);
    sfx('explode');
    e.hp = 0;
  }
  function damageEnemy(e) {
    e.hp--;
    if (e.hp <= 0) killEnemy(e);
    else { e.flash = 0.1; sfx('hit'); addScore(10); }
  }

  /* ------------------------------------------------------------------ */
  /* Boss: Chicken Lips behind a brick shield                            */
  /* ------------------------------------------------------------------ */
  var BRICK_W = 18, BRICK_H = 8, BRICK_PX = 19, BRICK_PY = 9, WALL_X = 8, WALL_Y = 20;
  var ROW_COLORS = [C.PURPLE, C.BLUE, C.LBLUE, C.CYAN, C.GREEN, C.YELLOW, C.ORANGE];

  function isLogoHole(r, c) {
    var b = CONFIG.boss;
    return r >= b.holeRows[0] && r <= b.holeRows[1] && c >= b.holeCols[0] && c <= b.holeCols[1];
  }
  function isRingBrick(r, c) {
    var b = CONFIG.boss;
    if (isLogoHole(r, c)) return false;
    var inRingCols = c >= b.ringColLeft && c <= b.ringColRight;
    var inRingRows = r >= b.ringRowTop && r <= b.ringRowBot;
    if (r === b.ringRowTop && inRingCols) return true;
    if (r === b.ringRowBot && inRingCols) return true;
    if (c === b.ringColLeft && inRingRows) return true;
    if (c === b.ringColRight && inRingRows) return true;
    return false;
  }
  function spawnBoss() {
    var b = CONFIG.boss;
    bricks = [];
    var idx = 0;
    for (var r = 0; r < b.brickRows; r++) {
      for (var c = 0; c < b.brickCols; c++) {
        if (isLogoHole(r, c)) continue;
        var ring = isRingBrick(r, c);
        var hp = ring ? 1 : (b.brickHP[r] || 1);
        bricks.push({
          r: r, c: c, x: WALL_X + c * BRICK_PX, y: WALL_Y + r * BRICK_PY, w: BRICK_W, h: BRICK_H,
          hp: hp, maxHp: hp, alive: true, flash: 0, idx: idx++,
          ring: ring, egg: (!ring && r === b.eggRow && c === b.eggCol)
        });
      }
    }
    boss = {
      x: 160 - 24, y: -40, ty: 30, w: 48, h: 32,
      hp: b.logoHP, maxHp: b.logoHP, phase: 1, pattern: levelBossPhases()[0], state: 'build', t: 0, fireT: 1.2, spiral: 0, spreadT: 2,
      flash: 0, buildN: 0, bob: 0, cascade: null, dieT: 0, ringOpen: false
    };
  }
  function bossCenter() { return { x: boss.x + boss.w / 2, y: boss.y + boss.bob + boss.h / 2 }; }
  function bricksAlive() { var n = 0; for (var i = 0; i < bricks.length; i++) if (bricks[i].alive) n++; return n; }
  function sideBricksAlive() { var n = 0; for (var i = 0; i < bricks.length; i++) if (bricks[i].alive && !bricks[i].ring) n++; return n; }
  function ringBricksAlive() { var n = 0; for (var i = 0; i < bricks.length; i++) if (bricks[i].alive && bricks[i].ring) n++; return n; }
  function brickColor(k) {
    if (k.ring) return (boss && boss.ringOpen) ? C.GREEN : C.RED;
    return ROW_COLORS[k.r] !== undefined ? ROW_COLORS[k.r] : C.LGREY;
  }
  function openShield() {
    if (!boss || boss.ringOpen) return;
    boss.ringOpen = true;
    bricks.forEach(function (k) { if (k.ring && k.alive) k.flash = 0.4; });
    sfx('shieldOpen');
    G.banner = { t: 1.8, text: 'SHIELD OPEN!', sub: 'THE RING IS LIVE', c: C.LGREEN };
    shake = 0.25;
  }

  function bossFire(angle, speed, sprite) {
    var c = bossCenter();
    ebullets.push({ x: c.x, y: c.y, vx: Math.sin(angle) * speed, vy: Math.cos(angle) * speed, sprite: 'missile', w: 5, h: 5, boss: true });
  }
  function aimAngle() {
    var c = bossCenter();
    return Math.atan2(player.x - c.x, (player.y + 14) - c.y);
  }

  var PHASE_SUB = { single: 'SINGLE SHOTS', spread: 'SPREAD SHOTS', spiral: 'SPIRAL MISSILES' };
  function levelBossPhases() {
    var lvl = LEVELS[G.levelIdx], fallback = CONFIG.boss.phases || ['single', 'spread', 'spiral'];
    return (lvl && lvl.bossPhases && lvl.bossPhases.length) ? lvl.bossPhases : fallback;
  }
  function levelBossPhaseAt() {
    var lvl = LEVELS[G.levelIdx];
    if (lvl && lvl.bossPhaseAt && lvl.bossPhaseAt.length) return lvl.bossPhaseAt;
    var cuts = CONFIG.boss.phaseAt, n = levelBossPhases().length;
    if (cuts && cuts.length >= n - 1) return cuts.slice(0, n - 1);
    var even = [];
    for (var i = 1; i < n; i++) even.push(1 - i / n);
    return even;
  }
  function bossPhaseIndex(frac) {
    var cuts = levelBossPhaseAt(), idx = 0;
    for (var i = 0; i < cuts.length; i++) if (frac <= cuts[i]) idx = i + 1;
    return idx;
  }
  function updateBoss(dt) {
    var b = CONFIG.boss, st = G.stage;
    boss.t += dt;
    if (boss.flash > 0) boss.flash -= dt;
    bricks.forEach(function (k) { if (k.flash > 0) k.flash -= dt; });

    if (boss.state === 'build') {
      boss.y = Math.min(boss.ty, boss.y + 120 * dt);
      var target = Math.floor(clamp(boss.t / b.buildTime, 0, 1) * bricks.length);
      if (target > boss.buildN) { boss.buildN = target; if (target % 4 === 0) tone(300 + target * 6, 300 + target * 6, 0.03, 0.15); }
      if (boss.t >= b.buildTime) { boss.state = 'fight'; boss.t = 0; boss.buildN = bricks.length; boss.fireT = 1.0; }
      return;
    }
    if (boss.state === 'fight') {
      boss.bob = Math.sin(boss.t * 2.2) * 1.5;
      var frac = boss.hp / boss.maxHp;
      var phases = levelBossPhases();
      var newIdx = bossPhaseIndex(frac);
      var newPhase = newIdx + 1;
      var newKind = phases[Math.min(newIdx, phases.length - 1)];
      if (newPhase !== boss.phase) {
        boss.phase = newPhase; boss.pattern = newKind; sfx('phase');
        G.banner = { t: 1.4, text: 'PHASE ' + newPhase, sub: PHASE_SUB[newKind] || newKind.toUpperCase(), c: C.LRED };
        ebullets = ebullets.filter(function (e) { return !e.boss; });
        boss.fireT = 1.0; shake = 0.3;
      }
      if (player.alive) {
        boss.fireT -= dt;
        var kind = boss.pattern || newKind;
        if (kind === 'single') {
          if (boss.fireT <= 0) { bossFire(aimAngle(), b.p1.speed); sfx('missile'); boss.fireT = b.p1.every; }
        } else if (kind === 'spread') {
          if (boss.fireT <= 0) {
            var a = aimAngle();
            for (var i = 0; i < b.p2.count; i++) bossFire(a + (i - (b.p2.count - 1) / 2) * b.p2.spread, b.p2.speed);
            sfx('missile'); boss.fireT = b.p2.every;
          }
        } else if (kind === 'spiral') {
          // Kept for later levels. Level 1 never selects this pattern.
          if (boss.fireT <= 0) {
            for (var k = 0; k < b.p3.arms; k++) bossFire(boss.spiral + k * Math.PI * 2 / b.p3.arms, b.p3.speed);
            boss.spiral += b.p3.step;
            boss.fireT = b.p3.every;
            if (((boss.spiral / b.p3.step) | 0) % 6 === 0) sfx('missile');
          }
          boss.spreadT -= dt;
          if (boss.spreadT <= 0) {
            var a3 = aimAngle();
            for (var j = -1; j <= 1; j++) bossFire(a3 + j * 0.3, b.p2.speed);
            boss.spreadT = b.p3.spreadEvery;
          }
        }
      }
      // Green ring fully cleared while the boss is still up: cascade bonus.
      if (!boss.shieldDown && boss.ringOpen && ringBricksAlive() === 0) {
        boss.shieldDown = true;
        shieldDownCascade();
      }
    } else if (boss.state === 'dying') {
      boss.dieT += dt;
      if (Math.random() < 0.5) {
        var c = bossCenter();
        explode(c.x + rnd(-22, 22), c.y + rnd(-14, 14), [C.YELLOW, C.ORANGE, C.WHITE, C.RED], 6);
        if (Math.random() < 0.4) sfx('explode');
      }
      shake = 0.2;
      if (boss.dieT > 1.3) {
        boss.state = 'cascade'; boss.visible = false;
        var cc = bossCenter();
        sfx('bigExplode');
        explode(cc.x, cc.y, [C.YELLOW, C.ORANGE, C.WHITE, C.RED, C.LRED], 50);
        var left = bricks.filter(function (k) { return k.alive; });
        left.sort(function (p, q) {
          var dp = Math.hypot(p.x + 9 - cc.x, p.y + 4 - cc.y), dq = Math.hypot(q.x + 9 - cc.x, q.y + 4 - cc.y);
          return dp - dq;
        });
        boss.cascade = { list: left, i: 0, t: 0, combo: 1, done: false, wait: 0 };
        G.banner = { t: 2.4, text: 'SHIELD SHATTERED!', sub: 'CASCADE BONUS', c: C.YELLOW };
      }
    } else if (boss.state === 'cascade') {
      var cs = boss.cascade;
      if (!cs.done) {
        cs.t -= dt;
        while (cs.t <= 0 && cs.i < cs.list.length) {
          var k2 = cs.list[cs.i++];
          k2.alive = false;
          var pts = b.cascadePoints * cs.combo;
          addScore(pts);
          popup(k2.x + 9, k2.y, '+' + pts, HI[brickColor(k2)] || brickColor(k2));
          spawnBrickParts(k2, 4);
          sfx('popup', Math.min(12, cs.i % 14));
          if (cs.i % b.cascadeComboEvery === 0) cs.combo = Math.min(b.cascadeComboMax, cs.combo + 1);
          cs.t += b.cascadeEvery;
        }
        if (cs.i >= cs.list.length) { cs.done = true; cs.wait = 1.6; sfx('win'); }
      } else {
        cs.wait -= dt;
        if (cs.wait <= 0 && !st.cleared) { st.cleared = true; finishLevel(); }
      }
    }
  }

  function shieldDownCascade() {
    var b = CONFIG.boss, c = bossCenter();
    G.banner = { t: 2, text: 'SHIELD DOWN!', sub: 'BONUS', c: C.YELLOW };
    b.shieldDownBonus.forEach(function (pts, i) {
      boss.pending = boss.pending || [];
      boss.pending.push({ t: i * 0.22, pts: pts, x: c.x + (i - 1.5) * 16, y: c.y + 18 });
    });
  }
  function updatePending(dt) {
    if (!boss || !boss.pending) return;
    boss.pending.forEach(function (p) {
      if (p.done) return;
      p.t -= dt;
      if (p.t <= 0) { p.done = true; addScore(p.pts); popup(p.x, p.y, '+' + p.pts, C.YELLOW); sfx('popup', 8); explode(p.x, p.y, [C.YELLOW, C.WHITE], 6); }
    });
  }

  function destroyBrick(k) {
    if (!k.alive) return;
    k.alive = false;
    addScore(CONFIG.boss.brickPoints);
    spawnBrickParts(k, CONFIG.particles.brick);
    sfx('brickBreak');
    if (k.egg) {
      pickups.push({ x: k.x + 5, y: k.y, vy: 38, t: 0, w: 8, h: 8, kind: 'disk' });
      popup(k.x + 9, k.y - 4, 'DISK!', C.CYAN);
    }
    if (boss && !boss.ringOpen && sideBricksAlive() === 0) openShield();
  }
  function damageBrick(k) {
    if (k.ring && !(boss && boss.ringOpen)) {
      k.flash = 0.1;
      sfx('clink');
      return 'clink';
    }
    k.hp--;
    if (k.hp <= 0) destroyBrick(k);
    else { k.flash = 0.08; sfx('brick'); addScore(5); }
    return 'hit';
  }
  function damageBoss() {
    if (!boss || !boss.ringOpen) return;
    boss.hp--;
    boss.flash = 0.05;
    addScore(CONFIG.boss.hitPoints);
    if (boss.hp <= 0) {
      boss.hp = 0; boss.state = 'dying'; boss.dieT = 0;
      addScore(CONFIG.boss.killPoints);
      popup(bossCenter().x, bossCenter().y - 20, '+' + CONFIG.boss.killPoints, C.YELLOW);
      ebullets = [];
      sfx('bigExplode');
    } else sfx('bossHit');
  }

  /* ------------------------------------------------------------------ */
  /* Effects                                                             */
  /* ------------------------------------------------------------------ */
  function explode(x, y, colors, n) {
    for (var i = 0; i < n; i++) {
      var a = Math.random() * Math.PI * 2, sp = rnd(15, 95);
      particles.push({ x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: rnd(0.3, 0.8), age: 0,
                       c: colors[(Math.random() * colors.length) | 0], s: Math.random() < 0.3 ? 2 : 1 });
    }
  }
  function spawnBrickParts(k, n) {
    var col = brickColor(k);
    for (var i = 0; i < n; i++) {
      particles.push({ x: k.x + rnd(0, k.w), y: k.y + rnd(0, k.h), vx: rnd(-40, 40), vy: rnd(-30, 50), life: rnd(0.3, 0.7), age: 0, c: col, s: 2 });
    }
  }
  function popup(x, y, str, c) { popups.push({ x: x, y: y, text: str, c: c, age: 0, life: 1.1 }); }

  /* ------------------------------------------------------------------ */
  /* Stage flow                                                          */
  /* ------------------------------------------------------------------ */
  function stageCleared() {
    var st = G.stage;
    st.cleared = true; st.clearT = CONFIG.waveClearDelay;
    addScore(CONFIG.waveClearBonus);
    G.banner = { t: 1.8, text: 'WAVE CLEAR!', sub: '+' + CONFIG.waveClearBonus + ' BONUS', c: C.LGREEN };
    sfx('clear');
  }
  function finishLevel() {
    saveHi();
    G.mode = 'transition'; G.modeT = 0;
    G.banner = null;
    ebullets = []; bullets = [];
    sfx('win');
  }

  function loseLife() {
    if (!player.alive || player.invuln > 0 || DEBUG.god) return;
    player.alive = false;
    explode(player.x, player.y + 16, [C.RED, C.LRED, C.LGREY, C.YELLOW, C.WHITE], 28);
    sfx('lose');
    shake = 0.35;
    G.lives--;
    if (G.lives <= 0) {
      player.respawnT = 99;
      G.overT = 2.2;
    } else {
      player.respawnT = CONFIG.player.respawnTime;
    }
  }
  function gameOver() {
    saveHi();
    G.mode = 'gameover'; G.modeT = 0; G.banner = null;
    sfx('gameover');
  }

  /* ------------------------------------------------------------------ */
  /* Input                                                               */
  /* ------------------------------------------------------------------ */
  var keys = {};
  var touch = { active: false, startX: 0, shipX0: 0, targetX: 0 };
  var usedTouch = false;

  function pressStart() {
    if (G.mode === 'title') startGame();
    else if (G.mode === 'gameover' && G.modeT > 0.8) startGame();
    else if (G.mode === 'transition' && G.modeT > 1.0) {
      // Level 1 is the only level for now, so "next" means play again.
      if (LEVELS[G.levelIdx + 1]) { G.levelIdx++; beginStage(0); G.mode = 'play'; }
      else startGame();
    }
  }
  function togglePause() {
    if (G.mode !== 'play') return;
    G.paused = !G.paused;
  }

  window.addEventListener('keydown', function (e) {
    var k = e.key;
    var lower = k.length === 1 ? k.toLowerCase() : k;
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', ' '].indexOf(k) !== -1 &&
        (G.mode === 'play' || document.activeElement === canvas)) e.preventDefault();
    if (e.shiftKey && (k === 'D' || k === 'd')) {
      e.preventDefault();
      if (!e.repeat) {
        var now = (typeof performance !== 'undefined' ? performance.now() : Date.now());
        if (now - debugChord.t > 2500) debugChord.n = 0;
        debugChord.t = now;
        debugChord.n += 1;
        if (debugChord.n >= 3) {
          debugChord.n = 0;
          setDebug(!DEBUG.on);
        }
      }
      return;
    }
    if (e.repeat) { keys[lower] = true; return; }
    keys[lower] = true;
    audioInit();
    if (k === 'Enter') { pressStart(); e.preventDefault(); }
    else if (lower === 'p' || k === 'Escape') togglePause();
    else if (lower === 'm') setMuted(!muted);
    else if (lower === 'f') toggleFullscreen();
    else if (G.mode === 'title' && (k === ' ' || lower === 'z')) pressStart();
    else if ((G.mode === 'gameover' || G.mode === 'transition') && (k === ' ' || lower === 'z')) pressStart();
    if (DEBUG.on) debugKey(lower);
  });
  window.addEventListener('keyup', function (e) {
    var k = e.key; keys[k.length === 1 ? k.toLowerCase() : k] = false;
  });
  window.addEventListener('blur', function () { keys = {}; if (G.mode === 'play') G.paused = true; });
  document.addEventListener('visibilitychange', function () { if (document.hidden && G.mode === 'play') G.paused = true; });

  function gamePoint(ev) {
    var r = canvas.getBoundingClientRect();
    return { x: (ev.clientX - r.left) * W / r.width, y: (ev.clientY - r.top) * H / r.height };
  }
  canvas.addEventListener('pointerdown', function (ev) {
    audioInit();
    var p = gamePoint(ev);
    if (ev.pointerType === 'touch') usedTouch = true;
    // tiny HUD buttons
    if (p.y < 12 && p.x > 282) {
      if (p.x > 303) togglePause(); else setMuted(!muted);
      return;
    }
    if (G.mode !== 'play') { pressStart(); return; }
    if (G.paused) { G.paused = false; return; }
    touch.active = true; touch.startX = p.x; touch.shipX0 = player.x; touch.targetX = player.x;
    try { canvas.setPointerCapture(ev.pointerId); } catch (e) {}
    ev.preventDefault();
  });
  canvas.addEventListener('pointermove', function (ev) {
    if (!touch.active) return;
    var p = gamePoint(ev);
    touch.targetX = touch.shipX0 + (p.x - touch.startX);
    ev.preventDefault();
  });
  function endTouch() { touch.active = false; }
  canvas.addEventListener('pointerup', endTouch);
  canvas.addEventListener('pointercancel', endTouch);
  canvas.addEventListener('contextmenu', function (e) { e.preventDefault(); });

  /* ------------------------------------------------------------------ */
  /* Debug (?debug=1, #debug, or Shift+D three times)                    */
  /* ------------------------------------------------------------------ */
  function jumpTo(i) {
    if (G.mode !== 'play') {
      G.score = 0; G.lives = CONFIG.player.lives; G.levelIdx = 0; G.mode = 'play'; G.modeT = 0; resetPlayer();
    }
    G.paused = false;
    if (!player.alive) { resetPlayer(); }
    G.lives = Math.max(G.lives, 1);
    beginStage(i);
  }
  function debugKey(k) {
    audioInit();
    if (k === '1') { if (G.mode === 'title') startGame(); else jumpTo(0); }
    else if (k === '2') jumpTo(1);
    else if (k === '3' || k === 'b') jumpTo(2);  // B (and 3) jump straight to the boss
    else if (k === '4') { if (G.mode === 'title') startGame(); finishLevel(); }
    else if (k === 'g') { DEBUG.god = !DEBUG.god; }
    else if (k === 'k') {   // kill everything alive in this stage
      enemies.forEach(function (e) { if (e.hp > 0) { e.hp = 1; damageEnemy(e); } });
      if (boss && boss.state === 'fight') { boss.hp = Math.max(1, Math.min(boss.hp, 2)); }
    }
    else if (k === 's') {   // clear side bricks so the ring turns green
      if (boss) {
        bricks.forEach(function (b2) { if (b2.alive && !b2.ring) destroyBrick(b2); });
        openShield();
      }
    }
    else if (k === 'h' && boss && boss.state === 'fight') {   // step boss HP into the next phase (no-op on the last one)
      var cuts = levelBossPhaseAt(), f = boss.hp / boss.maxHp, next = null;
      for (var i = 0; i < cuts.length; i++) {
        if (f > cuts[i]) { next = cuts[i]; break; }
      }
      if (next !== null) boss.hp = Math.max(1, Math.floor(boss.maxHp * next));
    }
  }
  if (DEBUG.on) attachDebugApi();
  window.addEventListener('hashchange', function () {
    var d = readDebugFromLocation();
    if (d.on) {
      setDebug(true);
      if (parseFloat(d.speed) > 0) DEBUG.speed = Math.min(8, parseFloat(d.speed));
    }
  });

  /* ------------------------------------------------------------------ */
  /* Update                                                              */
  /* ------------------------------------------------------------------ */
  function updatePlayer(dt) {
    var P = CONFIG.player;
    player.thr += dt;
    if (!player.alive) {
      if (G.lives > 0) {
        player.respawnT -= dt;
        if (player.respawnT <= 0) { player.alive = true; player.invuln = P.invulnTime; player.x = W / 2; }
      } else {
        G.overT -= dt;
        if (G.overT <= 0) gameOver();
      }
      return;
    }
    if (player.invuln > 0) player.invuln -= dt;
    var dir = ((keys['ArrowRight'] || keys['d']) ? 1 : 0) - ((keys['ArrowLeft'] || keys['a']) ? 1 : 0);
    if (dir) player.x += dir * P.speed * dt;
    if (touch.active) {
      var dx = touch.targetX - player.x, m = P.touchSpeed * dt;
      player.x += clamp(dx, -m, m);
    }
    player.x = clamp(player.x, 16, W - 16);
    player.fireT -= dt;
    var wantFire = keys[' '] || keys['z'] || touch.active;
    if (wantFire && player.fireT <= 0 && bullets.length < P.maxBullets && !(G.stage && G.stage.introT > 0.8 && G.stage.def.type === 'boss' && false)) {
      bullets.push({ x: player.x - 1, y: player.y + 2, w: 2, h: 5, dir: -1 });
      player.fireT = P.fireCooldown;
      sfx('shoot');
    }
  }

  function playerBox() {
    var P = CONFIG.player;
    return { x: player.x - P.hitW / 2, y: player.y + 8, w: P.hitW, h: P.hitH };
  }

  function updateBullets(dt) {
    var P = CONFIG.player, st = G.stage;
    for (var i = bullets.length - 1; i >= 0; i--) {
      var b = bullets[i];
      b.y += (b.dir || -1) * P.bulletSpeed * dt;
      var consumed = false;
      if (b.y < -6 || b.y > H + 6) { bullets.splice(i, 1); continue; }
      if (st.def.type === 'swarm') {
        for (var j = 0; j < enemies.length && !consumed; j++) {
          var e = enemies[j];
          if (e.hp <= 0 || e.state === 'wait') continue;
          if (hit(b, { x: e.x - e.w / 2, y: e.y - e.h / 2, w: e.w, h: e.h })) { damageEnemy(e); consumed = true; }
        }
      } else if (boss && boss.state === 'fight') {
        var by = b.y + 1;
        for (var k = 0; k < bricks.length && !consumed; k++) {
          var br = bricks[k];
          if (br.alive && hit({ x: b.x, y: by, w: b.w, h: b.h }, br)) {
            var res = damageBrick(br);
            if (res === 'clink') {
              b.dir = 1;
              b.y = br.y + br.h + 1;
            } else {
              consumed = true;
            }
          }
        }
        if (!consumed && b.dir !== 1 && boss.ringOpen) {
          var lr = { x: boss.x + 2, y: boss.y + boss.bob + 2, w: boss.w - 4, h: boss.h - 4 };
          if (hit(b, lr)) { damageBoss(); consumed = true; }
        }
      }
      if (consumed) bullets.splice(i, 1);
    }
    // enemy bullets / missiles
    var pb = playerBox();
    for (var m = ebullets.length - 1; m >= 0; m--) {
      var eb = ebullets[m];
      eb.x += eb.vx * dt; eb.y += eb.vy * dt;
      if (eb.x < -8 || eb.x > W + 8 || eb.y < -8 || eb.y > H + 8) { ebullets.splice(m, 1); continue; }
      if (player.alive && hit({ x: eb.x - 1, y: eb.y - 1, w: 3, h: 3 }, pb)) {
        ebullets.splice(m, 1);
        loseLife();
      }
    }
    // enemies ramming the player
    if (player.alive && st.def.type === 'swarm') {
      for (var q = 0; q < enemies.length; q++) {
        var en = enemies[q];
        if (en.hp <= 0 || en.state === 'wait') continue;
        if (hit({ x: en.x - en.w / 2 + 2, y: en.y - en.h / 2 + 2, w: en.w - 4, h: en.h - 4 }, pb)) {
          if (player.invuln <= 0 && !DEBUG.god) { killEnemy(en); loseLife(); }
        }
      }
    }
    // pickups (Disk Mag disk)
    for (var p = pickups.length - 1; p >= 0; p--) {
      var pk = pickups[p];
      pk.t += dt; pk.y += pk.vy * dt;
      pk.x += Math.sin(pk.t * 4) * 12 * dt;
      if (pk.y > H + 8) { pickups.splice(p, 1); continue; }
      if (player.alive && hit(pk, { x: player.x - 14, y: player.y + 6, w: 28, h: 26 })) {
        pickups.splice(p, 1);
        addScore(CONFIG.boss.eggPoints);
        popup(pk.x + 4, pk.y - 4, '+' + CONFIG.boss.eggPoints, C.CYAN);
        G.eggFound = true;
        G.toast = { t: 5, l1: 'RETROCOMBS DISK MAG', l2: 'NEWS, DEMOS & FILES AFTER EVERY STREAM' };
        sfx('pickup');
        explode(pk.x + 4, pk.y + 4, [C.CYAN, C.WHITE, C.YELLOW], 14);
      }
    }
  }

  function update(dt) {
    G.t += dt;
    G.modeT += dt;
    // stars always scroll
    stars.forEach(function (s) { s.y += s.v * dt; if (s.y > H) { s.y = 0; s.x = Math.random() * W; } });
    if (shake > 0) shake -= dt;

    // particles/popups
    for (var i = particles.length - 1; i >= 0; i--) {
      var p = particles[i]; p.age += dt; p.x += p.vx * dt; p.y += p.vy * dt;
      if (p.age > p.life) particles.splice(i, 1);
    }
    for (var j = popups.length - 1; j >= 0; j--) {
      var q = popups[j]; q.age += dt; q.y -= 22 * dt;
      if (q.age > q.life) popups.splice(j, 1);
    }

    if (G.mode !== 'play' || G.paused) return;

    if (G.banner) { G.banner.t -= dt; if (G.banner.t <= 0) G.banner = null; }
    if (G.toast) { G.toast.t -= dt; if (G.toast.t <= 0) G.toast = null; }

    var st = G.stage;
    st.t += dt;
    if (st.introT > 0) st.introT -= dt;

    updatePlayer(dt);
    updateBullets(dt);
    if (st.def.type === 'swarm') {
      updateSwarm(dt);
      if (st.cleared && G.mode === 'play') {
        st.clearT -= dt;
        if (st.clearT <= 0) beginStage(G.stageIdx + 1);
      }
    } else if (boss) {
      updateBoss(dt);
      updatePending(dt);
    }
  }

  /* ------------------------------------------------------------------ */
  /* Render                                                              */
  /* ------------------------------------------------------------------ */
  function drawBrick(k) {
    var col = brickColor(k);
    var f = k.flash > 0;
    rect(k.x, k.y, k.w, k.h, f ? C.WHITE : col);
    if (!f) {
      rect(k.x, k.y, k.w, 1, HI[col] !== undefined ? HI[col] : C.WHITE);
      rect(k.x, k.y + k.h - 1, k.w, 1, LO[col] !== undefined ? LO[col] : C.BLACK);
      rect(k.x + k.w - 1, k.y, 1, k.h, LO[col] !== undefined ? LO[col] : C.BLACK);
      if (k.maxHp > 1 && k.hp === k.maxHp) {   // armored bricks show rivets until cracked
        for (var i = 3; i < k.w - 3; i += 4) rect(k.x + i, k.y + 3, 1, 2, C.WHITE);
      } else if (k.maxHp > 1) {
        rect(k.x + 4, k.y + 2, 1, 1, C.BLACK); rect(k.x + 5, k.y + 3, 1, 1, C.BLACK); rect(k.x + 6, k.y + 4, 1, 1, C.BLACK);
        rect(k.x + 11, k.y + 4, 1, 1, C.BLACK); rect(k.x + 12, k.y + 5, 1, 1, C.BLACK);
      }
    }
  }

  function render() {
    ctx.save();
    ctx.fillStyle = PAL[C.BLACK];
    ctx.fillRect(0, 0, W, H);
    if (shake > 0 && !G.paused) ctx.translate(Math.round(rnd(-1.5, 1.5)), Math.round(rnd(-1.5, 1.5)));
    // stars
    stars.forEach(function (s) { rect(s.x, s.y, 1, 1, s.c); });

    if (G.mode === 'title') renderTitle();
    else if (G.mode === 'transition') renderTransition();
    else if (G.mode === 'gameover') renderGameOver();
    else renderPlay();
    ctx.restore();
    renderHud();
  }

  function renderPlay() {
    var st = G.stage;
    if (boss) {
      var shown = boss.state === 'build' ? boss.buildN : bricks.length;
      if (boss.visible !== false) {
        drawSprite('logo', boss.x, boss.y + boss.bob, boss.flash > 0);
      }
      for (var i = 0; i < bricks.length; i++) {
        var k = bricks[i];
        if (k.alive && k.idx < shown) drawBrick(k);
      }
    }
    enemies.forEach(function (e) {
      if (e.hp <= 0 || e.state === 'wait') return;
      drawSprite(e.kind, e.x - e.w / 2, e.y - e.h / 2, e.flash > 0);
    });
    pickups.forEach(function (p) { drawSprite('disk', p.x, p.y); });
    bullets.forEach(function (b) { drawSprite('bullet', b.x, b.y); });
    ebullets.forEach(function (b) {
      if (b.boss) drawSprite(((G.t * 10) | 0) % 2 ? 'missile' : 'missile2', b.x - 2, b.y - 2);
      else drawSprite('ebullet', b.x - 1, b.y - 1);
    });
    // player
    if (player.alive) {
      var blink = player.invuln > 0 && ((G.t * 14) | 0) % 2 === 0;
      if (!blink) {
        var px = Math.round(player.x - 16), py = player.y;
        // thruster glow (flickers)
        var fl = ((G.t * 30) | 0) % 3;
        ctx.globalAlpha = 0.22;
        rect(px + 7, py + 31, 18, 4 + fl, C.ORANGE);
        ctx.globalAlpha = 1;
        rect(px + 12, py + 32, 8, 1, C.ORANGE);
        rect(px + 13, py + 33, 6, 1 + (fl > 0 ? 1 : 0), C.YELLOW);
        if (fl === 2) rect(px + 15, py + 35, 2, 2, C.ORANGE);
        rect(px + 15, py + 32, 2, 1, C.WHITE);
        drawSprite('player', px, py);
        // faint pulse on the stick base
        if (fl === 1) rect(px + 15, py + 20, 2, 1, C.YELLOW);
      }
    }
    particles.forEach(function (p) {
      var a = 1 - p.age / p.life;
      if (a < 0.25 && ((p.age * 40) | 0) % 2) return;
      rect(p.x, p.y, p.s, p.s, p.c);
    });
    popups.forEach(function (p) { text(p.text, p.x, p.y, p.c, 1, 'center', true); });

    // banners
    if (G.banner && !G.paused) {
      var bn = G.banner, by = 96;
      if (((bn.t * 8) | 0) % 2 === 0 || bn.t < 1.2) {
        text(bn.text, W / 2, by, bn.c, 3, 'center', true);
        if (bn.sub) text(bn.sub, W / 2, by + 22, C.WHITE, 1, 'center', true);
      }
    }
    if (G.toast) {
      var tw = Math.max(textWidth(G.toast.l2, 1), 80) + 10;
      rect(W / 2 - tw / 2, 168, tw, 22, C.BLACK);
      rect(W / 2 - tw / 2, 168, tw, 1, C.CYAN); rect(W / 2 - tw / 2, 189, tw, 1, C.CYAN);
      text(G.toast.l1, W / 2, 172, C.CYAN, 1, 'center');
      text(G.toast.l2, W / 2, 181, C.WHITE, 1, 'center');
    }
    if (G.paused) {
      rect(0, 90, W, 50, C.BLACK);
      text('PAUSED', W / 2, 100, C.YELLOW, 3, 'center');
      text('PRESS P OR TAP TO RESUME', W / 2, 126, C.WHITE, 1, 'center');
    }
    // boss HP bar
    if (boss && boss.state !== 'build') {
      var frac = boss.hp / boss.maxHp, bw = 120;
      rect(W / 2 - bw / 2 - 1, 11, bw + 2, 5, C.DGREY);
      rect(W / 2 - bw / 2, 12, bw, 3, C.BLACK);
      var nPh = levelBossPhases().length;
      var barC = boss.phase === 1 ? C.GREEN : ((boss.phase >= nPh && nPh > 2) ? C.RED : C.YELLOW);
      rect(W / 2 - bw / 2, 12, Math.round(bw * frac), 3, barC);
    }
  }

  function renderHud() {
    if (G.mode === 'title') {
      if (DEBUG.on) {
        text('DEBUG', 4, 3, C.LRED, 1);
        text('1-4 WAVES  B BOSS  S OPEN  G GOD  H PHASE  K KILL', W / 2, 216, C.LRED, 1, 'center');
      }
      return;
    }
    var inPlay = G.mode === 'play';
    text('SCORE ' + pad(G.score, 6), 4, 3, C.WHITE, 1);
    text('HI ' + pad(G.hi, 6), W / 2 - 60 + 24, 3, C.YELLOW, 1);
    var lvl = LEVELS[G.levelIdx];
    text('LV' + lvl.id + ' ' + lvl.name, 278, 3, C.CYAN, 1, 'right');
    // tiny buttons
    text(muted ? 'MUTE' : 'SND', 300, 3, muted ? C.RED : C.LGREEN, 1, 'right');
    text('II', 306, 3, C.LGREY, 1);
    if (inPlay) {
      for (var i = 0; i < G.lives; i++) drawSprite('mini', 4 + i * 11, 229);
      text('BETA', W - 4, 233, C.ORANGE, 1, 'right');
    }
    if (DEBUG.on) {
      var s = '';
      if (G.stage) s = 'ST' + G.stageIdx + ' E' + enemies.filter(function (e) { return e.hp > 0; }).length + (boss ? ' B' + bricksAlive() + ' HP' + boss.hp + ' P' + boss.phase + ' ' + (boss.pattern || '') : '') + (DEBUG.god ? ' GOD' : '');
      text('DEBUG', 4, 12, C.LRED, 1);
      text('DEBUG ' + s, W - 4, 224, C.LRED, 1, 'right');
    }
  }

  function renderTitle() {
    var t = G.t;
    text('RETROCOMBS', W / 2, 26, C.WHITE, 4, 'center', true);
    var sc = [C.RED, C.ORANGE, C.YELLOW, C.GREEN, C.BLUE];
    for (var i = 0; i < 5; i++) rect(W / 2 - 80, 52 + i * 2, 160, 2, sc[i]);
    text('ARCADE', W / 2, 66, C.YELLOW, 3, 'center', true);
    var bob = Math.round(Math.sin(t * 2) * 3);
    var py = 102 + bob;
    var fl = ((t * 30) | 0) % 3;
    ctx.globalAlpha = 0.22; rect(W / 2 - 9, py + 31, 18, 4 + fl, C.ORANGE); ctx.globalAlpha = 1;
    rect(W / 2 - 4, py + 33, 8, 1 + (fl > 0 ? 1 : 0), C.YELLOW);
    drawSprite('player', W / 2 - 16, py);
    drawSprite('vic20', 52, 114 + Math.round(Math.sin(t * 3) * 4));
    drawSprite('c64', 250, 112 + Math.round(Math.cos(t * 3) * 4));
    text('LEVEL 1 - PET : COMMODORE', W / 2, 146, C.CYAN, 1, 'center');
    if (((t * 2) | 0) % 2 === 0) text(usedTouch ? 'TAP TO START' : 'PRESS ENTER TO START', W / 2, 162, C.WHITE, 1, 'center');
    text('ARROWS/A-D MOVE  SPACE/Z FIRE', W / 2, 178, C.LGREY, 1, 'center');
    text('P PAUSE  M MUTE  F FULLSCREEN', W / 2, 186, C.LGREY, 1, 'center');
    text('TOUCH: DRAG TO MOVE, AUTO-FIRE', W / 2, 194, C.GREY, 1, 'center');
    text('HI ' + pad(G.hi, 6), W / 2, 208, C.YELLOW, 1, 'center');
    text('BETA - ROUGH DRAFT, TELL ME HOW IT FEELS', W / 2, 224, C.ORANGE, 1, 'center');
  }

  function renderTransition() {
    var t = G.modeT;
    text('LEVEL 1 CLEARED!', W / 2, 30, C.YELLOW, 3, 'center', true);
    var sc = [C.RED, C.ORANGE, C.YELLOW, C.GREEN, C.BLUE];
    for (var i = 0; i < 5; i++) rect(W / 2 - 100, 58 + i * 2, 200, 2, sc[i]);
    text('PET COMPLETE - COMMODORE DEFEATED', W / 2, 74, C.CYAN, 1, 'center');
    text('SCORE ' + pad(G.score, 6), W / 2, 92, C.WHITE, 2, 'center', true);
    text('HI ' + pad(G.hi, 6), W / 2, 110, C.YELLOW, 1, 'center');
    var col = ((t * 4) | 0) % 2 ? C.LBLUE : C.WHITE;
    text('LEVEL 2', W / 2, 130, col, 3, 'center', true);
    text('COMING SOON', W / 2, 156, C.ORANGE, 2, 'center', true);
    if (G.eggFound) text('DISK MAG BONUS FOUND! RETROCOMBS DISK MAG', W / 2, 180, C.LGREEN, 1, 'center');
    if (t > 1.0 && ((t * 2) | 0) % 2 === 0) text(usedTouch ? 'TAP TO PLAY AGAIN' : 'PRESS ENTER TO PLAY AGAIN', W / 2, 202, C.WHITE, 1, 'center');
    popups.forEach(function (p) { text(p.text, p.x, p.y, p.c, 1, 'center', true); });
    particles.forEach(function (p) { rect(p.x, p.y, p.s, p.s, p.c); });
    if (t < 3 && Math.random() < 0.25) explode(rnd(40, 280), rnd(30, 90), [C.YELLOW, C.ORANGE, C.WHITE, C.LBLUE, C.LRED], 10);
  }

  function renderGameOver() {
    text('GAME OVER', W / 2, 70, C.RED, 4, 'center', true);
    text('SCORE ' + pad(G.score, 6), W / 2, 112, C.WHITE, 2, 'center', true);
    text('HI ' + pad(G.hi, 6), W / 2, 134, C.YELLOW, 1, 'center');
    if (G.score >= G.hi && G.score > 0) text('NEW HI-SCORE!', W / 2, 148, C.LGREEN, 1, 'center');
    if (G.modeT > 0.8 && ((G.modeT * 2) | 0) % 2 === 0) text(usedTouch ? 'TAP TO TRY AGAIN' : 'PRESS ENTER TO TRY AGAIN', W / 2, 176, C.WHITE, 1, 'center');
    particles.forEach(function (p) { rect(p.x, p.y, p.s, p.s, p.c); });
  }

  /* ------------------------------------------------------------------ */
  /* Main loop                                                           */
  /* ------------------------------------------------------------------ */
  var last = 0, acc = 0;
  function frame(ts) {
    requestAnimationFrame(frame);
    if (!last) last = ts;
    var d = (ts - last) / 1000; last = ts;
    if (d > 0.25) d = 0.25;
    acc += d * DEBUG.speed;
    var n = 0;
    while (acc >= STEP && n < 24) { update(STEP); acc -= STEP; n++; }
    render();
  }
  requestAnimationFrame(frame);

  // Make the canvas focusable so keys work after clicking it, and show it is ready
  canvas.setAttribute('tabindex', '0');
  canvas.setAttribute('aria-label', 'retroCombs Arcade beta game canvas');
  document.documentElement.setAttribute('data-rc-game', 'ready');
})();
