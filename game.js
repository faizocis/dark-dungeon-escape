(() => {
  "use strict";

  // Opsional nanti kalau sprite sheet P1 hasil Piskel (grid 4 kolom x 3 baris PNG transparan)
  // sudah ditaruh di folder yang sama, ganti null jadi "p1_cat.png"
  const P1_SPRITE_URL = null;

  // ===================== KONSTANTA & CANVAS =====================
  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d");
  ctx.imageSmoothingEnabled = false;

  const lightCanvas = document.createElement("canvas");
  lightCanvas.width = canvas.width;
  lightCanvas.height = canvas.height;
  const lctx = lightCanvas.getContext("2d");

  const TILE = 48; // Diperbesar 1.5x dari versi awal (32 -> 48) biar jauh lebih jelas
  const COLS = 25;
  const ROWS = 15;
  const W = COLS * TILE; // 1200
  const H = ROWS * TILE; // 720

  const PLAYER_RADIUS = 14;
  const PLAYER_SPEED = 222;
  const TETHER_WARN = 278;
  const TETHER_DANGER = 355;
  const TETHER_SNAP = 440;
  const FLASH_DIST = 430;
  const FLASH_HALF_ANGLE = 0.54;
  const STUN_COOLDOWN = 3.0;

  // Legenda peta (25 kolom x 15 baris):
  // # dinding batu | T obor dinding | B tong/peti kayu | . lantai | ^ duri besi
  // K kunci | E gerbang besi | 1 spawn P1 | 2 spawn P2
  // s slime tengkorak | b kelelawar | g goblin penjaga
  const LEVELS = [
    {
      name: "1-1 • GERBANG AWAL",
      map: [
        "######T####EE####T#######",
        "#.......................#",
        "#..K...###....###...s...#",
        "#..B...#........#...B...#",
        "#..s...#...^....#...^...#",
        "#.......................#",
        "T...####...##...####....T",
        "#..........##......b....#",
        "#..^...b........^.......#",
        "#..###.....s......###...#",
        "#..B................B...#",
        "#..........1.2..........#",
        "#.......................#",
        "#..B.................B..#",
        "######T##########T#######",
      ],
    },
    {
      name: "1-2 • LORONG GELAP",
      map: [
        "######T####EE####T#######",
        "#..s...#........#...K...#",
        "#......#..^..^..#.......#",
        "#..###.#........#.###...#",
        "#....#....####....#...g.#",
        "#..b.#...s....b...#..B..#",
        "T....#####....#####.....T",
        "#..^................^...#",
        "#..####..##..##..####...#",
        "#..s..#..#....#..#..b...#",
        "#.....#..^....^..#......#",
        "#..B................B...#",
        "#..........1.2..........#",
        "#.......................#",
        "######T##########T#######",
      ],
    },
    {
      name: "1-3 • RUANG PENJAGA",
      map: [
        "######T####EE####T#######",
        "#..K..#....g.....#..b...#",
        "#.....#..^...^...#......#",
        "#..s..#...b..g...#..s...#",
        "#.......................#",
        "#..###...######...###...#",
        "T..#..B.............#...T",
        "#..#..^....b.....^..#...#",
        "#..#.............B..#...#",
        "#..###...##..##...###...#",
        "#..B.....s....s.....B...#",
        "#....^............^.....#",
        "#..........1.2..........#",
        "#.......................#",
        "######T##########T#######",
      ],
    },
  ];

  // ===================== PIXEL ART MEDIEVAL SPRITES =====================
  // P1: Anak kucing oren + helm kesatria kegedean + syal maroon compang-camping (tanpa baju zirah)
  const PAL_P1 = {
    k: "#1a1216",
    H: "#cfd9e3",
    h: "#7f8c9a",
    d: "#2f3742",
    o: "#eb8b34",
    O: "#b85514",
    c: "#f8e3be",
    p: "#f08ca0",
    w: "#ffffff",
    m: "#5e0006",
    M: "#991b24",
  };
  const SPRITE_P1 = [
    ".....kkkkkk.....",
    "...kkHHHHHHkk...",
    "..kHHhddddhhHk..",
    ".kokhdhdhdhhkok.",
    ".kpkhhhhhhhhkpk.",
    "..kdhHHHHHHhdk..",
    "..kdoOooooOodk..",
    "..kdokwoowkodk..",
    "..kdoocppcoodk..",
    "kmmkMMMMMMMMkk..",
    ".kkmmoMMMMmmok..",
    "k.kkkoooccoook..",
    "..kooOOoccoook..",
    "...kkooccoookk..",
    "....kkok..kokk..",
    "....kkk...kkk...",
  ];

  // P2: Kucing kesatria petarung + jambul merah + baju zirah + jubah merah
  const PAL_P2 = {
    k: "#1a1216",
    R: "#e03131",
    r: "#8c131b",
    H: "#cfd9e3",
    h: "#788596",
    d: "#2f3742",
    b: "#b87f4f",
    B: "#7d4f28",
    c: "#f4dfc2",
    p: "#e88a9a",
    w: "#ffffff",
    g: "#e0ad42",
  };
  const SPRITE_P2 = [
    ".....kRRRRkk....",
    "...kkRrrrrRkk...",
    "..kHHhddddhhHk..",
    ".kbkhdhdhdhhkbk.",
    ".kpkhhhhhhhhkpk.",
    "..kdhHHHHHHhdk..",
    "..kdbBbbbbBbdk..",
    "..kdbkwoowkbdk..",
    "..kdbccppccbdk..",
    "kRRkHHHHHHHHkk..",
    ".krrkHhhhhHkRk..",
    "krRkkHggggHhk...",
    ".krkbbhHHhbbk...",
    "..kkbHkkkkHbkk..",
    "....kkbk..kbkk..",
    "....kkk...kkk...",
  ];

  // Dungeon Slime + tengkorak & pedang berkarat di dalamnya
  const PAL_SLIME = {
    k: "#122114",
    G: "#40c057",
    g: "#237a37",
    L: "#8ce99a",
    w: "#f1e8d2",
    c: "#3b352f",
    y: "#c99738",
    s: "#9aa5b1",
  };
  const SPRITE_SLIME = [
    "..........kk..",
    ".........kgk..",
    "....kkkkkkyk..",
    "..kkGGGGGGsk..",
    ".kGLGGwwwGGgk.",
    "kGLGGwkckwGGgk",
    "kGGGGwwwwwGGgk",
    "kGGggGkwkGgggk",
    "kGgGGggggGGggk",
    ".kggggggggggk.",
    "..kkkkkkkkkk..",
    "..............",
  ];

  // Kelelawar dungeon (2 frame kepak sayap)
  const PAL_BAT = {
    k: "#170e1a",
    p: "#6e4073",
    r: "#ff3b3b",
    w: "#f8f0dc",
  };
  const SPRITE_BAT_0 = [
    "kk....k..k....kk",
    "kpk..kpkppk..kpk",
    "kppk.kppppk.kppk",
    ".kppkprpprpkppk.",
    "..kppppppppppk..",
    "...kppwkwwkpk...",
    "....kppppppk....",
    ".....kkkkkk.....",
  ];
  const SPRITE_BAT_1 = [
    "......k..k......",
    ".....kppppk.....",
    "....kprpprpk....",
    ".kkkkppppppkkkk.",
    "kppppppwwppppppk",
    "kppkkpwwwwpkkppk",
    ".kk..kppppk..kk.",
    "......kkkk......",
  ];

  // Goblin Guard medieval
  const PAL_GOBLIN = {
    k: "#161d13",
    g: "#5c9445",
    G: "#82ba5f",
    y: "#ffe066",
    w: "#f4edd8",
    h: "#7f8c9a",
    H: "#cfd9e3",
    b: "#6e482b",
  };
  const SPRITE_GOBLIN = [
    "..............",
    "..k........k..",
    ".kgk.kkkk.kgk.",
    "kGGkkgGGGgkGGk",
    ".kggGkyykGggk.",
    "..kkggkkggkk..",
    "...kGGwwGGk...",
    "...kggggggk...",
    "..kHhgGGghHk..",
    "..khhgGGggk...",
    "...kbbbbbbk...",
    "...kbkyykbk...",
    "...kgg..ggk...",
    "...kbb..bbk...",
    "...kkk..kkk...",
    "..............",
  ];

  // Optional loader sprite sheet Piskel untuk P1 (4 kolom x 3 baris: diam, jalan, stun)
  let p1SheetImg = null;
  let p1SheetReady = false;
  if (P1_SPRITE_URL) {
    p1SheetImg = new Image();
    p1SheetImg.onload = () => (p1SheetReady = true);
    p1SheetImg.src = P1_SPRITE_URL;
  }

  function drawPixelMatrix(matrix, pal, cx, cy, pxSize = 3, flipX = false, flashWhite = false) {
    const rows = matrix.length;
    const cols = matrix[0].length;
    ctx.save();
    ctx.translate(Math.round(cx), Math.round(cy));
    if (flipX) ctx.scale(-1, 1);
    const ox = -Math.floor((cols * pxSize) / 2);
    const oy = -Math.floor((rows * pxSize) / 2);
    for (let r = 0; r < rows; r++) {
      const line = matrix[r];
      for (let c = 0; c < cols; c++) {
        const ch = line[c];
        if (ch === ".") continue;
        const col = flashWhite ? "#fff6de" : pal[ch];
        if (!col) continue;
        ctx.fillStyle = col;
        ctx.fillRect(ox + c * pxSize, oy + r * pxSize, pxSize, pxSize);
      }
    }
    ctx.restore();
  }

  // ===================== DOM REFS =====================
  const hud = document.getElementById("hud");
  const footerBar = document.getElementById("footerBar");
  const lobbyOverlay = document.getElementById("lobbyOverlay");
  const endOverlay = document.getElementById("endOverlay");
  const waitBox = document.getElementById("waitBox");
  const roomCodeText = document.getElementById("roomCodeText");
  const roomInput = document.getElementById("roomInput");
  const lobbyStatus = document.getElementById("lobbyStatus");
  const controlsHint = document.getElementById("controlsHint");
  const rotateHint = document.getElementById("rotateHint");
  const stageShell = document.getElementById("stageShell");

  const p1HeartsEl = document.getElementById("p1Hearts");
  const p2HeartsEl = document.getElementById("p2Hearts");
  const p1Tag = document.getElementById("p1Tag");
  const p2Tag = document.getElementById("p2Tag");
  const pulseBar = document.getElementById("pulseBar");
  const killText = document.getElementById("killText");
  const stageText = document.getElementById("stageText");
  const keyStatus = document.getElementById("keyStatus");
  const timerText = document.getElementById("timerText");
  const tensionBar = document.getElementById("tensionBar");

  const endTitle = document.getElementById("endTitle");
  const endReason = document.getElementById("endReason");
  const endStats = document.getElementById("endStats");
  const waitHostMsg = document.getElementById("waitHostMsg");

  const btnLocal = document.getElementById("btnLocal");
  const btnCreate = document.getElementById("btnCreate");
  const btnJoin = document.getElementById("btnJoin");
  const btnCopy = document.getElementById("btnCopy");
  const btnCancelWait = document.getElementById("btnCancelWait");
  const btnRestart = document.getElementById("btnRestart");
  const btnBackLobby = document.getElementById("btnBackLobby");
  const btnLeave = document.getElementById("btnLeave");
  const btnMute = document.getElementById("btnMute");
  const btnFullscreen = document.getElementById("btnFullscreen");
  const btnPadToggle = document.getElementById("btnPadToggle");

  // Touch DOM
  const touchLayer = document.getElementById("touchLayer");
  const movePad = document.getElementById("movePad");
  const moveKnob = document.getElementById("moveKnob");
  const moveLabel = document.getElementById("moveLabel");
  const aimPad = document.getElementById("aimPad");
  const aimKnob = document.getElementById("aimKnob");
  const aimLabel = document.getElementById("aimLabel");
  const btnActPrimary = document.getElementById("btnActPrimary");
  const actPrimaryLabel = document.getElementById("actPrimaryLabel");
  const actPrimaryCd = document.getElementById("actPrimaryCd");
  const btnActSecondary = document.getElementById("btnActSecondary");
  const btnDualStun = document.getElementById("btnDualStun");
  const localTouchBar = document.getElementById("localTouchBar");
  const btnSwitchRole = document.getElementById("btnSwitchRole");
  const btnDualToggle = document.getElementById("btnDualToggle");

  // ===================== AUDIO SYNTH =====================
  let audioCtx = null;
  let muted = false;

  function unlockAudio() {
    try {
      if (!audioCtx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (AC) audioCtx = new AC();
      }
      if (audioCtx && audioCtx.state === "suspended") audioCtx.resume();
    } catch (_) {}
  }

  function tone(freq, endFreq, dur, type = "square", gainVal = 0.08, delay = 0) {
    if (muted || !audioCtx) return;
    try {
      const now = audioCtx.currentTime + delay;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (endFreq !== freq) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(30, endFreq), now + dur);
      }
      gain.gain.setValueAtTime(gainVal, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + dur);
    } catch (_) {}
  }

  function playSfx(name) {
    switch (name) {
      case "slash":
        tone(520, 150, 0.1, "sawtooth", 0.07);
        break;
      case "hit":
        tone(210, 90, 0.08, "square", 0.09);
        break;
      case "kill":
        tone(310, 640, 0.09, "square", 0.08);
        tone(640, 190, 0.12, "triangle", 0.07, 0.06);
        break;
      case "pulse":
        tone(420, 920, 0.13, "sine", 0.09);
        tone(880, 290, 0.2, "triangle", 0.07, 0.08);
        break;
      case "key":
        tone(523, 523, 0.09, "square", 0.08, 0);
        tone(659, 659, 0.09, "square", 0.08, 0.08);
        tone(784, 784, 0.2, "square", 0.08, 0.16);
        break;
      case "hurt":
        tone(175, 62, 0.22, "sawtooth", 0.12);
        break;
      case "warn":
        tone(720, 560, 0.07, "square", 0.045);
        break;
      case "snap":
        tone(170, 42, 0.45, "sawtooth", 0.16);
        tone(590, 75, 0.25, "square", 0.1, 0.05);
        break;
      case "stage":
        tone(440, 440, 0.1, "square", 0.08, 0);
        tone(554, 554, 0.1, "square", 0.08, 0.1);
        tone(659, 659, 0.22, "square", 0.09, 0.2);
        break;
      case "gameover":
        tone(280, 210, 0.16, "sawtooth", 0.1, 0);
        tone(200, 140, 0.18, "sawtooth", 0.1, 0.16);
        tone(130, 55, 0.4, "sawtooth", 0.11, 0.34);
        break;
      case "victory":
        tone(523, 523, 0.12, "square", 0.08, 0);
        tone(659, 659, 0.12, "square", 0.08, 0.11);
        tone(784, 784, 0.12, "square", 0.08, 0.22);
        tone(1046, 1046, 0.35, "square", 0.09, 0.34);
        break;
    }
  }

  // ===================== STATE & JARINGAN =====================
  let role = "local"; // "local" | "host" | "client"
  let peer = null;
  let conn = null;
  let netTick = 0;
  let pendingSfx = [];
  let warnBeepCd = 0;
  let localLoadedStage = -1;
  let lastEndShown = "";

  const isTouchDevice =
    window.matchMedia("(pointer: coarse)").matches ||
    "ontouchstart" in window ||
    navigator.maxTouchPoints > 0;

  let showTouchControls = isTouchDevice;
  let localActiveHero = "p1"; // mode HP lokal 1 stick
  let localDualPad = false; // mode tablet 2 stick

  // State Joystick Virtual
  const moveJoy = { id: null, x: 0, y: 0, active: false };
  const aimJoy = { id: null, x: 0, y: 0, active: false };

  // Keyboard & Mouse
  const keys = new Set();
  const mouse = { x: W / 2, y: H / 2, active: false };
  const clientInput = { up: false, down: false, left: false, right: false, mx: 0, my: 0, attack: false, aimAngle: null };
  const remoteP2Input = { up: false, down: false, left: false, right: false, mx: 0, my: 0, attack: false, aimAngle: null };

  // Data peta
  let grid = [];
  let torches = [];
  let spikes = [];
  let barrels = [];
  let banners = [];

  const state = {
    status: "lobby", // lobby | playing | stageclear | gameover | victory
    stage: 0,
    time: 0,
    kills: 0,
    failReason: "",
    hasKey: false,
    tension: 0,
    spikePhase: 0,
    shake: 0,
    stageClearTimer: 0,
    keyPos: { x: 0, y: 0 },
    exitPos: { x: W / 2, y: 24 },
    p1: createPlayer(0, 0, -Math.PI / 2),
    p2: createPlayer(0, 0, -Math.PI / 2),
    enemies: [],
    slashes: [],
    stunWaves: [],
    particles: [],
  };

  function createPlayer(x, y, angle) {
    return {
      x,
      y,
      angle,
      hp: 3,
      maxHp: 3,
      inv: 0,
      pulseTimer: 0,
      pulseCd: 0,
      atkCd: 0,
      walkAnim: 0,
      moving: false,
    };
  }

  function queueSfx(name) {
    playSfx(name);
    if (role === "host") pendingSfx.push(name);
  }

  // ===================== PARSER PETA =====================
  function buildMapOnly(stageIdx) {
    const level = LEVELS[stageIdx];
    grid = [];
    torches = [];
    spikes = [];
    barrels = [];
    banners = [];

    let p1Spawn = { x: W / 2 - 36, y: H - 144 };
    let p2Spawn = { x: W / 2 + 36, y: H - 144 };
    let keySpawn = { x: W / 2, y: 144 };
    const exitCols = [];
    const enemySpawns = [];

    for (let r = 0; r < ROWS; r++) {
      const row = [];
      const line = level.map[r];
      for (let c = 0; c < COLS; c++) {
        const ch = line[c] || "#";
        const cx = c * TILE + TILE / 2;
        const cy = r * TILE + TILE / 2;
        if (ch === "#") {
          row.push("#");
          // Tambahkan panji maroon medieval di dinding baris atas tertentu
          if (r === 0 && (c === 3 || c === 9 || c === 15 || c === 21)) {
            banners.push({ c, r, x: cx, y: cy });
          }
        } else if (ch === "T") {
          row.push("#");
          torches.push({ x: cx, y: cy, c, r });
        } else if (ch === "B") {
          row.push("B");
          barrels.push({ c, r, x: cx, y: cy });
        } else if (ch === "E") {
          row.push("E");
          exitCols.push(cx);
        } else if (ch === "^") {
          row.push(".");
          spikes.push({ c, r, x: cx, y: cy });
        } else {
          row.push(".");
          if (ch === "1") p1Spawn = { x: cx, y: cy };
          else if (ch === "2") p2Spawn = { x: cx, y: cy };
          else if (ch === "K") keySpawn = { x: cx, y: cy };
          else if (ch === "s") enemySpawns.push({ type: "slime", x: cx, y: cy });
          else if (ch === "b") enemySpawns.push({ type: "bat", x: cx, y: cy });
          else if (ch === "g") enemySpawns.push({ type: "goblin", x: cx, y: cy });
        }
      }
      grid.push(row);
    }

    const exitX = exitCols.length ? exitCols.reduce((a, b) => a + b, 0) / exitCols.length : W / 2;
    localLoadedStage = stageIdx;
    return { p1Spawn, p2Spawn, keySpawn, exitPos: { x: exitX, y: TILE * 0.52 }, enemySpawns };
  }

  function loadStage(stageIdx, fullReset = false) {
    const info = buildMapOnly(stageIdx);
    state.stage = stageIdx;
    state.hasKey = false;
    state.tension = 0;
    state.spikePhase = 0;
    state.shake = 0;
    state.stageClearTimer = 0;
    state.keyPos = info.keySpawn;
    state.exitPos = info.exitPos;
    state.slashes = [];
    state.stunWaves = [];
    state.particles = [];

    const prevP1Hp = fullReset ? 3 : Math.min(3, state.p1.hp + 1);
    const prevP2Hp = fullReset ? 3 : Math.min(3, state.p2.hp + 1);

    state.p1 = createPlayer(info.p1Spawn.x, info.p1Spawn.y, -Math.PI / 2);
    state.p2 = createPlayer(info.p2Spawn.x, info.p2Spawn.y, -Math.PI / 2);
    state.p1.hp = prevP1Hp;
    state.p2.hp = prevP2Hp;

    state.enemies = info.enemySpawns.map((s) => {
      const cfg =
        s.type === "goblin"
          ? { hp: 3, speed: 98, r: 17 }
          : s.type === "bat"
          ? { hp: 1, speed: 132, r: 15 }
          : { hp: 2, speed: 78, r: 16 };
      return {
        x: s.x,
        y: s.y,
        type: s.type,
        hp: cfg.hp,
        maxHp: cfg.hp,
        speed: cfg.speed,
        r: cfg.r,
        stun: 0,
        hit: 0,
        dir: Math.random() * Math.PI * 2,
        wanderTimer: 0.6 + Math.random() * 1.4,
      };
    });

    if (fullReset) {
      state.time = 0;
      state.kills = 0;
      state.failReason = "";
    }
    state.status = "playing";
    lastEndShown = "";
    endOverlay.classList.add("hidden");
  }

  function syncTouchUI() {
    const active = state.status !== "lobby" && showTouchControls;
    touchLayer.classList.toggle("hidden", !active);
    touchLayer.setAttribute("aria-hidden", String(!active));

    const portraitMobile = window.innerWidth <= 720 && window.innerHeight > window.innerWidth;
    rotateHint.classList.toggle("hidden", !(state.status !== "lobby" && isTouchDevice && portraitMobile));

    if (!active) return;

    if (role === "local") {
      localTouchBar.classList.remove("hidden");
      if (localDualPad) {
        moveLabel.textContent = "P1 LENTERA";
        aimLabel.textContent = "P2 PEDANG";
        aimPad.classList.remove("hidden");
        btnDualStun.classList.remove("hidden");
        btnActPrimary.classList.remove("stun-style");
        actPrimaryLabel.textContent = "⚔ TEBAS";
        btnActSecondary.classList.add("hidden");
        btnSwitchRole.classList.add("hidden");
        btnDualToggle.textContent = "2 STICK";
      } else {
        moveLabel.textContent = localActiveHero === "p1" ? "P1 GERAK" : "P2 GERAK";
        aimLabel.textContent = localActiveHero === "p1" ? "ARAH LENTERA" : "ARAH PEDANG";
        aimPad.classList.remove("hidden");
        btnDualStun.classList.add("hidden");
        btnActPrimary.classList.add("stun-style");
        actPrimaryLabel.textContent = "⚡ STUN";
        btnActSecondary.classList.remove("hidden");
        btnSwitchRole.classList.remove("hidden");
        btnSwitchRole.textContent = localActiveHero === "p1" ? "⇄ P1" : "⇄ P2";
        btnDualToggle.textContent = "1 STICK";
      }
    } else if (role === "host") {
      localTouchBar.classList.add("hidden");
      btnDualStun.classList.add("hidden");
      btnActSecondary.classList.add("hidden");
      aimPad.classList.remove("hidden");
      moveLabel.textContent = "GERAK P1";
      aimLabel.textContent = "ARAH LENTERA";
      btnActPrimary.classList.add("stun-style");
      actPrimaryLabel.textContent = "⚡ STUN";
    } else {
      localTouchBar.classList.add("hidden");
      btnDualStun.classList.add("hidden");
      btnActSecondary.classList.add("hidden");
      aimPad.classList.remove("hidden");
      moveLabel.textContent = "GERAK P2";
      aimLabel.textContent = "ARAH PEDANG";
      btnActPrimary.classList.remove("stun-style");
      actPrimaryLabel.textContent = "⚔ TEBAS";
    }
  }

  function startGameSession() {
    unlockAudio();
    document.body.classList.add("playing");
    lobbyOverlay.classList.add("hidden");
    waitBox.classList.add("hidden");
    hud.classList.remove("hidden");
    footerBar.classList.remove("hidden");

    if (role === "local") {
      p1Tag.classList.add("hidden");
      p2Tag.classList.add("hidden");
      controlsHint.textContent = "P1: WASD + Mouse + Spasi (Stun)   |   P2: Panah + Enter / Shift (Tebas)";
      loadStage(0, true);
    } else if (role === "host") {
      p1Tag.classList.remove("hidden");
      p2Tag.classList.add("hidden");
      controlsHint.textContent = "KAMU P1 (LENTERA): WASD / Joystick • Mouse / Aim • Spasi / ⚡ = Stun (0 DMG)";
      loadStage(0, true);
      sendSnapshot();
    } else {
      p1Tag.classList.add("hidden");
      p2Tag.classList.remove("hidden");
      controlsHint.textContent = "KAMU P2 (PEDANG): WASD / Joystick • Spasi / Enter / ⚔ = Tebas";
      buildMapOnly(0);
      state.status = "playing";
      lastEndShown = "";
      endOverlay.classList.add("hidden");
    }
    syncTouchUI();
  }

  // ===================== COLLISION & RAYCAST =====================
  function isSolidTile(c, r, forLight = false) {
    if (c < 0 || r < 0 || c >= COLS || r >= ROWS) return true;
    const t = grid[r][c];
    if (t === "#") return true;
    if (t === "B") return !forLight; // Cahaya lentera masih bisa melewati atas tong kayu!
    if (t === "E") return !state.hasKey;
    return false;
  }

  function overlapsWall(x, y, radius) {
    const minC = Math.floor((x - radius) / TILE);
    const maxC = Math.floor((x + radius) / TILE);
    const minR = Math.floor((y - radius) / TILE);
    const maxR = Math.floor((y + radius) / TILE);
    for (let r = minR; r <= maxR; r++) {
      for (let c = minC; c <= maxC; c++) {
        if (isSolidTile(c, r)) return true;
      }
    }
    return false;
  }

  function moveCircle(ent, dx, dy, radius) {
    const nx = ent.x + dx;
    if (!overlapsWall(nx, ent.y, radius)) ent.x = nx;
    const ny = ent.y + dy;
    if (!overlapsWall(ent.x, ny, radius)) ent.y = ny;
  }

  function castLightRay(ox, oy, angle, maxDist) {
    const step = 8;
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    for (let d = 12; d <= maxDist; d += step) {
      const px = ox + cos * d;
      const py = oy + sin * d;
      const c = Math.floor(px / TILE);
      const r = Math.floor(py / TILE);
      if (isSolidTile(c, r, true)) {
        return { x: ox + cos * (d + 10), y: oy + sin * (d + 10) };
      }
    }
    return { x: ox + cos * maxDist, y: oy + sin * maxDist };
  }

  function normAngle(a) {
    while (a > Math.PI) a -= Math.PI * 2;
    while (a < -Math.PI) a += Math.PI * 2;
    return a;
  }

  function isLitByP1(x, y) {
    const dx = x - state.p1.x;
    const dy = y - state.p1.y;
    const d = Math.hypot(dx, dy);
    if (d < 105) return true;
    if (d > FLASH_DIST) return false;
    const ang = Math.atan2(dy, dx);
    if (Math.abs(normAngle(ang - state.p1.angle)) > FLASH_HALF_ANGLE) return false;
    const steps = Math.floor(d / 20);
    for (let i = 1; i < steps; i++) {
      const t = i / steps;
      const c = Math.floor((state.p1.x + dx * t) / TILE);
      const r = Math.floor((state.p1.y + dy * t) / TILE);
      if (isSolidTile(c, r, true)) return false;
    }
    return true;
  }

  // ===================== PARTIKEL & SKILL =====================
  function spawnParticles(x, y, color, count = 8, speed = 135) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = (0.35 + Math.random() * 0.75) * speed;
      state.particles.push({
        x,
        y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp,
        life: 0.25 + Math.random() * 0.25,
        maxLife: 0.5,
        color,
        size: 3 + Math.floor(Math.random() * 4),
      });
    }
    if (state.particles.length > 90) state.particles.splice(0, state.particles.length - 90);
  }

  function damagePlayer(player, label, srcX, srcY) {
    if (player.inv > 0 || state.status !== "playing") return;
    player.hp = Math.max(0, player.hp - 1);
    player.inv = 1.2;
    state.shake = Math.max(state.shake, 11);
    const dx = player.x - srcX;
    const dy = player.y - srcY;
    const len = Math.hypot(dx, dy) || 1;
    moveCircle(player, (dx / len) * 26, (dy / len) * 26, PLAYER_RADIUS);
    spawnParticles(player.x, player.y, "#e03131", 12, 160);
    queueSfx("hurt");

    if (player.hp <= 0) {
      triggerGameOver(`${label} GUGUR! SATU MATI = KALAH BARENG!`);
    }
  }

  function triggerGameOver(reason) {
    state.status = "gameover";
    state.failReason = reason;
    state.shake = 16;
    queueSfx("gameover");
    if (role === "host") sendSnapshot();
  }

  // Skill P1: STUN sekitar + kerucut lentera, 0 DAMAGE sesuai konsep
  function triggerP1Pulse() {
    if (state.status !== "playing" || state.p1.pulseCd > 0) return;
    state.p1.pulseCd = STUN_COOLDOWN;
    state.p1.pulseTimer = 0.42;
    state.stunWaves.push({ x: state.p1.x, y: state.p1.y, life: 0.4, maxLife: 0.4 });
    state.shake = Math.max(state.shake, 6);
    queueSfx("pulse");
    spawnParticles(state.p1.x, state.p1.y, "#ffd966", 12, 140);
    spawnParticles(state.p1.x, state.p1.y, "#48d6eb", 8, 120);

    for (const e of state.enemies) {
      const dx = e.x - state.p1.x;
      const dy = e.y - state.p1.y;
      const d = Math.hypot(dx, dy);
      const inCone = d <= FLASH_DIST + 16 && Math.abs(normAngle(Math.atan2(dy, dx) - state.p1.angle)) <= 0.65;
      if (d <= 150 || inCone) {
        e.stun = 2.2;
        const len = d || 1;
        moveCircle(e, (dx / len) * 16, (dy / len) * 16, e.r);
        spawnParticles(e.x, e.y, "#ffe066", 6, 95);
      }
    }
  }

  // Skill P2: Tebasan Pedang Kesatria
  function triggerP2Attack() {
    if (state.status !== "playing" || state.p2.atkCd > 0) return;
    const p2 = state.p2;
    p2.atkCd = 0.34;
    state.slashes.push({ x: p2.x, y: p2.y, angle: p2.angle, life: 0.2 });
    queueSfx("slash");

    for (let i = state.enemies.length - 1; i >= 0; i--) {
      const e = state.enemies[i];
      const dx = e.x - p2.x;
      const dy = e.y - p2.y;
      const d = Math.hypot(dx, dy);
      if (d <= 92 + e.r) {
        const angDiff = Math.abs(normAngle(Math.atan2(dy, dx) - p2.angle));
        if (angDiff <= 1.2 || d < 36) {
          e.hp -= 1;
          e.hit = 0.14;
          const len = d || 1;
          moveCircle(e, (dx / len) * 28, (dy / len) * 28, e.r);
          spawnParticles(e.x, e.y, "#ffd43b", 9, 140);
          state.shake = Math.max(state.shake, 5);
          if (e.hp <= 0) {
            spawnParticles(e.x, e.y, e.type === "slime" ? "#40c057" : "#ff6b6b", 15, 190);
            state.enemies.splice(i, 1);
            state.kills += 1;
            queueSfx("kill");
          } else {
            queueSfx("hit");
          }
        }
      }
    }
  }

  // ===================== UPDATE SIMULASI =====================
  function combineInput(up, down, left, right, jx = 0, jy = 0) {
    let x = (right ? 1 : 0) - (left ? 1 : 0) + jx;
    let y = (down ? 1 : 0) - (up ? 1 : 0) + jy;
    const l = Math.hypot(x, y);
    if (l > 1) {
      x /= l;
      y /= l;
    }
    return { x, y, moving: l > 0.12 };
  }

  function updateSimulation(dt) {
    state.shake = Math.max(0, state.shake - dt * 32);

    for (let i = state.particles.length - 1; i >= 0; i--) {
      const p = state.particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= 0.91;
      p.vy *= 0.91;
      p.life -= dt;
      if (p.life <= 0) state.particles.splice(i, 1);
    }
    for (let i = state.slashes.length - 1; i >= 0; i--) {
      state.slashes[i].life -= dt;
      if (state.slashes[i].life <= 0) state.slashes.splice(i, 1);
    }
    for (let i = state.stunWaves.length - 1; i >= 0; i--) {
      state.stunWaves[i].life -= dt;
      if (state.stunWaves[i].life <= 0) state.stunWaves.splice(i, 1);
    }

    if (state.status === "stageclear") {
      state.stageClearTimer -= dt;
      if (state.stageClearTimer <= 0) {
        if (state.stage + 1 < LEVELS.length) {
          loadStage(state.stage + 1, false);
        } else {
          state.status = "victory";
          queueSfx("victory");
        }
      }
      return;
    }

    if (state.status !== "playing") return;

    state.time += dt;
    state.spikePhase = (state.spikePhase + dt) % 4.0;
    const spikesActive = state.spikePhase >= 3.0;

    // Input P1
    const p1 = state.p1;
    p1.inv = Math.max(0, p1.inv - dt);
    p1.pulseCd = Math.max(0, p1.pulseCd - dt);
    p1.pulseTimer = Math.max(0, p1.pulseTimer - dt);

    const p1JoyX =
      role === "host" || (role === "local" && (localDualPad || localActiveHero === "p1"))
        ? moveJoy.x
        : 0;
    const p1JoyY =
      role === "host" || (role === "local" && (localDualPad || localActiveHero === "p1"))
        ? moveJoy.y
        : 0;

    const p1Up = keys.has("KeyW") || (role === "host" && keys.has("ArrowUp"));
    const p1Down = keys.has("KeyS") || (role === "host" && keys.has("ArrowDown"));
    const p1Left = keys.has("KeyA") || (role === "host" && keys.has("ArrowLeft"));
    const p1Right = keys.has("KeyD") || (role === "host" && keys.has("ArrowRight"));

    const a1 = combineInput(p1Up, p1Down, p1Left, p1Right, p1JoyX, p1JoyY);
    p1.moving = a1.moving;
    if (a1.moving) {
      moveCircle(p1, a1.x * PLAYER_SPEED * dt, a1.y * PLAYER_SPEED * dt, PLAYER_RADIUS);
      p1.walkAnim += dt * 11;
    }

    // Arah lentera P1 (Aim Stick > Mouse > Arah Jalan)
    if ((role === "host" || (role === "local" && !localDualPad && localActiveHero === "p1")) && aimJoy.active) {
      p1.angle = Math.atan2(aimJoy.y, aimJoy.x);
    } else if (mouse.active && !showTouchControls) {
      p1.angle = Math.atan2(mouse.y - p1.y, mouse.x - p1.x);
    } else if (a1.moving) {
      p1.angle = Math.atan2(a1.y, a1.x);
    }

    // Input P2
    const p2 = state.p2;
    p2.inv = Math.max(0, p2.inv - dt);
    p2.atkCd = Math.max(0, p2.atkCd - dt);

    let a2;
    if (role === "local") {
      const p2Jx = localDualPad ? aimJoy.x : localActiveHero === "p2" ? moveJoy.x : 0;
      const p2Jy = localDualPad ? aimJoy.y : localActiveHero === "p2" ? moveJoy.y : 0;
      a2 = combineInput(
        keys.has("ArrowUp"),
        keys.has("ArrowDown"),
        keys.has("ArrowLeft"),
        keys.has("ArrowRight"),
        p2Jx,
        p2Jy
      );
      if (!localDualPad && localActiveHero === "p2" && aimJoy.active) {
        p2.angle = Math.atan2(aimJoy.y, aimJoy.x);
      } else if (a2.moving) {
        p2.angle = Math.atan2(a2.y, a2.x);
      }
    } else {
      a2 = combineInput(
        remoteP2Input.up,
        remoteP2Input.down,
        remoteP2Input.left,
        remoteP2Input.right,
        remoteP2Input.mx,
        remoteP2Input.my
      );
      if (remoteP2Input.aimAngle !== null && Number.isFinite(remoteP2Input.aimAngle)) {
        p2.angle = remoteP2Input.aimAngle;
      } else if (a2.moving) {
        p2.angle = Math.atan2(a2.y, a2.x);
      }
      if (remoteP2Input.attack) {
        triggerP2Attack();
        remoteP2Input.attack = false;
      }
    }
    p2.moving = a2.moving;
    if (a2.moving) {
      moveCircle(p2, a2.x * PLAYER_SPEED * dt, a2.y * PLAYER_SPEED * dt, PLAYER_RADIUS);
      p2.walkAnim += dt * 11;
    }

    // Cek Tegangan Kabel Sihir
    const tetherDist = Math.hypot(p2.x - p1.x, p2.y - p1.y);
    if (tetherDist >= TETHER_SNAP) {
      spawnParticles((p1.x + p2.x) / 2, (p1.y + p2.y) / 2, "#48d6eb", 26, 260);
      spawnParticles((p1.x + p2.x) / 2, (p1.y + p2.y) / 2, "#e03131", 20, 230);
      queueSfx("snap");
      triggerGameOver("KABEL SIHIR PUTUS! TERLALU JAUH!");
      return;
    } else if (tetherDist >= TETHER_DANGER) {
      state.tension = Math.min(1, state.tension + dt * 0.92);
      warnBeepCd -= dt;
      if (warnBeepCd <= 0) {
        warnBeepCd = 0.28;
        queueSfx("warn");
        spawnParticles((p1.x + p2.x) / 2, (p1.y + p2.y) / 2, "#ffd43b", 4, 120);
      }
      if (state.tension >= 1) {
        spawnParticles((p1.x + p2.x) / 2, (p1.y + p2.y) / 2, "#e03131", 28, 280);
        queueSfx("snap");
        triggerGameOver("KABEL OVERLOAD & MELEDAK!");
        return;
      }
    } else if (tetherDist >= TETHER_WARN) {
      state.tension = Math.max(0.05, state.tension - dt * 0.2);
      warnBeepCd -= dt;
      if (warnBeepCd <= 0) {
        warnBeepCd = 0.62;
        queueSfx("warn");
      }
    } else {
      state.tension = Math.max(0, state.tension - dt * 0.78);
    }

    // Duri besi
    if (spikesActive) {
      for (const sp of spikes) {
        if (Math.hypot(p1.x - sp.x, p1.y - sp.y) < 22) damagePlayer(p1, "P1", sp.x, sp.y);
        if (Math.hypot(p2.x - sp.x, p2.y - sp.y) < 22) damagePlayer(p2, "P2", sp.x, sp.y);
      }
    }

    // Ambil Kunci Emas
    if (!state.hasKey) {
      const k = state.keyPos;
      if (Math.hypot(p1.x - k.x, p1.y - k.y) < 34 || Math.hypot(p2.x - k.x, p2.y - k.y) < 34) {
        state.hasKey = true;
        spawnParticles(k.x, k.y, "#ffe066", 20, 175);
        queueSfx("key");
      }
    }

    // Gerbang Keluar (Keduanya harus sampai!)
    if (state.hasKey) {
      const gx = state.exitPos.x;
      const gy = state.exitPos.y + 38;
      if (Math.hypot(p1.x - gx, p1.y - gy) < 76 && Math.hypot(p2.x - gx, p2.y - gy) < 76) {
        state.status = "stageclear";
        state.stageClearTimer = 1.6;
        spawnParticles(gx, gy, "#38c172", 26, 200);
        queueSfx("stage");
        return;
      }
    }

    // AI Monster
    for (const e of state.enemies) {
      e.hit = Math.max(0, e.hit - dt);
      if (e.stun > 0) {
        e.stun = Math.max(0, e.stun - dt);
        continue;
      }

      const d1 = Math.hypot(p1.x - e.x, p1.y - e.y);
      const d2 = Math.hypot(p2.x - e.x, p2.y - e.y);
      const target = d1 <= d2 ? p1 : p2;
      const dist = Math.min(d1, d2);
      const aggro = e.type === "bat" ? 360 : e.type === "goblin" ? 305 : 265;
      const lit = isLitByP1(e.x, e.y);

      if (dist < aggro || lit) {
        const ang = Math.atan2(target.y - e.y, target.x - e.x);
        const spdMult = e.type === "goblin" && lit ? 1.06 : 1;
        moveCircle(e, Math.cos(ang) * e.speed * spdMult * dt, Math.sin(ang) * e.speed * spdMult * dt, e.r);
        e.dir = ang;
      } else {
        e.wanderTimer -= dt;
        if (e.wanderTimer <= 0) {
          e.wanderTimer = 1.0 + Math.random() * 1.8;
          e.dir = Math.random() * Math.PI * 2;
        }
        moveCircle(e, Math.cos(e.dir) * e.speed * 0.35 * dt, Math.sin(e.dir) * e.speed * 0.35 * dt, e.r);
      }

      if (Math.hypot(e.x - p1.x, e.y - p1.y) < e.r + PLAYER_RADIUS - 2) {
        damagePlayer(p1, "P1", e.x, e.y);
      }
      if (Math.hypot(e.x - p2.x, e.y - p2.y) < e.r + PLAYER_RADIUS - 2) {
        damagePlayer(p2, "P2", e.x, e.y);
      }
    }
  }

  // ===================== RENDER MEDIEVAL DUNGEON =====================
  function drawTileMap() {
    const spikeWarn = state.spikePhase >= 2.2 && state.spikePhase < 3.0;
    const spikeOut = state.spikePhase >= 3.0;

    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const x = c * TILE;
        const y = r * TILE;
        const t = grid[r][c];
        const seed = (r * 31 + c * 17) % 13;

        if (t === "#") {
          // Batu kastil gelap bertekstur
          ctx.fillStyle = (r + c) % 2 === 0 ? "#383037" : "#312930";
          ctx.fillRect(x, y, TILE, TILE);
          // Highlight tepi atas bata
          ctx.fillStyle = "#52464f";
          ctx.fillRect(x + 2, y + 2, TILE - 4, 8);
          ctx.fillRect(x + 2, y + 24, 20, 6);
          ctx.fillRect(x + 26, y + 24, 20, 6);
          // Celah adukan semen
          ctx.fillStyle = "#1b151a";
          ctx.fillRect(x, y + 21, TILE, 3);
          ctx.fillRect(x + 22, y, 3, 21);
          ctx.fillRect(x + 11, y + 24, 3, 24);
          ctx.fillRect(x + 35, y + 24, 3, 24);
          // Lumut hijau tipis di sudut tertentu
          if (seed === 1 || seed === 7) {
            ctx.fillStyle = "#3f5f3a";
            ctx.fillRect(x + 4, y + 18, 9, 4);
            ctx.fillRect(x + 6, y + 22, 5, 3);
          }
          // Bayangan dinding bawah
          if (r + 1 < ROWS && grid[r + 1][c] !== "#") {
            ctx.fillStyle = "#110d12";
            ctx.fillRect(x, y + TILE - 7, TILE, 7);
          }
        } else if (t === "E") {
          // Gerbang besi melengkung medieval
          ctx.fillStyle = "#2b2226";
          ctx.fillRect(x, y, TILE, TILE);
          if (state.hasKey) {
            const pulse = 0.72 + 0.28 * Math.sin(performance.now() * 0.008);
            ctx.fillStyle = `rgba(56, 193, 114, ${pulse})`;
            ctx.fillRect(x + 2, y + 4, TILE - 4, TILE - 4);
            ctx.fillStyle = "#154f2f";
            ctx.fillRect(x + 7, y + 9, TILE - 14, TILE - 9);
            ctx.fillStyle = "#9effcd";
            ctx.fillRect(x + 14, y + 14, TILE - 28, TILE - 18);
          } else {
            ctx.fillStyle = "#4d141a";
            ctx.fillRect(x, y + 4, TILE, TILE - 4);
            // Jeruji besi portcullis
            ctx.fillStyle = "#827f8c";
            for (let bx = 6; bx < TILE; bx += 11) {
              ctx.fillRect(x + bx, y + 2, 5, TILE - 4);
            }
            ctx.fillStyle = "#b0a9b8";
            ctx.fillRect(x, y + 18, TILE, 5);
            ctx.fillRect(x, y + 34, TILE, 5);
            // Segel gembok emas
            ctx.fillStyle = "#d4a346";
            ctx.fillRect(x + 18, y + 16, 12, 12);
            ctx.fillStyle = "#1e120a";
            ctx.fillRect(x + 22, y + 20, 4, 5);
          }
        } else {
          // Lantai batu flagship medieval
          ctx.fillStyle = (r + c) % 2 === 0 ? "#292329" : "#241f24";
          ctx.fillRect(x, y, TILE, TILE);
          // Garis pinggir ubin batu
          ctx.fillStyle = "#1b161b";
          ctx.fillRect(x, y + TILE - 2, TILE, 2);
          ctx.fillRect(x + TILE - 2, y, 2, TILE);
          // Detail retakan & debu kecil
          if (seed === 2 || seed === 9) {
            ctx.fillStyle = "#1a1419";
            ctx.fillRect(x + 10, y + 14, 12, 2);
            ctx.fillRect(x + 20, y + 16, 2, 8);
          } else if (seed === 4) {
            ctx.fillStyle = "#352e34";
            ctx.fillRect(x + 6, y + 6, 8, 3);
            ctx.fillRect(x + 28, y + 30, 6, 3);
          } else if (seed === 11) {
            // Jeruji saluran got kecil kosmetik
            ctx.fillStyle = "#141015";
            ctx.fillRect(x + 12, y + 12, 24, 24);
            ctx.fillStyle = "#483e45";
            ctx.fillRect(x + 16, y + 12, 3, 24);
            ctx.fillRect(x + 23, y + 12, 3, 24);
            ctx.fillRect(x + 30, y + 12, 3, 24);
          }
        }
      }
    }

    // Panji Maroon Medieval di dinding atas
    for (const bn of banners) {
      const x = bn.x - 10;
      const y = bn.y - 8;
      ctx.fillStyle = "#d4a346";
      ctx.fillRect(x - 3, y, 26, 4);
      ctx.fillStyle = "#5e0006";
      ctx.fillRect(x, y + 4, 20, 26);
      ctx.fillStyle = "#9e1b24";
      ctx.fillRect(x + 3, y + 4, 14, 20);
      // Ekor panji terbelah
      ctx.fillStyle = "#5e0006";
      ctx.fillRect(x, y + 30, 7, 5);
      ctx.fillRect(x + 13, y + 30, 7, 5);
      ctx.fillStyle = "#e0b354";
      ctx.fillRect(x + 8, y + 10, 4, 12);
      ctx.fillRect(x + 5, y + 14, 10, 3);
    }

    // Tong kayu medieval (solid obstacle)
    for (const br of barrels) {
      const x = br.c * TILE;
      const y = br.r * TILE;
      ctx.fillStyle = "rgba(0,0,0,0.45)";
      ctx.beginPath();
      ctx.ellipse(br.x, br.y + 16, 17, 7, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#1b120d";
      ctx.fillRect(x + 8, y + 6, 32, 36);
      ctx.fillStyle = "#7a4a24";
      ctx.fillRect(x + 11, y + 9, 26, 30);
      ctx.fillStyle = "#9c6334";
      ctx.fillRect(x + 14, y + 9, 8, 30);
      ctx.fillStyle = "#4d3f3c";
      ctx.fillRect(x + 10, y + 15, 28, 4);
      ctx.fillRect(x + 10, y + 29, 28, 4);
      ctx.fillStyle = "#c49d56";
      ctx.fillRect(x + 16, y + 15, 3, 4);
      ctx.fillRect(x + 29, y + 29, 3, 4);
    }

    // Duri besi berkala
    for (const sp of spikes) {
      const sx = sp.c * TILE;
      const sy = sp.r * TILE;
      ctx.fillStyle = "#151116";
      ctx.fillRect(sx + 6, sy + 6, TILE - 12, TILE - 12);
      ctx.strokeStyle = "#4a3e44";
      ctx.lineWidth = 2;
      ctx.strokeRect(sx + 7, sy + 7, TILE - 14, TILE - 14);
      if (spikeOut) {
        const pts = [
          [sx + 13, sy + 35],
          [sx + 24, sy + 35],
          [sx + 35, sy + 35],
          [sx + 18, sy + 20],
          [sx + 30, sy + 20],
        ];
        for (const [px, py] of pts) {
          ctx.fillStyle = "#d9e2ec";
          ctx.beginPath();
          ctx.moveTo(px - 5, py);
          ctx.lineTo(px, py - 14);
          ctx.lineTo(px + 5, py);
          ctx.fill();
          ctx.fillStyle = "#c92a2a";
          ctx.fillRect(px - 1, py - 14, 2, 5);
        }
      } else if (spikeWarn) {
        ctx.fillStyle = Math.floor(performance.now() / 100) % 2 === 0 ? "#e6a73c" : "#6e460d";
        ctx.fillRect(sx + 12, sy + 12, TILE - 24, TILE - 24);
      } else {
        ctx.fillStyle = "#3f3840";
        ctx.fillRect(sx + 12, sy + 15, 6, 6);
        ctx.fillRect(sx + 30, sy + 15, 6, 6);
        ctx.fillRect(sx + 21, sy + 27, 6, 6);
      }
    }

    // Obor Dinding Medieval
    const fl = Math.sin(performance.now() * 0.013);
    for (const t of torches) {
      ctx.fillStyle = "#3d3336";
      ctx.fillRect(t.x - 5, t.y - 2, 10, 14);
      ctx.fillStyle = "#6e4522";
      ctx.fillRect(t.x - 3, t.y - 4, 6, 12);
      ctx.fillStyle = "#ff7b1c";
      ctx.fillRect(t.x - 6, t.y - 14 + fl * 1.5, 12, 12);
      ctx.fillStyle = "#ffd966";
      ctx.fillRect(t.x - 3, t.y - 11 + fl * 1.5, 6, 7);
    }
  }

  function drawKey() {
    if (state.hasKey) return;
    const bob = Math.sin(performance.now() * 0.006) * 4;
    const x = state.keyPos.x;
    const y = state.keyPos.y + bob;

    // Pedestal batu kecil di bawah kunci
    ctx.fillStyle = "#483f44";
    ctx.fillRect(state.keyPos.x - 14, state.keyPos.y + 10, 28, 10);
    ctx.fillStyle = "#695d62";
    ctx.fillRect(state.keyPos.x - 11, state.keyPos.y + 10, 22, 4);

    ctx.fillStyle = "rgba(255, 217, 102, 0.25)";
    ctx.beginPath();
    ctx.arc(x, y, 22, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#291a08";
    ctx.fillRect(x - 9, y - 14, 18, 18);
    ctx.fillStyle = "#f2c14e";
    ctx.fillRect(x - 7, y - 12, 14, 14);
    ctx.fillStyle = "#54380c";
    ctx.fillRect(x - 3, y - 8, 6, 6);
    ctx.fillStyle = "#f2c14e";
    ctx.fillRect(x - 3, y + 2, 6, 15);
    ctx.fillRect(x + 3, y + 8, 7, 3);
    ctx.fillRect(x + 3, y + 13, 5, 3);
  }

  function drawEnemies() {
    const t = performance.now() * 0.008;
    for (const e of state.enemies) {
      const flash = e.hit > 0;
      const stunned = e.stun > 0;
      const flip = Math.cos(e.dir) < 0;

      // Bayangan
      ctx.fillStyle = "rgba(0,0,0,0.48)";
      ctx.beginPath();
      ctx.ellipse(e.x, e.y + 16, e.r, 6, 0, 0, Math.PI * 2);
      ctx.fill();

      if (e.type === "slime") {
        const bounce = Math.abs(Math.sin(t + e.x * 0.05)) * 4;
        drawPixelMatrix(SPRITE_SLIME, PAL_SLIME, e.x, e.y - bounce, 3, flip, flash);
      } else if (e.type === "bat") {
        const flapIdx = Math.floor(t * 2 + e.y * 0.1) % 2;
        const bob = Math.sin(t * 2 + e.x) * 4;
        drawPixelMatrix(flapIdx === 0 ? SPRITE_BAT_0 : SPRITE_BAT_1, PAL_BAT, e.x, e.y - 4 + bob, 3, flip, flash);
      } else {
        const step = Math.sin(t * 1.4 + e.x) * 2;
        drawPixelMatrix(SPRITE_GOBLIN, PAL_GOBLIN, e.x, e.y - 2 + step, 3, flip, flash);
        // Morningstar (gada berduri) di tangan goblin
        const mx = e.x + (flip ? -22 : 22);
        const my = e.y - 4 + step;
        ctx.strokeStyle = "#6e482b";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(e.x + (flip ? -10 : 10), e.y + 4 + step);
        ctx.lineTo(mx, my);
        ctx.stroke();
        ctx.fillStyle = flash ? "#fff6de" : "#8c96a4";
        ctx.beginPath();
        ctx.arc(mx, my, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#d9e2ec";
        ctx.fillRect(mx - 9, my - 1, 18, 2);
        ctx.fillRect(mx - 1, my - 9, 2, 18);
      }

      if (stunned) {
        // Bintang stun berputar di atas kepala monster
        const sa = performance.now() * 0.008;
        ctx.fillStyle = "#ffe066";
        ctx.fillRect(e.x + Math.cos(sa) * 14 - 3, e.y - 28 + Math.sin(sa) * 4, 6, 6);
        ctx.fillStyle = "#67e8f9";
        ctx.fillRect(e.x - Math.cos(sa) * 14 - 3, e.y - 28 - Math.sin(sa) * 4, 6, 6);
      }

      if (e.hp < e.maxHp) {
        ctx.fillStyle = "#120c10";
        ctx.fillRect(e.x - 16, e.y + 21, 32, 6);
        ctx.fillStyle = "#e03131";
        ctx.fillRect(e.x - 15, e.y + 22, 30 * (e.hp / e.maxHp), 4);
      }
    }
  }

  function drawLantern(x, y, angle, pulsing) {
    const lx = x + Math.cos(angle) * 20;
    const ly = y + Math.sin(angle) * 16;
    const glowR = pulsing ? 22 : 14;
    ctx.fillStyle = pulsing ? "rgba(103, 232, 249, 0.45)" : "rgba(255, 217, 102, 0.35)";
    ctx.beginPath();
    ctx.arc(lx, ly, glowR, 0, Math.PI * 2);
    ctx.fill();

    // Gagang & kerangka lentera kuningan
    ctx.fillStyle = "#3a2815";
    ctx.fillRect(lx - 5, ly - 7, 10, 14);
    ctx.fillStyle = pulsing ? "#a5f3fc" : "#ffe066";
    ctx.fillRect(lx - 3, ly - 4, 6, 8);
    ctx.fillStyle = "#d4a346";
    ctx.fillRect(lx - 6, ly - 8, 12, 3);
    ctx.fillRect(lx - 6, ly + 5, 12, 3);
  }

  function drawPlayer(p, isP1) {
    if (p.inv > 0 && Math.floor(p.inv * 14) % 2 === 0) return;
    const bob = p.moving ? Math.abs(Math.sin(p.walkAnim)) * 4 : Math.sin(performance.now() * 0.004) * 1.2;
    const flipX = Math.cos(p.angle) < -0.1;

    // Bayangan kaki
    ctx.fillStyle = "rgba(0,0,0,0.5)";
    ctx.beginPath();
    ctx.ellipse(p.x, p.y + 18, 15, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    if (isP1) {
      if (p1SheetReady && p1SheetImg) {
        // Auto-slice sprite sheet Piskel 4 kolom x 3 baris (diam=0, jalan=1, stun=2)
        const fw = p1SheetImg.width / 4;
        const fh = p1SheetImg.height / 3;
        const row = p.pulseTimer > 0 ? 2 : p.moving ? 1 : 0;
        const col = Math.floor(performance.now() / 150) % 4;
        ctx.save();
        ctx.translate(Math.round(p.x), Math.round(p.y - 4));
        if (flipX) ctx.scale(-1, 1);
        ctx.drawImage(p1SheetImg, col * fw, row * fh, fw, fh, -28, -32, 56, 56);
        ctx.restore();
      } else {
        drawPixelMatrix(SPRITE_P1, PAL_P1, p.x, p.y - 4 - bob, 3, flipX, false);
        drawLantern(p.x, p.y - bob, p.angle, p.pulseTimer > 0);
      }
    } else {
      drawPixelMatrix(SPRITE_P2, PAL_P2, p.x, p.y - 4 - bob, 3, flipX, false);
      // Pedang Broadsword Kesatria
      const sx1 = p.x + Math.cos(p.angle) * 11;
      const sy1 = p.y - bob + Math.sin(p.angle) * 11;
      const sx2 = p.x + Math.cos(p.angle) * 30;
      const sy2 = p.y - bob + Math.sin(p.angle) * 30;
      ctx.strokeStyle = "#e8f1f8";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(sx1, sy1);
      ctx.lineTo(sx2, sy2);
      ctx.stroke();
      ctx.fillStyle = "#d4a346";
      ctx.fillRect(sx1 - 4, sy1 - 4, 8, 8);
    }

    // Label kecil P1 / P2
    ctx.font = "bold 12px monospace";
    ctx.textAlign = "center";
    ctx.fillStyle = "#160e12";
    ctx.fillText(isP1 ? "P1" : "P2", p.x + 1, p.y - 31 - bob);
    ctx.fillStyle = isP1 ? "#67e8f9" : "#ff8787";
    ctx.fillText(isP1 ? "P1" : "P2", p.x, p.y - 32 - bob);
  }

  function drawSlashesAndWaves() {
    for (const s of state.slashes) {
      const a = Math.max(0, s.life / 0.2);
      ctx.save();
      ctx.translate(s.x, s.y);
      ctx.strokeStyle = `rgba(255, 240, 190, ${a})`;
      ctx.lineWidth = 10 * a;
      ctx.beginPath();
      ctx.arc(0, 0, 56 + (1 - a) * 20, s.angle - 1.05, s.angle + 1.05);
      ctx.stroke();
      ctx.restore();
    }

    for (const w of state.stunWaves) {
      const prog = 1 - w.life / w.maxLife;
      const r = 28 + prog * 135;
      ctx.save();
      ctx.strokeStyle = `rgba(103, 232, 249, ${1 - prog})`;
      ctx.lineWidth = 6 * (1 - prog) + 2;
      ctx.beginPath();
      ctx.arc(w.x, w.y, r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = `rgba(255, 224, 102, ${(1 - prog) * 0.9})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(w.x, w.y, r * 0.78, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }

  function drawTether() {
    const p1 = state.p1;
    const p2 = state.p2;
    const dist = Math.hypot(p2.x - p1.x, p2.y - p1.y);
    const danger = dist >= TETHER_DANGER;
    const warn = dist >= TETHER_WARN;

    let color = "#48d6eb";
    if (danger) color = Math.floor(performance.now() / 70) % 2 === 0 ? "#ff4d4d" : "#ffe066";
    else if (warn) color = "#f5b041";

    const segs = 16;
    const now = performance.now() * 0.015;
    const jitter = danger ? 7 : warn ? 3.5 : 1.6;

    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = danger ? 5 : 4;
    ctx.shadowColor = color;
    ctx.shadowBlur = danger ? 16 : 10;
    ctx.beginPath();
    ctx.moveTo(p1.x, p1.y);
    for (let i = 1; i < segs; i++) {
      const t = i / segs;
      const lx = p1.x + (p2.x - p1.x) * t;
      const ly = p1.y + (p2.y - p1.y) * t;
      const nx = -(p2.y - p1.y) / (dist || 1);
      const ny = (p2.x - p1.x) / (dist || 1);
      const sag = danger ? 0 : Math.sin(t * Math.PI) * Math.max(0, (195 - dist) * 0.09);
      const wave = Math.sin(now + i * 1.55) * jitter;
      ctx.lineTo(lx + nx * wave, ly + ny * wave + sag);
    }
    ctx.lineTo(p2.x, p2.y);
    ctx.stroke();
    ctx.restore();
  }

  function drawDarknessAndLighting() {
    lctx.globalCompositeOperation = "source-over";
    lctx.clearRect(0, 0, W, H);
    // Dibikin 0.78 (bukan 0.95) biar batu medieval & monster tetep kebaca jelas!
    lctx.fillStyle = "rgba(10, 7, 13, 0.78)";
    lctx.fillRect(0, 0, W, H);

    lctx.globalCompositeOperation = "destination-out";

    // Cahaya P1 (pembawa lentera)
    const g1 = lctx.createRadialGradient(state.p1.x, state.p1.y, 26, state.p1.x, state.p1.y, 145);
    g1.addColorStop(0, "rgba(0,0,0,1)");
    g1.addColorStop(1, "rgba(0,0,0,0)");
    lctx.fillStyle = g1;
    lctx.beginPath();
    lctx.arc(state.p1.x, state.p1.y, 145, 0, Math.PI * 2);
    lctx.fill();

    // Cahaya redup P2
    const g2 = lctx.createRadialGradient(state.p2.x, state.p2.y, 16, state.p2.x, state.p2.y, 92);
    g2.addColorStop(0, "rgba(0,0,0,0.9)");
    g2.addColorStop(1, "rgba(0,0,0,0)");
    lctx.fillStyle = g2;
    lctx.beginPath();
    lctx.arc(state.p2.x, state.p2.y, 92, 0, Math.PI * 2);
    lctx.fill();

    // Obor dinding hangat
    for (const t of torches) {
      const gt = lctx.createRadialGradient(t.x, t.y, 14, t.x, t.y, 118);
      gt.addColorStop(0, "rgba(0,0,0,0.92)");
      gt.addColorStop(1, "rgba(0,0,0,0)");
      lctx.fillStyle = gt;
      lctx.beginPath();
      lctx.arc(t.x, t.y, 118, 0, Math.PI * 2);
      lctx.fill();
    }

    // Sinar petunjuk Kunci / Gerbang
    const ox = state.hasKey ? state.exitPos.x : state.keyPos.x;
    const oy = state.hasKey ? state.exitPos.y + 26 : state.keyPos.y;
    const go = lctx.createRadialGradient(ox, oy, 16, ox, oy, state.hasKey ? 120 : 90);
    go.addColorStop(0, "rgba(0,0,0,0.92)");
    go.addColorStop(1, "rgba(0,0,0,0)");
    lctx.fillStyle = go;
    lctx.beginPath();
    lctx.arc(ox, oy, state.hasKey ? 120 : 90, 0, Math.PI * 2);
    lctx.fill();

    // Kerucut lentera raycast P1
    const boost = state.p1.pulseTimer > 0 ? 1.25 : 1;
    const rays = 44;
    const startA = state.p1.angle - FLASH_HALF_ANGLE * boost;
    const endA = state.p1.angle + FLASH_HALF_ANGLE * boost;
    const maxD = FLASH_DIST * (state.p1.pulseTimer > 0 ? 1.15 : 1);

    lctx.beginPath();
    lctx.moveTo(state.p1.x, state.p1.y);
    for (let i = 0; i <= rays; i++) {
      const a = startA + ((endA - startA) * i) / rays;
      const hit = castLightRay(state.p1.x, state.p1.y, a, maxD);
      lctx.lineTo(hit.x, hit.y);
    }
    lctx.closePath();

    const coneGrad = lctx.createRadialGradient(state.p1.x, state.p1.y, 18, state.p1.x, state.p1.y, maxD);
    coneGrad.addColorStop(0, "rgba(0,0,0,1)");
    coneGrad.addColorStop(0.84, "rgba(0,0,0,0.88)");
    coneGrad.addColorStop(1, "rgba(0,0,0,0)");
    lctx.fillStyle = coneGrad;
    lctx.fill();

    ctx.drawImage(lightCanvas, 0, 0);

    // Semburat emas hangat dari lentera
    ctx.save();
    const warm = ctx.createRadialGradient(state.p1.x, state.p1.y, 16, state.p1.x, state.p1.y, 175);
    warm.addColorStop(0, "rgba(255, 200, 90, 0.14)");
    warm.addColorStop(1, "rgba(255, 160, 40, 0)");
    ctx.fillStyle = warm;
    ctx.beginPath();
    ctx.arc(state.p1.x, state.p1.y, 175, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawMonsterEyesInDark() {
    for (const e of state.enemies) {
      if (isLitByP1(e.x, e.y)) continue;
      const d = Math.min(Math.hypot(e.x - state.p1.x, e.y - state.p1.y), Math.hypot(e.x - state.p2.x, e.y - state.p2.y));
      if (d < 290) {
        ctx.fillStyle = e.type === "bat" ? "#ff4757" : e.type === "goblin" ? "#ffe066" : "#6df0b0";
        ctx.fillRect(e.x - 6, e.y - 4, 4, 4);
        ctx.fillRect(e.x + 2, e.y - 4, 4, 4);
      }
    }
  }

  function drawParticles() {
    for (const p of state.particles) {
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
    }
    ctx.globalAlpha = 1;
  }

  function drawAlerts() {
    const dist = Math.hypot(state.p2.x - state.p1.x, state.p2.y - state.p1.y);
    if (state.status === "playing" && dist >= TETHER_WARN) {
      ctx.font = "bold 20px monospace";
      ctx.textAlign = "center";
      ctx.fillStyle = "#160a0c";
      ctx.fillText(dist >= TETHER_DANGER ? "⚠ KABEL HAMPIR PUTUS! ⚠" : "⚠ JANGAN TERLALU JAUH!", W / 2 + 2, 40);
      ctx.fillStyle = dist >= TETHER_DANGER ? "#ff4d4d" : "#ffd43b";
      ctx.fillText(dist >= TETHER_DANGER ? "⚠ KABEL HAMPIR PUTUS! ⚠" : "⚠ JANGAN TERLALU JAUH!", W / 2, 38);
    }
    if (state.status === "playing" && state.hasKey) {
      ctx.font = "bold 16px monospace";
      ctx.textAlign = "center";
      ctx.fillStyle = "#82e6ad";
      ctx.fillText("▼ GERBANG TERBUKA! MASUK BERDUA! ▼", state.exitPos.x, 70);
    }
    if (state.status === "stageclear") {
      ctx.fillStyle = "rgba(12, 22, 16, 0.72)";
      ctx.fillRect(0, 0, W, H);
      ctx.font = "bold 40px Cinzel, Georgia, serif";
      ctx.textAlign = "center";
      ctx.fillStyle = "#f2c14e";
      ctx.fillText(
        state.stage + 1 < LEVELS.length ? "LANTAI DITAKLUKKAN!" : "SELAMAT KABUR!",
        W / 2,
        H / 2
      );
    }
  }

  function render() {
    ctx.save();
    if (state.shake > 0.2) {
      ctx.translate((Math.random() - 0.5) * state.shake, (Math.random() - 0.5) * state.shake);
    }

    ctx.fillStyle = "#0e0a0e";
    ctx.fillRect(0, 0, W, H);

    if (grid.length) {
      drawTileMap();
      drawKey();
      drawEnemies();
      drawPlayer(state.p1, true);
      drawPlayer(state.p2, false);
      drawSlashesAndWaves();
      drawParticles();
      drawDarknessAndLighting();
      drawTether();
      drawMonsterEyesInDark();
      drawAlerts();
    }

    ctx.restore();
    updateHud();
  }

  function formatTime(sec) {
    const s = Math.max(0, Math.floor(sec));
    return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
  }

  function renderHearts(hp, maxHp) {
    return "❤️".repeat(Math.max(0, hp)) + "🖤".repeat(Math.max(0, maxHp - hp));
  }

  function updateHud() {
    if (state.status === "lobby") return;
    p1HeartsEl.textContent = renderHearts(state.p1.hp, state.p1.maxHp);
    p2HeartsEl.textContent = renderHearts(state.p2.hp, state.p2.maxHp);
    const cdFrac = Math.max(0, Math.min(1, state.p1.pulseCd / STUN_COOLDOWN));
    pulseBar.style.width = `${(1 - cdFrac) * 100}%`;

    // Overlay cooldown tombol STUN mobile
    if (role === "client") {
      actPrimaryCd.style.height = `${Math.max(0, Math.min(1, state.p2.atkCd / 0.34)) * 100}%`;
    } else if (role === "local" && localDualPad) {
      actPrimaryCd.style.height = `${Math.max(0, Math.min(1, state.p2.atkCd / 0.34)) * 100}%`;
    } else {
      actPrimaryCd.style.height = `${cdFrac * 100}%`;
    }

    killText.textContent = `MONSTER KALAH: ${state.kills}`;
    stageText.textContent = `LANTAI ${LEVELS[state.stage]?.name || ""}`;
    timerText.textContent = formatTime(state.time);

    if (state.hasKey) {
      keyStatus.textContent = "🔑 GERBANG BUKA";
      keyStatus.className = "badge badge-ready";
    } else {
      keyStatus.textContent = "🔑 CARI KUNCI";
      keyStatus.className = "badge badge-locked";
    }

    const dist = Math.hypot(state.p2.x - state.p1.x, state.p2.y - state.p1.y);
    const pct = Math.min(100, Math.max(0, ((dist - 120) / (TETHER_SNAP - 120)) * 100));
    tensionBar.style.width = `${Math.max(pct, state.tension * 100)}%`;
    tensionBar.style.backgroundColor = dist >= TETHER_DANGER ? "#ff4d4d" : dist >= TETHER_WARN ? "#f5b041" : "#48d6eb";

    if ((state.status === "gameover" || state.status === "victory") && lastEndShown !== state.status) {
      lastEndShown = state.status;
      endOverlay.classList.remove("hidden");
      if (state.status === "victory") {
        endTitle.textContent = "MENANG! KABUR!";
        endTitle.style.color = "#38c172";
        endReason.textContent = "Kerja sama kompak! Duo kucing selamat dari dungeon.";
        endReason.style.color = "#9effcd";
      } else {
        endTitle.textContent = "GUGUR";
        endTitle.style.color = "#e03131";
        endReason.textContent = state.failReason || "Salah satu tumbang!";
        endReason.style.color = "#ff9c9c";
      }
      endStats.innerHTML =
        `Lantai: <strong>${LEVELS[state.stage]?.name}</strong><br>` +
        `Waktu: <strong>${formatTime(state.time)}</strong> • Monster Kalah: <strong>${state.kills}</strong>`;
      btnRestart.textContent = role === "client" ? "MINTA ULANG" : "ULANGI";
      waitHostMsg.classList.add("hidden");
    } else if (state.status === "playing" && lastEndShown !== "") {
      lastEndShown = "";
      endOverlay.classList.add("hidden");
    }
  }

  // ===================== NETWORK (PEERJS) =====================
  function rnd(n) {
    return Math.round(n * 10) / 10;
  }

  function sendSnapshot() {
    if (!conn || !conn.open || role !== "host") return;
    const payload = {
      type: "state",
      status: state.status,
      stage: state.stage,
      time: rnd(state.time),
      kills: state.kills,
      failReason: state.failReason,
      hasKey: state.hasKey,
      tension: rnd(state.tension),
      spikePhase: rnd(state.spikePhase),
      shake: rnd(state.shake),
      keyPos: state.keyPos,
      exitPos: state.exitPos,
      p1: {
        x: rnd(state.p1.x),
        y: rnd(state.p1.y),
        angle: rnd(state.p1.angle),
        hp: state.p1.hp,
        maxHp: state.p1.maxHp,
        inv: rnd(state.p1.inv),
        pulseTimer: rnd(state.p1.pulseTimer),
        pulseCd: rnd(state.p1.pulseCd),
        walkAnim: rnd(state.p1.walkAnim),
        moving: state.p1.moving,
      },
      p2: {
        x: rnd(state.p2.x),
        y: rnd(state.p2.y),
        angle: rnd(state.p2.angle),
        hp: state.p2.hp,
        maxHp: state.p2.maxHp,
        inv: rnd(state.p2.inv),
        atkCd: rnd(state.p2.atkCd),
        walkAnim: rnd(state.p2.walkAnim),
        moving: state.p2.moving,
      },
      enemies: state.enemies.map((e) => ({
        x: rnd(e.x),
        y: rnd(e.y),
        type: e.type,
        hp: e.hp,
        maxHp: e.maxHp,
        stun: rnd(e.stun),
        hit: rnd(e.hit),
        dir: rnd(e.dir),
      })),
      slashes: state.slashes.map((s) => ({ x: rnd(s.x), y: rnd(s.y), angle: rnd(s.angle), life: rnd(s.life) })),
      stunWaves: state.stunWaves.map((w) => ({ x: rnd(w.x), y: rnd(w.y), life: rnd(w.life), maxLife: w.maxLife })),
      particles: state.particles.slice(-40).map((p) => ({
        x: rnd(p.x),
        y: rnd(p.y),
        life: rnd(p.life),
        maxLife: p.maxLife,
        color: p.color,
        size: p.size,
      })),
      sfx: pendingSfx,
    };
    pendingSfx = [];
    try {
      conn.send(payload);
    } catch (_) {}
  }

  function sendClientInput() {
    if (!conn || !conn.open || role !== "client") return;
    try {
      conn.send({ type: "input", ...clientInput });
    } catch (_) {}
    clientInput.attack = false;
  }

  function destroyPeer() {
    if (conn) {
      try { conn.close(); } catch (_) {}
      conn = null;
    }
    if (peer) {
      try { peer.destroy(); } catch (_) {}
      peer = null;
    }
  }

  function makePeerConfig() {
    return {
      config: {
        iceServers: [
          { urls: "stun:stun.l.google.com:19302" },
          { urls: "stun:stun1.l.google.com:19302" },
        ],
      },
    };
  }

  function makeRoomCode() {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let code = "";
    for (let i = 0; i < 4; i++) code += chars[Math.floor(Math.random() * chars.length)];
    return `DUNG-${code}`;
  }

  function returnToLobby(msg = "") {
    destroyPeer();
    role = "local";
    state.status = "lobby";
    lastEndShown = "";
    document.body.classList.remove("playing");
    hud.classList.add("hidden");
    footerBar.classList.add("hidden");
    touchLayer.classList.add("hidden");
    rotateHint.classList.add("hidden");
    endOverlay.classList.add("hidden");
    waitBox.classList.add("hidden");
    lobbyOverlay.classList.remove("hidden");
    lobbyStatus.textContent = msg;
  }

  function setupHostRoom() {
    unlockAudio();
    if (typeof Peer === "undefined") {
      lobbyStatus.textContent = "PeerJS gagal dimuat. Cek koneksi internet!";
      return;
    }
    destroyPeer();
    lobbyStatus.textContent = "Membuat ruang...";
    const code = makeRoomCode();
    peer = new Peer(code, makePeerConfig());

    peer.on("open", (id) => {
      roomCodeText.textContent = id;
      lobbyStatus.textContent = "";
      waitBox.classList.remove("hidden");
    });

    peer.on("connection", (c) => {
      if (conn && conn.open) {
        c.close();
        return;
      }
      conn = c;
      conn.on("open", () => {
        role = "host";
        startGameSession();
      });
      conn.on("data", (data) => {
        if (!data) return;
        if (data.type === "input") {
          remoteP2Input.up = !!data.up;
          remoteP2Input.down = !!data.down;
          remoteP2Input.left = !!data.left;
          remoteP2Input.right = !!data.right;
          remoteP2Input.mx = typeof data.mx === "number" ? data.mx : 0;
          remoteP2Input.my = typeof data.my === "number" ? data.my : 0;
          remoteP2Input.aimAngle = typeof data.aimAngle === "number" ? data.aimAngle : null;
          if (data.attack) remoteP2Input.attack = true;
        } else if (data.type === "restart_req" && (state.status === "gameover" || state.status === "victory")) {
          loadStage(0, true);
          sendSnapshot();
        }
      });
      conn.on("close", () => returnToLobby("Teman keluar / koneksi terputus."));
    });

    peer.on("error", (err) => {
      if (err.type === "unavailable-id") {
        setupHostRoom();
      } else {
        waitBox.classList.add("hidden");
        lobbyStatus.textContent = `Error PeerJS: ${err.type || err.message}`;
      }
    });
  }

  function joinRoom() {
    unlockAudio();
    if (typeof Peer === "undefined") {
      lobbyStatus.textContent = "PeerJS gagal dimuat. Cek koneksi internet!";
      return;
    }
    const code = roomInput.value.trim().toUpperCase();
    if (!code) {
      lobbyStatus.textContent = "Masukkan kode room dulu!";
      return;
    }
    destroyPeer();
    lobbyStatus.textContent = `Menyambung ke ${code}...`;
    peer = new Peer(makePeerConfig());

    peer.on("open", () => {
      conn = peer.connect(code, { reliable: true });
      conn.on("open", () => {
        role = "client";
        lobbyStatus.textContent = "";
        startGameSession();
      });
      conn.on("data", (data) => {
        if (!data || data.type !== "state") return;
        if (data.stage !== localLoadedStage) buildMapOnly(data.stage);
        state.status = data.status;
        state.stage = data.stage;
        state.time = data.time;
        state.kills = data.kills;
        state.failReason = data.failReason;
        state.hasKey = data.hasKey;
        state.tension = data.tension;
        state.spikePhase = data.spikePhase;
        state.shake = data.shake;
        state.keyPos = data.keyPos;
        state.exitPos = data.exitPos;
        state.p1 = data.p1;
        state.p2 = data.p2;
        state.enemies = data.enemies;
        state.slashes = data.slashes;
        state.stunWaves = data.stunWaves || [];
        state.particles = data.particles;
        if (Array.isArray(data.sfx)) {
          for (const s of data.sfx) playSfx(s);
        }
      });
      conn.on("close", () => returnToLobby("Host keluar / koneksi terputus."));
    });

    peer.on("error", (err) => {
      lobbyStatus.textContent = `Gagal gabung: ${err.type === "peer-unavailable" ? "Room tidak ditemukan!" : err.type}`;
    });
  }

  // ===================== VIRTUAL JOYSTICK (MULTI-TOUCH) =====================
  function bindJoystick(padEl, knobEl, joyState) {
    const updateFromEvent = (e) => {
      const rect = padEl.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const maxR = rect.width * 0.36;
      let dx = e.clientX - cx;
      let dy = e.clientY - cy;
      const dist = Math.hypot(dx, dy);
      if (dist > maxR) {
        dx = (dx / dist) * maxR;
        dy = (dy / dist) * maxR;
      }
      knobEl.style.transform = `translate(${dx}px, ${dy}px)`;
      joyState.x = dx / maxR;
      joyState.y = dy / maxR;
      joyState.active = dist > 6;
    };

    const reset = () => {
      joyState.id = null;
      joyState.x = 0;
      joyState.y = 0;
      joyState.active = false;
      knobEl.style.transform = "translate(0px, 0px)";
    };

    padEl.addEventListener("pointerdown", (e) => {
      if (joyState.id !== null) return;
      e.preventDefault();
      unlockAudio();
      joyState.id = e.pointerId;
      try { padEl.setPointerCapture(e.pointerId); } catch (_) {}
      updateFromEvent(e);
    });

    padEl.addEventListener("pointermove", (e) => {
      if (e.pointerId !== joyState.id) return;
      e.preventDefault();
      updateFromEvent(e);
    });

    padEl.addEventListener("pointerup", (e) => {
      if (e.pointerId === joyState.id) reset();
    });
    padEl.addEventListener("pointercancel", (e) => {
      if (e.pointerId === joyState.id) reset();
    });
    padEl.addEventListener("lostpointercapture", reset);
  }

  bindJoystick(movePad, moveKnob, moveJoy);
  bindJoystick(aimPad, aimKnob, aimJoy);

  btnActPrimary.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    unlockAudio();
    if (state.status !== "playing") return;
    if (role === "client") {
      clientInput.attack = true;
      sendClientInput();
    } else if (role === "local" && localDualPad) {
      triggerP2Attack();
    } else {
      triggerP1Pulse();
    }
  });

  btnActSecondary.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    unlockAudio();
    if (state.status !== "playing") return;
    triggerP2Attack();
  });

  btnDualStun.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    unlockAudio();
    if (state.status !== "playing") return;
    triggerP1Pulse();
  });

  btnSwitchRole.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    localActiveHero = localActiveHero === "p1" ? "p2" : "p1";
    syncTouchUI();
  });

  btnDualToggle.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    localDualPad = !localDualPad;
    syncTouchUI();
  });

  // ===================== EVENT KEYBOARD, MOUSE & UI =====================
  window.addEventListener("keydown", (e) => {
    if (document.activeElement && document.activeElement.tagName === "INPUT") return;
    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(e.code)) {
      e.preventDefault();
    }
    keys.add(e.code);
    unlockAudio();

    if (state.status !== "playing") return;

    if (role === "local") {
      if (e.code === "Space") triggerP1Pulse();
      if (e.code === "Enter" || e.code === "ShiftRight" || e.code === "KeyL") triggerP2Attack();
    } else if (role === "host") {
      if (e.code === "Space") triggerP1Pulse();
    } else if (role === "client") {
      if (e.code === "Space" || e.code === "Enter" || e.code === "ShiftRight") {
        clientInput.attack = true;
        sendClientInput();
      }
    }
  });

  window.addEventListener("keyup", (e) => keys.delete(e.code));

  canvas.addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse") return;
    const rect = canvas.getBoundingClientRect();
    mouse.x = ((e.clientX - rect.left) * canvas.width) / rect.width;
    mouse.y = ((e.clientY - rect.top) * canvas.height) / rect.height;
    mouse.active = true;
  });

  canvas.addEventListener("pointerdown", (e) => {
    if (e.pointerType !== "mouse" || e.button !== 0 || state.status !== "playing") return;
    unlockAudio();
    if (role === "local" || role === "host") triggerP1Pulse();
    else if (role === "client") {
      clientInput.attack = true;
      sendClientInput();
    }
  });

  btnLocal.addEventListener("click", () => {
    role = "local";
    startGameSession();
  });
  btnCreate.addEventListener("click", setupHostRoom);
  btnJoin.addEventListener("click", joinRoom);
  roomInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") joinRoom();
  });

  // Fallback copy untuk HP lewat HTTP lokal (IP LAN)
  btnCopy.addEventListener("click", async () => {
    const code = roomCodeText.textContent;
    let copied = false;
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(code);
        copied = true;
      }
    } catch (_) {}
    if (!copied) {
      const ta = document.createElement("textarea");
      ta.value = code;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try { copied = document.execCommand("copy"); } catch (_) {}
      document.body.removeChild(ta);
    }
    btnCopy.textContent = copied ? "TERSALIN!" : "MANUAL AJA";
    setTimeout(() => (btnCopy.textContent = "SALIN"), 1300);
  });

  btnCancelWait.addEventListener("click", () => returnToLobby(""));
  btnLeave.addEventListener("click", () => returnToLobby(""));
  btnBackLobby.addEventListener("click", () => returnToLobby(""));

  btnRestart.addEventListener("click", () => {
    if (role === "client") {
      if (conn && conn.open) conn.send({ type: "restart_req" });
      waitHostMsg.textContent = "Permintaan ulang dikirim ke Host (P1)...";
      waitHostMsg.classList.remove("hidden");
    } else {
      loadStage(0, true);
      if (role === "host") sendSnapshot();
    }
  });

  btnMute.addEventListener("click", () => {
    muted = !muted;
    btnMute.textContent = muted ? "🔇 OFF" : "🔊 SFX";
  });

  btnPadToggle.addEventListener("click", () => {
    showTouchControls = !showTouchControls;
    syncTouchUI();
  });

  btnFullscreen.addEventListener("click", () => {
    try {
      if (!document.fullscreenElement) {
        const el = document.documentElement;
        if (el.requestFullscreen) el.requestFullscreen();
        else if (el.webkitRequestFullscreen) el.webkitRequestFullscreen();
      } else {
        if (document.exitFullscreen) document.exitFullscreen();
        else if (document.webkitExitFullscreen) document.webkitExitFullscreen();
      }
    } catch (_) {}
  });

  window.addEventListener("resize", syncTouchUI);

  // ===================== MAIN LOOP =====================
  let lastTime = performance.now();
  function loop(now) {
    const dt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;

    if (role === "local" || role === "host") {
      updateSimulation(dt);
      if (role === "host") {
        netTick++;
        if (netTick % 2 === 0) sendSnapshot();
      }
    } else if (role === "client" && state.status === "playing") {
      clientInput.up = keys.has("KeyW") || keys.has("ArrowUp");
      clientInput.down = keys.has("KeyS") || keys.has("ArrowDown");
      clientInput.left = keys.has("KeyA") || keys.has("ArrowLeft");
      clientInput.right = keys.has("KeyD") || keys.has("ArrowRight");
      clientInput.mx = moveJoy.x;
      clientInput.my = moveJoy.y;

      const mv = combineInput(clientInput.up, clientInput.down, clientInput.left, clientInput.right, moveJoy.x, moveJoy.y);
      if (aimJoy.active) {
        clientInput.aimAngle = Math.atan2(aimJoy.y, aimJoy.x);
      } else if (mouse.active && !showTouchControls) {
        clientInput.aimAngle = Math.atan2(mouse.y - state.p2.y, mouse.x - state.p2.x);
      } else if (mv.moving) {
        clientInput.aimAngle = Math.atan2(mv.y, mv.x);
      }

      netTick++;
      if (netTick % 2 === 0 || clientInput.attack) sendClientInput();
    }

    render();
    requestAnimationFrame(loop);
  }

  requestAnimationFrame(loop);
})();