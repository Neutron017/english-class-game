// Встроенный синтезатор звуковых эффектов (Web Audio API) + воспроизведение загруженных треков
const DEFAULT_SOUND_FILES = {
  podium: "/podium-victory.mp3"
};

const DEFAULT_RANDOM_SOUND_FILES = {
  timerStart: [
    "/r4-start/start-1.mp3",
    "/r4-start/start-2.mp3",
    "/r4-start/start-3.mp3"
  ]
};

class GameSoundEngine {
  constructor() {
    this.ctx = null;
    this.enabled = true;
    this.customSounds = {};
    this.customSoundButtons = [];
    this.audioCache = {};
    this.activeByKey = {};
    this.activeSynthByKey = {};
    this.lastRandomIndex = {};
    this.noiseBuffer = null;

    // Состояние фоновой музыки Лобби
    this.lobbyWanted = false;
    this.lobbyPlaying = false;
    this.lobbyUrlPlaying = "";
    this.lobbyLoopTimer = null;
    this.lobbyStep = 0;
    this.lobbyBlockedCb = null;
  }

  setCustomSounds(map, buttons = []) {
    const prevLobbyUrl = (this.customSounds && this.customSounds.lobbyMusic) || "";
    this.customSounds = map || {};
    this.customSoundButtons = Array.isArray(buttons) ? buttons : [];
    const nextLobbyUrl = this.customSounds.lobbyMusic || "";
    if (this.lobbyPlaying && prevLobbyUrl !== nextLobbyUrl) {
      this.stopLobbyMusic();
      if (this.lobbyWanted && this.enabled) {
        this.startLobbyMusic({ onBlocked: this.lobbyBlockedCb });
      }
    }
  }

  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
  }

  unlock() {
    this.init();
    Object.values(DEFAULT_RANDOM_SOUND_FILES).forEach((list) => {
      list.forEach((url) => {
        if (!this.audioCache[url]) {
          const a = new Audio(url);
          a.preload = "auto";
          this.audioCache[url] = a;
        }
      });
    });
    if (this.lobbyWanted && this.enabled && !this.lobbyPlaying) {
      this.startLobbyMusic({ onBlocked: this.lobbyBlockedCb });
    }
  }

  resolveUrl(soundName, pickRandom = true) {
    let url = this.customSounds && this.customSounds[soundName];
    if (!url && Array.isArray(this.customSoundButtons)) {
      const btn = this.customSoundButtons.find((b) => b.id === soundName);
      if (btn && btn.url) url = btn.url;
    }
    if (!url && Array.isArray(DEFAULT_RANDOM_SOUND_FILES[soundName]) && DEFAULT_RANDOM_SOUND_FILES[soundName].length > 0) {
      const list = DEFAULT_RANDOM_SOUND_FILES[soundName];
      if (!pickRandom) return list[0];
      let idx = Math.floor(Math.random() * list.length);
      if (list.length > 1 && idx === this.lastRandomIndex[soundName]) {
        idx = (idx + 1 + Math.floor(Math.random() * (list.length - 1))) % list.length;
      }
      this.lastRandomIndex[soundName] = idx;
      url = list[idx];
    }
    if (!url && DEFAULT_SOUND_FILES[soundName]) {
      url = DEFAULT_SOUND_FILES[soundName];
    }
    if (!url && typeof soundName === "string" && (soundName.startsWith("/") || soundName.startsWith("http"))) {
      url = soundName;
    }
    return url || "";
  }

  registerSynthStop(key, stopFn) {
    if (!this.activeSynthByKey[key]) this.activeSynthByKey[key] = [];
    this.activeSynthByKey[key].push(stopFn);
  }

  stopSynth(key) {
    const list = this.activeSynthByKey[key];
    if (Array.isArray(list)) {
      list.forEach((fn) => {
        try {
          fn();
        } catch (_) {}
      });
      delete this.activeSynthByKey[key];
    }
  }

  stop(soundName) {
    if (!soundName) return;
    if (soundName === "lobbyMusic") {
      this.lobbyWanted = false;
      this.stopLobbyMusic();
      return;
    }
    this.stopSynth(soundName);
    const active = this.activeByKey[soundName];
    if (active) {
      try {
        active.pause();
        active.currentTime = 0;
      } catch (_) {}
      delete this.activeByKey[soundName];
    }
    if (Array.isArray(DEFAULT_RANDOM_SOUND_FILES[soundName])) {
      DEFAULT_RANDOM_SOUND_FILES[soundName].forEach((u) => {
        if (this.audioCache[u]) {
          try {
            this.audioCache[u].pause();
            this.audioCache[u].currentTime = 0;
          } catch (_) {}
        }
      });
    }
    const url = this.resolveUrl(soundName, false);
    if (url && this.audioCache[url]) {
      try {
        this.audioCache[url].pause();
        this.audioCache[url].currentTime = 0;
      } catch (_) {}
    }
  }

  stopAll() {
    this.stopLobbyMusic();
    this.lobbyWanted = false;
    Object.keys(this.activeSynthByKey).forEach((k) => this.stopSynth(k));
    Object.values(this.audioCache).forEach((audio) => {
      try {
        audio.pause();
        audio.currentTime = 0;
      } catch (_) {}
    });
    this.activeByKey = {};
  }

  getNoiseBuffer() {
    if (!this.ctx) return null;
    if (this.noiseBuffer && this.noiseBuffer.sampleRate === this.ctx.sampleRate) {
      return this.noiseBuffer;
    }
    const length = Math.floor(this.ctx.sampleRate * 2.5);
    const buffer = this.ctx.createBuffer(1, length, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    this.noiseBuffer = buffer;
    return buffer;
  }

  tone(freq, type, duration, delay = 0, vol = 0.18, key = "_misc") {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0008, now);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.001, vol), now + Math.min(0.02, duration * 0.25));
    gain.gain.exponentialRampToValueAtTime(0.0008, now + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.03);
    this.registerSynthStop(key, () => {
      gain.gain.cancelScheduledValues(this.ctx.currentTime);
      gain.gain.setValueAtTime(0.0001, this.ctx.currentTime);
      osc.stop();
    });
  }

  glideTone(opts = {}) {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    const {
      startFreq = 300,
      endFreq = 200,
      type = "sawtooth",
      duration = 0.4,
      delay = 0,
      vol = 0.16,
      filterFreq = 1200,
      vibratoHz = 0,
      vibratoDepth = 0,
      key = "_misc"
    } = opts;

    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(startFreq, now);
    if (endFreq !== startFreq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }

    filter.type = "lowpass";
    filter.frequency.setValueAtTime(filterFreq, now);

    gain.gain.setValueAtTime(0.0008, now);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.001, vol), now + Math.min(0.025, duration * 0.2));
    gain.gain.setValueAtTime(Math.max(0.001, vol * 0.85), now + Math.max(0.03, duration * 0.72));
    gain.gain.exponentialRampToValueAtTime(0.0008, now + duration);

    let lfo = null;
    if (vibratoHz > 0 && vibratoDepth > 0) {
      lfo = this.ctx.createOscillator();
      const lfoGain = this.ctx.createGain();
      lfo.frequency.setValueAtTime(vibratoHz, now);
      lfoGain.gain.setValueAtTime(vibratoDepth, now);
      lfo.connect(lfoGain);
      lfoGain.connect(osc.frequency);
      lfo.start(now);
      lfo.stop(now + duration + 0.03);
    }

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.03);
    this.registerSynthStop(key, () => {
      gain.gain.cancelScheduledValues(this.ctx.currentTime);
      gain.gain.setValueAtTime(0.0001, this.ctx.currentTime);
      osc.stop();
      if (lfo) lfo.stop();
    });
  }

  noiseBurst(opts = {}) {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    const buf = this.getNoiseBuffer();
    if (!buf) return;

    const {
      delay = 0,
      duration = 0.08,
      filterType = "bandpass",
      freq = 1500,
      q = 1.2,
      vol = 0.14,
      attack = 0.006,
      key = "_misc"
    } = opts;

    const now = this.ctx.currentTime + delay;
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const offset = Math.random() * Math.max(0.05, buf.duration - duration - 0.05);

    const filter = this.ctx.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.setValueAtTime(freq, now);
    filter.Q.setValueAtTime(q, now);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.0008, now);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.001, vol), now + Math.min(attack, duration * 0.35));
    gain.gain.exponentialRampToValueAtTime(0.0008, now + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);

    src.start(now, offset, duration + 0.03);
    this.registerSynthStop(key, () => {
      gain.gain.cancelScheduledValues(this.ctx.currentTime);
      gain.gain.setValueAtTime(0.0001, this.ctx.currentTime);
      src.stop();
    });
  }

  // Мягкая зацикленная фоновая музыка Лобби (MP3 или тёплый lo-fi electric piano)
  syncLobbyMusic(shouldPlay, options = {}) {
    this.lobbyWanted = Boolean(shouldPlay);
    this.lobbyBlockedCb = options.onBlocked || this.lobbyBlockedCb;
    if (!this.enabled || !this.lobbyWanted) {
      this.stopLobbyMusic();
      return;
    }
    if (!this.lobbyPlaying) {
      this.startLobbyMusic(options);
    }
  }

  startLobbyMusic(options = {}) {
    if (!this.enabled) return;
    this.stopLobbyMusic();

    const customUrl = this.resolveUrl("lobbyMusic");
    if (customUrl) {
      try {
        let audio = this.audioCache[customUrl];
        if (!audio) {
          audio = new Audio(customUrl);
          audio.preload = "auto";
          this.audioCache[customUrl] = audio;
        }
        audio.loop = true;
        audio.volume = 0.26;
        this.activeByKey.lobbyMusic = audio;
        this.lobbyUrlPlaying = customUrl;
        const p = audio.play();
        if (p && typeof p.then === "function") {
          p.then(() => {
            this.lobbyPlaying = true;
            if (typeof options.onPlayed === "function") options.onPlayed();
          }).catch((err) => {
            this.lobbyPlaying = false;
            if (err && err.name === "NotAllowedError") {
              if (typeof options.onBlocked === "function") options.onBlocked(err);
              return;
            }
            this.startLobbySynthLoop(options);
          });
        } else {
          this.lobbyPlaying = true;
        }
        return;
      } catch (_) {
        // fallback to synth loop
      }
    }

    this.startLobbySynthLoop(options);
  }

  startLobbySynthLoop(options = {}) {
    this.init();
    if (!this.ctx) return;
    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
      if (this.ctx.state === "suspended") {
        if (typeof options.onBlocked === "function") options.onBlocked(new Error("AudioContext suspended"));
        return;
      }
    }
    this.lobbyPlaying = true;
    this.lobbyUrlPlaying = "";
    this.lobbyStep = 0;

    // 4 тёплых джазовых аккорда (Cmaj9 -> Am9 -> Fmaj9 -> G9), мягкий electric-piano грув
    const chords = [
      [261.63, 329.63, 392.0, 493.88, 587.33], // Cmaj9
      [220.0, 261.63, 329.63, 392.0, 493.88],  // Am9
      [174.61, 220.0, 261.63, 329.63, 392.0],  // Fmaj9
      [196.0, 246.94, 293.66, 349.23, 440.0]   // G9
    ];

    const playBar = () => {
      if (!this.lobbyPlaying || !this.enabled || !this.ctx || this.ctx.state !== "running") return;
      const chord = chords[this.lobbyStep % chords.length];
      this.lobbyStep += 1;
      // Мягкое арпеджио-подушка
      chord.forEach((freq, idx) => {
        this.glideTone({
          startFreq: freq,
          endFreq: freq,
          type: idx === 0 ? "sine" : "triangle",
          duration: 1.95,
          delay: idx * 0.055,
          vol: idx === 0 ? 0.055 : 0.026,
          filterFreq: 950,
          key: "lobbyMusic"
        });
      });
      // Лёгкий второй пульс на слабую долю
      this.glideTone({
        startFreq: chord[chord.length - 1],
        endFreq: chord[chord.length - 1],
        type: "sine",
        duration: 0.7,
        delay: 1.1,
        vol: 0.024,
        filterFreq: 1100,
        key: "lobbyMusic"
      });
    };

    playBar();
    this.lobbyLoopTimer = setInterval(playBar, 2200);
    if (typeof options.onPlayed === "function") options.onPlayed();
  }

  stopLobbyMusic() {
    this.lobbyPlaying = false;
    if (this.lobbyLoopTimer) {
      clearInterval(this.lobbyLoopTimer);
      this.lobbyLoopTimer = null;
    }
    this.stopSynth("lobbyMusic");
    if (this.activeByKey.lobbyMusic) {
      try {
        this.activeByKey.lobbyMusic.pause();
        this.activeByKey.lobbyMusic.currentTime = 0;
      } catch (_) {}
      delete this.activeByKey.lobbyMusic;
    }
    if (this.lobbyUrlPlaying && this.audioCache[this.lobbyUrlPlaying]) {
      try {
        this.audioCache[this.lobbyUrlPlaying].pause();
        this.audioCache[this.lobbyUrlPlaying].currentTime = 0;
      } catch (_) {}
    }
    this.lobbyUrlPlaying = "";
  }

  play(soundName, options = {}) {
    if (!this.enabled) return;

    if (soundName === "lobbyMusic") {
      // Одноразовый тест из редактора (4.5 сек) или запуск фонового режима
      if (options.preview) {
        this.startLobbyMusic(options);
        setTimeout(() => {
          if (!this.lobbyWanted) this.stopLobbyMusic();
        }, 4500);
        return;
      }
      this.syncLobbyMusic(true, options);
      return;
    }

    // При старте итогов останавливаем дробь и фоновую музыку, чтобы не наслаивались
    if (soundName === "podium") {
      this.stop("drumroll");
      this.stop("applause");
      this.stopLobbyMusic();
    }

    // Перезапускаем тот же звук (и синтез, и предыдущий случайный трек) без наслоения
    this.stop(soundName);

    const customUrl = this.resolveUrl(soundName, true);
    if (customUrl) {
      try {
        let audio = this.audioCache[customUrl];
        if (!audio) {
          audio = new Audio(customUrl);
          audio.preload = "auto";
          this.audioCache[customUrl] = audio;
        }
        audio.loop = false;
        audio.volume = 1;
        audio.pause();
        audio.currentTime = 0;
        this.activeByKey[soundName] = audio;
        const p = audio.play();
        if (p && typeof p.then === "function") {
          p.then(() => {
            if (typeof options.onPlayed === "function") options.onPlayed();
          }).catch((err) => {
            if (err && err.name === "NotAllowedError") {
              if (typeof options.onBlocked === "function") options.onBlocked(err);
              return;
            }
            this.playSynth(soundName);
          });
        }
        return;
      } catch (_) {
        // Fallback to synth
      }
    }

    this.playSynth(soundName);
  }

  playSynth(soundName) {
    switch (soundName) {
      case "correct":
        this.tone(523.25, "triangle", 0.14, 0, 0.22, soundName); // C5
        this.tone(659.25, "triangle", 0.14, 0.09, 0.22, soundName); // E5
        this.tone(783.99, "triangle", 0.16, 0.18, 0.22, soundName); // G5
        this.tone(1046.5, "triangle", 0.34, 0.27, 0.25, soundName); // C6
        break;

      case "wrong":
        this.tone(240, "sawtooth", 0.22, 0, 0.17, soundName);
        this.tone(180, "sawtooth", 0.38, 0.19, 0.19, soundName);
        break;

      case "flip":
        this.tone(440, "sine", 0.08, 0, 0.14, soundName);
        this.tone(587.33, "sine", 0.1, 0.06, 0.14, soundName);
        break;

      case "bonus":
        this.tone(587.33, "sine", 0.12, 0, 0.2, soundName);
        this.tone(783.99, "sine", 0.12, 0.09, 0.2, soundName);
        this.tone(987.77, "sine", 0.12, 0.18, 0.2, soundName);
        this.tone(1174.66, "sine", 0.32, 0.27, 0.24, soundName);
        break;

      case "tick":
        this.tone(880, "sine", 0.07, 0, 0.15, soundName);
        break;

      case "alarm":
        this.tone(440, "square", 0.18, 0, 0.19, soundName);
        this.tone(440, "square", 0.18, 0.22, 0.19, soundName);
        this.tone(330, "square", 0.45, 0.45, 0.22, soundName);
        break;

      case "fanfare":
      case "podium":
        this.tone(523.25, "triangle", 0.15, 0, 0.22, soundName);
        this.tone(523.25, "triangle", 0.15, 0.16, 0.22, soundName);
        this.tone(523.25, "triangle", 0.15, 0.32, 0.22, soundName);
        this.tone(659.25, "triangle", 0.4, 0.48, 0.26, soundName);
        this.tone(587.33, "triangle", 0.2, 0.9, 0.22, soundName);
        this.tone(783.99, "triangle", 0.55, 1.12, 0.28, soundName);
        break;

      // 1. Старт таймера в Раунде 4 (чёткий спортивный сигнал «пип-поехали!»)
      case "timerStart":
        this.tone(783.99, "triangle", 0.09, 0, 0.22, soundName); // G5
        this.tone(1046.5, "triangle", 0.24, 0.11, 0.26, soundName); // C6
        this.tone(1567.98, "sine", 0.2, 0.11, 0.12, soundName); // G6 shimmer
        this.noiseBurst({ delay: 0.11, duration: 0.05, filterType: "highpass", freq: 3800, vol: 0.08, key: soundName });
        break;

      // 2. Раскрытие ответа / разгадки (Раунды 2 и 3 — magic shimmer «та-да!»)
      case "reveal": {
        const notes = [523.25, 659.25, 783.99, 987.77, 1046.5, 1318.5];
        notes.forEach((f, i) => {
          this.tone(f, i < 4 ? "triangle" : "sine", i === notes.length - 1 ? 0.42 : 0.18, i * 0.045, 0.14 + i * 0.015, soundName);
        });
        this.noiseBurst({ delay: 0.18, duration: 0.22, filterType: "highpass", freq: 5200, q: 0.8, vol: 0.055, key: soundName });
        break;
      }

      // 3а. Карточка риска (RISK CARD — глубокий удар + драматичный тритон)
      case "risk":
        this.glideTone({ startFreq: 130, endFreq: 48, type: "sine", duration: 0.45, delay: 0, vol: 0.32, filterFreq: 320, key: soundName });
        this.glideTone({ startFreq: 233.08, endFreq: 220, type: "sawtooth", duration: 0.55, delay: 0.06, vol: 0.14, filterFreq: 680, key: soundName });
        this.glideTone({ startFreq: 164.81, endFreq: 155.56, type: "sawtooth", duration: 0.62, delay: 0.14, vol: 0.15, filterFreq: 620, key: soundName });
        this.noiseBurst({ delay: 0, duration: 0.18, filterType: "lowpass", freq: 420, q: 1, vol: 0.18, key: soundName });
        break;

      // 3б. Карточка дуэли / блица (боксёрский гонг)
      case "duel": {
        const partials = [
          { f: 440, v: 0.18, d: 0.95 },
          { f: 688, v: 0.14, d: 0.82 },
          { f: 932, v: 0.11, d: 0.72 },
          { f: 1218, v: 0.08, d: 0.58 },
          { f: 1565, v: 0.06, d: 0.44 }
        ];
        partials.forEach((p) => {
          this.tone(p.f, "sine", p.d, 0, p.v, soundName);
        });
        this.noiseBurst({ delay: 0, duration: 0.09, filterType: "bandpass", freq: 2400, q: 2.2, vol: 0.18, key: soundName });
        break;
      }

      // 4. Короткая теле-отбивка начала раунда (~0.85с)
      case "roundStart":
        this.tone(392.0, "triangle", 0.11, 0, 0.18, soundName); // G4
        this.tone(493.88, "triangle", 0.11, 0.09, 0.19, soundName); // B4
        this.tone(587.33, "triangle", 0.12, 0.18, 0.21, soundName); // D5
        // Финальный мажорный аккорд
        this.tone(783.99, "triangle", 0.48, 0.28, 0.22, soundName); // G5
        this.tone(987.77, "sine", 0.45, 0.28, 0.14, soundName); // B5
        this.tone(1174.66, "sine", 0.52, 0.30, 0.14, soundName); // D6
        this.noiseBurst({ delay: 0.28, duration: 0.14, filterType: "highpass", freq: 4500, vol: 0.06, key: soundName });
        break;

      // 5а. Барабанная дробь (2.2с нарастания + финальный удар в тарелку)
      case "drumroll": {
        let t = 0;
        const hits = 28;
        for (let i = 0; i < hits; i++) {
          const progress = i / (hits - 1);
          const step = 0.095 - progress * 0.045; // ускорение
          const vol = 0.06 + progress * 0.18;
          this.noiseBurst({
            delay: t,
            duration: 0.055,
            filterType: "bandpass",
            freq: 1400 + (i % 2) * 320,
            q: 1.4,
            vol,
            attack: 0.003,
            key: soundName
          });
          this.tone(175 + (i % 2) * 18, "triangle", 0.045, t, vol * 0.5, soundName);
          t += step;
        }
        // Финальный удар крэш + бас-бочка
        this.glideTone({ startFreq: 145, endFreq: 52, type: "sine", duration: 0.35, delay: t, vol: 0.32, filterFreq: 360, key: soundName });
        this.noiseBurst({ delay: t, duration: 0.65, filterType: "highpass", freq: 2600, q: 0.7, vol: 0.22, attack: 0.005, key: soundName });
        break;
      }

      // 5б. Аплодисменты (~2.2с живых многослойных хлопков)
      case "applause": {
        const claps = 46;
        for (let i = 0; i < claps; i++) {
          const progress = i / (claps - 1);
          const delay = progress * 1.9 + Math.random() * 0.08;
          const env = Math.sin(Math.min(1, progress) * Math.PI); // нарастание и затухание
          const vol = Math.max(0.03, (0.06 + env * 0.13) * (0.75 + Math.random() * 0.45));
          this.noiseBurst({
            delay,
            duration: 0.065 + Math.random() * 0.05,
            filterType: "bandpass",
            freq: 1050 + Math.random() * 1450,
            q: 1.3 + Math.random() * 1.2,
            vol,
            attack: 0.004,
            key: soundName
          });
        }
        break;
      }

      // 5в. Грустный тромбон («уа-уа-уа-уааааа»)
      case "sadTrombone":
        this.glideTone({ startFreq: 233.08, endFreq: 229, type: "sawtooth", duration: 0.32, delay: 0, vol: 0.18, filterFreq: 900, key: soundName });
        this.glideTone({ startFreq: 220.0, endFreq: 216, type: "sawtooth", duration: 0.32, delay: 0.36, vol: 0.18, filterFreq: 860, key: soundName });
        this.glideTone({ startFreq: 207.65, endFreq: 204, type: "sawtooth", duration: 0.32, delay: 0.72, vol: 0.18, filterFreq: 820, key: soundName });
        this.glideTone({
          startFreq: 196.0,
          endFreq: 174.61,
          type: "sawtooth",
          duration: 0.85,
          delay: 1.08,
          vol: 0.2,
          filterFreq: 780,
          vibratoHz: 5.5,
          vibratoDepth: 6,
          key: soundName
        });
        break;
    }
  }
}

window.soundEngine = new GameSoundEngine();
