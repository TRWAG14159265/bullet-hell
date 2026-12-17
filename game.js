/* Bullet Hell Heroes — 5-Stage Danmaku Arcade with 6 Enemy Classes, 5 Unique Bosses, 3 Heroes & 8-Level Overdrive */
(() => {
  'use strict';

  const KEY_BEST = 'bullet_hell_best_v1';

  // Logical Portrait Stage (0.656 aspect ratio)
  const W = 420;
  const H = 640;
  const HITBOX_R = 3.6;
  const GRAZE_R = 23;
  const MAX_POWER = 8;

  // ---- 3 Distinct Heroes ----
  const HEROES = {
    valkyrie: {
      name: '紅蓮遊俠',
      color: '#fb7185',
      accent: '#fde047',
      skillIco: '💥',
      skillName: '星爆消彈',
      fireRate: 0.088
    },
    chrono: {
      name: '時光法師',
      color: '#c084fc',
      accent: '#38bdf8',
      skillIco: '⏳',
      skillName: '時間凍結',
      fireRate: 0.095
    },
    phantom: {
      name: '蒼藍劍影',
      color: '#38bdf8',
      accent: '#a5f3fc',
      skillIco: '✨',
      skillName: '幻影無敵',
      fireRate: 0.072
    }
  };

  // ---- 4 Calibrated Difficulty Tiers (Fixed Player HP, Scales Enemy & Boss Vitality!) ----
  const DIFFS = {
    easy:    { label: '輕鬆', hp: 4, skills: 3, spd: 0.62, dens: 0.56, enemyHp: 0.65, grazeGain: 6.5 },
    normal:  { label: '標準', hp: 4, skills: 3, spd: 0.82, dens: 0.82, enemyHp: 1.00, grazeGain: 5.0 },
    hard:    { label: '困難', hp: 4, skills: 3, spd: 1.00, dens: 1.08, enemyHp: 1.60, grazeGain: 4.5 },
    lunatic: { label: '瘋狂', hp: 4, skills: 3, spd: 1.18, dens: 1.38, enemyHp: 2.40, grazeGain: 4.2 }
  };

  // ---- 5 Distinct Stages (Unique Theme, Atmosphere, Waves & Boss!) ----
  const STAGES = [
    {
      title: '星雲前哨',
      bgTop: '#070a1a', bgBot: '#0e1330', starCol: '#cbd5e1', gridCol: 'rgba(56,189,248,0.06)',
      waves: ['scouts_v', 'bombers_mix', 'twin_spinners'],
      boss: {
        id: 'seraph', name: 'CRIMSON SERAPH', color: '#f43f5e', accent: '#fde047', phases: 3,
        spells: ['《雙生玫瑰螺旋》', '《曼陀羅綻放環》', '《極光星幕交錯》']
      }
    },
    {
      title: '時空裂隙',
      bgTop: '#0d071c', bgBot: '#1c0f38', starCol: '#e9d5ff', gridCol: 'rgba(192,132,252,0.08)',
      waves: ['snipers_flank', 'splitters_ring', 'carrier_escort'],
      boss: {
        id: 'valkyrie', name: 'CHRONO VALKYRIE', color: '#38bdf8', accent: '#c084fc', phases: 3,
        spells: ['《時鐘齒輪陣》', '《流星狙擊雨》', '《超新星漩渦》']
      }
    },
    {
      title: '熔岩星域',
      bgTop: '#18080a', bgBot: '#2e1010', starCol: '#fed7aa', gridCol: 'rgba(251,146,60,0.08)',
      waves: ['bomber_barrage', 'dual_carriers', 'elite_crossfire'],
      boss: {
        id: 'phoenix', name: 'SOLAR PHOENIX', color: '#fb923c', accent: '#fde047', phases: 3,
        spells: ['《鳳凰烈焰羽扇》', '《日冕爆裂環》', '《紅蓮業火渦》']
      }
    },
    {
      title: '翡翠星海',
      bgTop: '#051516', bgBot: '#0b2928', starCol: '#a7f3d0', gridCol: 'rgba(52,211,153,0.08)',
      waves: ['splitter_storm', 'sniper_ambush', 'triple_elites'],
      boss: {
        id: 'leviathan', name: 'EMERALD LEVIATHAN', color: '#34d399', accent: '#38bdf8', phases: 3,
        spells: ['《深海潮汐波》', '《翡翠菱晶網》', '《海嘯雙向渦》']
      }
    },
    {
      title: '虛空王座',
      bgTop: '#0a0714', bgBot: '#1d122e', starCol: '#fef08a', gridCol: 'rgba(253,224,71,0.08)',
      waves: ['combined_arms', 'carrier_splitters', 'royal_guard'],
      boss: {
        id: 'emperor', name: 'OMEGA EMPEROR', color: '#fde047', accent: '#f43f5e', phases: 4,
        spells: ['《星穹審判矩陣》', '《萬華鏡花瓣》', '《雙星狙擊陣》', '《終焉彈幕風暴》']
      }
    }
  ];

  // ---- DOM ----
  const canvas = document.getElementById('gameCanvas');
  const ctx = canvas.getContext('2d');
  const scoreVal = document.getElementById('scoreVal');
  const stageVal = document.getElementById('stageVal');
  const grazeVal = document.getElementById('grazeVal');
  const btnMenu = document.getElementById('btnMenu');
  const btnMusic = document.getElementById('btnMusic');
  const btnSfx = document.getElementById('btnSfx');

  const bossHud = document.getElementById('bossHud');
  const bossNameEl = document.getElementById('bossName');
  const bossPhasesEl = document.getElementById('bossPhases');
  const bossHpFill = document.getElementById('bossHpFill');
  const spellNameEl = document.getElementById('spellName');
  const stageToast = document.getElementById('stageToast');

  const playHud = document.getElementById('playHud');
  const hpHearts = document.getElementById('hpHearts');
  const energyFill = document.getElementById('energyFill');
  const pwrTag = document.getElementById('pwrTag');
  const btnSkill = document.getElementById('btnSkill');
  const skillIco = document.getElementById('skillIco');
  const skillName = document.getElementById('skillName');
  const skillCount = document.getElementById('skillCount');

  const menuOverlay = document.getElementById('menuOverlay');
  const heroPicker = document.getElementById('heroPicker');
  const diffPicker = document.getElementById('diffPicker');
  const btnStart = document.getElementById('btnStart');

  const overOverlay = document.getElementById('overOverlay');
  const overScore = document.getElementById('overScore');
  const overBest = document.getElementById('overBest');
  const overStage = document.getElementById('overStage');
  const overGraze = document.getElementById('overGraze');
  const btnRetry = document.getElementById('btnRetry');
  const btnBackMenu = document.getElementById('btnBackMenu');

  // ---- State ----
  let heroKey = 'valkyrie';
  let diffKey = 'normal';
  let running = false;
  let score = 0;
  let bestScore = Math.max(0, Number(localStorage.getItem(KEY_BEST) || 0));
  let stage = 1;
  let grazeCount = 0;

  let player = null;
  let boss = null;
  let enemies = [];
  let pBullets = [];
  let eBullets = [];
  let pickups = [];
  let particles = [];
  let waves = [];
  let toastTimer = 0;
  let shakeTime = 0;
  let timeSlowTimer = 0;
  let bgScroll = 0;
  let waveIdx = 0;     // 0, 1, 2 = stage waves; 3 = Boss
  let waveSpawned = 0;
  let spawnTimer = 0;

  // Parallax starfield
  const stars = Array.from({ length: 84 }, () => ({
    x: Math.random() * W,
    y: Math.random() * H,
    spd: 24 + Math.random() * 88,
    sz: 0.9 + Math.random() * 1.7,
    a: 0.2 + Math.random() * 0.55
  }));

  // Inputs
  const keys = new Set();
  let dragPointerId = null;
  let dragLastX = 0;
  let dragLastY = 0;
  let prevPadSkill = false;
  let prevPadStart = false;

  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
  function currentStageDef() { return STAGES[(stage - 1) % STAGES.length]; }
  function stageLoopMult() { return 1 + Math.floor((stage - 1) / STAGES.length) * 0.45; }

  function getActiveGamepad() {
    if (!navigator.getGamepads) return null;
    const pads = navigator.getGamepads();
    for (let i = 0; i < pads.length; i++) {
      if (pads[i] && pads[i].connected) return pads[i];
    }
    return null;
  }

  function rumblePad(ms, weak, strong) {
    const p = getActiveGamepad();
    if (p && p.vibrationActuator && typeof p.vibrationActuator.playEffect === 'function') {
      try {
        p.vibrationActuator.playEffect('dual-rumble', { startDelay: 0, duration: ms, weakMagnitude: weak, strongMagnitude: strong });
      } catch (_) {}
    }
  }

  function showToast(text, duration = 2.0, col = '#fde047') {
    stageToast.textContent = text;
    stageToast.style.color = col;
    stageToast.classList.remove('hidden');
    toastTimer = duration;
  }

  function syncHud() {
    scoreVal.textContent = score.toLocaleString();
    stageVal.textContent = String(stage);
    grazeVal.textContent = String(grazeCount);
    if (!player) return;

    hpHearts.textContent = player.hp > 0 ? '♥'.repeat(player.hp) : '—';
    energyFill.style.width = `${Math.min(100, player.energy).toFixed(0)}%`;
    pwrTag.textContent = player.power >= MAX_POWER ? '★ LV.8 MAX' : `PWR ${player.power}/${MAX_POWER}`;
    pwrTag.style.color = player.power >= MAX_POWER ? '#fde047' : '#67e8f9';
    skillCount.textContent = `×${player.skills}`;
    btnSkill.classList.toggle('empty', player.skills <= 0);
  }

  function syncBossHud() {
    if (!boss || !boss.alive) {
      bossHud.classList.add('hidden');
      return;
    }
    bossHud.classList.remove('hidden');
    const ex = stage > STAGES.length ? ` EX` : '';
    bossNameEl.textContent = `${boss.name}${ex}`;
    const remPhases = boss.totalPhases - boss.phase;
    bossPhasesEl.textContent = '★'.repeat(Math.max(1, remPhases));
    bossHpFill.style.width = `${clamp((boss.hp / boss.maxHp) * 100, 0, 100).toFixed(1)}%`;
    spellNameEl.textContent = boss.spells[boss.phase % boss.spells.length];
  }

  // ---- Start Run & Stage Progression ----
  function startRun() {
    if (window.HellAudio) {
      window.HellAudio.unlock();
      window.HellAudio.setBossMode(false);
      window.HellAudio.setPlaying(true);
    }
    const d = DIFFS[diffKey];
    const h = HEROES[heroKey];

    score = 0;
    stage = 1;
    grazeCount = 0;
    timeSlowTimer = 0;
    shakeTime = 0;
    enemies = [];
    pBullets = [];
    eBullets = [];
    pickups = [];
    particles = [];
    waves = [];
    boss = null;

    player = {
      x: W * 0.5,
      y: H - 105,
      hp: d.hp,
      maxHp: d.hp + 2,
      skills: d.skills,
      energy: 0,
      power: 1,
      invuln: 1.5,
      fireCd: 0,
      shotSeq: 0,
      phantomTimer: 0,
      tilt: 0
    };

    skillIco.textContent = h.skillIco;
    skillName.textContent = h.skillName;
    running = true;
    menuOverlay.classList.add('hidden');
    overOverlay.classList.add('hidden');
    playHud.classList.remove('hidden');
    beginStage(1);
    syncHud();
    syncBossHud();
  }

  function beginStage(stNum) {
    stage = stNum;
    waveIdx = 0;
    waveSpawned = 0;
    spawnTimer = 0.7;
    boss = null;
    const def = currentStageDef();
    if (window.HellAudio) window.HellAudio.setBossMode(false);
    syncBossHud();
    const exTag = stage > STAGES.length ? ' (EX)' : '';
    showToast(`STAGE ${stage} · ${def.title}${exTag}`, 2.1, '#67e8f9');
  }

  function spawnBoss() {
    const def = currentStageDef().boss;
    const d = DIFFS[diffKey];
    const phaseHp = Math.round((340 + stage * 155) * d.enemyHp * stageLoopMult());
    boss = {
      id: def.id,
      name: def.name,
      color: def.color,
      accent: def.accent,
      spells: def.spells,
      x: W * 0.5,
      y: -70,
      targetX: W * 0.5,
      targetY: 136,
      phase: 0,
      totalPhases: def.phases,
      hp: phaseHp,
      maxHp: phaseHp,
      alive: true,
      entering: true,
      t: 0,
      moveTimer: 2.0,
      fireTimer: 0.65,
      fireTimer2: 1.35,
      spin: 0,
      hitFlash: 0,
      aimLockTimer: 0,
      aimAngle: Math.PI * 0.5
    };
    if (window.HellAudio) window.HellAudio.setBossMode(true);
    showToast(`⚠️ BOSS · ${def.name}`, 2.2, '#fda4af');
    syncBossHud();
  }

  // ---- Particles & Bullet Helpers ----
  function burst(x, y, col, count, maxSpd = 180) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 35 + Math.random() * maxSpd;
      particles.push({
        x, y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        col: i % 3 === 0 ? '#ffffff' : col,
        sz: 2 + Math.random() * 3,
        life: 0.25 + Math.random() * 0.3,
        maxLife: 0.55
      });
    }
  }

  function addEnemyBullet(x, y, vx, vy, col, shape = 'orb', r = 4.6) {
    if (eBullets.length > 540) return;
    const d = DIFFS[diffKey];
    eBullets.push({
      x, y,
      vx: vx * d.spd,
      vy: vy * d.spd,
      col,
      shape,
      r,
      grazed: false
    });
  }

  function cancelBulletsInRadius(cx, cy, radius, toGems = true) {
    for (let i = eBullets.length - 1; i >= 0; i--) {
      const b = eBullets[i];
      if (Math.hypot(b.x - cx, b.y - cy) <= radius) {
        if (toGems) {
          pickups.push({
            x: b.x, y: b.y,
            vx: (Math.random() - 0.5) * 60,
            vy: -40 - Math.random() * 40,
            kind: 'star',
            homing: true
          });
        }
        eBullets.splice(i, 1);
      }
    }
  }

  // ---- Hero Auto-Fire (8-Level Escalating Overdrive Firepower!) ----
  function fireHeroWeapon() {
    const pwr = player.power;
    const h = HEROES[heroKey];
    const px = player.x, py = player.y - 14;
    const dmgBoost = 1 + (pwr - 1) * 0.14;
    player.shotSeq = (player.shotSeq || 0) + 1;

    if (heroKey === 'valkyrie') {
      const fanCounts = [3, 4, 5, 7, 9, 9, 11, 13];
      const count = fanCounts[Math.min(MAX_POWER - 1, pwr - 1)];
      const spread = pwr >= 7 ? 0.072 : 0.082;
      for (let i = 0; i < count; i++) {
        const ang = -Math.PI * 0.5 + (i - (count - 1) * 0.5) * spread;
        const isCenter = Math.abs(i - (count - 1) * 0.5) < 0.6;
        pBullets.push({
          x: px, y: py,
          vx: Math.cos(ang) * 790, vy: Math.sin(ang) * 790,
          dmg: 1.5 * dmgBoost,
          col: isCenter ? '#fde047' : (pwr >= 8 ? '#fb923c' : h.color),
          homing: false, pierce: 1,
          w: pwr >= 6 ? 5.2 : 4.5, len: pwr >= 6 ? 19 : 16
        });
      }
      if (pwr >= 6) {
        const spears = pwr === 6 ? [0] : pwr === 7 ? [-11, 11] : [-15, 0, 15];
        for (const ox of spears) {
          pBullets.push({
            x: px + ox, y: py - 6, vx: 0, vy: -960,
            dmg: 2.3 * dmgBoost, col: '#fde047',
            homing: false, pierce: 4, w: 6.5, len: 28
          });
        }
      }
    } else if (heroKey === 'chrono') {
      const plasmaMap = [2, 2, 3, 3, 4, 4, 5, 5];
      const homerMap  = [1, 2, 2, 3, 4, 5, 6, 8];
      const mainCount = plasmaMap[Math.min(MAX_POWER - 1, pwr - 1)];
      const homers = homerMap[Math.min(MAX_POWER - 1, pwr - 1)];

      for (let i = 0; i < mainCount; i++) {
        const ox = (i - (mainCount - 1) * 0.5) * 10;
        pBullets.push({
          x: px + ox, y: py, vx: 0, vy: -820,
          dmg: 1.55 * dmgBoost, col: pwr >= 7 ? '#67e8f9' : '#38bdf8',
          homing: false, pierce: pwr >= 6 ? 2 : 1,
          w: pwr >= 6 ? 5 : 4, len: pwr >= 6 ? 20 : 15
        });
      }
      for (let i = 0; i < homers; i++) {
        const side = (i - (homers - 1) * 0.5) * (homers >= 6 ? 0.34 : 0.52);
        const ang = -Math.PI * 0.5 + side;
        pBullets.push({
          x: px, y: py + 4,
          vx: Math.cos(ang) * (540 + pwr * 18), vy: Math.sin(ang) * (540 + pwr * 18),
          dmg: 1.45 * dmgBoost,
          col: pwr >= 8 && i % 2 === 0 ? '#fde047' : '#e879f9',
          homing: true, pierce: 1,
          w: pwr >= 6 ? 6.2 : 5.5, len: 13
        });
      }
    } else {
      const laneCounts = [2, 3, 4, 5, 5, 6, 7, 8];
      const n = laneCounts[Math.min(MAX_POWER - 1, pwr - 1)];
      const spacing = n >= 7 ? 5.6 : 6.8;
      for (let i = 0; i < n; i++) {
        const ox = (i - (n - 1) * 0.5) * spacing;
        pBullets.push({
          x: px + ox, y: py - 4, vx: 0, vy: -940,
          dmg: 1.4 * dmgBoost,
          col: pwr >= 8 && (i === 0 || i === n - 1) ? '#fde047' : '#38bdf8',
          homing: false, pierce: pwr >= 7 ? 2 : 1,
          w: 4.2, len: pwr >= 6 ? 28 : 22
        });
      }
      const waveFreq = pwr === 5 ? 3 : pwr === 6 ? 2 : 1;
      if (pwr >= 5 && player.shotSeq % waveFreq === 0) {
        const waveCount = pwr >= 7 ? 2 : 1;
        for (let k = 0; k < waveCount; k++) {
          const ox = waveCount === 2 ? (k === 0 ? -16 : 16) : 0;
          pBullets.push({
            x: px + ox, y: py - 10, vx: 0, vy: -820,
            dmg: 2.6 * dmgBoost,
            col: pwr >= 8 ? '#fde047' : '#a5f3fc',
            homing: false, pierce: 5, isWave: true,
            w: pwr >= 8 ? 34 : 24, len: 10
          });
        }
      }
    }
  }

  function triggerSpecial() {
    if (!running || !player || player.skills <= 0) return;
    player.skills--;
    if (window.HellAudio) window.HellAudio.playSkill();
    rumblePad(220, 0.6, 0.85);
    shakeTime = 0.28;

    if (heroKey === 'valkyrie') {
      player.invuln = Math.max(player.invuln, 1.4);
      waves.push({ x: player.x, y: player.y, r: 16, maxR: 560, col: '#fb7185', life: 0.52, maxLife: 0.52 });
      cancelBulletsInRadius(player.x, player.y, 999, true);
      for (const e of enemies) { e.hp -= 55; e.hitFlash = 0.2; }
      if (boss && boss.alive && !boss.entering) { boss.hp -= 105; boss.hitFlash = 0.25; }
      showToast('💥 星爆消彈！', 1.0, '#fda4af');
    } else if (heroKey === 'chrono') {
      timeSlowTimer = 4.6;
      player.invuln = Math.max(player.invuln, 1.2);
      waves.push({ x: player.x, y: player.y, r: 16, maxR: 260, col: '#c084fc', life: 0.55, maxLife: 0.55 });
      cancelBulletsInRadius(player.x, player.y, 200, true);
      showToast('⏳ 時間凍結！', 1.1, '#d8b4fe');
    } else {
      player.phantomTimer = 2.5;
      player.invuln = Math.max(player.invuln, 2.6);
      waves.push({ x: player.x, y: player.y, r: 14, maxR: 220, col: '#38bdf8', life: 0.45, maxLife: 0.45 });
      cancelBulletsInRadius(player.x, player.y, 175, true);
      for (const e of enemies) { e.hp -= 42; e.hitFlash = 0.2; }
      if (boss && boss.alive && !boss.entering) { boss.hp -= 85; boss.hitFlash = 0.25; }
      showToast('✨ 幻影無敵！', 1.0, '#67e8f9');
    }
    syncHud();
  }

  function damagePlayer() {
    if (player.invuln > 0) return;
    player.hp--;
    player.invuln = 2.3;
    shakeTime = 0.34;
    burst(player.x, player.y, '#fb7185', 26, 220);
    waves.push({ x: player.x, y: player.y, r: 12, maxR: 155, col: '#fde047', life: 0.4, maxLife: 0.4 });
    cancelBulletsInRadius(player.x, player.y, 130, false);
    if (window.HellAudio) window.HellAudio.playHit();
    rumblePad(280, 0.7, 0.9);
    syncHud();

    if (player.hp <= 0) {
      running = false;
      if (window.HellAudio) window.HellAudio.setPlaying(false);
      if (score > bestScore) {
        bestScore = score;
        try { localStorage.setItem(KEY_BEST, String(bestScore)); } catch (_) {}
      }
      overScore.textContent = score.toLocaleString();
      overBest.textContent = bestScore.toLocaleString();
      overStage.textContent = String(stage);
      overGraze.textContent = String(grazeCount);
      overOverlay.classList.remove('hidden');
      playHud.classList.add('hidden');
      bossHud.classList.add('hidden');
    }
  }

  // ---- 6 Distinct Enemy Factories ----
  function makeEnemy(kind, x, y, opts = {}) {
    const d = DIFFS[diffKey];
    const sc = (1 + (stage - 1) * 0.28) * d.enemyHp * stageLoopMult();
    const base = {
      kind, x, y,
      vx: opts.vx || 0, vy: opts.vy || 0,
      targetX: opts.targetX ?? x,
      targetY: opts.targetY ?? 140,
      t: 0, hitFlash: 0, spin: opts.spin || 0,
      fireCd: opts.fireCd ?? 0.7,
      aimTimer: 0, aimAngle: Math.PI * 0.5,
      scoreVal: 140, hr: 18
    };

    if (kind === 'scout') {
      return { ...base, hp: Math.round(13 * sc), maxHp: Math.round(13 * sc), col: opts.col || '#38bdf8', hr: 16, scoreVal: 120 };
    }
    if (kind === 'bomber') {
      return { ...base, hp: Math.round(38 * sc), maxHp: Math.round(38 * sc), col: '#fb923c', hr: 22, scoreVal: 260 };
    }
    if (kind === 'sniper') {
      return { ...base, hp: Math.round(28 * sc), maxHp: Math.round(28 * sc), col: '#e879f9', hr: 18, scoreVal: 240, fireCd: 1.0 };
    }
    if (kind === 'splitter') {
      return { ...base, hp: Math.round(32 * sc), maxHp: Math.round(32 * sc), col: '#34d399', hr: 19, scoreVal: 250 };
    }
    if (kind === 'carrier') {
      return { ...base, hp: Math.round(115 * sc), maxHp: Math.round(115 * sc), col: '#a855f7', hr: 30, scoreVal: 650, vx: opts.vx || 70 };
    }
    // 'spinner' (Elite)
    return { ...base, hp: Math.round(72 * sc), maxHp: Math.round(72 * sc), col: opts.col || '#fde047', hr: 24, scoreVal: 500 };
  }

  // ---- Rich Per-Stage Wave Director (15 Unique Wave Choreography Patterns!) ----
  function updateWaves(dt) {
    if (waveIdx >= 3) return; // Boss active
    spawnTimer -= dt;
    const waveType = currentStageDef().waves[waveIdx];

    if (spawnTimer <= 0) {
      if (waveType === 'scouts_v') {
        if (waveSpawned < 10) {
          const left = waveSpawned % 2 === 0;
          enemies.push(makeEnemy('scout', left ? -20 : W + 20, 70 + (waveSpawned % 4) * 34, {
            vx: (left ? 1 : -1) * 120, vy: 28, col: left ? '#38bdf8' : '#f472b6'
          }));
          waveSpawned++; spawnTimer = 0.55;
        }
      } else if (waveType === 'bombers_mix') {
        if (waveSpawned === 0) {
          enemies.push(makeEnemy('bomber', W * 0.25, -30, { targetY: 135 }));
          enemies.push(makeEnemy('bomber', W * 0.75, -30, { targetY: 135 }));
          waveSpawned = 2; spawnTimer = 1.6;
        } else if (waveSpawned < 8) {
          const left = waveSpawned % 2 === 0;
          enemies.push(makeEnemy('scout', left ? -20 : W + 20, 95, { vx: (left ? 1 : -1) * 130, vy: 32 }));
          waveSpawned++; spawnTimer = 0.6;
        }
      } else if (waveType === 'twin_spinners') {
        if (waveSpawned === 0) {
          enemies.push(makeEnemy('spinner', W * 0.27, -32, { targetY: 140, col: '#c084fc', spin: 0 }));
          enemies.push(makeEnemy('spinner', W * 0.73, -32, { targetY: 140, col: '#fde047', spin: Math.PI }));
          waveSpawned = 99;
        }
      } else if (waveType === 'snipers_flank') {
        if (waveSpawned === 0) {
          enemies.push(makeEnemy('sniper', 64, -26, { targetY: 96 }));
          enemies.push(makeEnemy('sniper', W - 64, -26, { targetY: 96 }));
          waveSpawned = 2; spawnTimer = 1.2;
        } else if (waveSpawned < 8) {
          const x = 60 + ((waveSpawned * 73) % (W - 120));
          enemies.push(makeEnemy('scout', x, -24, { vx: (waveSpawned % 2 ? 1 : -1) * 55, vy: 115, col: '#c084fc' }));
          waveSpawned++; spawnTimer = 0.55;
        }
      } else if (waveType === 'splitters_ring') {
        if (waveSpawned < 6) {
          const x = 65 + (waveSpawned % 3) * 145;
          enemies.push(makeEnemy('splitter', x, -26, { targetY: 110 + Math.floor(waveSpawned / 3) * 75 }));
          waveSpawned++; spawnTimer = 0.65;
        }
      } else if (waveType === 'carrier_escort') {
        if (waveSpawned === 0) {
          enemies.push(makeEnemy('carrier', W * 0.5, -36, { targetY: 112, vx: 78 }));
          enemies.push(makeEnemy('sniper', 58, -28, { targetY: 158 }));
          enemies.push(makeEnemy('sniper', W - 58, -28, { targetY: 158 }));
          waveSpawned = 99;
        }
      } else if (waveType === 'bomber_barrage') {
        if (waveSpawned < 5) {
          const xs = [80, 340, 210, 125, 295];
          enemies.push(makeEnemy('bomber', xs[waveSpawned], -28, { targetY: 105 + (waveSpawned % 2) * 65 }));
          waveSpawned++; spawnTimer = 0.75;
        }
      } else if (waveType === 'dual_carriers') {
        if (waveSpawned === 0) {
          enemies.push(makeEnemy('carrier', 110, -34, { targetY: 105, vx: 65 }));
          enemies.push(makeEnemy('carrier', W - 110, -34, { targetY: 175, vx: -65 }));
          waveSpawned = 99;
        }
      } else if (waveType === 'elite_crossfire') {
        if (waveSpawned === 0) {
          enemies.push(makeEnemy('spinner', W * 0.5, -30, { targetY: 130, col: '#fb923c' }));
          enemies.push(makeEnemy('sniper', 58, -26, { targetY: 96 }));
          enemies.push(makeEnemy('sniper', W - 58, -26, { targetY: 96 }));
          waveSpawned = 99;
        }
      } else if (waveType === 'splitter_storm') {
        if (waveSpawned < 8) {
          const left = waveSpawned % 2 === 0;
          enemies.push(makeEnemy('splitter', left ? 72 + (waveSpawned * 22) % 120 : W - 72 - (waveSpawned * 22) % 120, -24, {
            targetY: 105 + (waveSpawned % 3) * 58
          }));
          waveSpawned++; spawnTimer = 0.5;
        }
      } else if (waveType === 'sniper_ambush') {
        if (waveSpawned === 0) {
          [60, 155, 265, 360].forEach((x, i) => {
            enemies.push(makeEnemy('sniper', x, -26, { targetY: 88 + (i % 2) * 54 }));
          });
          enemies.push(makeEnemy('bomber', W * 0.5, -30, { targetY: 170 }));
          waveSpawned = 99;
        }
      } else if (waveType === 'triple_elites') {
        if (waveSpawned === 0) {
          enemies.push(makeEnemy('spinner', 90, -30, { targetY: 145, col: '#34d399' }));
          enemies.push(makeEnemy('spinner', W * 0.5, -36, { targetY: 100, col: '#38bdf8' }));
          enemies.push(makeEnemy('spinner', W - 90, -30, { targetY: 145, col: '#34d399' }));
          waveSpawned = 99;
        }
      } else if (waveType === 'combined_arms') {
        if (waveSpawned === 0) {
          enemies.push(makeEnemy('bomber', 110, -28, { targetY: 130 }));
          enemies.push(makeEnemy('bomber', W - 110, -28, { targetY: 130 }));
          enemies.push(makeEnemy('sniper', W * 0.5, -28, { targetY: 88 }));
          waveSpawned = 3; spawnTimer = 1.0;
        } else if (waveSpawned < 9) {
          const left = waveSpawned % 2 === 0;
          enemies.push(makeEnemy('scout', left ? -20 : W + 20, 88, { vx: (left ? 1 : -1) * 145, vy: 34, col: '#fde047' }));
          waveSpawned++; spawnTimer = 0.45;
        }
      } else if (waveType === 'carrier_splitters') {
        if (waveSpawned === 0) {
          enemies.push(makeEnemy('carrier', W * 0.5, -36, { targetY: 108, vx: 82 }));
          [80, 170, 250, 340].forEach((x) => {
            enemies.push(makeEnemy('splitter', x, -26, { targetY: 185 }));
          });
          waveSpawned = 99;
        }
      } else {
        // royal_guard
        if (waveSpawned === 0) {
          enemies.push(makeEnemy('spinner', 115, -32, { targetY: 140, col: '#fde047' }));
          enemies.push(makeEnemy('spinner', W - 115, -32, { targetY: 140, col: '#f43f5e' }));
          enemies.push(makeEnemy('sniper', 55, -26, { targetY: 90 }));
          enemies.push(makeEnemy('sniper', W - 55, -26, { targetY: 90 }));
          waveSpawned = 99;
        }
      }
    }

    const doneSpawning =
      (waveType === 'scouts_v' && waveSpawned >= 10) ||
      (waveType === 'bombers_mix' && waveSpawned >= 8) ||
      (waveType === 'snipers_flank' && waveSpawned >= 8) ||
      (waveType === 'splitters_ring' && waveSpawned >= 6) ||
      (waveType === 'bomber_barrage' && waveSpawned >= 5) ||
      (waveType === 'splitter_storm' && waveSpawned >= 8) ||
      (waveType === 'combined_arms' && waveSpawned >= 9) ||
      waveSpawned >= 99;

    if (doneSpawning && enemies.length === 0) {
      waveIdx++;
      waveSpawned = 0;
      spawnTimer = 0.7;
      if (waveIdx >= 3) {
        spawnBoss();
      }
    }
  }

  // ---- Enemy AI & Attacks for All 6 Enemy Classes ----
  function updateEnemies(dt, bulletDt) {
    const dCfg = DIFFS[diffKey];
    for (let i = enemies.length - 1; i >= 0; i--) {
      const e = enemies[i];
      e.t += dt;
      if (e.hitFlash > 0) e.hitFlash = Math.max(0, e.hitFlash - dt);

      if (e.kind === 'scout') {
        e.x += e.vx * dt;
        e.y += e.vy * dt + Math.sin(e.t * 4) * 32 * dt;
        e.fireCd -= bulletDt;
        if (e.fireCd <= 0 && e.x > 20 && e.x < W - 20 && e.y < H * 0.58) {
          e.fireCd = 1.05 / Math.sqrt(dCfg.dens);
          const aim = Math.atan2(player.y - e.y, player.x - e.x);
          const fan = dCfg.dens >= 1.0 ? 3 : 1;
          for (let s = 0; s < fan; s++) {
            const a = aim + (s - (fan - 1) * 0.5) * 0.22;
            addEnemyBullet(e.x, e.y, Math.cos(a) * 190, Math.sin(a) * 190, e.col, 'orb', 4.5);
          }
        }
        if (e.x < -55 || e.x > W + 55 || e.y > H + 45) enemies.splice(i, 1);

      } else if (e.kind === 'bomber') {
        if (e.y < e.targetY) e.y += 105 * dt;
        else e.x += Math.sin(e.t * 1.4) * 38 * dt;
        e.fireCd -= bulletDt;
        if (e.fireCd <= 0) {
          e.fireCd = 1.35 / Math.sqrt(dCfg.dens);
          const petals = Math.max(6, Math.round(10 * dCfg.dens));
          const off = e.t * 0.7;
          for (let k = 0; k < petals; k++) {
            const a = off + (k / petals) * Math.PI * 2;
            addEnemyBullet(e.x, e.y, Math.cos(a) * 145, Math.sin(a) * 145, '#fb923c', 'ring', 5.4);
          }
        }

      } else if (e.kind === 'sniper') {
        if (e.y < e.targetY) e.y += 140 * dt;
        if (e.aimTimer > 0) {
          e.aimTimer -= bulletDt;
          if (e.aimTimer <= 0) {
            // Fire blazing 3-shot high-speed sniper lance along locked sightline!
            for (let k = 0; k < 3; k++) {
              const spd = 250 + k * 45;
              addEnemyBullet(e.x, e.y, Math.cos(e.aimAngle) * spd, Math.sin(e.aimAngle) * spd, '#f0abfc', 'needle', 5.0);
            }
            e.fireCd = 1.65 / Math.sqrt(dCfg.dens);
          }
        } else {
          e.fireCd -= bulletDt;
          if (e.fireCd <= 0) {
            e.aimAngle = Math.atan2(player.y - e.y, player.x - e.x);
            e.aimTimer = 0.78;
          }
        }

      } else if (e.kind === 'splitter') {
        if (e.y < e.targetY) e.y += 110 * dt;
        else {
          e.x += Math.cos(e.t * 1.9 + e.targetY) * 52 * dt;
          e.y += Math.sin(e.t * 1.9) * 20 * dt;
        }
        e.spin += dt * 2.2;
        e.fireCd -= bulletDt;
        if (e.fireCd <= 0) {
          e.fireCd = 1.5 / Math.sqrt(dCfg.dens);
          const aim = Math.atan2(player.y - e.y, player.x - e.x);
          addEnemyBullet(e.x, e.y, Math.cos(aim) * 155, Math.sin(aim) * 155, '#34d399', 'orb', 4.8);
        }

      } else if (e.kind === 'carrier') {
        if (e.y < e.targetY) e.y += 90 * dt;
        else {
          e.x += e.vx * dt;
          if (e.x < 68) { e.x = 68; e.vx = Math.abs(e.vx); }
          if (e.x > W - 68) { e.x = W - 68; e.vx = -Math.abs(e.vx); }
        }
        e.fireCd -= bulletDt;
        if (e.fireCd <= 0) {
          e.fireCd = 0.62 / Math.sqrt(dCfg.dens);
          // Dual wing cannon crisscross fans!
          [-26, 26].forEach((wx) => {
            const cols = wx < 0 ? '#a855f7' : '#38bdf8';
            const fan = Math.max(3, Math.round(3 * dCfg.dens));
            for (let k = 0; k < fan; k++) {
              const a = Math.PI * 0.5 + (k - (fan - 1) * 0.5) * 0.34 + Math.sin(e.t * 2) * 0.18;
              addEnemyBullet(e.x + wx, e.y + 8, Math.cos(a) * 175, Math.sin(a) * 175, cols, 'needle', 4.6);
            }
          });
        }

      } else {
        // Elite prism spinner
        if (e.y < e.targetY) e.y += 120 * dt;
        e.spin += bulletDt * 1.7;
        e.fireCd -= bulletDt;
        if (e.fireCd <= 0) {
          e.fireCd = 0.42 / Math.sqrt(dCfg.dens);
          const arms = Math.max(4, Math.round(6 * dCfg.dens));
          for (let k = 0; k < arms; k++) {
            const a = e.spin + (k / arms) * Math.PI * 2;
            addEnemyBullet(e.x, e.y, Math.cos(a) * 150, Math.sin(a) * 150, e.col, 'needle', 4.6);
          }
        }
      }
    }
  }

  // ---- 5 Unique Multi-Phase Bosses ----
  function updateBoss(dt) {
    if (!boss || !boss.alive) return;
    boss.t += dt;
    if (boss.hitFlash > 0) boss.hitFlash = Math.max(0, boss.hitFlash - dt);

    if (boss.entering) {
      boss.y += (boss.targetY - boss.y) * Math.min(1, dt * 4);
      if (Math.abs(boss.y - boss.targetY) < 2) {
        boss.y = boss.targetY;
        boss.entering = false;
      }
      return;
    }

    boss.moveTimer -= dt;
    if (boss.moveTimer <= 0) {
      boss.moveTimer = 2.2 + Math.random() * 1.3;
      boss.targetX = clamp(76 + Math.random() * (W - 152), 75, W - 75);
      boss.targetY = clamp(92 + Math.random() * 76, 90, 175);
    }
    boss.x += (boss.targetX - boss.x) * Math.min(1, dt * 1.9);
    boss.y += (boss.targetY - boss.y) * Math.min(1, dt * 1.9);

    const d = DIFFS[diffKey];
    const effDt = timeSlowTimer > 0 ? dt * 0.25 : dt;
    boss.fireTimer -= effDt;
    boss.fireTimer2 -= effDt;
    boss.spin += effDt * 1.8;

    // Distinct Boss Bullet Choreography by Boss ID + Phase!
    if (boss.id === 'phoenix') {
      // Boss 3: Solar Phoenix (sweeping solar wing feathers & corona bursts!)
      if (boss.phase === 0 && boss.fireTimer <= 0) {
        boss.fireTimer = 0.28 / Math.sqrt(d.dens);
        const sweep = Math.sin(boss.t * 2.2) * 0.65;
        [-32, 32].forEach((wx, idx) => {
          const a = Math.PI * 0.5 + (idx === 0 ? sweep : -sweep);
          addEnemyBullet(boss.x + wx, boss.y + 8, Math.cos(a) * 195, Math.sin(a) * 195, '#fb923c', 'needle', 5.0);
          addEnemyBullet(boss.x + wx, boss.y + 8, Math.cos(a + 0.25) * 165, Math.sin(a + 0.25) * 165, '#fde047', 'orb', 4.6);
        });
      } else if (boss.phase === 1 && boss.fireTimer <= 0) {
        boss.fireTimer = 0.85 / Math.sqrt(d.dens);
        const petals = Math.max(8, Math.round(14 * d.dens));
        for (let k = 0; k < petals; k++) {
          const a = boss.spin + (k / petals) * Math.PI * 2;
          addEnemyBullet(boss.x, boss.y, Math.cos(a) * 175, Math.sin(a) * 175, '#f97316', 'ring', 5.8);
          addEnemyBullet(boss.x, boss.y, Math.cos(a + 0.14) * 120, Math.sin(a + 0.14) * 120, '#fde047', 'orb', 4.6);
        }
      } else if (boss.phase >= 2 && boss.fireTimer <= 0) {
        boss.fireTimer = 0.19 / Math.sqrt(d.dens);
        const arms = Math.max(4, Math.round(6 * d.dens));
        for (let k = 0; k < arms; k++) {
          const a = boss.spin * 1.4 + (k / arms) * Math.PI * 2;
          addEnemyBullet(boss.x, boss.y, Math.cos(a) * 185, Math.sin(a) * 185, k % 2 ? '#fde047' : '#f43f5e', 'needle', 4.8);
        }
      }
    } else if (boss.id === 'leviathan') {
      // Boss 4: Emerald Leviathan (rolling ocean sine curtains & tidal vortices!)
      if (boss.phase === 0 && boss.fireTimer <= 0) {
        boss.fireTimer = 0.34 / Math.sqrt(d.dens);
        const cols = Math.max(5, Math.round(7 * d.dens));
        for (let k = 0; k < cols; k++) {
          const x0 = 30 + (k / (cols - 1)) * (W - 60);
          const waveX = Math.sin(boss.t * 3 + k) * 48;
          addEnemyBullet(x0, boss.y + 12, waveX, 165, k % 2 ? '#34d399' : '#38bdf8', 'orb', 4.8);
        }
      } else if (boss.phase === 1 && boss.fireTimer <= 0) {
        boss.fireTimer = 0.55 / Math.sqrt(d.dens);
        const n = Math.max(6, Math.round(10 * d.dens));
        for (let k = 0; k < n; k++) {
          const a = Math.PI * 0.15 + (k / (n - 1)) * Math.PI * 0.7;
          addEnemyBullet(boss.x - 24, boss.y, Math.cos(a) * 180, Math.sin(a) * 180, '#34d399', 'needle', 4.6);
          addEnemyBullet(boss.x + 24, boss.y, Math.cos(Math.PI - a) * 180, Math.sin(Math.PI - a) * 180, '#38bdf8', 'needle', 4.6);
        }
      } else if (boss.phase >= 2 && boss.fireTimer <= 0) {
        boss.fireTimer = 0.22 / Math.sqrt(d.dens);
        const dir = Math.sin(boss.t * 0.8) >= 0 ? 1 : -1;
        const arms = Math.max(4, Math.round(6 * d.dens));
        for (let k = 0; k < arms; k++) {
          const a = boss.spin * dir * 1.3 + (k / arms) * Math.PI * 2;
          addEnemyBullet(boss.x, boss.y, Math.cos(a) * 165, Math.sin(a) * 165, '#34d399', 'orb', 4.8);
        }
      }
    } else if (boss.id === 'emperor') {
      // Boss 5: Omega Emperor (4-phase epic finale!)
      if (boss.phase === 0 && boss.fireTimer <= 0) {
        boss.fireTimer = 0.45 / Math.sqrt(d.dens);
        const n = Math.max(8, Math.round(12 * d.dens));
        for (let k = 0; k < n; k++) {
          const a = (k / n) * Math.PI * 2 + Math.sin(boss.t) * 0.4;
          addEnemyBullet(boss.x, boss.y, Math.cos(a) * 160, Math.sin(a) * 160, k % 2 ? '#fde047' : '#38bdf8', 'needle', 4.6);
        }
      } else if (boss.phase === 1 && boss.fireTimer <= 0) {
        boss.fireTimer = 0.22 / Math.sqrt(d.dens);
        const arms = Math.max(4, Math.round(7 * d.dens));
        for (let k = 0; k < arms; k++) {
          const a1 = boss.spin + (k / arms) * Math.PI * 2;
          const a2 = -boss.spin + (k / arms) * Math.PI * 2;
          addEnemyBullet(boss.x, boss.y, Math.cos(a1) * 170, Math.sin(a1) * 170, '#f43f5e', 'orb', 4.6);
          addEnemyBullet(boss.x, boss.y, Math.cos(a2) * 145, Math.sin(a2) * 145, '#c084fc', 'needle', 4.5);
        }
      } else if (boss.phase === 2) {
        if (boss.aimLockTimer > 0) {
          boss.aimLockTimer -= effDt;
          if (boss.aimLockTimer <= 0) {
            for (let k = 0; k < 5; k++) {
              const spd = 210 + k * 35;
              addEnemyBullet(boss.x - 24, boss.y, Math.cos(boss.aimAngle) * spd, Math.sin(boss.aimAngle) * spd, '#fde047', 'needle', 5.2);
              addEnemyBullet(boss.x + 24, boss.y, Math.cos(boss.aimAngle) * spd, Math.sin(boss.aimAngle) * spd, '#fde047', 'needle', 5.2);
            }
            boss.fireTimer = 1.25 / Math.sqrt(d.dens);
          }
        } else if (boss.fireTimer <= 0) {
          boss.aimAngle = Math.atan2(player.y - boss.y, player.x - boss.x);
          boss.aimLockTimer = 0.72;
        }
        if (boss.fireTimer2 <= 0) {
          boss.fireTimer2 = 1.1;
          const n = Math.max(8, Math.round(12 * d.dens));
          for (let k = 0; k < n; k++) {
            const a = boss.spin + (k / n) * Math.PI * 2;
            addEnemyBullet(boss.x, boss.y, Math.cos(a) * 145, Math.sin(a) * 145, '#38bdf8', 'ring', 5.6);
          }
        }
      } else if (boss.phase >= 3 && boss.fireTimer <= 0) {
        // Finale Rainbow Storm!
        boss.fireTimer = 0.18 / Math.sqrt(d.dens);
        const arms = Math.max(5, Math.round(8 * d.dens));
        for (let k = 0; k < arms; k++) {
          const a = boss.spin * 1.45 + (k / arms) * Math.PI * 2;
          const col = `hsl(${((k * 45 + boss.t * 120) % 360).toFixed(0)}, 95%, 65%)`;
          addEnemyBullet(boss.x, boss.y, Math.cos(a) * 180, Math.sin(a) * 180, col, k % 2 ? 'needle' : 'orb', 4.7);
        }
      }
    } else {
      // Boss 1 (Crimson Seraph) & Boss 2 (Chrono Valkyrie)
      const isChrono = boss.id === 'valkyrie';
      if (boss.phase === 0) {
        if (boss.fireTimer <= 0) {
          boss.fireTimer = 0.22 / Math.sqrt(d.dens);
          const arms = isChrono ? Math.max(3, Math.round(4 * d.dens)) : Math.max(3, Math.round(5 * d.dens));
          for (let k = 0; k < arms; k++) {
            const a1 = boss.spin + (k / arms) * Math.PI * 2;
            addEnemyBullet(boss.x, boss.y, Math.cos(a1) * 165, Math.sin(a1) * 165, boss.color, 'needle', 4.5);
            if (!isChrono) {
              const a2 = -boss.spin * 0.85 + (k / arms) * Math.PI * 2;
              addEnemyBullet(boss.x, boss.y, Math.cos(a2) * 130, Math.sin(a2) * 130, '#f472b6', 'orb', 4.6);
            }
          }
        }
        if (boss.fireTimer2 <= 0) {
          boss.fireTimer2 = 1.6;
          const aim = Math.atan2(player.y - boss.y, player.x - boss.x);
          const fan = Math.max(3, Math.round(3 * d.dens));
          for (let i = 0; i < fan; i++) {
            const a = aim + (i - (fan - 1) * 0.5) * 0.19;
            addEnemyBullet(boss.x, boss.y, Math.cos(a) * 215, Math.sin(a) * 215, boss.accent, 'orb', 5.2);
          }
        }
      } else if (boss.phase === 1) {
        if (boss.fireTimer <= 0) {
          boss.fireTimer = 0.78 / Math.sqrt(d.dens);
          const petals = Math.max(8, Math.round(14 * d.dens));
          for (let k = 0; k < petals; k++) {
            const a = boss.t * 0.9 + (k / petals) * Math.PI * 2;
            const spd = 125 + (k % 2) * 58;
            addEnemyBullet(boss.x, boss.y, Math.cos(a) * spd, Math.sin(a) * spd, k % 2 === 0 ? '#38bdf8' : '#e879f9', k % 2 === 0 ? 'needle' : 'orb', 4.8);
          }
        }
        if (boss.fireTimer2 <= 0) {
          boss.fireTimer2 = 1.15;
          const aim = Math.atan2(player.y - boss.y, player.x - boss.x);
          for (let s = -1; s <= 1; s++) {
            const a = aim + s * 0.24;
            addEnemyBullet(boss.x, boss.y, Math.cos(a) * 225, Math.sin(a) * 225, '#fde047', 'ring', 6.0);
          }
        }
      } else {
        if (boss.fireTimer <= 0) {
          boss.fireTimer = 0.25 / Math.sqrt(d.dens);
          const arms = Math.max(4, Math.round(6 * d.dens));
          for (let k = 0; k < arms; k++) {
            const a = boss.spin * 1.25 + (k / arms) * Math.PI * 2;
            addEnemyBullet(boss.x, boss.y, Math.cos(a) * 185, Math.sin(a) * 185, k % 2 === 0 ? '#fb7185' : '#38bdf8', 'needle', 4.6);
          }
        }
        if (boss.fireTimer2 <= 0) {
          boss.fireTimer2 = 1.35 / Math.sqrt(d.dens);
          const count = Math.max(7, Math.round(12 * d.dens));
          for (let k = 0; k < count; k++) {
            const a = (k / count) * Math.PI * 2 - boss.spin;
            addEnemyBullet(boss.x, boss.y, Math.cos(a) * 140, Math.sin(a) * 140, '#fde047', 'orb', 5.0);
          }
        }
      }
    }

    // Check Phase Break or Boss Defeat
    if (boss.hp <= 0) {
      boss.phase++;
      cancelBulletsInRadius(boss.x, boss.y, 999, true);
      waves.push({ x: boss.x, y: boss.y, r: 18, maxR: 420, col: boss.accent, life: 0.55, maxLife: 0.55 });
      burst(boss.x, boss.y, boss.color, 36, 240);
      shakeTime = 0.3;
      if (window.HellAudio) window.HellAudio.playPhaseBreak();
      rumblePad(240, 0.55, 0.8);

      if (boss.phase >= boss.totalPhases) {
        score += 3000 * stage;
        boss.alive = false;
        pickups.push({ x: boss.x - 24, y: boss.y, vx: -30, vy: -60, kind: 'pwr', homing: false });
        pickups.push({ x: boss.x + 24, y: boss.y, vx: 30, vy: -60, kind: 'life', homing: false });
        if (player.skills < 4) player.skills++;
        showToast(`🏆 STAGE ${stage} CLEAR! +${(3000 * stage).toLocaleString()}`, 2.2, '#4ade80');
        boss = null;
        syncBossHud();
        syncHud();
        setTimeout(() => {
          if (running) beginStage(stage + 1);
        }, 2300);
      } else {
        score += 1000 * stage;
        boss.hp = boss.maxHp;
        boss.fireTimer = 0.8;
        boss.fireTimer2 = 1.3;
        boss.aimLockTimer = 0;
        pickups.push({ x: boss.x, y: boss.y, vx: (Math.random() - 0.5) * 40, vy: -60, kind: 'pwr', homing: false });
        showToast(`✨ 符卡突破！${boss.spells[boss.phase]}`, 1.6, '#fde047');
        syncBossHud();
        syncHud();
      }
    } else {
      syncBossHud();
    }
  }

  // ---- Main Simulation Update ----
  function update(dt) {
    const starBoost = timeSlowTimer > 0 ? 0.35 : 1.0;
    bgScroll = (bgScroll + 48 * dt * starBoost) % 48;
    for (const st of stars) {
      st.y += st.spd * dt * starBoost;
      if (st.y > H) { st.y = -4; st.x = Math.random() * W; }
    }

    const pad = getActiveGamepad();
    if (pad) {
      const startNow = Boolean(pad.buttons[9]?.pressed || (!running && pad.buttons[0]?.pressed));
      if (startNow && !prevPadStart && !running) startRun();
      prevPadStart = startNow;
    } else {
      prevPadStart = false;
    }

    if (!running || !player) return;

    if (toastTimer > 0) {
      toastTimer -= dt;
      if (toastTimer <= 0) stageToast.classList.add('hidden');
    }
    if (shakeTime > 0) shakeTime = Math.max(0, shakeTime - dt);
    if (player.invuln > 0) player.invuln = Math.max(0, player.invuln - dt);
    if (timeSlowTimer > 0) {
      timeSlowTimer = Math.max(0, timeSlowTimer - dt);
      cancelBulletsInRadius(player.x, player.y, 92, true);
    }
    if (player.phantomTimer > 0) {
      player.phantomTimer = Math.max(0, player.phantomTimer - dt);
      cancelBulletsInRadius(player.x, player.y, 76, true);
    }

    // Keyboard & Gamepad Movement
    let mx = 0, my = 0;
    let focusSlow = keys.has('ShiftLeft') || keys.has('ShiftRight');
    if (keys.has('KeyW') || keys.has('ArrowUp')) my -= 1;
    if (keys.has('KeyS') || keys.has('ArrowDown')) my += 1;
    if (keys.has('KeyA') || keys.has('ArrowLeft')) mx -= 1;
    if (keys.has('KeyD') || keys.has('ArrowRight')) mx += 1;

    if (pad) {
      if (Math.abs(pad.axes[0]) > 0.15) mx += pad.axes[0];
      if (Math.abs(pad.axes[1]) > 0.15) my += pad.axes[1];
      if (pad.buttons[12]?.pressed) my -= 1;
      if (pad.buttons[13]?.pressed) my += 1;
      if (pad.buttons[14]?.pressed) mx -= 1;
      if (pad.buttons[15]?.pressed) mx += 1;
      if (pad.buttons[4]?.pressed || pad.buttons[6]?.pressed) focusSlow = true;
      const skillPad = Boolean(pad.buttons[0]?.pressed || pad.buttons[1]?.pressed || pad.buttons[2]?.pressed || pad.buttons[7]?.pressed);
      if (skillPad && !prevPadSkill) triggerSpecial();
      prevPadSkill = skillPad;
    } else {
      prevPadSkill = false;
    }

    const mLen = Math.hypot(mx, my);
    if (mLen > 0.05) {
      const spd = focusSlow ? 145 : 315;
      const sc = Math.min(1, mLen);
      player.x = clamp(player.x + (mx / mLen) * spd * sc * dt, 16, W - 16);
      player.y = clamp(player.y + (my / mLen) * spd * sc * dt, 24, H - 24);
      player.tilt += ((mx / mLen) * 0.25 - player.tilt) * Math.min(1, dt * 12);
    } else {
      player.tilt *= 0.88;
    }

    // Auto-Fire
    player.fireCd -= dt;
    if (player.fireCd <= 0) {
      const rateScale = player.power >= 5 ? Math.pow(0.94, player.power - 4) : 1.0;
      player.fireCd = HEROES[heroKey].fireRate * rateScale;
      fireHeroWeapon();
    }

    // Update Player Bullets
    for (let i = pBullets.length - 1; i >= 0; i--) {
      const b = pBullets[i];
      if (b.homing) {
        let tx = null, ty = null, bestD = 9999;
        if (boss && boss.alive && !boss.entering) {
          tx = boss.x; ty = boss.y; bestD = Math.hypot(tx - b.x, ty - b.y);
        }
        for (const e of enemies) {
          const d = Math.hypot(e.x - b.x, e.y - b.y);
          if (d < bestD) { bestD = d; tx = e.x; ty = e.y; }
        }
        if (tx !== null) {
          const curA = Math.atan2(b.vy, b.vx);
          const desA = Math.atan2(ty - b.y, tx - b.x);
          let da = desA - curA;
          while (da > Math.PI) da -= Math.PI * 2;
          while (da < -Math.PI) da += Math.PI * 2;
          const nextA = curA + clamp(da, -7.8 * dt, 7.8 * dt);
          const spd = Math.hypot(b.vx, b.vy);
          b.vx = Math.cos(nextA) * spd;
          b.vy = Math.sin(nextA) * spd;
        }
      }
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      if (b.y < -30 || b.y > H + 30 || b.x < -30 || b.x > W + 30) {
        pBullets.splice(i, 1);
        continue;
      }

      let consumed = false;
      const bHitR = b.isWave ? b.w * 0.5 : 4;
      if (boss && boss.alive && !boss.entering && Math.hypot(b.x - boss.x, b.y - boss.y) < 36 + bHitR * 0.5) {
        boss.hp -= b.dmg;
        boss.hitFlash = 0.08;
        score += 10;
        consumed = true;
      }
      if (!consumed) {
        if (!b.hitSet) b.hitSet = new Set();
        for (let k = enemies.length - 1; k >= 0; k--) {
          const e = enemies[k];
          if (b.hitSet.has(e)) continue;
          if (Math.hypot(b.x - e.x, b.y - e.y) < e.hr + bHitR * 0.5) {
            b.hitSet.add(e);
            e.hp -= b.dmg;
            e.hitFlash = 0.08;
            if (e.hp <= 0) {
              score += e.scoreVal;
              burst(e.x, e.y, e.col, e.kind === 'carrier' || e.kind === 'spinner' ? 22 : 12, 180);
              if (window.HellAudio) window.HellAudio.playEnemyPop();

              // Splitter enemies bloom into a dramatic flower ring of slow petals on death!
              if (e.kind === 'splitter') {
                const petals = Math.max(5, Math.round(8 * DIFFS[diffKey].dens));
                for (let p = 0; p < petals; p++) {
                  const a = e.spin + (p / petals) * Math.PI * 2;
                  addEnemyBullet(e.x, e.y, Math.cos(a) * 115, Math.sin(a) * 115, '#34d399', 'orb', 4.6);
                }
              }

              if (e.kind === 'spinner' || e.kind === 'carrier') {
                pickups.push({ x: e.x - 14, y: e.y, vx: -35, vy: -55, kind: 'pwr', homing: false });
                pickups.push({ x: e.x + 14, y: e.y, vx: 35, vy: -55, kind: 'pwr', homing: false });
              } else if (Math.random() < 0.36) {
                pickups.push({ x: e.x, y: e.y, vx: 0, vy: -50, kind: 'pwr', homing: false });
              } else {
                for (let s = 0; s < 3; s++) {
                  pickups.push({ x: e.x, y: e.y, vx: (Math.random() - 0.5) * 90, vy: -55, kind: 'star', homing: false });
                }
              }
              enemies.splice(k, 1);
              syncHud();
            }
            b.pierce = (b.pierce || 1) - 1;
            if (b.pierce <= 0) { consumed = true; break; }
          }
        }
      }
      if (consumed) pBullets.splice(i, 1);
    }

    // Waves, Enemies & Boss
    const bulletDt = timeSlowTimer > 0 ? dt * 0.22 : dt;
    updateWaves(dt);
    updateEnemies(dt, bulletDt);
    updateBoss(dt);

    // Enemy Bullets (Graze + Tiny Core Hitbox)
    const dCfg = DIFFS[diffKey];
    for (let i = eBullets.length - 1; i >= 0; i--) {
      const b = eBullets[i];
      b.x += b.vx * bulletDt;
      b.y += b.vy * bulletDt;
      if (b.x < -24 || b.x > W + 24 || b.y < -24 || b.y > H + 24) {
        eBullets.splice(i, 1);
        continue;
      }

      const dist = Math.hypot(b.x - player.x, b.y - player.y);
      if (dist < HITBOX_R + b.r * 0.62) {
        eBullets.splice(i, 1);
        damagePlayer();
        continue;
      }
      if (!b.grazed && dist < GRAZE_R + b.r && player.invuln <= 0) {
        b.grazed = true;
        grazeCount++;
        score += 30;
        player.energy += dCfg.grazeGain;
        if (player.energy >= 100) {
          player.energy -= 100;
          if (player.skills < 4) {
            player.skills++;
            showToast('⚡ 擦彈充能滿格！特技 +1', 1.1, '#fde047');
            if (window.HellAudio) window.HellAudio.playPowerup();
          } else {
            score += 500;
          }
        }
        burst((b.x + player.x) * 0.5, (b.y + player.y) * 0.5, '#fde047', 4, 95);
        if (window.HellAudio) window.HellAudio.playGraze();
        syncHud();
      }
    }

    // Pickups
    for (let i = pickups.length - 1; i >= 0; i--) {
      const pk = pickups[i];
      const dist = Math.hypot(player.x - pk.x, player.y - pk.y);
      if (pk.homing || dist < 115) {
        const pull = pk.homing ? 540 : 340;
        pk.vx = ((player.x - pk.x) / (dist || 1)) * pull;
        pk.vy = ((player.y - pk.y) / (dist || 1)) * pull;
      } else {
        pk.vy = Math.min(130, pk.vy + 180 * dt);
        pk.vx *= 0.96;
      }
      pk.x += pk.vx * dt;
      pk.y += pk.vy * dt;

      if (dist < 22) {
        if (pk.kind === 'star') {
          score += 50;
          if (window.HellAudio) window.HellAudio.playGem();
        } else if (pk.kind === 'pwr') {
          if (player.power < MAX_POWER) {
            player.power++;
            if (player.power === MAX_POWER) {
              waves.push({ x: player.x, y: player.y, r: 12, maxR: 220, col: '#fde047', life: 0.48, maxLife: 0.48 });
              showToast('🌟 終極火力覺醒 LV.8 MAX！', 1.7, '#fde047');
            } else {
              showToast(`🔥 火力升級 LV.${player.power}/${MAX_POWER}`, 1.0, '#67e8f9');
            }
          } else {
            score += 500;
          }
          if (window.HellAudio) window.HellAudio.playPowerup();
        } else if (pk.kind === 'life') {
          if (player.hp < player.maxHp) {
            player.hp++;
            showToast('♥ 裝甲修復 +1', 1.1, '#fb7185');
          } else {
            score += 800;
          }
          if (window.HellAudio) window.HellAudio.playPowerup();
        }
        pickups.splice(i, 1);
        syncHud();
        continue;
      }
      if (pk.y > H + 30) pickups.splice(i, 1);
    }

    for (let i = particles.length - 1; i >= 0; i--) {
      const pt = particles[i]; pt.life -= dt;
      if (pt.life <= 0) { particles.splice(i, 1); continue; }
      pt.x += pt.vx * dt; pt.y += pt.vy * dt;
      pt.vx *= 0.94; pt.vy *= 0.94;
    }
    for (let i = waves.length - 1; i >= 0; i--) {
      const wv = waves[i]; wv.life -= dt;
      if (wv.life <= 0) { waves.splice(i, 1); continue; }
      wv.r = 16 + (wv.maxR - 16) * (1 - wv.life / wv.maxLife);
    }
  }

  // ---- Stage-Themed High-Contrast Rendering ----
  function render() {
    ctx.save();
    if (shakeTime > 0) {
      const m = (shakeTime / 0.34) * 6;
      ctx.translate((Math.random() - 0.5) * m * 2, (Math.random() - 0.5) * m * 2);
    }

    // 1. Unique Per-Stage Atmospheric Space Backdrop & Scrolling Grid!
    const stDef = currentStageDef();
    const bgGrad = ctx.createLinearGradient(0, 0, 0, H);
    bgGrad.addColorStop(0, timeSlowTimer > 0 ? '#140a28' : stDef.bgTop);
    bgGrad.addColorStop(1, timeSlowTimer > 0 ? '#0b0618' : stDef.bgBot);
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    // Subtle scrolling tactical grid specific to stage mood
    ctx.strokeStyle = stDef.gridCol;
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = 24; x < W; x += 48) { ctx.moveTo(x, 0); ctx.lineTo(x, H); }
    for (let y = bgScroll; y < H; y += 48) { ctx.moveTo(0, y); ctx.lineTo(W, y); }
    ctx.stroke();

    for (const st of stars) {
      ctx.save();
      ctx.globalAlpha = st.a;
      ctx.fillStyle = stDef.starCol;
      ctx.fillRect(st.x, st.y, st.sz, st.sz);
      ctx.restore();
    }

    if (timeSlowTimer > 0 && player) {
      ctx.save();
      ctx.strokeStyle = 'rgba(192, 132, 252, 0.38)';
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.arc(player.x, player.y, 92, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // 2. Shockwaves
    for (const wv of waves) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, (wv.life / wv.maxLife) * 0.75);
      ctx.strokeStyle = wv.col;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(wv.x, wv.y, wv.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // 3. Pickups
    for (const pk of pickups) {
      ctx.save();
      ctx.translate(pk.x, pk.y);
      if (pk.kind === 'star') {
        ctx.fillStyle = '#fde047';
        ctx.beginPath();
        ctx.moveTo(0, -5); ctx.lineTo(4, 0); ctx.lineTo(0, 5); ctx.lineTo(-4, 0);
        ctx.closePath();
        ctx.fill();
      } else {
        const isLife = pk.kind === 'life';
        ctx.fillStyle = isLife ? '#f43f5e' : '#38bdf8';
        ctx.beginPath();
        ctx.arc(0, 0, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.font = '900 11px -apple-system, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(isLife ? '♥' : 'P', 0, 0.5);
      }
      ctx.restore();
    }

    // 4. Player Bullets
    ctx.save();
    ctx.globalAlpha = 0.74;
    for (const b of pBullets) {
      ctx.save();
      ctx.translate(b.x, b.y);
      if (b.isWave) {
        ctx.strokeStyle = b.col;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(0, 8, b.w * 0.55, -Math.PI * 0.82, -Math.PI * 0.18);
        ctx.stroke();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(0, 8, b.w * 0.55, -Math.PI * 0.75, -Math.PI * 0.25);
        ctx.stroke();
      } else {
        ctx.rotate(Math.atan2(b.vy, b.vx) + Math.PI * 0.5);
        ctx.fillStyle = b.col;
        ctx.fillRect(-b.w * 0.5, -b.len * 0.5, b.w, b.len);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(-b.w * 0.22, -b.len * 0.4, b.w * 0.44, b.len * 0.8);
      }
      ctx.restore();
    }
    ctx.restore();

    // 5. All 6 Distinct Enemy Silhouettes (+ Sniper Targeting Lasers!)
    for (const e of enemies) {
      // Sniper telegraphed targeting laser sightline
      if (e.kind === 'sniper' && e.aimTimer > 0) {
        ctx.save();
        ctx.strokeStyle = 'rgba(240, 171, 252, 0.65)';
        ctx.lineWidth = 1.6;
        ctx.setLineDash([6, 6]);
        ctx.beginPath();
        ctx.moveTo(e.x, e.y);
        ctx.lineTo(e.x + Math.cos(e.aimAngle) * 700, e.y + Math.sin(e.aimAngle) * 700);
        ctx.stroke();
        ctx.restore();
      }

      ctx.save();
      ctx.translate(e.x, e.y);
      const col = e.hitFlash > 0 ? '#ffffff' : e.col;
      ctx.strokeStyle = col;
      ctx.fillStyle = 'rgba(14, 20, 38, 0.88)';
      ctx.lineWidth = 2.5;

      if (e.kind === 'spinner') {
        ctx.rotate(e.spin);
        ctx.beginPath();
        for (let k = 0; k < 8; k++) {
          const a = (k / 8) * Math.PI * 2;
          const r = k % 2 === 0 ? 23 : 12;
          if (k === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
          else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
        }
        ctx.closePath(); ctx.fill(); ctx.stroke();
      } else if (e.kind === 'bomber') {
        ctx.beginPath();
        for (let k = 0; k < 6; k++) {
          const a = (k / 6) * Math.PI * 2;
          if (k === 0) ctx.moveTo(Math.cos(a) * 20, Math.sin(a) * 20);
          else ctx.lineTo(Math.cos(a) * 20, Math.sin(a) * 20);
        }
        ctx.closePath(); ctx.fill(); ctx.stroke();
      } else if (e.kind === 'sniper') {
        ctx.beginPath();
        ctx.moveTo(0, 18); ctx.lineTo(12, 0); ctx.lineTo(0, -16); ctx.lineTo(-12, 0);
        ctx.closePath(); ctx.fill(); ctx.stroke();
      } else if (e.kind === 'splitter') {
        ctx.rotate(e.spin);
        ctx.beginPath();
        for (let k = 0; k < 8; k++) {
          const a = (k / 8) * Math.PI * 2;
          if (k === 0) ctx.moveTo(Math.cos(a) * 16, Math.sin(a) * 16);
          else ctx.lineTo(Math.cos(a) * 16, Math.sin(a) * 16);
        }
        ctx.closePath(); ctx.fill(); ctx.stroke();
      } else if (e.kind === 'carrier') {
        ctx.beginPath();
        ctx.moveTo(-34, -10); ctx.lineTo(34, -10); ctx.lineTo(26, 14); ctx.lineTo(0, 22); ctx.lineTo(-26, 14);
        ctx.closePath(); ctx.fill(); ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.moveTo(0, 15); ctx.lineTo(14, -10); ctx.lineTo(0, -4); ctx.lineTo(-14, -10);
        ctx.closePath(); ctx.fill(); ctx.stroke();
      }
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(0, 0, e.kind === 'carrier' ? 7 : 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 6. Boss (Custom Silhouette + Sacred Spell Circle + Telegraphed Laser)
    if (boss && boss.alive) {
      if (boss.aimLockTimer > 0) {
        ctx.save();
        ctx.strokeStyle = 'rgba(253, 224, 71, 0.72)';
        ctx.lineWidth = 2;
        ctx.setLineDash([7, 5]);
        [-24, 24].forEach((ox) => {
          ctx.beginPath();
          ctx.moveTo(boss.x + ox, boss.y);
          ctx.lineTo(boss.x + ox + Math.cos(boss.aimAngle) * 700, boss.y + Math.sin(boss.aimAngle) * 700);
          ctx.stroke();
        });
        ctx.restore();
      }

      ctx.save();
      ctx.translate(boss.x, boss.y);
      const col = boss.hitFlash > 0 ? '#ffffff' : boss.color;

      ctx.save();
      ctx.rotate(boss.t * 0.75);
      ctx.strokeStyle = boss.accent;
      ctx.globalAlpha = 0.36;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(0, 0, 50, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeRect(-34, -34, 68, 68);
      ctx.rotate(Math.PI * 0.25);
      ctx.strokeRect(-34, -34, 68, 68);
      ctx.restore();

      ctx.shadowColor = col;
      ctx.shadowBlur = 18;
      ctx.fillStyle = '#141933';
      ctx.strokeStyle = col;
      ctx.lineWidth = 3.2;

      ctx.beginPath();
      if (boss.id === 'phoenix') {
        // Wide blazing solar wings
        ctx.moveTo(0, 26); ctx.lineTo(44, -14); ctx.lineTo(24, -28); ctx.lineTo(0, -10);
        ctx.lineTo(-24, -28); ctx.lineTo(-44, -14);
      } else if (boss.id === 'leviathan') {
        // Armored hex dreadnought
        ctx.moveTo(0, 32); ctx.lineTo(36, 8); ctx.lineTo(30, -24); ctx.lineTo(-30, -24); ctx.lineTo(-36, 8);
      } else if (boss.id === 'emperor') {
        // Imperial 8-point crown star
        for (let k = 0; k < 12; k++) {
          const a = (k / 12) * Math.PI * 2;
          const r = k % 2 === 0 ? 38 : 22;
          if (k === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
          else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
        }
      } else {
        ctx.moveTo(0, 30); ctx.lineTo(34, -8); ctx.lineTo(18, -26); ctx.lineTo(0, -14);
        ctx.lineTo(-18, -26); ctx.lineTo(-34, -8);
      }
      ctx.closePath();
      ctx.fill(); ctx.stroke();

      ctx.fillStyle = boss.accent;
      ctx.beginPath();
      ctx.arc(0, 0, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(0, 0, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 7. Hero Ship + Glowing Core Hitbox
    if (player && running) {
      const blink = player.invuln > 0 && Math.floor(player.invuln * 16) % 2 === 0;
      const h = HEROES[heroKey];
      ctx.save();
      ctx.translate(player.x, player.y);
      if (blink) ctx.globalAlpha = 0.48;

      ctx.strokeStyle = player.phantomTimer > 0 ? 'rgba(56, 189, 248, 0.65)' : 'rgba(255, 255, 255, 0.14)';
      ctx.lineWidth = player.phantomTimer > 0 ? 2.5 : 1.2;
      ctx.beginPath();
      ctx.arc(0, 0, GRAZE_R, 0, Math.PI * 2);
      ctx.stroke();

      ctx.save();
      ctx.rotate(player.tilt);
      ctx.shadowColor = h.color;
      ctx.shadowBlur = 14;
      ctx.fillStyle = '#131a34';
      ctx.strokeStyle = h.color;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(0, -19); ctx.lineTo(15, 13); ctx.lineTo(0, 7); ctx.lineTo(-15, 13);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.restore();

      ctx.globalAlpha = 1;
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(0, 0, HITBOX_R + 2.2, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(0, 0, HITBOX_R, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 8. Enemy Danmaku Bullets
    for (let i = 0; i < eBullets.length; i++) {
      const b = eBullets[i];
      if (b.shape === 'needle') {
        ctx.save();
        ctx.translate(b.x, b.y);
        ctx.rotate(Math.atan2(b.vy, b.vx));
        ctx.fillStyle = b.col;
        ctx.beginPath();
        ctx.moveTo(b.r * 2.1, 0); ctx.lineTo(0, b.r * 0.95); ctx.lineTo(-b.r * 1.6, 0); ctx.lineTo(0, -b.r * 0.95);
        ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.moveTo(b.r * 1.2, 0); ctx.lineTo(0, b.r * 0.45); ctx.lineTo(-b.r * 0.8, 0); ctx.lineTo(0, -b.r * 0.45);
        ctx.closePath(); ctx.fill();
        ctx.restore();
      } else if (b.shape === 'ring') {
        ctx.strokeStyle = b.col;
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r * 0.42, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = b.col;
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r + 1.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r * 0.56, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 9. Sparks
    for (const pt of particles) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      ctx.fillStyle = pt.col;
      ctx.fillRect(pt.x - pt.sz * 0.5, pt.y - pt.sz * 0.5, pt.sz, pt.sz);
      ctx.restore();
    }

    ctx.restore();
  }

  // ---- Input Listeners ----
  function toStage(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((clientX - rect.left) / rect.width) * W,
      y: ((clientY - rect.top) / rect.height) * H
    };
  }

  canvas.addEventListener('pointerdown', (e) => {
    if (!running || !player) return;
    e.preventDefault();
    if (window.HellAudio) window.HellAudio.unlock();
    if (e.button === 2) { triggerSpecial(); return; }
    if (dragPointerId !== null && e.pointerId !== dragPointerId) { triggerSpecial(); return; }
    canvas.setPointerCapture(e.pointerId);
    dragPointerId = e.pointerId;
    const p = toStage(e.clientX, e.clientY);
    dragLastX = p.x;
    dragLastY = p.y;
  });

  canvas.addEventListener('pointermove', (e) => {
    if (!running || !player || e.pointerId !== dragPointerId) return;
    e.preventDefault();
    const p = toStage(e.clientX, e.clientY);
    const dx = p.x - dragLastX;
    const dy = p.y - dragLastY;
    dragLastX = p.x;
    dragLastY = p.y;
    player.x = clamp(player.x + dx, 14, W - 14);
    player.y = clamp(player.y + dy, 20, H - 20);
    player.tilt = clamp(dx * 0.04, -0.35, 0.35);
  });

  function endDrag(e) { if (e.pointerId === dragPointerId) dragPointerId = null; }
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());

  window.addEventListener('keydown', (e) => {
    keys.add(e.code);
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
    if (running && (e.code === 'Space' || e.code === 'KeyX' || e.code === 'KeyZ')) triggerSpecial();
  });
  window.addEventListener('keyup', (e) => keys.delete(e.code));

  // ---- UI Events ----
  heroPicker.querySelectorAll('.hero-btn').forEach((b) => {
    b.addEventListener('click', () => {
      heroKey = b.dataset.hero;
      heroPicker.querySelectorAll('.hero-btn').forEach((x) => x.classList.toggle('active', x === b));
    });
  });

  diffPicker.querySelectorAll('.diff-btn').forEach((b) => {
    b.addEventListener('click', () => {
      diffKey = b.dataset.diff;
      diffPicker.querySelectorAll('.diff-btn').forEach((x) => x.classList.toggle('active', x === b));
    });
  });

  btnStart.addEventListener('click', startRun);
  btnRetry.addEventListener('click', startRun);
  btnSkill.addEventListener('click', (e) => { e.stopPropagation(); triggerSpecial(); });

  btnMenu.addEventListener('click', () => {
    running = false;
    if (window.HellAudio) window.HellAudio.setPlaying(false);
    playHud.classList.add('hidden');
    bossHud.classList.add('hidden');
    overOverlay.classList.add('hidden');
    menuOverlay.classList.remove('hidden');
  });

  btnBackMenu.addEventListener('click', () => {
    overOverlay.classList.add('hidden');
    menuOverlay.classList.remove('hidden');
  });

  function syncAudioUi() {
    if (!window.HellAudio) return;
    btnMusic.classList.toggle('muted', !window.HellAudio.isMusicOn());
    btnSfx.classList.toggle('muted', !window.HellAudio.isSfxOn());
  }
  btnMusic.addEventListener('click', () => {
    if (!window.HellAudio) return;
    window.HellAudio.toggleMusic();
    syncAudioUi();
  });
  btnSfx.addEventListener('click', () => {
    if (!window.HellAudio) return;
    window.HellAudio.toggleSfx();
    syncAudioUi();
  });

  function resize() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();

  let lastTime = null;
  function loop(now) {
    requestAnimationFrame(loop);
    if (lastTime === null) { lastTime = now; return; }
    const dt = Math.max(0, Math.min(0.033, (now - lastTime) / 1000));
    lastTime = now;
    update(dt);
    render();
  }

  syncAudioUi();
  requestAnimationFrame(loop);
})();
