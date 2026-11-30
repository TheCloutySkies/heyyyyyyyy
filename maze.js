/**
 * Hidden easter egg — click the period in "Cloutyskies.org".
 *
 * A three-level stickman platformer that ends in a jump scare. It is meant to
 * read as a small, finished game: layered parallax scenery, three moods, a
 * living character, and — on the last level — a slow build of dread around the
 * gift box before the comic page and the face. The trigger stays the period in
 * the welcome headline.
 */
(function () {
  "use strict";

  /* The one optional global: a debug switch, off in production. */
  window.__mazeDebug = false;

  /* ----- Design space -------------------------------------------------- */

  var VW = 960;
  var VH = 540;
  var T = 40;
  var ROWS = 13;
  var LEVEL_H = ROWS * T;

  /* ----- Physics: the maps were simulated with exactly these values ---- */

  var GRAVITY = 2400;
  var JUMP_V = -820;
  var RUN_SPEED = 330;
  var ACCEL_GROUND = 2600;
  var ACCEL_AIR = 1800;
  var FALL_CAP = 1300;
  var COYOTE = 0.09;
  var JUMP_BUFFER = 0.12;
  var JUMP_CUT = 0.4;

  var PW = 22;
  var PH = 34;

  var FIXED_DT = 1 / 60;
  var MAX_STEPS = 5;

  var SCARE_MS = 2600;
  var SHOW_LEVEL_TOASTS = true;

  /* The ending is a three-shot cut scene: a slow push on him walking to the
     box, a hard cut into the box itself, then a frame he has to finish himself
     by holding the pointer on it. Then the light, and the face. */
  var CINE_BARS = 0.55;
  var CINE_SHOT2 = 2.7;
  var CINE_SHOT3 = 4.7;
  var CINE_HOLD = 1.05;
  var CINE_BURST = 0.5;
  var FLY_TIME = 0.42;
  var FLY_SCALE = 0.14;

  /* The scream runs 75% hotter than the file's own level. */
  var SCREAM_BOOST = 1.75;

  /* Framing: the level always fits, and phones show about 13 tiles across. */
  var VIEW_H = 540;
  var VIEW_MIN_W = 520;
  var WIPE_TIME = 0.85;
  var PALETTE_TIME = 0.7;
  var ABYSS_TIME = 5;
  var ABYSS_SCARE_MS = 1600;

  /* The build before the gift: how far from it the dread starts, how long the
     world holds still once he touches it, and the little opening iris. */
  var TENSION_START = 16 * T;
  var BEAT_TIME = 0.95;
  var IRIS_TIME = 0.55;

  var SHAKE_DECAY = 7;
  var CAMERA_LEAD = 0.42;
  var HITSTOP = 0.07;

  /* Level moods: bright morning, warm dusk, violet dusk — plus the colour the
     violet one drains toward as he nears the box. */
  var PALETTES = [
    {
      skyTop: "#aee7ff",
      skyBottom: "#e8fbff",
      cloud: "#ffffff",
      sun: "#ffe9a8",
      sunLine: "#e8c069",
      grass: "#8fd97a",
      grassLip: "#b4f09a",
      dirt: "#d9b38c",
      dirtSpeck: "#cba079",
      soilTop: "#b28a67",
      soilDeep: "#8d6a4d",
      flower: "#ffffff",
      flowerCore: "#ffd66e",
      spike: "#ff9db0",
      spikeInk: "#5b4252",
      pole: "#d7deea",
      pennant: "#ffd66e",
      pennantOn: "#7ee0a3",
      flag: "#ff8fab",
      flagHeart: "#ffffff",
      gift: "#ffb3c7",
      giftRibbon: "#ff6f91",
      ink: "#4a4a68",
      head: "#ffffff",
      blush: "#ffc9d4",
      dust: "#ffffff",
      hillFar: "#c4ecdf",
      hillNear: "#a6dfc4",
      tree: "#7fc9a1",
      treeTrunk: "#9c7b60",
      mote: "#ffffff"
    },
    {
      skyTop: "#8fbfdc",
      skyBottom: "#ffe0b8",
      cloud: "#fff3e6",
      sun: "#ffcf8f",
      sunLine: "#d99a58",
      grass: "#7cc06c",
      grassLip: "#a2dd88",
      dirt: "#cba276",
      dirtSpeck: "#b78c62",
      soilTop: "#a37a56",
      soilDeep: "#7d5b40",
      flower: "#fff0dc",
      flowerCore: "#ffbe6b",
      spike: "#ff9a94",
      spikeInk: "#57403f",
      pole: "#ccbfc2",
      pennant: "#ffc47c",
      pennantOn: "#77d396",
      flag: "#ff8d97",
      flagHeart: "#fff4ef",
      gift: "#ffb0a8",
      giftRibbon: "#ff7374",
      ink: "#43394a",
      head: "#fff6ec",
      blush: "#ffc0b4",
      dust: "#ffe7cf",
      hillFar: "#dcc3a8",
      hillNear: "#bfa184",
      tree: "#8d9a6b",
      treeTrunk: "#8b6a4d",
      mote: "#ffe9cf"
    },
    {
      skyTop: "#7d84b8",
      skyBottom: "#e3c8e0",
      cloud: "#efe0f2",
      sun: "#f0bcd6",
      sunLine: "#b58fb2",
      grass: "#6b9f8a",
      grassLip: "#8fc7a6",
      dirt: "#ab8f9a",
      dirtSpeck: "#927988",
      soilTop: "#7c6373",
      soilDeep: "#54404f",
      flower: "#f2e2f4",
      flowerCore: "#f4b3c6",
      spike: "#f29bbb",
      spikeInk: "#443246",
      pole: "#b7b0c6",
      pennant: "#f0c47c",
      pennantOn: "#75caa2",
      flag: "#ef8bad",
      flagHeart: "#fdeef4",
      gift: "#f3a8c4",
      giftRibbon: "#e96a90",
      ink: "#382f43",
      head: "#fbf1f5",
      blush: "#f2adc2",
      dust: "#ece0ee",
      hillFar: "#9a93bb",
      hillNear: "#7f7ba4",
      tree: "#6a6d93",
      treeTrunk: "#5d4f63",
      mote: "#f0e2f4"
    }
  ];

  var DREAD = {
    skyTop: "#4e5478",
    skyBottom: "#8f7f9e",
    cloud: "#b6a8c4",
    sun: "#d9b3c6",
    sunLine: "#8e7a98",
    grass: "#4f7a6c",
    grassLip: "#6d9c85",
    dirt: "#7f6d7c",
    dirtSpeck: "#6b5b6c",
    soilTop: "#574a58",
    soilDeep: "#382e3c",
    flower: "#cdbfd4",
    flowerCore: "#c58fa4",
    spike: "#cf8aa4",
    spikeInk: "#30263a",
    pole: "#9a94aa",
    pennant: "#d9b078",
    pennantOn: "#5fa583",
    flag: "#cf7c99",
    flagHeart: "#efdfe8",
    gift: "#d696b0",
    giftRibbon: "#c95c7f",
    ink: "#2b2436",
    head: "#e9dfe6",
    blush: "#d999ad",
    dust: "#d9c8dd",
    hillFar: "#6f6c92",
    hillNear: "#544f76",
    tree: "#4a4a6b",
    treeTrunk: "#463a4c",
    mote: "#cfc2dc"
  };

  /* ----- Levels -------------------------------------------------------- */

  var LEVELS = [
    {
      width: 64,
      rows: [
        "................................................................",
        "................................................................",
        "................................................................",
        "................................................................",
        "................................................................",
        "................................................................",
        "................................................................",
        "................................................................",
        "................................................................",
        "................................................................",
        "................................................................",
        "..P.........^....................^.....................^.....F..",
        "######################..####################...#################"
      ]
    },
    {
      width: 80,
      rows: [
        "................................................................................",
        "................................................................................",
        "................................................................................",
        "................................................................................",
        "................................................................................",
        "................................................................................",
        "................................................................................",
        "................................................................................",
        "................................................................................",
        "................................................................................",
        ".............................................................................F..",
        "..P.......^^......^...........^^^....####......C.......^^.............^^^.######",
        "######################...#######################....##########....##############"
      ]
    },
    {
      width: 96,
      rows: [
        "................................................................................................",
        "................................................................................................",
        "................................................................................................",
        "................................................................................................",
        "................................................................................................",
        "................................................................................................",
        "................................................................................................",
        "................................................................................................",
        "................................................................................................",
        ".............................................^..................................................",
        "............................................#####..........##...............................F...",
        "..P.....^^^......^^^.......##.........^^^...#####......C...##.........^^^....^^^....############",
        "########################...#############################...#####################################"
      ]
    }
  ];

  /* ----- State --------------------------------------------------------- */

  var overlay = null;
  var canvas = null;
  var ctx = null;
  var scareImg = null;
  var toastEl = null;
  var touchEl = null;
  var btnLeft = null;
  var btnRight = null;
  var btnJump = null;

  var bound = false;
  var isOpen = false;
  var paused = false;
  var isTouch = false;

  var rafId = 0;
  var lastTime = 0;
  var acc = 0;
  var time = 0;

  var level = 0;
  var tiles = [];
  var cols = 0;
  var worldW = 0;
  var spawnX = 0;
  var spawnY = 0;
  var checkpoint = null;
  var giftX = -1;
  var giftY = 0;

  var cameraX = 0;
  var state = "play";
  var deadT = 0;

  var particles = [];
  var keys = { left: false, right: false, jumpHeld: false };
  var jumpBuf = 0;
  var coyote = 0;
  var jumpCut = false;
  var stepT = 0;
  var hitStop = 0;
  var shake = 0;

  var toastTimer = 0;
  var scareTimer = 0;

  var cutT = 0;
  var cutReady = false;
  var cutDone = false;
  var cineHolding = false;
  var cineHold = 0;
  var burstT = 0;
  var cineBurstX = 0;
  var cineBurstY = 0;
  var launchT = 0;
  var flyFromX = 0;
  var flyFromY = 0;
  var halftone = null;
  var grainTile = null;
  var grainPattern = null;

  var sceneEl = null;
  var sceneFailed = false;

  /* The uploaded track plays the whole game; the scream is decoded into the
     unlocked AudioContext so it can never be silenced by autoplay rules. */
  var screamBuffer = null;
  var screamFetching = false;
  var musicMode = "";
  var musicFadeT = -1;
  var MUSIC_LEVEL = 0.5;
  var MUSIC_FADE = 0.6;

  /* View, palette and the two extra states (the panel wipe and the abyss). */
  var viewScale = 1;
  var viewW = VW;
  var viewH = VH;
  var viewY = 0;

  var pal = PALETTES[0];
  var basePal = PALETTES[0];
  var palFrom = PALETTES[0];
  var palTo = PALETTES[0];
  var palMix = 1;

  var wipeT = 0;
  var wipeSwapped = false;
  var abyssT = 0;
  var abyssScareT = 0;
  var abyssShaken = false;
  var abyssLock = false;

  var faceImg = null;
  var faceReady = false;

  var player = {
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    onGround: false,
    face: 1,
    animT: 0,
    blink: 2.4,
    squash: 0
  };

  var clouds = [];
  var cloudsBuilt = false;
  var cloudT = 0;
  var sceneryBuilt = -1;
  var hillsFar = [];
  var hillsNear = [];
  var trees = [];
  var birds = [];
  var motes = [];

  /* The dread: 0 far from the gift, 1 at the box. */
  var tension = 0;
  var beatT = 0;
  var heartClock = 0;
  var musicDucked = 0;

  /* ----- Audio state --------------------------------------------------- */

  var audioCtx = null;
  var screamEl = null;
  var screamNodes = [];
  var screamElementGain = null;
  var musicMaster = null;
  var musicFilter = null;
  var musicOn = false;
  var musicStep = 0;
  var musicNext = 0;
  var musicTimer = 0;
  var noiseCache = null;

  var droneGain = null;
  var windGain = null;
  var droneLevel = 0;
  var windLevel = 0;
  var tensionNodes = [];

  var C5 = 523.25;
  var D5 = 587.33;
  var E5 = 659.25;
  var G5 = 783.99;
  var A5 = 880;
  var C6 = 1046.5;
  var C3 = 130.81;
  var G2 = 98.0;
  var A2 = 110.0;
  var F2 = 87.31;

  var MELODY = [E5, G5, A5, G5, E5, D5, C5, D5, E5, G5, A5, C6, A5, G5, E5, 0];
  var BASS_NOTES = [C3, G2, A2, F2];
  var STEP_DUR = 0.3125;

  /* ----- Styles -------------------------------------------------------- */

  var CSS = [
    "#maze-dot { pointer-events: auto; position: relative; cursor: inherit; }",
    '#maze-dot::after { content: ""; position: absolute; inset: -8px; }',
    "html.maze-active #clouty-cursor-trail { display: none !important; }",
    "#maze-overlay { position: fixed; inset: 0; z-index: 2147483647; background: #aee7ff;",
    "  margin: 0; padding: 0; overflow: hidden; touch-action: none;",
    "  overscroll-behavior: none; user-select: none; -webkit-user-select: none;",
    "  -webkit-tap-highlight-color: transparent; cursor: none !important; }",
    "#maze-overlay.maze-scare-on { background: #000; }",
    "#maze-overlay.maze-cut-on, #maze-overlay.maze-cut-on * { cursor: pointer !important; }",
    "#maze-overlay * { cursor: none !important; }",
    "#maze-canvas { position: absolute; inset: 0; display: block; width: 100%; height: 100%; }",
    "#maze-scare { position: absolute; inset: 0; width: 100%; height: 100%;",
    "  object-fit: cover; display: none; }",
    "#maze-scare.maze-visible { display: block; }",
    "#maze-scare.maze-shake { animation: maze-shake 560ms steps(1, end) infinite; }",
    "@keyframes maze-shake {",
    "  0% { transform: translate(-6px, 6px) scale(1); }",
    "  13% { transform: translate(6px, -6px) scale(1.02); }",
    "  26% { transform: translate(-6px, -6px) scale(1.03); }",
    "  39% { transform: translate(6px, 6px) scale(1.045); }",
    "  52% { transform: translate(-6px, 4px) scale(1.05); }",
    "  65% { transform: translate(6px, -4px) scale(1.06); }",
    "  78% { transform: translate(-4px, 6px) scale(1.06); }",
    "  91% { transform: translate(4px, -6px) scale(1.06); }",
    "  100% { transform: translate(-6px, 4px) scale(1.06); }",
    "}",
    "@keyframes maze-shake-soft {",
    "  0% { transform: translate(-2px, 2px) scale(1); }",
    "  25% { transform: translate(2px, -2px) scale(1.01); }",
    "  50% { transform: translate(-2px, -2px) scale(1.02); }",
    "  75% { transform: translate(2px, 2px) scale(1.03); }",
    "  100% { transform: translate(-2px, 2px) scale(1.03); }",
    "}",
    "@media (prefers-reduced-motion: reduce) {",
    "  #maze-scare.maze-shake { animation: maze-shake-soft 700ms steps(1, end) infinite; }",
    "}",
    "#maze-toast { position: absolute; left: 0; right: 0;",
    "  top: calc(18px + env(safe-area-inset-top)); text-align: center;",
    "  font-family: \"Comic Sans MS\", \"Chalkboard SE\", \"Baloo 2\", cursive;",
    "  font-size: 22px; line-height: 1.2; color: #4a4a68;",
    "  text-shadow: 0 2px 0 rgba(255, 255, 255, 0.9);",
    "  opacity: 0; transition: opacity 260ms ease; pointer-events: none; }",
    "#maze-toast.maze-toast-on { opacity: 1; }",
    "#maze-touch { position: absolute; inset: 0; pointer-events: none; display: none; }",
    "#maze-touch.maze-touch-on { display: block; }",
    ".maze-btn { position: absolute; display: flex; align-items: center;",
    "  justify-content: center; box-sizing: border-box; width: 72px; height: 72px;",
    "  border-radius: 50%; background: rgba(255, 255, 255, 0.55);",
    "  border: 2px solid #cfe9ff; box-shadow: 0 4px 10px rgba(74, 74, 104, 0.18);",
    "  color: #4a4a68; font: 700 24px/1 \"Comic Sans MS\", \"Chalkboard SE\", cursive;",
    "  pointer-events: auto; touch-action: none; user-select: none;",
    "  -webkit-user-select: none; transition: transform 90ms ease; }",
    ".maze-btn.maze-down { transform: scale(0.92); }",
    "#maze-left { left: calc(16px + env(safe-area-inset-left));",
    "  bottom: calc(16px + env(safe-area-inset-bottom)); }",
    "#maze-right { left: calc(100px + env(safe-area-inset-left));",
    "  bottom: calc(16px + env(safe-area-inset-bottom)); }",
    "#maze-jump { right: calc(16px + env(safe-area-inset-right));",
    "  bottom: calc(16px + env(safe-area-inset-bottom)); width: 88px; height: 88px; }"
  ].join("\n");

  function injectCss() {
    if (document.getElementById("maze-style")) return;
    var style = document.createElement("style");
    style.id = "maze-style";
    style.textContent = CSS;
    (document.head || document.documentElement).appendChild(style);
  }

  /* ----- Small helpers ------------------------------------------------- */

  function mulberry32(seed) {
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6d2b79f5) >>> 0;
      var t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function hash2(a, b) {
    var h = ((a + 1) * 73856093) ^ ((b + 1) * 19349663);
    h = (h ^ (h >>> 13)) >>> 0;
    return h;
  }

  function clampNum(v, lo, hi) {
    if (v < lo) return lo;
    if (v > hi) return hi;
    return v;
  }

  function clamp01(v) {
    if (v < 0) return 0;
    if (v > 1) return 1;
    return v;
  }

  function smoothstep(k) {
    return k * k * (3 - 2 * k);
  }

  function line(x1, y1, x2, y2) {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }

  function hexToRgb(hex) {
    var h = String(hex).replace("#", "");
    if (h.indexOf("rgb") === 0) {
      var m = h.match(/[\d.]+/g);
      if (m && m.length >= 3) {
        return [parseInt(m[0], 10) || 0, parseInt(m[1], 10) || 0, parseInt(m[2], 10) || 0];
      }
      return [0, 0, 0];
    }
    if (h.length === 3) {
      h = h.charAt(0) + h.charAt(0) + h.charAt(1) + h.charAt(1) + h.charAt(2) + h.charAt(2);
    }
    var n = parseInt(h, 16);
    if (!isFinite(n)) return [0, 0, 0];
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  function mixHex(a, b, k) {
    var ca = hexToRgb(a);
    var cb = hexToRgb(b);
    return (
      "rgb(" +
      Math.round(ca[0] + (cb[0] - ca[0]) * k) +
      "," +
      Math.round(ca[1] + (cb[1] - ca[1]) * k) +
      "," +
      Math.round(ca[2] + (cb[2] - ca[2]) * k) +
      ")"
    );
  }

  function buildPalette(a, b, k) {
    if (k >= 1 || a === b) return b;
    var out = {};
    for (var key in b) {
      if (!Object.prototype.hasOwnProperty.call(b, key)) continue;
      out[key] = a && typeof a[key] === "string" ? mixHex(a[key], b[key], k) : b[key];
    }
    return out;
  }

  /* Each level arrives with its own mood; the colours morph over the wipe. */
  function applyLevelPalette(index) {
    var next = PALETTES[Math.max(0, Math.min(PALETTES.length - 1, index))];
    tension = 0;
    palFrom = pal;
    palTo = next;
    palMix = 0;
    basePal = buildPalette(palFrom, palTo, 0);
    pal = basePal;
  }

  function updatePaletteMix(dt) {
    if (palMix < 1) {
      palMix = Math.min(1, palMix + dt / PALETTE_TIME);
      basePal = buildPalette(palFrom, palTo, palMix);
    }
    /* The last level drains toward the dread as he closes on the box. */
    pal = tension > 0.002 ? buildPalette(basePal, DREAD, tension) : basePal;
  }

  /* ----- Overlay ------------------------------------------------------- */

  function buildOverlay() {
    if (overlay) return;

    overlay = document.createElement("div");
    overlay.id = "maze-overlay";

    canvas = document.createElement("canvas");
    canvas.id = "maze-canvas";
    ctx = canvas.getContext("2d");

    scareImg = document.createElement("img");
    scareImg.id = "maze-scare";
    scareImg.alt = "";
    scareImg.setAttribute("aria-hidden", "true");
    scareImg.draggable = false;
    scareImg.addEventListener("error", function () {
      if (scareImg.getAttribute("src") === "horrid.png") return;
      scareImg.setAttribute("src", "horrid.png");
    });

    toastEl = document.createElement("div");
    toastEl.id = "maze-toast";

    touchEl = document.createElement("div");
    touchEl.id = "maze-touch";
    btnLeft = makeButton("maze-left", "\u25C0");
    btnRight = makeButton("maze-right", "\u25B6");
    btnJump = makeButton("maze-jump", "\u25B2");
    touchEl.appendChild(btnLeft);
    touchEl.appendChild(btnRight);
    touchEl.appendChild(btnJump);

    overlay.appendChild(canvas);
    overlay.appendChild(scareImg);
    overlay.appendChild(toastEl);
    overlay.appendChild(touchEl);
    overlay.addEventListener("contextmenu", function (e) {
      e.preventDefault();
    });

    document.body.appendChild(overlay);

    bindButton(btnLeft, function () {
      keys.left = true;
    }, function () {
      keys.left = false;
    });
    bindButton(btnRight, function () {
      keys.right = true;
    }, function () {
      keys.right = false;
    });
    bindButton(btnJump, function () {
      keys.jumpHeld = true;
      jumpBuf = JUMP_BUFFER;
    }, function () {
      keys.jumpHeld = false;
    });

    canvas.addEventListener("pointerdown", function (e) {
      if (!isOpen) return;
      resumeAudioIfNeeded();
      if (e.pointerType === "mouse" && e.button > 0) return;
      if (state === "cutscene") {
        e.preventDefault();
        if (cutReady && !cutDone) cineHolding = true;
        return;
      }
      if (state !== "play") return;
      e.preventDefault();
      keys.jumpHeld = true;
      jumpBuf = JUMP_BUFFER;
    });
    canvas.addEventListener("pointerup", function () {
      keys.jumpHeld = false;
      cineHolding = false;
    });
    canvas.addEventListener("pointercancel", function () {
      keys.jumpHeld = false;
      cineHolding = false;
    });
  }

  function makeButton(id, glyph) {
    var b = document.createElement("div");
    b.id = id;
    b.className = "maze-btn";
    b.setAttribute("role", "button");
    b.textContent = glyph;
    return b;
  }

  function bindButton(el, down, up) {
    if (!el) return;
    var pid = null;

    el.addEventListener("pointerdown", function (e) {
      e.preventDefault();
      e.stopPropagation();
      resumeAudioIfNeeded();
      pid = e.pointerId;
      el.classList.add("maze-down");
      try {
        el.setPointerCapture(e.pointerId);
      } catch (err) {}
      down();
    });

    function release(e) {
      if (pid !== null && e.pointerId !== undefined && e.pointerId !== pid) return;
      pid = null;
      el.classList.remove("maze-down");
      try {
        if (e.pointerId !== undefined) el.releasePointerCapture(e.pointerId);
      } catch (err) {}
      up();
    }

    el.addEventListener("pointerup", release);
    el.addEventListener("pointercancel", release);
    el.addEventListener("pointerleave", release);
  }

  function resetButtons() {
    var list = [btnLeft, btnRight, btnJump];
    for (var i = 0; i < list.length; i++) {
      if (!list[i]) continue;
      list[i].classList.remove("maze-down");
    }
  }

  /* ----- Scenery: built once per level from that level's seed ---------- */

  function buildScenery(index) {
    if (sceneryBuilt === index) return;
    sceneryBuilt = index;

    var rnd = mulberry32(9173 + index * 733);
    hillsFar = [];
    hillsNear = [];
    trees = [];
    birds = [];
    motes = [];

    var span = Math.max(3400, worldW * 0.6 + 1400);
    var i;

    for (i = 0; i < 9; i++) {
      hillsFar.push({
        x: (i / 8) * span + rnd() * 90 - 60,
        r: 150 + rnd() * 190
      });
    }

    for (i = 0; i < 7; i++) {
      var r = 90 + rnd() * 120;
      var hx = (i / 6) * span + rnd() * 80 - 40;
      hillsNear.push({ x: hx, r: r });
      if (rnd() < 0.75) {
        trees.push({
          x: hx + (rnd() - 0.5) * r * 1.1,
          r: r,
          h: 46 + rnd() * 34
        });
      }
    }

    for (i = 0; i < 4; i++) {
      birds.push({
        x: rnd() * 1600,
        y: 60 + rnd() * 110,
        ph: rnd() * Math.PI * 2,
        sp: 12 + rnd() * 10
      });
    }

    for (i = 0; i < 34; i++) {
      motes.push({
        x: rnd() * worldW,
        y: 40 + rnd() * (LEVEL_H - 90),
        s: 1 + rnd() * 1.6,
        ph: rnd() * Math.PI * 2
      });
    }
  }

  /* ----- Level loading ------------------------------------------------- */

  function loadLevel(index) {
    var def = LEVELS[index];
    if (!def) return;

    if (def.rows.length !== ROWS) {
      throw new Error("Maze egg: level " + (index + 1) + " needs " + ROWS + " rows");
    }
    for (var check = 0; check < ROWS; check++) {
      if (def.rows[check].length !== def.width) {
        throw new Error(
          "Maze egg: level " +
            (index + 1) +
            " row " +
            check +
            " is " +
            def.rows[check].length +
            " wide, expected " +
            def.width
        );
      }
    }

    level = index;
    cols = def.width;
    worldW = cols * T;
    tiles = [];

    spawnX = T + T / 2;
    spawnY = 12 * T;
    giftX = -1;
    giftY = 0;

    for (var r = 0; r < ROWS; r++) {
      var row = def.rows[r].split("");
      for (var c = 0; c < cols; c++) {
        if (row[c] === "P") {
          spawnX = c * T + T / 2;
          spawnY = (r + 1) * T;
        }
        if (row[c] === "F" && index === LEVELS.length - 1) {
          giftX = c * T + T / 2;
          giftY = (r + 1) * T;
        }
      }
      tiles.push(row);
    }

    checkpoint = null;
    particles.length = 0;
    deadT = 0;
    abyssT = 0;
    abyssScareT = 0;
    abyssShaken = false;
    jumpBuf = 0;
    coyote = 0;
    jumpCut = false;
    stepT = 0;
    hitStop = 0;
    shake = 0;
    tension = 0;
    beatT = 0;
    heartClock = 0;
    keys.left = false;
    keys.right = false;
    keys.jumpHeld = false;
    resetButtons();

    buildScenery(index);
    applyLevelPalette(index);
    updateView(false);
    resetPlayer(false);
    state = "play";

    if (SHOW_LEVEL_TOASTS) showToast("Level " + (index + 1));
  }

  function resetPlayer(atCheckpoint) {
    var x = spawnX;
    var y = spawnY;
    if (atCheckpoint && checkpoint) {
      x = checkpoint.x;
      y = checkpoint.y;
    }
    player.x = x;
    player.y = y;
    player.vx = 0;
    player.vy = 0;
    player.onGround = false;
    player.face = 1;
    player.squash = 0;
    jumpBuf = 0;
    coyote = 0;
    jumpCut = false;
    stepT = 0;
    cameraX = clampCamera(x - viewW * CAMERA_LEAD);
  }

  function clampCamera(x) {
    var maxX = Math.max(0, worldW - viewW);
    return clampNum(x, 0, maxX);
  }

  function showToast(text) {
    if (!toastEl) return;
    toastEl.textContent = text;
    toastEl.classList.add("maze-toast-on");
    if (toastTimer) window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      toastTimer = 0;
      if (toastEl) toastEl.classList.remove("maze-toast-on");
    }, 1200);
  }

  /* ----- Collision ----------------------------------------------------- */

  function solidAt(c, r) {
    if (r < 0 || r >= ROWS) return false;
    if (c < 0 || c >= cols) return true;
    return tiles[r][c] === "#";
  }

  function grounded() {
    var left = player.x - PW / 2 + 1;
    var right = player.x + PW / 2 - 1;
    var r = Math.floor((player.y + 1) / T);
    var c0 = Math.floor(left / T);
    var c1 = Math.floor(right / T);
    for (var c = c0; c <= c1; c++) {
      if (solidAt(c, r)) return true;
    }
    return false;
  }

  function moveX(dx) {
    if (dx === 0) return;
    player.x += dx;
    var left = player.x - PW / 2;
    var right = player.x + PW / 2;
    var top = player.y - PH + 1;
    var bottom = player.y - 1;
    var r0 = Math.floor(top / T);
    var r1 = Math.floor(bottom / T);
    var c0 = Math.floor(left / T);
    var c1 = Math.floor((right - 0.0001) / T);
    for (var r = r0; r <= r1; r++) {
      for (var c = c0; c <= c1; c++) {
        if (!solidAt(c, r)) continue;
        if (dx > 0) player.x = c * T - PW / 2 - 0.01;
        else player.x = (c + 1) * T + PW / 2 + 0.01;
        player.vx = 0;
        return;
      }
    }
  }

  function moveY(dy) {
    if (dy === 0) return;
    player.y += dy;
    var left = player.x - PW / 2 + 1;
    var right = player.x + PW / 2 - 1;
    var c0 = Math.floor(left / T);
    var c1 = Math.floor(right / T);

    if (dy > 0) {
      var r = Math.floor(player.y / T);
      for (var c = c0; c <= c1; c++) {
        if (!solidAt(c, r)) continue;
        player.y = r * T;
        player.vy = 0;
        break;
      }
    } else if (dy < 0) {
      var top = player.y - PH;
      var rt = Math.floor(top / T);
      for (var c2 = c0; c2 <= c1; c2++) {
        if (!solidAt(c2, rt)) continue;
        player.y = (rt + 1) * T + PH;
        player.vy = 0;
        break;
      }
    }

    player.onGround = grounded();
  }


  /* ----- Update -------------------------------------------------------- */

  function updatePlayer(dt) {
    var dir = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
    var accel = player.onGround ? ACCEL_GROUND : ACCEL_AIR;

    if (dir !== 0) {
      player.vx += dir * accel * dt;
      player.vx = clampNum(player.vx, -RUN_SPEED, RUN_SPEED);
      player.face = dir;
    } else if (player.vx > 0) {
      player.vx -= accel * dt;
      if (player.vx < 0) player.vx = 0;
    } else if (player.vx < 0) {
      player.vx += accel * dt;
      if (player.vx > 0) player.vx = 0;
    }

    if (player.onGround) coyote = COYOTE;
    else if (coyote > 0) coyote -= dt;
    if (jumpBuf > 0) jumpBuf -= dt;

    if (jumpBuf > 0 && (player.onGround || coyote > 0)) {
      player.vy = JUMP_V;
      player.onGround = false;
      coyote = 0;
      jumpBuf = 0;
      jumpCut = false;
      player.squash = -0.45;
      sfxJump();
      dust(player.x, player.y, 0);
    }

    if (!keys.jumpHeld && player.vy < 0 && !jumpCut) {
      player.vy *= JUMP_CUT;
      jumpCut = true;
    }

    var wasGround = player.onGround;
    var fallSpeed = player.vy;

    player.vy += GRAVITY * dt;
    if (player.vy > FALL_CAP) player.vy = FALL_CAP;

    moveX(player.vx * dt);
    moveY(player.vy * dt);

    if (!wasGround && player.onGround && fallSpeed > 260) {
      player.squash = 0.6;
      sfxLand();
      dust(player.x, player.y, 0);
      if (fallSpeed > 820) addShake(0.16);
    }

    if (player.squash > 0) player.squash = Math.max(0, player.squash - dt * 4.5);
    else if (player.squash < 0) player.squash = Math.min(0, player.squash + dt * 5);
  }

  /* A quiet tick under the music while he runs. */
  function updateFootsteps(dt) {
    if (!player.onGround || Math.abs(player.vx) < 60) {
      stepT = 0;
      return;
    }
    stepT -= dt;
    if (stepT > 0) return;
    stepT = 0.26;
    sfxStep();
    if (Math.abs(player.vx) > 240) dust(player.x - player.face * 6, player.y, player.face);
  }

  /* The camera leads him a little and drifts to a stop instead of snapping. */
  function updateCamera() {
    var lead = CAMERA_LEAD + clampNum(player.vx / RUN_SPEED, -1, 1) * 0.04;
    var target = clampCamera(player.x - viewW * lead);
    cameraX += (target - cameraX) * 0.12;
    cameraX = clampCamera(cameraX);
  }

  function addShake(v) {
    if (v > shake) shake = v;
  }

  /* How close he is to the box: 0 out in the open, 1 at the prize. */
  function updateTension() {
    var target = 0;
    if (level === LEVELS.length - 1 && giftX >= 0) {
      var k = clamp01((giftX - TENSION_START - player.x) / -TENSION_START);
      target = smoothstep(k);
    }
    if (target > tension) tension += (target - tension) * 0.06;
    else tension += (target - tension) * 0.2;
    if (target === 0 && tension < 0.002) tension = 0;
  }

  function checkMarkers() {
    var left = player.x - PW / 2;
    var right = player.x + PW / 2;
    var top = player.y - PH;
    var bottom = player.y;

    var c0 = Math.max(0, Math.floor(left / T));
    var c1 = Math.min(cols - 1, Math.floor((right - 0.001) / T));
    var r0 = Math.max(0, Math.floor(top / T));
    var r1 = Math.min(ROWS - 1, Math.floor((bottom - 0.001) / T));

    for (var r = r0; r <= r1; r++) {
      for (var c = c0; c <= c1; c++) {
        var tile = tiles[r][c];
        if (tile === "^") {
          var sx = c * T + 9;
          var sy = r * T + 24;
          if (left < sx + 22 && right > sx && top < sy + 16 && bottom > sy) {
            die();
            return;
          }
        } else if (tile === "C") {
          if (!checkpoint || checkpoint.c !== c || checkpoint.r !== r) {
            checkpoint = {
              c: c,
              r: r,
              x: c * T + T / 2,
              y: (r + 1) * T,
              popUntil: time + 0.45
            };
            sfxCheckpoint();
          }
        } else if (tile === "F") {
          reachGoal();
          return;
        }
      }
    }
  }

  function die() {
    if (state !== "play") return;
    state = "dead";
    deadT = 0;
    hitStop = HITSTOP;
    addShake(0.13);
    poof(player.x, player.y - PH / 2);
    sfxDeath();
  }

  function startWipe() {
    state = "wipe";
    wipeT = 0;
    wipeSwapped = false;
    sfxClear();
  }

  function reachGoal() {
    if (state !== "play") return;
    if (level < LEVELS.length - 1) {
      startWipe();
      return;
    }
    beginBeat();
  }

  /* ----- Particles ----------------------------------------------------- */

  function addParticle(x, y, vx, vy, life, size, color) {
    particles.push({
      x: x,
      y: y,
      vx: vx,
      vy: vy,
      life: life,
      max: life,
      size: size,
      color: color
    });
  }

  function poof(x, y) {
    var colors = [pal.dust, pal.flowerCore, pal.blush];
    for (var i = 0; i < 14; i++) {
      var a = Math.random() * Math.PI * 2;
      var sp = 60 + Math.random() * 150;
      addParticle(
        x,
        y,
        Math.cos(a) * sp,
        Math.sin(a) * sp - 40,
        0.5 + Math.random() * 0.35,
        2 + Math.random() * 3,
        colors[i % colors.length]
      );
    }
  }

  function dust(x, y, dir) {
    for (var i = 0; i < 4; i++) {
      addParticle(
        x + (Math.random() - 0.5) * 12,
        y - 2,
        (Math.random() - 0.5) * 50 - dir * 30,
        -20 - Math.random() * 30,
        0.28 + Math.random() * 0.22,
        1.6 + Math.random() * 2,
        pal.dust
      );
    }
  }

  function updateParticles(dt) {
    var out = [];
    for (var i = 0; i < particles.length; i++) {
      var p = particles[i];
      p.life -= dt;
      if (p.life <= 0) continue;
      p.vy += 420 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      out.push(p);
    }
    particles = out;
  }

  /* ----- The beat: he touches the box and the world holds still --------- */

  function beginBeat() {
    if (state !== "play") return;
    state = "beat";
    beatT = 0;

    keys.left = false;
    keys.right = false;
    keys.jumpHeld = false;
    player.vx = 0;
    player.vy = 0;
    resetButtons();
    if (touchEl) touchEl.classList.remove("maze-touch-on");
    if (toastEl) toastEl.classList.remove("maze-toast-on");

    addShake(0.24);
    fadeOutMusic();
    rampTensionAudio(0, 0.12);
    heart(0.5, 0.9);
    heart(0.86, 0.62);
  }

  function stepBeat(dt) {
    beatT += dt;
    addShake(0.07 + 0.16 * clamp01(beatT / BEAT_TIME));
    if (beatT >= BEAT_TIME) beginCutscene();
  }

  /* ----- Fixed step ---------------------------------------------------- */

  function step(dt) {
    time += dt;
    updateView(true);
    updatePaletteMix(dt);
    updateMusicFade(dt);
    updateTensionAudio(dt);

    if (state !== "abyss" && state !== "abyssScare") {
      if (shake > 0) {
        shake -= shake * SHAKE_DECAY * dt;
        if (shake < 0.002) shake = 0;
      }
    }

    if (hitStop > 0) {
      hitStop -= dt;
      return;
    }

    updateParticles(dt);

    if (state === "dead") {
      deadT += dt;
      if (deadT >= 0.5) {
        state = "play";
        deadT = 0;
        tension = 0;
        resetPlayer(true);
      }
      return;
    }

    if (state === "wipe") {
      wipeT += dt;
      var wipeK = wipeT / WIPE_TIME;
      if (!wipeSwapped && wipeK >= 0.5) {
        wipeSwapped = true;
        loadLevel(level + 1);
        state = "wipe";
      }
      if (wipeK >= 1) {
        wipeT = 0;
        state = "play";
      }
      return;
    }

    if (state === "beat") {
      stepBeat(dt);
      return;
    }

    if (state === "cutscene") {
      stepCutscene(dt);
      return;
    }

    if (state === "launch") {
      cutT += dt;
      launchT += dt;
      var flyK = Math.min(1, launchT / FLY_TIME);
      if (scareImg) scareImg.style.transform = flyTransform(flyK);
      if (flyK >= 1) arriveScare();
      return;
    }

    if (state === "abyss") {
      abyssT += dt;
      player.vy = Math.min(player.vy + 2100 * dt, 1700);
      player.y += player.vy * dt;
      player.animT += dt;
      if (abyssT >= ABYSS_TIME) abyssScare();
      return;
    }

    if (state === "abyssScare") {
      abyssScareT += dt;
      var abyssK = Math.min(1, abyssScareT / 0.35);
      if (scareImg) scareImg.style.transform = flyTransform(abyssK);
      if (abyssK >= 1 && !abyssShaken) {
        abyssShaken = true;
        if (scareImg) scareImg.classList.add("maze-shake");
        addShake(0.3);
      }
      if (abyssScareT * 1000 >= ABYSS_SCARE_MS) endAbyssScare();
      return;
    }

    if (state !== "play") return;

    updatePlayer(dt);
    checkMarkers();

    if (state !== "play") return;

    updateFootsteps(dt);
    updateTension();
    updateCamera();
    player.animT += dt;
    player.blink -= dt;
    if (player.blink < -0.12) player.blink = 2.4 + Math.random() * 1.2;
    cloudT += dt * (1 - tension * 0.85);

    if (abyssLock && !keys.left) abyssLock = false;

    if (level === 0 && !abyssLock && keys.left && player.onGround && player.x - PW / 2 <= 1.5) {
      beginAbyss();
      return;
    }

    if (player.y > LEVEL_H + 60) die();
  }

  /* ----- Rendering ----------------------------------------------------- */

  function buildClouds() {
    if (cloudsBuilt) return;
    cloudsBuilt = true;
    var rnd = mulberry32(4159);
    for (var layer = 0; layer < 2; layer++) {
      var n = layer === 0 ? 7 : 5;
      for (var i = 0; i < n; i++) {
        clouds.push({
          layer: layer,
          x: rnd() * 2600,
          y: 26 + rnd() * (layer === 0 ? 130 : 190),
          s: (layer === 0 ? 0.6 : 1.0) * (0.75 + rnd() * 0.5),
          speed: layer === 0 ? 4 : 9
        });
      }
    }
  }

  function render() {
    if (!ctx || !canvas) return;

    var dpr = window.devicePixelRatio || 1;
    if (!isFinite(dpr) || dpr <= 0) dpr = 1;
    var vw = window.innerWidth || VW;
    var vh = window.innerHeight || VH;
    var cw = Math.max(1, Math.round(vw * dpr));
    var ch = Math.max(1, Math.round(vh * dpr));
    if (canvas.width !== cw || canvas.height !== ch) {
      canvas.width = cw;
      canvas.height = ch;
    }

    updateView(false);

    if (state === "wipe") {
      drawWipe(dpr, vw, vh);
      return;
    }

    if (state === "launch") {
      drawLaunchFrame(dpr, vw, vh);
      return;
    }

    if (state === "cutscene") {
      drawCutscene(dpr, vw, vh);
      return;
    }

    drawScene(dpr, viewScale, vw, vh, 0);

    if (time < IRIS_TIME && state === "play") drawIris(dpr, vw, vh);
  }

  /* The level opens out of the dark, once, when the game starts. */
  function drawIris(dpr, vw, vh) {
    var k = smoothstep(clamp01(time / IRIS_TIME));
    var r = k * Math.sqrt(vw * vw + vh * vh) * 0.62;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.beginPath();
    ctx.rect(0, 0, vw, vh);
    ctx.arc(vw / 2, vh / 2, r, 0, Math.PI * 2, true);
    ctx.fillStyle = "#1d1a26";
    ctx.fill();
  }

  /* The world fills the screen: the whole level always fits, and a phone never
     shows fewer than about 13 tiles across. */
  function updateView(follow) {
    var vw = window.innerWidth || VW;
    var vh = window.innerHeight || VH;
    var scale = Math.min(vh / VIEW_H, vw / VIEW_MIN_W);
    if (!isFinite(scale) || scale <= 0) scale = 1;
    viewScale = scale;
    viewW = vw / scale;
    viewH = vh / scale;

    if (state === "abyss" || state === "abyssScare") {
      if (follow) viewY += (player.y - viewH * 0.5 - viewY) * 0.15;
    } else {
      viewY = (LEVEL_H - viewH) / 2;
    }
  }

  function shakeOffset() {
    if (shake <= 0) return null;
    var a = shake * 22;
    return {
      x: (Math.random() * 2 - 1) * a,
      y: (Math.random() * 2 - 1) * a
    };
  }

  function drawScene(dpr, s, vw, vh, shiftX) {
    ctx.setTransform(dpr, 0, 0, dpr, dpr * shiftX, 0);
    var sky = ctx.createLinearGradient(0, 0, 0, vh);
    sky.addColorStop(0, pal.skyTop);
    sky.addColorStop(1, pal.skyBottom);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, vw, vh);

    ctx.setTransform(dpr * s, 0, 0, dpr * s, dpr * shiftX, 0);
    drawSun();
    drawBirds();
    drawClouds();
    drawHillLayer(0);
    drawHillLayer(1);

    var off = shakeOffset();
    var ox = off ? off.x : 0;
    var oy = off ? off.y : 0;

    ctx.save();
    ctx.translate(-Math.round(cameraX) + ox, -viewY + oy);
    drawSoilDepth();
    drawLure();
    drawTiles();
    drawMotes();
    drawParticles();
    drawPlayer();
    ctx.restore();

    drawVignette(dpr, vw, vh);

    if (state === "abyss" || state === "abyssScare") {
      ctx.setTransform(dpr, 0, 0, dpr, dpr * shiftX, 0);
      drawFallStreaks(vw, vh);
    }
  }

  /* The panel wipe between levels: the finished level slides away, the next
     one slides in on a comic page, ink gutter leading. */
  function drawWipe(dpr, vw, vh) {
    var k = clamp01(wipeT / WIPE_TIME);
    var shift;
    if (k < 0.5) {
      shift = -smoothstep(k / 0.5) * vw;
    } else {
      shift = (1 - smoothstep((k - 0.5) / 0.5)) * vw;
    }

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = "#fff4e8";
    ctx.fillRect(0, 0, vw, vh);

    var dots = halftonePattern();
    if (dots) {
      ctx.fillStyle = dots;
      ctx.fillRect(0, 0, vw, vh);
    }

    drawScene(dpr, viewScale, vw, vh, shift);

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var edge = k < 0.5 ? vw + shift : shift;
    var inkW = Math.max(8, vw * 0.014);
    var shadow = ctx.createLinearGradient(edge - inkW - 70, 0, edge - inkW, 0);
    shadow.addColorStop(0, "rgba(47, 42, 58, 0)");
    shadow.addColorStop(1, "rgba(47, 42, 58, 0.25)");
    ctx.fillStyle = shadow;
    ctx.fillRect(edge - inkW - 70, 0, 70, vh);

    ctx.fillStyle = "#fff4e8";
    ctx.fillRect(edge - inkW, 0, inkW, vh);
    ctx.fillStyle = "#2f2a3a";
    ctx.fillRect(edge - inkW, 0, Math.max(2, inkW * 0.3), vh);
  }

  /* Below the ground the world keeps going, so a tall screen never shows bars. */
  function drawSoilDepth() {
    var top = LEVEL_H;
    var bottom = viewY + viewH;
    if (bottom <= top + 1) return;

    var depth = bottom - top;
    var g = ctx.createLinearGradient(0, top, 0, top + Math.max(260, depth));
    g.addColorStop(0, pal.soilTop);
    g.addColorStop(1, pal.soilDeep);
    ctx.fillStyle = g;
    ctx.fillRect(cameraX - 60, top, viewW + 120, depth + 260);

    var step = 96;
    var c0 = Math.floor((cameraX - 60) / step);
    var c1 = Math.ceil((cameraX + viewW + 60) / step);
    ctx.fillStyle = pal.dirt;
    for (var i = c0; i <= c1; i++) {
      var h = hash2(i, 7);
      for (var j = 0; j < 3; j++) {
        var px = i * step + ((h >>> (j * 5)) % 80);
        var py = top + 30 + (((h >>> (j * 7 + 3)) % 1000) / 1000) * Math.max(60, depth + 200);
        ctx.globalAlpha = 0.35;
        ctx.beginPath();
        ctx.arc(px, py, 3 + ((h >>> (j * 3)) % 4), 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
  }

  function drawFallStreaks(vw, vh) {
    var speed = Math.min(1, (player.vy || 0) / 1700);
    ctx.strokeStyle = pal.cloud;
    ctx.lineCap = "round";
    for (var i = 0; i < 20; i++) {
      var h = hash2(i, 11);
      var x = ((h % 997) / 997) * vw;
      var len = 50 + ((h >>> 8) % 110);
      var span = vh + len;
      var y = ((((h >>> 3) % 997) / 997) * span + time * (700 + speed * 1400)) % span;
      ctx.globalAlpha = 0.12 + 0.28 * speed;
      ctx.lineWidth = 2 + (h % 3);
      line(x, y, x, y + len);
    }
    ctx.globalAlpha = 1;
  }

  /* The sun keeps its little face; it stops smiling as the dread sets in. */
  function drawSun() {
    var cx = viewW - 92;
    var cy = 78;

    var halo = ctx.createRadialGradient(cx, cy, 18, cx, cy, 108);
    halo.addColorStop(0, pal.sun);
    halo.addColorStop(1, "rgba(255, 255, 255, 0)");
    ctx.globalAlpha = 0.34 * (1 - tension * 0.7);
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(cx, cy, 108, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;

    ctx.fillStyle = pal.sun;
    ctx.beginPath();
    ctx.arc(cx, cy, 34, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = pal.sunLine;
    ctx.lineWidth = 2.4;
    ctx.lineCap = "round";
    ctx.globalAlpha = 1 - tension * 0.85;
    ctx.beginPath();
    ctx.arc(cx - 12, cy - 3, 6, Math.PI * 1.1, Math.PI * 1.9);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx + 12, cy - 3, 6, Math.PI * 1.1, Math.PI * 1.9);
    ctx.stroke();
    ctx.globalAlpha = tension * 0.9;
    ctx.fillStyle = pal.sunLine;
    ctx.beginPath();
    ctx.arc(cx - 12, cy - 3, 2, 0, Math.PI * 2);
    ctx.arc(cx + 12, cy - 3, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;

    ctx.strokeStyle = pal.sunLine;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    var mouth = 3 + tension * 7;
    ctx.moveTo(cx - 9, cy + 6);
    ctx.quadraticCurveTo(cx, cy + mouth, cx + 9, cy + 6);
    ctx.stroke();
  }

  function drawBirds() {
    ctx.strokeStyle = pal.sunLine;
    ctx.lineWidth = 1.6;
    ctx.lineCap = "round";
    ctx.globalAlpha = 0.5 * (1 - tension * 0.4);
    for (var i = 0; i < birds.length; i++) {
      var b = birds[i];
      var bx = b.x + time * b.sp;
      var span = viewW + 240;
      bx = ((bx % span) + span) % span - 120;
      var by = b.y - tension * 46;
      var flap = Math.sin(time * 3.4 + b.ph) * 3;
      ctx.beginPath();
      ctx.moveTo(bx - 5, by + flap);
      ctx.quadraticCurveTo(bx, by - 3, bx + 5, by + flap);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }

  function drawClouds() {
    for (var i = 0; i < clouds.length; i++) {
      var c = clouds[i];
      var par = c.layer === 0 ? 0.15 : 0.3;
      var span = viewW + 460;
      var x = (((c.x - cameraX * par + cloudT * c.speed) % span) + span) % span - 220;
      drawCloud(x, c.y, c.s, c.layer === 0 ? 0.62 : 0.9);
    }
  }

  function drawCloud(x, y, s, a) {
    ctx.fillStyle = pal.cloud;
    ctx.globalAlpha = a;
    ctx.beginPath();
    ctx.arc(x, y, 22 * s, 0, Math.PI * 2);
    ctx.arc(x + 26 * s, y + 6 * s, 17 * s, 0, Math.PI * 2);
    ctx.arc(x - 26 * s, y + 7 * s, 15 * s, 0, Math.PI * 2);
    ctx.arc(x + 6 * s, y - 12 * s, 15 * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  /* Rolling hills, two depths, each with its own parallax rate. */
  function drawHillLayer(layer) {
    var par = layer === 0 ? 0.28 : 0.52;
    var list = layer === 0 ? hillsFar : hillsNear;
    var base = layer === 0 ? LEVEL_H - 26 : LEVEL_H - 6;
    var shift = -cameraX * par;

    ctx.fillStyle = layer === 0 ? pal.hillFar : pal.hillNear;
    for (var i = 0; i < list.length; i++) {
      var h = list[i];
      var hx = h.x + shift;
      if (hx + h.r < -80 || hx - h.r > viewW + 80) continue;
      ctx.beginPath();
      ctx.moveTo(hx - h.r, base + 420);
      ctx.arc(hx, base, h.r, Math.PI, 0);
      ctx.lineTo(hx + h.r, base + 420);
      ctx.closePath();
      ctx.fill();
    }

    if (layer === 0) return;
    ctx.strokeStyle = pal.treeTrunk;
    ctx.lineCap = "round";
    for (var j = 0; j < trees.length; j++) {
      var t = trees[j];
      var tx = t.x + shift;
      if (tx < -80 || tx > viewW + 80) continue;
      var top = base - t.h;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(tx, base);
      ctx.lineTo(tx, top);
      ctx.stroke();
      ctx.fillStyle = pal.tree;
      ctx.beginPath();
      ctx.arc(tx, top - 4, 13, 0, Math.PI * 2);
      ctx.arc(tx - 10, top + 3, 10, 0, Math.PI * 2);
      ctx.arc(tx + 10, top + 3, 10, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  /* Light spills out of the last level's box once he is close enough. */
  function drawLure() {
    if (level !== LEVELS.length - 1 || giftX < 0 || tension < 0.08) return;
    var a = (tension - 0.08) / 0.92;
    var top = giftY - 190;
    var g = ctx.createLinearGradient(giftX, top, giftX, giftY - 10);
    g.addColorStop(0, "rgba(255, 249, 214, 0)");
    g.addColorStop(1, "rgba(255, 249, 214, 0.30)");
    ctx.globalAlpha = Math.min(1, a * 1.2);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(giftX - 7, giftY - 6);
    ctx.lineTo(giftX - 42, top);
    ctx.lineTo(giftX + 42, top);
    ctx.lineTo(giftX + 7, giftY - 6);
    ctx.closePath();
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  function drawMotes() {
    ctx.fillStyle = pal.mote;
    for (var i = 0; i < motes.length; i++) {
      var m = motes[i];
      var x = m.x + Math.sin(time * 0.6 + m.ph) * 16;
      if (x < cameraX - 30 || x > cameraX + viewW + 30) continue;
      var y = m.y + Math.cos(time * 0.45 + m.ph * 1.7) * 12;
      ctx.globalAlpha = (0.16 + 0.34 * (0.5 + 0.5 * Math.sin(time * 1.3 + m.ph))) * (1 - tension * 0.65);
      ctx.beginPath();
      ctx.arc(x, y, m.s, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function drawVignette(dpr, vw, vh) {
    var strength = 0.08 + tension * 0.46;
    if (strength <= 0.01) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var g = ctx.createRadialGradient(
      vw / 2,
      vh / 2,
      Math.min(vw, vh) * 0.32,
      vw / 2,
      vh / 2,
      Math.max(vw, vh) * 0.78
    );
    g.addColorStop(0, "rgba(28, 22, 36, 0)");
    g.addColorStop(1, "rgba(28, 22, 36, " + strength.toFixed(3) + ")");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, vw, vh);
  }

  function drawTiles() {
    if (!tiles.length) return;
    var c0 = Math.max(0, Math.floor(cameraX / T) - 1);
    var c1 = Math.min(cols - 1, Math.ceil((cameraX + viewW) / T) + 1);
    for (var r = 0; r < ROWS; r++) {
      var row = tiles[r];
      for (var c = c0; c <= c1; c++) {
        var tile = row[c];
        if (tile === "#") drawGrass(c, r);
        else if (tile === "^") drawSpike(c, r);
        else if (tile === "C") drawCheckpoint(c, r);
        else if (tile === "F") {
          if (level === LEVELS.length - 1) drawGift(c, r);
          else drawFlag(c, r);
        }
      }
    }
  }

  function roundedTop(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x, y + h);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h);
    ctx.closePath();
  }

  function drawGrass(c, r) {
    var x = c * T;
    var y = r * T;
    var exposed = !solidAt(c, r - 1);
    var deep = solidAt(c, r + 1);
    var h = hash2(c, r);

    ctx.fillStyle = pal.dirt;
    ctx.fillRect(x, y, T, T);

    ctx.fillStyle = pal.dirtSpeck;
    ctx.fillRect(x + 5 + (h % 9), y + 22 + (h % 8), 4, 4);
    ctx.fillRect(x + 20 + ((h >>> 6) % 10), y + 30 + ((h >>> 3) % 6), 3, 3);

    if (!deep) {
      ctx.fillStyle = "rgba(0, 0, 0, 0.10)";
      ctx.fillRect(x, y + T - 7, T, 7);
    }

    if (exposed) {
      ctx.fillStyle = pal.grass;
      roundedTop(x, y, T, 14, 6);
      ctx.fill();
      ctx.fillStyle = pal.grassLip;
      roundedTop(x, y, T, 7, 5);
      ctx.fill();

      ctx.fillStyle = pal.grass;
      var b0 = (h >>> 2) % 9;
      var b1 = 18 + ((h >>> 7) % 12);
      var b2 = 30 + ((h >>> 11) % 8);
      ctx.beginPath();
      ctx.moveTo(x + b0, y + 1);
      ctx.lineTo(x + b0 + 1.6, y - 4);
      ctx.lineTo(x + b0 + 3.2, y + 1);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(x + b1, y + 1);
      ctx.lineTo(x + b1 + 1.6, y - 5);
      ctx.lineTo(x + b1 + 3.2, y + 1);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(x + b2, y + 1);
      ctx.lineTo(x + b2 + 1.4, y - 3.5);
      ctx.lineTo(x + b2 + 2.8, y + 1);
      ctx.closePath();
      ctx.fill();

      if (h % 6 === 0) drawFlower(x + 9 + (h % 20), y);
    } else {
      ctx.fillStyle = pal.grass;
      ctx.fillRect(x, y, T, 10);
      ctx.fillStyle = pal.grassLip;
      ctx.fillRect(x, y, T, 5);
    }
  }

  function drawFlower(x, y) {
    ctx.fillStyle = pal.flower;
    ctx.beginPath();
    ctx.arc(x, y - 6, 2.6, 0, Math.PI * 2);
    ctx.arc(x - 4, y - 3, 2.3, 0, Math.PI * 2);
    ctx.arc(x + 4, y - 3, 2.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = pal.flowerCore;
    ctx.beginPath();
    ctx.arc(x, y - 4, 2.1, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawSpike(c, r) {
    var x = c * T;
    var y = r * T;
    var cx = x + T / 2;
    var base = y + T;
    var half = 15;
    var height = 26;

    ctx.globalAlpha = 0.12;
    ctx.fillStyle = pal.spikeInk;
    ctx.beginPath();
    ctx.ellipse(cx, base - 1, half * 0.9, 3.4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;

    ctx.fillStyle = pal.spike;
    ctx.beginPath();
    ctx.moveTo(cx - half, base);
    ctx.quadraticCurveTo(cx - half + 2, base - height * 0.6, cx - 3, base - height + 3);
    ctx.quadraticCurveTo(cx, base - height - 2, cx + 3, base - height + 3);
    ctx.quadraticCurveTo(cx + half - 2, base - height * 0.6, cx + half, base);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = pal.spikeInk;
    ctx.beginPath();
    ctx.arc(cx - 4.5, base - 11, 1.6, 0, Math.PI * 2);
    ctx.arc(cx + 4.5, base - 11, 1.6, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = pal.spikeInk;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(cx, base - 9, 3, Math.PI * 0.18, Math.PI * 0.82);
    ctx.stroke();
  }

  function drawCheckpoint(c, r) {
    var cx = c * T + T / 2;
    var base = (r + 1) * T;
    var active = checkpoint && checkpoint.c === c && checkpoint.r === r;
    var pop = 0;
    if (active && checkpoint.popUntil && time < checkpoint.popUntil) {
      pop = Math.sin(((checkpoint.popUntil - time) / 0.45) * Math.PI) * 0.3;
    }

    ctx.save();
    ctx.translate(cx, base);
    ctx.scale(1 + pop, 1 + pop);

    ctx.fillStyle = pal.pole;
    ctx.fillRect(-1.5, -30, 3, 30);

    var wave = Math.sin(time * 4) * 2;
    ctx.fillStyle = active ? pal.pennantOn : pal.pennant;
    ctx.beginPath();
    ctx.moveTo(1.5, -30);
    ctx.quadraticCurveTo(9 + wave, -26, 16, -23);
    ctx.quadraticCurveTo(9 + wave, -19, 1.5, -14);
    ctx.closePath();
    ctx.fill();

    if (active) {
      ctx.globalAlpha = 0.28;
      ctx.fillStyle = pal.pennantOn;
      ctx.beginPath();
      ctx.arc(0, -22, 20, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }

    ctx.restore();
  }

  function drawHeart(x, y, s, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x - s * 0.5, y - s * 0.2, s * 0.55, Math.PI * 0.85, Math.PI * 2.15);
    ctx.arc(x + s * 0.5, y - s * 0.2, s * 0.55, Math.PI * 0.85, Math.PI * 2.15);
    ctx.lineTo(x, y + s);
    ctx.closePath();
    ctx.fill();
  }

  function drawFlag(c, r) {
    var cx = c * T + T / 2;
    var base = (r + 1) * T;

    ctx.fillStyle = pal.pole;
    ctx.fillRect(cx - 1.5, base - 46, 3, 46);

    var wave = Math.sin(time * 3) * 2;
    ctx.fillStyle = pal.flag;
    ctx.beginPath();
    ctx.moveTo(cx + 1.5, base - 46);
    ctx.quadraticCurveTo(cx + 20, base - 45 + wave, cx + 34, base - 40);
    ctx.quadraticCurveTo(cx + 20, base - 30 + wave, cx + 1.5, base - 24);
    ctx.closePath();
    ctx.fill();

    drawHeart(cx + 17, base - 37, 6, pal.flagHeart);
  }

  function drawGift(c, r) {
    var cx = c * T + T / 2;
    var base = (r + 1) * T;
    var jitter = 0;
    if (level === LEVELS.length - 1) {
      jitter = tension * 1.5 + (state === "beat" ? 3.2 * (1 - beatT / BEAT_TIME) : 0);
    }
    var jx = jitter > 0 ? (Math.random() * 2 - 1) * jitter : 0;
    var jy = jitter > 0 ? (Math.random() * 2 - 1) * jitter : 0;

    var bob = Math.sin(time * 2) * 2 * (1 - tension * 0.8);
    var top = base - 26 + bob + jy;
    var left = cx - 15 + jx;

    ctx.fillStyle = pal.gift;
    ctx.fillRect(left, top, 30, 26);

    ctx.fillStyle = pal.giftRibbon;
    ctx.fillRect(cx - 3 + jx, top, 6, 26);
    ctx.fillRect(left, top + 9, 30, 4);

    ctx.beginPath();
    ctx.arc(cx - 5 + jx, top - 3, 4, 0, Math.PI * 2);
    ctx.arc(cx + 5 + jx, top - 3, 4, 0, Math.PI * 2);
    ctx.fill();

    var twinkle = Math.sin(time * 3.2);
    if (twinkle > 0.55 && tension < 0.5) {
      var a = (twinkle - 0.55) / 0.45;
      ctx.globalAlpha = a;
      ctx.fillStyle = pal.flagHeart;
      ctx.beginPath();
      ctx.moveTo(left + 26, top - 10);
      ctx.lineTo(left + 29, top - 6);
      ctx.lineTo(left + 26, top - 2);
      ctx.lineTo(left + 23, top - 6);
      ctx.closePath();
      ctx.fill();
      ctx.globalAlpha = 1;
    }
  }

  /* A soft shadow under him, so he sits on the ground rather than floats. */
  function drawShadow() {
    if (state === "abyss" || state === "abyssScare") return;
    var c = Math.floor(player.x / T);
    var r = Math.floor(player.y / T);
    var gy = -1;
    for (var i = 0; i < 6; i++) {
      if (solidAt(c, r + i)) {
        gy = (r + i) * T;
        break;
      }
    }
    if (gy < 0) return;
    var lift = clamp01((gy - player.y) / 160);
    var w = 13 - lift * 6;
    ctx.globalAlpha = (0.22 - lift * 0.16) * (1 - tension * 0.3);
    ctx.fillStyle = "#2b2436";
    ctx.beginPath();
    ctx.ellipse(player.x, gy - 1, w, 3.4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  function drawPlayer() {
    drawShadow();

    var run = player.onGround && Math.abs(player.vx) > 25;
    var air = !player.onGround;
    var sy = 1 + player.squash * 0.18;
    var sx = 1 - player.squash * 0.12;
    var bob = !run && !air ? Math.sin(time * 2) * 1.2 : 0;
    var tremble = tension * 0.7;
    var tx = tremble > 0 ? (Math.random() * 2 - 1) * tremble : 0;
    var lean = run ? clampNum(player.vx / RUN_SPEED, -1, 1) * 0.1 : 0;

    ctx.save();
    ctx.translate(player.x + tx, player.y + bob);
    ctx.rotate(lean);
    ctx.scale(player.face * sx, sy);

    ctx.strokeStyle = pal.ink;
    ctx.lineWidth = 3;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    var hipY = -8;

    if (air) {
      line(0, hipY, -5, -4);
      line(-5, -4, -6, 0);
      line(0, hipY, 5, -4);
      line(5, -4, 6, 0);
    } else {
      var ph = player.animT * 16;
      var swing = run ? Math.sin(ph) * 5 : 0;
      var swing2 = run ? Math.sin(ph + Math.PI) * 5 : 0;
      line(0, hipY, swing, -4);
      line(swing, -4, swing + 1, 0);
      line(0, hipY, swing2, -4);
      line(swing2, -4, swing2 - 1, 0);
    }

    line(0, hipY, 0, -16);

    if (air) {
      line(0, -13, -7, -20);
      line(0, -13, 7, -22);
    } else {
      var arm = run ? Math.sin(player.animT * 16 + Math.PI) * 4 : 0;
      line(0, -13, -7, -8 + arm);
      line(0, -13, 7, -8 - arm);
    }

    if (faceReady && faceImg) {
      /* the cut-out head: the face fills the head circle, the hat rides above */
      var fh = player.blink < 0 ? 25 : 30;
      var fw = fh * (faceImg.width / faceImg.height);
      ctx.drawImage(faceImg, -fw / 2, -16 - fh, fw, fh);
    } else {
      ctx.fillStyle = pal.head;
      ctx.strokeStyle = pal.ink;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, -25, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = pal.ink;
      if (player.blink < 0) {
        ctx.lineWidth = 1.6;
        line(-6, -26, -2.5, -26);
        line(2.5, -26, 6, -26);
      } else {
        ctx.fillStyle = pal.ink;
        ctx.beginPath();
        ctx.arc(-4, -26, 1.4, 0, Math.PI * 2);
        ctx.arc(4, -26, 1.4, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.strokeStyle = pal.ink;
      ctx.lineWidth = 1.4;
      if (tension > 0.5) {
        line(-2.5, -23, 2.5, -23);
      } else {
        ctx.beginPath();
        ctx.arc(0, -23.5, 3, Math.PI * 0.2, Math.PI * 0.8);
        ctx.stroke();
      }

      ctx.fillStyle = pal.blush;
      ctx.globalAlpha = 0.9;
      ctx.beginPath();
      ctx.arc(-6, -22, 2.2, 0, Math.PI * 2);
      ctx.arc(6, -22, 2.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }

    ctx.restore();
  }

  function drawParticles() {
    for (var i = 0; i < particles.length; i++) {
      var p = particles[i];
      ctx.globalAlpha = Math.max(0, p.life / p.max);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  /* ----- Loop ---------------------------------------------------------- */

  function frame(ts) {
    if (!isOpen) return;
    rafId = window.requestAnimationFrame(frame);
    if (!lastTime) lastTime = ts;
    var dt = (ts - lastTime) / 1000;
    lastTime = ts;
    if (paused) {
      acc = 0;
      return;
    }
    if (dt < 0) dt = 0;
    if (dt > 0.1) dt = 0.1;
    acc += dt;

    var steps = 0;
    while (acc >= FIXED_DT && steps < MAX_STEPS) {
      step(FIXED_DT);
      acc -= FIXED_DT;
      steps++;
    }
    if (steps >= MAX_STEPS) acc = 0;

    if (state !== "scare") render();
  }


  /* ----- Open / close -------------------------------------------------- */

  function openGame() {
    if (isOpen) return;
    injectCss();
    buildOverlay();
    buildClouds();

    isOpen = true;
    paused = false;
    lastTime = 0;
    acc = 0;
    time = 0;
    cloudT = 0;
    heartClock = 0;

    overlay.style.display = "block";
    overlay.classList.remove("maze-scare-on");
    if (canvas) canvas.style.display = "block";
    if (scareImg) {
      scareImg.classList.remove("maze-visible");
      scareImg.classList.remove("maze-shake");
    }
    if (touchEl) {
      if (isTouch) touchEl.classList.add("maze-touch-on");
      else touchEl.classList.remove("maze-touch-on");
    }
    document.documentElement.classList.add("maze-active");

    requestFullscreen(overlay);
    preloadScare();
    loadFace();
    armAudio();

    loadLevel(0);
    startPlayMusic();

    if (rafId) window.cancelAnimationFrame(rafId);
    rafId = window.requestAnimationFrame(frame);
  }

  function closeGame() {
    isOpen = false;
    paused = false;
    state = "play";
    tension = 0;
    shake = 0;
    hitStop = 0;
    beatT = 0;
    musicDucked = 0;

    if (rafId) {
      window.cancelAnimationFrame(rafId);
      rafId = 0;
    }
    if (toastTimer) {
      window.clearTimeout(toastTimer);
      toastTimer = 0;
    }
    if (toastEl) toastEl.classList.remove("maze-toast-on");

    stopAllMusic();
    stopTensionAudio();
    stopScream();

    document.documentElement.classList.remove("maze-active");

    if (canvas) canvas.style.display = "block";
    if (touchEl) touchEl.classList.remove("maze-touch-on");
    if (scareImg) {
      scareImg.style.transform = "";
      scareImg.classList.remove("maze-visible");
      scareImg.classList.remove("maze-shake");
    }
    if (overlay) {
      overlay.classList.remove("maze-scare-on");
      overlay.classList.remove("maze-cut-on");
      overlay.style.display = "none";
    }

    level = 0;
    checkpoint = null;
    particles = [];
    wipeT = 0;
    wipeSwapped = false;
    abyssT = 0;
    abyssScareT = 0;
    abyssShaken = false;
    abyssLock = false;
    cutT = 0;
    cutReady = false;
    cutDone = false;
    cineHolding = false;
    cineHold = 0;
    burstT = 0;
    cineBurstX = 0;
    cineBurstY = 0;
    launchT = 0;
    keys.left = false;
    keys.right = false;
    keys.jumpHeld = false;
    resetButtons();
  }

  /* ----- Fullscreen ---------------------------------------------------- */

  function requestFullscreen(el) {
    if (!el) return;
    try {
      if (el.requestFullscreen) {
        var p = el.requestFullscreen({ navigationUI: "hide" });
        if (p && typeof p.catch === "function") p.catch(function () {});
        return;
      }
      if (el.webkitRequestFullscreen) {
        el.webkitRequestFullscreen();
        return;
      }
      if (el.msRequestFullscreen) el.msRequestFullscreen();
    } catch (e) {
      /* iOS Safari has no element fullscreen: the fixed overlay stands in. */
    }
  }

  function exitFullscreen() {
    try {
      if (document.fullscreenElement && document.exitFullscreen) {
        var p = document.exitFullscreen();
        if (p && typeof p.catch === "function") p.catch(function () {});
        return;
      }
      if (document.webkitFullscreenElement && document.webkitExitFullscreen) {
        document.webkitExitFullscreen();
      }
    } catch (e) {}
  }

  function onFullscreenChange() {
    if (!isOpen) return;
    var fs =
      document.fullscreenElement ||
      document.webkitFullscreenElement ||
      document.msFullscreenElement ||
      null;
    if (fs) return;
    if (state === "scare" || state === "launch") return;
    closeGame();
  }

  function onResize() {
    if (!isOpen) return;
    if (state !== "scare") render();
  }

  function onBlur() {
    if (!isOpen) return;
    cineHolding = false;
    if (state === "scare") return;
    paused = true;
    lastTime = 0;
    stopMusic();
    if (sceneEl) {
      try {
        sceneEl.pause();
      } catch (e) {}
    }
    if (audioCtx && audioCtx.state === "running") {
      try {
        var p = audioCtx.suspend();
        if (p && typeof p.catch === "function") p.catch(function () {});
      } catch (e) {}
    }
  }

  function onFocus() {
    if (!isOpen) return;
    if (state === "scare") return;
    paused = false;
    lastTime = 0;
    acc = 0;
    if (audioCtx && audioCtx.state === "suspended") {
      try {
        var p = audioCtx.resume();
        if (p && typeof p.catch === "function") p.catch(function () {});
      } catch (e) {}
    }
    if (state !== "cutscene" && state !== "beat" && state !== "launch") resumePlayMusic();
  }

  /* ----- Keyboard and touch -------------------------------------------- */

  function isLeftKey(code, key) {
    return (
      code === "ArrowLeft" ||
      code === "KeyA" ||
      key === "ArrowLeft" ||
      key === "a" ||
      key === "A"
    );
  }

  function isRightKey(code, key) {
    return (
      code === "ArrowRight" ||
      code === "KeyD" ||
      key === "ArrowRight" ||
      key === "d" ||
      key === "D"
    );
  }

  function isJumpKey(code, key) {
    return (
      code === "Space" ||
      code === "ArrowUp" ||
      code === "KeyW" ||
      key === " " ||
      key === "Spacebar" ||
      key === "ArrowUp" ||
      key === "w" ||
      key === "W"
    );
  }

  function onKeyDown(e) {
    if (!isOpen) return;
    resumeAudioIfNeeded();
    var code = e.code || "";
    var key = e.key || "";

    if (code === "Escape" || key === "Escape" || key === "Esc") {
      e.preventDefault();
      e.stopPropagation();
      if (state !== "scare") {
        closeGame();
        exitFullscreen();
      }
      return;
    }

    if (state === "cutscene") {
      var holdKey =
        code === "Space" ||
        code === "Enter" ||
        code === "NumpadEnter" ||
        key === " " ||
        key === "Spacebar" ||
        key === "Enter";
      if (holdKey) {
        e.preventDefault();
        e.stopPropagation();
        if (cutReady && !cutDone) cineHolding = true;
        return;
      }
      if (
        isJumpKey(code, key) ||
        isLeftKey(code, key) ||
        isRightKey(code, key) ||
        code === "KeyR" ||
        key === "r" ||
        key === "R"
      ) {
        e.preventDefault();
        e.stopPropagation();
        return;
      }
    }

    if (state === "launch") {
      if (
        isJumpKey(code, key) ||
        isLeftKey(code, key) ||
        isRightKey(code, key) ||
        code === "Enter" ||
        key === "Enter"
      ) {
        e.preventDefault();
        e.stopPropagation();
      }
      return;
    }

    if (state === "beat") {
      if (isJumpKey(code, key) || isLeftKey(code, key) || isRightKey(code, key)) {
        e.preventDefault();
        e.stopPropagation();
      }
      return;
    }

    if (code === "KeyR" || key === "r" || key === "R") {
      e.preventDefault();
      e.stopPropagation();
      if (state === "play" || state === "dead") loadLevel(level);
      return;
    }

    if (isLeftKey(code, key)) {
      e.preventDefault();
      e.stopPropagation();
      keys.left = true;
      return;
    }

    if (isRightKey(code, key)) {
      e.preventDefault();
      e.stopPropagation();
      keys.right = true;
      return;
    }

    if (isJumpKey(code, key)) {
      e.preventDefault();
      e.stopPropagation();
      keys.jumpHeld = true;
      if (!e.repeat) jumpBuf = JUMP_BUFFER;
    }
  }

  function onKeyUp(e) {
    if (!isOpen) return;
    var code = e.code || "";
    var key = e.key || "";

    if (
      code === "Space" ||
      code === "Enter" ||
      code === "NumpadEnter" ||
      key === " " ||
      key === "Spacebar" ||
      key === "Enter"
    ) {
      cineHolding = false;
    }

    if (isLeftKey(code, key)) {
      keys.left = false;
    } else if (isRightKey(code, key)) {
      keys.right = false;
    } else if (isJumpKey(code, key)) {
      keys.jumpHeld = false;
    }
  }

  function onPointerUpAnywhere() {
    if (!isOpen) return;
    keys.jumpHeld = false;
    cineHolding = false;
  }

  function onFirstTouch() {
    if (isTouch) return;
    isTouch = true;
    if (isOpen && touchEl) touchEl.classList.add("maze-touch-on");
  }

  function onTouchMove(e) {
    if (!isOpen) return;
    e.preventDefault();
  }

  /* ----- Audio --------------------------------------------------------- */

  function ensureAudio() {
    if (audioCtx) return audioCtx;
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    try {
      audioCtx = new AC();
    } catch (e) {
      audioCtx = null;
    }
    return audioCtx;
  }

  function resumeAudioIfNeeded() {
    var ac = audioCtx;
    if (!ac) return;
    if (ac.state === "running") return;
    try {
      var p = ac.resume();
      if (p && typeof p.catch === "function") p.catch(function () {});
    } catch (e) {}
  }

  function noiseBuffer(ac) {
    if (noiseCache && noiseCache.sampleRate === ac.sampleRate) return noiseCache;
    var len = Math.floor(ac.sampleRate);
    var buf = ac.createBuffer(1, len, ac.sampleRate);
    var data = buf.getChannelData(0);
    for (var i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    noiseCache = buf;
    return buf;
  }

  function startMusic() {
    var ac = ensureAudio();
    if (!ac || !isOpen) return;

    try {
      if (ac.state === "suspended") {
        var r = ac.resume();
        if (r && typeof r.catch === "function") r.catch(function () {});
      }
    } catch (e) {}

    if (!musicMaster) {
      try {
        musicMaster = ac.createGain();
        musicMaster.gain.value = 0.5;
        musicFilter = ac.createBiquadFilter();
        musicFilter.type = "lowpass";
        musicFilter.frequency.value = 3000;
        musicMaster.connect(musicFilter);
        musicFilter.connect(ac.destination);
      } catch (e) {
        musicMaster = null;
        return;
      }
    } else {
      try {
        musicMaster.gain.cancelScheduledValues(ac.currentTime);
        musicMaster.gain.setValueAtTime(0.5, ac.currentTime);
      } catch (e) {}
    }

    musicOn = true;
    musicStep = 0;
    musicNext = ac.currentTime + 0.12;

    if (!musicTimer) {
      musicTimer = window.setInterval(scheduleMusic, 100);
    }
    scheduleMusic();
  }

  function stopMusic() {
    musicOn = false;
    if (musicTimer) {
      window.clearInterval(musicTimer);
      musicTimer = 0;
    }
  }

  function scheduleMusic() {
    var ac = audioCtx;
    if (!ac || !musicOn || !musicMaster) return;
    var horizon = ac.currentTime + 0.2;
    var guard = 0;
    while (musicNext < horizon && guard < 8) {
      var stepIndex = musicStep % 16;
      var freq = MELODY[stepIndex];
      if (freq) playMusicNote(ac, freq, musicNext);
      if (stepIndex % 4 === 0) playMusicBass(ac, BASS_NOTES[(stepIndex / 4) % 4], musicNext);
      musicNext += STEP_DUR;
      musicStep++;
      guard++;
    }
  }

  function playMusicNote(ac, freq, at) {
    var o1 = ac.createOscillator();
    o1.type = "triangle";
    o1.frequency.setValueAtTime(freq, at);

    var o2 = ac.createOscillator();
    o2.type = "sine";
    o2.frequency.setValueAtTime(freq * 2, at);

    var sub = ac.createGain();
    sub.gain.setValueAtTime(0.35, at);

    var g = ac.createGain();
    g.gain.setValueAtTime(0.0001, at);
    g.gain.linearRampToValueAtTime(0.16, at + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, at + 0.25);

    o1.connect(g);
    o2.connect(sub);
    sub.connect(g);
    g.connect(musicMaster);

    o1.start(at);
    o1.stop(at + 0.3);
    o2.start(at);
    o2.stop(at + 0.3);
  }

  function playMusicBass(ac, freq, at) {
    var o = ac.createOscillator();
    o.type = "sine";
    o.frequency.setValueAtTime(freq, at);

    var g = ac.createGain();
    g.gain.setValueAtTime(0.0001, at);
    g.gain.linearRampToValueAtTime(0.09, at + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, at + 0.5);

    o.connect(g);
    g.connect(musicMaster);
    o.start(at);
    o.stop(at + 0.55);
  }

  function sfxTone(type, f0, f1, dur, level, delay) {
    var ac = audioCtx;
    if (!ac) return;
    var at = ac.currentTime + (delay || 0);
    var o = ac.createOscillator();
    o.type = type;
    if (f0 !== f1) {
      o.frequency.setValueAtTime(f0, at);
      o.frequency.exponentialRampToValueAtTime(f1, at + dur);
    } else {
      o.frequency.setValueAtTime(f0, at);
    }
    var g = ac.createGain();
    g.gain.setValueAtTime(0.0001, at);
    g.gain.linearRampToValueAtTime(level, at + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
    o.connect(g);
    g.connect(ac.destination);
    o.start(at);
    o.stop(at + dur + 0.02);
  }

  function sfxNoise(filterType, f0, f1, q, dur, level) {
    var ac = audioCtx;
    if (!ac) return;
    var at = ac.currentTime;
    var src = ac.createBufferSource();
    src.buffer = noiseBuffer(ac);

    var f = ac.createBiquadFilter();
    f.type = filterType;
    if (q) f.Q.value = q;
    f.frequency.setValueAtTime(f0, at);
    if (f1 !== f0) f.frequency.exponentialRampToValueAtTime(f1, at + dur);

    var g = ac.createGain();
    g.gain.setValueAtTime(level, at);
    g.gain.exponentialRampToValueAtTime(0.0001, at + dur);

    src.connect(f);
    f.connect(g);
    g.connect(ac.destination);
    src.start(at);
    src.stop(at + dur + 0.02);
  }

  function sfxJump() {
    sfxTone("sine", 380, 640, 0.09, 0.15, 0);
  }

  function sfxLand() {
    sfxNoise("lowpass", 300, 300, 0, 0.06, 0.08);
  }

  function sfxStep() {
    sfxNoise("bandpass", 620, 420, 0.9, 0.05, 0.035);
  }

  function sfxDeath() {
    sfxNoise("bandpass", 900, 300, 1.2, 0.25, 0.12);
  }

  function sfxCheckpoint() {
    sfxTone("triangle", A5, A5, 0.2, 0.15, 0);
    sfxTone("triangle", 1318.5, 1318.5, 0.24, 0.15, 0.12);
  }

  function sfxClear() {
    sfxTone("triangle", C5, C5, 0.3, 0.15, 0);
    sfxTone("triangle", E5, E5, 0.3, 0.15, 0.117);
    sfxTone("triangle", G5, G5, 0.3, 0.15, 0.233);
    sfxTone("triangle", C6, C6, 0.32, 0.15, 0.35);
  }

  /* ----- The dread: a low drone, a thin wind, and his heart ------------ */

  function ensureTensionAudio() {
    var ac = ensureAudio();
    if (!ac || droneGain) return;
    try {
      var sum = ac.createGain();
      sum.gain.value = 1;
      sum.connect(ac.destination);

      var lp = ac.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.value = 380;
      lp.connect(sum);

      droneGain = ac.createGain();
      droneGain.gain.value = 0;
      droneGain.connect(lp);

      var a = ac.createOscillator();
      a.type = "sine";
      a.frequency.value = 55;
      var b = ac.createOscillator();
      b.type = "sine";
      b.frequency.value = 55.7;
      a.connect(droneGain);
      b.connect(droneGain);
      a.start();
      b.start();

      windGain = ac.createGain();
      windGain.gain.value = 0;
      var windFilter = ac.createBiquadFilter();
      windFilter.type = "bandpass";
      windFilter.frequency.value = 540;
      windFilter.Q.value = 0.6;

      var windSrc = ac.createBufferSource();
      windSrc.buffer = noiseBuffer(ac);
      windSrc.loop = true;
      windSrc.connect(windFilter);
      windFilter.connect(windGain);
      windGain.connect(ac.destination);
      windSrc.start();

      tensionNodes.push(a, b, droneGain, lp, sum, windSrc, windFilter, windGain);
    } catch (e) {
      droneGain = null;
      windGain = null;
    }
  }

  function heart(level01, gain) {
    var ac = audioCtx;
    if (!ac) return;
    var at = ac.currentTime + 0.02;
    var amp = gain * (0.4 + 0.6 * clamp01(level01));
    var o = ac.createOscillator();
    o.type = "sine";
    o.frequency.setValueAtTime(66, at);
    o.frequency.exponentialRampToValueAtTime(34, at + 0.18);
    var g = ac.createGain();
    g.gain.setValueAtTime(0.0001, at);
    g.gain.linearRampToValueAtTime(amp, at + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, at + 0.26);
    o.connect(g);
    g.connect(ac.destination);
    o.start(at);
    o.stop(at + 0.3);
  }

  function rampTensionAudio(target, tc) {
    var ac = audioCtx;
    if (!ac) return;
    var t = ac.currentTime;
    if (droneGain) {
      try {
        droneGain.gain.cancelScheduledValues(t);
        droneGain.gain.setTargetAtTime(target * 0.5, t, tc);
      } catch (e) {}
    }
    if (windGain) {
      try {
        windGain.gain.cancelScheduledValues(t);
        windGain.gain.setTargetAtTime(target * 0.4, t, tc);
      } catch (e) {}
    }
    droneLevel = target * 0.5;
    windLevel = target * 0.4;
  }

  function stopTensionAudio() {
    rampTensionAudio(0, 0.05);
    for (var i = 0; i < tensionNodes.length; i++) {
      var n = tensionNodes[i];
      try {
        if (n && typeof n.stop === "function") n.stop(0);
      } catch (e) {}
      try {
        if (n && typeof n.disconnect === "function") n.disconnect();
      } catch (e) {}
    }
    tensionNodes = [];
    droneGain = null;
    windGain = null;
    droneLevel = 0;
    windLevel = 0;
  }

  /* The music steps back as the dread rises, the heart takes its place. */
  function updateTensionAudio(dt) {
    var target = state === "play" ? tension : 0;

    if (target > 0.01 && !droneGain) ensureTensionAudio();
    if (droneGain) {
      droneLevel += (target * 0.5 - droneLevel) * Math.min(1, dt * 4);
      try {
        droneGain.gain.value = droneLevel;
      } catch (e) {}
    }
    if (windGain) {
      windLevel += (target * 0.4 - windLevel) * Math.min(1, dt * 4);
      try {
        windGain.gain.value = windLevel;
      } catch (e) {}
    }

    if (musicMode === "track" && sceneEl && musicFadeT < 0) {
      if (target > 0.02) {
        try {
          sceneEl.volume = MUSIC_LEVEL * (1 - 0.62 * target);
        } catch (e) {}
        musicDucked = 1;
      } else if (musicDucked) {
        try {
          sceneEl.volume = MUSIC_LEVEL;
        } catch (e) {}
        musicDucked = 0;
      }
    }

    if (target > 0.15) {
      heartClock -= dt;
      if (heartClock <= 0) {
        heartClock = 1.15 - 0.65 * target;
        heart(target, 0.5);
      }
    } else {
      heartClock = 0;
    }
  }

  /* ----- The scare ----------------------------------------------------- */

  function loadFace() {
    if (faceImg) return;
    faceImg = new Image();
    faceImg.onload = function () {
      faceReady = true;
    };
    faceImg.onerror = function () {
      faceReady = false;
    };
    faceImg.src = "face.png?v=1";
  }

  function preloadScare() {
    if (!scareImg) return;
    if (scareImg.getAttribute("src") !== "scare.png") {
      scareImg.setAttribute("src", "scare.png");
    }
    try {
      var warm = new Image();
      warm.src = "scare.png";
    } catch (e) {}
  }

  function armAudio() {
    ensureAudio();
    var ac = audioCtx;
    if (ac) {
      try {
        if (ac.state === "suspended") {
          var r = ac.resume();
          if (r && typeof r.catch === "function") r.catch(function () {});
        }
      } catch (e) {}
    }

    if (!screamEl) {
      try {
        screamEl = new Audio();
        screamEl.preload = "auto";
        screamEl.volume = 1;
        screamEl.src = "scream.mp3?v=2";
        screamEl.load();
      } catch (e) {
        screamEl = null;
      }
    }

    if (screamEl) {
      try {
        screamEl.muted = true;
        var p = screamEl.play();
        if (p && typeof p.then === "function") {
          p.then(finishUnlock).catch(function () {
            if (screamEl) screamEl.muted = false;
          });
        } else {
          finishUnlock();
        }
      } catch (e) {
        if (screamEl) screamEl.muted = false;
      }
    }

    if (!sceneEl) {
      try {
        sceneEl = new Audio();
        sceneEl.preload = "auto";
        sceneEl.loop = true;
        sceneEl.volume = 0.5;
        sceneEl.src = "easter egg music.mp3?v=1";
        sceneEl.load();
      } catch (e) {
        sceneEl = null;
        sceneFailed = true;
      }
    }

    if (sceneEl) {
      try {
        sceneEl.muted = true;
        var q = sceneEl.play();
        if (q && typeof q.then === "function") {
          q.then(finishSceneUnlock).catch(function () {
            if (sceneEl) sceneEl.muted = false;
            sceneFailed = true;
          });
        } else {
          finishSceneUnlock();
        }
      } catch (e) {
        if (sceneEl) sceneEl.muted = false;
        sceneFailed = true;
      }
    }

    /* Decode the scream into the context unlocked by this same click. */
    if (ac && !screamBuffer && !screamFetching) {
      screamFetching = true;
      try {
        window
          .fetch("scream.mp3?v=2")
          .then(function (res) {
            return res.arrayBuffer();
          })
          .then(function (data) {
            ac.decodeAudioData(
              data,
              function (decoded) {
                screamBuffer = decoded;
              },
              function () {
                screamFetching = false;
              }
            );
          })
          .catch(function () {
            screamFetching = false;
          });
      } catch (e) {
        screamFetching = false;
      }
    }
  }

  function finishSceneUnlock() {
    if (!sceneEl) return;
    /* The game music has already taken over this element: keep it playing. */
    if (musicMode === "track") {
      try {
        sceneEl.muted = false;
        sceneEl.volume = MUSIC_LEVEL;
      } catch (e) {}
      return;
    }
    if (state === "cutscene" || state === "launch" || state === "scare") return;
    try {
      sceneEl.pause();
      sceneEl.currentTime = 0;
      sceneEl.muted = false;
    } catch (e) {}
  }

  function finishUnlock() {
    if (!screamEl) return;
    if (state === "scare" || state === "launch") return;
    try {
      screamEl.pause();
      screamEl.currentTime = 0;
      screamEl.muted = false;
    } catch (e) {}
  }

  function playScream() {
    resumeAudioIfNeeded();
    var ac = audioCtx;
    if (ac && screamBuffer) {
      try {
        if (ac.state === "suspended") {
          var r = ac.resume();
          if (r && typeof r.catch === "function") r.catch(function () {});
        }
        var src = ac.createBufferSource();
        src.buffer = screamBuffer;
        var gain = ac.createGain();
        gain.gain.value = SCREAM_BOOST;
        src.connect(gain);
        gain.connect(ac.destination);
        src.start(0);
        screamNodes.push(src, gain);
        return;
      } catch (e) {}
    }

    var started = false;
    if (screamEl) {
      try {
        screamEl.muted = false;
        screamEl.volume = 1;
        routeScreamElement();
        screamEl.currentTime = 0;
        var p = screamEl.play();
        if (p && typeof p.then === "function") {
          p.catch(function () {
            startSynthShriek();
          });
        }
        started = true;
      } catch (e) {
        started = false;
      }
    }
    if (!started) {
      startSynthShriek();
      return;
    }
    /* If the file never actually sounds, shriek anyway. */
    window.setTimeout(function () {
      if (!screamEl) return;
      if (
        screamEl.paused ||
        screamEl.muted ||
        screamEl.currentTime < 0.05 ||
        (audioCtx && audioCtx.state !== "running")
      ) {
        startSynthShriek();
      }
    }, 400);
  }

  /* A media element cannot go past its own volume of 1, so the file is lifted
     through the same context that plays everything else. */
  function routeScreamElement() {
    var ac = audioCtx;
    if (!ac || !screamEl || screamElementGain) return;
    if (ac.state !== "running") return;
    try {
      var src = ac.createMediaElementSource(screamEl);
      screamElementGain = ac.createGain();
      screamElementGain.gain.value = SCREAM_BOOST;
      src.connect(screamElementGain);
      screamElementGain.connect(ac.destination);
    } catch (e) {
      screamElementGain = null;
    }
  }

  function stopScream() {
    if (screamEl) {
      try {
        screamEl.pause();
        screamEl.currentTime = 0;
      } catch (e) {}
    }
    for (var i = 0; i < screamNodes.length; i++) {
      var n = screamNodes[i];
      try {
        if (n && typeof n.stop === "function") n.stop(0);
      } catch (e) {}
      try {
        if (n && typeof n.disconnect === "function") n.disconnect();
      } catch (e) {}
    }
    screamNodes = [];
  }

  function hardClipCurve() {
    var n = 2048;
    var curve = new Float32Array(n);
    for (var i = 0; i < n; i++) {
      var x = (i / (n - 1)) * 2 - 1;
      var y = x * 3.2;
      curve[i] = y > 1 ? 1 : y < -1 ? -1 : y;
    }
    return curve;
  }

  function startSynthShriek() {
    var ac = ensureAudio();
    if (!ac) return;

    try {
      if (ac.state === "suspended") {
        var r = ac.resume();
        if (r && typeof r.catch === "function") r.catch(function () {});
      }
    } catch (e) {}

    var t0 = ac.currentTime + 0.01;
    var endT = t0 + 2.2;

    var master = ac.createGain();
    master.gain.setValueAtTime(0.0001, t0);
    master.gain.linearRampToValueAtTime(1.6, t0 + 0.005);
    master.gain.setValueAtTime(1.6, Math.max(t0 + 0.006, endT - 0.5));
    master.gain.linearRampToValueAtTime(0.0001, endT);

    var shaper = ac.createWaveShaper();
    shaper.curve = hardClipCurve();
    shaper.oversample = "4x";
    shaper.connect(master);
    master.connect(ac.destination);
    screamNodes.push(master, shaper);

    function sawSweep(f0, f1, level) {
      var osc = ac.createOscillator();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(f0, t0);
      osc.frequency.exponentialRampToValueAtTime(f1, t0 + 0.4);

      var lfo = ac.createOscillator();
      lfo.type = "sine";
      lfo.frequency.setValueAtTime(28, t0);
      var depth = ac.createGain();
      depth.gain.setValueAtTime(180, t0);
      lfo.connect(depth);
      depth.connect(osc.frequency);

      var g = ac.createGain();
      g.gain.setValueAtTime(level, t0);
      osc.connect(g);
      g.connect(shaper);

      osc.start(t0);
      osc.stop(endT);
      lfo.start(t0);
      lfo.stop(endT);
      screamNodes.push(osc, lfo, depth, g);
    }

    sawSweep(600, 1500, 0.45);
    sawSweep(650, 1620, 0.4);

    var frames = Math.max(1, Math.floor(ac.sampleRate * 2.2));
    var buffer = ac.createBuffer(1, frames, ac.sampleRate);
    var data = buffer.getChannelData(0);
    for (var i = 0; i < frames; i++) data[i] = Math.random() * 2 - 1;

    var noise = ac.createBufferSource();
    noise.buffer = buffer;

    var band = ac.createBiquadFilter();
    band.type = "bandpass";
    band.Q.setValueAtTime(1.1, t0);
    band.frequency.setValueAtTime(800, t0);
    band.frequency.exponentialRampToValueAtTime(3200, endT - 0.05);

    var noiseGain = ac.createGain();
    noiseGain.gain.setValueAtTime(0.55, t0);

    noise.connect(band);
    band.connect(noiseGain);
    noiseGain.connect(shaper);
    noise.start(t0);
    noise.stop(endT);
    screamNodes.push(noise, band, noiseGain);
  }

  /* Running the wrong way at the start of level 1 drops you out of the world. */
  function beginAbyss() {
    if (state !== "play") return;
    state = "abyss";
    abyssT = 0;
    abyssScareT = 0;
    abyssShaken = false;
    abyssLock = true;
    player.vx = 0;
    player.vy = 40;
    keys.left = false;
    keys.right = false;
    keys.jumpHeld = false;
    resetButtons();
    if (touchEl) touchEl.classList.remove("maze-touch-on");
  }

  function abyssScare() {
    if (state === "abyssScare") return;
    state = "abyssScare";
    abyssScareT = 0;
    abyssShaken = false;

    flyFromX = (window.innerWidth || VW) / 2;
    flyFromY = (window.innerHeight || VH) / 2;

    if (overlay) overlay.classList.add("maze-scare-on");
    if (scareImg) {
      scareImg.classList.add("maze-visible");
      scareImg.classList.remove("maze-shake");
      scareImg.style.transform = flyTransform(0);
    }

    playScream();
  }

  function endAbyssScare() {
    stopScream();
    if (scareImg) {
      scareImg.style.transform = "";
      scareImg.classList.remove("maze-shake");
      scareImg.classList.remove("maze-visible");
    }
    if (overlay) overlay.classList.remove("maze-scare-on");

    abyssT = 0;
    abyssScareT = 0;
    abyssShaken = false;
    tension = 0;
    shake = 0;
    resetPlayer(false);
    cameraX = clampCamera(player.x - viewW * CAMERA_LEAD);
    viewY = (LEVEL_H - viewH) / 2;
    state = "play";
  }

  /* ----- The cut scene: white fade, comic page, then the flying face ---- */

  function beginCutscene() {
    if (state !== "play" && state !== "beat") return;
    state = "cutscene";
    cutT = 0;
    cutReady = false;
    cutDone = false;
    cineHolding = false;
    cineHold = 0;
    burstT = 0;
    launchT = 0;

    resetButtons();
    keys.left = false;
    keys.right = false;
    keys.jumpHeld = false;
    if (touchEl) touchEl.classList.remove("maze-touch-on");
    if (toastEl) toastEl.classList.remove("maze-toast-on");
    if (overlay) overlay.classList.remove("maze-cut-on");
    if (scareImg) {
      scareImg.classList.remove("maze-visible");
      scareImg.classList.remove("maze-shake");
      scareImg.style.transform = "";
    }

    /* Shot one opens on him a few steps out: he walks the rest of the way in. */
    if (giftX >= 0) {
      player.x = giftX - 104;
      player.y = giftY;
      player.vx = 90;
      player.vy = 0;
      player.onGround = true;
      player.face = 1;
      player.squash = 0;
      player.blink = 2.4;
    }

    /* Reaching the prize takes the music away: silence under the cut scene, so
       the scream is the only thing left to hear. */
    fadeOutMusic();
    rampTensionAudio(0, 0.08);
    heart(0.45, 0.32);
  }

  /* Music runs from the moment the game opens, through every level. Reaching
     the prize fades it to silence, so the scream is the only thing left. */
  function startPlayMusic() {
    musicFadeT = -1;
    musicDucked = 0;
    if (sceneEl && !sceneFailed) {
      try {
        sceneEl.muted = false;
        sceneEl.volume = MUSIC_LEVEL;
        sceneEl.currentTime = 0;
        var p = sceneEl.play();
        if (p && typeof p.then === "function") {
          p.catch(function () {
            sceneFailed = true;
            startBoxMusic();
          });
        }
        musicMode = "track";
        return;
      } catch (e) {
        sceneFailed = true;
      }
    }
    startBoxMusic();
  }

  function startBoxMusic() {
    musicMode = "box";
    startMusic();
    if (musicMaster && audioCtx) {
      try {
        musicMaster.gain.setValueAtTime(0.3, audioCtx.currentTime);
      } catch (e) {}
    }
  }

  function resumePlayMusic() {
    musicFadeT = -1;
    if (musicMode === "track" && sceneEl && !sceneFailed) {
      try {
        sceneEl.muted = false;
        sceneEl.volume = MUSIC_LEVEL;
        var p = sceneEl.play();
        if (p && typeof p.then === "function") {
          p.catch(function () {});
        }
        return;
      } catch (e) {}
    }
    if (musicMode === "box") startBoxMusic();
  }

  function fadeOutMusic() {
    if (musicFadeT >= 0) return;
    musicFadeT = 0;
  }

  function updateMusicFade(dt) {
    if (musicFadeT < 0) return;
    musicFadeT += dt;
    var k = clamp01(musicFadeT / MUSIC_FADE);
    if (musicMode === "track" && sceneEl) {
      try {
        sceneEl.volume = MUSIC_LEVEL * (1 - k);
      } catch (e) {}
    } else if (musicMode === "box" && musicMaster && audioCtx) {
      try {
        musicMaster.gain.setValueAtTime(0.3 * (1 - k), audioCtx.currentTime);
      } catch (e) {}
    }
    if (k >= 1) stopAllMusic();
  }

  function stopAllMusic() {
    musicFadeT = -1;
    stopMusic();
    stopSceneMusic();
    if (musicMaster && audioCtx) {
      try {
        musicMaster.gain.cancelScheduledValues(audioCtx.currentTime);
        musicMaster.gain.setValueAtTime(0, audioCtx.currentTime);
      } catch (e) {}
    }
  }

  function stopSceneMusic() {
    if (!sceneEl) return;
    try {
      sceneEl.pause();
      sceneEl.currentTime = 0;
    } catch (e) {}
  }

  /* The face leaves the box small and rushes the viewer: scale and centre
     accelerate together, so the last frames are the flinch. */
  function flyTransform(k) {
    var vw = window.innerWidth || VW;
    var vh = window.innerHeight || VH;
    var e = k * k * k;
    var scale = FLY_SCALE + (1.34 - FLY_SCALE) * e;
    var cx = flyFromX + (vw / 2 - flyFromX) * e;
    var cy = flyFromY + (vh / 2 - flyFromY) * e;
    return (
      "translate(" +
      (cx - vw / 2).toFixed(1) +
      "px, " +
      (cy - vh / 2).toFixed(1) +
      "px) scale(" +
      scale.toFixed(3) +
      ")"
    );
  }

  function launchScare() {
    if (state !== "cutscene" || !cutDone) return;
    state = "launch";
    launchT = 0;

    stopAllMusic();
    stopTensionAudio();
    if (overlay) overlay.classList.remove("maze-cut-on");

    /* The face comes out of the light where the box was. */
    var vw = window.innerWidth || VW;
    var vh = window.innerHeight || VH;
    flyFromX = cineBurstX > 0 ? cineBurstX : vw / 2;
    flyFromY = cineBurstY > 0 ? cineBurstY : vh / 2;

    if (scareImg) {
      scareImg.classList.add("maze-visible");
      scareImg.classList.remove("maze-shake");
      scareImg.style.transform = flyTransform(0);
    }

    playScream();
  }

  function arriveScare() {
    if (state === "scare") return;
    state = "scare";

    if (scareImg) {
      scareImg.style.transform = "";
      scareImg.classList.add("maze-visible");
      scareImg.classList.add("maze-shake");
    }
    if (overlay) overlay.classList.add("maze-scare-on");
    if (canvas) canvas.style.display = "none";
    if (touchEl) touchEl.classList.remove("maze-touch-on");
    if (toastEl) toastEl.classList.remove("maze-toast-on");

    if (scareTimer) window.clearTimeout(scareTimer);
    scareTimer = window.setTimeout(endScare, SCARE_MS);
  }

  /* ----- The cut scene ------------------------------------------------- */
  /* Three shots cut hard against each other: a slow push on him walking to the
     box, a cut into the box itself, then a frame only the player can finish,
     by holding the pointer on it until the ring closes. Then the light. */

  function halftonePattern() {
    if (halftone) return halftone;
    var c = document.createElement("canvas");
    c.width = 12;
    c.height = 12;
    var g = c.getContext("2d");
    g.fillStyle = "rgba(47, 42, 58, 0.09)";
    g.beginPath();
    g.arc(3, 3, 1.6, 0, Math.PI * 2);
    g.arc(9, 9, 1.6, 0, Math.PI * 2);
    g.fill();
    try {
      halftone = ctx.createPattern(c, "repeat");
    } catch (e) {
      halftone = null;
    }
    return halftone;
  }

  function roundRectPath(x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  function cutShot() {
    if (cutT < CINE_SHOT2) return 0;
    if (cutT < CINE_SHOT3) return 1;
    return 2;
  }

  /* The shot list, stepped in fixed time so a slow frame never skips a beat. */
  function stepCutscene(dt) {
    var was = cutShot();
    cutT += dt;
    var now = cutShot();

    if (cutT < CINE_SHOT2) {
      /* He walks the last few steps in, then stops at the box. */
      var walk = smoothstep(clamp01(cutT / (CINE_SHOT2 * 0.72)));
      var fromX = giftX - 104;
      var toX = giftX - 30;
      player.x = fromX + (toX - fromX) * walk;
      player.vx = cutT < CINE_SHOT2 * 0.72 ? 90 : 0;
    } else {
      player.x = giftX - 30;
      player.vx = 0;
    }
    player.y = giftY;
    player.vy = 0;
    player.onGround = true;
    player.face = 1;
    player.squash = 0;
    player.animT += dt;
    player.blink -= dt;
    if (player.blink < -0.12) player.blink = 2.4 + Math.random() * 1.2;

    if (now === 1 && was === 0) {
      sfxNoise("lowpass", 420, 90, 0.6, 0.5, 0.05);
      heart(0.5, 0.3);
    }

    if (!cutReady && cutT >= CINE_SHOT3) {
      cutReady = true;
      if (overlay) overlay.classList.add("maze-cut-on");
      sfxTone("sine", 196, 150, 0.7, 0.045, 0);
      heart(0.62, 0.28);
    }

    if (cutReady && !cutDone) {
      if (cineHolding) {
        cineHold = Math.min(CINE_HOLD, cineHold + dt);
        if (cineHold >= CINE_HOLD) beginBurst();
      } else if (cineHold > 0) {
        cineHold = Math.max(0, cineHold - dt * 1.7);
      }
    }

    if (cutDone) {
      burstT += dt;
      if (burstT >= CINE_BURST) launchScare();
    }
  }

  /* The burst: the lid gives way and the light takes the frame. */
  function beginBurst() {
    if (cutDone) return;
    cutDone = true;
    burstT = 0;
    cineHolding = false;
    cineHold = CINE_HOLD;
    if (overlay) overlay.classList.remove("maze-cut-on");

    var p = cineBoxPoint();
    cineBurstX = p.x;
    cineBurstY = p.y;

    stopAllMusic();
    heart(1, 0.4);
  }

  function cineBaseScale() {
    var vw = window.innerWidth || VW;
    var vh = window.innerHeight || VH;
    var s = Math.min(vh / VIEW_H, vw / VIEW_MIN_W);
    if (!isFinite(s) || s <= 0) s = 1;
    return s;
  }

  /* The letterbox, and it never eats more than a sliver of a phone. */
  function cineBarHeight(vw, vh) {
    return Math.max(16, Math.min(vh * 0.085, vw * 0.11));
  }

  function cineBarK() {
    return smoothstep(clamp01(cutT / CINE_BARS));
  }

  /* The camera for a world shot: which 0 is the approach, which 1 the hold.
     It is returned, not applied, so the ring can sit on the box. */
  function cineWorldView(which, t) {
    var vw = window.innerWidth || VW;
    var vh = window.innerHeight || VH;
    var base = cineBaseScale();
    var span = which === 0 ? CINE_SHOT2 * 0.9 : cutDone ? 0.4 : 6;
    var k = smoothstep(clamp01(t / span));
    var z0 = which === 0 ? 1.02 : 1.72;
    var z1 = which === 0 ? 1.6 : 2.28;
    var s = base * (z0 + (z1 - z0) * k);
    if (which === 1 && cutDone) {
      s = s * (1 + 0.14 * smoothstep(clamp01(burstT / CINE_BURST)));
    }
    var driftX = Math.sin(t * 1.7) * 1.5 + Math.sin(t * 0.73 + 1.1) * 1.9;
    var driftY = Math.cos(t * 1.27) * 1.3;
    var focusX = which === 0 ? giftX - 30 : giftX - 8;
    return {
      s: s,
      vw: vw,
      vh: vh,
      cameraX: focusX - (vw / s) * 0.5 + driftX / s,
      viewY: giftY - 18 - (vh / s) * 0.58 + driftY / s
    };
  }

  /* Where the box is on screen in the shot that is up right now. */
  function cineBoxPoint() {
    var which = cutT < CINE_SHOT2 ? 0 : 1;
    var t = which === 0 ? cutT : cutT - CINE_SHOT3;
    if (t < 0) t = 0;
    var v = cineWorldView(which, t);
    return {
      x: (giftX - v.cameraX) * v.s,
      y: (giftY - 15 - v.viewY) * v.s,
      s: v.s
    };
  }

  function drawCutscene(dpr, vw, vh) {
    if (cutT < CINE_SHOT2) {
      drawCineWorldShot(dpr, vw, vh, 0, cutT);
    } else if (cutT < CINE_SHOT3) {
      drawCineInsertShot(dpr, vw, vh, cutT - CINE_SHOT2);
    } else {
      drawCineWorldShot(dpr, vw, vh, 1, cutT - CINE_SHOT3);
      if (cutDone) drawCineBurst(dpr, vw, vh);
    }
    drawCineFrame(dpr, vw, vh);
  }

  /* The world itself, through the shot's camera: the scene, the palette, the
     dread and the vignette all come along untouched. */
  function drawCineWorldShot(dpr, vw, vh, which, t) {
    var v = cineWorldView(which, t);
    var oldX = cameraX;
    var oldY = viewY;
    var oldW = viewW;
    var oldH = viewH;
    var oldS = viewScale;

    cameraX = v.cameraX;
    viewY = v.viewY;
    viewW = v.vw / v.s;
    viewH = v.vh / v.s;
    viewScale = v.s;

    drawScene(dpr, v.s, vw, vh, 0);

    cameraX = oldX;
    viewY = oldY;
    viewW = oldW;
    viewH = oldH;
    viewScale = oldS;
  }

  /* Shot two: a cut into the box itself, close and out of focus at the edges. */
  function drawCineInsertShot(dpr, vw, vh, t) {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    var bar = cineBarHeight(vw, vh) * cineBarK();
    var mh = Math.max(1, vh - bar * 2);
    var cx = vw * 0.5;
    var cy = bar + mh * 0.56;
    var unit = Math.min(vw, mh);

    var bg = ctx.createLinearGradient(0, bar, 0, bar + mh);
    bg.addColorStop(0, "#2b2136");
    bg.addColorStop(0.55, "#483350");
    bg.addColorStop(1, "#191420");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, vw, vh);

    var bokeh = [
      [0.18, 0.26, 0.24, 0.13],
      [0.84, 0.2, 0.17, 0.1],
      [0.72, 0.8, 0.27, 0.07]
    ];
    for (var i = 0; i < bokeh.length; i++) {
      var bx = vw * bokeh[i][0];
      var by = bar + mh * bokeh[i][1];
      var br = unit * bokeh[i][2];
      var bgrad = ctx.createRadialGradient(bx, by, 0, bx, by, br);
      bgrad.addColorStop(0, "rgba(255, 214, 190, " + bokeh[i][3] + ")");
      bgrad.addColorStop(1, "rgba(255, 214, 190, 0)");
      ctx.fillStyle = bgrad;
      ctx.beginPath();
      ctx.arc(bx, by, br, 0, Math.PI * 2);
      ctx.fill();
    }

    var pool = ctx.createRadialGradient(cx, cy, 0, cx, cy, unit * 0.66);
    pool.addColorStop(0, "rgba(255, 246, 214, 0.28)");
    pool.addColorStop(0.5, "rgba(255, 224, 186, 0.1)");
    pool.addColorStop(1, "rgba(255, 224, 186, 0)");
    ctx.fillStyle = pool;
    ctx.fillRect(0, 0, vw, vh);

    var size = Math.min(vw * 0.78, mh * 0.64) * (1 + 0.1 * smoothstep(clamp01(t / 2.2)));
    var jitter = 1.4 + t * 2.4;
    var jx = (Math.random() * 2 - 1) * jitter;
    var jy = (Math.random() * 2 - 1) * jitter * 0.7;

    drawCineBox(cx + jx, cy + jy, size, 0.05 + 0.045 * Math.sin(t * 5.4), t);

    ctx.fillStyle = "#fff3d6";
    for (var d = 0; d < 16; d++) {
      var ph = d * 1.7;
      var dx = cx + Math.sin(ph * 2.1 + t * 0.5) * size * 0.5;
      var dy = cy + size * 0.4 - ((t * (18 + d * 4) + d * 61) % (size * 0.9));
      ctx.globalAlpha = 0.1 + 0.26 * (0.5 + 0.5 * Math.sin(t * 2 + ph));
      ctx.beginPath();
      ctx.arc(dx, dy, 1.4 + (d % 3) * 0.7, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function drawCineBox(cx, cy, size, open, t) {
    var w = size * 0.9;
    var h = size * 0.82;
    var lidH = h * 0.28;
    var ink = Math.max(2.5, w * 0.02);
    var left = -w / 2;
    var top = -h / 2;

    ctx.save();
    ctx.translate(cx, cy);

    ctx.fillStyle = "rgba(10, 6, 16, 0.38)";
    ctx.beginPath();
    ctx.ellipse(0, h * 0.56, w * 0.56, h * 0.07, 0, 0, Math.PI * 2);
    ctx.fill();

    var leak = Math.min(1, open * 6);
    if (leak > 0.01) {
      var lg = ctx.createRadialGradient(
        0,
        top + lidH * 0.6,
        0,
        0,
        top + lidH * 0.6,
        w * (0.6 + open * 2)
      );
      lg.addColorStop(0, "rgba(255, 250, 224, " + (0.9 * leak).toFixed(3) + ")");
      lg.addColorStop(0.4, "rgba(255, 222, 178, " + (0.42 * leak).toFixed(3) + ")");
      lg.addColorStop(1, "rgba(255, 222, 178, 0)");
      ctx.fillStyle = lg;
      ctx.fillRect(-w, top - h, w * 2, h * 3);
    }

    var body = ctx.createLinearGradient(0, top, 0, top + h);
    body.addColorStop(0, "#ffc4d4");
    body.addColorStop(1, "#e08aa9");
    ctx.fillStyle = body;
    roundRectPath(left, top + lidH * 0.62, w, h - lidH * 0.62, w * 0.05);
    ctx.fill();
    ctx.strokeStyle = "#241e2e";
    ctx.lineWidth = ink;
    ctx.stroke();

    ctx.fillStyle = "#ff6f91";
    ctx.fillRect(-w * 0.055, top + lidH * 0.62, w * 0.11, h - lidH * 0.62);
    ctx.fillRect(left + w * 0.05, top + h * 0.55, w * 0.9, h * 0.1);

    ctx.strokeStyle = "rgba(255, 250, 224, " + (0.2 + 0.6 * leak).toFixed(3) + ")";
    ctx.lineWidth = Math.max(1.4, ink * 0.6);
    ctx.beginPath();
    ctx.moveTo(left + w * 0.04, top + lidH * 0.62);
    ctx.lineTo(left + w * 0.96, top + lidH * 0.62);
    ctx.stroke();

    ctx.save();
    ctx.translate(0, top + lidH * 0.62);
    ctx.rotate(-open * 0.5);

    var lid = ctx.createLinearGradient(0, -lidH, 0, 0);
    lid.addColorStop(0, "#ffd0dd");
    lid.addColorStop(1, "#f3a6bd");
    ctx.fillStyle = lid;
    roundRectPath(left, -lidH, w, lidH, w * 0.05);
    ctx.fill();
    ctx.strokeStyle = "#241e2e";
    ctx.lineWidth = ink;
    ctx.stroke();

    ctx.fillStyle = "#ff6f91";
    ctx.fillRect(-w * 0.055, -lidH, w * 0.11, lidH);

    ctx.beginPath();
    ctx.ellipse(-w * 0.1, -lidH * 1.04, w * 0.11, lidH * 0.5, -0.5, 0, Math.PI * 2);
    ctx.ellipse(w * 0.1, -lidH * 1.04, w * 0.11, lidH * 0.5, 0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(0, -lidH * 1.02, w * 0.04, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
    ctx.restore();
  }

  /* The burst: rays and a bloom out of the box, then the whole frame goes. */
  function drawCineBurst(dpr, vw, vh) {
    var p = cineBoxPoint();
    var k = clamp01(burstT / (CINE_BURST * 0.9));
    var R = Math.max(vw, vh) * (0.25 + k * 1.1);
    var rays = 14;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.save();
    ctx.globalAlpha = 0.12 + 0.45 * k;
    ctx.fillStyle = "#fff8d6";
    for (var i = 0; i < rays; i++) {
      var a = (i / rays) * Math.PI * 2 + burstT * 0.7;
      var spread = 0.09 + 0.03 * Math.sin(burstT * 9 + i);
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(p.x + Math.cos(a - spread) * R, p.y + Math.sin(a - spread) * R);
      ctx.lineTo(p.x + Math.cos(a + spread) * R, p.y + Math.sin(a + spread) * R);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    var g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, Math.max(vw, vh) * (0.2 + k * 0.9));
    g.addColorStop(0, "rgba(255, 255, 255, " + (0.15 + 0.85 * k).toFixed(3) + ")");
    g.addColorStop(0.5, "rgba(255, 248, 214, " + (0.55 * k).toFixed(3) + ")");
    g.addColorStop(1, "rgba(255, 236, 200, 0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, vw, vh);
  }

  /* Bars, grain, a light leak, the ring, and the white-out. */
  function drawCineFrame(dpr, vw, vh) {
    var bar = cineBarHeight(vw, vh) * cineBarK();
    var mh = Math.max(1, vh - bar * 2);

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    var lx = vw * (0.84 + Math.sin(cutT * 0.5) * 0.03);
    var leak = ctx.createRadialGradient(
      lx,
      bar + mh * 0.1,
      0,
      lx,
      bar + mh * 0.1,
      Math.max(vw, vh) * 0.72
    );
    leak.addColorStop(0, "rgba(255, 216, 168, 0.2)");
    leak.addColorStop(1, "rgba(255, 216, 168, 0)");
    ctx.fillStyle = leak;
    ctx.fillRect(0, 0, vw, vh);

    drawCineGrain(dpr, vw, vh, bar);

    if (!cutDone && cutReady) drawCineHold(dpr, vw, vh);

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = "#05040a";
    ctx.fillRect(0, 0, vw, bar + 0.5);
    ctx.fillRect(0, vh - bar - 0.5, vw, bar + 1);

    if (cutDone) {
      ctx.globalAlpha = smoothstep(clamp01(burstT / (CINE_BURST * 0.82)));
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, vw, vh);
      ctx.globalAlpha = 1;
    }
  }

  function cineGrainPattern() {
    if (grainPattern) return grainPattern;
    if (!grainTile) {
      var c = document.createElement("canvas");
      c.width = 256;
      c.height = 256;
      var g = c.getContext("2d");
      for (var i = 0; i < 2600; i++) {
        var light = Math.random() > 0.5;
        var a = 0.15 + Math.random() * 0.35;
        g.fillStyle = light
          ? "rgba(255,255,255," + a.toFixed(2) + ")"
          : "rgba(0,0,0," + a.toFixed(2) + ")";
        g.fillRect(Math.random() * 256, Math.random() * 256, 1, 1);
      }
      grainTile = c;
    }
    try {
      grainPattern = ctx.createPattern(grainTile, "repeat");
    } catch (e) {
      grainPattern = null;
    }
    return grainPattern;
  }

  function drawCineGrain(dpr, vw, vh, bar) {
    var pat = cineGrainPattern();
    if (!pat) return;
    var ox = -Math.random() * 256;
    var oy = -Math.random() * 256;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, bar, vw, Math.max(1, vh - bar * 2));
    ctx.clip();
    ctx.translate(ox, oy);
    ctx.globalAlpha = 0.07;
    ctx.fillStyle = pat;
    ctx.fillRect(-ox, -oy, vw, vh);
    ctx.restore();
  }

  /* The one thing he has to do himself: hold until the ring closes. */
  function drawCineHold(dpr, vw, vh) {
    var p = cineBoxPoint();
    var r = Math.max(30, Math.min(vw, vh) * 0.11);
    var k = clamp01(cineHold / CINE_HOLD);

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    ctx.lineCap = "round";
    ctx.strokeStyle = "rgba(16, 10, 22, 0.4)";
    ctx.lineWidth = Math.max(3, r * 0.14);
    ctx.beginPath();
    ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
    ctx.stroke();

    if (k > 0.002) {
      ctx.strokeStyle = k >= 1 ? "#ff6f91" : "#ffd66e";
      ctx.beginPath();
      ctx.arc(p.x, p.y, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * k);
      ctx.stroke();
    } else {
      var pulse = 0.5 + 0.5 * Math.sin(cutT * 4);
      ctx.globalAlpha = 0.22 + 0.34 * pulse;
      ctx.strokeStyle = "#fff3d6";
      ctx.lineWidth = Math.max(2, r * 0.08);
      ctx.beginPath();
      ctx.arc(p.x, p.y, r * (1.06 + 0.12 * pulse), 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
    ctx.lineCap = "butt";

    drawCineBubble(p.x, p.y - r, vw, vh);
  }

  function drawCineBubble(x, y, vw, vh) {
    var bar = cineBarHeight(vw, vh) * cineBarK();
    var fontPx = Math.max(13, Math.min(vw * 0.038, 21));
    ctx.font =
      "700 " +
      fontPx.toFixed(1) +
      "px \"Comic Sans MS\", \"Chalkboard SE\", \"Baloo 2\", cursive";

    var label = "Hold to open the prize";
    var textW = ctx.measureText(label).width;
    var bw = Math.min(vw - 24, textW + fontPx * 1.8);
    var bh = fontPx * 1.9;
    var cx = clampNum(x, bw / 2 + 12, vw - bw / 2 - 12);
    var cy = clampNum(y - bh * 0.62, bar + bh * 0.62 + 6, vh - bar - bh * 0.62);
    var ink = Math.max(2, fontPx * 0.13);

    ctx.save();
    ctx.translate(cx, cy);

    ctx.fillStyle = "#fffdf6";
    ctx.strokeStyle = "#241e2e";
    ctx.lineWidth = ink;

    ctx.beginPath();
    ctx.moveTo(-bw * 0.1, bh * 0.3);
    ctx.lineTo(-bw * 0.02, bh * 0.98);
    ctx.lineTo(bw * 0.16, bh * 0.3);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    roundRectPath(-bw / 2, -bh / 2, bw, bh, bh * 0.42);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#241e2e";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(label, 0, fontPx * 0.06);

    ctx.restore();
  }

  /* Under the flying face the frame is nothing but light. */
  function drawLaunchFrame(dpr, vw, vh) {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, vw, vh);
  }

  function endScare() {
    if (scareTimer) {
      window.clearTimeout(scareTimer);
      scareTimer = 0;
    }
    stopScream();
    closeGame();
    exitFullscreen();
  }

  /* ----- Trigger: the period in "Cloutyskies.org" ---------------------- */

  function dotRect() {
    var dot = document.getElementById("maze-dot");
    if (!dot) return null;
    var r = dot.getBoundingClientRect();
    if (!r || !r.width || !r.height) return null;
    return r;
  }

  /* The welcome headline sits behind the shell (pointer-events:none), so a
     click on the period lands on the desktop. Match that click by position,
     padded by the same 8px as the invisible hit area. */
  function isDotClick(e) {
    var r = dotRect();
    if (!r) return false;
    var x = e.clientX;
    var y = e.clientY;
    return (
      x >= r.left - 8 && x <= r.right + 8 && y >= r.top - 8 && y <= r.bottom + 8
    );
  }

  function isEmptyDesktopTarget(target) {
    if (!target || target.nodeType !== 1) return false;
    if (target === document.body || target === document.documentElement) return true;
    var id = target.id;
    return (
      id === "maze-dot" ||
      id === "wallpaper" ||
      id === "shell-desktop" ||
      id === "shell-wrap" ||
      id === "desktop"
    );
  }

  function onDocumentClick(e) {
    if (isOpen) return;
    if (e.button > 0) return;
    if (!isEmptyDesktopTarget(e.target)) return;
    if (!isDotClick(e)) return;
    e.preventDefault();
    e.stopPropagation();
    openGame();
  }

  function onDotClick(e) {
    if (isOpen) return;
    e.preventDefault();
    e.stopPropagation();
    openGame();
  }

  /* ----- Init ---------------------------------------------------------- */

  function detectTouch() {
    try {
      if (window.matchMedia && window.matchMedia("(pointer: coarse)").matches) {
        return true;
      }
    } catch (e) {}
    return navigator.maxTouchPoints > 0;
  }

  function bind() {
    if (bound) return;
    bound = true;
    isTouch = detectTouch();

    var dot = document.getElementById("maze-dot");
    if (dot) dot.addEventListener("click", onDotClick);

    document.addEventListener("click", onDocumentClick, true);
    document.addEventListener("contextmenu", function (e) {
      if (!isOpen) return;
      e.preventDefault();
    });
    document.addEventListener("fullscreenchange", onFullscreenChange);
    document.addEventListener("webkitfullscreenchange", onFullscreenChange);
    document.addEventListener("MSFullscreenChange", onFullscreenChange);

    window.addEventListener("keydown", onKeyDown, true);
    window.addEventListener("keyup", onKeyUp, true);
    window.addEventListener("blur", onBlur);
    window.addEventListener("focus", onFocus);
    window.addEventListener("resize", onResize, { passive: true });
    window.addEventListener("orientationchange", onResize, { passive: true });
    window.addEventListener("touchstart", onFirstTouch, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: false });
    window.addEventListener("pointerup", onPointerUpAnywhere, { passive: true });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bind);
  } else {
    bind();
  }
})();
