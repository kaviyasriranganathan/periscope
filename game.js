(() => {
  'use strict';

  // ---------- Audio Engine (Procedural Marimba & Alerts) ----------
  const PENTATONIC = [
    261.63, 293.66, 329.63, 392.00, 440.00,
    523.25, 587.33, 659.25, 783.99, 880.00
  ];

  class SoundEngine {
    constructor() {
      this.ctx = null;
      this.muted = false;
    }

    unlock() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) this.ctx = new AudioCtx();
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
    }

    playMarimba(noteIndex, gainScale = 1) {
      if (this.muted || !this.ctx) return;
      const now = this.ctx.currentTime;
      const freq = PENTATONIC[noteIndex % PENTATONIC.length];

      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);

      const vol = Math.min(0.18, 0.11 * gainScale);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(vol, now + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.48);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.52);

      const over = this.ctx.createOscillator();
      const overGain = this.ctx.createGain();
      over.type = 'triangle';
      over.frequency.setValueAtTime(freq * 4, now);
      overGain.gain.setValueAtTime(0.001, now);
      overGain.gain.exponentialRampToValueAtTime(vol * 0.25, now + 0.003);
      overGain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
      over.connect(overGain);
      overGain.connect(this.ctx.destination);
      over.start(now);
      over.stop(now + 0.1);
    }

    playAlert() {
      if (this.muted || !this.ctx) return;
      const now = this.ctx.currentTime;
      [220, 175].forEach((freq, i) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(freq, now + i * 0.11);
        gain.gain.setValueAtTime(0.001, now + i * 0.11);
        gain.gain.exponentialRampToValueAtTime(0.09, now + i * 0.11 + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.11 + 0.14);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now + i * 0.11);
        osc.stop(now + i * 0.11 + 0.16);
      });
    }

    playStageClear() {
      if (this.muted || !this.ctx) return;
      [0, 2, 4, 5, 7].forEach((idx, i) => {
        setTimeout(() => this.playMarimba(idx, 1.15), i * 85);
      });
    }

    playVictory() {
      if (this.muted || !this.ctx) return;
      [0, 2, 4, 5, 7, 9].forEach((idx, i) => {
        setTimeout(() => this.playMarimba(idx, 1.25), i * 95);
      });
    }
  }

  // ---------- Tile-Grid Chambers (16 x 9, fits on screen with no scrolling) ----------
  // Legend:
  //   '#' = Wall (solid, blocks movement & sentry vision)
  //   '.' = Walkable floor
  //   'S' = Player start
  //   'E' = Exit arch
  //   'P' = Prism stalk
  //   'H' = Hazard tile (pulsing ember/spike grate)
  const CHAMBERS = [
    {
      name: 'Terrace Court',
      roman: 'I',
      skyTop: '#3c2921',
      skyMid: '#7d4c35',
      floorLight: '#ebd6b3',
      floorDark: '#dfc397',
      wallTop: '#b56747',
      wallSide: '#7f3f29',
      accent: '#f2cb72',
      // Single-screen introductory chamber:
      // - 2-node periscope network (exactly 2 prism stalks 'P')
      // - 1 patrolling sentry
      // - No acoustic dampers, crumbling floor tiles, or hazard traps
      grid: [
        '################',
        '#S..#.........E#',
        '#...#..#...#...#',
        '#...#..#...#...#',
        '#...P..#...P...#',
        '#......#.......#',
        '#..##..#..##...#',
        '#..............#',
        '################'
      ],
      sentries: [
        { waypoints: [[9, 2], [9, 6]], speed: 1.9, range: 3.5, fov: 0.76 }
      ]
    },
    {
      name: 'Sunken Odeon',
      roman: 'II',
      skyTop: '#1f293c',
      skyMid: '#475a7d',
      floorLight: '#e3ddd1',
      floorDark: '#d1c8b8',
      wallTop: '#7b5856',
      wallSide: '#513738',
      accent: '#8cd4ff',
      // Advanced single-screen chamber:
      // - 5 prism stalks ('P') for multi-bounce routing
      // - 4 faster patrolling sentries
      // - 6 dangerous floor hazard tiles ('H')
      // - 4 unstable crumbling tiles ('U') with 2-second countdown
      // - 2 pulsing acoustic dampeners ('D') that intercept the beam when active
      grid: [
        '################',
        '#S..#..H..P.U.E#',
        '#.#.#..#..#.#..#',
        '#.#.P..H..#.#..#',
        '#.#.#..#.DP.H..#',
        '#.U.#..P..#.#..#',
        '#.H.#..#.U#.P..#',
        '#...H..D..H..U.#',
        '################'
      ],
      sentries: [
        { waypoints: [[2, 5], [2, 1]], speed: 2.5, range: 3.8, fov: 0.82 },
        { waypoints: [[5, 1], [5, 6]], speed: 2.6, range: 3.9, fov: 0.82 },
        { waypoints: [[8, 6], [8, 2]], speed: 2.5, range: 3.8, fov: 0.80 },
        { waypoints: [[13, 2], [13, 6]], speed: 2.4, range: 3.7, fov: 0.80 }
      ]
    }
  ];

  // ---------- DOM Refs ----------
  const canvas = document.getElementById('gameCanvas');
  const ctx = canvas.getContext('2d');
  const hudTop = document.getElementById('hud-top');
  const titleOverlay = document.getElementById('title-overlay');
  const helpOverlay = document.getElementById('help-overlay');
  const winOverlay = document.getElementById('win-overlay');
  const stageClearOverlay = document.getElementById('stage-clear-overlay');
  const gameoverOverlay = document.getElementById('gameover-overlay');
  const toastEl = document.getElementById('toast');

  const hudChamberEl = document.getElementById('hud-chamber');
  const hudLivesEl = document.getElementById('hud-lives');
  const hudTimeEl = document.getElementById('hud-time');
  const hudMovesEl = document.getElementById('hud-moves');
  const hudSafeEl = document.getElementById('hud-safe');
  const hudDampEl = document.getElementById('hud-damp');
  const questTextEl = document.getElementById('quest-text');
  const venueTierEl = document.getElementById('venue-tier');
  const venueNameEl = document.getElementById('venue-name');
  const winTimeEl = document.getElementById('win-time');
  const winSpottedEl = document.getElementById('win-spotted');
  const muteBtn = document.getElementById('btn-mute');

  // ---------- State ----------
  const sound = new SoundEngine();
  let width = 1280;
  let height = 720;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);

  let gridCols = 16;
  let gridRows = 9;
  let tileSize = 64;
  let boardX = 0;
  let boardY = 0;

  const state = {
    started: false,
    paused: false,
    won: false,
    gameOver: false,
    stageTransition: false,
    chamberIndex: 0,
    lives: 3,
    maxLives: 3,
    moveCount: 0,
    elapsed: 0,
    spottedCount: 0,
    time: 0,
    aimAngle: -Math.PI / 2,
    player: { c: 1, r: 1, x: 0, y: 0, rSize: 14, invuln: 0 },
    startTile: { c: 1, r: 1 },
    exitTile: { c: 14, r: 1 },
    walls: [],
    prisms: [],
    selectedPrismIndex: -1,
    hazards: [],
    unstableTiles: [],
    dampeners: [],
    sentries: [],
    motes: [],
    rings: [],
    beamSegments: [],
    safeTiles: new Set(),
    beamPulseDist: 0,
    keys: { up: false, down: false, left: false, right: false },
    toastTimer: 0,
    caughtFlash: 0,
    transitionTimer: 0,
    tutorial: { selected: false, rotated: false, moved: false }
  };

  function tileCenter(c, r) {
    return {
      x: boardX + (c + 0.5) * tileSize,
      y: boardY + (r + 0.5) * tileSize
    };
  }

  function computeLayout() {
    const ch = CHAMBERS[state.chamberIndex];
    gridRows = ch.grid.length;
    gridCols = ch.grid[0].length;
    const availW = Math.max(320, width - 48);
    const availH = Math.max(240, height - 120);
    tileSize = Math.floor(Math.min(availW / gridCols, availH / gridRows));
    boardX = Math.floor((width - tileSize * gridCols) * 0.5);
    boardY = Math.floor(78 + (height - 78 - tileSize * gridRows) * 0.5);
    state.player.rSize = Math.max(9, tileSize * 0.28);
  }

  function buildChamber(index, keepPlayerPos = false) {
    state.chamberIndex = index;
    const ch = CHAMBERS[index];
    computeLayout();

    state.walls = [];
    state.prisms = [];
    state.selectedPrismIndex = -1;
    state.hazards = [];
    state.unstableTiles = [];
    state.dampeners = [];

    for (let r = 0; r < gridRows; r++) {
      for (let c = 0; c < gridCols; c++) {
        const sym = ch.grid[r][c];
        const center = tileCenter(c, r);
        if (sym === '#') {
          state.walls.push({
            c, r,
            x: boardX + c * tileSize,
            y: boardY + r * tileSize,
            w: tileSize,
            h: tileSize
          });
        } else if (sym === 'S') {
          state.startTile = { c, r };
        } else if (sym === 'E') {
          state.exitTile = { c, r };
        } else if (sym === 'P') {
          state.prisms.push({
            c, r,
            x: center.x,
            y: center.y,
            angle: (c + r) * 0.7,
            chimeCd: 0
          });
        } else if (sym === 'H') {
          state.hazards.push({
            c, r,
            x: boardX + c * tileSize,
            y: boardY + r * tileSize,
            w: tileSize,
            h: tileSize,
            phase: (c * 0.9 + r * 1.1) % (Math.PI * 2)
          });
        } else if (sym === 'U') {
          state.unstableTiles.push({
            c, r,
            x: boardX + c * tileSize,
            y: boardY + r * tileSize,
            w: tileSize,
            h: tileSize,
            state: 'intact', // 'intact' | 'cracking' | 'crumbled'
            timer: 2.0
          });
        } else if (sym === 'D') {
          state.dampeners.push({
            c, r,
            x: center.x,
            y: center.y,
            active: (c + r) % 2 === 0,
            timer: 2.4,
            cycleActive: 2.6,
            cycleInactive: 2.2
          });
        }
      }
    }

    if (!keepPlayerPos) {
      state.player.c = state.startTile.c;
      state.player.r = state.startTile.r;
      const start = tileCenter(state.startTile.c, state.startTile.r);
      state.player.x = start.x;
      state.player.y = start.y;
      state.player.invuln = 1.0;
    }

    state.sentries = ch.sentries.map((s, i) => {
      const wps = s.waypoints.map(([c, r]) => tileCenter(c, r));
      const p0 = wps[0];
      const p1 = wps[1];
      return {
        id: i,
        x: p0.x,
        y: p0.y,
        angle: Math.atan2(p1.y - p0.y, p1.x - p0.x),
        wpIndex: 1,
        waypoints: wps,
        speed: s.speed * tileSize,
        range: s.range * tileSize,
        fov: s.fov
      };
    });

    updateHUD();
  }

  function seedMotes() {
    state.motes = [];
    for (let i = 0; i < 28; i++) {
      state.motes.push({
        x: Math.random() * width,
        y: Math.random() * height,
        r: 1 + Math.random() * 2,
        vx: (Math.random() - 0.5) * 10,
        vy: -5 - Math.random() * 9,
        alpha: 0.14 + Math.random() * 0.28
      });
    }
  }

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    buildChamber(state.chamberIndex, false);
    if (state.motes.length === 0) seedMotes();
  }

  function formatTime(sec) {
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  }

  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.remove('hidden');
    state.toastTimer = 2.4;
  }

  function spawnRing(x, y, color, maxR = 46) {
    state.rings.push({ x, y, r: 8, maxR, color, life: 1.0 });
  }

  function updateHUD() {
    const ch = CHAMBERS[state.chamberIndex];
    hudChamberEl.textContent = `Chamber ${state.chamberIndex + 1} / ${CHAMBERS.length}`;
    if (hudLivesEl) hudLivesEl.textContent = `${state.lives} / ${state.maxLives}`;
    hudTimeEl.textContent = formatTime(state.elapsed);
    if (hudMovesEl) hudMovesEl.textContent = state.moveCount;
    if (hudSafeEl) hudSafeEl.textContent = state.safeTiles.size;
    if (hudDampEl) {
      if (state.dampeners.length === 0) {
        hudDampEl.textContent = 'Off';
      } else {
        const activeCount = state.dampeners.filter(d => d.active).length;
        hudDampEl.textContent = `${activeCount}/${state.dampeners.length} On`;
      }
    }
    venueTierEl.textContent = ch.roman;
    venueNameEl.textContent = ch.name;

    if (questTextEl) {
      if (state.chamberIndex === 0) {
        if (!state.tutorial.selected) {
          questTextEl.textContent = '1/4  Click a PRISM stalk to select it';
        } else if (!state.tutorial.rotated) {
          questTextEl.textContent = '2/4  Press Q or E (or click prism) to rotate & watch the beam';
        } else if (!state.tutorial.moved) {
          questTextEl.textContent = '3/4  Move with Arrow Keys or WASD onto the green SAFE tiles';
        } else {
          questTextEl.textContent = '4/4  Time your crossing past the SENTRY to reach EXIT';
        }
      } else {
        questTextEl.textContent = 'Avoid sentries & traps and reach the EXIT Arch';
      }
    }
  }

  // ---------- Collision & Line-of-Sight ----------
  function resolveCircleRect(cx, cy, r, rect) {
    const closestX = Math.max(rect.x, Math.min(cx, rect.x + rect.w));
    const closestY = Math.max(rect.y, Math.min(cy, rect.y + rect.h));
    const dx = cx - closestX;
    const dy = cy - closestY;
    const distSq = dx * dx + dy * dy;
    if (distSq < r * r) {
      const dist = Math.sqrt(distSq) || 0.001;
      const overlap = r - dist;
      return { x: cx + (dx / dist) * overlap, y: cy + (dy / dist) * overlap };
    }
    return { x: cx, y: cy };
  }

  function segmentIntersectsRect(x1, y1, x2, y2, rect) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    let t0 = 0;
    let t1 = 1;
    const p = [-dx, dx, -dy, dy];
    const q = [x1 - rect.x, rect.x + rect.w - x1, y1 - rect.y, rect.y + rect.h - y1];
    for (let i = 0; i < 4; i++) {
      if (Math.abs(p[i]) < 1e-8) {
        if (q[i] < 0) return false;
      } else {
        const t = q[i] / p[i];
        if (p[i] < 0) {
          if (t > t1) return false;
          if (t > t0) t0 = t;
        } else {
          if (t < t0) return false;
          if (t < t1) t1 = t;
        }
      }
    }
    return t0 <= t1;
  }

  function hasLineOfSight(x1, y1, x2, y2) {
    for (const w of state.walls) {
      if (segmentIntersectsRect(x1, y1, x2, y2, w)) return false;
    }
    return true;
  }

  function normalizeAngle(a) {
    while (a > Math.PI) a -= Math.PI * 2;
    while (a < -Math.PI) a += Math.PI * 2;
    return a;
  }

  // ---------- Input ----------
  canvas.addEventListener('pointermove', e => {
    const rect = canvas.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    state.aimAngle = Math.atan2(my - (height - 14), mx - width * 0.5);
  });

  function tryMove(dc, dr) {
    if (!state.started || state.paused || state.won || state.transitionTimer > 0) return;
    sound.unlock();
    const nc = state.player.c + dc;
    const nr = state.player.r + dr;
    // Prevent moving beyond board edges
    if (nc < 0 || nc >= gridCols || nr < 0 || nr >= gridRows) return;
    // Prevent moving through walls
    if (CHAMBERS[state.chamberIndex].grid[nr][nc] === '#') return;

    // Prevent moving onto crumbled tiles
    const crumbled = state.unstableTiles.find(t => t.c === nc && t.r === nr && t.state === 'crumbled');
    if (crumbled) return;

    state.player.c = nc;
    state.player.r = nr;
    state.moveCount++;
    updateHUD();

    // Trigger 2-second countdown if stepping onto an intact unstable tile
    const unstable = state.unstableTiles.find(t => t.c === nc && t.r === nr && t.state === 'intact');
    if (unstable) {
      unstable.state = 'cracking';
      unstable.timer = 2.0;
      sound.playMarimba(0, 0.75);
      showToast('Unstable tile! Keep moving — crumbles in 2s!');
    }
    if (!state.tutorial.moved) {
      state.tutorial.moved = true;
      updateHUD();
    }
    const dest = tileCenter(nc, nr);
    spawnRing(dest.x, dest.y, 'rgba(15, 139, 109, 0.55)', tileSize * 0.35);

    // Prism chimes when stepping onto a prism tile
    for (const pr of state.prisms) {
      if (pr.c === nc && pr.r === nr) {
        sound.playMarimba((pr.c + pr.r) % PENTATONIC.length, 0.85);
        spawnRing(pr.x, pr.y, '#9cf3dc', tileSize * 0.65);
      }
    }

    // Immediate hazard check on stepping onto trap tile
    if (state.player.invuln <= 0 && CHAMBERS[state.chamberIndex].grid[nr][nc] === 'H') {
      resetPlayerToStart('-1 ♥ Stepped on a hazard grate! Find a safe route around.');
      return;
    }

    // Immediate exit check on stepping onto exit tile
    if (nc === state.exitTile.c && nr === state.exitTile.r) {
      onChamberComplete();
    }
  }

  function rotateSelectedPrism(deltaAngle) {
    if (!state.started || state.paused || state.won) return;
    if (state.selectedPrismIndex < 0 || state.selectedPrismIndex >= state.prisms.length) return;
    const pr = state.prisms[state.selectedPrismIndex];
    pr.angle = (pr.angle + deltaAngle + Math.PI * 2) % (Math.PI * 2);
    if (!state.tutorial.rotated) {
      state.tutorial.rotated = true;
      updateHUD();
    }
    tracePitchBeam(); // Update beam path immediately after rotation
    sound.playMarimba((pr.c + pr.r + 3) % PENTATONIC.length, 0.8);
    spawnRing(pr.x, pr.y, '#ffe07d', tileSize * 0.62);
  }

  canvas.addEventListener('pointerdown', e => {
    if (!state.started || state.paused || state.won) return;
    sound.unlock();
    const rect = canvas.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;

    // 1. Responsive prism stalk selection & click-to-rotate if already selected
    for (let i = 0; i < state.prisms.length; i++) {
      const pr = state.prisms[i];
      if (Math.hypot(mx - pr.x, my - pr.y) <= tileSize * 0.48) {
        if (state.selectedPrismIndex === i) {
          rotateSelectedPrism(Math.PI / 6);
        } else {
          state.selectedPrismIndex = i;
          if (!state.tutorial.selected) {
            state.tutorial.selected = true;
            updateHUD();
          }
          sound.playMarimba((pr.c + pr.r + 2) % PENTATONIC.length, 0.9);
          spawnRing(pr.x, pr.y, '#ffe07d', tileSize * 0.72);
        }
        return;
      }
    }

    // 2. Otherwise, clicking an adjacent tile steps the player there
    const tc = Math.floor((mx - boardX) / tileSize);
    const tr = Math.floor((my - boardY) / tileSize);
    const dc = tc - state.player.c;
    const dr = tr - state.player.r;
    if (Math.abs(dc) + Math.abs(dr) === 1) {
      tryMove(dc, dr);
    }
  });

  window.addEventListener('keydown', e => {
    if (e.code === 'Enter' || e.code === 'Space') {
      if (!state.started) {
        e.preventDefault();
        startNewGame();
        return;
      }
      if (state.stageTransition) {
        e.preventDefault();
        proceedToNextStage();
        return;
      }
      if (state.won || state.gameOver) {
        e.preventDefault();
        startNewGame();
        return;
      }
    }
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'KeyW', 'KeyA', 'KeyS', 'KeyD', 'KeyQ', 'KeyE'].includes(e.code)) {
      e.preventDefault();
    }
    if (e.repeat) return;
    if (e.code === 'ArrowUp' || e.code === 'KeyW') tryMove(0, -1);
    else if (e.code === 'ArrowDown' || e.code === 'KeyS') tryMove(0, 1);
    else if (e.code === 'ArrowLeft' || e.code === 'KeyA') tryMove(-1, 0);
    else if (e.code === 'ArrowRight' || e.code === 'KeyD') tryMove(1, 0);
    else if (e.code === 'KeyQ') rotateSelectedPrism(-Math.PI / 6);
    else if (e.code === 'KeyE') rotateSelectedPrism(Math.PI / 6);
  });

  muteBtn.addEventListener('click', () => {
    sound.muted = !sound.muted;
    muteBtn.textContent = sound.muted ? '🔇' : '🔊';
  });

  document.getElementById('btn-help').addEventListener('click', () => {
    helpOverlay.classList.remove('hidden');
    state.paused = true;
  });
  document.getElementById('btn-close-help').addEventListener('click', () => {
    helpOverlay.classList.add('hidden');
    state.paused = false;
  });
  document.getElementById('btn-help-ok').addEventListener('click', () => {
    helpOverlay.classList.add('hidden');
    state.paused = false;
  });

  function startNewGame() {
    sound.unlock();
    state.started = true;
    state.won = false;
    state.gameOver = false;
    state.stageTransition = false;
    state.paused = false;
    state.lives = state.maxLives;
    state.moveCount = 0;
    state.elapsed = 0;
    state.spottedCount = 0;
    state.tutorial = { selected: false, rotated: false, moved: false };
    titleOverlay.classList.add('hidden');
    winOverlay.classList.add('hidden');
    if (stageClearOverlay) stageClearOverlay.classList.add('hidden');
    if (gameoverOverlay) gameoverOverlay.classList.add('hidden');
    hudTop.classList.remove('hidden');
    buildChamber(0);
    sound.playStageClear();
    showToast('Chamber I: Watch the sentry & reach the Exit Arch! (3 lives)');
  }

  document.getElementById('btn-play').addEventListener('click', startNewGame);
  document.getElementById('btn-replay').addEventListener('click', startNewGame);
  const nextStageBtn = document.getElementById('btn-next-stage');
  if (nextStageBtn) nextStageBtn.addEventListener('click', proceedToNextStage);
  const retryBtn = document.getElementById('btn-retry');
  if (retryBtn) retryBtn.addEventListener('click', startNewGame);

  // ---------- Update ----------
  function update(dt) {
    state.time += dt;
    if (state.toastTimer > 0) {
      state.toastTimer -= dt;
      if (state.toastTimer <= 0) toastEl.classList.add('hidden');
    }
    state.caughtFlash = Math.max(0, state.caughtFlash - dt * 2.5);

    for (const m of state.motes) {
      m.x += m.vx * dt;
      m.y += m.vy * dt;
      if (m.y < -10) { m.y = height + 10; m.x = Math.random() * width; }
      if (m.x < -10) m.x = width + 10;
      if (m.x > width + 10) m.x = -10;
    }

    for (let i = state.rings.length - 1; i >= 0; i--) {
      const r = state.rings[i];
      r.life -= dt * 1.9;
      r.r += (r.maxR - r.r) * Math.min(1, dt * 8);
      if (r.life <= 0) state.rings.splice(i, 1);
    }

    if (!state.started || state.paused || state.won) return;

    state.elapsed += dt;
    if (state.transitionTimer > 0) {
      state.transitionTimer -= dt;
      return;
    }

    // Smoothly slide visual player token to current grid tile center
    const dest = tileCenter(state.player.c, state.player.r);
    state.player.x += (dest.x - state.player.x) * Math.min(1, dt * 18);
    state.player.y += (dest.y - state.player.y) * Math.min(1, dt * 18);

    state.player.invuln = Math.max(0, state.player.invuln - dt);

    // Update unstable crumbling floor tiles (2-second countdown)
    for (const u of state.unstableTiles) {
      if (u.state === 'cracking') {
        const prev = u.timer;
        u.timer -= dt;
        // Fair audio cues at 1.0s and 0.5s remaining
        if (prev > 1.0 && u.timer <= 1.0) sound.playMarimba(1, 0.65);
        if (prev > 0.5 && u.timer <= 0.5) sound.playMarimba(2, 0.8);
        if (u.timer <= 0) {
          u.timer = 0;
          u.state = 'crumbled';
          spawnRing(u.x + u.w * 0.5, u.y + u.h * 0.5, '#ff6b35', tileSize * 0.85);
          if (state.player.c === u.c && state.player.r === u.r && state.player.invuln <= 0) {
            resetPlayerToStart('-1 ♥ Floor crumbled beneath you! Move faster over unstable tiles.');
            break;
          }
        }
      }
    }

    // Update pulsing acoustic dampeners
    for (const d of state.dampeners) {
      d.timer -= dt;
      if (d.timer <= 0) {
        d.active = !d.active;
        d.timer = d.active ? d.cycleActive : d.cycleInactive;
        if (d.active) {
          spawnRing(d.x, d.y, '#ff9f43', tileSize * 0.7);
        }
      }
    }

    // Sentries patrol & collision / line-of-sight detection
    for (const s of state.sentries) {
      const wp = s.waypoints[s.wpIndex];
      const dx = wp.x - s.x;
      const dy = wp.y - s.y;
      const dist = Math.hypot(dx, dy);
      if (dist < 4) {
        s.wpIndex = (s.wpIndex + 1) % s.waypoints.length;
      } else {
        s.x += (dx / dist) * s.speed * dt;
        s.y += (dy / dist) * s.speed * dt;
        const targetAng = Math.atan2(dy, dx);
        s.angle += normalizeAngle(targetAng - s.angle) * Math.min(1, dt * 6);
      }

      if (state.player.invuln <= 0) {
        const px = state.player.x - s.x;
        const py = state.player.y - s.y;
        const pDist = Math.hypot(px, py);
        // Direct body collision OR vision-cone detection
        if (pDist < tileSize * 0.42) {
          resetPlayerToStart('-1 ♥ Collided with a sentry! Stay clear of patrol lanes.');
          break;
        }
        if (pDist < s.range) {
          const angDiff = Math.abs(normalizeAngle(Math.atan2(py, px) - s.angle));
          if (angDiff < s.fov * 0.5 && hasLineOfSight(s.x, s.y, state.player.x, state.player.y)) {
            resetPlayerToStart('-1 ♥ Spotted by a sentry! Hide behind wall tiles.');
            break;
          }
        }
      }
    }

    // Exit check
    const exit = tileCenter(state.exitTile.c, state.exitTile.r);
    if (Math.hypot(state.player.x - exit.x, state.player.y - exit.y) < tileSize * 0.48) {
      onChamberComplete();
    }

    // Update mallet pitch beam network & traveling pulse
    state.beamPulseDist += dt * tileSize * 4.5;
    tracePitchBeam();

    hudTimeEl.textContent = formatTime(state.elapsed);
    if (hudSafeEl) hudSafeEl.textContent = state.safeTiles.size;
    if (hudDampEl && state.dampeners.length > 0) {
      const activeCount = state.dampeners.filter(d => d.active).length;
      hudDampEl.textContent = `${activeCount}/${state.dampeners.length} On`;
    }
  }

  function resetPlayerToStart(msg) {
    sound.playAlert();
    state.spottedCount++;
    state.lives = Math.max(0, state.lives - 1);
    state.caughtFlash = 1.0;
    spawnRing(state.player.x, state.player.y, '#ff6b6b', tileSize * 0.95);
    const start = tileCenter(state.startTile.c, state.startTile.r);
    state.player.c = state.startTile.c;
    state.player.r = state.startTile.r;
    state.player.x = start.x;
    state.player.y = start.y;
    state.player.invuln = 1.25;
    showToast(msg);
    updateHUD();

    if (state.lives <= 0) {
      state.gameOver = true;
      state.paused = true;
      if (gameoverOverlay) gameoverOverlay.classList.remove('hidden');
    }
  }

  function proceedToNextStage() {
    if (!state.stageTransition) return;
    state.stageTransition = false;
    state.paused = false;
    if (stageClearOverlay) stageClearOverlay.classList.add('hidden');
    buildChamber(state.chamberIndex + 1);
    sound.playStageClear();
    showToast('Chamber II: Sunken Odeon — Watch the dampeners & unstable tiles!');
  }

  function onChamberComplete() {
    const exit = tileCenter(state.exitTile.c, state.exitTile.r);
    // Celebratory finish-line shockwave rings
    spawnRing(exit.x, exit.y, '#7ee6c9', tileSize * 1.8);
    spawnRing(exit.x, exit.y, '#ffe07d', tileSize * 1.35);
    spawnRing(exit.x, exit.y, '#ffffff', tileSize * 0.95);

    // Burst of celebratory sparks across the Exit Arch
    for (let i = 0; i < 20; i++) {
      const ang = (Math.PI * 2 * i) / 20 + Math.random() * 0.2;
      const dist = tileSize * (0.45 + Math.random() * 0.65);
      spawnRing(
        exit.x + Math.cos(ang) * dist,
        exit.y + Math.sin(ang) * dist,
        i % 2 === 0 ? '#ffe07d' : '#7ee6c9',
        tileSize * 0.35
      );
    }

    if (state.chamberIndex < CHAMBERS.length - 1) {
      sound.playStageClear();
      state.stageTransition = true;
      state.paused = true;
      if (stageClearOverlay) stageClearOverlay.classList.remove('hidden');
    } else {
      sound.playVictory();
      state.won = true;
      winTimeEl.textContent = formatTime(state.elapsed);
      winSpottedEl.textContent = state.spottedCount;
      winOverlay.classList.remove('hidden');
    }
  }

  // ---------- Rendering ----------
  function drawBackground() {
    const ch = CHAMBERS[state.chamberIndex];
    const bgGrad = ctx.createLinearGradient(0, 0, 0, height);
    bgGrad.addColorStop(0, ch.skyTop);
    bgGrad.addColorStop(0.5, ch.skyMid);
    bgGrad.addColorStop(1, '#1e1410');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, width, height);

    // Subtle, non-distracting sunlit periscope beam sweeping behind the board
    const ox = width * 0.5;
    const oy = height - 12;
    ctx.save();
    ctx.globalAlpha = 0.09;
    ctx.strokeStyle = '#ffe07d';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(ox, oy);
    ctx.lineTo(ox + Math.cos(state.aimAngle) * width, oy + Math.sin(state.aimAngle) * width);
    ctx.stroke();
    ctx.restore();
  }

  function drawMicroLabel(text, x, y, bgColor, textColor) {
    const fontSize = Math.max(8, Math.floor(tileSize * 0.145));
    ctx.save();
    ctx.font = `800 ${fontSize}px system-ui, -apple-system, sans-serif`;
    const padX = 4;
    const tw = ctx.measureText(text).width + padX * 2;
    const th = fontSize + 4;
    ctx.fillStyle = bgColor;
    roundRect(ctx, x - tw * 0.5, y - th * 0.5, tw, th, 4);
    ctx.fill();
    ctx.fillStyle = textColor;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, x, y + 0.5);
    ctx.restore();
  }

  function drawTiles() {
    const ch = CHAMBERS[state.chamberIndex];
    for (let r = 0; r < gridRows; r++) {
      for (let c = 0; c < gridCols; c++) {
        const x = boardX + c * tileSize;
        const y = boardY + r * tileSize;
        const sym = ch.grid[r][c];
        if (sym === '#') {
          // High-contrast beveled stone wall
          ctx.fillStyle = ch.wallSide;
          ctx.fillRect(x, y, tileSize, tileSize);
          ctx.fillStyle = ch.wallTop;
          ctx.fillRect(x + 3, y + 3, tileSize - 6, tileSize - 9);
          ctx.strokeStyle = 'rgba(20, 10, 6, 0.45)';
          ctx.lineWidth = 1.5;
          ctx.strokeRect(x + 0.75, y + 0.75, tileSize - 1.5, tileSize - 1.5);
        } else {
          // Walkable floor (highlighted if illuminated as a Safe Corridor by the beam)
          const isSafe = state.safeTiles.has(`${c},${r}`);
          ctx.fillStyle = (r + c) % 2 === 0 ? ch.floorLight : ch.floorDark;
          ctx.fillRect(x, y, tileSize, tileSize);

          if (isSafe) {
            ctx.fillStyle = 'rgba(46, 204, 154, 0.30)';
            ctx.fillRect(x + 1, y + 1, tileSize - 2, tileSize - 2);
            ctx.strokeStyle = 'rgba(19, 138, 102, 0.65)';
            ctx.lineWidth = 1.5;
            ctx.strokeRect(x + 3, y + 3, tileSize - 6, tileSize - 6);

            // Distinct small safe diamond marker in top-left corner of the tile
            const mx = x + 10;
            const my = y + 10;
            ctx.fillStyle = '#138a66';
            ctx.beginPath();
            ctx.moveTo(mx, my - 4);
            ctx.lineTo(mx + 4, my);
            ctx.lineTo(mx, my + 4);
            ctx.lineTo(mx - 4, my);
            ctx.closePath();
            ctx.fill();
          } else {
            ctx.strokeStyle = 'rgba(74, 44, 24, 0.10)';
            ctx.lineWidth = 1;
            ctx.strokeRect(x, y, tileSize, tileSize);
          }
        }
      }
    }
  }

  function drawUnstableTiles() {
    for (const u of state.unstableTiles) {
      const cx = u.x + u.w * 0.5;
      const cy = u.y + u.h * 0.5;
      ctx.save();
      if (u.state === 'crumbled') {
        // Collapsed dark pit
        ctx.fillStyle = '#140c0a';
        ctx.fillRect(u.x + 2, u.y + 2, u.w - 4, u.h - 4);
        ctx.strokeStyle = 'rgba(200, 109, 74, 0.45)';
        ctx.lineWidth = 2;
        ctx.setLineDash([4, 4]);
        ctx.strokeRect(u.x + 5, u.y + 5, u.w - 10, u.h - 10);
        ctx.setLineDash([]);
        ctx.restore();
        drawMicroLabel('PIT', cx, cy, 'rgba(20,12,10,0.9)', '#d9a441');
        continue;
      }

      const isCracking = u.state === 'cracking';
      const ratio = Math.max(0, Math.min(1, u.timer / 2.0));
      const isUrgent = isCracking && u.timer <= 1.0;
      const isCritical = isCracking && u.timer <= 0.5;
      const shakeAmp = isCritical ? 3.5 : (isUrgent ? 2.4 : (isCracking ? 1.4 : 0));
      const shakeX = isCracking ? Math.sin(state.time * (isCritical ? 64 : 42)) * shakeAmp : 0;
      const shakeY = isCritical ? Math.cos(state.time * 58) * 1.4 : 0;
      ctx.translate(shakeX, shakeY);

      // Progressive urgency fill color as deadline approaches
      let fill = '#b89468';
      let border = '#6e4e2d';
      let barColor = '#ffe07d';
      if (isCritical) {
        const flash = 0.5 + 0.5 * Math.sin(state.time * 28);
        fill = flash > 0.5 ? '#e03e2d' : '#b82518';
        border = '#ffffff';
        barColor = '#ff7979';
      } else if (isUrgent) {
        fill = '#d96b27';
        border = '#ffd166';
        barColor = '#ffbe76';
      } else if (isCracking) {
        fill = '#d49a3a';
        border = '#ffe07d';
        barColor = '#ffe07d';
      }

      ctx.fillStyle = fill;
      ctx.fillRect(u.x + 3, u.y + 3, u.w - 6, u.h - 6);
      ctx.strokeStyle = border;
      ctx.lineWidth = isCritical ? 2.8 : 2;
      ctx.strokeRect(u.x + 3, u.y + 3, u.w - 6, u.h - 6);

      // Crack lines darken & thicken as tile nears collapse
      ctx.strokeStyle = isCracking ? '#240f08' : 'rgba(60, 38, 22, 0.65)';
      ctx.lineWidth = isCritical ? 2.4 : (isUrgent ? 2.0 : 1.5);
      ctx.beginPath();
      ctx.moveTo(u.x + u.w * 0.18, u.y + u.h * 0.24);
      ctx.lineTo(cx, cy);
      ctx.lineTo(u.x + u.w * 0.82, u.y + u.h * 0.74);
      ctx.moveTo(cx, cy);
      ctx.lineTo(u.x + u.w * 0.74, u.y + u.h * 0.20);
      if (isUrgent) {
        ctx.moveTo(cx, cy);
        ctx.lineTo(u.x + u.w * 0.22, u.y + u.h * 0.78);
      }
      ctx.stroke();

      // Visible draining countdown bar along the top edge
      if (isCracking) {
        const bx = u.x + 6;
        const by = u.y + 6;
        const bw = u.w - 12;
        ctx.fillStyle = 'rgba(20, 10, 6, 0.6)';
        ctx.fillRect(bx, by, bw, 5);
        ctx.fillStyle = barColor;
        ctx.fillRect(bx, by, bw * ratio, 5);
      }
      ctx.restore();

      if (isCracking) {
        drawMicroLabel(
          `${u.timer.toFixed(1)}s`,
          cx,
          cy + 4,
          isCritical ? 'rgba(180,20,15,0.96)' : 'rgba(90,34,12,0.92)',
          isCritical ? '#ffffff' : '#ffe07d'
        );
      } else {
        drawMicroLabel('2s', cx, u.y + u.h - tileSize * 0.13, 'rgba(92,62,32,0.88)', '#fff3d6');
      }
    }
  }

  function drawHazards() {
    for (const h of state.hazards) {
      const pulse = 0.5 + 0.5 * Math.sin(state.time * 4.2 + h.phase);
      const pad = tileSize * 0.12;
      const cx = h.x + h.w * 0.5;
      const cy = h.y + h.h * 0.5;
      ctx.save();
      // Dark warning grate frame
      ctx.fillStyle = '#2d1410';
      roundRect(ctx, h.x + pad, h.y + pad, h.w - pad * 2, h.h - pad * 2, 7);
      ctx.fill();
      ctx.strokeStyle = '#ff6b35';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Inner pulsing ember diamond
      const r = tileSize * (0.18 + pulse * 0.05);
      ctx.fillStyle = `rgba(255, 89, 51, ${0.7 + pulse * 0.3})`;
      ctx.beginPath();
      ctx.moveTo(cx, cy - r);
      ctx.lineTo(cx + r, cy);
      ctx.lineTo(cx, cy + r);
      ctx.lineTo(cx - r, cy);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#ffe07d';
      ctx.beginPath();
      ctx.arc(cx, cy, r * 0.28, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      drawMicroLabel('TRAP', cx, h.y + h.h - tileSize * 0.13, 'rgba(45,20,16,0.9)', '#ffb085');
    }
  }

  function drawStartAndExit() {
    const start = tileCenter(state.startTile.c, state.startTile.r);
    const exit = tileCenter(state.exitTile.c, state.exitTile.r);

    // Start marker
    ctx.save();
    ctx.strokeStyle = 'rgba(74, 44, 24, 0.55)';
    ctx.lineWidth = 2.5;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.arc(start.x, start.y, tileSize * 0.34, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
    drawMicroLabel('START', start.x, start.y + tileSize * 0.36, 'rgba(56,34,20,0.85)', '#fbf4e6');

    // Glowing Exit Arch
    const pulse = 0.5 + 0.5 * Math.sin(state.time * 4.5);
    ctx.save();
    ctx.translate(exit.x, exit.y);
    ctx.fillStyle = `rgba(46, 204, 154, ${0.24 + pulse * 0.18})`;
    ctx.beginPath();
    ctx.arc(0, 0, tileSize * 0.44 + pulse * 4, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#e6fff7';
    ctx.beginPath();
    ctx.arc(0, 0, tileSize * 0.30, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#138a66';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, 0, tileSize * 0.32, 0, Math.PI * 2);
    ctx.stroke();

    // Upward chevron / portal symbol
    ctx.strokeStyle = '#138a66';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-tileSize * 0.12, tileSize * 0.05);
    ctx.lineTo(0, -tileSize * 0.11);
    ctx.lineTo(tileSize * 0.12, tileSize * 0.05);
    ctx.stroke();
    ctx.restore();

    drawMicroLabel('EXIT', exit.x, exit.y + tileSize * 0.36, 'rgba(19,138,102,0.95)', '#ffffff');
  }

  function drawPrisms() {
    for (let i = 0; i < state.prisms.length; i++) {
      const pr = state.prisms[i];
      const isSelected = i === state.selectedPrismIndex;

      if (isSelected) {
        const pulse = 0.5 + 0.5 * Math.sin(state.time * 6);
        ctx.save();
        ctx.translate(pr.x, pr.y);
        // Glowing selection halo
        ctx.fillStyle = `rgba(255, 224, 125, ${0.20 + pulse * 0.16})`;
        ctx.beginPath();
        ctx.arc(0, 0, tileSize * (0.42 + pulse * 0.05), 0, Math.PI * 2);
        ctx.fill();

        // Crisp pulsing selection ring
        ctx.strokeStyle = '#ffe07d';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(0, 0, tileSize * 0.36, 0, Math.PI * 2);
        ctx.stroke();

        // Corner brackets for unmistakable selection state
        const b = tileSize * 0.42;
        const l = tileSize * 0.13;
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2.2;
        [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([sx, sy]) => {
          ctx.beginPath();
          ctx.moveTo(sx * b, sy * (b - l));
          ctx.lineTo(sx * b, sy * b);
          ctx.lineTo(sx * (b - l), sy * b);
          ctx.stroke();
        });
        ctx.restore();
      }

      ctx.save();
      ctx.translate(pr.x, pr.y);
      ctx.rotate(pr.angle);

      // Clear orientation ray extending forward from the prism
      ctx.strokeStyle = isSelected ? 'rgba(255, 224, 125, 0.85)' : 'rgba(111, 216, 242, 0.5)';
      ctx.lineWidth = isSelected ? 3.5 : 2;
      ctx.beginPath();
      ctx.moveTo(tileSize * 0.22, 0);
      ctx.lineTo(tileSize * (isSelected ? 0.92 : 0.48), 0);
      ctx.stroke();

      // Crystal body with directional arrow tip
      const sz = tileSize * (isSelected ? 0.28 : 0.25);
      ctx.fillStyle = isSelected ? '#e8fcff' : 'rgba(179, 240, 255, 0.92)';
      ctx.strokeStyle = isSelected ? '#ffe07d' : '#1d6b80';
      ctx.lineWidth = isSelected ? 2.8 : 2.2;
      ctx.beginPath();
      ctx.moveTo(sz * 1.15, 0);
      ctx.lineTo(-sz * 0.3, -sz * 0.78);
      ctx.lineTo(-sz * 0.9, 0);
      ctx.lineTo(-sz * 0.3, sz * 0.78);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Directional arrowhead dot at front tip
      ctx.fillStyle = isSelected ? '#ffe07d' : '#1d6b80';
      ctx.beginPath();
      ctx.arc(sz * 0.58, 0, sz * 0.20, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      const deg = Math.round(((pr.angle * 180) / Math.PI + 360) % 360);
      if (isSelected) {
        drawMicroLabel(`${deg}° Q/E`, pr.x, pr.y + tileSize * 0.40, 'rgba(217,164,65,0.96)', '#24160f');
      } else {
        drawMicroLabel('PRISM', pr.x, pr.y + tileSize * 0.36, 'rgba(29,107,128,0.88)', '#e6fbff');
      }
    }
  }

  function drawSentryPatrolPaths() {
    ctx.save();
    ctx.strokeStyle = 'rgba(180, 48, 48, 0.42)';
    ctx.lineWidth = 2.5;
    ctx.setLineDash([6, 6]);
    for (const s of state.sentries) {
      ctx.beginPath();
      ctx.moveTo(s.waypoints[0].x, s.waypoints[0].y);
      ctx.lineTo(s.waypoints[1].x, s.waypoints[1].y);
      ctx.stroke();
    }
    ctx.setLineDash([]);
    // Clear waypoint turn markers along each sentry patrol route
    for (const s of state.sentries) {
      for (const wp of s.waypoints) {
        ctx.fillStyle = 'rgba(180, 48, 48, 0.55)';
        ctx.beginPath();
        ctx.arc(wp.x, wp.y, 4, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  function drawSentryVision(s) {
    const rays = 20;
    const startAng = s.angle - s.fov * 0.5;
    const step = s.fov / rays;

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(s.x, s.y);
    for (let i = 0; i <= rays; i++) {
      const ang = startAng + step * i;
      const dx = Math.cos(ang);
      const dy = Math.sin(ang);
      let dist = s.range;
      let ex = s.x + dx * dist;
      let ey = s.y + dy * dist;
      if (!hasLineOfSight(s.x, s.y, ex, ey)) {
        let lo = 0;
        let hi = dist;
        for (let iter = 0; iter < 6; iter++) {
          const mid = (lo + hi) * 0.5;
          if (hasLineOfSight(s.x, s.y, s.x + dx * mid, s.y + dy * mid)) lo = mid;
          else hi = mid;
        }
        ex = s.x + dx * lo;
        ey = s.y + dy * lo;
      }
      ctx.lineTo(ex, ey);
    }
    ctx.closePath();

    const grad = ctx.createRadialGradient(s.x, s.y, 8, s.x, s.y, s.range);
    grad.addColorStop(0, 'rgba(220, 48, 48, 0.38)');
    grad.addColorStop(1, 'rgba(242, 140, 80, 0.08)');
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.strokeStyle = 'rgba(220, 48, 48, 0.35)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.restore();
  }

  function drawSentries() {
    drawSentryPatrolPaths();
    for (const s of state.sentries) drawSentryVision(s);
    for (const s of state.sentries) {
      const r = tileSize * 0.25;
      ctx.save();
      ctx.translate(s.x, s.y);
      ctx.rotate(s.angle);

      // Angular octagonal crimson sentinel
      ctx.fillStyle = '#3b1518';
      ctx.strokeStyle = '#ff5252';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(r * 1.15, 0);
      ctx.lineTo(r * 0.45, -r * 0.85);
      ctx.lineTo(-r * 0.85, -r * 0.65);
      ctx.lineTo(-r * 0.85, r * 0.65);
      ctx.lineTo(r * 0.45, r * 0.85);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Bright glowing eye lens
      ctx.fillStyle = '#ff9a9a';
      ctx.beginPath();
      ctx.arc(r * 0.55, 0, r * 0.28, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      drawMicroLabel('SENTRY', s.x, s.y - tileSize * 0.34, 'rgba(130,24,24,0.92)', '#ffe6e6');
    }
  }

  function drawPlayer() {
    const p = state.player;
    const pr = p.rSize;
    ctx.save();
    ctx.translate(p.x, p.y);
    if (p.invuln > 0 && Math.floor(state.time * 12) % 2 === 0) {
      ctx.globalAlpha = 0.5;
    }
    ctx.fillStyle = 'rgba(25, 14, 8, 0.30)';
    ctx.beginPath();
    ctx.ellipse(0, pr * 0.72, pr * 0.85, pr * 0.4, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#0f8b6d';
    ctx.beginPath();
    ctx.arc(0, 0, pr, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = '#ffe07d';
    ctx.beginPath();
    ctx.arc(0, -1, pr * 0.36, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    drawMicroLabel('YOU', p.x, p.y - pr - 11, 'rgba(15,139,109,0.94)', '#ffffff');
  }

  function drawLegend() {
    if (!state.started) return;
    const items = [
      { label: 'YOU', color: '#0f8b6d', shape: 'circle' },
      { label: 'EXIT', color: '#2ecc9a', shape: 'ring' },
      { label: 'SENTRY', color: '#ff5252', shape: 'tri' },
      { label: 'TRAP', color: '#ff6b35', shape: 'diamond' },
      { label: 'PRISM', color: '#6fd8f2', shape: 'diamond' },
      { label: 'SAFE', color: '#2ecc9a', shape: 'diamond' },
      { label: 'WALL (COVER)', color: CHAMBERS[state.chamberIndex].wallTop, shape: 'square' }
    ];
    const y = Math.min(height - 18, boardY + tileSize * gridRows + 18);
    ctx.save();
    ctx.font = '700 11px system-ui, -apple-system, sans-serif';
    ctx.textBaseline = 'middle';
    const gap = 18;
    let totalW = 0;
    const widths = items.map(it => {
      const w = 18 + ctx.measureText(it.label).width;
      totalW += w;
      return w;
    });
    totalW += gap * (items.length - 1);
    let x = (width - totalW) * 0.5;

    for (let i = 0; i < items.length; i++) {
      const it = items[i];
      const cx = x + 6;
      ctx.fillStyle = it.color;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.2;
      if (it.shape === 'circle') {
        ctx.beginPath(); ctx.arc(cx, y, 5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      } else if (it.shape === 'ring') {
        ctx.strokeStyle = it.color; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.arc(cx, y, 5, 0, Math.PI * 2); ctx.stroke();
      } else if (it.shape === 'tri') {
        ctx.beginPath(); ctx.moveTo(cx + 6, y); ctx.lineTo(cx - 5, y - 5); ctx.lineTo(cx - 5, y + 5); ctx.closePath(); ctx.fill();
      } else if (it.shape === 'diamond') {
        ctx.beginPath(); ctx.moveTo(cx, y - 6); ctx.lineTo(cx + 6, y); ctx.lineTo(cx, y + 6); ctx.lineTo(cx - 6, y); ctx.closePath(); ctx.fill();
      } else {
        ctx.fillRect(cx - 5, y - 5, 10, 10);
      }
      ctx.fillStyle = 'rgba(251, 244, 230, 0.9)';
      ctx.textAlign = 'left';
      ctx.fillText(it.label, x + 16, y + 0.5);
      x += widths[i] + gap;
    }
    ctx.restore();
  }

  function drawEffects() {
    for (const m of state.motes) {
      ctx.fillStyle = `rgba(255, 241, 194, ${m.alpha})`;
      ctx.beginPath();
      ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
      ctx.fill();
    }
    for (const r of state.rings) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, r.life);
      ctx.strokeStyle = r.color;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(r.x, r.y, r.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    if (state.caughtFlash > 0) {
      ctx.fillStyle = `rgba(235, 77, 75, ${state.caughtFlash * 0.25})`;
      ctx.fillRect(0, 0, width, height);
    }
  }

  function roundRect(ctx, x, y, w, h, r) {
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

  function rayCircleDist(ox, oy, dx, dy, maxDist, cx, cy, r) {
    const fx = ox - cx;
    const fy = oy - cy;
    const b = 2 * (fx * dx + fy * dy);
    const c = fx * fx + fy * fy - r * r;
    let disc = b * b - 4 * c;
    if (disc < 0) return null;
    disc = Math.sqrt(disc);
    const t1 = (-b - disc) * 0.5;
    if (t1 > 6 && t1 <= maxDist) return t1;
    return null;
  }

  function rayWallDist(ox, oy, dx, dy, maxDist, rect) {
    let t0 = 0;
    let t1 = maxDist;
    const p = [-dx, dx, -dy, dy];
    const q = [ox - rect.x, rect.x + rect.w - ox, oy - rect.y, rect.y + rect.h - oy];
    for (let i = 0; i < 4; i++) {
      if (Math.abs(p[i]) < 1e-8) {
        if (q[i] < 0) return null;
      } else {
        const t = q[i] / p[i];
        if (p[i] < 0) {
          if (t > t1) return null;
          if (t > t0) t0 = t;
        } else {
          if (t < t0) return null;
          if (t < t1) t1 = t;
        }
      }
    }
    return t0 > 4 && t0 <= maxDist ? t0 : null;
  }

  function rayBoardEdgeDist(ox, oy, dx, dy, maxDist) {
    const minX = boardX;
    const maxX = boardX + gridCols * tileSize;
    const minY = boardY;
    const maxY = boardY + gridRows * tileSize;
    let best = maxDist;
    if (dx > 1e-6) {
      const t = (maxX - ox) / dx;
      if (t > 4 && t < best) best = t;
    } else if (dx < -1e-6) {
      const t = (minX - ox) / dx;
      if (t > 4 && t < best) best = t;
    }
    if (dy > 1e-6) {
      const t = (maxY - oy) / dy;
      if (t > 4 && t < best) best = t;
    } else if (dy < -1e-6) {
      const t = (minY - oy) / dy;
      if (t > 4 && t < best) best = t;
    }
    return best;
  }

  function tracePitchBeam() {
    state.beamSegments = [];
    state.safeTiles = new Set();
    // Emitter launches from the first prism's column at the bottom edge of the board, aiming cleanly upward
    const firstPrism = state.prisms[0];
    let ox = firstPrism ? firstPrism.x : boardX + tileSize * 2.5;
    let oy = boardY + tileSize * (gridRows - 1);
    let angle = -Math.PI / 2;
    let ignoreIdx = -1;
    const maxBounces = 6;
    const maxLen = Math.max(width, height) * 1.2;
    const ch = CHAMBERS[state.chamberIndex];

    for (let bounce = 0; bounce <= maxBounces; bounce++) {
      const dx = Math.cos(angle);
      const dy = Math.sin(angle);
      let closestT = rayBoardEdgeDist(ox, oy, dx, dy, maxLen);
      let hitPrismIdx = -1;

      // Check prism stalks
      for (let i = 0; i < state.prisms.length; i++) {
        if (i === ignoreIdx) continue;
        const pr = state.prisms[i];
        const t = rayCircleDist(ox, oy, dx, dy, closestT, pr.x, pr.y, tileSize * 0.30);
        if (t !== null && t < closestT) {
          closestT = t;
          hitPrismIdx = i;
        }
      }

      // Check active acoustic dampeners (intercept and stop the beam)
      for (const d of state.dampeners) {
        if (!d.active) continue;
        const t = rayCircleDist(ox, oy, dx, dy, closestT, d.x, d.y, tileSize * 0.34);
        if (t !== null && t < closestT) {
          closestT = t;
          hitPrismIdx = -1;
        }
      }

      // Check solid walls (ignore the very bottom border wall on initial launch so the beam enters cleanly)
      for (const w of state.walls) {
        if (bounce === 0 && w.r === gridRows - 1) continue;
        const t = rayWallDist(ox, oy, dx, dy, closestT, w);
        if (t !== null && t < closestT) {
          closestT = t;
          hitPrismIdx = -1;
        }
      }

      const ex = ox + dx * closestT;
      const ey = oy + dy * closestT;
      state.beamSegments.push({ x1: ox, y1: oy, x2: ex, y2: ey, len: closestT, bounce });

      // Mark every walkable floor tile reached by this beam segment as a Safe Corridor tile
      const step = Math.max(6, tileSize * 0.18);
      for (let d = 0; d <= closestT; d += step) {
        const sx = ox + dx * d;
        const sy = oy + dy * d;
        const tc = Math.floor((sx - boardX) / tileSize);
        const tr = Math.floor((sy - boardY) / tileSize);
        if (tc >= 0 && tc < gridCols && tr >= 0 && tr < gridRows) {
          if (ch.grid[tr][tc] !== '#') {
            state.safeTiles.add(`${tc},${tr}`);
          }
        }
      }

      if (hitPrismIdx >= 0) {
        const pr = state.prisms[hitPrismIdx];
        ox = pr.x;
        oy = pr.y;
        angle = pr.angle;
        ignoreIdx = hitPrismIdx;
      } else {
        break;
      }
    }
  }

  const BOUNCE_COLORS = ['#ffe58f', '#ffb085', '#7ee6c9', '#8cd4ff', '#d6a4ff'];

  function drawPitchBeam() {
    if (!state.started || state.beamSegments.length === 0) return;

    ctx.save();
    ctx.lineCap = 'round';
    let totalLen = 0;
    for (const seg of state.beamSegments) {
      totalLen += seg.len;
      const coreColor = BOUNCE_COLORS[seg.bounce % BOUNCE_COLORS.length];

      // Soft outer glow
      ctx.strokeStyle = 'rgba(255, 209, 102, 0.28)';
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(seg.x1, seg.y1);
      ctx.lineTo(seg.x2, seg.y2);
      ctx.stroke();

      // Crisp color-coded inner beam core per bounce
      ctx.strokeStyle = coreColor;
      ctx.lineWidth = 3.4;
      ctx.beginPath();
      ctx.moveTo(seg.x1, seg.y1);
      ctx.lineTo(seg.x2, seg.y2);
      ctx.stroke();

      // Impact / redirection spark node at end of each segment
      ctx.fillStyle = '#fff8dc';
      ctx.beginPath();
      ctx.arc(seg.x2, seg.y2, 4.5, 0, Math.PI * 2);
      ctx.fill();

      // Small bounce index badge on redirected segments so prism effects are clear
      if (seg.bounce > 0) {
        drawMicroLabel(
          `${seg.bounce}`,
          seg.x1 + 14,
          seg.y1 - 14,
          'rgba(36, 22, 15, 0.9)',
          coreColor
        );
      }
    }

    // Emitter plinth dot at beam origin
    const origin = state.beamSegments[0];
    ctx.fillStyle = '#d9a441';
    ctx.strokeStyle = '#2b1d16';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(origin.x1, origin.y1, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Animated traveling mallet pitch pulse along the beam network
    if (totalLen > 1) {
      let d = state.beamPulseDist % totalLen;
      for (const seg of state.beamSegments) {
        if (d <= seg.len) {
          const t = d / (seg.len || 1);
          const px = seg.x1 + (seg.x2 - seg.x1) * t;
          const py = seg.y1 + (seg.y2 - seg.y1) * t;
          ctx.fillStyle = 'rgba(255, 240, 179, 0.55)';
          ctx.beginPath();
          ctx.arc(px, py, 10, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(px, py, 4.8, 0, Math.PI * 2);
          ctx.fill();
          break;
        }
        d -= seg.len;
      }
    }
    ctx.restore();
  }

  function drawDampeners() {
    for (const d of state.dampeners) {
      const pulse = 0.5 + 0.5 * Math.sin(state.time * 5);
      ctx.save();
      ctx.translate(d.x, d.y);
      if (d.active) {
        ctx.fillStyle = `rgba(255, 159, 67, ${0.22 + pulse * 0.16})`;
        ctx.beginPath();
        ctx.arc(0, 0, tileSize * (0.40 + pulse * 0.05), 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#4a2511';
        ctx.strokeStyle = '#ff9f43';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(0, 0, tileSize * 0.28, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else {
        ctx.fillStyle = 'rgba(60, 48, 42, 0.45)';
        ctx.strokeStyle = 'rgba(200, 160, 120, 0.5)';
        ctx.lineWidth = 2;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.arc(0, 0, tileSize * 0.24, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.setLineDash([]);
      }
      ctx.restore();
      drawMicroLabel(
        d.active ? 'DAMP ON' : 'DAMP OFF',
        d.x,
        d.y + tileSize * 0.38,
        d.active ? 'rgba(180,83,9,0.92)' : 'rgba(60,48,42,0.82)',
        d.active ? '#fff3d6' : '#ddd'
      );
    }
  }

  function render() {
    drawBackground();
    drawTiles();
    drawUnstableTiles();
    drawHazards();
    drawStartAndExit();
    drawPitchBeam();
    drawDampeners();
    drawPrisms();
    drawSentries();
    drawPlayer();
    drawEffects();
    drawLegend();
  }

  // ---------- Loop ----------
  let lastTime = performance.now();
  function loop(now) {
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    update(dt);
    render();
    requestAnimationFrame(loop);
  }

  window.addEventListener('resize', resize);
  resize();
  requestAnimationFrame(loop);
})();
