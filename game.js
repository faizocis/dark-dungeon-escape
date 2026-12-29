(() => {
  "use strict";

  // Opsional: kalau sprite sheet P1 hasil Piskel (grid 4x3 PNG transparan)
  // sudah ada di folder yang sama, ganti null jadi "p1_cat.png"
  const P1_SPRITE_URL = null;

  // ===================== KONSTANTA & CANVAS =====================
  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d");
  ctx.imageSmoothingEnabled = false;

  const VIEW_W = canvas.width;  // 1280
  const VIEW_H = canvas.height; // 720

  const lightCanvas = document.createElement("canvas");
  lightCanvas.width = VIEW_W;
  lightCanvas.height = VIEW_H;
  const lctx = lightCanvas.getContext("2d");

  // Map jauh lebih luas (42x26 tile = 2016x1248, hampir 3x area versi lama)
  const TILE = 48;
  const COLS = 42;
  const ROWS = 26;
  const W = COLS * TILE; // 2016
  const H = ROWS * TILE; // 1248

  const TOTAL_STAGES = 5; // 4 dungeon acak (0..3) + 1 arena BOSS (4)
  const BOSS_STAGE_INDEX = 4;

  // Stats pemain (HP persentase 100 ke 0)
  const MAX_HP = 100;
  const POTION_HEAL = 30;
  const MAX_POTIONS = 5;

  const PLAYER_RADIUS = 14;
  const PLAYER_SPEED = 232;
  const BOSS_RADIUS = 26;

  // Kabel sihir lebih lega buat map besar, tetap muat di viewport 2-stick
  const TETHER_WARN = 310;
  const TETHER_DANGER = 400;
  const TETHER_SNAP = 490;

  // Pencahayaan lentera P1
  const FLASH_DIST = 435;
  const FLASH_HALF_ANGLE = 0.56;

  // Nerf jangkauan & durasi stun P1 (jarak dekat, 0 DMG, terhalang tembok)
  const STUN_RADIUS = 88;
  const STUN_CONE_DIST = 128;
  const STUN_CONE_HALF_ANGLE = 0.45;
  const STUN_ENEMY_DUR = 1.5;
  const STUN_BOSS_DUR = 1.2;
  const STUN_COOLDOWN = 3.8;

  const SWORD_RANGE = 88;
  const SWORD_HALF_ARC = 1.15;
  const SWORD_CD = 0.34;

  const STAGE_NAMES = [
    "1-1 • GERBANG LELUHUR",
    "1-2 • LORONG LUMUT",
    "1-3 • PENJARA KELAM",
    "1-4 • RUANG SEGEL",
    "1-5 • TAHTA RAJA BESI",
  ];

  // ===================== PIXEL ART MEDIEVAL SPRITES =====================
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

  const PAL_BOSS = {
    k: "#120c10",
    D: "#3c3b4a",
    H: "#7a7c94",
    c: "#e6b84c",
    r: "#ff2a3c",
    m: "#5e0006",
    M: "#a81e28",
    w: "#f2e7d0",
  };
  const SPRITE_BOSS = [
    "..kc...kkkk...ck..",
    "..kcckkcccckkcck..",
    "...kccDDDDDDcck...",
    "...kDDHHHHHHDDk...",
    "..kDDHkDDDDkHDDk..",
    "..kDDkrrDDrrkDDk..",
    "..kDDkkDDDDkkDDk..",
    ".kmkDDDDwwDDDDkmk.",
    "kmMkHHDDDDDDHHkMmk",
    "kMmkHDHccccHDHkmMk",
    "kmmkHDDDDDDDDHkmmk",
    "kmk.kDHDDDDHDk.kmk",
    ".k..kDkkcckkDk..k.",
    "....kDDk..kDDk....",
    "....kHHk..kHHk....",
    "....kDDk..kDDk....",
    "...kHHHk..kHHHk...",
    "...kkkkk..kkkkk...",
  ];

  // Sprite Botol Potion (+30% HP)
  const PAL_POTION = {
    k: "#1b1016",
    c: "#c79a52",
    g: "#d9ecf2",
    w: "#ffffff",
    p: "#ff4f87",
    d: "#a61e4d",
    l: "#ffa8c5",
  };
  const SPRITE_POTION = [
    "....kkkk....",
    "...kcccck...",
    "...kcccck...",
    "....kggk....",
    "...kgwgk....",
    "..kplpppk...",
    ".kplppppdk..",
    ".kppppppdk..",
    ".kpddppddk..",
    "..kdddddk...",
    "...kkkkk....",
    "............",
  ];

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

  const p1HpText = document.getElementById("p1HpText");
  const p1HpWrap = document.getElementById("p1HpWrap");
  const p1HpBar = document.getElementById("p1HpBar");
  const p1PotionText = document.getElementById("p1PotionText");
  const p1Tag = document.getElementById("p1Tag");

  const p2HpText = document.getElementById("p2HpText");
  const p2HpWrap = document.getElementById("p2HpWrap");
  const p2HpBar = document.getElementById("p2HpBar");
  const p2PotionText = document.getElementById("p2PotionText");
  const p2Tag = document.getElementById("p2Tag");

  const pulseBar = document.getElementById("pulseBar");
  const killText = document.getElementById("killText");
  const stageText = document.getElementById("stageText");
  const keyStatus = document.getElementById("keyStatus");
  const chestStatus = document.getElementById("chestStatus");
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
  const btnViewToggle = document.getElementById("btnViewToggle");

  const touchLayer = document.getElementById("touchLayer");
  const movePad = document.getElementById("movePad");
  const moveKnob = document.getElementById("moveKnob");
  const moveLabel = document.getElementById("moveLabel");
  const p2MovePad = document.getElementById("p2MovePad");
  const p2MoveKnob = document.getElementById("p2MoveKnob");
  const btnPotion = document.getElementById("btnPotion");
  const touchPotionCount = document.getElementById("touchPotionCount");
  const btnActPrimary = document.getElementById("btnActPrimary");
  const actPrimaryLabel = document.getElementById("actPrimaryLabel");
  const actPrimaryCd = document.getElementById("actPrimaryCd");
  const btnActSecondary = document.getElementById("btnActSecondary");
  const actSecondaryCd = document.getElementById("actSecondaryCd");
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
      case "crit":
        tone(680, 980, 0.08, "square", 0.09);
        tone(980, 320, 0.12, "sawtooth", 0.07, 0.06);
        break;
      case "kill":
        tone(310, 640, 0.09, "square", 0.08);
        tone(640, 190, 0.12, "triangle", 0.07, 0.06);
        break;
      case "pulse":
        tone(420, 820, 0.1, "sine", 0.08);
        tone(760, 260, 0.16, "triangle", 0.06, 0.06);
        break;
      case "chest":
        tone(280, 420, 0.09, "square", 0.08, 0);
        tone(420, 620, 0.11, "triangle", 0.09, 0.08);
        tone(660, 880, 0.16, "sine", 0.07, 0.16);
        break;
      case "pickup_potion":
        tone(540, 740, 0.08, "sine", 0.08, 0);
        tone(780, 1020, 0.11, "triangle", 0.07, 0.07);
        break;
      case "potion":
        tone(440, 660, 0.1, "sine", 0.09, 0);
        tone(660, 990, 0.16, "sine", 0.08, 0.09);
        break;
      case "potion_empty":
        tone(220, 160, 0.08, "square", 0.05);
        break;
      case "key":
        tone(523, 523, 0.09, "square", 0.08, 0);
        tone(659, 659, 0.09, "square", 0.08, 0.08);
        tone(784, 784, 0.2, "square", 0.08, 0.16);
        break;
      case "boss_roar":
        tone(140, 48, 0.45, "sawtooth", 0.15);
        tone(95, 42, 0.5, "square", 0.1, 0.12);
        break;
      case "boss_warn":
        tone(440, 220, 0.12, "square", 0.08);
        break;
      case "boss_fire":
        tone(340, 120, 0.14, "sawtooth", 0.08);
        break;
      case "boss_dash":
        tone(200, 64, 0.22, "sawtooth", 0.11);
        break;
      case "boss_die":
        tone(260, 40, 0.55, "sawtooth", 0.15, 0);
        tone(523, 523, 0.12, "square", 0.08, 0.2);
        tone(659, 659, 0.12, "square", 0.08, 0.32);
        tone(784, 784, 0.28, "square", 0.09, 0.44);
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

  // ===================== STATE, KAMERA & JARINGAN =====================
  let role = "local"; // "local" | "host" | "client"
  let peer = null;
  let conn = null;
  let netTick = 0;
  let pendingSfx = [];
  let warnBeepCd = 0;
  let localMapVersion = -1;
  let lastMapReqTime = 0;
  let lastEndShown = "";
  let camX = 0;
  let camY = 0;
  let needCamSnap = true;

  const isTouchDevice =
    window.matchMedia("(pointer: coarse)").matches ||
    "ontouchstart" in window ||
    navigator.maxTouchPoints > 0;

  let showTouchControls = isTouchDevice;
  let localActiveHero = "p1"; // mode lokal 1 stick
  let localViewRole = "p1";   // perspektif gelap/terang & kamera di mode lokal ("p1" | "p2")
  let localDualPad = false;

  const moveJoy = { id: null, x: 0, y: 0, active: false };
  const p2MoveJoy = { id: null, x: 0, y: 0, active: false };

  const keys = new Set();
  const clientInput = { up: false, down: false, left: false, right: false, mx: 0, my: 0, attack: false, usePotion: false };
  const remoteP2Input = { up: false, down: false, left: false, right: false, mx: 0, my: 0, attack: false, usePotion: false };

  // Data peta
  let currentMapLines = [];
  let grid = [];
  let torches = [];
  let spikes = [];
  let barrels = [];
  let banners = [];

  const state = {
    status: "lobby", // lobby | playing | stageclear | gameover | victory
    stage: 0,
    mapVersion: 0,
    time: 0,
    kills: 0,
    totalChestsOpened: 0,
    failReason: "",
    hasKey: false,
    bossDefeated: false,
    tension: 0,
    spikePhase: 0,
    shake: 0,
    stageClearTimer: 0,
    keyPos: { x: 0, y: 0 },
    exitPos: { x: W / 2, y: 24 },
    p1: createPlayer(0, 0, -Math.PI / 2),
    p2: createPlayer(0, 0, -Math.PI / 2),
    chests: [],
    groundPotions: [],
    enemies: [],
    boss: null,
    bossProjectiles: [],
    slashes: [],
    stunWaves: [],
    particles: [],
    floatTexts: [],
  };

  function createPlayer(x, y, angle) {
    return {
      x,
      y,
      angle,
      hp: MAX_HP,
      maxHp: MAX_HP,
      potions: 0,
      inv: 0,
      pulseTimer: 0,
      pulseCd: 0,
      atkCd: 0,
      walkAnim: 0,
      moving: false,
    };
  }

  function getViewerRole() {
    if (role === "host") return "p1";
    if (role === "client") return "p2";
    return localDualPad ? "p1" : localViewRole;
  }

  function queueSfx(name) {
    playSfx(name);
    if (role === "host") pendingSfx.push(name);
  }

  function addFloatText(x, y, text, color = "#ffe066", life = 0.85) {
    state.floatTexts.push({ x, y, text, color, life, maxLife: life });
    if (state.floatTexts.length > 26) state.floatTexts.shift();
  }

  function updateCamera(dt, instant = false) {
    let tx = W / 2;
    let ty = H / 2;
    if (role === "local" && localDualPad) {
      tx = (state.p1.x + state.p2.x) / 2;
      ty = (state.p1.y + state.p2.y) / 2;
    } else if (getViewerRole() === "p2") {
      tx = state.p2.x;
      ty = state.p2.y;
    } else {
      tx = state.p1.x;
      ty = state.p1.y;
    }

    const targetX = Math.max(0, Math.min(W - VIEW_W, tx - VIEW_W / 2));
    const targetY = Math.max(0, Math.min(H - VIEW_H, ty - VIEW_H / 2));

    if (instant || needCamSnap) {
      camX = targetX;
      camY = targetY;
      needCamSnap = false;
    } else {
      const smooth = 1 - Math.exp(-9 * dt);
      camX += (targetX - camX) * smooth;
      camY += (targetY - camY) * smooth;
    }
  }

  // ===================== GENERATOR MAP ACAK LUAS (42x26) =====================
  function randInt(min, max) {
    return min + Math.floor(Math.random() * (max - min + 1));
  }

  function shuffle(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  function makeEmptyMatrix() {
    const mat = [];
    for (let r = 0; r < ROWS; r++) {
      const row = [];
      for (let c = 0; c < COLS; c++) {
        if (r === 0 || r === ROWS - 1 || c === 0 || c === COLS - 1) row.push("#");
        else row.push(".");
      }
      mat.push(row);
    }
    // Gerbang keluar di tengah atas
    mat[0][20] = "E";
    mat[0][21] = "E";
    // Obor dinding merata sepanjang tepi arena luas
    for (const c of [6, 13, 28, 35]) {
      mat[0][c] = "T";
      mat[ROWS - 1][c] = "T";
    }
    for (const r of [6, 13, 19]) {
      mat[r][0] = "T";
      mat[r][COLS - 1] = "T";
    }
    return mat;
  }

  function isWalkableGen(ch) {
    return ch !== "#" && ch !== "B" && ch !== "E" && ch !== "T";
  }

  function bfsReachable(mat, sc, sr) {
    const visited = new Set();
    const q = [[sc, sr]];
    visited.add(`${sc},${sr}`);
    const list = [];
    const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    while (q.length) {
      const [c, r] = q.shift();
      list.push([c, r]);
      for (const [dc, dr] of dirs) {
        const nc = c + dc;
        const nr = r + dr;
        const key = `${nc},${nr}`;
        if (nc <= 0 || nc >= COLS - 1 || nr <= 0 || nr >= ROWS - 1) continue;
        if (visited.has(key)) continue;
        if (!isWalkableGen(mat[nr][nc])) continue;
        visited.add(key);
        q.push([nc, nr]);
      }
    }
    return { visited, list };
  }

  function carvePath(mat, c1, r1, c2, r2) {
    let c = c1;
    let r = r1;
    while (c !== c2) {
      if (r >= 1 && r < ROWS - 1 && c >= 1 && c < COLS - 1) {
        mat[r][c] = ".";
        if (r + 1 < ROWS - 1) mat[r + 1][c] = ".";
      }
      c += c < c2 ? 1 : -1;
    }
    while (r !== r2) {
      if (r >= 1 && r < ROWS - 1 && c >= 1 && c < COLS - 1) {
        mat[r][c] = ".";
        if (c + 1 < COLS - 1) mat[r][c + 1] = ".";
      }
      r += r < r2 ? 1 : -1;
    }
  }

  function generateStageLines(stageIdx) {
    const p1c = 19;
    const p1r = 23;
    const p2c = 22;
    const p2r = 23;

    // Stage 5 (index 4): Arena BOSS Tahta Raja Besi yang lega
    if (stageIdx === BOSS_STAGE_INDEX) {
      const mat = makeEmptyMatrix();
      const layout = randInt(0, 1);
      if (layout === 0) {
        const pillars = [
          [9, 7], [10, 7], [9, 8],
          [31, 7], [32, 7], [32, 8],
          [9, 17], [10, 17], [9, 18],
          [31, 17], [32, 17], [32, 18],
          [15, 13], [26, 13],
        ];
        for (const [c, r] of pillars) mat[r][c] = "#";
      } else {
        const pillars = [
          [8, 6], [9, 6], [32, 6], [33, 6],
          [13, 12], [14, 12], [27, 12], [28, 12],
          [8, 18], [9, 18], [32, 18], [33, 18],
        ];
        for (const [c, r] of pillars) mat[r][c] = "#";
      }

      const barrelSpots = [
        [2, 2], [3, 2], [38, 2], [39, 2],
        [2, 23], [39, 23],
        [6, 12], [35, 12],
      ];
      for (const [c, r] of barrelSpots) if (mat[r][c] === ".") mat[r][c] = "B";

      const spikeSpots = [
        [13, 7], [28, 7], [13, 18], [28, 18],
        [17, 16], [24, 16],
      ];
      for (const [c, r] of spikeSpots) if (mat[r][c] === ".") mat[r][c] = "^";

      // Peti potion di sisi arena boss
      const chestSpots = [[4, 12], [37, 12], [4, 21], [37, 21]];
      for (const [c, r] of chestSpots) if (mat[r][c] === ".") mat[r][c] = "C";

      mat[p1r][p1c] = "1";
      mat[p2r][p2c] = "2";
      mat[6][21] = "X";
      return mat.map((row) => row.join(""));
    }

    // 4 Dungeon biasa (stageIdx 0..3): generate acak + verifikasi konektivitas BFS
    for (let attempt = 0; attempt < 28; attempt++) {
      const mat = makeEmptyMatrix();
      const style = randInt(0, 2);

      const protectedCell = (c, r) =>
        (r <= 3 && c >= 17 && c <= 24) ||
        (r >= 20 && r <= 24 && c >= 16 && c <= 25);

      if (style === 0) {
        const count = randInt(14, 20);
        for (let i = 0; i < count; i++) {
          const bw = randInt(2, 4);
          const bh = randInt(2, 3);
          const sc = randInt(2, COLS - bw - 2);
          const sr = randInt(2, ROWS - bh - 2);
          for (let r = sr; r < sr + bh; r++) {
            for (let c = sc; c < sc + bw; c++) {
              if (!protectedCell(c, r)) mat[r][c] = "#";
            }
          }
        }
      } else if (style === 1) {
        const rLines = [7, 13, 18];
        for (const rl of rLines) {
          for (let c = 1; c < COLS - 1; c++) {
            if (!protectedCell(c, rl)) mat[rl][c] = "#";
          }
          const gaps = [randInt(3, 10), randInt(17, 23), randInt(30, 36)];
          for (const gx of gaps) {
            for (let d = 0; d < 3; d++) {
              if (gx + d < COLS - 1) mat[rl][gx + d] = ".";
            }
          }
        }
        for (const cv of [randInt(11, 15), randInt(26, 30)]) {
          for (let r = 2; r < 22; r++) {
            if (r === 7 || r === 13 || r === 18) continue;
            if (r >= 9 && r <= 11) continue;
            if (r >= 15 && r <= 16) continue;
            if (Math.random() < 0.72 && !protectedCell(cv, r)) mat[r][cv] = "#";
          }
        }
      } else {
        const segs = randInt(18, 25);
        for (let i = 0; i < segs; i++) {
          const horiz = Math.random() < 0.52;
          const len = randInt(4, 9);
          const sc = randInt(2, COLS - 5);
          const sr = randInt(2, ROWS - 5);
          for (let k = 0; k < len; k++) {
            const c = horiz ? sc + k : sc;
            const r = horiz ? sr : sr + k;
            if (c > 1 && c < COLS - 2 && r > 1 && r < ROWS - 2 && !protectedCell(c, r)) {
              mat[r][c] = "#";
            }
          }
        }
      }

      let bfs = bfsReachable(mat, p1c, p1r);
      if (!bfs.visited.has("20,1") || !bfs.visited.has("21,1") || !bfs.visited.has(`${p2c},${p2r}`)) {
        carvePath(mat, p1c, p1r, 20, 1);
        carvePath(mat, p2c, p2r, 21, 1);
        bfs = bfsReachable(mat, p1c, p1r);
      }

      const keyCandidates = bfs.list.filter(([c, r]) => {
        const dSpawn = Math.hypot(c - 20.5, r - 23);
        const dExit = Math.hypot(c - 20.5, r - 1);
        return dSpawn >= 14 && dExit >= 6 && r <= 18;
      });
      if (!keyCandidates.length) continue;
      const [kc, kr] = keyCandidates[randInt(0, keyCandidates.length - 1)];
      mat[kr][kc] = "K";

      // Peti Potion C (3 s/d 5 peti per dungeon)
      const targetChests = randInt(3, 5);
      const chestPool = shuffle(
        bfs.list.filter(([c, r]) => {
          if (mat[r][c] !== ".") return false;
          if (Math.hypot(c - 20.5, r - 23) < 6.5) return false;
          if (Math.hypot(c - 20.5, r - 1) < 4) return false;
          if (Math.hypot(c - kc, r - kr) < 3) return false;
          return true;
        })
      );
      const chestCoords = [];
      for (const [cc, cr] of chestPool) {
        if (chestCoords.length >= targetChests) break;
        if (chestCoords.some(([ox, oy]) => Math.hypot(cc - ox, cr - oy) < 6.5)) continue;
        mat[cr][cc] = "C";
        chestCoords.push([cc, cr]);
      }
      if (chestCoords.length < 2) continue;

      const barrelPool = shuffle(
        bfs.list.filter(([c, r]) => {
          if (mat[r][c] !== ".") return false;
          if (Math.hypot(c - 20.5, r - 23) < 4.5) return false;
          if (Math.hypot(c - kc, r - kr) < 2) return false;
          if (chestCoords.some(([ox, oy]) => Math.hypot(c - ox, r - oy) < 2)) return false;
          if (r <= 3 && c >= 17 && c <= 24) return false;
          return true;
        })
      );
      let placedB = 0;
      const targetB = randInt(10, 14);
      for (const [bc, br] of barrelPool) {
        if (placedB >= targetB) break;
        mat[br][bc] = "B";
        const test = bfsReachable(mat, p1c, p1r);
        const chestsOk = chestCoords.every(([cx, cy]) => test.visited.has(`${cx},${cy}`));
        if (
          test.visited.has(`${kc},${kr}`) &&
          test.visited.has("20,1") &&
          test.visited.has("21,1") &&
          test.visited.has(`${p2c},${p2r}`) &&
          chestsOk
        ) {
          placedB++;
        } else {
          mat[br][bc] = ".";
        }
      }

      const finalBfs = bfsReachable(mat, p1c, p1r);

      const spikePool = shuffle(
        finalBfs.list.filter(([c, r]) => {
          if (mat[r][c] !== ".") return false;
          if (Math.hypot(c - 20.5, r - 23) < 4.5) return false;
          if (Math.hypot(c - kc, r - kr) < 2) return false;
          if (chestCoords.some(([ox, oy]) => Math.hypot(c - ox, r - oy) < 2)) return false;
          if (r <= 2 && c >= 18 && c <= 23) return false;
          return true;
        })
      );
      const targetSp = Math.min(spikePool.length, 9 + stageIdx * 2);
      for (let i = 0; i < targetSp; i++) {
        const [sc, sr] = spikePool[i];
        mat[sr][sc] = "^";
      }

      const enemyPool = shuffle(
        finalBfs.list.filter(([c, r]) => {
          if (mat[r][c] !== ".") return false;
          return Math.hypot(c - 20.5, r - 23) >= 7.5;
        })
      );
      const recipe = [];
      const slimes = stageIdx === 0 ? 5 : stageIdx === 1 ? 5 : 6;
      const bats = stageIdx === 0 ? 3 : stageIdx === 1 ? 4 : 5;
      const goblins = stageIdx === 0 ? 1 : stageIdx === 1 ? 2 : stageIdx === 2 ? 3 : 5;
      for (let i = 0; i < slimes; i++) recipe.push("s");
      for (let i = 0; i < bats; i++) recipe.push("b");
      for (let i = 0; i < goblins; i++) recipe.push("g");

      for (let i = 0; i < Math.min(recipe.length, enemyPool.length); i++) {
        const [ec, er] = enemyPool[i];
        mat[er][ec] = recipe[i];
      }

      mat[p1r][p1c] = "1";
      mat[p2r][p2c] = "2";
      return mat.map((row) => row.join(""));
    }

    // Fallback super aman
    const fb = makeEmptyMatrix();
    fb[8][10] = "#"; fb[8][11] = "#"; fb[8][30] = "#"; fb[8][31] = "#";
    fb[16][10] = "#"; fb[16][31] = "#";
    fb[3][5] = "K";
    fb[12][6] = "C"; fb[12][35] = "C"; fb[4][34] = "C";
    fb[7][18] = "s"; fb[10][24] = "b"; fb[14][14] = "b"; fb[6][29] = "s"; fb[10][12] = "g";
    fb[p1r][p1c] = "1"; fb[p2r][p2c] = "2";
    return fb.map((row) => row.join(""));
  }

  // ===================== PARSER PETA =====================
  function buildMapFromLines(lines, stageIdx, mapVersion) {
    currentMapLines = lines.slice();
    grid = [];
    torches = [];
    spikes = [];
    barrels = [];
    banners = [];

    let p1Spawn = { x: 19 * TILE + TILE / 2, y: 23 * TILE + TILE / 2 };
    let p2Spawn = { x: 22 * TILE + TILE / 2, y: 23 * TILE + TILE / 2 };
    let keySpawn = null;
    let bossSpawn = null;
    const exitCols = [];
    const enemySpawns = [];
    const chestSpawns = [];

    for (let r = 0; r < ROWS; r++) {
      const row = [];
      const line = lines[r] || "";
      for (let c = 0; c < COLS; c++) {
        const ch = line[c] || "#";
        const cx = c * TILE + TILE / 2;
        const cy = r * TILE + TILE / 2;
        if (ch === "#") {
          row.push("#");
          if (r === 0 && (c === 3 || c === 10 || c === 17 || c === 24 || c === 31 || c === 38)) {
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
          else if (ch === "X") bossSpawn = { x: cx, y: cy };
          else if (ch === "C") chestSpawns.push({ x: cx, y: cy });
          else if (ch === "s") enemySpawns.push({ type: "slime", x: cx, y: cy });
          else if (ch === "b") enemySpawns.push({ type: "bat", x: cx, y: cy });
          else if (ch === "g") enemySpawns.push({ type: "goblin", x: cx, y: cy });
        }
      }
      grid.push(row);
    }

    const exitX = exitCols.length ? exitCols.reduce((a, b) => a + b, 0) / exitCols.length : W / 2;
    localMapVersion = mapVersion;
    needCamSnap = true;
    return { p1Spawn, p2Spawn, keySpawn, bossSpawn, exitPos: { x: exitX, y: TILE * 0.52 }, enemySpawns, chestSpawns };
  }

  function createEnemyObj(type, x, y) {
    const cfg =
      type === "goblin"
        ? { hp: 3, speed: 102, r: 17, dmg: 20 }
        : type === "bat"
        ? { hp: 1, speed: 134, r: 15, dmg: 12 }
        : { hp: 2, speed: 80, r: 16, dmg: 15 };
    return {
      x,
      y,
      type,
      hp: cfg.hp,
      maxHp: cfg.hp,
      speed: cfg.speed,
      r: cfg.r,
      dmg: cfg.dmg,
      stun: 0,
      hit: 0,
      dir: Math.random() * Math.PI * 2,
      wanderTimer: 0.6 + Math.random() * 1.4,
    };
  }

  function loadStage(stageIdx, fullReset = false) {
    const lines = generateStageLines(stageIdx);
    state.mapVersion += 1;
    const info = buildMapFromLines(lines, stageIdx, state.mapVersion);

    state.stage = stageIdx;
    state.hasKey = false;
    state.bossDefeated = false;
    state.tension = 0;
    state.spikePhase = 0;
    state.shake = 0;
    state.stageClearTimer = 0;
    state.keyPos = info.keySpawn || { x: -999, y: -999 };
    state.exitPos = info.exitPos;
    state.chests = info.chestSpawns.map((s) => ({ x: s.x, y: s.y, opened: false }));
    state.groundPotions = [];
    state.bossProjectiles = [];
    state.slashes = [];
    state.stunWaves = [];
    state.particles = [];
    state.floatTexts = [];

    const prevP1Hp = fullReset ? MAX_HP : Math.min(MAX_HP, state.p1.hp + 10);
    const prevP2Hp = fullReset ? MAX_HP : Math.min(MAX_HP, state.p2.hp + 10);
    const prevP1Pot = fullReset ? 0 : state.p1.potions;
    const prevP2Pot = fullReset ? 0 : state.p2.potions;

    state.p1 = createPlayer(info.p1Spawn.x, info.p1Spawn.y, -Math.PI / 2);
    state.p2 = createPlayer(info.p2Spawn.x, info.p2Spawn.y, -Math.PI / 2);
    state.p1.hp = prevP1Hp;
    state.p2.hp = prevP2Hp;
    state.p1.potions = prevP1Pot;
    state.p2.potions = prevP2Pot;

    state.enemies = info.enemySpawns.map((s) => createEnemyObj(s.type, s.x, s.y));

    if (stageIdx === BOSS_STAGE_INDEX && info.bossSpawn) {
      state.boss = {
        x: info.bossSpawn.x,
        y: info.bossSpawn.y,
        hp: 20,
        maxHp: 20,
        r: BOSS_RADIUS,
        stun: 0,
        hit: 0,
        dir: Math.PI / 2,
        phase: 1,
        mode: "chase",
        timer: 1.8,
        dashVx: 0,
        dashVy: 0,
        attackCount: 0,
        targetX: info.p2Spawn.x,
        targetY: info.p2Spawn.y,
      };
      queueSfx("boss_roar");
      addFloatText(info.bossSpawn.x, info.bossSpawn.y - 46, "RAJA BESI MUNCUL!", "#ff6b6b", 1.8);
    } else {
      state.boss = null;
    }

    if (fullReset) {
      state.time = 0;
      state.kills = 0;
      state.totalChestsOpened = 0;
      state.failReason = "";
    }
    state.status = "playing";
    lastEndShown = "";
    endOverlay.classList.add("hidden");
    updateCamera(0, true);

    if (role === "host") {
      sendMapToClient();
      sendSnapshot();
    }
  }

  function syncViewButtons() {
    const isLocal = role === "local";
    btnViewToggle.classList.toggle("hidden", !isLocal);
    if (isLocal) {
      const view = getViewerRole();
      btnViewToggle.textContent = view === "p1" ? "👁 P1" : "👁 P2";
      btnViewToggle.classList.toggle("active-toggle", view === "p2");
    }
    p1Tag.classList.toggle("hidden", getViewerRole() !== "p1");
    p2Tag.classList.toggle("hidden", getViewerRole() !== "p2");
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
        p2MovePad.classList.remove("hidden");
        btnDualStun.classList.remove("hidden");
        btnActPrimary.classList.remove("stun-style");
        actPrimaryLabel.textContent = "⚔ TEBAS";
        btnActSecondary.classList.add("hidden");
        btnSwitchRole.classList.add("hidden");
        btnDualToggle.textContent = "2 STICK";
      } else {
        moveLabel.textContent = localActiveHero === "p1" ? "GERAK P1" : "GERAK P2";
        p2MovePad.classList.add("hidden");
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
      p2MovePad.classList.add("hidden");
      btnDualStun.classList.add("hidden");
      btnActSecondary.classList.add("hidden");
      moveLabel.textContent = "GERAK P1";
      btnActPrimary.classList.add("stun-style");
      actPrimaryLabel.textContent = "⚡ STUN";
    } else {
      localTouchBar.classList.add("hidden");
      p2MovePad.classList.add("hidden");
      btnDualStun.classList.add("hidden");
      btnActSecondary.classList.add("hidden");
      moveLabel.textContent = "GERAK P2";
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
      localViewRole = "p1";
      localActiveHero = "p1";
      controlsHint.textContent =
        "P1: WASD + Spasi (Stun dekat) + E (Potion) | P2: Panah + Enter/Shift (Tebas) + H (Potion) | TAB: Ganti Layar P1/P2";
      loadStage(0, true);
    } else if (role === "host") {
      controlsHint.textContent =
        "KAMU P1 (PENUNTUN): Tuntun P2 ke Peti, Kunci & Gerbang! WASD / Analog • Spasi / ⚡ Stun • E / 🧪 Potion";
      loadStage(0, true);
    } else {
      controlsHint.textContent =
        "KAMU P2 (PETARUNG): Gelap! Ikuti cahaya P1! WASD / Analog • Spasi / ⚔ Tebas • E/H / 🧪 Potion";
      grid = [];
      localMapVersion = -1;
      needCamSnap = true;
      state.status = "playing";
      lastEndShown = "";
      endOverlay.classList.add("hidden");
      if (conn && conn.open) conn.send({ type: "req_map" });
    }
    syncViewButtons();
    syncTouchUI();
  }

  // ===================== COLLISION & RAYCAST =====================
  function isSolidTile(c, r, forLight = false) {
    if (c < 0 || r < 0 || c >= COLS || r >= ROWS) return true;
    const t = grid[r][c];
    if (t === "#") return true;
    if (t === "B") return !forLight;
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
    let blocked = false;
    const nx = ent.x + dx;
    if (!overlapsWall(nx, ent.y, radius)) ent.x = nx;
    else blocked = true;
    const ny = ent.y + dy;
    if (!overlapsWall(ent.x, ny, radius)) ent.y = ny;
    else blocked = true;
    return blocked;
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

  function hasLineOfSight(x1, y1, x2, y2, forLight = true) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const d = Math.hypot(dx, dy);
    const steps = Math.max(1, Math.floor(d / 18));
    for (let i = 1; i < steps; i++) {
      const t = i / steps;
      const c = Math.floor((x1 + dx * t) / TILE);
      const r = Math.floor((y1 + dy * t) / TILE);
      if (isSolidTile(c, r, forLight)) return false;
    }
    return true;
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
    if (d < 86) return true;
    if (d > FLASH_DIST) return false;
    const ang = Math.atan2(dy, dx);
    if (Math.abs(normAngle(ang - state.p1.angle)) > FLASH_HALF_ANGLE) return false;
    return hasLineOfSight(state.p1.x, state.p1.y, x, y, true);
  }

  // ===================== PARTIKEL, POTION, PETI & SKILL =====================
  function spawnParticles(x, y, color, count = 8, speed = 135) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = (0.35 + Math.random() * 0.75) * speed;
      state.particles.push({
        x,
        y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp,
        life: 0.25 + Math.random() * 0.28,
        maxLife: 0.53,
        color,
        size: 3 + Math.floor(Math.random() * 4),
      });
    }
    if (state.particles.length > 110) state.particles.splice(0, state.particles.length - 110);
  }

  function openChest(ch) {
    if (ch.opened) return;
    ch.opened = true;
    state.totalChestsOpened += 1;
    queueSfx("chest");
    spawnParticles(ch.x, ch.y - 6, "#ffe066", 14, 140);
    spawnParticles(ch.x, ch.y - 6, "#ff4f87", 10, 120);

    const offsets = [[0, 26], [26, 10], [-26, 10], [0, -24], [0, 0]];
    let dropX = ch.x;
    let dropY = ch.y + 18;
    for (const [ox, oy] of offsets) {
      if (!overlapsWall(ch.x + ox, ch.y + oy, 10)) {
        dropX = ch.x + ox;
        dropY = ch.y + oy;
        break;
      }
    }
    state.groundPotions.push({ x: dropX, y: dropY, age: 0 });
    addFloatText(ch.x, ch.y - 26, "POTION +30%!", "#ffa8c5", 1.15);
  }

  function usePotion(player) {
    if (state.status !== "playing") return;
    if (player.potions <= 0) {
      queueSfx("potion_empty");
      addFloatText(player.x, player.y - 30, "POTION KOSONG!", "#ff9c9c", 0.75);
      return;
    }
    if (player.hp >= player.maxHp) {
      queueSfx("potion_empty");
      addFloatText(player.x, player.y - 30, "HP PENUH!", "#ffe066", 0.75);
      return;
    }
    const before = player.hp;
    player.hp = Math.min(player.maxHp, player.hp + POTION_HEAL);
    player.potions -= 1;
    const gained = Math.round(player.hp - before);
    spawnParticles(player.x, player.y, "#69db7c", 14, 140);
    spawnParticles(player.x, player.y, "#ff4f87", 10, 120);
    addFloatText(player.x, player.y - 34, `+${gained}% HP`, "#69db7c", 1.0);
    queueSfx("potion");
  }

  function damagePlayer(player, label, amount, srcX, srcY) {
    if (player.inv > 0 || state.status !== "playing") return;
    const dmg = Math.max(1, Math.round(amount));
    player.hp = Math.max(0, player.hp - dmg);
    player.inv = 1.1;
    state.shake = Math.max(state.shake, 10);
    const dx = player.x - srcX;
    const dy = player.y - srcY;
    const len = Math.hypot(dx, dy) || 1;
    moveCircle(player, (dx / len) * 24, (dy / len) * 24, PLAYER_RADIUS);
    spawnParticles(player.x, player.y, "#e03131", 12, 155);
    addFloatText(player.x, player.y - 32, `-${dmg}%`, "#ff6b6b", 0.8);
    queueSfx("hurt");

    if (player.hp <= 0) {
      triggerGameOver(`${label} GUGUR (0%)! SATU MATI = KALAH BARENG!`);
    }
  }

  function triggerGameOver(reason) {
    state.status = "gameover";
    state.failReason = reason;
    state.shake = 16;
    queueSfx("gameover");
    if (role === "host") sendSnapshot();
  }

  // Skill P1 (NERFED): stun jarak dekat + kerucut pendek, 0 DMG, terhalang dinding
  function triggerP1Pulse() {
    if (state.status !== "playing" || state.p1.pulseCd > 0) return;
    const p1 = state.p1;
    p1.pulseCd = STUN_COOLDOWN;
    p1.pulseTimer = 0.36;
    state.stunWaves.push({ x: p1.x, y: p1.y, angle: p1.angle, life: 0.34, maxLife: 0.34 });
    state.shake = Math.max(state.shake, 5);
    queueSfx("pulse");
    spawnParticles(p1.x, p1.y, "#ffd966", 9, 110);
    spawnParticles(p1.x, p1.y, "#48d6eb", 7, 95);

    const canStun = (tx, ty) => {
      const dx = tx - p1.x;
      const dy = ty - p1.y;
      const d = Math.hypot(dx, dy);
      const inShortCircle = d <= STUN_RADIUS;
      const inShortCone =
        d <= STUN_CONE_DIST &&
        Math.abs(normAngle(Math.atan2(dy, dx) - p1.angle)) <= STUN_CONE_HALF_ANGLE;
      if (!inShortCircle && !inShortCone) return false;
      return hasLineOfSight(p1.x, p1.y, tx, ty, true);
    };

    for (const e of state.enemies) {
      if (canStun(e.x, e.y)) {
        const dx = e.x - p1.x;
        const dy = e.y - p1.y;
        const d = Math.hypot(dx, dy) || 1;
        e.stun = STUN_ENEMY_DUR;
        moveCircle(e, (dx / d) * 14, (dy / d) * 14, e.r);
        spawnParticles(e.x, e.y, "#ffe066", 6, 90);
        addFloatText(e.x, e.y - 26, "STUN!", "#67e8f9", 0.65);
      }
    }

    if (state.boss && canStun(state.boss.x, state.boss.y)) {
      const b = state.boss;
      b.stun = STUN_BOSS_DUR;
      b.mode = "chase";
      b.timer = 1.6;
      spawnParticles(b.x, b.y, "#67e8f9", 12, 130);
      addFloatText(b.x, b.y - 42, "BOSS STUN! CRIT!", "#67e8f9", 1.0);
    }
  }

  // Skill P2: Tebasan Pedang (arah mengikuti analog berjalan!)
  function triggerP2Attack() {
    if (state.status !== "playing" || state.p2.atkCd > 0) return;
    const p2 = state.p2;
    p2.atkCd = SWORD_CD;
    state.slashes.push({ x: p2.x, y: p2.y, angle: p2.angle, life: 0.2 });
    queueSfx("slash");

    // Tebasan juga bisa membuka peti terdekat
    for (const ch of state.chests) {
      if (ch.opened) continue;
      if (Math.hypot(ch.x - p2.x, ch.y - p2.y) <= 78) openChest(ch);
    }

    for (let i = state.enemies.length - 1; i >= 0; i--) {
      const e = state.enemies[i];
      const dx = e.x - p2.x;
      const dy = e.y - p2.y;
      const d = Math.hypot(dx, dy);
      if (d <= SWORD_RANGE + e.r) {
        const angDiff = Math.abs(normAngle(Math.atan2(dy, dx) - p2.angle));
        if (angDiff <= SWORD_HALF_ARC || d < 36) {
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

    if (state.boss) {
      const b = state.boss;
      const dx = b.x - p2.x;
      const dy = b.y - p2.y;
      const d = Math.hypot(dx, dy);
      if (d <= SWORD_RANGE + 8 + b.r) {
        const angDiff = Math.abs(normAngle(Math.atan2(dy, dx) - p2.angle));
        if (angDiff <= SWORD_HALF_ARC + 0.1 || d < 46) {
          const isCrit = b.stun > 0;
          const dmg = isCrit ? 2 : 1;
          b.hp = Math.max(0, b.hp - dmg);
          b.hit = 0.16;
          state.shake = Math.max(state.shake, isCrit ? 9 : 6);
          spawnParticles(b.x, b.y, isCrit ? "#ffe066" : "#ff922b", isCrit ? 16 : 10, isCrit ? 200 : 145);
          addFloatText(b.x, b.y - 38, isCrit ? "CRIT! -2" : "-1", isCrit ? "#ffe066" : "#ff8787", 0.85);
          queueSfx(isCrit ? "crit" : "hit");

          if (b.hp <= b.maxHp / 2 && b.phase === 1) {
            b.phase = 2;
            queueSfx("boss_roar");
            addFloatText(b.x, b.y - 54, "FASE 2: MURKA!", "#ff2a3c", 1.5);
            spawnParticles(b.x, b.y, "#ff2a3c", 22, 220);
          }

          if (b.hp <= 0) {
            const dropX = Math.max(TILE * 2, Math.min(W - TILE * 2, b.x));
            const dropY = Math.max(TILE * 2, Math.min(H - TILE * 2, b.y));
            state.boss = null;
            state.bossDefeated = true;
            state.bossProjectiles = [];
            state.keyPos = { x: dropX, y: dropY };
            state.kills += 1;
            state.shake = 18;
            spawnParticles(dropX, dropY, "#ffe066", 34, 280);
            spawnParticles(dropX, dropY, "#ff2a3c", 26, 250);
            queueSfx("boss_die");
            addFloatText(dropX, dropY - 40, "RAJA BESI TUMBANG!", "#38c172", 2.0);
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

  function findSafeSpotNear(x, y, radius) {
    for (let ring = 0; ring <= 4; ring++) {
      for (let i = 0; i < 8; i++) {
        const a = (Math.PI * 2 * i) / 8;
        const d = ring * 38;
        const tx = Math.max(TILE * 2, Math.min(W - TILE * 2, x + Math.cos(a) * d));
        const ty = Math.max(TILE * 2, Math.min(H - TILE * 2, y + Math.sin(a) * d));
        if (!overlapsWall(tx, ty, radius)) return { x: tx, y: ty };
      }
    }
    return { x, y };
  }

  function updateBoss(dt) {
    const b = state.boss;
    if (!b) return;
    b.hit = Math.max(0, b.hit - dt);

    const p1 = state.p1;
    const p2 = state.p2;
    const d1 = Math.hypot(p1.x - b.x, p1.y - b.y);
    const d2 = Math.hypot(p2.x - b.x, p2.y - b.y);
    const target = d1 <= d2 ? p1 : p2;

    if (b.stun > 0) {
      b.stun = Math.max(0, b.stun - dt);
      if (Math.hypot(b.x - p1.x, b.y - p1.y) < b.r + PLAYER_RADIUS - 6) damagePlayer(p1, "P1", 20, b.x, b.y);
      if (Math.hypot(b.x - p2.x, b.y - p2.y) < b.r + PLAYER_RADIUS - 6) damagePlayer(p2, "P2", 20, b.x, b.y);
      return;
    }

    b.timer -= dt;
    if (b.mode === "chase") {
      const ang = Math.atan2(target.y - b.y, target.x - b.x);
      b.dir = ang;
      const spd = b.phase === 2 ? 102 : 78;
      moveCircle(b, Math.cos(ang) * spd * dt, Math.sin(ang) * spd * dt, b.r);

      if (b.timer <= 0) {
        b.attackCount += 1;
        if (b.attackCount % 3 === 0 && state.enemies.length < 4) {
          const s1 = findSafeSpotNear(b.x - 140, b.y + 40, 16);
          const s2 = findSafeSpotNear(b.x + 140, b.y + 40, 16);
          state.enemies.push(createEnemyObj(b.phase === 2 ? "bat" : "slime", s1.x, s1.y));
          state.enemies.push(createEnemyObj("bat", s2.x, s2.y));
          spawnParticles(s1.x, s1.y, "#9c5bff", 14, 150);
          spawnParticles(s2.x, s2.y, "#9c5bff", 14, 150);
          addFloatText(b.x, b.y - 44, "PANGGIL PASUKAN!", "#c59aff", 1.1);
          queueSfx("boss_roar");
          b.timer = b.phase === 2 ? 1.8 : 2.3;
        } else if (b.attackCount % 2 === 1) {
          b.mode = "telegraph";
          b.timer = b.phase === 2 ? 0.55 : 0.72;
          b.targetX = target.x;
          b.targetY = target.y;
          b.dir = Math.atan2(target.y - b.y, target.x - b.x);
          queueSfx("boss_warn");
        } else {
          b.mode = "shoot_windup";
          b.timer = 0.45;
          b.dir = Math.atan2(target.y - b.y, target.x - b.x);
          queueSfx("boss_warn");
        }
      }
    } else if (b.mode === "telegraph") {
      if (b.timer <= 0) {
        b.mode = "dash";
        b.timer = 0.44;
        const speed = b.phase === 2 ? 470 : 415;
        b.dashVx = Math.cos(b.dir) * speed;
        b.dashVy = Math.sin(b.dir) * speed;
        queueSfx("boss_dash");
      }
    } else if (b.mode === "dash") {
      const hitWall = moveCircle(b, b.dashVx * dt, b.dashVy * dt, b.r);
      if (Math.random() < 0.6) spawnParticles(b.x, b.y, "#ff4757", 2, 70);
      if (hitWall || b.timer <= 0) {
        b.mode = "recover";
        b.timer = 0.55;
        if (hitWall) {
          state.shake = Math.max(state.shake, 10);
          spawnParticles(b.x, b.y, "#ffd43b", 12, 160);
        }
      }
    } else if (b.mode === "shoot_windup") {
      if (b.timer <= 0) {
        const count = b.phase === 2 ? 8 : 5;
        const spd = b.phase === 2 ? 245 : 204;
        if (b.phase === 2) {
          for (let i = 0; i < count; i++) {
            const a = b.dir + (Math.PI * 2 * i) / count;
            state.bossProjectiles.push({
              x: b.x + Math.cos(a) * 24,
              y: b.y + Math.sin(a) * 24,
              vx: Math.cos(a) * spd,
              vy: Math.sin(a) * spd,
              r: 9,
              life: 3.8,
            });
          }
        } else {
          const spread = 0.28;
          for (let i = 0; i < count; i++) {
            const a = b.dir + (i - (count - 1) / 2) * spread;
            state.bossProjectiles.push({
              x: b.x + Math.cos(a) * 24,
              y: b.y + Math.sin(a) * 24,
              vx: Math.cos(a) * spd,
              vy: Math.sin(a) * spd,
              r: 9,
              life: 3.8,
            });
          }
        }
        queueSfx("boss_fire");
        b.mode = "recover";
        b.timer = 0.45;
      }
    } else if (b.mode === "recover") {
      if (b.timer <= 0) {
        b.mode = "chase";
        b.timer = b.phase === 2 ? 1.55 : 2.15;
      }
    }

    const contactDmg = b.mode === "dash" ? 28 : 22;
    if (Math.hypot(b.x - p1.x, b.y - p1.y) < b.r + PLAYER_RADIUS - 3) damagePlayer(p1, "P1", contactDmg, b.x, b.y);
    if (Math.hypot(b.x - p2.x, b.y - p2.y) < b.r + PLAYER_RADIUS - 3) damagePlayer(p2, "P2", contactDmg, b.x, b.y);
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
    for (let i = state.floatTexts.length - 1; i >= 0; i--) {
      const f = state.floatTexts[i];
      f.y -= dt * 36;
      f.life -= dt;
      if (f.life <= 0) state.floatTexts.splice(i, 1);
    }

    if (state.status === "stageclear") {
      state.stageClearTimer -= dt;
      if (state.stageClearTimer <= 0) {
        if (state.stage + 1 < TOTAL_STAGES) {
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

    // Input P1 (arah lentera menyatu dengan arah analog/jalan)
    const p1 = state.p1;
    p1.inv = Math.max(0, p1.inv - dt);
    p1.pulseCd = Math.max(0, p1.pulseCd - dt);
    p1.pulseTimer = Math.max(0, p1.pulseTimer - dt);

    const p1UsesMoveJoy = role === "host" || (role === "local" && (localDualPad || localActiveHero === "p1"));
    const p1JoyX = p1UsesMoveJoy ? moveJoy.x : 0;
    const p1JoyY = p1UsesMoveJoy ? moveJoy.y : 0;

    const p1Up = keys.has("KeyW") || (role === "host" && keys.has("ArrowUp"));
    const p1Down = keys.has("KeyS") || (role === "host" && keys.has("ArrowDown"));
    const p1Left = keys.has("KeyA") || (role === "host" && keys.has("ArrowLeft"));
    const p1Right = keys.has("KeyD") || (role === "host" && keys.has("ArrowRight"));

    const a1 = combineInput(p1Up, p1Down, p1Left, p1Right, p1JoyX, p1JoyY);
    p1.moving = a1.moving;
    if (a1.moving) {
      moveCircle(p1, a1.x * PLAYER_SPEED * dt, a1.y * PLAYER_SPEED * dt, PLAYER_RADIUS);
      p1.angle = Math.atan2(a1.y, a1.x);
      p1.walkAnim += dt * 11;
    }

    // Input P2 (arah pedang menyatu dengan arah analog/jalan)
    const p2 = state.p2;
    p2.inv = Math.max(0, p2.inv - dt);
    p2.atkCd = Math.max(0, p2.atkCd - dt);

    let a2;
    if (role === "local") {
      const p2Jx = localDualPad ? p2MoveJoy.x : localActiveHero === "p2" ? moveJoy.x : 0;
      const p2Jy = localDualPad ? p2MoveJoy.y : localActiveHero === "p2" ? moveJoy.y : 0;
      a2 = combineInput(
        keys.has("ArrowUp"),
        keys.has("ArrowDown"),
        keys.has("ArrowLeft"),
        keys.has("ArrowRight"),
        p2Jx,
        p2Jy
      );
    } else {
      a2 = combineInput(
        remoteP2Input.up,
        remoteP2Input.down,
        remoteP2Input.left,
        remoteP2Input.right,
        remoteP2Input.mx,
        remoteP2Input.my
      );
      if (remoteP2Input.attack) {
        triggerP2Attack();
        remoteP2Input.attack = false;
      }
      if (remoteP2Input.usePotion) {
        usePotion(p2);
        remoteP2Input.usePotion = false;
      }
    }
    p2.moving = a2.moving;
    if (a2.moving) {
      moveCircle(p2, a2.x * PLAYER_SPEED * dt, a2.y * PLAYER_SPEED * dt, PLAYER_RADIUS);
      p2.angle = Math.atan2(a2.y, a2.x);
      p2.walkAnim += dt * 11;
    }

    // Tegangan Kabel Sihir
    const tetherDist = Math.hypot(p2.x - p1.x, p2.y - p1.y);
    if (tetherDist >= TETHER_SNAP) {
      spawnParticles((p1.x + p2.x) / 2, (p1.y + p2.y) / 2, "#48d6eb", 26, 260);
      spawnParticles((p1.x + p2.x) / 2, (p1.y + p2.y) / 2, "#e03131", 20, 230);
      queueSfx("snap");
      triggerGameOver("KABEL SIHIR PUTUS! TERLALU JAUH!");
      return;
    } else if (tetherDist >= TETHER_DANGER) {
      state.tension = Math.min(1, state.tension + dt * 0.9);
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

    // Buka peti otomatis saat salah satu pemain mendekat
    for (const ch of state.chests) {
      if (ch.opened) continue;
      if (Math.hypot(p1.x - ch.x, p1.y - ch.y) < 42 || Math.hypot(p2.x - ch.x, p2.y - ch.y) < 42) {
        openChest(ch);
      }
    }

    // Ambil potion yang keluar dari peti
    for (let i = state.groundPotions.length - 1; i >= 0; i--) {
      const gp = state.groundPotions[i];
      gp.age += dt;
      if (gp.age < 0.35) continue;
      const d1 = Math.hypot(p1.x - gp.x, p1.y - gp.y);
      const d2 = Math.hypot(p2.x - gp.x, p2.y - gp.y);
      let picker = null;
      if (d1 < 34 && d1 <= d2 && p1.potions < MAX_POTIONS) picker = p1;
      else if (d2 < 34 && p2.potions < MAX_POTIONS) picker = p2;
      else if (d1 < 34 && p1.potions < MAX_POTIONS) picker = p1;
      if (picker) {
        picker.potions += 1;
        spawnParticles(gp.x, gp.y, "#ff4f87", 12, 130);
        addFloatText(gp.x, gp.y - 22, "+1 POTION", "#ffa8c5", 0.9);
        queueSfx("pickup_potion");
        state.groundPotions.splice(i, 1);
      }
    }

    // Duri besi
    if (spikesActive) {
      for (const sp of spikes) {
        if (Math.hypot(p1.x - sp.x, p1.y - sp.y) < 22) damagePlayer(p1, "P1", 16, sp.x, sp.y);
        if (Math.hypot(p2.x - sp.x, p2.y - sp.y) < 22) damagePlayer(p2, "P2", 16, sp.x, sp.y);
      }
    }

    // Ambil Kunci Emas
    const keyActive = state.stage < BOSS_STAGE_INDEX || state.bossDefeated;
    if (keyActive && !state.hasKey && state.keyPos.x >= 0) {
      const k = state.keyPos;
      if (Math.hypot(p1.x - k.x, p1.y - k.y) < 34 || Math.hypot(p2.x - k.x, p2.y - k.y) < 34) {
        state.hasKey = true;
        spawnParticles(k.x, k.y, "#ffe066", 20, 175);
        addFloatText(k.x, k.y - 26, "GERBANG TERBUKA!", "#38c172", 1.2);
        queueSfx("key");
      }
    }

    // Gerbang Keluar
    if (state.hasKey) {
      const gx = state.exitPos.x;
      const gy = state.exitPos.y + 38;
      if (Math.hypot(p1.x - gx, p1.y - gy) < 76 && Math.hypot(p2.x - gx, p2.y - gy) < 76) {
        state.status = "stageclear";
        state.stageClearTimer = 1.7;
        spawnParticles(gx, gy, "#38c172", 26, 200);
        queueSfx("stage");
        return;
      }
    }

    // Proyektil Boss
    for (let i = state.bossProjectiles.length - 1; i >= 0; i--) {
      const pr = state.bossProjectiles[i];
      pr.x += pr.vx * dt;
      pr.y += pr.vy * dt;
      pr.life -= dt;
      const tc = Math.floor(pr.x / TILE);
      const tr = Math.floor(pr.y / TILE);
      if (pr.life <= 0 || isSolidTile(tc, tr, false)) {
        spawnParticles(pr.x, pr.y, "#ff6b35", 6, 110);
        state.bossProjectiles.splice(i, 1);
        continue;
      }
      if (Math.hypot(pr.x - p1.x, pr.y - p1.y) < pr.r + PLAYER_RADIUS - 2) {
        damagePlayer(p1, "P1", 18, pr.x, pr.y);
        state.bossProjectiles.splice(i, 1);
        continue;
      }
      if (Math.hypot(pr.x - p2.x, pr.y - p2.y) < pr.r + PLAYER_RADIUS - 2) {
        damagePlayer(p2, "P2", 18, pr.x, pr.y);
        state.bossProjectiles.splice(i, 1);
      }
    }

    if (state.boss) updateBoss(dt);

    // AI Monster biasa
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
      const aggro = e.type === "bat" ? 375 : e.type === "goblin" ? 320 : 275;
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

      if (Math.hypot(e.x - p1.x, e.y - p1.y) < e.r + PLAYER_RADIUS - 2) damagePlayer(p1, "P1", e.dmg || 15, e.x, e.y);
      if (Math.hypot(e.x - p2.x, e.y - p2.y) < e.r + PLAYER_RADIUS - 2) damagePlayer(p2, "P2", e.dmg || 15, e.x, e.y);
    }
  }

  // ===================== RENDER MEDIEVAL DUNGEON =====================
  function drawTileMap() {
    const spikeWarn = state.spikePhase >= 2.2 && state.spikePhase < 3.0;
    const spikeOut = state.spikePhase >= 3.0;
    const isBossFloor = state.stage === BOSS_STAGE_INDEX;

    // Cull tile di luar viewport kamera biar enteng di HP
    const cStart = Math.max(0, Math.floor(camX / TILE) - 1);
    const cEnd = Math.min(COLS - 1, Math.ceil((camX + VIEW_W) / TILE) + 1);
    const rStart = Math.max(0, Math.floor(camY / TILE) - 1);
    const rEnd = Math.min(ROWS - 1, Math.ceil((camY + VIEW_H) / TILE) + 1);

    for (let r = rStart; r <= rEnd; r++) {
      for (let c = cStart; c <= cEnd; c++) {
        const x = c * TILE;
        const y = r * TILE;
        const t = grid[r][c];
        const seed = (r * 31 + c * 17) % 13;

        if (t === "#") {
          ctx.fillStyle = (r + c) % 2 === 0 ? "#3b3036" : "#33292f";
          ctx.fillRect(x, y, TILE, TILE);
          ctx.fillStyle = "#564750";
          ctx.fillRect(x + 2, y + 2, TILE - 4, 8);
          ctx.fillRect(x + 2, y + 24, 20, 6);
          ctx.fillRect(x + 26, y + 24, 20, 6);
          ctx.fillStyle = "#1b151a";
          ctx.fillRect(x, y + 21, TILE, 3);
          ctx.fillRect(x + 22, y, 3, 21);
          ctx.fillRect(x + 11, y + 24, 3, 24);
          ctx.fillRect(x + 35, y + 24, 3, 24);
          if (seed === 1 || seed === 7) {
            ctx.fillStyle = isBossFloor ? "#6b1b24" : "#3f5f3a";
            ctx.fillRect(x + 4, y + 18, 9, 4);
            ctx.fillRect(x + 6, y + 22, 5, 3);
          }
          if (r + 1 < ROWS && grid[r + 1][c] !== "#") {
            ctx.fillStyle = "#110d12";
            ctx.fillRect(x, y + TILE - 7, TILE, 7);
          }
        } else if (t === "E") {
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
            ctx.fillStyle = "#827f8c";
            for (let bx = 6; bx < TILE; bx += 11) ctx.fillRect(x + bx, y + 2, 5, TILE - 4);
            ctx.fillStyle = "#b0a9b8";
            ctx.fillRect(x, y + 18, TILE, 5);
            ctx.fillRect(x, y + 34, TILE, 5);
            ctx.fillStyle = "#d4a346";
            ctx.fillRect(x + 18, y + 16, 12, 12);
            ctx.fillStyle = "#1e120a";
            ctx.fillRect(x + 22, y + 20, 4, 5);
          }
        } else {
          const bossCarpet = isBossFloor && c >= 19 && c <= 22 && r >= 2 && r <= 23;
          if (bossCarpet) {
            ctx.fillStyle = c === 20 || c === 21 ? "#6e131a" : "#540c12";
            ctx.fillRect(x, y, TILE, TILE);
            ctx.fillStyle = "#c99738";
            if (c === 19) ctx.fillRect(x + 2, y, 3, TILE);
            if (c === 22) ctx.fillRect(x + TILE - 5, y, 3, TILE);
          } else {
            ctx.fillStyle = (r + c) % 2 === 0 ? "#2d262c" : "#262026";
            ctx.fillRect(x, y, TILE, TILE);
            ctx.fillStyle = "#1b161b";
            ctx.fillRect(x, y + TILE - 2, TILE, 2);
            ctx.fillRect(x + TILE - 2, y, 2, TILE);
            if (seed === 2 || seed === 9) {
              ctx.fillStyle = "#1a1419";
              ctx.fillRect(x + 10, y + 14, 12, 2);
              ctx.fillRect(x + 20, y + 16, 2, 8);
            } else if (seed === 4) {
              ctx.fillStyle = "#3b323a";
              ctx.fillRect(x + 6, y + 6, 8, 3);
              ctx.fillRect(x + 28, y + 30, 6, 3);
            } else if (seed === 11) {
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
    }

    for (const bn of banners) {
      if (bn.x < camX - 40 || bn.x > camX + VIEW_W + 40 || bn.y < camY - 50 || bn.y > camY + VIEW_H + 50) continue;
      const x = bn.x - 10;
      const y = bn.y - 8;
      ctx.fillStyle = "#d4a346";
      ctx.fillRect(x - 3, y, 26, 4);
      ctx.fillStyle = "#5e0006";
      ctx.fillRect(x, y + 4, 20, 26);
      ctx.fillStyle = "#9e1b24";
      ctx.fillRect(x + 3, y + 4, 14, 20);
      ctx.fillStyle = "#5e0006";
      ctx.fillRect(x, y + 30, 7, 5);
      ctx.fillRect(x + 13, y + 30, 7, 5);
      ctx.fillStyle = "#e0b354";
      ctx.fillRect(x + 8, y + 10, 4, 12);
      ctx.fillRect(x + 5, y + 14, 10, 3);
    }

    for (const br of barrels) {
      if (br.x < camX - 40 || br.x > camX + VIEW_W + 40 || br.y < camY - 40 || br.y > camY + VIEW_H + 40) continue;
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

    for (const sp of spikes) {
      if (sp.x < camX - 40 || sp.x > camX + VIEW_W + 40 || sp.y < camY - 40 || sp.y > camY + VIEW_H + 40) continue;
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

    const fl = Math.sin(performance.now() * 0.013);
    for (const t of torches) {
      if (t.x < camX - 40 || t.x > camX + VIEW_W + 40 || t.y < camY - 40 || t.y > camY + VIEW_H + 40) continue;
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

  function drawChests() {
    const glow = 0.22 + 0.08 * Math.sin(performance.now() * 0.005);
    for (const ch of state.chests) {
      const x = Math.round(ch.x);
      const y = Math.round(ch.y);
      ctx.fillStyle = "rgba(0,0,0,0.48)";
      ctx.beginPath();
      ctx.ellipse(x, y + 14, 18, 7, 0, 0, Math.PI * 2);
      ctx.fill();

      if (!ch.opened) {
        ctx.fillStyle = `rgba(255, 200, 80, ${glow})`;
        ctx.beginPath();
        ctx.arc(x, y + 2, 24, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#1d120b";
        ctx.fillRect(x - 16, y - 12, 32, 26);
        ctx.fillStyle = "#7c4720";
        ctx.fillRect(x - 14, y - 10, 28, 22);
        ctx.fillStyle = "#a35f2c";
        ctx.fillRect(x - 14, y - 10, 28, 8);
        ctx.fillStyle = "#d4a346";
        ctx.fillRect(x - 14, y - 2, 28, 3);
        ctx.fillRect(x - 11, y - 10, 3, 22);
        ctx.fillRect(x + 8, y - 10, 3, 22);
        ctx.fillStyle = "#ffe066";
        ctx.fillRect(x - 4, y - 3, 8, 8);
        ctx.fillStyle = "#2b1c08";
        ctx.fillRect(x - 1, y, 2, 3);
      } else {
        ctx.fillStyle = "#1d120b";
        ctx.fillRect(x - 16, y - 2, 32, 16);
        ctx.fillStyle = "#5c3417";
        ctx.fillRect(x - 14, y, 28, 12);
        ctx.fillStyle = "#140c0a";
        ctx.fillRect(x - 12, y - 1, 24, 7);
        ctx.fillStyle = "#1d120b";
        ctx.fillRect(x - 16, y - 16, 32, 13);
        ctx.fillStyle = "#7c4720";
        ctx.fillRect(x - 14, y - 14, 28, 9);
        ctx.fillStyle = "#d4a346";
        ctx.fillRect(x - 14, y - 10, 28, 2);
      }
    }
  }

  function drawGroundPotions() {
    const t = performance.now() * 0.006;
    for (const gp of state.groundPotions) {
      const bob = Math.sin(t + gp.x * 0.05) * 3.5;
      ctx.fillStyle = "rgba(0,0,0,0.42)";
      ctx.beginPath();
      ctx.ellipse(gp.x, gp.y + 12, 10, 4, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "rgba(255, 79, 135, 0.28)";
      ctx.beginPath();
      ctx.arc(gp.x, gp.y - 2 + bob, 16, 0, Math.PI * 2);
      ctx.fill();

      drawPixelMatrix(SPRITE_POTION, PAL_POTION, gp.x, gp.y - 2 + bob, 2.2, false, false);
    }
  }

  function drawKey() {
    const keyActive = state.stage < BOSS_STAGE_INDEX || state.bossDefeated;
    if (!keyActive || state.hasKey || state.keyPos.x < 0) return;

    const bob = Math.sin(performance.now() * 0.006) * 4;
    const x = state.keyPos.x;
    const y = state.keyPos.y + bob;

    ctx.fillStyle = "#483f44";
    ctx.fillRect(state.keyPos.x - 14, state.keyPos.y + 10, 28, 10);
    ctx.fillStyle = "#695d62";
    ctx.fillRect(state.keyPos.x - 11, state.keyPos.y + 10, 22, 4);

    ctx.fillStyle = "rgba(255, 217, 102, 0.28)";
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

  function drawBoss() {
    const b = state.boss;
    if (!b) return;
    const flash = b.hit > 0;
    const flip = Math.cos(b.dir) < 0;
    const bob = b.stun > 0 ? 0 : Math.sin(performance.now() * 0.006) * 3;

    if (b.phase === 2) {
      ctx.fillStyle = `rgba(224, 49, 49, ${0.18 + 0.1 * Math.sin(performance.now() * 0.015)})`;
      ctx.beginPath();
      ctx.arc(b.x, b.y, 48, 0, Math.PI * 2);
      ctx.fill();
    }

    if (b.mode === "telegraph") {
      ctx.save();
      ctx.strokeStyle = Math.floor(performance.now() / 65) % 2 === 0 ? "#ff2a3c" : "#ffe066";
      ctx.lineWidth = 4;
      ctx.setLineDash([12, 8]);
      ctx.beginPath();
      ctx.moveTo(b.x, b.y);
      ctx.lineTo(b.x + Math.cos(b.dir) * 220, b.y + Math.sin(b.dir) * 220);
      ctx.stroke();
      ctx.restore();
    }

    ctx.fillStyle = "rgba(0,0,0,0.58)";
    ctx.beginPath();
    ctx.ellipse(b.x, b.y + 30, 30, 11, 0, 0, Math.PI * 2);
    ctx.fill();

    drawPixelMatrix(SPRITE_BOSS, PAL_BOSS, b.x, b.y - 4 + bob, 4, flip, flash);

    const sx1 = b.x + (flip ? -24 : 24);
    const sy1 = b.y + 4 + bob;
    const sx2 = b.x + Math.cos(b.dir) * 44;
    const sy2 = b.y + Math.sin(b.dir) * 44;
    ctx.strokeStyle = flash ? "#fff" : b.phase === 2 ? "#ff6b6b" : "#cbd5e1";
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(sx1, sy1);
    ctx.lineTo(sx2, sy2);
    ctx.stroke();
    ctx.fillStyle = "#e6b84c";
    ctx.fillRect(sx1 - 6, sy1 - 6, 12, 12);

    if (b.stun > 0) {
      const sa = performance.now() * 0.009;
      for (let i = 0; i < 3; i++) {
        const a = sa + (Math.PI * 2 * i) / 3;
        ctx.fillStyle = i % 2 === 0 ? "#ffe066" : "#67e8f9";
        ctx.fillRect(b.x + Math.cos(a) * 24 - 4, b.y - 44 + Math.sin(a) * 6, 8, 8);
      }
    }
  }

  function drawBossProjectiles() {
    for (const pr of state.bossProjectiles) {
      ctx.fillStyle = "rgba(255, 80, 30, 0.38)";
      ctx.beginPath();
      ctx.arc(pr.x, pr.y, pr.r + 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ff4d2e";
      ctx.beginPath();
      ctx.arc(pr.x, pr.y, pr.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ffe066";
      ctx.beginPath();
      ctx.arc(pr.x, pr.y, pr.r * 0.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawLantern(x, y, angle, pulsing) {
    const lx = x + Math.cos(angle) * 20;
    const ly = y + Math.sin(angle) * 16;
    const glowR = pulsing ? 22 : 15;
    ctx.fillStyle = pulsing ? "rgba(103, 232, 249, 0.45)" : "rgba(255, 217, 102, 0.38)";
    ctx.beginPath();
    ctx.arc(lx, ly, glowR, 0, Math.PI * 2);
    ctx.fill();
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

    ctx.fillStyle = "rgba(0,0,0,0.5)";
    ctx.beginPath();
    ctx.ellipse(p.x, p.y + 18, 15, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    if (isP1) {
      if (p1SheetReady && p1SheetImg) {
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
      const sx1 = p.x + Math.cos(p.angle) * 11;
      const sy1 = p.y - bob + Math.sin(p.angle) * 11;
      const sx2 = p.x + Math.cos(p.angle) * 32;
      const sy2 = p.y - bob + Math.sin(p.angle) * 32;
      ctx.strokeStyle = "#e8f1f8";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(sx1, sy1);
      ctx.lineTo(sx2, sy2);
      ctx.stroke();
      ctx.fillStyle = "#d4a346";
      ctx.fillRect(sx1 - 4, sy1 - 4, 8, 8);
    }

    const viewer = getViewerRole();
    const isMe = (viewer === "p1" && isP1) || (viewer === "p2" && !isP1);
    if (!isMe) {
      ctx.font = "bold 11px monospace";
      ctx.textAlign = "center";
      ctx.fillStyle = "#160e12";
      ctx.fillText(isP1 ? "P1" : "P2", p.x + 1, p.y - 31 - bob);
      ctx.fillStyle = isP1 ? "#67e8f9" : "#ff8787";
      ctx.fillText(isP1 ? "P1" : "P2", p.x, p.y - 32 - bob);
    }
  }

  function drawSlashesAndWaves() {
    for (const s of state.slashes) {
      const a = Math.max(0, s.life / 0.2);
      ctx.save();
      ctx.translate(s.x, s.y);
      ctx.strokeStyle = `rgba(255, 240, 190, ${a})`;
      ctx.lineWidth = 10 * a;
      ctx.beginPath();
      ctx.arc(0, 0, 52 + (1 - a) * 20, s.angle - 1.0, s.angle + 1.0);
      ctx.stroke();
      ctx.restore();
    }

    // Visual gelombang stun disesuaikan akurat dengan radius hasil nerf
    for (const w of state.stunWaves) {
      const prog = 1 - w.life / w.maxLife;
      const r = 20 + prog * (STUN_RADIUS - 20);
      ctx.save();
      ctx.strokeStyle = `rgba(103, 232, 249, ${1 - prog})`;
      ctx.lineWidth = 5 * (1 - prog) + 1.5;
      ctx.beginPath();
      ctx.arc(w.x, w.y, r, 0, Math.PI * 2);
      ctx.stroke();

      const cr = 26 + prog * (STUN_CONE_DIST - 26);
      ctx.fillStyle = `rgba(255, 224, 102, ${(1 - prog) * 0.26})`;
      ctx.beginPath();
      ctx.moveTo(w.x, w.y);
      ctx.arc(w.x, w.y, cr, w.angle - STUN_CONE_HALF_ANGLE, w.angle + STUN_CONE_HALF_ANGLE);
      ctx.closePath();
      ctx.fill();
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

  // Pencahayaan asimetris (selaras piksel dengan Math.round(camX/camY))
  function drawDarknessAndLighting() {
    const viewer = getViewerRole();
    const isP1View = viewer === "p1";
    const rCamX = Math.round(camX);
    const rCamY = Math.round(camY);

    const p1sx = state.p1.x - rCamX;
    const p1sy = state.p1.y - rCamY;
    const p2sx = state.p2.x - rCamX;
    const p2sy = state.p2.y - rCamY;

    lctx.globalCompositeOperation = "source-over";
    lctx.clearRect(0, 0, VIEW_W, VIEW_H);
    lctx.fillStyle = isP1View ? "rgba(10, 7, 13, 0.34)" : "rgba(2, 2, 6, 0.965)";
    lctx.fillRect(0, 0, VIEW_W, VIEW_H);

    lctx.globalCompositeOperation = "destination-out";

    const p1Halo = isP1View ? 235 : 74;
    const g1 = lctx.createRadialGradient(p1sx, p1sy, 20, p1sx, p1sy, p1Halo);
    g1.addColorStop(0, "rgba(0,0,0,1)");
    g1.addColorStop(1, "rgba(0,0,0,0)");
    lctx.fillStyle = g1;
    lctx.beginPath();
    lctx.arc(p1sx, p1sy, p1Halo, 0, Math.PI * 2);
    lctx.fill();

    const p2Halo = isP1View ? 116 : 48;
    const g2 = lctx.createRadialGradient(p2sx, p2sy, 12, p2sx, p2sy, p2Halo);
    g2.addColorStop(0, "rgba(0,0,0,0.95)");
    g2.addColorStop(1, "rgba(0,0,0,0)");
    lctx.fillStyle = g2;
    lctx.beginPath();
    lctx.arc(p2sx, p2sy, p2Halo, 0, Math.PI * 2);
    lctx.fill();

    if (isP1View) {
      for (const t of torches) {
        const tsx = t.x - rCamX;
        const tsy = t.y - rCamY;
        if (tsx < -150 || tsx > VIEW_W + 150 || tsy < -150 || tsy > VIEW_H + 150) continue;
        const gt = lctx.createRadialGradient(tsx, tsy, 18, tsx, tsy, 145);
        gt.addColorStop(0, "rgba(0,0,0,0.92)");
        gt.addColorStop(1, "rgba(0,0,0,0)");
        lctx.fillStyle = gt;
        lctx.beginPath();
        lctx.arc(tsx, tsy, 145, 0, Math.PI * 2);
        lctx.fill();
      }

      for (const ch of state.chests) {
        if (ch.opened) continue;
        const csx = ch.x - rCamX;
        const csy = ch.y - rCamY;
        if (csx < -100 || csx > VIEW_W + 100 || csy < -100 || csy > VIEW_H + 100) continue;
        const gc = lctx.createRadialGradient(csx, csy, 12, csx, csy, 90);
        gc.addColorStop(0, "rgba(0,0,0,0.85)");
        gc.addColorStop(1, "rgba(0,0,0,0)");
        lctx.fillStyle = gc;
        lctx.beginPath();
        lctx.arc(csx, csy, 90, 0, Math.PI * 2);
        lctx.fill();
      }

      const showObj = state.hasKey
        ? { x: state.exitPos.x, y: state.exitPos.y + 26, r: 155 }
        : state.boss
        ? { x: state.boss.x, y: state.boss.y, r: 130 }
        : state.keyPos.x >= 0
        ? { x: state.keyPos.x, y: state.keyPos.y, r: 140 }
        : null;

      if (showObj) {
        const osx = showObj.x - rCamX;
        const osy = showObj.y - rCamY;
        const go = lctx.createRadialGradient(osx, osy, 16, osx, osy, showObj.r);
        go.addColorStop(0, "rgba(0,0,0,0.95)");
        go.addColorStop(1, "rgba(0,0,0,0)");
        lctx.fillStyle = go;
        lctx.beginPath();
        lctx.arc(osx, osy, showObj.r, 0, Math.PI * 2);
        lctx.fill();
      }
    }

    const boost = state.p1.pulseTimer > 0 ? 1.12 : 1;
    const rays = 44;
    const startA = state.p1.angle - FLASH_HALF_ANGLE * boost;
    const endA = state.p1.angle + FLASH_HALF_ANGLE * boost;
    const maxD = FLASH_DIST;

    lctx.beginPath();
    lctx.moveTo(p1sx, p1sy);
    for (let i = 0; i <= rays; i++) {
      const a = startA + ((endA - startA) * i) / rays;
      const hit = castLightRay(state.p1.x, state.p1.y, a, maxD);
      lctx.lineTo(hit.x - rCamX, hit.y - rCamY);
    }
    lctx.closePath();

    const coneGrad = lctx.createRadialGradient(p1sx, p1sy, 20, p1sx, p1sy, maxD);
    coneGrad.addColorStop(0, "rgba(0,0,0,1)");
    coneGrad.addColorStop(0.86, "rgba(0,0,0,0.94)");
    coneGrad.addColorStop(1, "rgba(0,0,0,0)");
    lctx.fillStyle = coneGrad;
    lctx.fill();

    ctx.drawImage(lightCanvas, 0, 0);

    ctx.save();
    const warm = ctx.createRadialGradient(p1sx, p1sy, 16, p1sx, p1sy, 195);
    warm.addColorStop(0, isP1View ? "rgba(255, 205, 95, 0.14)" : "rgba(255, 200, 90, 0.18)");
    warm.addColorStop(1, "rgba(255, 160, 40, 0)");
    ctx.fillStyle = warm;
    ctx.beginPath();
    ctx.arc(p1sx, p1sy, 195, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawBossHintsOverDark() {
    if (getViewerRole() !== "p2") return;
    for (const pr of state.bossProjectiles) {
      if (isLitByP1(pr.x, pr.y)) continue;
      if (Math.hypot(pr.x - state.p2.x, pr.y - state.p2.y) < 175) {
        ctx.fillStyle = "rgba(255, 70, 40, 0.52)";
        ctx.beginPath();
        ctx.arc(pr.x, pr.y, 6, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    if (state.boss && state.boss.mode === "telegraph" && !isLitByP1(state.boss.x, state.boss.y)) {
      ctx.fillStyle = "rgba(255, 42, 60, 0.7)";
      ctx.fillRect(state.boss.x - 12, state.boss.y - 6, 6, 6);
      ctx.fillRect(state.boss.x + 6, state.boss.y - 6, 6, 6);
    }
  }

  function drawCompassForP1() {
    if (getViewerRole() !== "p1" || state.status !== "playing") return;
    let tx = null;
    let ty = null;
    let color = "#ffd43b";
    let label = "KUNCI";

    if (state.hasKey) {
      tx = state.exitPos.x;
      ty = state.exitPos.y + 30;
      color = "#38c172";
      label = "GERBANG";
    } else if (state.boss) {
      tx = state.boss.x;
      ty = state.boss.y;
      color = "#ff4d4d";
      label = "BOSS";
    } else if (state.keyPos.x >= 0) {
      tx = state.keyPos.x;
      ty = state.keyPos.y;
      color = "#f2c14e";
      label = "KUNCI";
    }
    if (tx === null) return;

    const dx = tx - state.p1.x;
    const dy = ty - state.p1.y;
    if (Math.hypot(dx, dy) < 115) return;

    const ang = Math.atan2(dy, dx);
    const ax = state.p1.x + Math.cos(ang) * 44;
    const ay = state.p1.y + Math.sin(ang) * 44;

    ctx.save();
    ctx.translate(ax, ay);
    ctx.rotate(ang);
    ctx.fillStyle = color;
    ctx.strokeStyle = "#160e12";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(11, 0);
    ctx.lineTo(-6, -6);
    ctx.lineTo(-3, 0);
    ctx.lineTo(-6, 6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    ctx.font = "bold 9px monospace";
    ctx.textAlign = "center";
    ctx.fillStyle = color;
    ctx.fillText(label, state.p1.x + Math.cos(ang) * 60, state.p1.y + Math.sin(ang) * 60 + 3);
  }

  function drawActiveCursor() {
    if (state.status === "lobby") return;
    const viewer = getViewerRole();
    const isP1Me = viewer === "p1";
    const me = isP1Me ? state.p1 : state.p2;
    const bob = Math.sin(performance.now() * 0.008) * 5;
    const mainColor = isP1Me ? "#48d6eb" : "#ff5252";
    const accentColor = isP1Me ? "#e0fcff" : "#ffe3e3";

    ctx.save();
    ctx.strokeStyle = isP1Me ? "rgba(72, 214, 235, 0.72)" : "rgba(255, 82, 82, 0.78)";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(me.x, me.y + 18, 20 + Math.sin(performance.now() * 0.006) * 2, 8, 0, 0, Math.PI * 2);
    ctx.stroke();

    const cy = me.y - 38 + bob;
    ctx.fillStyle = mainColor;
    ctx.strokeStyle = "#120a0e";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(me.x, cy + 12);
    ctx.lineTo(me.x - 10, cy - 2);
    ctx.lineTo(me.x + 10, cy - 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = accentColor;
    ctx.fillRect(me.x - 2, cy + 1, 4, 4);

    const txt = isP1Me ? "P1" : "P2";
    ctx.font = "bold 11px monospace";
    ctx.textAlign = "center";
    ctx.fillStyle = "#120a0e";
    ctx.fillText(txt, me.x + 1, cy - 6);
    ctx.fillStyle = accentColor;
    ctx.fillText(txt, me.x, cy - 7);
    ctx.restore();
  }

  // Minimap eksklusif P1 (bantu navigasi map 42x26 tanpa ngerusak gelapnya P2)
  function drawMinimapForP1() {
    if (getViewerRole() !== "p1" || state.status !== "playing" || !grid.length) return;
    const scale = 3;
    const mw = COLS * scale; // 126
    const mh = ROWS * scale; // 78
    const mx = VIEW_W - mw - 14;
    const my = 14;

    ctx.save();
    ctx.fillStyle = "rgba(14, 10, 16, 0.84)";
    ctx.fillRect(mx - 4, my - 4, mw + 8, mh + 8);
    ctx.strokeStyle = "#b08938";
    ctx.lineWidth = 2;
    ctx.strokeRect(mx - 4, my - 4, mw + 8, mh + 8);

    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const t = grid[r][c];
        if (t === "#") {
          ctx.fillStyle = "#4b3e46";
          ctx.fillRect(mx + c * scale, my + r * scale, scale, scale);
        } else if (t === "E") {
          ctx.fillStyle = state.hasKey ? "#38c172" : "#a82431";
          ctx.fillRect(mx + c * scale, my + r * scale, scale, scale);
        }
      }
    }

    for (const ch of state.chests) {
      if (ch.opened) continue;
      ctx.fillStyle = "#ff4f87";
      ctx.fillRect(mx + (ch.x / TILE) * scale - 1.5, my + (ch.y / TILE) * scale - 1.5, 3, 3);
    }

    const keyActive = state.stage < BOSS_STAGE_INDEX || state.bossDefeated;
    if (keyActive && !state.hasKey && state.keyPos.x >= 0) {
      ctx.fillStyle = "#ffe066";
      ctx.fillRect(mx + (state.keyPos.x / TILE) * scale - 2, my + (state.keyPos.y / TILE) * scale - 2, 4, 4);
    }
    if (state.boss) {
      ctx.fillStyle = "#ff2a3c";
      ctx.fillRect(mx + (state.boss.x / TILE) * scale - 2.5, my + (state.boss.y / TILE) * scale - 2.5, 5, 5);
    }

    ctx.fillStyle = "#ff6b6b";
    ctx.fillRect(mx + (state.p2.x / TILE) * scale - 2, my + (state.p2.y / TILE) * scale - 2, 4, 4);
    ctx.fillStyle = "#48d6eb";
    ctx.fillRect(mx + (state.p1.x / TILE) * scale - 2, my + (state.p1.y / TILE) * scale - 2, 4, 4);

    ctx.restore();
  }

  function drawBossHudBar() {
    if (!state.boss || state.status !== "playing") return;
    const viewer = getViewerRole();
    if (viewer === "p2" && !isLitByP1(state.boss.x, state.boss.y) && Math.hypot(state.boss.x - state.p2.x, state.boss.y - state.p2.y) > 95) {
      return;
    }

    const bw = 420;
    const bh = 18;
    const bx = (VIEW_W - bw) / 2;
    const by = 18;
    const frac = Math.max(0, state.boss.hp / state.boss.maxHp);
    const pct = Math.round(frac * 100);

    ctx.save();
    ctx.fillStyle = "rgba(18, 10, 14, 0.88)";
    ctx.fillRect(bx - 4, by - 4, bw + 8, bh + 22);
    ctx.strokeStyle = "#d4a346";
    ctx.lineWidth = 2;
    ctx.strokeRect(bx - 4, by - 4, bw + 8, bh + 22);

    ctx.fillStyle = "#2b151a";
    ctx.fillRect(bx, by + 12, bw, bh - 4);
    ctx.fillStyle = state.boss.phase === 2 ? "#ff2a3c" : "#d9434f";
    ctx.fillRect(bx, by + 12, bw * frac, bh - 4);

    ctx.font = "bold 11px Cinzel, Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillStyle = "#f2c14e";
    const statusTxt = state.boss.stun > 0 ? " • [STUN! CRIT 2x!]" : state.boss.phase === 2 ? " • [FASE 2]" : "";
    ctx.fillText(`RAJA BESI  ${pct}%${statusTxt}`, VIEW_W / 2, by + 8);
    ctx.restore();
  }

  function drawParticles() {
    for (const p of state.particles) {
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
    }
    ctx.globalAlpha = 1;
  }

  function drawFloatTexts() {
    ctx.save();
    ctx.font = "bold 14px monospace";
    ctx.textAlign = "center";
    for (const f of state.floatTexts) {
      ctx.globalAlpha = Math.max(0, Math.min(1, f.life / f.maxLife));
      ctx.fillStyle = "#120a0e";
      ctx.fillText(f.text, f.x + 1, f.y + 1);
      ctx.fillStyle = f.color;
      ctx.fillText(f.text, f.x, f.y);
    }
    ctx.globalAlpha = 1;
    ctx.restore();
  }

  function drawAlerts() {
    const dist = Math.hypot(state.p2.x - state.p1.x, state.p2.y - state.p1.y);
    if (state.status === "playing" && dist >= TETHER_WARN) {
      const yPos = state.boss ? 72 : 40;
      ctx.font = "bold 20px monospace";
      ctx.textAlign = "center";
      ctx.fillStyle = "#160a0c";
      ctx.fillText(dist >= TETHER_DANGER ? "⚠ KABEL HAMPIR PUTUS! ⚠" : "⚠ JANGAN TERLALU JAUH!", VIEW_W / 2 + 2, yPos + 2);
      ctx.fillStyle = dist >= TETHER_DANGER ? "#ff4d4d" : "#ffd43b";
      ctx.fillText(dist >= TETHER_DANGER ? "⚠ KABEL HAMPIR PUTUS! ⚠" : "⚠ JANGAN TERLALU JAUH!", VIEW_W / 2, yPos);
    }
    if (state.status === "playing" && state.hasKey) {
      const exitScreenX = Math.max(170, Math.min(VIEW_W - 170, state.exitPos.x - camX));
      if (getViewerRole() === "p1" || isLitByP1(state.exitPos.x, state.exitPos.y + 30)) {
        ctx.font = "bold 16px monospace";
        ctx.textAlign = "center";
        ctx.fillStyle = "#82e6ad";
        ctx.fillText("▼ GERBANG TERBUKA! MASUK BERDUA! ▼", exitScreenX, 76);
      }
    }
    if (state.status === "stageclear") {
      ctx.fillStyle = "rgba(12, 22, 16, 0.72)";
      ctx.fillRect(0, 0, VIEW_W, VIEW_H);
      ctx.font = "bold 38px Cinzel, Georgia, serif";
      ctx.textAlign = "center";
      ctx.fillStyle = "#f2c14e";
      const nextMsg =
        state.stage + 1 === BOSS_STAGE_INDEX
          ? "BERSIAP: TAHTA RAJA BESI!"
          : state.stage + 1 < TOTAL_STAGES
          ? "LANTAI DITAKLUKKAN!"
          : "SELAMAT KABUR!";
      ctx.fillText(nextMsg, VIEW_W / 2, VIEW_H / 2);
    }
  }

  function render() {
    ctx.save();
    if (state.shake > 0.2) {
      ctx.translate((Math.random() - 0.5) * state.shake, (Math.random() - 0.5) * state.shake);
    }

    ctx.fillStyle = "#08060a";
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);

    if (grid.length) {
      const rCamX = Math.round(camX);
      const rCamY = Math.round(camY);

      ctx.save();
      ctx.translate(-rCamX, -rCamY);
      drawTileMap();
      drawChests();
      drawGroundPotions();
      drawKey();
      drawEnemies();
      drawBoss();
      drawPlayer(state.p1, true);
      drawPlayer(state.p2, false);
      drawBossProjectiles();
      drawSlashesAndWaves();
      drawParticles();
      ctx.restore();

      drawDarknessAndLighting();

      ctx.save();
      ctx.translate(-rCamX, -rCamY);
      drawTether();
      drawBossHintsOverDark();
      drawCompassForP1();
      drawActiveCursor();
      drawFloatTexts();
      ctx.restore();

      drawBossHudBar();
      drawMinimapForP1();
      drawAlerts();
    }

    ctx.restore();
    updateHud();
  }

  function formatTime(sec) {
    const s = Math.max(0, Math.floor(sec));
    return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
  }

  function updateHpBarUI(player, textEl, wrapEl, fillEl, isP1) {
    const pct = Math.max(0, Math.min(100, Math.round((player.hp / (player.maxHp || MAX_HP)) * 100)));
    textEl.textContent = `${pct}%`;
    wrapEl.setAttribute("aria-valuenow", String(pct));
    fillEl.style.width = `${pct}%`;

    const isDanger = pct <= 30;
    const isWarn = !isDanger && pct <= 60;
    textEl.classList.toggle("hp-danger", isDanger);
    textEl.classList.toggle("hp-warn", isWarn);
    fillEl.classList.toggle("hp-danger", isDanger);
    fillEl.classList.toggle("hp-warn", isWarn);
    fillEl.classList.toggle(isP1 ? "p1-hp-fill" : "p2-hp-fill", !isDanger && !isWarn);
  }

  function updateHud() {
    if (state.status === "lobby") return;

    updateHpBarUI(state.p1, p1HpText, p1HpWrap, p1HpBar, true);
    updateHpBarUI(state.p2, p2HpText, p2HpWrap, p2HpBar, false);

    p1PotionText.textContent = `🧪 ${state.p1.potions}`;
    p1PotionText.classList.toggle("has-potion", state.p1.potions > 0);
    p2PotionText.textContent = `🧪 ${state.p2.potions}`;
    p2PotionText.classList.toggle("has-potion", state.p2.potions > 0);

    let touchPotCount = 0;
    if (role === "client") touchPotCount = state.p2.potions;
    else if (role === "host") touchPotCount = state.p1.potions;
    else if (localDualPad) touchPotCount = state.p1.potions + state.p2.potions;
    else touchPotCount = localActiveHero === "p2" ? state.p2.potions : state.p1.potions;
    touchPotionCount.textContent = String(touchPotCount);
    btnPotion.classList.toggle("is-empty", touchPotCount <= 0);

    const stunFrac = Math.max(0, Math.min(1, state.p1.pulseCd / STUN_COOLDOWN));
    const slashFrac = Math.max(0, Math.min(1, state.p2.atkCd / SWORD_CD));
    pulseBar.style.width = `${(1 - stunFrac) * 100}%`;

    if (role === "client" || (role === "local" && localDualPad)) {
      actPrimaryCd.style.height = `${slashFrac * 100}%`;
    } else {
      actPrimaryCd.style.height = `${stunFrac * 100}%`;
    }
    actSecondaryCd.style.height = `${slashFrac * 100}%`;

    killText.textContent = `MONSTER KALAH: ${state.kills}`;
    stageText.textContent = `LANTAI ${STAGE_NAMES[state.stage] || ""}`;
    timerText.textContent = formatTime(state.time);

    const openedChests = state.chests.filter((c) => c.opened).length;
    chestStatus.textContent = `📦 PETI ${openedChests}/${state.chests.length}`;

    if (state.hasKey) {
      keyStatus.textContent = "🔑 GERBANG BUKA";
      keyStatus.className = "badge badge-ready";
    } else if (state.stage === BOSS_STAGE_INDEX && !state.bossDefeated) {
      keyStatus.textContent = "👑 KALAHKAN BOSS";
      keyStatus.className = "badge badge-boss";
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
        endReason.textContent = "Raja Besi tumbang! Duo kucing berhasil kabur dari dungeon!";
        endReason.style.color = "#9effcd";
      } else {
        endTitle.textContent = "GUGUR";
        endTitle.style.color = "#e03131";
        endReason.textContent = state.failReason || "Salah satu tumbang!";
        endReason.style.color = "#ff9c9c";
      }
      endStats.innerHTML =
        `Lantai: <strong>${STAGE_NAMES[state.stage]}</strong><br>` +
        `Waktu: <strong>${formatTime(state.time)}</strong> • Monster Kalah: <strong>${state.kills}</strong> • Peti Dibuka: <strong>${state.totalChestsOpened}</strong>`;
      btnRestart.textContent = role === "client" ? "MINTA ULANG" : "ULANGI (PETA BARU)";
      waitHostMsg.classList.add("hidden");
    } else if (state.status === "playing" && lastEndShown !== "") {
      lastEndShown = "";
      endOverlay.classList.add("hidden");
    }
  }

  // ===================== NETWORK (PEERJS) =====================
  function rnd(n) {
    return typeof n === "number" ? Math.round(n * 10) / 10 : n;
  }

  function sendMapToClient() {
    if (!conn || !conn.open || role !== "host") return;
    try {
      conn.send({
        type: "map",
        stage: state.stage,
        mapVersion: state.mapVersion,
        mapLines: currentMapLines,
      });
    } catch (_) {}
  }

  function sendSnapshot() {
    if (!conn || !conn.open || role !== "host") return;
    const payload = {
      type: "state",
      status: state.status,
      stage: state.stage,
      mapVersion: state.mapVersion,
      time: rnd(state.time),
      kills: state.kills,
      totalChestsOpened: state.totalChestsOpened,
      failReason: state.failReason,
      hasKey: state.hasKey,
      bossDefeated: state.bossDefeated,
      tension: rnd(state.tension),
      spikePhase: rnd(state.spikePhase),
      shake: rnd(state.shake),
      keyPos: { x: rnd(state.keyPos.x), y: rnd(state.keyPos.y) },
      exitPos: { x: rnd(state.exitPos.x), y: rnd(state.exitPos.y) },
      p1: {
        x: rnd(state.p1.x),
        y: rnd(state.p1.y),
        angle: rnd(state.p1.angle),
        hp: state.p1.hp,
        maxHp: state.p1.maxHp,
        potions: state.p1.potions,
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
        potions: state.p2.potions,
        inv: rnd(state.p2.inv),
        atkCd: rnd(state.p2.atkCd),
        walkAnim: rnd(state.p2.walkAnim),
        moving: state.p2.moving,
      },
      chests: state.chests.map((c) => ({ x: rnd(c.x), y: rnd(c.y), opened: !!c.opened })),
      groundPotions: state.groundPotions.map((gp) => ({ x: rnd(gp.x), y: rnd(gp.y), age: rnd(gp.age) })),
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
      boss: state.boss
        ? {
            x: rnd(state.boss.x),
            y: rnd(state.boss.y),
            hp: state.boss.hp,
            maxHp: state.boss.maxHp,
            r: state.boss.r,
            stun: rnd(state.boss.stun),
            hit: rnd(state.boss.hit),
            dir: rnd(state.boss.dir),
            phase: state.boss.phase,
            mode: state.boss.mode,
          }
        : null,
      bossProjectiles: state.bossProjectiles.map((pr) => ({
        x: rnd(pr.x),
        y: rnd(pr.y),
        r: pr.r,
      })),
      slashes: state.slashes.map((s) => ({ x: rnd(s.x), y: rnd(s.y), angle: rnd(s.angle), life: rnd(s.life) })),
      stunWaves: state.stunWaves.map((w) => ({
        x: rnd(w.x),
        y: rnd(w.y),
        angle: rnd(w.angle),
        life: rnd(w.life),
        maxLife: w.maxLife,
      })),
      particles: state.particles.slice(-45).map((p) => ({
        x: rnd(p.x),
        y: rnd(p.y),
        life: rnd(p.life),
        maxLife: p.maxLife,
        color: p.color,
        size: p.size,
      })),
      floatTexts: state.floatTexts.map((f) => ({
        x: rnd(f.x),
        y: rnd(f.y),
        text: f.text,
        color: f.color,
        life: rnd(f.life),
        maxLife: f.maxLife,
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
    clientInput.usePotion = false;
  }

  let connectTimer = null;

  function clearConnectTimer() {
    if (connectTimer) {
      clearTimeout(connectTimer);
      connectTimer = null;
    }
  }

  function destroyPeer() {
    clearConnectTimer();
    if (conn) {
      const oldConn = conn;
      conn = null; // kosongin dulu biar close event lama gak ngebunuh koneksi baru
      try { oldConn.close(); } catch (_) {}
    }
    if (peer) {
      const oldPeer = peer;
      peer = null;
      try { oldPeer.destroy(); } catch (_) {}
    }
  }

  function makePeerConfig() {
    return {
      debug: 2, // biar PeerJS ikut teriak di Console
      config: {
        iceServers: [
          { urls: "stun:stun.l.google.com:19302" },
          { urls: "stun:stun1.l.google.com:19302" },
          // Kalau beda jaringan/data seluler tetep stuck di ICE checking/failed,
          // tambahin konfigurasi TURN server di sini biar relay tetap tembus.
        ],
      },
    };
  }

  function watchIce(c, tag) {
    const attach = () => {
      const pc = c.peerConnection;
      if (!pc) return;
      pc.addEventListener("iceconnectionstatechange", () => {
        console.log(`[${tag}] ICE:`, pc.iceConnectionState);
        if (conn === c && pc.iceConnectionState === "failed") {
          clearConnectTimer();
          lobbyStatus.textContent = "Koneksi P2P gagal (NAT/firewall). Coba ganti jaringan atau pakai TURN.";
          waitBox.classList.add("hidden");
        }
      });
    };
    attach();
    setTimeout(attach, 300);
  }

  function setupHostRoom(retry = 0) {
    const attempt = typeof retry === "number" ? retry : 0; // aman kalau dipanggil langsung dari addEventListener
    unlockAudio();
    if (typeof Peer === "undefined") {
      lobbyStatus.textContent = "PeerJS gagal dimuat. Cek koneksi internet!";
      return;
    }
    destroyPeer();
    lobbyStatus.textContent = "Membuat ruang...";
    const code = makeRoomCode();
    const thisPeer = new Peer(code, makePeerConfig());
    peer = thisPeer;

    thisPeer.on("open", (id) => {
      if (peer !== thisPeer) return;
      console.log("[HOST] Room siap:", id);
      roomCodeText.textContent = id;
      lobbyStatus.textContent = "";
      waitBox.classList.remove("hidden");
    });

    thisPeer.on("disconnected", () => {
      if (peer !== thisPeer || thisPeer.destroyed) return;
      console.warn("[HOST] Signaling putus, nyoba reconnect...");
      try { thisPeer.reconnect(); } catch (_) {}
    });

    thisPeer.on("connection", (c) => {
      if (peer !== thisPeer) {
        try { c.close(); } catch (_) {}
        return;
      }
      if (conn && conn.open) {
        try { c.close(); } catch (_) {}
        return;
      }
      if (conn && conn !== c) {
        const oldConn = conn;
        conn = null;
        try { oldConn.close(); } catch (_) {}
      }
      conn = c;
      console.log("[HOST] P2 masuk:", c.peer);
      watchIce(c, "HOST");

      c.on("open", () => {
        if (conn !== c) return;
        console.log("[HOST] Koneksi P2P kebuka!");
        role = "host";
        startGameSession();
      });

      c.on("data", (data) => {
        if (conn !== c || !data) return;
        if (data.type === "input") {
          remoteP2Input.up = !!data.up;
          remoteP2Input.down = !!data.down;
          remoteP2Input.left = !!data.left;
          remoteP2Input.right = !!data.right;
          remoteP2Input.mx = typeof data.mx === "number" ? data.mx : 0;
          remoteP2Input.my = typeof data.my === "number" ? data.my : 0;
          if (data.attack) remoteP2Input.attack = true;
          if (data.usePotion) remoteP2Input.usePotion = true;
        } else if (data.type === "req_map") {
          sendMapToClient();
        } else if (data.type === "restart_req" && (state.status === "gameover" || state.status === "victory")) {
          loadStage(0, true);
        }
      });

      c.on("error", (err) => {
        console.error("[HOST] Conn error:", err);
      });

      c.on("close", () => {
        if (conn !== c) return;
        returnToLobby("Teman keluar / koneksi terputus.");
      });
    });

    thisPeer.on("error", (err) => {
      if (peer !== thisPeer) return;
      console.error("[HOST] Peer error:", err.type, err);
      if (err.type === "unavailable-id") {
        if (attempt < 5) {
          setupHostRoom(attempt + 1);
        } else {
          waitBox.classList.add("hidden");
          lobbyStatus.textContent = "Gagal bikin kode room unik, coba klik lagi.";
        }
        return;
      }
      waitBox.classList.add("hidden");
      lobbyStatus.textContent = `Error PeerJS: ${err.type || err.message}`;
    });
  }

  function joinRoom() {
    unlockAudio();
    if (typeof Peer === "undefined") {
      lobbyStatus.textContent = "PeerJS gagal dimuat. Cek koneksi internet!";
      return;
    }
    let code = roomInput.value.trim().toUpperCase();
    if (!code) {
      lobbyStatus.textContent = "Masukkan kode room dulu!";
      return;
    }
    if (/^[A-Z0-9]{4}$/.test(code)) {
      code = `DUNG-${code}`;
      roomInput.value = code;
    }
    destroyPeer();
    lobbyStatus.textContent = `Menyambung ke ${code}...`;
    const thisPeer = new Peer(makePeerConfig());
    peer = thisPeer;

    thisPeer.on("open", (myId) => {
      if (peer !== thisPeer) return;
      console.log("[CLIENT] Peer siap:", myId, "-> connect ke", code);
      const c = thisPeer.connect(code, { reliable: true });
      conn = c;
      watchIce(c, "CLIENT");

      clearConnectTimer();
      connectTimer = setTimeout(() => {
        if (conn === c && !c.open) {
          console.error("[CLIENT] Timeout connect ke", code);
          destroyPeer();
          lobbyStatus.textContent = "Timeout: gagal nyambung. Kemungkinan kode salah atau NAT/firewall ngeblok (butuh TURN).";
        }
      }, 12000);

      c.on("open", () => {
        if (conn !== c) return;
        clearConnectTimer();
        console.log("[CLIENT] Koneksi P2P kebuka!");
        role = "client";
        lobbyStatus.textContent = "";
        startGameSession();
      });

      c.on("data", (data) => {
        if (conn !== c || !data) return;
        if (data.type === "map" && Array.isArray(data.mapLines)) {
          buildMapFromLines(data.mapLines, data.stage, data.mapVersion);
          return;
        }
        if (data.type !== "state") return;
        if (data.mapVersion !== localMapVersion) {
          const now = performance.now();
          if (now - lastMapReqTime > 300) {
            lastMapReqTime = now;
            try { c.send({ type: "req_map" }); } catch (_) {}
          }
        }
        state.status = data.status;
        state.stage = data.stage;
        state.mapVersion = data.mapVersion;
        state.time = data.time;
        state.kills = data.kills;
        state.totalChestsOpened = data.totalChestsOpened || 0;
        state.failReason = data.failReason;
        state.hasKey = data.hasKey;
        state.bossDefeated = !!data.bossDefeated;
        state.tension = data.tension;
        state.spikePhase = data.spikePhase;
        state.shake = data.shake;
        state.keyPos = data.keyPos;
        state.exitPos = data.exitPos;
        state.p1 = data.p1;
        state.p2 = data.p2;
        state.chests = data.chests || [];
        state.groundPotions = data.groundPotions || [];
        state.enemies = data.enemies || [];
        state.boss = data.boss || null;
        state.bossProjectiles = data.bossProjectiles || [];
        state.slashes = data.slashes || [];
        state.stunWaves = data.stunWaves || [];
        state.particles = data.particles || [];
        state.floatTexts = data.floatTexts || [];
        if (Array.isArray(data.sfx)) {
          for (const s of data.sfx) playSfx(s);
        }
        if (needCamSnap && grid.length) updateCamera(0, true);
      });

      c.on("error", (err) => {
        if (conn !== c) return;
        clearConnectTimer();
        console.error("[CLIENT] Conn error:", err);
        lobbyStatus.textContent = `Conn error: ${err.type || err.message}`;
      });

      c.on("close", () => {
        if (conn !== c) return;
        clearConnectTimer();
        returnToLobby("Host keluar / koneksi terputus.");
      });
    });

    thisPeer.on("error", (err) => {
      if (peer !== thisPeer) return;
      clearConnectTimer();
      console.error("[CLIENT] Peer error:", err.type, err);
      lobbyStatus.textContent = `Gagal gabung: ${err.type === "peer-unavailable" ? "Room tidak ditemukan!" : err.type || err.message}`;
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
  bindJoystick(p2MovePad, p2MoveKnob, p2MoveJoy);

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

  btnPotion.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    unlockAudio();
    if (state.status !== "playing") return;
    if (role === "client") {
      clientInput.usePotion = true;
      sendClientInput();
    } else if (role === "host") {
      usePotion(state.p1);
    } else if (localDualPad) {
      const can1 = state.p1.potions > 0 && state.p1.hp < state.p1.maxHp;
      const can2 = state.p2.potions > 0 && state.p2.hp < state.p2.maxHp;
      if (can1 && can2) {
        if (state.p1.hp <= state.p2.hp) usePotion(state.p1);
        else usePotion(state.p2);
      } else if (can1) usePotion(state.p1);
      else if (can2) usePotion(state.p2);
      else usePotion(state.p1.potions > 0 ? state.p1 : state.p2);
    } else {
      if (localActiveHero === "p2") usePotion(state.p2);
      else usePotion(state.p1);
    }
  });

  function toggleLocalViewRole() {
    if (role !== "local") return;
    if (localDualPad) localDualPad = false;
    localViewRole = localViewRole === "p1" ? "p2" : "p1";
    localActiveHero = localViewRole;
    syncViewButtons();
    syncTouchUI();
  }

  btnSwitchRole.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    toggleLocalViewRole();
  });

  btnViewToggle.addEventListener("click", toggleLocalViewRole);

  btnDualToggle.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    localDualPad = !localDualPad;
    syncViewButtons();
    syncTouchUI();
  });

  // ===================== EVENT KEYBOARD & UI =====================
  window.addEventListener("keydown", (e) => {
    if (document.activeElement && document.activeElement.tagName === "INPUT") return;
    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space", "Tab"].includes(e.code)) {
      e.preventDefault();
    }
    keys.add(e.code);
    unlockAudio();

    if (state.status !== "playing") return;

    if (role === "local") {
      if (e.code === "Tab") toggleLocalViewRole();
      if (e.code === "Space") triggerP1Pulse();
      if (e.code === "Enter" || e.code === "ShiftRight" || e.code === "KeyL") triggerP2Attack();
      if (e.code === "KeyE") usePotion(state.p1);
      if (e.code === "KeyH") usePotion(state.p2);
    } else if (role === "host") {
      if (e.code === "Space") triggerP1Pulse();
      if (e.code === "KeyE" || e.code === "KeyH" || e.code === "KeyQ") usePotion(state.p1);
    } else if (role === "client") {
      if (e.code === "Space" || e.code === "Enter" || e.code === "ShiftRight") {
        clientInput.attack = true;
        sendClientInput();
      }
      if (e.code === "KeyE" || e.code === "KeyH" || e.code === "KeyQ") {
        clientInput.usePotion = true;
        sendClientInput();
      }
    }
  });

  window.addEventListener("keyup", (e) => keys.delete(e.code));

  btnLocal.addEventListener("click", () => {
    role = "local";
    startGameSession();
  });
  btnCreate.addEventListener("click", setupHostRoom);
  btnJoin.addEventListener("click", joinRoom);
  roomInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") joinRoom();
  });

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
      if (state.status !== "lobby") updateCamera(dt);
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

      netTick++;
      if (netTick % 2 === 0 || clientInput.attack || clientInput.usePotion) sendClientInput();
      if (grid.length) updateCamera(dt);
    }

    render();
    requestAnimationFrame(loop);
  }

  requestAnimationFrame(loop);
})();