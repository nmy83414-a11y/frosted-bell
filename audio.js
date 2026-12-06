/* ==========================================================================
   BELLFROST CHRONICLES — PROCEDURAL WEB AUDIO ENGINE (audio.js)
   100% Web Audio API (không cần file mp3 ngoài).
   Gồm: Nhạc nền tự chuyển tông (Title / Cozy / Tense / Confrontation),
   Hiệu ứng bước chân sàn gỗ & tuyết, Hộp nhạc, Đèn chập điện, Ghép đồ
   và Tông giọng gõ chữ riêng cho từng nhân vật.
   ========================================================================== */

(function () {
  "use strict";

  const BF = (window.BF = window.BF || {});

  // Bảng tần số nốt nhạc (Hz)
  const NOTE = {
    C3: 130.81, D3: 146.83, Eb3: 155.56, E3: 164.81, F3: 174.61, G3: 196.0, Ab3: 207.65, A3: 220.0, Bb3: 233.08, B3: 246.94,
    C4: 261.63, Cs4: 277.18, D4: 293.66, Eb4: 311.13, E4: 329.63, F4: 349.23, Fs4: 369.99, G4: 392.0, Ab4: 415.3, A4: 440.0, Bb4: 466.16, B4: 493.88,
    C5: 523.25, Cs5: 554.37, D5: 587.33, Eb5: 622.25, E5: 659.25, F5: 698.46, Fs5: 739.99, G5: 783.99, A5: 880.0, Bb5: 932.33, C6: 1046.5
  };

  // Các giai điệu nhạc nền (BGM) theo tâm trạng vụ án
  const TRACKS = {
    title: {
      tempoMs: 420,
      melody: [
        "D5", null, "A4", "F4", "A4", null, "C5", null,
        "Bb4", null, "A4", "G4", "A4", null, null, null,
        "D5", null, "E5", "F5", "E5", null, "C5", null,
        "A4", null, "G4", "F4", "E4", null, "D4", null
      ],
      bass: [
        "D3", null, null, null, "A3", null, null, null,
        "Bb3", null, null, null, "A3", null, null, null,
        "G3", null, null, null, "C3", null, null, null,
        "A3", null, null, null, "D3", null, null, null
      ],
      wave: "triangle",
      bell: true
    },

    cozy: {
      tempoMs: 360,
      melody: [
        "F4", "A4", "C5", null, "D5", "C5", "A4", null,
        "G4", "Bb4", "D5", null, "C5", null, "A4", null,
        "F4", "A4", "C5", "F5", "E5", "D5", "C5", null,
        "Bb4", "A4", "G4", null, "F4", null, null, null
      ],
      bass: [
        "F3", null, "C4", null, "F3", null, "C4", null,
        "G3", null, "D4", null, "C3", null, "G3", null,
        "F3", null, "A3", null, "Bb3", null, "F3", null,
        "C3", null, "G3", null, "F3", null, null, null
      ],
      wave: "sine",
      bell: true
    },

    tense: {
      tempoMs: 380,
      melody: [
        "D5", null, null, "Eb5", null, null, "D5", null,
        null, "A4", null, null, "Bb4", null, null, null,
        "Cs5", null, null, null, "A4", null, "G4", null,
        "F4", null, null, "E4", "D4", null, null, null
      ],
      bass: [
        "D3", null, "D3", null, "Eb3", null, null, null,
        "D3", null, "A3", null, "Bb3", null, "A3", null,
        "G3", null, null, null, "A3", null, null, null,
        "D3", null, "A3", null, "D3", null, null, null
      ],
      wave: "sawtooth",
      bell: false
    },

    confrontation: {
      tempoMs: 240,
      melody: [
        "D5", "D5", "F5", "E5", "D5", null, "A4", null,
        "Bb4", "A4", "G4", "F4", "E4", "G4", "A4", null,
        "D5", "F5", "A5", "G5", "F5", "E5", "D5", null,
        "Cs5", null, "E5", null, "D5", null, null, null
      ],
      bass: [
        "D3", "D3", "A3", "D3", "D3", "D3", "A3", "D3",
        "Bb3", "Bb3", "F3", "Bb3", "A3", "A3", "E3", "A3",
        "G3", "G3", "D3", "G3", "F3", "F3", "C3", "F3",
        "A3", "A3", "E3", "A3", "D3", "D3", "A3", "D3"
      ],
      wave: "square",
      bell: false
    }
  };

  // Cấu hình tông giọng gõ chữ riêng cho từng nhân vật
  const VOICES = {
    arthur:  { freq: 185, range: 22, type: "triangle", dur: 0.045, gain: 0.14 },
    pip:     { freq: 420, range: 55, type: "square",   dur: 0.032, gain: 0.07 },
    clara:   { freq: 310, range: 30, type: "sine",     dur: 0.048, gain: 0.12 },
    barnaby: { freq: 145, range: 18, type: "sawtooth", dur: 0.052, gain: 0.09 },
    mystery: { freq: 118, range: 15, type: "sine",     dur: 0.065, gain: 0.15 },
    narrator:{ freq: 240, range: 14, type: "triangle", dur: 0.035, gain: 0.09 }
  };

  class BellfrostAudio {
    constructor() {
      this.ctx = null;
      this.bgmGain = null;
      this.sfxGain = null;
      this.noiseBuffer = null;

      this.bgmVol = 0.65;
      this.sfxVol = 0.80;

      this.currentMood = null;
      this.bgmTimer = null;
      this.stepIndex = 0;
      this.lastVoiceAt = 0;
    }

    /* Khởi tạo AudioContext an toàn khi người chơi bấm lần đầu */
    init() {
      if (this.ctx) return;
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;

      this.ctx = new AudioCtx();

      this.bgmGain = this.ctx.createGain();
      this.bgmGain.gain.value = this.bgmVol * 0.28;
      this.bgmGain.connect(this.ctx.destination);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = this.sfxVol * 0.55;
      this.sfxGain.connect(this.ctx.destination);

      // Tạo sẵn buffer nhiễu trắng (dùng cho tiếng tuyết, gió, đèn chập điện, đóng cửa)
      const sampleRate = this.ctx.sampleRate;
      const length = sampleRate * 1.5;
      this.noiseBuffer = this.ctx.createBuffer(1, length, sampleRate);
      const data = this.noiseBuffer.getChannelData(0);
      for (let i = 0; i < length; i++) {
        data[i] = Math.random() * 2 - 1;
      }
    }

    unlock() {
      this.init();
      if (this.ctx && this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }
    }

    setVolumes(bgm, sfx) {
      this.bgmVol = Math.max(0, Math.min(1, bgm));
      this.sfxVol = Math.max(0, Math.min(1, sfx));
      if (this.ctx && this.bgmGain && this.sfxGain) {
        const now = this.ctx.currentTime;
        this.bgmGain.gain.setTargetAtTime(this.bgmVol * 0.28, now, 0.05);
        this.sfxGain.gain.setTargetAtTime(this.sfxVol * 0.55, now, 0.05);
      }
    }

    /* ----------------------------------------------------------------------
       NHẠC NỀN (BGM) TỰ CHUYỂN TÔNG
       ---------------------------------------------------------------------- */
    playBGM(mood = "cozy") {
      this.init();
      if (!this.ctx) return;
      const track = TRACKS[mood] || TRACKS.cozy;
      if (this.currentMood === mood && this.bgmTimer) return;

      this.stopBGM();
      this.currentMood = mood;
      this.stepIndex = 0;

      const tick = () => {
        if (!this.ctx || this.ctx.state !== "running" || this.bgmVol <= 0.001) return;
        const idx = this.stepIndex % track.melody.length;
        const mNote = track.melody[idx];
        const bNote = track.bass[idx];
        const now = this.ctx.currentTime;

        if (mNote && NOTE[mNote]) {
          this.playBgmNote(NOTE[mNote], now, track.tempoMs / 1000 * 1.35, track.wave, 0.22, track.bell);
        }
        if (bNote && NOTE[bNote]) {
          this.playBgmNote(NOTE[bNote], now, track.tempoMs / 1000 * 1.8, "triangle", 0.26, false);
        }

        this.stepIndex++;
      };

      tick();
      this.bgmTimer = setInterval(tick, track.tempoMs);
    }

    stopBGM() {
      if (this.bgmTimer) {
        clearInterval(this.bgmTimer);
        this.bgmTimer = null;
      }
      this.currentMood = null;
    }

    playBgmNote(freq, startTime, duration, wave, peakGain, isBell) {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const filter = this.ctx.createBiquadFilter();

      osc.type = wave;
      osc.frequency.setValueAtTime(freq, startTime);

      filter.type = "lowpass";
      filter.frequency.setValueAtTime(isBell ? 2600 : 900, startTime);

      gain.gain.setValueAtTime(0.0001, startTime);
      gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.bgmGain);

      osc.start(startTime);
      osc.stop(startTime + duration + 0.03);

      // Tạo âm bội lấp lánh như hộp nhạc Giáng sinh
      if (isBell) {
        const overtone = this.ctx.createOscillator();
        const oGain = this.ctx.createGain();
        overtone.type = "sine";
        overtone.frequency.setValueAtTime(freq * 2, startTime);
        oGain.gain.setValueAtTime(0.0001, startTime);
        oGain.gain.linearRampToValueAtTime(peakGain * 0.28, startTime + 0.01);
        oGain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration * 0.6);
        overtone.connect(oGain);
        oGain.connect(this.bgmGain);
        overtone.start(startTime);
        overtone.stop(startTime + duration * 0.65);
      }
    }

    /* ----------------------------------------------------------------------
       GIỌNG GÕ CHỮ THOẠI THEO NHÂN VẬT
       ---------------------------------------------------------------------- */
    playVoice(voiceKey = "arthur") {
      if (!this.ctx || this.ctx.state !== "running" || this.sfxVol <= 0.001) return;
      const now = this.ctx.currentTime;
      if (now - this.lastVoiceAt < 0.045) return;
      this.lastVoiceAt = now;

      const v = VOICES[voiceKey] || VOICES.arthur;
      const freq = v.freq + (Math.random() - 0.5) * v.range;

      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = v.type;
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.92, now + v.dur);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(v.gain, now + 0.006);
      gain.gain.exponentialRampToValueAtTime(0.001, now + v.dur);

      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + v.dur + 0.01);
    }

    /* ----------------------------------------------------------------------
       HIỆU ỨNG ÂM THANH (SFX)
       ---------------------------------------------------------------------- */
    playSFX(name) {
      this.unlock();
      if (!this.ctx || this.ctx.state !== "running" || this.sfxVol <= 0.001) return;
      const now = this.ctx.currentTime;

      switch (name) {
        case "click":
          this.tone(680, 520, 0.045, "triangle", 0.16, now);
          break;

        case "pickup":
          this.tone(523.25, 523.25, 0.09, "sine", 0.22, now);
          this.tone(659.25, 659.25, 0.09, "sine", 0.22, now + 0.07);
          this.tone(783.99, 783.99, 0.18, "sine", 0.24, now + 0.14);
          break;

        case "craft":
          // Tiếng kim loại khớp vào nhau + lấp lánh
          this.tone(420, 880, 0.08, "square", 0.14, now);
          this.tone(660, 990, 0.12, "triangle", 0.2, now + 0.09);
          this.tone(1046.5, 1046.5, 0.22, "sine", 0.22, now + 0.18);
          break;

        case "step_wood":
          // Tiếng giày gõ nhẹ trên sàn gỗ
          this.tone(125 + Math.random() * 20, 58, 0.06, "triangle", 0.18, now);
          this.noise(0.035, 500, "bandpass", 0.07, now);
          break;

        case "step_snow":
          // Tiếng lạo xạo trên tuyết
          this.noise(0.09, 1400 + Math.random() * 350, "bandpass", 0.16, now);
          break;

        case "door":
          // Tiếng mở cửa gỗ cót két nhẹ
          this.tone(180, 95, 0.14, "sawtooth", 0.1, now);
          this.noise(0.12, 320, "lowpass", 0.18, now + 0.05);
          break;

        case "slam":
          // Tiếng sập cửa mạnh khi có biến cố
          this.tone(110, 34, 0.26, "triangle", 0.38, now);
          this.noise(0.22, 420, "lowpass", 0.35, now);
          break;

        case "flicker":
          // Tiếng điện chập chờn
          this.noise(0.08, 2200, "bandpass", 0.22, now);
          this.tone(120, 90, 0.12, "sawtooth", 0.15, now + 0.05);
          this.noise(0.07, 2600, "bandpass", 0.2, now + 0.22);
          this.noise(0.11, 1800, "bandpass", 0.24, now + 0.45);
          break;

        case "musicbox":
          // Giai điệu hộp nhạc cổ ma mị
          ["E5", "D5", "C5", "B4", "E5", "G5", "Fs5"].forEach((n, i) => {
            if (NOTE[n]) {
              this.tone(NOTE[n], NOTE[n], 0.35, "sine", 0.22, now + i * 0.22);
              this.tone(NOTE[n] * 2, NOTE[n] * 2, 0.18, "sine", 0.07, now + i * 0.22);
            }
          });
          break;

        case "clock":
          // Tiếng bánh răng / chuông đồng hồ tháp
          this.tone(220, 218, 0.9, "triangle", 0.28, now);
          this.tone(440, 438, 0.6, "sine", 0.15, now);
          break;

        case "unlock":
          this.tone(580, 740, 0.06, "square", 0.14, now);
          this.tone(820, 1120, 0.12, "triangle", 0.18, now + 0.08);
          break;

        case "error":
          this.tone(200, 150, 0.14, "sawtooth", 0.14, now);
          break;

        default:
          this.tone(500, 460, 0.05, "sine", 0.12, now);
      }
    }

    tone(startFreq, endFreq, duration, type, peakGain, startTime) {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(startFreq, startTime);
      if (endFreq !== startFreq) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), startTime + duration);
      }
      gain.gain.setValueAtTime(0.0001, startTime);
      gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(startTime);
      osc.stop(startTime + duration + 0.02);
    }

    noise(duration, filterFreq, filterType, peakGain, startTime) {
      if (!this.noiseBuffer) return;
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = filterType;
      filter.frequency.setValueAtTime(filterFreq, startTime);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.0001, startTime);
      gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.sfxGain);

      src.start(startTime);
      src.stop(startTime + duration + 0.02);
    }
  }

  BF.audio = new BellfrostAudio();
})();