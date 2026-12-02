/**
 * Subtle, museum-grade procedural Web Audio ambient soundscape for the
 * Wonderland Avocado Orchard Video Art piece.
 * Silently initializes on the viewer's first pointer click/tap (zero UI chrome).
 */
export class WonderlandSoundscape {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private droneFilter: BiquadFilterNode | null = null;
  private droneGain: GainNode | null = null;
  private windFilter: BiquadFilterNode | null = null;
  private windGain: GainNode | null = null;
  private oscLow: OscillatorNode | null = null;
  private oscMid: OscillatorNode | null = null;
  private oscHigh: OscillatorNode | null = null;
  private tickTimer = 0;
  private active = false;
  private disposed = false;

  public unlock() {
    if (this.active || this.disposed) return;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;

    try {
      const ctx = new AudioCtx();
      this.ctx = ctx;

      const master = ctx.createGain();
      master.gain.setValueAtTime(0.0001, ctx.currentTime);
      master.gain.exponentialRampToValueAtTime(0.24, ctx.currentTime + 2.8);
      master.connect(ctx.destination);
      this.masterGain = master;

      // 1. Soft nocturnal orchard wind (filtered pink-ish noise)
      const bufferLen = ctx.sampleRate * 4;
      const noiseBuf = ctx.createBuffer(1, bufferLen, ctx.sampleRate);
      const data = noiseBuf.getChannelData(0);
      let b0 = 0;
      let b1 = 0;
      let b2 = 0;
      for (let i = 0; i < bufferLen; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.997 * b0 + white * 0.029;
        b1 = 0.985 * b1 + white * 0.032;
        b2 = 0.95 * b2 + white * 0.048;
        data[i] = (b0 + b1 + b2) * 0.35;
      }

      const windSrc = ctx.createBufferSource();
      windSrc.buffer = noiseBuf;
      windSrc.loop = true;

      const windFilter = ctx.createBiquadFilter();
      windFilter.type = 'bandpass';
      windFilter.frequency.value = 340;
      windFilter.Q.value = 0.9;

      const windGain = ctx.createGain();
      windGain.gain.value = 0.22;

      windSrc.connect(windFilter);
      windFilter.connect(windGain);
      windGain.connect(master);
      windSrc.start();

      this.windFilter = windFilter;
      this.windGain = windGain;

      // 2. Haunting minimalist ambient cello / glass-harmonica drone (D minor / Dorian)
      const droneFilter = ctx.createBiquadFilter();
      droneFilter.type = 'lowpass';
      droneFilter.frequency.value = 420;
      droneFilter.Q.value = 1.6;

      const droneGain = ctx.createGain();
      droneGain.gain.value = 0.16;

      droneFilter.connect(droneGain);
      droneGain.connect(master);

      const oscLow = ctx.createOscillator();
      oscLow.type = 'sine';
      oscLow.frequency.value = 73.42; // D2

      const oscMid = ctx.createOscillator();
      oscMid.type = 'triangle';
      oscMid.frequency.value = 146.83; // D3

      const oscHigh = ctx.createOscillator();
      oscHigh.type = 'sine';
      oscHigh.frequency.value = 220.0; // A3

      const midGain = ctx.createGain();
      midGain.gain.value = 0.28;
      const highGain = ctx.createGain();
      highGain.gain.value = 0.18;

      oscLow.connect(droneFilter);
      oscMid.connect(midGain);
      midGain.connect(droneFilter);
      oscHigh.connect(highGain);
      highGain.connect(droneFilter);

      oscLow.start();
      oscMid.start();
      oscHigh.start();

      this.droneFilter = droneFilter;
      this.droneGain = droneGain;
      this.oscLow = oscLow;
      this.oscMid = oscMid;
      this.oscHigh = oscHigh;
      this.active = true;
    } catch {
      // Ignore Web Audio restrictions gracefully
    }
  }

  /**
   * Modulates ambient texture smoothly based on the current Video Art act:
   * 0 = Fresh Morning, 1 = Rabbit Appears, 2 = Burrow Chase, 3 = Falling Tunnel,
   * 4 = Mushroom Bite, 5 = Shrinking Cathedral, 6 = Transformation
   */
  public update(actIndex: number, dt: number, distortion: number) {
    if (!this.active || !this.ctx || !this.droneFilter || !this.windFilter) {
      return;
    }

    const now = this.ctx.currentTime;
    // Shift harmonic color subtly from bright airy morning (Act 0) to dark hypnotic transformation (Acts 3-6)
    const targetFreqHigh =
      actIndex === 0
        ? 293.66 // D4 luminous open fifth
        : actIndex === 1 || actIndex === 2
          ? 261.63 // C4 curious Dorian
          : actIndex === 3 || actIndex === 5
            ? 233.08 // Bb3 uncanny minor sixth
            : 220.0; // A3 haunting twilight

    const targetCutoff =
      actIndex === 0
        ? 620
        : actIndex === 3
          ? 240
          : 340 + distortion * 220;

    this.oscHigh?.frequency.setTargetAtTime(targetFreqHigh, now, 1.4);
    this.droneFilter.frequency.setTargetAtTime(targetCutoff, now, 0.9);
    this.windFilter.frequency.setTargetAtTime(
      actIndex === 3 ? 210 : 360 + actIndex * 35,
      now,
      1.0,
    );

    if (this.droneGain) {
      const dVol = actIndex === 0 ? 0.11 : 0.18 + distortion * 0.06;
      this.droneGain.gain.setTargetAtTime(dVol, now, 0.8);
    }

    if (this.windGain) {
      const wVol = actIndex === 2 || actIndex === 3 ? 0.34 : 0.2;
      this.windGain.gain.setTargetAtTime(wVol, now, 0.8);
    }

    // Subtle distant pocket-watch tick during Rabbit Chase (Acts 1 & 2) & Transformation (Act 6)
    const tickRate =
      actIndex === 2
        ? 0.42 // Hurried anxious ticks as the rabbit leaps into the burrow
        : actIndex === 1
          ? 0.68
          : actIndex === 6
            ? 1.15 // Slow hypnotic dream clock
            : 0;

    if (tickRate > 0) {
      this.tickTimer += dt;
      if (this.tickTimer >= tickRate) {
        this.tickTimer = 0;
        this.playPocketWatchTick(actIndex === 2 ? 0.055 : 0.032);
      }
    }
  }

  private playPocketWatchTick(volume: number) {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(1650 + Math.random() * 140, now);
    osc.frequency.exponentialRampToValueAtTime(420, now + 0.028);

    filter.type = 'bandpass';
    filter.frequency.value = 1400;
    filter.Q.value = 2.4;

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.055);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);

    osc.start(now);
    osc.stop(now + 0.06);
  }

  public dispose() {
    this.disposed = true;
    this.active = false;
    try {
      this.oscLow?.stop();
      this.oscMid?.stop();
      this.oscHigh?.stop();
      this.ctx?.close();
    } catch {
      // Ignore cleanup errors
    }
    this.ctx = null;
  }
}
