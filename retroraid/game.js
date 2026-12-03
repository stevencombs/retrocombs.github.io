/*
 * RetroRaid (5 levels: IBM PC, Apple, ZX Spectrum, Atari, Commodore)
 * Plain canvas, no build step, no CDN. Internal resolution 320x240.
 * All art is drawn in code from sprite arrays. Sound is synthesized with Web Audio.
 *
 * Each level has one power-up (see POWERUPS). Tweak the feel in CONFIG below. Debug: ?debug=1, #debug, or Shift+D three times on the title screen.
 */
(function () {
  'use strict';

  /* ------------------------------------------------------------------ */
  /* CONFIG: every tunable knob lives here                               */
  /* ------------------------------------------------------------------ */
  //                  tier:   0 (L1)        1 (L2)        2 (L3)        3 (L4)        4 (L5 final)
  var SWARM_TIERS = {
    hp:          [[1, 1, 1],   [1, 1, 1],    [2, 1, 1],    [2, 1, 1],    [2, 2, 1]],
    diveSpeed:   [110,         118,          126,          134,          142],
    diveEvery:   [[1.15, 2.2], [1.05, 2.0],  [0.95, 1.85], [0.9, 1.75],  [0.82, 1.6]],
    maxDivers:   [2,           2,            2,            2,            3],
    enterDur:    [1.4,         1.35,         1.3,          1.25,         1.2],
    swayAmp:     [20,          22,           24,           26,           28],
    swayFreq:    [1.4,         1.5,          1.6,          1.7,          1.8]
  };
  var SHOOTER_TIERS = {
    hp:          [[2, 2, 2],   [3, 2, 2],    [3, 3, 2],    [3, 3, 3],    [4, 3, 3]],
    shootEvery:  [[1.0, 1.9],  [0.95, 1.75], [0.88, 1.65], [0.82, 1.55], [0.75, 1.4]],
    bulletSpeed: [76,          80,           84,           88,           92],
    maxBullets:  [5,           6,            6,            7,            8],
    aimChance:   [0.55,        0.6,          0.62,         0.65,         0.7],
    diveSpeed:   [80,          85,           90,           95,           100],
    diveEvery:   [[2.4, 3.8],  [2.2, 3.6],   [2.0, 3.3],   [1.9, 3.1],   [1.7, 2.9]],
    maxDivers:   [1,           1,            1,            1,            2],
    swayAmp:     [24,          26,           28,           30,           32]
  };
  function mergeInto(o, extra) { for (var k in extra) o[k] = extra[k]; return o; }
  function swarmWave(tier, extra) {
    var T = SWARM_TIERS;
    return mergeInto({
      title: 'WAVE 1', rows: 3, cols: 8, hp: T.hp[tier],
      spacingX: 24, spacingY: 16, topY: 40,
      groupSize: 4, groupGap: 0.85 - tier * 0.02, stagger: 0.11,
      enterDur: T.enterDur[tier], swayAmp: T.swayAmp[tier], swayFreq: T.swayFreq[tier],
      diveEvery: T.diveEvery[tier], maxDivers: T.maxDivers[tier], diveSpeed: T.diveSpeed[tier],
      diveWobble: 20 + tier * 2, shootEvery: null, bulletSpeed: 0
    }, extra);
  }
  function shooterWave(tier, extra) {
    var T = SHOOTER_TIERS;
    return mergeInto({
      title: 'WAVE 2', rows: 3, cols: 6, hp: T.hp[tier],
      spacingX: 32, spacingY: 18, topY: 40,
      groupSize: 3, groupGap: 1.0 - tier * 0.03, stagger: 0.16,
      enterDur: 1.8 - tier * 0.04, swayAmp: T.swayAmp[tier], swayFreq: 0.95 + tier * 0.03,
      diveEvery: T.diveEvery[tier], maxDivers: T.maxDivers[tier], diveSpeed: T.diveSpeed[tier],
      diveWobble: 14 + tier, shootEvery: T.shootEvery[tier], aimChance: T.aimChance[tier],
      bulletSpeed: T.bulletSpeed[tier], maxEnemyBullets: T.maxBullets[tier]
    }, extra);
  }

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
    // One extra ship when the score first reaches this (classic one-time bonus, no repeat).
    extraLifeAt: 50000,
    introTime: 1.6,        // sec the wave banner shows before enemies start entering
    waveClearDelay: 1.4,   // sec pause after a wave is cleared
    waveClearBonus: 500,   // points for clearing a wave

    // Every level has two waves: a diving swarm (wave 1) and a formation that shoots back (wave 2).
    // The numbers come from one difficulty tier per level, 0 (Level 1) to 4 (the final battle),
    // so the ramp is the same shape everywhere. See SWARM_TIERS / SHOOTER_TIERS below.
    waves: {
      // Level 1 (IBM): the classic Galaga-style opener, entering from both sides into a centred formation.
      ibmlogo:     swarmWave(0,   { sprite: 'ibmlogo',     sub: 'IBM-STYLE BADGES',   points: 50 }),
      pcjr:        shooterWave(0, { sprite: 'pcjr',        sub: 'PCJR MINI PCS',      points: 150 }),
      // Level 2 (Apple): columns drop in one at a time across a wide formation; wave 2 streams in from the edges.
      applelogo:   swarmWave(1,   { sprite: 'applelogo',   sub: 'RAINBOW BADGES',     points: 60,  entry: 'columns', spacingX: 42, swayAmp: 8 }),
      apple2c:     shooterWave(1, { sprite: 'apple2c',     sub: 'APPLE IIC MINIS',    points: 175, spacingY: 19, entry: 'edge', spacingX: 44, swayAmp: 10 }),
      // Level 3 (ZX): looping sweeps from the top corners into two blocks with a gap between; wave 2 settles off-centre.
      zxlogo:      swarmWave(2,   { sprite: 'zxlogo',      sub: 'RAINBOW FLASHES',    points: 70,  entry: 'loop', layout: 'split', splitOff: 88, spacingX: 22, swayAmp: 12, dive: 'swoop' }),
      zx81:        shooterWave(2, { sprite: 'zx81',        sub: 'ZX81 MINIS',         points: 200, layout: 'off', offset: 84, spacingX: 24, swayAmp: 8, dive: 'swoop' }),
      // Level 4 (Atari): split formation with paired dive-bomb peels; wave 2 crosses over from the far corner and settles off-centre.
      atarilogo:   swarmWave(3,   { sprite: 'atarilogo',   sub: 'PEAK BADGES',        points: 80,  layout: 'split', splitOff: 92, spacingX: 20, swayAmp: 10, dive: 'swoop', pair: true }),
      atari2600jr: shooterWave(3, { sprite: 'atari2600jr', sub: 'ATARI 2600 JR MINIS', points: 225, entry: 'cross', layout: 'off', offset: 82, spacingX: 24, swayAmp: 8, dive: 'swoop' }),
      // Level 5 (Commodore): crossing sweeps from both corners into a split formation with paired swoops;
      // wave 2 streams in from the edges, then the whole formation swaps sides every 9 seconds.
      cbmlogo:     swarmWave(4,   { sprite: 'cbmlogo',     sub: 'LIPS BADGES',        points: 90,  entry: 'cross', layout: 'split', splitOff: 90, spacingX: 20, swayAmp: 10, dive: 'swoop', pair: true }),
      vic20:       shooterWave(4, { sprite: 'vic20',       sub: 'VIC-20 MINIS',       points: 250, entry: 'edge', layout: 'off', offset: 82, spacingX: 24, swayAmp: 8, flip: 9, dive: 'swoop' })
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
    genericLogos: /[?&]generic=1/.test((typeof window !== 'undefined' && window.location && window.location.search) || ''),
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
  var HI = { 6: 14, 14: 3, 3: 1, 5: 13, 7: 1, 8: 7, 4: 10, 2: 10, 13: 1, 10: 1, 9: 8, 15: 1, 12: 15, 11: 12 };
  var LO = { 6: 0, 14: 6, 3: 14, 5: 0, 7: 8, 8: 9, 4: 6, 2: 0, 13: 5, 10: 2, 9: 0, 15: 12, 12: 11, 11: 0 };

  var W = 320, H = 240;

  /* ------------------------------------------------------------------ */
  /* Sprite data (hex digit = palette index, '.' = transparent)          */
  /* ------------------------------------------------------------------ */
  var SPRITE_DATA = {
    player: [
      '................................',
      '................................',
      '....000000000000000000000000....',
      '...0b01fffffffffffff1111280b0...',
      '...0c01cccccccccccc11111650b0...',
      '...0c0cccccccccccccccccccc0b0...',
      '...0bbbbbbbbbbb0bbbbbbbbbbbb0...',
      '...0bbbbbbbb0009000bbbbbbb0.....',
      '...0bbbbbbbc99999990bbbbbc0.....',
      '...0bbbbbbc9980009990bbbbc0.....',
      '...0bbbbbb09800000990bbbbc0.....',
      '...0bbbbbb09000000090bbb000.....',
      '...0bbbbb0990000000990b090bb0...',
      '...0bbbbbb09000000090bbb00bb0...',
      '...0bbbbbb09900000990bbbbbbb0...',
      '...0bbbbbb09990009990bbbbbbb0...',
      '...0bbbbbbb099999990bbbbbbbb0...',
      '...0bbbbbbbb0009000bbbbbbbbb0...',
      '...0bbbbbbbbbbb0bbbbbbbbbbbb0...',
      '...0bbbbbbbbbb090bbbbbbbbbbb0...',
      '...0bbbbbbbbb09890bbbbbbbbbb0...',
      '...0bbbbbbbbb09990bbbbbbbbbb0...',
      '...0bbbbbbbbbc9990bbbbbbbbbb0...',
      '...0bbbbbbbbb09990bbbbbbbbbb0...',
      '...0bbbbbbbbb09990bbbbbbbbbb0...',
      '...0bbbbbbbbbb090bbbbbbbbbbb0...',
      '....000000000000000000000000....',
      '.............887188.............',
      '..............7177..............',
      '..............878...............',
      '...............78...............',
      '..............887...............'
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
    pu_cga: [
      '1111111111',
      '1333344441',
      '1331341441',
      '1331341441',
      '1333344441',
      '1333344441',
      '1333344441',
      '1333344441',
      '1333344441',
      '1111111111'
    ],
    pu_glow: [
      '1111111111',
      '1000000001',
      '1005555001',
      '105dddd501',
      '105dddd501',
      '105dddd501',
      '1005555001',
      '1000000001',
      '1000000001',
      '1111111111'
    ],
    pu_rainbow: [
      '1111111111',
      '1222222221',
      '1222222221',
      '1777777771',
      '1777777771',
      '1555555551',
      '1555555551',
      '1333333331',
      '1333333331',
      '1111111111'
    ],
    pu_paddle: [
      '1111111111',
      '1999999991',
      '1999999991',
      '1988888891',
      '1988888891',
      '1999999991',
      '1999919991',
      '1999999991',
      '1999999991',
      '1111111111'
    ],
    pu_sid: [
      '1111111111',
      '1666666661',
      '166eeee661',
      '16eeeeee61',
      '16e1ee1e61',
      '16eeeeee61',
      '16eeeeee61',
      '16e6ee6e61',
      '1666666661',
      '1111111111'
    ],
    boss2600: [
      '.bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb.',
      'b00000000000000bbbbbbbbbbbbbbbbbb00000000000000b',
      'b00b00b00b00b00bffffffffffffffffbb00b00b00b00b0b',
      'b00b00b00b00b00bccccccccccccccccbb00b00b00b00b0b',
      'b00b00b00b00b00bcc777777777777ccbb00b00b00b00b0b',
      'b00b00b00b00b00bcc888888888888ccbb00b00b00b00b0b',
      'b00b00b00b00b00bcc899999999998ccbb00b00b00b00b0b',
      'b00b00b00b00b00bcc888888888888ccbb00b00b00b00b0b',
      'b00b00b00b00b00bcc889999999988ccbb00b00b00b00b0b',
      'b00b00b00b00b00bcc888888888888ccbb00b00b00b00b0b',
      'b00b00b00b00b00bccccccccccccccccbb00b00b00b00b0b',
      'b00b00b00b00b00bcbcccbcccbcccbccbb00b00b00b00b0b',
      'b0cccccccccccccccccccccccccccccccccccccccccccc0b',
      'b0ffffffffffffffffffffffffffffffffffffffffffff0b',
      'b0000000000000000000000000000000000000000000000b',
      'b00001ff01ff0000000000a222000000001ff01ff000000b',
      'b0000fff0fff0000000000222200000000fff0fff000000b',
      'b0000000000000000000000000000000000000000000000b',
      'b0000000000000000000000000000000000000000000000b',
      'b9990999990099999099999009999909999900999990999b',
      'b9999999999999999999999999999999999999999999999b',
      'b9988888999988888999988888999988888999988888999b',
      'b9000000009999900999990999990099999099000000999b',
      'b9990bbbb099999999999999999999999999990bbbb0999b',
      'b9990bbbb089999888889999888889999888880bbbb0889b',
      'b9990000009999099999009999909999900999000000999b',
      'b9999999999999999999999999999999999999999999999b',
      'b9888999988888999988888999988888999988888999989b',
      'b9999909999900999990999990099999099999009999909b',
      'b9000000000000000000000000000000000000000000009b',
      'b9000000000000000000000000000000000000000000009b',
      '.bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb.'
    ],
    bossc64: [
      '.bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb.',
      'b1111111111111111111111111111111111111111111111b',
      'bffffffffffffffffffffffffffffffffffffffffffffffb',
      'bfc888888888888888888cccccccccccccccccccccccccfb',
      'bfc997779777779999999ccccccccccccccccca22cccccfb',
      'bfc997999999999999999ccccccccccccccccc222cccccfb',
      'bfc997779777779999999cccccccccccccccccccccccccfb',
      'bfbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbfb',
      'bfbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbfb',
      'bfb000000000000000000000000000000000b00000000bfb',
      'bfb0ff0ff0ff0ff0ff0ff0ff0ff0ff0ff000b07777770bfb',
      'bfb0cc0cc0cc0cc0cc0cc0cc0cc0cc0cc000b08888880bfb',
      'bfb0cb0cb0cb0cb0cb0cb0cb0cb0cb0cb000b09999990bfb',
      'bfb000000000000000000000000000000000b00000000bfb',
      'bfb000ff0ff0ff0ff0ff0ff0ff0ff0ff0000b07777770bfb',
      'bfb000cc0cc0cc0cc0cc0cc0cc0cc0cc0000b08888880bfb',
      'bfb000cb0cb0cb0cb0cb0cb0cb0cb0cb0000b09999990bfb',
      'bfb000000000000000000000000000000000b00000000bfb',
      'bfb0ff0ff0ff0ff0ff0ff0ff0ff0ff0ff000b07777770bfb',
      'bfb0cc0cc0cc0cc0cc0cc0cc0cc0cc0cc000b08888880bfb',
      'bfb0cb0cb0cb0cb0cb0cb0cb0cb0cb0cb000b09999990bfb',
      'bfb000000000000000000000000000000000b00000000bfb',
      'bfb000ff0ff0ff0ff0ff0ff0ff0ff0ff0000b07777770bfb',
      'bfb000cc0cc0cc0cc0cc0cc0cc0cc0cc0000b08888880bfb',
      'bfb000cb0cb0cb0cb0cb0cb0cb0cb0cb0000b09999990bfb',
      'bfb000000000000000000000000000000000b00000000bfb',
      'bfb00000fffffffffffffffffff000000000b00000000bfb',
      'bfb00000ccccccccccccccccccc000000000b00000000bfb',
      'bfbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbfb',
      'bfccccccccccccccccccccccccccccccccccccccccccccfb',
      'bcbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbcb',
      '.bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb.'
    ],
    ibmlogo: [
      '.bbbbbbbbbbbbbb.',
      'b6e1111111111e6b',
      'b11111111111111b',
      'b66666666666666b',
      'b11111111111111b',
      'b66666666666666b',
      'b11111111111111b',
      'b66666666666666b',
      'b11111111111111b',
      '.bbbbbbbbbbbbbb.'
    ],
    ibmlogo_alt: [
      '.bbbbbbbbbbbbbb.',
      'beeeeeeeeeeeeeeb',
      'b66666666666666b',
      'b66000000000066b',
      'b66033011033066b',
      'b66033011033066b',
      'b66000000000066b',
      'b66666666666666b',
      'b66666666666666b',
      '.bbbbbbbbbbbbbb.'
    ],
    applelogo: [
      '.bbbbbbbbbbbbbb.',
      'b55555555555555b',
      'b77777777777777b',
      'b88888888888888b',
      'b00000000000000b',
      'b22222222222222b',
      'b44444444444444b',
      'b66666666666666b',
      'b00000000000000b',
      '.bbbbbbbbbbbbbb.'
    ],
    applelogo_alt: [
      '.bbbbbbbbbbbbbb.',
      'beeeeeeeeeeeeeeb',
      'beeeeeeeeeeeeeeb',
      'bee1111111111eeb',
      'bee11eeeeee11eeb',
      'bee11eeeeee11eeb',
      'bee1111111111eeb',
      'beeeeeeeeeeeeeeb',
      'beeeeeeeeeeeeeeb',
      '.bbbbbbbbbbbbbb.'
    ],
    zxlogo: [
      '.bbbbbbbbbbbbbb.',
      'bcccccccc022775b',
      'bccccc000227755b',
      'b00000002277553b',
      'b00000022775533b',
      'b00000227755330b',
      'b00002277553300b',
      'b00022775533000b',
      'b00227755330000b',
      '.bbbbbbbbbbbbbb.'
    ],
    zxlogo_alt: [
      '.bbbbbbbbbbbbbb.',
      'b00000000000000b',
      'b00000000000000b',
      'b00cccccccccc00b',
      'b00cffffffffc00b',
      'b00cffffffffc00b',
      'b00cccccccccc00b',
      'b00000000000000b',
      'b00000000000000b',
      '.bbbbbbbbbbbbbb.'
    ],
    atarilogo: [
      '........7.......',
      '......b88b......',
      '.....b8888b.....',
      '....b880088b....',
      '...b88800888b...',
      '..b8880000888b..',
      '.b888800008888b.',
      '.b888800008888b.',
      '.b888800008888b.',
      '.b777777777777b.',
      '..bbbbbbbbbbbb..'
    ],
    atarilogo_alt: [
      '................',
      '......bbbb......',
      '.....b2222b.....',
      '.....b2222b.....',
      '.....bbbbbb.....',
      '.......ff.......',
      '.......ff.......',
      '.......ff.......',
      '.......ff.......',
      '....bccccccb....',
      '....bbbbbbbb....'
    ],
    cbmlogo: [
      '................',
      '..77777.........',
      '.77777..1111111.',
      '777...9.7777777.',
      '777.....9999999.',
      '778.............',
      '778.....1111111.',
      '.77888..7777777.',
      '..88888.9999999.',
      '................'
    ],
    cbmlogo_alt: [
      '................',
      '................',
      '.99999999999999.',
      '.98888888888889.',
      '.99999999999999.',
      '................',
      '.99999999999999.',
      '.98888888888889.',
      '.99999999999999.',
      '................'
    ],
    pcjr: [
      '.bbbbbbbbbbbbbbbb.',
      'b1cccccccccccccc1b',
      'bf02033300444000fb',
      'bf02000000000000fb',
      'bffffffffffffffffb',
      'bffffffffffffffffb',
      'bfbcbcbcbcbcbcbcfb',
      'bffffffffffffffffb',
      'bfbcbcbcbcbcbcbcfb',
      'bffffffffffffffffb',
      'bffffbbbbbbbbffffb',
      'bccccccccccccccccb',
      '.bbbbbbbbbbbbbbbb.'
    ],
    apple2c: [
      '.bbbbbbbbbbbbbbbb.',
      'b1cffffffffffffc1b',
      'bfcccccccccccca2fb',
      'bffffffffffffffffb',
      'bfbbbbbbbbb000bbfb',
      'bffffffffffffffffb',
      'bfbfbfbfbfbfbfbffb',
      'bffffffffffffffffb',
      'bfbfbfbfbfbfbfbffb',
      'bffffffffffffffffb',
      'bccccccccccccccccb',
      '.bbbbbbbbbbbbbbbb.'
    ],
    zx81: [
      '.bbbbbbbbbbbbbb.',
      'bb111bbbbbb222bb',
      'b00000000000000b',
      'b0f0f0f0f0f0f00b',
      'b00000000000000b',
      'b0f0f0f0f0f0f00b',
      'b00000000000000b',
      'b0f0f0f0f0f0f00b',
      'b00cccccccccc00b',
      '.bbbbbbbbbbbbbb.'
    ],
    atari2600jr: [
      '.bbbbbbbbbbbbbbbb.',
      'bccccccccccccccccb',
      'bbbbbbbbbbbbbbbbbb',
      'b00bccccccccccb00b',
      'b00bbbbbbbbbbbb00b',
      'b0000000000000000b',
      'b0cccc0a2220cccc0b',
      'b0cccc022220cccc0b',
      'b0000000000000000b',
      '.bbbbbbbbbbbbbbbb.'
    ],
    mini: [
      '011111110',
      '0bbbbbbb0',
      '0b99999b0',
      '0b90009b.',
      '0b90009b.',
      '0b99999b0',
      '0bb000bb0',
      '0b09990b0',
      '0bbbbbbb0'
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
    ],
    cart: [
      '..cccccccccc..',
      '.cbbbbbbbbbbc.',
      'cb0b0b0b0b0bbc',
      'cbbbbbbbbbbbbc',
      'cb8888888888bc',
      'cb8777177778bc',
      'cb8771117778bc',
      'cb8711111178bc',
      'cb8888888888bc',
      'cbbbbbbbbbbbbc',
      '.cbbbbbbbbbbc.',
      '..cccccccccc..'
    ],
    vcs: [
      '..cccccccccccccc..',
      '.cbbbbbbbbbbbbbbc.',
      'cb0b0b0b0b0b0b0bbc',
      'cbbbbbbbbbbbbbbbbc',
      'cbf1bf1bbbbf1bf1bc',
      'cbcfbcfbbbbcfbcfbc',
      'c9999999999999999c',
      'c9889998889998899c',
      'c9998889998889999c',
      'c9999999999999999c',
      '.c99999999999999c.',
      '..cccccccccccccc..'
    ],
    disk2: [
      '..cccccccccccc..',
      '.cffffffffffffc.',
      'cf111111111111fc',
      'cfbbbbbbbbbbbbfc',
      'cfb0000000000bfc',
      'cfbbbbbbb99bbbfc',
      'cffffffffffffffc',
      'cfa2ffffffffccfc',
      '.cffffffffffffc.',
      '..cccccccccccc..'
    ],
    apple2: [
      '..cccccccccccccc..',
      '.cffffffffffffffc.',
      'cff000000000000ffc',
      'cff0d0dd0ddd000ffc',
      'cff000000000000ffc',
      'cff0d0ddd0dd000ffc',
      'cff0dd000000000ffc',
      'cff000000000000ffc',
      '.cffffffffffffffc.',
      '..cccccccccccccc..',
      '.cffffffffffffffc.',
      'cf578a4effffccfffc',
      'cfbcbcbcbcbcbcbcfc',
      '.cccccccccccccccc.'
    ],
    boss2: [
      '.cccccccccccccccccccccccccccccccccccccccccccccc.',
      'cccccccccccccccccccccccccccccccccccccccccccccccc',
      'c0bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb0c',
      'c0000000000000000000000010000000000000000000000c',
      'c0bbbbbbbbbbbbbbbbbbbbb111bbbbbbbbbbbbbbbbbbbb0c',
      'c0000000000000000000007888700000000000000000000c',
      'c0bbbbbbbbbbbbbbbbbbb8888888bbbbbbbbbbbbbbbbbb0c',
      'c0000000000000000000888888888000000000000000000c',
      'c0bbbbbbbbbbbbb1bbb88888888888bbb1bbbbbbbbbbbb0c',
      'c0000000000000111088888888888880111000000000000c',
      'c0bbbbbbbbbbb78888888888888888878887bbbbbbbbbb0c',
      'c0000000000088888888888888888888888880000000000c',
      'c0bbbbbbbbb888888888888888888888888888bbbbbbbb0c',
      'c0000000008888888888888888888888888888800000000c',
      'c0bbbbbbb7777777777777777777777777777777bbbbbb0c',
      'c0000f1f000f1f00000000000000000000f1f000f1f0000c',
      'c0bbbfffbbbfffbbbbbbbbbbbbbbbbbbbbfffbbbfffbbb0c',
      'c0000ccc000ccc00000000000000000000ccc000ccc0000c',
      'cffffffffffffffffffffffffffffffffffffffffffffffc',
      'c9999999999999999999999888889999999999999999999c',
      'c9999999999999999888888999998888889999999999999c',
      'c8888889999888888999999999999999998888889999888c',
      'c9999998888bbbbbbbbbbbbbbbbbbb99999999998888bbbc',
      'c99999bba2b99999990bbbbbbbbbb099999999a2bbbb999c',
      'cbbbb88888999999990bbbbbbbbbb0bbbbbbbb888889999c',
      'c8888999998888889900000000000099888888999998888c',
      'c9999999999999998888889999888888999999999999999c',
      'cbbb9999999999999999998888bbbbbbbbbbb9999999999c',
      'c999bbbbb999999999999bbbbb99999999999bbbbb99999c',
      'c99999999bbbbbbbb8888888888899999999999999bbbbbc',
      'c9999999999988888999999999998888899999999999988c',
      '.cccccccccccccccccccccccccccccccccccccccccccccc.'
    ],
    boss3: [
      '.cccccccccccccccccccccccccccccccccccccccccccccc.',
      'c1111111111111111111111111111111111111111111111c',
      'c1ffffffffffffffffffffffffffffffffffffffffffffcc',
      'c1ffbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbffcc',
      'c1ffb00000000000000000000000000000000000000bffcc',
      'c1ffb00000000000000000000000000000000000000bffcc',
      'c1ffb00dd00d0000d000d00dd000000000000000000bffcc',
      'c1ffb000d00d000d0d0d0d0d0d00000000000000000bffcc',
      'c1ffb000d00d000d0d0ddd0d0d00000000000000000bffcc',
      'c1ffb000d00d000d0d0d0d0d0d00000000000000000bffcc',
      'c1ffb00dd00ddd00d00d0d0dd000000000000000000bffcc',
      'c1ffb00000000000000000000000000000000000000bffcc',
      'c1ffb00550055005050550000000000000000000000bffcc',
      'c1ffb00050050505050505000000000000000000000bffcc',
      'c1ffb00050055005050505000000000000000000000bffcc',
      'c1ffb00050050505050505000000000000000000000bffcc',
      'c1ffb00550050505550505000000000000000000000bffcc',
      'c1ffb00000000000000000000000000000000000000bffcc',
      'c1ffb00dd0000000000000000000000000000000000bffcc',
      'c1ffb000d0000000000000000000000000000000000bffcc',
      'c1ffb000d0000000000000000000000000000000000bffcc',
      'c1ffb000d0000000000000000000000000000000000bffcc',
      'c1ffb00dd0000000000000000000000000000000000bffcc',
      'c1ffbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbffcc',
      'c1ffffffffffffffffffffffffffffffffffffffffffffcc',
      'c1ffff5555555555fffffffffffffffffffffffcccffffcc',
      'c1ffff7777777777ffffffcfcfcfcfcfcfcffffcbcfaffcc',
      'c1ffff8888888888ffffffcfcfcfcfcfcfcffffcccffffcc',
      'c1ffffaaaaaaaaaaffffffcfcfcfcfcfcfcfffffffffffcc',
      'c1ffffeeeeeeeeeeffffffffffffffffffffffffffffffcc',
      'c1cccccccccccccccccccccccccccccccccccccccccccccc',
      '.cccccccccccccccccccccccccccccccccccccccccccccc.'
    ],
    pckey: [
      '.bbbbbbbbbb.',
      'bf11111111fb',
      'bf1ffbfffffb',
      'bf1fbfbffffb',
      'bf1fbbbffffb',
      'bf1fbfbffffb',
      'bf1fbfbffffb',
      'bffffffff3fb',
      'bccccccccccb',
      'bbbbbbbbbbbb',
      '.bbbbbbbbbb.'
    ],
    pcmon: [
      '..bbbbbbbbbbbbbb..',
      '.b11111111111111b.',
      '.bfbbbbbbbbbffffb.',
      '.bfb0333000bff2fb.',
      '.bfb0000000bffffb.',
      '.bfb0444400bfccfb.',
      '.bfbbbbbbbbbffffb.',
      '..bbbbbbbbbbbbbb..',
      '.1111111111111111.',
      'bffffffffbbbbbbbbb',
      'bfccfffffb00bb00bb',
      'bffffffffbbbbbbbbb',
      '.bbbbbbbbbbbbbbbb.'
    ],
    zxtape: [
      '.cccccccccccccc.',
      'c01111111127530c',
      'c01111111275310c',
      'c01111112753110c',
      'c01111127531110c',
      'c00000000000000c',
      'c00c0c9999c0c00c',
      'c00ccc0000ccc00c',
      'c00000000000000c',
      '.cccccccccccccc.'
    ],
    zx48: [
      '.cccccccccccccccc.',
      'cbbbbbbbbbbbbbbbbc',
      'c00c0c0c0c0c0c000c',
      'c0000000000000000c',
      'c0c0c0c0c0c0c0000c',
      'c00000000000000275',
      'c00c0c0c0c0c0c2753',
      'c0000000000002753c',
      'c0000000000027530c',
      '.cccccccccccccccc.'
    ],
    bossibm: [
      '.....bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb.....',
      '....b11111111111111111111111111111111111111b....',
      '....bfffcccccccccccccccccccccccccccccffffffb....',
      '....bfffcbbbbbbbbbbbbbbbbbbbbbbbbbbbcffffffb....',
      '....bfffcb0000000000000000000000000bcffffffb....',
      '....bfffcb0000000000000000000000000bcffffffb....',
      '....bfffcb0003303000000000000000000bcfbbbffb....',
      '....bfffcb0030000300000000000000000bcfbcbffb....',
      '....bfffcb0030000030000000000000000bcfbbbffb....',
      '....bfffcb0030000300000000000000000bcffffffb....',
      '....bfffcb0003303000000000000000000bcfbbbffb....',
      '....bfffcb0000000000000000000000000bcfbcbffb....',
      '....bfffcb0044004440440000000000000bcfbbbffb....',
      '....bfffcb0040400400404000000000000bcffffffb....',
      '....bfffcb0040400400440000000000000bcffffffb....',
      '....bfffcb0040400400404000000000000bcff2fffb....',
      '....bfffcbbb44bb444b4b4bbbbbbbbbbbbbcfcccffb....',
      '....bfffcccccccccccccccccccccccccccccffffffb....',
      '....bccccccccccccccccccccccccccccccccccccccb....',
      '.....bbbbbbbccccccccccccccccccccccccbbbbbbb.....',
      '.1111111111111111111111111111111111111111111111.',
      'bffffffffffffffffffffffffffffffffffffffffffffffb',
      'bffffffffffffffffffffffcccccccccccfcccccccccccfb',
      'bffcffcffcffcffcffcffffcbbbbbbbbbcfcbbbbbbbbbcfb',
      'bffcffcffcffcffcffcffffcb5bbbbbbbcfcb5bbbbbbbcfb',
      'bffcffcffcffcffcffcffffcb0000000bcfcb0000000bcfb',
      'bffcffcffcffcffcffcffffcbbbcccbbbcfcbbbcccbbbcfb',
      'bffcffcffcffcffcffcffffcbbbcccbbbcfcbbbcccbbbcfb',
      'bffbbbbbbffffffffffffffcbbbbbbbbbcfcbbbbbbbbbcfb',
      'bffffffffffffffffffffffcccccccccccfcccccccccccfb',
      'bccccccccccccccccccccccccccccccccccccccccccccccb',
      '.bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb.'
    ],
    bosszx: [
      '.cccccccccccccccccccccccccccccccccccccccccccccc.',
      'cccccccccccccccccccccccccccccccccccccccccccccccc',
      'cbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbc',
      'cbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbc',
      'c0000000000000000000000000000000000000000000000c',
      'c0000000000000000000000000000000000000000000000c',
      'c0000000000000000000000000000000000000000000000c',
      'c00fff0fff0fff0fff0fff0fff0fff0fff0fff0fff00000c',
      'c00ccc0ccc0ccc0ccc0ccc0ccc0ccc0ccc0ccc0ccc00000c',
      'c00cbc0cbc0cbc0cbc0cbc0cbc0cbc0cbc0cbc0cbc00000c',
      'c0000000000000000000000000000000000000000000000c',
      'c0000000000000000000000000000000000000000000000c',
      'c0000fff0fff0fff0fff0fff0fff0fff0fff0fff0fff000c',
      'c0000ccc0ccc0ccc0ccc0ccc0ccc0ccc0ccc0ccc0ccc000c',
      'c0000cbc0cbc0cbc0cbc0cbc0cbc0cbc0cbc0cbc0cbc000c',
      'c0000000000000000000000000000000000000000000000c',
      'c0000000000000000000000000000000000000000000000c',
      'c00000fff0fff0fff0fff0fff0fff0fff0fff0fff000000c',
      'c00000ccc0ccc0ccc0ccc0ccc0ccc0ccc0ccc0ccc000000c',
      'c00000cbc0cbc0cbc0cbc0cbc0cbc0cbc0cbc0cbc220770c',
      'c0000000000000000000000000000000000000002207705c',
      'c0000000000000000000000000000000000000022077055c',
      'c000fff0fff0fff0fff0fff0fff0fff0fff0ff220770550c',
      'c000ccc0ccc0ccc0ccc0ccc0ccc0ccc0ccc0c2207705503c',
      'c000cbc0cbc0cbc0cbc0cbc0cbc0cbc0cbc022c77055033c',
      'c0000000000000000000000000000000000220770550330c',
      'c0000000000000000000000000000000002207705503300c',
      'c0000000000000000000000000000000022077055033000c',
      'c0000000000000000000000000000000220770550330000c',
      'c0000000000000000000000000000002207705503300000c',
      'c0000000000000000000000000000022077055033000000c',
      '.cccccccccccccccccccccccccccccccccccccccccccccc.'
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
  // The five wave-1 mini logo targets are simplified pixel nods, not exact artwork. ?generic=1 (or
  // CONFIG.genericLogos) swaps each for a plain generic badge of the same size.
  ['ibmlogo', 'applelogo', 'zxlogo', 'atarilogo', 'cbmlogo'].forEach(function (n) {
    if (CONFIG.genericLogos) { sprites[n] = sprites[n + '_alt']; flashSprites[n] = flashSprites[n + '_alt']; }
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
      return { mode: G.mode, level: LEVELS[G.levelIdx].id, levelName: LEVELS[G.levelIdx].name, stage: G.stageIdx, score: G.score, lives: G.lives, paused: G.paused,
               enemies: enemies.filter(function (e) { return e.hp > 0; }).length, bricks: bricksAlive(),
               boss: boss ? { hp: boss.hp, phase: boss.phase, pattern: boss.pattern, state: boss.state, x: boss.x, y: boss.y, ringOpen: !!boss.ringOpen } : null,
               sideBricks: sideBricksAlive(), ringBricks: ringBricksAlive(),
               ebullets: ebullets.length, bullets: bullets.length, px: player.x, egg: G.eggFound, pickups: pickups.map(function (p) { return { x: p.x, y: p.y, kind: p.kind || 'disk' }; }),
               power: G.pu ? { id: G.pu.id, t: G.pu.t, dur: G.pu.dur, hits: G.pu.hits, pops: G.pu.pops } : null, puStats: G.puStats,
               ebList: ebullets.map(function (e) { return { x: e.x, y: e.y, vy: e.vy, age: e.age }; }), bulletList: bullets.map(function (b) { return { x: b.x, y: b.y, tint: b.tint, glow: !!b.glow, refl: !!b.refl, pierce: b.pierce }; }),
               enemyList: enemies.filter(function (e) { return e.hp > 0; }).map(function (e) { return { x: e.x, y: e.y, s: e.state, hp: e.hp }; }), banner: G.banner ? G.banner.text : null,
               bossFlash: boss ? boss.flash : 0, ringColor: (boss && bricks.length) ? (boss.ringOpen ? 'green' : 'red') : null, bossBullets: ebullets.filter(function (e) { return e.boss; }).length, debug: DEBUG.on };
    }, haz: function () {
        var P = CONFIG.player;
        return { t: G.t, mode: G.mode, px: player.x, py: player.y, alive: player.alive, invuln: player.invuln, hitW: P.hitW, hitH: P.hitH, speed: P.speed,
          eb: ebullets.map(function (e) { return { x: e.x, y: e.y, vx: e.vx, vy: e.vy, hw: e.hw, amp: e.amp, bx: e.bx, freq: e.freq, ph: e.ph, age: e.age || 0, bounce: e.bounce, splitAt: e.splitAt, splitA: e.splitA, kind: e.kind }; }),
          beams: boss && boss.beams ? boss.beams.map(function (b) { return { x: b.x, w: b.w, t: b.t, warn: b.warn, live: b.live }; }) : [],
          scans: boss && boss.scans ? boss.scans.map(function (sc) { return { gx: sc.gx, gw: sc.gw, t: sc.t, warn: sc.warn, speed: sc.speed }; }) : [],
          clash: boss && boss.clash ? { t: boss.clash.t, cols: boss.clash.cols, speed: boss.clash.speed } : null,
          y0scan: boss ? WALL_Y + CB.brickRows * BRICK_PY + 3 : 0, cy0: boss ? WALL_Y + CB.brickRows * BRICK_PY + 2 : 0,
          hitLog: G.dbgHitLog || [], pattern: boss ? boss.pattern : null, phase: boss ? boss.phase : 0, bstate: boss ? boss.state : null,
          pu: G.pu ? { id: G.pu.id, t: G.pu.t, dur: G.pu.dur, hits: G.pu.hits } : null, slow: puActive('rainbow') ? PU_SLOW : 1 };
      }, clashOn: function () { return !!(boss && boss.clash); },
      hazards: function () { return boss && boss.beams ? { beams: boss.beams.map(function (b) { return b.t < b.warn ? 'warn' : 'live'; }), scans: boss.scans.length,
        kinds: ebullets.map(function (e) { return e.kind || e.style || 'plain'; }) } : null; },
      extraT: function () { return G.extraT || 0; },
      scores: function () { return loadScores(); }, entry: function () { return G.entry ? { name: entryName(), slot: G.entry.slot, err: G.entry.err, rank: G.entry.rank } : null; },
      blocked: function (n) { return nameBlocked(n); }, die: function () { DEBUG.god = false; player.invuln = 0; G.lives = 1; loseLife(); }, entryBox: function () { return ENTRY_UI; } };
  }
  function debugPanelHtml() {
    return '<div class="window-titlebar">' +
      '<span class="window-close" aria-hidden="true"></span>' +
      '<h2 class="window-title">Debug keys</h2>' +
      '</div>' +
      '<div class="window-body">' +
      '<p>Debug mode is on. Shift+D three times turns it off.</p>' +
      '<ul>' +
      '<li>Turn on with <kbd>?debug=1</kbd> in the address, <kbd>#debug</kbd>, or Shift+D three times on the title screen.</li>' +
      '<li><kbd>?speed=N</kbd> runs the game faster, up to 8× (for example <kbd>?debug=1&amp;speed=2</kbd>).</li>' +
      '<li><kbd>1</kbd> starts the game, or jumps to stage 1 of the current level.</li>' +
      '<li><kbd>2</kbd> jumps to stage 2.</li>' +
      '<li><kbd>3</kbd> or <kbd>B</kbd> jumps straight to the boss.</li>' +
      '<li><kbd>4</kbd> finishes the current level.</li>' +
      '<li><kbd>L</kbd> goes to the next level, and wraps back to Level 1 after the last one.</li>' +
      '<li><kbd>Shift+1</kbd> to <kbd>Shift+5</kbd> jump to the start of Levels 1 to 5.</li>' +
      '<li><kbd>G</kbd> turns god mode (you can’t die) on and off.</li>' +
      '<li><kbd>K</kbd> kills everything alive in the current stage.</li>' +
      '<li><kbd>S</kbd> clears the side bricks so the boss’s ring turns green.</li>' +
      '<li><kbd>H</kbd> knocks the boss down to its next phase.</li>' +
      '<li><kbd>X</kbd> puts your score 100 points short of the extra ship at 50,000.</li>' +
      '<li><kbd>P</kbd> drops this level’s power-up at the top of the screen, over your ship. In debug mode <kbd>Shift+P</kbd> pauses.</li>' +
      '</ul>' +
      '</div>';
  }
  function syncDebugPanel() {
    var el = document.getElementById('rc-debug-panel');
    if (!DEBUG.on) {
      if (document.body) document.body.classList.remove('rc-debug-on');
      if (el) {
        el.hidden = true;
        el.setAttribute('aria-hidden', 'true');
        el.innerHTML = '';
      }
      return;
    }
    if (document.body) document.body.classList.add('rc-debug-on');
    if (!el) {
      el = document.createElement('aside');
      el.id = 'rc-debug-panel';
      el.className = 'rc-window';
      var host = document.querySelector('.rc-arcade') || document.body;
      var tip = host.querySelector && host.querySelector('.rc-tip');
      if (tip) host.insertBefore(el, tip);
      else host.appendChild(el);
    }
    el.hidden = false;
    el.removeAttribute('hidden');
    el.setAttribute('aria-hidden', 'false');
    el.innerHTML = debugPanelHtml();
  }
  function announceDebug() {
    if (document.body) document.body.classList.toggle('rc-debug-on', !!DEBUG.on);
    try { window.dispatchEvent(new CustomEvent('rc-debug', { detail: { on: !!DEBUG.on } })); } catch (e) {}
    syncDebugPanel();
  }
  function setDebug(on) {
    DEBUG.on = !!on;
    if (DEBUG.on) attachDebugApi();
    announceDebug();
  }

  var canvas = document.getElementById('rc-game');
  if (!canvas) return;
  canvas.width = W; canvas.height = H;
  var ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  var wrap = document.getElementById('rc-game-wrap') || canvas.parentNode;
  var standalone = document.body.classList.contains('rc-standalone');

  function inFullscreen() {
    return !!(document.fullscreenElement || document.webkitFullscreenElement || (wrap && wrap.classList.contains('rc-fs-fallback')));
  }
  function fit() {
    var dpr = window.devicePixelRatio || 1;
    var fs = inFullscreen();
    var availW, availH;
    if (standalone || fs) {
      availW = window.innerWidth; availH = window.innerHeight;
      if (standalone && !fs) availH -= (document.getElementById('rc-foot') ? document.getElementById('rc-foot').offsetHeight : 0);
    } else {
      availW = wrap.clientWidth; availH = Math.max(240, window.innerHeight * 0.82);
    }
    // Integer scale so pixels stay sharp (nearest-neighbor, no fractional stretch).
    var scale = Math.floor(Math.min(availW * dpr / W, availH * dpr / H));
    if (scale < 1) scale = 1;
    canvas.style.width = (W * scale / dpr) + 'px';
    canvas.style.height = (H * scale / dpr) + 'px';
    canvas.setAttribute('data-scale', scale);
  }
  window.addEventListener('resize', fit);
  document.addEventListener('fullscreenchange', fit);
  document.addEventListener('webkitfullscreenchange', fit);
  fit();

  function exitFullscreen() {
    if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen();
    else if (document.webkitFullscreenElement && document.webkitExitFullscreen) document.webkitExitFullscreen();
    if (wrap) wrap.classList.remove('rc-fs-fallback');
    document.body.classList.remove('rc-fs-lock');
    fit();
  }
  function enterFallbackFullscreen() {
    if (!wrap) return;
    wrap.classList.add('rc-fs-fallback');
    document.body.classList.add('rc-fs-lock');
    fit();
  }
  function toggleFullscreen() {
    if (inFullscreen()) { exitFullscreen(); return; }
    var req = wrap && (wrap.requestFullscreen || wrap.webkitRequestFullscreen);
    if (req) {
      try {
        var p = req.call(wrap);
        if (p && p.catch) p.catch(function () { enterFallbackFullscreen(); });
      } catch (e) { enterFallbackFullscreen(); }
    } else enterFallbackFullscreen();
  }
  var fsBtn = document.getElementById('rc-fs');
  if (fsBtn) fsBtn.addEventListener('click', function () { toggleFullscreen(); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && inFullscreen()) {
      e.preventDefault();
      exitFullscreen();
    }
  });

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
  // Power-ups: a different pickup blip per level (the argument is the level index), plus an end blip and a pop.
  SFX.pu = function (i) {
    if (i === 1) { tone(440, 880, 0.14, 0.3, 0, 'sine'); tone(660, 1320, 0.16, 0.25, 0.08, 'sine'); tone(880, 1760, 0.2, 0.2, 0.16, 'sine'); }   // phosphor swell
    else if (i === 2) { for (var k = 0; k < 8; k++) tone(k % 2 ? 2400 : 1200, k % 2 ? 2400 : 1200, 0.03, 0.2, k * 0.035); }                        // tape loader squeal
    else if (i === 3) { tone(494, 494, 0.07, 0.4); tone(392, 392, 0.07, 0.4, 0.09); tone(587, 587, 0.14, 0.4, 0.18); }                             // paddle bloops
    else { [262, 330, 392, 523, 659, 784].forEach(function (f, k) { tone(f, f, 0.07, 0.28, k * 0.05, 'sawtooth'); }); }                           // SID arpeggio
  };
  SFX.puEnd = function () { tone(660, 220, 0.18, 0.3); };
  SFX.pop = function () { tone(1700, 500, 0.05, 0.3, 0, 'triangle'); };
  SFX.beamWarn = function () { for (var i = 0; i < 3; i++) tone(1800, 1800, 0.03, 0.18, i * 0.18); };
  SFX.beamFire = function () { tone(140, 120, 0.4, 0.3); noise(0.35, 0.25, 1800, 600); };
  SFX.scanWarn = function () { tone(400, 900, 0.18, 0.2); };
  SFX.paddle = function () { tone(460, 460, 0.04, 0.25, 0, 'square'); };
  SFX.sid = function () { tone(220, 440, 0.12, 0.2, 0, 'sawtooth'); };
  SFX.extraShip = function () { [523, 659, 784, 1047, 1319, 1568].forEach(function (f, i) { tone(f, f, 0.09, 0.4, i * 0.07); }); tone(2093, 2093, 0.3, 0.3, 0.45); };
  SFX.clashWarn = function () { for (var i = 0; i < 8; i++) tone(i % 2 ? 1250 : 620, i % 2 ? 1250 : 620, 0.035, 0.22, i * 0.05); };
  // Level 1 (IBM PC): everything is a plain square-wave beep, like a PC speaker. No noise channel.
  function beep(f, d, v, delay) { tone(f, f, d, v, delay, 'square'); }
  var BEEP = {
    shoot: function () { beep(1400, 0.03, 0.22); },
    hit: function () { beep(620, 0.03, 0.28); },
    explode: function () { [880, 660, 440, 220].forEach(function (f, i) { beep(f, 0.035, 0.3, i * 0.04); }); },
    bigExplode: function () { for (var i = 0; i < 10; i++) beep(1000 - i * 90, 0.04, 0.32, i * 0.045); },
    brick: function () { beep(990, 0.025, 0.22); },
    brickBreak: function () { beep(1320, 0.03, 0.3); beep(660, 0.03, 0.3, 0.035); },
    clink: function () { beep(2000, 0.02, 0.2); },
    missile: function () { beep(300, 0.03, 0.14); },
    bossWarn: function () { for (var i = 0; i < 4; i++) beep(440, 0.12, 0.35, i * 0.25); },
    bossHit: function () { beep(220, 0.04, 0.4); },
    lose: function () { [660, 440, 330, 220, 110].forEach(function (f, i) { beep(f, 0.08, 0.4, i * 0.09); }); },
    beamWarn: function () { for (var i = 0; i < 3; i++) beep(1800, 0.03, 0.2, i * 0.18); },
    beamFire: function () { for (var i = 0; i < 6; i++) beep(i % 2 ? 180 : 240, 0.06, 0.28, i * 0.06); },
    extraShip: function () { [523, 659, 784, 1047, 1319, 1568, 2093].forEach(function (f, i) { beep(f, 0.07, 0.35, i * 0.06); }); },
    pu: function () { [988, 1319, 1760].forEach(function (f, i) { beep(f, 0.06, 0.32, i * 0.06); }); },
    puEnd: function () { beep(660, 0.06, 0.3); beep(440, 0.08, 0.3, 0.07); },
    pop: function () { beep(1700, 0.02, 0.25); }
  };
  var SFXQ = null;
  function sfx(name, a) {
    if (SFXQ) { SFXQ.push([name, a]); return; }
    var lv = (typeof LEVELS !== 'undefined' && G) ? LEVELS[G.levelIdx] : null;
    if (lv && lv.beeper && G.mode === 'play' && BEEP[name]) { BEEP[name](a); return; }
    if (SFX[name]) SFX[name](a);
  }

  /* ------------------------------------------------------------------ */
  /* Levels (only Level 1 has content; later levels slot in here)        */
  /* ------------------------------------------------------------------ */
  // Five levels, gentle to hardest. Boss HP: 34, 40, 46, 52, then 64 for the final battle.
  // Phases: 2, 3, 3, 4, 5. The spiral is only used in the final battle.
  var LEVELS = [
    {
      // IBM PC XT-inspired: putty case, 5.25in drives, CGA cyan / magenta, PC speaker beeps. Generic shapes, no logos.
      id: 1, name: 'IBM', title: 'IBM PC', tier: 0,
      tagline: 'CGA COLORS AND SPEAKER BEEPS',
      bossPhases: ['cursor', 'diskread'], bossPhaseAt: [0.5],
      phaseSub: { cursor: 'BLINKING CURSORS', diskread: 'DISK READ BEAM' },
      shotStyle: 'cursor',
      bossSprite: 'bossibm', bossCursor: { x: 21, y: 6, w: 3, h: 1, yo: 4, c: C.CYAN },
      rowColors: [C.CYAN, C.PURPLE, C.LGREY, C.CYAN, C.PURPLE, C.LGREY, C.CYAN],
      stars: [C.DGREY, C.CYAN, C.DGREY, C.PURPLE],
      beeper: true, accent: C.CYAN, bandColor: C.BLUE,
      doneText: 'IBM PC COMPLETE - BEEP BOX POWERED DOWN',
      boss: {
        title: 'BOSS', sub: 'THE BEEP BOX',
        logoHP: 34, brickRows: 6, brickHP: [1, 1, 1, 1, 1, 1],
        eggRow: 4, eggCol: 12,            // the Disk Mag egg lives on Level 1
        p1: { every: 1.6, speed: 66 },
        p2: { every: 1.5, speed: 74, count: 3, spread: 0.32 },
        // Signature attacks. Cursor: an aimed pair of blinking DOS cursor blocks.
        // Disk read: a beam under you lights up as a dashed warning first, then reads for a moment.
        atk: { cursor: { every: 1.6, speed: 66, gap: 7 },
               beam: { every: 2.7, warn: 0.95, live: 0.45, w: 12 },
               beamCursor: { every: 2.3, speed: 68, gap: 7 } }
      },
      stages: [ { type: 'swarm', cfg: 'ibmlogo' }, { type: 'swarm', cfg: 'pcjr' }, { type: 'boss' } ]
    },
    {
      // Apple II-inspired: green phosphor and six rainbow stripes. No apple shape.
      id: 2, name: 'APPLE', title: 'APPLE', tier: 1,
      tagline: 'GREEN SCREENS AND RAINBOW STRIPES',
      bossPhases: ['scan', 'hires', 'scanhires'], bossPhaseAt: [0.66, 0.33],
      phaseSub: { scan: 'SCANLINE WALL', hires: 'HI-RES SPLIT SHOTS', scanhires: 'FULL SCREEN' },
      shotStyle: 'phosphor',
      bossSprite: 'boss3', bossCursor: { x: 11, y: 18, w: 3, h: 5, yo: 0, c: C.LGREEN },
      rowColors: [C.LGREEN, C.YELLOW, C.ORANGE, C.LRED, C.PURPLE, C.LBLUE, C.LGREEN],
      stars: [C.DGREY, C.GREEN, C.DGREY, C.LGREEN],
      phosphor: true, accent: C.LGREEN, bandColor: C.GREEN,
      doneText: 'APPLE COMPLETE - GREEN SCREEN SHUT DOWN',
      boss: {
        title: 'BOSS', sub: 'THE GREEN SCREEN',
        logoHP: 40, brickRows: 6, brickHP: [1, 1, 1, 2, 1, 1], eggRow: -1, eggCol: -1,
        p1: { every: 1.5, speed: 70 },
        p2: { every: 1.4, speed: 78, count: 3, spread: 0.32 },
        p4: { every: 1.35, speed: 78, count: 3, spread: 0.3, aimedSpeed: 80, aimedGap: 0.24 },
        // Scanline wall: a green line of bars drops with one gap; the gap is marked first.
        // Hi-res split: an aimed shot that splits into violet and green halves.
        atk: { scan: { every: 2.5, warn: 0.85, speed: 56, gapW: 46, reach: 100 },
               hires: { every: 1.5, speed: 72, splitAt: 0.6, splitA: 0.34 },
               scan3: { every: 3.1, warn: 0.85, speed: 58, gapW: 46, reach: 100 },
               hires3: { every: 2.0, speed: 74, splitAt: 0.6, splitA: 0.32 } }
      },
      stages: [ { type: 'swarm', cfg: 'applelogo' }, { type: 'swarm', cfg: 'apple2c' }, { type: 'boss' } ]
    },
    {
      // ZX Spectrum-inspired: black rubber keys, four rainbow corner stripes, color clash.
      id: 3, name: 'ZX', title: 'ZX SPECTRUM', tier: 2,
      tagline: 'RUBBER KEYS AND COLOR CLASH',
      bossPhases: ['loading', 'clash', 'fullclash'], bossPhaseAt: [0.66, 0.33],
      phaseSub: { loading: 'LOADING STRIPES', clash: 'COLOR CLASH', fullclash: 'FULL COLOR CLASH' },
      shotStyle: 'zig',
      bossSprite: 'bosszx',
      rowColors: [C.LRED, C.YELLOW, C.LGREEN, C.CYAN, C.LBLUE, C.PURPLE, C.YELLOW],
      clashColors: [C.BLUE, C.RED, C.PURPLE, C.GREEN, C.CYAN, C.YELLOW, C.WHITE],
      stars: [C.DGREY, C.BLUE, C.PURPLE, C.DGREY],
      accent: C.YELLOW, bandColor: C.BLUE, stripes: [C.RED, C.YELLOW, C.GREEN, C.CYAN],
      doneText: 'ZX SPECTRUM COMPLETE - COLOR CLASH CLEARED',
      boss: {
        title: 'BOSS', sub: 'THE COLOR CLASH',
        logoHP: 46, brickRows: 7, brickHP: [1, 1, 1, 2, 1, 1, 1],
        extraRowCols: [[0, 4], [11, 15]], eggRow: -1, eggCol: -1,
        p1: { every: 1.42, speed: 74 },
        p2: { every: 1.32, speed: 82, count: 3, spread: 0.3 },
        // Color clash: the screen glitches in 16px columns for a moment (the warning),
        // then a short missile strip drops in each flagged column. One column is yours.
        p5: { every: 2.1, warn: 0.85, cols: 3, speed: 76, single: 2.3 },
        // Loading stripes: rainbow tape-loading shots that wiggle down toward you.
        // Full color clash (last third): four flagged columns, faster, plus wiggle shots.
        atk: { zig: { every: 0.95, speed: 70, amp: 16, freq: 5 },
               clashZig: { every: 2.3, speed: 70, amp: 14, freq: 5 },
               full: { every: 1.8, warn: 0.8, cols: 4, speed: 80 },
               fullZig: { every: 1.7, speed: 72, amp: 14, freq: 5 } }
      },
      stages: [ { type: 'swarm', cfg: 'zxlogo' }, { type: 'swarm', cfg: 'zx81' }, { type: 'boss' } ]
    },
    {
      // Atari-inspired: woodgrain, black ribs, warm oranges. Generic shapes, no real logos.
      id: 4, name: 'ATARI', title: 'ATARI', tier: 3,
      tagline: 'WOODGRAIN AND JOYSTICKS',
      bossPhases: ['paddle', 'fan', 'paddlefan', 'clash'], bossPhaseAt: [0.72, 0.48, 0.24],
      phaseSub: { paddle: 'PADDLE BOUNCE', fan: 'WOODGRAIN FAN', paddlefan: 'PADDLE + FAN', clash: 'TV STATIC' },
      shotStyle: 'bounce',
      bossSprite: 'boss2600',
      rowColors: [C.BROWN, C.ORANGE, C.YELLOW, C.LGREY, C.ORANGE, C.BROWN, C.YELLOW],
      clashColors: [C.WHITE, C.LGREY, C.GREY, C.DGREY, C.ORANGE],
      woodRows: true,
      stars: [C.DGREY, C.BROWN, C.ORANGE, C.DGREY],
      accent: C.ORANGE, bandColor: C.BROWN,
      doneText: 'ATARI COMPLETE - WOODGRAIN WARLORD DOWN',
      boss: {
        title: 'BOSS', sub: 'WOODGRAIN WARLORD',
        logoHP: 52, brickRows: 7, brickHP: [1, 1, 2, 2, 1, 1, 1],
        extraRowCols: [[0, 4], [11, 15]], eggRow: -1, eggCol: -1,
        p1: { every: 1.32, speed: 78 },
        p2: { every: 1.25, speed: 85, count: 3, spread: 0.29 },
        p4: { every: 1.22, speed: 85, count: 3, spread: 0.29, aimedSpeed: 88, aimedGap: 0.22 },
        p5: { every: 1.85, warn: 0.75, cols: 5, speed: 82, single: 2.0 },
        // Paddle bounce: two wide diagonal shots that bounce off the side walls (twice at most).
        // Woodgrain fan: a five-shot fan that sweeps left and right like a rotating fan.
        atk: { paddle: { every: 1.35, speed: 80, ang: 0.62 },
               fan: { every: 1.45, speed: 76, count: 5, step: 0.3, sweep: 0.55, rate: 0.9 },
               pf: { fanEvery: 2.0, paddleEvery: 1.8 },
               staticPaddle: { every: 2.1 } }
      },
      stages: [ { type: 'swarm', cfg: 'atarilogo' }, { type: 'swarm', cfg: 'atari2600jr' }, { type: 'boss' } ]
    },
    {
      // The final battle: Commodore, the home team. Longest boss, most phases, the spiral.
      id: 5, name: 'COMMODORE', title: 'COMMODORE', tier: 4, final: true,
      tagline: 'THE FINAL BATTLE',
      bossPhases: ['sid', 'hits', 'clashsid', 'spiral', 'fury'], bossPhaseAt: [0.8, 0.6, 0.4, 0.2],
      phaseSub: { sid: 'SID WAVES', hits: 'GREATEST HITS', clashsid: 'COLOR CLASH + SID', spiral: 'SLOW SPIRAL', fury: 'SPIRAL + SPREAD' },
      shotStyle: 'sid',
      bossSprite: 'bossc64',
      rowColors: [C.PURPLE, C.BLUE, C.LBLUE, C.CYAN, C.LGREEN, C.YELLOW, C.ORANGE],
      stars: [C.DGREY, C.GREY, C.BLUE, C.DGREY],
      accent: C.LBLUE, bandColor: C.RED,
      doneText: 'COMMODORE COMPLETE - CHICKEN LIPS DEFEATED',
      boss: {
        title: 'FINAL BOSS', sub: 'CHICKEN LIPS',
        logoHP: 64, brickRows: 7, brickHP: [1, 2, 2, 2, 1, 1, 1],
        extraRowCols: [[0, 4], [11, 15]], eggRow: -1, eggCol: -1,
        p1: { every: 1.22, speed: 82 },
        p2: { every: 1.15, speed: 88, count: 4, spread: 0.26 },
        p4: { every: 1.12, speed: 88, count: 4, spread: 0.26, aimedSpeed: 92, aimedGap: 0.2 },
        // Phase 4: slow spiral only (about 6 missiles a second).
        p3: { every: 0.32, speed: 50, arms: 2, step: 0.5, spreadEvery: 0 },
        // Phase 5 (last 20% of HP): a faster spiral plus a spread every 3.6s. About 60% of the
        // original Level 1 spiral that was too hard, so it is the hardest fight but still fair.
        p6: { every: 0.22, speed: 56, arms: 2, step: 0.45, spreadEvery: 3.6 },
        p5: { every: 1.95, warn: 0.8, cols: 4, speed: 82, single: 99 },
        // SID waves: three shots that ripple like a sine wave. Greatest hits: the earlier bosses'
        // signatures in turn (disk read beam, scanline wall, paddle bounce, woodgrain fan).
        atk: { sid: { every: 1.15, speed: 76, amp: 10, freq: 7, spread: 0.26 },
               hits: { every: 2.0, beam: { warn: 0.85, live: 0.4, w: 12 },
                       scan: { warn: 0.8, speed: 60, gapW: 44, reach: 100 },
                       paddle: { speed: 82, ang: 0.6 }, fan: { speed: 78, count: 5, step: 0.3 } },
               clashSid: { every: 1.7, speed: 78, amp: 10, freq: 7 } }
      },
      stages: [ { type: 'swarm', cfg: 'cbmlogo' }, { type: 'swarm', cfg: 'vic20' }, { type: 'boss' } ]
    }
  ];
  // Boss settings for the current level: CONFIG.boss with the level's overrides on top.
  var CB = CONFIG.boss;
  function levelBossCfg(lvl) {
    var out = {}, k;
    for (k in CONFIG.boss) out[k] = CONFIG.boss[k];
    var o = (lvl && lvl.boss) || {};
    for (k in o) out[k] = o[k];
    if (!out.p5) out.p5 = { every: 2.0, warn: 0.8, cols: 4, speed: 78, single: 2.2 };
    if (!out.p6) out.p6 = out.p3;
    if (!out.p4) out.p4 = { every: out.p2.every, speed: out.p2.speed, count: out.p2.count, spread: out.p2.spread, aimedSpeed: out.p1.speed, aimedGap: 0.22 };
    return out;
  }
  function applyLevelTheme() {
    var lvl = LEVELS[G.levelIdx];
    CB = levelBossCfg(lvl);
    var sc = lvl.stars || [C.DGREY, C.GREY, C.BLUE, C.DGREY];
    if (stars) stars.forEach(function (s, i) { s.c = sc[i % sc.length]; });
  }

  /* ------------------------------------------------------------------ */
  /* Game state                                                          */
  /* ------------------------------------------------------------------ */
  var STEP = 1 / 60;
  var G = {
    mode: 'title',        // title | play | gameover | transition | win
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
    toast: null,
    pu: null,             // the one active power-up: { id, idx, t, dur, hits, pops }
    puStats: { drops: 0, got: 0, pops: 0, reflects: 0, pierces: 0 }
  };
  try { G.hi = Math.max(G.hi, parseInt(window.localStorage.getItem('rcArcadeHi'), 10) || 0); } catch (e) {}
  try { var _top = JSON.parse(window.localStorage.getItem('rcArcadeScores') || '[]'); if (_top && _top[0] && _top[0].s > G.hi) G.hi = _top[0].s; } catch (e) {}

  var player, bullets, ebullets, enemies, particles, popups, bricks, pickups, boss, stars;
  var shake = 0;

  function saveHi() {
    if (G.score > G.hi) {
      G.hi = G.score;
      try { window.localStorage.setItem('rcArcadeHi', String(G.hi)); } catch (e) {}
    }
  }
  function addScore(n) {
    var before = G.score;
    G.score += n;
    if (G.score > G.hi) { G.hi = G.score; }
    if (before < CONFIG.extraLifeAt && G.score >= CONFIG.extraLifeAt) {
      G.lives++; G.extraT = 2.6;
      sfx('extraShip');
      if (player && player.alive) explode(player.x, player.y + 12, [C.YELLOW, C.WHITE, C.LGREEN], 16);
    }
  }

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

  /* ------------------------------------------------------------------ */
  /* High scores on this device (localStorage, top 10) + name revolver   */
  /* ------------------------------------------------------------------ */
  var SCORE_KEY = 'rcArcadeScores', NAME_KEY = 'rcArcadeLastName', TOP_N = 10, NAME_LEN = 5;
  var REVOLVER = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789 ';
  function loadScores() {
    try {
      var a = JSON.parse(window.localStorage.getItem(SCORE_KEY) || '[]');
      if (!Array.isArray(a)) return [];
      return a.filter(function (r) { return r && typeof r.n === 'string' && r.s > 0; }).slice(0, TOP_N);
    } catch (e) { return []; }
  }
  function saveScores(list) { try { window.localStorage.setItem(SCORE_KEY, JSON.stringify(list.slice(0, TOP_N))); } catch (e) {} }
  function scoreRank(score) {   // 1-based rank this score would take, or 0 if it misses the top 10
    if (!(score > 0)) return 0;
    var list = loadScores(), r = 1;
    for (var i = 0; i < list.length; i++) if (list[i].s >= score) r++;
    return r <= TOP_N ? r : 0;
  }
  function todayStr() {
    var d = new Date(), m = d.getMonth() + 1, dd = d.getDate(), y = d.getFullYear() % 100;
    return (m < 10 ? '0' : '') + m + '/' + (dd < 10 ? '0' : '') + dd + '/' + (y < 10 ? '0' : '') + y;
  }
  function addScoreRow(name, score) {
    var list = loadScores(), row = { n: name, s: score, d: todayStr() }, i = 0;
    while (i < list.length && list[i].s >= score) i++;   // ties: the earlier score keeps the higher spot
    list.splice(i, 0, row);
    saveScores(list);
    return i < TOP_N ? i + 1 : 0;
  }
  // A basic courtesy filter. Spaces are dropped and look-alike digits read as letters, then the
  // name is checked for any blocked word inside it. Not perfect; it only has five characters to check.
  var BLOCKED = ['FUCK', 'FUK', 'FCK', 'FUCKS', 'SHIT', 'SHT', 'CUNT', 'COCK', 'DICK', 'DIK', 'PUSSY', 'PUSY', 'TWAT',
    'BITCH', 'BICH', 'ASS', 'ARSE', 'ANUS', 'CUM', 'JIZZ', 'JIZ', 'TIT', 'TITS', 'BOOB', 'SLUT', 'WHORE', 'HOE', 'PORN',
    'SEX', 'RAPE', 'RAPIS', 'NAZI', 'HITLR', 'KKK', 'FAG', 'NIG', 'NIGG', 'NIGA', 'NGGR', 'NGR', 'KIKE', 'SPIC', 'CHINK',
    'GOOK', 'WOP', 'TRANY', 'RETRD', 'DAMN', 'PISS', 'PENIS', 'VAGIN', 'DILDO', 'WANK', 'FAP', 'SUCK', 'POOP', 'CRAP'];
  function nameBlocked(name) {
    var map = { '0': 'O', '1': 'I', '3': 'E', '4': 'A', '5': 'S', '7': 'T', '8': 'B', '9': 'G', '6': 'G', '2': 'Z' };
    var flat = name.replace(/ /g, ''), lk = flat.replace(/[0-9]/g, function (c) { return map[c] || c; });
    var tries = [flat, lk, lk.replace(/I/g, 'L')];
    for (var i = 0; i < BLOCKED.length; i++) for (var j = 0; j < tries.length; j++) if (tries[j].indexOf(BLOCKED[i]) !== -1) return true;
    return false;
  }
  function startEntry(from) {
    var last = 'AAAAA';
    try { var ln = window.localStorage.getItem(NAME_KEY); if (ln && ln.length === NAME_LEN) last = ln; } catch (e) {}
    var idx = [];
    for (var i = 0; i < NAME_LEN; i++) { var q = REVOLVER.indexOf(last.charAt(i)); idx.push(q < 0 ? 0 : q); }
    G.entry = { idx: idx, slot: 0, from: from, err: null, errT: 0, rank: scoreRank(G.score), score: G.score };
    G.entryDone = true;
    G.mode = 'entry'; G.modeT = 0;
    sfx('pickup');
  }
  function entryName() { return G.entry.idx.map(function (q) { return REVOLVER.charAt(q); }).join(''); }
  function entrySpin(d) { var e = G.entry; e.idx[e.slot] = (e.idx[e.slot] + d + REVOLVER.length) % REVOLVER.length; e.err = null; sfx('clink'); }
  function entryMove(d) { var e = G.entry; e.slot = (e.slot + d + NAME_LEN) % NAME_LEN; sfx('brick'); }
  function entryType(ch) {
    var q = REVOLVER.indexOf(ch); if (q < 0) return;
    G.entry.idx[G.entry.slot] = q; G.entry.err = null;
    if (G.entry.slot < NAME_LEN - 1) G.entry.slot++;
    sfx('clink');
  }
  function entryConfirm() {
    var e = G.entry;
    if (!e || G.modeT < 0.6) return;
    var name = entryName();
    if (!name.replace(/ /g, '').length) { e.err = 'ENTER A NAME FIRST'; e.errT = 2; sfx('bossHit'); return; }
    if (nameBlocked(name)) { e.err = 'PLEASE PICK ANOTHER NAME'; e.errT = 3; sfx('bossHit'); return; }
    G.lastRank = addScoreRow(name, e.score);
    G.lastName = name;
    try { window.localStorage.setItem(NAME_KEY, name); } catch (x) {}
    G.mode = 'scores'; G.modeT = 0; G.entry = null;
    sfx('shieldOpen');
  }
  // Touch targets for the revolver, in game pixels. On a 390px phone the canvas draws at 1 CSS px
  // per game pixel, so every target is at least 44 game px to stay at least 44 CSS px.
  var ENTRY_UI = { slotW: 44, gap: 4, x0: 42, upY: 40, letterY: 84, letterH: 30, downY: 114, zoneH: 44,
                   btnY: 164, btnH: 44, btns: [['<', 42, 72], ['>', 124, 72], ['OK', 206, 72]] };
  function entrySlotX(i) { return ENTRY_UI.x0 + i * (ENTRY_UI.slotW + ENTRY_UI.gap); }
  function entryTap(p) {
    var U = ENTRY_UI;
    for (var b = 0; b < U.btns.length; b++) {
      var bt = U.btns[b];
      if (p.x >= bt[1] && p.x < bt[1] + bt[2] && p.y >= U.btnY && p.y < U.btnY + U.btnH) {
        if (bt[0] === '<') entryMove(-1); else if (bt[0] === '>') entryMove(1); else entryConfirm();
        return;
      }
    }
    for (var i = 0; i < NAME_LEN; i++) {
      var x = entrySlotX(i);
      if (p.x >= x && p.x < x + U.slotW && p.y >= U.upY && p.y < U.downY + U.zoneH) {
        G.entry.slot = i;
        if (p.y < U.letterY) entrySpin(1);
        else if (p.y >= U.downY) entrySpin(-1);
        else sfx('brick');
        return;
      }
    }
  }

  function startGame() {
    audioInit();
    G.entryDone = false; G.entry = null;
    G.score = 0; G.lives = CONFIG.player.lives; G.levelIdx = 0; G.eggFound = false;
    G.mode = 'play'; G.modeT = 0; G.paused = false;
    clearPower();
    applyLevelTheme();
    resetPlayer();
    sfx('start');
    beginStage(0);
  }

  function startLevel(idx) {
    G.levelIdx = clamp(idx, 0, LEVELS.length - 1);
    G.mode = 'play'; G.modeT = 0; G.paused = false;
    clearPower();
    applyLevelTheme();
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
    puArm(G.stage);
    if (def.type === 'swarm') {
      var c = CONFIG.waves[def.cfg];
      G.banner = { t: 2.2, text: c.title, sub: c.sub, c: C.YELLOW };
      if (i === 0) G.banner = { t: 2.6, text: 'LEVEL ' + lvl.id + ' ' + lvl.title, sub: c.title + ' - ' + c.sub, c: HI[lvl.accent] !== undefined ? lvl.accent : C.YELLOW };
      spawnSwarm(c);
    } else {
      G.banner = { t: 2.6, text: CB.title, sub: CB.sub, c: C.LRED };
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
  function ease(u) { return u * u * (3 - 2 * u); }
  // Entry paths. Each returns a function (u, slot) -> {x, y} for u in 0..1, or null to use the classic side bezier.
  function entryPath(c, e, side) {
    var style = c.entry || 'sides', sx, sy, i;
    if (style === 'columns') {                      // each column drops in from the top with a small wiggle
      var wig = (e.col % 2 ? 1 : -1) * 12;
      return function (u, s) { var k = ease(u); return { x: s.x + Math.sin(u * Math.PI * 3) * wig * (1 - u), y: -20 + (s.y + 20) * k }; };
    }
    if (style === 'edge') {                         // rows stream in from the screen edges, sweeping up and down
      sx = side < 0 ? -26 : W + 26;
      var amp = 28 + e.row * 6;
      return function (u, s) { var k = ease(u); return { x: sx + (s.x - sx) * k, y: s.y - (1 - k) * 10 + Math.sin(u * Math.PI * 2.5) * amp * (1 - k) }; };
    }
    if (style === 'loop') {                         // a loop-the-loop from the top corner, then into the slot
      var cx = side < 0 ? 96 : W - 96, cy = 96, R = 26;
      sx = side < 0 ? -22 : W + 22; sy = 30;
      return function (u, s) {
        if (u < 0.4) { var k = ease(u / 0.4); return { x: sx + (cx - side * R - sx) * k, y: sy + (cy - sy) * k }; }
        if (u < 0.78) {
          var th = (u - 0.4) / 0.38 * Math.PI * 2;       // full circle, starting at the outer point
          return { x: cx - side * R * Math.cos(th), y: cy - R * Math.sin(th) * side * -1 };
        }
        var k2 = ease((u - 0.78) / 0.22);
        return { x: (cx - side * R) + (s.x - (cx - side * R)) * k2, y: cy + (s.y - cy) * k2 };
      };
    }
    return null;
  }
  function spawnSwarm(c) {
    var n = 0, st = G.stage;
    st.offSign = Math.random() < 0.5 ? -1 : 1;     // which side an off-centre formation settles on
    var order = [];
    for (var r = 0; r < c.rows; r++) {
      for (var k = 0; k < c.cols; k++) order.push({ row: r, col: k });
    }
    order.sort(function (a, b) {
      if (a.row !== b.row) return a.row - b.row;
      var ma = Math.abs(a.col - (c.cols - 1) / 2), mb = Math.abs(b.col - (c.cols - 1) / 2);
      return ma - mb;
    });
    var style = c.entry || 'sides', half = c.cols / 2, rank = { '-1': 0, '1': 0 };
    order.forEach(function (o) {
      var group = Math.floor(n / c.groupSize);
      var side = (group % 2 === 0) ? -1 : 1;          // alternate left/right entry (classic)
      var blk = o.col < half ? -1 : 1, delay;
      if (style === 'loop' || style === 'cross') {   // both corners at once, a block per corner
        side = style === 'loop' ? blk : -blk;
        var rk = rank[String(blk)]++;
        delay = CONFIG.introTime * 0.6 + Math.floor(rk / c.groupSize) * c.groupGap + (rk % c.groupSize) * c.stagger;
      } else if (style === 'columns') {
        delay = CONFIG.introTime * 0.6 + o.col * 0.34 + o.row * 0.1;
      } else if (style === 'edge') {
        side = o.row % 2 === 0 ? -1 : 1;
        delay = CONFIG.introTime * 0.6 + o.row * 0.55 + (side < 0 ? o.col : c.cols - 1 - o.col) * 0.2;
      } else {
        delay = CONFIG.introTime * 0.6 + group * c.groupGap + (n % c.groupSize) * c.stagger;
      }
      var e = {
        kind: c.sprite, cfg: c, row: o.row, col: o.col,
        hp: c.hp[o.row], maxHp: c.hp[o.row],
        w: SPRITE_DATA[c.sprite][0].length, h: SPRITE_DATA[c.sprite].length,
        x: -40, y: -40, state: 'wait', delay: delay,
        u: 0, flash: 0, side: side, dt: 0
      };
      var sx = side < 0 ? -24 : W + 24;
      e.p0 = { x: sx, y: 50 + (n % c.groupSize) * 6 };
      e.p1 = { x: side < 0 ? W + 20 : -20, y: 70 };
      e.p2 = { x: side < 0 ? 40 : W - 40, y: 175 };
      if (style === 'cross') {                        // sweep across the top, then drop into the far block
        e.p0 = { x: sx, y: 26 + (n % c.groupSize) * 6 };
        e.p1 = { x: W / 2 - side * 40, y: -34 };
        e.p2 = { x: side < 0 ? W - 30 : 30, y: 70 };
      }
      e.path = entryPath(c, e, side);
      enemies.push(e);
      n++;
    });
  }
  function slotPos(e) {
    var c = e.cfg, t = G.stage.t, L = c.layout || 'grid', x, half = c.cols / 2;
    var colx = (e.col - (c.cols - 1) / 2) * c.spacingX;
    var sway = Math.sin(t * c.swayFreq) * c.swayAmp;
    if (L === 'split') {              // two blocks with a clear gap down the middle
      var blk = e.col < half ? -1 : 1, lc = (e.col % half) - (half - 1) / 2;
      x = W / 2 + blk * c.splitOff + lc * c.spacingX + blk * sway;
    } else if (L === 'off') {         // the whole formation settles to one side of the screen (and can swap sides)
      var sign = G.stage.offSign || 1;
      if (c.flip) sign = Math.tanh(Math.sin(t * Math.PI / c.flip) * 9) * sign;
      x = W / 2 + sign * c.offset + colx + sway;
    } else {
      x = W / 2 + colx + sway;
    }
    return { x: x, y: c.topY + e.row * c.spacingY + Math.sin(t * c.swayFreq * 1.7) * 2 };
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
    var eo = { x: e.x, y: e.y + e.h / 2, vx: vx, vy: vy, sprite: 'ebullet', w: 3, h: 3, age: 0 };
    var ss = LEVELS[G.levelIdx].shotStyle;
    if (ss) eo.style = ss;
    if (ss === 'zig') { eo.amp = 7; eo.freq = 6; eo.bx = eo.x; eo.col = ZX_RAIN[(Math.random() * 4) | 0]; }
    else if (ss === 'bounce' && aimed) eo.bounce = 1;
    else if (ss === 'sid') { eo.amp = 5; eo.freq = 8; eo.bx = eo.x; }
    ebullets.push(eo);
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
        var p = e.path ? e.path(u, s) : bez(e.p0, e.p1, e.p2, s, u);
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
        if (e.swoopT > 0) {   // swoop dives peel away to the side first, then curve in on where you are now
          e.swoopT -= dt;
          if (e.swoopT <= 0) { var tt2 = Math.max(0.6, (player.y - e.y) / (c.diveSpeed * 1.2)); e.vx = clamp((player.x - e.bx) / tt2, -130, 130); }
        }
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
          startDive(e, c, 0);
          if (c.pair) {   // a mirrored partner peels off from the other side
            var mate = enemies.filter(function (m) { return m.hp > 0 && m.state === 'form' && m.row === e.row && m.col === c.cols - 1 - e.col && m !== e; })[0];
            if (mate) startDive(mate, c, 0.12);
          }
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

  function startDive(e, c, lag) {
    e.state = 'dive'; e.dt = -lag; e.bx = e.x; e.shot = false; e.ph = rnd(0, 6);
    e.vy = c.diveSpeed * 0.6;
    // fly toward where the player is now over the time it takes to reach the bottom
    var tt = (player.y - e.y) / (c.diveSpeed * 1.1);
    e.vx = clamp((player.x - e.x) / Math.max(0.5, tt), -80, 80);
    e.swoopT = 0;
    if (c.dive === 'swoop') { e.swoopT = 0.6; e.vx = (e.x < W / 2 ? -1 : 1) * 95; }
  }
  function killEnemy(e) {
    var c = e.cfg;
    var pts = c.points * (e.state === 'dive' ? 2 : 1);
    addScore(pts);
    var KC = { vic20: [C.LGREY, C.BROWN, C.ORANGE, C.WHITE], atarilogo: [C.ORANGE, C.YELLOW, C.BLACK, C.WHITE], atari2600jr: [C.DGREY, C.GREY, C.RED, C.WHITE],
               applelogo: [C.GREEN, C.YELLOW, C.ORANGE, C.RED, C.PURPLE, C.BLUE], apple2c: [C.LGREY, C.WHITE, C.GREY, C.RED],
               ibmlogo: [C.BLUE, C.WHITE, C.LBLUE, C.CYAN], pcjr: [C.LGREY, C.CYAN, C.PURPLE, C.GREY, C.WHITE],
               zxlogo: [C.RED, C.YELLOW, C.GREEN, C.CYAN, C.WHITE], zx81: [C.DGREY, C.WHITE, C.RED, C.GREY],
               cbmlogo: [C.YELLOW, C.ORANGE, C.WHITE, C.BROWN] };
    explode(e.x, e.y, KC[e.kind] || [C.LGREY, C.BROWN, C.ORANGE, C.YELLOW, C.WHITE], CONFIG.particles.explosion);
    if (e.state === 'dive') popup(e.x, e.y - 6, '+' + pts, C.YELLOW);
    sfx('explode');
    e.hp = 0;
    puOnKill(e);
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
    var b = CB;
    return r >= b.holeRows[0] && r <= b.holeRows[1] && c >= b.holeCols[0] && c <= b.holeCols[1];
  }
  function isRingBrick(r, c) {
    var b = CB;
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
    var b = CB;
    bricks = [];
    var idx = 0;
    for (var r = 0; r < b.brickRows; r++) {
      for (var c = 0; c < b.brickCols; c++) {
        if (isLogoHole(r, c)) continue;
        // Rows below the ring (Levels 2-3) only add bricks on the left and right
        if (r > b.ringRowBot && b.extraRowCols) {
          var inExtra = false;
          b.extraRowCols.forEach(function (rg) { if (c >= rg[0] && c <= rg[1]) inExtra = true; });
          if (!inExtra) continue;
        }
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
    var rc = (LEVELS[G.levelIdx] && LEVELS[G.levelIdx].rowColors) || ROW_COLORS;
    return rc[k.r] !== undefined ? rc[k.r] : C.LGREY;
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
    var o = { x: c.x, y: c.y, vx: Math.sin(angle) * speed, vy: Math.cos(angle) * speed, sprite: 'missile', w: 5, h: 5, boss: true };
    ebullets.push(o);
    return o;
  }
  // Styled boss shot: kind sets the look; extra fields add bounce, wiggle or split.
  function bossShot(angle, speed, kind, extra, x0, y0) {
    var c = bossCenter();
    var o = { x: x0 !== undefined ? x0 : c.x, y: y0 !== undefined ? y0 : c.y + 6, vx: Math.sin(angle) * speed, vy: Math.cos(angle) * speed,
              w: 5, h: 5, boss: true, kind: kind, age: 0 };
    if (extra) for (var k in extra) o[k] = extra[k];
    if (o.amp) { o.bx = o.x; }
    ebullets.push(o);
    return o;
  }
  function aimFrom(x, y) { return Math.atan2(player.x - x, (player.y + 14) - y); }
  var ZX_RAIN = [2, 7, 5, 3];   // red, yellow, green, cyan
  // Attack helpers shared by the signature patterns.
  function fireCursorPair(cfg) {
    var a = aimAngle();
    for (var i = 0; i < 2; i++) {
      var o = bossShot(a, cfg.speed, 'cursor');
      o.x -= Math.sin(a) * cfg.gap * i; o.y -= Math.cos(a) * cfg.gap * i;
    }
    sfx('missile');
  }
  function startBeam(cfg) {
    var bx = clamp(player.x, cfg.w / 2 + 2, W - cfg.w / 2 - 2);
    boss.beams.push({ x: bx - cfg.w / 2, w: cfg.w, t: 0, warn: cfg.warn, live: cfg.live, hit: false });
    sfx('beamWarn');
  }
  function startScan(cfg) {
    var lo = Math.max(cfg.gapW / 2 + 4, player.x - cfg.reach), hi = Math.min(W - cfg.gapW / 2 - 4, player.x + cfg.reach);
    var gx = lo + Math.random() * Math.max(0, hi - lo);
    boss.scans.push({ gx: gx, gw: cfg.gapW, t: 0, warn: cfg.warn, speed: cfg.speed });
    sfx('scanWarn');
  }
  function dropScan(sc) {
    var y0 = WALL_Y + CB.brickRows * BRICK_PY + 3;
    for (var x = 5; x < W; x += 10) {
      if (Math.abs(x - sc.gx) < sc.gw / 2 + 3) continue;
      ebullets.push({ x: x, y: y0, vx: 0, vy: sc.speed, w: 6, h: 2, boss: true, kind: 'scan', hw: 7, age: 0 });
    }
    sfx('missile');
  }
  function firePaddles(cfg) {
    var c = bossCenter();
    [-1, 1].forEach(function (sd) { bossShot(sd * (cfg.ang + Math.random() * 0.12), cfg.speed, 'paddle', { bounce: 2 }, c.x + sd * 14, c.y + 10); });
    sfx('paddle');
  }
  function fireFan(cfg) {
    var centre = Math.sin(boss.t * (cfg.rate || 0.9)) * (cfg.sweep || 0.5);
    for (var i = 0; i < cfg.count; i++) bossShot(centre + (i - (cfg.count - 1) / 2) * cfg.step, cfg.speed, 'fan');
    sfx('missile');
  }
  function fireZig(cfg) {
    var c = bossCenter(), a = aimAngle();
    boss.zigN = ((boss.zigN || 0) + 1) % 4;
    bossShot(a, cfg.speed, 'zig', { amp: cfg.amp, freq: cfg.freq, col: ZX_RAIN[boss.zigN], ph: boss.zigN }, c.x, c.y + 8);
    sfx('missile');
  }
  function fireSid(cfg, n) {
    var a = aimAngle(), k = n || 3;
    for (var i = 0; i < k; i++) bossShot(a + (i - (k - 1) / 2) * (cfg.spread || 0.26), cfg.speed, 'sid', { amp: cfg.amp, freq: cfg.freq, ph: i * 2.1 });
    sfx('sid');
  }
  function fireHires(cfg) {
    bossShot(aimAngle(), cfg.speed, 'hires', { splitAt: cfg.splitAt, splitA: cfg.splitA });
    sfx('missile');
  }
  function startClash(cl) {
    var pc = clamp(Math.floor(player.x / 16), 0, 19), cols = [pc], guard = 0;
    while (cols.length < cl.cols && guard++ < 60) {
      var cc2 = (Math.random() * 20) | 0, ok = true;
      cols.forEach(function (q) { if (Math.abs(q - cc2) < 3) ok = false; });
      if (ok) cols.push(cc2);
    }
    boss.clash = { t: cl.warn, max: cl.warn, cols: cols, speed: cl.speed };
    sfx('clashWarn');
  }
  function tickClash(dt, every) {
    if (!boss.clash) return;
    boss.clash.t -= dt;
    if (boss.clash.t <= 0) {
      var cy0 = WALL_Y + CB.brickRows * BRICK_PY + 2, spd = boss.clash.speed;
      boss.clash.cols.forEach(function (q) {
        for (var s2 = 0; s2 < 2; s2++) ebullets.push({ x: q * 16 + 8, y: cy0 - s2 * 11, vx: 0, vy: spd, sprite: 'missile', w: 5, h: 5, boss: true });
      });
      sfx('missile'); shake = 0.12;
      boss.clash = null; boss.fireT = every;
    }
  }
  function tickHazards(dt) {
    for (var i = boss.beams.length - 1; i >= 0; i--) {
      var bm = boss.beams[i];
      var was = bm.t < bm.warn;
      bm.t += dt;
      if (was && bm.t >= bm.warn) sfx('beamFire');
      if (bm.t >= bm.warn && player.alive) {
        var pb = playerBox();
        if (pb.x < bm.x + bm.w && pb.x + pb.w > bm.x) loseLife();
      }
      if (bm.t >= bm.warn + bm.live) boss.beams.splice(i, 1);
    }
    for (var j = boss.scans.length - 1; j >= 0; j--) {
      var sc = boss.scans[j];
      sc.t += dt;
      if (sc.t >= sc.warn) { dropScan(sc); boss.scans.splice(j, 1); }
    }
  }
  function aimAngle() {
    var c = bossCenter();
    return Math.atan2(player.x - c.x, (player.y + 14) - c.y);
  }

  var PHASE_SUB = { single: 'SINGLE SHOTS', spread: 'SPREAD SHOTS', mix: 'SPREAD + AIMED', spiral: 'SPIRAL MISSILES', clash: 'COLOR CLASH', fury: 'SPIRAL + SPREAD' };
  function phaseSub(kind) {
    var lvl = LEVELS[G.levelIdx];
    if (lvl && lvl.phaseSub && lvl.phaseSub[kind]) return lvl.phaseSub[kind];
    return PHASE_SUB[kind] || kind.toUpperCase();
  }
  function levelBossPhases() {
    var lvl = LEVELS[G.levelIdx], fallback = CB.phases || ['single', 'spread', 'spiral'];
    return (lvl && lvl.bossPhases && lvl.bossPhases.length) ? lvl.bossPhases : fallback;
  }
  function levelBossPhaseAt() {
    var lvl = LEVELS[G.levelIdx];
    if (lvl && lvl.bossPhaseAt && lvl.bossPhaseAt.length) return lvl.bossPhaseAt;
    var cuts = CB.phaseAt, n = levelBossPhases().length;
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

  /* ------------------------------------------------------------------ */
  /* Fair-fire guard: no boss volley or telegraphed hazard is released   */
  /* unless a player standing still could still escape it.               */
  /* ------------------------------------------------------------------ */
  // Before a boss volley, beam, wall or colour clash goes out, the game tries it, then checks every spot the
  // ship could run to (the ship stands still for FAIR.react seconds first, a slow human reaction, then moves
  // at its real speed) against everything already in flight plus the new hazard. If no route is clear the
  // hazard is pulled back and retried a moment later (and skipped after FAIR.maxHold seconds), so every
  // hazard that actually fires leaves a reachable safe gap with time to get there.
  var FAIR = { react: 0.45, horizon: 1.8, dt: 1 / 30, pad: 2.5, grid: 6, retry: 0.12, maxHold: 2.5 };
  function fairEscape() {
    if (!player || !player.alive || !boss) return true;
    var P = CONFIG.player, N = Math.round(FAIR.horizon / FAIR.dt), dt = FAIR.dt, i, j, k;
    var list = ebullets.map(function (e) {
      return { x: e.x, y: e.y, vx: e.vx, vy: e.vy, hw: e.hw || 3, amp: e.amp, bx: e.bx, freq: e.freq, ph: e.ph || 0, age: e.age || 0,
               bounce: e.bounce || 0, splitAt: e.splitAt, splitA: e.splitA };
    });
    var y0s = WALL_Y + CB.brickRows * BRICK_PY + 3, cy0 = WALL_Y + CB.brickRows * BRICK_PY + 2;
    var scansDone = [], clashDone = false, frames = [], beamHit = [];
    for (k = 1; k <= N; k++) {
      var tt = k * dt;
      boss.scans.forEach(function (sc, si) {
        if (!scansDone[si] && sc.t + tt >= sc.warn) {
          scansDone[si] = true;
          for (var x = 5; x < W; x += 10) { if (Math.abs(x - sc.gx) < sc.gw / 2 + 3) continue; list.push({ x: x, y: y0s, vx: 0, vy: sc.speed, hw: 7, age: 0, bounce: 0 }); }
        }
      });
      if (boss.clash && !clashDone && boss.clash.t <= tt) {
        clashDone = true;
        boss.clash.cols.forEach(function (q) { for (var s2 = 0; s2 < 2; s2++) list.push({ x: q * 16 + 8, y: cy0 - s2 * 11, vx: 0, vy: boss.clash.speed, hw: 3, age: 0, bounce: 0 }); });
      }
      var fr = [];
      for (j = list.length - 1; j >= 0; j--) {
        var b = list[j];
        b.age += dt;
        if (b.amp) { b.bx += b.vx * dt; b.x = b.bx + Math.sin(b.age * b.freq + b.ph) * b.amp * Math.min(1, b.age * 2); } else b.x += b.vx * dt;
        b.y += b.vy * dt;
        if (b.bounce > 0 && ((b.x < 3 && b.vx < 0) || (b.x > W - 3 && b.vx > 0))) { b.vx = -b.vx; b.bounce--; }
        if (b.splitAt && b.age >= b.splitAt) {
          var sa = Math.atan2(b.vx, b.vy), sv = Math.hypot(b.vx, b.vy);
          [-1, 1].forEach(function (sd) { list.push({ x: b.x, y: b.y, vx: Math.sin(sa + sd * b.splitA) * sv, vy: Math.cos(sa + sd * b.splitA) * sv, hw: 3, age: 0, bounce: 0 }); });
          list.splice(j, 1); continue;
        }
        if (b.x < -8 || b.x > W + 8 || b.y < -8 || b.y > H + 8) { list.splice(j, 1); continue; }
        fr.push(b.x - (b.hw - 1) / 2, b.hw, b.y - 1);
      }
      frames.push(fr);
      var bh = false;
      for (i = 0; i < boss.beams.length; i++) { var bm = boss.beams[i], bt = bm.t + tt; if (bt >= bm.warn && bt <= bm.warn + bm.live) { bh = true; (beamHit[k] = beamHit[k] || []).push(bm); } }
    }
    var top = player.y + 8, bot = player.y + 8 + P.hitH, hw0 = P.hitW / 2 + FAIR.pad;
    for (var tx = 16; tx <= W - 16; tx += FAIR.grid) {
      var ok = true;
      for (k = 1; k <= N && ok; k++) {
        var t2 = k * dt, px;
        if (t2 <= FAIR.react) px = player.x;
        else { var d = tx - player.x; px = player.x + (d < 0 ? -1 : 1) * Math.min(Math.abs(d), P.speed * (t2 - FAIR.react)); }
        var pl = px - hw0, pr = px + hw0;
        var bms = beamHit[k];
        if (bms) for (i = 0; i < bms.length; i++) if (pl < bms[i].x + bms[i].w && pr > bms[i].x) { ok = false; break; }
        if (!ok) break;
        var fr2 = frames[k - 1];
        for (i = 0; i < fr2.length; i += 3) {
          if (fr2[i] < pr && fr2[i] + fr2[i + 1] > pl && fr2[i + 2] < bot && fr2[i + 2] + 3 > top) { ok = false; break; }
        }
      }
      if (ok) return true;
    }
    return false;
  }
  // Try a hazard: run it, keep it only if an escape still exists, otherwise roll everything back.
  function fairTry(fn) {
    if (!boss || !player.alive) { fn(); return true; }
    var n0 = ebullets.length, b0 = boss.beams.length, s0 = boss.scans.length, c0 = boss.clash, sh = shake, q = [];
    SFXQ = q;
    fn();
    SFXQ = null;
    if (fairEscape()) { q.forEach(function (a) { sfx(a[0], a[1]); }); return true; }
    ebullets.length = n0; boss.beams.length = b0; boss.scans.length = s0; boss.clash = c0; shake = sh;
    FAIR.held = (FAIR.held || 0) + 1;
    return false;
  }
  // Timer helper: returns the next delay. A held-back volley retries shortly and is skipped after maxHold.
  function fairFire(fn, every) {
    if (fairTry(fn)) { boss.hold = 0; return every; }
    boss.hold = (boss.hold || 0) + FAIR.retry;
    if (boss.hold >= FAIR.maxHold) { boss.hold = 0; FAIR.skipped = (FAIR.skipped || 0) + 1; return every; }
    return FAIR.retry;
  }
  function updateBoss(dt) {
    var b = CB, st = G.stage;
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
        G.banner = { t: 1.4, text: 'PHASE ' + newPhase, sub: phaseSub(newKind), c: C.LRED };
        ebullets = ebullets.filter(function (e) { return !e.boss; });
        boss.fireT = 1.0; shake = 0.3; boss.clash = null; boss.burst = 0; boss.singleT = 1.2;
        boss.beams = []; boss.scans = []; boss.t2 = 1.4; boss.hitN = 0;
      }
      if (!boss.beams) { boss.beams = []; boss.scans = []; boss.t2 = 1.4; }
      if (player.alive) {
        boss.fireT -= dt;
        var kind = boss.pattern || newKind;
        var A = b.atk || {};
        tickHazards(dt);
        boss.t2 -= dt;
        if (kind === 'cursor') {                      // IBM phase 1
          if (boss.fireT <= 0) boss.fireT = fairFire(function () { fireCursorPair(A.cursor); }, A.cursor.every);
        } else if (kind === 'diskread') {             // IBM phase 2
          if (boss.fireT <= 0) boss.fireT = fairFire(function () { startBeam(A.beam); }, A.beam.every);
          if (boss.t2 <= 0) boss.t2 = fairFire(function () { fireCursorPair(A.beamCursor); }, A.beamCursor.every);
        } else if (kind === 'scan') {                 // Apple phase 1
          if (boss.fireT <= 0) boss.fireT = fairFire(function () { startScan(A.scan); }, A.scan.every);
        } else if (kind === 'hires') {                // Apple phase 2
          if (boss.fireT <= 0) boss.fireT = fairFire(function () { fireHires(A.hires); }, A.hires.every);
        } else if (kind === 'scanhires') {            // Apple phase 3
          if (boss.fireT <= 0) boss.fireT = fairFire(function () { startScan(A.scan3); }, A.scan3.every);
          if (boss.t2 <= 0) boss.t2 = fairFire(function () { fireHires(A.hires3); }, A.hires3.every);
        } else if (kind === 'loading') {              // ZX phase 1
          if (boss.fireT <= 0) boss.fireT = fairFire(function () { fireZig(A.zig); }, A.zig.every);
        } else if (kind === 'fullclash' || (kind === 'clash' && A.clashZig)) {   // ZX phases 2 and 3
          var fc = kind === 'fullclash' ? A.full : b.p5, fz = kind === 'fullclash' ? A.fullZig : A.clashZig;
          if (!boss.clash && boss.fireT <= 0) boss.fireT = (fairTry(function () { startClash(fc); }) || (boss.hold = (boss.hold || 0) + FAIR.retry) < FAIR.maxHold) ? boss.fireT : (boss.hold = 0, fc.every);
          tickClash(dt, fc.every);
          if (boss.t2 <= 0) boss.t2 = fairFire(function () { fireZig(fz); }, fz.every);
        } else if (kind === 'paddle') {               // Atari phase 1
          if (boss.fireT <= 0) boss.fireT = fairFire(function () { firePaddles(A.paddle); }, A.paddle.every);
        } else if (kind === 'fan') {                  // Atari phase 2
          if (boss.fireT <= 0) boss.fireT = fairFire(function () { fireFan(A.fan); }, A.fan.every);
        } else if (kind === 'paddlefan') {            // Atari phase 3
          if (boss.fireT <= 0) boss.fireT = fairFire(function () { fireFan(A.fan); }, A.pf.fanEvery);
          if (boss.t2 <= 0) boss.t2 = fairFire(function () { firePaddles(A.paddle); }, A.pf.paddleEvery);
        } else if (kind === 'clash' && A.staticPaddle) {   // Atari phase 4: TV static + paddles
          if (!boss.clash && boss.fireT <= 0) boss.fireT = (fairTry(function () { startClash(b.p5); }) || (boss.hold = (boss.hold || 0) + FAIR.retry) < FAIR.maxHold) ? boss.fireT : (boss.hold = 0, b.p5.every);
          tickClash(dt, b.p5.every);
          if (boss.t2 <= 0) boss.t2 = fairFire(function () { firePaddles(A.paddle); }, A.staticPaddle.every);
        } else if (kind === 'sid') {                  // Commodore phase 1
          if (boss.fireT <= 0) boss.fireT = fairFire(function () { fireSid(A.sid, 3); }, A.sid.every);
        } else if (kind === 'hits') {                 // Commodore phase 2: earlier signatures in turn
          if (boss.fireT <= 0) {
            var H2 = A.hits, n = (boss.hitN || 0) % 4;
            boss.fireT = fairFire(function () {
              if (n === 0) startBeam(H2.beam);
              else if (n === 1) startScan(H2.scan);
              else if (n === 2) firePaddles(H2.paddle);
              else fireFan({ speed: H2.fan.speed, count: H2.fan.count, step: H2.fan.step, sweep: 0.5, rate: 0.9 });
            }, H2.every);
            if (boss.fireT !== FAIR.retry) boss.hitN = n + 1;
          }
        } else if (kind === 'clashsid') {             // Commodore phase 3
          if (!boss.clash && boss.fireT <= 0) boss.fireT = (fairTry(function () { startClash(b.p5); }) || (boss.hold = (boss.hold || 0) + FAIR.retry) < FAIR.maxHold) ? boss.fireT : (boss.hold = 0, b.p5.every);
          tickClash(dt, b.p5.every);
          if (boss.t2 <= 0) boss.t2 = fairFire(function () { fireSid(A.clashSid, 1); }, A.clashSid.every);
        } else if (kind === 'single') {
          if (boss.fireT <= 0) { bossFire(aimAngle(), b.p1.speed); sfx('missile'); boss.fireT = b.p1.every; }
        } else if (kind === 'spread') {
          if (boss.fireT <= 0) {
            var a = aimAngle();
            for (var i = 0; i < b.p2.count; i++) bossFire(a + (i - (b.p2.count - 1) / 2) * b.p2.spread, b.p2.speed);
            sfx('missile'); boss.fireT = b.p2.every;
          }
        } else if (kind === 'mix') {
          // Spread volley, then a quick pair of aimed shots, alternating. Fair, readable.
          if (boss.fireT <= 0) {
            boss.mixN = (boss.mixN || 0) + 1;
            if (boss.mixN % 2 === 1) {
              var am = aimAngle();
              for (var mi = 0; mi < b.p4.count; mi++) bossFire(am + (mi - (b.p4.count - 1) / 2) * b.p4.spread, b.p4.speed);
              boss.fireT = b.p4.every;
            } else {
              bossFire(aimAngle(), b.p4.aimedSpeed);
              boss.burst = b.p4.aimedGap;
              boss.fireT = b.p4.every;
            }
            sfx('missile');
          }
          if (boss.burst > 0) {
            boss.burst -= dt;
            if (boss.burst <= 0) { boss.burst = 0; bossFire(aimAngle(), b.p4.aimedSpeed); sfx('missile'); }
          }
        } else if (kind === 'clash') {
          // Color clash: flag a few 16px columns (one is under the player), glitch them,
          // then drop a short missile strip in each. Telegraphed, so it can always be dodged.
          var cl = b.p5;
          if (!boss.clash && boss.fireT <= 0) {
            var pc = clamp(Math.floor(player.x / 16), 0, 19), cols = [pc], guard = 0;
            while (cols.length < cl.cols && guard++ < 60) {
              var cc2 = (Math.random() * 20) | 0, ok = true;
              cols.forEach(function (q) { if (Math.abs(q - cc2) < 2) ok = false; });
              if (ok) cols.push(cc2);
            }
            boss.clash = { t: cl.warn, max: cl.warn, cols: cols };
            sfx('clashWarn');
          }
          if (boss.clash) {
            boss.clash.t -= dt;
            if (boss.clash.t <= 0) {
              var cy0 = WALL_Y + CB.brickRows * BRICK_PY + 2;
              boss.clash.cols.forEach(function (q) {
                for (var s2 = 0; s2 < 2; s2++) ebullets.push({ x: q * 16 + 8, y: cy0 - s2 * 11, vx: 0, vy: cl.speed, sprite: 'missile', w: 5, h: 5, boss: true });
              });
              sfx('missile'); shake = 0.12;
              boss.clash = null; boss.fireT = cl.every;
            }
          }
          boss.singleT = (boss.singleT === undefined ? 1.2 : boss.singleT) - dt;
          if (boss.singleT <= 0) { bossFire(aimAngle(), b.p1.speed); boss.singleT = cl.single; }
        } else if (kind === 'spiral' || kind === 'fury') {
          // Only the final battle uses spirals: 'spiral' is the slow one, 'fury' the faster one.
          var sp = kind === 'fury' ? b.p6 : b.p3;
          if (boss.fireT <= 0) {
            fairTry(function () { for (var k = 0; k < sp.arms; k++) bossFire(boss.spiral + k * Math.PI * 2 / sp.arms, sp.speed); });
            boss.spiral += sp.step;
            boss.fireT = sp.every;
            if (((boss.spiral / sp.step) | 0) % 6 === 0) sfx('missile');
          }
          boss.spreadT -= dt;
          if (sp.spreadEvery > 0 && boss.spreadT <= 0) {
            var a3 = aimAngle();
            boss.spreadT = fairFire(function () { for (var j = -1; j <= 1; j++) bossFire(a3 + j * 0.3, b.p2.speed); }, sp.spreadEvery);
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
    var b = CB, c = bossCenter();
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
    addScore(CB.brickPoints);
    spawnBrickParts(k, CONFIG.particles.brick);
    sfx('brickBreak');
    if (k.egg) {
      pickups.push({ x: k.x + 5, y: k.y, vy: 38, t: 0, w: 8, h: 8, kind: 'disk' });
      popup(k.x + 9, k.y - 4, 'DISK!', C.CYAN);
    }
    if (boss && !k.ring && G.stage && G.stage.puBoss && !G.stage.puDropped && !G.stage.puGot) puDrop(k.x + k.w / 2, k.y + k.h / 2);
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
    addScore(CB.hitPoints);
    if (boss.hp <= 0) {
      boss.hp = 0; boss.state = 'dying'; boss.dieT = 0;
      addScore(CB.killPoints * LEVELS[G.levelIdx].id);
      popup(bossCenter().x, bossCenter().y - 20, '+' + CB.killPoints * LEVELS[G.levelIdx].id, C.YELLOW);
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
  /* Power-ups: one per level, one active at a time                      */
  /* ------------------------------------------------------------------ */
  // from: the enemy type that carries it (in the wave of that type). boss: a second drop from the first
  // side brick you break in the boss fight. dur is seconds of fight time. pts is the pickup score.
  var POWERUPS = [
    { id: 'cga',     name: 'CGA BURST',        sub: 'TWIN SHOTS',             from: 'pcjr',  dur: 12, pts: 100, col: C.CYAN,   col2: C.PURPLE },
    { id: 'glow',    name: 'PHOSPHOR GLOW',    sub: 'SHOTS PIERCE 2 TARGETS', from: 'apple2c', dur: 12, pts: 100, col: C.LGREEN, col2: C.GREEN },
    { id: 'rainbow', name: 'RAINBOW LOADER',   sub: 'ENEMY SHOTS SLOW DOWN',  from: 'zxlogo', dur: 8,  pts: 150, col: C.YELLOW, col2: C.CYAN },
    { id: 'paddle',  name: 'WOODGRAIN PADDLE', sub: 'BLOCKS 3 ENEMY SHOTS',   from: 'atari2600jr',    dur: 10, pts: 150, col: C.ORANGE, col2: C.BROWN, shots: 3 },
    { id: 'sid',     name: 'SID SPRITE',       sub: 'ORBITER POPS SHOTS',     from: 'vic20',    dur: 14, pts: 200, col: C.LBLUE,  col2: C.WHITE, boss: true }
  ];
  var PU_SLOW = 0.65;          // Rainbow Loader: enemy shots move at 65% speed
  var PU_PADDLE_W = 26;

  function puDef() { return POWERUPS[G.levelIdx] || null; }
  function puActive(id) { return !!(G.pu && G.pu.id === id); }
  function clearPower() { G.pu = null; }
  // Called when a stage begins: choose which kill of the carrier enemy type drops the power-up.
  function puArm(st) {
    var d = puDef();
    st.puDropped = false; st.puGot = false; st.puKills = 0; st.puAt = 0; st.puBoss = false;
    if (!d) return;
    if (st.def.type === 'boss') { st.puBoss = !!d.boss; return; }
    var c = CONFIG.waves[st.def.cfg];
    if (c.sprite !== d.from) return;
    // Guaranteed: the 3rd to 7th enemy you kill in this wave always carries it.
    st.puAt = Math.min(c.rows * c.cols - 1, 3 + ((Math.random() * 5) | 0));
  }
  function puMakePickup(x, y, idx) {
    pickups.push({ x: clamp(x - 5, 8, W - 18), y: y - 5, vy: 38, t: 0, w: 10, h: 10, kind: 'power', pu: idx });
  }
  function puDrop(x, y) {
    var d = puDef(); if (!d) return;
    G.stage.puDropped = true;
    puMakePickup(x, y, G.levelIdx);
    G.puStats.drops++;
    popup(clamp(x, 30, W - 30), y - 10, 'POWER-UP!', d.col);
  }
  function puOnKill(e) {
    var d = puDef(), st = G.stage;
    if (!d || !st || st.puGot || st.puDropped || !st.puAt || e.kind !== d.from) return;
    st.puKills++;
    if (st.puKills >= st.puAt) puDrop(e.x, e.y);
  }
  function puMissed() {   // it fell off the bottom: the next kill drops it again
    var st = G.stage;
    if (!st || st.puGot) return;
    st.puDropped = false;
    if (st.puAt) st.puAt = st.puKills + 1;
  }
  function puCollect(pk) {
    var d = POWERUPS[pk.pu] || puDef();
    addScore(d.pts);
    popup(pk.x + 5, pk.y - 4, '+' + d.pts, d.col);
    G.pu = { id: d.id, idx: pk.pu, t: d.dur, dur: d.dur, hits: 0, pops: 0 };
    if (G.stage) G.stage.puGot = true;
    G.puStats.got++;
    G.toast = { t: 2.4, l1: d.name, l2: d.sub + ' - ' + d.dur + ' SEC', c: d.col };
    sfx('pu', pk.pu);
    explode(pk.x + 5, pk.y + 5, [d.col, d.col2, C.WHITE], 14);
  }
  function puExpire(msg, col) {
    G.pu = null;
    sfx('puEnd');
    if (player && player.alive) popup(clamp(player.x, 40, W - 40), player.y - 14, msg, col || C.LGREY);
  }
  // Fight time only: it holds during the wave banner, wave-clear pause, boss build, pause and while you are down.
  // Rainbow Loader also holds until enemies can actually shoot: not in a swarm wave, and not while a shooter wave is still flying in.
  function puUpdate(dt) {
    var pu = G.pu, st = G.stage;
    if (!pu || !st) return;
    if (!player.alive || st.introT > 0 || st.cleared || (boss && boss.state !== 'fight')) return;
    if (pu.id === 'rainbow' && st.def.type === 'swarm') {
      if (!CONFIG.waves[st.def.cfg].shootEvery) return;   // swarm waves never shoot
      for (var i = 0; i < enemies.length; i++) if (enemies[i].hp > 0 && (enemies[i].state === 'wait' || enemies[i].state === 'enter')) return;   // nobody fires until the formation is in
    }
    pu.t -= dt;
    if (pu.t <= 0) puExpire('POWER-UP OVER');
  }
  function paddleBox() { return { x: player.x - PU_PADDLE_W / 2, y: player.y - 6, w: PU_PADDLE_W, h: 4 }; }
  function puOrbit() {
    var a = G.t * 4.4;
    return { x: player.x + Math.cos(a) * 26, y: player.y + 10 + Math.sin(a) * 22 };
  }
  function debugSpawnPower() {
    if (G.mode !== 'play' || G.paused || !G.stage) return;
    puMakePickup(player.x, 22, G.levelIdx);
    G.puStats.drops++;
  }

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
    G.mode = LEVELS[G.levelIdx + 1] ? 'transition' : 'win'; G.modeT = 0;
    G.banner = null;
    clearPower();
    ebullets = []; bullets = [];
    sfx('win');
  }

  function loseLife() {
    if (DEBUG.on && DEBUG.god && player.alive && player.invuln <= 0) (G.dbgHitLog = G.dbgHitLog || []).push(G.t);   // audit: would-be hits in god mode
    if (!player.alive || player.invuln > 0 || DEBUG.god) return;
    player.alive = false;
    clearPower();
    explode(player.x, player.y + 16, [C.DGREY, C.BROWN, C.ORANGE, C.LGREY, C.WHITE], 28);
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
    else if (G.mode === 'entry') entryConfirm();
    else if (G.mode === 'scores' && G.modeT > 1.0) startGame();
    else if (G.mode === 'gameover' && G.modeT > 0.8) { if (!G.entryDone && scoreRank(G.score)) startEntry('gameover'); else startGame(); }
    else if (G.mode === 'transition' && G.modeT > 1.0) {
      if (LEVELS[G.levelIdx + 1]) startLevel(G.levelIdx + 1);
      else startGame();
    }
    else if (G.mode === 'win' && G.modeT > 1.5) { if (!G.entryDone && scoreRank(G.score)) startEntry('win'); else startGame(); }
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
    if (G.mode === 'entry') {
      e.preventDefault();
      if (k === 'ArrowUp') entrySpin(1);
      else if (k === 'ArrowDown') entrySpin(-1);
      else if (k === 'ArrowLeft') entryMove(-1);
      else if (k === 'ArrowRight') entryMove(1);
      else if (k === 'Backspace') entryMove(-1);
      else if (!e.repeat && (k === 'Enter' || k === ' ')) entryConfirm();
      else if (k.length === 1 && /[a-z0-9]/i.test(k)) entryType(k.toUpperCase());
      return;
    }
    if (e.repeat) { keys[lower] = true; return; }
    keys[lower] = true;
    audioInit();
    if (k === 'Enter') { pressStart(); e.preventDefault(); }
    else if (lower === 'p' && DEBUG.on && !e.shiftKey) { /* debug: P drops the power-up, so Shift+P pauses */ }
    else if (lower === 'p' || (k === 'Escape' && !inFullscreen())) togglePause();
    else if (lower === 'm') setMuted(!muted);
    else if (lower === 'f') toggleFullscreen();
    else if (G.mode === 'title' && (k === ' ' || lower === 'z')) pressStart();
    else if ((G.mode === 'gameover' || G.mode === 'transition' || G.mode === 'win') && (k === ' ' || lower === 'z')) pressStart();
    if (DEBUG.on && e.shiftKey && /^Digit[1-9]$/.test(e.code || '')) {
      // Shift+1 ... Shift+5 jump to the start of that level
      var ln = parseInt(e.code.slice(5), 10) - 1;
      if (LEVELS[ln]) { if (G.mode === 'title') { G.score = 0; G.lives = CONFIG.player.lives; G.eggFound = false; } G.lives = Math.max(G.lives, 1); startLevel(ln); }
      e.preventDefault();
      return;
    }
    if (DEBUG.on) debugKey(lower, e.shiftKey);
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
    if (G.mode === 'entry') { entryTap(p); ev.preventDefault(); return; }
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
      if (G.mode === 'title' || G.mode === 'gameover' || G.mode === 'win') { G.score = 0; G.levelIdx = 0; }
      G.lives = CONFIG.player.lives; G.mode = 'play'; G.modeT = 0; clearPower(); applyLevelTheme(); resetPlayer();
    }
    G.paused = false;
    if (!player.alive) { resetPlayer(); }
    G.lives = Math.max(G.lives, 1);
    beginStage(i);
  }
  function debugKey(k, shift) {
    audioInit();
    if (k === '1') { if (G.mode === 'title') startGame(); else jumpTo(0); }
    else if (k === '2') jumpTo(1);
    else if (k === '3' || k === 'b') jumpTo(2);  // B (and 3) jump straight to the boss
    else if (k === '4') { if (G.mode === 'title') startGame(); if (G.mode === 'play') finishLevel(); }
    else if (k === 'l') {   // next level (wraps to Level 1)
      if (G.mode === 'title') { G.score = 0; G.lives = CONFIG.player.lives; G.eggFound = false; }
      G.lives = Math.max(G.lives, 1);
      startLevel((G.levelIdx + 1) % LEVELS.length);
    }
    else if (k === 'p' && !shift) debugSpawnPower();   // drops this level's power-up at the top, over your ship
    else if (k === 'g') { DEBUG.god = !DEBUG.god; }
    else if (k === 'x') { G.score = Math.max(G.score, CONFIG.extraLifeAt - 100); }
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
  announceDebug();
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
    var twin = puActive('cga'), own = 0;
    for (var bi = 0; bi < bullets.length; bi++) if (!bullets[bi].refl) own++;   // paddle returns do not count against your limit
    if (wantFire && player.fireT <= 0 && own + (twin ? 2 : 1) <= (twin ? 4 : P.maxBullets)) {
      if (twin) {
        // CGA Burst: a cyan and a magenta shot side by side, up to 4 on screen
        bullets.push({ x: player.x - 6, y: player.y + 2, w: 2, h: 5, dir: -1, tint: 0 });
        bullets.push({ x: player.x + 4, y: player.y + 2, w: 2, h: 5, dir: -1, tint: 1 });
      } else {
        var nb = { x: player.x - 1, y: player.y + 2, w: 2, h: 5, dir: -1 };
        if (puActive('glow')) { nb.glow = true; nb.pierce = 1; nb.seen = []; }   // Phosphor Glow: goes through into a second target
        bullets.push(nb);
      }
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
          if (b.seen && b.seen.indexOf(e) >= 0) continue;
          if (hit(b, { x: e.x - e.w / 2, y: e.y - e.h / 2, w: e.w, h: e.h })) {
            damageEnemy(e);
            if (b.pierce > 0) { b.pierce--; b.seen.push(e); G.puStats.pierces++; } else consumed = true;
          }
        }
      } else if (boss && boss.state === 'fight') {
        var by = b.y + 1;
        for (var k = 0; k < bricks.length && !consumed; k++) {
          var br = bricks[k];
          if (br.alive && !(b.seen && b.seen.indexOf(br) >= 0) && hit({ x: b.x, y: by, w: b.w, h: b.h }, br)) {
            var res = damageBrick(br);
            if (res === 'clink') {   // a closed red ring always stops the shot, glow or not
              b.dir = 1;
              b.y = br.y + br.h + 1;
              b.pierce = 0;
            } else if (b.pierce > 0) {
              b.pierce--; b.seen.push(br); G.puStats.pierces++;
            } else {
              consumed = true;
            }
          }
        }
        if (!consumed && b.dir !== 1 && boss.ringOpen) {
          var lr = { x: boss.x + 2, y: boss.y + boss.bob + 2, w: boss.w - 4, h: boss.h - 4 };
          if (hit(b, lr) && !(b.seen && b.seen.indexOf('boss') >= 0)) {
            damageBoss();
            if (b.pierce > 0) { b.pierce--; b.seen.push('boss'); G.puStats.pierces++; } else consumed = true;
          }
        }
      }
      if (consumed) bullets.splice(i, 1);
    }
    // enemy bullets / missiles
    var pb = playerBox();
    var eds = dt * (puActive('rainbow') ? PU_SLOW : 1);   // Rainbow Loader: enemy shots at 65% speed
    for (var m = ebullets.length - 1; m >= 0; m--) {
      var eb = ebullets[m];
      eb.age = (eb.age || 0) + eds;
      if (eb.amp) { eb.bx += eb.vx * eds; eb.x = eb.bx + Math.sin(eb.age * eb.freq + (eb.ph || 0)) * eb.amp * Math.min(1, eb.age * 2); }
      else eb.x += eb.vx * eds;
      eb.y += eb.vy * eds;
      if (eb.bounce > 0 && ((eb.x < 3 && eb.vx < 0) || (eb.x > W - 3 && eb.vx > 0))) { eb.vx = -eb.vx; eb.bounce--; sfx('clink'); }
      if (eb.splitAt && eb.age >= eb.splitAt) {
        var sa = Math.atan2(eb.vx, eb.vy), sv = Math.hypot(eb.vx, eb.vy);
        [-1, 1].forEach(function (sd) {
          ebullets.push({ x: eb.x, y: eb.y, vx: Math.sin(sa + sd * eb.splitA) * sv, vy: Math.cos(sa + sd * eb.splitA) * sv, w: 5, h: 5, boss: true,
                          kind: sd < 0 ? 'violet' : 'hgreen', age: 0 });
        });
        ebullets.splice(m, 1); continue;
      }
      if (eb.x < -8 || eb.x > W + 8 || eb.y < -8 || eb.y > H + 8) { ebullets.splice(m, 1); continue; }
      var ehw = eb.hw || 3;
      if (player.alive && G.pu && G.pu.id === 'paddle' && eb.vy > 0) {
        // Woodgrain Paddle: bounces the shot back up at the enemies, 3 times
        var pdl = paddleBox();
        if (hit({ x: eb.x - (ehw - 1) / 2, y: eb.y - 1, w: ehw, h: 3 }, pdl)) {
          ebullets.splice(m, 1);
          bullets.push({ x: eb.x - 1, y: pdl.y - 5, w: 2, h: 5, dir: -1, refl: true });
          explode(eb.x, pdl.y, [C.ORANGE, C.YELLOW, C.WHITE], 5);
          sfx('clink');
          G.puStats.reflects++;
          if (++G.pu.hits >= POWERUPS[G.pu.idx].shots) puExpire('PADDLE BROKE', C.ORANGE);
          continue;
        }
      }
      if (player.alive && G.pu && G.pu.id === 'sid') {
        // SID Sprite: the orbiting sprite pops any shot it touches
        var orb = puOrbit();
        if (Math.abs(eb.x - orb.x) < 6 + ehw / 2 && Math.abs(eb.y - orb.y) < 7) {
          ebullets.splice(m, 1);
          explode(eb.x, eb.y, [C.LBLUE, C.WHITE, C.CYAN], 6);
          sfx('pop');
          G.pu.pops++; G.puStats.pops++;
          continue;
        }
      }
      if (player.alive && hit({ x: eb.x - (ehw - 1) / 2, y: eb.y - 1, w: ehw, h: 3 }, pb)) {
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
    // pickups (power-ups, and the Disk Mag disk)
    for (var p = pickups.length - 1; p >= 0; p--) {
      var pk = pickups[p];
      pk.t += dt; pk.y += pk.vy * dt;
      pk.x += Math.sin(pk.t * 4) * 12 * dt;
      if (pk.y > H + 8) { pickups.splice(p, 1); if (pk.kind === 'power') puMissed(); continue; }
      if (player.alive && hit(pk, { x: player.x - 14, y: player.y + 6, w: 28, h: 26 })) {
        pickups.splice(p, 1);
        if (pk.kind === 'power') { puCollect(pk); continue; }
        addScore(CB.eggPoints);
        popup(pk.x + 4, pk.y - 4, '+' + CB.eggPoints, C.CYAN);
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
    // a top-10 game over moves on to name entry by itself after a moment
    if (G.mode === 'gameover' && G.modeT > 2.6 && !G.entryDone && scoreRank(G.score)) startEntry('gameover');
    if (G.entry && G.entry.errT > 0) G.entry.errT -= dt;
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

    if (G.extraT > 0 && !G.paused) G.extraT -= dt;
    if (G.mode !== 'play' || G.paused) return;

    if (G.banner) { G.banner.t -= dt; if (G.banner.t <= 0) G.banner = null; }
    if (G.toast) { G.toast.t -= dt; if (G.toast.t <= 0) G.toast = null; }

    var st = G.stage;
    st.t += dt;
    if (st.introT > 0) st.introT -= dt;

    updatePlayer(dt);
    puUpdate(dt);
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
      if (!k.ring && LEVELS[G.levelIdx].woodRows && (col === C.BROWN || col === C.ORANGE)) {
        var gc = col === C.BROWN ? C.ORANGE : C.BROWN;
        rect(k.x + 2, k.y + 3, 6, 1, gc); rect(k.x + 8, k.y + 4, 5, 1, gc); rect(k.x + 13, k.y + 3, 3, 1, gc);
      }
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
    else if (G.mode === 'win') renderWin();
    else if (G.mode === 'gameover') renderGameOver();
    else if (G.mode === 'entry') renderEntry();
    else if (G.mode === 'scores') renderScores(true);
    else renderPlay();
    ctx.restore();
    renderHud();
  }

  // Disk read beams and scanline-wall warnings. Every one is shown before it can hurt you.
  function renderHazards() {
    var y0 = WALL_Y + CB.brickRows * BRICK_PY + 2, tick = (G.t * 16) | 0;
    boss.beams.forEach(function (bm) {
      if (bm.t < bm.warn) {
        ctx.globalAlpha = 0.6;
        for (var y = y0; y < H; y += 6) {
          if (((y / 6) | 0) % 2 === tick % 2) { rect(bm.x, y, 1, 4, C.CYAN); rect(bm.x + bm.w - 1, y, 1, 4, C.CYAN); }
        }
        ctx.globalAlpha = 0.16; rect(bm.x, y0, bm.w, H - y0, C.CYAN);
        ctx.globalAlpha = 1;
        text('READ', bm.x + bm.w / 2, y0 + 2, tick % 2 ? C.CYAN : C.WHITE, 1, 'center');
      } else {
        ctx.globalAlpha = 0.55; rect(bm.x, y0, bm.w, H - y0, C.CYAN);
        ctx.globalAlpha = 0.9; rect(bm.x + bm.w / 2 - 2, y0, 4, H - y0, C.WHITE);
        ctx.globalAlpha = 1;
        for (var k = 0; k < 4; k++) rect(bm.x + ((tick * 3 + k * 5) % bm.w), y0 + ((tick * 23 + k * 41) % (H - y0)), 2, 2, C.PURPLE);
      }
    });
    boss.scans.forEach(function (sc) {
      ctx.globalAlpha = 0.5;
      for (var x = 2; x < W; x += 8) if (Math.abs(x - sc.gx) > sc.gw / 2) rect(x, y0 + 1, 4, 1, C.GREEN);
      ctx.globalAlpha = 1;
      var l = Math.round(sc.gx - sc.gw / 2), r = Math.round(sc.gx + sc.gw / 2);
      var col = tick % 2 ? C.LGREEN : C.WHITE;
      rect(l, y0 - 2, 2, 6, col); rect(r - 2, y0 - 2, 2, 6, col);
      for (var a = 0; a < 3; a++) rect(Math.round(sc.gx) - 2 + 0, y0 + 6 + a * 6 + (tick % 3), 4, 2, C.LGREEN);
      text('GAP', sc.gx, y0 + 26, col, 1, 'center');
    });
  }
  // Color clash warning: flagged 16px columns flicker in 8x8 attribute blocks, and the boss glitches.
  function renderClash(lv) {
    var cols = lv.clashColors || [C.BLUE, C.RED, C.PURPLE, C.GREEN, C.CYAN, C.YELLOW, C.WHITE];
    var y0 = WALL_Y + CB.brickRows * BRICK_PY + 2, tick = (G.t * 14) | 0;
    boss.clash.cols.forEach(function (q, n) {
      for (var y = y0; y < H; y += 8) {
        ctx.globalAlpha = 0.22 + 0.12 * ((tick + n + (y >> 3)) % 2);
        rect(q * 16, y, 16, 8, cols[(tick + n * 3 + (y >> 3)) % cols.length]);
      }
      ctx.globalAlpha = 0.9;
      rect(q * 16 + 7, y0, 2, 4, cols[(tick + n) % cols.length]);
    });
    ctx.globalAlpha = 0.45;
    for (var i = 0; i < 6; i++) {
      var bx = boss.x + ((tick * 7 + i * 13) % 6) * 8, by = boss.y + boss.bob + ((tick * 3 + i * 5) % 4) * 8;
      rect(bx, by, 8, 8, cols[(tick + i) % cols.length]);
    }
    ctx.globalAlpha = 1;
  }
  function renderPhosphor() {
    // Level 3: faint green tint and scanlines for a green-phosphor monitor feel
    ctx.globalAlpha = 0.05; rect(0, 0, W, H, C.GREEN);
    ctx.globalAlpha = 0.16;
    for (var y = 1; y < H; y += 2) rect(0, y, W, 1, C.BLACK);
    ctx.globalAlpha = 1;
  }
  function renderPlay() {
    renderPlayInner();
    if (LEVELS[G.levelIdx].phosphor) renderPhosphor();
    if (puActive('rainbow')) renderLoaderBorder();
  }
  // Power-up drawing
  function drawPlayerBullet(b) {
    if (b.tint !== undefined) {            // CGA Burst: cyan and magenta
      var tc = b.tint ? C.PURPLE : C.CYAN;
      ctx.globalAlpha = 0.4; rect(b.x, b.y + 5, 2, 3, tc); ctx.globalAlpha = 1;
      rect(b.x, b.y, 2, 5, tc); rect(b.x, b.y, 2, 1, C.WHITE);
    } else if (b.glow) {                   // Phosphor Glow: green shot with an afterglow trail
      ctx.globalAlpha = 0.2; rect(b.x - 1, b.y + 2, 4, 14, C.GREEN);
      ctx.globalAlpha = 0.45; rect(b.x, b.y + 4, 2, 9, C.LGREEN); ctx.globalAlpha = 1;
      rect(b.x, b.y, 2, 5, C.LGREEN); rect(b.x, b.y, 2, 1, C.WHITE);
    } else if (b.refl) {                   // returned by the paddle
      rect(b.x, b.y, 2, 5, C.ORANGE); rect(b.x, b.y, 2, 1, C.YELLOW);
    } else drawSprite('bullet', b.x, b.y);
  }
  function drawPowerPickup(p) {
    var d = POWERUPS[p.pu] || POWERUPS[0], on = ((p.t * 8) | 0) % 2 === 0, oc = on ? d.col : C.WHITE;
    var x = Math.round(p.x), y = Math.round(p.y);
    ctx.globalAlpha = 0.25; rect(x - 3, y - 3, 16, 16, d.col); ctx.globalAlpha = 1;
    rect(x - 2, y - 2, 14, 1, oc); rect(x - 2, y + 11, 14, 1, oc); rect(x - 2, y - 1, 1, 12, oc); rect(x + 11, y - 1, 1, 12, oc);
    drawSprite('pu_' + d.id, x, y);
  }
  function renderPowerOnShip() {
    var pu = G.pu, d = POWERUPS[pu.idx], fade = pu.t < 2 && ((G.t * 8) | 0) % 2 === 0;
    if (fade) return;
    if (pu.id === 'paddle') {
      var pd = paddleBox();
      rect(pd.x, pd.y, pd.w, pd.h, C.ORANGE); rect(pd.x, pd.y, pd.w, 1, C.YELLOW); rect(pd.x, pd.y + 3, pd.w, 1, C.BROWN);
      rect(pd.x + 4, pd.y + 2, 6, 1, C.BROWN); rect(pd.x + 14, pd.y + 1, 6, 1, C.BROWN);
      rect(pd.x - 1, pd.y, 1, pd.h, C.BROWN); rect(pd.x + pd.w, pd.y, 1, pd.h, C.BROWN);
    } else if (pu.id === 'sid') {
      var o = puOrbit(), a = G.t * 4.4;
      for (var k = 1; k <= 3; k++) {
        ctx.globalAlpha = 0.5 - k * 0.12;
        rect(player.x + Math.cos(a - k * 0.28) * 26 - 1, player.y + 10 + Math.sin(a - k * 0.28) * 22 - 1, 3, 3, C.LBLUE);
      }
      ctx.globalAlpha = 1;
      var ox = Math.round(o.x) - 4, oy = Math.round(o.y) - 4;
      rect(ox + 1, oy, 6, 1, C.LBLUE); rect(ox, oy + 1, 8, 5, C.LBLUE); rect(ox + 1, oy + 1, 6, 1, C.CYAN);
      rect(ox + 2, oy + 3, 1, 1, C.WHITE); rect(ox + 5, oy + 3, 1, 1, C.WHITE);
      rect(ox, oy + 6, 2, 1, C.LBLUE); rect(ox + 3, oy + 6, 2, 1, C.LBLUE); rect(ox + 6, oy + 6, 2, 1, C.LBLUE);
    } else if (pu.id === 'cga') {
      rect(player.x - 7, player.y + 3, 1, 3, C.CYAN); rect(player.x + 6, player.y + 3, 1, 3, C.PURPLE);
    } else if (pu.id === 'glow') {
      ctx.globalAlpha = 0.18 + 0.08 * Math.sin(G.t * 8); rect(player.x - 10, player.y - 2, 20, 10, C.LGREEN); ctx.globalAlpha = 1;
    }
  }
  // Rainbow Loader: ZX Spectrum loading stripes run around the border of the screen
  function renderLoaderBorder() {
    var t = (G.t * 16) | 0, i, c;
    ctx.globalAlpha = 0.85;
    for (i = 0; i < W / 8; i++) { c = ZX_RAIN[(i + t) % 4]; rect(i * 8, 0, 8, 2, c); rect(W - 8 - i * 8, H - 2, 8, 2, c); }
    for (i = 0; i < H / 8; i++) { c = ZX_RAIN[(i + t) % 4]; rect(0, i * 8, 2, 8, c); rect(W - 2, H - 8 - i * 8, 2, 8, c); }
    ctx.globalAlpha = 1;
  }
  // HUD: icon, a time bar and the name, to the right of the lives
  function renderPowerHud() {
    var pu = G.pu; if (!pu) return;
    var d = POWERUPS[pu.idx], hx = 4 + Math.max(G.lives, 3) * 11 + 4;
    var low = pu.t < 2 && ((G.t * 6) | 0) % 2 === 0;
    drawSprite('pu_' + pu.id, hx, 228);
    rect(hx + 13, 230, 42, 6, C.GREY); rect(hx + 14, 231, 40, 4, C.BLACK);
    rect(hx + 14, 231, Math.max(1, Math.round(40 * pu.t / pu.dur)), 4, low ? C.WHITE : d.col);
    text(d.name + (d.shots ? ' X' + (d.shots - pu.hits) : ''), hx + 59, 231, d.col, 1);
  }
  function renderPlayInner() {
    var st = G.stage;
    if (boss) {
      var shown = boss.state === 'build' ? boss.buildN : bricks.length;
      if (boss.visible !== false) {
        var lvB = LEVELS[G.levelIdx];
        drawSprite(lvB.bossSprite || 'logo', boss.x, boss.y + boss.bob, boss.flash > 0);
        var bc = lvB.bossCursor;
        if (bc && boss.flash <= 0 && ((G.t * 2.5) | 0) % 2 === 0) {
          rect(boss.x + bc.x, boss.y + boss.bob + bc.y + bc.yo, bc.w, bc.h, bc.c);   // blinking cursor
        }
        if (boss.clash) renderClash(lvB);
        if (boss.pattern === 'loading' && boss.state === 'fight') {
          var bt = (G.t * 18) | 0;
          for (var yy = 0; yy < H; yy += 4) {
            var cz = ZX_RAIN[((yy >> 2) + bt) % 4];
            ctx.globalAlpha = 0.55; rect(0, yy, 3, 4, cz); rect(W - 3, yy, 3, 4, cz); ctx.globalAlpha = 1;
          }
        }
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
    pickups.forEach(function (p) { if (p.kind === 'power') drawPowerPickup(p); else drawSprite('disk', p.x, p.y); });
    bullets.forEach(drawPlayerBullet);
    if (boss && boss.beams) renderHazards();
    var blinkOn = ((G.t * 8) | 0) % 2 === 0;
    ebullets.forEach(function (b) {
      var kd = b.kind;
      if (kd === 'cursor') { rect(b.x - 2, b.y - 2, 5, 4, blinkOn ? C.CYAN : C.WHITE); rect(b.x - 2, b.y + 2, 5, 1, C.PURPLE); }
      else if (kd === 'scan') { rect(b.x - 3, b.y - 1, 7, 2, C.LGREEN); rect(b.x - 3, b.y - 1, 7, 1, blinkOn ? C.WHITE : C.LGREEN); }
      else if (kd === 'hires') { rect(b.x - 2, b.y - 2, 2, 5, C.PURPLE); rect(b.x, b.y - 2, 3, 5, C.LGREEN); rect(b.x - 1, b.y - 1, 3, 3, C.WHITE); }
      else if (kd === 'violet') { rect(b.x - 2, b.y - 2, 4, 4, C.PURPLE); rect(b.x - 1, b.y - 1, 2, 2, C.LRED); }
      else if (kd === 'hgreen') { rect(b.x - 2, b.y - 2, 4, 4, C.GREEN); rect(b.x - 1, b.y - 1, 2, 2, C.LGREEN); }
      else if (kd === 'zig') { rect(b.x - 2, b.y - 2, 4, 4, b.col); rect(b.x - 1, b.y - 1, 2, 2, C.WHITE); }
      else if (kd === 'paddle') { rect(b.x - 3, b.y - 1, 7, 3, C.ORANGE); rect(b.x - 3, b.y - 1, 7, 1, C.YELLOW); rect(b.x - 1, b.y, 3, 1, C.WHITE); }
      else if (kd === 'fan') { rect(b.x - 2, b.y - 2, 4, 4, C.BROWN); rect(b.x - 2, b.y - 1, 4, 1, C.ORANGE); rect(b.x - 1, b.y - 1, 2, 2, C.YELLOW); }
      else if (kd === 'sid') { rect(b.x - 2, b.y - 2, 4, 4, blinkOn ? C.LBLUE : C.CYAN); rect(b.x - 1, b.y - 1, 2, 2, C.WHITE); }
      else if (b.boss) drawSprite(((G.t * 10) | 0) % 2 ? 'missile' : 'missile2', b.x - 2, b.y - 2);
      else if (b.style === 'cursor') { rect(b.x - 1, b.y - 1, 3, 3, blinkOn ? C.CYAN : C.WHITE); }
      else if (b.style === 'phosphor') { rect(b.x - 1, b.y - 1, 3, 3, C.LGREEN); rect(b.x, b.y, 1, 1, C.WHITE); }
      else if (b.style === 'zig') { rect(b.x - 1, b.y - 1, 3, 3, b.col); }
      else if (b.style === 'bounce') { rect(b.x - 2, b.y - 1, 5, 2, C.ORANGE); rect(b.x - 2, b.y - 1, 5, 1, C.YELLOW); }
      else if (b.style === 'sid') { rect(b.x - 1, b.y - 1, 3, 3, C.LBLUE); rect(b.x, b.y, 1, 1, C.WHITE); }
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
        // drive-light blink on the floppy label
        if (fl === 1) rect(px + 24, py + 4, 1, 1, C.YELLOW);
      }
      if (G.pu) renderPowerOnShip();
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
      var tc = G.toast.c !== undefined ? G.toast.c : C.CYAN;
      rect(W / 2 - tw / 2, 168, tw, 22, C.BLACK);
      rect(W / 2 - tw / 2, 168, tw, 1, tc); rect(W / 2 - tw / 2, 189, tw, 1, tc);
      text(G.toast.l1, W / 2, 172, tc, 1, 'center');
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

  function renderExtraShip() {
    if (!(G.extraT > 0) || G.mode === 'title') return;
    var on = ((G.extraT * 10) | 0) % 2 === 0, y = 142;
    var tw = textWidth('EXTRA SHIP!', 2) + 24;
    rect(W / 2 - tw / 2, y - 4, tw, 22, C.BLACK);
    rect(W / 2 - tw / 2, y - 4, tw, 1, C.YELLOW); rect(W / 2 - tw / 2, y + 17, tw, 1, C.YELLOW);
    drawSprite('mini', W / 2 - tw / 2 + 4, y + 2);
    text('EXTRA SHIP!', W / 2 + 6, y + 2, on ? C.YELLOW : C.WHITE, 2, 'center');
  }
  function renderHud() {
    renderExtraShip();
    if (G.mode === 'title') {
      if (DEBUG.on) {
        text('DEBUG', 4, 3, C.LRED, 1);
        text('1 2 WAVES  3/B BOSS  4 END LEVEL  L NEXT LEVEL', W / 2, 216, C.LRED, 1, 'center');
        text('SHIFT+1-5 LEVEL  S OPEN  G GOD  H PHASE  K KILL  P POWER', W / 2, 232, C.LRED, 1, 'center');
      }
      return;
    }
    var inPlay = G.mode === 'play';
    text('SCORE ' + pad(G.score, 6), 4, 3, C.WHITE, 1);
    text('HI ' + pad(G.hi, 6), W / 2 - 60 + 24, 3, C.YELLOW, 1);
    var lvl = LEVELS[G.levelIdx];
    text('LV' + lvl.id + ' ' + lvl.name, 278, 3, lvl.accent, 1, 'right');
    // tiny buttons
    text(muted ? 'MUTE' : 'SND', 300, 3, muted ? C.RED : C.LGREEN, 1, 'right');
    text('II', 306, 3, C.LGREY, 1);
    if (inPlay) {
      for (var i = 0; i < G.lives; i++) drawSprite('mini', 4 + i * 11, 229);
      renderPowerHud();
    }
    if (DEBUG.on) {
      var s = '';
      if (G.stage) s = 'L' + LEVELS[G.levelIdx].id + ' ST' + G.stageIdx + ' E' + enemies.filter(function (e) { return e.hp > 0; }).length + (boss ? ' B' + bricksAlive() + ' HP' + boss.hp + ' P' + boss.phase + ' ' + (boss.pattern || '') : '') + (DEBUG.god ? ' GOD' : '');
      text('DEBUG', 4, 12, C.LRED, 1);
      text('DEBUG ' + s, W - 4, 224, C.LRED, 1, 'right');
    }
  }

  function renderEntry() {
    var e = G.entry, U = ENTRY_UI, t = G.modeT;
    if (!e) return;
    text('NEW HIGH SCORE!', W / 2, 12, ((t * 4) | 0) % 2 ? C.YELLOW : C.WHITE, 2, 'center', true);
    text('RANK ' + e.rank + '   SCORE ' + pad(e.score, 6), W / 2, 28, C.CYAN, 1, 'center');
    for (var i = 0; i < NAME_LEN; i++) {
      var x = entrySlotX(i), on = i === e.slot, cx = x + U.slotW / 2;
      // up zone
      rect(x, U.upY, U.slotW, U.zoneH - 2, on ? C.DGREY : C.BLACK);
      rect(x, U.upY, U.slotW, 1, on ? C.GREY : C.DGREY);
      for (var r = 0; r < 6; r++) rect(cx - r - 1, U.upY + 16 + r, r * 2 + 2, 1, on ? C.YELLOW : C.GREY);
      // letter window
      rect(x, U.letterY, U.slotW, U.letterH, on ? C.BLUE : C.DGREY);
      rect(x, U.letterY, U.slotW, 1, on ? C.LBLUE : C.GREY); rect(x, U.letterY + U.letterH - 1, U.slotW, 1, C.BLACK);
      var ch = REVOLVER.charAt(e.idx[i]);
      // neighbours peek above and below, like a drum
      var up = REVOLVER.charAt((e.idx[i] + 1) % REVOLVER.length), dn = REVOLVER.charAt((e.idx[i] - 1 + REVOLVER.length) % REVOLVER.length);
      if (on) { text(up === ' ' ? '_' : up, cx, U.upY + 31, C.GREY, 1, 'center'); text(dn === ' ' ? '_' : dn, cx, U.downY + 8, C.GREY, 1, 'center'); }
      text(ch === ' ' ? '_' : ch, cx, U.letterY + Math.round((U.letterH - 15) / 2), on ? C.WHITE : C.LGREY, 3, 'center', true);
      // down zone
      rect(x, U.downY + 2, U.slotW, U.zoneH - 2, on ? C.DGREY : C.BLACK);
      rect(x, U.downY + U.zoneH - 1, U.slotW, 1, on ? C.GREY : C.DGREY);
      for (var r2 = 0; r2 < 6; r2++) rect(cx - (5 - r2) - 1, U.downY + 22 + r2, (5 - r2) * 2 + 2, 1, on ? C.YELLOW : C.GREY);
    }
    U.btns.forEach(function (bt) {
      var ok = bt[0] === 'OK';
      rect(bt[1], U.btnY, bt[2], U.btnH, ok ? C.GREEN : C.DGREY);
      rect(bt[1], U.btnY, bt[2], 1, ok ? C.LGREEN : C.GREY); rect(bt[1], U.btnY + U.btnH - 1, bt[2], 1, C.BLACK);
      text(bt[0], bt[1] + bt[2] / 2, U.btnY + Math.round((U.btnH - 10) / 2), C.WHITE, 2, 'center', true);
    });
    if (e.err && e.errT > 0) text(e.err, W / 2, 214, C.LRED, 1, 'center');
    else text(usedTouch ? 'TAP ARROWS TO SPIN, OK TO SAVE' : 'UP/DOWN SPIN  LEFT/RIGHT MOVE  FIRE SAVES', W / 2, 214, C.LGREY, 1, 'center');
    text('SAVED ON THIS DEVICE ONLY', W / 2, 226, C.GREY, 1, 'center');
  }
  // The top 10 on this device. `after` is true right after a name was saved.
  function renderScores(after) {
    var t = after ? G.modeT : G.t, list = loadScores();
    band(10, 22, C.BLUE, 'HIGH SCORES', ((t * 3) | 0) % 2 ? C.YELLOW : C.WHITE, 2, true);
    text('YOUR SCORES ON THIS DEVICE', W / 2, 38, C.CYAN, 1, 'center');
    if (!list.length) text('NO SCORES YET - BE THE FIRST!', W / 2, 100, C.LGREY, 1, 'center');
    list.forEach(function (r, i) {
      var y = 52 + i * 14, me = after && G.lastRank === i + 1;
      var col = me ? (((t * 6) | 0) % 2 ? C.YELLOW : C.WHITE) : (i === 0 ? C.YELLOW : C.LGREY);
      if (me) { rect(56, y - 3, 208, 11, C.DGREY); }
      text((i + 1) + '.', 84, y, col, 1, 'right');
      text(r.n, 92, y, col, 1);
      text(pad(r.s, 6), 196, y, col, 1, 'right');
      text(r.d || '', 262, y, me ? col : C.GREY, 1, 'right');
    });
    if (after) {
      if (G.lastRank) text('SAVED AT RANK ' + G.lastRank, W / 2, 196, C.LGREEN, 1, 'center');
      if (G.modeT > 1.0 && ((G.modeT * 2) | 0) % 2 === 0) text(usedTouch ? 'TAP TO PLAY AGAIN' : 'PRESS ENTER TO PLAY AGAIN', W / 2, 210, C.WHITE, 1, 'center');
    } else {
      if (((t * 2) | 0) % 2 === 0) text(usedTouch ? 'TAP TO START' : 'PRESS ENTER TO START', W / 2, 196, C.WHITE, 1, 'center');
    }
  }
  // The title screen takes turns with the high score table, like an arcade attract mode.
  var TITLE_CYCLE = 15, TITLE_TABLE_AT = 9;
  function renderTitle() {
    if ((G.t % TITLE_CYCLE) >= TITLE_TABLE_AT && loadScores().length) { renderScores(false); return; }
    var t = G.t;
    text('RETROCOMBS', W / 2, 26, C.WHITE, 4, 'center', true);
    var sc = [C.RED, C.ORANGE, C.YELLOW, C.GREEN, C.BLUE];
    for (var i = 0; i < 5; i++) rect(W / 2 - 80, 52 + i * 2, 160, 2, sc[i]);
    text('RETRORAID', W / 2, 66, C.YELLOW, 3, 'center', true);
    var bob = Math.round(Math.sin(t * 2) * 3);
    var py = 102 + bob;
    var fl = ((t * 30) | 0) % 3;
    ctx.globalAlpha = 0.22; rect(W / 2 - 9, py + 31, 18, 4 + fl, C.ORANGE); ctx.globalAlpha = 1;
    rect(W / 2 - 4, py + 33, 8, 1 + (fl > 0 ? 1 : 0), C.YELLOW);
    drawSprite('player', W / 2 - 16, py);
    drawSprite('pcmon', 50, 113 + Math.round(Math.sin(t * 3) * 4));
    drawSprite('c64', 250, 112 + Math.round(Math.cos(t * 3) * 4));
    text('5 LEVELS: IBM - APPLE - ZX - ATARI - COMMODORE', W / 2, 146, C.CYAN, 1, 'center');
    if (((t * 2) | 0) % 2 === 0) text(usedTouch ? 'TAP TO START' : 'PRESS ENTER TO START', W / 2, 162, C.WHITE, 1, 'center');
    text('ARROWS/A-D MOVE  SPACE/Z FIRE', W / 2, 178, C.LGREY, 1, 'center');
    text('P PAUSE  M MUTE  F FULLSCREEN', W / 2, 186, C.LGREY, 1, 'center');
    text('TOUCH: DRAG TO MOVE, AUTO-FIRE', W / 2, 194, C.GREY, 1, 'center');
    text('HI ' + pad(G.hi, 6), W / 2, 208, C.YELLOW, 1, 'center');
  }

  // A full-width band with its text vertically centered inside it.
  function band(y, h, col, str, tc, scale, shadow) {
    rect(0, y, W, h, col);
    rect(0, y, W, 1, HI[col] !== undefined ? HI[col] : C.WHITE);
    rect(0, y + h - 1, W, 1, LO[col] !== undefined ? LO[col] : C.BLACK);
    var th = 5 * scale;
    text(str, W / 2, y + Math.round((h - th) / 2), tc, scale, 'center', shadow);
  }
  function renderTransition() {
    var t = G.modeT;
    var lvl = LEVELS[G.levelIdx], nxt = LEVELS[G.levelIdx + 1];
    text('LEVEL ' + lvl.id + ' CLEARED!', W / 2, 26, C.YELLOW, 3, 'center', true);
    var sc = [C.RED, C.ORANGE, C.YELLOW, C.GREEN, C.BLUE];
    for (var i = 0; i < 5; i++) rect(W / 2 - 100, 52 + i * 2, 200, 2, sc[i]);
    text(lvl.doneText || (lvl.name + ' COMPLETE'), W / 2, 68, C.CYAN, 1, 'center');
    text('SCORE ' + pad(G.score, 6), W / 2, 84, C.WHITE, 2, 'center', true);
    text('HI ' + pad(G.hi, 6), W / 2, 102, C.YELLOW, 1, 'center');
    if (nxt) {
      var bc = nxt.bandColor !== undefined ? nxt.bandColor : C.BLUE;
      var flash = ((t * 4) | 0) % 2 ? C.WHITE : C.YELLOW;
      band(118, 27, bc, 'LEVEL ' + nxt.id + ' ' + nxt.title, flash, 3, true);
      if (nxt.woodRows) { for (var w = 0; w < W; w += 16) { rect(w + ((w / 16) % 2) * 5, 121, 7, 1, C.ORANGE); rect(w + 8 - ((w / 16) % 2) * 5, 141, 6, 1, C.ORANGE); } }
      if (nxt.phosphor) {
        var rb = [C.LGREEN, C.YELLOW, C.ORANGE, C.LRED, C.PURPLE, C.LBLUE];
        for (var r = 0; r < 6; r++) rect(W / 2 - 60 + r * 20, 146, 20, 2, rb[r]);
      }
      if (nxt.stripes) {   // four diagonal stripes in the band's right corner
        for (var si = 0; si < 4; si++) for (var sk = 0; sk < 25; sk++) rect(270 + si * 6 + sk, 143 - sk, 4, 1, nxt.stripes[si]);
      }
      band(150, 13, C.DGREY, nxt.tagline || '', C.LGREY, 1, false);
      text(nxt.final ? 'TWO WAVES, THEN A FIVE-PHASE BOSS' : 'A LITTLE FASTER, A LITTLE TOUGHER', W / 2, 168, nxt.final ? C.LRED : C.ORANGE, 1, 'center');
    }
    if (G.eggFound) text('DISK MAG BONUS FOUND! RETROCOMBS DISK MAG', W / 2, 184, C.LGREEN, 1, 'center');
    if (t > 1.0 && ((t * 2) | 0) % 2 === 0) text(usedTouch ? 'TAP TO CONTINUE' : 'PRESS ENTER TO CONTINUE', W / 2, 202, C.WHITE, 1, 'center');
    popups.forEach(function (p) { text(p.text, p.x, p.y, p.c, 1, 'center', true); });
    particles.forEach(function (p) { rect(p.x, p.y, p.s, p.s, p.c); });
    if (t < 3 && Math.random() < 0.25) explode(rnd(40, 280), rnd(30, 90), [C.YELLOW, C.ORANGE, C.WHITE, C.LBLUE, C.LRED], 10);
  }

  function renderWin() {
    var t = G.modeT;
    band(18, 31, C.BLUE, 'YOU WIN!', ((t * 4) | 0) % 2 ? C.WHITE : C.YELLOW, 4, true);
    var sc = [C.LGREEN, C.YELLOW, C.ORANGE, C.LRED, C.PURPLE, C.LBLUE];
    for (var i = 0; i < 6; i++) rect(W / 2 - 90, 54 + i * 2, 180, 2, sc[i]);
    text('ALL FIVE LEVELS CLEARED', W / 2, 72, C.CYAN, 1, 'center');
    var bob = Math.round(Math.sin(t * 2) * 2);
    var WB = [['bossibm', 'IBM', C.CYAN], ['boss3', 'APPLE', C.LGREEN], ['bosszx', 'ZX', C.YELLOW], ['boss2600', 'ATARI', C.ORANGE], ['bossc64', 'COMMODORE', C.LBLUE]];
    WB.forEach(function (w, i) {
      var cx = 32 + i * 64;
      drawSprite(w[0], cx - 24, 88 + (i % 2 ? -bob : bob));
      text(w[1], cx, 124, w[2], 1, 'center');
    });
    text('FINAL SCORE ' + pad(G.score, 6), W / 2, 142, C.WHITE, 2, 'center', true);
    text('HI ' + pad(G.hi, 6), W / 2, 160, C.YELLOW, 1, 'center');
    if (G.score >= G.hi && G.score > 0) text('NEW HI-SCORE!', W / 2, 170, C.LGREEN, 1, 'center');
    if (!G.entryDone && scoreRank(G.score)) text('TOP 10! ENTER YOUR NAME NEXT', W / 2, 184, C.CYAN, 1, 'center');
    else text('MORE LEVELS COMING SOON', W / 2, 184, C.ORANGE, 1, 'center');
    if (t > 1.5 && ((t * 2) | 0) % 2 === 0) text(usedTouch ? 'TAP TO PLAY AGAIN' : 'PRESS ENTER TO PLAY AGAIN', W / 2, 202, C.WHITE, 1, 'center');
    popups.forEach(function (p) { text(p.text, p.x, p.y, p.c, 1, 'center', true); });
    particles.forEach(function (p) { rect(p.x, p.y, p.s, p.s, p.c); });
    if (Math.random() < 0.2) explode(rnd(30, 290), rnd(20, 80), [C.YELLOW, C.ORANGE, C.WHITE, C.LGREEN, C.LBLUE, C.LRED], 10);
  }

  function renderGameOver() {
    text('GAME OVER', W / 2, 70, C.RED, 4, 'center', true);
    text('SCORE ' + pad(G.score, 6), W / 2, 112, C.WHITE, 2, 'center', true);
    text('HI ' + pad(G.hi, 6), W / 2, 134, C.YELLOW, 1, 'center');
    if (G.score >= G.hi && G.score > 0) text('NEW HI-SCORE!', W / 2, 148, C.LGREEN, 1, 'center');
    if (!G.entryDone && scoreRank(G.score)) text('TOP 10! ENTER YOUR NAME NEXT', W / 2, 160, C.CYAN, 1, 'center');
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
  canvas.setAttribute('aria-label', 'RetroRaid game canvas');
  document.documentElement.setAttribute('data-rc-game', 'ready');
})();
