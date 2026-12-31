(() => {
  'use strict';

  // ---------- Audio Engine (Procedural Marimba & Prism Chimes) ----------
  const PENTATONIC = [
    261.63, // C4
    293.66, // D4
    329.63, // E4
    392.00, // G4
    440.00, // A4
    523.25, // C5
    587.33, // D5
    659.25, // E5
    783.99, // G5
    880.00  // A5
  ];

  class SoundEngine {
    constructor() {
      this.ctx = null;
      this.muted = false;
      this.lastKeySound = 0;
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

    playMarimba(noteIndex, gainScale = 1, pitchShift = 1) {
      if (this.muted || !this.ctx) return;
      const now = this.ctx.currentTime;
      const freq = PENTATONIC[noteIndex % PENTATONIC.length] * pitchShift;

      // Fundamental warm sine
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);

      const vol = Math.min(0.22, 0.14 * gainScale);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(vol, now + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.55);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.6);

      // Characteristic marimba 4th harmonic mallet overtone
      const over = this.ctx.createOscillator();
      const overGain = this.ctx.createGain();
      over.type = 'triangle';
      over.frequency.setValueAtTime(freq * 4, now);
      overGain.gain.setValueAtTime(0.001, now);
      overGain.gain.exponentialRampToValueAtTime(vol * 0.28, now + 0.003);
      overGain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);

      over.connect(overGain);
      overGain.connect(this.ctx.destination);
      over.start(now);
      over.stop(now + 0.11);
    }

    playPrismChime(tier = 0) {
      if (this.muted || !this.ctx) return;
      const now = this.ctx.currentTime;
      const freq = 660 * Math.pow(1.12, tier % 6);
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(0.06, now + 0.006);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.32);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.35);
    }

    playBell() {
      if (this.muted || !this.ctx) return;
      const now = this.ctx.currentTime;
      [523.25, 659.25, 783.99].forEach((f, i) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, now + i * 0.04);
        gain.gain.setValueAtTime(0.001, now + i * 0.04);
        gain.gain.exponentialRampToValueAtTime(0.08, now + i * 0.04 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.04 + 0.9);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now + i * 0.04);
        osc.stop(now + i * 0.04 + 0.95);
      });
    }

    playBuild() {
      if (this.muted || !this.ctx) return;
      this.playMarimba(4, 0.8, 1.25);
      setTimeout(() => this.playMarimba(7, 0.7, 1.25), 55);
    }

    playUpgrade() {
      if (this.muted || !this.ctx) return;
      [0, 2, 4, 5, 7].forEach((idx, i) => {
        setTimeout(() => this.playMarimba(idx, 1.0, 1), i * 75);
      });
    }

    playPulse() {
      if (this.muted || !this.ctx) return;
      [0, 3, 5].forEach((idx, i) => {
        setTimeout(() => this.playMarimba(idx, 1.1, 1), i * 40);
      });
    }
  }

  // ---------- Venue Definitions ----------
  const VENUES = [
    {
      name: 'Terrace Court',
      roman: 'I',
      keyCount: 6,
      skyTop: '#3c2921',
      skyMid: '#7d4c35',
      stageTop: '#e7cfa8',
      stageBot: '#c79b6f',
      terrace: '#b56747',
      terraceShade: '#8c482f',
      accent: '#f2cb72',
      bonusMult: 1.0,
      upgradeCost: { notes: 70, harmony: 2, timber: 3 }
    },
    {
      name: 'Cypress Bowl',
      roman: 'II',
      keyCount: 7,
      skyTop: '#23322e',
      skyMid: '#4c7163',
      stageTop: '#e9dfc2',
      stageBot: '#c4af84',
      terrace: '#886145',
      terraceShade: '#624430',
      accent: '#7ee6c9',
      bonusMult: 1.45,
      upgradeCost: { notes: 150, harmony: 5, timber: 7 }
    },
    {
      name: 'Sunken Odeon',
      roman: 'III',
      keyCount: 8,
      skyTop: '#1f293c',
      skyMid: '#475a7d',
      stageTop: '#dfd9cc',
      stageBot: '#b3a594',
      terrace: '#7b5856',
      terraceShade: '#563b3c',
      accent: '#8cd4ff',
      bonusMult: 2.0,
      upgradeCost: { notes: 280, harmony: 10, timber: 12 }
    },
    {
      name: 'Solar Citadel',
      roman: 'IV',
      keyCount: 10,
      skyTop: '#3c231c',
      skyMid: '#a95d32',
      stageTop: '#f6e1b2',
      stageBot: '#d6a45b',
      terrace: '#c46c3b',
      terraceShade: '#8e4522',
      accent: '#ffe07d',
      bonusMult: 2.8,
      upgradeCost: null
    }
  ];

  // Beam colors by tuner tier
  const BEAM_TIERS = [
    { color: '#ffd166', glow: 'rgba(255, 209, 102, 0.45)', name: 'Amber' },
    { color: '#ff8d6b', glow: 'rgba(255, 141, 107, 0.5)', name: 'Coral' },
    { color: '#67e0bd', glow: 'rgba(103, 224, 189, 0.5)', name: 'Jade' },
    { color: '#78c9ff', glow: 'rgba(120, 201, 255, 0.55)', name: 'Azure' }
  ];

  const COSTS = {
    prism: { notes: 15, harmony: 0, timber: 0 },
    splitter: { notes: 35, harmony: 1, timber: 0 },
    bell: { notes: 45, harmony: 0, timber: 0 },
    tuner: { notes: 30, harmony: 0, timber: 2 }
  };

  // ---------- Audience Requests ----------
  const REQUEST_POOL = [
    { id: 'bounce_hit', text: 'Hit 3 keys with a bounced beam', goal: 3, reward: { notes: 25, harmony: 1, timber: 1 } },
    { id: 'place_prism', text: 'Place 2 Prism or Split stalks', goal: 2, reward: { notes: 20, harmony: 1, timber: 2 } },
    { id: 'pulse_use', text: 'Trigger 2 Resonance Pulses (Space)', goal: 2, reward: { notes: 22, harmony: 1, timber: 1 } },
    { id: 'combo_chain', text: 'Strike 2+ keys in one beam pass', goal: 4, reward: { notes: 30, harmony: 2, timber: 1 } },
    { id: 'bell_charge', text: 'Harvest 2 Resonator Bell bursts', goal: 2, reward: { notes: 35, harmony: 2, timber: 2 } },
    { id: 'bass_hits', text: 'Collect 4 Timber from bass keys', goal: 4, reward: { notes: 28, harmony: 1, timber: 2 } }
  ];

  // ---------- DOM Refs ----------
  const canvas = document.getElementById('gameCanvas');
  const ctx = canvas.getContext('2d');
  const hudTop = document.getElementById('hud-top');
  const buildDock = document.getElementById('build-dock');
  const titleOverlay = document.getElementById('title-overlay');
  const helpOverlay = document.getElementById('help-overlay');
  const toastEl = document.getElementById('toast');

  const resNotesEl = document.getElementById('res-notes');
  const resTimberEl = document.getElementById('res-timber');
  const resHarmonyEl = document.getElementById('res-harmony');
  const questTextEl = document.getElementById('quest-text');
  const questProgressEl = document.getElementById('quest-progress');
  const venueTierEl = document.getElementById('venue-tier');
  const venueNameEl = document.getElementById('venue-name');
  const upgradeCostEl = document.getElementById('upgrade-cost');
  const upgradeBtn = document.getElementById('btn-upgrade');
  const muteBtn = document.getElementById('btn-mute');
  const dockButtons = Array.from(document.querySelectorAll('.dock-btn[data-tool]'));

  // ---------- Game State ----------
  const sound = new SoundEngine();
  let width = 1280;
  let height = 720;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);

  const state = {
    started: false,
    paused: false,
    time: 0,
    venueIndex: 0,
    notes: 40,
    timber: 2,
    harmony: 1,
    tool: 'aim',
    aimAngle: -Math.PI / 2,
    targetAimAngle: -Math.PI / 2,
    mouseX: 640,
    mouseY: 320,
    mouseInCanvas: false,
    pulseCharge: 1, // 0..1
    pulseFlash: 0,
    keysDown: { left: false, right: false },
    stalks: [],
    marimbaKeys: [],
    particles: [],
    popups: [],
    rings: [],
    motes: [],
    beamSegments: [],
    hitKeyIdsThisFrame: new Set(),
    hoveredStalkId: null,
    nextId: 1,
    questIndex: 0,
    questProgress: 0,
    toastTimer: 0
  };

  // ---------- Geometry Helpers ----------
  function getPeriscopePos() {
    return { x: width * 0.5, y: height - 106 };
  }

  function buildMarimbaKeys() {
    const venue = VENUES[state.venueIndex];
    const count = venue.keyCount;
    const cx = width * 0.5;
    const cy = height * 0.42;
    const rx = Math.min(width * 0.42, 470);
    const ry = Math.min(height * 0.30, 210);
    const startAng = Math.PI * 1.12;
    const endAng = Math.PI * 1.88;

    state.marimbaKeys = [];
    for (let i = 0; i < count; i++) {
      const t = count === 1 ? 0.5 : i / (count - 1);
      const ang = startAng + (endAng - startAng) * t;
      const x = cx + Math.cos(ang) * rx;
      const y = cy + Math.sin(ang) * ry;
      // Tangent facing inward toward amphitheater center
      const rot = ang + Math.PI * 0.5;
      const isBass = i < Math.ceil(count * 0.34);
      const len = isBass ? 62 : 48 - (i / count) * 10;
      const thick = isBass ? 22 : 18;
      state.marimbaKeys.push({
        id: i,
        x, y, rot, len, thick,
        noteIndex: i,
        isBass,
        energy: 0,
        cooldown: 0,
        color: isBass ? '#7c3827' : (i % 2 === 0 ? '#9c4c2f' : '#b25e38'),
        glowColor: isBass ? '#f2a65a' : '#f7d27c'
      });
    }
  }

  function seedStarterStalks() {
    if (state.stalks.length > 0) return;
    const cx = width * 0.5;
    const cy = height * 0.55;
    state.stalks.push(
      {
        id: state.nextId++,
        type: 'prism',
        x: cx - 150,
        y: cy - 30,
        angle: -Math.PI * 0.72,
        charge: 0,
        cooldown: 0,
        pulse: 0
      },
      {
        id: state.nextId++,
        type: 'prism',
        x: cx + 150,
        y: cy - 30,
        angle: -Math.PI * 0.28,
        charge: 0,
        cooldown: 0,
        pulse: 0
      }
    );
  }

  function seedMotes() {
    state.motes = [];
    for (let i = 0; i < 36; i++) {
      state.motes.push({
        x: Math.random() * width,
        y: Math.random() * height,
        r: 1 + Math.random() * 2.2,
        vx: (Math.random() - 0.5) * 12,
        vy: -5 - Math.random() * 10,
        alpha: 0.18 + Math.random() * 0.35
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
    buildMarimbaKeys();
    if (state.motes.length === 0) seedMotes();
  }

  // ---------- Resource & Quest Helpers ----------
  function canAfford(cost) {
    return (
      state.notes >= (cost.notes || 0) &&
      state.harmony >= (cost.harmony || 0) &&
      state.timber >= (cost.timber || 0)
    );
  }

  function spend(cost) {
    state.notes -= cost.notes || 0;
    state.harmony -= cost.harmony || 0;
    state.timber -= cost.timber || 0;
  }

  function addResources(notes = 0, harmony = 0, timber = 0, x, y) {
    state.notes += notes;
    state.harmony += harmony;
    state.timber += timber;

    if (x !== undefined && y !== undefined) {
      if (notes > 0) spawnPopup(x, y, `+${notes} ♪`, '#ffd166');
      if (timber > 0) spawnPopup(x, y - 18, `+${timber} ▬`, '#e69b6f');
      if (harmony > 0) spawnPopup(x, y - 34, `+${harmony} ✦`, '#67e0bd');
    }
    if (timber > 0) advanceQuest('bass_hits', timber);
    updateHUD();
  }

  function advanceQuest(type, amount = 1) {
    const q = REQUEST_POOL[state.questIndex % REQUEST_POOL.length];
    if (q.id !== type) return;
    state.questProgress = Math.min(q.goal, state.questProgress + amount);
    if (state.questProgress >= q.goal) {
      sound.playBell();
      addResources(q.reward.notes, q.reward.harmony, q.reward.timber, width * 0.5, height * 0.24);
      showToast(`Request Complete! +${q.reward.notes} ♪  +${q.reward.harmony} ✦  +${q.reward.timber} ▬`);
      // Confetti shimmer burst
      for (let i = 0; i < 24; i++) {
        const ang = (Math.PI * 2 * i) / 24 + Math.random() * 0.2;
        const spd = 80 + Math.random() * 140;
        state.particles.push({
          x: width * 0.5,
          y: height * 0.25,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 30,
          life: 1.0,
          size: 3 + Math.random() * 3,
          color: i % 2 === 0 ? '#ffd166' : '#67e0bd'
        });
      }
      state.questIndex++;
      state.questProgress = 0;
    }
    updateHUD();
  }

  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.remove('hidden');
    state.toastTimer = 2.6;
  }

  function spawnPopup(x, y, text, color) {
    state.popups.push({ x, y, text, color, life: 1.0, vy: -34 });
  }

  function spawnRing(x, y, color, maxR = 46) {
    state.rings.push({ x, y, r: 8, maxR, color, life: 1.0 });
  }

  function updateHUD() {
    resNotesEl.textContent = Math.floor(state.notes);
    resTimberEl.textContent = Math.floor(state.timber);
    resHarmonyEl.textContent = Math.floor(state.harmony);

    const venue = VENUES[state.venueIndex];
    venueTierEl.textContent = venue.roman;
    venueNameEl.textContent = venue.name;

    const q = REQUEST_POOL[state.questIndex % REQUEST_POOL.length];
    questTextEl.textContent = q.text;
    questProgressEl.textContent = `${state.questProgress}/${q.goal}`;

    dockButtons.forEach(btn => {
      const tool = btn.dataset.tool;
      btn.classList.toggle('active', state.tool === tool);
      if (COSTS[tool]) {
        btn.classList.toggle('cant-afford', !canAfford(COSTS[tool]));
      }
    });

    if (venue.upgradeCost) {
      upgradeCostEl.textContent = `${venue.upgradeCost.notes} ♪ · ${venue.upgradeCost.harmony} ✦ · ${venue.upgradeCost.timber} ▬`;
      upgradeBtn.classList.toggle('cant-afford', !canAfford(venue.upgradeCost));
      upgradeBtn.disabled = false;
    } else {
      upgradeCostEl.textContent = 'Max Stage';
      upgradeBtn.classList.add('cant-afford');
      upgradeBtn.disabled = true;
    }
  }

  // ---------- Ray Tracing ----------
  function rayCircleHit(ox, oy, dx, dy, cx, cy, r) {
    const fx = ox - cx;
    const fy = oy - cy;
    const b = 2 * (fx * dx + fy * dy);
    const c = fx * fx + fy * fy - r * r;
    let disc = b * b - 4 * c;
    if (disc < 0) return null;
    disc = Math.sqrt(disc);
    const t1 = (-b - disc) * 0.5;
    if (t1 > 6) return t1;
    return null;
  }

  function raySegmentDist(ox, oy, dx, dy, maxDist, x1, y1, x2, y2) {
    const vx = x2 - x1;
    const vy = y2 - y1;
    const denom = dx * vy - dy * vx;
    if (Math.abs(denom) < 1e-6) return null;
    const t = ((x1 - ox) * vy - (y1 - oy) * vx) / denom;
    const u = ((x1 - ox) * dy - (y1 - oy) * dx) / denom;
    if (t > 4 && t <= maxDist && u >= 0 && u <= 1) return t;
    return null;
  }

  function getTunerTierNear(x, y) {
    let tier = 0;
    for (const s of state.stalks) {
      if (s.type === 'tuner') {
        const d = Math.hypot(s.x - x, s.y - y);
        if (d < 130) tier++;
      }
    }
    return Math.min(tier, BEAM_TIERS.length - 1);
  }

  function traceBeams(dt) {
    state.beamSegments = [];
    state.hitKeyIdsThisFrame.clear();

    const origin = getPeriscopePos();
    const queue = [{
      ox: origin.x + Math.cos(state.aimAngle) * 28,
      oy: origin.y + Math.sin(state.aimAngle) * 28,
      angle: state.aimAngle,
      bounces: 0,
      tier: 0,
      ignoreStalkId: null
    }];

    const maxBounces = 5;
    const maxLen = Math.max(width, height) * 1.1;
    const uniqueKeysThisPass = new Set();

    while (queue.length > 0 && state.beamSegments.length < 28) {
      const ray = queue.shift();
      const dx = Math.cos(ray.angle);
      const dy = Math.sin(ray.angle);

      let closestT = maxLen;
      let hitStalk = null;
      let hitKey = null;

      // Check stalks
      for (const s of state.stalks) {
        if (s.id === ray.ignoreStalkId) continue;
        const radius = s.type === 'bell' ? 24 : 22;
        const t = rayCircleHit(ray.ox, ray.oy, dx, dy, s.x, s.y, radius);
        if (t !== null && t < closestT) {
          closestT = t;
          hitStalk = s;
          hitKey = null;
        }
      }

      // Check marimba keys (line segments along center)
      for (const k of state.marimbaKeys) {
        const hx = Math.cos(k.rot) * (k.len * 0.5);
        const hy = Math.sin(k.rot) * (k.len * 0.5);
        const t = raySegmentDist(ray.ox, ray.oy, dx, dy, closestT, k.x - hx, k.y - hy, k.x + hx, k.y + hy);
        if (t !== null && t < closestT) {
          closestT = t;
          hitKey = k;
          hitStalk = null;
        }
      }

      const ex = ray.ox + dx * closestT;
      const ey = ray.oy + dy * closestT;
      state.beamSegments.push({
        x1: ray.ox,
        y1: ray.oy,
        x2: ex,
        y2: ey,
        tier: ray.tier,
        bounces: ray.bounces
      });

      if (hitStalk && ray.bounces < maxBounces) {
        const nearTier = Math.max(ray.tier, getTunerTierNear(hitStalk.x, hitStalk.y));
        hitStalk.pulse = Math.min(1, hitStalk.pulse + dt * 6);

        if (hitStalk.type === 'prism') {
          if (hitStalk.cooldown <= 0) {
            hitStalk.cooldown = 0.55;
            sound.playPrismChime(nearTier);
            spawnRing(hitStalk.x, hitStalk.y, BEAM_TIERS[nearTier].color, 34);
            const noteBonus = Math.round((1 + nearTier) * VENUES[state.venueIndex].bonusMult);
            addResources(noteBonus, 0, 0);
          }
          queue.push({
            ox: hitStalk.x,
            oy: hitStalk.y,
            angle: hitStalk.angle,
            bounces: ray.bounces + 1,
            tier: nearTier,
            ignoreStalkId: hitStalk.id
          });
        } else if (hitStalk.type === 'splitter') {
          if (hitStalk.cooldown <= 0) {
            hitStalk.cooldown = 0.55;
            sound.playPrismChime(nearTier + 2);
            spawnRing(hitStalk.x, hitStalk.y, BEAM_TIERS[nearTier].color, 38);
            addResources(Math.round((2 + nearTier) * VENUES[state.venueIndex].bonusMult), 0, 0);
          }
          const spread = 0.56;
          queue.push({
            ox: hitStalk.x,
            oy: hitStalk.y,
            angle: hitStalk.angle - spread,
            bounces: ray.bounces + 1,
            tier: nearTier,
            ignoreStalkId: hitStalk.id
          });
          queue.push({
            ox: hitStalk.x,
            oy: hitStalk.y,
            angle: hitStalk.angle + spread,
            bounces: ray.bounces + 1,
            tier: nearTier,
            ignoreStalkId: hitStalk.id
          });
        } else if (hitStalk.type === 'bell') {
          hitStalk.charge += dt * (0.48 + nearTier * 0.14);
          if (hitStalk.charge >= 1) {
            hitStalk.charge = 0;
            sound.playBell();
            spawnRing(hitStalk.x, hitStalk.y, '#67e0bd', 92);
            const venueMult = VENUES[state.venueIndex].bonusMult;
            addResources(Math.round(8 * venueMult), 1, 0, hitStalk.x, hitStalk.y - 16);
            advanceQuest('bell_charge', 1);
            // Gently trigger nearby keys
            for (const k of state.marimbaKeys) {
              if (Math.hypot(k.x - hitStalk.x, k.y - hitStalk.y) < 165) {
                triggerMarimbaKey(k, nearTier, ray.bounces + 1, false);
              }
            }
          }
        } else if (hitStalk.type === 'tuner') {
          // Tuner passes beam forward while elevating tier
          queue.push({
            ox: hitStalk.x,
            oy: hitStalk.y,
            angle: ray.angle,
            bounces: ray.bounces + 1,
            tier: Math.min(ray.tier + 1, BEAM_TIERS.length - 1),
            ignoreStalkId: hitStalk.id
          });
        }
      } else if (hitKey) {
        const keyTier = Math.max(ray.tier, getTunerTierNear(hitKey.x, hitKey.y));
        state.hitKeyIdsThisFrame.add(hitKey.id);
        uniqueKeysThisPass.add(hitKey.id);
        if (hitKey.cooldown <= 0) {
          triggerMarimbaKey(hitKey, keyTier, ray.bounces, true);
        }
      }
    }

    if (uniqueKeysThisPass.size >= 2 && Math.random() < dt * 2.5) {
      advanceQuest('combo_chain', 1);
    }
  }

  function triggerMarimbaKey(key, tier, bounces, countQuest) {
    key.energy = 1;
    key.cooldown = 0.28;
    const venue = VENUES[state.venueIndex];
    const mult = (1 + tier * 0.45 + bounces * 0.25) * venue.bonusMult;
    const noteGain = Math.max(1, Math.round((key.isBass ? 3 : 2) * mult));
    const timberGain = key.isBass && Math.random() < 0.34 ? 1 : 0;
    const harmonyGain = bounces >= 2 && Math.random() < 0.22 ? 1 : 0;

    sound.playMarimba(key.noteIndex, 0.9 + tier * 0.1, 1 + tier * 0.04);
    spawnRing(key.x, key.y, BEAM_TIERS[tier].color, 44);
    addResources(noteGain, harmonyGain, timberGain, key.x, key.y - 12);

    if (countQuest && bounces >= 1) {
      advanceQuest('bounce_hit', 1);
    }
  }

  function triggerResonancePulse() {
    if (!state.started || state.pulseCharge < 1) return;
    state.pulseCharge = 0;
    state.pulseFlash = 1;
    sound.playPulse();

    const origin = getPeriscopePos();
    spawnRing(origin.x, origin.y, '#ffe07d', 150);

    let hits = 0;
    for (const k of state.marimbaKeys) {
      if (state.hitKeyIdsThisFrame.has(k.id)) {
        triggerMarimbaKey(k, Math.min(2, getTunerTierNear(k.x, k.y) + 1), 2, false);
        hits++;
      }
    }
    if (hits === 0) {
      // Gentle radial wave across closest key
      addResources(Math.round(3 * VENUES[state.venueIndex].bonusMult), 0, 0, origin.x, origin.y - 40);
    }
    advanceQuest('pulse_use', 1);
    updateHUD();
  }

  // ---------- Input ----------
  function getStalkAt(x, y) {
    for (let i = state.stalks.length - 1; i >= 0; i--) {
      const s = state.stalks[i];
      if (Math.hypot(s.x - x, s.y - y) < 28) return s;
    }
    return null;
  }

  function canPlaceAt(x, y) {
    if (y < 90 || y > height - 120) return false;
    const peri = getPeriscopePos();
    if (Math.hypot(x - peri.x, y - peri.y) < 76) return false;
    if (getStalkAt(x, y)) return false;
    for (const k of state.marimbaKeys) {
      if (Math.hypot(x - k.x, y - k.y) < 42) return false;
    }
    return true;
  }

  canvas.addEventListener('pointermove', e => {
    const rect = canvas.getBoundingClientRect();
    state.mouseX = e.clientX - rect.left;
    state.mouseY = e.clientY - rect.top;
    state.mouseInCanvas = true;

    const hovered = getStalkAt(state.mouseX, state.mouseY);
    state.hoveredStalkId = hovered ? hovered.id : null;

    if (state.started && !state.paused && state.tool === 'aim') {
      const peri = getPeriscopePos();
      const ang = Math.atan2(state.mouseY - peri.y, state.mouseX - peri.x);
      // Clamp to upper semicircle
      state.targetAimAngle = Math.max(-Math.PI + 0.12, Math.min(-0.12, ang));
    }
  });

  canvas.addEventListener('pointerdown', e => {
    if (!state.started || state.paused) return;
    sound.unlock();
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    // Right click refunds
    if (e.button === 2) {
      const s = getStalkAt(x, y);
      if (s) {
        const c = COSTS[s.type];
        addResources(
          Math.floor((c.notes || 0) * 0.7),
          Math.floor((c.harmony || 0) * 0.7),
          Math.floor((c.timber || 0) * 0.7),
          s.x, s.y
        );
        state.stalks = state.stalks.filter(st => st.id !== s.id);
        spawnRing(s.x, s.y, '#ff9a76', 38);
        showToast('Instrument refunded (70%)');
        updateHUD();
      }
      return;
    }

    if (state.tool === 'aim') {
      const s = getStalkAt(x, y);
      if (s && (s.type === 'prism' || s.type === 'splitter')) {
        s.angle += Math.PI / 6; // rotate 30 degrees
        s.pulse = 1;
        sound.playPrismChime(2);
        spawnRing(s.x, s.y, '#ffe07d', 30);
      } else {
        triggerResonancePulse();
      }
      return;
    }

    // Build tool selected
    const cost = COSTS[state.tool];
    if (!cost) return;
    if (!canAfford(cost)) {
      showToast('Need more resources for that instrument!');
      return;
    }
    if (!canPlaceAt(x, y)) {
      showToast('Place on an open spot on the amphitheater floor.');
      return;
    }

    spend(cost);
    const peri = getPeriscopePos();
    const defaultAngle = Math.atan2(height * 0.25 - y, width * 0.5 - x);
    state.stalks.push({
      id: state.nextId++,
      type: state.tool,
      x, y,
      angle: defaultAngle,
      charge: 0,
      cooldown: 0,
      pulse: 1
    });
    sound.playBuild();
    spawnRing(x, y, '#f2cb72', 44);
    if (state.tool === 'prism' || state.tool === 'splitter') {
      advanceQuest('place_prism', 1);
    }
    updateHUD();
  });

  canvas.addEventListener('contextmenu', e => e.preventDefault());

  window.addEventListener('keydown', e => {
    if (!state.started) return;
    if (e.code === 'ArrowLeft' || e.code === 'KeyA') state.keysDown.left = true;
    if (e.code === 'ArrowRight' || e.code === 'KeyD') state.keysDown.right = true;
    if (e.code === 'Space') {
      e.preventDefault();
      sound.unlock();
      triggerResonancePulse();
    }
    if (e.key === '1') setTool('aim');
    if (e.key === '2') setTool('prism');
    if (e.key === '3') setTool('splitter');
    if (e.key === '4') setTool('bell');
    if (e.key === '5') setTool('tuner');
  });

  window.addEventListener('keyup', e => {
    if (e.code === 'ArrowLeft' || e.code === 'KeyA') state.keysDown.left = false;
    if (e.code === 'ArrowRight' || e.code === 'KeyD') state.keysDown.right = false;
  });

  function setTool(tool) {
    state.tool = tool;
    updateHUD();
  }

  dockButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      sound.unlock();
      setTool(btn.dataset.tool);
    });
  });

  upgradeBtn.addEventListener('click', () => {
    sound.unlock();
    const venue = VENUES[state.venueIndex];
    if (!venue.upgradeCost || !canAfford(venue.upgradeCost)) {
      showToast('Gather more resources to expand the amphitheater.');
      return;
    }
    spend(venue.upgradeCost);
    state.venueIndex++;
    buildMarimbaKeys();
    sound.playUpgrade();
    showToast(`Welcome to ${VENUES[state.venueIndex].name}!`);
    for (let i = 0; i < 32; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 70 + Math.random() * 190;
      state.particles.push({
        x: width * 0.5,
        y: height * 0.45,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        life: 1.2,
        size: 3 + Math.random() * 3.5,
        color: VENUES[state.venueIndex].accent
      });
    }
    updateHUD();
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

  document.getElementById('btn-play').addEventListener('click', () => {
    sound.unlock();
    state.started = true;
    titleOverlay.classList.add('hidden');
    hudTop.classList.remove('hidden');
    buildDock.classList.remove('hidden');
    seedStarterStalks();
    sound.playUpgrade();
    updateHUD();
  });

  // ---------- Simulation Update ----------
  function update(dt) {
    state.time += dt;

    if (state.toastTimer > 0) {
      state.toastTimer -= dt;
      if (state.toastTimer <= 0) toastEl.classList.add('hidden');
    }

    // Smooth periscope aiming
    if (state.keysDown.left) state.targetAimAngle = Math.max(-Math.PI + 0.12, state.targetAimAngle - dt * 1.45);
    if (state.keysDown.right) state.targetAimAngle = Math.min(-0.12, state.targetAimAngle + dt * 1.45);
    state.aimAngle += (state.targetAimAngle - state.aimAngle) * Math.min(1, dt * 12);

    // Pulse recharge
    if (state.started && !state.paused) {
      state.pulseCharge = Math.min(1, state.pulseCharge + dt * 0.24);
    }
    state.pulseFlash = Math.max(0, state.pulseFlash - dt * 2.5);

    // Decay stalk & key timers
    for (const s of state.stalks) {
      s.cooldown = Math.max(0, s.cooldown - dt);
      s.pulse = Math.max(0, s.pulse - dt * 2.2);
    }
    for (const k of state.marimbaKeys) {
      k.cooldown = Math.max(0, k.cooldown - dt);
      k.energy = Math.max(0, k.energy - dt * 2.6);
    }

    // Motes drift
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
      r.life -= dt * 1.8;
      r.r += (r.maxR - r.r) * Math.min(1, dt * 7);
      if (r.life <= 0) state.rings.splice(i, 1);
    }

    // Particles
    for (let i = state.particles.length - 1; i >= 0; i--) {
      const p = state.particles[i];
      p.life -= dt * 0.9;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 120 * dt;
      if (p.life <= 0) state.particles.splice(i, 1);
    }

    // Popups
    for (let i = state.popups.length - 1; i >= 0; i--) {
      const pop = state.popups[i];
      pop.life -= dt * 1.05;
      pop.y += pop.vy * dt;
      if (pop.life <= 0) state.popups.splice(i, 1);
    }

    if (state.started && !state.paused) {
      traceBeams(dt);
    }
  }

  // ---------- Rendering ----------
  function drawAmphitheater() {
    const venue = VENUES[state.venueIndex];

    // Sky / backdrop gradient
    const bgGrad = ctx.createLinearGradient(0, 0, 0, height);
    bgGrad.addColorStop(0, venue.skyTop);
    bgGrad.addColorStop(0.42, venue.skyMid);
    bgGrad.addColorStop(1, '#261812');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, width, height);

    const cx = width * 0.5;
    const cy = height * 0.44;

    // Stepped stone seating terraces (top arcs)
    for (let i = 4; i >= 1; i--) {
      const rx = Math.min(width * 0.54, 590) + i * 38;
      const ry = Math.min(height * 0.36, 250) + i * 28;
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, 0, Math.PI, Math.PI * 2);
      ctx.fillStyle = i % 2 === 0 ? venue.terrace : venue.terraceShade;
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = 'rgba(255, 240, 210, 0.12)';
      ctx.stroke();
    }

    // Sunlit stage floor
    const stageGrad = ctx.createRadialGradient(cx, cy + 40, 30, cx, cy + 60, Math.min(width * 0.55, 620));
    stageGrad.addColorStop(0, venue.stageTop);
    stageGrad.addColorStop(1, venue.stageBot);
    ctx.beginPath();
    ctx.ellipse(cx, cy + 80, Math.min(width * 0.48, 540), Math.min(height * 0.46, 330), 0, 0, Math.PI * 2);
    ctx.fillStyle = stageGrad;
    ctx.fill();

    // Subtle concentric acoustic rings inlaid on the stage
    ctx.strokeStyle = 'rgba(92, 55, 32, 0.14)';
    ctx.lineWidth = 2;
    for (let r = 1; r <= 3; r++) {
      ctx.beginPath();
      ctx.ellipse(cx, cy + 60, r * Math.min(width * 0.13, 145), r * Math.min(height * 0.11, 80), 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Ambient sunlit diagonal shafts
    ctx.save();
    ctx.globalAlpha = 0.08;
    ctx.fillStyle = '#ffe9b3';
    for (let i = 0; i < 3; i++) {
      const sx = width * (0.18 + i * 0.28) + Math.sin(state.time * 0.2 + i) * 14;
      ctx.beginPath();
      ctx.moveTo(sx, 0);
      ctx.lineTo(sx + 110, 0);
      ctx.lineTo(sx - 60, height);
      ctx.lineTo(sx - 190, height);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  function drawMarimbaKeys() {
    for (const k of state.marimbaKeys) {
      ctx.save();
      ctx.translate(k.x, k.y);
      ctx.rotate(k.rot);

      // Soft drop shadow
      ctx.fillStyle = 'rgba(30, 16, 10, 0.34)';
      roundRect(ctx, -k.len * 0.5 + 3, -k.thick * 0.5 + 6, k.len, k.thick, 7);
      ctx.fill();

      // Glow when struck
      if (k.energy > 0.02) {
        ctx.shadowColor = k.glowColor;
        ctx.shadowBlur = 18 * k.energy;
      }

      // Rosewood bar
      const lift = k.energy * 3;
      ctx.fillStyle = k.energy > 0.25 ? k.glowColor : k.color;
      roundRect(ctx, -k.len * 0.5, -k.thick * 0.5 - lift, k.len, k.thick, 7);
      ctx.fill();
      ctx.shadowBlur = 0;

      // Brass pinning rivets
      ctx.fillStyle = '#f2cb72';
      ctx.beginPath();
      ctx.arc(-k.len * 0.3, -lift, 2.4, 0, Math.PI * 2);
      ctx.arc(k.len * 0.3, -lift, 2.4, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }
  }

  function drawStalks() {
    for (const s of state.stalks) {
      const isHovered = s.id === state.hoveredStalkId;
      ctx.save();
      ctx.translate(s.x, s.y);

      // Tuner range aura
      if (s.type === 'tuner') {
        ctx.beginPath();
        ctx.arc(0, 0, 130, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(103, 224, 189, 0.22)';
        ctx.setLineDash([6, 6]);
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.setLineDash([]);
      }

      // Base shadow
      ctx.fillStyle = 'rgba(28, 15, 8, 0.32)';
      ctx.beginPath();
      ctx.ellipse(0, 12, 18, 9, 0, 0, Math.PI * 2);
      ctx.fill();

      // Brass pedestal
      ctx.fillStyle = isHovered ? '#ffe08d' : '#c9943b';
      ctx.beginPath();
      ctx.arc(0, 0, 18 + s.pulse * 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#4a2c17';
      ctx.stroke();

      if (s.type === 'prism' || s.type === 'splitter') {
        // Direction indicator arrow
        ctx.save();
        ctx.rotate(s.angle);
        ctx.fillStyle = s.type === 'prism' ? '#e9f7ff' : '#9cf3dc';
        ctx.beginPath();
        ctx.moveTo(16, 0);
        ctx.lineTo(-9, -11);
        ctx.lineTo(-4, 0);
        ctx.lineTo(-9, 11);
        ctx.closePath();
        ctx.fill();
        ctx.lineWidth = 1.5;
        ctx.strokeStyle = '#335c67';
        ctx.stroke();
        ctx.restore();
      } else if (s.type === 'bell') {
        // Charge arc
        ctx.beginPath();
        ctx.arc(0, 0, 23, -Math.PI * 0.5, -Math.PI * 0.5 + Math.PI * 2 * s.charge);
        ctx.strokeStyle = '#67e0bd';
        ctx.lineWidth = 4;
        ctx.stroke();

        ctx.fillStyle = '#d9fff3';
        ctx.beginPath();
        ctx.arc(0, 0, 10, 0, Math.PI * 2);
        ctx.fill();
      } else if (s.type === 'tuner') {
        ctx.fillStyle = '#2c5f55';
        ctx.beginPath();
        ctx.arc(0, 0, 11, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#7ee6c9';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(0, 0, 6, 0, Math.PI * 2);
        ctx.stroke();
      }

      ctx.restore();
    }
  }

  function drawBeams() {
    if (!state.started) return;
    ctx.save();
    ctx.lineCap = 'round';
    for (const seg of state.beamSegments) {
      const style = BEAM_TIERS[seg.tier] || BEAM_TIERS[0];
      // Outer soft glow
      ctx.strokeStyle = style.glow;
      ctx.lineWidth = 11 + state.pulseFlash * 10;
      ctx.beginPath();
      ctx.moveTo(seg.x1, seg.y1);
      ctx.lineTo(seg.x2, seg.y2);
      ctx.stroke();

      // Core bright beam
      ctx.strokeStyle = style.color;
      ctx.lineWidth = 3.5 + state.pulseFlash * 4;
      ctx.beginPath();
      ctx.moveTo(seg.x1, seg.y1);
      ctx.lineTo(seg.x2, seg.y2);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawPeriscope() {
    const p = getPeriscopePos();
    ctx.save();
    ctx.translate(p.x, p.y);

    // Resonance pulse ring around hub
    ctx.beginPath();
    ctx.arc(0, 0, 38, -Math.PI * 0.5, -Math.PI * 0.5 + Math.PI * 2 * state.pulseCharge);
    ctx.strokeStyle = state.pulseCharge >= 1 ? '#ffe07d' : 'rgba(242, 203, 114, 0.35)';
    ctx.lineWidth = 4;
    ctx.stroke();

    // Base plinth
    ctx.fillStyle = '#4a2f1e';
    ctx.beginPath();
    ctx.arc(0, 0, 31, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#d9a441';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Rotating periscope barrel
    ctx.rotate(state.aimAngle);
    ctx.fillStyle = '#e3b24e';
    roundRect(ctx, -6, -12, 38, 24, 8);
    ctx.fill();
    ctx.strokeStyle = '#4a2f1e';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Glowing lens tip
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath();
    ctx.arc(28, 0, 8, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  function drawGhostPreview() {
    if (!state.started || state.tool === 'aim' || !state.mouseInCanvas) return;
    const valid = canPlaceAt(state.mouseX, state.mouseY) && canAfford(COSTS[state.tool]);
    ctx.save();
    ctx.translate(state.mouseX, state.mouseY);
    ctx.globalAlpha = 0.6;
    ctx.fillStyle = valid ? '#67e0bd' : '#ff7b7b';
    ctx.beginPath();
    ctx.arc(0, 0, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 2;
    ctx.setLineDash([4, 4]);
    ctx.stroke();
    ctx.restore();
  }

  function drawEffects() {
    // Sunlit motes
    for (const m of state.motes) {
      ctx.fillStyle = `rgba(255, 241, 194, ${m.alpha})`;
      ctx.beginPath();
      ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Sound rings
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

    // Particles
    for (const p of state.particles) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Popups
    ctx.save();
    ctx.font = '700 14px system-ui, -apple-system, sans-serif';
    ctx.textAlign = 'center';
    for (const pop of state.popups) {
      ctx.globalAlpha = Math.max(0, pop.life);
      ctx.fillStyle = '#24160f';
      ctx.fillText(pop.text, pop.x + 1, pop.y + 1);
      ctx.fillStyle = pop.color;
      ctx.fillText(pop.text, pop.x, pop.y);
    }
    ctx.restore();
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
    drawAmphitheater();
    drawBeams();
    drawMarimbaKeys();
    drawStalks();
    drawPeriscope();
    drawGhostPreview();
    drawEffects();
  }

  // ---------- Main Loop ----------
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
  updateHUD();
  requestAnimationFrame(loop);
})();
