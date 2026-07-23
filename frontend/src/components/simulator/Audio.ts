export class CatchyAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private isPlaying = false;
  private volume = 0.45;
  private timerId: number | null = null;
  private step = 0;

  // Catchy Synthwave Melody & Bassline Notes (frequencies in Hz)
  // Progression: Am -> F -> C -> G
  private melodyNotes = [
    // Am (A4, C5, E5, G5)
    440.00, 523.25, 659.25, 783.99, 659.25, 523.25, 440.00, 523.25,
    // F (F4, A4, C5, E5)
    349.23, 440.00, 523.25, 659.25, 523.25, 440.00, 349.23, 440.00,
    // C (C4, E4, G4, B4)
    261.63, 329.63, 392.00, 493.88, 392.00, 329.63, 261.63, 329.63,
    // G (G4, B4, D5, F#5)
    392.00, 493.88, 587.33, 739.99, 587.33, 493.88, 392.00, 493.88,
  ];

  private bassNotes = [
    220.00, // A3
    174.61, // F3
    130.81, // C3
    196.00, // G3
  ];

  private init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.setValueAtTime(this.volume, this.ctx.currentTime);
        this.masterGain.connect(this.ctx.destination);
      }
    }
  }

  public play() {
    this.init();
    if (!this.ctx || !this.masterGain) return;

    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch((err) => console.warn('Audio resume error:', err));
    }

    // Auto resume on user touch/click
    const unlockAudio = () => {
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume();
      }
      window.removeEventListener('click', unlockAudio);
      window.removeEventListener('touchstart', unlockAudio);
    };
    window.addEventListener('click', unlockAudio);
    window.addEventListener('touchstart', unlockAudio);

    if (this.isPlaying) return;
    this.isPlaying = true;
    this.step = 0;

    // Fast catchy 16th-note tempo (approx 135 BPM)
    const stepTimeMs = 110;

    const playStep = () => {
      if (!this.isPlaying || !this.ctx || !this.masterGain) return;

      const now = this.ctx.currentTime;
      const melodyFreq = this.melodyNotes[this.step % this.melodyNotes.length];
      const bassIndex = Math.floor((this.step % 32) / 8);
      const bassFreq = this.bassNotes[bassIndex];

      try {
        // 1. CATCHY LEAD ARPEGGIATED SYNTH
        const leadOsc = this.ctx.createOscillator();
        const leadGain = this.ctx.createGain();
        const filter = this.ctx.createBiquadFilter();

        leadOsc.type = 'sawtooth';
        leadOsc.frequency.setValueAtTime(melodyFreq, now);

        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(1400, now);
        filter.Q.setValueAtTime(3, now);

        leadGain.gain.setValueAtTime(0.09, now);
        leadGain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);

        leadOsc.connect(filter);
        filter.connect(leadGain);
        leadGain.connect(this.masterGain);

        leadOsc.start(now);
        leadOsc.stop(now + 0.1);

        // 2. DRIVING SUB BASSLINE (Every 2 steps)
        if (this.step % 2 === 0) {
          const bassOsc = this.ctx.createOscillator();
          const bassGain = this.ctx.createGain();

          bassOsc.type = 'triangle';
          bassOsc.frequency.setValueAtTime(bassFreq, now);

          bassGain.gain.setValueAtTime(0.18, now);
          bassGain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);

          bassOsc.connect(bassGain);
          bassGain.connect(this.masterGain);

          bassOsc.start(now);
          bassOsc.stop(now + 0.19);
        }

        // 3. HI-HAT/SNARE BEAT TICK (Every 4 steps)
        if (this.step % 4 === 2) {
          const noiseBuffer = this.ctx.createBuffer(1, this.ctx.sampleRate * 0.04, this.ctx.sampleRate);
          const output = noiseBuffer.getChannelData(0);
          for (let i = 0; i < noiseBuffer.length; i++) {
            output[i] = Math.random() * 2 - 1;
          }

          const whiteNoise = this.ctx.createBufferSource();
          whiteNoise.buffer = noiseBuffer;

          const noiseFilter = this.ctx.createBiquadFilter();
          noiseFilter.type = 'highpass';
          noiseFilter.frequency.value = 5000;

          const noiseGain = this.ctx.createGain();
          noiseGain.gain.setValueAtTime(0.04, now);
          noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);

          whiteNoise.connect(noiseFilter);
          noiseFilter.connect(noiseGain);
          noiseGain.connect(this.masterGain);

          whiteNoise.start(now);
          whiteNoise.stop(now + 0.045);
        }

      } catch (e) {
        // Suppress audio context warnings
      }

      this.step += 1;
    };

    playStep();
    this.timerId = window.setInterval(playStep, stepTimeMs);
  }

  public playLiftSound() {
    this.init();
    if (!this.ctx || !this.masterGain || this.ctx.state === 'suspended') return;

    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'square';
      const now = this.ctx.currentTime;
      osc.frequency.setValueAtTime(440, now);
      osc.frequency.exponentialRampToValueAtTime(880, now + 0.12);

      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

      osc.connect(gain);
      gain.connect(this.masterGain);

      osc.start(now);
      osc.stop(now + 0.13);
    } catch (e) {
      // Ignore
    }
  }

  public stop() {
    this.isPlaying = false;
    if (this.timerId) {
      clearInterval(this.timerId);
      this.timerId = null;
    }
  }

  public setVolume(vol: number) {
    this.volume = Math.max(0, Math.min(1, vol));
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setValueAtTime(this.volume, this.ctx.currentTime);
    }
  }

  public getVolume() {
    return this.volume;
  }
}

export const audioEngine = new CatchyAudioEngine();
