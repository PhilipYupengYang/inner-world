import type { SoundscapePreset } from '../types/wellness';

/**
 * Pure client-side procedural stereo soundscape engine using Web Audio API.
 * Zero external MP3 dependencies, zero copyright risk, instant playback.
 * Safe on iOS Safari / WeChat browser: call resume/start synchronously from user gestures.
 */
class SoundscapeEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private ambientGain: GainNode | null = null;
  private activeNodes: AudioNode[] = [];
  private activeTimers: number[] = [];
  private currentPreset: SoundscapePreset | null = null;
  private ambientVolume = 0.55;
  private bowlVolume = 0.35;
  private isPlaying = false;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return null;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(0.0001, this.ctx.currentTime);
      this.masterGain.connect(this.ctx.destination);

      this.ambientGain = this.ctx.createGain();
      this.ambientGain.gain.setValueAtTime(this.ambientVolume, this.ctx.currentTime);
      this.ambientGain.connect(this.masterGain);
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }

    return this.ctx;
  }

  private createNoiseBuffer(
    ctx: AudioContext,
    type: 'pink' | 'brown'
  ): AudioBuffer {
    const length = ctx.sampleRate * 3;
    const buffer = ctx.createBuffer(2, length, ctx.sampleRate);

    for (let ch = 0; ch < 2; ch++) {
      const data = buffer.getChannelData(ch);
      if (type === 'brown') {
        let lastOut = 0;
        for (let i = 0; i < length; i++) {
          const white = Math.random() * 2 - 1;
          lastOut = (lastOut + 0.02 * white) / 1.02;
          data[i] = lastOut * 2.8;
        }
      } else {
        let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
        for (let i = 0; i < length; i++) {
          const white = Math.random() * 2 - 1;
          b0 = 0.99886 * b0 + white * 0.0555179;
          b1 = 0.99332 * b1 + white * 0.0750759;
          b2 = 0.96900 * b2 + white * 0.1538520;
          b3 = 0.86650 * b3 + white * 0.3104856;
          b4 = 0.55000 * b4 + white * 0.5329522;
          b5 = -0.7616 * b5 - white * 0.0168980;
          data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.08;
          b6 = white * 0.115926;
        }
      }
    }
    return buffer;
  }

  private clearActiveNodes(): void {
    this.activeTimers.forEach((id) => window.clearInterval(id));
    this.activeTimers = [];

    this.activeNodes.forEach((node) => {
      try {
        if ('stop' in node && typeof (node as OscillatorNode).stop === 'function') {
          (node as OscillatorNode).stop();
        }
        node.disconnect();
      } catch {
        // Ignore already-stopped nodes
      }
    });
    this.activeNodes = [];
  }

  public start(preset: SoundscapePreset): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.ambientGain || !this.masterGain) return;

    if (this.isPlaying && this.currentPreset === preset) {
      this.masterGain.gain.cancelScheduledValues(ctx.currentTime);
      this.masterGain.gain.setTargetAtTime(0.85, ctx.currentTime, 0.35);
      return;
    }

    this.clearActiveNodes();
    this.currentPreset = preset;
    this.isPlaying = true;

    const now = ctx.currentTime;
    this.ambientGain.gain.cancelScheduledValues(now);
    this.ambientGain.gain.setValueAtTime(this.ambientVolume, now);

    if (preset === 'bamboo-rain') {
      const source = ctx.createBufferSource();
      source.buffer = this.createNoiseBuffer(ctx, 'pink');
      source.loop = true;

      const lowpass = ctx.createBiquadFilter();
      lowpass.type = 'lowpass';
      lowpass.frequency.setValueAtTime(1450, now);

      const highpass = ctx.createBiquadFilter();
      highpass.type = 'highpass';
      highpass.frequency.setValueAtTime(240, now);

      // Gentle wind modulation on rain filter
      const lfo = ctx.createOscillator();
      lfo.type = 'sine';
      lfo.frequency.setValueAtTime(0.08, now);
      const lfoGain = ctx.createGain();
      lfoGain.gain.setValueAtTime(420, now);
      lfo.connect(lfoGain);
      lfoGain.connect(lowpass.frequency);

      // Subtle warm bed underneath
      const bed = ctx.createBufferSource();
      bed.buffer = this.createNoiseBuffer(ctx, 'brown');
      bed.loop = true;
      const bedGain = ctx.createGain();
      bedGain.gain.setValueAtTime(0.28, now);

      source.connect(highpass);
      highpass.connect(lowpass);
      lowpass.connect(this.ambientGain);
      bed.connect(bedGain);
      bedGain.connect(this.ambientGain);

      source.start(now);
      bed.start(now);
      lfo.start(now);
      this.activeNodes.push(source, lowpass, highpass, lfo, lfoGain, bed, bedGain);
    } else if (preset === 'twilight-tide') {
      const source = ctx.createBufferSource();
      source.buffer = this.createNoiseBuffer(ctx, 'brown');
      source.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(520, now);

      const waveGain = ctx.createGain();
      waveGain.gain.setValueAtTime(0.32, now);

      // Slow ocean tide swell (every ~10s)
      const lfo = ctx.createOscillator();
      lfo.type = 'sine';
      lfo.frequency.setValueAtTime(0.1, now);
      const lfoGain = ctx.createGain();
      lfoGain.gain.setValueAtTime(0.22, now);
      lfo.connect(lfoGain);
      lfoGain.connect(waveGain.gain);

      const freqLfo = ctx.createOscillator();
      freqLfo.type = 'sine';
      freqLfo.frequency.setValueAtTime(0.1, now);
      const freqGain = ctx.createGain();
      freqGain.gain.setValueAtTime(280, now);
      freqLfo.connect(freqGain);
      freqGain.connect(filter.frequency);

      source.connect(filter);
      filter.connect(waveGain);
      waveGain.connect(this.ambientGain);

      source.start(now);
      lfo.start(now);
      freqLfo.start(now);
      this.activeNodes.push(source, filter, waveGain, lfo, lfoGain, freqLfo, freqGain);
    } else if (preset === 'cedar-incense') {
      const freqs = [110, 165, 220];
      freqs.forEach((f, idx) => {
        const osc = ctx.createOscillator();
        osc.type = idx === 0 ? 'sine' : 'triangle';
        osc.frequency.setValueAtTime(f, now);
        osc.detune.setValueAtTime(idx === 1 ? 3 : -2, now);

        const g = ctx.createGain();
        g.gain.setValueAtTime(idx === 0 ? 0.14 : 0.045, now);

        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.setValueAtTime(420, now);

        osc.connect(lp);
        lp.connect(g);
        g.connect(this.ambientGain!);
        osc.start(now);
        this.activeNodes.push(osc, g, lp);
      });

      const noise = ctx.createBufferSource();
      noise.buffer = this.createNoiseBuffer(ctx, 'brown');
      noise.loop = true;
      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(0.18, now);
      const nLp = ctx.createBiquadFilter();
      nLp.type = 'lowpass';
      nLp.frequency.setValueAtTime(300, now);
      noise.connect(nLp);
      nLp.connect(nGain);
      nGain.connect(this.ambientGain);
      noise.start(now);
      this.activeNodes.push(noise, nGain, nLp);

      // Gentle occasional distant chime
      const timer = window.setInterval(() => {
        if (this.isPlaying && this.currentPreset === 'cedar-incense') {
          this.playChime(0.32, 324);
        }
      }, 14000);
      this.activeTimers.push(timer);
    } else if (preset === 'singing-bowl') {
      this.playChime(0.65, 216);
      const freqs = [216, 217.6, 324];
      freqs.forEach((f, idx) => {
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, now);
        const g = ctx.createGain();
        g.gain.setValueAtTime(idx === 2 ? 0.035 : 0.075, now);
        osc.connect(g);
        g.connect(this.ambientGain!);
        osc.start(now);
        this.activeNodes.push(osc, g);
      });

      const timer = window.setInterval(() => {
        if (this.isPlaying && this.currentPreset === 'singing-bowl') {
          this.playChime(0.45, 216);
        }
      }, 12000);
      this.activeTimers.push(timer);
    }

    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(Math.max(0.0001, this.masterGain.gain.value), now);
    this.masterGain.gain.linearRampToValueAtTime(0.85, now + 0.9);
  }

  public pause(): void {
    if (!this.ctx || !this.masterGain) return;
    this.isPlaying = false;
    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setTargetAtTime(0.0001, now, 0.25);
  }

  public stop(): void {
    this.pause();
    window.setTimeout(() => {
      if (!this.isPlaying) {
        this.clearActiveNodes();
        this.currentPreset = null;
      }
    }, 650);
  }

  public setAmbientVolume(volume: number): void {
    this.ambientVolume = Math.max(0, Math.min(1, volume));
    if (this.ctx && this.ambientGain) {
      this.ambientGain.gain.setTargetAtTime(this.ambientVolume, this.ctx.currentTime, 0.12);
    }
  }

  public setBowlVolume(volume: number): void {
    this.bowlVolume = Math.max(0, Math.min(1, volume));
  }

  public playChime(intensity = 0.55, baseFreq = 432): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    const now = ctx.currentTime;
    const level = intensity * this.bowlVolume * 0.28;
    if (level <= 0.001) return;

    const harmonics = [
      { ratio: 1, gain: 1, decay: 4.2 },
      { ratio: 1.5, gain: 0.35, decay: 2.8 },
      { ratio: 2.756, gain: 0.18, decay: 1.9 },
    ];

    harmonics.forEach((h) => {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(baseFreq * h.ratio, now);

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, now);
      g.gain.exponentialRampToValueAtTime(level * h.gain, now + 0.025);
      g.gain.exponentialRampToValueAtTime(0.0001, now + h.decay);

      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + h.decay + 0.1);
    });
  }
}

export const soundscapeEngine = new SoundscapeEngine();
