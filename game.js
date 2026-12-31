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

  // ---------- Two Handcrafted Amphitheater Chambers ----------
  // Coordinates are normalized (0..1) inside the playable arena box so layouts scale cleanly.
  const CHAMBERS = [
    {
      name: 'Terrace Court',
      roman: 'I',
      skyTop: '#3c2921',
      skyMid: '#7d4c35',
      stageTop: '#e7cfa8',
      stageBot: '#c79b6f',
      terrace: '#b56747',
      terraceShade: '#8c482f',
      accent: '#f2cb72',
      start: { x: 0.08, y: 0.78 },
      exit: { x: 0.91, y: 0.22 },
      pillars: [
        { x: 0.24, y: 0.62, w: 0.07, h: 0.22 },
        { x: 0.44, y: 0.24, w: 0.08, h: 0.24 },
        { x: 0.64, y: 0.56, w: 0.07, h: 0.24 },
        { x: 0.76, y: 0.22, w: 0.06, h: 0.20 }
      ],
      prisms: [
        { x: 0.36, y: 0.70, angle: -0.65 },
        { x: 0.58, y: 0.34, angle: 0.42 }
      ],
      sentries: [
        {
          speed: 0.14,
          range: 0.21,
          fov: 0.72,
          waypoints: [
            { x: 0.34, y: 0.24 },
            { x: 0.34, y: 0.78 }
          ]
        },
        {
          speed: 0.15,
          range: 0.22,
          fov: 0.72,
          waypoints: [
            { x: 0.54, y: 0.76 },
            { x: 0.54, y: 0.22 }
          ]
        },
        {
          speed: 0.13,
          range: 0.20,
          fov: 0.70,
          waypoints: [
            { x: 0.75, y: 0.72 },
            { x: 0.86, y: 0.46 }
          ]
        }
      ]
    },
    {
      name: 'Sunken Odeon',
      roman: 'II',
      skyTop: '#1f293c',
      skyMid: '#475a7d',
      stageTop: '#dfd9cc',
      stageBot: '#b3a594',
      terrace: '#7b5856',
      terraceShade: '#563b3c',
      accent: '#8cd4ff',
      start: { x: 0.08, y: 0.24 },
      exit: { x: 0.91, y: 0.78 },
      pillars: [
        { x: 0.22, y: 0.18, w: 0.06, h: 0.22 },
        { x: 0.34, y: 0.58, w: 0.08, h: 0.20 },
        { x: 0.50, y: 0.36, w: 0.09, h: 0.22 },
        { x: 0.68, y: 0.18, w: 0.07, h: 0.24 },
        { x: 0.76, y: 0.60, w: 0.07, h: 0.20 }
      ],
      prisms: [
        { x: 0.28, y: 0.42, angle: 0.55 },
        { x: 0.64, y: 0.58, angle: -0.58 }
      ],
      sentries: [
        {
          speed: 0.16,
          range: 0.21,
          fov: 0.74,
          waypoints: [
            { x: 0.24, y: 0.80 },
            { x: 0.24, y: 0.48 }
          ]
        },
        {
          speed: 0.17,
          range: 0.22,
          fov: 0.74,
          waypoints: [
            { x: 0.42, y: 0.22 },
            { x: 0.42, y: 0.80 }
          ]
        },
        {
          speed: 0.16,
          range: 0.22,
          fov: 0.72,
          waypoints: [
            { x: 0.62, y: 0.80 },
            { x: 0.62, y: 0.20 }
          ]
        },
        {
          speed: 0.15,
          range: 0.20,
          fov: 0.72,
          waypoints: [
            { x: 0.84, y: 0.24 },
            { x: 0.84, y: 0.62 }
          ]
        }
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
  const toastEl = document.getElementById('toast');

  const hudChamberEl = document.getElementById('hud-chamber');
  const hudTimeEl = document.getElementById('hud-time');
  const hudSpottedEl = document.getElementById('hud-spotted');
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

  const state = {
    started: false,
    paused: false,
    won: false,
    chamberIndex: 0,
    elapsed: 0,
    spottedCount: 0,
    time: 0,
    aimAngle: -Math.PI / 2,
    player: { x: 0, y: 0, r: 14, invuln: 0, target: null },
    sentries: [],
    pillars: [],
    prisms: [],
    marimbaKeys: [],
    motes: [],
    rings: [],
    keys: { up: false, down: false, left: false, right: false },
    toastTimer: 0,
    caughtFlash: 0,
    transitionTimer: 0
  };

  // ---------- Arena Bounds ----------
  function getArena() {
    const padX = Math.max(28, width * 0.05);
    const topY = 82;
    const botPad = 36;
    return {
      x: padX,
      y: topY,
      w: width - padX * 2,
      h: height - topY - botPad
    };
  }

  function normToWorld(nx, ny) {
    const a = getArena();
    return { x: a.x + nx * a.w, y: a.y + ny * a.h };
  }

  function buildChamber(index) {
    state.chamberIndex = index;
    const ch = CHAMBERS[index];
    const a = getArena();

    const start = normToWorld(ch.start.x, ch.start.y);
    state.player.x = start.x;
    state.player.y = start.y;
    state.player.target = null;
    state.player.invuln = 1.0;

    state.pillars = ch.pillars.map(p => ({
      x: a.x + p.x * a.w,
      y: a.y + p.y * a.h,
      w: p.w * a.w,
      h: p.h * a.h
    }));

    state.prisms = ch.prisms.map(pr => ({
      x: a.x + pr.x * a.w,
      y: a.y + pr.y * a.h,
      angle: pr.angle
    }));

    state.sentries = ch.sentries.map((s, i) => {
      const wps = s.waypoints.map(wp => normToWorld(wp.x, wp.y));
      const p0 = wps[0];
      const p1 = wps[1];
      return {
        id: i,
        x: p0.x,
        y: p0.y,
        angle: Math.atan2(p1.y - p0.y, p1.x - p0.x),
        wpIndex: 1,
        waypoints: wps,
        speed: s.speed * Math.min(a.w, a.h),
        range: s.range * Math.min(a.w, a.h),
        fov: s.fov
      };
    });

    // Decorative & musical marimba key strip along the bottom edge of the stage
    state.marimbaKeys = [];
    const keyCount = 8;
    for (let i = 0; i < keyCount; i++) {
      const t = (i + 0.5) / keyCount;
      state.marimbaKeys.push({
        x: a.x + t * a.w,
        y: a.y + a.h - 14,
        w: Math.max(36, (a.w / keyCount) * 0.62),
        h: 12,
        noteIndex: i,
        energy: 0
      });
    }

    updateHUD();
  }

  function seedMotes() {
    state.motes = [];
    for (let i = 0; i < 32; i++) {
      state.motes.push({
        x: Math.random() * width,
        y: Math.random() * height,
        r: 1 + Math.random() * 2,
        vx: (Math.random() - 0.5) * 10,
        vy: -5 - Math.random() * 10,
        alpha: 0.16 + Math.random() * 0.3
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
    buildChamber(state.chamberIndex);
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
    hudTimeEl.textContent = formatTime(state.elapsed);
    hudSpottedEl.textContent = state.spottedCount;
    venueTierEl.textContent = ch.roman;
    venueNameEl.textContent = ch.name;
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
    // Liang-Barsky clipping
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
    for (const p of state.pillars) {
      if (segmentIntersectsRect(x1, y1, x2, y2, p)) return false;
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
    const periX = width * 0.5;
    const periY = height - 18;
    state.aimAngle = Math.atan2(my - periY, mx - periX);
  });

  canvas.addEventListener('pointerdown', e => {
    if (!state.started || state.paused || state.won) return;
    sound.unlock();
    const rect = canvas.getBoundingClientRect();
    state.player.target = { x: e.clientX - rect.left, y: e.clientY - rect.top };
    spawnRing(state.player.target.x, state.player.target.y, '#ffe07d', 22);
  });

  window.addEventListener('keydown', e => {
    if (e.code === 'ArrowUp' || e.code === 'KeyW') state.keys.up = true;
    if (e.code === 'ArrowDown' || e.code === 'KeyS') state.keys.down = true;
    if (e.code === 'ArrowLeft' || e.code === 'KeyA') state.keys.left = true;
    if (e.code === 'ArrowRight' || e.code === 'KeyD') state.keys.right = true;
  });

  window.addEventListener('keyup', e => {
    if (e.code === 'ArrowUp' || e.code === 'KeyW') state.keys.up = false;
    if (e.code === 'ArrowDown' || e.code === 'KeyS') state.keys.down = false;
    if (e.code === 'ArrowLeft' || e.code === 'KeyA') state.keys.left = false;
    if (e.code === 'ArrowRight' || e.code === 'KeyD') state.keys.right = false;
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
    state.paused = false;
    state.elapsed = 0;
    state.spottedCount = 0;
    titleOverlay.classList.add('hidden');
    winOverlay.classList.add('hidden');
    hudTop.classList.remove('hidden');
    buildChamber(0);
    sound.playStageClear();
    showToast('Chamber I: Watch the sentries and reach the Exit Arch!');
  }

  document.getElementById('btn-play').addEventListener('click', startNewGame);
  document.getElementById('btn-replay').addEventListener('click', startNewGame);

  // ---------- Update ----------
  function update(dt) {
    state.time += dt;
    if (state.toastTimer > 0) {
      state.toastTimer -= dt;
      if (state.toastTimer <= 0) toastEl.classList.add('hidden');
    }
    state.caughtFlash = Math.max(0, state.caughtFlash - dt * 2.5);

    // Motes
    for (const m of state.motes) {
      m.x += m.vx * dt;
      m.y += m.vy * dt;
      if (m.y < -10) { m.y = height + 10; m.x = Math.random() * width; }
      if (m.x < -10) m.x = width + 10;
      if (m.x > width + 10) m.x = -10;
    }

    // Rings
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

    // Player movement
    const speed = 225;
    let mx = (state.keys.right ? 1 : 0) - (state.keys.left ? 1 : 0);
    let my = (state.keys.down ? 1 : 0) - (state.keys.up ? 1 : 0);

    if (mx !== 0 || my !== 0) {
      state.player.target = null;
      const len = Math.hypot(mx, my);
      state.player.x += (mx / len) * speed * dt;
      state.player.y += (my / len) * speed * dt;
    } else if (state.player.target) {
      const dx = state.player.target.x - state.player.x;
      const dy = state.player.target.y - state.player.y;
      const dist = Math.hypot(dx, dy);
      if (dist > 6) {
        state.player.x += (dx / dist) * speed * dt;
        state.player.y += (dy / dist) * speed * dt;
      } else {
        state.player.target = null;
      }
    }

    // Clamp to arena
    const a = getArena();
    state.player.x = Math.max(a.x + state.player.r, Math.min(a.x + a.w - state.player.r, state.player.x));
    state.player.y = Math.max(a.y + state.player.r, Math.min(a.y + a.h - state.player.r, state.player.y));

    // Resolve pillar collisions
    for (const p of state.pillars) {
      const res = resolveCircleRect(state.player.x, state.player.y, state.player.r, p);
      state.player.x = res.x;
      state.player.y = res.y;
    }

    state.player.invuln = Math.max(0, state.player.invuln - dt);

    // Subtle marimba feedback when passing near prisms
    for (const pr of state.prisms) {
      if (Math.hypot(state.player.x - pr.x, state.player.y - pr.y) < 34) {
        pr.angle += dt * 0.6;
      }
    }

    // Decay marimba keys
    for (const k of state.marimbaKeys) {
      k.energy = Math.max(0, k.energy - dt * 2.5);
    }

    // Update sentries & check detection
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
        const diff = normalizeAngle(targetAng - s.angle);
        s.angle += diff * Math.min(1, dt * 6);
      }

      if (state.player.invuln <= 0) {
        const px = state.player.x - s.x;
        const py = state.player.y - s.y;
        const pDist = Math.hypot(px, py);
        if (pDist < s.range) {
          const angToPlayer = Math.atan2(py, px);
          const angDiff = Math.abs(normalizeAngle(angToPlayer - s.angle));
          if (angDiff < s.fov * 0.5 && hasLineOfSight(s.x, s.y, state.player.x, state.player.y)) {
            onSpotted();
          }
        }
      }
    }

    // Check Exit Arch
    const ch = CHAMBERS[state.chamberIndex];
    const exit = normToWorld(ch.exit.x, ch.exit.y);
    if (Math.hypot(state.player.x - exit.x, state.player.y - exit.y) < 38) {
      onChamberComplete();
    }

    hudTimeEl.textContent = formatTime(state.elapsed);
  }

  function onSpotted() {
    sound.playAlert();
    state.spottedCount++;
    state.caughtFlash = 1.0;
    const ch = CHAMBERS[state.chamberIndex];
    const start = normToWorld(ch.start.x, ch.start.y);
    spawnRing(state.player.x, state.player.y, '#ff6b6b', 64);
    state.player.x = start.x;
    state.player.y = start.y;
    state.player.target = null;
    state.player.invuln = 1.2;
    showToast('Spotted by a sentry! Use pillars for cover.');
    updateHUD();
  }

  function onChamberComplete() {
    const ch = CHAMBERS[state.chamberIndex];
    const exit = normToWorld(ch.exit.x, ch.exit.y);
    spawnRing(exit.x, exit.y, '#7ee6c9', 96);

    if (state.chamberIndex < CHAMBERS.length - 1) {
      sound.playStageClear();
      showToast('Chamber I Clear! Entering Chamber II: Sunken Odeon');
      state.transitionTimer = 0.85;
      setTimeout(() => buildChamber(state.chamberIndex + 1), 400);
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
    const a = getArena();

    const bgGrad = ctx.createLinearGradient(0, 0, 0, height);
    bgGrad.addColorStop(0, ch.skyTop);
    bgGrad.addColorStop(0.5, ch.skyMid);
    bgGrad.addColorStop(1, '#1e1410');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, width, height);

    // Arena floor
    const floorGrad = ctx.createRadialGradient(
      a.x + a.w * 0.5, a.y + a.h * 0.5, 40,
      a.x + a.w * 0.5, a.y + a.h * 0.5, Math.max(a.w, a.h) * 0.7
    );
    floorGrad.addColorStop(0, ch.stageTop);
    floorGrad.addColorStop(1, ch.stageBot);
    ctx.fillStyle = floorGrad;
    roundRect(ctx, a.x, a.y, a.w, a.h, 24);
    ctx.fill();

    ctx.lineWidth = 4;
    ctx.strokeStyle = ch.terraceShade;
    roundRect(ctx, a.x, a.y, a.w, a.h, 24);
    ctx.stroke();

    // Subtle acoustic rings
    ctx.strokeStyle = 'rgba(74, 44, 24, 0.12)';
    ctx.lineWidth = 2;
    for (let i = 1; i <= 3; i++) {
      ctx.beginPath();
      ctx.ellipse(a.x + a.w * 0.5, a.y + a.h * 0.5, a.w * 0.14 * i, a.h * 0.15 * i, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  function drawPeriscopeBeam() {
    const originX = width * 0.5;
    const originY = height - 18;
    const endX = originX + Math.cos(state.aimAngle) * Math.max(width, height);
    const endY = originY + Math.sin(state.aimAngle) * Math.max(width, height);

    ctx.save();
    ctx.globalAlpha = 0.18;
    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.moveTo(originX, originY);
    ctx.lineTo(endX, endY);
    ctx.stroke();

    ctx.globalAlpha = 0.42;
    ctx.strokeStyle = '#fff0b3';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.restore();
  }

  function drawMarimbaStrip() {
    for (const k of state.marimbaKeys) {
      ctx.fillStyle = k.energy > 0.1 ? '#f7d27c' : '#7c3827';
      roundRect(ctx, k.x - k.w * 0.5, k.y - k.h * 0.5, k.w, k.h, 4);
      ctx.fill();
      ctx.fillStyle = '#f2cb72';
      ctx.beginPath();
      ctx.arc(k.x - k.w * 0.3, k.y, 1.8, 0, Math.PI * 2);
      ctx.arc(k.x + k.w * 0.3, k.y, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawStartAndExit() {
    const ch = CHAMBERS[state.chamberIndex];
    const start = normToWorld(ch.start.x, ch.start.y);
    const exit = normToWorld(ch.exit.x, ch.exit.y);

    // Start marker
    ctx.save();
    ctx.fillStyle = 'rgba(74, 44, 24, 0.22)';
    ctx.beginPath();
    ctx.arc(start.x, start.y, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.font = '700 10px system-ui, sans-serif';
    ctx.fillStyle = 'rgba(56, 34, 20, 0.75)';
    ctx.textAlign = 'center';
    ctx.fillText('START', start.x, start.y + 40);
    ctx.restore();

    // Glowing Exit Arch
    const pulse = 0.5 + 0.5 * Math.sin(state.time * 4.5);
    ctx.save();
    ctx.translate(exit.x, exit.y);
    ctx.fillStyle = `rgba(62, 189, 152, ${0.22 + pulse * 0.18})`;
    ctx.beginPath();
    ctx.arc(0, 0, 36 + pulse * 8, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#3ebd98';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(0, 0, 26, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = '#d9fff3';
    ctx.beginPath();
    ctx.arc(0, 0, 12, 0, Math.PI * 2);
    ctx.fill();

    ctx.font = '800 11px system-ui, sans-serif';
    ctx.fillStyle = '#1e4a3d';
    ctx.textAlign = 'center';
    ctx.fillText('EXIT', 0, 42);
    ctx.restore();
  }

  function drawPrisms() {
    for (const pr of state.prisms) {
      ctx.save();
      ctx.translate(pr.x, pr.y);
      ctx.rotate(pr.angle);
      ctx.fillStyle = 'rgba(233, 247, 255, 0.85)';
      ctx.strokeStyle = '#3e6e7d';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(14, 0);
      ctx.lineTo(0, -10);
      ctx.lineTo(-14, 0);
      ctx.lineTo(0, 10);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  }

  function drawPillars() {
    const ch = CHAMBERS[state.chamberIndex];
    for (const p of state.pillars) {
      // Shadow
      ctx.fillStyle = 'rgba(30, 16, 10, 0.28)';
      roundRect(ctx, p.x + 6, p.y + 8, p.w, p.h, 12);
      ctx.fill();
      // Stone pillar body
      ctx.fillStyle = ch.terraceShade;
      roundRect(ctx, p.x, p.y, p.w, p.h, 12);
      ctx.fill();
      // Sunlit top cap
      ctx.fillStyle = ch.terrace;
      roundRect(ctx, p.x + 4, p.y + 4, p.w - 8, p.h - 10, 9);
      ctx.fill();
    }
  }

  function drawSentryVision(s) {
    // Raycasted fan so pillars visually clip the sentry cone
    const rays = 22;
    const startAng = s.angle - s.fov * 0.5;
    const step = s.fov / rays;

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(s.x, s.y);
    for (let i = 0; i <= rays; i++) {
      const ang = startAng + step * i;
      const dx = Math.cos(ang);
      const dy = Math.sin(ang);
      // Binary search distance clipped by pillars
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
        dist = lo;
        ex = s.x + dx * dist;
        ey = s.y + dy * dist;
      }
      ctx.lineTo(ex, ey);
    }
    ctx.closePath();

    const grad = ctx.createRadialGradient(s.x, s.y, 10, s.x, s.y, s.range);
    grad.addColorStop(0, 'rgba(235, 77, 75, 0.42)');
    grad.addColorStop(1, 'rgba(242, 166, 90, 0.08)');
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.restore();
  }

  function drawSentries() {
    for (const s of state.sentries) {
      drawSentryVision(s);
    }
    for (const s of state.sentries) {
      ctx.save();
      ctx.translate(s.x, s.y);
      ctx.rotate(s.angle);

      ctx.fillStyle = 'rgba(20, 10, 8, 0.35)';
      ctx.beginPath();
      ctx.arc(2, 4, 15, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#3b1f1e';
      ctx.beginPath();
      ctx.arc(0, 0, 15, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#eb4d4b';
      ctx.lineWidth = 2.5;
      ctx.stroke();

      // Glowing eye lens
      ctx.fillStyle = '#ff7979';
      ctx.beginPath();
      ctx.arc(9, 0, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  function drawPlayer() {
    const p = state.player;
    ctx.save();
    ctx.translate(p.x, p.y);
    if (p.invuln > 0 && Math.floor(state.time * 12) % 2 === 0) {
      ctx.globalAlpha = 0.55;
    }

    ctx.fillStyle = 'rgba(25, 14, 8, 0.3)';
    ctx.beginPath();
    ctx.ellipse(0, 10, 12, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#2d9c7f';
    ctx.beginPath();
    ctx.arc(0, 0, p.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#fff5d6';
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = '#ffe07d';
    ctx.beginPath();
    ctx.arc(0, -1, 4.5, 0, Math.PI * 2);
    ctx.fill();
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

  function render() {
    drawBackground();
    drawPeriscopeBeam();
    drawMarimbaStrip();
    drawStartAndExit();
    drawPrisms();
    drawSentries();
    drawPillars();
    drawPlayer();
    drawEffects();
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
