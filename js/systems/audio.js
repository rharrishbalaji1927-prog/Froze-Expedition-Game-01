class AudioManager {
  constructor() {
    this.ctx = null;
    this.musicVolume = 0.35;
    this.sfxVolume = 0.6;
    this.muted = false;
    this.musicGain = null;
    this.sfxGain = null;
    this.windGain = null;
    this.musicInterval = null;
  }

  init() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return;
    }
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    this.ctx = new AudioCtx();
    this.musicGain = this.ctx.createGain();
    this.sfxGain = this.ctx.createGain();
    this.windGain = this.ctx.createGain();

    this.musicGain.gain.value = this.muted ? 0 : this.musicVolume;
    this.sfxGain.gain.value = this.muted ? 0 : this.sfxVolume;
    this.windGain.gain.value = 0.02;

    this.musicGain.connect(this.ctx.destination);
    this.sfxGain.connect(this.ctx.destination);
    this.windGain.connect(this.musicGain);

    this.startAmbientWind();
    this.startMusic();
  }

  setMusicVolume(val) {
    this.musicVolume = Math.max(0, Math.min(1, val));
    if (this.musicGain) {
      this.musicGain.gain.value = this.muted ? 0 : this.musicVolume;
    }
  }

  setSfxVolume(val) {
    this.sfxVolume = Math.max(0, Math.min(1, val));
    if (this.sfxGain) {
      this.sfxGain.gain.value = this.muted ? 0 : this.sfxVolume;
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    this.setMusicVolume(this.musicVolume);
    this.setSfxVolume(this.sfxVolume);
    return this.muted;
  }

  setWindIntensity(intensity) {
    if (this.windGain) {
      this.windGain.gain.value = 0.02 + intensity * 0.08;
    }
  }

  startAmbientWind() {
    if (!this.ctx) return;
    const bufferSize = this.ctx.sampleRate * 2;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 340;

    noise.connect(filter);
    filter.connect(this.windGain);
    noise.start();
  }

  startMusic() {
    if (!this.ctx || this.musicInterval) return;
    const notes = [220, 261.63, 329.63, 392.0, 293.66, 349.23];
    let step = 0;
    this.musicInterval = setInterval(() => {
      if (!this.ctx || this.ctx.state !== 'running') return;
      const freq = notes[step % notes.length];
      step += 1;

      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;

      const now = this.ctx.currentTime;
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(0.08, now + 0.6);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 2.4);

      osc.connect(gain);
      gain.connect(this.musicGain);
      osc.start(now);
      osc.stop(now + 2.5);
    }, 2600);
  }

  playTone(freq, duration, type = 'triangle', endFreq = null) {
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq) {
      osc.frequency.exponentialRampToValueAtTime(endFreq, now + duration);
    }
    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + duration);
  }

  playJump() {
    this.playTone(260, 0.14, 'sine', 520);
  }

  playCollect() {
    this.playTone(587.33, 0.12, 'triangle', 880);
  }

  playHurt() {
    this.playTone(180, 0.22, 'sawtooth', 75);
  }

  playAttack() {
    this.playTone(420, 0.1, 'square', 220);
  }
}
