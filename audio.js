/* Bullet Hell Heroes — High-Energy Touhou-Style Synth BGM & Crisp Arcade SFX (Web Audio API) */
(() => {
  'use strict';

  const KEY_MUSIC = 'bullet_hell_music_v1';
  const KEY_SFX = 'bullet_hell_sfx_v1';

  let ctx = null;
  let musicOn = localStorage.getItem(KEY_MUSIC) !== '0';
  let sfxOn = localStorage.getItem(KEY_SFX) !== '0';
  let playing = false;
  let bossMode = false;
  let bgmTimer = null;
  let step = 0;
  let lastGrazeAt = 0;
  let lastGemAt = 0;

  // Energetic melodic minor arpeggio (D minor / Touhou-flavored drive)
  const STAGE_MEL = [
    587.33, 698.46, 880.00, 783.99, 698.46, 659.25, 587.33, 523.25,
    587.33, 698.46, 880.00, 1046.50, 987.77, 880.00, 698.46, 659.25
  ];
  const BOSS_MEL = [
    880.00, 932.33, 1046.50, 932.33, 880.00, 783.99, 698.46, 783.99,
    880.00, 1174.66, 1046.50, 932.33, 880.00, 783.99, 698.46, 659.25
  ];
  const BASS = [146.83, 146.83, 116.54, 116.54, 130.81, 130.81, 110.00, 130.81];

  function ensureCtx() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  }

  function note(freq, dur, type, vol, delay = 0) {
    const c = ensureCtx();
    if (!c) return;
    const t = c.currentTime + delay;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g);
    g.connect(c.destination);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  function tickBgm() {
    if (!musicOn || !playing) return;
    const mel = bossMode ? BOSS_MEL : STAGE_MEL;
    const f = mel[step % mel.length];
    note(f, 0.14, bossMode ? 'square' : 'triangle', bossMode ? 0.024 : 0.032);
    if (step % 2 === 0) {
      const bf = BASS[Math.floor(step / 2) % BASS.length];
      note(bf, 0.22, 'sawtooth', 0.024);
    }
    step++;
  }

  function restartTimer() {
    if (bgmTimer) { clearInterval(bgmTimer); bgmTimer = null; }
    if (musicOn && playing) {
      bgmTimer = setInterval(tickBgm, bossMode ? 128 : 155);
    }
  }

  window.HellAudio = {
    unlock() {
      ensureCtx();
      restartTimer();
    },
    isMusicOn() { return musicOn; },
    isSfxOn() { return sfxOn; },
    setPlaying(v) {
      playing = Boolean(v);
      restartTimer();
    },
    setBossMode(v) {
      if (bossMode === Boolean(v)) return;
      bossMode = Boolean(v);
      restartTimer();
    },
    toggleMusic() {
      musicOn = !musicOn;
      try { localStorage.setItem(KEY_MUSIC, musicOn ? '1' : '0'); } catch (_) {}
      restartTimer();
    },
    toggleSfx() {
      sfxOn = !sfxOn;
      try { localStorage.setItem(KEY_SFX, sfxOn ? '1' : '0'); } catch (_) {}
    },
    playGraze() {
      if (!sfxOn) return;
      const c = ensureCtx();
      if (!c) return;
      const now = c.currentTime;
      if (now - lastGrazeAt < 0.045) return;
      lastGrazeAt = now;
      note(1760 + Math.random() * 440, 0.05, 'triangle', 0.032);
    },
    playGem() {
      if (!sfxOn) return;
      const c = ensureCtx();
      if (!c) return;
      const now = c.currentTime;
      if (now - lastGemAt < 0.032) return;
      lastGemAt = now;
      note(1046.5 + Math.random() * 320, 0.07, 'sine', 0.038);
    },
    playEnemyPop() {
      if (!sfxOn) return;
      const c = ensureCtx();
      if (!c) return;
      const t = c.currentTime;
      const osc = c.createOscillator();
      const g = c.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(320, t);
      osc.frequency.exponentialRampToValueAtTime(80, t + 0.11);
      g.gain.setValueAtTime(0.065, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
      osc.connect(g);
      g.connect(c.destination);
      osc.start(t);
      osc.stop(t + 0.13);
    },
    playSkill() {
      if (!sfxOn) return;
      const c = ensureCtx();
      if (!c) return;
      [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => {
        note(f, 0.28, 'triangle', 0.07, i * 0.035);
      });
    },
    playPhaseBreak() {
      if (!sfxOn) return;
      const c = ensureCtx();
      if (!c) return;
      const t = c.currentTime;
      const osc = c.createOscillator();
      const g = c.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(220, t);
      osc.frequency.exponentialRampToValueAtTime(42, t + 0.45);
      g.gain.setValueAtTime(0.15, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.48);
      osc.connect(g);
      g.connect(c.destination);
      osc.start(t);
      osc.stop(t + 0.5);
      note(880, 0.25, 'sine', 0.08, 0.06);
      note(1318.5, 0.32, 'sine', 0.08, 0.12);
    },
    playHit() {
      if (!sfxOn) return;
      const c = ensureCtx();
      if (!c) return;
      const t = c.currentTime;
      const osc = c.createOscillator();
      const g = c.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(190, t);
      osc.frequency.exponentialRampToValueAtTime(48, t + 0.28);
      g.gain.setValueAtTime(0.13, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
      osc.connect(g);
      g.connect(c.destination);
      osc.start(t);
      osc.stop(t + 0.32);
    },
    playPowerup() {
      if (!sfxOn) return;
      note(659.25, 0.12, 'triangle', 0.07, 0);
      note(880.00, 0.14, 'triangle', 0.07, 0.06);
      note(1174.66, 0.2, 'triangle', 0.07, 0.12);
    }
  };
})();
